import { test } from 'node:test';
import assert from 'node:assert/strict';
import WebSocket from 'ws';
import { withServer, connect, sleep } from '../helpers.js';
import { C } from '../../shared/constants.js';

const closed = (ws, ms = 3000) => new Promise((res, rej) => {
  if (ws.readyState === 3) return res();
  const to = setTimeout(() => rej(new Error('không bị ngắt')), ms);
  ws.once('close', (code) => { clearTimeout(to); res(code); });
});
const alive = async (base) => assert.equal(await fetch(base + '/health').then((r) => r.text()), 'ok');

test('kết nối thứ 81 bị từ chối lịch sự (server_full); đóng bớt thì vào lại được', async (t) => {
  const { ws, base } = await withServer(t);
  const conns = [];
  for (let i = 0; i < C.MAX_CONNECTIONS; i++) conns.push(await connect(ws));
  const extra = await connect(ws);
  const m = await extra.waitFor((m) => m.t === 'error');
  assert.equal(m.code, 'server_full');
  await closed(extra.ws);
  assert.ok(conns.every((c) => c.ws.readyState === 1), '80 kết nối cũ vẫn sống');
  conns[0].close();
  await sleep(100);
  const again = await connect(ws);
  assert.equal((await again.join('public')).t, 'init');
  await alive(base);
});

test('client spam 1000 gói/giây → bị ngắt, server vẫn sống, người khác không sao', async (t) => {
  const { ws, base } = await withServer(t);
  const good = await connect(ws), bad = await connect(ws);
  await good.join('public'); await bad.join('public', { name: 'Spam' });
  const done = closed(bad.ws);
  for (let i = 0; i < 1000 && bad.ws.readyState === 1; i++) bad.input({ move: [0, 1] });
  await done;
  await sleep(200);
  assert.equal(good.ws.readyState, 1);
  const from = good.msgs.length;
  await good.waitFor((m) => m.t === 'state' && m.players.length === 1, 3000, from);
  await alive(base);
});

test('client gửi gói 1MB → bị ngắt, server vẫn sống', async (t) => {
  const { ws, base } = await withServer(t);
  const bad = await connect(ws);
  await bad.join('public');
  const done = closed(bad.ws);
  bad.ws.send(JSON.stringify({ t: 'input', seq: 1, pad: 'x'.repeat(1024 * 1024) }));
  await done;
  await alive(base);
  const ok = await connect(ws);
  assert.equal((await ok.join('public')).t, 'init');
});

test('chơi bình thường (30 input + 1 ping mỗi giây) không bị ngắt', async (t) => {
  const { ws } = await withServer(t);
  const c = await connect(ws);
  await c.join('public');
  for (let i = 0; i < 2 * C.TICK_RATE; i++) { c.input({ move: [0, 1], yaw: i / 10 }); if (i % 30 === 0) c.send({ t: 'ping', c: i }); await sleep(1000 / C.TICK_RATE); }
  assert.equal(c.ws.readyState, 1);
});

test('treo máy (không thao tác) bị đá về sảnh với idle_kick; người đang chơi thì không', async (t) => {
  const { ws } = await withServer(t, { idleMs: 1500 });
  const idle = await connect(ws), active = await connect(ws);
  await idle.join('public', { name: 'Ngu' }); await active.join('public', { name: 'Choi' });
  const t0 = Date.now();
  let k = 0;
  while (Date.now() - t0 < 3000) {
    idle.input({ move: [0, 0], yaw: 0 }); // vẫn gửi input nhưng không đổi gì = treo máy
    active.input({ move: [0, (k++ % 2)], yaw: k / 10 });
    await sleep(1000 / C.TICK_RATE);
  }
  assert.equal(idle.msgs.find((m) => m.t === 'error')?.code, 'idle_kick');
  await closed(idle.ws);
  assert.equal(active.ws.readyState, 1);
  assert.ok(active.last.players.every((p) => p.name !== 'Ngu'), 'người treo máy đã ra khỏi phòng');
});

test('treo máy mà bị giết rồi hồi sinh (hướng nhìn tự đổi) vẫn bị đá', { timeout: 20000 }, async (t) => {
  const { server, ws } = await withServer(t, { idleMs: C.RESPAWN_MS + 1500 });
  const c = await connect(ws);
  await c.join('public', { name: 'Ngu' });
  const game = server.rooms.rooms.get('public').game;
  game.damage(game.players.get(c.id), 1000, null, 'knife'); // v3: bỏ xà beng
  const t0 = Date.now();
  while (Date.now() - t0 < C.RESPAWN_MS + 3000 && c.ws.readyState === 1) {
    const me = c.me();
    if (me?.alive) c.input({ move: [0, 0], yaw: me.yaw }); // client sau hồi sinh nhìn theo hướng điểm spawn
    await sleep(1000 / C.TICK_RATE);
  }
  assert.ok(c.me()?.alive, 'đã hồi sinh');
  assert.equal(c.msgs.find((m) => m.t === 'error')?.code, 'idle_kick');
});

test('server tự gửi ping giữ kết nối; client không trả lời (kết nối chết) thì bị bỏ', async (t) => {
  const { ws } = await withServer(t, { heartbeatMs: 300 });
  const c = await connect(ws);
  let pings = 0;
  c.ws.on('ping', () => pings++);
  await sleep(1000);
  assert.ok(pings >= 2, `nhận ${pings} ping`);
  assert.equal(c.ws.readyState, 1, 'client trả pong thì vẫn giữ kết nối');
  const dead = new WebSocket(ws, { autoPong: false });
  await new Promise((r) => dead.once('open', r));
  await closed(dead, 2000);
});
