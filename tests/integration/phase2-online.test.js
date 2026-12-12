import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withServer, connect, post, sleep } from '../helpers.js';

test('GET /api/maps và /api/rooms', async (t) => {
  const { base } = await withServer(t);
  const maps = await (await fetch(base + '/api/maps')).json();
  assert.deepEqual(maps, [{ id: 'lab', name: 'Khu Thí Nghiệm', thumb: '/img/maps/lab.jpg' }]);
  const rooms = await (await fetch(base + '/api/rooms')).json();
  assert.deepEqual(Object.keys(rooms[0]).sort(), ['botsEnabled', 'botCount', 'botLevel', 'bots', 'full', 'humans', 'id', 'mapId', 'name', 'private'].sort());
});

test('POST /api/rooms: tạo phòng Public thấy trong /api/rooms; dữ liệu sai bị từ chối', async (t) => {
  const { base } = await withServer(t);
  const r = await post(base, { name: 'Bắn vui', mapId: 'lab', private: false, bots: true });
  assert.equal(r.status, 201);
  const list = await (await fetch(base + '/api/rooms')).json();
  assert.ok(list.some((x) => x.id === r.body.roomId && x.name === 'Bắn vui' && x.mapId === 'lab' && x.humans === 0));
  const bad = await post(base, { name: '<script>', mapId: 'lab' });
  assert.equal(bad.status, 400);
  assert.equal(bad.body.error, 'invalid_name');
  const broken = await fetch(base + '/api/rooms', { method: 'POST', body: '{không phải json' });
  assert.equal(broken.status, 400);
});

test('phòng Private: không có mật khẩu (hay băm) trong bất kỳ phản hồi API hay gói WebSocket', async (t) => {
  const { base, ws, server } = await withServer(t);
  const PW = 'BiMat-2024';
  const r = await post(base, { name: 'Hội anh em', mapId: 'lab', private: true, password: PW, bots: false });
  const hash = server.rooms.rooms.get(r.body.roomId).passHash;
  const texts = [JSON.stringify(r.body), await (await fetch(base + '/api/rooms')).text()];
  const a = await connect(ws), b = await connect(ws);
  assert.equal((await a.join(r.body.roomId, { password: 'sai' })).code, 'wrong_password');
  assert.equal((await a.join(r.body.roomId, { password: PW })).t, 'init');
  assert.equal((await b.join(r.body.roomId, { password: PW })).t, 'init');
  a.input({ move: [0, 1] });
  await sleep(300);
  texts.push(...a.raw, ...b.raw);
  for (const s of texts) {
    assert.ok(!s.includes(PW), 'lộ mật khẩu');
    assert.ok(!/"[^"]*pass[^"]*"\s*:/i.test(s), 'có trường mật khẩu'); // tên trường; mã lỗi "wrong_password" là giá trị, không phải trường
    for (const part of hash.split(':')) assert.ok(!s.includes(part), 'lộ băm/muối');
  }
  assert.ok(JSON.parse(texts[1]).find((x) => x.id === r.body.roomId).private);
});

test('người ở phòng A không nhận dữ liệu của phòng B', async (t) => {
  const { base, ws } = await withServer(t);
  const { body } = await post(base, { name: 'Phong B', mapId: 'lab', private: false });
  const a = await connect(ws), b = await connect(ws);
  await a.join('public', { name: 'An' });
  await b.join(body.roomId, { name: 'Binh' });
  for (let i = 0; i < 10; i++) { a.input({ move: [1, 0] }); b.input({ move: [0, 1] }); await sleep(33); }
  await sleep(200);
  const seenByA = new Set(a.msgs.filter((m) => m.t === 'state').flatMap((m) => m.players.map((p) => p.id)));
  const seenByB = new Set(b.msgs.filter((m) => m.t === 'state').flatMap((m) => m.players.map((p) => p.id)));
  assert.ok(!seenByA.has(b.id) && !seenByB.has(a.id));
  assert.ok(!a.raw.some((s) => s.includes('Binh')) && !b.raw.some((s) => s.includes('An"')));
});

test('2 client cùng phòng thấy đủ 2 người; A đi 1 giây → B thấy A di chuyển', async (t) => {
  const { ws } = await withServer(t, { testMode: true });
  const a = await connect(ws), b = await connect(ws);
  await a.join('public', { name: 'An' });
  await b.join('public', { name: 'Binh' });
  a.send({ t: 'teleport', x: 0, y: 0, z: 0 }); // giữa kho lớn, phía +Z trống 7m
  await sleep(150);
  assert.equal(a.last.players.length, 2);
  assert.equal(b.last.players.length, 2);
  const start = b.last.players.find((p) => p.id === a.id);
  for (let i = 0; i < 30; i++) { a.input({ move: [0, 1], yaw: Math.PI }); await sleep(33); }
  await sleep(200);
  const end = b.last.players.find((p) => p.id === a.id);
  const dist = Math.hypot(end.x - start.x, end.z - start.z);
  assert.ok(dist > 4 && dist <= 7.5, `A đi ${dist}m`);
  assert.equal(b.last.players.find((p) => p.id === a.id).name, 'An');
});

test('client gửi input gian lận tốc độ → server không cho dịch chuyển bất thường', async (t) => {
  const { ws } = await withServer(t);
  const a = await connect(ws);
  await a.join('public');
  await sleep(100);
  const s = a.me();
  const yaw = Math.atan2(s.x, s.z); // quay về giữa map: chạy thẳng, không vướng tường
  const t0 = Date.now();
  while (Date.now() - t0 < 1000) { for (let i = 0; i < 20; i++) a.input({ move: [0, 50], yaw }); await sleep(10); } // ~2000 input/giây, vector dài gấp 50
  await sleep(100);
  const e = a.me();
  const dist = Math.hypot(e.x - s.x, e.z - s.z);
  assert.ok(dist <= 7 * 1.1 + 0.5, `dịch chuyển ${dist}m trong ~1 giây`);
  a.send({ t: 'teleport', x: 0, y: 0, z: 0 }); // không bật TEST_MODE → không dịch chuyển tức thời
  await sleep(100);
  assert.ok(Math.hypot(a.me().x, a.me().z) > 1);
});

test('client ngắt kết nối → biến mất khỏi phòng trong ≤ 1 giây', async (t) => {
  const { ws } = await withServer(t);
  const a = await connect(ws), b = await connect(ws);
  await a.join('public'); await b.join('public');
  await sleep(100);
  assert.equal(b.last.players.length, 2);
  a.close();
  const t0 = Date.now();
  await b.waitFor((m) => m.t === 'state' && m.players.length === 1 && Date.now() - t0 >= 0, 1000);
  assert.ok(b.msgs.some((m) => m.t === 'state' && m.events.some((e) => e.type === 'leave' && e.id === a.id)));
});

test('join lỗi: room_not_found; vào lại bằng token kết nối lại thì không để lại bóng ma', async (t) => {
  const { ws } = await withServer(t);
  const a = await connect(ws);
  assert.equal((await a.join('khong-co')).code, 'room_not_found');
  const b = await connect(ws), c = await connect(ws);
  await b.join('public'); await c.join('public');
  const b2 = await connect(ws);
  await b2.join('public', { resume: b.init.token });
  await sleep(150);
  assert.equal(c.last.players.length, 2);
  assert.ok(!c.last.players.some((p) => p.id === b.id));
});

test('TEST_MODE=1: teleport được phép', async (t) => {
  const { ws } = await withServer(t, { testMode: true });
  const a = await connect(ws);
  await a.join('public');
  a.send({ t: 'teleport', x: 0, y: 0, z: 0 });
  await sleep(120);
  assert.ok(Math.hypot(a.me().x, a.me().z) < 0.01);
});
