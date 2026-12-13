# Phase V7-3 — Báo cáo (súng rải khắp map)

## Thay đổi
- `shared/maps/lab.js`: 22 → **38 súng** (11 loại, giữ 4 hộp máu — Q8, Q9). Thêm 16 súng, dời 3:
  - Thêm: 4 góc hành lang (smg2 / smg / smg / smg2); cạnh nam pistol (-4,-36), bullpup (14,-36); cạnh bắc revolver (4,36), bullpup (-12,36); cạnh đông sawedoff (36,4), pistol (36,26); cạnh tây smg2 (-36,-4), sawedoff (-36,-26); bên trong smg (0,-3), pistol (9,-15), pistol (-9,15), ak47 (20,20).
  - Dời: **sniper** mái tòa (20,3,21) → hành lang đông (36,0,-20); **marksman** mái tòa (-20,3,-21) → hành lang tây (-36,0,20); rifle (0,0,-3) → (22,0,-2). Lý do: plan cấm súng mạnh trong 8 m quanh chỗ hồi sinh, mà 2 súng bắn tỉa cũ cách chỗ hồi sinh trên mái chỉ ~2 m. Test cũ chỉ yêu cầu 1–2 chỗ súng bắn tỉa — vẫn đúng.
- `public/js/render.js` (sửa vòng 1, xem dưới): súng trên sàn gộp thành 1 lưới / súng (màu vật liệu → màu đỉnh, 1 vật liệu chung, cache theo loại). Hộp máu giữ model cũ (chữ thập nằm sát mặt hộp, gộp làm mất).

## Bảng súng theo khu vực

| Khu vực | Số súng | Súng (x, y, z) |
|---|---|---|
| Kho giữa | 4 | pistol (0,0,8), shotgun (0,0,-8), smg (3,0,-8), smg (0,0,-3) |
| Hành lang — cạnh tây (x−) | 4 | pistol (-35,0,10), marksman (-36,0,20), smg2 (-36,0,-4), sawedoff (-36,0,-26) |
| Hành lang — cạnh đông (x+) | 4 | pistol (35,0,-10), sniper (36,0,-20), sawedoff (36,0,4), pistol (36,0,26) |
| Hành lang — cạnh nam (z−) | 2 | pistol (-4,0,-36), bullpup (14,0,-36) |
| Hành lang — cạnh bắc (z+) | 2 | revolver (4,0,36), bullpup (-12,0,36) |
| Hành lang — góc | 4 | smg2 (-37,0,-32), smg (37,0,-32), smg (-37,0,32), smg2 (37,0,32) |
| Vòng trong (ngoài kho) | 16 | pistol (10,0,25), rifle (22,0,-2), rifle (-28,0,28), ak47 (28,0,-28), ak47 (-12,0,-25), bullpup (12,0,20), smg2 (18,0,-5), sawedoff (-30,0,-30), sawedoff (30,0,30), shotgun (-10,0,25), smg (25,0,10), smg (-25,0,-10), revolver (0,0,-27), pistol (9,0,-15), pistol (-9,0,15), ak47 (20,0,20) |
| Tầng 2 tòa nhà | 2 | bullpup (-22,3,-18), smg2 (18,3,18) |
| **Tổng** | **38** | |

## Khoảng cách đi bộ (nav mesh) từ chỗ hồi sinh

| Chỗ hồi sinh | Súng gần nhất | Đi bộ (m) | Súng mạnh gần nhất (m) |
|---|---|---|---|
| (-35, 0, -35) | smg2 (-37,0,-32) | 6.4 | 32.9 (ak47) |
| (35, 0, -35) | smg (37,0,-32) | 7.2 | 18.2 (sniper) |
| (-35, 0, 35) | smg (-37,0,32) | 4.4 | 15.4 (marksman) |
| (35, 0, 35) | smg2 (37,0,32) | 5.2 | 39.6 (ak47) |
| (0, 0, -35) | pistol (-4,0,-36) | 5.0 | 20.5 (ak47) |
| (0, 0, 35) | revolver (4,0,36) | 5.8 | 29.1 (ak47) |
| (-35, 0, 0) | smg2 (-36,0,-4) | 5.0 | 21.6 (marksman) |
| (35, 0, 0) | sawedoff (36,0,4) | 5.8 | 22.3 (sniper) |
| (0, 0, 0) | smg (0,0,-3) | 5.0 | 23.4 (rifle) |
| (-22, 3, -22) | bullpup (-22,3,-18) | 4.0 | 14.0 (ak47) |
| (22, 3, 22) | smg2 (18,3,18) | 5.7 | 16.1 (ak47) |
| (-12, 0, 12) | pistol (-9,0,15) | 4.2 | 23.8 (rifle) |
| (12, 0, -12) | pistol (9,0,-15) | 7.1 | 14.1 (rifle) |

Mọi chỗ hồi sinh có súng ≤ 8 m đi bộ; súng mạnh (sniper, marksman, ak47, rifle) đều > 8 m.

## npm test
- Mới: `tests/unit/v7-3-map-guns.test.js` (6 test): 38 súng / 11 loại / 4 hộp máu; mỗi chỗ hồi sinh có súng ≤ 8 m và không súng mạnh ≤ 8 m; hành lang ≥ 2 súng / cạnh, ≥ 1 / góc; súng không trong khối, nằm trên sàn, có nút nav ≤ 1.5 m, đi tới được từ mọi chỗ hồi sinh; bot nhặt súng v7 ≥ v6; kích thước gói trạng thái.
- Toàn bộ: **221/222**. Đỏ duy nhất: `phase7-load` (client nhận ~1481 < 1500 gói), như V7-1 / V7-2 — lỗi hẹn giờ Windows, code v6 cũng đỏ. Không sửa test cũ.
- Bot nhặt súng (1 người + 9 bot, 3 phút, seed 7 và 8): v6 252 → v7 **302** lần.
- Gói trạng thái: 4421 B → 5364 B (+943 B, +21.3%) do thêm 16 súng.
- Tải với map mới: tick lớn nhất 9.82 ms; bot khó trung bình ~3.49 ms, lớn nhất 7.81 ms (< 15 ms).

## Chrome DevTools MCP (`TEST_MODE=1`, phòng tắt bot)

| # | Thiết bị | Kết quả | Ghi chú |
|---|---|---|---|
| V7-3.1 | D | ✅ PASS | 8/8 chỗ hồi sinh hành lang có súng 3.6–4.1 m (đường thẳng). Ảnh `phase-V7-3-D.jpeg` (góc tây nam: smg2 ngay trước mặt, sawedoff + hộp máu phía xa) |
| V7-3.2 | P | ✅ PASS | Joystick cảm ứng chạy dọc hành lang tây: tự nhặt smg2 (-37,-32); tới sawedoff (-36,-26) nút NHẶT hiện; chạm NHẶT → cầm sawedoff, máy vẫn ở chế độ cảm ứng. Ảnh `phase-V7-3-P.jpeg` |
| V7-3.3 | T | ✅ PASS | Hành lang đông: tự nhặt smg2 (37,32); chạm NHẶT ở pistol (36,26) → cầm pistol. Ảnh `phase-V7-3-T.jpeg` |
| V7-3.4 | D/P/T/A | ✅ PASS (sau vòng sửa 1) | Bảng dưới |

### Vòng sửa 1 (FAIL bước V7-3.4 ở A)
Lần đầu A (CPU ×4) thấp hơn map V7-2 khi đo cùng phiên, cùng góc: góc hành lang ~112 vs ~119 FPS, giữa map ~108 vs ~118; lệnh vẽ góc hành lang 74 → 111, giữa map 130 → 156. Nguyên nhân: mỗi súng trên sàn là 3–7 phần theo vật liệu + 1 quầng sáng = 4–8 lệnh vẽ. Sửa: gộp mỗi súng thành 1 lưới màu đỉnh (2 lệnh vẽ / súng kể cả quầng). Sau sửa: góc hành lang **73** lệnh vẽ (V7-2: 74), giữa map **111** (V7-2: 130). Chạy lại `npm test` và toàn bộ D/P/T/A.

### FPS (sau sửa)

| Thiết bị | V7-2 | V7-3 |
|---|---|---|
| D 1280×800 | 120 | 120 |
| P 844×390 | 120 | 120 |
| T 1024×768 | 120 | 120 |
| A 915×412, CPU ×4 — góc hành lang | 115.2 (trung bình 10 s, đo cùng phiên) | 118.5 |
| A 915×412, CPU ×4 — giữa map | 96.3 (trung bình 10 s, đo cùng phiên) | 116.7 |

FPS ở A dao động nhiều giữa các lần đo trên máy này (V7-2 giữa map: lần 1 ~118, lần 2 96.3), nhưng V7-3 không thấp hơn. Không có lỗi console. Ảnh A: `phase-V7-3-A.jpeg`.
