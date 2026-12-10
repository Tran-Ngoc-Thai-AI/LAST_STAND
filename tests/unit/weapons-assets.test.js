// v2 Phase 13: model vũ khí (2 bản / món) + bộ hạt hiệu ứng có giới hạn.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { C } from '../../shared/constants.js';
import { WEAPONS } from '../../shared/weapons.js';
import { gltfInfo } from '../../scripts/glb-info.js';
import { cluster } from '../../scripts/prep-weapons.js';
import { createPool, FX_MAX } from '../../public/js/fx-pool.js';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const ASSETS = path.join(ROOT, 'public/assets');
const manifest = JSON.parse(readFileSync(path.join(ASSETS, 'manifest.json'), 'utf8'));
const CODE_BUILT = ['crowbar']; // xà beng dựng bằng code (không có bản CC0 phù hợp, người dùng duyệt)

test('mọi vũ khí (trừ xà beng dựng bằng code) có đủ bản view + world trong manifest, file tồn tại', () => {
  for (const id of Object.keys(WEAPONS)) {
    if (CODE_BUILT.includes(id)) continue;
    for (const kind of ['view', 'world']) {
      const e = manifest.weapons.find((w) => w.weapon === id && w.kind === kind);
      assert.ok(e, `${id}: thiếu bản ${kind}`);
      assert.equal(e.id, `${id}-${kind}`);
      assert.ok(existsSync(path.join(ASSETS, e.file)), `${e.file} không tồn tại`);
      assert.ok(e.source && e.license, `${e.id}: thiếu nguồn / giấy phép`);
    }
  }
});

test('model vũ khí dưới giới hạn tam giác / texture; bytes đúng', () => {
  for (const e of manifest.weapons) {
    const info = gltfInfo(path.join(ASSETS, e.file));
    const max = e.kind === 'view' ? C.ASSET_MAX_TRIS.viewWeapon : C.ASSET_MAX_TRIS.worldWeapon;
    assert.ok(info.triangles > 0 && info.triangles <= max, `${e.id}: ${info.triangles} > ${max} tam giác`);
    assert.equal(info.triangles, e.triangles);
    assert.equal(info.fileBytes, e.bytes, `${e.id}: bytes trong manifest khác file`);
    for (const im of info.images) assert.ok(Math.max(...(im.size ?? [0])) <= C.ASSET_MAX_TEXTURE, `${e.id}: texture quá lớn`);
  }
});

test('giảm đa giác: lưới thô hơn → ít tam giác hơn, không còn tam giác suy biến', () => {
  // hình hộp chia nhỏ: 2 mặt phẳng song song, mỗi mặt lưới 10×10 ô
  const pos = [], nor = [], idx = [];
  for (const [z, nz] of [[0, -1], [0.1, 1]]) {
    const base = pos.length / 3;
    for (let y = 0; y <= 10; y++) for (let x = 0; x <= 10; x++) { pos.push(x / 10, y / 10, z); nor.push(0, 0, nz); }
    for (let y = 0; y < 10; y++) for (let x = 0; x < 10; x++) { const a = base + y * 11 + x; idx.push(a, a + 1, a + 11, a + 1, a + 12, a + 11); }
  }
  const fine = cluster(new Float32Array(pos), new Float32Array(nor), new Uint32Array(idx), 64);
  const coarse = cluster(new Float32Array(pos), new Float32Array(nor), new Uint32Array(idx), 4);
  assert.equal(fine.idx.length / 3, 400); // lưới mịn giữ nguyên
  assert.ok(coarse.idx.length / 3 < 100);
  for (const r of [fine, coarse]) for (let i = 0; i < r.idx.length; i += 3) {
    const [a, b, c] = [r.idx[i], r.idx[i + 1], r.idx[i + 2]];
    assert.ok(a !== b && b !== c && a !== c);
  }
});

test('bộ hạt: 10 người bắn liên tục 30 giây không vượt giới hạn', () => {
  const pool = createPool();
  const guns = ['pistol', 'smg', 'shotgun', 'revolver', 'sniper', 'smg', 'pistol', 'smg', 'shotgun', 'smg'];
  const next = guns.map(() => 0), dt = 1 / 60;
  let peak = 0;
  for (let t = 0; t < 30; t += dt) {
    guns.forEach((g, i) => {
      if (t < next[i]) return;
      next[i] = t + WEAPONS[g].fireMs / 1000;
      pool.spawn({ kind: 'shell', x: i, y: 1, z: 0, vy: 1.5 });
      pool.spawn({ kind: 'smoke', x: i, y: 1, z: 0 });
      for (let k = 0; k < 6 * (WEAPONS[g].pellets ?? 1); k++) pool.spawn({ kind: 'spark', x: i, y: 1, z: 5, vx: 1 });
    });
    pool.update(dt);
    peak = Math.max(peak, pool.items.length);
    assert.ok(pool.items.length <= FX_MAX, `${pool.items.length} hạt > ${FX_MAX}`);
  }
  assert.ok(peak > FX_MAX / 2, 'giả lập phải đủ nặng để chạm giới hạn');
  for (let i = 0; i < 120; i++) pool.update(dt); // ngừng bắn → hạt tự hết
  assert.equal(pool.items.length, 0);
});
