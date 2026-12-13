// v7 Phase V7-2: bảng vị trí tay góc nhìn thứ nhất theo từng vũ khí (đọc bảng, không cần WebGL).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { WEAPONS } from '../../shared/weapons.js';
import { HAND_POSE } from '../../public/js/hands.js';

const vec = (v) => Array.isArray(v) && v.length === 3 && v.every(Number.isFinite);
const LONG = ['smg', 'smg2', 'sawedoff', 'shotgun', 'rifle', 'ak47', 'bullpup', 'sniper', 'marksman'];
// chiều dài model góc nhìn thứ nhất (weapons3d.js dùng three.js nên đọc bằng chữ)
const LEN = Object.fromEntries([...readFileSync(new URL('../../public/js/weapons3d.js', import.meta.url), 'utf8').match(/WEAPON_LEN = \{([^}]*)\}/)[1].matchAll(/(\w+): ([\d.]+)/g)].map((m) => [m[1], +m[2]]));

test('mỗi vũ khí có đủ vị trí tay trong bảng (không thừa, không thiếu)', () => {
  assert.deepEqual(Object.keys(HAND_POSE).sort(), Object.keys(WEAPONS).sort());
  for (const [id, p] of Object.entries(HAND_POSE)) {
    assert.ok(vec(p.right), `${id}: tay phải`);
    assert.ok(p.left === null || vec(p.left), `${id}: tay trái`);
  }
});

test('dao một tay; súng lục / ổ quay hai tay; súng dài tay trái ở ốp nòng phía trước tay phải, nằm trên thân súng', () => {
  assert.equal(HAND_POSE.knife.left, null);
  for (const id of ['pistol', 'revolver']) {
    const { right, left } = HAND_POSE[id];
    assert.ok(vec(left), `${id}: hai tay`);
    assert.ok(Math.hypot(left[0] - right[0], left[1] - right[1], left[2] - right[2]) < 0.06, `${id}: tay trái ôm sát tay phải`);
  }
  for (const id of LONG) {
    const { right, left } = HAND_POSE[id];
    assert.ok(vec(left), `${id}: có tay trái`);
    assert.ok(left[2] < right[2] - 0.1, `${id}: tay trái phía trước tay phải`);
    const front = 0.12 - LEN[id], back = 0.12;
    for (const [k, z] of [['phải', right[2]], ['trái', left[2]]]) assert.ok(z > front && z < back, `${id}: tay ${k} nằm trên thân súng (z ${z} trong ${front.toFixed(2)}..${back})`);
  }
});
