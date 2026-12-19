// v8: kích thước gói trạng thái (byte JSON) của từng map, 10 bot, 60 giây trận, seed cố định.
import { Game } from '../server/game.js';
import { Bot } from '../server/bot.js';
import { C } from '../shared/constants.js';
import { MAPS } from '../shared/maps/index.js';

for (const map of Object.values(MAPS)) {
  let s = 12345;
  const g = new Game({ map, rng: () => ((s = (s * 48271) % 2147483647) / 2147483647) });
  const bots = Array.from({ length: 10 }, (_, i) => { g.addPlayer({ id: i + 1, name: '[BOT] Bot' + i, bot: true, team: i % 2 ? 'sol' : 'civ' }); return new Bot(g, i + 1); });
  const all = [], siege = [];
  for (let t = 0; t < 60 * C.TICK_RATE; t++) {
    for (const b of bots) { const m = b.think(); if (m) g.input(b.id, m); }
    g.step(1 / C.TICK_RATE);
    const snap = g.snapshot(); all.push(Buffer.byteLength(JSON.stringify(snap))); if (snap.siege) siege.push(Buffer.byteLength(JSON.stringify(snap.siege)));
    g.flushEvents();
  }
  const avg = (a) => (a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : 0);
  console.log(JSON.stringify({ map: map.id, avg: avg(all), max: Math.max(...all), siegePart: avg(siege), items: g.items.length }));
}
