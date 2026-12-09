import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { manifestErrors, loadAssets } from '../../public/js/assets.js';

const real = JSON.parse(readFileSync(new URL('../../public/assets/manifest.json', import.meta.url), 'utf8'));
const entry = (id, extra = {}) => ({ id, file: `characters/${id}.glb`, bytes: 1000, source: 'https://example.org', license: 'CC0-1.0', ...extra });

test('manifest.json đúng cấu trúc; mọi mục có license và source', () => {
  assert.deepEqual(manifestErrors(real), []);
  for (const a of [...real.characters, ...real.weapons]) { assert.ok(a.license); assert.ok(a.source); }
});

test('manifest thiếu license / source / mảng, trùng id → báo lỗi', () => {
  assert.deepEqual(manifestErrors({ characters: [entry('a')], weapons: [] }), []);
  assert.ok(manifestErrors({ characters: [entry('a', { license: '' })], weapons: [] }).some((e) => e.includes('license')));
  assert.ok(manifestErrors({ characters: [entry('a', { source: undefined })], weapons: [] }).some((e) => e.includes('source')));
  assert.ok(manifestErrors({ characters: [entry('a'), entry('a')], weapons: [] }).some((e) => e.includes('trùng')));
  assert.ok(manifestErrors({ characters: [] }).length > 0);
  assert.ok(manifestErrors(null).length > 0);
});

test('file thiếu hoặc hỏng → null (dùng hình khối), không ném lỗi; file tốt vẫn nạp', async () => {
  const m = { characters: [entry('ok'), entry('missing'), entry('broken')], weapons: [] };
  const load = async (url) => {
    if (url.includes('missing')) throw new Error('404 Not Found');
    if (url.includes('broken')) throw new SyntaxError('Unexpected token in glTF');
    return { scene: url };
  };
  const progress = [];
  const warn = console.warn; console.warn = () => {};
  try {
    const out = await loadAssets({ fetchJson: async () => m, load, onProgress: (d, t) => progress.push([d, t]) });
    assert.deepEqual(out.get('ok'), { scene: '/assets/characters/ok.glb' });
    assert.equal(out.get('missing'), null);
    assert.equal(out.get('broken'), null);
    assert.deepEqual(progress.at(-1), [3, 3]);
  } finally { console.warn = warn; }
});

test('manifest không tải được hoặc sai cấu trúc → không có model nào, không ném lỗi', async () => {
  const load = async () => { throw new Error('không được gọi'); };
  assert.equal((await loadAssets({ fetchJson: async () => { throw new Error('offline'); }, load })).size, 0);
  assert.equal((await loadAssets({ fetchJson: async () => ({ characters: [entry('a', { license: '' })], weapons: [] }), load })).size, 0);
});
