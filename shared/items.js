// Luật nhặt đồ dùng chung cho server (xử lý thật) và client (hiện nút NHẶT). Không có trạng thái.
import { C } from './constants.js';
import { WEAPONS, isGun, maxAmmo } from './weapons.js';

export const inPickRange = (it, b) => Math.hypot(it.x - b.x, it.z - b.z) <= C.PICKUP_RADIUS && Math.abs(it.y - b.y) <= 1.5;

// p = { weapon, ammo, hp }. Trả 'auto' (tự nhặt khi đi qua), 'swap' (phải bấm Nhặt) hoặc null (không nhặt).
export function pickMode(it, p) {
  if (it.type === 'health') return p.hp < C.MAX_HP ? 'auto' : null;
  if (!isGun(it.type)) return null;
  if (WEAPONS[p.weapon]?.melee) return 'auto';
  if (p.weapon === it.type) return p.ammo < maxAmmo(it.type) ? 'auto' : null;
  return 'swap';
}

// v6: vũ khí cầm sau phần nhặt đồ của 1 input (client đoán trước tốc độ đi đúng tick server đổi súng). pick = đang bấm Nhặt.
export function weaponAfterPick(items, body, p, pick) {
  for (const it of items) {
    const m = isGun(it.type) && inPickRange(it, body) ? pickMode(it, p) : null;
    if (m === 'auto' || (m === 'swap' && pick)) return it.type;
  }
  return p.weapon;
}
