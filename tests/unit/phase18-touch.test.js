import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { C } from '../../shared/constants.js';
import { Game } from '../../server/game.js';
import { Rooms, PUBLIC_ROOM_ID } from '../../server/rooms.js';
import { fakeClock } from '../helpers.js';
import { stepBody, newBody } from '../../shared/physics.js';
import { startTouch, moveTouch, checkHold, endTouch } from '../../public/js/gesture.js';
import { layoutButtons, BUTTON_IDS } from '../../public/js/touch-layout.js';

const DT = 1 / C.TICK_RATE;
const seeded = (seed = 7) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const arena = (boxes = []) => ({ id: 'arena', boxes, bounds: { minX: -30, maxX: 30, minZ: -30, maxZ: 30 }, spawns: [{ x: 0, y: 0, z: 0 }, { x: 20, y: 0, z: 20 }], items: [] });

test('ngưỡng cử chỉ nằm ở shared/constants.js: chạm < 200ms và < 12px', () => {
  assert.equal(C.TAP_MS, 200);
  assert.equal(C.TAP_PX, 12);
});

test('cử chỉ: chạm 150ms / 5px → bắn 1 phát; kéo 40px → chỉ ngắm; giữ yên 300ms → bắn liên tục', () => {
  const tap = moveTouch(startTouch(600, 200, 0), 605, 200);
  assert.equal(checkHold(tap, 150), false);
  assert.equal(endTouch(tap, 150), 'tap');

  const drag = moveTouch(startTouch(600, 200, 0), 640, 200);
  assert.equal(checkHold(drag, 250), false, 'đã kéo thì không thành giữ');
  assert.equal(endTouch(drag, 400), 'drag');

  const hold = startTouch(600, 200, 0);
  assert.equal(checkHold(hold, 199), false);
  assert.equal(checkHold(hold, 300), true, 'giữ yên ≥ 200ms → bắn liên tục (tiểu liên)');
  moveTouch(hold, 700, 260); // đang xả mà kéo → vẫn bắn
  assert.equal(hold.holding, true);
  assert.equal(endTouch(hold, 900), 'hold');

  const slowTap = startTouch(600, 200, 0); // nhấc lên ở 250ms chưa kịp gọi hẹn giờ: vẫn tính là giữ, không phải chạm
  assert.equal(endTouch(slowTap, 250), 'hold');
});

test('chạm trúng nút (NHẢY…) không bắn: bộ xử lý nửa phải bỏ qua ngón bắt đầu trên nút; không còn nút BẮN', () => {
  const src = fs.readFileSync('public/js/input-touch.js', 'utf8');
  const start = src.slice(src.indexOf("addEventListener('touchstart'"), src.indexOf("addEventListener('touchmove'"));
  assert.ok(start.indexOf("closest('button')) continue") < start.indexOf('startTouch('), 'bỏ qua nút trước khi tạo cử chỉ');
  assert.ok(!/btn-fire|BẮN/.test(fs.readFileSync('public/index.html', 'utf8')));
  assert.ok(!/btn-fire/.test(src + fs.readFileSync('public/css/style.css', 'utf8')));
});

test('bố cục nút: P / A / T, có và không safe-area, mọi cỡ nút → nằm trong vùng an toàn, không đè nhau, không đè 3 nút góc trên', () => {
  const screens = { P: [844, 390], A: [915, 412], T: [1180, 820], 'P thanh Safari': [844, 340] };
  const safes = [{}, { l: 47, r: 47, b: 21 }, { t: 24, b: 20 }];
  for (const [name, [width, height]] of Object.entries(screens)) for (const safe of safes) for (const scale of [0.8, 1, 1.3]) {
    const s = { t: 0, r: 0, b: 0, l: 0, ...safe }, pos = layoutButtons({ width, height, safe, scale });
    const rects = BUTTON_IDS.map((id) => ({ id, ...pos[id] }));
    for (const r of rects) {
      const msg = `${name} ${JSON.stringify(safe)} ×${scale} ${r.id}`;
      assert.ok(r.size >= 48, msg + ': nút đủ to để bấm');
      assert.ok(r.left >= s.l && r.top >= s.t + 56 && r.left + r.size <= width - s.r && r.top + r.size <= height - s.b, msg + ': trong vùng an toàn');
      assert.ok(r.left >= width / 2, msg + ': ở nửa phải');
    }
    for (const a of rects) for (const b of rects) if (a !== b) {
      const apart = a.left + a.size <= b.left || b.left + b.size <= a.left || a.top + a.size <= b.top || b.top + b.size <= a.top;
      assert.ok(apart, `${name} ${JSON.stringify(safe)} ×${scale}: ${a.id} đè ${b.id}`);
    }
  }
  const moved = layoutButtons({ width: 844, height: 340, top: 50, safe: {} });
  assert.equal(moved['btn-crouch'].top, layoutButtons({ width: 844, height: 340, safe: {} })['btn-crouch'].top + 50, 'theo visualViewport.offsetTop');
});

test('ngồi + giữ di chuyển (qua game.input) → đi được, ≤ 3 m/s, vẫn ở tư thế ngồi', () => {
  const g = new Game({ map: arena(), rng: () => 0.5 });
  const p = g.addPlayer({ id: 1, name: 'A' });
  Object.assign(p.body, { x: 0, y: 0, z: 0, vy: 0, onGround: true });
  let seq = 0;
  for (let i = 0; i < 10; i++) { g.input(1, { seq: ++seq, move: [0, 0], yaw: 0, crouch: true }); g.step(DT); }
  const z0 = p.body.z;
  for (let i = 0; i < C.TICK_RATE; i++) { g.input(1, { seq: ++seq, move: [0, 1], yaw: 0, crouch: true }); g.step(DT); assert.equal(p.body.crouch, true); }
  const d = Math.abs(p.body.z - z0);
  assert.ok(d > C.CROUCH_SPEED * 0.9 && d <= C.CROUCH_SPEED + 1e-6, `1 giây đi ${d} m`);
});

test('ngồi đi dưới trần thấp: đi được hết đoạn, không bị đứng dậy', () => {
  const map = arena([{ type: 'wall', x: 0, y: 1.3, z: -5, w: 4, h: 1, d: 10 }]); // trần 1.3m phủ z ∈ [-10, 0]
  const body = newBody({ x: 0, y: 0, z: 0.5 });
  for (let i = 0; i < 10; i++) stepBody(map, body, { move: [0, 0], yaw: 0, crouch: true }, DT);
  for (let i = 0; i < 2 * C.TICK_RATE; i++) { stepBody(map, body, { move: [0, 1], yaw: 0, crouch: true }, DT); assert.equal(body.crouch, true); }
  assert.ok(body.z < -5, `đi được dưới trần (z=${body.z})`);
});

test('bot vừa ngồi vừa di chuyển, đi qua đúng game.input (trận giả lập 90 giây)', async () => {
  const rooms = new Rooms({ now: fakeClock(), rng: seeded() });
  await rooms.join(PUBLIC_ROOM_ID, { name: 'A', ip: '1.1.1.1', conn: null });
  const g = rooms.rooms.get(PUBLIC_ROOM_ID).game;
  const viaInput = new Set();
  const input = g.input.bind(g);
  g.input = (id, msg) => { if (msg?.crouch && (msg.move[0] || msg.move[1]) && g.players.get(id)?.bot) viaInput.add(id); return input(id, msg); };
  let crouchMoves = 0;
  for (let i = 0; i < 90 * C.TICK_RATE; i++) {
    const before = new Map([...g.players.values()].map((p) => [p.id, { x: p.body.x, z: p.body.z }]));
    rooms.tick(DT); g.flushEvents();
    for (const p of g.players.values()) {
      const b0 = before.get(p.id);
      if (!p.bot || !p.alive || !p.body.crouch || !b0) continue;
      const d = Math.hypot(p.body.x - b0.x, p.body.z - b0.z);
      if (d > 0.01 && d < 1) { crouchMoves++; assert.ok(viaInput.has(p.id), 'bot ngồi-đi mà không qua game.input'); assert.ok(d <= C.CROUCH_SPEED * DT * C.INPUT_BURST + 1e-6); }
    }
  }
  assert.ok(crouchMoves > 0, 'có bot vừa ngồi vừa đi');
});
