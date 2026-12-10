// Đọc file .glb / .gltf (không thư viện ngoài): số tam giác, đỉnh, texture, vật liệu, hoạt ảnh, dung lượng.
// Dùng: node scripts/glb-info.js <file...>   (in JSON). Test dùng lại hàm gltfInfo.
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Trả { json, bin: Buffer|null, buffers: Buffer[] }
export function readGltf(file) {
  const raw = fs.readFileSync(file);
  if (raw.readUInt32LE(0) === 0x46546c67) { // 'glTF' → .glb
    let off = 12, json = null, bin = null;
    while (off < raw.length) {
      const len = raw.readUInt32LE(off), type = raw.readUInt32LE(off + 4), data = raw.subarray(off + 8, off + 8 + len);
      if (type === 0x4e4f534a) json = JSON.parse(data.toString('utf8'));
      else if (type === 0x004e4942) bin = data;
      off += 8 + len;
    }
    return { json, buffers: (json.buffers || []).map((b, i) => (i === 0 && !b.uri ? bin : loadUri(b.uri, file))) };
  }
  const json = JSON.parse(raw.toString('utf8'));
  return { json, buffers: (json.buffers || []).map((b) => loadUri(b.uri, file)) };
}
function loadUri(uri, file) {
  if (!uri) return Buffer.alloc(0);
  const m = /^data:[^;]*;base64,(.*)$/.exec(uri);
  return m ? Buffer.from(m[1], 'base64') : fs.readFileSync(path.join(path.dirname(file), decodeURIComponent(uri)));
}

function imageSize(buf) {
  if (buf.readUInt32BE(0) === 0x89504e47) return [buf.readUInt32BE(16), buf.readUInt32BE(20)]; // PNG
  for (let i = 2; i < buf.length - 9;) { // JPEG: tìm SOF
    if (buf[i] !== 0xff) return null;
    const mk = buf[i + 1], len = buf.readUInt16BE(i + 2);
    if (mk >= 0xc0 && mk <= 0xc3) return [buf.readUInt16BE(i + 7), buf.readUInt16BE(i + 5)];
    i += 2 + len;
  }
  return null;
}

export function gltfInfo(file) {
  const { json, buffers } = readGltf(file);
  const acc = json.accessors || [], views = json.bufferViews || [];
  let tris = 0, verts = 0;
  for (const m of json.meshes || []) for (const p of m.primitives) {
    const n = p.indices != null ? acc[p.indices].count : acc[p.attributes.POSITION].count;
    if ((p.mode ?? 4) === 4) tris += n / 3;
    verts += acc[p.attributes.POSITION].count;
  }
  const images = (json.images || []).map((im) => {
    let buf = null;
    if (im.bufferView != null) { const v = views[im.bufferView]; buf = buffers[v.buffer].subarray(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength); }
    else if (im.uri) buf = loadUri(im.uri, file);
    return { name: im.name ?? null, size: buf ? imageSize(buf) : null, bytes: buf?.length ?? 0 };
  });
  // dung lượng dữ liệu hoạt ảnh (input + output của sampler)
  const animAcc = new Set();
  for (const a of json.animations || []) for (const s of a.samplers) { animAcc.add(s.input); animAcc.add(s.output); }
  const accBytes = (i) => { const a = acc[i]; const comp = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 }[a.componentType]; const n = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 }[a.type]; return a.count * comp * n; };
  let animBytes = 0; for (const i of animAcc) animBytes += accBytes(i);
  const duration = (a) => Math.max(...a.samplers.map((s) => acc[s.input].max?.[0] ?? 0));
  return {
    file: path.basename(file),
    fileBytes: fs.statSync(file).size,
    binBytes: buffers.reduce((s, b) => s + (b?.length ?? 0), 0),
    animBytes,
    triangles: tris,
    vertices: verts,
    meshes: (json.meshes || []).map((m) => m.name),
    materials: (json.materials || []).map((m) => m.name),
    images,
    skins: (json.skins || []).map((s) => ({ name: s.name ?? null, joints: s.joints.length })),
    animations: (json.animations || []).map((a) => ({ name: a.name, s: Math.round(duration(a) * 100) / 100 })),
  };
}

// Gói lại glTF: chỉ giữ bufferView được dùng, ghi 1 buffer nhị phân → .glb
export function toGlb(json, buffers) {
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


if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  for (const f of process.argv.slice(2)) console.log(JSON.stringify(gltfInfo(f)));
}

// Mã phiên bản theo nội dung file: bộ nạp gắn ?v=<mã> nên server cho cache dài hạn mà sửa file vẫn không dính bản cũ.
export const fileVersion = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').slice(0, 10);
