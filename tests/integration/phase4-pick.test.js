import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withServer, connect, sleep } from '../helpers.js';

test('qua mạng: nhặt shotgun tự động; đứng cạnh tiểu liên gửi input pick → đổi súng, shotgun nằm lại trên đất', async (t) => {
  const { ws } = await withServer(t, { testMode: true });
  const a = await connect(ws);
  await a.join('public', { name: 'An' });
  a.send({ t: 'teleport', x: 0, y: 0, z: -8 });
  await sleep(300);
  assert.equal(a.me().weapon, 'shotgun');
  assert.equal(a.me().ammo, 8);
  a.send({ t: 'teleport', x: 3, y: 0, z: -8 });
  await sleep(300);
  assert.equal(a.me().weapon, 'shotgun', 'súng khác loại không tự nhặt');
  a.input({ pick: true });
  await sleep(300);
  assert.equal(a.me().weapon, 'smg');
  const dropped = a.last.items.find((i) => i.type === 'shotgun' && i.drop);
  assert.ok(dropped, 'shotgun phải nằm lại trên đất');
  assert.ok(a.msgs.some((m) => m.t === 'state' && m.events.some((e) => e.type === 'drop' && e.reason === 'swap' && e.weapon === 'shotgun' && e.ammo === 8)));
});
