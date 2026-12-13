# Phase V7-2 — Báo cáo (tay cầm súng góc nhìn thứ nhất)

## Thay đổi
- `public/js/hands.js` (mới, không dùng three.js): bảng `HAND_POSE` — vị trí tay phải / tay trái (và góc xoay tay phải cho dao) theo từng vũ khí. Súng dài: tay trái ở ốp nòng; súng lục / ổ quay: tay trái ôm dưới tay phải; dao: một tay.
- `public/js/render.js`: tay dựng bằng code (không thêm file model / thư viện; `mergeGeometries` đã có sẵn ở `public/vendor`, `characters3d.js` đang dùng):
  - Găng tay tối màu (Q6): lòng bàn tay + 4 ngón tách khe + ngón cái, gộp 1 lưới (1 lệnh vẽ / tay). Tay phải ôm báng dọc, tay trái đỡ dưới nòng.
  - Cổ tay áo (màu áo × 0.6) + cẳng tay thon (bán kính 0.034 → 0.06) màu áo; cẳng tay kéo dài về phía khuỷu ra khỏi khung hình nên không thấy đầu cụt.
  - `weapon(id)` đặt tay theo `HAND_POSE` (thay cho tính theo chiều dài súng + danh sách `TWO_HANDS`).
  - `setHands(color)` đổi cả cổ tay áo. Màu lấy từ lựa chọn ở sảnh khi vào phòng (có từ v2).
  - **Nâng vị trí súng 5 cm** (`VIEW_Y` −0.26 → −0.21): ở v6 báng súng và tay nằm dưới mép màn hình nên không thấy tay. Mọi chuyển động (lắc, giật, rút súng, đâm dao, hạ súng khi ngồi, súng văng) vẫn tính như cũ quanh vị trí này.
  - `handInfo` (cho test) → `__game.hands` ở `TEST_MODE`.

## npm test
- Mới: `tests/unit/v7-2-hands.test.js` (2 test): đủ vị trí tay cho mọi vũ khí; dao một tay, súng lục / ổ quay hai tay, súng dài tay trái phía trước tay phải và nằm trên thân súng.
- Toàn bộ: **215/216**. Đỏ duy nhất: `phase7-load` (client nhận < 1500 gói), giống V7-1 — đỏ y vậy với code v6 trên máy này (hẹn giờ Windows, plan mục 6). Không sửa test.

## Chrome DevTools MCP (`TEST_MODE=1`)

| # | Thiết bị | Kết quả | Ghi chú |
|---|---|---|---|
| V7-2.1 | D | ✅ PASS | Ảnh: `phase-V7-2-D-knife / pistol / smg / shotgun / rifle / sniper.jpeg`. `hands.left`: dao false, các súng còn lại true |
| V7-2.2 | D | ✅ PASS | Tay ôm báng / cán, không xuyên súng, không thấy đầu hình trụ, tâm ngắm trống |
| V7-2.3 | P | ✅ PASS | Đổi màu áo ở sảnh xanh lá → đỏ `#d9534f`, vào phòng: `hands.sleeve = #d9534f` = màu nhân vật; ảnh `phase-V7-2-P.jpeg` |
| V7-2.4 | D | ✅ PASS | Zoom bắn tỉa: FOV 25, tay / súng ẩn (`phase-V7-2-D-sniper-zoom.jpeg`) |
| V7-2.5 | D/P/T/A | ✅ PASS | Bảng dưới |

| Thiết bị | FPS v6.0 | FPS v7 |
|---|---|---|
| D 1280×800 | 120 | 120 |
| P 844×390 | 120 | 120 |
| T 1024×768 | 120 | 120 |
| A 915×412, CPU ×4 | 117–120 | 119–120 |

Lệnh vẽ (D, `?debug=1`, đứng (0, 0, -14) nhìn -Z, phòng 1 người):

| Vũ khí | v6.0 | v7 | Tăng |
|---|---|---|---|
| Dao | 52 | 53 | +1 |
| Súng lục | 51 | 54 | +3 (v7 thêm tay trái) |
| Tiểu liên | 54 | 56 | +2 |

Ảnh cuối: `phase-V7-2-P.jpeg` (súng trường, tay đỏ), `phase-V7-2-T.jpeg` (shotgun), `phase-V7-2-A.jpeg` (súng lục). Console không có lỗi / cảnh báo.

Vòng chỉnh hình (không tính là FAIL kịch bản): găng một khối trông như hộp → tách 4 ngón; dao: tay dời về cán; cẳng tay trái che găng → hạ chỗ nối cổ tay; báng + tay nằm ngoài khung hình → nâng súng 5 cm.
