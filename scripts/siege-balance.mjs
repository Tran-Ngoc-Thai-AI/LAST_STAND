// v8: bot đấu bot trên map Dinh Thự, seed cố định. Dùng: node scripts/siege-balance.mjs [số ván] [cấp độ] [seed đầu]
// In một dòng JSON: số ván thắng theo phe và theo kiểu thắng. Không phụ thuộc tốc độ máy (giờ trận tính theo tick).
import { pathToFileURL } from 'node:url';
import { Game } from '../server/game.js';
import { Bot } from '../server/bot.js';
import { C } from '../shared/constants.js';
import { MAPS } from '../shared/maps/index.js';

export function playRound(seed, level = 'normal') {
  let s = seed * 7919 + 1;
  const g = new Game({ map: MAPS.manor, rng: () => ((s = (s * 48271) % 2147483647) / 2147483647) });
  const bots = Array.from({ length: 10 }, (_, i) => { g.addPlayer({ id: i + 1, name: 'B' + i, bot: true, team: i % 2 ? 'sol' : 'civ' }); return new Bot(g, i + 1, () => level); });
  g.siege.round = seed; // đổi lối vào theo ván
  while (g.siege.phase !== 'over') {
    if (g.time > 1200000) throw new Error(`seed ${seed}: 20 phút chưa xong ván`);
    for (const b of bots) { const m = b.think(); if (m) g.input(b.id, m); }
    g.step(1 / C.TICK_RATE); g.flushEvents();
  }
  return { ...g.siege.result, sec: Math.round(g.time / 1000) };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const n = Number(process.argv[2] ?? 200), level = process.argv[3] ?? 'normal', from = Number(process.argv[4] ?? 1);
  const t = { n, level, from, win: {}, reason: {}, sec: 0, max: 0 };
  for (let i = 0; i < n; i++) { const r = playRound(from + i, level); t.win[r.winner] = (t.win[r.winner] ?? 0) + 1; t.reason[r.reason] = (t.reason[r.reason] ?? 0) + 1; t.sec += r.sec / n; t.max = Math.max(t.max, r.sec); }
  console.log(JSON.stringify(t));
}
