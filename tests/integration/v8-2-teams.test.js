import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withServer, connect, post, sleep } from '../helpers.js';

const open = async (t, opts = {}, body = {}) => {
  const s = await withServer(t, { testMode: true, ...opts });
  const id = (await post(s.base, { name: 'Dinh', mapId: 'manor', ...body })).body.roomId;
  return { ...s, id, game: s.server.rooms.rooms.get(id).game };
};

test('vào phòng hai phe qua WebSocket: phe, nhân vật, gói siege; phe đầy báo team_full', async (t) => {
  const { base, ws, id } = await open(t);
  const cs = [];
  for (let i = 0; i < 5; i++) { const c = await connect(ws); assert.equal((await c.join(id, { team: 'sol', color: '#d9534f' })).t, 'init'); cs.push(c); }
  const sixth = await connect(ws);
  assert.deepEqual(await sixth.join(id, { team: 'sol' }), { t: 'error', code: 'team_full' });
  assert.equal((await sixth.join(id, { team: 'civ' })).t, 'init', 'vào lại bằng phe kia được');
  const st = await cs[0].waitFor((m) => m.t === 'state' && m.siege?.phase === 'live');
  assert.deepEqual(st.siege.alive, { civ: 1, sol: 5 });
  const me = st.players.find((p) => p.id === cs[0].id);
  assert.deepEqual([me.team, me.character, me.color, me.weapon], ['sol', 'soldier', '#d9534f', 'pistol']);
  const info = (await (await fetch(base + '/api/rooms')).json()).find((r) => r.id === id);
  assert.deepEqual(info.teams, { civ: 1, sol: 5 });
});

test('đang chết / đang xem thì không bị đá vì treo máy; sống lại mà đứng yên thì bị đá', async (t) => {
  const { ws, id, game } = await open(t, { idleMs: 500 });
  const a = await connect(ws), b = await connect(ws);
  await a.join(id, { team: 'civ' }); await b.join(id, { team: 'sol' });
  await a.waitFor((m) => m.t === 'state' && m.siege.phase === 'live');
  const late = await connect(ws); await late.join(id, { team: 'sol' });
  const keep = setInterval(() => { b.input({ move: [0, 1] }); a.input({ move: [0, 1] }); }, 50);
  t.after(() => clearInterval(keep));
  await sleep(1500);
  const kicked = (c) => c.msgs.some((m) => m.code === 'idle_kick');
  assert.equal(kicked(late), false, 'đang xem không bị đá');
  game.siege.end('sol', 'wipe'); game.siege.until = game.time;
  await late.waitFor((m) => m.t === 'state' && m.players.find((p) => p.id === late.id)?.alive);
  await late.waitFor((m) => m.code === 'idle_kick', 3000);
});

test('lab: gói trạng thái không có trường của hai phe', async (t) => {
  const { ws } = await withServer(t, {});
  const c = await connect(ws); await c.join('public', { team: 'civ' });
  const m = await c.waitFor((m) => m.t === 'state');
  assert.equal('siege' in m, false); assert.equal('team' in m.players[0], false);
});
