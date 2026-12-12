import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withServer, connect, post, sleep } from '../helpers.js';

const rooms = (base) => fetch(base + '/api/rooms').then((r) => r.json());

test('botLevel: POST/GET /api/rooms, init.room, trạng thái, roomSettings + sự kiện bots; sai hoặc không phải chủ → từ chối', async (t) => {
  const { ws, base } = await withServer(t, { bots: true });
  assert.equal((await post(base, { name: 'Sai', mapId: 'lab', botLevel: 'Khó' })).body.error, 'invalid_bot_level');
  assert.equal((await rooms(base)).find((x) => x.id === 'public').botLevel, 'normal');
  const { body } = await post(base, { name: 'Bon bot', mapId: 'lab', private: false, bots: true, botCount: 4, botLevel: 'easy' });
  let r = (await rooms(base)).find((x) => x.id === body.roomId);
  assert.deepEqual([r.botCount, r.botLevel], [4, 'easy']);
  const a = await connect(ws), b = await connect(ws);
  assert.equal((await a.join(body.roomId, { name: 'An' })).room.botLevel, 'easy');
  await sleep(100);
  assert.equal(a.last.room.botLevel, 'easy');
  await b.join(body.roomId, { name: 'Binh' });
  const from = b.msgs.length;
  b.send({ t: 'roomSettings', botLevel: 'hard' });
  assert.equal((await b.waitFor((m) => m.t === 'error', 2000, from)).code, 'not_owner');
  a.send({ t: 'roomSettings', botLevel: 'nightmare' });
  assert.equal((await a.waitFor((m) => m.t === 'error')).code, 'invalid_bot_level');
  a.send({ t: 'roomSettings', botLevel: 'hard' });
  const ev = await b.waitFor((m) => m.t === 'state' && m.events.some((e) => e.type === 'bots'), 2000, from);
  assert.deepEqual(ev.events.find((e) => e.type === 'bots'), { type: 'bots', enabled: true, botCount: 4, botLevel: 'hard' });
  assert.equal(ev.room.botLevel, 'hard');
  r = (await rooms(base)).find((x) => x.id === body.roomId);
  assert.deepEqual([r.humans, r.bots, r.botLevel], [2, 4, 'hard']);
});
