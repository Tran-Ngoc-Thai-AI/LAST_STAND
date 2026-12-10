// So tốc độ server giữa hai bản (v2 Phase 14): node scripts/bench-server.js <thư mục repo> [giây=60]
// Chạy server của repo đó, 8 phòng × 10 nhân vật (3 client giả + 7 bot) như load test, in thời gian tick trung bình / lớn nhất.
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { Worker } from 'node:worker_threads';

const root = path.resolve(process.argv[2] || '.');
const seconds = Number(process.argv[3]) || 60;
const load = (p) => import(pathToFileURL(path.join(root, p)).href);
const { startServer } = await load('server/index.js');
const { C } = await load('shared/constants.js');
const { MAPS } = await load('shared/maps/index.js');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const server = await startServer({ port: 0, bots: true });
const ws = `ws://127.0.0.1:${server.address().port}`;
const maps = Object.keys(MAPS), ids = ['public'];
for (let r = 1; r < C.MAX_ROOMS; r++) ids.push((await server.rooms.create({ name: `Phong ${r}`, mapId: maps[r % maps.length] }, `10.0.0.${r}`)).roomId);
const worker = new Worker(new URL('../tests/integration/fake-players.js', import.meta.url), { workerData: { url: ws, rooms: ids, perRoom: 3, tickMs: 1000 / C.TICK_RATE } });
await new Promise((res, rej) => { worker.on('message', (m) => m.ready && res()); worker.once('error', rej); });
await sleep(3000); // khởi động: bản đồ đường đi cho bot, JIT

// lastTickMs = thời gian trung bình của các tick vừa chạy (vòng tick có thể chạy bù nhiều tick một lượt)
const s = server.stats;
let seen = s.ticks, sum = 0, n = 0;
s.maxTickMs = 0;
const timer = setInterval(() => { const d = s.ticks - seen; if (d > 0) { sum += s.lastTickMs * d; n += d; seen = s.ticks; } }, 5);
await sleep(seconds * 1000);
clearInterval(timer);
const players = [...server.rooms.rooms.values()].map((r) => r.game.players.size);
console.log(JSON.stringify({ root, seconds, rooms: players.length, players, ticks: n, meanTickMs: +(sum / n).toFixed(3), maxTickMs: +s.maxTickMs.toFixed(2) }));
await worker.terminate();
process.exit(0);
