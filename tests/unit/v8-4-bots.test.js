import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../../server/game.js';
import { Bot } from '../../server/bot.js';
import { C } from '../../shared/constants.js';
import { MAPS } from '../../shared/maps/index.js';

const DT = 1 / C.TICK_RATE, TPS = C.TICK_RATE;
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
const round = (x, stop) => { for (let i = 0; i < (C.SIEGE.ROUND_MS / 1000) * TPS; i++) { const e = x.step(); for (const p of x.others) p.protectUntil = Infinity; if (stop(e)) return true; } return false; };

test('không có địch cản: bot lính đưa được 2 con tin về trong một ván', () => {
  const x = setup(['sol', 'sol', 'sol', 'sol', 'sol'], { idle: ['civ'] });
  x.others.forEach((p) => Object.assign(p.body, { x: 0, y: 3, z: 0 })); x.bots.forEach((b) => { b.findTarget = () => null; });
  assert.ok(round(x, () => x.s.phase === 'over'));
  assert.deepEqual(x.s.result, { winner: 'sol', reason: 'rescue' });
});

test('không có địch cản: bot dân đặt được bom và bom nổ', () => {
  const x = setup(['civ', 'civ', 'civ', 'civ', 'civ'], { idle: ['sol'] });
  x.bots.forEach((b) => { b.findTarget = () => null; });
  assert.ok(round(x, (e) => e.some((v) => v.type === 'planted')), 'đặt bom');
  assert.ok(round(x, () => x.s.phase === 'over')); assert.equal(x.s.result.reason, 'bomb');
});

test('bot đặt bom chết thì bot khác đi thay', () => {
  const x = setup(['civ', 'civ', 'civ'], { idle: ['sol'] });
  x.bots.forEach((b) => { b.findTarget = () => null; });
  for (let i = 0; i < 60; i++) x.step();
  const first = x.g.players.get(1); first.protectUntil = 0; x.g.damage(first, 999, x.others[0], 'pistol');
  let by = null; round(x, (e) => (by = e.find((v) => v.type === 'planted')?.id ?? by));
  assert.equal(by, 2);
});

test('bot lính gỡ được bom ở cả hai điểm', () => {
  for (const site of MAPS.manor.bombSites) {
    const x = setup(['sol', 'sol', 'sol'], { idle: ['civ'] });
    x.bots.forEach((b) => { b.findTarget = () => null; });
    x.s.bomb = { state: 'planted', site: site.id, x: site.x, y: site.y, z: site.z, at: x.g.time + C.SIEGE.BOMB_MS };
    assert.ok(round(x, (e) => e.some((v) => v.type === 'defused') || x.s.phase === 'over'));
    assert.equal(x.s.bomb.state, 'defused', site.id);
  }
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
