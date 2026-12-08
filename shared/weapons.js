// Thông số vũ khí: chỉ nằm ở file này. Mỗi người chỉ cầm 1 vũ khí; mặc định xà beng.
export const DEFAULT_WEAPON = 'crowbar';
export const WEAPONS = {
  crowbar: { id: 'crowbar', name: 'Xà beng', melee: true, damage: 25, range: 1.8, fireMs: 400 },
  pistol: { id: 'pistol', name: 'Súng lục 9mm', damage: 15, range: 120, fireMs: 220, ammo: 17, spread: 0.008 },
};
export const HEADSHOT_MULT = 2;
