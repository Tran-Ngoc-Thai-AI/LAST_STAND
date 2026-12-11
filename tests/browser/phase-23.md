# Phase 23 — Kịch bản Chrome DevTools MCP (mã phiên bản, tự tải lại, kiểm nút / 3D trên tablet)

`TEST_MODE=1 APP_VERSION=<mã> npm start` (không đặt `APP_VERSION` thì là `dev`). Thiết bị theo ma trận v4 (plan v4 mục 3):
D 1920×1080 · P `844x390x3,mobile,touch,landscape` · T `1180x820x2,mobile,touch,landscape` + UA Safari iPadOS ·
TP `820x1180x2,mobile,touch` + UA Safari iPadOS · TA `1280x800x2,mobile,touch,landscape` + UA Chrome Android tablet.
Trước khi chụp: `resize_page` đúng kích thước thiết bị. Chỉ chụp ảnh ở bước FAIL và bước cuối mỗi thiết bị.

UA iPadOS: `Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15`
UA Android tablet: `Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36`

| # | Thiết bị | Làm | Mong đợi |
|---|---|---|---|
| 23.1 | D, P, T, TP, TA | Server `APP_VERSION=A`. Mở `/` (sảnh) rồi `/?debug=1` | Góc dưới phải sảnh có chữ nhỏ `A`, nằm trong `visualViewport`. Màn chẩn đoán có dòng `phiên bản A` và dòng `nút:` (BẮN = `không có`) |
| 23.2 | T | Mở `/?room=public&name=Test&test=1&debug=1` trên server `A`, vào trận. Tắt server, chạy lại với `APP_VERSION=B` | Trang tự kết nối lại → nhận `init.version = B` → tự tải lại 1 lần; sau đó sảnh / chẩn đoán ghi `B`, `sessionStorage['ls-reload-at']` có giá trị (ảnh) |
| 23.3 | T | Trang bản `B` trong trận: đặt `sessionStorage['ls-reload-at'] = Date.now()`, đổi server sang `APP_VERSION=C`. Sau đó xóa mốc và phát `pageshow` (`persisted: true`) | Có mốc < 30 giây: kết nối lại được, **không** tải lại (chống vòng lặp). Xóa mốc + `pageshow`: tải lại 1 lần, trang chạy bản `C` |
| 23.4 | T, TP, TA | Vào phòng chung `?room=public&name=Test&test=1&debug=1`, chờ model tải xong (10 nhân vật) | Không có `#btn-fire` / chữ BẮN. NGỒI ở góc dưới phải trong `visualViewport`, không đè NHẢY. `__game.assets`: 31/31 model. 0 nhân vật vẽ hình khối. Ghi FPS (ảnh bước cuối mỗi thiết bị) |
