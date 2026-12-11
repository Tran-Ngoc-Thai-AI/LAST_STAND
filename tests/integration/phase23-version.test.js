import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { withServer, connect } from '../helpers.js';
import { needReload, checkVersion, RELOAD_KEY } from '../../public/js/version.js';

test('chạy ở máy (không APP_VERSION, không file VERSION) → phiên bản dev; /health vẫn trả "ok" và có header phiên bản', async (t) => {
  const old = process.env.APP_VERSION; delete process.env.APP_VERSION;
  t.after(() => { if (old !== undefined) process.env.APP_VERSION = old; });
  assert.equal(fs.existsSync(new URL('../../VERSION', import.meta.url)), false, 'repo không được có file VERSION (chỉ nằm trong zip)');
  const { base } = await withServer(t);
  const r = await fetch(base + '/health');
  assert.equal(await r.text(), 'ok');
  assert.equal(r.headers.get('x-app-version'), 'dev');
  assert.equal(r.headers.get('cache-control'), 'no-store');
});

test('APP_VERSION → /health, gói init và sảnh (index.html) đều có đúng phiên bản', async (t) => {
  const { base, ws } = await withServer(t, { version: 'v4.0' });
  assert.equal((await fetch(base + '/health')).headers.get('x-app-version'), 'v4.0');
  const html = await fetch(base + '/').then((r) => r.text());
  assert.match(html, /<small id="app-version">v4\.0<\/small>/);
  assert.ok(!html.includes('%APP_VERSION%'));
  const c = await connect(ws + '/ws');
  t.after(() => c.ws.terminate());
  const m = await c.join('public');
  assert.equal(m.t, 'init');
  assert.equal(m.version, 'v4.0');
});

test('so phiên bản: khác → tải lại; giống → không; đã tải lại < 30 giây trước → không tải lại nữa', () => {
  assert.equal(needReload('v3.0', 'v4.0', 0, 1e6), true);
  assert.equal(needReload('v4.0', 'v4.0', 0, 1e6), false);
  assert.equal(needReload('v3.0', 'v4.0', 1e6 - 29_000, 1e6), false);
  assert.equal(needReload('v3.0', 'v4.0', 1e6 - 31_000, 1e6), true);
  assert.equal(needReload('v3.0', null, 0, 1e6), false, 'server cũ không gửi phiên bản → không tải lại');

  const mem = new Map(), store = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };
  let reloads = 0;
  assert.equal(checkVersion('v3.0', 'v4.0', store, 100_000, () => reloads++), true);
  assert.equal(mem.get(RELOAD_KEY), '100000');
  assert.equal(checkVersion('v3.0', 'v4.0', store, 110_000, () => reloads++), false, 'vòng lặp: lần 2 trong 30 giây bị chặn');
  assert.equal(checkVersion('v3.0', 'v4.0', store, 131_000, () => reloads++), true);
  assert.equal(reloads, 2);
  const broken = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); } };
  assert.equal(checkVersion('v3.0', 'v4.0', broken, 1e6, () => reloads++), false, 'sessionStorage lỗi → không ghi được mốc chống lặp → không tải lại');
  assert.equal(reloads, 2);
});

test('file tĩnh có ETag: If-None-Match trùng → 304 (không thân), nội dung đổi → 200 với ETag mới', async (t) => {
  const { base } = await withServer(t, { version: 'A' });
  for (const [url, enc] of [['/js/main.js', 'gzip'], ['/js/main.js', 'identity'], ['/', 'gzip'], ['/css/style.css', 'identity']]) {
    const r = await fetch(base + url, { headers: { 'Accept-Encoding': enc } });
    const tag = r.headers.get('etag');
    assert.match(tag ?? '', /^"[\w-]+"$/, url);
    const r2 = await fetch(base + url, { headers: { 'Accept-Encoding': enc, 'If-None-Match': tag } });
    assert.equal(r2.status, 304, `${url} ${enc}`);
    assert.equal(r2.headers.get('etag'), tag);
    assert.equal(r2.headers.get('cache-control'), 'no-cache');
    assert.equal((await r2.arrayBuffer()).byteLength, 0);
    assert.equal((await fetch(base + url, { headers: { 'Accept-Encoding': enc, 'If-None-Match': '"khac"' } })).status, 200);
  }
  // gzip và không nén là 2 bản khác nhau → ETag khác nhau (MDN)
  const g = (await fetch(base + '/js/main.js', { headers: { 'Accept-Encoding': 'gzip' } })).headers.get('etag');
  const i = (await fetch(base + '/js/main.js', { headers: { 'Accept-Encoding': 'identity' } })).headers.get('etag');
  assert.notEqual(g, i);

  // nội dung đổi: index.html đổi theo phiên bản server → ETag cũ không còn khớp → 200
  const oldTag = (await fetch(base + '/')).headers.get('etag');
  const b = await withServer(t, { version: 'B' });
  const r = await fetch(b.base + '/', { headers: { 'If-None-Match': oldTag } });
  assert.equal(r.status, 200);
  assert.notEqual(r.headers.get('etag'), oldTag);
  assert.match(await r.text(), /id="app-version">B</);

  // file trên đĩa đổi → ETag đổi
  const dir = path.resolve('public/js'), f = path.join(dir, `__phase23-${process.pid}.js`);
  fs.writeFileSync(f, '1'); t.after(() => fs.rmSync(f, { force: true }));
  const t1 = (await fetch(base + `/js/${path.basename(f)}`)).headers.get('etag');
  fs.writeFileSync(f, '2');
  const r3 = await fetch(base + `/js/${path.basename(f)}`, { headers: { 'If-None-Match': t1 } });
  assert.equal(r3.status, 200);
  assert.equal(await r3.text(), '2');
});

test('log máy thật có phiên bản (của server và của trang), không có tên người chơi / mật khẩu', async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ls-log-'));
  const { base } = await withServer(t, { clientLog: true, logDir: dir, version: 'v4.0' });
  const r = await fetch(base + '/api/client-log', { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ kind: 'diag', page: '/', env: { version: 'v3.0', ua: 'iPad', name: 'Bob', password: 'secret1' } }) });
  assert.equal(r.status, 204);
  const raw = fs.readdirSync(dir).map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('');
  const l = JSON.parse(raw.trim());
  assert.equal(l.serverVersion, 'v4.0');
  assert.equal(l.env.version, 'v3.0');
  assert.ok(!raw.includes('Bob') && !raw.includes('secret1'), raw);
});
