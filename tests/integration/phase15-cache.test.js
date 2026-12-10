import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileVersion } from '../../scripts/glb-info.js';
import { loadAssets } from '../../public/js/assets.js';
import { withServer } from '../helpers.js';

const real = JSON.parse(readFileSync(new URL('../../public/assets/manifest.json', import.meta.url), 'utf8'));
const all = [...real.characters, ...real.animations, ...real.weapons];

test('mọi model trong manifest có mã phiên bản v khớp nội dung file', () => {
  for (const a of all) assert.equal(a.v, fileVersion(path.join('public/assets', a.file)), `${a.id}: chạy lại scripts/prep-*.js`);
});

test('bộ nạp gắn ?v=<mã> vào đường dẫn model', async () => {
  const urls = [];
  await loadAssets({ fetchJson: async () => real, load: async (u) => { urls.push(u); return {}; } });
  assert.equal(urls.length, all.length);
  for (const a of all) assert.ok(urls.includes(`/assets/${a.file}?v=${a.v}`), a.id);
});

test('server: model có ?v= cache 1 năm; manifest, trang, model không có ?v= thì no-cache', async (t) => {
  const { base } = await withServer(t);
  const a = real.characters[0];
  const cc = async (u) => { const r = await fetch(base + u); await r.arrayBuffer(); assert.equal(r.status, 200, u); return r.headers.get('cache-control'); };
  assert.equal(await cc(`/assets/${a.file}?v=${a.v}`), 'public, max-age=31536000, immutable');
  assert.equal(await cc('/assets/manifest.json'), 'no-cache');
  assert.equal(await cc(`/assets/${a.file}`), 'no-cache');
  assert.equal(await cc('/?v=1'), 'no-cache');
  assert.equal(await cc('/js/main.js?v=1'), 'no-cache');
});
