// Luật nhặt đồ dùng chung cho server (xử lý thật) và client (hiện nút NHẶT). Không có trạng thái.
import { C } from './constants.js';
import { DEFAULT_WEAPON, isGun, maxAmmo } from './weapons.js';

export const inPickRange = (it, b) => Math.hypot(it.x - b.x, it.z - b.z) <= C.PICKUP_RADIUS && Math.abs(it.y - b.y) <= 1.5;

// p = { weapon, ammo, hp, armor }. Trả 'auto' (tự nhặt khi đi qua), 'swap' (phải bấm Nhặt) hoặc null (không nhặt).
export function pickMode(it, p) {
  if (it.type === 'health') return p.hp < C.MAX_HP ? 'auto' : null;
  if (it.type === 'armor') return p.armor < C.MAX_ARMOR ? 'auto' : null;
  if (!isGun(it.type)) return null;
  if (p.weapon === DEFAULT_WEAPON) return 'auto';
  if (p.weapon === it.type) return p.ammo < maxAmmo(it.type) ? 'auto' : null;
  return 'swap';
}
