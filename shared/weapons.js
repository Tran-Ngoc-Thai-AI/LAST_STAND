// Thông số vũ khí: chỉ nằm ở file này. Mỗi người chỉ cầm 1 vũ khí; mặc định là món cận chiến của lượt (xà beng hoặc dao, chọn ngẫu nhiên khi hồi sinh).
// ammo = đạn có sẵn khi nhặt (không hộp đạn, không nạp); cùng loại cộng dồn tối đa gấp đôi.
// strong = súng mạnh, xuất hiện lại chậm hơn (30 giây). pellets = số viên mỗi phát (shotgun).
// zoom = có ngắm zoom (nút ZOOM / chuột phải); zoomSpread = độ lệch khi đang zoom.
export const MELEE = ['crowbar', 'knife'];
// backstab = sát thương x khi đâm sau lưng (góc giữa hướng nhìn nạn nhân và hướng tới người đâm > 120°).
export const WEAPONS = {
  crowbar: { id: 'crowbar', name: 'Xà beng', melee: true, damage: 25, range: 1.8, fireMs: 400 },
  knife: { id: 'knife', name: 'Dao', melee: true, damage: 16, range: 1.5, fireMs: 320, backstab: 2 },
  pistol: { id: 'pistol', name: 'Súng lục 9mm', damage: 15, range: 120, fireMs: 220, ammo: 17, spread: 0.008 },
  revolver: { id: 'revolver', name: 'Súng ổ quay .357', damage: 50, range: 150, fireMs: 750, ammo: 6, spread: 0.004, strong: true },
  smg: { id: 'smg', name: 'Tiểu liên', damage: 9, range: 90, fireMs: 90, ammo: 50, spread: 0.03 },
  shotgun: { id: 'shotgun', name: 'Shotgun', damage: 10, range: 50, fireMs: 900, ammo: 8, spread: 0.07, pellets: 8, strong: true },
  sniper: { id: 'sniper', name: 'Súng bắn tỉa', damage: 90, range: 250, fireMs: 1400, ammo: 5, spread: 0.04, zoomSpread: 0, zoom: true, strong: true },
};
export const HEADSHOT_MULT = 2;
export const isGun = (type) => !!WEAPONS[type] && !WEAPONS[type].melee;
export const maxAmmo = (type) => 2 * (WEAPONS[type]?.ammo ?? 0);
