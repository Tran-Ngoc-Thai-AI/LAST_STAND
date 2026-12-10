import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadAssets } from '../../public/js/assets.js';

const entry = (id) => ({ id, file: `characters/${id}.glb`, bytes: 1000, source: 'https://example.org', license: 'CC0-1.0' });

test('bộ nạp báo trạng thái từng model cho màn hình chẩn đoán: loading → loaded / error kèm lý do', async () => {
  const seen = [];
  const m = { characters: [entry('a'), entry('b')], weapons: [] };
  const out = await loadAssets({ fetchJson: async () => m, load: async (u) => { if (u.includes('/b.glb')) throw new Error('HTTP 404'); return {}; }, onItem: (...x) => seen.push(x) });
  assert.equal(out.get('b'), null); // vẫn rơi về hình khối
  assert.deepEqual(seen.filter(([id]) => id === 'a').map(([, s]) => s), ['loading', 'loaded']);
  const err = seen.find(([id, s]) => id === 'b' && s === 'error');
  assert.match(err[2], /characters\/b\.glb: HTTP 404/);
});

test('manifest lỗi / không tải được → báo lỗi "manifest", không ném', async () => {
  const seen = [];
  await loadAssets({ fetchJson: async () => { throw new Error('offline'); }, onItem: (...x) => seen.push(x) });
  await loadAssets({ fetchJson: async () => ({ characters: [{ id: 'x' }], weapons: [] }), onItem: (...x) => seen.push(x) });
  assert.deepEqual(seen.map(([id, s]) => `${id}:${s}`), ['manifest:error', 'manifest:error']);
  assert.match(seen[0][2], /offline/);
});
