import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../../server/game.js';
import { C } from '../../shared/constants.js';
import { WEAPONS } from '../../shared/weapons.js';

const DT = 1 / C.TICK_RATE;
const LAG_TICKS = Math.round((C.LAG_COMP_MS * C.TICK_RATE) / 1000);
const arena = { id: 'arena', boxes: [], bounds: { minX: -30, maxX: 30, minZ: -30, maxZ: 30 }, spawns: [{ x: -20, y: 0, z: -20 }, { x: 20, y: 0, z: 20 }], items: [] };

// A đứng (0,-10) nhìn về chỗ cũ của B (0,5). B ở đó ở tick T0, rồi chạy sang x = 2 (ngoài hộp va chạm).
// A bắn sau `ago` tick, kèm view = T0 (tick A đang nhìn thấy trên màn hình).
function shootAt(ago, view) {
  const g = new Game({ map: arena, rng: () => 0.5 });
  const a = g.addPlayer({ id: 1, name: 'A' }), b = g.addPlayer({ id: 2, name: 'B' });
  a.protectUntil = b.protectUntil = 0;
  a.weapon = 'pistol'; a.ammo = WEAPONS.pistol.ammo;
  Object.assign(a.body, { x: 0, y: 0, z: -10, vy: 0, onGround: true });
  Object.assign(b.body, { x: 0, y: 0, z: 5, vy: 0, onGround: true });
  g.step(DT);
  const t0 = g.tick;
  for (let i = 0; i < ago; i++) { b.body.x = Math.min(2, b.body.x + 0.5); g.step(DT); }
  g.input(1, { seq: 1, move: [0, 0], yaw: Math.PI, pitch: -0.05, fire: true, view: view === 'T0' ? t0 : view });
  g.step(DT);
  return b.hp < 100;
}

test('bù trễ: bắn đúng chỗ B lúc A nhìn thấy (trong 200ms) vẫn trúng', () => {
  for (let ago = 1; ago <= LAG_TICKS - 1; ago++) assert.ok(shootAt(ago, 'T0'), `trễ ${ago} tick phải trúng`);
});

test('bù trễ: không gửi view (bot) hoặc view là hiện tại → bắn chỗ cũ thì trượt', () => {
  assert.equal(shootAt(6, null), false);
  assert.equal(shootAt(6, 1e9), false);
});

test('bù trễ: cũ hơn 200ms thì không tua xa hơn 200ms → trượt', () => {
  assert.equal(shootAt(LAG_TICKS + 3, 'T0'), false);
});
