// v6 Phase V6-1: súng mạnh bắn xuyên 1 vật cản mỏng (hộp có pierce), mất bớt sát thương.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../../server/game.js';
import { C } from '../../shared/constants.js';
import { WEAPONS, HEADSHOT_MULT } from '../../shared/weapons.js';
import { MAPS } from '../../shared/maps/index.js';

const DT = 1 / C.TICK_RATE;
const PIERCE = ['sniper', 'marksman', 'ak47', 'revolver'];
const NO_PIERCE = ['pistol', 'rifle', 'shotgun', 'sawedoff', 'smg', 'smg2', 'bullpup', 'knife'];
const LAG_TICKS = Math.round((C.LAG_COMP_MS * C.TICK_RATE) / 1000);

// A đứng (0,0,0) nhìn về -Z. Hộp chắn đặt dọc trục z (mặc định: 1 thùng gỗ mỏng ở z = -5).
const crate = (z, d = 0.6, extra = { pierce: true, type: 'crate_small' }) => ({ x: 0, y: 0, z, w: 4, h: 3, d, ...extra });
function setup(boxes = [crate(-5)], rng = () => 0.5) {
  const map = { id: 'arena', boxes, bounds: { minX: -400, maxX: 400, minZ: -400, maxZ: 400 }, spawns: [{ x: 50, y: 0, z: 50 }, { x: -50, y: 0, z: 50 }], items: [] };
  const g = new Game({ map, rng });
  const a = g.addPlayer({ id: 1, name: 'A' }), b = g.addPlayer({ id: 2, name: 'B' });
  a.protectUntil = b.protectUntil = 0;
  Object.assign(a.body, { x: 0, y: 0, z: 0, vy: 0, onGround: true });
  let seq = 0;
  // bắn b đang ở z = bz; head: ngắm đầu (tầm mắt), không thì ngắm thân (y 1.0)
  const shoot = (w, bz, { head = false, view } = {}) => {
    Object.assign(b.body, { x: 0, y: 0, z: bz, vy: 0, onGround: true });
    Object.assign(a, { weapon: w, ammo: WEAPONS[w].ammo ?? 0, nextFire: 0, alt: false });
    b.hp = 1000; b.alive = true; g.flushEvents();
    const pitch = head ? 0 : Math.atan2(1.0 - 1.65, Math.abs(bz));
    g.input(1, { seq: ++seq, move: [0, 0], yaw: 0, pitch, fire: true, view });
    g.step(DT);
    return 1000 - b.hp;
  };
  return { g, a, b, shoot };
}

test('mỗi súng pierce: trúng người sau thùng gỗ / vách 0.6m, sát thương = damage × pierceMult (đầu × 2 thêm)', () => {
  for (const w of PIERCE) {
    const { pierceMult, damage } = WEAPONS[w];
    assert.ok(pierceMult > 0 && pierceMult < 1, `${w}: có pierceMult`);
    for (const box of [crate(-5), crate(-5, 0.6, { pierce: true, type: 'wall' })]) {
      const s = setup([box]);
      assert.equal(s.shoot(w, -10), damage * pierceMult, `${w} ${box.type}: thân`);
      assert.equal(s.shoot(w, -10, { head: true }), damage * pierceMult * HEADSHOT_MULT, `${w} ${box.type}: đầu`);
      assert.equal(s.shoot(w, -3), damage, `${w}: trước vật cản thì đủ sát thương`);
    }
  }
  assert.equal(WEAPONS.sniper.pierceMult, 0.6);
  for (const w of ['marksman', 'ak47', 'revolver']) assert.equal(WEAPONS[w].pierceMult, 0.5);
});

test('súng không pierce (súng lục, súng trường, 2 shotgun, 2 tiểu liên, bullpup, dao): vật cản mỏng chắn hoàn toàn', () => {
  for (const w of NO_PIERCE) {
    assert.ok(!WEAPONS[w].pierce, `${w} không có cờ pierce`);
    const near = WEAPONS[w].melee ? 1.4 : 10;
    const s = setup([crate(-near / 2, 0.2)]);
    assert.equal(s.shoot(w, -near), 0, `${w}: bị chắn`);
    const free = setup([]);
    assert.ok(free.shoot(w, -near) > 0, `${w}: không vật cản thì trúng`);
  }
});

test('tường 1m, cột, sàn, cầu thang (không pierce): mọi súng đều bị chắn', () => {
  const blockers = [
    crate(-5, 1, { type: 'wall' }),
    { type: 'pillar', x: 0, y: 0, z: -5, w: 0.6, h: 2.7, d: 0.6 },
    { type: 'stair', x: 0, y: 0, z: -5, w: 2, h: 3, d: 0.6 },
  ];
  for (const box of blockers) for (const w of [...PIERCE, ...NO_PIERCE]) {
    if (WEAPONS[w].melee) continue;
    assert.equal(setup([box]).shoot(w, -10), 0, `${w}: ${box.type} phải chắn`);
  }
  // sàn tầng 2: A đứng trên sàn bắn xuống B ở dưới
  for (const w of PIERCE) {
    const s = setup([{ type: 'floor', x: 0, y: 2.7, z: 0, w: 10, h: 0.3, d: 10 }]);
    Object.assign(s.a.body, { x: 0, y: 3, z: 0 });
    Object.assign(s.b.body, { x: 0, y: 0, z: -2 });
    s.b.hp = 1000;
    s.g.input(1, { seq: 99, move: [0, 0], yaw: 0, pitch: Math.atan2(1 - 4.65, 2), fire: true }); s.g.step(DT);
    assert.equal(s.b.hp, 1000, `${w}: sàn phải chắn`);
  }
});

test('hai vật cản mỏng liên tiếp: đạn dừng ở cái thứ hai', () => {
  for (const w of PIERCE) assert.equal(setup([crate(-4), crate(-7)]).shoot(w, -10), 0, w);
});

test('tầm bắn: sau vật cản nhưng ngoài tầm súng → không trúng (đoạn trong vật cản vẫn tính vào tầm)', () => {
  for (const w of PIERCE) {
    const r = WEAPONS[w].range;
    assert.equal(setup().shoot(w, -(r + 3)), 0, `${w}: ngoài tầm`);
    assert.ok(setup().shoot(w, -(r - 3)) > 0, `${w}: trong tầm`);
  }
});

test('bù trễ vẫn đúng với phát bắn xuyên', () => {
  for (const w of PIERCE) {
    const s = setup();
    Object.assign(s.b.body, { x: 0, y: 0, z: -10 });
    s.g.step(DT);
    const t0 = s.g.tick;
    for (let i = 0; i < Math.min(5, LAG_TICKS - 1); i++) { s.b.body.x = Math.min(2, s.b.body.x + 0.5); s.g.step(DT); }
    Object.assign(s.a, { weapon: w, ammo: WEAPONS[w].ammo, nextFire: 0 }); s.b.hp = 1000; s.g.flushEvents();
    s.g.input(1, { seq: 50, move: [0, 0], yaw: 0, pitch: Math.atan2(1.0 - 1.65, 10), fire: true, view: t0 }); s.g.step(DT);
    assert.equal(1000 - s.b.hp, WEAPONS[w].damage * WEAPONS[w].pierceMult, `${w}: tua ngược + xuyên`);
    assert.ok(s.g.events.some((e) => e.type === 'hit' && e.pierced));
  }
});

test('sự kiện: shot có through khi xuyên, không có khi không xuyên; hit / kill có pierced', () => {
  const s = setup();
  s.shoot('sniper', -10);
  const shot = s.g.events.find((e) => e.type === 'shot');
  assert.ok(Array.isArray(shot.through) && shot.through.length === 3, 'có through');
  assert.ok(Math.abs(shot.through[2] - -5.3) < 0.05, `through ở mặt sau thùng: ${shot.through}`);
  assert.equal(s.g.events.find((e) => e.type === 'hit').pierced, true);
  s.shoot('rifle', -10);
  assert.equal(s.g.events.find((e) => e.type === 'shot').through, undefined, 'súng không xuyên');
  s.shoot('sniper', -3);
  assert.equal(s.g.events.find((e) => e.type === 'shot').through, undefined, 'trúng trước vật cản');
  assert.equal(s.g.events.find((e) => e.type === 'hit').pierced, false);
  // hạ gục xuyên vật cản
  Object.assign(s.a, { weapon: 'sniper', ammo: 5, nextFire: 0 });
  Object.assign(s.b.body, { x: 0, y: 0, z: -10 }); s.b.hp = 10; s.g.flushEvents();
  s.g.input(1, { seq: 500, move: [0, 0], yaw: 0, pitch: Math.atan2(1.0 - 1.65, 10), fire: true }); s.g.step(DT);
  const kill = s.g.events.find((e) => e.type === 'kill');
  assert.ok(kill && kill.pierced === true, 'kill.pierced');
  // xuyên mà không trúng ai: vẫn có through, tia vẽ tới điểm cuối thật
  const e = setup([crate(-5)]);
  Object.assign(e.b.body, { x: 20, z: 20 });
  Object.assign(e.a, { weapon: 'ak47', ammo: 30, nextFire: 0 });
  e.g.input(1, { seq: 1, move: [0, 0], yaw: 0, pitch: 0, fire: true }); e.g.step(DT);
  const s2 = e.g.events.find((x) => x.type === 'shot');
  assert.ok(s2.through && s2.to[2] < -100, `tia đi tới hết tầm: ${s2.to}`);
});

test('map lab: hộp pierce đều mỏng (≤ 0.6m một chiều ngang) hoặc là thùng; tường bao, cột, sàn, cầu thang không pierce', () => {
  const m = MAPS.lab;
  const pierce = m.boxes.filter((b) => b.pierce);
  assert.ok(pierce.some((b) => b.type === 'crate_small') && pierce.some((b) => b.type === 'crate_large') && pierce.some((b) => b.type === 'rail') && pierce.some((b) => b.type === 'wall'));
  for (const b of pierce) assert.ok(b.type.startsWith('crate') || Math.min(b.w, b.d) <= 0.6, `hộp dày: ${JSON.stringify(b)}`);
  for (const b of m.boxes) {
    if (['pillar', 'floor', 'stair'].includes(b.type)) assert.ok(!b.pierce, `${b.type} không được pierce`);
    if (b.type === 'wall' && Math.min(b.w, b.d) >= 1) assert.ok(!b.pierce, `tường 1m không được pierce: ${JSON.stringify(b)}`);
  }
  // mọi thùng gỗ đều pierce
  for (const b of m.boxes) if (b.type.startsWith('crate')) assert.ok(b.pierce);
});
