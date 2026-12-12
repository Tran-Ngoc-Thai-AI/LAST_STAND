// v6 Phase V6-3: bot không cố ý bắn xuyên; cân bằng súng xuyên và tốc độ (giả lập, seed cố định).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Rooms } from '../../server/rooms.js';
import { Game } from '../../server/game.js';
import { Bot } from '../../server/bot.js';
import { C } from '../../shared/constants.js';
import { WEAPONS, maxAmmo } from '../../shared/weapons.js';
import { MAPS } from '../../shared/maps/index.js';
import { rayWorld } from '../../shared/physics.js';
import { fakeClock } from '../helpers.js';

const DT = 1 / C.TICK_RATE;
const LEVELS = ['easy', 'normal', 'hard'];
const seeded = (seed = 7) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const pct = (r) => `${(r * 100).toFixed(1)}%`;
const visible = (g, from, to) => {
  const o = [from.body.x, from.body.y + C.EYE_HEIGHT, from.body.z];
  return [1.2, C.EYE_HEIGHT].some((h) => {
    const d = [to.body.x - o[0], to.body.y + h - o[1], to.body.z - o[2]], dist = Math.hypot(...d);
    return rayWorld(g.map, o, d.map((v) => v / dist), dist) >= dist - 0.05;
  });
};

// "Trước v6": tắt luật xuyên và tốc độ theo vũ khí trong lúc chạy fn (chỉ trong test, trả lại ngay sau đó).
function preV6(fn) {
  const saved = Object.values(WEAPONS).map((w) => [w, w.pierce, w.speedMult]);
  for (const w of Object.values(WEAPONS)) { delete w.pierce; w.speedMult = 1; }
  try { return fn(); } finally { for (const [w, p, s] of saved) { if (p) w.pierce = p; w.speedMult = s; } }
}

test('mọi cấp: bot cầm súng xuyên không bắn người nấp sau thùng gỗ mà nó không thấy (luật v5 giữ nguyên)', () => {
  for (const l of LEVELS) for (const weapon of ['sniper', 'ak47', 'marksman', 'revolver']) {
    const g = new Game({ map: MAPS.lab, rng: seeded(11) });
    const p = g.addPlayer({ id: 1, name: '[BOT] Test', bot: true }), h = g.addPlayer({ id: 2, name: 'Nguoi' });
    const bot = new Bot(g, 1, () => l);
    p.protectUntil = 0; h.protectUntil = 0;
    // thùng gỗ lớn (16, 0, 4) cao 2.6m che hẳn người ở (16, 0, 6.5); bot đứng (16, 0, -2) nhìn về phía thùng
    Object.assign(p.body, { x: 16, y: 0, z: -2 }); Object.assign(h.body, { x: 16, y: 0, z: 6.5 });
    p.yaw = Math.PI; p.weapon = weapon; p.ammo = maxAmmo(weapon);
    assert.equal(visible(g, p, h), false);
    for (let i = 0; i < 5 * C.TICK_RATE; i++) {
      Object.assign(h.body, { x: 16, z: 6.5 }); // người nấp yên
      const m = bot.think(); if (m) g.input(1, m); g.step(DT);
      for (const e of g.events) if (e.type === 'shot' && e.id === 1) assert.ok(visible(g, p, h), `${l} ${weapon}: bắn khi không thấy người (tick ${i})`);
      g.flushEvents();
    }
    assert.equal(h.hp, 100, `${l} ${weapon}: người nấp mất máu`);
  }
});

// Trận 9 bot Thường + 1 người đứng yên sau thùng gỗ, 60 giây.
async function pierceShare(seed) {
  const rooms = new Rooms({ now: fakeClock(), rng: seeded(seed) });
  const { roomId } = await rooms.create({ name: 'Can bang', mapId: 'lab', private: false, bots: true, botLevel: 'normal' }, '1.1.1.1');
  const me = (await rooms.join(roomId, { name: 'Nguoi', ip: '1.1.1.1', conn: null })).player;
  const g = rooms.rooms.get(roomId).game;
  let kills = 0, pierced = 0, hits = 0, piercedHits = 0;
  for (let i = 0; i < 60 * C.TICK_RATE; i++) {
    if (me.alive) Object.assign(me.body, { x: 16, y: 0, z: 6.2 }); // sau thùng gỗ lớn (16, 0, 4)
    rooms.tick(DT);
    for (const e of g.events) {
      if (e.type === 'kill' && e.killer != null && e.killer !== e.victim) { kills++; if (e.pierced) pierced++; }
      if (e.type === 'hit') { hits++; if (e.pierced) piercedHits++; }
    }
    g.flushEvents();
  }
  return { kills, pierced, hits, piercedHits };
}

// Đấu 1-đấu-1 bot Thường, map thật: A cầm wa, B cầm wb, cách nhau ~15m. Vị trí 4 (một đường đi qua thùng nhỏ), đổi bên mỗi trận.
const DUEL = [[13, 28, -6], [13, 28, -3], [13, 28, 0], [-8, 7, 1]];
function duel(wa, wb, seed) {
  const rng = seeded(seed * 7919 + 1);
  const g = new Game({ map: MAPS.lab, rng });
  const a = g.addPlayer({ id: 1, name: 'A', bot: true }), b = g.addPlayer({ id: 2, name: 'B', bot: true });
  const bots = [new Bot(g, 1, () => 'normal'), new Bot(g, 2, () => 'normal')];
  const [x1, x2, z] = DUEL[seed % 4], flip = (seed >> 2) % 2;
  const [pa, pb] = flip ? [b, a] : [a, b];
  Object.assign(pa.body, { x: x1, y: 0, z }); Object.assign(pb.body, { x: x2, y: 0, z });
  pa.yaw = -Math.PI / 2 + (rng() - 0.5) * (Math.PI / 1.5); pb.yaw = Math.PI / 2 + (rng() - 0.5) * (Math.PI / 1.5);
  for (const [p, w] of [[a, wa], [b, wb]]) { p.weapon = w; p.ammo = maxAmmo(w); p.protectUntil = 0; }
  const order = seed % 8 < 4 ? [0, 1] : [1, 0];
  for (let i = 0; i < 30 * C.TICK_RATE; i++) {
    for (const k of order) { const m = bots[k].think(); if (m) g.input(bots[k].id, m); }
    g.step(DT);
    g.flushEvents();
    if (!a.alive || !b.alive) return a.alive ? 'a' : b.alive ? 'b' : 'draw';
  }
  return 'draw';
}
export function series(wa, wb, n = 500) {
  const r = { a: 0, b: 0, draw: 0 };
  for (let s = 1; s <= n; s++) r[duel(wa, wb, s)]++;
  return { ...r, rate: r.a / n }; // hòa (hết 30 giây) tính là không thắng
}

test('cân bằng: hạ gục xuyên vật cản ≤ 15%; Bắn tỉa vs Súng trường không tăng quá 10 điểm %; Tiểu liên thắng Bắn tỉa ≥ 50% ở 15m', async (t) => {
  let kills = 0, pierced = 0, hits = 0, piercedHits = 0;
  for (const seed of [1, 2, 3, 4, 5]) { const r = await pierceShare(seed); kills += r.kills; pierced += r.pierced; hits += r.hits; piercedHits += r.piercedHits; }
  t.diagnostic(`9 bot Thường + 1 người sau thùng, 60 giây × 5 seed: ${pierced} / ${kills} hạ gục xuyên vật cản = ${pct(pierced / kills)}; phát trúng xuyên ${piercedHits} / ${hits}`);
  const sr6 = series('sniper', 'rifle'), sr5 = preV6(() => series('sniper', 'rifle'));
  t.diagnostic(`Bắn tỉa vs Súng trường: v6 ${sr6.a}/${sr6.b}/${sr6.draw} = ${pct(sr6.rate)}; trước v6 ${sr5.a}/${sr5.b}/${sr5.draw} = ${pct(sr5.rate)}`);
  const ss6 = series('smg', 'sniper'), ss5 = preV6(() => series('smg', 'sniper'));
  t.diagnostic(`Tiểu liên vs Bắn tỉa (15m): v6 ${ss6.a}/${ss6.b}/${ss6.draw} = ${pct(ss6.rate)}; trước v6 ${ss5.a}/${ss5.b}/${ss5.draw} = ${pct(ss5.rate)}`);
  assert.ok(kills > 20, `phải có hạ gục (${kills})`);
  assert.ok(pierced / kills <= 0.15, `hạ gục xuyên ${pct(pierced / kills)}`);
  assert.ok(sr6.rate - sr5.rate <= 0.1, `Bắn tỉa tăng ${pct(sr6.rate - sr5.rate)}`);
  assert.ok(ss6.rate >= 0.5, `Tiểu liên thắng ${pct(ss6.rate)}`);
  // preV6 trả lại đúng bảng
  assert.equal(WEAPONS.sniper.pierce, true); assert.equal(WEAPONS.sniper.speedMult, 0.78);
});
