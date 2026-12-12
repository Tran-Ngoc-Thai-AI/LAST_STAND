# Phase V5-1 — Kịch bản Chrome DevTools MCP (chọn số lượng bot)

`TEST_MODE=1 node server/index.js`, mở `/?name=<tên>&test=1`. Thiết bị: D (PC 1280×800), P (844×390, cảm ứng), A (915×412, cảm ứng, CPU ×4), T (1180×820, cảm ứng).
Đếm bot bằng `__game.players` (cờ `bot`), cài đặt phòng bằng `__game.room`. Chỉ chụp ảnh ở bước FAIL và bước cuối mỗi thiết bị.

| # | Thiết bị | Làm | Mong đợi |
|---|---|---|---|
| V5-1.1 | D | Sảnh → Tạo phòng, bấm − / + chọn 3 bot, Tạo | Vào trận: 1 người + 3 bot, `__game.room.botCount = 3`; về sảnh (tab khác) thấy `🤖 3` |
| V5-1.2 | D (chủ phòng) + P | D mở menu Esc, bấm + đến 6 → 6 bot. P vào cùng phòng (link mời) | D thấy thông báo "Chủ phòng đổi bot: 6"; sau khi P vào vẫn 6 bot, tổng 8 |
| V5-1.3 | P (không phải chủ) | Mở menu ☰ | Dòng Số lượng bot hiện 6, bị làm mờ, nút bị `disabled`; bấm không gửi được gì (`botCount` vẫn 6) |
| V5-1.4 | P, A, T | Mở hộp Tạo phòng | Có đủ dòng Số lượng bot; nút Tự động / − / + ≥ 44px, bấm được; không bị đè, không tràn màn (hộp cuộn được) |
| V5-1.5 | D | Tắt "Cho phép bot" trong hộp Tạo phòng | Dòng số lượng bị làm mờ, nút `disabled` |
