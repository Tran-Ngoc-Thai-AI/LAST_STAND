# Phase V6-5 — Deploy v6 lên Azure

## Các bước (người dùng đồng ý 2026-12-13: "Đồng ý deploy")
1. `npm test` lần cuối trên `v6`: **203/203**.
2. Gộp `v6` vào `main` (fast-forward), tag `v6.0` = `98d67cf`.
3. Push tag `v6.0` trước, rồi push `main` (`c4f75bc..98d67cf`). Không tạo tài nguyên Azure mới; plan vẫn B1.
4. GitHub Actions run `49012430070`: mọi bước **success** (checkout, setup-node, `npm ci`, `npm test` trên Linux, `npm run zip`, `azure/webapps-deploy`).

## Kiểm tra sau deploy (https://last-stand-7k3q.azurewebsites.net)
- `/health`: 200. Header `X-App-Version: 98d67cf`, **không phải `v6.0`** (xem dưới). Sảnh cũng hiện `98d67cf`.
- File đang được phục vụ là bản v6: 12 vũ khí có `speedMult`, 4 súng `pierce`, bắn tỉa 0.78; `hud.js` có `⇉` / `🏃`; `render.js` vẽ `e.through`; `physics.js` có `ZOOM_SPEED_MULT`; `items.js` có `weaponAfterPick`; map có `pierce`.
- Chrome DevTools MCP (D 1280×800): vào Phòng chung → `👤 1 🤖 9`, ping 41 ms. HUD: `🔪 Dao` `🏃 100%`, máu 100. FPS 120. Ảnh `phase-V6-5-D.jpeg`.
- **Chưa làm trên Azure:** bắn tỉa xuyên thùng, và so tốc độ bắn tỉa / dao. Link Azure không có `TEST_MODE`, nên không có móc `__game` / `__test` để dịch chuyển tới chỗ đặt bắn tỉa (tầng 2) và đo vị trí. Hai việc này đã PASS ở máy dev trên đúng commit này (V6-1, V6-2, V6-3).

## Mã phiên bản hiện mã commit thay vì `v6.0`
- Nguyên nhân: `actions/checkout@v4` mặc định chỉ lấy 1 commit, không lấy tag. `scripts/zip.js` gọi `git describe --tags --match "v*" --always`, không thấy tag nên trả mã commit.
- Lỗi này có từ trước: v5.0 được deploy bằng `az webapp deploy` ở máy nên đúng `v5.0`. Lần push tài liệu `c4f75bc` qua Actions cũng ra `c4f75bc`.
- Code đang chạy đúng là commit của tag `v6.0`.

## Sửa mã phiên bản (người dùng chọn "Sửa và dời tag", 2026-12-13)
- `.github/workflows/azure.yml`: bước checkout thêm `fetch-depth: 0` để có tag.
- Dời tag `v6.0` sang commit sửa này (force-push tag), push `main` → Actions deploy lại.
- Kết quả: tag `v6.0` = `bb5068f`. Actions run `49013897708` **success**. `/health` trả `X-App-Version: v6.0`, sảnh hiện `v6.0`, file vẫn là bản v6.
