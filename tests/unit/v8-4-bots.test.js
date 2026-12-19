import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../../server/game.js';
import { Bot } from '../../server/bot.js';
import { C } from '../../shared/constants.js';
import { MAPS } from '../../shared/maps/index.js';

const DT = 1 / C.TICK_RATE, TPS = C.TICK_RATE, LONG = 240; // giây, giới hạn của test
const seeded = (seed = 7) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
// teams: các bot; idle: người đứng yên ở góc khuất để ván chạy mà không có ai đánh nhau
function setup(teams, { idle = [], level = 'normal', seed = 7 } = {}) {
  const g = new Game({ map: MAPS.manor, rng: seeded(seed) });
  const bots = teams.map((team, i) => { g.addPlayer({ id: i + 1, name: 'B' + i, bot: true, team }); return new Bot(g, i + 1, () => level); });
  const others = idle.map((team, i) => g.addPlayer({ id: 50 + i, name: 'H' + i, team }));
  const step = () => { for (const b of bots) { const m = b.think(); if (m) g.input(b.id, m); } g.step(DT); const e = g.events; g.flushEvents(); return e; };
  step();
  for (const p of others) Object.assign(p.body, p.team === 'civ' ? { x: 32, y: 3, z: -44 } : { x: 32, y: 3, z: 44 });
  return { g, s: g.siege, bots, others, step };
}
const round = (x, stop) => { for (let i = 0; i < LONG * TPS; i++) { const e = x.step(); for (const p of x.others) p.protectUntil = Infinity; if (stop(e)) return true; } return false; };

test('dân đứng im ở bất kỳ phòng nào: bot lính lùng ra và diệt được trong một ván', () => {
  for (const post of MAPS.manor.posts) {
    const x = setup(['sol', 'sol', 'sol', 'sol', 'sol'], { idle: ['civ'] });
    x.others.forEach((p) => Object.assign(p.body, post));
    for (let i = 0; i < LONG * TPS && x.s.phase !== 'over'; i++) x.step();
    assert.deepEqual(x.s.result, { winner: 'sol', reason: 'wipe' }, JSON.stringify(post));
  }
});

test('trốn ở đâu cũng bị lùng ra, kể cả khi chỉ còn một bot', () => {
  const hide = [{ x: 32, y: 3, z: -44 }, { x: -32, y: 3, z: -44 }, { x: 32, y: 3, z: 44 }, { x: -32, y: 3, z: 44 }, { x: -4, y: 9, z: -10 }, { x: -26, y: 0, z: 20 }]; // bốn góc, mái, hầm
  for (const [bot, idle] of [['sol', 'civ'], ['civ', 'sol']]) for (const at of hide) {
    const x = setup([bot], { idle: [idle] }); Object.assign(x.others[0].body, at);
    let i = 0; for (; i < 1200 * TPS && x.s.phase !== 'over'; i++) x.step();
    assert.deepEqual(x.s.result, { winner: bot, reason: 'wipe' }, `${bot} tìm ${JSON.stringify(at)}`);
  }
});

test('đồng đội thấy địch thì bot cùng phe bỏ chỗ giữ, kéo tới', () => {
  const x = setup(['civ', 'civ'], { idle: ['sol'] });
  x.bots.forEach((b) => { b.findTarget = () => null; });
  for (let i = 0; i < 20 * TPS; i++) x.step();
  const [a, b] = [x.g.players.get(1), x.g.players.get(2)], spot = { x: 0, y: 3, z: -12 };
  assert.ok(Math.hypot(b.body.x - spot.x, b.body.z - spot.z) > 4);
  let near = false;
  for (let i = 0; i < 25 * TPS && !near; i++) { a.spot = { ...spot, t: x.g.time }; x.step(); near = Math.hypot(b.body.x - spot.x, b.body.z - spot.z) < 4; }
  assert.ok(near, JSON.stringify(b.body));
});

test('bot không bao giờ nhắm hay làm hại đồng đội (5 ván 5 đấu 5)', () => {
  for (let seed = 1; seed <= 5; seed++) {
    const x = setup(Array.from({ length: 10 }, (_, i) => (i % 2 ? 'sol' : 'civ')), { seed });
    round(x, (events) => {
      for (const b of x.bots) if (b.target) assert.notEqual(b.target.team, x.g.players.get(b.id).team);
      for (const e of events) if (e.type === 'hit') assert.notEqual(x.g.players.get(e.id).team, x.g.players.get(e.by).team);
      return x.s.phase === 'over';
    });
  }
});

test('9 bot chạy 3 phút không kẹt, ở cả 3 cấp độ', () => {
  for (const level of Object.keys(C.BOT_LEVELS)) {
    const x = setup(Array.from({ length: 9 }, (_, i) => (i % 2 ? 'sol' : 'civ')), { level }), mark = new Map();
    for (let i = 0; i < 180 * TPS; i++) {
      x.step();
      for (const b of x.bots) {
        const p = x.g.players.get(b.id), m = mark.get(b.id);
        // kẹt = đang muốn đi (không đánh nhau, không giữ chỗ, không làm nhiệm vụ) mà 10 giây không rời quá 1 m
        if (!p.alive || !b.moving || b.target || !m || Math.hypot(p.body.x - m.x, p.body.y - m.y, p.body.z - m.z) > 1) mark.set(b.id, { x: p.body.x, y: p.body.y, z: p.body.z, t: i });
        else assert.ok(i - m.t < 10 * TPS, `${level}: bot ${b.id} (${p.team}) kẹt tại ${JSON.stringify(p.body)} đích ${b.goal?.key}`);
      }
    }
  }
});
