import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../../server/game.js';
import { Rooms, PUBLIC_ROOM_ID } from '../../server/rooms.js';
import { C } from '../../shared/constants.js';
import { WEAPONS } from '../../shared/weapons.js';
import { MAPS } from '../../shared/maps/index.js';
import { newBody, stepBody, eyeHeight, collides, solids } from '../../shared/physics.js';
import { fakeClock } from '../helpers.js';

const DT = 1 / C.TICK_RATE;
const seeded = (seed = 7) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const arena = (boxes = []) => ({ id: 'arena', boxes, bounds: { minX: -30, maxX: 30, minZ: -30, maxZ: 30 }, spawns: [{ x: -20, y: 0, z: -20 }, { x: 20, y: 0, z: 20 }], items: [] });
const settle = (map, body, input, n = 15) => { for (let i = 0; i < n; i++) stepBody(map, body, input, DT); return body; };

// A đứng (0,-10) nhìn về +z (yaw π), B ở (0,0,0). Bắn 1 phát súng lục (rng 0.5 → không tản) với pitch nhắm vào độ cao y.
function duel(map = arena()) {
  const g = new Game({ map, rng: () => 0.5 });
  const a = g.addPlayer({ id: 1, name: 'A' }), b = g.addPlayer({ id: 2, name: 'B' });
  a.protectUntil = b.protectUntil = 0;
  Object.assign(a.body, { x: 0, y: 0, z: -10, vy: 0, onGround: true });
  Object.assign(b.body, { x: 0, y: 0, z: 0, vy: 0, onGround: true });
  let seq = 0;
  const pose = (crouch, ticks = 10) => { for (let i = 0; i < ticks; i++) { g.input(2, { seq: ++seq, move: [0, 0], yaw: 0, crouch }); g.step(DT); } };
  const shoot = (y, view = null) => {
    a.weapon = 'pistol'; a.ammo = WEAPONS.pistol.ammo; a.nextFire = 0;
    const hp = b.hp;
    g.input(1, { seq: 1000 + g.tick, move: [0, 0], yaw: Math.PI, pitch: Math.atan2(y - eyeHeight(a.body), 10), fire: true, view });
    g.step(DT);
    const hit = b.hp < hp; b.hp = 100; return hit;
  };
  return { g, a, b, pose, shoot };
}

test('ngồi → hộp trúng đạn thấp lại: tia ngang đầu người đứng trượt người đang ngồi', () => {
  const { b, pose, shoot } = duel();
  pose(false);
  assert.ok(shoot(1.6), 'đứng: trúng đầu');
  pose(true);
  assert.equal(b.body.crouch, true);
  assert.ok(Math.abs(b.body.h - C.CROUCH_HEIGHT) < 1e-9);
  assert.ok(Math.abs(eyeHeight(b.body) - 0.95) < 1e-9 && Math.abs(eyeHeight(newBody({ x: 0, y: 0, z: 0 })) - 1.65) < 1e-9, 'tầm mắt 0.95 / 1.65');
  assert.equal(shoot(1.6), false, 'ngồi: tia ngang đầu người đứng phải trượt');
  assert.ok(shoot(0.6), 'ngồi: bắn vào thân thấp vẫn trúng');
});

test('ngồi sau thùng cao 1.1m → bắn từ phía bên kia không trúng; đứng dậy → trúng', () => {
  // thùng sát trước mặt B (phía A)
  const { pose, shoot } = duel(arena([{ type: 'crate', x: 0, y: 0, z: -0.85, w: 2, h: 1.1, d: 0.8 }]));
  pose(true);
  for (const y of [0.3, 0.6, 0.9, 1.0]) assert.equal(shoot(y), false, `ngồi: tia nhắm độ cao ${y} phải vướng thùng`);
  pose(false);
  assert.ok(shoot(1.6), 'đứng dậy: trúng đầu');
});

test('thả nút dưới trần thấp → vẫn ngồi; đi ra khỏi chỗ thấp → tự đứng; ngồi dưới trần thì không nhảy, chỗ thoáng thì đứng dậy nhảy (v3)', () => {
  const map = arena([{ type: 'wall', x: 0, y: 1.3, z: 0, w: 4, h: 1, d: 4 }]); // trần thấp 1.3m phủ x,z ∈ [-2, 2]
  const body = newBody({ x: 0, y: 0, z: 0 });
  settle(map, body, { move: [0, 0], yaw: 0, crouch: true });
  assert.equal(body.crouch, true);
  settle(map, body, { move: [0, 0], yaw: 0, crouch: false });
  assert.equal(body.crouch, true, 'dưới trần: thả nút vẫn ngồi');
  assert.ok(body.h <= C.CROUCH_HEIGHT + 1e-9 && !collides(map, body.x, body.y, body.z, body.h));
  settle(map, body, { move: [0, 1], yaw: 0, crouch: false }, 45); // đi về -z, ra khỏi trần
  assert.ok(body.z < -2.5);
  assert.equal(body.crouch, false, 'ra chỗ thoáng: tự đứng');
  assert.ok(Math.abs(body.h - C.PLAYER_HEIGHT) < 1e-9);
  const b2 = settle(arena(), newBody({ x: 0, y: 0, z: 0 }), { move: [0, 0], yaw: 0, crouch: true });
  const under = settle(map, newBody({ x: 0, y: 0, z: 0 }), { move: [0, 0], yaw: 0, crouch: true }); // v3: dưới trần thấp → không nhảy
  stepBody(map, under, { move: [0, 0], yaw: 0, crouch: true, jump: true }, DT);
  assert.ok(under.vy <= 0 && under.crouch, 'dưới trần: ngồi không nhảy được');
  stepBody(arena(), b2, { move: [0, 0], yaw: 0, crouch: true, jump: true }, DT);
  assert.ok(b2.vy > 0 && !b2.crouch, 'v3: chỗ thoáng: đứng dậy và nhảy');
});

test('lối chui thấp ở map lab: đứng không qua được, ngồi qua được', () => {
  for (const s of [1, -1]) {
    const go = (crouch) => settle(MAPS.lab, newBody({ x: s * 4, y: 0, z: s * 28 }), { move: [0, 1], yaw: s > 0 ? Math.PI : 0, crouch }, 4 * C.TICK_RATE);
    assert.ok(s * go(false).z < 30.5, `đứng: bị chặn (s=${s})`);
    assert.ok(s * go(true).z > 32, `ngồi: chui qua (s=${s})`);
  }
});

test('tốc độ khi ngồi ≤ 3 m/s; client gửi vector di chuyển dài hơn → server vẫn chặn', () => {
  const g = new Game({ map: arena(), rng: () => 0.5 });
  const p = g.addPlayer({ id: 1, name: 'A' });
  Object.assign(p.body, { x: 0, y: 0, z: 0, vy: 0, onGround: true });
  for (let i = 1; i <= 10; i++) { g.input(1, { seq: i, move: [0, 0], yaw: 0, crouch: true }); g.step(DT); }
  for (let i = 11; i <= 40; i++) {
    const before = { x: p.body.x, z: p.body.z };
    g.input(1, { seq: i, move: [10, 10], yaw: 0, crouch: true });
    g.step(DT);
    assert.ok(Math.hypot(p.body.x - before.x, p.body.z - before.z) <= C.CROUCH_SPEED * DT + 1e-9);
  }
});

test('bù trễ dùng đúng tư thế lúc người bắn nhìn thấy (200ms trước)', () => {
  // B ngồi ở T0 rồi đứng lên: A thấy B đang ngồi → bắn ngang đầu người đứng phải trượt
  let d = duel(); d.pose(true); let t0 = d.g.tick; d.pose(false, 4);
  assert.equal(d.shoot(1.6, t0), false, 'lúc A nhìn thấy B đang ngồi');
  assert.ok(d.shoot(1.6), 'không bù trễ (B đang đứng): trúng');
  // B đứng ở T0 rồi ngồi xuống: A thấy B đứng → bắn đầu vẫn trúng
  d = duel(); d.pose(false); t0 = d.g.tick; d.pose(true, 4);
  assert.ok(d.shoot(1.6, t0), 'lúc A nhìn thấy B đang đứng');
  assert.equal(d.shoot(1.6), false, 'không bù trễ (B đang ngồi): trượt');
});

test('bot ngồi đi qua đúng game.input; trận giả lập 3 phút có bot ngồi nấp', async () => {
  const rooms = new Rooms({ now: fakeClock(), rng: seeded() });
  await rooms.join(PUBLIC_ROOM_ID, { name: 'A', ip: '1.1.1.1', conn: null });
  const g = rooms.rooms.get(PUBLIC_ROOM_ID).game;
  const viaInput = new Set(), crouched = new Set();
  const low = solids(g.map).filter((s) => s.maxY - s.minY >= 0.9 && s.maxY - s.minY <= 1.3 && s.minY < 0.1);
  const input = g.input.bind(g);
  g.input = (id, msg) => { if (msg?.crouch && g.players.get(id)?.bot) viaInput.add(id); return input(id, msg); };
  for (let i = 0; i < 180 * C.TICK_RATE; i++) {
    rooms.tick(DT);
    g.flushEvents();
    for (const p of g.players.values()) {
      if (!p.bot || !p.alive || !p.body.crouch) continue;
      assert.ok(viaInput.has(p.id), 'bot ngồi mà không qua game.input');
      const b = p.body;
      if (low.some((c) => Math.hypot(Math.max(c.minX - b.x, 0, b.x - c.maxX), Math.max(c.minZ - b.z, 0, b.z - c.maxZ)) <= 1.5)) crouched.add(p.id);
    }
  }
  assert.ok(crouched.size > 0, 'có bot ngồi nấp cạnh vật cản thấp trong 3 phút');
});
