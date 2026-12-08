// Logic MỘT trận đấu. Không dính mạng: nhận input, chạy tick, trả trạng thái.
import { C } from '../shared/constants.js';
import { newBody, stepBody, collides } from '../shared/physics.js';

const num = (v, d = 0) => (Number.isFinite(v) ? v : d);
const r4 = (v) => Math.round(v * 1e4) / 1e4;

export class Game {
  constructor({ map, rng = Math.random, testMode = false }) {
    this.map = map;
    this.rng = rng;
    this.testMode = testMode;
    this.players = new Map();
    this.events = [];
    this.tick = 0;
  }

  addPlayer({ id, name, bot = false }) {
    const s = this.pickSpawn();
    const p = { id, name, bot, body: newBody(s), yaw: Math.atan2(s.x, s.z), pitch: 0, queue: [], credits: C.INPUT_BURST, lastSeq: 0, ackSeq: 0, idle: 0 };
    this.players.set(id, p);
    this.events.push({ type: 'join', id, name, bot });
    return p;
  }

  removePlayer(id) {
    if (this.players.delete(id)) this.events.push({ type: 'leave', id });
  }

  pickSpawn() {
    const free = this.map.spawns.filter((s) => ![...this.players.values()].some((p) => Math.hypot(p.body.x - s.x, p.body.z - s.z) < 2));
    const list = free.length ? free : this.map.spawns;
    return list[Math.floor(this.rng() * list.length)];
  }

  // Input từ người chơi (hoặc bot): kiểm tra hợp lệ rồi xếp hàng chờ tick.
  input(id, msg) {
    const p = this.players.get(id);
    if (!p || !msg) return;
    const seq = Math.floor(num(msg.seq));
    if (seq <= p.lastSeq) return;
    p.lastSeq = seq;
    const move = Array.isArray(msg.move) ? [num(msg.move[0]), num(msg.move[1])] : [0, 0];
    const input = { seq, move, yaw: num(msg.yaw, p.yaw), pitch: Math.max(-C.MAX_PITCH, Math.min(C.MAX_PITCH, num(msg.pitch))), jump: !!msg.jump };
    if (p.queue.length >= 8) p.queue.shift(); // gửi dồn quá nhiều: bỏ gói cũ
    p.queue.push(input);
  }

  teleport(id, x, y, z) {
    const p = this.players.get(id);
    if (!this.testMode || !p || !Number.isFinite(x + y + z) || collides(this.map, x, y, z)) return false;
    Object.assign(p.body, { x, y, z, vy: 0, onGround: false });
    return true;
  }

  step(dt) {
    this.tick++;
    for (const p of this.players.values()) {
      // Mỗi tick được xử lý trung bình 1 input → gửi nhanh hơn cũng không chạy nhanh hơn.
      p.credits = Math.min(C.INPUT_BURST, p.credits + 1);
      let done = 0;
      while (p.queue.length && p.credits >= 1) {
        const inp = p.queue.shift();
        p.credits--;
        p.yaw = inp.yaw; p.pitch = inp.pitch;
        stepBody(this.map, p.body, inp, dt);
        p.ackSeq = inp.seq;
        done++;
      }
      // Không có input (tab ẩn, mất mạng) quá nửa giây: vẫn chịu trọng lực.
      if (done) p.idle = 0;
      else if (++p.idle > C.TICK_RATE / 2) stepBody(this.map, p.body, { move: [0, 0], yaw: p.yaw }, dt);
    }
  }

  snapshot() {
    const players = [];
    for (const p of this.players.values()) {
      const b = p.body;
      players.push({ id: p.id, name: p.name, bot: p.bot, x: r4(b.x), y: r4(b.y), z: r4(b.z), vy: r4(b.vy), og: b.onGround, yaw: r4(p.yaw), pitch: r4(p.pitch) });
    }
    return { tick: this.tick, players, items: [], events: this.events };
  }

  flushEvents() { this.events = []; }
}
