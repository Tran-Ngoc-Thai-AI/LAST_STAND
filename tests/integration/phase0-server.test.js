import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { withServer } from '../helpers.js';

test('GET / trả 200 và có chữ LAST STAND', async (t) => {
  const { base } = await withServer(t);
  const res = await fetch(base + '/');
  assert.equal(res.status, 200);
  assert.match(await res.text(), /LAST STAND/);
});

test('GET /health trả 200', async (t) => {
  const { base } = await withServer(t);
  assert.equal((await fetch(base + '/health')).status, 200);
});

test('GET /vendor/three.module.js trả 200', async (t) => {
  const { base } = await withServer(t);
  const res = await fetch(base + '/vendor/three.module.js');
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type'), /javascript/);
  assert.equal((await fetch(base + '/vendor/three.core.js')).status, 200);
});

test('không đọc được file ngoài public/ (path traversal)', async (t) => {
  const { base } = await withServer(t);
  assert.equal((await fetch(base + '/..%2fpackage.json')).status, 404);
});

test('npm start chạy được với PORT bất kỳ', async () => {
  const port = 30000 + Math.floor(Math.random() * 20000);
  const child = spawn(process.execPath, ['server/index.js'], { env: { ...process.env, PORT: String(port) } });
  try {
    await new Promise((resolve, reject) => {
      child.stdout.on('data', (d) => String(d).includes(String(port)) && resolve());
      child.on('exit', (c) => reject(new Error('server exited ' + c)));
      setTimeout(() => reject(new Error('timeout')), 5000);
    });
    assert.equal((await fetch(`http://127.0.0.1:${port}/health`)).status, 200);
  } finally { child.kill(); }
});
