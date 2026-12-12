# Phase V6-3 — Kịch bản Chrome DevTools MCP (hiển thị, bot, cân bằng)

`TEST_MODE=1 node server/index.js` (v6, cổng 3000) và bản `v5.0` (worktree riêng, `npm ci`, cổng 3001) để so FPS cùng phiên.
Mở `/?name=<tên>&test=1&room=<id>`. Thiết bị: D (PC 1280×800), P (844×390, cảm ứng), A (915×412, cảm ứng, CPU ×4), T (1180×820, cảm ứng).
Chỉ chụp ảnh ở bước FAIL và bước cuối mỗi thiết bị.

| # | Thiết bị | Làm | Mong đợi |
|---|---|---|---|
| V6-3.1 | D (Bắn) + D2 (Bạn) | Bắn lấy Bắn tỉa, Bạn đứng sau thùng gỗ lớn (16, 0, 4); Bắn (16, 0, -5) zoom bắn 1 phát | Người bắn thấy vệt đạn đi qua thùng tới điểm cuối thật (`__game.fx.tracers` > 0 ngay sau phát bắn); tia lửa ở 2 mặt thùng (`__game.fx.lastPierce.in` ≈ mặt trước z = 3, `out` ≈ mặt sau z = 5); ảnh chụp |
| V6-3.2 | D | Bắn thêm tới khi Bạn chết (xuyên thùng) | Bảng tin hạ gục có `⇉` (`__game.killfeed`) ở cả 2 tab |
| V6-3.3 | P, T | Cầm Bắn tỉa / AK | Tên súng có `⇉`, cạnh đó `🏃 78%` / `🏃 86%`; cả khối nằm trong màn, không bị cắt (`scrollWidth ≤ clientWidth`, khung nằm trong cửa sổ); cầm dao `🏃 100%`, không có `⇉`; ảnh chụp |
| V6-3.4 | D, P, A, T | Phòng 10 nhân vật (9 bot Thường), 5 giây, so cùng phiên với v5.0 (cổng 3001) | FPS v6 không thấp hơn v5.0 (trong sai số đo) |
