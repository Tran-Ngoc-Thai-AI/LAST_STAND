import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../../server/game.js';
import { C } from '../../shared/constants.js';
import { MAPS } from '../../shared/maps/index.js';
import { buildNav, findPath, nearestNode } from '../../shared/nav.js';

const DT = 1 / C.TICK_RATE, TPS = C.TICK_RATE, map = MAPS.manor, S = C.SIEGE, [SA, SB] = map.bombSites, [HA, HB] = map.hostages;
const seeded = (seed = 7) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

function setup(teams = ['civ', 'sol', 'sol']) {
  const g = new Game({ map, rng: seeded(), testMode: true });
  const ps = teams.map((team, i) => g.addPlayer({ id: i + 1, name: 'P' + (i + 1), team }));
  g.step(DT);
  for (const p of ps) p.protectUntil = 0;
  const held = new Map();
  let seq = 0;
  const hold = (p, o) => (o ? held.set(p, o) : held.delete(p));
  const tick = (n = 1) => { for (let i = 0; i < n; i++) { for (const [p, o] of held) g.input(p.id, { seq: ++seq, move: [0, 0], yaw: p.yaw, pitch: 0, ...o }); g.step(DT); } };
  const put = (p, o, dx = 0, dz = 0) => Object.assign(p.body, { x: o.x + dx, y: o.y, z: o.z + dz, vy: 0, onGround: true });
  // đi tới một điểm bằng input như người chơi
  const walk = (p, x, z, o = {}) => {
    for (let i = 0; i < 12 * TPS; i++) {
      if (Math.hypot(x - p.body.x, z - p.body.z) < 0.35) { hold(p, null); return true; }
      hold(p, { move: [0, 1], yaw: Math.atan2(-(x - p.body.x), -(z - p.body.z)), crouch: p.body.crouch, ...o });
      tick();
    }
    hold(p, null); return false;
  };
  const route = (p, to) => {
    const nav = buildNav(map), path = findPath(nav, nearestNode(nav, p.body), nearestNode(nav, to), true);
    for (const n of path) assert.ok(walk(p, nav.nodes[n].x, nav.nodes[n].z), `kẹt tại ${JSON.stringify(p.body)}`);
  };
  const kill = (q) => g.damage(q, 999, [...g.players.values()].find((o) => o.team !== q.team), 'pistol');
  return { g, s: g.siege, ps, hold, tick, put, walk, route, kill };
}
const E = { use: true };

test('chỉ lính dẫn được con tin, đúng tầm, không qua tường; một lính dẫn cả hai', () => {
  const { s, ps: [civ, sol], hold, tick, put } = setup();
  put(civ, HA, 1); hold(civ, E); tick(5); assert.equal(s.hostages[0].by, null, 'dân không dẫn được');
  hold(civ, null);
  put(sol, HA, S.USE_RANGE + 0.3); hold(sol, E); tick(); assert.equal(s.hostages[0].by, null, 'quá tầm');
  put(sol, HA, 1.2); tick(); assert.equal(s.hostages[0].by, sol.id);
  s.hostages[1].body.x = sol.body.x + 1; s.hostages[1].body.y = sol.body.y; s.hostages[1].body.z = sol.body.z; tick();
  assert.equal(s.hostages[1].by, sol.id);
});

test('con tin sau tường thì không dẫn được', () => {
  const { s, ps: [, sol], hold, tick, put } = setup();
  Object.assign(s.hostages[0].body, { x: 12, y: 3, z: -8.8 - 0.4 }); // trong nhà, sát tường nam
  put(sol, { x: 12, y: 3, z: -7.2 }); sol.body.x = 15; s.hostages[0].body.x = 15; hold(sol, E); tick();
  assert.equal(s.hostages[0].by, null);
});

test('con tin nào cũng theo qua cầu thang, hầm về khu cứu hộ; cứu 1 con tin là lính +1', () => {
  const zone = { x: 0, y: 3, z: 33 };
  for (const [i, h] of [HA, HB].entries()) {
    const { s, g, ps: [, sol], hold, tick, put, route } = setup();
    g.siege.until = Infinity;
    put(sol, h, 1); hold(sol, E); tick(); hold(sol, null);
    assert.equal(s.hostages[i].by, sol.id);
    route(sol, zone); tick(TPS * 3);
    assert.equal(s.hostages[i].safe, true, `con tin ${i}: ${JSON.stringify(s.hostages[i].body)}`);
    assert.equal(s.hostages[1 - i].safe, false);
    assert.deepEqual([s.phase, s.result, s.score.sol], ['over', { winner: 'sol', reason: 'rescue' }, 1]);
  }
});

test('dẫn cùng lúc hai con tin về', () => {
  const { s, g, ps: [, sol], hold, tick, put, route } = setup();
  g.siege.until = Infinity;
  put(sol, HA, 1); hold(sol, E); tick(); hold(sol, null);
  route(sol, HB); hold(sol, E); tick(2); hold(sol, null);
  assert.deepEqual(s.hostages.map((h) => h.by), [sol.id, sol.id]);
  route(sol, { x: 0, y: 3, z: 33 }); tick(TPS * 4);
  assert.equal(s.result?.reason, 'rescue', JSON.stringify(s.hostages.map((h) => h.body)));
});

test('con tin chui theo qua lỗ chui tường nhà', () => {
  const { s, ps: [, sol], hold, tick, put, walk } = setup();
  Object.assign(s.hostages[0].body, { x: -16, y: 3, z: -14 });
  put(sol, { x: -17, y: 3, z: -14 }); hold(sol, E); tick(); hold(sol, null);
  assert.equal(s.hostages[0].by, sol.id);
  hold(sol, { crouch: true }); tick(10);
  assert.ok(walk(sol, -24, -14, { crouch: true })); assert.ok(walk(sol, -24, -8, { crouch: false })); tick(TPS * 3);
  assert.ok(s.hostages[0].body.x < -20.5, JSON.stringify(s.hostages[0].body));
});

test('người dẫn chết / xa hơn 15 m / thoát → con tin đứng lại, lính khác dẫn tiếp được', () => {
  for (const how of ['chết', 'xa', 'thoát']) {
    const { s, g, ps: [, a, b], hold, tick, put, kill } = setup();
    put(a, HA, 1); hold(a, E); tick(); hold(a, null); assert.equal(s.hostages[0].by, a.id);
    if (how === 'chết') kill(a); else if (how === 'xa') put(a, { x: 0, y: 3, z: 30 }); else g.removePlayer(a.id);
    tick(); assert.equal(s.hostages[0].by, null, how);
    const at = { ...s.hostages[0].body }; tick(30); assert.ok(Math.hypot(s.hostages[0].body.x - at.x, s.hostages[0].body.z - at.z) < 0.01);
    put(b, s.hostages[0].body, 1); hold(b, E); tick(); assert.equal(s.hostages[0].by, b.id, how);
  }
});

test('con tin kẹt quá 3 giây thì đứng lại, dẫn lại được', () => {
  const { s, ps: [, a], hold, tick, put } = setup();
  put(a, HB, 1); hold(a, E); tick(); hold(a, null);
  s.hostages[0].by = null; const h = s.hostages[1];
  h.trail = Array.from({ length: 9 }, () => ({ x: h.body.x, y: 0, z: -60, crouch: false })); // dấu chân sau bức tường
  tick(TPS * 8); assert.equal(h.by, null);
  put(a, h.body, 1); hold(a, E); tick(); assert.equal(h.by, a.id);
});

const plant = (x, site = SA) => { x.put(x.ps[0], site); x.hold(x.ps[0], E); x.tick((S.PLANT_MS / 1000) * TPS); x.hold(x.ps[0], null); };

test('chỉ dân đặt bom, chỉ ở điểm bom, đủ 3 giây; thả ở 2.9 giây thì về 0; mỗi ván 1 quả', () => {
  const x = setup(), { s, ps: [civ, sol], hold, tick, put } = x;
  put(sol, SA); hold(sol, E); tick(120); assert.equal(s.bomb.state, 'ready', 'lính không đặt được'); hold(sol, null);
  put(civ, { x: 0, y: 3, z: 10 }); hold(civ, E); tick(120); assert.equal(s.bomb.state, 'ready', 'ngoài điểm bom');
  put(civ, SA); hold(civ, {}); tick(); hold(civ, E); tick(87); assert.equal(s.snapshot().acts[0].kind, 'plant');
  hold(civ, {}); tick(); assert.deepEqual(s.snapshot().acts, []);
  hold(civ, E); tick(89); assert.equal(s.bomb.state, 'ready'); tick(1); assert.equal(s.bomb.state, 'planted'); assert.equal(s.bomb.site, 'A');
  put(civ, SB); tick(120); assert.equal(s.bomb.site, 'A', 'không có quả thứ hai');
});

test('di chuyển, bắn hoặc chết giữa chừng thì tiến trình về 0', () => {
  for (const o of [{ ...E, move: [0.1, 0] }, { ...E, fire: true }, { ...E, jump: true }]) {
    const { ps: [civ], hold, tick, put } = setup();
    put(civ, SA); hold(civ, E); tick(60); assert.ok(civ.act); hold(civ, o); tick(); assert.equal(civ.act, null, JSON.stringify(o));
  }
  const { s, ps: [civ], hold, tick, put, kill } = setup(['civ', 'sol', 'civ']);
  put(civ, SA); hold(civ, E); tick(60); kill(civ); tick(60); assert.equal(civ.act, null); assert.equal(s.bomb.state, 'ready');
});

test('bom nổ đúng 35 giây → dân +1', () => {
  const x = setup(); plant(x);
  x.tick((S.BOMB_MS / 1000) * TPS - 1); assert.equal(x.s.phase, 'live');
  x.tick(1); assert.deepEqual([x.s.result, x.s.score.civ], [{ winner: 'civ', reason: 'bomb' }, 1]);
  x.tick((S.OVER_MS / 1000) * TPS); assert.equal(x.s.bomb.state, 'ready', 'ván mới có bom mới');
});

test('gỡ bom 5 giây → ván tiếp tục, không đặt lại được', () => {
  const x = setup(), { s, ps: [civ, sol], hold, tick, put } = x; plant(x);
  put(civ, { x: 0, y: 3, z: -20 });
  put(sol, s.bomb, 1); hold(sol, E); tick(149); assert.equal(s.bomb.state, 'planted'); tick(1); assert.equal(s.bomb.state, 'defused');
  hold(sol, null); put(civ, SB); hold(civ, E); tick(120); assert.equal(s.bomb.state, 'defused');
  tick(TPS * 36); assert.equal(s.phase, 'live');
});

test('gỡ xong và nổ cùng tick → nổ thắng', () => {
  const x = setup(), { s, g, ps: [, sol], hold, tick, put } = x; plant(x);
  put(sol, s.bomb, 1); hold(sol, E); tick(149); s.bomb.at = g.time + 33; tick(1);
  assert.deepEqual(s.result, { winner: 'civ', reason: 'bomb' });
});

test('thứ tự thắng: bom > con tin > diệt hết > hết giờ; đã đặt bom mà dân chết hết → lính thắng', () => {
  let x = setup(); plant(x); x.kill(x.ps[0]); x.tick(); assert.deepEqual(x.s.result, { winner: 'sol', reason: 'wipe' });
  const all = (x) => { x.s.hostages.forEach((h) => { h.safe = true; }); x.ps.filter((p) => p.team === 'sol').forEach(x.kill); x.s.until = x.g.time; };
  x = setup(); plant(x); all(x); x.s.bomb.at = x.g.time; x.tick(); assert.equal(x.s.result.reason, 'bomb');
  x = setup(); all(x); x.tick(); assert.deepEqual(x.s.result, { winner: 'sol', reason: 'rescue' });
  x = setup(); x.kill(x.ps[0]); x.s.until = x.g.time; x.tick(); assert.deepEqual(x.s.result, { winner: 'sol', reason: 'wipe' });
});

test('use chỉ nhận đúng true; đứng gần nhiệm vụ thì E không đổi súng', () => {
  for (const use of ['true', 1, {}, [], null]) {
    const { s, ps: [, sol], hold, tick, put } = setup();
    put(sol, HA, 1); hold(sol, { use }); tick(3); assert.equal(s.hostages[0].by, null, JSON.stringify(use));
  }
  const { g, ps: [civ], hold, tick, put } = setup();
  g.items.push({ id: 999, type: 'rifle', x: SA.x, y: SA.y, z: SA.z, active: true, fixed: true, respawnAt: 0 }, { id: 998, type: 'rifle', x: 0, y: 3, z: 10, active: true, fixed: true, respawnAt: 0 });
  Object.assign(civ, { weapon: 'pistol', ammo: 17 }); // cầm dao thì chạm súng là tự nhặt, không cần E
  put(civ, SA); hold(civ, { use: true, pick: true }); tick(3); assert.equal(civ.weapon, 'pistol');
  put(civ, { x: 0, y: 3, z: 10 }); tick(); assert.equal(civ.weapon, 'rifle', 'chỗ khác vẫn nhặt');
});
