// Danh sách map. Thêm map mới = thêm 1 file và đăng ký ở đây.
import lab from './lab.js';
export const MAPS = { [lab.id]: lab };
export const mapList = () => Object.values(MAPS).map(({ id, name, thumb }) => ({ id, name, thumb }));
