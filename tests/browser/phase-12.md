# Phase 12 — Kịch bản test trình duyệt (Nhân vật 3D, chọn nhân vật ở sảnh)

Chuẩn bị: `TEST_MODE=1 npm start`. Ma trận D/P/A/T như v1. Cách đọc trạng thái: `__game.players` (character/color của mọi người, theo server), `__game.avatars` (người khác trên màn hình: `model` có model không, `modelShown` / `boxShown` đang vẽ model hay hình khối, `anim` hoạt ảnh nền).

| # | Thiết bị | Bước | Mong đợi |
|---|---|---|---|
| 12.1 | D, P dọc, P ngang, T | Mở sảnh, chờ thanh "Đang tải mô hình" xong. Bấm ▶ 2 lần, chọn 1 màu. Chụp ảnh | Khung xem trước `#char-view` hiện model xoay; tên mẫu đổi theo ◀ ▶; nút màu đang chọn có viền cam; `localStorage['ls.char'/'ls.color']` đúng lựa chọn; không vỡ bố cục (danh sách phòng vẫn thấy, P dọc khung xem trước nhỏ lại); 0 lỗi console |
| 12.2 | D + P | Phòng riêng tắt bot. D mở sảnh với `?char=scientist`, chọn màu xanh lá (`#5cb85c`), vào phòng. P vào cùng phòng, teleport đứng trước D | Ở P: `__game.players` có D với `character: 'scientist'`, `color: '#5cb85c'`; `__game.avatars` của D có `model: true, modelShown: true`; ảnh chụp thấy nhân vật áo xanh lá |
| 12.3 | D + P | D chạy (giữ di chuyển), rồi ngồi, rồi bị P bắn chết. Ở P chụp ảnh từng lúc và đọc `__game.avatars` | `anim` lần lượt `run`/`walk` → ngồi (người thấp xuống, chân gập) → `death` và model nằm lại chỗ chết; hình khối không hiện cùng lúc với model |
| 12.4 | D (+P) | P lùi ra xa > 30 m khỏi D; rồi chỉnh chất lượng "Thấp" | > 30 m: D vẽ bằng hình khối (`boxShown: true, modelShown: false`); chất lượng Thấp: hình khối ở mọi khoảng cách. Máy yếu (P/A/T, chất lượng Tự động): model chỉ trong 15 m, tối đa 2 model cùng lúc (người dùng duyệt sau khi A không đạt FPS) |
| 12.5 | D, P, A, T | Vào Phòng chung (đủ 10 nhân vật), đọc `__game.fps` 3 lần cách 5 giây, đếm `__game.avatars` có model | D ≥ 55, P/T ≥ 30, A ≥ 25; mọi máy không thấp hơn mốc v1 (120) quá 15%; P/A/T không quá 2 model cùng lúc; 0 lỗi console |
| 12.6 | D | Đọc tổng byte tải (Performance resource timing, gồm `/assets/**`); giả lập mạng Fast 4G, tải lại sảnh, đo thời gian đến khi `#lobby` hiện | Tổng tải < 15 MB; sảnh hiện ≤ 3 giây (model tải nền sau đó) |
| 12.7 | D + P | Đổi tên tạm `public/assets/characters/soldier.glb` (giả lập mất file), tải lại P, cho D chọn "Lính" vào phòng; xong thì trả tên file lại | Console có 1 cảnh báo nạp model, không lỗi; ở P nhân vật D là hình khối (`model: false, boxShown: true`), game chạy bình thường; sảnh của D không hiện khung xem trước cho mẫu thiếu |
