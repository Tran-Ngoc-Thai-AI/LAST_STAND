// v6 Phase V6-2: tốc độ đi theo vũ khí đang cầm (một chỗ tính: stepBody).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../../server/game.js';
import { Bot } from '../../server/bot.js';
import { C } from '../../shared/constants.js';
import { WEAPONS, ZOOM_SPEED_MULT } from '../../shared/weapons.js';
import { stepBody, newBody } from '../../shared/physics.js';
import { MAPS } from '../../shared/maps/index.js';
import { weaponAfterPick } from '../../shared/items.js';

const DT = 1 / C.TICK_RATE;
const IDS = Object.keys(WEAPONS);
const seeded = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
const flat = (items = []) => ({ id: 'flat', boxes: [], bounds: { minX: -100, maxX: 100, minZ: -100, maxZ: 100 }, spawns: [{ x: 0, y: 0, z: 90 }, { x: 0, y: 0, z: -90 }], items });

// Một người trên sân trống, đi qua đúng đường game.input → game.step.
function solo(map = flat()) {
  const g = new Game({ map, rng: seeded(3) });
  const p = g.addPlayer({ id: 1, name: 'A' });
  Object.assign(p.body, { x: 0, y: 0, z: 0, vy: 0, onGround: true });
  let seq = 0;
  const run = (n, over = {}) => { const start = { x: p.body.x, z: p.body.z }; for (let i = 0; i < n; i++) { g.input(1, { seq: ++seq, move: [0, 1], yaw: 0, pitch: 0, ...over }); g.step(DT); } return Math.hypot(p.body.x - start.x, p.body.z - start.z); };
  return { g, p, run };
}

test('bảng speedMult đúng plan (dao 1.00 → bắn tỉa 0.78); dao giữ tốc độ cũ', () => {
  const want = { knife: 1, pistol: 0.97, smg: 0.95, smg2: 0.95, revolver: 0.95, sawedoff: 0.93, bullpup: 0.9, shotgun: 0.9, rifle: 0.88, ak47: 0.86, marksman: 0.82, sniper: 0.78 };
  for (const id of IDS) assert.equal(WEAPONS[id].speedMult, want[id], id);
  assert.equal(ZOOM_SPEED_MULT, 0.6);
  // không truyền vũ khí → hệ số 1 (mọi chỗ gọi cũ)
  const b = Object.assign(newBody({ x: 0, y: 0, z: 0 }), { onGround: true });
  for (let i = 0; i < C.TICK_RATE; i++) stepBody(flat(), b, { move: [0, 1], yaw: 0 }, DT);
  assert.ok(Math.abs(-b.z - C.RUN_SPEED) < 0.01);
});

test('mỗi vũ khí: đi thẳng 1 giây được 7 × speedMult m (± 2%); ngồi đi 3 × speedMult m', () => {
  for (const id of IDS) {
    const k = WEAPONS[id].speedMult;
    const s = solo();
    Object.assign(s.p, { weapon: id, ammo: WEAPONS[id].ammo ?? 0 });
    const d = s.run(C.TICK_RATE);
    assert.ok(Math.abs(d - C.RUN_SPEED * k) <= C.RUN_SPEED * k * 0.02, `${id}: đứng ${d}`);
    s.run(C.TICK_RATE / 2, { crouch: true, move: [0, 0] }); // ngồi hẳn xuống
    const dc = s.run(C.TICK_RATE, { crouch: true });
    assert.ok(Math.abs(dc - C.CROUCH_SPEED * k) <= C.CROUCH_SPEED * k * 0.02, `${id}: ngồi ${dc}`);
  }
});

test('đang zoom: × 0.6 thêm; bỏ zoom → tốc độ cũ ngay tick kế tiếp; súng không có zoom thì alt không làm chậm', () => {
  for (const id of IDS) {
    const s = solo();
    Object.assign(s.p, { weapon: id, ammo: WEAPONS[id].ammo ?? 0 });
    s.run(3);
    const zoom = s.run(1, { alt: true }) / DT, normal = s.run(1) / DT;
    const want = C.RUN_SPEED * WEAPONS[id].speedMult * (WEAPONS[id].zoom ? ZOOM_SPEED_MULT : 1);
    assert.ok(Math.abs(zoom - want) < 1e-6, `${id} zoom: ${zoom} ≠ ${want}`);
    assert.ok(Math.abs(normal - C.RUN_SPEED * WEAPONS[id].speedMult) < 1e-6, `${id} bỏ zoom: ${normal}`);
  }
});

test('đổi súng / nhặt súng / hết đạn → tốc độ đổi ngay tick kế tiếp', () => {
  // nhặt: cầm dao chạy qua chỗ đặt bắn tỉa (tự nhặt)
  const s = solo(flat([{ type: 'sniper', x: 0, y: 0, z: -3 }]));
  let i = 0;
  while (s.p.weapon !== 'sniper' && i++ < 60) s.run(1);
  assert.equal(s.p.weapon, 'sniper', 'đã nhặt');
  assert.ok(Math.abs(s.run(1) / DT - C.RUN_SPEED * 0.78) < 1e-6, 'tick ngay sau khi nhặt: tốc độ bắn tỉa');
  // đổi súng bằng Nhặt: thả bắn tỉa lấy AK
  s.g.items.push({ id: 99, type: 'ak47', x: s.p.body.x, y: 0, z: s.p.body.z - 0.3, active: true, fixed: false, expireAt: 1e12 });
  s.run(1, { pick: true, move: [0, 0] });
  assert.equal(s.p.weapon, 'ak47', 'đã đổi');
  assert.ok(Math.abs(s.run(1) / DT - C.RUN_SPEED * 0.86) < 1e-6, 'tick ngay sau khi đổi: tốc độ AK');
  // hết đạn: bắn viên cuối → về dao (ra xa chỗ bắn tỉa vừa rơi, kẻo cầm dao lại tự nhặt)
  s.p.body.x += 10; s.p.ammo = 1; s.p.nextFire = 0;
  s.run(1, { fire: true });
  assert.equal(s.p.weapon, 'knife', 'hết đạn về dao');
  assert.ok(Math.abs(s.run(1) / DT - C.RUN_SPEED) < 1e-6, 'tick ngay sau khi hết đạn: tốc độ dao');
});

test('nhảy cao như cũ (v²/2g ≈ 1.32 m, mô phỏng 30 tick/giây) với mọi vũ khí (kể cả zoom); cầm bắn tỉa vẫn nhảy lên được mọi thùng nhỏ', () => {
  const jump = (weapon, alt) => {
    const b = Object.assign(newBody({ x: 0, y: 0, z: 0 }), { onGround: true });
    let top = 0;
    for (let i = 0; i < C.TICK_RATE; i++) { stepBody(flat(), b, { move: [0, 1], yaw: 0, jump: i === 0, weapon, alt }, DT); top = Math.max(top, b.y); }
    return top;
  };
  const base = jump(undefined, false);
  assert.ok(Math.abs(base - (C.JUMP_SPEED ** 2) / (2 * C.GRAVITY)) < 0.15, `không vũ khí: ${base}`);
  for (const id of IDS) for (const alt of [false, true]) assert.equal(jump(id, alt), base, `${id}${alt ? ' zoom' : ''}: nhảy khác cũ`);
  const map = MAPS.lab;
  for (const c of map.boxes.filter((b) => b.type === 'crate_small')) {
    const top = c.y + c.h;
    // thử 4 mặt; đứng cách mép 1.2 m, chạy vào tâm thùng và nhảy ngay
    const ok = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([sx, sz]) => {
      const x = c.x + sx * (c.w / 2 + 1.2), z = c.z + sz * (c.d / 2 + 1.2);
      const b = Object.assign(newBody({ x, y: c.y, z }), { onGround: true });
      const yaw = Math.atan2(-(c.x - x), -(c.z - z));
      for (let i = 0; i < 40; i++) {
        stepBody(map, b, { move: [0, 1], yaw, jump: i === 0, weapon: 'sniper' }, DT);
        if (b.onGround && Math.abs(b.y - top) < 0.01) return true;
      }
      return false;
    });
    assert.ok(ok, `bắn tỉa không lên được thùng ở ${c.x},${c.z}`);
  }
});

// Mô phỏng đúng cách client đoán trước (public/js/main.js): gửi input kèm vũ khí đang biết, đi trước bằng stepBody;
// nhận state thì lấy vị trí server rồi chạy lại các input chưa xử lý bằng vũ khí server đang giữ; đoán trước cả việc nhặt súng.
test('client đoán trước và server cùng vị trí (≤ 1 cm) sau 3 giây chạy + đổi súng giữa chừng', () => {
  const map = flat([{ type: 'sniper', x: 0, y: 0, z: -10.5 }]);
  const g = new Game({ map, rng: seeded(5) });
  const p = g.addPlayer({ id: 1, name: 'A' });
  Object.assign(p.body, { x: 0, y: 0, z: 0, vy: 0, onGround: true });
  const LAT = 3; // tick trễ mỗi chiều
  let body = { ...p.body }, pending = [], predWeapon = p.weapon, seq = 0, items = [], ammo = 0;
  const predictPick = (inp) => weaponAfterPick(items, body, { weapon: predWeapon, ammo, hp: 100 }, inp.pick);
  const toServer = [], toClient = [];
  let maxErr = 0, maxFix = 0;
  const predicted = new Map();
  for (let t = 0; t < 3 * C.TICK_RATE + 4 * LAT; t++) {
    if (t < 3 * C.TICK_RATE) {
      const inp = { seq: ++seq, move: [0, 1], yaw: 0, pitch: 0, jump: t === 40, crouch: t > 70 && t < 75, weapon: predWeapon };
      stepBody(map, body, inp, DT);
      predWeapon = predictPick(inp);
      predicted.set(inp.seq, { x: body.x, z: body.z, y: body.y });
      pending.push(inp);
      toServer.push({ at: t + LAT, msg: { ...inp } });
    }
    while (toServer.length && toServer[0].at <= t) g.input(1, toServer.shift().msg);
    g.step(DT);
    toClient.push({ at: t + LAT, ack: p.ackSeq, weapon: p.weapon, ammo: p.ammo, items: g.snapshot().items, b: { ...p.body } });
    const s = predicted.get(p.ackSeq);
    if (s && p.ackSeq > 0) maxErr = Math.max(maxErr, Math.hypot(s.x - p.body.x, s.y - p.body.y, s.z - p.body.z));
    while (toClient.length && toClient[0].at <= t) {
      const m = toClient.shift();
      items = m.items; ammo = m.ammo;
      body = { ...m.b };
      const before = predicted.get(seq);
      pending = pending.filter((i) => i.seq > m.ack);
      predWeapon = m.weapon;
      for (const i of pending) { i.weapon = predWeapon; stepBody(map, body, i, DT); predWeapon = predictPick(i); predicted.set(i.seq, { x: body.x, z: body.z, y: body.y }); }
      maxFix = Math.max(maxFix, Math.hypot(body.x - before.x, body.z - before.z)); // khớp lại kéo nhân vật đi bao xa (giật)
    }
  }
  assert.equal(p.weapon, 'sniper', 'đã đổi súng giữa chừng');
  const last = predicted.get(seq);
  assert.ok(Math.hypot(last.x - p.body.x, last.y - p.body.y, last.z - p.body.z) <= 0.01, `cuối: lệch ${Math.hypot(last.x - p.body.x, last.z - p.body.z)}`);
  assert.ok(maxErr <= 0.01, `lệch lớn nhất ${maxErr}`);
  assert.ok(maxFix <= 0.3, `khớp lại kéo ${maxFix} m (giật, tiêu chí phase 7: ≤ 0.3 m)`);
});

test('bot cầm bắn tỉa không kẹt quá 5 giây, không bao giờ đi nhanh hơn 7 × speedMult của súng đang cầm', () => {
  for (const seed of [7, 11, 23]) {
    const g = new Game({ map: MAPS.lab, rng: seeded(seed) });
    const p = g.addPlayer({ id: 1, name: '[BOT] Tỉa', bot: true });
    const bot = new Bot(g, 1);
    let anchor = null, stuck = [], fast = [];
    for (let i = 0; i < 90 * C.TICK_RATE; i++) {
      Object.assign(p, { weapon: 'sniper', ammo: 5 });
      const prev = { x: p.body.x, z: p.body.z, alive: p.alive };
      const m = bot.think(); if (m) g.input(1, m);
      g.step(DT);
      const b = p.body, d = Math.hypot(b.x - prev.x, b.z - prev.z);
      if (prev.alive && p.alive && d > C.RUN_SPEED * WEAPONS.sniper.speedMult * DT + 1e-6) fast.push(d / DT);
      if (!anchor || Math.hypot(b.x - anchor.x, b.y - anchor.y, b.z - anchor.z) > 1) anchor = { x: b.x, y: b.y, z: b.z, t: g.time };
      else if (g.time - anchor.t > 5000) { stuck.push(`${b.x.toFixed(1)},${b.y.toFixed(1)},${b.z.toFixed(1)}`); anchor = null; }
    }
    assert.deepEqual(stuck, [], `seed ${seed}: kẹt`);
    assert.deepEqual(fast.slice(0, 3), [], `seed ${seed}: quá tốc độ`);
  }
});

test('weaponAfterPick: đoán đúng tự nhặt (cầm dao), bấm Nhặt đổi súng, không đổi khi không bấm / ngoài tầm / hộp máu', () => {
  const body = { x: 0, y: 0, z: 0 };
  const it = (type, x = 0) => ({ id: 1, type, x, y: 0, z: 0 });
  assert.equal(weaponAfterPick([it('sniper')], body, { weapon: 'knife', ammo: 0, hp: 100 }, false), 'sniper');
  assert.equal(weaponAfterPick([it('ak47')], body, { weapon: 'sniper', ammo: 3, hp: 100 }, false), 'sniper');
  assert.equal(weaponAfterPick([it('ak47')], body, { weapon: 'sniper', ammo: 3, hp: 100 }, true), 'ak47');
  assert.equal(weaponAfterPick([it('ak47', 5)], body, { weapon: 'knife', ammo: 0, hp: 100 }, true), 'knife');
  assert.equal(weaponAfterPick([it('health')], body, { weapon: 'knife', ammo: 0, hp: 50 }, true), 'knife');
});
