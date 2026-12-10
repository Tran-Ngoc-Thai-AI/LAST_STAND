import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { Game } from '../../server/game.js';
import { Rooms, PUBLIC_ROOM_ID } from '../../server/rooms.js';
import { C } from '../../shared/constants.js';
import { WEAPONS, isGun, maxAmmo } from '../../shared/weapons.js';
import { MAPS } from '../../shared/maps/index.js';
import { fakeClock } from '../helpers.js';

const DT = 1 / C.TICK_RATE;
const NEW = ['rifle', 'ak47', 'bullpup', 'smg2', 'sawedoff', 'marksman'];
const V2_GUN_SPOTS = 12;
const mf = JSON.parse(fs.readFileSync('public/assets/manifest.json', 'utf8'));
const seeded = (seed = 7) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const arena = (items = []) => ({ id: 'arena', boxes: [{ x: 10, y: 0, z: 0, w: 1, h: 5, d: 6 }], bounds: { minX: -30, maxX: 30, minZ: -30, maxZ: 30 }, spawns: [{ x: -20, y: 0, z: -20 }, { x: 20, y: 0, z: 20 }], items });

test('không còn chuỗi crowbar / armor trong code chạy (server, shared, public, scripts)', () => {
  const files = [];
  const walk = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) { if (!['vendor', 'assets'].includes(f.name)) walk(p); } else if (/\.(js|html|css)$/.test(f.name)) files.push(p); } };
  for (const d of ['server', 'shared', 'public', 'scripts']) walk(d);
  for (const f of files) assert.ok(!/crowbar|armor/i.test(fs.readFileSync(f, 'utf8')), `${f} còn crowbar / armor`);
  assert.ok(files.length > 20);
});

test('vào trận / hồi sinh / hết đạn → luôn cầm dao; state không còn trường armor', () => {
  const g = new Game({ map: arena(), rng: seeded() });
  const a = g.addPlayer({ id: 1, name: 'A' }), b = g.addPlayer({ id: 2, name: 'B' });
  assert.equal(a.weapon, 'knife');
  for (let i = 0; i < 20; i++) { g.spawn(a); assert.equal(a.weapon, 'knife'); }
  a.protectUntil = b.protectUntil = 0;
  Object.assign(a, { weapon: 'sawedoff', ammo: 2, nextFire: 0 });
  for (let i = 0; i < 40 && a.weapon !== 'knife'; i++) { g.input(1, { seq: i + 1, move: [0, 0], yaw: 0, fire: true }); g.step(DT); }
  assert.equal(a.weapon, 'knife', 'hết đạn → dao');
  const s = g.snapshot().players[0];
  assert.ok(!('armor' in s) && !('armor' in a));
  b.hp = 100; g.damage(b, 40, a, 'pistol');
  assert.equal(b.hp, 60, 'sát thương trừ thẳng vào máu');
});

test('mọi vật phẩm và vũ khí đặt trên map đều có model 3D trong manifest (file tồn tại)', () => {
  for (const m of Object.values(MAPS)) for (const it of m.items) {
    const e = mf.weapons.find((w) => w.weapon === it.type && w.kind === 'world');
    assert.ok(e && fs.existsSync(path.join('public/assets', e.file)), `${m.id}: ${it.type} không có model 3D`);
  }
});

test('mỗi súng mới: có trong weapons.js (hitscan), đủ 2 bản model, có trong CREDITS.md; tối đa 6 súng mới', () => {
  const credits = fs.readFileSync('CREDITS.md', 'utf8');
  assert.equal(NEW.length, 6);
  assert.deepEqual(Object.keys(WEAPONS).filter((id) => !['knife', 'pistol', 'revolver', 'smg', 'shotgun', 'sniper'].includes(id)).sort(), [...NEW].sort());
  for (const id of NEW) {
    const w = WEAPONS[id];
    assert.ok(w && isGun(id) && w.range > 0 && w.ammo > 0 && w.fireMs > 0 && !w.projectile, id);
    for (const kind of ['view', 'world']) {
      const e = mf.weapons.find((x) => x.weapon === id && x.kind === kind);
      assert.ok(e && fs.existsSync(path.join('public/assets', e.file)), `${id}-${kind}`);
      assert.ok(credits.includes(path.basename(e.file)), `${e.file} chưa có trong CREDITS.md`);
      assert.equal(e.license, 'CC0 1.0');
    }
  }
});

test('mỗi súng mới bắn trúng / trượt đúng như hitscan (tia tức thì, tường chắn)', () => {
  for (const id of NEW) {
    const g = new Game({ map: arena(), rng: () => 0.5 });
    const a = g.addPlayer({ id: 1, name: 'A' }), b = g.addPlayer({ id: 2, name: 'B' });
    a.protectUntil = b.protectUntil = 0;
    const shoot = (bx, bz) => {
      Object.assign(a.body, { x: 0, y: 0, z: 0 }); Object.assign(b.body, { x: bx, y: 0, z: bz });
      Object.assign(a, { weapon: id, ammo: WEAPONS[id].ammo, nextFire: 0, alt: false }); b.hp = 1000;
      const yaw = Math.atan2(-bx, -bz);
      g.input(1, { seq: g.tick + 1, move: [0, 0], yaw, pitch: Math.atan2(1.0 - 1.65, Math.hypot(bx, bz)), fire: true }); g.step(DT);
      return 1000 - b.hp;
    };
    const near = Math.min(8, WEAPONS[id].range - 2);
    assert.ok(shoot(0, near) > 0, `${id}: trúng ở ${near} m`);
    assert.equal(shoot(0, -(WEAPONS[id].range + 5)), 0, `${id}: ngoài tầm`);
    Object.assign(a.body, { x: 5, z: 0 });
    const g2 = g; // tường ở x 9.5–10.5 chắn giữa (5,0) và (15,0)
    Object.assign(a, { weapon: id, ammo: WEAPONS[id].ammo, nextFire: 0 }); Object.assign(b.body, { x: 15, y: 0, z: 0 }); b.hp = 1000;
    g2.input(1, { seq: g.tick + 1, move: [0, 0], yaw: -Math.PI / 2, pitch: 0, fire: true }); g2.step(DT);
    assert.equal(b.hp, 1000, `${id}: tường phải chắn`);
  }
});

test('số điểm đặt súng ≥ 1.5 lần v2 (12); súng bắn tỉa vẫn hiếm (mỗi loại 1–2 chỗ); có súng mới trên map', () => {
  const guns = MAPS.lab.items.filter((i) => isGun(i.type));
  assert.ok(guns.length >= Math.ceil(V2_GUN_SPOTS * 1.5), `${guns.length} chỗ`);
  for (const t of ['sniper', 'marksman']) { const n = guns.filter((i) => i.type === t).length; assert.ok(n >= 1 && n <= 2, `${t}: ${n}`); }
  for (const id of NEW) assert.ok(guns.some((i) => i.type === id), `${id} không có trên map`);
  assert.ok(guns.some((i) => i.y > 0) && guns.some((i) => i.y === 0), 'có súng cả tầng 1 và tầng 2');
});

test('luật cầm 1 món với súng mới: 1000 thao tác ngẫu nhiên', () => {
  const list = NEW.map((type, i) => ({ type, x: -12 + i * 4, y: 0, z: 0 }));
  const g = new Game({ map: arena(list), rng: seeded(5) });
  const ps = [g.addPlayer({ id: 1, name: 'A' }), g.addPlayer({ id: 2, name: 'B' })];
  let r = 777, seq = 0;
  const rnd = () => ((r = (r * 48271) % 2147483647) / 2147483647);
  for (let i = 0; i < 1000; i++) {
    for (const p of ps) {
      if (rnd() < 0.2) { const it = list[Math.floor(rnd() * list.length)]; Object.assign(p.body, { x: it.x + 0.3, y: 0, z: it.z }); }
      g.input(p.id, { seq: ++seq, move: [rnd() * 2 - 1, rnd() * 2 - 1], yaw: rnd() * 7, pitch: rnd() - 0.5, fire: rnd() < 0.4, pick: rnd() < 0.3, alt: rnd() < 0.3 });
    }
    g.step(DT);
    for (const p of ps) {
      assert.ok(WEAPONS[p.weapon], p.weapon);
      if (WEAPONS[p.weapon].melee) assert.equal(p.ammo, 0);
      else assert.ok(p.ammo > 0 && p.ammo <= maxAmmo(p.weapon), `${p.weapon} ${p.ammo}`);
    }
  }
});

test('bot nhặt và dùng được từng súng mới (trận giả lập 4 phút)', async () => {
  const rooms = new Rooms({ now: fakeClock(), rng: seeded(11) });
  await rooms.join(PUBLIC_ROOM_ID, { name: 'A', ip: '1.1.1.1', conn: null });
  const g = rooms.rooms.get(PUBLIC_ROOM_ID).game;
  const picked = new Set(), fired = new Set();
  for (let i = 0; i < 240 * C.TICK_RATE && (fired.size < NEW.length); i++) {
    rooms.tick(DT);
    for (const e of g.events) if (e.type === 'shot' && NEW.includes(e.weapon) && g.players.get(e.id)?.bot) fired.add(e.weapon);
    for (const p of g.players.values()) if (p.bot && NEW.includes(p.weapon)) picked.add(p.weapon);
    g.flushEvents();
  }
  assert.deepEqual([...picked].sort(), [...NEW].sort(), 'bot nhặt đủ 6 súng mới');
  assert.deepEqual([...fired].sort(), [...NEW].sort(), 'bot bắn bằng đủ 6 súng mới');
});
