import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../../server/game.js';
import { C } from '../../shared/constants.js';
import { WEAPONS } from '../../shared/weapons.js';
import { collides } from '../../shared/physics.js';
import { MAPS } from '../../shared/maps/index.js';

const DT = 1 / C.TICK_RATE;
// Sân trống 60×60, có 1 bức tường ở x = 10.
const arena = (extra = {}) => ({
  id: 'arena', boxes: [{ x: 10, y: 0, z: 0, w: 1, h: 5, d: 6 }], bounds: { minX: -30, maxX: 30, minZ: -30, maxZ: 30 },
  spawns: [{ x: -20, y: 0, z: -20 }, { x: 20, y: 0, z: 20 }, { x: -20, y: 0, z: 20 }, { x: 20, y: 0, z: -20 }], items: [], ...extra,
});
function setup(map = arena()) {
  let seed = 7;
  const g = new Game({ map, rng: () => ((seed = (seed * 16807) % 2147483647) / 2147483647) });
  const a = g.addPlayer({ id: 1, name: 'A' }), b = g.addPlayer({ id: 2, name: 'B' });
  for (const p of [a, b]) p.protectUntil = 0;
  const place = (p, x, z, y = 0) => Object.assign(p.body, { x, y, z, vy: 0, onGround: true });
  let seq = 0;
  const act = (p, over = {}) => g.input(p.id, { seq: ++seq + p.id * 1e6, move: [0, 0], yaw: p.yaw, pitch: 0, ...over });
  const tick = (n = 1) => { for (let i = 0; i < n; i++) g.step(DT); };
  return { g, a, b, place, act, tick };
}
// yaw để nhìn từ p tới điểm (x,z)
const aimYaw = (p, x, z) => Math.atan2(-(x - p.body.x), -(z - p.body.z));
const give = (p, w) => { p.weapon = w; p.ammo = WEAPONS[w].ammo ?? 0; };

test('tia bắn trúng nhân vật; có tường chắn thì không trúng; trúng đầu x2', () => {
  const s = setup();
  give(s.a, 'pistol');
  s.place(s.a, 0, -5); s.place(s.b, 0, 5);
  s.act(s.a, { fire: true, yaw: aimYaw(s.a, 0, 5), pitch: -0.05 }); s.tick();
  assert.equal(s.b.hp, 100 - WEAPONS.pistol.damage, 'thân');
  s.tick(10);
  // ngắm vào đầu: đầu cao 1.45–1.8m, mắt ở 1.6m → bắn ngang
  s.act(s.a, { fire: true, yaw: aimYaw(s.a, 0, 5), pitch: 0 }); s.tick();
  assert.equal(s.b.hp, 100 - 3 * WEAPONS.pistol.damage, 'đầu x2');
  assert.ok(s.g.events.some((e) => e.type === 'hit' && e.head));
  // tường ở x = 10 chắn giữa A(5,0) và B(15,0)
  s.tick(10);
  const hp = s.b.hp;
  s.place(s.a, 5, 0); s.place(s.b, 15, 0);
  s.act(s.a, { fire: true, yaw: aimYaw(s.a, 15, 0), pitch: -0.05 }); s.tick();
  assert.equal(s.b.hp, hp, 'tường phải chắn đạn');
});

// v2 Phase 11: hồi sinh cầm xà beng HOẶC dao (luật mới, plan v2 mục 2)
test('B hết máu → alive=false → sau đúng 5000ms thì alive=true, HP=100, ở spawn hợp lệ, cầm xà beng hoặc dao', () => {
  const s = setup();
  give(s.a, 'pistol'); give(s.b, 'pistol');
  s.place(s.a, 0, -5); s.place(s.b, 0, 5);
  s.b.hp = 10;
  s.act(s.a, { fire: true, yaw: aimYaw(s.a, 0, 5), pitch: -0.05 }); s.tick();
  assert.equal(s.b.alive, false);
  assert.equal(s.b.weapon, 'knife'); // v3: chỉ còn dao
  const diedAt = s.g.time;
  for (;;) {
    s.tick();
    if (s.g.time - diedAt >= C.RESPAWN_MS) break;
    assert.equal(s.b.alive, false, `sống lại sớm ở ${s.g.time - diedAt}ms`);
  }
  assert.equal(s.g.time - diedAt, 5000);
  assert.equal(s.b.alive, true);
  assert.equal(s.b.hp, 100);
  assert.equal(s.b.weapon, 'knife'); // v3: chỉ còn dao
  assert.equal(s.b.weapon, s.b.melee);
  assert.ok(s.g.map.spawns.some((sp) => sp.x === s.b.body.x && sp.z === s.b.body.z));
  assert.ok(!collides(s.g.map, s.b.body.x, s.b.body.y, s.b.body.z));
});

test('hồi sinh ở điểm spawn xa người khác nhất', () => {
  const s = setup();
  s.place(s.a, -20, -20);
  s.g.spawn(s.b);
  assert.deepEqual([s.b.body.x, s.b.body.z], [20, 20]);
});

test('đang bất tử không mất máu; bắn thì mất bất tử', () => {
  const s = setup();
  give(s.a, 'pistol');
  s.place(s.a, 0, -5); s.place(s.b, 0, 5);
  s.b.protectUntil = s.g.time + 2000;
  s.act(s.a, { fire: true, yaw: aimYaw(s.a, 0, 5), pitch: -0.05 }); s.tick();
  assert.equal(s.b.hp, 100);
  s.act(s.b, { fire: true }); s.tick();
  assert.equal(s.b.protectUntil, 0);
  s.tick(10);
  s.act(s.a, { fire: true, yaw: aimYaw(s.a, 0, 5), pitch: -0.05 }); s.tick();
  assert.ok(s.b.hp < 100);
});

test('spam lệnh bắn không bắn nhanh hơn tốc độ cho phép', () => {
  const s = setup();
  give(s.a, 'pistol');
  s.place(s.a, 0, -5); s.place(s.b, -20, 20);
  for (let i = 0; i < C.TICK_RATE; i++) { for (let k = 0; k < 10; k++) s.act(s.a, { fire: true }); s.tick(); }
  const shots = WEAPONS.pistol.ammo - s.a.ammo;
  assert.ok(shots <= Math.ceil(1000 / WEAPONS.pistol.fireMs) + 1, `${shots} phát trong 1 giây`);
  assert.ok(shots >= 3);
});

// v3: bỏ xà beng → test cùng luật với dao (tầm 1.5m)
test('dao đánh trúng trong tầm gần; ngoài tầm hoặc cách tường thì không trúng', () => {
  const s = setup();
  give(s.a, 'knife');
  s.place(s.a, 0, 0); s.place(s.b, 0, 1.2);
  s.act(s.a, { fire: true, yaw: aimYaw(s.a, 0, 1.2), pitch: -0.3 }); s.tick();
  const once = 100 - s.b.hp;
  assert.ok(once === WEAPONS.knife.damage || once === WEAPONS.knife.damage * WEAPONS.knife.backstab, `trúng ${once}`);
  s.tick(15);
  s.place(s.b, 0, 3);
  s.act(s.a, { fire: true, yaw: aimYaw(s.a, 0, 3), pitch: -0.2 }); s.tick();
  assert.equal(s.b.hp, 100 - once, 'ngoài tầm');
  s.tick(15);
  s.place(s.a, 9.3, 0); s.place(s.b, 10.7, 0); // tường dày 1m ở giữa (x 9.5–10.5)
  s.act(s.a, { fire: true, yaw: aimYaw(s.a, 10.7, 0), pitch: -0.3 }); s.tick();
  assert.equal(s.b.hp, 100 - once, 'cách tường');
});

// v2 Phase 11: hết đạn về món cận chiến của lượt này (xà beng hoặc dao)
test('bắn hết đạn súng lục → vũ khí trở lại món cận chiến của lượt, có sự kiện văng súng', () => {
  const s = setup();
  give(s.a, 'pistol');
  s.place(s.a, 0, 0);
  const events = [];
  for (let i = 0; i < 200 && s.a.weapon === 'pistol'; i++) { s.act(s.a, { fire: true, yaw: Math.PI }); s.tick(); events.push(...s.g.events); s.g.flushEvents(); }
  assert.equal(s.a.weapon, s.a.melee);
  assert.equal(s.a.ammo, 0);
  assert.equal(events.filter((e) => e.type === 'shot').length, WEAPONS.pistol.ammo);
  assert.ok(events.some((e) => e.type === 'drop' && e.id === 1 && e.weapon === 'pistol' && e.reason === 'empty'));
});

test('đi qua súng lục khi cầm xà beng → tự nhặt; súng xuất hiện lại sau 20 giây', () => {
  const map = arena({ items: [{ type: 'pistol', x: 0, y: 0, z: 0 }] });
  const s = setup(map);
  s.place(s.a, 0, 2); s.place(s.b, 20, 20);
  for (let i = 0; i < 6; i++) { s.act(s.a, { move: [0, 1], yaw: 0 }); s.tick(); }
  assert.equal(s.a.weapon, 'pistol');
  assert.equal(s.a.ammo, WEAPONS.pistol.ammo);
  assert.equal(s.g.snapshot().items.length, 0);
  s.place(s.a, 20, -20); s.tick(C.ITEM_RESPAWN_MS / (1000 / C.TICK_RATE)); // rời chỗ đặt súng (Phase 4: súng cùng loại tự nhặt) — người dùng đồng ý 2026-12-08
  assert.equal(s.g.snapshot().items.length, 1);
});

test('map Khu Thí Nghiệm có súng lục, đặt trên sàn và không kẹt trong tường', () => {
  const m = MAPS.lab;
  assert.ok(m.items.filter((i) => i.type === 'pistol').length >= 3);
  for (const it of m.items) assert.ok(!collides(m, it.x, it.y, it.z), JSON.stringify(it));
});
