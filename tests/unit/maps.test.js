import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAPS, mapList } from '../../shared/maps/index.js';
import { collides, newBody, stepBody } from '../../shared/physics.js';

test('mọi map có đủ trường bắt buộc (id, tên, hộp, spawn ≥ 10)', () => {
  assert.ok(mapList().length >= 1);
  for (const [key, m] of Object.entries(MAPS)) {
    assert.equal(m.id, key);
    assert.ok(typeof m.name === 'string' && m.name.length > 0);
    assert.ok(Array.isArray(m.boxes) && m.boxes.length > 0);
    for (const b of m.boxes) for (const k of ['x', 'y', 'z', 'w', 'h', 'd']) assert.equal(typeof b[k], 'number', `${m.id}: hộp thiếu ${k}`);
    assert.ok(Array.isArray(m.spawns) && m.spawns.length >= 10);
    assert.ok(m.bounds && m.bounds.maxX > m.bounds.minX && m.bounds.maxZ > m.bounds.minZ);
  }
});

test('không điểm spawn nào nằm trong tường, và spawn đứng trên sàn', () => {
  for (const m of Object.values(MAPS)) {
    for (const s of m.spawns) {
      assert.ok(!collides(m, s.x, s.y, s.z), `${m.id}: spawn trong tường ${JSON.stringify(s)}`);
      const b = newBody(s);
      for (let i = 0; i < 10; i++) stepBody(m, b, { move: [0, 0], yaw: 0 }, 1 / 30);
      assert.ok(b.onGround && Math.abs(b.y - s.y) < 1e-6, `${m.id}: spawn lơ lửng ${JSON.stringify(s)}`);
    }
  }
});
