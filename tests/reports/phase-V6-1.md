# Phase V6-1 — Báo cáo (luật bắn xuyên ở server)

## Thay đổi
- `shared/weapons.js`: `pierce: true` + `pierceMult` cho Bắn tỉa (0.6), Bắn tỉa bán tự động, AK, Súng ổ quay (0.5).
- `shared/maps/lab.js`: `pierce: true` cho thùng gỗ (`crate_small`, `crate_large`, mặc định trong `add`), vách kho 0.6 m, tường tầng trệt 0.3 m, lan can. Tường bao / hành lang 1 m, cột, sàn, cầu thang không có cờ.
- `shared/physics.js`: `rayBox(o, d, b, exit)` trả thêm điểm ra khỏi hộp khi `exit = true`.
- `server/game.js`: luật xuyên nằm trong **một** hàm `trace()` (bỏ gọi `rayWorld` ở đây): tìm hộp chắn đầu tiên; súng `pierce` + hộp `pierce` + điểm ra còn trong tầm → tia đi tiếp tới vật cản thứ hai / sàn / hết tầm. Trúng người sau hộp → `damage × pierceMult` (rồi × 2 nếu đầu). `shot.through` = điểm ra khỏi hộp (chỉ khi tia thật sự đi qua); `hit.pierced`, `kill.pierced`.

## npm test
- Mới: `tests/unit/v6-1-pierce.test.js` (8 test, đủ mục "npm test" của plan).
- Toàn bộ: **193/193** xanh (185 cũ + 8 mới). Không test cũ nào đỏ, không sửa test cũ.

## Chrome DevTools MCP (D 1280×800, `TEST_MODE=1`)
Phòng riêng tắt bot, 2 tab (Bắn / Bạn). Bắn tỉa ngắm bằng zoom (độ lệch 0) cho chắc trúng.

| # | Kết quả | Số liệu |
|---|---|---|
| V6-1.1 | ✅ PASS | Bắn tỉa qua thùng gỗ lớn (16, 0, 4): Bạn 100 → 46 (mất **54 = 90 × 0.6**) |
| V6-1.2 | ✅ PASS | Súng trường cùng chỗ, 3 phát: Bạn 46 → 46 |
| V6-1.3 | ✅ PASS | Bắn tỉa qua tường hành lang 1 m (z = 31): Bạn 100 → 100 |

FPS D: 120 (giới hạn màn 120 Hz). Ảnh bước cuối: `phase-V6-1-D.jpeg`.

Ghi chú: lần chạy đầu của bước 3 tab "Bạn" chạy nền không gửi input nên bị server đưa về sảnh vì đứng im (luật cũ). Vào lại phòng rồi chạy lại bước 3 → PASS. Không phải lỗi v6.
