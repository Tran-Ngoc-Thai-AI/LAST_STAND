// v8: hai phe của map kiểu "siege". Nhân vật đi theo phe để nhìn là biết bạn hay địch; màu áo người chơi tự chọn.
export const TEAMS = [
  { id: 'civ', name: 'Thường dân', character: 'civilian', goal: 'Diệt hết lính, hoặc cố thủ tới hết giờ.' },
  { id: 'sol', name: 'Lính', character: 'soldier', goal: 'Tấn công dinh thự, diệt hết phe dân trước khi hết giờ.' },
];
export const validTeam = (v) => TEAMS.some((t) => t.id === v);
export const teamOf = (id) => TEAMS.find((t) => t.id === id);
