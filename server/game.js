// Logic MỘT trận đấu. Không dính mạng: nhận input, chạy tick, trả trạng thái.
import { C } from '../shared/constants.js';
import { WEAPONS, DEFAULT_WEAPON, HEADSHOT_MULT } from '../shared/weapons.js';
import { newBody, stepBody, collides, lookDir, rayBox, rayWorld } from '../shared/physics.js';

const num = (v, d = 0) => (Number.isFinite(v) ? v : d);
const r4 = (v) => Math.round(v * 1e4) / 1e4;
const R = C.PLAYER_RADIUS;

export class Game {
  constructor({ map, rng = Math.random, testMode = false }) {
    this.map = map;
    this.rng = rng;
    this.testMode = testMode;
    this.players = new Map();
    this.events = [];
    this.tick = 0;
    this.time = 0; // ms thời gian trận, tính từ số tick → giả lập được
    this.nextItemId = 1;
    this.items = (map.items || []).map((it) => ({ id: this.nextItemId++, weapon: it.type, x: it.x, y: it.y, z: it.z, active: true, respawnAt: 0, fixed: true }));
  }

  addPlayer({ id, name, bot = false }) {
    const p = { id, name, bot, body: null, yaw: 0, pitch: 0, queue: [], credits: C.INPUT_BURST, lastSeq: 0, ackSeq: 0, idle: 0, kills: 0, deaths: 0 };
    this.spawn(p);
    this.players.set(id, p);
    this.events.push({ type: 'join', id, name, bot });
    return p;
  }

  removePlayer(id) {
    if (this.players.delete(id)) this.events.push({ type: 'leave', id });
  }

  // Hồi sinh ở điểm spawn xa người khác nhất, cầm xà beng, bất tử 2 giây.
  spawn(p) {
    const others = [...this.players.values()].filter((o) => o !== p && o.alive);
    let best = null, bestD = -1;
    for (const s of this.map.spawns) {
      const d = others.length ? Math.min(...others.map((o) => Math.hypot(o.body.x - s.x, o.body.y - s.y, o.body.z - s.z))) : this.rng() * 100;
      if (d > bestD) { bestD = d; best = s; }
    }
    p.body = newBody(best);
    p.yaw = Math.atan2(best.x, best.z);
    p.pitch = 0;
    Object.assign(p, { alive: true, hp: C.MAX_HP, weapon: DEFAULT_WEAPON, ammo: 0, nextFire: 0, protectUntil: this.time + C.SPAWN_PROTECT_MS, respawnAt: 0, killedBy: null });
    p.queue.length = 0;
  }

  input(id, msg) {
    const p = this.players.get(id);
    if (!p || !msg) return;
    const seq = Math.floor(num(msg.seq));
    if (seq <= p.lastSeq) return;
    p.lastSeq = seq;
    const move = Array.isArray(msg.move) ? [num(msg.move[0]), num(msg.move[1])] : [0, 0];
    const input = { seq, move, yaw: num(msg.yaw, p.yaw), pitch: Math.max(-C.MAX_PITCH, Math.min(C.MAX_PITCH, num(msg.pitch))), jump: !!msg.jump, fire: !!msg.fire };
    if (p.queue.length >= 8) p.queue.shift();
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
    this.time = (this.tick * 1000) / C.TICK_RATE;
    for (const p of this.players.values()) {
      if (!p.alive) {
        p.queue.length = 0;
        if (this.time >= p.respawnAt) { this.spawn(p); this.events.push({ type: 'respawn', id: p.id }); }
        continue;
      }
      p.credits = Math.min(C.INPUT_BURST, p.credits + 1);
      let done = 0;
      while (p.queue.length && p.credits >= 1 && p.alive) {
        const inp = p.queue.shift();
        p.credits--;
        p.yaw = inp.yaw; p.pitch = inp.pitch;
        stepBody(this.map, p.body, inp, dt);
        p.ackSeq = inp.seq;
        if (inp.fire) this.fire(p);
        done++;
      }
      if (done) p.idle = 0;
      else if (++p.idle > C.TICK_RATE / 2) stepBody(this.map, p.body, { move: [0, 0], yaw: p.yaw }, dt);
      if (p.alive) this.pickups(p);
    }
    for (const it of this.items) {
      if (!it.active && it.fixed && this.time >= it.respawnAt) it.active = true;
    }
  }

  pickups(p) {
    for (const it of this.items) {
      if (!it.active || Math.hypot(it.x - p.body.x, it.z - p.body.z) > C.PICKUP_RADIUS || Math.abs(it.y - p.body.y) > 1.5) continue;
      if (p.weapon !== DEFAULT_WEAPON) continue; // Phase 3: chỉ nhặt khi đang cầm xà beng
      p.weapon = it.weapon;
      p.ammo = WEAPONS[it.weapon].ammo;
      it.active = false;
      it.respawnAt = this.time + C.ITEM_RESPAWN_MS;
      this.events.push({ type: 'pickup', id: p.id, weapon: it.weapon, item: it.id });
    }
  }

  eye(p) { return [p.body.x, p.body.y + C.EYE_HEIGHT, p.body.z]; }

  // Bắn tức thì (hitscan) từ mắt theo hướng nhìn; tường chắn thì không trúng; trúng đầu x2.
  fire(p) {
    if (this.time < p.nextFire) return;
    const w = WEAPONS[p.weapon];
    p.nextFire = this.time + w.fireMs;
    p.protectUntil = 0; // bắn là mất bất tử
    const o = this.eye(p);
    let d = lookDir(p.yaw, p.pitch);
    if (w.spread) {
      d = [d[0] + (this.rng() - 0.5) * 2 * w.spread, d[1] + (this.rng() - 0.5) * 2 * w.spread, d[2] + (this.rng() - 0.5) * 2 * w.spread];
      const l = Math.hypot(...d); d = d.map((v) => v / l);
    }
    const hit = this.trace(p, o, d, w.range);
    const end = o.map((v, i) => r4(v + d[i] * hit.t));
    this.events.push({ type: 'shot', id: p.id, weapon: w.id, from: o.map(r4), to: end, hit: !!hit.target });
    if (hit.target) this.damage(hit.target, w.damage * (hit.head ? HEADSHOT_MULT : 1), p, w.id, hit.head);
    if (!w.melee && --p.ammo <= 0) this.dropWeapon(p, 'empty');
  }

  trace(shooter, o, d, range) {
    let t = rayWorld(this.map, o, d, range), target = null, head = false;
    for (const q of this.players.values()) {
      if (q === shooter || !q.alive) continue;
      const b = q.body;
      const th = rayBox(o, d, { minX: b.x - 0.25, maxX: b.x + 0.25, minY: b.y + C.HEAD_HEIGHT, maxY: b.y + C.PLAYER_HEIGHT, minZ: b.z - 0.25, maxZ: b.z + 0.25 });
      const tb = rayBox(o, d, { minX: b.x - R, maxX: b.x + R, minY: b.y, maxY: b.y + C.HEAD_HEIGHT, minZ: b.z - R, maxZ: b.z + R });
      const tq = Math.min(th, tb);
      if (tq < t) { t = tq; target = q; head = th <= tb; }
    }
    return { t: Math.min(t, range), target, head };
  }

  damage(q, amount, by, weapon, head = false) {
    if (!q.alive || this.time < q.protectUntil) return;
    q.hp -= amount;
    this.events.push({ type: 'hit', id: q.id, by: by?.id ?? null, dmg: amount, head });
    if (q.hp > 0) return;
    q.hp = 0;
    q.alive = false;
    q.deaths++;
    q.killedBy = by?.name ?? null;
    q.respawnAt = this.time + C.RESPAWN_MS;
    q.weapon = DEFAULT_WEAPON; q.ammo = 0;
    if (by && by !== q) by.kills++;
    this.events.push({ type: 'kill', killer: by?.id ?? null, killerName: by?.name ?? null, victim: q.id, victimName: q.name, weapon, head, killerBot: !!by?.bot, victimBot: q.bot });
  }

  // Hết đạn: súng văng khỏi tay, quay về xà beng.
  dropWeapon(p, reason) {
    this.events.push({ type: 'drop', id: p.id, weapon: p.weapon, reason });
    p.weapon = DEFAULT_WEAPON;
    p.ammo = 0;
  }

  snapshot() {
    const players = [];
    for (const p of this.players.values()) {
      const b = p.body;
      players.push({ id: p.id, name: p.name, bot: p.bot, x: r4(b.x), y: r4(b.y), z: r4(b.z), vy: r4(b.vy), og: b.onGround, yaw: r4(p.yaw), pitch: r4(p.pitch),
        alive: p.alive, hp: p.hp, weapon: p.weapon, ammo: p.ammo, kills: p.kills, deaths: p.deaths, prot: this.time < p.protectUntil,
        respawnIn: p.alive ? 0 : Math.max(0, Math.ceil(p.respawnAt - this.time)), killedBy: p.killedBy });
    }
    const items = this.items.filter((i) => i.active).map(({ id, weapon, x, y, z }) => ({ id, weapon, x, y, z }));
    return { tick: this.tick, players, items, events: this.events };
  }

  flushEvents() { this.events = []; }
}
