import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../../server/game.js';
import { Rooms } from '../../server/rooms.js';
import { C } from '../../shared/constants.js';
import { WEAPONS } from '../../shared/weapons.js';
import { MAPS } from '../../shared/maps/index.js';
import { fakeClock } from '../helpers.js';

const DT = 1 / C.TICK_RATE, TPS = C.TICK_RATE, IP = '1.1.1.1';
const seeded = (seed = 7) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const sp = (team, x, z) => ({ x, y: 0, z, team });
// Sân trống hai phe, có 1 tường xuyên được và 1 khẩu súng.
const arena = () => ({ id: 'sg', mode: 'siege', boxes: [{ x: 10, y: 0, z: 0, w: 0.4, h: 3, d: 6, pierce: true }], bounds: { minX: -30, maxX: 30, minZ: -30, maxZ: 30 },
  spawns: [sp('civ', -20, -20), sp('civ', 0, -20), sp('civ', 20, -20), sp('sol', -20, 20), sp('sol', 0, 20), sp('sol', 20, 20)], items: [{ type: 'smg', x: 25, y: 0, z: 25 }] });

function setup(teams = ['civ', 'civ', 'sol', 'sol'], map = arena()) {
  const g = new Game({ map, rng: seeded() });
  const ps = teams.map((team, i) => g.addPlayer({ id: i + 1, name: 'P' + (i + 1), team, color: '#d9534f', character: 'worker' }));
  const tick = (n = 1) => { for (let i = 0; i < n; i++) g.step(DT); };
  const live = () => { tick(); for (const p of g.players.values()) p.protectUntil = 0; };
  const place = (p, x, z) => Object.assign(p.body, { x, y: 0, z, vy: 0, onGround: true });
  const give = (p, w) => { p.weapon = w; p.ammo = WEAPONS[w].ammo ?? 0; };
  let seq = 0;
  const fire = (p, over = {}) => { g.input(p.id, { seq: ++seq, move: [0, 0], yaw: p.yaw, pitch: -0.05, fire: true, ...over }); tick(); };
  const kill = (q, by) => g.damage(q, 999, by, 'pistol');
  return { g, ps, tick, live, place, give, fire, kill };
}
const yawTo = (p, q) => Math.atan2(-(q.body.x - p.body.x), -(q.body.z - p.body.z));

test('vào phòng: nhân vật theo phe, màu giữ nguyên; đầu ván đúng chỗ, 100 máu, cầm dao', () => {
  const { g, ps, live } = setup();
  live();
  assert.equal(g.siege.phase, 'live');
  for (const p of ps) {
    assert.equal(p.character, p.team === 'civ' ? 'civilian' : 'soldier');
    assert.equal(p.color, '#d9534f');
    assert.ok(g.map.spawns.some((s) => s.team === p.team && s.x === p.body.x && s.z === p.body.z));
    assert.deepEqual([p.hp, p.weapon, p.ammo], [100, 'knife', 0]);
  }
  assert.notDeepEqual([ps[0].body.x, ps[0].body.z], [ps[1].body.x, ps[1].body.z], 'không chồng chỗ');
});

test('map Dinh Thự: 10 người ra đúng khu của phe mình', () => {
  const { g, live } = setup(Array.from({ length: 10 }, (_, i) => (i % 2 ? 'sol' : 'civ')), MAPS.manor);
  live();
  for (const p of g.players.values()) assert.ok(p.team === 'civ' ? p.body.z < -8 : p.body.z > 26, `${p.team} ở z=${p.body.z}`);
});

test('chết không hồi sinh trong ván; người vào giữa ván chờ ván sau', () => {
  const { g, ps, live, tick, kill } = setup();
  live(); kill(ps[0], ps[2]);
  const late = g.addPlayer({ id: 9, name: 'Muon', team: 'sol' });
  assert.equal(late.alive, false); assert.equal(late.out, true);
  tick(TPS * 20);
  assert.equal(ps[0].alive, false); assert.equal(late.alive, false);
  kill(ps[1], ps[2]); tick(1 + (C.SIEGE.OVER_MS / 1000) * TPS);
  assert.ok([...g.players.values()].every((p) => p.alive && p.hp === 100));
  assert.equal(late.out, false);
});

test('diệt hết → phe kia +1; đúng 6 giây sau mở ván mới, đồ đặt lại, súng rơi mất', () => {
  const { g, ps, live, tick, kill, give } = setup();
  live(); give(ps[0], 'smg'); // đầu ván cầm dao: phải có súng mới rơi súng
  g.items.find((i) => i.type === 'smg').active = false; g.items[0].respawnAt = Infinity;
  kill(ps[0], ps[2]); tick(); assert.equal(g.siege.phase, 'live');
  assert.ok(g.items.some((i) => !i.fixed), 'súng rơi');
  kill(ps[1], ps[3]); tick();
  assert.deepEqual([g.siege.phase, g.siege.result], ['over', { winner: 'sol', reason: 'wipe' }]);
  assert.deepEqual(g.siege.score, { civ: 0, sol: 1 });
  kill(ps[2], ps[3]); assert.ok(ps[2].alive, 'hết ván thì không ai mất máu');
  const n = (C.SIEGE.OVER_MS / 1000) * TPS;
  tick(n - 1); assert.equal(g.siege.phase, 'over');
  tick(1); assert.equal(g.siege.phase, 'live'); assert.equal(g.siege.round, 2);
  assert.ok(g.items.every((i) => i.fixed && i.active));
  assert.equal(ps[2].kills, 1, 'điểm hạ giữ qua ván');
});

test('hai phe chết hết cùng tick → hòa, không cộng điểm', () => {
  const { g, ps, live, tick, kill } = setup(['civ', 'sol']);
  live(); kill(ps[0], ps[1]); ps[0].alive = true; kill(ps[1], ps[0]); ps[0].alive = false; tick();
  assert.deepEqual(g.siege.result, { winner: null, reason: 'draw' });
  assert.deepEqual(g.siege.score, { civ: 0, sol: 0 });
});

test('hết 240 giây → dân +1', () => {
  const { g, live, tick } = setup(['civ', 'sol']);
  live();
  tick((C.SIEGE.ROUND_MS / 1000) * TPS - 1); assert.equal(g.siege.phase, 'live');
  tick(1); assert.deepEqual(g.siege.result, { winner: 'civ', reason: 'time' });
  assert.deepEqual(g.siege.score, { civ: 1, sol: 0 });
});

test('dân chết hết đúng lúc hết giờ → lính thắng', () => {
  const { g, ps, live, tick, kill } = setup(['civ', 'sol']);
  live(); kill(ps[0], ps[1]); g.siege.until = g.time; tick();
  assert.deepEqual(g.siege.result, { winner: 'sol', reason: 'wipe' });
});

test('phe trống vì thoát → hủy ván, tỉ số giữ nguyên, chờ đối thủ', () => {
  const { g, ps, live, tick } = setup(['civ', 'civ', 'sol']);
  live(); g.siege.score.civ = 2; g.removePlayer(ps[2].id); tick();
  assert.equal(g.siege.phase, 'wait'); assert.deepEqual(g.siege.score, { civ: 2, sol: 0 });
  assert.ok(ps[0].alive);
  g.addPlayer({ id: 8, name: 'Moi', team: 'sol' }); tick();
  assert.equal(g.siege.phase, 'live'); assert.deepEqual(g.siege.score, { civ: 2, sol: 0 });
});

test('đạn, shotgun, dao không hại đồng đội; đạn qua đồng đội trúng địch phía sau', () => {
  for (const w of ['pistol', 'shotgun', 'knife']) {
    const s = setup(['civ', 'civ', 'sol']), [a, mate, foe] = s.ps;
    s.live();
    const gap = w === 'knife' ? 0.5 : 2;
    s.place(a, 0, 0); s.place(mate, 0, -gap); s.place(foe, 0, -gap * 2); s.give(a, w);
    s.fire(a, { yaw: yawTo(a, foe) });
    assert.equal(mate.hp, 100, w); assert.ok(foe.hp < 100, w + ' trúng địch phía sau');
  }
});

test('bắn xuyên, nới hitbox cảm ứng và tua độ trễ vẫn đúng ở map hai phe', () => {
  const pierceGun = Object.keys(WEAPONS).find((w) => WEAPONS[w].pierce);
  let s = setup(['civ', 'sol']), [a, b] = s.ps;
  s.live(); s.place(a, 6, 0); s.place(b, 14, 0); s.give(a, pierceGun);
  s.fire(a, { yaw: yawTo(a, b) });
  assert.ok(b.hp < 100, 'xuyên tường mỏng');
  const off = C.PLAYER_RADIUS * ((1 + C.TOUCH_HIT_MULT) / 2); // ngoài hộp thường, trong hộp nới
  for (const touch of [false, true]) {
    s = setup(['civ', 'sol']); [a, b] = s.ps; s.live(); s.place(a, 0, 5); s.place(b, off, -5); s.give(a, 'pistol');
    const t = s.g.trace(a, [0, 1, 5], [0, 0, -1], 50, null, false, touch);
    assert.equal(!!t.target, touch);
  }
  s = setup(['civ', 'sol']); [a, b] = s.ps; s.live(); s.place(a, 0, 5); s.place(b, 0, -5); s.tick(2);
  const view = s.g.tick; s.place(b, 5, -5); s.tick(2); s.give(a, 'pistol');
  s.fire(a, { yaw: 0, view });
  assert.ok(b.hp < 100, 'bắn vào chỗ đã thấy');
});

// ---- Phòng ----
const mk = () => new Rooms({ now: fakeClock(), rng: seeded() });
const room = async (rooms, body = {}) => rooms.rooms.get((await rooms.create({ name: 'Dinh', mapId: 'manor', ...body }, IP)).roomId);
const join = (rooms, r, extra = {}) => rooms.join(r.id, { name: 'A', ip: IP, conn: null, ...extra });
const count = (r) => { const o = { civ: 0, sol: 0 }; for (const p of r.game.players.values()) o[p.team]++; return o; };

test('phe thứ 6 bị từ chối team_full; phe lạ / thiếu thì tự xếp vào phe ít người thật hơn', async () => {
  const rooms = mk(), r = await room(rooms);
  for (let i = 0; i < 5; i++) assert.ok((await join(rooms, r, { team: 'sol' })).player);
  assert.deepEqual(await join(rooms, r, { team: 'sol' }), { error: 'team_full' });
  assert.deepEqual(rooms.info(r).teams, { civ: 0, sol: 5 });
  for (const team of [undefined, 'xyz', null, { a: 1 }, 5]) assert.equal((await join(rooms, r, { team })).player.team, 'civ');
  assert.deepEqual(await join(rooms, r, { team: 'civ' }), { error: 'room_full' });
});

test('tự xếp: bằng nhau thì dân, rồi lính', async () => {
  const rooms = mk(), r = await room(rooms);
  const got = []; for (let i = 0; i < 4; i++) got.push((await join(rooms, r)).player.team);
  assert.deepEqual(got, ['civ', 'sol', 'civ', 'sol']);
});

test('chia bot: tự động, số cố định, tắt; 1–10 người; không phe nào quá 5', async () => {
  for (const cfg of [{}, { botCount: 1 }, { botCount: 4 }, { botCount: 9 }, { bots: false }]) for (const pick of [() => undefined, (i) => (i < 5 ? 'civ' : 'sol')]) {
    const rooms = mk(), r = await room(rooms, cfg);
    for (let n = 1; n <= 10; n++) {
      await join(rooms, r, { team: pick(n - 1) });
      const c = count(r), want = cfg.bots === false ? 0 : Math.min(cfg.botCount ?? 10, 10 - n);
      assert.equal(r.bots.size, want, JSON.stringify({ cfg, n }));
      assert.ok(c.civ <= 5 && c.sol <= 5, JSON.stringify({ cfg, n, c }));
      if (!cfg.botCount && cfg.bots !== false) assert.deepEqual(c, { civ: 5, sol: 5 });
    }
  }
});

test('người vào thay đúng một bot cùng phe, ưu tiên bot đã chết', async () => {
  const rooms = mk(), r = await room(rooms);
  await join(rooms, r, { team: 'civ' }); rooms.tick(DT);
  const sol = [...r.game.players.values()].filter((p) => p.team === 'sol'), civ = [...r.game.players.values()].filter((p) => p.team === 'civ').map((p) => p.id);
  Object.assign(sol[3], { alive: false, hp: 0 });
  await join(rooms, r, { team: 'sol' });
  assert.equal(r.game.players.has(sol[3].id), false);
  for (const p of sol) if (p !== sol[3]) assert.ok(r.game.players.has(p.id));
  for (const id of civ) assert.ok(r.game.players.has(id));
});

test('lab: không có ván, không phe; gói trạng thái và phòng đúng các khóa như v7', async () => {
  const rooms = mk(), r = rooms.rooms.get('public');
  const { player } = await join(rooms, r, { team: 'sol', character: 'worker' });
  assert.equal(player.team, undefined); assert.equal(player.character, 'worker'); assert.equal(player.weapon, 'knife');
  const s = r.game.snapshot();
  assert.deepEqual(Object.keys(s), ['tick', 'players', 'items', 'events']);
  assert.ok(!('team' in s.players[0]) && !('out' in s.players[0]));
  assert.equal(rooms.info(r).teams, undefined);
});
