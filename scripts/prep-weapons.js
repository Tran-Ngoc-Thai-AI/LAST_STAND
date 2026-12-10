// Chuẩn bị model vũ khí (chạy 1 lần lúc thêm tài nguyên, không chạy trong game):
//   node scripts/prep-weapons.js <thư mục chứa các .glb tải từ poly.pizza>
// - <id>-view.glb: bản góc nhìn thứ nhất = file gốc, bỏ UV (gói không có texture).
// - <id>-world.glb: bản nhỏ cho tay người khác / súng trên đất, giảm đa giác (gộp đỉnh theo lưới) xuống ≤ 800 tam giác.
// - Ghi lại phần weapons trong public/assets/manifest.json (giữ nguyên characters, animations).
// v3: thêm 6 súng mới + hộp máu (chỉ bản world: vật phẩm trên đất, không cầm trên tay).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readGltf, gltfInfo, toGlb, fileVersion } from './glb-info.js';

const MAX_WORLD = 800;
const poly = (id, name) => `https://poly.pizza/m/${id} (${name}, Quaternius)`;
// id vũ khí → file tải về, trang nguồn
const PICK = {
  knife: { file: 'knife.glb', source: poly('N9bfPFP1hr', 'Knife') },
  pistol: { file: 'pistol.glb', source: poly('52kQzphmeF', 'Pistol') },
  revolver: { file: 'revolver.glb', source: poly('E7IaG9TptR', 'Revolver') },
  shotgun: { file: 'shotgun.glb', source: poly('ZmPTnh7njL', 'Shotgun') },
  smg: { file: 'smg1.glb', source: poly('7ehatxr7FY', 'Submachine Gun') },
  sniper: { file: 'sniper2.glb', source: poly('ASOMZIErq3', 'Sniper Rifle') },
  rifle: { file: 'rifle.glb', source: poly('Bgvuu4CUMV', 'Assault Rifle') },
  ak47: { file: 'ak47.glb', source: poly('em1Hi9GuCv', 'Ak47') },
  bullpup: { file: 'bullpup.glb', source: poly('iKAlIbHUFD', 'Bullpup') },
  smg2: { file: 'smg2.glb', source: poly('HIlxGx1pPH', 'Smg') },
  sawedoff: { file: 'sawedoff.glb', source: poly('29FXKu7G91', 'Shotgun Sawed Off') },
  marksman: { file: 'marksman.glb', source: poly('XCIC2Ae4Rb', 'Sniper Rifle') },
  health: { file: 'health.glb', source: poly('Hp80p6148W', 'First Aid Kit'), kinds: ['world'] },
};

const COMP = { 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };
const SIZE = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
// Đọc accessor thành mảng phẳng (hỗ trợ byteStride)
function read(json, buffers, i) {
  const a = json.accessors[i], v = json.bufferViews[a.bufferView], T = COMP[a.componentType], n = SIZE[a.type];
  const base = (v.byteOffset || 0) + (a.byteOffset || 0), stride = v.byteStride || n * T.BYTES_PER_ELEMENT, buf = buffers[v.buffer];
  const out = new T(a.count * n);
  for (let k = 0; k < a.count; k++) for (let c = 0; c < n; c++) out[k * n + c] = new T(buf.buffer.slice(buf.byteOffset + base + k * stride + c * T.BYTES_PER_ELEMENT, buf.byteOffset + base + k * stride + (c + 1) * T.BYTES_PER_ELEMENT))[0];
  return out;
}

// Gộp đỉnh theo lưới cells³ (giữ hướng pháp tuyến thô để vẫn là mặt phẳng low-poly). Trả { pos, nor, idx } hoặc null nếu hết tam giác.
export function cluster(pos, nor, idx, cells) {
  let lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < pos.length; i += 3) for (let c = 0; c < 3; c++) { lo[c] = Math.min(lo[c], pos[i + c]); hi[c] = Math.max(hi[c], pos[i + c]); }
  const step = Math.max(...hi.map((h, c) => h - lo[c])) / cells || 1;
  const keyOf = new Map(), sums = [], map = new Int32Array(pos.length / 3);
  for (let v = 0; v < pos.length / 3; v++) {
    const k = [0, 1, 2].map((c) => Math.floor((pos[v * 3 + c] - lo[c]) / step)).join(',') + '|' + [0, 1, 2].map((c) => Math.round(nor[v * 3 + c] * 1.5)).join(',');
    if (!keyOf.has(k)) { keyOf.set(k, sums.length); sums.push([0, 0, 0, 0, 0, 0, 0]); }
    const id = keyOf.get(k), s = sums[id];
    for (let c = 0; c < 3; c++) { s[c] += pos[v * 3 + c]; s[3 + c] += nor[v * 3 + c]; }
    s[6]++;
    map[v] = id;
  }
  const tri = new Set(), out = [];
  for (let i = 0; i < idx.length; i += 3) {
    const t = [map[idx[i]], map[idx[i + 1]], map[idx[i + 2]]];
    if (t[0] === t[1] || t[1] === t[2] || t[0] === t[2]) continue; // tam giác suy biến
    const key = [...t].sort((a, b) => a - b).join(',');
    if (tri.has(key)) continue;
    tri.add(key); out.push(...t);
  }
  if (!out.length) return null;
  const p = new Float32Array(sums.length * 3), n = new Float32Array(sums.length * 3);
  sums.forEach((s, i) => {
    const l = Math.hypot(s[3], s[4], s[5]) || 1;
    for (let c = 0; c < 3; c++) { p[i * 3 + c] = s[c] / s[6]; n[i * 3 + c] = s[3 + c] / l; }
  });
  return { pos: p, nor: n, idx: Uint16Array.from(out) };
}

// Thay mọi primitive bằng bản đã gộp đỉnh, chọn lưới thô dần đến khi ≤ max tam giác.
function decimate(json, buffers, max) {
  const prims = json.meshes.flatMap((m) => m.primitives);
  const src = prims.map((p) => ({ pos: read(json, buffers, p.attributes.POSITION), nor: read(json, buffers, p.attributes.NORMAL), idx: p.indices != null ? read(json, buffers, p.indices) : Uint32Array.from({ length: json.accessors[p.attributes.POSITION].count }, (_, i) => i) }));
  const count = (r) => r.reduce((s, x) => s + (x ? x.idx.length / 3 : 0), 0);
  let res = null;
  for (let cells = 64; cells >= 4; cells = Math.floor(cells * 0.85)) {
    res = src.map((s) => cluster(s.pos, s.nor, s.idx, cells));
    if (count(res) <= max) break;
  }
  if (count(res) > max) throw new Error(`không giảm được xuống ${max} tam giác`);
  // dữ liệu mới vào 1 buffer thêm ở cuối; toGlb chỉ giữ phần được dùng
  const chunks = [];
  let off = 0;
  const add = (arr, type, comp, target, minmax) => {
    const b = Buffer.from(arr.buffer, arr.byteOffset, arr.byteLength), pad = (4 - (off % 4)) % 4;
    if (pad) { chunks.push(Buffer.alloc(pad)); off += pad; }
    json.bufferViews.push({ buffer: buffers.length, byteOffset: off, byteLength: b.length, target });
    chunks.push(b); off += b.length;
    const a = { bufferView: json.bufferViews.length - 1, componentType: comp, count: arr.length / SIZE[type], type };
    if (minmax) { a.min = [0, 1, 2].map((c) => Math.min(...arr.filter((_, i) => i % 3 === c))); a.max = [0, 1, 2].map((c) => Math.max(...arr.filter((_, i) => i % 3 === c))); }
    json.accessors.push(a);
    return json.accessors.length - 1;
  };
  for (const m of json.meshes) m.primitives = m.primitives.map((p) => {
    const r = res[prims.indexOf(p)];
    if (!r) return null;
    return { ...p, attributes: { POSITION: add(r.pos, 'VEC3', 5126, 34962, true), NORMAL: add(r.nor, 'VEC3', 5126, 34962) }, indices: add(r.idx, 'SCALAR', 5123, 34963) };
  }).filter(Boolean);
  buffers.push(Buffer.concat(chunks));
}

function main(srcDir) {
  const outDir = 'public/assets/weapons';
  fs.mkdirSync(outDir, { recursive: true });
  const list = [];
  for (const [weapon, { file: srcFile, source, kinds = ['view', 'world'] }] of Object.entries(PICK)) {
    for (const kind of kinds) {
      const { json, buffers } = readGltf(path.join(srcDir, srcFile));
      if (!(json.images || []).length) for (const m of json.meshes) for (const p of m.primitives) delete p.attributes.TEXCOORD_0;
      if (kind === 'world' && gltfInfo(path.join(srcDir, srcFile)).triangles > MAX_WORLD) decimate(json, buffers, MAX_WORLD);
      const file = `weapons/${weapon}-${kind}.glb`;
      fs.writeFileSync(path.join('public/assets', file), toGlb(json, buffers));
      const info = gltfInfo(path.join('public/assets', file));
      list.push({ id: `${weapon}-${kind}`, weapon, kind, file, triangles: info.triangles, bytes: info.fileBytes, v: fileVersion(path.join('public/assets', file)), source, license: 'CC0 1.0' });
    }
  }
  const mf = 'public/assets/manifest.json', m = JSON.parse(fs.readFileSync(mf, 'utf8'));
  m.weapons = list;
  fs.writeFileSync(mf, JSON.stringify(m, null, 2) + '\n');
  console.table(list.map(({ id, triangles, bytes }) => ({ id, triangles, bytes })));
}

if (process.argv[2] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) main(process.argv[2]);
