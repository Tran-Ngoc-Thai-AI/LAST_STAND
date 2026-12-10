# Phase 15 — Báo cáo (deploy v2 lên Azure)

npm test: **123/123** (chạy ở chế độ nguồn High performance, xem PROGRESS; tick lâu nhất 4,71 ms).

| # | Kết quả |
|---|---|
| 15.1 | **PASS** (máy, D). 18/18 file `.glb` tải kèm `?v=<mã>`, header `public, max-age=31536000, immutable`, có gzip. Tải lại trang: 18/18 `.glb` lấy từ cache (transferSize 0), `manifest.json` tải lại (1.391 B, `no-cache`). 0 lỗi console |
| 15.2 | **PASS** (Azure, sau `az webapp deploy` → `RuntimeSuccessful`). `/health` 200 `ok`; `/assets/manifest.json` 200, `Content-Encoding: gzip`, `no-cache`; `characters/soldier.glb?v=a03a627ea8` 200, gzip, `public, max-age=31536000, immutable` |
| 15.3 | **PASS.** Tab D chọn Nhà khoa học `#3d7bd9`, tab P (ngữ cảnh riêng) chọn Bảo vệ `#d9534f`; cả hai vào Phòng chung (10 nhân vật). P thấy D = scientist / #3d7bd9; D thấy P = guard / #d9534f. 0 lỗi console cả hai tab |
| 15.4 | **PASS.** D: `__test.crouch(true)` → `crouch: true`, tắt → `false`. Bắn 249 lượt. Vũ khí lúc vào trận và 2 lần hồi sinh: xà beng, dao, dao. FPS D 104–120. Ảnh `img/phase-15-D-azure.jpeg` |
| 15.5 | **PASS.** Fast 4G, tải lại bỏ cache: sảnh hiện sau **1.857 ms** (≤ 3 giây); model nạp xong ở 2,3 s (từ cache dài hạn của 15.1/15.3) |
| 15.6 | **PASS.** 3 phòng (Phòng chung + 2 phòng tạo mới) × (3 client giả + 7 bot), 5 phút (09:15–09:20 UTC): mỗi phút cả 3 phòng 3 người + 7 bot; 9/9 client không rớt, nhận 8.490–8.533 gói trạng thái (~28/giây), luôn thấy 10 nhân vật. CPU App Service (`az monitor metrics`, trung bình theo phút): 21, 24, 34, 33, 64, 31% → cao nhất **64% < 70%** |

Ghi nhận: tab D đang bị tab khác che (cùng lúc chạy tab P) thì chế độ Tự động hạ model `high` → `medium` một lần (khung hình chậm nhưng chưa tới 600 ms nên vẫn tính là máy chậm). Đưa tab D lên trước, tải lại: giữ `high` 12 giây liền, 99–108 FPS. Không ảnh hưởng người chơi một tab; ghi lại để theo dõi.

Kiểm tra tay (người dùng): gửi link `https://last-stand-7k3q.azurewebsites.net` cho 3–5 người (iPhone, Android, iPad, PC) chơi 10 phút.
