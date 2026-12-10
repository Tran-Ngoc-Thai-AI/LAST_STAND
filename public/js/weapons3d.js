// Model vũ khí (v2 Phase 13). Chỉ để nhìn. Thiếu file → null, nơi gọi giữ hình khối v1.
// Mọi model sau khi chuẩn hóa: nòng / mũi dao hướng −z, chiều dài len (m), tâm hộp bao ở gốc.
import * as THREE from '/vendor/three.module.js';

// chiều dài thật (m); file gốc: súng có nòng hướng +x, dao có mũi hướng +y
export const WEAPON_LEN = { knife: 0.26, pistol: 0.24, revolver: 0.28, smg: 0.42, shotgun: 0.85, sniper: 1.05,
  rifle: 0.95, ak47: 0.88, bullpup: 0.75, smg2: 0.36, sawedoff: 0.55, marksman: 1.0, health: 0.45 }; // health: hộp máu trên đất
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

// kind: 'view' (góc nhìn thứ nhất) | 'world' (tay người khác, súng / hộp máu trên đất).
export function weaponModel(models, id, kind) {
  return template(models, id, kind)?.clone() ?? null; // clone dùng chung lưới + vật liệu
}
