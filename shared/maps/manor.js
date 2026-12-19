// v8: map "Dinh Thự" ~68×92m, hai phe. Dân cố thủ trong nhà (phía bắc, z âm), lính tấn công từ trại (phía nam, z dương).
// Mặt đất nằm ở y = 3 (groundY): nền là khối đặc cao 3m, hầm là rãnh giữa các khối với sàn y = 0 → không phải sửa vật lý.
// Lưới đường đi của bot là 2m: tim cửa, hành lang, cầu thang đặt ở tọa độ chẵn.
const G = 3, F2 = 6, ROOF = 9, SLAB = 0.3, WALL_H = 2.7;
const boxes = [];
const add = (type, x, y, z, w, h, d, pierce = type.startsWith('crate')) => boxes.push({ type, x, y, z, w, h, d, ...(pierce && { pierce: true }) });
const r2 = (v) => Math.round(v * 100) / 100;
const rect = (type, [x0, x1, z0, z1], y, h) => add(type, r2((x0 + x1) / 2), y, r2((z0 + z1) / 2), r2(x1 - x0), h, r2(z1 - z0));

// Tấm phẳng phủ vùng [x0, x1, z0, z1] trừ các lỗ: cắt theo mép lỗ rồi gộp lại thành ít hộp nhất có thể.
function slab(type, region, y, h, holes = []) {
  const [x0, x1, z0, z1] = region;
  const cuts = (lo, hi, i) => [...new Set([lo, hi, ...holes.flatMap((o) => [o[i], o[i + 1]]).filter((v) => v > lo && v < hi)])].sort((a, b) => a - b);
  const xs = cuts(x0, x1, 0), zs = cuts(z0, z1, 2);
  let open = new Map(); // "x0,x1" → dải đang kéo dài theo z
  const flush = (runs) => { for (const [k, r] of open) if (!runs.has(k)) { rect(type, r, y, h); open.delete(k); } };
  for (let j = 0; j + 1 < zs.length; j++) {
    const runs = new Map(), mz = (zs[j] + zs[j + 1]) / 2;
    for (let i = 0, start = null; i < xs.length; i++) {
      const mx = (xs[i] + xs[i + 1]) / 2, solid = i + 1 < xs.length && !holes.some((o) => mx > o[0] && mx < o[1] && mz > o[2] && mz < o[3]);
      if (solid && start == null) start = xs[i];
      if (!solid && start != null) { runs.set(`${start},${xs[i]}`, [start, xs[i]]); start = null; }
    }
    flush(runs);
    for (const [k, [a, b]] of runs) { if (open.has(k)) open.get(k)[3] = zs[j + 1]; else open.set(k, [a, b, zs[j], zs[j + 1]]); }
  }
  flush(new Map());
}

// Tường dọc một trục (axis 'x': chạy theo x ở z = at). openings: [tâm, rộng, đáy = 0, đỉnh = hết tường] tính từ chân tường.
function wall(type, axis, at, from, to, y, h, openings = [], pierce = false, t = 0.4) {
  const put = (a, b, y0, y1) => { if (b - a > 0.01 && y1 - y0 > 0.01) { const m = r2((a + b) / 2), l = r2(b - a); if (axis === 'x') add(type, m, r2(y + y0), at, l, r2(y1 - y0), t, pierce); else add(type, at, r2(y + y0), m, t, r2(y1 - y0), l, pierce); } };
  let p = from;
  for (const [c, w, lo = 0, hi = h] of [...openings].sort((a, b) => a[0] - b[0])) {
    put(p, c - w / 2, 0, h);
    put(c - w / 2, c + w / 2, 0, lo);
    put(c - w / 2, c + w / 2, hi, h);
    p = c + w / 2;
  }
  put(p, to, 0, h);
}
const WINDOW = 0.6, HOLE = 1.3; // cửa sổ vỡ: bệ 0.6m phải nhảy; lỗ chui cao 1.3m phải ngồi
// Cầu thang 2m: mỗi bậc cao 0.3 sâu 0.6 như map lab. (x, z) = mép dưới, [dx, dz] = hướng đi lên, n = số bậc.
function stairs(x, z, dx, dz, y, n = 10) {
  for (let i = 1; i <= n; i++) add('stair', r2(x + dx * 0.6 * (i - 0.5)), y, r2(z + dz * 0.6 * (i - 0.5)), dx ? 0.6 : 2, r2(0.3 * i), dz ? 0.6 : 2);
}

// ---- Nền đất, tầng hầm, đường hầm ----
const HOUSE = [-20.2, 20.2, -38.2, -7.8];
const BASEMENT = [-9, 9, -30, -18], TUNNEL_N = [-1.5, 1.5, -18, -7.8], TUNNEL_S = [-1.5, 1.5, -7.8, 10], WELL = [-1, 1, 10, 16];
const TUNNEL_W = [-27.5, -1.5, 4.5, 7.5], TUNNEL_C = [-27.5, -24.5, 7.5, 34], CAMP_EXIT = [-27, -25, 34, 40];
const pits = [BASEMENT, TUNNEL_N, TUNNEL_S, WELL, TUNNEL_W, TUNNEL_C, CAMP_EXIT];
slab('plank', HOUSE, 0, G, pits);
slab('earth', [-34, 34, -46, -38.2], 0, G);
slab('earth', [-34, -20.2, -38.2, -7.8], 0, G);
slab('earth', [20.2, 34, -38.2, -7.8], 0, G);
slab('earth', [-34, 34, -7.8, 46], 0, G, pits);
const CELLAR_STAIR = [7, 9, -26, -20];
slab('plank', BASEMENT, G - SLAB, SLAB, [CELLAR_STAIR]);
slab('plank', TUNNEL_N, G - SLAB, SLAB);
for (const t of [TUNNEL_S, TUNNEL_W, TUNNEL_C]) slab('earth', t, G - SLAB, SLAB);
stairs(8, -20, 0, -1, 0);  // tầng hầm → tầng trệt
stairs(0, 10, 0, 1, 0);    // giếng giữa sân
stairs(-26, 34, 0, 1, 0);  // lên sau trại lính
add('wall', -4, 0, -24, 0.4, 2.7, 7); add('wall', 3.5, 0, -26, 4, 2.7, 0.4); // vách hầm
add('crate_small', -7, 0, -20, 1.5, 1.1, 1.5); add('crate_small', 5, 0, -28.5, 1.5, 1.1, 1.5);

// ---- Tường biên ----
add('wall', 0, 0, -46.5, 70, 11, 1); add('wall', 0, 0, 46.5, 70, 11, 1);
add('wall', -34.5, 0, 0, 1, 11, 92); add('wall', 34.5, 0, 0, 1, 11, 92);

// ---- Dinh thự: tầng trệt ----
wall('brick', 'x', -8, -20.2, 20.2, G, WALL_H, [[0, 4], [12, 2, WINDOW]]);      // cửa chính, cửa sổ vỡ
wall('brick', 'x', -38, -20.2, 20.2, G, WALL_H, [[10, 2]]);                      // cửa sau
wall('brick', 'z', -20, -37.8, -8.2, G, WALL_H, [[-14, 2, 0, HOLE], [-28, 2, WINDOW]]); // lỗ chui, cửa sổ phía tây
wall('brick', 'z', 20, -37.8, -8.2, G, WALL_H, [[-30, 2]]);                      // cửa hông
wall('plaster', 'z', -6, -37.8, -8.2, G, WALL_H, [[-14, 2], [-32, 2]], true);
wall('plaster', 'z', 6, -37.8, -8.2, G, WALL_H, [[-12, 2], [-32, 2]], true);
wall('plaster', 'x', -18, -19.8, -6.2, G, WALL_H, [[-16, 2]], true);
wall('plaster', 'x', -18, 6.2, 19.8, G, WALL_H, [[14, 2]], true);
wall('plaster', 'x', -26, -5.8, 5.8, G, WALL_H, [[0, 2]], true);
stairs(-10, -20, 0, -1, G);   // trệt → tầng 2 (tây)
stairs(16, -32, 0, 1, G);     // trệt → tầng 2 (đông)

// ---- Tầng 2 ----
const W_STAIR = [-11, -9, -26, -20], E_STAIR = [15, 17, -32, -26], HATCH = [11, 13, -22, -16];
slab('plank', HOUSE, F2 - SLAB, SLAB, [W_STAIR, E_STAIR]);
wall('brick', 'x', -8, -20.2, 20.2, F2, WALL_H, [[-16, 2, 1], [-8, 2], [8, 2], [16, 2, 1]]); // 2 cửa ra ban công
wall('brick', 'x', -38, -20.2, 20.2, F2, WALL_H, [[0, 2, 1]]);
wall('brick', 'z', -20, -37.8, -8.2, F2, WALL_H, [[-22, 2, 1]]);
wall('brick', 'z', 20, -37.8, -8.2, F2, WALL_H, [[-34, 2, 1]]);
wall('plaster', 'x', -18, -19.8, 9.8, F2, WALL_H, [[-14, 2], [4, 2]], true);
wall('plaster', 'z', -4, -37.8, -18.2, F2, WALL_H, [[-24, 2], [-34, 2]], true);
wall('plaster', 'z', 10, -37.8, -8.2, F2, WALL_H, [[-12, 2], [-34, 2]], true);
wall('plaster', 'x', -30, -19.8, -4.2, F2, WALL_H, [[-8, 2]], true);             // phòng con tin A
stairs(12, -16, 0, -1, F2);   // tầng 2 → mái
// ban công + cầu thang ngoài
slab('floor', [-14, 14, -7.8, -4], F2 - SLAB, SLAB);
stairs(-20, -6, 1, 0, G);
add('rail', 0, F2, -4.1, 28, 1, 0.2, true); add('rail', 13.9, F2, -6, 0.2, 1, 3.6, true);
for (const x of [-10, -4, 4, 10]) add('pillar', x, G, -4.4, 0.5, 2.7, 0.5);

// ---- Mái + giàn giáo phía đông ----
slab('roof', HOUSE, ROOF - SLAB, SLAB, [HATCH]);
wall('brick', 'x', -8, -20.2, 20.2, ROOF, 1);
wall('brick', 'x', -38, -20.2, 20.2, ROOF, 1);
wall('brick', 'z', -20, -37.8, -8.2, ROOF, 1);
wall('brick', 'z', 20, -37.8, -8.2, ROOF, 1, [[-22, 2]]);
add('brick', -8, ROOF, -16, 2, 2.2, 1.4); add('brick', 2, ROOF, -30, 2, 2.2, 1.4);
add('crate_small', 4, ROOF, -14, 2, 1.1, 1); add('crate_small', -14, ROOF, -28, 1, 1.1, 2);
stairs(22, -9, 0, -1, G, 20);
slab('floor', [20.2, 23, -23, -21], ROOF - SLAB, SLAB);
add('rail', 23, ROOF, -22, 0.2, 1, 2, true); add('rail', 21.6, ROOF, -23, 2.8, 1, 0.2, true);

// ---- Đồ đạc trong nhà (nấp, thùng gỗ) ----
for (const [x, y, z, w, d] of [[-3, G, -16, 1, 2], [3, G, -20, 1, 2], [-13, G, -11, 2, 1], [15, G, -14, 2, 1], [-16, G, -24, 1, 2], [12, G, -22, 1, 2], [-13, G, -35, 2, 1],
  [2, F2, -13, 2, 1], [-12, F2, -13, 2, 1], [3, F2, -27, 1, 2], [16, F2, -13, 2, 1], [-17, F2, -27, 1, 2], [7, F2, -34, 2, 1]]) add('crate_small', x, y, z, w, 1.1, d);

// ---- Vườn sau và hai bên nhà ----
add('hedge', -6, G, -42, 8, 1.2, 1); add('hedge', 16, G, -42, 6, 1.2, 1); add('crate_large', 4, G, -43, 2, 2, 2);
add('hedge', -27, G, -32, 6, 1.2, 1); add('crate_large', -30, G, -16, 2, 2, 2); add('hedge', -24, G, -20, 1, 1.2, 5);
add('hedge', 30, G, -34, 5, 1.2, 1); add('crate_large', 29, G, -18, 2, 2, 2); add('crate_small', 27, G, -10, 2, 1.1, 1);

// ---- Sân: đài nước, xe, tường thấp ----
add('wall', 0, G, 1, 5, 1.1, 4); add('pillar', 0, G + 1.1, 1, 1, 2.2, 1);
add('wall', -1.2, G, 13, 0.4, 1, 6); add('wall', 1.2, G, 13, 0.4, 1, 6); add('wall', 0, G, 9.8, 2.8, 1, 0.4); // thành giếng
add('car', -13, G, 4, 4.4, 1.7, 2); add('car', 13, G, 12, 2, 1.7, 4.4); add('car', 21, G, 1, 4.4, 1.7, 2);
add('hedge', -8, G, 14, 6, 1.2, 1); add('hedge', 8, G, 4, 1, 1.2, 6); add('hedge', -21, G, 13, 1, 1.2, 6); add('hedge', 19, G, 19, 6, 1.2, 1);
add('crate_large', -15, G, 20, 2, 2.6, 2); add('crate_large', 5, G, 19, 2, 2.6, 2); add('crate_small', 7, G, 19, 1.5, 1.1, 1.5);
add('crate_small', -30, G, 2, 1.5, 1.1, 2); add('crate_small', 24, G, 8, 2, 1.1, 1.5); add('crate_large', -30, G, 18, 2, 2, 2);
for (const [x, z] of [[-24, -2], [26, -4], [-17, 9], [15, 5]]) add('pillar', x, G, z, 0.7, 5, 0.7); // thân cây / cột đèn

// ---- Trại lính: tường rào z = 26 ----
wall('wall', 'x', 26, -34, 34, G, 3, [[6, 4], [-18, 2], [18, 2, 0, HOLE]]);       // cổng chính, cổng phụ, lỗ chui
// đường cao phía đông: từ sân lên, bước qua tường rào, tới tháp canh rồi xuống trại
stairs(30, 12, 0, 1, G);
slab('floor', [28, 32, 18, 36], F2 - SLAB, SLAB);
stairs(30, 42, 0, -1, G);
add('rail', 28.1, F2, 22, 0.2, 1, 8, true); add('rail', 28.1, F2, 34, 0.2, 1, 4, true); add('rail', 31.9, F2, 27, 0.2, 1, 18, true); add('rail', 28.4, F2, 18.1, 0.8, 1, 0.2, true);
for (const [x, z] of [[28.4, 20], [31.6, 20], [28.4, 34], [31.6, 34]]) add('pillar', x, G, z, 0.5, 2.7, 0.5);
// bục container phía tây: 2 cầu thang
add('container', -10, G, 33, 6, 3, 4); stairs(-19, 32, 1, 0, G); stairs(-10, 41, 0, -1, G);
add('crate_small', -10, F2, 31.5, 3, 1.1, 0.8);
// nhà lính che chỗ xuất phát
wall('wall', 'x', 36, -2, 18, G, 3, [[8, 2]]);
wall('wall', 'z', -2, 36.2, 40, G, 3); wall('wall', 'z', 18, 36.2, 40, G, 3);
add('crate_small', 2, G, 32, 2, 1.1, 1); add('crate_large', 13, G, 31, 2, 2.6, 2); add('crate_small', 23, G, 33, 1, 1.1, 2); add('crate_small', -22, G, 30, 1.5, 1.1, 1.5);
add('crate_small', 20, G, 43, 2, 1.1, 1); add('crate_small', -18, G, 43, 2, 1.1, 1); add('crate_large', -31, G, 30, 2, 2, 2);

const at = (type, x, y, z) => ({ type, x, y, z });
const civ = (x, z) => ({ x, y: G, z, team: 'civ' }), sol = (x, z) => ({ x, y: G, z, team: 'sol' });

export default {
  id: 'manor',
  name: 'Dinh Thự',
  thumb: '/img/maps/manor.jpg',
  mode: 'siege',
  groundY: G,
  bounds: { minX: -34, maxX: 34, minZ: -46, maxZ: 46 },
  boxes,
  spawns: [civ(-4, -36), civ(0, -36), civ(4, -36), civ(-4, -30), civ(0, -30), civ(4, -30), sol(2, 40), sol(8, 40), sol(14, 40), sol(2, 44), sol(8, 44), sol(14, 44)],
  hostages: [{ x: -16, y: F2, z: -34 }, { x: -6, y: 0, z: -26 }],
  bombSites: [{ id: 'A', x: -20, y: G, z: 38 }, { id: 'B', x: 24, y: G, z: 38 }],
  // lối bot lính đi vào nhà: cửa chính, cửa sau, cửa hông, hầm, ban công
  entries: [{ x: 0, y: G, z: -6 }, { x: 10, y: G, z: -40 }, { x: 22, y: G, z: -30 }, { x: 0, y: 0, z: -2 }, { x: -8, y: F2, z: -6 }],
  rescueZone: { minX: -5, maxX: 5, minZ: 28, maxZ: 35, y: G },
  items: [
    // giá súng phe dân (phòng sau nhà) và phe lính (sau nhà lính): cùng 8 loại
    at('rifle', -2, G, -37), at('ak47', 2, G, -37), at('bullpup', -5, G, -33), at('marksman', 5, G, -34), at('smg', -2, G, -28), at('shotgun', 2, G, -28), at('smg2', -2, G, -33), at('sawedoff', 2, G, -33),
    at('rifle', 5, G, 38), at('ak47', 11, G, 38), at('bullpup', 5, G, 42), at('marksman', 11, G, 42), at('smg', 5, G, 45), at('shotgun', 11, G, 45), at('smg2', 8, G, 38), at('sawedoff', 8, G, 42),
    // trong nhà
    at('revolver', -12, G, -15), at('shotgun', 16, G, -10), at('smg', -14, G, -32), at('smg2', 0, 0, -22), at('pistol', 8, 0, -28.5),
    at('bullpup', -16, F2, -10), at('sawedoff', 2, F2, -22), at('ak47', 16, F2, -22), at('sniper', -4, ROOF, -10),
    // sân, hầm, vườn
    at('pistol', 0, 0, 0), at('smg', -26, 0, 20), at('revolver', 8, G, 10), at('rifle', -18, G, 2), at('shotgun', 22, G, 14), at('bullpup', -8, G, 18), at('smg2', -28, G, -26), at('ak47', 10, G, -42),
    // trại
    at('sniper', 30, F2, 32), at('revolver', -10, F2, 34), at('pistol', -26, G, 42),
    at('health', 0, 0, -12), at('health', -18, G, -20), at('health', 8, F2, -24), at('health', -14, G, 9), at('health', 24, G, -2), at('health', -14, G, 42),
  ],
};
