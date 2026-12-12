# Phase V5-3 — Nghiệm thu v5 (chạy ở máy, CHƯA deploy)

## Test tự động
`npm test`: **185/185 xanh**. Gồm test v1–v4, V5-1, V5-2 và test tải mới `tests/integration/v5-3-load-hard.test.js`.

## Đo tải server: 8 phòng × 10 nhân vật, toàn bot cấp Khó
Mỗi phòng có 1 client giả (worker thread riêng, như load test Phase 7) và 9 bot Khó. Phòng chung được đặt Khó chỉ trong test này; ngoài đời người chơi không đổi được.

| Lần | Tick trong 60 giây | Trung bình | Lâu nhất | Ngưỡng |
|---|---|---|---|---|
| Chạy riêng | 1800 | ~4,2 ms | 8,5 ms | < 15 ms ✅ |
| Trong `npm test` đầy đủ | 1800 | ~3,9 ms | 14,2 ms | < 15 ms ✅ |

Lần thứ hai có tick lâu nhất 14,2 ms, sát ngưỡng. Đã đo phân bố tick ngay trong tiến trình (8 phòng, không mạng, 60 giây giả lập):

| Cấp | Trung bình | p99 | p99,9 | Lâu nhất |
|---|---|---|---|---|
| Thường | 1,96 ms | 4,49 ms | 8,78 ms | 19,68 ms (1 tick) |
| Khó | 2,04 ms | 4,41 ms | 7,62 ms | 13,80 ms (1 tick) |
| Khó (lần 2) | 2,04 ms | 4,46 ms | 8,07 ms | 9,53 ms |

Kết luận:
- Cấp Khó không nặng hơn Thường.
- Đỉnh chỉ là 1 tick lẻ, gặp ở cả hai cấp (Thường còn có 19,7 ms), giống ghi chú Phase 7: hệ điều hành hoặc GC tạm dừng tiến trình.
- Nếu test tải thỉnh thoảng đỏ thì chạy lại `npm test`, như luật cũ ở Phase 7.

## Link nghiệm thu
`http://192.168.1.2:3000` (Wi-Fi). Server chạy chế độ thường (không `TEST_MODE`), code nhánh `v5` = tag `phase-V5-2` + test tải V5-3.

## Kiểm tra tay (người dùng)
Người dùng đã thử tay và trả lời **"v5 hoàn tất"** (2026-12-12).

- [ ] Tạo phòng chọn số bot và cấp độ dễ hiểu, dễ bấm trên PC, điện thoại, iPad.
- [ ] Số bot đúng như đã chọn khi người vào / ra.
- [ ] **Dễ**: người mới chơi vẫn thắng được. **Khó**: khó thật nhưng không có cảm giác bot "hack" (bắn xuyên tường, quay 180° bắn trúng ngay).
- [ ] Đổi cài đặt giữa trận chạy đúng, mọi người thấy thông báo.

## Sự cố trong lúc làm (đã khắc phục)
Lúc dọn bản v4.0 tạm dùng để so FPS, tôi chạy `git worktree remove --force` khi trong worktree vẫn còn liên kết junction tới `node_modules` của dự án. Lệnh đã xóa nội dung `node_modules` thật (gói `ws`), làm 25 file test lỗi `ERR_MODULE_NOT_FOUND`. Đã khôi phục bằng `npm ci` (đúng phiên bản trong `package-lock.json`, không thêm thư viện) và chạy lại toàn bộ test: 185/185.
