// Bộ hạt hiệu ứng dùng chung (v2 Phase 13): vỏ đạn, khói nòng, tia lửa. Không phụ thuộc three.js để test được.
// Giới hạn cứng FX_MAX hạt: đầy thì hạt mới thay hạt già nhất → cả phòng xả súng cũng không tăng số hạt / lệnh vẽ.
export const FX_MAX = 200;
const KINDS = {
  shell: { life: 0.8, gravity: 9.8 },
  smoke: { life: 0.6, gravity: -0.6 }, // khói bay lên
  spark: { life: 0.25, gravity: 6 },
};

export function createPool(max = FX_MAX) {
  const items = [];
  return {
    items,
    max,
    // p = { kind, x, y, z, vx, vy, vz }
    spawn(p) {
      const o = { vx: 0, vy: 0, vz: 0, ...p, age: 0, life: KINDS[p.kind].life };
      if (items.length < max) items.push(o);
      else { let k = 0; for (let i = 1; i < items.length; i++) if (items[i].age > items[k].age) k = i; items[k] = o; }
      return o;
    },
    update(dt) {
      for (let i = items.length - 1; i >= 0; i--) {
        const o = items[i];
        o.age += dt;
        if (o.age >= o.life) { items[i] = items[items.length - 1]; items.pop(); continue; }
        o.vy -= KINDS[o.kind].gravity * dt;
        o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt;
      }
    },
  };
}
