# Phase 20 — Kịch bản Chrome DevTools MCP (thùng gỗ nhỏ nhảy lên được)

`TEST_MODE=1 npm start`, mở `/?room=public&name=Test&test=1`. Chỉ chụp ảnh ở bước FAIL và bước cuối mỗi thiết bị.

| # | Thiết bị | Làm | Mong đợi |
|---|---|---|---|
| 20.1 | D | `__test.teleport(-4.4, 0, 6)` cạnh thùng nhỏ (-6, 0, 6) cao 1.2m, nhìn về thùng, `__test.jump()` + chạy tới | `__game.pos.y` = 1.2, đứng yên trên mặt thùng (ảnh) |
| 20.2 | D | Cạnh thùng lớn (-5, 0, -5) cao 2.6m, nhảy + chạy tới | `__game.pos.y` = 0 (không lên được) |
| 20.3 | P | Như 20.1 nhưng chạm nút NHẢY thật (TouchEvent) | Lên được thùng nhỏ (ảnh); FPS ≥ 30 |
