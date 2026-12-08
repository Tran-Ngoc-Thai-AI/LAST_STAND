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

export function createRenderer(canvas, map, { low }) {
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
  const groundTex = tex.clone();
  groundTex.repeat.set(map.bounds.maxX - map.bounds.minX + 2, map.bounds.maxZ - map.bounds.minZ + 2);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(map.bounds.maxX - map.bounds.minX + 2, map.bounds.maxZ - map.bounds.minZ + 2),
    new THREE.MeshLambertMaterial({ color: 0x4a4d50, map: groundTex }));
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);
  for (const b of map.boxes) {
    const geo = new THREE.BoxGeometry(b.w, b.h, b.d);
    worldUV(geo, b.w, b.h, b.d);
    const m = new THREE.Mesh(geo, mat(b.type));
    m.position.set(b.x, b.y + b.h / 2, b.z);
    m.matrixAutoUpdate = false;
    m.updateMatrix();
    scene.add(m);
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
    scene, camera,
    get pixelRatio() { return pixelRatio; },
    // Hạ độ phân giải khi FPS thấp (thiết bị yếu).
    lowerResolution() {
      if (pixelRatio <= 0.5) return false;
      pixelRatio = Math.max(0.5, pixelRatio - 0.25);
      renderer.setPixelRatio(pixelRatio);
      resize();
      return true;
    },
    render(pos, eyeHeight, yaw, pitch) {
      camera.position.set(pos.x, pos.y + eyeHeight, pos.z);
      camera.rotation.set(pitch, yaw, 0);
      renderer.render(scene, camera);
    },
  };
}
