import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withServer, connect, post, sleep } from '../helpers.js';

const yawTo = (from, to) => Math.atan2(-(to.x - from.x), -(to.z - from.z));

async function fight(a, b) {
  // A cầm xà beng đánh B ở cự ly gần đến chết
  for (let i = 0; i < 200 && !a.msgs.some((m) => m.t === 'state' && m.events.some((e) => e.type === 'kill')); i++) {
    const me = a.me(), them = a.last.players.find((p) => p.id === b.id);
    a.input({ fire: true, yaw: yawTo(me, them), pitch: -0.3 });
    b.input();
    await sleep(34);
  }
}

test('client A đánh client B đến chết → A kills+1, B deaths+1, có sự kiện kill feed', async (t) => {
  const { ws } = await withServer(t, { testMode: true });
  const a = await connect(ws), b = await connect(ws);
  await a.join('public', { name: 'An' }); await b.join('public', { name: 'Binh' });
  a.send({ t: 'teleport', x: 0, y: 0, z: 0 }); b.send({ t: 'teleport', x: 0, y: 0, z: -1.4 });
  await sleep(2200); // chờ hết bất tử sau hồi sinh
  await fight(a, b);
  const kill = a.msgs.filter((m) => m.t === 'state').flatMap((m) => m.events).find((e) => e.type === 'kill');
  assert.ok(kill, 'không có sự kiện kill');
  assert.equal(kill.killer, a.id); assert.equal(kill.victim, b.id); assert.equal(kill.killerName, 'An');
  await sleep(100);
  const pa = a.last.players.find((p) => p.id === a.id), pb = a.last.players.find((p) => p.id === b.id);
  assert.equal(pa.kills, 1); assert.equal(pb.deaths, 1);
  assert.equal(pb.alive, false);
  assert.ok(pb.respawnIn > 4000 && pb.respawnIn <= 5000);
  assert.equal(pb.killedBy, 'An');
});

test('đạn ở phòng A không ảnh hưởng người ở phòng B', async (t) => {
  const { ws, base } = await withServer(t, { testMode: true });
  const { body } = await post(base, { name: 'Phong B', mapId: 'lab', private: false });
  const a = await connect(ws), b = await connect(ws), b2 = await connect(ws);
  await a.join('public'); await b.join(body.roomId); await b2.join('public');
  for (const c of [a, b, b2]) c.send({ t: 'teleport', x: 0, y: 0, z: 0 });
  a.send({ t: 'teleport', x: 0, y: 0, z: 0 }); b.send({ t: 'teleport', x: 0, y: 0, z: -1.4 }); b2.send({ t: 'teleport', x: 30, y: 0, z: 30 });
  await sleep(2200);
  for (let i = 0; i < 60; i++) { a.input({ fire: true, yaw: 0, pitch: -0.3 }); b.input(); await sleep(34); }
  await sleep(100);
  assert.equal(b.me().hp, 100);
  assert.ok(!b.msgs.some((m) => m.t === 'state' && m.events.some((e) => e.type === 'shot' || e.type === 'hit')));
  assert.ok(a.msgs.some((m) => m.t === 'state' && m.events.some((e) => e.type === 'shot' && e.id === a.id)));
});
