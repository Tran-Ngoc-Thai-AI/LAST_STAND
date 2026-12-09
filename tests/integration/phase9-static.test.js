import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { withServer } from '../helpers.js';

test('file tĩnh được nén gzip khi trình duyệt hỗ trợ, nội dung giải nén giữ nguyên', async (t) => {
  const { base } = await withServer(t);
  const res = await fetch(base + '/vendor/three.core.js', { headers: { 'accept-encoding': 'gzip' } });
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('content-encoding'), 'gzip');
  assert.equal(await res.text(), readFileSync(new URL('../../public/vendor/three.core.js', import.meta.url), 'utf8'));
});

test('GET /assets/manifest.json và GLTFLoader trả 200', async (t) => {
  const { base } = await withServer(t);
  const m = await fetch(base + '/assets/manifest.json');
  assert.equal(m.status, 200);
  assert.ok(Array.isArray((await m.json()).characters));
  assert.equal((await fetch(base + '/vendor/addons/loaders/GLTFLoader.js')).status, 200);
});
