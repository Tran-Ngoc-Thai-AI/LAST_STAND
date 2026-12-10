# Phase 15 — Kịch bản Chrome DevTools MCP (deploy v2 lên Azure)

Thiết bị: D 1920×1080; P `844x390x3,mobile,touch,landscape`.
Link Azure: `https://last-stand-7k3q.azurewebsites.net`.

| # | Ở đâu | Làm | Mong đợi |
|---|---|---|---|
| 15.1 | Máy (`TEST_MODE=1 npm start`), D | Mở sảnh, đợi model nạp xong. `list_network_requests` lọc `.glb`; tải lại trang | Mọi `.glb` có `?v=<mã>`, header `Cache-Control: public, max-age=31536000, immutable`; lần tải lại lấy từ cache (không tải lại từ server). `manifest.json` `no-cache` |
| 15.2 | Azure | `GET /health`, `GET /assets/manifest.json` (gửi `Accept-Encoding: gzip`) | 200 `ok`; manifest 200, `Content-Encoding: gzip`; `.glb` có `?v=` cache 1 năm |
| 15.3 | Azure, tab D + tab P | Sảnh: D chọn Nhà khoa học màu xanh, P chọn mẫu khác; cả hai vào Phòng chung | Mỗi tab thấy tab kia đúng mẫu + màu; 0 lỗi console |
| 15.4 | Azure, D | Ngồi (giữ C), bắn, chết rồi hồi sinh vài lần | `__game.me.crouch` đổi đúng; hồi sinh lúc xà beng lúc dao |
| 15.5 | Azure, D, Fast 4G, tải lại không cache | Đo thời gian tới khi sảnh hiện | ≤ 3 giây |
| 15.6 | Azure | 3 phòng × (3 client giả + 7 bot) chạy 5 phút (`tests/integration/fake-players.js` trỏ tới link Azure) | Client giả không rớt kết nối, nhận đủ trạng thái; CPU App Service < 70% (Azure Portal → Metrics, người dùng đọc) |
