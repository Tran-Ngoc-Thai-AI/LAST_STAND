# Kịch bản DevTools — Phase 13: model vũ khí, hoạt ảnh góc nhìn thứ nhất, hiệu ứng bắn

Chạy `TEST_MODE=1 npm start`, dùng Chrome DevTools MCP. Thiết bị:
- D 1920×1080.
- P 844×390 dpr 3, A 915×412 dpr 2.625 + CPU chậm 4 lần, T 1180×820 dpr 2 (mobile + touch + ngang, isolatedContext riêng).

Tab đo phải được đưa lên trước (`select_page bringToFront`): tab nằm sau bị trình duyệt hạ còn ~1 FPS.

Móc test:
- `__game.fx` = `{ shell, smoke, spark, total, max, viewModel }`.
- `__test.teleport / pick / fire / alt / look`.

| # | Thiết bị | Làm | Mong đợi |
|---|---|---|---|
| 13.1 | D | Phòng tắt bot (`POST /api/rooms`). Lần lượt `teleport` tới súng lục, tiểu liên, shotgun, súng ổ quay, bắn tỉa (`pick()` để đổi); chụp góc nhìn 1 của từng món, cả xà beng và dao | `__game.fx.viewModel: true` ở mọi món; tay cầm + ống tay màu áo hiện; súng dài có tay trái đỡ nòng; ảnh từng món |
| 13.2 | D | Bắn (`fire`) với súng có đạn | Ngay sau khi bắn: `fx.shell ≥ 1`, `fx.smoke ≥ 1`; trúng tường: `fx.spark ≥ 1`; chớp lửa (`__game.flashes` tăng) |
| 13.3 | D | Bắn hết đạn | Súng văng khỏi tay (ảnh giữa lúc vứt), rồi `weapon` về đúng món cận chiến của lượt (hoặc súng khác vừa nhặt nếu đứng trên súng) |
| 13.4 | D + P | P đứng cạnh D nhìn sang | P thấy súng nhỏ trên tay model của D, đúng loại D đang cầm (đổi súng → đổi theo); súng trên đất là model nhỏ xoay + quầng sáng |
| 13.5 | D, P | Cầm súng bắn tỉa, zoom (`alt(true)` / nút ZOOM) | `#scope` hiện (khung tròn đen + chữ thập); bỏ zoom → ẩn; trên P nút ZOOM vẫn bấm được (nằm trên khung ống ngắm) |
| 13.6 | D, P, A, T | Phòng chung 10 nhân vật, bot xả súng; đọc FPS 3 lần cách 5 giây + `fx.total` | D ≥ 55, P/T ≥ 30, A ≥ 25; `fx.total ≤ fx.max`; 0 lỗi console |
