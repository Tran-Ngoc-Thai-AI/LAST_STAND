import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Rooms, PUBLIC_ROOM_ID } from '../../server/rooms.js';
import { Game } from '../../server/game.js';
import { Bot } from '../../server/bot.js';
import { C } from '../../shared/constants.js';
import { WEAPONS } from '../../shared/weapons.js';
import { MAPS } from '../../shared/maps/index.js';
import { collides, rayWorld } from '../../shared/physics.js';
import { fakeClock } from '../helpers.js';

const IP = '1.1.1.1';
const DT = 1 / C.TICK_RATE;
const seeded = (seed = 7) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const mk = () => new Rooms({ now: fakeClock(), rng: seeded() });
const join = (rooms, id, name = 'A') => rooms.join(id, { name, ip: IP, conn: null });
const count = (rooms, id) => { const r = rooms.rooms.get(id); const ps = [...r.game.players.values()]; return { humans: ps.filter((p) => !p.bot).length, bots: ps.filter((p) => p.bot).length }; };

test('phòng bật bot: 1, 2, 5, 9, 10 người thật → luôn 10 nhân vật, bot = 10 − người', async () => {
  for (const n of [1, 2, 5, 9, 10]) {
    const rooms = mk();
    for (let i = 0; i < n; i++) await join(rooms, PUBLIC_ROOM_ID);
    assert.deepEqual(count(rooms, PUBLIC_ROOM_ID), { humans: n, bots: 10 - n }, `${n} người`);
    const info = rooms.list().find((r) => r.id === PUBLIC_ROOM_ID);
    assert.equal(info.humans + info.bots, 10);
  }
});

test('2 người + 8 bot: thêm 1 người → 7 bot ngay (chưa cần tick); 1 người thoát → lại 8 bot', async () => {
  const rooms = mk();
  await join(rooms, PUBLIC_ROOM_ID); await join(rooms, PUBLIC_ROOM_ID);
  assert.equal(count(rooms, PUBLIC_ROOM_ID).bots, 8);
  const c = await join(rooms, PUBLIC_ROOM_ID);
  assert.equal(count(rooms, PUBLIC_ROOM_ID).bots, 7);
  rooms.leave(PUBLIC_ROOM_ID, c.player.id);
  assert.equal(count(rooms, PUBLIC_ROOM_ID).bots, 8);
  const fresh = [...rooms.rooms.get(PUBLIC_ROOM_ID).game.players.values()].filter((p) => p.bot).at(-1);
  assert.ok(fresh.alive && fresh.protectUntil > rooms.rooms.get(PUBLIC_ROOM_ID).game.time, 'bot mới có 2 giây bất tử');
});

test('bớt bot thì bot đang chết bị xóa trước', async () => {
  const rooms = mk();
  await join(rooms, PUBLIC_ROOM_ID);
  const g = rooms.rooms.get(PUBLIC_ROOM_ID).game;
  const bots = [...g.players.values()].filter((p) => p.bot);
  const dead = bots[4];
  dead.protectUntil = 0;
  g.damage(dead, 500, null, 'knife'); // v3: bỏ xà beng
  assert.equal(dead.alive, false);
  await join(rooms, PUBLIC_ROOM_ID);
  assert.ok(!g.players.has(dead.id), 'bot đang chết phải bị xóa');
  assert.equal(count(rooms, PUBLIC_ROOM_ID).bots, 8);
});

test('phòng 0 người thật → 0 bot; người đầu vào → 9 bot; người cuối ra → 0 bot', async () => {
  const rooms = mk();
  assert.equal(count(rooms, PUBLIC_ROOM_ID).bots, 0);
  for (let i = 0; i < 30; i++) rooms.tick(DT);
  assert.equal(rooms.rooms.get(PUBLIC_ROOM_ID).game.players.size, 0);
  const a = await join(rooms, PUBLIC_ROOM_ID);
  assert.equal(count(rooms, PUBLIC_ROOM_ID).bots, 9);
  rooms.leave(PUBLIC_ROOM_ID, a.player.id);
  assert.equal(count(rooms, PUBLIC_ROOM_ID).bots, 0);
});

test('tắt bot → 0 bot, súng bot rơi xuống đất; bật lại → đủ 10', async () => {
  const rooms = mk();
  const { roomId } = await rooms.create({ name: 'Ban be', mapId: 'lab', private: false, bots: true }, IP);
  const owner = await join(rooms, roomId);
  const g = rooms.rooms.get(roomId).game;
  const bot = [...g.players.values()].find((p) => p.bot);
  bot.weapon = 'smg'; bot.ammo = 33;
  assert.deepEqual(rooms.setBots(roomId, owner.player.id, false), { ok: true });
  assert.equal(count(rooms, roomId).bots, 0);
  const drop = g.items.find((it) => !it.fixed && it.type === 'smg');
  assert.ok(drop && drop.ammo === 33, 'súng của bot phải rơi xuống đất');
  rooms.setBots(roomId, owner.player.id, true);
  assert.deepEqual(count(rooms, roomId), { humans: 1, bots: 9 });
});

test('chỉ chủ phòng bật/tắt được bot; Phòng chung không tắt được bot', async () => {
  const rooms = mk();
  const { roomId } = await rooms.create({ name: 'Ban be', mapId: 'lab', private: false, bots: true }, IP);
  await join(rooms, roomId);
  const other = await join(rooms, roomId, 'B');
  assert.equal(rooms.setBots(roomId, other.player.id, false).error, 'not_owner');
  assert.equal(count(rooms, roomId).bots, 8);
  const p = await join(rooms, PUBLIC_ROOM_ID);
  assert.equal(rooms.setBots(PUBLIC_ROOM_ID, p.player.id, false).error, 'not_allowed');
  assert.equal(count(rooms, PUBLIC_ROOM_ID).bots, 9);
});

test('phòng 10 người thật → 0 bot; người thứ 11 nhận room_full', async () => {
  const rooms = mk();
  for (let i = 0; i < 10; i++) await join(rooms, PUBLIC_ROOM_ID);
  assert.equal(count(rooms, PUBLIC_ROOM_ID).bots, 0);
  assert.equal((await join(rooms, PUBLIC_ROOM_ID)).error, 'room_full');
});

// Trận 3 phút giả lập: 1 người đứng yên + 9 bot. Ghi lại mọi tick để 2 test bên dưới kiểm tra.
async function simulate() {
  const rooms = mk();
  await join(rooms, PUBLIC_ROOM_ID);
  const g = rooms.rooms.get(PUBLIC_ROOM_ID).game;
  const log = { violations: [], kills: [], stuck: [] };
  const last = new Map(), lastShot = new Map(), anchor = new Map();
  for (let i = 0; i < 180 * C.TICK_RATE; i++) {
    rooms.tick(DT);
    const respawned = new Set(g.events.filter((e) => e.type === 'respawn').map((e) => e.id));
    for (const e of g.events) {
      if (e.type === 'kill') log.kills.push(e);
      if (e.type === 'shot' && g.players.get(e.id)?.bot) {
        const prev = lastShot.get(e.id);
        // shotgun bắn nhiều viên trong cùng 1 tick là 1 phát
        // khoảng cách tối thiểu tính theo súng của phát trước (vừa đổi súng thì súng mới bắn ngay được)
        if (prev && prev.time !== g.time && g.time - prev.time < WEAPONS[prev.weapon].fireMs - 1) log.violations.push(`bắn nhanh: ${e.id} ${e.weapon} ${g.time - prev.time}ms`);
        lastShot.set(e.id, { time: g.time, weapon: e.weapon });
      }
    }
    g.flushEvents();
    for (const p of g.players.values()) {
      if (!p.bot) continue;
      const b = p.body, prev = last.get(p.id);
      if (typeof p.weapon !== 'string' || !WEAPONS[p.weapon]) log.violations.push(`vũ khí lạ: ${p.weapon}`);
      if (collides(g.map, b.x, b.y, b.z)) log.violations.push(`xuyên tường: ${p.id} ${b.x},${b.y},${b.z}`);
      if (prev && p.alive && prev.alive && !respawned.has(p.id)) {
        const d = Math.hypot(b.x - prev.x, b.z - prev.z);
        if (d > C.RUN_SPEED * DT * C.INPUT_BURST + 1e-6) log.violations.push(`quá tốc độ: ${p.id} ${d}`);
      }
      last.set(p.id, { x: b.x, z: b.z, alive: p.alive });
      // kẹt: còn sống mà quanh quẩn trong bán kính 1m quá 5 giây
      const a = anchor.get(p.id);
      if (!p.alive || respawned.has(p.id) || !a || Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) > 1) anchor.set(p.id, { x: b.x, y: b.y, z: b.z, t: g.time });
      else if (g.time - a.t > 5000) { log.stuck.push(`${p.name} kẹt ở ${b.x.toFixed(1)},${b.y.toFixed(1)},${b.z.toFixed(1)}`); anchor.set(p.id, { x: b.x, y: b.y, z: b.z, t: g.time }); }
    }
  }
  // tốc độ: mỗi tick tối đa INPUT_BURST input của 1 tick; tính trung bình cả trận cũng không vượt tốc độ chạy
  return log;
}
let simResult;
const sim = () => (simResult ??= simulate());

test('bot tuân luật suốt 3 phút giả lập: 1 vũ khí, không quá tốc độ, không bắn nhanh hơn cho phép, không xuyên tường', async () => {
  const log = await sim();
  assert.deepEqual(log.violations.slice(0, 5), []);
});

test('9 bot chạy 3 phút: không bot nào kẹt một chỗ quá 5 giây; có hạ gục giữa các bot', async () => {
  const log = await sim();
  assert.deepEqual(log.stuck.slice(0, 5), []);
  assert.ok(log.kills.some((k) => k.killerBot && k.victimBot), `số lần hạ: ${log.kills.length}`);
});

// Một bot trong trận riêng (không qua Rooms), để kiểm tra não bot.
function solo(seed = 11) {
  const g = new Game({ map: MAPS.lab, rng: seeded(seed) });
  const p = g.addPlayer({ id: 1, name: '[BOT] Test', bot: true });
  const bot = new Bot(g, 1);
  const tick = () => { const m = bot.think(); if (m) g.input(1, m); g.step(DT); };
  return { g, p, bot, tick };
}

test('bot cầm xà beng trên map có súng → nhặt được súng trong ≤ 30 giây', () => {
  for (const seed of [11, 12, 13]) {
    const { p, tick } = solo(seed);
    // v2 Phase 11: vũ khí mặc định là xà beng hoặc dao (luật mới)
    assert.equal(p.weapon, p.melee);
    let t = 0;
    while (WEAPONS[p.weapon].melee && t < 30 * C.TICK_RATE) { tick(); t++; }
    assert.ok(!WEAPONS[p.weapon].melee, `seed ${seed}: chưa nhặt được súng sau 30 giây`);
  }
});

const visible = (g, from, to) => {
  const o = [from.body.x, from.body.y + C.EYE_HEIGHT, from.body.z];
  return [1.2, C.EYE_HEIGHT].some((h) => {
    const d = [to.body.x - o[0], to.body.y + h - o[1], to.body.z - o[2]], dist = Math.hypot(...d);
    return rayWorld(g.map, o, d.map((v) => v / dist), dist) >= dist - 0.05;
  });
};

test('bot thấy người đứng yên không bị che → bắn trúng trong 5 giây; người đứng sau tường → bot không bắn', () => {
  { // trong kho lớn, cách 6m, không gì che
    const { g, p, tick } = solo();
    const h = g.addPlayer({ id: 2, name: 'Nguoi' });
    Object.assign(p.body, { x: 0, y: 0, z: 0 }); Object.assign(h.body, { x: 0, y: 0, z: -6 });
    p.yaw = 0; p.weapon = 'pistol'; p.ammo = 17; p.protectUntil = 0; h.protectUntil = 0;
    let hits = 0;
    for (let i = 0; i < 5 * C.TICK_RATE; i++) { tick(); hits += g.events.filter((e) => e.type === 'hit' && e.id === 2 && e.by === 1).length; g.flushEvents(); }
    assert.ok(hits >= 1, 'bot phải bắn trúng ít nhất 1 lần');
  }
  { // tường kho lớn ở z = -10 che giữa bot (-6,-6) và người (-6,-14)
    const { g, p, tick } = solo();
    const h = g.addPlayer({ id: 2, name: 'Nguoi' });
    Object.assign(p.body, { x: -6, y: 0, z: -6 }); Object.assign(h.body, { x: -6, y: 0, z: -14 });
    p.yaw = 0; p.weapon = 'pistol'; p.ammo = 17; p.protectUntil = 0; h.protectUntil = 0;
    assert.equal(visible(g, p, h), false);
    for (let i = 0; i < 5 * C.TICK_RATE; i++) {
      tick();
      for (const e of g.events) if (e.type === 'shot' && e.id === 1) assert.ok(visible(g, p, h), `bot bắn khi không thấy người (tick ${i})`);
      g.flushEvents();
    }
  }
});
