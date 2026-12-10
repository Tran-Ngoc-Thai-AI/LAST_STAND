# Phase 16 — Kịch bản Chrome DevTools MCP (chuẩn bị v3)

Chạy `TEST_MODE=1 npm start` (bật `/api/client-log`). Thiết bị: D 1920×1080; P `844x390x3,mobile,touch,landscape`; A `915x412x2.625,mobile,touch,landscape` + CPU ×4; T `1180x820x2,mobile,touch,landscape`.
Chỉ chụp ảnh ở bước FAIL và bước cuối mỗi thiết bị.

| # | Thiết bị | Làm | Mong đợi |
|---|---|---|---|
| 16.1 | D, P, A, T | Mốc v3: Phòng chung 10 nhân vật, nhắm bot gần nhất + bắn, đếm khung hình 15 giây; đo dung lượng tải tới sảnh và sau khi model nạp xong | Ghi FPS + dung lượng vào `PROGRESS.md` (mốc so sánh cho Phase 17–21) |
| 16.2 | D, P | Mở `/?room=public&name=Test&test=1&debug=1`, đợi 6 giây | Góc màn hình hiện: WebGL 1/2, GPU, texture tối đa, chất lượng + mức model, FPS, RAM (nếu có), số model đã tải / đang tải / lỗi, lỗi JS gần nhất. `__game.debug.models` đủ mọi id trong manifest, trạng thái `loaded` |
| 16.3 | D, P | Sau 16.2, đọc `logs/client-*.jsonl` | Có dòng `diag` / `models_done` của D và P (ua khác nhau), không có chữ `Test` (tên) hay `password` |
| 16.4 | D | Gây lỗi JS (`setTimeout(() => { throw new Error('thu-loi') })`) | Màn hình chẩn đoán hiện "lỗi JS gần nhất: thu-loi…"; log có dòng `kind: "error"` |
| 16.5 | D | Mở trang KHÔNG có `?debug=1` | Không có màn hình chẩn đoán, không gửi `/api/client-log` |
