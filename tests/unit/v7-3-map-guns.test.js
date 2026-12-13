// v7 Phase V7-3: súng rải khắp map lab (38 chỗ), chỗ hồi sinh nào cũng có súng nhẹ gần, hành lang vòng ngoài có súng.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAPS } from '../../shared/maps/index.js';
import { C } from '../../shared/constants.js';
import { isGun } from '../../shared/weapons.js';
import { collides } from '../../shared/physics.js';
import { buildNav, nearestNode, findPath } from '../../shared/nav.js';
import { Rooms, PUBLIC_ROOM_ID } from '../../server/rooms.js';
import { Game } from '../../server/game.js';
import { fakeClock } from '../helpers.js';

const m = MAPS.lab, nav = buildNav(m);
const guns = m.items.filter((i) => isGun(i.type));
const STRONG = ['sniper', 'marksman', 'ak47', 'rifle']; // plan v7 mục 2C
const NEAR = 8; // m đường đi bộ
const RING = 31; // tường vòng trong; hành lang ngoài = |x| hoặc |z| > 31
// Bản v6 (22 súng + 4 hộp máu) để so số lần bot nhặt súng và kích thước gói trạng thái.
const V6_ITEMS = [
  ['pistol', 0, 0, 8], ['pistol', -35, 0, 10], ['pistol', 35, 0, -10], ['pistol', 10, 0, 25], ['sniper', 20, 3, 21], ['marksman', -20, 3, -21],
  ['rifle', 0, 0, -3], ['rifle', -28, 0, 28], ['ak47', 28, 0, -28], ['ak47', -12, 0, -25], ['bullpup', 12, 0, 20], ['bullpup', -22, 3, -18],
  ['smg2', 18, 0, -5], ['smg2', 18, 3, 18], ['sawedoff', -30, 0, -30], ['sawedoff', 30, 0, 30], ['shotgun', 0, 0, -8], ['shotgun', -10, 0, 25],
  ['smg', 3, 0, -8], ['smg', 25, 0, 10], ['smg', -25, 0, -10], ['revolver', 0, 0, -27],
  ['health', -8, 0, 0], ['health', 8, 0, 0], ['health', -35, 0, -25], ['health', 35, 0, 25],
].map(([type, x, y, z]) => ({ type, x, y, z }));

// Quãng đường đi bộ: tới node gần nhất + đường A* trên mạng đường đi + từ node tới đích.
const nodeOf = (p) => nearestNode(nav, p);
function walk(a, b) {
  const na = nodeOf(a), nb = nodeOf(b), path = findPath(nav, na, nb);
  if (!path) return Infinity;
  let d = Math.hypot(a.x - nav.nodes[na].x, a.z - nav.nodes[na].z) + Math.hypot(b.x - nav.nodes[nb].x, b.z - nav.nodes[nb].z);
  for (let i = 1; i < path.length; i++) { const p = nav.nodes[path[i - 1]], q = nav.nodes[path[i]]; d += Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z); }
  return d;
}

test('tổng số súng = 38 (v6: 22), vẫn 11 loại súng hiện có, hộp máu giữ 4', () => {
  assert.equal(guns.length, 38);
  assert.equal(new Set(guns.map((g) => g.type)).size, 11);
  assert.equal(m.items.filter((i) => i.type === 'health').length, 4);
  assert.deepEqual(m.items.filter((i) => i.type === 'health'), V6_ITEMS.filter((i) => i.type === 'health'), 'hộp máu không đổi chỗ');
});

test('mỗi chỗ hồi sinh: ≥ 1 súng trong 8 m đường đi; súng mạnh không trong 8 m quanh chỗ hồi sinh', () => {
  for (const s of m.spawns) {
    const near = guns.filter((g) => walk(s, g) <= NEAR);
    assert.ok(near.length >= 1, `chỗ hồi sinh ${s.x},${s.y},${s.z}: không có súng trong 8 m`);
    for (const g of guns) if (STRONG.includes(g.type)) assert.ok(walk(s, g) > NEAR, `${g.type} (${g.x},${g.y},${g.z}) cách chỗ hồi sinh ${s.x},${s.y},${s.z} chỉ ${walk(s, g).toFixed(1)} m`);
  }
});

test('hành lang vòng ngoài: ≥ 2 súng mỗi cạnh, ≥ 1 súng mỗi góc', () => {
  const outer = guns.filter((g) => Math.abs(g.x) > RING || Math.abs(g.z) > RING);
  const corner = (sx, sz) => outer.filter((g) => Math.sign(g.x) === sx && Math.sign(g.z) === sz && Math.abs(g.x) > RING && Math.abs(g.z) > RING).length;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) assert.ok(corner(sx, sz) >= 1, `góc ${sx},${sz}`);
  const side = (axis, s) => outer.filter((g) => Math.sign(g[axis]) === s && Math.abs(g[axis]) > RING && Math.abs(g[axis === 'x' ? 'z' : 'x']) <= RING).length;
  for (const [axis, s] of [['x', 1], ['x', -1], ['z', 1], ['z', -1]]) assert.ok(side(axis, s) >= 2, `cạnh ${axis} ${s}: ${side(axis, s)}`);
});

test('mọi súng: không trong hộp, đứng trên sàn, có node đường đi sát bên, đi tới được từ mọi chỗ hồi sinh', () => {
  const keys = new Set();
  for (const g of guns) {
    const id = `${g.type} (${g.x},${g.y},${g.z})`;
    assert.ok(!keys.has(`${g.x},${g.y},${g.z}`), `${id} trùng chỗ`); keys.add(`${g.x},${g.y},${g.z}`);
    assert.ok(!collides(m, g.x, g.y, g.z), `${id} nằm trong hộp`);
    assert.ok(g.y === 0 || collides(m, g.x, g.y - 0.05, g.z), `${id} không đứng trên sàn`);
    const n = nav.nodes[nodeOf(g)];
    assert.ok(Math.hypot(n.x - g.x, n.z - g.z) <= 1.5 && Math.abs(n.y - g.y) < 0.01, `${id}: node gần nhất ${n.x},${n.y},${n.z}`);
    for (const s of m.spawns) assert.ok(Number.isFinite(walk(s, g)), `${id}: không đi tới được từ ${s.x},${s.y},${s.z}`);
  }
});

// 1 người đứng yên + 9 bot (Thường), 3 phút, như test cũ "bot không kẹt". Đếm số lần bot nhặt súng.
async function botPickups(items, seed) {
  const saved = m.items;
  m.items = items; // Game chép danh sách đồ lúc tạo phòng
  try {
    let s = seed;
    const rooms = new Rooms({ now: fakeClock(), rng: () => ((s = (s * 16807) % 2147483647) / 2147483647) });
    await rooms.join(PUBLIC_ROOM_ID, { name: 'A', ip: '1.2.3.4', conn: null });
    const g = rooms.rooms.get(PUBLIC_ROOM_ID).game;
    let n = 0;
    for (let i = 0; i < 180 * C.TICK_RATE; i++) {
      rooms.tick(1 / C.TICK_RATE);
      for (const e of g.events) if (e.type === 'pickup' && isGun(e.itemType) && g.players.get(e.id)?.bot) n++;
      g.flushEvents();
    }
    return n;
  } finally { m.items = saved; }
}

test('bot nhặt súng: số lần nhặt (9 bot, 3 phút, 2 seed) ≥ bản v6', async (t) => {
  let v6 = 0, v7 = 0;
  for (const seed of [7, 8]) { v6 += await botPickups(V6_ITEMS, seed); v7 += await botPickups(m.items, seed); }
  t.diagnostic(`bot nhặt súng: v6 ${v6} lần, v7 ${v7} lần`);
  assert.ok(v7 >= v6, `v7 ${v7} < v6 ${v6}`);
});

test('gói trạng thái: kích thước tăng do thêm súng (ghi vào báo cáo)', (t) => {
  const size = (items) => {
    const g = new Game({ map: { ...m, items }, rng: () => 0.5 });
    for (let i = 1; i <= 10; i++) g.addPlayer({ id: i, name: `P${i}` });
    g.flushEvents();
    return JSON.stringify({ t: 'state', ...g.snapshot() }).length;
  };
  const a = size(V6_ITEMS), b = size(m.items);
  t.diagnostic(`gói trạng thái 10 nhân vật, mọi đồ đang hiện: v6 ${a} B, v7 ${b} B (+${b - a} B, +${(((b - a) / a) * 100).toFixed(1)}%)`);
  assert.ok(b > a && b < C.MAX_PACKET_BYTES);
});
