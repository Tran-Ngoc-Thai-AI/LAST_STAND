// Chuẩn bị model nhân vật (chạy 1 lần lúc thêm tài nguyên, không chạy trong game):
//   node scripts/prep-characters.js <thư mục chứa *.gltf của Ultimate Modular Men Pack>
// - Mỗi mẫu → public/assets/characters/<id>.glb, BỎ hoạt ảnh (dùng chung file anims.glb) và bỏ UV (gói không có texture).
// - anims.glb: khung xương + các hoạt ảnh cần dùng, không có lưới.
// - Ghi lại phần characters + animations trong public/assets/manifest.json (giữ nguyên weapons).
import fs from 'node:fs';
import path from 'node:path';
import { readGltf, gltfInfo, toGlb, fileVersion } from './glb-info.js';

const SRC = { source: 'https://quaternius.com/packs/ultimatemodularcharacters.html (Ultimate Modular Men Pack, Quaternius)', license: 'CC0 1.0' };
// id → file gốc, vật liệu áo (tô màu theo lựa chọn)
const PICK = {
  soldier: { model: 'Swat', tint: 'Swat' },
  scientist: { model: 'Spacesuit', tint: 'SciFi_Main' },
  guard: { model: 'Suit', tint: 'Suit' },
  worker: { model: 'Worker', tint: 'Worker_Vest' },
  civilian: { model: 'Casual_2', tint: 'LightBrown' },
};
const ANIM_FROM = 'Worker';
// trạng thái game → tên hoạt ảnh trong gói
export const CLIPS = { idle: 'Idle_Gun', idleMelee: 'Idle', walk: 'Walk', run: 'Run', shoot: 'Gun_Shoot', melee: 'Sword_Slash', hit: 'HitRecieve', death: 'Death' };

function main(srcDir) {
  const outDir = 'public/assets/characters';
  fs.mkdirSync(outDir, { recursive: true });
  const chars = [];
  for (const [id, { model, tint }] of Object.entries(PICK)) {
    const { json, buffers } = readGltf(path.join(srcDir, model + '.gltf'));
    if (!json.materials.some((m) => m.name === tint)) throw new Error(`${model}: không có vật liệu ${tint}`);
    json.animations = [];
    if (!(json.images || []).length) for (const m of json.meshes) for (const p of m.primitives) delete p.attributes.TEXCOORD_0;
    const file = `characters/${id}.glb`;
    fs.writeFileSync(path.join('public/assets', file), toGlb(json, buffers));
    const info = gltfInfo(path.join('public/assets', file));
    chars.push({ id, file, model, tint, triangles: info.triangles, bytes: info.fileBytes, v: fileVersion(path.join('public/assets', file)), ...SRC });
  }
  // file hoạt ảnh: khung xương của 1 mẫu, bỏ lưới / vật liệu, chỉ giữ hoạt ảnh cần dùng
  const { json, buffers } = readGltf(path.join(srcDir, ANIM_FROM + '.gltf'));
  const want = new Set(Object.values(CLIPS));
  json.animations = json.animations.filter((a) => want.has(a.name));
  for (const n of json.nodes) { delete n.mesh; delete n.skin; }
  json.meshes = []; json.skins = []; json.materials = [];
  fs.writeFileSync('public/assets/characters/anims.glb', toGlb(json, buffers));
  const anims = { id: 'anims', file: 'characters/anims.glb', clips: CLIPS, bytes: fs.statSync('public/assets/characters/anims.glb').size, v: fileVersion('public/assets/characters/anims.glb'), ...SRC };
  const mf = 'public/assets/manifest.json', m = JSON.parse(fs.readFileSync(mf, 'utf8'));
  m.characters = chars; m.animations = [anims];
  fs.writeFileSync(mf, JSON.stringify(m, null, 2) + '\n');
  console.table([...chars, anims].map(({ id, file, triangles, bytes }) => ({ id, file, triangles, bytes })));
}

if (process.argv[2]) main(process.argv[2]);
