// v8: đứng đây thì E / nút DÙNG làm được gì? Server dùng để xử lý thật, client dùng để hiện gợi ý. Không có trạng thái.
import { C } from './constants.js';
import { rayNear } from './cells.js';
import { eyeHeight } from './physics.js';

const near = (b, o, r) => Math.abs(o.y - b.y) <= 1.5 && Math.hypot(o.x - b.x, o.z - b.z) <= r;
// Từ mắt thấy được điểm đó (không qua tường).
function clear(map, b, x, y, z) {
  const o = [b.x, b.y + eyeHeight(b), b.z], d = [x - o[0], y - o[1], z - o[2]], l = Math.hypot(...d) || 1;
  return rayNear(map, o, d.map((v) => v / l), l) >= l - 0.05;
}
export const inZone = (z, b) => b.x >= z.minX && b.x <= z.maxX && b.z >= z.minZ && b.z <= z.maxZ && Math.abs(b.y - z.y) <= 1.5;

// s = { phase, hostages: [{x,y,z,by,safe}], bomb: {state,x,y,z} }; trả { kind: 'lead'|'plant'|'defuse', ms, i?, site? } hoặc null.
export function useTarget(map, s, team, b) {
  const S = C.SIEGE;
  if (s.phase !== 'live') return null;
  if (team === 'civ') {
    const site = s.bomb.state === 'ready' && b.onGround && map.bombSites?.find((m) => near(b, m, S.SITE_RADIUS));
    return site ? { kind: 'plant', ms: S.PLANT_MS, site: site.id } : null;
  }
  if (s.bomb.state === 'planted' && near(b, s.bomb, S.USE_RANGE) && clear(map, b, s.bomb.x, s.bomb.y + 0.3, s.bomb.z)) return { kind: 'defuse', ms: S.DEFUSE_MS };
  const i = s.hostages.findIndex((h) => h.by == null && !h.safe && near(b, h, S.USE_RANGE) && clear(map, b, h.x, h.y + 1, h.z));
  return i < 0 ? null : { kind: 'lead', ms: 0, i };
}
