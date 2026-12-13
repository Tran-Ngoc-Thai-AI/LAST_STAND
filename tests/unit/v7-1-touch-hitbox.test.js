// v7 Phase V7-1: người bắn bằng cảm ứng được nới bán kính ngang hộp trúng đạn × TOUCH_HIT_MULT (trong Game.trace()).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../../server/game.js';
import { C } from '../../shared/constants.js';
import { WEAPONS, HEADSHOT_MULT } from '../../shared/weapons.js';
import { MAPS } from '../../shared/maps/index.js';

const DT = 1 / C.TICK_RATE;
const seeded = (seed = 7) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const arena = (boxes = []) => ({ id: 'arena', boxes, bounds: { minX: -400, maxX: 400, minZ: -400, maxZ: 400 }, spawns: [{ x: 50, y: 0, z: 50 }, { x: -50, y: 0, z: 50 }], items: [] });

// A đứng (0,0,0) nhìn thẳng -Z (yaw 0). B đứng lệch ngang x = off ở z = bz. aimY: độ cao tia khi tới B.
function setup(boxes = [], { botShooter = false } = {}) {
  const g = new Game({ map: arena(boxes), rng: () => 0.5 }); // rng 0.5 → tản đạn = 0
  const a = g.addPlayer({ id: 1, name: 'A', bot: botShooter }), b = g.addPlayer({ id: 2, name: 'B' });
  a.protectUntil = b.protectUntil = 0;
  Object.assign(a.body, { x: 0, y: 0, z: 0, vy: 0, onGround: true });
  let seq = 0;
  const shoot = (w, { off = 0, bz = -10, aimY = 1.0, touch, view, move = true } = {}) => {
    if (move) Object.assign(b.body, { x: off, y: 0, z: bz, vy: 0, onGround: true });
    Object.assign(a, { weapon: w, ammo: WEAPONS[w].ammo ?? 0, nextFire: 0, alt: false });
    b.hp = 1000; b.alive = true; g.flushEvents();
    g.input(1, { seq: ++seq, move: [0, 0], yaw: 0, pitch: Math.atan2(aimY - 1.65, Math.abs(bz)), fire: true, view, ...(touch !== undefined && { touch }) });
    g.step(DT);
    return 1000 - b.hp;
  };
  return { g, a, b, shoot };
}

test('hằng số: TOUCH_HIT_MULT = 1.25 (thân 0.4 → 0.5 m, đầu 0.25 → 0.3125 m)', () => {
  assert.equal(C.TOUCH_HIT_MULT, 1.25);
  assert.equal(C.PLAYER_RADIUS * C.TOUCH_HIT_MULT, 0.5);
});

test('thân lệch ngang 0.45 m: máy tính trượt, cảm ứng trúng; lệch 0.55 m: cả hai trượt', () => {
  const s = setup();
  assert.equal(s.shoot('rifle', { off: 0.45 }), 0, 'máy tính 0.45');
  assert.equal(s.shoot('rifle', { off: 0.45, touch: false }), 0, 'touch:false 0.45');
  assert.equal(s.shoot('rifle', { off: 0.45, touch: true }), WEAPONS.rifle.damage, 'cảm ứng 0.45');
  assert.equal(s.shoot('rifle', { off: 0.55 }), 0, 'máy tính 0.55');
  assert.equal(s.shoot('rifle', { off: 0.55, touch: true }), 0, 'cảm ứng 0.55');
  assert.equal(s.shoot('rifle', { off: 0.3 }), WEAPONS.rifle.damage, 'máy tính trong hộp cũ vẫn trúng');
});

test('đầu lệch 0.28 m ở độ cao đầu: cảm ứng trúng đầu (× 2), máy tính không trúng đầu', () => {
  const s = setup();
  assert.equal(s.shoot('rifle', { off: 0.28, aimY: 1.65 }), 0, 'máy tính');
  assert.equal(s.shoot('rifle', { off: 0.28, aimY: 1.65, touch: true }), WEAPONS.rifle.damage * HEADSHOT_MULT, 'cảm ứng');
  assert.equal(s.g.events.find((e) => e.type === 'hit').head, true);
});

test('chiều cao không đổi: bắn sát trên đỉnh đầu → cả hai trượt; người ngồi vẫn thấp như cũ', () => {
  const s = setup();
  assert.equal(s.shoot('rifle', { aimY: C.PLAYER_HEIGHT + 0.05 }), 0, 'máy tính');
  assert.equal(s.shoot('rifle', { aimY: C.PLAYER_HEIGHT + 0.05, touch: true }), 0, 'cảm ứng');
  Object.assign(s.b.body, { x: 0, y: 0, z: -10, h: C.CROUCH_HEIGHT });
  assert.equal(s.shoot('rifle', { aimY: C.CROUCH_HEIGHT + 0.05, touch: true, move: false }), 0, 'trên đầu người ngồi');
});

test('touch không phải đúng boolean true ("true", 1, {}, null) → coi là máy tính', () => {
  for (const v of ['true', 1, {}, null, [true]]) assert.equal(setup().shoot('rifle', { off: 0.45, touch: v }), 0, JSON.stringify(v));
});

test('bot không bao giờ được nới (kể cả nếu input có touch: true); input của bot không có cờ touch', async () => {
  const s = setup([], { botShooter: true });
  assert.equal(s.shoot('rifle', { off: 0.45, touch: true }), 0);
  const { Rooms, PUBLIC_ROOM_ID } = await import('../../server/rooms.js');
  const rooms = new Rooms({ now: () => 0, rng: seeded() });
  await rooms.join(PUBLIC_ROOM_ID, { name: 'A', ip: '1.2.3.4', conn: null });
  const room = rooms.rooms.get(PUBLIC_ROOM_ID);
  assert.ok(room.bots.size > 0);
  let msgs = 0;
  for (let i = 0; i < 90; i++) {
    for (const bot of room.bots.values()) { const m = bot.think(); if (m) { msgs++; assert.ok(!('touch' in m), 'bot.think() không gửi touch'); room.game.input(bot.id, m); } }
    room.game.step(DT);
  }
  assert.ok(msgs > 0);
  for (const p of room.game.players.values()) if (p.bot) assert.ok(p.queue.every((q) => q.touch === false));
});

test('shotgun: mỗi viên dùng hộp nới; dao không đổi tầm / hộp đánh', () => {
  const sg = WEAPONS.shotgun;
  assert.equal(setup().shoot('shotgun', { off: 0.45 }), 0);
  assert.equal(setup().shoot('shotgun', { off: 0.45, touch: true }), sg.damage * (sg.pellets ?? 1), 'mọi viên trúng');
  for (const touch of [false, true]) {
    assert.equal(setup().shoot('knife', { off: 0.45, bz: -1.2, touch }), 0, `dao lệch 0.45, touch ${touch}`);
    assert.ok(setup().shoot('knife', { off: 0.3, bz: -1.2, touch }) > 0, `dao lệch 0.3, touch ${touch}`);
    assert.equal(setup().shoot('knife', { bz: -(WEAPONS.knife.range + 0.45), touch }), 0, `dao ngoài tầm, touch ${touch}`);
  }
});

test('bắn xuyên (v6) + hộp nới: vật cản vẫn chắn súng không xuyên; súng xuyên trúng đúng × pierceMult', () => {
  const crate = { type: 'crate_small', x: 0, y: 0, z: -5, w: 4, h: 3, d: 0.6, pierce: true };
  assert.equal(setup([crate]).shoot('rifle', { off: 0.45, touch: true }), 0, 'súng trường bị chắn');
  assert.equal(setup([{ ...crate, type: 'wall', d: 1, pierce: undefined }]).shoot('sniper', { off: 0.45, touch: true }), 0, 'tường 1m chắn');
  const w = WEAPONS.sniper;
  assert.equal(setup([crate]).shoot('sniper', { off: 0.45, touch: true }), w.damage * w.pierceMult, 'xuyên + nới');
  assert.equal(setup([crate]).shoot('sniper', { off: 0.45 }), 0, 'xuyên, máy tính vẫn trượt vì lệch 0.45');
  // vật cản hẹp: hộp nới không "vượt" qua cạnh vật cản — tia chạm mép tường thì vẫn bị chắn
  assert.equal(setup([{ type: 'wall', x: 0.2, y: 0, z: -5, w: 0.6, h: 3, d: 1 }]).shoot('rifle', { off: 0.45, touch: true }), 0, 'tia vào tường trước');
});

test('bù trễ vẫn đúng với hộp nới: B ở x = 0.45 lúc A nhìn thấy, rồi chạy đi', () => {
  const LAG_TICKS = Math.round((C.LAG_COMP_MS * C.TICK_RATE) / 1000);
  const run = (touch) => {
    const s = setup();
    Object.assign(s.b.body, { x: 0.45, y: 0, z: -10, vy: 0, onGround: true });
    s.g.step(DT);
    const t0 = s.g.tick;
    for (let i = 0; i < LAG_TICKS - 2; i++) { s.b.body.x = Math.min(3, s.b.body.x + 0.5); s.g.step(DT); }
    return s.shoot('rifle', { touch, view: t0, move: false });
  };
  assert.equal(run(true), WEAPONS.rifle.damage, 'cảm ứng, tua về chỗ cũ → trúng');
  assert.equal(run(false), 0, 'máy tính, tua về chỗ cũ (lệch 0.45) → trượt');
  const s = setup();
  Object.assign(s.b.body, { x: 0.45, y: 0, z: -10 }); s.g.step(DT);
  for (let i = 0; i < 5; i++) { s.b.body.x += 0.5; s.g.step(DT); }
  assert.equal(s.shoot('rifle', { touch: true, move: false }), 0, 'không gửi view → không tua, B đã chạy xa');
});

test('đổi thiết bị giữa trận (cảm ứng → chuột): phát bắn kế tiếp dùng hộp thường', () => {
  const s = setup();
  assert.equal(s.shoot('rifle', { off: 0.45, touch: true }), WEAPONS.rifle.damage);
  assert.equal(s.shoot('rifle', { off: 0.45, touch: false }), 0);
  assert.equal(s.shoot('rifle', { off: 0.45 }), 0);
  assert.equal(s.shoot('rifle', { off: 0.45, touch: true }), WEAPONS.rifle.damage, 'quay lại cảm ứng');
});

// ---- Cân bằng (giả lập, seed cố định) ----
// 1-đấu-1 trên map lab: A ở hành lang (-15, 0, -35) bắn B cách 15 m, B đứng lệch ngẫu nhiên ±0.6 m quanh (0, 0, -35) (đang chạy).
// Người ngắm vào tâm thân B + sai số góc Gauss: máy tính σ = 0.8°, cảm ứng σ = 1.2° (ngắm bằng ngón cái kém hơn chuột).
export function balance({ weapon, sigmaDeg, touch, shots = 3000, seed = 11 }) {
  const rand = seeded(seed);
  const gauss = () => Math.sqrt(-2 * Math.log(rand() || 1e-9)) * Math.cos(2 * Math.PI * rand());
  const g = new Game({ map: MAPS.lab, rng: seeded(seed + 1) });
  const a = g.addPlayer({ id: 1, name: 'A' }), b = g.addPlayer({ id: 2, name: 'B' });
  const sig = (sigmaDeg * Math.PI) / 180;
  let hits = 0, seq = 0;
  for (let i = 0; i < shots; i++) {
    Object.assign(a.body, { x: -15, y: 0, z: -35, vy: 0, onGround: true, h: C.PLAYER_HEIGHT });
    Object.assign(b.body, { x: (rand() - 0.5) * 1.2, y: 0, z: -35 + (rand() - 0.5) * 1.2, vy: 0, onGround: true, h: C.PLAYER_HEIGHT });
    Object.assign(a, { weapon, ammo: 999, nextFire: 0, alt: false, alive: true, hp: 100, protectUntil: 0 });
    Object.assign(b, { alive: true, hp: 1000, protectUntil: 0 });
    a.queue.length = b.queue.length = 0;
    const dx = b.body.x - a.body.x, dz = b.body.z - a.body.z, dist = Math.hypot(dx, dz);
    const yaw = Math.atan2(-dx, -dz) + gauss() * sig, pitch = Math.atan2(1.0 - 1.65, dist) + gauss() * sig;
    g.input(1, { seq: ++seq, move: [0, 0], yaw, pitch, fire: true, touch });
    g.step(DT);
    if (b.hp < 1000) hits++;
  }
  return hits / shots;
}

test('cân bằng: cảm ứng có nới gần bằng máy tính, không vượt quá 10 điểm %', (t) => {
  for (const weapon of ['rifle', 'smg']) {
    const pc = balance({ weapon, sigmaDeg: 0.8, touch: false });
    const narrow = balance({ weapon, sigmaDeg: 1.2, touch: false });
    const wide = balance({ weapon, sigmaDeg: 1.2, touch: true });
    t.diagnostic(`${weapon}: máy tính ${(pc * 100).toFixed(1)}% | cảm ứng không nới ${(narrow * 100).toFixed(1)}% | cảm ứng có nới ${(wide * 100).toFixed(1)}%`);
    assert.ok(wide > narrow, `${weapon}: nới phải tăng tỉ lệ trúng`);
    assert.ok(wide - pc <= 0.10, `${weapon}: cảm ứng có nới không vượt máy tính quá 10 điểm`);
    assert.ok(pc - wide < pc - narrow, `${weapon}: nới thu hẹp khoảng cách với máy tính`);
  }
});
