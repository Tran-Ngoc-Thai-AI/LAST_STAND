import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { withServer } from '../helpers.js';
import { LOG_LIMITS } from '../../server/client-log.js';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'ls-log-'));
const post = (base, body) => fetch(base + '/api/client-log', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: typeof body === 'string' ? body : JSON.stringify(body) });
const lines = (dir) => fs.readdirSync(dir).flatMap((f) => fs.readFileSync(path.join(dir, f), 'utf8').trim().split('\n')).filter(Boolean).map((l) => JSON.parse(l));

test('cấu hình giống Azure (không TEST_MODE, không DEBUG_LOG) → /api/client-log trả 404, không ghi gì', async (t) => {
  const dir = tmp();
  const { base } = await withServer(t, { testMode: false, clientLog: false, logDir: dir });
  assert.equal((await post(base, { kind: 'diag' })).status, 404);
  assert.equal((await fetch(base + '/api/client-log')).status, 404);
  assert.deepEqual(fs.readdirSync(dir), []);
});

test('mặc định theo cờ dev: testMode bật → nhận; tắt và không DEBUG_LOG → 404', async (t) => {
  const old = process.env.DEBUG_LOG; delete process.env.DEBUG_LOG;
  t.after(() => { if (old !== undefined) process.env.DEBUG_LOG = old; });
  const on = await withServer(t, { testMode: true, logDir: tmp() });
  assert.equal((await post(on.base, { kind: 'diag' })).status, 204);
  const off = await withServer(t, { testMode: false, logDir: tmp() });
  assert.equal((await post(off.base, { kind: 'diag' })).status, 404);
});

test('bật cờ dev: ghi logs/client-*.jsonl, bỏ tên người chơi và mật khẩu ở mọi tầng', async (t) => {
  const dir = tmp();
  const { base } = await withServer(t, { clientLog: true, logDir: dir });
  const r = await post(base, { kind: 'error', name: 'Bob', password: 'secret1', msg: 'lỗi ở /?room=x&name=Bob&password=secret1', extra: { player: 'Bob', nested: { pass: 'x', ok: 1 } }, models: [{ id: 'soldier', status: 'loaded' }] });
  assert.equal(r.status, 204);
  const [l] = lines(dir);
  assert.equal(l.kind, 'error');
  assert.ok(l.at);
  assert.deepEqual(l.models, [{ id: 'soldier', status: 'loaded' }]);
  const raw = JSON.stringify(l);
  assert.ok(!raw.includes('Bob') && !raw.includes('secret1'), raw);
  assert.ok(!('name' in l) && !('password' in l) && !('player' in l.extra) && !('pass' in l.extra.nested));
  assert.equal(l.extra.nested.ok, 1);
  assert.ok(fs.readdirSync(dir).every((f) => /^client-\d{4}-\d{2}-\d{2}\.jsonl$/.test(f)));
});

test('gói quá lớn bị từ chối (413), JSON hỏng → 400', async (t) => {
  const dir = tmp();
  const { base } = await withServer(t, { clientLog: true, logDir: dir });
  const big = await post(base, { kind: 'diag', blob: 'x'.repeat(LOG_LIMITS.maxBody + 10) });
  assert.equal(big.status, 413);
  assert.equal((await post(base, '{hỏng')).status, 400);
  assert.equal(fs.readdirSync(dir).length, 0);
});

test('quá số gói mỗi phút bị từ chối (429); hết 1 phút thì nhận lại', async (t) => {
  let clock = 1_000_000;
  const dir = tmp();
  const { base } = await withServer(t, { clientLog: true, logDir: dir, now: () => clock });
  for (let i = 0; i < LOG_LIMITS.perMin; i++) assert.equal((await post(base, { kind: 'diag', i })).status, 204, `gói ${i}`);
  assert.equal((await post(base, { kind: 'diag' })).status, 429);
  assert.equal(lines(dir).length, LOG_LIMITS.perMin);
  clock += 61_000;
  assert.equal((await post(base, { kind: 'diag' })).status, 204);
});

test('file log vượt dung lượng tối đa → không ghi thêm (507)', async (t) => {
  const dir = tmp();
  const { base } = await withServer(t, { clientLog: true, logDir: dir });
  fs.writeFileSync(path.join(dir, `client-${new Date().toISOString().slice(0, 10)}.jsonl`), 'x'.repeat(LOG_LIMITS.maxFile + 1));
  assert.equal((await post(base, { kind: 'diag' })).status, 507);
});
