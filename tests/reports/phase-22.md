# Phase 22 — Deploy v3 lên Azure

- `npm test` trước khi gộp: **155/155**. Gộp `v3` → `main` (fast-forward), tag **`v3.0`** = `afa96aa`.
- Repo không có git remote nên không có GitHub Actions → `npm run zip` + `az webapp deploy` vào App Service có sẵn `last-stand-7k3q` (không tạo tài nguyên mới). Trạng thái deploy: `RuntimeSuccessful`.
- Quay về v2.0: `README.md` mục 9.

## Kết quả kiểm tra sau deploy
| # | Thiết bị | Kết quả |
|---|---|---|
| 22.1 | — | **PASS.** `/health` 200 `ok`; `/api/client-log` POST 404, GET 404 |
| 22.2 | D, P | **PASS.** 31/31 model, 0 lỗi; D: 9 nhân vật vẽ model đầy đủ; P: 2 đầy đủ + 4 bản nhẹ + 3 ngoài tầm nhìn, 0 hình khối; cầm dao; không ô giáp. Lỗi 404 trong console là `/api/client-log` (đúng: tắt trên Azure) |
| 22.3 | P | **PASS.** Chạm = 1 lần bắn; kéo = 0 lần bắn, góc nhìn đổi −0,48 rad. (Lần chạy đầu kịch bản gửi chạm vào `canvas` thay vì `#touch` nên không nhận — lỗi kịch bản, sửa xong chạy lại) |
| 22.4 | D, P | **PASS.** Ngồi đi 1,5 giây: D 4,49 m, P 4,40 m, vẫn ngồi |
| 22.5 | D, P | **PASS.** Lên thùng nhỏ y = 1,1 (D thùng (−34, 6), P thùng (−4, 0)). Ảnh `img/phase-22-D-azure.jpeg`, `img/phase-22-P-azure.jpeg` |

FPS trên Azure: D 120, P 120 (mốc Phase 16: D 61, P 120).

Còn lại theo plan: gửi link cho 3–5 người chơi thử 10 phút (người dùng làm).
