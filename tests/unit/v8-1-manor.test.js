// v8 Phase V8-1: map Dinh Thự — mọi lối vào, hầm, lỗ chui, chỗ xuất phát, súng.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAPS, mapList } from '../../shared/maps/index.js';
import { newBody, stepBody, rayWorld, eyeHeight, collides } from '../../shared/physics.js';
import { rayNear } from '../../shared/cells.js';
import { buildNav, nearestNode, findPath } from '../../shared/nav.js';
import { WEAPONS, isGun } from '../../shared/weapons.js';

const m = MAPS.manor, nav = buildNav(m);
const reach = (map, n, a, b) => findPath(n, nearestNode(n, a), nearestNode(n, b));
const civ = m.spawns.filter((s) => s.team === 'civ'), sol = m.spawns.filter((s) => s.team === 'sol');

// Đi qua các điểm [x, z] bằng đúng vật lý người chơi. Trả vị trí cuối, hoặc null nếu kẹt.
function walk(y, pts, { crouch = false, jump = false } = {}) {
  const b = newBody({ x: pts[0][0], y, z: pts[0][1] });
  for (const [x, z] of pts.slice(1)) {
    let ok = false;
    for (let i = 0; i < 30 * 20 && !ok; i++) {
      stepBody(m, b, { move: [0, 1], yaw: Math.atan2(-(x - b.x), -(z - b.z)), crouch, jump }, 1 / 30);
      ok = Math.hypot(x - b.x, z - b.z) < 0.3;
    }
    if (!ok) return null;
  }
  for (let i = 0; i < 30; i++) stepBody(m, b, { move: [0, 0], yaw: 0, crouch }, 1 / 30);
  return b;
}

// tên, y lúc đầu, đường đi, y lúc cuối, cách đi, hộp [x, y, z, w, h, d] bịt lối (chỉ lối bot đi được)
const HOUSE = [
  ['cửa chính', 3, [[0, -6], [0, -10]], 3, {}, [0, 3, -8, 4, 2.7, 0.6]],
  ['cửa sau', 3, [[10, -40], [10, -36]], 3, {}, [10, 3, -38, 2, 2.7, 0.6]],
  ['cửa hông', 3, [[22, -30], [18, -30]], 3, {}, [20, 3, -30, 0.6, 2.7, 2]],
  ['cửa sổ phía nam', 3, [[12, -6], [12, -10]], 3, { jump: true }, [12, 3, -8, 2, 2.7, 0.6]],
  ['cửa sổ phía tây', 3, [[-22, -28], [-18, -28]], 3, { jump: true }, [-20, 3, -28, 0.6, 2.7, 2]],
  ['lỗ chui', 3, [[-22, -14], [-18, -14]], 3, { crouch: true }],
  ['hầm từ giếng', 3, [[0, 18], [0, 8], [0, -19], [8, -19], [8, -28]], 3, {}, [0, 0, 4, 3, 2.7, 0.6]],
  ['ban công', 3, [[-22, -6], [-12, -6], [-8, -6], [-8, -10]], 6, {}, [-17, 3, -6, 6, 5, 2]],
  ['giàn giáo → mái → tầng 2', 3, [[22, -7], [22, -22], [18, -22], [12, -23.5], [12, -14]], 6, {}, [22, 3, -14, 2, 8, 8]],
];
const CAMP = [
  ['cổng chính', 3, [[6, 23], [6, 29]], 3, {}, [6, 3, 26, 4, 3, 0.6]],
  ['cổng phụ', 3, [[-18, 23], [-18, 29]], 3, {}, [-18, 3, 26, 2, 3, 0.6]],
  ['lỗ chui hàng rào', 3, [[18, 23], [18, 28]], 3, { crouch: true }],
  ['nhánh hầm', 3, [[0, 18], [0, 6], [-26, 6], [-26, 42]], 3, {}, [-14, 0, 6, 0.6, 2.7, 3]],
  ['đường cao', 3, [[30, 10], [30, 26], [30, 44]], 3, {}, [30, 6, 24, 4, 2.5, 0.6]],
];

test('map có tên, kiểu chơi siege, dữ liệu con tin / bom / cứu hộ, 6 chỗ xuất phát mỗi phe', () => {
  assert.ok(mapList().some((x) => x.id === 'manor' && x.name === 'Dinh Thự' && x.mode === 'siege'));
  assert.equal(MAPS.lab.mode, undefined);
  assert.equal(civ.length, 6); assert.equal(sol.length, 6);
  assert.equal(m.hostages.length, 2); assert.equal(m.bombSites.length, 2); assert.ok(m.rescueZone);
  for (const p of [...m.hostages, ...m.bombSites]) assert.ok(!collides(m, p.x, p.y, p.z), JSON.stringify(p));
});

test('≥ 8 lối vào nhà, ≥ 5 lối vào trại: đi thử từng lối, hai chiều', () => {
  assert.ok(HOUSE.length >= 8 && CAMP.length >= 5);
  for (const [name, y, pts, yEnd, how] of [...HOUSE, ...CAMP]) {
    const b = walk(y, pts, how);
    assert.ok(b && Math.abs(b.y - yEnd) < 0.05, `${name}: ${JSON.stringify(b)}`);
    const back = walk(yEnd, [...pts].reverse(), how);
    assert.ok(back && Math.abs(back.y - y) < 0.05, `${name} chiều về: ${JSON.stringify(back)}`);
  }
});

test('lỗ chui: đứng không qua được; cửa sổ: không nhảy thì không qua được', () => {
  for (const [name, y, pts, , how] of [...HOUSE, ...CAMP]) if (how.crouch || how.jump) assert.equal(walk(y, pts), null, name);
});

test('từ mọi chỗ xuất phát bot đi tới được con tin, điểm bom, khu cứu hộ, mọi món đồ, và quay về được', () => {
  const z = m.rescueZone, goals = [...m.hostages, ...m.bombSites, { x: (z.minX + z.maxX) / 2, y: z.y, z: (z.minZ + z.maxZ) / 2 }, ...m.items];
  for (const s of [civ[0], sol[0]]) for (const g of goals) {
    assert.ok(reach(m, nav, s, g), `${s.team} → ${JSON.stringify(g)}`);
    assert.ok(reach(m, nav, g, s), `${JSON.stringify(g)} → ${s.team}`);
  }
  for (const s of m.spawns) assert.ok(reach(m, nav, s, m.hostages[0]), JSON.stringify(s));
});

test('bịt từng lối đứng thẳng: bot vẫn vào được nhà và trại bằng lối khác', () => {
  for (const [name, , , , , plug] of [...HOUSE, ...CAMP]) {
    if (!plug) continue;
    const [x, y, z, w, h, d] = plug, map = { ...m, boxes: [...m.boxes, { type: 'wall', x, y, z, w, h, d }] }, n = buildNav(map);
    for (const h2 of m.hostages) assert.ok(reach(map, n, sol[0], h2), `${name} bịt: lính không tới được con tin`);
    for (const b of m.bombSites) assert.ok(reach(map, n, civ[0], b), `${name} bịt: dân không tới được điểm bom`);
  }
});

test('hầm: trần và nền chặn đạn, không có tấm nền nào bắn xuyên được', () => {
  for (const [x, z] of [[0, 0], [-14, 6], [-26, 20], [0, -12]]) assert.ok(Math.abs(rayWorld(m, [x, 1.5, z], [0, 1, 0]) - 1.2) < 1e-6, `trần hầm ${x},${z}`);
  for (const b of m.boxes) if (['earth', 'plank', 'floor', 'roof'].includes(b.type)) assert.ok(!b.pierce, JSON.stringify(b));
});

test('hai nhóm xuất phát không nhìn thấy nhau; tháp canh không nhìn thẳng vào chỗ xuất phát của dân', () => {
  const sees = (a, b) => {
    const o = [a.x, a.y + eyeHeight({}), a.z], d = [b.x - o[0], b.y + 1.2 - o[1], b.z - o[2]], l = Math.hypot(...d);
    return rayWorld(m, o, d.map((v) => v / l), l) >= l - 0.05;
  };
  for (const a of civ) for (const b of sol) assert.ok(!sees(a, b) && !sees(b, a), JSON.stringify([a, b]));
  for (const b of civ) for (const z of [24, 30, 34]) assert.ok(!sees({ x: 30, y: 6, z }, b));
});

test('36 súng đủ 11 loại, 6 hộp máu; mỗi phe 8 súng trong 6 m đường đi quanh chỗ xuất phát, cùng bộ súng', () => {
  const guns = m.items.filter((i) => isGun(i.type));
  assert.equal(guns.length, 36);
  assert.equal(m.items.length - guns.length, 6);
  assert.deepEqual([...new Set(guns.map((g) => g.type))].sort(), Object.keys(WEAPONS).filter(isGun).sort());
  const len = (p) => p.slice(1).reduce((a, j, i) => a + Math.hypot(nav.nodes[j].x - nav.nodes[p[i]].x, nav.nodes[j].y - nav.nodes[p[i]].y, nav.nodes[j].z - nav.nodes[p[i]].z), 0);
  const rack = (team) => guns.filter((g) => team.some((s) => { const p = reach(m, nav, s, g); return p && len(p) <= 6; })).map((g) => g.type).sort();
  assert.equal(rack(civ).length, 8);
  assert.deepEqual(rack(civ), rack(sol));
});

test('tra cứu theo ô cho kết quả giống hệt duyệt cả map (cả hai map)', () => {
  let seed = 7;
  const rnd = (a, b) => a + ((seed = (seed * 16807) % 2147483647) / 2147483647) * (b - a);
  for (const map of Object.values(MAPS)) for (let i = 0; i < 3000; i++) {
    const bd = map.bounds, o = [rnd(bd.minX, bd.maxX), rnd(0.1, 10), rnd(bd.minZ, bd.maxZ)], v = [rnd(-1, 1), rnd(-0.5, 0.5), rnd(-1, 1)], l = Math.hypot(...v), d = v.map((k) => k / l), max = rnd(5, 60);
    assert.equal(rayNear(map, o, d, max), rayWorld(map, o, d, max));
  }
});
