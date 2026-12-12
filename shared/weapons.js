// Thông số vũ khí: chỉ nằm ở file này. Mỗi người chỉ cầm 1 vũ khí; mặc định là dao (v3: bỏ xà beng).
// ammo = đạn có sẵn khi nhặt (không hộp đạn, không nạp); cùng loại cộng dồn tối đa gấp đôi.
// strong = súng mạnh, xuất hiện lại chậm hơn (30 giây). pellets = số viên mỗi phát (shotgun).
// zoom = có ngắm zoom (nút ZOOM / chuột phải); zoomSpread = độ lệch khi đang zoom.
// v6: speedMult = hệ số tốc độ đi khi cầm (dao 1 → bắn tỉa 0.78); đang zoom đi thêm × ZOOM_SPEED_MULT.
// v6: pierce = bắn xuyên được 1 vật cản mỏng (hộp map có pierce); pierceMult = hệ số sát thương sau khi xuyên.
export const MELEE = 'knife';
// backstab = sát thương x khi đâm sau lưng (góc giữa hướng nhìn nạn nhân và hướng tới người đâm > 120°).
export const WEAPONS = {
  knife: { id: 'knife', name: 'Dao', speedMult: 1, melee: true, damage: 16, range: 1.5, fireMs: 320, backstab: 2 },
  pistol: { id: 'pistol', name: 'Súng lục 9mm', speedMult: 0.97, damage: 15, range: 120, fireMs: 220, ammo: 17, spread: 0.008 },
  revolver: { id: 'revolver', name: 'Súng ổ quay .357', speedMult: 0.95, damage: 50, range: 150, fireMs: 750, ammo: 6, spread: 0.004, strong: true, pierce: true, pierceMult: 0.5 },
  smg: { id: 'smg', name: 'Tiểu liên', speedMult: 0.95, damage: 9, range: 90, fireMs: 90, ammo: 50, spread: 0.03 },
  shotgun: { id: 'shotgun', name: 'Shotgun', speedMult: 0.9, damage: 10, range: 50, fireMs: 900, ammo: 8, spread: 0.07, pellets: 8, strong: true },
  sniper: { id: 'sniper', name: 'Súng bắn tỉa', speedMult: 0.78, damage: 90, range: 250, fireMs: 1400, ammo: 5, spread: 0.04, zoomSpread: 0, zoom: true, strong: true, pierce: true, pierceMult: 0.6 },
  // v3: 6 súng mới (model CC0 Quaternius), đều bắn tức thì; thông số canh theo súng cùng nhóm ở trên
  rifle: { id: 'rifle', name: 'Súng trường', speedMult: 0.88, damage: 18, range: 150, fireMs: 120, ammo: 30, spread: 0.015, strong: true },
  ak47: { id: 'ak47', name: 'AK', speedMult: 0.86, damage: 24, range: 140, fireMs: 150, ammo: 30, spread: 0.025, strong: true, pierce: true, pierceMult: 0.5 },
  bullpup: { id: 'bullpup', name: 'Súng trường bullpup', speedMult: 0.9, damage: 14, range: 130, fireMs: 100, ammo: 36, spread: 0.018 },
  smg2: { id: 'smg2', name: 'Tiểu liên gọn', speedMult: 0.95, damage: 7, range: 80, fireMs: 70, ammo: 60, spread: 0.04 },
  sawedoff: { id: 'sawedoff', name: 'Shotgun cưa nòng', speedMult: 0.93, damage: 12, range: 25, fireMs: 650, ammo: 4, spread: 0.1, pellets: 8 },
  marksman: { id: 'marksman', name: 'Súng bắn tỉa bán tự động', speedMult: 0.82, damage: 55, range: 220, fireMs: 650, ammo: 8, spread: 0.03, zoomSpread: 0.003, zoom: true, strong: true, pierce: true, pierceMult: 0.5 },
};
export const HEADSHOT_MULT = 2;
export const ZOOM_SPEED_MULT = 0.6;
export const isGun = (type) => !!WEAPONS[type] && !WEAPONS[type].melee;
export const maxAmmo = (type) => 2 * (WEAPONS[type]?.ammo ?? 0);
