# Phase V5-2 — Kịch bản Chrome DevTools MCP (cấp độ bot)

`TEST_MODE=1 node server/index.js`, mở `/?name=<tên>&test=1`. Thiết bị: D (PC 1280×800), P (844×390, cảm ứng), A (915×412, cảm ứng, CPU ×4), T (1180×820, cảm ứng).
Bảng điểm: giữ `~` (PC) / 🏆 (cảm ứng), hoặc `__test.score(true)`. Chỉ chụp ảnh ở bước FAIL và bước cuối mỗi thiết bị.

| # | Thiết bị | Làm | Mong đợi |
|---|---|---|---|
| V5-2.1 | D | Tạo phòng: chọn 4 bot, cấp Dễ | Sảnh (tab khác) hiện `🤖 4 · Dễ`; trong trận bảng điểm có `★` cạnh tên bot |
| V5-2.2 | D (chủ) + P | P vào cùng phòng. D mở menu Esc, bấm Khó | Thông báo "Chủ phòng đổi bot: 4 · Khó" hiện ở cả D và P; bảng điểm đổi sang `★★★`; `room.botLevel = hard` |
| V5-2.3 | D | Phòng 9 bot, người chơi đứng yên ở chỗ khuất; theo dõi 60 giây mỗi cấp Dễ / Thường / Khó | Tổng số lần hạ gục của bot tăng dần Dễ < Thường < Khó (ghi số vào báo cáo) |
| V5-2.4 | P, A, T | Mở hộp Tạo phòng (và menu ở P khi là người thường) | 3 nút Dễ / Thường / Khó ≥ 44px, bấm được, không bị đè, chữ không bị cắt (`scrollWidth ≤ clientWidth`) |
| V5-2.5 | D, P, A, T | Phòng 10 nhân vật, cấp Khó, 5 giây | FPS không giảm so với trước v5 (so bản v4.0 cùng phiên); `server.stats` tick không tăng đáng kể |
