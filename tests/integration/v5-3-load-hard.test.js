import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Worker } from 'node:worker_threads';
import { withServer, sleep } from '../helpers.js';
import { C } from '../../shared/constants.js';
import { MAPS } from '../../shared/maps/index.js';

test('V5-3 tải: 8 phòng × 10 nhân vật (1 client giả + 9 bot cấp Khó) 60 giây → mỗi tick < 15ms', { timeout: 120000 }, async (t) => {
  const { server, ws } = await withServer(t, { bots: true });
  const maps = Object.keys(MAPS);
  const ids = ['public'];
  for (let r = 1; r < C.MAX_ROOMS; r++) {
    const res = await server.rooms.create({ name: `Kho ${r}`, mapId: maps[r % maps.length], botLevel: 'hard' }, `10.0.0.${r}`);
    assert.ok(res.roomId, JSON.stringify(res));
    ids.push(res.roomId);
  }
  server.rooms.rooms.get('public').botLevel = 'hard'; // chỉ để đo tải: Phòng chung bình thường luôn Thường, người chơi không đổi được
  const worker = new Worker(new URL('./fake-players.js', import.meta.url), { workerData: { url: ws, rooms: ids, perRoom: 1, tickMs: 1000 / C.TICK_RATE } });
  t.after(() => worker.terminate());
  const fromWorker = (key) => new Promise((res, rej) => { worker.on('message', (m) => m[key] && res(m[key])); worker.once('error', rej); });
  await fromWorker('ready');
  await sleep(3000); // khởi động: dựng bản đồ đường đi cho bot, JIT
  for (const room of server.rooms.rooms.values()) {
    assert.equal(room.botLevel, 'hard');
    assert.equal(room.game.players.size, 10, `phòng ${room.name} đủ 10 nhân vật`);
    assert.equal(room.bots.size, 9);
  }
  server.stats.maxTickMs = 0;
  const ticks0 = server.stats.ticks;
  let sum = 0, n = 0;
  const sample = setInterval(() => { sum += server.stats.lastTickMs; n++; }, 50);
  await sleep(60000);
  clearInterval(sample);
  const ticks = server.stats.ticks - ticks0;
  const report = fromWorker('report');
  worker.postMessage('stop');
  const clients = await report;
  t.diagnostic(`tick: ${ticks} lần, trung bình ~${(sum / n).toFixed(2)}ms, lâu nhất ${server.stats.maxTickMs.toFixed(2)}ms`);
  assert.ok(ticks >= 60 * C.TICK_RATE * 0.97, `đủ tick trong 60 giây (${ticks})`);
  assert.ok(server.stats.maxTickMs < 15, `tick lâu nhất ${server.stats.maxTickMs.toFixed(2)}ms < 15ms`);
  assert.ok(clients.every((c) => c.joined && !c.closed && c.players === 10), 'mọi client vẫn kết nối, thấy đủ 10 nhân vật');
});
