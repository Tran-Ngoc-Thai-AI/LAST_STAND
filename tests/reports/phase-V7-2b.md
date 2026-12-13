# Phase V7-2b — Báo cáo (bỏ tay, súng sát camera, FOV 60)

Làm lại sau khi người dùng không duyệt tay cầm súng ở lần nghiệm thu V7-4.

## Thay đổi
- `public/index.html`, `public/js/main.js`: bỏ thanh "Góc nhìn (FOV)" trong menu. `settings.js` giữ trường `fov` để không đổi test cũ (giá trị không còn được dùng).
- `public/js/render.js`:
  - FOV cố định 60 (trước: 75, chỉnh được). Bỏ `setFov`.
  - Không vẽ tay (nhóm tay vẫn dựng để `HAND_POSE` / `__game.hands` chạy như cũ, chỉ không gắn vào cảnh).
  - Súng sát camera hơn: `VIEW_X/Y/Z` 0.28 / −0.21 / −0.5 → 0.2 / −0.2 / −0.3. Chỗ cầm (báng, băng đạn) nằm ngoài khung hình.
  - Súng to (dài > 0.3: tiểu liên, shotgun, súng trường, AK, bullpup, bắn tỉa…) hạ thêm 0.11 và dạt phải 0.04: chỉ thấy nòng và phần trên, thấy map nhiều hơn.
- Đã thử tay lấy từ model nhân vật và tay PSX (CC0). Người dùng không duyệt cả hai, nên đã gỡ, không thêm file / thư viện.

## npm test
- **221/222**. Đỏ duy nhất: `phase7-load` (hẹn giờ Windows), giống V7-1. Không sửa test. Một lần chạy khác đỏ `phase2-online` (gian lận tốc độ); chạy lại riêng 2 lần đều 9/9, test server, thay đổi này chỉ ở client.

## Chrome DevTools MCP

| # | Thiết bị | Kết quả | Ghi chú |
|---|---|---|---|
| V7-2b.1 | D | ✅ PASS | Súng lục, súng trường, shotgun: không thấy tay, chỗ cầm ngoài khung hình. Ảnh `phase-V7-2b-D.jpeg` (súng trường) |
| V7-2b.2 | D/P/T/A | ✅ PASS | Bảng dưới |
| V7-2b.3 | D/P/T/A | ✅ PASS | Console không có lỗi / cảnh báo |

| Thiết bị | FPS V7-3 | FPS V7-2b |
|---|---|---|
| D 1280×800 | 120 | 120 |
| P 844×390 | 120 | 120 |
| T 1024×768 | 120 | 120 |
| A 915×412, CPU ×4 | 116.7–118.5 | 115–120 |

Ảnh cuối: `phase-V7-2b-D.jpeg` (súng trường), `phase-V7-2b-P.jpeg`, `phase-V7-2b-T.jpeg` (súng lục), `phase-V7-2b-A.jpeg` (súng trường). Ảnh gửi người dùng duyệt: `V7-2b-nohands-pistol.jpeg`, `V7-2b-nohands-rifle.jpeg`.

Chưa kiểm: dao và súng bắn tỉa ở vị trí mới (hook test không đổi sang dao được); zoom bắn tỉa vẫn ẩn súng như cũ (code không đổi).
