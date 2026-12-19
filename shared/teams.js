// v8: hai phe của map kiểu "siege". Nhân vật đi theo phe để nhìn là biết bạn hay địch; màu áo người chơi tự chọn.
export const TEAMS = [
  { id: 'civ', name: 'Thường dân', character: 'civilian', goal: 'Cố thủ trong nhà tới hết giờ, diệt hết lính, hoặc đặt bom nổ ở trại lính.' },
  { id: 'sol', name: 'Lính', character: 'soldier', goal: 'Đưa 1 trong 2 con tin về trại, hoặc diệt hết phe dân.' },
];
export const validTeam = (v) => TEAMS.some((t) => t.id === v);
export const teamOf = (id) => TEAMS.find((t) => t.id === id);
