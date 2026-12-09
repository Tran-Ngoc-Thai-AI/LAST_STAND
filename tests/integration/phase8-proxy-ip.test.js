import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clientIp } from '../../server/index.js';
import { withServer } from '../helpers.js';
import { C } from '../../shared/constants.js';

const req = (xff, remote = '10.0.0.9') => ({ headers: xff === undefined ? {} : { 'x-forwarded-for': xff }, socket: { remoteAddress: remote } });

test('IP sau proxy: lấy giá trị proxy gắn (cuối X-Forwarded-For), bỏ cổng, hỗ trợ IPv6', () => {
  assert.equal(clientIp(req('203.0.113.5:51234'), true), '203.0.113.5');
  assert.equal(clientIp(req('203.0.113.5'), true), '203.0.113.5');
  assert.equal(clientIp(req('1.1.1.1, 203.0.113.5:443'), true), '203.0.113.5', 'giá trị đầu do client tự gửi, bỏ qua');
  assert.equal(clientIp(req('[2001:db8::1]:51234'), true), '2001:db8::1');
  assert.equal(clientIp(req('6.6.6.6, [2001:db8::1]'), true), '2001:db8::1');
  assert.equal(clientIp(req('2001:db8::abcd'), true), '2001:db8::abcd');
  assert.equal(clientIp(req(undefined), true), '10.0.0.9', 'không có header thì dùng socket');
  assert.equal(clientIp(req(' , '), true), '10.0.0.9');
});

test('chạy máy (không sau proxy): bỏ qua X-Forwarded-For, dùng IP socket', () => {
  assert.equal(clientIp(req('203.0.113.5:51234'), false), '10.0.0.9');
});

const create = (base, xff, i) => fetch(base + '/api/rooms', {
  method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': xff }, body: JSON.stringify({ name: `Phong ${i}`, mapId: 'lab' }),
}).then((r) => r.status);

test('sau proxy: giới hạn tạo phòng tính theo IP thật của từng người', async (t) => {
  const { base } = await withServer(t, { trustProxy: true });
  for (let i = 0; i < C.ROOMS_PER_IP; i++) assert.equal(await create(base, `9.9.9.9, 198.51.100.1:${5000 + i}`, i), 201);
  assert.equal(await create(base, '198.51.100.1:6000', 9), 429, 'cùng IP (khác cổng, khác giá trị giả phía trước) bị chặn');
  assert.equal(await create(base, '198.51.100.2:6000', 10), 201, 'người khác vẫn tạo được');
});

test('không sau proxy: header giả không lách được giới hạn tạo phòng', async (t) => {
  const { base } = await withServer(t, { trustProxy: false });
  for (let i = 0; i < C.ROOMS_PER_IP; i++) assert.equal(await create(base, `198.51.100.${i}`, i), 201);
  assert.equal(await create(base, '198.51.100.99', 9), 429);
});
