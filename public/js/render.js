// Vẽ 3D bằng three.js. Không chứa logic game.
import * as THREE from '/vendor/three.module.js';

const COLORS = { wall: 0x5d646e, floor: 0x6b6f75, crate: 0x8a6a3c, pillar: 0x4d535c, rail: 0xc0782a, stair: 0x77808a };

function gridTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 64);
  g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2; g.strokeRect(1, 1, 62, 62);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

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

function label(text) {
  const c = document.createElement('canvas');
  const g = c.getContext('2d');
  g.font = '600 28px system-ui';
  c.width = Math.ceil(g.measureText(text).width) + 16; c.height = 40;
  g.font = '600 28px system-ui';
  g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = '#ffb347'; g.textBaseline = 'middle'; g.fillText(text, 8, 21);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthWrite: false }));
  s.scale.set(c.width / 80, c.height / 80, 1);
  return s;
}

const PALETTE = [0xd9534f, 0x5bc0de, 0x5cb85c, 0xf0ad4e, 0x9b59b6, 0x1abc9c, 0xe67e22, 0x95a5a6, 0xf1c40f, 0x3498db];
const boxGeo = new THREE.BoxGeometry(1, 1, 1);
function avatar(p) {
  const g = new THREE.Group();
  const color = new THREE.MeshLambertMaterial({ color: PALETTE[p.id % PALETTE.length] });
  const dark = new THREE.MeshLambertMaterial({ color: 0x2b2f36 });
  const part = (mat, x, y, z, w, h, d) => { const m = new THREE.Mesh(boxGeo, mat); m.position.set(x, y, z); m.scale.set(w, h, d); g.add(m); return m; };
  part(dark, 0, 0.45, 0, 0.5, 0.9, 0.3);         // chân
  part(color, 0, 1.15, 0, 0.7, 0.6, 0.4);        // thân
  part(color, 0, 1.6, 0, 0.36, 0.36, 0.36);      // đầu
  g.userData.gun = part(dark, 0.3, 1.2, -0.35, 0.12, 0.14, 0.6); // súng
  const l = label(p.name);
  l.position.y = 2.1;
  g.add(l);
  g.userData.name = p.name;
  return g;
}

export function createRenderer(canvas, { low }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !low, powerPreference: 'high-performance' });
  let pixelRatio = Math.min(devicePixelRatio, low ? 1 : 2);
  renderer.setPixelRatio(pixelRatio);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1b1f25);
  scene.fog = new THREE.Fog(0x1b1f25, 15, low ? 55 : 100);
  const camera = new THREE.PerspectiveCamera(75, 1, 0.05, low ? 60 : 110);
  camera.rotation.order = 'YXZ';
  scene.add(new THREE.HemisphereLight(0xc8d8ff, 0x3a3020, 1.1), new THREE.AmbientLight(0xffffff, 0.8));
  const sun = new THREE.DirectionalLight(0xffe2b0, 1.4);
  sun.position.set(30, 50, 20);
  scene.add(sun);
  const tex = gridTexture();
  const mats = {};
  const mat = (type) => (mats[type] ||= new THREE.MeshLambertMaterial({ color: COLORS[type] ?? 0x888888, map: tex }));
  let level = null;
  const avatars = new Map();
  scene.add(camera);

  // Vũ khí góc nhìn thứ nhất + chớp lửa nòng
  const view = new THREE.Group();
  view.position.set(0.28, -0.26, -0.5);
  camera.add(view);
  const metal = new THREE.MeshLambertMaterial({ color: 0x3a3f47 }), orange = new THREE.MeshLambertMaterial({ color: 0xb5651d });
  const vm = {
    crowbar: (() => { const g = new THREE.Group(); const m = new THREE.Mesh(boxGeo, orange); m.scale.set(0.04, 0.04, 0.6); m.rotation.x = 0.5; g.add(m); return g; })(),
    pistol: (() => { const g = new THREE.Group(); const a = new THREE.Mesh(boxGeo, metal); a.scale.set(0.07, 0.09, 0.3); const b = new THREE.Mesh(boxGeo, metal); b.scale.set(0.06, 0.16, 0.07); b.position.set(0, -0.1, 0.08); g.add(a, b); return g; })(),
  };
  for (const g of Object.values(vm)) { g.visible = false; view.add(g); }
  const flash = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffd27a }));
  flash.position.set(0, 0.02, -0.22);
  flash.visible = false;
  view.add(flash);
  let flashUntil = 0, swingUntil = 0, weaponShown = null;

  // Đồ trên map, vết đạn, vệt đạn
  const itemGroup = new THREE.Group(), fx = new THREE.Group();
  scene.add(itemGroup, fx);
  const itemMat = new THREE.MeshLambertMaterial({ color: 0x9aa3ad, emissive: 0x553300 });
  const decalMat = new THREE.MeshBasicMaterial({ color: 0x111111 });
  const decalGeo = new THREE.BoxGeometry(0.1, 0.1, 0.1);
  const decals = [], tracers = [];

  function setMap(map) {
    if (level) { scene.remove(level); level.traverse((o) => o.geometry?.dispose()); }
    fx.clear(); decals.length = 0; tracers.length = 0; itemGroup.clear();
    level = new THREE.Group();
    const sx = map.bounds.maxX - map.bounds.minX + 2, sz = map.bounds.maxZ - map.bounds.minZ + 2;
    const groundTex = tex.clone();
    groundTex.repeat.set(sx, sz);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(sx, sz), new THREE.MeshLambertMaterial({ color: 0x4a4d50, map: groundTex }));
    ground.rotation.x = -Math.PI / 2;
    level.add(ground);
    for (const b of map.boxes) {
      const geo = new THREE.BoxGeometry(b.w, b.h, b.d);
      worldUV(geo, b.w, b.h, b.d);
      const m = new THREE.Mesh(geo, mat(b.type));
      m.position.set(b.x, b.y + b.h / 2, b.z);
      m.matrixAutoUpdate = false;
      m.updateMatrix();
      level.add(m);
    }
    scene.add(level);
  }

  // Người chơi khác: list = [{id, name, x, y, z, yaw}]
  function setPlayers(list) {
    const seen = new Set();
    for (const p of list) {
      seen.add(p.id);
      let a = avatars.get(p.id);
      if (a && a.userData.name !== p.name) { scene.remove(a); a = null; }
      if (!a) { a = avatar(p); avatars.set(p.id, a); scene.add(a); }
      a.position.set(p.x, p.y, p.z);
      a.rotation.y = p.yaw;
      a.visible = p.alive !== false;
    }
    for (const [id, a] of avatars) if (!seen.has(id)) { scene.remove(a); avatars.delete(id); }
  }

  function setItems(list) {
    const want = new Set(list.map((i) => i.id));
    for (const m of [...itemGroup.children]) if (!want.has(m.userData.id)) itemGroup.remove(m);
    const have = new Set(itemGroup.children.map((m) => m.userData.id));
    for (const it of list) {
      if (have.has(it.id)) continue;
      const m = new THREE.Mesh(boxGeo, itemMat);
      m.scale.set(0.5, 0.2, 0.15);
      m.position.set(it.x, it.y + 0.5, it.z);
      m.userData = { id: it.id, weapon: it.weapon };
      itemGroup.add(m);
    }
  }

  function shot(e, mine) {
    if (!mine) { // vệt đạn của người khác
      const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...e.from).add(new THREE.Vector3(0, -0.2, 0)), new THREE.Vector3(...e.to)]);
      const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0xffd27a }));
      l.userData.until = performance.now() + 60;
      fx.add(l); tracers.push(l);
    }
    if (!e.hit && e.weapon !== 'crowbar') { // vết đạn trên tường
      const d = new THREE.Mesh(decalGeo, decalMat);
      d.position.set(...e.to);
      fx.add(d); decals.push(d);
      if (decals.length > 40) fx.remove(decals.shift());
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
    scene, camera, setMap, setPlayers, setItems, shot,
    weapon(id) { if (id === weaponShown) return; for (const [k, g] of Object.entries(vm)) g.visible = k === id; weaponShown = id; },
    muzzle(melee) { if (melee) swingUntil = performance.now() + 200; else flashUntil = performance.now() + 60; },
    get flashing() { return flash.visible; },
    get pixelRatio() { return pixelRatio; },
    lowerResolution() {
      if (pixelRatio <= 0.5) return false;
      pixelRatio = Math.max(0.5, pixelRatio - 0.25);
      renderer.setPixelRatio(pixelRatio);
      resize();
      return true;
    },
    render(pos, eyeHeight, yaw, pitch) {
      const now = performance.now();
      flash.visible = now < flashUntil;
      view.rotation.x = now < swingUntil ? -0.8 * Math.sin(((swingUntil - now) / 200) * Math.PI) : 0;
      for (const it of itemGroup.children) it.rotation.y = now / 600;
      for (let i = tracers.length - 1; i >= 0; i--) if (tracers[i].userData.until < now) { fx.remove(tracers[i]); tracers[i].geometry.dispose(); tracers.splice(i, 1); }
      camera.position.set(pos.x, pos.y + eyeHeight, pos.z);
      camera.rotation.set(pitch, yaw, 0);
      renderer.render(scene, camera);
    },
  };
}
