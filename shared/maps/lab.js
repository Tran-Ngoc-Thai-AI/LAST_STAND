// Map "Khu Thí Nghiệm" ~80×80m. Hộp: x,z = tâm, y = đáy, w/h/d = kích thước (m).
const boxes = [];
// v6: pierce = vật cản mỏng, súng mạnh bắn xuyên được (thùng gỗ luôn có; vách ≤ 0.6m, tường tầng trệt, lan can thì truyền cờ).
const add = (type, x, y, z, w, h, d, pierce = type.startsWith('crate')) => boxes.push({ type, x, y, z, w, h, d, ...(pierce && { pierce: true }) });

// Tường biên (khu chơi -39..39)
add('wall', 0, 0, -39.5, 80, 8, 1); add('wall', 0, 0, 39.5, 80, 8, 1);
add('wall', -39.5, 0, 0, 1, 8, 78); add('wall', 39.5, 0, 0, 1, 8, 78);

// Hành lang bao: vòng tường trong ở ±31, mỗi cạnh có 2 lối vào rộng 4m
for (const s of [-1, 1]) {
  for (const [a, b] of [[-31.5, -14], [-10, 10], [14, 31.5]]) {
    const mid = (a + b) / 2, len = b - a;
    if (a === -10) { // v2: lối chui thấp (cao 1.3m, rộng 2m) qua tường z = ±31, chỉ qua được khi ngồi
      for (const [c, e] of [[-10, s * 4 - 1], [s * 4 + 1, 10]]) add('wall', (c + e) / 2, 0, s * 31, e - c, 5, 1);
      add('wall', s * 4, 1.3, s * 31, 2, 3.7, 1);
    } else add('wall', mid, 0, s * 31, len, 5, 1);
    add('wall', s * 31, 0, mid, 1, 5, len);
  }
}

// v2: thùng / tường thấp cao 1.1m để ngồi nấp (kho giữa và hành lang bao). v3: là thùng nhỏ, nhảy lên được.
// Loại thùng (v3): crate_small cao 1.0–1.2m (nhảy lên đứng được), crate_large cao > 1.6m (không nhảy lên được).
// v3: 2 thùng ở (±20, ∓35) từng nằm chồng trong thùng lớn → dời ra x = ±26
for (const [x, z, w, d] of [[-4, 1, 0.8, 2], [4, -1, 0.8, 2], [-26, 35, 2.5, 0.8], [26, -35, 2.5, 0.8], [35, -6, 3, 0.8], [-35, 6, 3, 0.8]]) add('crate_small', x, 0, z, w, 1.1, d);

// Kho lớn ở giữa 20×20, mỗi cạnh có cửa rộng 4m
for (const s of [-1, 1]) {
  for (const [a, b] of [[-10.3, -2], [2, 10.3]]) {
    const mid = (a + b) / 2, len = b - a;
    add('wall', mid, 0, s * 10, len, 6, 0.6, true);
    add('wall', s * 10, 0, mid, 0.6, 6, len, true);
  }
}
// v3: thùng lớn cao 2.6m: đứng trên thùng nhỏ (1.2m) nhảy 1.32m cũng không với tới nóc
add('crate_large', -5, 0, -5, 2, 2.6, 2); add('crate_large', 5, 0, 5, 2, 2.6, 2); add('crate_large', 5, 2.6, 5, 1.5, 1.7, 1.5);
// v3: 2 thùng 1.5m (không thuộc loại nào, nhảy không tới) → thùng nhỏ 1.2m
add('crate_small', -6, 0, 6, 1.5, 1.2, 1.5); add('crate_small', 6, 0, -6, 1.5, 1.2, 1.5);

// Hai tòa 2 tầng (sàn tầng 2 cao 3m) có cầu thang; tòa thứ hai đối xứng qua tâm map.
function building(s) {
  const cx = -20 * s, cz = -20 * s;
  add('floor', cx, 2.7, cz, 10, 0.3, 10);                                 // sàn tầng 2
  for (const [dx, dz] of [[-4.7, -4.7], [4.7, -4.7], [-4.7, 4.7], [4.7, 4.7]]) add('pillar', cx + dx, 0, cz + dz, 0.6, 2.7, 0.6);
  add('wall', cx - 4.85 * s, 0, cz, 0.3, 2.7, 9.4, true);                   // tường tầng trệt phía ngoài
  add('wall', cx, 0, cz - 4.85 * s, 9.4, 2.7, 0.3, true);
  add('rail', cx - 4.9 * s, 3, cz, 0.2, 1, 10, true);                       // lan can tầng 2
  add('rail', cx, 3, cz - 4.9 * s, 10, 1, 0.2, true);
  for (let i = 1; i <= 10; i++) {                                           // 10 bậc, mỗi bậc cao 0.3m sâu 0.6m
    add('stair', cx + 4 * s, 0, cz + s * (5 + 0.6 * (10 - i) + 0.3), 2, 0.3 * i, 0.6);
  }
}
building(1); building(-1);

// Thùng hàng ngoài trời
for (const [x, z, stack] of [[-14, 16, 1], [14, -16, 1], [16, 4, 0], [-16, -4, 0], [0, 22, 1], [0, -22, 0], [24, -24, 1], [-24, 24, 0],
  [35, 20, 0], [-35, -20, 0], [20, -35, 1], [-20, 35, 0]]) {
  add('crate_large', x, 0, z, 2, 2.6, 2);
  if (stack) add('crate_large', x, 2.6, z, 1.5, 1.7, 1.5);
}

export default {
  id: 'lab',
  name: 'Khu Thí Nghiệm',
  thumb: '/img/maps/lab.jpg',
  bounds: { minX: -39, maxX: 39, minZ: -39, maxZ: 39 },
  boxes,
  // Điểm đặt đồ (y = mặt sàn chỗ đặt). v3: 22 chỗ đặt súng (v2: 12), mỗi khu có cả súng mạnh lẫn yếu.
  // v7: 38 chỗ. Mỗi chỗ hồi sinh có súng nhẹ trong 8 m đường đi; hành lang vòng ngoài ≥ 2 súng mỗi cạnh, ≥ 1 mỗi góc.
  // Súng mạnh (bắn tỉa, bắn tỉa bán tự động, AK, súng trường) không trong 8 m quanh chỗ hồi sinh → 2 súng bắn tỉa dời
  // từ sàn tầng 2 (sát chỗ hồi sinh trên mái) ra hành lang dài phía đông / tây; súng trường giữa kho dời sang (22, -2).
  items: [
    { type: 'pistol', x: 0, y: 0, z: 8 }, { type: 'pistol', x: -35, y: 0, z: 10 }, { type: 'pistol', x: 35, y: 0, z: -10 }, { type: 'pistol', x: 10, y: 0, z: 25 },
    { type: 'sniper', x: 36, y: 0, z: -20 }, { type: 'marksman', x: -36, y: 0, z: 20 },
    { type: 'rifle', x: 22, y: 0, z: -2 }, { type: 'rifle', x: -28, y: 0, z: 28 },
    { type: 'ak47', x: 28, y: 0, z: -28 }, { type: 'ak47', x: -12, y: 0, z: -25 },
    { type: 'bullpup', x: 12, y: 0, z: 20 }, { type: 'bullpup', x: -22, y: 3, z: -18 },
    { type: 'smg2', x: 18, y: 0, z: -5 }, { type: 'smg2', x: 18, y: 3, z: 18 },
    { type: 'sawedoff', x: -30, y: 0, z: -30 }, { type: 'sawedoff', x: 30, y: 0, z: 30 },
    { type: 'shotgun', x: 0, y: 0, z: -8 }, { type: 'shotgun', x: -10, y: 0, z: 25 },
    { type: 'smg', x: 3, y: 0, z: -8 }, { type: 'smg', x: 25, y: 0, z: 10 }, { type: 'smg', x: -25, y: 0, z: -10 },
    { type: 'revolver', x: 0, y: 0, z: -27 },
    // v7: hành lang vòng ngoài — 4 góc, 4 cạnh (cạnh nào cũng có súng gần chỗ hồi sinh giữa cạnh)
    { type: 'smg2', x: -37, y: 0, z: -32 }, { type: 'smg', x: 37, y: 0, z: -32 }, { type: 'smg', x: -37, y: 0, z: 32 }, { type: 'smg2', x: 37, y: 0, z: 32 },
    { type: 'pistol', x: -4, y: 0, z: -36 }, { type: 'bullpup', x: 14, y: 0, z: -36 },
    { type: 'revolver', x: 4, y: 0, z: 36 }, { type: 'bullpup', x: -12, y: 0, z: 36 },
    { type: 'sawedoff', x: 36, y: 0, z: 4 }, { type: 'pistol', x: 36, y: 0, z: 26 },
    { type: 'smg2', x: -36, y: 0, z: -4 }, { type: 'sawedoff', x: -36, y: 0, z: -26 },
    // v7: gần chỗ hồi sinh bên trong (giữa kho, (±12, ∓12)) và tầng trệt 2 tòa nhà
    { type: 'smg', x: 0, y: 0, z: -3 }, { type: 'pistol', x: 9, y: 0, z: -15 }, { type: 'pistol', x: -9, y: 0, z: 15 },
    { type: 'ak47', x: 20, y: 0, z: 20 },
    { type: 'health', x: -8, y: 0, z: 0 }, { type: 'health', x: 8, y: 0, z: 0 }, { type: 'health', x: -35, y: 0, z: -25 }, { type: 'health', x: 35, y: 0, z: 25 },
  ],
  spawns: [
    { x: -35, y: 0, z: -35 }, { x: 35, y: 0, z: -35 }, { x: -35, y: 0, z: 35 }, { x: 35, y: 0, z: 35 },
    { x: 0, y: 0, z: -35 }, { x: 0, y: 0, z: 35 }, { x: -35, y: 0, z: 0 }, { x: 35, y: 0, z: 0 },
    { x: 0, y: 0, z: 0 }, { x: -22, y: 3, z: -22 }, { x: 22, y: 3, z: 22 }, { x: -12, y: 0, z: 12 }, { x: 12, y: 0, z: -12 },
  ],
};
