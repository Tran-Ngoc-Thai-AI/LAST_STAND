import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../../server/game.js';
import { Bot } from '../../server/bot.js';
import { C } from '../../shared/constants.js';
import { WEAPONS, MELEE } from '../../shared/weapons.js';
import { MAPS } from '../../shared/maps/index.js';

const DT = 1 / C.TICK_RATE;
const seeded = (seed = 7) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const arena = (items = []) => ({ id: 'arena', boxes: [], bounds: { minX: -15, maxX: 15, minZ: -15, maxZ: 15 }, spawns: [{ x: -10, y: 0, z: 0 }, { x: 10, y: 0, z: 0 }], items });
function setup(items = [], seed = 7) {
  const g = new Game({ map: arena(items), rng: seeded(seed) });
  const a = g.addPlayer({ id: 1, name: 'A' }), b = g.addPlayer({ id: 2, name: 'B' });
  a.protectUntil = b.protectUntil = 0;
  let seq = 0;
  const act = (p, over = {}) => g.input(p.id, { seq: ++seq + p.id * 1e6, move: [0, 0], yaw: p.yaw, pitch: 0, ...over });
  return { g, a, b, act };
}

// v3: bỏ xà beng → món mặc định luôn là dao (thay test "xà beng / dao mỗi món 45–55%")
test('1000 lần hồi sinh (seed cố định) → luôn cầm dao', () => {
  const { g, a } = setup();
  for (let i = 0; i < 1000; i++) { g.spawn(a); assert.equal(a.weapon, 'knife'); assert.equal(a.melee, 'knife'); }
  assert.equal(MELEE, 'knife');
});

test('hết đạn súng → quay về dao (v3: chỉ còn dao)', () => {
  for (const melee of [MELEE]) {
    const { g, a, act } = setup();
    Object.assign(a, { melee, weapon: 'pistol', ammo: 3 });
    for (let i = 0; i < 40 && a.weapon === 'pistol'; i++) { act(a, { fire: true, yaw: Math.PI }); g.step(DT); }
    assert.equal(a.weapon, melee);
    assert.equal(a.ammo, 0);
  }
});

test('dao không có trên map, không rơi khi chết, không nhặt được (v3: bỏ xà beng)', () => {
  for (const type of [MELEE]) assert.ok(!MAPS.lab.items.some((it) => it.type === type), `${type} trên map`);
  // món cận chiến nằm dưới đất (giả sử có) cũng không nhặt được
  const { g, a, b, act } = setup([{ type: 'knife', x: 0, y: 0, z: 0 }]);
  Object.assign(a, { melee: 'knife', weapon: 'knife' });
  Object.assign(a.body, { x: 0, z: 0.3 });
  for (let i = 0; i < 5; i++) { act(a, { pick: true }); g.step(DT); }
  assert.equal(a.weapon, 'knife');
  assert.equal(g.items.filter((it) => it.active).length, 1);
  // chết khi cầm đồ cận chiến: không rơi gì
  g.items.length = 0;
  for (const melee of [MELEE]) {
    Object.assign(b, { melee, weapon: melee, alive: true, hp: 10, protectUntil: 0 });
    g.damage(b, 50, a, 'pistol');
    assert.equal(b.alive, false);
    assert.equal(g.items.length, 0);
    assert.ok(!g.events.some((e) => e.type === 'drop' && e.id === 2));
  }
});

test('dao đâm sau lưng x2; đâm trước mặt sát thương thường', () => { // v3: bỏ phần so với xà beng
  // A ở (0,0,0) nhìn về +z (yaw π), B ở (0,0,1.2). B nhìn về −z (yaw 0) là quay mặt vào A, nhìn về +z (yaw π) là quay lưng.
  const hit = (weapon, victimYaw) => {
    const { g, a, b, act } = setup();
    Object.assign(a, { weapon, melee: weapon }); a.body.x = a.body.z = 0;
    Object.assign(b.body, { x: 0, z: 1.2 }); b.yaw = victimYaw;
    act(a, { fire: true, yaw: Math.PI, pitch: -0.4 }); g.step(DT);
    return 100 - b.hp;
  };
  assert.equal(hit('knife', 0), WEAPONS.knife.damage, 'trước mặt');
  assert.equal(hit('knife', Math.PI), WEAPONS.knife.damage * 2, 'sau lưng');
  assert.equal(hit('knife', (100 * Math.PI) / 180), WEAPONS.knife.damage, 'lệch 100° (chưa tới 120°): thường');
  assert.equal(hit('knife', (-130 * Math.PI) / 180), WEAPONS.knife.damage * 2, 'lệch 130°: sau lưng');
});

test('1000 thao tác ngẫu nhiên (gồm chết / hồi sinh / nhặt / bắn hết đạn) → luôn đúng 1 vũ khí hợp lệ', () => {
  const items = [{ type: 'pistol', x: 0, y: 0, z: 0 }, { type: 'smg', x: 2, y: 0, z: 0 }, { type: 'shotgun', x: -2, y: 0, z: 0 }, { type: 'health', x: 0, y: 0, z: 2 }];
  const { g, a, b, act } = setup(items, 3);
  const rng = seeded(99);
  for (let i = 0; i < 1000; i++) {
    const r = rng(), p = rng() < 0.5 ? a : b;
    if (r < 0.3) act(p, { fire: true, yaw: rng() * 7, pitch: rng() - 0.5 });
    else if (r < 0.5) act(p, { pick: true });
    else if (r < 0.6) { Object.assign(p.body, { x: Math.round(rng() * 4 - 2), z: 0 }); act(p); }
    else if (r < 0.65) { p.protectUntil = 0; g.damage(p, 500, p === a ? b : a, 'pistol'); }
    else act(p, { move: [rng() * 2 - 1, rng() * 2 - 1], yaw: rng() * 7 });
    g.step(DT);
    for (const q of [a, b]) {
      assert.equal(typeof q.weapon, 'string');
      assert.ok(WEAPONS[q.weapon], `vũ khí lạ ${q.weapon}`);
      assert.ok(MELEE.includes(q.melee), `món cận chiến lạ ${q.melee}`);
      if (WEAPONS[q.weapon].melee) assert.equal(q.weapon, q.melee, 'đồ cận chiến khác món của lượt');
      else assert.ok(q.ammo > 0, 'cầm súng rỗng');
    }
  }
  // snapshot chỉ có 1 trường vũ khí đang cầm
  for (const sp of g.snapshot().players) assert.ok(WEAPONS[sp.weapon] && MELEE.includes(sp.melee));
});
