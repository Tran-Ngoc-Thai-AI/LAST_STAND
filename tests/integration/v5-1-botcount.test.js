import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withServer, connect, post, sleep } from '../helpers.js';

const rooms = (base) => fetch(base + '/api/rooms').then((r) => r.json());

test('POST /api/rooms nhận botCount; GET trả botCount + bots; init.room và trạng thái có botCount; roomSettings đổi số bot', async (t) => {
  const { ws, base } = await withServer(t, { bots: true });
  assert.equal((await post(base, { name: 'Sai', mapId: 'lab', botCount: 10 })).status, 400);
  assert.equal((await post(base, { name: 'Sai', mapId: 'lab', botCount: 'abc' })).body.error, 'invalid_bot_count');
  const { status, body } = await post(base, { name: 'Ba bot', mapId: 'lab', private: false, bots: true, botCount: 3 });
  assert.equal(status, 201);
  let r = (await rooms(base)).find((x) => x.id === body.roomId);
  assert.deepEqual([r.botCount, r.bots], [3, 0]);
  assert.equal((await rooms(base)).find((x) => x.id === 'public').botCount, 'auto');
  const a = await connect(ws), b = await connect(ws);
  const init = await a.join(body.roomId, { name: 'An' });
  assert.equal(init.room.botCount, 3);
  r = (await rooms(base)).find((x) => x.id === body.roomId);
  assert.deepEqual([r.humans, r.bots, r.botCount], [1, 3, 3]);
  await sleep(100);
  assert.equal(a.last.room.botCount, 3);

  await b.join(body.roomId, { name: 'Binh' });
  const from = b.msgs.length;
  b.send({ t: 'roomSettings', botCount: 6 }); // không phải chủ phòng
  assert.equal((await b.waitFor((m) => m.t === 'error', 2000, from)).code, 'not_owner');
  a.send({ t: 'roomSettings', botCount: 0 });
  assert.equal((await a.waitFor((m) => m.t === 'error')).code, 'invalid_bot_count');
  a.send({ t: 'roomSettings', botCount: 6 });
  const ev = await b.waitFor((m) => m.t === 'state' && m.events.some((e) => e.type === 'bots'), 2000, from);
  assert.deepEqual(ev.events.find((e) => e.type === 'bots'), { type: 'bots', enabled: true, botCount: 6 }, 'người khác cũng nhận sự kiện');
  await sleep(100);
  assert.equal(b.last.players.filter((p) => p.bot).length, 6);
  assert.equal(b.last.players.length, 8);
  r = (await rooms(base)).find((x) => x.id === body.roomId);
  assert.deepEqual([r.humans, r.bots, r.botCount], [2, 6, 6]);

  const c = await connect(ws);
  await c.join('public', { name: 'Cuong' });
  const f2 = c.msgs.length;
  c.send({ t: 'roomSettings', botCount: 2 });
  assert.equal((await c.waitFor((m) => m.t === 'error', 2000, f2)).code, 'not_allowed');
});
