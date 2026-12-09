# Báo cáo Phase 9 — 2026-12-09

Công cụ: **Chrome DevTools MCP**. Server `TEST_MODE=1 npm start` trên nhánh `v2`, Phòng chung có bot (đủ 10 nhân vật).
- D "PC" 1920×1080, không cảm ứng.
- P/A/T ở isolatedContext riêng: P 844×390 dpr 3, A 915×412 dpr 2.625 với CPU chậm 4 lần, T 1180×820 dpr 2 (đều mobile + touch + ngang).

Kịch bản: `tests/browser/phase-9.md`. `npm test` 97/97.

| # | Thiết bị | Kết quả |
|---|---|---|
| 9.1 | D, P, A, T | PASS vào Phòng chung, 10 nhân vật; `__test.move` 0,7 giây đi được 4,9 m; nhặt súng lục, bắn 1 phát: đạn 17 → 16 (HUD "16"); `__game.assets` = `{}`; 0 lỗi / cảnh báo console |
| 9.2 | D, P, A, T | PASS FPS (3 lần đo): D 120/120/120, P 120/120/120, A 120/120/120, T 120/120/120 |
| 9.3 | D | PASS mốc v1.0: 22 file, **2.180 KB**, chưa nén (three.core.js 1.440 KB, three.module.js 643 KB). Sau khi bật gzip: **453 KB** |
| 9.4 | D | PASS mốc v1.0: sảnh hiện sau **176 ms** (máy local, không giới hạn mạng) |
| 9.5 | D (Fast 4G) | **Lần 1 FAIL: 3551 ms** (> 3000). Sửa: server nén gzip. **Lần 2 PASS: 1728 ms và 1687 ms** |
| 9.6 | D | PASS manifest giả có 1 file thiếu (404) + 1 file hỏng (không phải glTF): thanh "Đang tải mô hình" hiện rồi ẩn; `__game.assets` = `{khong-co:false, hong:false}`; vẫn đi, nhặt súng, bắn bình thường (17 → 16); console chỉ có lỗi 404 của chính file thiếu (cố ý) và 2 cảnh báo "Không nạp được …, dùng hình khối" |

## Lỗi tìm thấy khi test và đã sửa

1. **9.5: sảnh hiện chậm trên 4G (3551 ms).** Nguyên nhân: server gửi three.js 2,1 MB chưa nén, và trang phải tải xong toàn bộ module mới chạy được sảnh. Lỗi này đã có từ v1.0. Sửa ở `server/index.js`: nén gzip các file `.html/.js/.css/.json/.svg/.glb` khi trình duyệt gửi `Accept-Encoding: gzip`, cache bản nén theo nội dung file. Còn 453 KB, sảnh hiện sau ~1,7 giây. Thêm test `tests/integration/phase9-static.test.js`. Chạy lại từ bước 4 (`npm test` → D/P/A/T): PASS.

## Ghi chú

- FPS bị giới hạn ở 120 vì màn hình 120 Hz (giống mọi phase v1). Giả lập CPU chậm 4 lần không làm A tụt FPS vì GPU thật vẫn vẽ. Mốc này dùng để so ở Phase 12–14.
- Lần chạy `npm test` đầu tiên có 1 test đỏ (assert `== true`), 2 lần chạy lại đều xanh 95/95. Giống rủi ro load test đã ghi ở Phase 7 (khoảng 1/8 lần có tick 16,9 ms do hệ điều hành). Không xác định được chắc chắn test nào vì lần đó không lưu log.
- Trong lúc test, Chrome DevTools MCP tự khởi động lại trình duyệt 2 lần (mất trang). Mở lại trang rồi chạy tiếp, không ảnh hưởng kết quả.
- D bị bot hạ vài lần trong lúc test (Phòng chung có 9 bot). Script chờ hồi sinh rồi làm lại bước đó.

## Ảnh chụp

![phase-9-D.jpeg](img/phase-9-D.jpeg)
![phase-9-loi-model-D.jpeg](img/phase-9-loi-model-D.jpeg)
![phase-9-P.jpeg](img/phase-9-P.jpeg)
![phase-9-A.jpeg](img/phase-9-A.jpeg)
![phase-9-T.jpeg](img/phase-9-T.jpeg)

Kết luận: **PASS toàn bộ** (6 bước; sửa 1 lỗi tải chậm trên 4G).
