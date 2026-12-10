# Phase 17 — Kịch bản Chrome DevTools MCP (sửa lỗi điện thoại / iPad không thấy 3D)

`TEST_MODE=1 npm start`. Mở `/?room=public&name=Test&test=1&debug=1`. Thiết bị P, A (CPU ×4), T, D (so sánh).
Chỉ chụp ảnh ở bước FAIL và bước cuối mỗi thiết bị.

| # | Thiết bị | Làm | Mong đợi |
|---|---|---|---|
| 17.1 | P, A, T, D | Đợi model nạp, đọc màn hình chẩn đoán + `__game.avatars` khi xoay một vòng | "model: 18 đã tải · 0 lỗi"; không nhân vật nào `boxShown`; người ở xa / mức Thấp là `lvl: 'lod'` (vẫn là model) |
| 17.2 | P | Chặn WebGL 2 (`getContext('webgl2')` trả `null`) rồi tải trang | three.js r187 chỉ chạy WebGL 2 → trang báo rõ "không hỗ trợ WebGL 2", log `kind: error` về server (không kẹt ở "Đang tải…"). Chạy được 3D trên WebGL 1 cần hạ three.js về r162 → hỏi người dùng |
| 17.3 | P, A, T | Cài đặt → Chất lượng "Thấp" | `__game.quality.models = 'low'`, mọi nhân vật trong khung nhìn là model (`lvl: 'lod'`), 0 hình khối |
| 17.4 | P, A, T | Tự động, CPU ×8 trên P (máy rất chậm): chờ tự hạ | Tự hạ tới `models: 'low'` nhưng vẫn 0 hình khối (trước khi sửa: 9/9 hình khối) |
| 17.5 | P, A, T | Phòng 10 nhân vật, nhắm + bắn 15 giây (Tự động) | FPS: P/T ≥ 30, A ≥ 25 |
