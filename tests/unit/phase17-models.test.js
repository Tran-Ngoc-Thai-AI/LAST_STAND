import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { modelLevel, startTier, lowerTier, QUALITIES } from '../../public/js/settings.js';
import { readGltf } from '../../scripts/glb-info.js';
import { withServer } from '../helpers.js';

const m = JSON.parse(fs.readFileSync('public/assets/manifest.json', 'utf8'));
const all = [...m.characters, ...m.animations, ...m.weapons];

test('mọi mức chất lượng (Thấp / Vừa / Cao / Tự động, cả máy yếu và sau khi tự hạ): có model thì luôn là model 3D, không bao giờ hình khối', () => {
  const tiers = new Set();
  for (const q of QUALITIES) for (const weak of [false, true]) for (let t = startTier(q, weak); t; t = q === 'auto' ? lowerTier(t) : null) tiers.add(t);
  assert.deepEqual([...tiers].sort(), ['high', 'low', 'medium']);
  for (const t of tiers) for (const d of [0, 5, 29, 31, 80, 500]) {
    const lv = modelLevel(t, true, d, true);
    assert.ok(lv === 'full' || lv === 'lod', `${t} ${d} m → ${lv}`);
    assert.notEqual(modelLevel(t, true, d, false), 'box');
  }
  assert.equal(modelLevel('high', true, 500, true), 'full');
  assert.equal(modelLevel('medium', true, 10, true), 'full');
  assert.equal(modelLevel('medium', true, 40, true), 'lod');
  assert.equal(modelLevel('low', true, 1, true), 'lod');
  assert.equal(modelLevel('high', true, 40, false), 'full'); // Cao: vẫn tính cả người sau lưng
  assert.equal(modelLevel('medium', true, 10, false), 'hidden'); // ngoài khung nhìn: không vẽ, không tính xương
  for (const t of tiers) assert.equal(modelLevel(t, false, 5, true), 'box'); // chỉ khi thiếu / lỗi file
});

test('mọi file trong manifest tải được qua HTTP: 200, Content-Type model/gltf-binary, tên đúng chữ hoa / thường', async (t) => {
  const { base } = await withServer(t);
  const names = new Set();
  for (const dir of ['characters', 'weapons']) for (const f of fs.readdirSync(`public/assets/${dir}`)) names.add(`${dir}/${f}`);
  for (const a of all) {
    assert.ok(names.has(a.file), `${a.file}: không có file đúng tên (phân biệt hoa / thường)`);
    const r = await fetch(`${base}/assets/${a.file}?v=${a.v}`);
    await r.arrayBuffer();
    assert.equal(r.status, 200, a.file);
    assert.equal(r.headers.get('content-type'), 'model/gltf-binary', a.file);
  }
  const wrongCase = await fetch(`${base}/assets/${all[0].file.toUpperCase()}`); await wrongCase.arrayBuffer();
  assert.equal(wrongCase.status, 404, 'server phân biệt hoa / thường như Azure (Linux)');
});

test('texture trong model ≤ 512px và là lũy thừa của 2 (bản mobile); không dùng bộ giải nén (Draco / KTX2 / Meshopt) nên không cần phục vụ file giải nén', () => {
  for (const a of all) {
    const { json, buffers } = readGltf(`public/assets/${a.file}`);
    assert.deepEqual(json.extensionsRequired ?? [], [], `${a.file}: cần extension ${json.extensionsRequired}`);
    for (const e of json.extensionsUsed ?? []) assert.ok(!/draco|basisu|ktx|meshopt/i.test(e), `${a.file}: ${e}`);
    for (const im of json.images ?? []) {
      const v = json.bufferViews[im.bufferView], b = buffers[v.buffer].subarray(v.byteOffset ?? 0, (v.byteOffset ?? 0) + v.byteLength);
      const png = b[0] === 0x89, w = png ? b.readUInt32BE(16) : null, h = png ? b.readUInt32BE(20) : null;
      assert.ok(w && h && w <= 512 && h <= 512 && !(w & (w - 1)) && !(h & (h - 1)), `${a.file}: ảnh ${w}x${h}`);
    }
  }
  const loader = fs.readFileSync('public/js/assets.js', 'utf8');
  assert.ok(!/DRACOLoader|KTX2Loader|MeshoptDecoder/.test(loader));
});
