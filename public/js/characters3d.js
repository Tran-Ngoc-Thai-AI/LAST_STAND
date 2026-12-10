// Nhân vật 3D có hoạt ảnh (v2 Phase 12), dùng cho trận đấu và khu xem trước ở sảnh. Chỉ để nhìn:
// hộp trúng đạn vẫn do shared/physics.js quyết định. Thiếu model → makeCharacter trả null, nơi gọi vẽ hình khối.
import * as THREE from '/vendor/three.module.js';
import { clone } from '/vendor/addons/utils/SkeletonUtils.js';
import { mergeGeometries } from '/vendor/addons/utils/BufferGeometryUtils.js';
import { C } from '/shared/constants.js';

const H = C.PLAYER_HEIGHT, LEG = 0.84; // LEG: hông → mắt cá (m) của các mẫu sau khi co về cao H
const LOWER = /^(Root|Body|Hips|UpperLeg|LowerLeg|Foot|PT)/; // xương thân dưới (tên đã bỏ dấu chấm, vd UpperLegL): hoạt ảnh bắn / đánh / trúng đạn không đụng tới
const ONE_SHOT = ['shoot', 'melee', 'hit'];
const upperCache = new WeakMap();
const upper = (clip) => upperCache.get(clip) ?? upperCache.set(clip, new THREE.AnimationClip(clip.name + '_upper', clip.duration, clip.tracks.filter((t) => !LOWER.test(t.name)))).get(clip);
const heights = new WeakMap();
const REST_MAT = new THREE.MeshLambertMaterial({ vertexColors: true });

// Gộp các lưới của 1 file (cache theo file): màu vật liệu → thuộc tính màu theo đỉnh. Lỗi gộp → null (vẽ hình khối).
const merged = new WeakMap();
function mergedParts(g, tint) {
  if (merged.has(g)) return merged.get(g);
  const list = { tint: [], rest: [] };
  g.scene.traverse((o) => {
    if (!o.isSkinnedMesh) return;
    const geo = o.geometry.clone();
    for (const k of Object.keys(geo.attributes)) if (!['position', 'normal', 'skinIndex', 'skinWeight'].includes(k)) geo.deleteAttribute(k);
    const n = geo.attributes.position.count, col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) o.material.color.toArray(col, i * 3);
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    (o.material.name === tint ? list.tint : list.rest).push(geo);
  });
  const rest = list.rest.length ? mergeGeometries(list.rest) : null, tintGeo = list.tint.length ? mergeGeometries(list.tint) : null;
  const out = rest && (tintGeo || !list.tint.length) ? { rest, tint: tintGeo } : null;
  merged.set(g, out);
  return out;
}

// models = Map từ loadAssets (có .manifest). Trả { root, mixer, act, bones, base } hoặc null.
export function makeCharacter(models, id, color) {
  const g = models?.get(id), a = models?.get('anims'), mf = models?.manifest;
  const info = mf?.characters?.find((c) => c.id === id), clips = mf?.animations?.[0]?.clips;
  if (!g?.scene || !a?.animations?.length || !info || !clips) return null;
  if (!heights.has(g)) heights.set(g, new THREE.Box3().setFromObject(g.scene).getSize(new THREE.Vector3()).y || H);
  const parts = mergedParts(g, info.tint);
  if (!parts) return null;
  // ~12 lưới (mỗi màu vật liệu 1 lưới) → 2 lưới dùng chung 1 Skeleton: áo (tô màu đã chọn) + phần còn lại (màu theo đỉnh).
  // Ít lệnh vẽ và ít lần tính xương hơn nhiều; Lambert như map v1 (gói chỉ có màu, không texture).
  const model = clone(g.scene), old = [];
  model.traverse((o) => { if (o.isSkinnedMesh) old.push(o); });
  const first = old[0], parent = first.parent;
  for (const o of old) o.removeFromParent();
  for (const [geo, mat] of [[parts.rest, REST_MAT], [parts.tint, new THREE.MeshLambertMaterial({ color })]]) {
    if (!geo) continue;
    const m = new THREE.SkinnedMesh(geo, mat);
    m.frustumCulled = false; // hộp bao của lưới có xương không theo hoạt ảnh (nơi gọi tự loại model ngoài khung nhìn)
    parent.add(m);
    m.bind(first.skeleton, first.bindMatrix);
  }
  model.rotation.y = Math.PI; // model nhìn về +z, game nhìn về −z
  model.scale.setScalar(H / heights.get(g));
  const root = new THREE.Group();
  root.add(model);
  const mixer = new THREE.AnimationMixer(model), act = {};
  for (const [k, name] of Object.entries(clips)) {
    const clip = a.animations.find((c) => c.name === name);
    if (!clip) continue;
    const x = (act[k] = mixer.clipAction(ONE_SHOT.includes(k) ? upper(clip) : clip));
    if (ONE_SHOT.includes(k) || k === 'death') { x.setLoop(THREE.LoopOnce); x.clampWhenFinished = k === 'death'; }
  }
  const bone = (n) => model.getObjectByName(THREE.PropertyBinding.sanitizeNodeName(n)); // GLTFLoader bỏ dấu chấm trong tên
  const bones = { body: bone('Body'), feet: [bone('Foot.L'), bone('Foot.R')], thighs: [bone('UpperLeg.L'), bone('UpperLeg.R')], shins: [bone('LowerLeg.L'), bone('LowerLeg.R')], torso: bone('Torso'), chest: bone('Chest'), hand: bone('Wrist.R') };
  // các xương code chỉnh: giá trị trước khi chỉnh, khôi phục mỗi khung (hoạt ảnh không có track cho mọi xương → không thì cộng dồn)
  const rest = [bones.body, bones.torso, bones.chest, ...bones.feet, ...bones.thighs, ...bones.shins].filter(Boolean).map((b) => [b, b.position.clone(), b.quaternion.clone()]);
  return { root, model, mixer, act, bones, rest, base: null, hitAt: -1e9 };
}

export const oneShot = (c, k) => c?.act[k]?.reset().play();

// s = { alive, speed (m/s), h (chiều cao hiện tại), air, pitch, melee (đang cầm đồ cận chiến) }
export function animate(c, s, dt, now = performance.now()) {
  const crouch = Math.max(0, Math.min(1, (H - (s.h ?? H)) / (H - C.CROUCH_HEIGHT)));
  const want = !s.alive ? 'death' : s.speed > 3.5 ? 'run' : s.speed > 0.4 ? 'walk' : s.melee ? 'idleMelee' : 'idle';
  if (want !== c.base && c.act[want]) {
    const next = c.act[want].reset().play(), prev = c.act[c.base];
    if (prev) next.crossFadeFrom(prev, 0.2, false);
    c.base = want;
  }
  if (c.act.walk) c.act.walk.timeScale = Math.max(0.6, s.speed / 2.2);
  // bỏ phần code chỉnh ở khung trước: trả về đúng giá trị mixer đã ghi (mixer chỉ ghi khi giá trị của nó đổi,
  // nên phải trả về giá trị của mixer chứ không phải tư thế gốc), rồi lưu lại giá trị mới của mixer
  for (const [b, p, q] of c.rest) { b.position.copy(p); b.quaternion.copy(q); }
  c.mixer.update(dt);
  for (const [b, p, q] of c.rest) { p.copy(b.position); q.copy(b.quaternion); }
  if (!s.alive) return;
  // ngồi / nhảy bằng code (gói không có hoạt ảnh ngồi). Bàn chân là đích IK gắn vào Root, không theo ống chân:
  // ngồi = hạ thân (Body) xuống theo chiều cao vật lý, nhảy = co bàn chân lên; đùi / gối gập để ống chân chạm bàn chân.
  // 0.75: phần còn lại do thân cúi → đỉnh đầu ≈ chiều cao hộp trúng đạn khi ngồi
  const drop = crouch * (H - C.CROUCH_HEIGHT) * 0.75, tuck = s.air && !crouch ? 0.25 : 0;
  const bend = Math.acos(Math.max(-1, 1 - (drop + tuck) / LEG));
  moveY(c.bones.body, -drop);
  for (const b of c.bones.feet) moveY(b, tuck);
  for (const b of c.bones.thighs) bendX(c.model, b, -bend);
  for (const b of c.bones.shins) bendX(c.model, b, bend * 2);
  // thân trên xoay theo hướng ngắm lên / xuống; trúng đạn: giật ngực ~150ms
  const hit = Math.max(0, 1 - (now - c.hitAt) / 150);
  bendX(c.model, c.bones.torso, -s.pitch * 0.5 + crouch * 0.25);
  bendX(c.model, c.bones.chest, -s.pitch * 0.5 - hit * 0.5);
}

// Xoay xương quanh trục ngang của model (góc dương: thân gập tới trước; âm: đùi đưa tới trước).
// Trục riêng của từng xương trong gói này nằm chéo, nên đổi trục ngang của model sang không gian xương cha rồi xoay.
const _q = new THREE.Quaternion(), _w = new THREE.Quaternion(), _ax = new THREE.Vector3(), _v = new THREE.Vector3();
// dời xương lên / xuống dy mét theo phương thẳng đứng của thế giới
function moveY(bone, dy) {
  if (!bone || !dy) return;
  bone.getWorldPosition(_v); _v.y += dy;
  bone.position.copy(bone.parent.worldToLocal(_v));
}
function bendX(model, bone, a) {
  if (!bone || !a) return;
  _ax.set(1, 0, 0).applyQuaternion(model.getWorldQuaternion(_w));
  _ax.applyQuaternion(bone.parent.getWorldQuaternion(_w).invert());
  bone.quaternion.premultiply(_q.setFromAxisAngle(_ax, a));
}
