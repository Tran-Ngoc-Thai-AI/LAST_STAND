import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withServer, sleep } from '../helpers.js';

test('giờ trận khớp đồng hồ thật: 2 giây ≈ 60 tick (setInterval trên Windows chậm hơn 33.3ms)', async (t) => {
  const { server } = await withServer(t);
  const game = server.rooms.rooms.get('public').game;
  const t0 = performance.now(), tick0 = game.tick;
  await sleep(2000);
  const ticks = game.tick - tick0, expected = ((performance.now() - t0) / 1000) * 30;
  assert.ok(Math.abs(ticks - expected) <= 3, `chạy ${ticks} tick, mong đợi ~${expected.toFixed(1)}`);
});
