// Model vũ khí (v2 Phase 13). Chỉ để nhìn. Thiếu file → null, nơi gọi giữ hình khối v1.
// Mọi model sau khi chuẩn hóa: nòng / mũi dao hướng −z, chiều dài len (m), tâm hộp bao ở gốc.
import * as THREE from '/vendor/three.module.js';

// chiều dài thật (m); file gốc: súng có nòng hướng +x, dao có mũi hướng +y
export const WEAPON_LEN = { crowbar: 0.6, knife: 0.26, pistol: 0.24, revolver: 0.28, smg: 0.42, shotgun: 0.85, sniper: 1.05 };
const lambert = new Map();
const toLambert = (m) => lambert.get(m) ?? lambert.set(m, new THREE.MeshLambertMaterial({ color: m.color ?? 0x888888 })).get(m);

const templates = new Map();
function template(models, id, kind) {
  const key = `${id}-${kind}`, g = models?.get(key);
  if (!g?.scene) return null;
  if (templates.get(key)?.src === g) return templates.get(key).obj;
  const inner = g.scene.clone();
  inner.traverse((o) => { if (o.isMesh) o.material = toLambert(o.material); });
  if (id === 'knife') inner.rotation.x = -Math.PI / 2; // +y → −z
  else inner.rotation.y = Math.PI / 2; // +x → −z
  const obj = new THREE.Group();
  obj.add(inner);
  const box = new THREE.Box3().setFromObject(obj), size = box.getSize(new THREE.Vector3());
  inner.scale.setScalar(WEAPON_LEN[id] / (size.z || 1));
  const c = new THREE.Box3().setFromObject(obj).getCenter(new THREE.Vector3());
  inner.position.sub(c);
  templates.set(key, { src: g, obj });
  return obj;
}

// kind: 'view' (góc nhìn thứ nhất) | 'world' (tay người khác, súng trên đất). Xà beng luôn dựng bằng code.
export function weaponModel(models, id, kind) {
  if (id === 'crowbar') return crowbar();
  return template(models, id, kind)?.clone() ?? null; // clone dùng chung lưới + vật liệu
}

// Xà beng ~200 tam giác: thân tròn, đầu móc cong ở trước, đầu dẹt ở sau. Màu kim loại đỏ cam.
const red = new THREE.MeshLambertMaterial({ color: 0xb5401d }), steel = new THREE.MeshLambertMaterial({ color: 0x5a5f66 });
let crowbarGeo = null;
function crowbar() {
  if (!crowbarGeo) {
    const L = WEAPON_LEN.crowbar;
    const shaft = new THREE.CylinderGeometry(0.014, 0.014, L * 0.8, 8).rotateX(Math.PI / 2);
    const hook = new THREE.TorusGeometry(0.05, 0.014, 6, 8, Math.PI * 0.9).rotateY(Math.PI / 2).translate(0, 0.05, -L * 0.4);
    const claw = new THREE.BoxGeometry(0.03, 0.008, 0.06).rotateX(-0.4).translate(0, 0.012, L * 0.42);
    crowbarGeo = [[shaft, red], [hook, red], [claw, steel]];
  }
  const g = new THREE.Group();
  for (const [geo, m] of crowbarGeo) g.add(new THREE.Mesh(geo, m));
  return g;
}
