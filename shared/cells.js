// v8: chia map thành ô để vật lý / tia nhìn chỉ duyệt hộp ở gần (map Dinh Thự có ~300 hộp). Kết quả giống hệt duyệt cả map.
import { boxBounds, rayWorld } from './physics.js';

const CELL = 8, PAD = 4; // ô nới thêm PAD mỗi phía: đủ cho một bước đi (< 1m) và một đoạn tia dài PAD
const cache = new WeakMap();

// Map con (cùng bounds) chỉ gồm các hộp quanh (x, z), dùng được cho mọi hàm của physics.js.
export function nearMap(map, x, z) {
  let cells = cache.get(map);
  if (!cells) cache.set(map, (cells = new Map()));
  const i = Math.floor(x / CELL), j = Math.floor(z / CELL), key = i * 1000 + j;
  let m = cells.get(key);
  if (!m) {
    const x0 = i * CELL - PAD, x1 = (i + 1) * CELL + PAD, z0 = j * CELL - PAD, z1 = (j + 1) * CELL + PAD;
    cells.set(key, (m = { bounds: map.bounds, boxes: map.boxes.filter((b) => { const s = boxBounds(b); return s.maxX >= x0 && s.minX <= x1 && s.maxZ >= z0 && s.minZ <= z1; }) }));
  }
  return m;
}

// Như rayWorld nhưng đi dọc tia từng đoạn PAD mét, dừng ngay khi đã chạm.
export function rayNear(map, o, d, max = 200) {
  for (let t = 0; t < max; t += PAD) {
    const hit = rayWorld(nearMap(map, o[0] + d[0] * t, o[2] + d[2] * t), o, d, max);
    if (hit <= t + PAD) return hit;
  }
  return max;
}

// Người ở p có thể lộ ra trước mắt eye không (chỉ để quyết định có cần VẼ hay không, không dùng cho luật chơi).
// Xét rộng hơn thân 0.5 m mỗi bên để người sắp ló ra khỏi góc tường được vẽ sớm.
export function mayBeSeen(map, eye, p) {
  const ax = p.x - eye.x, az = p.z - eye.z, l = Math.hypot(ax, az) || 1;
  for (const side of [0, 0.8, -0.8]) for (const h of [p.h, 0.9, 0.2]) {
    const v = [ax - (az / l) * side, p.y + h - eye.y, az + (ax / l) * side], len = Math.hypot(...v) || 1;
    if (rayNear(map, [eye.x, eye.y, eye.z], v.map((k) => k / len), len) >= len - 0.01) return true;
  }
  return false;
}
