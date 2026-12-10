# Phase 20 — Báo cáo (thùng gỗ nhỏ nhảy lên được)

## Thay đổi
- `JUMP_SPEED` 5 → **6.9 m/s** → nhảy cao ≈ 1,32 m (v2: 0,69 m). Hằng số loại thùng trong `shared/constants.js`.
- Phân loại thùng trong map: **`crate_small`** (8 thùng cao 1,1–1,2 m: 6 thùng nấp v2 + 2 thùng 1,5 m ở kho giữa hạ còn 1,2 m) và **`crate_large`** (thùng 2 m nâng lên 2,6 m, thùng chồng trên 1,7 m).
- **Lỗi map phát hiện nhờ test, đã sửa:** (1) 2 thùng nấp ở (±20, ∓35) nằm chồng bên trong thùng lớn → đứng lên phần thò ra rồi nhảy được lên nóc thùng lớn; dời ra x = ±26. (2) Với cú nhảy mới, đứng trên thùng nhỏ (1,2 m) còn với tới nóc thùng 2 m → nâng thùng lớn lên 2,6 m (1,2 + 1,32 < 2,6). Biên map (tường 8 m), tường trong (5–6 m), tường tầng trệt (2,7 m) vẫn không nhảy qua / lên được; không cần tường vô hình.
- Mạng đường đi của bot có **cạnh nhảy** (mô phỏng nhảy thật bằng `stepBody`); bot đi tới sát mép thì nhảy lên thùng nhỏ.

## Kết quả DevTools MCP
| # | Thiết bị | Kết quả |
|---|---|---|
| 20.1 | D | **PASS.** Nhảy cạnh thùng nhỏ → y = 1,2, `onGround`, đứng yên trên thùng. Ảnh `img/phase-20-D.jpeg` |
| 20.2 | D | **PASS.** Thùng lớn 2,6 m: y = 0, không lên được |
| 20.3 | P | **PASS.** Chạm nút NHẢY thật → y = 1,2 (ảnh `img/phase-20-P.jpeg`, góc nhìn từ trên thùng). FPS P 120 |
