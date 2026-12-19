// Phòng chơi: tạo/xóa, mật khẩu (chỉ lưu băm), chủ phòng, giới hạn. Không dính mạng.
import crypto from 'node:crypto';
import { promisify } from 'node:util';
import { C } from '../shared/constants.js';
import { MAPS } from '../shared/maps/index.js';
import { TEAMS, validTeam } from '../shared/teams.js';
import { Game } from './game.js';
import { Bot, BOT_NAMES } from './bot.js';
import { isGun } from '../shared/weapons.js';
import { CHARACTERS, SHIRT_COLORS } from '../shared/characters.js';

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
// v5: số bot muốn có — "auto" (lấp đủ 10) hoặc số nguyên 1–9 (luôn còn chỗ cho ít nhất 1 người).
export const validBotCount = (v) => v === 'auto' || (Number.isInteger(v) && v >= 1 && v <= C.ROOM_SIZE - 1);
const BAD_BOT_COUNT = { error: 'invalid_bot_count', message: 'Số lượng bot phải là "auto" hoặc số nguyên 1–9' };
// v5: cấp độ bot, áp dụng cho mọi bot trong phòng.
export const validBotLevel = (v) => typeof v === 'string' && Object.hasOwn(C.BOT_LEVELS, v);
const BAD_BOT_LEVEL = { error: 'invalid_bot_level', message: 'Cấp độ bot phải là "easy", "normal" hoặc "hard"' };

export const cleanText = (s, max) => String(s ?? '').normalize('NFC').replace(/[^\p{L}\p{M}\p{N} _.\-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, max);

export class Rooms {
  // bots = false: không bao giờ thêm bot (chỉ để test logic phòng của người thật).
  constructor({ now = Date.now, rng = Math.random, testMode = false, bots = true } = {}) {
    this.now = now;
    this.botsAllowed = bots;
    this.rng = rng;
    this.testMode = testMode;
    this.rooms = new Map();
    this.fails = new Map(); // ip -> { times: [], lockedUntil }
    this.tokens = new Map(); // token kết nối lại -> { roomId, playerId, conn }
    this.nextId = 1;
    this.joinOrder = 0;
    this.addRoom({ id: PUBLIC_ROOM_ID, name: 'Phòng chung', mapId: 'lab', private: false, botsEnabled: true, botCount: 'auto', botLevel: 'normal', permanent: true });
  }

  addRoom(o) {
    const room = { ...o, ownerId: null, members: new Map(), bots: new Map(), emptySince: this.now(), game: new Game({ map: MAPS[o.mapId], rng: this.rng, testMode: this.testMode }) };
    this.rooms.set(room.id, room);
    return room;
  }

  info(room) {
    const humans = room.members.size;
    return { id: room.id, name: room.name, mapId: room.mapId, humans, bots: room.bots.size, private: room.private, botsEnabled: room.botsEnabled, botCount: room.botCount, botLevel: room.botLevel, full: humans >= C.ROOM_SIZE, ...(room.game.siege && { teams: this.humansByTeam(room) }) };
  }

  // v8: số người thật mỗi phe (map hai phe)
  humansByTeam(room) { return Object.fromEntries(TEAMS.map(({ id }) => [id, [...room.members.keys()].filter((m) => room.game.players.get(m)?.team === id).length])); }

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
    const botCount = b.botCount === undefined ? 'auto' : b.botCount; // không gửi = Tự động; null hay giá trị lạ đều bị từ chối
    if (!validBotCount(botCount)) return BAD_BOT_COUNT;
    const botLevel = b.botLevel === undefined ? 'normal' : b.botLevel;
    if (!validBotLevel(botLevel)) return BAD_BOT_LEVEL;
    if (this.rooms.size >= C.MAX_ROOMS) return { error: 'too_many_rooms', message: `Server đã đủ ${C.MAX_ROOMS} phòng` };
    if ([...this.rooms.values()].filter((r) => r.createdByIp === ip).length >= C.ROOMS_PER_IP) return { error: 'ip_room_limit', message: `Mỗi máy chỉ tạo tối đa ${C.ROOMS_PER_IP} phòng` };
    const passHash = priv ? await hashPassword(b.password) : null;
    if (this.rooms.size >= C.MAX_ROOMS) return { error: 'too_many_rooms', message: `Server đã đủ ${C.MAX_ROOMS} phòng` };
    let id;
    do id = crypto.randomBytes(4).toString('hex'); while (this.rooms.has(id));
    this.addRoom({ id, name, mapId: b.mapId, private: priv, passHash, botsEnabled: b.bots !== false, botCount, botLevel, permanent: false, createdByIp: ip });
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
  async join(roomId, { name, password, ip, conn, resume, character, color, team }) {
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
    if (room.game.siege) { // v8: phe lạ / không gửi → vào phe ít người thật hơn
      const n = this.humansByTeam(room);
      if (!validTeam(team)) team = n.sol < n.civ ? 'sol' : 'civ';
      else if (n[team] >= C.SIEGE.TEAM_SIZE) return { error: 'team_full' };
    }
    const id = this.nextId++;
    const playerName = cleanText(name, 16) || 'Player' + (100 + Math.floor(this.rng() * 900));
    const token = crypto.randomBytes(12).toString('hex');
    room.members.set(id, { id, joinOrder: this.joinOrder++, conn, token });
    this.tokens.set(token, { roomId, playerId: id, conn });
    room.emptySince = null;
    if (!room.permanent && room.ownerId == null) room.ownerId = id;
    const player = room.game.addPlayer({ id, name: playerName, character, color, team });
    this.balance(room);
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
    this.balance(room);
  }

  // Hàm cân bằng DUY NHẤT (người vào/ra, đổi cài đặt, bật/tắt bot). Không có người thật thì không chạy bot.
  // Tự động: bot = 10 − người thật. Số cố định N (v5): bot = min(N, 10 − người thật).
  balance(room) {
    const humans = room.members.size, free = Math.max(0, C.ROOM_SIZE - humans);
    const want = this.botsAllowed && room.botsEnabled && humans > 0 ? (room.botCount === 'auto' ? free : Math.min(room.botCount, free)) : 0;
    if (room.game.siege) { // v8: thêm từng bot vào phe ít người hơn, tối đa TEAM_SIZE mỗi phe
      const n = this.humansByTeam(room), need = { civ: 0, sol: 0 };
      for (let i = 0; i < want; i++) need[n.sol + need.sol < n.civ + need.civ ? 'sol' : 'civ']++;
      const bots = (t) => [...room.bots.keys()].filter((b) => room.game.players.get(b).team === t).length;
      for (const { id } of TEAMS) while (bots(id) > need[id]) this.removeBot(room, this.botToRemove(room, id));
      for (const { id } of TEAMS) while (bots(id) < need[id]) this.addBot(room, id);
      return;
    }
    while (room.bots.size > want) this.removeBot(room, this.botToRemove(room));
    while (room.bots.size < want) this.addBot(room);
  }

  // Bớt bot: bot đang chết trước, rồi bot ở xa người thật nhất (không xóa bot đang đấu súng).
  botToRemove(room, team) {
    const g = room.game, humans = [...room.members.keys()].map((id) => g.players.get(id)).filter((h) => h?.alive);
    const far = (p) => (humans.length ? Math.min(...humans.map((h) => Math.hypot(h.body.x - p.body.x, h.body.y - p.body.y, h.body.z - p.body.z))) : 0);
    return [...room.bots.keys()].map((id) => g.players.get(id)).filter((p) => !team || p.team === team).sort((a, b) => (a.alive - b.alive) || far(b) - far(a))[0].id;
  }

  addBot(room, team) {
    const id = this.nextId++;
    const used = new Set([...room.game.players.values()].map((p) => p.name));
    const free = BOT_NAMES.filter((n) => !used.has('[BOT] ' + n));
    const name = '[BOT] ' + (free.length ? free[Math.floor(this.rng() * free.length)] : 'Bot' + id);
    // bot chọn mẫu nhân vật + màu áo ngẫu nhiên
    room.game.addPlayer({ id, name, bot: true, character: CHARACTERS[Math.floor(this.rng() * CHARACTERS.length)].id, color: SHIRT_COLORS[Math.floor(this.rng() * SHIRT_COLORS.length)], team });
    room.bots.set(id, new Bot(room.game, id, () => room.botLevel)); // một não bot, đọc cấp độ hiện tại của phòng
  }

  removeBot(room, id) {
    const p = room.game.players.get(id);
    if (p?.alive && isGun(p.weapon)) room.game.dropWeapon(p, 'leave'); // súng bot đang cầm rơi xuống đất
    room.game.removePlayer(id);
    room.bots.delete(id);
  }

  setBots(roomId, playerId, enabled) { return this.setRoomSettings(roomId, playerId, { botsEnabled: enabled }); }

  // Gói roomSettings: trường nào không gửi thì giữ nguyên. Sai một trường → không đổi gì.
  setRoomSettings(roomId, playerId, s = {}) {
    const room = this.rooms.get(roomId);
    if (!room) return { error: 'room_not_found' };
    if (room.permanent) return { error: 'not_allowed' };
    if (room.ownerId !== playerId) return { error: 'not_owner' };
    if (s.botCount !== undefined && !validBotCount(s.botCount)) return BAD_BOT_COUNT;
    if (s.botLevel !== undefined && !validBotLevel(s.botLevel)) return BAD_BOT_LEVEL;
    if (s.botsEnabled !== undefined) room.botsEnabled = !!s.botsEnabled;
    if (s.botCount !== undefined) room.botCount = s.botCount;
    if (s.botLevel !== undefined) room.botLevel = s.botLevel;
    room.game.events.push({ type: 'bots', enabled: room.botsEnabled, botCount: room.botCount, ...(s.botLevel !== undefined && { botLevel: room.botLevel }) }); // cấp độ: chỉ gửi khi đổi (client đọc cấp hiện tại ở state.room)
    this.balance(room);
    return { ok: true };
  }

  cleanup() {
    const now = this.now();
    for (const room of this.rooms.values()) {
      if (!room.permanent && room.members.size === 0 && now - room.emptySince >= C.ROOM_EMPTY_MS) this.rooms.delete(room.id);
    }
  }

  tick(dt) {
    for (const room of this.rooms.values()) {
      for (const bot of room.bots.values()) { const msg = bot.think(); if (msg) room.game.input(bot.id, msg); } // bot đi đúng đường input của người
      room.game.step(dt);
    }
    this.cleanup();
  }
}
