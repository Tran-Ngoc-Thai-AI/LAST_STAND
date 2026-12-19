// Danh sách map. Thêm map mới = thêm 1 file và đăng ký ở đây.
import lab from './lab.js';
import manor from './manor.js';
export const MAPS = { [lab.id]: lab, [manor.id]: manor };
export const mapList = () => Object.values(MAPS).map(({ id, name, thumb, mode }) => ({ id, name, thumb, mode }));
