# Phase V5-4 — Deploy v5 lên Azure

## Các bước
1. README thêm mục "11. Quay về v4.0".
2. Gộp `v5` vào `main` (fast-forward) và tạo tag `v5.0`.
3. `npm test` trên `main`: **184/185**, đỏ 3 lần ở test cũ `tests/integration/phase7-load.test.js`, cùng một chỗ.
   - Server vẫn đạt: 1802 tick / 60 giây, tick lâu nhất 6–9 ms, RAM 11 MB đều.
   - Client giả chỉ nhận khoảng 1364 gói trạng thái (test cần > 1500).
   - Nguyên nhân (đo được): `setInterval(33 ms)` của Node trên máy lúc đó chạy mỗi **46 ms** (độ phân giải hẹn giờ Windows). Server gửi một gói mỗi lần `setInterval` chạy, nên trong 60 giây chỉ gửi được khoảng 1300 gói. Đây đúng là lỗi đã ghi ở Phase 23.
   - **Bản v4.0 cũng đỏ y hệt** trong cùng điều kiện (worktree tạm, client nhận 1362–1363 gói), nên không do v5.
   - Đã thử bật bộ hẹn giờ ngắn trong Chrome, đưa tab ra trước, mở trong khung trình duyệt của app: không đổi. WSL không có Node. Không sửa test.
   - **Người dùng chọn "Vẫn deploy"** (2026-12-12). Ngay trước đó, ở V5-3, `npm test` đã xanh 185/185 trên cùng code (chỉ khác README).
4. `npm run zip` → `last-stand.zip` (7,6 MB), file `VERSION` = `v5.0`.
5. Azure CLI đã đăng nhập sẵn đúng subscription "Azure for Students". Chạy `az webapp deploy --resource-group last-stand-rg --name last-stand-7k3q --src-path last-stand.zip --type zip` → `RuntimeSuccessful` (1 instance).

Không tạo tài nguyên Azure mới. Plan vẫn **B1** (không phải F1), nên không cần nâng gói. Không push lên GitHub.

## Kiểm tra sau deploy (https://last-stand-7k3q.azurewebsites.net)
- `/health`: 200, header `X-App-Version: v5.0`. Sảnh hiện `v5.0`.
- `POST /api/client-log`: **404** (vẫn tắt trên Azure).
- `GET /api/rooms`: Phòng chung có `botCount: "auto"`, `botLevel: "normal"`.

| # | Thiết bị | Kết quả |
|---|---|---|
| 1 | D | **PASS.** Tạo phòng bằng click thật (− 2 lần: Tự động → 6 → 5, Khó, Tạo) → HUD `👤 1 🤖 5`; `/api/rooms`: `bots 5, botCount 5, botLevel hard`; bảng điểm: 5 bot đều `★★★`. |
| 2 | P | **PASS.** Sảnh hiện `👤 1 🤖 5 · Khó`; vào phòng → `👤 2 🤖 5`. |
| 3 | D (chủ) + P | **PASS.** D mở menu (Esc thật), bấm Thường → P thấy "Chủ phòng đổi bot: 5 · Thường", bảng điểm `★★`, API `botLevel normal`. D bấm Khó → P thấy "Chủ phòng đổi bot: 5 · Khó", bảng điểm `★★★`. |
| FPS | D / P | 121 / 121 (đếm `requestAnimationFrame`, link Azure không có `__game`). |

Ảnh: `phase-V5-4-D.jpeg` (trận, bảng điểm ★★★), `phase-V5-4-P.jpeg`. P đứng yên quá 60 giây nên bị đưa về sảnh (luật cũ), sau khi đã nhận đủ thông báo, nên ảnh P là sảnh.

## Quay về bản trước
README mục 11: `git checkout v4.0`, `npm run zip`, `az webapp deploy …`.
