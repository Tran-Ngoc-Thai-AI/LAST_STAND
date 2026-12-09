import { test } from 'node:test';
import assert from 'node:assert/strict';
import v8 from 'node:v8';
import vm from 'node:vm';
import { Worker } from 'node:worker_threads';
import { withServer, sleep } from '../helpers.js';
import { C } from '../../shared/constants.js';
import { MAPS } from '../../shared/maps/index.js';

v8.setFlagsFromString('--expose-gc');
const gc = vm.runInNewContext('gc'); // dọn rác trước khi đo RAM để số đo không nhảy theo lúc GC chạy

test('load test: 8 phòng × 10 nhân vật (3 client giả + 7 bot) chạy, bắn, nhặt súng 60 giây', { timeout: 120000 }, async (t) => {
  const { server, ws, base } = await withServer(t, { bots: true });
  const maps = Object.keys(MAPS);
  const ids = ['public'];
  for (let r = 1; r < C.MAX_ROOMS; r++) {
    const res = await server.rooms.create({ name: `Phong ${r}`, mapId: maps[r % maps.length] }, `10.0.0.${r}`);
    assert.ok(res.roomId, JSON.stringify(res));
    ids.push(res.roomId);
  }
  // 24 client giả chạy ở worker thread riêng: rác của client không tính vào RAM/tick của server
  const worker = new Worker(new URL('./fake-players.js', import.meta.url), { workerData: { url: ws, rooms: ids, perRoom: 3, tickMs: 1000 / C.TICK_RATE } });
  t.after(() => worker.terminate());
  const fromWorker = (key) => new Promise((res, rej) => { worker.on('message', (m) => m[key] && res(m[key])); worker.once('error', rej); });
  await fromWorker('ready');
  await sleep(3000); // khởi động: dựng bản đồ đường đi cho bot, JIT
  for (const room of server.rooms.rooms.values()) {
    assert.equal(room.members.size, 3);
    assert.equal(room.game.players.size, 10, `phòng ${room.name} đủ 10 nhân vật`);
  }
  server.stats.maxTickMs = 0;
  const ticks0 = server.stats.ticks;
  let shots = 0, pickups = 0;
  for (const room of server.rooms.rooms.values()) { // đếm sự kiện trước khi server xóa sau mỗi lần gửi
    const flush = room.game.flushEvents.bind(room.game);
    room.game.flushEvents = () => { for (const e of room.game.events) { if (e.type === 'shot') shots++; else if (e.type === 'pickup') pickups++; } flush(); };
  }
  const heap = [];
  for (let s = 1; s <= 6; s++) {
    await sleep(10000);
    gc();
    heap.push(Math.round(process.memoryUsage().heapUsed / 1e6));
  }
  const ticks = server.stats.ticks - ticks0;
  const report = fromWorker('report');
  worker.postMessage('stop');
  const clients = await report;
  t.diagnostic(`tick: ${ticks} lần, lâu nhất ${server.stats.maxTickMs.toFixed(2)}ms; heap server sau GC (MB) mỗi 10 giây: ${heap.join(', ')}; ${shots} phát bắn, ${pickups} lần nhặt`);

  assert.ok(ticks >= 60 * C.TICK_RATE * 0.97, `đủ tick trong 60 giây (${ticks})`);
  assert.ok(server.stats.maxTickMs < 15, `tick lâu nhất ${server.stats.maxTickMs.toFixed(2)}ms < 15ms`);
  assert.ok(heap[5] <= heap[0] + 10, `RAM không tăng liên tục: ${heap.join(' → ')} MB`);
  assert.ok(shots > 1000 && pickups > 0, 'có bắn và nhặt đồ');
  assert.equal(clients.length, 24);
  assert.ok(clients.every((c) => c.joined && !c.closed && c.states > 1500 && c.players === 10), `mọi client vẫn kết nối và nhận trạng thái đủ 10 nhân vật: ${JSON.stringify(clients.filter((c) => !(c.joined && !c.closed && c.states > 1500 && c.players === 10)))}`);
  assert.equal(await fetch(base + '/health').then((r) => r.text()), 'ok');
});
