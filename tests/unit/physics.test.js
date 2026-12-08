import { test } from 'node:test';
import assert from 'node:assert/strict';
import { stepBody, newBody, collides } from '../../shared/physics.js';
import { C } from '../../shared/constants.js';
import { MAPS } from '../../shared/maps/index.js';

const DT = 1 / C.TICK_RATE;
const room = (boxes) => ({ boxes, bounds: { minX: -50, maxX: 50, minZ: -50, maxZ: 50 } });
const run = (map, body, input, ticks) => { for (let i = 0; i < ticks; i++) stepBody(map, body, input, DT); return body; };

test('đi thẳng vào tường thì dừng sát tường, không xuyên', () => {
  const map = room([{ x: 0, y: 0, z: -5, w: 10, h: 3, d: 1 }]); // mặt tường ở z = -4.5
  const b = run(map, newBody({ x: 0, y: 0, z: 0 }), { move: [0, 1], yaw: 0 }, 60);
  assert.ok(b.z >= -4.5 + C.PLAYER_RADIUS - 1e-3, `xuyên tường: z=${b.z}`);
  assert.ok(b.z < -4.5 + C.PLAYER_RADIUS + 0.01, `không sát tường: z=${b.z}`);
});

test('đi chéo vào tường thì trượt dọc tường', () => {
  const map = room([{ x: 0, y: 0, z: -5, w: 40, h: 3, d: 1 }]);
  const b = run(map, newBody({ x: 0, y: 0, z: -3 }), { move: [1, 1], yaw: 0 }, 30);
  assert.ok(b.x > 3, `không trượt: x=${b.x}`);
});

test('rơi từ cao → đứng trên sàn, onGround=true', () => {
  const map = room([{ x: 0, y: 0, z: 0, w: 4, h: 1, d: 4 }]);
  const b = run(map, newBody({ x: 0, y: 10, z: 0 }), { move: [0, 0], yaw: 0 }, 90);
  assert.equal(b.y, 1);
  assert.equal(b.onGround, true);
  const g = run(map, newBody({ x: 10, y: 5, z: 10 }), { move: [0, 0], yaw: 0 }, 90);
  assert.equal(g.y, 0);
  assert.equal(g.onGround, true);
});

test('bậc ≤ 0.4m leo được, bậc > 0.4m bị chặn', () => {
  for (const [h, ok] of [[0.3, true], [0.4, true], [0.45, false], [0.6, false]]) {
    const map = room([{ x: 0, y: 0, z: -5, w: 4, h, d: 4 }]);
    const b = newBody({ x: 0, y: 0, z: 0 });
    run(map, b, { move: [0, 0], yaw: 0 }, 2); // đứng vững trên đất
    run(map, b, { move: [0, 1], yaw: 0 }, 30);
    if (ok) assert.ok(Math.abs(b.y - h) < 1e-6 && b.z < -4, `bậc ${h} phải leo được: y=${b.y} z=${b.z}`);
    else assert.ok(b.y < 0.01 && b.z > -3, `bậc ${h} phải bị chặn: y=${b.y} z=${b.z}`);
  }
});

test('nhảy lên rồi rơi xuống lại đất', () => {
  const map = room([]);
  const b = run(map, newBody({ x: 0, y: 0, z: 0 }), { move: [0, 0], yaw: 0 }, 2);
  stepBody(map, b, { move: [0, 0], yaw: 0, jump: true }, DT);
  assert.ok(b.y > 0 && !b.onGround);
  run(map, b, { move: [0, 0], yaw: 0 }, 30);
  assert.equal(b.onGround, true);
});

test('vector di chuyển dài bất thường không làm chạy nhanh hơn RUN_SPEED', () => {
  const b = run(room([]), newBody({ x: 0, y: 0, z: 0 }), { move: [0, 1000], yaw: 0 }, C.TICK_RATE);
  assert.ok(Math.abs(b.z) <= C.RUN_SPEED + 1e-6, `z=${b.z}`);
});

test('leo được cầu thang lên tầng 2 của map Khu Thí Nghiệm', () => {
  const map = MAPS.lab;
  const b = run(map, newBody({ x: -16, y: 0, z: -8 }), { move: [0, 0], yaw: 0 }, 2);
  run(map, b, { move: [0, 1], yaw: 0 }, 60); // yaw 0 = đi về phía -Z, lên cầu thang
  assert.ok(Math.abs(b.y - 3) < 1e-6 && b.z < -15, `chưa lên tầng 2: y=${b.y} z=${b.z}`);
});

test('1000 lần di chuyển ngẫu nhiên → không lần nào ra khỏi map hay kẹt trong tường', () => {
  let seed = 42;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
  for (const map of Object.values(MAPS)) {
    const b = newBody(map.spawns[0]);
    for (let i = 0; i < 1000; i++) {
      const input = { move: [rnd() * 2 - 1, rnd() * 2 - 1], yaw: rnd() * Math.PI * 2, jump: rnd() < 0.1 };
      stepBody(map, b, input, DT * (0.5 + rnd()));
      const { minX, maxX, minZ, maxZ } = map.bounds;
      assert.ok(b.x >= minX && b.x <= maxX && b.z >= minZ && b.z <= maxZ && b.y >= 0 && b.y < 20, `ra khỏi map ở lần ${i}: ${JSON.stringify(b)}`);
      assert.ok(!collides(map, b.x, b.y, b.z), `kẹt trong tường ở lần ${i}: ${JSON.stringify(b)}`);
    }
  }
});
