// Mẫu nhân vật và màu áo (v2 Phase 12). Server dùng để kiểm tra `join`; client dùng cho sảnh.
// Model thật nằm trong /assets/manifest.json (cùng id); thiếu model thì vẽ hình khối.
export const CHARACTERS = [
  { id: 'soldier', name: 'Lính' },
  { id: 'scientist', name: 'Nhà khoa học' },
  { id: 'guard', name: 'Bảo vệ' },
  { id: 'worker', name: 'Công nhân' },
  { id: 'civilian', name: 'Thường dân' },
];
export const SHIRT_COLORS = ['#3d7bd9', '#d9534f', '#5cb85c', '#f0ad4e', '#9b59b6', '#1abc9c', '#ecf0f1', '#34495e'];
export const DEFAULT_CHARACTER = CHARACTERS[0].id;
export const DEFAULT_COLOR = SHIRT_COLORS[0];

// Giá trị lạ → mặc định (không báo lỗi).
export const cleanCharacter = (v) => (CHARACTERS.some((c) => c.id === v) ? v : DEFAULT_CHARACTER);
export const cleanColor = (v) => (typeof v === 'string' && SHIRT_COLORS.includes(v.toLowerCase()) ? v.toLowerCase() : DEFAULT_COLOR);
