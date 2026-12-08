// Vật lý người chơi: trọng lực, va chạm hộp AABB, trượt dọc tường, leo bậc. Dùng chung server + client.
import { C } from './constants.js';

const EPS = 1e-4;
const R = C.PLAYER_RADIUS, H = C.PLAYER_HEIGHT;

// Hộp trong map: x,z là tâm, y là đáy; w,h,d là kích thước.
export function boxBounds(b) {
  return { minX: b.x - b.w / 2, maxX: b.x + b.w / 2, minY: b.y, maxY: b.y + b.h, minZ: b.z - b.d / 2, maxZ: b.z + b.d / 2 };
}

const solidsCache = new WeakMap();
export function solids(map) {
  let s = solidsCache.get(map);
  if (!s) solidsCache.set(map, (s = map.boxes.map(boxBounds)));
  return s;
}

function overlapsXZ(x, z, b) { return x - R < b.maxX && x + R > b.minX && z - R < b.maxZ && z + R > b.minZ; }
function overlaps(x, y, z, b) { return overlapsXZ(x, z, b) && y < b.maxY - EPS && y + H > b.minY + EPS; }

export function collides(map, x, y, z) {
  if (y < -EPS) return true;
  for (const b of solids(map)) if (overlaps(x, y, z, b)) return true;
  return false;
}

export function newBody(p) { return { x: p.x, y: p.y, z: p.z, vy: 0, onGround: false }; }

// Hướng di chuyển: move = [phải, tiến], yaw = 0 nhìn về phía -Z.
export function wishVelocity(move, yaw, speed = C.RUN_SPEED) {
  let [mx, mz] = move;
  mx = Number(mx) || 0; mz = Number(mz) || 0;
  const len = Math.hypot(mx, mz);
  if (len > 1) { mx /= len; mz /= len; } // chặn gian lận tốc độ: vector di chuyển dài nhất là 1
  const s = Math.sin(yaw), c = Math.cos(yaw);
  return [(mx * c - mz * s) * speed, (-mx * s - mz * c) * speed];
}

function moveAxis(map, body, axis, d) {
  if (!d) return;
  body[axis] += d;
  const min = axis === 'x' ? 'minX' : 'minZ', max = axis === 'x' ? 'maxX' : 'maxZ';
  for (const b of solids(map)) {
    if (!overlaps(body.x, body.y, body.z, b)) continue;
    const rise = b.maxY - body.y;
    if (body.onGround && rise > 0 && rise <= C.STEP_HEIGHT + EPS && !collides(map, body.x, b.maxY, body.z)) {
      body.y = b.maxY; // leo bậc
      continue;
    }
    body[axis] = d > 0 ? b[min] - R - EPS : b[max] + R + EPS; // dừng sát tường, giữ chuyển động trục kia → trượt dọc tường
  }
}

function moveY(map, body, dy) {
  const oldY = body.y;
  body.y += dy;
  body.onGround = false;
  for (const b of solids(map)) {
    if (!overlapsXZ(body.x, body.z, b)) continue;
    if (dy <= 0 && oldY >= b.maxY - EPS && body.y < b.maxY) { body.y = b.maxY; body.vy = 0; body.onGround = true; }
    else if (dy > 0 && oldY + H <= b.minY + EPS && body.y + H > b.minY) { body.y = b.minY - H - EPS; body.vy = 0; }
  }
  if (body.y <= 0) { body.y = 0; body.vy = 0; body.onGround = true; }
}

// Một bước mô phỏng. input = { move:[x,z], yaw, jump }.
export function stepBody(map, body, input, dt) {
  const [vx, vz] = wishVelocity(input.move || [0, 0], Number(input.yaw) || 0);
  if (input.jump && body.onGround) { body.vy = C.JUMP_SPEED; body.onGround = false; }
  body.vy = Math.max(body.vy - C.GRAVITY * dt, -40);
  const n = Math.max(1, Math.ceil((Math.max(Math.abs(vx), Math.abs(vz)) * dt) / 0.2));
  for (let i = 0; i < n; i++) {
    moveAxis(map, body, 'x', (vx * dt) / n);
    moveAxis(map, body, 'z', (vz * dt) / n);
  }
  moveY(map, body, body.vy * dt);
  const bd = map.bounds; // lưới an toàn: không bao giờ ra khỏi map
  body.x = Math.min(bd.maxX - R, Math.max(bd.minX + R, body.x));
  body.z = Math.min(bd.maxZ - R, Math.max(bd.minZ + R, body.z));
  return body;
}

// Hướng nhìn → vector đơn vị (cùng quy ước với camera: yaw 0 nhìn -Z, pitch dương nhìn lên).
export function lookDir(yaw, pitch) {
  const cp = Math.cos(pitch);
  return [-Math.sin(yaw) * cp, Math.sin(pitch), -Math.cos(yaw) * cp];
}

// Tia (o, d) cắt hộp AABB: trả khoảng cách t ≥ 0 hoặc Infinity.
export function rayBox(o, d, b) {
  let t0 = 0, t1 = Infinity;
  for (const [oi, di, lo, hi] of [[o[0], d[0], b.minX, b.maxX], [o[1], d[1], b.minY, b.maxY], [o[2], d[2], b.minZ, b.maxZ]]) {
    if (Math.abs(di) < 1e-9) { if (oi < lo || oi > hi) return Infinity; continue; }
    let a = (lo - oi) / di, c = (hi - oi) / di;
    if (a > c) [a, c] = [c, a];
    t0 = Math.max(t0, a); t1 = Math.min(t1, c);
    if (t0 > t1) return Infinity;
  }
  return t0;
}

// Khoảng cách tới vật cản gần nhất (tường, sàn) theo tia.
export function rayWorld(map, o, d, max = 200) {
  let t = d[1] < 0 ? -o[1] / d[1] : Infinity; // mặt đất y = 0
  for (const b of solids(map)) { const h = rayBox(o, d, b); if (h < t) t = h; }
  return Math.min(t, max);
}
