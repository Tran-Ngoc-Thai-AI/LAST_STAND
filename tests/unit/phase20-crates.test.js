import { test } from 'node:test';
import assert from 'node:assert/strict';
import { C } from '../../shared/constants.js';
import { MAPS } from '../../shared/maps/index.js';
import { newBody, stepBody, collides } from '../../shared/physics.js';
import { buildNav } from '../../shared/nav.js';
import { Game } from '../../server/game.js';
import { Bot } from '../../server/bot.js';

const DT = 1 / C.TICK_RATE, H = C.PLAYER_HEIGHT, R = C.PLAYER_RADIUS;
const lab = MAPS.lab;
const small = lab.boxes.filter((b) => b.type === 'crate_small'), large = lab.boxes.filter((b) => b.type === 'crate_large');
const yawTo = (a, b) => Math.atan2(-(b.x - a.x), -(b.z - a.z));

// Đứng sát mặt hộp theo hướng (dx,dz), chạy vào tâm và nhảy ở bước đầu. Trả body sau 1.5 giây, hoặc null nếu chỗ đứng bị chặn.
function jumpOnto(map, box, dx, dz, jump = true) {
  const x = box.x + dx * (box.w / 2 + R + 0.25), z = box.z + dz * (box.d / 2 + R + 0.25), y = box.y;
  if (collides(map, x, y, z, H)) return null;
  const body = Object.assign(newBody({ x, y, z }), { onGround: true });
  for (let i = 0; i < 1.5 * C.TICK_RATE; i++) stepBody(map, body, { move: [0, 1], yaw: yawTo(body, box), jump: jump && i === 0 }, DT);
  return body;
}
const onTop = (b, box) => b.onGround && Math.abs(b.y - (box.y + box.h)) < 1e-6 && Math.abs(b.x - box.x) <= box.w / 2 + R && Math.abs(b.z - box.z) <= box.d / 2 + R;

test('nhảy cao ≥ 1.3 m (hằng số trong shared/constants.js); thùng trên map đúng chiều cao theo loại', () => {
  assert.ok((C.JUMP_SPEED ** 2) / (2 * C.GRAVITY) >= 1.3);
  assert.ok(small.length >= 6 && large.length >= 6);
  for (const b of small) assert.ok(b.h >= C.CRATE_SMALL_H[0] && b.h <= C.CRATE_SMALL_H[1] && b.y === 0, JSON.stringify(b));
  for (const b of large) assert.ok(b.h > C.CRATE_LARGE_MIN_H, JSON.stringify(b));
  assert.ok(!lab.boxes.some((b) => b.type === 'crate'), 'mọi thùng đã phân loại');
});

test('mọi crate_small: nhảy từ sàn cạnh thùng (4 hướng) → đứng được trên mặt thùng, không rung', () => {
  for (const box of small) {
    let tried = 0;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const b = jumpOnto(lab, box, dx, dz);
      if (!b) continue; // phía đó sát tường
      tried++;
      assert.ok(onTop(b, box), `${JSON.stringify(box)} hướng ${dx},${dz}: y=${b.y.toFixed(2)}`);
      const y0 = b.y; // đứng yên 1 giây trên thùng: không rung, không trượt
      for (let i = 0; i < C.TICK_RATE; i++) { stepBody(lab, b, { move: [0, 0], yaw: 0 }, DT); assert.equal(b.y, y0); }
    }
    assert.ok(tried >= 2, `${JSON.stringify(box)}: chỉ thử được ${tried} hướng`);
    const noJump = jumpOnto(lab, box, ...[[1, 0], [-1, 0], [0, 1], [0, -1]].find(([dx, dz]) => jumpOnto(lab, box, dx, dz)), false);
    assert.ok(!onTop(noJump, box), 'không nhảy thì không bước lên được');
  }
});

test('mọi crate_large và tường: không nhảy lên được', () => {
  const walls = lab.boxes.filter((b) => b.type === 'wall' && b.y === 0);
  for (const box of [...large.filter((b) => b.y === 0), ...walls]) for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const b = jumpOnto(lab, box, dx, dz);
    if (b) assert.ok(b.y < 0.01, `${box.type} ${box.x},${box.z} hướng ${dx},${dz}: lên tới y=${b.y.toFixed(2)}`);
  }
});

test('nhảy từ thùng nhỏ này sang thùng nhỏ khác gần (cách 1m) được', () => {
  const a = { type: 'crate_small', x: 0, y: 0, z: 0, w: 1.5, h: 1.2, d: 1.5 }, b = { type: 'crate_small', x: 2.5, y: 0, z: 0, w: 1.5, h: 1.2, d: 1.5 };
  const map = { id: 't', boxes: [a, b], bounds: { minX: -10, maxX: 10, minZ: -10, maxZ: 10 }, spawns: [], items: [] };
  const body = Object.assign(newBody({ x: 0, y: 1.2, z: 0 }), { onGround: true });
  for (let i = 0; i < 1.5 * C.TICK_RATE; i++) stepBody(map, body, { move: [0, 1], yaw: yawTo(body, b), jump: i === 2 }, DT);
  assert.ok(onTop(body, b), `y=${body.y}`);
});

test('1000 lần nhảy / di chuyển ngẫu nhiên (cả từ trên thùng) → không ra khỏi map, chỉ đứng trên mặt được phép', () => {
  const allowedTop = new Set([0, ...small.map((b) => b.y + b.h), ...lab.boxes.filter((b) => ['floor', 'stair'].includes(b.type)).map((b) => +(b.y + b.h).toFixed(4))]);
  let r = 2024; const rnd = () => ((r = (r * 48271) % 2147483647) / 2147483647);
  const bd = lab.bounds;
  for (let run = 0; run < 1000; run++) {
    const box = small[run % small.length];
    const body = Object.assign(newBody({ x: box.x, y: box.y + box.h, z: box.z }), { onGround: true });
    const yaw = rnd() * 7, mv = [rnd() * 2 - 1, rnd() * 2 - 1];
    for (let i = 0; i < 2 * C.TICK_RATE; i++) {
      stepBody(lab, body, { move: mv, yaw, jump: rnd() < 0.2 }, DT);
      assert.ok(body.x > bd.minX && body.x < bd.maxX && body.z > bd.minZ && body.z < bd.maxZ, `ra khỏi map ${body.x},${body.z}`);
      if (body.onGround) assert.ok([...allowedTop].some((y) => Math.abs(y - body.y) < 1e-3), `đứng ở y=${body.y} không cho phép`);
    }
  }
});

test('mạng đường đi có cạnh nhảy lên thùng nhỏ; bot tới được hộp máu đặt trên thùng nhỏ', () => {
  const nav = buildNav(lab);
  assert.ok(nav.jumps.size > 0, 'có cạnh nhảy');
  for (const k of nav.jumps) { const [i, j] = k.split(',').map(Number); assert.ok(nav.nodes[j].y - nav.nodes[i].y > C.STEP_HEIGHT); }

  const crate = { type: 'crate_small', x: 0, y: 0, z: 0, w: 2.4, h: 1.2, d: 2.4 };
  const map = { id: 'arena', boxes: [crate], bounds: { minX: -12, maxX: 12, minZ: -12, maxZ: 12 }, spawns: [{ x: -8, y: 0, z: -8 }], items: [{ type: 'health', x: 0, y: 1.2, z: 0 }] };
  const g = new Game({ map, rng: () => 0.5 });
  const p = g.addPlayer({ id: 1, name: 'Bot', bot: true });
  Object.assign(p.body, { x: -8, y: 0, z: -8 }); p.hp = 20;
  const bot = new Bot(g, 1);
  let onCrate = false;
  for (let i = 0; i < 15 * C.TICK_RATE && !(onCrate && p.hp > 20); i++) {
    const m = bot.think(); if (m) g.input(1, m); g.step(DT);
    if (p.body.onGround && Math.abs(p.body.y - 1.2) < 1e-6) onCrate = true;
  }
  assert.ok(onCrate, 'bot lên được mặt thùng');
  assert.ok(p.hp > 20, 'bot nhặt được hộp máu trên thùng');
});
