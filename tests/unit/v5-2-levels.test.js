import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Rooms, PUBLIC_ROOM_ID } from '../../server/rooms.js';
import { Game } from '../../server/game.js';
import { Bot } from '../../server/bot.js';
import { C } from '../../shared/constants.js';
import { WEAPONS, isGun, maxAmmo } from '../../shared/weapons.js';
import { MAPS } from '../../shared/maps/index.js';
import { collides, rayWorld } from '../../shared/physics.js';
import { fakeClock } from '../helpers.js';

const IP = '1.1.1.1';
const DT = 1 / C.TICK_RATE;
const LEVELS = ['easy', 'normal', 'hard'];
const seeded = (seed = 7) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const mkRoom = async (botLevel, extra = {}) => {
  const rooms = new Rooms({ now: fakeClock(), rng: seeded(3) });
  const { roomId, error } = await rooms.create({ name: 'Cap do', mapId: 'lab', private: false, bots: true, botLevel, ...extra }, IP);
  assert.ok(!error, error);
  return { rooms, roomId, room: rooms.rooms.get(roomId), owner: await rooms.join(roomId, { name: 'Chu', ip: IP, conn: null }) };
};
const visible = (g, from, to) => {
  const o = [from.body.x, from.body.y + C.EYE_HEIGHT, from.body.z];
  return [1.2, C.EYE_HEIGHT].some((h) => {
    const d = [to.body.x - o[0], to.body.y + h - o[1], to.body.z - o[2]], dist = Math.hypot(...d);
    return rayWorld(g.map, o, d.map((v) => v / dist), dist) >= dist - 0.05;
  });
};
// Một bot cấp `level` trong trận riêng + 1 người (id 2) do test điều khiển.
function solo(level, seed = 11) {
  const g = new Game({ map: MAPS.lab, rng: seeded(seed) });
  const p = g.addPlayer({ id: 1, name: '[BOT] Test', bot: true }), h = g.addPlayer({ id: 2, name: 'Nguoi' });
  const bot = new Bot(g, 1, () => level);
  p.protectUntil = 0; h.protectUntil = 0;
  const tick = () => { const m = bot.think(); if (m) g.input(1, m); g.step(DT); };
  return { g, p, h, bot, tick };
}

test('BOT_LEVELS có đủ 3 cấp và đủ mọi thông số ở mục 3 plan v5', () => {
  const keys = ['reactMs', 'aimErrorDeg', 'turnDegPerSec', 'viewRange', 'moveAimErrorDeg', 'coverChance', 'dodgeChance', 'gunPriority', 'lowHp', 'jumpCrates', 'stars', 'name'];
  assert.deepEqual(Object.keys(C.BOT_LEVELS).sort(), [...LEVELS].sort());
  for (const l of LEVELS) for (const k of keys) assert.ok(C.BOT_LEVELS[l][k] !== undefined, `${l}.${k}`);
  const [e, n, h] = LEVELS.map((l) => C.BOT_LEVELS[l]);
  assert.deepEqual([e.viewRange, n.viewRange, h.viewRange], [25, 40, 60]);
  assert.deepEqual([e.lowHp, n.lowHp, h.lowHp], [20, 35, 50]);
  assert.deepEqual([e.jumpCrates, n.jumpCrates, h.jumpCrates], [false, true, true]);
  assert.deepEqual([e.stars, n.stars, h.stars], [1, 2, 3]);
  assert.ok(e.turnDegPerSec < n.turnDegPerSec && n.turnDegPerSec < h.turnDegPerSec, 'xoay: chậm < vừa < nhanh');
  assert.ok(e.coverChance === 0 && n.coverChance > 0 && h.coverChance > n.coverChance, 'nấp: không / đôi khi / thường xuyên');
  assert.ok(e.dodgeChance === 0 && n.dodgeChance > 0 && h.dodgeChance > n.dodgeChance, 'né: không / đôi khi / thường xuyên');
  assert.deepEqual([e.gunPriority, n.gunPriority, h.gunPriority], [0, 1, 2]);
});

test('mọi cấp: phản xạ ≥ 150ms, sai số ngắm > 0 (không aimbot)', () => {
  for (const l of LEVELS) {
    const L = C.BOT_LEVELS[l];
    assert.ok(L.reactMs[0] >= 150 && L.reactMs[1] >= L.reactMs[0], `${l} phản xạ ${L.reactMs}`);
    assert.ok(L.aimErrorDeg > 0 && L.moveAimErrorDeg >= 0, `${l} sai số ${L.aimErrorDeg}`);
  }
  // đo thật: thời gian từ lúc địch hiện ra trước mặt đến phát bắn đầu tiên
  for (const l of LEVELS) for (const seed of [1, 2, 3, 4, 5]) {
    const { g, p, h, tick } = solo(l, seed);
    Object.assign(p.body, { x: 0, y: 0, z: 0 }); Object.assign(h.body, { x: 0, y: 0, z: -6 }); // người hiện ra ngay trước mặt
    p.yaw = 0; p.weapon = 'pistol'; p.ammo = 17;
    const t0 = g.time;
    let first = null;
    for (let i = 0; i < 3 * C.TICK_RATE && first == null; i++) { tick(); if (g.events.some((e) => e.type === 'shot' && e.id === 1)) first = g.time - t0; g.flushEvents(); }
    assert.ok(first != null && first >= 150, `${l} seed ${seed}: bắn sau ${first}ms`);
  }
});

test('mọi cấp: không bắn khi địch sau tường; không thấy địch ngoài tầm nhìn hoặc sau lưng', () => {
  for (const l of LEVELS) {
    { // tường kho lớn ở z = -10 che giữa bot (-6,-6) và người (-6,-14)
      const { g, p, h, tick } = solo(l);
      Object.assign(p.body, { x: -6, y: 0, z: -6 }); Object.assign(h.body, { x: -6, y: 0, z: -14 });
      p.yaw = 0; p.weapon = 'pistol'; p.ammo = 17;
      assert.equal(visible(g, p, h), false);
      for (let i = 0; i < 5 * C.TICK_RATE; i++) {
        tick();
        for (const e of g.events) if (e.type === 'shot' && e.id === 1) assert.ok(visible(g, p, h), `${l}: bắn khi không thấy người (tick ${i})`);
        g.flushEvents();
      }
    }
    { // hành lang z = -37, nhìn thẳng không vật cản: người ở 30m Dễ (25m) không thấy; ở 50m chỉ Khó (60m) thấy
      const { g, p, h, bot } = solo(l);
      Object.assign(p.body, { x: -30, y: 0, z: -37 }); Object.assign(h.body, { x: 0, y: 0, z: -37 });
      p.yaw = -Math.PI / 2; // nhìn về +x
      assert.equal(visible(g, p, h), true);
      assert.equal(!!bot.findTarget(p), l !== 'easy', `${l}: 30m`);
      h.body.x = 20;
      assert.equal(visible(g, p, h), true);
      assert.equal(!!bot.findTarget(p), l === 'hard', `${l}: 50m`);
      h.body.x = -30 + C.BOT_LEVELS[l].viewRange - 2;
      assert.ok(bot.findTarget(p), `${l}: trong tầm ${C.BOT_LEVELS[l].viewRange - 2}m`);
      p.yaw = Math.PI / 2; // quay lưng lại
      assert.equal(bot.findTarget(p), null, `${l}: địch sau lưng`);
    }
  }
});

// Trận giả lập 60 giây: 1 người đứng yên + 9 bot cấp `level`, kiểm luật như người chơi.
async function rules(level, seconds = 60) {
  const { rooms, room } = await mkRoom(level);
  const g = room.game, log = { violations: [], kills: [], gunPick: false };
  const last = new Map(), lastShot = new Map();
  for (let i = 0; i < seconds * C.TICK_RATE; i++) {
    rooms.tick(DT);
    const respawned = new Set(g.events.filter((e) => e.type === 'respawn').map((e) => e.id));
    for (const e of g.events) {
      if (e.type === 'kill') log.kills.push(e);
      if (e.type === 'pickup' && g.players.get(e.id)?.bot && isGun(e.item ?? e.weapon ?? g.players.get(e.id).weapon)) log.gunPick = true;
      if (e.type === 'shot' && g.players.get(e.id)?.bot) {
        const prev = lastShot.get(e.id);
        if (prev && prev.time !== g.time && g.time - prev.time < WEAPONS[prev.weapon].fireMs - 1) log.violations.push(`bắn nhanh: ${e.id} ${e.weapon} ${g.time - prev.time}ms`);
        lastShot.set(e.id, { time: g.time, weapon: e.weapon });
      }
    }
    g.flushEvents();
    for (const p of g.players.values()) {
      if (!p.bot) continue;
      const b = p.body, prev = last.get(p.id);
      if (isGun(p.weapon)) log.gunPick = true;
      if (typeof p.weapon !== 'string' || !WEAPONS[p.weapon]) log.violations.push(`vũ khí lạ: ${p.weapon}`);
      if (collides(g.map, b.x, b.y, b.z)) log.violations.push(`xuyên tường: ${p.id}`);
      if (prev && p.alive && prev.alive && !respawned.has(p.id) && Math.hypot(b.x - prev.x, b.z - prev.z) > C.RUN_SPEED * DT * C.INPUT_BURST + 1e-6) log.violations.push(`quá tốc độ: ${p.id}`);
      last.set(p.id, { x: b.x, z: b.z, alive: p.alive });
    }
  }
  return log;
}

test('mọi cấp đi qua đúng đường input: 1 vũ khí, không quá tốc độ, không bắn nhanh hơn cho phép, không xuyên tường', async () => {
  for (const l of LEVELS) assert.deepEqual((await rules(l)).violations.slice(0, 5), [], l);
});

test('Dễ vẫn biết chơi: trong 3 phút nhặt được súng và có hạ gục', async () => {
  const log = await rules('easy', 180);
  assert.ok(log.gunPick, 'bot Dễ phải nhặt được súng');
  assert.ok(log.kills.some((k) => k.killerBot), `bot Dễ phải có hạ gục (${log.kills.length})`);
});

test('đổi cấp độ giữa trận → mọi bot dùng thông số mới trong ≤ 1 giây', async () => {
  const { rooms, room, roomId, owner } = await mkRoom('easy');
  for (let i = 0; i < 30; i++) rooms.tick(DT);
  assert.ok([...room.bots.values()].every((b) => b.level === 'easy'));
  assert.deepEqual(rooms.setRoomSettings(roomId, owner.player.id, { botLevel: 'hard' }), { ok: true });
  assert.ok(room.game.events.some((e) => e.type === 'bots' && e.botLevel === 'hard'), 'sự kiện bots kèm cấp độ');
  for (let i = 0; i < C.TICK_RATE; i++) rooms.tick(DT);
  for (const b of room.bots.values()) assert.equal(b.used, 'hard', `bot ${b.id} vẫn dùng ${b.used}`);
});

test('botLevel không hợp lệ → bị từ chối; người không phải chủ phòng / Phòng chung → bị từ chối', async () => {
  const rooms = new Rooms({ now: fakeClock(), rng: seeded() });
  for (const v of ['Khó', 'HARD', 1, null, '', 'nightmare']) {
    assert.equal((await rooms.create({ name: 'X', mapId: 'lab', private: false, botLevel: v }, IP)).error, 'invalid_bot_level', JSON.stringify(v));
  }
  const { roomId } = await rooms.create({ name: 'X', mapId: 'lab', private: false }, IP);
  assert.equal(rooms.rooms.get(roomId).botLevel, 'normal', 'mặc định Thường');
  const owner = await rooms.join(roomId, { name: 'A', ip: IP, conn: null });
  const other = await rooms.join(roomId, { name: 'B', ip: IP, conn: null });
  assert.equal(rooms.setRoomSettings(roomId, owner.player.id, { botLevel: 'x', botCount: 3 }).error, 'invalid_bot_level');
  assert.equal(rooms.rooms.get(roomId).botCount, 'auto', 'gói sai thì không đổi trường nào');
  assert.equal(rooms.setRoomSettings(roomId, other.player.id, { botLevel: 'hard' }).error, 'not_owner');
  assert.equal(rooms.rooms.get(roomId).botLevel, 'normal');
  const p = await rooms.join(PUBLIC_ROOM_ID, { name: 'C', ip: IP, conn: null });
  assert.equal(rooms.setRoomSettings(PUBLIC_ROOM_ID, p.player.id, { botLevel: 'easy' }).error, 'not_allowed');
  assert.equal(rooms.rooms.get(PUBLIC_ROOM_ID).botLevel, 'normal');
});

// ---- Cân bằng: đấu 1-đấu-1 bằng giả lập, seed cố định, cùng súng trường ----
const DUEL_Z = [-6, -3, 0];
export function duel(la, lb, seed, weapon = 'rifle') {
  const rng = seeded(seed * 7919 + 1);
  const g = new Game({ map: MAPS.lab, rng });
  const a = g.addPlayer({ id: 1, name: 'A', bot: true }), b = g.addPlayer({ id: 2, name: 'B', bot: true });
  const bots = [new Bot(g, 1, () => la), new Bot(g, 2, () => lb)];
  const z = DUEL_Z[seed % 3], flip = seed % 2; // đổi bên mỗi trận
  const [pa, pb] = flip ? [b, a] : [a, b];
  Object.assign(pa.body, { x: 13, y: 0, z }); Object.assign(pb.body, { x: 28, y: 0, z });
  // hướng nhìn lệch ngẫu nhiên tới 60° so với hướng về phía đối thủ (cả hai cùng phải xoay)
  pa.yaw = -Math.PI / 2 + (rng() - 0.5) * (Math.PI / 1.5); pb.yaw = Math.PI / 2 + (rng() - 0.5) * (Math.PI / 1.5);
  for (const p of [a, b]) { p.weapon = weapon; p.ammo = maxAmmo(weapon); p.protectUntil = 0; }
  const order = seed % 4 < 2 ? [0, 1] : [1, 0];
  for (let i = 0; i < 30 * C.TICK_RATE; i++) {
    for (const k of order) { const m = bots[k].think(); if (m) g.input(bots[k].id, m); }
    g.step(DT);
    g.flushEvents();
    if (!a.alive || !b.alive) return a.alive ? 'a' : b.alive ? 'b' : 'draw';
  }
  return 'draw';
}
export function series(la, lb, n = 500) {
  const r = { a: 0, b: 0, draw: 0 };
  for (let s = 1; s <= n; s++) r[duel(la, lb, s)]++;
  return { ...r, rate: r.a / n }; // hòa (hết 30 giây) tính là không thắng
}
// Bot Khó bắn người chạy ngang (đổi hướng mỗi 0.8 giây) cách 20m trong hành lang.
export function strafeAccuracy(level = 'hard', seconds = 30) {
  let shots = 0, hits = 0;
  for (const seed of [1, 2, 3]) {
    const { g, p, h, tick } = solo(level, seed);
    Object.assign(p.body, { x: -30, y: 0, z: -37 }); Object.assign(h.body, { x: -10, y: 0, z: -37 });
    p.yaw = -Math.PI / 2; p.weapon = 'rifle'; p.ammo = maxAmmo('rifle');
    h.yaw = Math.PI / 2; // nhìn về phía bot: đi ngang = dọc trục z
    let seq = 0;
    for (let i = 0; i < seconds * C.TICK_RATE; i++) {
      h.hp = C.MAX_HP; // người không chết, chỉ đếm trúng
      p.ammo = maxAmmo('rifle');
      const dir = Math.floor(i / (0.8 * C.TICK_RATE)) % 2 ? 1 : -1;
      g.input(2, { seq: ++seq, move: [dir, 0], yaw: Math.PI / 2, pitch: 0 });
      tick();
      for (const e of g.events) { if (e.type === 'shot' && e.id === 1) shots++; if (e.type === 'hit' && e.by === 1 && e.id === 2) hits++; }
      g.flushEvents();
    }
  }
  return { shots, hits, rate: hits / shots };
}

test('cân bằng (500 trận mỗi cặp, súng trường): Khó thắng Thường ≥ 65%, Thường thắng Dễ ≥ 65%; Khó trúng người chạy ngang 20m ≤ 60%', (t) => {
  const hn = series('hard', 'normal'), ne = series('normal', 'easy'), he = series('hard', 'easy');
  const acc = strafeAccuracy('hard'), accN = strafeAccuracy('normal'), accE = strafeAccuracy('easy');
  const pct = (x) => (x * 100).toFixed(1) + '%';
  t.diagnostic(`Khó–Thường ${hn.a}/${hn.b}/${hn.draw} (thắng/thua/hòa) → ${pct(hn.rate)}`);
  t.diagnostic(`Thường–Dễ ${ne.a}/${ne.b}/${ne.draw} → ${pct(ne.rate)}`);
  t.diagnostic(`Khó–Dễ ${he.a}/${he.b}/${he.draw} → ${pct(he.rate)}`);
  t.diagnostic(`Trúng người chạy ngang 20m: Khó ${acc.hits}/${acc.shots} = ${pct(acc.rate)}, Thường ${pct(accN.rate)}, Dễ ${pct(accE.rate)}`);
  assert.ok(hn.rate >= 0.65, `Khó thắng Thường ${pct(hn.rate)}`);
  assert.ok(ne.rate >= 0.65, `Thường thắng Dễ ${pct(ne.rate)}`);
  assert.ok(acc.shots > 50, `bot Khó phải bắn (${acc.shots} phát)`);
  assert.ok(acc.rate <= 0.6, `Khó trúng ${pct(acc.rate)}`);
});
