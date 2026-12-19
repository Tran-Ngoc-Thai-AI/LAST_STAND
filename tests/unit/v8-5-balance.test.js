import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const run = promisify(execFile), script = fileURLToPath(new URL('../../scripts/siege-balance.mjs', import.meta.url));

// Kết quả chỉ phụ thuộc seed, không phụ thuộc tốc độ máy → chia 4 tiến trình cho nhanh.
test('200 ván bot đấu bot cấp Thường: mỗi phe thắng 40–60%, ván nào cũng xong bằng diệt hết', { timeout: 600000 }, async (t) => {
  const parts = await Promise.all([0, 1, 2, 3].map((k) => run(process.execPath, [script, '50', 'normal', String(k * 50 + 1)]).then((r) => JSON.parse(r.stdout))));
  const sum = (group, key) => parts.reduce((a, p) => a + (p[group][key] ?? 0), 0);
  const win = { civ: sum('win', 'civ'), sol: sum('win', 'sol') }, reason = Object.fromEntries(['wipe', 'draw'].map((k) => [k, sum('reason', k)]));
  t.diagnostic(JSON.stringify({ win, reason, sec: parts.reduce((a, p) => a + p.sec / 4, 0), max: Math.max(...parts.map((p) => p.max)) }));
  for (const [k, n] of Object.entries(win)) assert.ok(n >= 80 && n <= 120, `${k} thắng ${n}/200`);
  assert.equal(reason.wipe + reason.draw, 200); // v8.3: không còn hết giờ
});
