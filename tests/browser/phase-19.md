# Phase 19 — Kịch bản Chrome DevTools MCP (chỉ còn dao, bỏ giáp, thêm súng có 3D)

`TEST_MODE=1 npm start`, mở `/?room=public&name=Test&test=1&debug=1`. Chỉ chụp ảnh ở bước FAIL và bước cuối mỗi thiết bị.

| # | Thiết bị | Làm | Mong đợi |
|---|---|---|---|
| 19.1 | D | Vào trận, đọc HUD | Không có `#armor` / chữ GIÁP; vũ khí ban đầu `knife` |
| 19.2 | D | Với từng súng mới (rifle, ak47, bullpup, smg2, sawedoff, marksman): `__test.teleport` tới chỗ đặt → nhặt → bắn chỉ thiên tới hết đạn | Cầm đúng súng với đủ đạn; hết đạn → `knife`; model `<id>-view` đã tải |
| 19.3 | D | Màn hình chẩn đoán + nhìn súng / hộp máu trên đất, cầm súng mới | "model: 31 đã tải · 0 lỗi"; súng / hộp máu là model 3D, súng cầm đúng hướng (ảnh) |
| 19.4 | P, A, T | Phòng 10 nhân vật, nhắm + bắn 15 giây | FPS P/T ≥ 30, A ≥ 25 (mức Phase 17) |
