# Phase 0 — Kịch bản test trình duyệt

Chuẩn bị: `TEST_MODE=1 npm start`, mở `http://localhost:3000/?name=Tester&test=1`.

| # | Thiết bị | Bước | Mong đợi |
|---|---|---|---|
| 0.1 | D, P, T | Mở trang | Tiêu đề trang = "LAST STAND", chữ "LAST STAND" hiện trên màn hình |
| 0.2 | D, P, T | Đọc console | Không có lỗi (console.error / exception) |
| 0.3 | D, P, T | Chụp màn hình | Lưu vào `tests/reports/img/phase-0-<thiết bị>.jpg` |
