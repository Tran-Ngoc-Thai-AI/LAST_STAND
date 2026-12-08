# Phase 5 — Kịch bản test trình duyệt

Chuẩn bị: `TEST_MODE=1 npm start` (khởi động lại để Phòng chung trống). Trang sảnh L (D, không vào phòng) mở `http://localhost:3000/?name=Sanh&test=1` để xem danh sách phòng (tự cập nhật 3 giây).

| # | Thiết bị | Bước | Mong đợi |
|---|---|---|---|
| 5.1 | D | Vào `?name=PC&test=1&room=public` | `__game.players` có 10 nhân vật: 1 người + 9 `bot = true`, tên bot dạng `[BOT] …` |
| 5.2 | L | Xem dòng "Phòng chung" ở sảnh | 👤 1 🤖 9 |
| 5.3 | P | P vào cùng phòng (`?name=Phone&test=1&room=public`) | D và P thấy 10 nhân vật (2 người + 8 bot); sảnh L: 👤 2 🤖 8 |
| 5.4 | P | Đóng trang P | D thấy 1 người + 9 bot; sảnh L: 👤 1 🤖 9 |
| 5.5 | L | Tạo phòng "Khong bot", bỏ chọn "Cho phép bot" → vào phòng | `__game.players` chỉ có 1 nhân vật |
| 5.6 | L | Chủ phòng mở menu (Esc / ☰), bật "Cho phép bot" | Lên 10 nhân vật (1 người + 9 bot) |
| 5.7 | D | Ở Phòng chung, theo dõi 60 giây | Bot di chuyển (vị trí đổi), bot cầm súng (`weapon ≠ crowbar`), kill feed có tên bot 🤖 (ảnh trận đấu) |
| 5.8 | D, P, A, T | Đo `__game.fps` 3 giây trong Phòng chung có bot; đọc console | Không lỗi; D ≥ 55, P/T ≥ 30, A ≥ 25 (mức Phase 1) |
