# Phase 25 — Kịch bản Chrome DevTools MCP (bảng điểm `~`, Tab không mở menu)

`TEST_MODE=1 node server/index.js`, mở `/?room=public&name=Test&test=1`. Phím thật bằng `press_key` (sự kiện tin cậy, có hành vi mặc định của trình duyệt).
Khóa chuột: `select_page bringToFront` rồi `requestPointerLock()` trong `evaluate_script`.
DevTools MCP không giữ được phím thật (`press_key` = nhấn rồi thả) và không gửi được sự kiện lặp thật.
- Giả lập "giữ Tab có lặp phím": listener `keydown` (capture) đặt `repeat = true` (`Object.defineProperty`) trên **sự kiện Tab thật** từ lần thứ 2. Sự kiện vẫn tin cậy nên trình duyệt vẫn chạy hành vi mặc định chuyển focus. Rồi nhấn Tab thật 10 lần.
- Giữ `~`: `KeyboardEvent` tạo bằng script (keydown, chờ 2 giây, keyup); phím `~` không có hành vi mặc định cần kiểm. Lần tái hiện lỗi (trước khi sửa) dùng cách chặn listener của game cho 1 lần Tab, đúng như code cũ bỏ qua sự kiện lặp.
Chỉ chụp ảnh ở bước FAIL và bước cuối mỗi thiết bị.

| # | Thiết bị | Làm | Mong đợi |
|---|---|---|---|
| 25.0 | D | (trước khi sửa) khóa chuột; 1 lần Tab không bị game chặn | Tái hiện lỗi: mất focus trang → mất khóa chuột → menu mở |
| 25.1 | D | Khóa chuột; nhấn `~` thật 1 lần; rồi giữ `~` 2 giây (keydown script, chờ, keyup) | Bảng điểm hiện lúc giữ, ẩn khi thả; vẫn khóa chuột; menu không mở |
| 25.2 | D | Khóa chuột; nhấn Tab thật 10 lần (có đánh dấu `repeat` cho mọi lần sau lần đầu) trong 2 giây | Không mở menu, vẫn khóa chuột, `document.hasFocus()` = true, bảng điểm không hiện |
| 25.3 | D | Ở sảnh: focus ô tên, nhấn Tab thật | Focus chuyển sang phần tử kế tiếp (không bị chặn) |
| 25.4 | T (bàn phím rời giả lập) | Vào trận trên T, nhấn `~` thật (`press_key`) và giữ `~` 2 giây (script) | Bảng điểm hiện khi giữ, ẩn khi thả |
