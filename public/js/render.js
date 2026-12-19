// Vẽ 3D bằng three.js. Không chứa logic game.
import * as THREE from '/vendor/three.module.js';
import { C } from '/shared/constants.js';
import { rayWorld } from '/shared/physics.js';
import { mayBeSeen } from '/shared/cells.js';
import { WEAPONS } from '/shared/weapons.js';
import { makeCharacter, animate, oneShot } from './characters3d.js';
import { weaponModel, WEAPON_LEN } from './weapons3d.js';
import { createPool } from './fx-pool.js';
import { HAND_POSE } from './hands.js';
import { mergeGeometries } from '/vendor/addons/utils/BufferGeometryUtils.js';
import { startTier, lowerTier, modelLevel, LOD_ANIM_EVERY } from './settings.js';

const ITEM_LEN = { pistol: 0.2, revolver: 0.25, smg: 0.4, shotgun: 0.6, sniper: 0.8 };
const METAL = new Set(['pillar', 'rail', 'stair']);
const ITEM_COLORS = { health: 0xe8e8e8, pistol: 0x9aa3ad, revolver: 0x7b7f86, smg: 0x5f6b75, shotgun: 0x8a5a2b, sniper: 0x4a5a3a };
const COLORS = { wall: 0x8a9099, floor: 0x9aa0a8, crate: 0xb08850, pillar: 0x8a919c, rail: 0xd9822b, stair: 0xa0a7b0, ground: 0x7a7d80,
  earth: 0x6f7a55, plank: 0xa07a52, plaster: 0xc9bd9f, brick: 0x9a5a48, roof: 0x5a4a4a, hedge: 0x3f6b35, car: 0x5b6f8c, container: 0x3f7f8a }; // v8: map Dinh Thự

// Texture tự vẽ bằng canvas (không dùng ảnh ngoài): bê tông, sàn lưới thép, thép chống trượt, gỗ thùng, thép đinh tán.
// Ảnh xám để màu vật liệu (COLORS) nhuộm lên. size = số mét một ô texture phủ.
function canvasTexture(size, draw) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  draw(g, 128);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1 / size, 1 / size);
  t.anisotropy = 4;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
let seed = 1;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
function speckle(g, n, a, b) {
  g.fillStyle = `rgb(${a},${a},${a})`; g.fillRect(0, 0, n, n);
  for (let i = 0; i < 900; i++) { const v = a + (rnd() - 0.5) * b; g.fillStyle = `rgba(${v},${v},${v},.6)`; g.fillRect(rnd() * n, rnd() * n, 2, 2); }
}
const TEX = {
  concrete: () => canvasTexture(2, (g, n) => {
    speckle(g, n, 200, 60);
    for (let i = 0; i < 5; i++) { g.fillStyle = `rgba(60,55,50,${0.05 + rnd() * 0.08})`; g.beginPath(); g.ellipse(rnd() * n, rnd() * n, 10 + rnd() * 25, 6 + rnd() * 15, 0, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 3; g.strokeRect(1, 1, n - 2, n - 2);
    g.fillStyle = 'rgba(0,0,0,.35)'; for (const [x, y] of [[10, 10], [n - 10, 10], [10, n - 10], [n - 10, n - 10]]) { g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); }
  }),
  tiles: () => canvasTexture(4, (g, n) => {
    speckle(g, n, 185, 50);
    g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 2;
    for (const v of [1, n / 2]) { g.beginPath(); g.moveTo(v, 0); g.lineTo(v, n); g.moveTo(0, v); g.lineTo(n, v); g.stroke(); }
  }),
  grate: () => canvasTexture(1, (g, n) => {
    g.fillStyle = '#9a9a9a'; g.fillRect(0, 0, n, n);
    g.strokeStyle = '#3a3a3a'; g.lineWidth = 4;
    for (let v = 8; v < n; v += 16) { g.beginPath(); g.moveTo(v, 0); g.lineTo(v, n); g.moveTo(0, v); g.lineTo(n, v); g.stroke(); }
  }),
  diamond: () => canvasTexture(1, (g, n) => {
    speckle(g, n, 175, 30);
    g.fillStyle = 'rgba(255,255,255,.35)';
    for (let y = 0; y < n; y += 16) for (let x = (y / 16) % 2 ? 8 : 0; x < n; x += 16) { g.save(); g.translate(x + 4, y + 8); g.rotate(0.6); g.fillRect(-5, -1.5, 10, 3); g.restore(); }
  }),
  wood: () => canvasTexture(2, (g, n) => {
    g.fillStyle = '#c8c8c8'; g.fillRect(0, 0, n, n);
    for (let y = 0; y < n; y += 16) { g.fillStyle = `rgba(80,60,40,${0.1 + rnd() * 0.15})`; g.fillRect(0, y, n, 15); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(0, y + 15, n, 1); }
    g.strokeStyle = 'rgba(40,30,20,.7)'; g.lineWidth = 8; g.strokeRect(4, 4, n - 8, n - 8);
    g.beginPath(); g.moveTo(8, 8); g.lineTo(n - 8, n - 8); g.stroke();
  }),
  metal: () => canvasTexture(1, (g, n) => {
    speckle(g, n, 190, 25);
    g.fillStyle = 'rgba(0,0,0,.4)'; for (let v = 10; v < n; v += 36) { g.beginPath(); g.arc(8, v, 3, 0, 7); g.arc(n - 8, v, 3, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 2; g.strokeRect(1, 1, n - 2, n - 2);
  }),
  planks: () => canvasTexture(2, (g, n) => {
    speckle(g, n, 200, 30);
    for (let y = 0; y < n; y += 16) { g.fillStyle = `rgba(60,40,20,${0.05 + rnd() * 0.15})`; g.fillRect(0, y, n, 16); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, y, n, 1); g.fillRect(rnd() * n, y, 1, 16); }
  }),
  soil: () => canvasTexture(4, (g, n) => {
    speckle(g, n, 190, 70);
    for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(30,40,10,${0.05 + rnd() * 0.08})`; g.beginPath(); g.ellipse(rnd() * n, rnd() * n, 6 + rnd() * 16, 4 + rnd() * 10, rnd() * 3, 0, 7); g.fill(); }
  }),
  bricks: () => canvasTexture(1, (g, n) => {
    speckle(g, n, 195, 50);
    g.fillStyle = 'rgba(40,35,30,.45)';
    for (let y = 0, k = 0; y < n; y += 32, k++) { g.fillRect(0, y, n, 3); for (let x = k % 2 ? 32 : 0; x < n; x += 64) g.fillRect(x, y, 3, 32); }
  }),
};
const TEX_OF = { wall: 'concrete', floor: 'grate', crate: 'wood', pillar: 'metal', rail: 'metal', stair: 'diamond', ground: 'tiles', earth: 'soil', hedge: 'soil', plaster: 'soil', brick: 'bricks', plank: 'planks', roof: 'tiles', car: 'metal', container: 'metal' };

// UV theo kích thước thật (1 ô lưới = 1m) để texture không bị kéo giãn trên hộp lớn.
function worldUV(geo, w, h, d) {
  const n = geo.attributes.normal, p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    const x = p.getX(i) + w / 2, y = p.getY(i) + h / 2, z = p.getZ(i) + d / 2;
    if (Math.abs(n.getX(i)) > 0.5) uv.setXY(i, z, y);
    else if (Math.abs(n.getY(i)) > 0.5) uv.setXY(i, x, z);
    else uv.setXY(i, x, y);
  }
}

function label(text, color = '#ffb347') {
  const c = document.createElement('canvas');
  const g = c.getContext('2d');
  g.font = '600 28px system-ui';
  c.width = Math.ceil(g.measureText(text).width) + 16; c.height = 40;
  g.font = '600 28px system-ui';
  g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = color; g.textBaseline = 'middle'; g.fillText(text, 8, 21);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthWrite: false }));
  s.scale.set(c.width / 80, c.height / 80, 1);
  return s;
}

const PALETTE = [0xd9534f, 0x5bc0de, 0x5cb85c, 0xf0ad4e, 0x9b59b6, 0x1abc9c, 0xe67e22, 0x95a5a6, 0xf1c40f, 0x3498db];
const boxGeo = new THREE.BoxGeometry(1, 1, 1);
// Hình khối v1: bản dự phòng khi thiếu model, và bản đơn giản (LOD) khi ở xa / chất lượng Thấp.
function avatar(p, models) {
  const g = new THREE.Group(), box = new THREE.Group();
  g.add(box);
  const color = new THREE.MeshLambertMaterial({ color: p.color ?? PALETTE[p.id % PALETTE.length] });
  const dark = new THREE.MeshLambertMaterial({ color: 0x2b2f36 });
  const part = (mat, x, y, z, w, h, d) => { const m = new THREE.Mesh(boxGeo, mat); m.position.set(x, y, z); m.scale.set(w, h, d); box.add(m); return m; };
  // tay/chân treo ở khớp (hông, vai) để đung đưa khi chạy
  const limb = (mat, x, y, w, h) => { const j = new THREE.Group(); j.position.set(x, y, 0); const m = new THREE.Mesh(boxGeo, mat); m.position.y = -h / 2; m.scale.set(w, h, w); j.add(m); box.add(j); return j; };
  const legs = [limb(dark, -0.13, 0.9, 0.22, 0.9), limb(dark, 0.13, 0.9, 0.22, 0.9)];
  const arms = [limb(color, -0.45, 1.42, 0.16, 0.6), limb(color, 0.45, 1.42, 0.16, 0.6)];
  part(color, 0, 1.15, 0, 0.7, 0.6, 0.4);        // thân
  part(color, 0, 1.6, 0, 0.36, 0.36, 0.36);      // đầu
  part(dark, 0, 1.62, -0.17, 0.3, 0.1, 0.05);    // kính che mặt
  g.userData.gun = part(dark, 0.3, 1.2, -0.35, 0.12, 0.14, 0.6); // súng
  const ch = makeCharacter(models, p.character, p.color);
  if (ch) g.add(ch.root);
  Object.assign(g.userData, { legs, arms, phase: 0, last: null, box, ch, key: avatarKey(p, models) });
  const l = label(p.name, p.ally ? '#7ddc7d' : undefined); // v8: đồng đội tên xanh lá
  l.position.y = 2.1;
  g.add(l);
  g.userData.label = l;
  return g;
}
const avatarKey = (p, models) => `${p.name}|${p.character}|${p.color}|${!!p.ally}|${models?.size ?? 0}`; // đổi → dựng lại
const frustum = new THREE.Frustum(), viewProj = new THREE.Matrix4(), bodySphere = new THREE.Sphere(new THREE.Vector3(), 1.3);

export function createRenderer(canvas, { low }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !low, powerPreference: 'high-performance' });
  let pixelRatio = Math.min(devicePixelRatio, low ? 1 : 2), baseFov = 60, quality = 'auto', decorOn = true, modelTier = startTier('auto', low);
  renderer.setPixelRatio(pixelRatio);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1b1f25);
  scene.fog = new THREE.Fog(0x1b1f25, 15, low ? 55 : 100);
  const camera = new THREE.PerspectiveCamera(60, 1, 0.05, low ? 60 : 110);
  camera.rotation.order = 'YXZ';
  scene.add(new THREE.HemisphereLight(0xc8d8ff, 0x3a3020, 1.1), new THREE.AmbientLight(0xffffff, 0.8));
  const sun = new THREE.DirectionalLight(0xffe2b0, 1.4);
  sun.position.set(30, 50, 20);
  scene.add(sun);
  const texs = {};
  const mats = {};
  const mat = (t) => { const type = t.startsWith('crate') ? 'crate' : t; return (mats[type] ||= new THREE.MeshLambertMaterial({ color: COLORS[type] ?? 0x888888, map: (texs[TEX_OF[type] ?? 'concrete'] ||= TEX[TEX_OF[type] ?? 'concrete']()) })); }; // crate_small / crate_large dùng chung gỗ
  let level = null, models = null;
  const avatars = new Map();
  scene.add(camera);

  // Vũ khí góc nhìn thứ nhất + chớp lửa nòng
  const view = new THREE.Group();
  const VIEW_X = 0.2, VIEW_Y = -0.2, VIEW_Z = -0.3; // v7: không vẽ tay, súng kéo gần camera hơn (v6: 0.28, −0.26, −0.5)
  view.position.set(VIEW_X, VIEW_Y, VIEW_Z);
  let bigX = 0, bigY = 0; // v7: súng to (trừ súng lục / ổ quay / dao) hạ thấp và dạt phải để thấy map nhiều hơn
  camera.add(view);
  const metal = new THREE.MeshLambertMaterial({ color: 0x3a3f47 }), orange = new THREE.MeshLambertMaterial({ color: 0xb5651d }), wood = new THREE.MeshLambertMaterial({ color: 0x6b4423 });
  // Súng góc nhìn thứ nhất dựng từ hộp: nòng dài l, báng/tay cầm.
  function gun(w, h, l, stock = 0, stockMat = metal) {
    const g = new THREE.Group();
    const a = new THREE.Mesh(boxGeo, metal); a.scale.set(w, h, l); a.position.z = 0.15 - l / 2;
    const b = new THREE.Mesh(boxGeo, metal); b.scale.set(w * 0.85, 0.16, 0.07); b.position.set(0, -0.1, 0.08);
    g.add(a, b);
    g.userData.len = l;
    if (stock) { const s = new THREE.Mesh(boxGeo, stockMat); s.scale.set(w, h * 1.4, stock); s.position.set(0, -0.03, 0.15 + stock / 2); g.add(s); }
    return g;
  }
  const vm = {
    // shortcut: dao tạm bằng hình khối (lưỡi + cán), model thật ở Phase 13
    knife: (() => { const g = new THREE.Group(); const b = new THREE.Mesh(boxGeo, metal); b.scale.set(0.015, 0.05, 0.24); b.position.z = -0.17; const h = new THREE.Mesh(boxGeo, orange); h.scale.set(0.03, 0.04, 0.11); g.add(b, h); g.rotation.x = 0.3; return g; })(),
    pistol: gun(0.07, 0.09, 0.3),
    revolver: gun(0.08, 0.1, 0.36),
    smg: gun(0.08, 0.12, 0.45, 0.12),
    shotgun: gun(0.09, 0.1, 0.7, 0.3, wood),
    sniper: gun(0.07, 0.09, 0.85, 0.3, wood),
    rifle: gun(0.07, 0.11, 0.7, 0.25), ak47: gun(0.07, 0.11, 0.65, 0.25, wood), bullpup: gun(0.08, 0.12, 0.6),
    smg2: gun(0.07, 0.1, 0.32), sawedoff: gun(0.09, 0.1, 0.45, 0.15, wood), marksman: gun(0.07, 0.09, 0.8, 0.3),
  };
  for (const g of Object.values(vm)) { g.visible = false; view.add(g); }
  // Model thật thay hình khối (thiếu file thì giữ hình khối). Đuôi súng ở z ≈ 0.12, tay phải cầm ngay trước đuôi.
  function buildView() {
    for (const [id, g] of Object.entries(vm)) {
      const m = weaponModel(models, id, 'view');
      if (!m) continue;
      const len = WEAPON_LEN[id];
      g.clear(); g.rotation.set(0, 0, 0);
      m.position.set(0, -0.02, 0.12 - len / 2);
      if (id === 'knife') m.rotation.x = 0.3;
      g.add(m);
      g.userData.len = len;
    }
    weaponShown = null; // tính lại vị trí chớp lửa ở lần weapon() sau
  }

  // v7: tay dựng bằng code: găng tay nắm (lòng bàn tay + khối 4 ngón + ngón cái, gộp 1 lệnh vẽ) + cổ tay áo đậm + cẳng tay thon
  // màu áo. Cẳng tay kéo dài từ cổ tay về phía khuỷu ra ngoài khung hình (sau mặt phẳng gần) nên không thấy đầu cụt.
  // Vị trí theo từng vũ khí: HAND_POSE (hands.js).
  const glove = new THREE.MeshLambertMaterial({ color: 0x3a3e46 }), sleeve = new THREE.MeshLambertMaterial({ color: 0x3d7bd9 }), cuffMat = new THREE.MeshLambertMaterial({ color: 0x25497f });
  const bx = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
  const fingers = (f) => [0, 1, 2, 3].map(f); // 4 ngón tách khe nhỏ cho đọc ra hình bàn tay
  // tay phải ôm báng dọc (báng ở gốc): lòng bàn tay bên phải báng, 4 ngón quấn phía trước, ngón cái vắt trên
  const gripGeo = mergeGeometries([bx(0.024, 0.075, 0.07, 0.028, -0.005, 0.01), ...fingers((i) => bx(0.062, 0.015, 0.024, 0.006, 0.02 - i * 0.018, -0.034)), bx(0.016, 0.016, 0.052, -0.02, 0.034, -0.01)]);
  // tay trái đỡ dưới nòng (nòng ở gốc): lòng bàn tay dưới, 4 ngón quấn lên bên trái, ngón cái bên phải
  const supportGeo = mergeGeometries([bx(0.056, 0.022, 0.075, 0, -0.035, 0.005), ...fingers((i) => bx(0.018, 0.05, 0.015, -0.033, -0.012, -0.027 + i * 0.018)), bx(0.016, 0.016, 0.05, 0.03, -0.004, -0.004)]);
  const foreGeo = new THREE.CylinderGeometry(0.034, 0.06, 1, 10, 1, true).translate(0, -0.5, 0); // cổ tay ở gốc, khuỷu theo −y
  const cuffGeo = new THREE.CylinderGeometry(0.041, 0.043, 0.035, 10).translate(0, -0.02, 0);
  const UP = new THREE.Vector3(0, 1, 0);
  function arm(geo, wrist, toElbow) {
    const g = new THREE.Group(), q = new THREE.Quaternion().setFromUnitVectors(UP, new THREE.Vector3(...toElbow).normalize().negate());
    const fore = new THREE.Mesh(foreGeo, sleeve), cuff = new THREE.Mesh(cuffGeo, cuffMat);
    for (const m of [fore, cuff]) { m.position.set(...wrist); m.quaternion.copy(q); }
    fore.scale.y = 0.85;
    g.add(new THREE.Mesh(geo, glove), fore, cuff);
    // v7: không gắn vào view (người chơi chọn bỏ tay, chỉ kéo súng gần); giữ nhóm để HAND_POSE / handInfo vẫn chạy
    return g;
  }
  const rightHand = arm(gripGeo, [0.03, -0.035, 0.045], [0.65, -0.45, 0.6]), leftHand = arm(supportGeo, [-0.01, -0.065, 0.04], [-0.55, -0.8, 0.3]);
  const flash = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffd27a }));
  flash.position.set(0, 0.02, -0.22);
  flash.visible = false;
  view.add(flash);
  let flashUntil = 0, swingUntil = 0, recoilUntil = 0, recoilAmt = 1, weaponShown = null, bobPhase = 0, bobAmt = 0, lowAmt = 0, drawAt = 0, stabUntil = 0, lastFx = 0;
  buildView();
  const thrown = [];

  // Đồ trên map, vết đạn, vệt đạn
  const itemGroup = new THREE.Group(), fx = new THREE.Group();
  scene.add(itemGroup, fx);
  const itemMats = {};
  const glowMat = new THREE.SpriteMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,210,120,.35)'); r.addColorStop(1, 'rgba(255,210,120,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })(), blending: THREE.AdditiveBlending, depthWrite: false });
  const decalMat = new THREE.MeshBasicMaterial({ color: 0x111111 });
  const decalGeo = new THREE.BoxGeometry(0.1, 0.1, 0.1);
  const decals = [], tracers = [];
  // hạt hiệu ứng: 1 InstancedMesh cho cả bộ (1 lệnh vẽ dù bao nhiêu hạt)
  const pool = createPool(), tmpV = new THREE.Vector3(), tmpR = new THREE.Vector3(), tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpS = new THREE.Vector3();
  const fxMesh = new THREE.InstancedMesh(boxGeo, new THREE.MeshBasicMaterial(), pool.max);
  fxMesh.frustumCulled = false; fxMesh.count = 0;
  scene.add(fxMesh);
  const FX_LOOK = { shell: [0xd4a017, 0.012, 0.012, 0.03], smoke: [0x9a9a9a, 0.03, 0.03, 0.03], spark: [0xffd27a, 0.015, 0.015, 0.015] };
  const fxColor = new THREE.Color();
  let mapBoxes = [], curMap = null, pierceFx = 0, lastPierce = null, tracerMs = 60; // tracerMs: test kéo dài để chụp ảnh
  const sparks = (x, y, z, n) => { for (let i = 0; i < n; i++) pool.spawn({ kind: 'spark', x, y, z, vx: (Math.random() - 0.5) * 4, vy: Math.random() * 3, vz: (Math.random() - 0.5) * 4 }); };

  function setMap(map) {
    if (level) { scene.remove(level); level.traverse((o) => o.geometry?.dispose()); }
    fx.clear(); decals.length = 0; tracers.length = 0; itemGroup.clear(); pool.items.length = 0;
    mapBoxes = map.boxes; curMap = map;
    level = new THREE.Group();
    const sx = map.bounds.maxX - map.bounds.minX + 2, sz = map.bounds.maxZ - map.bounds.minZ + 2;
    const groundGeo = new THREE.PlaneGeometry(sx, sz);
    const uv = groundGeo.attributes.uv; // 1 đơn vị UV = 1m như các hộp
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * sx, uv.getY(i) * sz);
    const ground = new THREE.Mesh(groundGeo, mat('ground'));
    ground.rotation.x = -Math.PI / 2;
    level.add(ground);
    decorate(map);
    const byMat = new Map(); // v8: gộp hộp cùng vật liệu thành 1 lưới → vài lệnh vẽ dù map có bao nhiêu hộp
    for (const b of map.boxes) {
      const geo = new THREE.BoxGeometry(b.w, b.h, b.d), k = mat(b.type);
      worldUV(geo, b.w, b.h, b.d);
      geo.translate(b.x, b.y + b.h / 2, b.z);
      if (byMat.has(k)) byMat.get(k).push(geo); else byMat.set(k, [geo]);
    }
    for (const [k, geos] of byMat) {
      const m = new THREE.Mesh(mergeGeometries(geos), k);
      m.matrixAutoUpdate = false;
      level.add(m);
      for (const g of geos) g.dispose();
    }
    scene.add(level);
  }

  // Trang trí công nghiệp chỉ để nhìn (không va chạm, đặt cao quá tầm với): đường ống, đèn, quạt thông gió trên tường biên.
  const fans = [];
  function decorate(map) {
    fans.length = 0;
    const b = map.bounds, g0 = map.groundY ?? 0, pipeMat = new THREE.MeshLambertMaterial({ color: 0x6d747d }), redPipe = new THREE.MeshLambertMaterial({ color: 0x8b3a2a });
    const lampMat = new THREE.MeshBasicMaterial({ color: 0xfff1c9 }), housing = new THREE.MeshLambertMaterial({ color: 0x2e3238 });
    const sides = [ // [tâm x, tâm z, chiều dài, quay theo trục]
      [(b.minX + b.maxX) / 2, b.minZ + 0.5, b.maxX - b.minX, 0], [(b.minX + b.maxX) / 2, b.maxZ - 0.5, b.maxX - b.minX, 0],
      [b.minX + 0.5, (b.minZ + b.maxZ) / 2, b.maxZ - b.minZ, 1], [b.maxX - 0.5, (b.minZ + b.maxZ) / 2, b.maxZ - b.minZ, 1],
    ];
    sides.forEach(([x, z, len, alongZ], i) => {
      for (const [y, r, m] of [[6.4, 0.22, pipeMat], [5.8, 0.12, redPipe]]) {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 10), m);
        p.position.set(x, g0 + y, z);
        p.rotation.set(alongZ ? Math.PI / 2 : 0, 0, alongZ ? 0 : Math.PI / 2);
        level.add(p);
      }
      const inward = alongZ ? [Math.sign(-x), 0] : [0, Math.sign(-z)];
      for (let k = -len / 2 + 8; k < len / 2 - 4; k += 14) { // đèn công nghiệp dọc tường
        const lamp = new THREE.Group();
        const h = new THREE.Mesh(boxGeo, housing); h.scale.set(1.2, 0.35, 0.5);
        const l = new THREE.Mesh(boxGeo, lampMat); l.scale.set(1, 0.12, 0.3); l.position.y = -0.2;
        lamp.add(h, l);
        lamp.position.set(alongZ ? x + inward[0] * 0.3 : x + k, g0 + 4.8, alongZ ? z + k : z + inward[1] * 0.3);
        lamp.rotation.y = alongZ ? Math.PI / 2 : 0;
        level.add(lamp);
      }
      // 1 quạt thông gió giữa mỗi tường
      const fan = new THREE.Group(), ring = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.12, 6, 20), housing);
      const blades = new THREE.Group();
      for (let j = 0; j < 4; j++) { const bl = new THREE.Mesh(boxGeo, pipeMat); bl.scale.set(0.25, 1, 0.05); bl.position.y = 0.5; const arm = new THREE.Group(); arm.rotation.z = (j * Math.PI) / 2; arm.add(bl); blades.add(arm); }
      fan.add(ring, blades);
      fan.position.set(alongZ ? x + inward[0] * 0.1 : x + (i % 2 ? 10 : -10), g0 + 3.2 + (i % 2) * 0.4 + 2, alongZ ? z + (i % 2 ? -12 : 12) : z + inward[1] * 0.1);
      fan.rotation.y = alongZ ? Math.PI / 2 : 0;
      fans.push(blades);
      level.add(fan);
    });
    // vài đèn điểm ấm, chỉ ở chất lượng Cao
    for (const [x, z] of [[0, 0], [-20, -20], [20, 20]]) {
      const pl = new THREE.PointLight(0xffd9a0, 30, 22, 2);
      pl.position.set(x, g0 + 5, z); pl.userData.decor = true;
      pl.visible = quality === 'high';
      level.add(pl);
    }
    warmUp();
  }

  // Biên dịch sẵn shader của model nhân vật với đèn của map → không giật khi model đầu tiên hiện ra trong trận.
  function warmUp() {
    if (!models || !level) return;
    const tmp = [...models.keys()].map((id) => makeCharacter(models, id, '#ffffff')).filter(Boolean).map((c) => c.root);
    if (!tmp.length) return;
    scene.add(...tmp);
    renderer.compile(scene, camera);
    scene.remove(...tmp);
  }

  // Người chơi khác: list = [{id, name, character, color, x, y, z, yaw, pitch, h, crouch, og, alive, weapon}]
  function setPlayers(list) {
    const seen = new Set();
    frustum.setFromProjectionMatrix(viewProj.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); // khung nhìn của khung trước
    for (const p of list) {
      seen.add(p.id);
      let a = avatars.get(p.id);
      if (a && a.userData.key !== avatarKey(p, models)) { scene.remove(a); a = null; }
      if (!a) { a = avatar(p, models); avatars.set(p.id, a); scene.add(a); }
      // chân/tay đung đưa theo tốc độ di chuyển (hình khối)
      const now = performance.now(), u = a.userData, last = u.last, alive = p.alive !== false;
      const dt = last ? Math.max(1, now - last.t) / 1000 : 0;
      if (last) {
        const speed = Math.min(8, Math.hypot(p.x - last.x, p.z - last.z) / dt);
        u.speed = (u.speed ?? 0) * 0.8 + speed * 0.2;
        u.phase += u.speed * dt * 1.7;
        const sw = Math.sin(u.phase) * 0.7 * Math.min(1, u.speed / 5);
        u.legs[0].rotation.x = sw; u.legs[1].rotation.x = -sw;
        u.arms[0].rotation.x = -sw * 0.8; u.arms[1].rotation.x = sw * 0.8;
      }
      u.last = { x: p.x, z: p.z, t: now };
      // ngồi: hình khối thấp xuống (đổi dần)
      u.sy = (u.sy ?? 1) + ((p.crouch ? C.CROUCH_HEIGHT / C.PLAYER_HEIGHT : 1) - (u.sy ?? 1)) * 0.25;
      u.box.scale.y = u.sy;
      a.position.set(p.x, p.y, p.z);
      a.rotation.y = p.yaw;
      // mọi mức chất lượng: có model thì vẽ model (gần = đầy đủ, xa / mức Thấp = bản nhẹ); hình khối chỉ khi thiếu model
      const dist = camera.position.distanceTo(bodySphere.center.set(p.x, p.y + 0.9, p.z));
      let inView = frustum.intersectsSphere(bodySphere);
      // v8: Dinh Thự nhiều phòng, cả hai phe hay nằm trong khung nhìn nhưng khuất tường → máy yếu khỏi vẽ. Ló ra là vẽ ngay, khuất 0.3 giây mới thôi.
      if (inView && modelTier !== 'high' && curMap?.mode === 'siege') {
        if ((u.seenN = (u.seenN ?? seen.size) + 1) % 3 === 0 && mayBeSeen(curMap, camera.position, p)) u.seenAt = now; // 3 khung xét một lần, so le theo người
        inView = now - (u.seenAt ?? -1e9) < 300;
      }
      const lvl = modelLevel(modelTier, !!u.ch, dist, inView);
      const useModel = lvl === 'full' || lvl === 'lod';
      u.box.visible = lvl === 'box';
      u.lvl = lvl;
      if (u.ch) {
        // gỡ khỏi cây cảnh (không chỉ ẩn): three vẫn tính ma trận ~80 xương của nút ẩn mỗi khung
        if (useModel !== !!u.ch.root.parent) { if (useModel) a.add(u.ch.root); else u.ch.root.removeFromParent(); }
        u.animDt = (u.animDt ?? 0) + dt;
        // bản nhẹ: cập nhật hoạt ảnh mỗi LOD_ANIM_EVERY khung (cộng dồn thời gian nên vẫn đúng nhịp)
        if (useModel && (lvl === 'full' || (u.animN = (u.animN ?? 0) + 1) % LOD_ANIM_EVERY === 0)) {
          animate(u.ch, { alive, speed: u.speed ?? 0, h: p.h, air: p.og === false, pitch: p.pitch ?? 0, melee: !!WEAPONS[p.weapon]?.melee }, u.animDt, now);
          u.animDt = 0;
        }
      }
      if (u.gunId !== p.weapon) setGun(u, p.weapon);
      u.label.visible = alive && !p.hostage && lvl !== 'hidden'; // con tin đã có nhãn nhìn xuyên tường
      a.visible = alive || useModel; // model nằm lại chỗ chết đến khi hồi sinh; hình khối thì ẩn như v1
    }
    for (const [id, a] of avatars) if (!seen.has(id)) { scene.remove(a); avatars.delete(id); }
  }

  // Súng trên tay người khác: bản nhỏ ở tay hình khối và ở xương cổ tay phải của model. Thiếu model → khối súng v1.
  const GUN_IN_HAND = new THREE.Euler(0, Math.PI / 2, Math.PI / 2); // chỉnh hướng theo trục xương Wrist.R của gói nhân vật
  function setGun(u, id) {
    u.gunId = id;
    u.boxGun?.removeFromParent(); u.chGun?.removeFromParent();
    u.boxGun = weaponModel(models, id, 'world');
    if (u.boxGun) { u.boxGun.position.set(0.3, 1.2, -0.05 - (WEAPON_LEN[id] ?? 0.4) / 2); u.box.add(u.boxGun); }
    u.box.parent.userData.gun.visible = !u.boxGun && !!id; // con tin (v8) không cầm súng
    const hand = u.ch?.bones.hand;
    u.chGun = hand ? weaponModel(models, id, 'world') : null;
    if (u.chGun) {
      u.ch.root.updateMatrixWorld(true);
      u.chGun.scale.setScalar(1 / hand.getWorldScale(tmpS).x); // xương nằm trong khung xương đã co theo chiều cao
      u.chGun.rotation.copy(GUN_IN_HAND);
      hand.add(u.chGun);
    }
  }

  // v7: ~38 súng trên sàn → gộp mỗi model thành 1 mesh, màu vật liệu chuyển thành màu đỉnh (Lambert chỉ có màu) → 1 draw call / súng
  const flatItems = new Map(), flatMat = new THREE.MeshLambertMaterial({ vertexColors: true });
  function itemModel(type) {
    const src = weaponModel(models, type, 'world');
    if (!src) return null;
    if (flatItems.get(type)?.models !== models) {
      src.updateMatrixWorld(true);
      const geos = [];
      src.traverse((o) => {
        if (!o.isMesh) return;
        const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
        for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
        g.morphAttributes = {};
        if (!g.attributes.normal) g.computeVertexNormals();
        g.applyMatrix4(o.matrixWorld); // gốc template là Group không biến đổi
        const c = o.material.color ?? new THREE.Color(0x888888), n = g.attributes.position.count, col = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) col.set([c.r, c.g, c.b], i * 3);
        g.setAttribute('color', new THREE.BufferAttribute(col, 3));
        geos.push(g);
      });
      const g = geos.length && mergeGeometries(geos);
      flatItems.set(type, { models, obj: g ? new THREE.Mesh(g, flatMat) : null });
    }
    return flatItems.get(type).obj?.clone() ?? src;
  }

  function setItems(list) {
    const want = new Set(list.map((i) => i.id));
    for (const m of [...itemGroup.children]) if (!want.has(m.userData.id)) itemGroup.remove(m);
    const have = new Set(itemGroup.children.map((m) => m.userData.id));
    for (const it of list) {
      if (have.has(it.id)) continue;
      const pack = it.type === 'health';
      const model = pack ? weaponModel(models, it.type, 'world') : itemModel(it.type); // hộp máu: chữ thập nằm sát mặt hộp, gộp sẽ mất → giữ model gốc
      if (model) { // súng / hộp máu trên đất: model nhỏ xoay chậm + quầng sáng nhẹ
        const g = new THREE.Group(), glow = new THREE.Sprite(glowMat);
        model.scale.setScalar(pack ? 1 : 1.3); glow.scale.setScalar(0.7); glow.userData.glow = true;
        g.add(model, glow);
        g.position.set(it.x, it.y + 0.5, it.z);
        g.userData = { id: it.id, type: it.type };
        itemGroup.add(g);
        continue;
      }
      const m = new THREE.Mesh(boxGeo, itemMats[it.type] ||= new THREE.MeshLambertMaterial({ color: ITEM_COLORS[it.type] ?? 0x9aa3ad, emissive: it.type === 'health' ? 0x550000 : 0x332200 }));
      if (pack) m.scale.set(0.45, 0.35, 0.45);
      else m.scale.set(0.15, 0.2, 0.3 + (ITEM_LEN[it.type] ?? 0.2)); // hình khối v1 khi thiếu model
      m.position.set(it.x, it.y + 0.5, it.z);
      m.userData = { id: it.id, type: it.type };
      itemGroup.add(m);
    }
  }

  // v8: điểm đặt bom, khu cứu hộ, quả bom, và nhãn nhìn xuyên tường để biết phải đi đâu.
  const siegeG = new THREE.Group(); scene.add(siegeG);
  let bombMesh = null, marks = new Map();
  const flat = (color, opacity) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false });
  function buildSiege(map) {
    siegeG.clear(); marks = new Map(); bombMesh = null;
    if (map.mode !== 'siege') return;
    const disc = (x, y, z, r, color) => { const m = new THREE.Mesh(new THREE.RingGeometry(r - 0.2, r, 32), flat(color, 0.8)); m.rotation.x = -Math.PI / 2; m.position.set(x, y + 0.03, z); siegeG.add(m); };
    for (const s of map.bombSites) disc(s.x, s.y, s.z, C.SIEGE.SITE_RADIUS, 0xff5a4a);
    const z = map.rescueZone, m = new THREE.Mesh(new THREE.PlaneGeometry(z.maxX - z.minX, z.maxZ - z.minZ), flat(0x5cb85c, 0.3));
    m.rotation.x = -Math.PI / 2; m.position.set((z.minX + z.maxX) / 2, z.y + 0.02, (z.minZ + z.maxZ) / 2); siegeG.add(m);
    bombMesh = new THREE.Group();
    const body = new THREE.Mesh(boxGeo, new THREE.MeshLambertMaterial({ color: 0x3a2f20 })), led = new THREE.Mesh(boxGeo, new THREE.MeshBasicMaterial({ color: 0xff2a1a }));
    body.scale.set(0.5, 0.25, 0.35); body.position.y = 0.13; led.scale.set(0.1, 0.06, 0.1); led.position.y = 0.28;
    bombMesh.add(body, led); bombMesh.userData.led = led; bombMesh.visible = false; siegeG.add(bombMesh);
  }
  // list = [{ id, text, color, x, y, z }]: nhãn vẽ đè lên tường, cỡ không đổi theo khoảng cách
  const dropMark = (s) => { siegeG.remove(s); s.material.map.dispose(); s.material.dispose(); }; // đồng hồ bom đổi chữ mỗi giây
  function setMarks(list) {
    const seen = new Set();
    for (const k of list) {
      seen.add(k.id);
      let s = marks.get(k.id);
      if (!s || s.userData.text !== k.text) {
        if (s) dropMark(s);
        s = label(k.text, k.color); s.material.depthTest = false; s.material.sizeAttenuation = false; s.material.fog = false; s.material.opacity = 0.85; s.renderOrder = 10;
        s.scale.multiplyScalar(0.07); s.userData.text = k.text; marks.set(k.id, s); siegeG.add(s);
      }
      s.userData.at = k;
    }
    for (const [id, s] of marks) if (!seen.has(id)) { dropMark(s); marks.delete(id); }
  }
  function placeMarks() { // xa hơn tầm vẽ thì kéo nhãn lại gần theo đúng hướng
    for (const s of marks.values()) {
      const k = s.userData.at, v = tmpV.set(k.x, k.y, k.z).sub(camera.position), d = v.length();
      if (d > 40) v.multiplyScalar(40 / d);
      s.position.copy(camera.position).add(v);
    }
    if (bombMesh?.visible) bombMesh.userData.led.visible = performance.now() % 500 < 250;
  }

  function shot(e, mine) {
    oneShot(avatars.get(e.id)?.userData.ch, WEAPONS[e.weapon]?.melee ? 'melee' : 'shoot');
    if (!mine || e.through) { // vệt đạn của người khác; v6: đạn xuyên thì người bắn cũng thấy vệt tới điểm cuối thật
      const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...e.from).add(new THREE.Vector3(0, -0.2, 0)), new THREE.Vector3(...e.to)]);
      const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0xffd27a }));
      l.userData.until = performance.now() + tracerMs;
      fx.add(l); tracers.push(l);
      if (!mine && !WEAPONS[e.weapon]?.melee) { // khói + vỏ đạn ở người bắn
        pool.spawn({ kind: 'smoke', x: e.from[0], y: e.from[1] - 0.2, z: e.from[2], vy: 0.2 });
        pool.spawn({ kind: 'shell', x: e.from[0], y: e.from[1] - 0.25, z: e.from[2], vx: Math.random() - 0.5, vy: 1.5, vz: Math.random() - 0.5 });
      }
    }
    if (!e.hit && !WEAPONS[e.weapon]?.melee) { // vết đạn trên tường
      const d = new THREE.Mesh(decalGeo, decalMat);
      d.position.set(...e.to);
      fx.add(d); decals.push(d);
      if (decals.length > 40) fx.remove(decals.shift());
      // tia lửa: kim loại (cột, lan can, cầu thang thép) nhiều hơn
      const [x, y, z] = e.to, metalHit = mapBoxes.some((b) => METAL.has(b.type) && Math.abs(x - b.x) <= b.w / 2 + 0.05 && y >= b.y - 0.05 && y <= b.y + b.h + 0.05 && Math.abs(z - b.z) <= b.d / 2 + 0.05);
      sparks(x, y, z, metalHit ? 6 : 2);
    }
    if (e.through) { // v6: tia lửa ở cả hai mặt vật cản đạn đã xuyên (điểm vào: vật cản đầu tiên trên đường đạn)
      const d = e.to.map((v, i) => v - e.from[i]), len = Math.hypot(...d), u = d.map((v) => v / len);
      const tIn = rayWorld(curMap, e.from, u, len), pin = e.from.map((v, i) => v + u[i] * tIn);
      sparks(...pin, 4); sparks(...e.through, 4);
      pierceFx++; lastPierce = { in: pin.map((v) => +v.toFixed(2)), out: e.through };
    }
  }

  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize);
  resize();

  return {
    scene, camera, setPlayers, setMarks,
    setMap(map) { setMap(map); buildSiege(map); },
    setBomb(b) { if (bombMesh) { bombMesh.visible = !!b && b.state !== 'ready'; if (bombMesh.visible) bombMesh.position.set(b.x, b.y, b.z); } },
    boom(x, y, z) { sparks(x, y + 0.5, z, 30); for (let i = 0; i < 12; i++) pool.spawn({ kind: 'smoke', x: x + Math.random() * 3 - 1.5, y: y + Math.random() * 2, z: z + Math.random() * 3 - 1.5, vy: 1 }); },
    get marks() { return [...marks.values()].map((s) => s.userData.text); },
    setItems, shot,
    setModels(m) { models = m; buildView(); itemGroup.clear(); warmUp(); }, // Map từ loadAssets; nhân vật được dựng lại ở lần setPlayers sau
    hitReact(id) { const c = avatars.get(id)?.userData.ch; if (c) { c.hitAt = performance.now(); oneShot(c, 'hit'); } },
    get avatarInfo() { return [...avatars].map(([id, a]) => ({ id, model: !!a.userData.ch, modelShown: !!a.userData.ch?.root.parent && a.visible, boxShown: a.userData.box.visible && a.visible, anim: a.userData.ch?.base ?? null, lvl: a.userData.lvl ?? null })); },
    weapon(id) {
      if (id === weaponShown) return;
      for (const [k, g] of Object.entries(vm)) g.visible = k === id;
      weaponShown = id; drawAt = performance.now(); // rút vũ khí
      flash.position.z = 0.12 - (vm[id]?.userData.len ?? 0.3);
      const big = (vm[id]?.userData.len ?? 0) > 0.3; bigX = big ? 0.04 : 0; bigY = big ? -0.11 : 0;
      const pose = HAND_POSE[id] ?? HAND_POSE.pistol;
      rightHand.position.set(...pose.right);
      rightHand.rotation.set(...(pose.rot ?? [0, 0, 0]));
      leftHand.visible = !!pose.left;
      if (pose.left) leftHand.position.set(...pose.left);
    },
    setHands(color) { sleeve.color.set(color); cuffMat.color.set(color).multiplyScalar(0.6); }, // ống tay theo màu áo đã chọn, cổ tay áo đậm hơn
    zoom(on) { const f = on ? 25 : baseFov; view.visible = !on; if (camera.fov !== f) { camera.fov = f; camera.updateProjectionMatrix(); } },
    // Chất lượng: low/medium/high đặt cố định độ phân giải và tầm nhìn; auto = tự hạ khi FPS thấp (main.js).
    setQuality(q) {
      quality = q; modelTier = startTier(q, low);
      const pr = { low: 0.75, medium: 1, high: Math.min(devicePixelRatio, 2) }[q] ?? Math.min(devicePixelRatio, low ? 1 : 2);
      pixelRatio = pr; renderer.setPixelRatio(pr);
      const far = q === 'low' || (q === 'auto' && low) ? 55 : 100;
      scene.fog.far = far; camera.far = far + 10; camera.updateProjectionMatrix();
      decorOn = q !== 'low';
      level?.traverse((o) => { if (o.userData.decor) o.visible = q === 'high'; });
      resize();
    },
    muzzle(melee, crouch = false) {
      const now = performance.now();
      if (melee) { if (weaponShown === 'knife') stabUntil = now + 200; else swingUntil = now + 200; return; }
      flashUntil = now + 60; recoilUntil = now + 120; recoilAmt = crouch ? C.CROUCH_SPREAD : 1;
      // vỏ đạn văng sang phải + khói ở nòng (toạ độ thế giới)
      const port = camera.localToWorld(tmpV.set(view.position.x + 0.03, view.position.y + 0.03, view.position.z - 0.05));
      const right = tmpR.set(1, 0, 0).applyQuaternion(camera.quaternion);
      pool.spawn({ kind: 'shell', x: port.x, y: port.y, z: port.z, vx: right.x * 2, vy: 1.5, vz: right.z * 2 });
      const tip = flash.getWorldPosition(tmpV);
      pool.spawn({ kind: 'smoke', x: tip.x, y: tip.y, z: tip.z, vy: 0.2 });
    },
    // Hết đạn: súng văng khỏi tay (bay xuống dưới, xoay) rồi mất.
    throwWeapon(id) {
      const src = vm[id];
      if (!src) return;
      const g = src.clone(); g.visible = true;
      g.position.copy(view.position);
      g.userData.t0 = performance.now();
      camera.add(g); thrown.push(g);
    },
    // Lắc súng khi đi: amount 0..1 theo tốc độ chạy
    bob(amount, dt) { bobAmt += (amount - bobAmt) * Math.min(1, dt * 10); bobPhase += dt * 11 * bobAmt; },
    get flashing() { return flash.visible; },
    // hạt hiệu ứng đang sống theo loại + model súng đang cầm (cho test)
    setTracerMs(ms) { tracerMs = ms; },
    get fxInfo() { const n = { shell: 0, smoke: 0, spark: 0 }; for (const o of pool.items) n[o.kind]++; return { ...n, total: pool.items.length, max: pool.max, thrown: thrown.length, tracers: tracers.length, pierce: pierceFx, lastPierce, viewModel: !!vm[weaponShown]?.children[0]?.children.length }; },
    get pixelRatio() { return pixelRatio; },
    get handInfo() { return { weapon: weaponShown, sleeve: '#' + sleeve.color.getHexString(), left: leftHand.visible, right: rightHand.position.toArray() }; }, // v7 (cho test)
    // màn hình chẩn đoán ?debug=1: WebGL, GPU (nếu trình duyệt cho đọc), giới hạn texture, số lệnh vẽ
    get glInfo() {
      const gl = renderer.getContext(), ext = gl.getExtension('WEBGL_debug_renderer_info');
      return { webgl: renderer.capabilities.isWebGL2 ? 2 : 1, gpu: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER), maxTexture: renderer.capabilities.maxTextureSize, calls: renderer.info.render.calls, textures: renderer.info.memory.textures, geometries: renderer.info.memory.geometries };
    },
    // chế độ chất lượng đang áp dụng (cho test). models: high/medium/low = model 3D cho tất cả / trong tầm / không ai
    get qualityInfo() { return { quality, low, pixelRatio, far: scene.fog.far, models: modelTier }; },
    // Tự động + FPS thấp: hạ model 3D một bậc trước khi hạ độ phân giải
    lowerModels() {
      const t = quality === 'auto' && lowerTier(modelTier);
      if (t) modelTier = t;
      return !!t;
    },
    lowerResolution() {
      if (pixelRatio <= 0.5) return false;
      pixelRatio = Math.max(0.5, pixelRatio - 0.25);
      renderer.setPixelRatio(pixelRatio);
      resize();
      return true;
    },
    render(pos, eyeHeight, yaw, pitch, crouch = false) {
      const now = performance.now();
      flash.visible = now < flashUntil;
      const rk = now < recoilUntil ? ((recoilUntil - now) / 120) * recoilAmt : 0; // giật khi bắn (ngồi giật ít hơn)
      lowAmt += ((crouch ? 1 : 0) - lowAmt) * 0.2; // ngồi: hạ súng thấp
      const draw = Math.max(0, 1 - (now - drawAt) / 250) ** 2; // rút vũ khí: từ dưới đưa lên
      const stab = now < stabUntil ? Math.sin(((stabUntil - now) / 200) * Math.PI) : 0; // đâm dao: đẩy thẳng ra trước
      const breath = Math.sin(now / 900) * 0.004 * (1 - bobAmt); // thở nhẹ khi đứng yên
      view.rotation.x = (now < swingUntil ? -0.8 * Math.sin(((swingUntil - now) / 200) * Math.PI) : 0) + rk * 0.12 - draw * 0.7;
      view.position.set(VIEW_X + bigX + Math.cos(bobPhase) * 0.012 * bobAmt, VIEW_Y + bigY - lowAmt * 0.05 + Math.abs(Math.sin(bobPhase)) * 0.018 * bobAmt + breath - draw * 0.25, VIEW_Z + rk * 0.05 - stab * 0.18);
      for (let i = thrown.length - 1; i >= 0; i--) {
        const g = thrown[i], k = (now - g.userData.t0) / 500;
        if (k >= 1) { camera.remove(g); thrown.splice(i, 1); continue; }
        g.position.set(VIEW_X + k * 0.25, VIEW_Y - k * k * 0.9, VIEW_Z - k * 0.2);
        g.rotation.set(-k * 2.5, k * 1.2, -k * 2);
      }
      // hạt hiệu ứng
      placeMarks();
      pool.update(Math.min(0.05, (now - (lastFx || now)) / 1000)); lastFx = now;
      pool.items.forEach((o, i) => {
        const [col, sx, sy, sz] = FX_LOOK[o.kind], k = o.age / o.life, grow = o.kind === 'smoke' ? 1 + k * 1.5 : 1 - (o.kind === 'spark' ? k : 0);
        tmpQ.setFromAxisAngle(tmpR.set(1, 1, 0).normalize(), o.age * 12);
        fxMesh.setMatrixAt(i, tmpM.compose(tmpV.set(o.x, o.y, o.z), tmpQ, tmpS.set(sx * grow, sy * grow, sz * grow)));
        fxMesh.setColorAt(i, fxColor.setHex(col).multiplyScalar(o.kind === 'smoke' ? 1 - k * 0.6 : 1));
      });
      fxMesh.count = pool.items.length;
      fxMesh.instanceMatrix.needsUpdate = true;
      if (fxMesh.instanceColor) fxMesh.instanceColor.needsUpdate = true;
      if (decorOn) for (const f of fans) f.rotation.z = now / 400;
      const pulse = 0.85 + Math.sin(now / 300) * 0.15;
      for (const it of itemGroup.children) { it.rotation.y = now / 600; for (const c of it.children) if (c.userData.glow) c.scale.setScalar(pulse * 0.7); }
      for (let i = tracers.length - 1; i >= 0; i--) if (tracers[i].userData.until < now) { fx.remove(tracers[i]); tracers[i].geometry.dispose(); tracers.splice(i, 1); }
      camera.position.set(pos.x, pos.y + eyeHeight, pos.z);
      camera.rotation.set(pitch, yaw, 0);
      renderer.render(scene, camera);
    },
  };
}
