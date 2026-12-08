import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withServer, connect, post, sleep } from '../helpers.js';

const rooms = (base) => fetch(base + '/api/rooms').then((r) => r.json());

test('/api/rooms báo đúng số người thật và số bot; trạng thái trận có 10 nhân vật kèm cờ bot', async (t) => {
  const { ws, base } = await withServer(t, { bots: true });
  let pub = (await rooms(base)).find((r) => r.id === 'public');
  assert.deepEqual([pub.humans, pub.bots], [0, 0]);
  const a = await connect(ws), b = await connect(ws);
  await a.join('public', { name: 'An' });
  pub = (await rooms(base)).find((r) => r.id === 'public');
  assert.deepEqual([pub.humans, pub.bots], [1, 9]);
  await b.join('public', { name: 'Binh' });
  await sleep(150);
  pub = (await rooms(base)).find((r) => r.id === 'public');
  assert.deepEqual([pub.humans, pub.bots], [2, 8]);
  assert.equal(a.last.players.length, 10);
  assert.equal(a.last.players.filter((p) => p.bot).length, 8);
  assert.ok(a.last.players.filter((p) => p.bot).every((p) => p.name.startsWith('[BOT] ')));
  b.close();
  await sleep(300);
  pub = (await rooms(base)).find((r) => r.id === 'public');
  assert.deepEqual([pub.humans, pub.bots], [1, 9]);
  const { body } = await post(base, { name: 'Khong bot', mapId: 'lab', private: false, bots: false });
  const c = await connect(ws);
  await c.join(body.roomId, { name: 'Cuong' });
  await sleep(150);
  const r = (await rooms(base)).find((x) => x.id === body.roomId);
  assert.deepEqual([r.humans, r.bots, r.botsEnabled], [1, 0, false]);
  assert.equal(c.last.players.length, 1);
  c.send({ t: 'roomSettings', botsEnabled: true }); // người tạo là chủ phòng
  await sleep(150);
  assert.equal(c.last.players.length, 10);
  assert.ok(c.msgs.some((m) => m.t === 'state' && m.events.some((e) => e.type === 'bots' && e.enabled)));
});
