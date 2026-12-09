// Chuẩn bị model nhân vật (chạy 1 lần lúc thêm tài nguyên, không chạy trong game):
//   node scripts/prep-characters.js <thư mục chứa *.gltf của Ultimate Modular Men Pack>
// - Mỗi mẫu → public/assets/characters/<id>.glb, BỎ hoạt ảnh (dùng chung file anims.glb) và bỏ UV (gói không có texture).
// - anims.glb: khung xương + các hoạt ảnh cần dùng, không có lưới.
// - Ghi lại phần characters + animations trong public/assets/manifest.json (giữ nguyên weapons).
import fs from 'node:fs';
import path from 'node:path';
import { readGltf, gltfInfo } from './glb-info.js';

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

// Gói lại glTF: chỉ giữ bufferView được dùng, ghi 1 buffer nhị phân → .glb
function toGlb(json, buffers) {
  const acc = json.accessors || [], usedAcc = new Set();
  for (const m of json.meshes || []) for (const p of m.primitives) {
    if (p.indices != null) usedAcc.add(p.indices);
    for (const a of Object.values(p.attributes)) usedAcc.add(a);
    for (const t of p.targets || []) for (const a of Object.values(t)) usedAcc.add(a);
  }
  for (const s of json.skins || []) if (s.inverseBindMatrices != null) usedAcc.add(s.inverseBindMatrices);
  for (const a of json.animations || []) for (const s of a.samplers) { usedAcc.add(s.input); usedAcc.add(s.output); }
  const accMap = new Map(), viewMap = new Map(), newAcc = [], newViews = [], chunks = [];
  let off = 0;
  const keepView = (vi) => {
    if (viewMap.has(vi)) return viewMap.get(vi);
    const v = json.bufferViews[vi], src = buffers[v.buffer].subarray(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength);
    const pad = (4 - (off % 4)) % 4;
    if (pad) { chunks.push(Buffer.alloc(pad)); off += pad; }
    newViews.push({ ...v, buffer: 0, byteOffset: off });
    chunks.push(src); off += src.length;
    viewMap.set(vi, newViews.length - 1);
    return newViews.length - 1;
  };
  [...usedAcc].sort((a, b) => a - b).forEach((i) => {
    const a = { ...acc[i] };
    if (a.bufferView != null) a.bufferView = keepView(a.bufferView);
    accMap.set(i, newAcc.length); newAcc.push(a);
  });
  for (const im of json.images || []) if (im.bufferView != null) im.bufferView = keepView(im.bufferView);
  const re = (i) => accMap.get(i);
  for (const m of json.meshes || []) for (const p of m.primitives) {
    if (p.indices != null) p.indices = re(p.indices);
    for (const k in p.attributes) p.attributes[k] = re(p.attributes[k]);
    for (const t of p.targets || []) for (const k in t) t[k] = re(t[k]);
  }
  for (const s of json.skins || []) if (s.inverseBindMatrices != null) s.inverseBindMatrices = re(s.inverseBindMatrices);
  for (const a of json.animations || []) for (const s of a.samplers) { s.input = re(s.input); s.output = re(s.output); }
  const bin = Buffer.concat(chunks);
  const out = { ...json, accessors: newAcc, bufferViews: newViews, buffers: [{ byteLength: bin.length }] };
  let js = Buffer.from(JSON.stringify(out), 'utf8');
  js = Buffer.concat([js, Buffer.alloc((4 - (js.length % 4)) % 4, 0x20)]);
  const binP = Buffer.concat([bin, Buffer.alloc((4 - (bin.length % 4)) % 4)]);
  const head = Buffer.alloc(12); head.writeUInt32LE(0x46546c67, 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(12 + 8 + js.length + 8 + binP.length, 8);
  const ch = (type, data) => { const h = Buffer.alloc(8); h.writeUInt32LE(data.length, 0); h.writeUInt32LE(type, 4); return Buffer.concat([h, data]); };
  return Buffer.concat([head, ch(0x4e4f534a, js), ch(0x004e4942, binP)]);
}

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
    chars.push({ id, file, model, tint, triangles: info.triangles, bytes: info.fileBytes, ...SRC });
  }
  // file hoạt ảnh: khung xương của 1 mẫu, bỏ lưới / vật liệu, chỉ giữ hoạt ảnh cần dùng
  const { json, buffers } = readGltf(path.join(srcDir, ANIM_FROM + '.gltf'));
  const want = new Set(Object.values(CLIPS));
  json.animations = json.animations.filter((a) => want.has(a.name));
  for (const n of json.nodes) { delete n.mesh; delete n.skin; }
  json.meshes = []; json.skins = []; json.materials = [];
  fs.writeFileSync('public/assets/characters/anims.glb', toGlb(json, buffers));
  const anims = { id: 'anims', file: 'characters/anims.glb', clips: CLIPS, bytes: fs.statSync('public/assets/characters/anims.glb').size, ...SRC };
  const mf = 'public/assets/manifest.json', m = JSON.parse(fs.readFileSync(mf, 'utf8'));
  m.characters = chars; m.animations = [anims];
  fs.writeFileSync(mf, JSON.stringify(m, null, 2) + '\n');
  console.table([...chars, anims].map(({ id, file, triangles, bytes }) => ({ id, file, triangles, bytes })));
}

if (process.argv[2]) main(process.argv[2]);
