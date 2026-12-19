// Mạng điểm đường đi cho bot: tự dựng từ hộp của map (lưới 2m, mọi mặt sàn đứng được, có cầu thang),
// cạnh nối chỉ có khi đi bộ thật bằng stepBody tới được → bot đi theo đúng vật lý của người.
import { C } from './constants.js';
import { collides, solids, newBody, stepBody } from './physics.js';
import { WEAPONS } from './weapons.js';
import { nearMap } from './cells.js';

const GRID = 2, R = C.PLAYER_RADIUS;
// v6: cạnh chỉ có khi đi được bằng vũ khí CHẬM NHẤT (bắn tỉa) → bot cầm gì cũng đi được mọi cạnh.
const SLOWEST = Object.values(WEAPONS).reduce((a, w) => (w.speedMult < a.speedMult ? w : a)).id;
const cache = new WeakMap();

const supported = (map, x, y, z) => y === 0 || collides(map, x, y - 0.05, z);
const yawTo = (a, b) => Math.atan2(-(b.x - a.x), -(b.z - a.z));

// Đi bộ từ a tới b (chạy thẳng; jump: nhảy ở bước đầu, v3 để lên thùng nhỏ) có tới nơi không.
function walkable(map, a, b, jump = false) {
  map = nearMap(map, a.x, a.z); // cạnh dài ≤ 2.9m: ô quanh a là đủ
  const dist = Math.hypot(b.x - a.x, b.z - a.z);
  if (!jump && Math.abs(a.y - b.y) < 0.01) { // cùng độ cao: dò dọc đoạn thẳng, nhanh hơn mô phỏng
    let ok = true;
    for (let s = 0.2; s < dist && ok; s += 0.2) {
      const x = a.x + ((b.x - a.x) * s) / dist, z = a.z + ((b.z - a.z) * s) / dist;
      ok = !collides(map, x, a.y, z) && supported(map, x, a.y, z);
    }
    if (ok) return true;
  }
  const body = Object.assign(newBody(a), { onGround: true });
  const dt = 1 / C.TICK_RATE, max = Math.ceil((dist / C.RUN_SPEED) * C.TICK_RATE) * 2 + 20;
  for (let i = 0; i < max; i++) {
    stepBody(map, body, { move: [0, 1], yaw: yawTo(body, b), jump: jump && i === 0, weapon: SLOWEST }, dt);
    if (body.y < Math.min(a.y, b.y) - 0.6) return false; // rơi xuống thấp hơn đích
    if (body.onGround && Math.hypot(b.x - body.x, b.z - body.z) < 0.3 && Math.abs(body.y - b.y) < 0.35) return true;
  }
  return false;
}

export function buildNav(map) {
  let nav = cache.get(map);
  if (nav) return nav;
  const nodes = [], at = new Map(); // "ix,iz" -> [chỉ số node ở các tầng]
  const bd = map.bounds, boxes = solids(map);
  for (let x = Math.ceil(bd.minX / GRID) * GRID + GRID; x < bd.maxX; x += GRID) {
    for (let z = Math.ceil(bd.minZ / GRID) * GRID + GRID; z < bd.maxZ; z += GRID) {
      const ys = new Set([0]);
      for (const b of boxes) if (x + R > b.minX && x - R < b.maxX && z + R > b.minZ && z - R < b.maxZ) ys.add(b.maxY); // mọi mặt hộp dưới chân
      const list = [];
      for (const y of ys) if (!collides(nearMap(map, x, z), x, y, z) && supported(nearMap(map, x, z), x, y, z)) { list.push(nodes.length); nodes.push({ x, y, z }); }
      at.set(`${x},${z}`, list);
    }
  }
  const edges = nodes.map(() => []), jumps = new Set(); // jumps: "i,j" = cạnh phải nhảy mới lên được
  nodes.forEach((a, i) => {
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      for (const j of at.get(`${a.x + dx * GRID},${a.z + dz * GRID}`) ?? []) {
        const b = nodes[j];
        if (b.y - a.y > 1.5) continue; // 2m ngang không leo cao hơn thế (cầu thang dốc 0.5)
        if (walkable(map, a, b)) edges[i].push(j);
        else if (b.y - a.y > C.STEP_HEIGHT && walkable(map, a, b, true)) { edges[i].push(j); jumps.add(`${i},${j}`); }
      }
    }
  });
  nav = { nodes, edges, jumps };
  cache.set(map, nav);
  return nav;
}

// Node gần vị trí nhất (ưu tiên cùng tầng).
export function nearestNode(nav, p) {
  let best = -1, bd = Infinity;
  nav.nodes.forEach((n, i) => {
    const d = Math.hypot(n.x - p.x, n.z - p.z) + Math.abs(n.y - p.y) * 4;
    if (d < bd && nav.edges[i].length) { bd = d; best = i; }
  });
  return best;
}

// A* trên mạng điểm: trả danh sách chỉ số node từ `from` tới `to`, hoặc null nếu không có đường.
// noJump (v5, bot Dễ): bỏ các cạnh phải nhảy lên thùng.
export function findPath(nav, from, to, noJump = false) {
  if (from < 0 || to < 0) return null;
  const { nodes, edges } = nav;
  const h = (i) => Math.hypot(nodes[i].x - nodes[to].x, nodes[i].y - nodes[to].y, nodes[i].z - nodes[to].z);
  const g = new Map([[from, 0]]), prev = new Map(), closed = new Set();
  const heap = [[h(from), from]];
  const push = (e) => { heap.push(e); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => {
    const top = heap[0], last = heap.pop();
    if (heap.length) {
      heap[0] = last;
      for (let i = 0; ;) {
        const l = 2 * i + 1, r = l + 1; let m = i;
        if (l < heap.length && heap[l][0] < heap[m][0]) m = l;
        if (r < heap.length && heap[r][0] < heap[m][0]) m = r;
        if (m === i) break;
        [heap[m], heap[i]] = [heap[i], heap[m]]; i = m;
      }
    }
    return top;
  };
  while (heap.length) {
    const [, i] = pop();
    if (i === to) {
      const path = [i];
      for (let k = i; prev.has(k);) path.unshift((k = prev.get(k)));
      return path;
    }
    if (closed.has(i)) continue;
    closed.add(i);
    for (const j of edges[i]) {
      if (noJump && nav.jumps.has(`${i},${j}`)) continue;
      const a = nodes[i], b = nodes[j];
      const ng = g.get(i) + Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
      if (ng < (g.get(j) ?? Infinity)) { g.set(j, ng); prev.set(j, i); push([ng + h(j), j]); }
    }
  }
  return null;
}
