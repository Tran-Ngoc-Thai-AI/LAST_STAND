# Báo cáo Phase 8 — Deploy Azure — 2026-12-09

Link: **https://last-stand-7k3q.azurewebsites.net**

## Tài nguyên đã tạo (người dùng duyệt danh sách lệnh, thẻ quyết định 06:37 và 06:46 UTC)

| | |
|---|---|
| Subscription | Azure for Students (45b125cd-…) |
| Resource group | `last-stand-rg`, East Asia (Hong Kong) |
| Plan | `last-stand-plan`, B1 Linux, 1 instance |
| Web app | `last-stand-7k3q`, NODE 22-lts |
| Cấu hình | Always On, WebSocket bật, HTTPS only (http → 301), health check `/health`, startup `npm start`, `SCM_DO_BUILD_DURING_DEPLOYMENT=true` |
| Deploy | `npm run zip` (560 KB) → `az webapp deploy --type zip`, thành công |

Region đổi từ Southeast Asia sang East Asia vì hai lý do:
- Lần thử đầu ở subscription công ty (`sub-stb-coe-sandbox-001`) hết quota B1. Nhóm `last-stand-rg` trống vẫn còn ở subscription đó.
- Azure for Students chỉ cho 5 region (policy "Allowed resource deployment regions"), không có Southeast Asia.

## Kiểm tra sau deploy

Công cụ: curl/Invoke-WebRequest, **Chrome DevTools MCP**, `az monitor metrics` (chỉ đọc).
- D: 1920×1080.
- P: 844×390 dpr 3 cảm ứng, isolatedContext riêng.

| # | Bước | Kết quả |
|---|---|---|
| 8.1 | `GET /health` | PASS 200 `ok`. `http://` chuyển 301 sang https. |
| 8.2 | `GET /api/rooms` | PASS có "Phòng chung" (lab, bot bật). |
| 8.3 | D mở link https → sảnh → bấm "Vào" Phòng chung | PASS sảnh hiện "Phòng chung · Khu Thí Nghiệm · 👤 0 🤖 0 · Bot bật"; vào trận: 10 nhân vật (PC + 9 bot). |
| 8.4 | P mở link phòng | PASS vào trận, kết nối `wss://last-stand-7k3q.azurewebsites.net/ws`. P và D thấy nhau: PC, Phone + 8 bot. Ping D 54–153ms, P 54–61ms. FPS D 120, P 120. |
| 8.5 | D tạo phòng Private "Phong rieng" (mật khẩu, tắt bot) → link mời `/?room=8be9c242` mở ở P | PASS P thấy hộp "Vào phòng Phong rieng". Mật khẩu sai → "Sai mật khẩu". Mật khẩu đúng → vào, thấy PC. |
| 8.6 | Bắn nhau (phòng Private, chỉ 2 người, đánh xà beng) | PASS P nhận từ server: PC → Phone 4 lần trúng + 1 lần hạ; Phone → PC 2 lần trúng + 1 lần hạ. |
| 8.7 | Console D, P | PASS 0 lỗi/cảnh báo. |
| 8.8 | 3 phòng × (3 client giả + 7 bot), 5 phút, 07:14:44–07:19:44 UTC | PASS. Sau 15 giây cả 3 phòng 👤 3 🤖 7. Hết 5 phút: 9/9 client vẫn kết nối, mỗi client nhận 28.0–28.2 trạng thái/giây (server gửi 30/giây), đủ 10 nhân vật. |
| 8.9 | CPU App Service (trung bình mỗi phút) | PASS < 70%. Lúc đo: 21, 36, 35, 35, 65%. Trước khi chạy (chỉ có phòng trống): 27–32%. |

Phần chạy test trong lúc deploy: `npm test` 91/91 (trước commit Phase 8 chuẩn bị).

## Ghi chú / rủi ro

- **Tốn tiền theo giờ** (B1, trừ vào credit sinh viên) đến khi xóa:
  - Tắt tạm: `az webapp stop --resource-group last-stand-rg --name last-stand-7k3q`. Lệnh này **không** dừng tiền plan.
  - Hết tiền hẳn: `az group delete --name last-stand-rg --yes` (trên subscription Azure for Students).
- **RAM plan B1 đứng ở ~80%**, cả lúc chưa có tải: 1.75 GB gồm cả phần của Azure. Chưa thấy lỗi. Nếu app hay khởi động lại thì lên B2.
- CPU phút cuối lên 65%, gần ngưỡng 70%. Đủ chơi 3 phòng đầy; 8 phòng đầy có thể quá tải B1.
- `az webapp deploy` báo xong sau hơn 10 phút (Azure build `npm install` + khởi động), nhưng web đã chạy được trước đó.
- GitHub Actions chưa chạy: repo chưa có GitHub remote, và chưa bật publish profile (không nằm trong danh sách lệnh được duyệt).
- Mỗi lần deploy/khởi động lại, mọi phòng mất (đúng thiết kế).

## Ảnh chụp

![phase-8-sanh-D.jpg](img/phase-8-sanh-D.jpg)
![phase-8-mat-khau-P.jpg](img/phase-8-mat-khau-P.jpg)
![phase-8-tran-D.jpg](img/phase-8-tran-D.jpg)
![phase-8-tran-P.jpg](img/phase-8-tran-P.jpg)

Kết luận: **PASS** (9 bước). Chờ kiểm tra tay: gửi link cho 3–5 người chơi cùng 10 phút.
