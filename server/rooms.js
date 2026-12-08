// Phòng chơi: tạo/xóa, mật khẩu (chỉ lưu băm), chủ phòng, giới hạn. Không dính mạng.
import crypto from 'node:crypto';
import { promisify } from 'node:util';
import { C } from '../shared/constants.js';
import { MAPS } from '../shared/maps/index.js';
import { Game } from './game.js';

const scrypt = promisify(crypto.scrypt);
export const PUBLIC_ROOM_ID = 'public';
const MAX_FAILS = 5, LOCK_MS = 60000; // sai mật khẩu quá 5 lần/phút từ cùng IP → khóa 1 phút (chỉ ở server)

export async function hashPassword(pw) {
  const salt = crypto.randomBytes(16);
  return salt.toString('hex') + ':' + (await scrypt(pw, salt, 32)).toString('hex');
}
export async function verifyPassword(pw, stored) {
  const [salt, hash] = stored.split(':');
  const calc = await scrypt(String(pw ?? ''), Buffer.from(salt, 'hex'), 32);
  return crypto.timingSafeEqual(calc, Buffer.from(hash, 'hex'));
}

// Chỉ giữ chữ (mọi ngôn ngữ), số, khoảng trắng và _ . -
export const cleanText = (s, max) => String(s ?? '').normalize('NFC').replace(/[^\p{L}\p{M}\p{N} _.\-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, max);

export class Rooms {
  constructor({ now = Date.now, rng = Math.random, testMode = false } = {}) {
    this.now = now;
    this.rng = rng;
    this.testMode = testMode;
    this.rooms = new Map();
    this.fails = new Map(); // ip -> { times: [], lockedUntil }
    this.tokens = new Map(); // token kết nối lại -> { roomId, playerId, conn }
    this.nextId = 1;
    this.joinOrder = 0;
    this.addRoom({ id: PUBLIC_ROOM_ID, name: 'Phòng chung', mapId: 'lab', private: false, botsEnabled: true, permanent: true });
  }

  addRoom(o) {
    const room = { ...o, ownerId: null, members: new Map(), emptySince: this.now(), game: new Game({ map: MAPS[o.mapId], rng: this.rng, testMode: this.testMode }) };
    this.rooms.set(room.id, room);
    return room;
  }

  info(room) {
    const humans = room.members.size;
    return { id: room.id, name: room.name, mapId: room.mapId, humans, bots: 0, private: room.private, botsEnabled: room.botsEnabled, full: humans >= C.ROOM_SIZE };
  }

  list() { return [...this.rooms.values()].map((r) => this.info(r)); }

  // Trả { roomId } hoặc { error, message }.
  async create(body, ip) {
    const b = body && typeof body === 'object' ? body : {};
    const rawName = String(b.name ?? '').trim();
    const name = cleanText(rawName, 24);
    if (!name || name !== rawName.normalize('NFC').replace(/\s+/g, ' ') || rawName.length > 24) return { error: 'invalid_name', message: 'Tên phòng 1–24 ký tự, chỉ gồm chữ, số, khoảng trắng và _ . -' };
    if (!MAPS[b.mapId]) return { error: 'invalid_map', message: 'Map không tồn tại' };
    const priv = b.private === true;
    if (priv && (typeof b.password !== 'string' || b.password.length < 4 || b.password.length > 32)) return { error: 'invalid_password', message: 'Mật khẩu 4–32 ký tự' };
    if (this.rooms.size >= C.MAX_ROOMS) return { error: 'too_many_rooms', message: `Server đã đủ ${C.MAX_ROOMS} phòng` };
    if ([...this.rooms.values()].filter((r) => r.createdByIp === ip).length >= C.ROOMS_PER_IP) return { error: 'ip_room_limit', message: `Mỗi máy chỉ tạo tối đa ${C.ROOMS_PER_IP} phòng` };
    const passHash = priv ? await hashPassword(b.password) : null;
    if (this.rooms.size >= C.MAX_ROOMS) return { error: 'too_many_rooms', message: `Server đã đủ ${C.MAX_ROOMS} phòng` };
    let id;
    do id = crypto.randomBytes(4).toString('hex'); while (this.rooms.has(id));
    this.addRoom({ id, name, mapId: b.mapId, private: priv, passHash, botsEnabled: b.bots !== false, permanent: false, createdByIp: ip });
    return { roomId: id };
  }

  locked(ip) { return (this.fails.get(ip)?.lockedUntil ?? 0) > this.now(); }
  recordFail(ip) {
    const now = this.now();
    const f = this.fails.get(ip) ?? { times: [], lockedUntil: 0 };
    f.times = f.times.filter((t) => now - t < 60000);
    f.times.push(now);
    if (f.times.length > MAX_FAILS) { f.lockedUntil = now + LOCK_MS; f.times = []; }
    this.fails.set(ip, f);
  }

  // Trả { room, player, token } hoặc { error }.
  async join(roomId, { name, password, ip, conn, resume }) {
    let room = this.rooms.get(roomId);
    if (!room) return { error: 'room_not_found' };
    if (room.private) {
      if (this.locked(ip)) return { error: 'rate_limited' };
      if (!(await verifyPassword(password, room.passHash))) { this.recordFail(ip); return { error: 'wrong_password' }; }
    }
    room = this.rooms.get(roomId); // có thể đã bị xóa trong lúc kiểm tra mật khẩu
    if (!room) return { error: 'room_not_found' };
    const old = resume && this.tokens.get(resume);
    if (old && old.roomId === roomId && room.members.has(old.playerId)) { // vào lại sau khi rớt mạng: bỏ bản cũ
      this.leave(roomId, old.playerId);
      old.conn?.terminate?.();
    }
    if (room.members.size >= C.ROOM_SIZE) return { error: 'room_full' };
    const id = this.nextId++;
    const playerName = cleanText(name, 16) || 'Player' + (100 + Math.floor(this.rng() * 900));
    const token = crypto.randomBytes(12).toString('hex');
    room.members.set(id, { id, joinOrder: this.joinOrder++, conn, token });
    this.tokens.set(token, { roomId, playerId: id, conn });
    room.emptySince = null;
    if (!room.permanent && room.ownerId == null) room.ownerId = id;
    const player = room.game.addPlayer({ id, name: playerName });
    return { room, player, token };
  }

  leave(roomId, playerId) {
    const room = this.rooms.get(roomId);
    const m = room?.members.get(playerId);
    if (!m) return;
    room.members.delete(playerId);
    this.tokens.delete(m.token);
    room.game.removePlayer(playerId);
    if (room.ownerId === playerId) {
      const next = [...room.members.values()].sort((a, b) => a.joinOrder - b.joinOrder)[0];
      room.ownerId = next ? next.id : null;
      room.game.events.push({ type: 'owner', id: room.ownerId });
    }
    if (room.members.size === 0) room.emptySince = this.now();
  }

  // Phase 2: chỉ lưu công tắc (bot chạy thật ở Phase 5).
  setBots(roomId, playerId, enabled) {
    const room = this.rooms.get(roomId);
    if (!room) return { error: 'room_not_found' };
    if (room.permanent) return { error: 'not_allowed' };
    if (room.ownerId !== playerId) return { error: 'not_owner' };
    room.botsEnabled = !!enabled;
    room.game.events.push({ type: 'bots', enabled: room.botsEnabled });
    return { ok: true };
  }

  cleanup() {
    const now = this.now();
    for (const room of this.rooms.values()) {
      if (!room.permanent && room.members.size === 0 && now - room.emptySince >= C.ROOM_EMPTY_MS) this.rooms.delete(room.id);
    }
  }

  tick(dt) {
    for (const room of this.rooms.values()) room.game.step(dt);
    this.cleanup();
  }
}
