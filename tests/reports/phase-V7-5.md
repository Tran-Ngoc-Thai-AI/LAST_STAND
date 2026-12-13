# Phase V7-5 — Báo cáo deploy v7 lên Azure

Người dùng đồng ý deploy (13/12/2026). Dùng App Service đã có (`last-stand-7k3q`, B1), không tạo tài nguyên mới.

## Các bước
1. `README.md`: thêm mục 13 "Quay về v6.0".
2. Gộp `v7` vào `main` (fast-forward, `738eadc` → `86da76e`), tag `v7.0`.
3. Push tag `v7.0` trước, rồi push `main` (`bb5068f..86da76e`). Lần push này mang theo 2 commit tài liệu trước đó của `main`.
4. GitHub Actions tự chạy test và deploy: run `49097810821`.

## Kết quả

| Kiểm tra | Kết quả |
|---|---|
| GitHub Actions: checkout, setup-node, `npm ci`, `npm test`, `npm run zip`, `azure/webapps-deploy` | ✅ xanh hết (`npm test` trên Linux xanh cả `phase7-load`) |
| `/health` | ✅ `200 ok`, `X-App-Version: v7.0` |
| Map trên Azure (`/shared/maps/lab.js`) | ✅ 38 súng (11 loại) + 4 hộp máu |
| Menu | ✅ không còn thanh "Góc nhìn (FOV)" |
| `render.js` trên Azure | ✅ súng sát camera (`VIEW_X/Y/Z` 0.2 / −0.2 / −0.3), súng to hạ thêm |
| DevTools MCP: vào Phòng chung | ✅ vào được, 9 bot, ping ~41 ms, không có tay, không lỗi. Ảnh `phase-V7-5-azure.jpeg` |

Link Azure không có `TEST_MODE` nên không kiểm `__game` / `__test` (plan mục 6).

Quay về v6.0: `README.md` mục 13.
