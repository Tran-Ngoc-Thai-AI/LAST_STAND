import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Rooms, PUBLIC_ROOM_ID } from '../../server/rooms.js';
import { C } from '../../shared/constants.js';
import { fakeClock } from '../helpers.js';

const IP = '1.1.1.1';
const DT = 1 / C.TICK_RATE;
const seeded = (seed = 7) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const mk = () => new Rooms({ now: fakeClock(), rng: seeded() });
const join = (rooms, id, name = 'A') => rooms.join(id, { name, ip: IP, conn: null });
const count = (rooms, id) => { const ps = [...rooms.rooms.get(id).game.players.values()]; return { humans: ps.filter((p) => !p.bot).length, bots: ps.filter((p) => p.bot).length }; };
const room = async (rooms, body = {}) => (await rooms.create({ name: 'Ban be', mapId: 'lab', private: false, bots: true, ...body }, IP)).roomId;

test('Tự động: 1, 3, 9, 10 người → 9, 7, 1, 0 bot (luật v1)', async () => {
  for (const [n, want] of [[1, 9], [3, 7], [9, 1], [10, 0]]) {
    const rooms = mk(), id = await room(rooms);
    assert.equal(rooms.rooms.get(id).botCount, 'auto', 'mặc định Tự động');
    for (let i = 0; i < n; i++) await join(rooms, id);
    assert.deepEqual(count(rooms, id), { humans: n, bots: want }, `${n} người`);
  }
});

test('chọn 6 bot: 1, 4, 5, 8, 10 người → 6, 6, 5, 2, 0 bot; tổng không bao giờ vượt 10', async () => {
  const rooms = mk(), id = await room(rooms, { botCount: 6 });
  const seen = {};
  for (let n = 1; n <= 10; n++) {
    await join(rooms, id);
    const c = count(rooms, id);
    assert.ok(c.humans + c.bots <= C.ROOM_SIZE, `${n} người: tổng ${c.humans + c.bots}`);
    seen[n] = c.bots;
  }
  assert.deepEqual([seen[1], seen[4], seen[5], seen[8], seen[10]], [6, 6, 5, 2, 0]);
});

test('chọn 6 bot, 5 người → 5 bot; 1 người thoát → lên 6 bot ngay', async () => {
  const rooms = mk(), id = await room(rooms, { botCount: 6 });
  const ps = [];
  for (let i = 0; i < 5; i++) ps.push(await join(rooms, id));
  assert.equal(count(rooms, id).bots, 5);
  rooms.leave(id, ps[3].player.id);
  assert.deepEqual(count(rooms, id), { humans: 4, bots: 6 });
});

test('đổi 6 → 2 giữa trận: còn 2 bot trong 1 tick, súng bot bị bớt rơi xuống đất; đổi lên 8 → đủ 8', async () => {
  const rooms = mk(), id = await room(rooms, { botCount: 6 });
  const owner = await join(rooms, id);
  const g = rooms.rooms.get(id).game;
  for (let i = 0; i < 5; i++) rooms.tick(DT);
  for (const p of g.players.values()) if (p.bot) { p.weapon = 'smg'; p.ammo = 21; }
  const before = g.items.filter((it) => !it.fixed && it.type === 'smg').length;
  const t0 = g.tick;
  assert.deepEqual(rooms.setRoomSettings(id, owner.player.id, { botCount: 2 }), { ok: true });
  assert.equal(g.tick, t0, 'không cần chờ tick');
  assert.equal(count(rooms, id).bots, 2);
  assert.equal(g.items.filter((it) => !it.fixed && it.type === 'smg' && it.ammo === 21).length - before, 4, '4 khẩu súng của bot bị bớt rơi xuống');
  assert.ok(g.events.some((e) => e.type === 'bots' && e.enabled && e.botCount === 2), 'sự kiện bots kèm cài đặt mới');
  rooms.setRoomSettings(id, owner.player.id, { botCount: 8 });
  assert.equal(count(rooms, id).bots, 8);
  for (let i = 0; i < 3; i++) await join(rooms, id); // 4 người → còn chỗ 6
  assert.deepEqual(count(rooms, id), { humans: 4, bots: 6 });
});

test('botCount không hợp lệ (0, 10, -1, "abc", 3.5, "6", null) → bị từ chối, không đổi gì', async () => {
  const rooms = mk();
  for (const v of [0, 10, -1, 'abc', 3.5, '6', null, true]) {
    assert.equal((await rooms.create({ name: 'X', mapId: 'lab', private: false, botCount: v }, '9.9.9.' + rooms.rooms.size)).error, 'invalid_bot_count', `tạo phòng ${JSON.stringify(v)}`);
  }
  const id = await room(rooms, { botCount: 3 });
  const owner = await join(rooms, id);
  for (const v of [0, 10, -1, 'abc', 3.5]) {
    assert.equal(rooms.setRoomSettings(id, owner.player.id, { botCount: v, botsEnabled: false }).error, 'invalid_bot_count', JSON.stringify(v));
  }
  assert.equal(rooms.rooms.get(id).botsEnabled, true, 'gói sai thì không đổi trường nào');
  assert.equal(count(rooms, id).bots, 3);
  for (const v of ['auto', 1, 9]) assert.deepEqual(rooms.setRoomSettings(id, owner.player.id, { botCount: v }), { ok: true });
});

test('người không phải chủ phòng đổi số bot → not_owner; Phòng chung → not_allowed', async () => {
  const rooms = mk(), id = await room(rooms, { botCount: 4 });
  await join(rooms, id);
  const other = await join(rooms, id, 'B');
  assert.equal(rooms.setRoomSettings(id, other.player.id, { botCount: 1 }).error, 'not_owner');
  assert.equal(count(rooms, id).bots, 4);
  const p = await join(rooms, PUBLIC_ROOM_ID);
  assert.equal(rooms.setRoomSettings(PUBLIC_ROOM_ID, p.player.id, { botCount: 2 }).error, 'not_allowed');
  assert.equal(rooms.rooms.get(PUBLIC_ROOM_ID).botCount, 'auto');
  assert.equal(count(rooms, PUBLIC_ROOM_ID).bots, 9);
});

test('tắt bot → 0 bot bất kể botCount; bật lại → đúng botCount', async () => {
  const rooms = mk(), id = await room(rooms, { botCount: 5 });
  const owner = await join(rooms, id);
  assert.equal(count(rooms, id).bots, 5);
  rooms.setRoomSettings(id, owner.player.id, { botsEnabled: false });
  assert.equal(count(rooms, id).bots, 0);
  rooms.setRoomSettings(id, owner.player.id, { botCount: 7 }); // đổi số khi đang tắt: vẫn 0
  assert.equal(count(rooms, id).bots, 0);
  rooms.setRoomSettings(id, owner.player.id, { botsEnabled: true });
  assert.equal(count(rooms, id).bots, 7);
  const off = await room(rooms, { bots: false, botCount: 3 });
  await join(rooms, off);
  assert.equal(count(rooms, off).bots, 0);
});
