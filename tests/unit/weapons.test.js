import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../../server/game.js';
import { C } from '../../shared/constants.js';
import { WEAPONS, maxAmmo } from '../../shared/weapons.js';
import { collides, newBody, stepBody } from '../../shared/physics.js';
import { MAPS } from '../../shared/maps/index.js';

const DT = 1 / C.TICK_RATE;
const TICK_MS = 1000 / C.TICK_RATE;
const arena = (items = []) => ({
  id: 'arena', boxes: [{ x: 10, y: 0, z: 0, w: 1, h: 5, d: 6 }], bounds: { minX: -30, maxX: 30, minZ: -30, maxZ: 30 },
  spawns: [{ x: -20, y: 0, z: -20 }, { x: 20, y: 0, z: 20 }, { x: -20, y: 0, z: 20 }, { x: 20, y: 0, z: -20 }], items,
});
function setup(items = [], seed = 7) {
  const g = new Game({ map: arena(items), rng: () => ((seed = (seed * 16807) % 2147483647) / 2147483647) });
  const a = g.addPlayer({ id: 1, name: 'A' }), b = g.addPlayer({ id: 2, name: 'B' });
  for (const p of [a, b]) p.protectUntil = 0;
  const place = (p, x, z, y = 0) => Object.assign(p.body, { x, y, z, vy: 0, onGround: true });
  let seq = 0;
  const act = (p, over = {}) => g.input(p.id, { seq: ++seq + p.id * 1e6, move: [0, 0], yaw: p.yaw, pitch: 0, ...over });
  const tick = (n = 1) => { for (let i = 0; i < n; i++) g.step(DT); };
  place(a, -25, -25); place(b, 25, 25);
  return { g, a, b, place, act, tick };
}
const give = (p, w, ammo = WEAPONS[w].ammo ?? 0) => { p.weapon = w; p.ammo = ammo; };
const items = (g) => g.snapshot().items;
const aimYaw = (p, x, z) => Math.atan2(-(x - p.body.x), -(z - p.body.z));

test('cầm xà beng đi vào súng → tự nhặt, xà beng được thay bằng súng', () => {
  for (const type of ['pistol', 'revolver', 'smg', 'shotgun', 'sniper']) {
    const s = setup([{ type, x: 0, y: 0, z: 0 }]);
    s.place(s.a, 0, 2);
    for (let i = 0; i < 8; i++) { s.act(s.a, { move: [0, 1], yaw: 0 }); s.tick(); }
    assert.equal(s.a.weapon, type);
    assert.equal(s.a.ammo, WEAPONS[type].ammo);
    assert.equal(items(s.g).length, 0);
  }
});

test('cầm súng A qua súng B khác loại → không tự nhặt; bấm Nhặt → cầm B, A rơi tại chỗ đúng số đạn còn lại', () => {
  const s = setup([{ type: 'smg', x: 0, y: 0, z: 0 }]);
  give(s.a, 'shotgun', 5);
  s.place(s.a, 0, 0.5);
  s.act(s.a); s.tick(5);
  assert.equal(s.a.weapon, 'shotgun', 'không được tự đổi');
  assert.equal(items(s.g).length, 1);
  s.act(s.a, { pick: true }); s.tick();
  assert.equal(s.a.weapon, 'smg');
  assert.equal(s.a.ammo, WEAPONS.smg.ammo);
  const left = s.g.items.filter((i) => i.active);
  assert.equal(left.length, 1);
  assert.equal(left[0].type, 'shotgun');
  assert.equal(left[0].ammo, 5);
  assert.ok(Math.hypot(left[0].x - 0, left[0].z - 0.5) < 1e-6 && left[0].y === 0, 'rơi đúng chỗ người đứng');
  // đứng yên trên súng cũ: không tự đổi lại
  s.act(s.a); s.tick(5);
  assert.equal(s.a.weapon, 'smg');
});

test('đi qua súng cùng loại → cộng đạn, không vượt quá gấp đôi đạn gốc', () => {
  const s = setup([{ type: 'pistol', x: 0, y: 0, z: 0 }, { type: 'pistol', x: 0, y: 0, z: -5 }]);
  give(s.a, 'pistol', 10);
  s.place(s.a, 0, 0.5); s.act(s.a); s.tick();
  assert.equal(s.a.ammo, 10 + WEAPONS.pistol.ammo);
  s.place(s.a, 0, -5); s.act(s.a); s.tick();
  assert.equal(s.a.ammo, maxAmmo('pistol'));
  assert.equal(maxAmmo('pistol'), 2 * WEAPONS.pistol.ammo);
});

test('bắn hết đạn mọi loại súng → vũ khí = xà beng, súng không còn trong tay, không rơi súng rỗng', () => {
  for (const type of ['pistol', 'revolver', 'smg', 'shotgun', 'sniper']) {
    const s = setup();
    give(s.a, type);
    s.place(s.a, 0, 0);
    for (let i = 0; i < 2000 && s.a.weapon === type; i++) { s.act(s.a, { fire: true, yaw: Math.PI }); s.tick(); }
    assert.equal(s.a.weapon, s.a.melee, type); // v2 Phase 11: về món cận chiến của lượt này
    assert.equal(s.a.ammo, 0);
    assert.equal(items(s.g).length, 0, 'súng hết đạn văng mất, không nằm lại');
  }
});

test('1000 thao tác ngẫu nhiên → người chơi không bao giờ giữ 2 vũ khí, đạn luôn hợp lệ', () => {
  const types = ['pistol', 'revolver', 'smg', 'shotgun', 'sniper', 'health', 'armor'];
  const list = [];
  for (let i = 0; i < 20; i++) list.push({ type: types[i % types.length], x: -12 + (i % 5) * 4, y: 0, z: -12 + Math.floor(i / 5) * 4 });
  const s = setup(list, 99);
  let r = 12345;
  const rnd = () => ((r = (r * 48271) % 2147483647) / 2147483647);
  for (let i = 0; i < 1000; i++) {
    for (const p of [s.a, s.b]) {
      const op = rnd();
      if (op < 0.2) { const it = list[Math.floor(rnd() * list.length)]; s.place(p, it.x + 0.3, it.z); }
      s.act(p, { move: [rnd() * 2 - 1, rnd() * 2 - 1], yaw: rnd() * 7, pitch: rnd() - 0.5, fire: rnd() < 0.4, pick: rnd() < 0.3, alt: rnd() < 0.3 });
    }
    s.tick();
    for (const p of [s.a, s.b]) {
      assert.equal(typeof p.weapon, 'string');
      assert.ok(WEAPONS[p.weapon], p.weapon);
      if (WEAPONS[p.weapon].melee) assert.equal(p.ammo, 0);
      else assert.ok(p.ammo > 0 && p.ammo <= maxAmmo(p.weapon), `${p.weapon} ${p.ammo}`);
      assert.ok(p.hp <= C.MAX_HP && p.armor >= 0 && p.armor <= C.MAX_ARMOR);
    }
  }
});

test('đồ trên map xuất hiện lại đúng thời gian (thường 20 giây, súng mạnh 30 giây); súng rơi mất sau 30 giây', () => {
  for (const [type, ms] of [['pistol', C.ITEM_RESPAWN_MS], ['smg', C.ITEM_RESPAWN_MS], ['health', C.ITEM_RESPAWN_MS], ['armor', C.ITEM_RESPAWN_MS],
    ['shotgun', C.ITEM_RESPAWN_STRONG_MS], ['revolver', C.ITEM_RESPAWN_STRONG_MS], ['sniper', C.ITEM_RESPAWN_STRONG_MS]]) {
    const s = setup([{ type, x: 0, y: 0, z: 0 }]);
    s.a.hp = 50;
    s.place(s.a, 0, 0.5); s.act(s.a); s.tick();
    assert.equal(items(s.g).length, 0, type);
    const t0 = s.g.time;
    s.place(s.a, -25, -25);
    while (s.g.time - t0 < ms - TICK_MS) { s.tick(); assert.equal(items(s.g).length, 0, `${type} hiện sớm ở ${s.g.time - t0}ms`); }
    s.tick();
    assert.equal(s.g.time - t0, ms);
    assert.equal(items(s.g).length, 1, `${type} phải hiện lại sau ${ms}ms`);
  }
  const s = setup();
  give(s.a, 'smg', 20);
  s.place(s.a, 0, 0);
  s.a.hp = 5; s.g.damage(s.a, 50, s.b, 'pistol');
  assert.equal(items(s.g).length, 1);
  const t0 = s.g.time;
  s.place(s.b, -25, -25);
  while (s.g.time - t0 < C.DROP_TTL_MS - TICK_MS) { s.tick(); assert.equal(items(s.g).filter((i) => i.drop).length, 1); }
  s.tick();
  assert.equal(items(s.g).filter((i) => i.drop).length, 0, 'súng rơi mất sau 30 giây');
});

test('đầy máu thì không nhặt hộp máu; máu +25 không quá 100; giáp +15 tối đa 100 và đỡ đúng 2/3 sát thương', () => {
  const s = setup([{ type: 'health', x: 0, y: 0, z: 0 }, { type: 'armor', x: 0, y: 0, z: -5 }]);
  s.place(s.a, 0, 0.5); s.act(s.a); s.tick(3);
  assert.equal(items(s.g).length, 2, 'đầy máu: hộp máu còn nguyên');
  s.a.hp = 90; s.tick();
  assert.equal(s.a.hp, 100);
  assert.equal(items(s.g).length, 1);
  s.place(s.a, 0, -5); s.tick();
  assert.equal(s.a.armor, C.ARMOR_PACK);
  s.a.armor = 95;
  s.g.items.find((i) => i.type === 'armor').active = true; s.tick();
  assert.equal(s.a.armor, 100);
  s.a.armor = 100; s.a.hp = 100;
  s.g.damage(s.a, 30, s.b, 'pistol');
  assert.equal(s.a.armor, 80, 'giáp mất 2/3 của 30');
  assert.equal(s.a.hp, 90, 'máu mất 1/3 của 30');
  s.a.armor = 5;
  s.g.damage(s.a, 30, s.b, 'pistol');
  assert.equal(s.a.armor, 0, 'giáp còn ít thì đỡ phần còn lại');
  assert.equal(s.a.hp, 65);
});

test('shotgun ở gần trúng nhiều viên hơn ở xa (seed cố định)', () => {
  const count = (dist) => {
    const s = setup([], 4242);
    give(s.a, 'shotgun');
    s.place(s.a, 0, -10); s.place(s.b, 0, -10 + dist);
    s.b.hp = 100000;
    s.act(s.a, { fire: true, yaw: aimYaw(s.a, 0, -10 + dist), pitch: -0.1 }); s.tick();
    return s.g.events.filter((e) => e.type === 'hit' && e.id === 2).length;
  };
  const near = count(3), far = count(25);
  assert.ok(near > far, `gần ${near} viên, xa ${far} viên`);
  assert.ok(near >= WEAPONS.shotgun.pellets - 2);
});

test('chết rơi đúng súng + số đạn còn lại; người khác nhặt được', () => {
  const s = setup();
  give(s.a, 'revolver', 4);
  s.place(s.a, 0, 0);
  s.a.hp = 10;
  s.g.damage(s.a, 50, s.b, 'pistol');
  assert.equal(s.a.alive, false);
  assert.equal(s.a.weapon, s.a.melee); // v2 Phase 11: món cận chiến của lượt này
  const it = items(s.g)[0];
  assert.equal(it.type, 'revolver');
  assert.equal(s.g.items[0].ammo, 4);
  assert.ok(s.g.events.some((e) => e.type === 'drop' && e.reason === 'death' && e.weapon === 'revolver' && e.ammo === 4));
  s.place(s.b, 0, 0.6); s.act(s.b); s.tick();
  assert.equal(s.b.weapon, 'revolver');
  assert.equal(s.b.ammo, 4);
  assert.equal(items(s.g).length, 0);
});

test('súng rơi khi chết trên không thì nằm trên sàn', () => {
  const s = setup();
  give(s.a, 'pistol', 3);
  Object.assign(s.a.body, { x: 0, y: 2.5, z: 0, onGround: false });
  s.g.damage(s.a, 500, s.b, 'pistol');
  assert.equal(s.g.items[0].y, 0);
});

test('mọi điểm đặt đồ trên map nằm trên sàn, không kẹt trong tường; đủ các loại súng, máu, giáp; súng bắn tỉa 1–2 chỗ', () => {
  for (const m of Object.values(MAPS)) {
    for (const it of m.items) {
      assert.ok(!collides(m, it.x, it.y, it.z), `${m.id}: kẹt trong tường ${JSON.stringify(it)}`);
      const b = newBody(it);
      for (let i = 0; i < 10; i++) stepBody(m, b, { move: [0, 0], yaw: 0 }, DT);
      assert.ok(b.onGround && Math.abs(b.y - it.y) < 1e-6, `${m.id}: lơ lửng ${JSON.stringify(it)}`);
      assert.ok(WEAPONS[it.type] || it.type === 'health' || it.type === 'armor', it.type);
    }
    const types = new Set(m.items.map((i) => i.type));
    for (const t of ['pistol', 'revolver', 'smg', 'shotgun', 'sniper', 'health', 'armor']) assert.ok(types.has(t), `${m.id} thiếu ${t}`);
    const snipers = m.items.filter((i) => i.type === 'sniper').length;
    assert.ok(snipers >= 1 && snipers <= 2);
  }
});

test('bắn tỉa: đang zoom (alt) thì không lệch, không zoom thì lệch', () => {
  const dev = (alt) => {
    const s = setup([], 77);
    give(s.a, 'sniper');
    s.place(s.a, 0, 0);
    s.act(s.a, { fire: true, yaw: 0, pitch: 0, alt }); s.tick();
    const e = s.g.events.find((x) => x.type === 'shot');
    return Math.abs(e.to[0] - e.from[0]) + Math.abs(e.to[1] - e.from[1]);
  };
  assert.ok(dev(true) < 1e-3);
  assert.ok(dev(false) > 1e-3);
});
