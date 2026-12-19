// Logic MỘT trận đấu. Không dính mạng: nhận input, chạy tick, trả trạng thái.
import { C } from '../shared/constants.js';
import { WEAPONS, MELEE, HEADSHOT_MULT, isGun, maxAmmo } from '../shared/weapons.js';
import { inPickRange, pickMode } from '../shared/items.js';
import { cleanCharacter, cleanColor } from '../shared/characters.js';
import { teamOf } from '../shared/teams.js';
import { Siege } from './siege.js';
import { nearMap } from '../shared/cells.js';
import { newBody, stepBody, collides, lookDir, rayBox, solids, eyeHeight } from '../shared/physics.js';

const num = (v, d = 0) => (Number.isFinite(v) ? v : d);
const r4 = (v) => Math.round(v * 1e4) / 1e4;
const R = C.PLAYER_RADIUS, H = C.PLAYER_HEIGHT, HEAD = C.PLAYER_HEIGHT - C.HEAD_HEIGHT; // đầu = 0.35m trên cùng, theo tư thế
const LAG_TICKS = Math.round((C.LAG_COMP_MS * C.TICK_RATE) / 1000);

export class Game {
  constructor({ map, rng = Math.random, testMode = false }) {
    this.map = map;
    this.rng = rng;
    this.testMode = testMode;
    this.players = new Map();
    this.events = [];
    this.tick = 0;
    this.history = []; // [{ tick, pos: Map(id → {x,y,z,h}) }] các tick gần nhất
    this.time = 0; // ms thời gian trận, tính từ số tick → giả lập được
    this.nextItemId = 1;
    this.items = (map.items || []).map((it) => ({ id: this.nextItemId++, type: it.type, x: it.x, y: it.y, z: it.z, active: true, respawnAt: 0, fixed: true }));
    this.siege = map.mode === 'siege' ? new Siege(this) : null; // v8
  }

  addPlayer({ id, name, bot = false, character, color, team }) {
    const p = { id, name, bot, character: cleanCharacter(character), color: cleanColor(color), body: null, yaw: 0, pitch: 0, queue: [], credits: C.INPUT_BURST, lastSeq: 0, ackSeq: 0, idle: 0, kills: 0, deaths: 0 };
    if (this.siege) { p.team = team; p.character = teamOf(team).character; }
    this.spawn(p);
    if (this.siege && !this.siege.joinsAlive) Object.assign(p, { alive: false, hp: 0, out: true }); // chờ ván sau
    this.players.set(id, p);
    this.events.push({ type: 'join', id, name, bot });
    return p;
  }

  removePlayer(id) {
    if (this.players.delete(id)) this.events.push({ type: 'leave', id });
  }

  // Hồi sinh ở điểm spawn xa người khác nhất, cầm dao (v3: bỏ xà beng), bất tử 2 giây.
  spawn(p) {
    const others = [...this.players.values()].filter((o) => o !== p && o.alive);
    let best = null, bestD = -1;
    for (const s of this.map.spawns) {
      if (s.team && s.team !== p.team && this.siege) continue;
      const d = others.length ? Math.min(...others.map((o) => Math.hypot(o.body.x - s.x, o.body.y - s.y, o.body.z - s.z))) : this.rng() * 100;
      if (d > bestD) { bestD = d; best = s; }
    }
    p.body = newBody(best);
    p.yaw = Math.atan2(best.x, best.z);
    p.pitch = 0;
    p.melee = MELEE;
    Object.assign(p, { alive: true, hp: C.MAX_HP, weapon: p.melee, ammo: 0, pickReq: false, alt: false, crouch: false, nextFire: 0, protectUntil: this.time + C.SPAWN_PROTECT_MS, respawnAt: 0, killedBy: null });
    if (this.siege) Object.assign(p, { weapon: 'pistol', ammo: WEAPONS.pistol.ammo, out: false, use: false, still: true, act: null });
    p.queue.length = 0;
    this.events.push({ type: 'melee_assigned', id: p.id, melee: p.melee });
  }

  // v8: đầu ván mới, mọi đồ trên map có lại, súng rơi biến mất.
  resetItems() {
    this.items = this.items.filter((it) => it.fixed);
    for (const it of this.items) { it.active = true; it.respawnAt = 0; }
  }

  input(id, msg) {
    const p = this.players.get(id);
    if (!p || !msg) return;
    const seq = Math.floor(num(msg.seq));
    if (seq <= p.lastSeq) return;
    p.lastSeq = seq;
    const move = Array.isArray(msg.move) ? [num(msg.move[0]), num(msg.move[1])] : [0, 0];
    const input = { seq, move, yaw: num(msg.yaw, p.yaw), pitch: Math.max(-C.MAX_PITCH, Math.min(C.MAX_PITCH, num(msg.pitch))), jump: !!msg.jump, crouch: !!msg.crouch, fire: !!msg.fire, alt: !!msg.alt, pick: !!msg.pick, use: msg.use === true,
      touch: msg.touch === true && !p.bot, // v7: chỉ đúng boolean true; bot không bao giờ được nới
      view: Number.isFinite(msg.view) ? Math.round(msg.view) : null }; // tick người bắn đang nhìn thấy (bù trễ)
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
        if (!this.siege && this.time >= p.respawnAt) { this.spawn(p); this.events.push({ type: 'respawn', id: p.id }); }
        continue;
      }
      p.credits = Math.min(C.INPUT_BURST, p.credits + 1);
      let done = 0;
      while (p.queue.length && p.credits >= 1 && p.alive) {
        const inp = p.queue.shift();
        p.credits--;
        p.yaw = inp.yaw; p.pitch = inp.pitch; p.alt = inp.alt; p.crouch = inp.crouch;
        if (this.siege) { p.use = inp.use; p.still = !inp.fire && !inp.jump && !inp.move[0] && !inp.move[1]; }
        if (inp.pick && !this.siege?.target(p)) p.pickReq = true; // v8: đứng ở nhiệm vụ thì E không đổi súng
        inp.weapon = p.weapon; // v6: tốc độ theo vũ khí server đang giữ, không tin client
        stepBody(nearMap(this.map, p.body.x, p.body.z), p.body, inp, dt);
        p.ackSeq = inp.seq;
        if (inp.fire) this.fire(p, inp.view, inp.touch);
        done++;
      }
      if (done) p.idle = 0;
      else if (++p.idle > C.TICK_RATE / 2) stepBody(nearMap(this.map, p.body.x, p.body.z), p.body, { move: [0, 0], yaw: p.yaw, crouch: p.crouch }, dt);
      if (p.alive) this.pickups(p);
    }
    for (const it of this.items) {
      if (!it.active && it.fixed && this.time >= it.respawnAt) it.active = true;
    }
    // súng rơi: bị nhặt hoặc quá 30 giây thì mất
    this.items = this.items.filter((it) => it.fixed || (it.active && this.time < it.expireAt));
    // Nhớ vị trí người còn sống ~200ms gần nhất để bù trễ khi bắn.
    const pos = new Map();
    for (const p of this.players.values()) if (p.alive) pos.set(p.id, { x: p.body.x, y: p.body.y, z: p.body.z, h: p.body.h });
    this.history.push({ tick: this.tick, pos });
    while (this.history[0].tick < this.tick - LAG_TICKS) this.history.shift();
    this.siege?.step();
  }

  // Máu/súng tự nhặt khi đi qua; súng khác loại chỉ đổi khi người chơi bấm Nhặt (luật mục 1).
  pickups(p) {
    for (const it of this.items) {
      if (!it.active || !inPickRange(it, p.body)) continue;
      const mode = pickMode(it, p);
      if (mode === 'auto') this.take(p, it);
      else if (mode === 'swap' && p.pickReq) { p.pickReq = false; this.dropWeapon(p, 'swap'); this.take(p, it); }
    }
    p.pickReq = false;
  }

  take(p, it) {
    if (it.type === 'health') p.hp = Math.min(C.MAX_HP, p.hp + C.HEALTH_PACK);
    else {
      const add = it.ammo ?? WEAPONS[it.type].ammo;
      if (p.weapon === it.type) p.ammo = Math.min(maxAmmo(it.type), p.ammo + add);
      else { p.weapon = it.type; p.ammo = add; }
    }
    it.active = false;
    if (it.fixed) it.respawnAt = this.time + (WEAPONS[it.type]?.strong ? C.ITEM_RESPAWN_STRONG_MS : C.ITEM_RESPAWN_MS);
    this.events.push({ type: 'pickup', id: p.id, item: it.id, itemType: it.type, weapon: p.weapon, ammo: p.ammo });
  }

  // Mặt sàn ngay dưới một điểm (để súng rơi nằm trên sàn).
  floorBelow(pos) {
    const b = newBody(pos);
    for (let i = 0; i < 120 && !b.onGround; i++) stepBody(nearMap(this.map, b.x, b.z), b, { move: [0, 0], yaw: 0 }, 1 / C.TICK_RATE);
    return b.y;
  }

  eye(p) { return [p.body.x, p.body.y + eyeHeight(p.body), p.body.z]; }

  // Bắn tức thì (hitscan) từ mắt theo hướng nhìn; tường chắn thì không trúng; trúng đầu x2.
  // view: tick mà người bắn đang thấy người khác (client vẽ người khác trễ ~100ms + ping). Người khác được
  // tua về vị trí lúc đó, tối đa LAG_COMP_MS trước; cũ hơn thì dùng mốc xa nhất còn nhớ.
  fire(p, view = null, touch = false) {
    if (this.time < p.nextFire) return;
    const w = WEAPONS[p.weapon];
    p.nextFire = this.time + w.fireMs;
    p.protectUntil = 0; // bắn là mất bất tử
    const o = this.eye(p);
    const spread = (p.alt && w.zoom ? w.zoomSpread : w.spread ?? 0) * (p.body.crouch ? C.CROUCH_SPREAD : 1);
    const aim = lookDir(p.yaw, p.pitch);
    const past = view == null ? null : this.history.find((h) => h.tick >= view) ?? null;
    for (let k = 0; k < (w.pellets ?? 1); k++) {
      let d = aim;
      if (spread) {
        d = [d[0] + (this.rng() - 0.5) * 2 * spread, d[1] + (this.rng() - 0.5) * 2 * spread, d[2] + (this.rng() - 0.5) * 2 * spread];
        const l = Math.hypot(...d); d = d.map((v) => v / l);
      }
      const hit = this.trace(p, o, d, w.range, past, !!w.pierce, touch && !w.melee); // dao không đổi hộp đánh
      const end = o.map((v, i) => r4(v + d[i] * hit.t));
      this.events.push({ type: 'shot', id: p.id, weapon: w.id, from: o.map(r4), to: end, hit: !!hit.target, ...(hit.through != null && { through: o.map((v, i) => r4(v + d[i] * hit.through)) }) });
      if (hit.target) this.damage(hit.target, w.damage * (hit.pierced ? w.pierceMult : 1) * (hit.head ? HEADSHOT_MULT : 1) * (w.backstab && this.behind(hit.target, p) ? w.backstab : 1), p, w.id, hit.head, hit.pierced);
    }
    if (!w.melee && --p.ammo <= 0) this.dropWeapon(p, 'empty');
  }

  // p đứng sau lưng q: góc giữa hướng nhìn ngang của q và hướng từ q tới p > 120°.
  behind(q, p) {
    const [lx, , lz] = lookDir(q.yaw, 0), dx = p.body.x - q.body.x, dz = p.body.z - q.body.z;
    return (lx * dx + lz * dz) / (Math.hypot(lx, lz) * Math.hypot(dx, dz) || 1) < Math.cos((120 * Math.PI) / 180);
  }

  // MỘT hàm tia đạn cho mọi phát bắn. v6: pierce = súng xuyên được ĐÚNG 1 hộp có cờ pierce; tia đi tiếp tới vật cản
  // thứ hai (hoặc sàn / hết tầm). through = khoảng cách điểm ra khỏi hộp đã xuyên; pierced = người trúng ở sau hộp đó.
  // v7: touch = người bắn dùng cảm ứng → bán kính ngang hộp thân và đầu × TOUCH_HIT_MULT (chiều cao giữ nguyên).
  trace(shooter, o, d, range, past = null, pierce = false, touch = false) {
    const m = touch ? C.TOUCH_HIT_MULT : 1, hr = 0.25 * m, br = R * m;
    const boxes = solids(this.map), ground = d[1] < 0 ? -o[1] / d[1] : Infinity;
    let wall = ground, first = -1;
    for (let i = 0; i < boxes.length; i++) { const h = rayBox(o, d, boxes[i]); if (h < wall) { wall = h; first = i; } }
    const wallIn = wall;
    let through = null;
    if (pierce && first >= 0 && this.map.boxes[first].pierce) {
      const out = rayBox(o, d, boxes[first], true);
      if (out < range) {
        through = out; wall = ground;
        for (let i = 0; i < boxes.length; i++) { if (i === first) continue; const h = rayBox(o, d, boxes[i]); if (h < wall) wall = h; }
      }
    }
    let t = Math.min(wall, range), target = null, head = false;
    for (const q of this.players.values()) {
      if (q === shooter || !q.alive || (shooter.team && q.team === shooter.team)) continue; // v8: đạn đi xuyên qua đồng đội
      const b = past ? past.pos.get(q.id) : q.body;
      if (!b) continue; // lúc đó chưa sống (mới hồi sinh): người bắn chưa thấy
      const top = b.y + (b.h ?? H); // hộp trúng đạn thấp xuống theo tư thế
      const th = rayBox(o, d, { minX: b.x - hr, maxX: b.x + hr, minY: top - HEAD, maxY: top, minZ: b.z - hr, maxZ: b.z + hr });
      const tb = rayBox(o, d, { minX: b.x - br, maxX: b.x + br, minY: b.y, maxY: top - HEAD, minZ: b.z - br, maxZ: b.z + br });
      const tq = Math.min(th, tb);
      if (tq < t) { t = tq; target = q; head = th <= tb; }
    }
    const pierced = !!target && through != null && t > wallIn;
    return { t, target, head, pierced, through: through != null && t > through ? through : null };
  }

  damage(q, amount, by, weapon, head = false, pierced = false) {
    if (!q.alive || this.time < q.protectUntil) return;
    if (this.siege && !this.siege.canHurt(by, q)) return;
    const dmg = amount; // v3: không còn giáp, trừ thẳng vào máu
    q.hp -= dmg;
    this.events.push({ type: 'hit', id: q.id, by: by?.id ?? null, dmg, head, pierced });
    if (q.hp > 0) return;
    q.hp = 0;
    q.alive = false;
    q.deaths++;
    q.killedBy = by?.name ?? null;
    q.respawnAt = this.time + C.RESPAWN_MS;
    this.siege?.onKill(q);
    if (isGun(q.weapon)) this.dropWeapon(q, 'death');
    if (by && by !== q) by.kills++;
    this.events.push({ type: 'kill', killer: by?.id ?? null, killerName: by?.name ?? null, victim: q.id, victimName: q.name, weapon, head, pierced, killerBot: !!by?.bot, victimBot: q.bot });
  }

  // Bỏ súng đang cầm, quay về món cận chiến của lượt này. Hết đạn ('empty'): súng văng mất. Chết / đổi súng: súng rơi tại chỗ
  // với số đạn còn lại, người khác nhặt được, mất sau 30 giây.
  dropWeapon(p, reason) {
    let item = null;
    if (isGun(p.weapon) && p.ammo > 0) {
      item = { id: this.nextItemId++, type: p.weapon, ammo: p.ammo, x: r4(p.body.x), y: r4(this.floorBelow(p.body)), z: r4(p.body.z), active: true, fixed: false, expireAt: this.time + C.DROP_TTL_MS };
      this.items.push(item);
    }
    this.events.push({ type: 'drop', id: p.id, weapon: p.weapon, reason, ammo: p.ammo, item: item?.id ?? null });
    p.weapon = p.melee;
    p.ammo = 0;
  }

  snapshot() {
    const players = [];
    for (const p of this.players.values()) {
      const b = p.body;
      players.push({ id: p.id, name: p.name, bot: p.bot, character: p.character, color: p.color, x: r4(b.x), y: r4(b.y), z: r4(b.z), vy: r4(b.vy), og: b.onGround, crouch: !!b.crouch, h: r4(b.h), yaw: r4(p.yaw), pitch: r4(p.pitch),
        alive: p.alive, hp: p.hp, weapon: p.weapon, melee: p.melee, ammo: p.ammo, kills: p.kills, deaths: p.deaths, prot: this.time < p.protectUntil,
        respawnIn: p.alive ? 0 : Math.max(0, Math.ceil(p.respawnAt - this.time)), killedBy: p.killedBy, ...(this.siege && { team: p.team, out: p.out }) });
    }
    const items = this.items.filter((i) => i.active).map(({ id, type, x, y, z, fixed }) => ({ id, type, x, y, z, drop: !fixed }));
    return { tick: this.tick, players, items, events: this.events, ...(this.siege && { siege: this.siege.snapshot() }) };
  }

  flushEvents() { this.events = []; }
}
