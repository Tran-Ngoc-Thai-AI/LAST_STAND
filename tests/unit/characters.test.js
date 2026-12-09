import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Game } from '../../server/game.js';
import { Rooms } from '../../server/rooms.js';
import { C } from '../../shared/constants.js';
import { CHARACTERS, SHIRT_COLORS, DEFAULT_CHARACTER, DEFAULT_COLOR } from '../../shared/characters.js';
import { gltfInfo, readGltf } from '../../scripts/glb-info.js';
import { fakeClock } from '../helpers.js';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const ASSETS = path.join(ROOT, 'public/assets');
const mf = JSON.parse(readFileSync(path.join(ASSETS, 'manifest.json'), 'utf8'));
const DT = 1 / C.TICK_RATE;
const seeded = (seed = 7) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const arena = () => ({ id: 'arena', boxes: [], bounds: { minX: -15, maxX: 15, minZ: -15, maxZ: 15 }, spawns: [{ x: -10, y: 0, z: 0 }, { x: 10, y: 0, z: 0 }], items: [] });

test('join hợp lệ → snapshot có đúng character/color; sai hoặc thiếu → mặc định, không báo lỗi', async () => {
  const rooms = new Rooms({ now: fakeClock() });
  const join = (extra) => rooms.join('public', { name: 'A', ip: '1.1.1.1', conn: null, ...extra });
  const ok = await join({ character: 'scientist', color: SHIRT_COLORS[2] });
  assert.ok(!ok.error);
  const snap = (r) => r.room.game.snapshot().players.find((p) => p.id === r.player.id);
  assert.deepEqual([snap(ok).character, snap(ok).color], ['scientist', SHIRT_COLORS[2]]);
  for (const bad of [{}, { character: 'gordon', color: '#123456' }, { character: { x: 1 }, color: 42 }, { character: '__proto__', color: null }]) {
    const r = await join(bad);
    assert.ok(!r.error, JSON.stringify(bad));
    assert.deepEqual([snap(r).character, snap(r).color], [DEFAULT_CHARACTER, DEFAULT_COLOR], JSON.stringify(bad));
  }
  // bot: mẫu + màu hợp lệ
  for (const p of ok.room.game.players.values()) {
    assert.ok(CHARACTERS.some((c) => c.id === p.character) && SHIRT_COLORS.includes(p.color), p.name);
  }
});

test('hồi sinh có sự kiện melee_assigned đúng món cận chiến', () => {
  const g = new Game({ map: arena(), rng: seeded() });
  const a = g.addPlayer({ id: 1, name: 'A' });
  for (let i = 0; i < 20; i++) {
    g.events.length = 0;
    g.spawn(a);
    assert.deepEqual(g.events.filter((e) => e.type === 'melee_assigned'), [{ type: 'melee_assigned', id: 1, melee: a.melee }]);
  }
});

test('hộp trúng đạn không phụ thuộc mẫu nhân vật (đầu và thân, đứng và ngồi)', () => {
  const dmg = (character, pitch, crouch) => {
    const g = new Game({ map: arena(), rng: seeded() });
    const a = g.addPlayer({ id: 1, name: 'A' }), b = g.addPlayer({ id: 2, name: 'B', character });
    a.protectUntil = b.protectUntil = 0;
    Object.assign(a, { weapon: 'pistol' }); Object.assign(a.body, { x: 0, z: 0 }); Object.assign(b.body, { x: 0, z: 5 });
    g.input(2, { seq: 1, move: [0, 0], yaw: 0, pitch: 0, crouch });
    g.step(DT); g.step(DT); g.step(DT);
    g.input(1, { seq: 1, move: [0, 0], yaw: Math.PI, pitch, fire: true });
    g.step(DT);
    return 100 - b.hp;
  };
  for (const [pitch, crouch] of [[0, false], [0.05, false], [-0.1, true], [0.3, false]]) {
    const ref = dmg(CHARACTERS[0].id, pitch, crouch);
    if (pitch === 0 && !crouch) assert.ok(ref > 0, "bắn thẳng phải trúng");
    for (const c of CHARACTERS) assert.equal(dmg(c.id, pitch, crouch), ref, `${c.id} pitch ${pitch} crouch ${crouch}`);
  }
});

test('mỗi mẫu trong manifest: có file, dưới giới hạn tam giác / texture, vật liệu áo tồn tại, khung xương khớp hoạt ảnh', () => {
  assert.deepEqual(mf.characters.map((c) => c.id).sort(), CHARACTERS.map((c) => c.id).sort());
  const anims = mf.animations[0], A = readGltf(path.join(ASSETS, anims.file)).json;
  const clipNames = A.animations.map((a) => a.name);
  for (const name of Object.values(anims.clips)) assert.ok(clipNames.includes(name), `thiếu hoạt ảnh ${name}`);
  const animBones = new Set(A.animations.flatMap((a) => a.channels.map((ch) => A.nodes[ch.target.node].name)));
  for (const c of mf.characters) {
    const file = path.join(ASSETS, c.file), info = gltfInfo(file), { json } = readGltf(file);
    assert.ok(info.triangles <= C.ASSET_MAX_TRIS.character, `${c.id}: ${info.triangles} tam giác`);
    for (const im of info.images) assert.ok(Math.max(im.size?.[0] ?? 0, im.size?.[1] ?? 0) <= C.ASSET_MAX_TEXTURE, `${c.id}: texture ${im.name}`);
    assert.equal(info.bytes ?? info.fileBytes, c.bytes, `${c.id}: bytes trong manifest`);
    assert.ok(json.materials.some((m) => m.name === c.tint), `${c.id}: vật liệu áo ${c.tint}`);
    const bones = new Set(json.skins[0].joints.map((j) => json.nodes[j].name));
    for (const b of animBones) assert.ok(bones.has(b), `${c.id}: thiếu xương ${b} mà hoạt ảnh cần`);
    for (const b of ['UpperLeg.L', 'UpperLeg.R', 'LowerLeg.L', 'LowerLeg.R', 'Torso', 'Chest']) assert.ok(bones.has(b), `${c.id}: thiếu xương ${b} (ngồi / ngắm bằng code)`);
  }
});

test('mọi file trong public/assets có trong manifest + CREDITS.md; tổng dung lượng < 15 MB', () => {
  const files = [];
  const walk = (d) => { for (const f of readdirSync(d)) { const p = path.join(d, f); statSync(p).isDirectory() ? walk(p) : files.push(p); } };
  walk(ASSETS);
  const listed = new Set([...mf.characters, ...mf.weapons, ...(mf.animations ?? [])].map((a) => a.file));
  const credits = readFileSync(path.join(ROOT, 'CREDITS.md'), 'utf8');
  let total = 0;
  for (const p of files) {
    const rel = path.relative(ASSETS, p).split(path.sep).join('/');
    total += statSync(p).size;
    if (rel === 'manifest.json') continue;
    assert.ok(listed.has(rel), `${rel} không có trong manifest.json`);
    assert.ok(credits.includes(path.basename(rel)), `${rel} không có trong CREDITS.md`);
  }
  assert.ok(total < C.ASSET_MAX_TOTAL_BYTES, `tổng ${total} byte`);
});
