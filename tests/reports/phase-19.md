# Phase 19 — Báo cáo (chỉ còn dao, bỏ giáp, thêm súng có 3D)

## Thay đổi
- **Xóa xà beng** (vũ khí, model dựng bằng code, âm thanh, HUD) và **xóa áo giáp** (vật phẩm, HUD, giảm sát thương, trường `armor` trong `state`, bot tìm giáp, hằng số). Vũ khí mặc định / hồi sinh / hết đạn = dao.
- **6 súng mới bắn tức thì** (model CC0 Quaternius, poly.pizza — trang ghi "Licence: CC0 1.0"): Súng trường `rifle`, AK `ak47`, Súng trường bullpup `bullpup`, Tiểu liên gọn `smg2`, Shotgun cưa nòng `sawedoff`, Súng bắn tỉa bán tự động `marksman`. Mỗi súng 2 bản model (view ≤ 2.778 tam giác, world ≤ 800), ghi `CREDITS.md`. Thông số canh theo nhóm (trường / tiểu liên / shotgun / bắn tỉa).
- **Hộp máu có model 3D** (Q3 mặc định: tìm model CC0 cùng nguồn): "First Aid Kit" Quaternius `health-world.glb` → giữ hộp máu.
- **Điểm đặt súng: 12 → 22** (×1,83), rải tầng 1, tầng 2 cả 2 tòa, góc map; mỗi khu có súng mạnh lẫn yếu. Súng bắn tỉa vẫn hiếm: `sniper` 1 chỗ, `marksman` 1 chỗ (tầng 2). Thời gian xuất hiện lại giữ 20 / 30 giây; luật cầm 1 món giữ nguyên.
- Bot: không còn tìm giáp, nhặt / bắn được mọi súng mới (test giả lập), hết đạn về dao.
- Súng CC0 còn thừa → `ideas_v4.md`.

## Test cũ đổi theo luật v3 (chi tiết trong PROGRESS.md)
melee.test.js (4 test sửa, 1 test xóa), weapons.test.js (4 test sửa), combat.test.js (3 test sửa), bots.test.js, phase7-limits.test.js, weapons-assets.test.js (đổi tham số `crowbar` → `knife` / bỏ danh sách dựng bằng code).

## Kết quả DevTools MCP
| # | Thiết bị | Kết quả |
|---|---|---|
| 19.1 | D | **PASS.** HUD chỉ còn "MÁU 100", không có ô giáp; vào trận cầm `knife` |
| 19.2 | D | **PASS.** rifle 30 viên, ak47 30, bullpup 36, smg2 60, sawedoff 4, marksman 8 → bắn hết → `knife`; model view của cả 6 "loaded". (Lần chạy đầu 4 súng chưa nhặt được vì kịch bản không chờ hồi sinh khi bị bot hạ / súng vừa bị bot nhặt; thêm chờ + thử lại, không đổi code game) |
| 19.3 | D | **PASS.** "model: 31 đã tải · 0 đang tải · 0 lỗi"; AK trên đất là model 3D (ảnh `img/phase-19-D-gun.jpeg`), cầm súng bắn tỉa bán tự động đúng hướng (ảnh `img/phase-19-D-view.jpeg`). Mọi vật phẩm trên map có model (test `npm test` duyệt toàn bộ map) nên không còn hình khối |
| 19.4 | P, A, T | **PASS.** FPS **P 119,9 · A 62,8 (CPU ×4) · T 120** (Phase 17: P 120, A 33,4, T 120) |
