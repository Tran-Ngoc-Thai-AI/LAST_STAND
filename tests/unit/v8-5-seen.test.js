import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mayBeSeen } from '../../shared/cells.js';
import { rayWorld } from '../../shared/physics.js';
import { MAPS } from '../../shared/maps/index.js';

const at = (x, y, z) => ({ x, y, z, h: 1.8 });

test('tường cao che kín thì không vẽ; ló ra, sắp ló ra hoặc tường thấp thì có', () => {
  const map = { bounds: { minX: -50, maxX: 50, minZ: -50, maxZ: 50 }, boxes: [{ type: 'wall', x: 0, y: 0, z: 0, w: 4, h: 4, d: 0.5 }] };
  const eye = at(0, 1.6, 5);
  assert.equal(mayBeSeen(map, eye, at(0, 0, -2)), false);
  assert.equal(mayBeSeen(map, eye, at(10, 0, -2)), true);
  assert.equal(mayBeSeen(map, eye, at(3.1, 0, -2)), true, 'tâm còn khuất nhưng sắp ló');
  const low = { ...map, boxes: [{ ...map.boxes[0], h: 1 }] };
  assert.equal(mayBeSeen(low, eye, at(0, 0, -2)), true, 'thấy đầu qua tường thấp');
});

test('Dinh Thự: ai có đầu hoặc ngực nhìn thấy được thì luôn được vẽ (3000 cặp vị trí)', () => {
  const map = MAPS.manor; let s = 5, visible = 0, hidden = 0;
  const r = (a, b) => a + ((s = (s * 16807) % 2147483647) / 2147483647) * (b - a), b = map.bounds;
  for (let i = 0; i < 3000; i++) {
    const y = () => [0, 3, 6][Math.floor(r(0, 3))];
    const p = at(r(b.minX, b.maxX), y(), r(b.minZ, b.maxZ)), eye = at(r(b.minX, b.maxX), y() + 1.6, r(b.minZ, b.maxZ));
    const clear = [1.8, 0.9].some((h) => { const v = [p.x - eye.x, p.y + h - eye.y, p.z - eye.z], l = Math.hypot(...v); return rayWorld(map, [eye.x, eye.y, eye.z], v.map((k) => k / l), l) >= l - 0.01; });
    const drawn = mayBeSeen(map, eye, p);
    if (clear) { visible++; assert.ok(drawn); } else if (!drawn) hidden++;
  }
  assert.ok(visible > 50 && hidden > 1000, `${visible} thấy, ${hidden} khuất`);
});
