import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Rooms, PUBLIC_ROOM_ID } from '../../server/rooms.js';
import { fakeClock } from '../helpers.js';

const IP = '1.1.1.1';
const mk = () => { const now = fakeClock(); return { now, rooms: new Rooms({ now }) }; };
const join = (rooms, id, extra = {}) => rooms.join(id, { name: 'A', ip: IP, conn: null, ...extra });

test('server khởi động đã có Phòng chung (Public), không bao giờ bị xóa', () => {
  const { now, rooms } = mk();
  const pub = rooms.list().find((r) => r.id === PUBLIC_ROOM_ID);
  assert.ok(pub);
  assert.equal(pub.name, 'Phòng chung');
  assert.equal(pub.private, false);
  assert.equal(pub.botsEnabled, true);
  now.advance(10 * 60_000);
  rooms.cleanup();
  assert.ok(rooms.rooms.has(PUBLIC_ROOM_ID));
  assert.equal(rooms.setBots(PUBLIC_ROOM_ID, 1, false).error, 'not_allowed');
});

test('tạo phòng Public → có trong danh sách đúng tên, map, số người', async () => {
  const { rooms } = mk();
  const { roomId } = await rooms.create({ name: 'Bắn vui', mapId: 'lab', private: false, bots: true }, IP);
  let r = rooms.list().find((x) => x.id === roomId);
  assert.deepEqual({ name: r.name, mapId: r.mapId, humans: r.humans, private: r.private, botsEnabled: r.botsEnabled }, { name: 'Bắn vui', mapId: 'lab', humans: 0, private: false, botsEnabled: true });
  await join(rooms, roomId);
  r = rooms.list().find((x) => x.id === roomId);
  assert.equal(r.humans, 1);
});

test('phòng Private: danh sách ghi private, không có mật khẩu hay băm trong danh sách', async () => {
  const { rooms } = mk();
  const { roomId } = await rooms.create({ name: 'Hội anh em', mapId: 'lab', private: true, password: 'matkhau99', bots: false }, IP);
  const r = rooms.list().find((x) => x.id === roomId);
  assert.equal(r.private, true);
  const s = JSON.stringify(rooms.list());
  assert.ok(!/pass/i.test(s) && !s.includes('matkhau99') && !s.includes(rooms.rooms.get(roomId).passHash.split(':')[1]));
  assert.ok(!rooms.rooms.get(roomId).passHash.includes('matkhau99'), 'mật khẩu phải được băm');
});

test('join Private sai mật khẩu → wrong_password; đúng → vào được', async () => {
  const { rooms } = mk();
  const { roomId } = await rooms.create({ name: 'Test', mapId: 'lab', private: true, password: '1234' }, IP);
  assert.equal((await join(rooms, roomId, { password: '0000' })).error, 'wrong_password');
  assert.equal((await join(rooms, roomId)).error, 'wrong_password');
  const ok = await join(rooms, roomId, { password: '1234' });
  assert.ok(ok.player && !ok.error);
});

test('sai mật khẩu 6 lần/phút → bị tạm khóa; sau 1 phút thử lại được', async () => {
  const { now, rooms } = mk();
  const { roomId } = await rooms.create({ name: 'Test', mapId: 'lab', private: true, password: '1234' }, IP);
  for (let i = 0; i < 6; i++) assert.equal((await join(rooms, roomId, { password: 'sai' + i })).error, 'wrong_password');
  assert.equal((await join(rooms, roomId, { password: '1234' })).error, 'rate_limited');
  assert.ok((await join(rooms, roomId, { password: '1234', ip: '2.2.2.2' })).player, 'IP khác không bị khóa');
  now.advance(59_000);
  assert.equal((await join(rooms, roomId, { password: '1234' })).error, 'rate_limited');
  now.advance(1_000);
  assert.ok((await join(rooms, roomId, { password: '1234' })).player);
});

test('5 lần sai trong 1 phút chưa bị khóa; sai rải rác qua nhiều phút không bị khóa', async () => {
  const { now, rooms } = mk();
  const { roomId } = await rooms.create({ name: 'Test', mapId: 'lab', private: true, password: '1234' }, IP);
  for (let i = 0; i < 5; i++) await join(rooms, roomId, { password: 'x' });
  assert.ok((await join(rooms, roomId, { password: '1234' })).player);
  for (let i = 0; i < 10; i++) { now.advance(20_000); await join(rooms, roomId, { password: 'x' }); }
  assert.equal((await join(rooms, roomId, { password: 'x' })).error, 'wrong_password');
});

test('dữ liệu tạo phòng sai bị từ chối với lỗi rõ ràng', async () => {
  const { rooms } = mk();
  const cases = [
    [{ name: 'A', mapId: 'khong-co', private: false }, 'invalid_map'],
    [{ name: 'A', mapId: 'lab', private: true, password: '12' }, 'invalid_password'],
    [{ name: 'A', mapId: 'lab', private: true }, 'invalid_password'],
    [{ name: 'A', mapId: 'lab', private: true, password: 'x'.repeat(33) }, 'invalid_password'],
    [{ name: '', mapId: 'lab', private: false }, 'invalid_name'],
    [{ name: '   ', mapId: 'lab', private: false }, 'invalid_name'],
    [{ name: '<script>', mapId: 'lab', private: false }, 'invalid_name'],
    [{ name: 'x'.repeat(25), mapId: 'lab', private: false }, 'invalid_name'],
    [null, 'invalid_name'],
  ];
  for (const [body, code] of cases) {
    const r = await rooms.create(body, IP);
    assert.equal(r.error, code, JSON.stringify(body));
    assert.ok(r.message && r.message.length > 3);
  }
  assert.equal(rooms.rooms.size, 1);
});

test('phòng thứ 9 bị từ chối; IP tạo phòng thứ 3 bị từ chối', async () => {
  const { rooms } = mk();
  assert.ok((await rooms.create({ name: 'a1', mapId: 'lab' }, 'ip1')).roomId);
  assert.ok((await rooms.create({ name: 'a2', mapId: 'lab' }, 'ip1')).roomId);
  assert.equal((await rooms.create({ name: 'a3', mapId: 'lab' }, 'ip1')).error, 'ip_room_limit');
  for (let i = 0; i < 5; i++) assert.ok((await rooms.create({ name: 'r' + i, mapId: 'lab' }, 'ipx' + i)).roomId);
  assert.equal(rooms.rooms.size, 8);
  assert.equal((await rooms.create({ name: 'r9', mapId: 'lab' }, 'ip-moi')).error, 'too_many_rooms');
});

test('phòng người tạo không còn ai → bị xóa sau đúng 60 giây; có người vào lại trước 60 giây thì không bị xóa', async () => {
  const { now, rooms } = mk();
  const { roomId } = await rooms.create({ name: 'Tam', mapId: 'lab' }, IP);
  const a = await join(rooms, roomId);
  rooms.leave(roomId, a.player.id);
  now.advance(59_999); rooms.cleanup();
  assert.ok(rooms.rooms.has(roomId));
  now.advance(1); rooms.cleanup();
  assert.ok(!rooms.rooms.has(roomId));

  const { roomId: id2 } = await rooms.create({ name: 'Tam2', mapId: 'lab' }, IP);
  const b = await join(rooms, id2);
  rooms.leave(id2, b.player.id);
  now.advance(50_000);
  const c = await join(rooms, id2);
  now.advance(30_000); rooms.cleanup();
  assert.ok(rooms.rooms.has(id2));
  rooms.leave(id2, c.player.id);
  now.advance(59_000); rooms.cleanup();
  assert.ok(rooms.rooms.has(id2), 'đếm lại 60 giây từ lúc người cuối rời');
});

test('chủ phòng thoát → quyền chủ chuyển cho người vào sớm nhất còn lại', async () => {
  const { rooms } = mk();
  const { roomId } = await rooms.create({ name: 'Chu', mapId: 'lab' }, IP);
  const a = await join(rooms, roomId), b = await join(rooms, roomId), c = await join(rooms, roomId);
  const room = rooms.rooms.get(roomId);
  assert.equal(room.ownerId, a.player.id);
  assert.equal(rooms.setBots(roomId, b.player.id, false).error, 'not_owner');
  rooms.leave(roomId, a.player.id);
  assert.equal(room.ownerId, b.player.id);
  assert.ok(room.game.events.some((e) => e.type === 'owner' && e.id === b.player.id));
  rooms.leave(roomId, b.player.id);
  assert.equal(room.ownerId, c.player.id);
  assert.ok(rooms.setBots(roomId, c.player.id, false).ok);
  assert.equal(rooms.rooms.get(PUBLIC_ROOM_ID).ownerId, null);
});

test('tên <script> bị lọc; tên rỗng → PlayerNNN', async () => {
  const { rooms } = mk();
  const a = await join(rooms, PUBLIC_ROOM_ID, { name: '<script>alert(1)</script>' });
  assert.ok(!/[<>()/]/.test(a.player.name), a.player.name);
  for (const name of ['', '   ', '<>', undefined, null]) {
    const p = await join(rooms, PUBLIC_ROOM_ID, { name });
    assert.match(p.player.name, /^Player\d{3}$/);
  }
  const v = await join(rooms, PUBLIC_ROOM_ID, { name: 'Tuấn Anh' });
  assert.equal(v.player.name, 'Tuấn Anh');
});

test('phòng đầy 10 người thật → room_full', async () => {
  const { rooms } = mk();
  for (let i = 0; i < 10; i++) assert.ok((await join(rooms, PUBLIC_ROOM_ID)).player);
  assert.equal((await join(rooms, PUBLIC_ROOM_ID)).error, 'room_full');
  assert.equal(rooms.list().find((r) => r.id === PUBLIC_ROOM_ID).full, true);
  assert.equal((await join(rooms, 'khong-co')).error, 'room_not_found');
});
