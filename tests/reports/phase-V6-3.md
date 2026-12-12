# Phase V6-3 — Báo cáo (hiển thị, bot, cân bằng)

## Thay đổi
- `public/js/render.js`:
  - Đạn xuyên (`shot.through`): người bắn cũng thấy vệt đạn, vẽ tới điểm cuối thật.
  - Tia lửa ở cả 2 mặt vật cản. Điểm vào = vật cản đầu tiên trên đường đạn (`rayWorld` dùng chung). Client chỉ vẽ; trúng / xuyên vẫn do server quyết.
  - Gộp đoạn sinh tia lửa thành `sparks()`. `fxInfo` có thêm `tracers`, `pierce`, `lastPierce` cho test.
- `public/js/hud.js`:
  - `⇉` cạnh tên súng xuyên được: ô vũ khí, gợi ý "E: Nhặt …", bảng tin hạ gục khi `pierced`.
  - `🏃 NN%` (`#wspeed`) cạnh tên vũ khí đang cầm.
  - Máu hiện `Math.ceil` vì sát thương xuyên có thể lẻ (27,5).
- `public/index.html`, `public/css/style.css`: thêm `#wspeed` (chữ nhỏ như `#wmelee`, không xuống dòng). Không thêm nút mới.
- `public/js/main.js`: `__game.hud.speed`; móc test `__test.tracerMs(ms)` (giữ vệt đạn lâu hơn để chụp ảnh, mặc định 60 ms như cũ).
- `server/bot.js`: không sửa để bắn xuyên (sửa ở V6-2 chỉ là cách đi khi cầm dao).

## Cân bằng (giả lập, seed cố định, `tests/unit/v6-3-bots-balance.test.js`)
"Trước v6" = cùng giả lập, tạm tắt `pierce` và đặt mọi `speedMult` = 1 trong lúc chạy (trả lại ngay sau đó).

| Bài đo | Kết quả | Ngưỡng |
|---|---|---|
| 9 bot Thường + 1 người đứng yên sau thùng gỗ, 60 giây × 5 seed | **0 / 98** hạ gục xuyên vật cản = **0,0%** (có 6 / 769 phát trúng xuyên) | ≤ 15% ✅ |
| Bắn tỉa vs Súng trường, 500 trận, map thật | v6: 107 thắng / 295 thua / 98 hòa = **21,4%**; trước v6: 109 / 285 / 106 = 21,8% → **−0,4 điểm %** | tăng ≤ 10 điểm % ✅ |
| Tiểu liên vs Bắn tỉa, 500 trận, bắt đầu cách 15 m | v6: 255 / 142 / 103 = **51,0%**; trước v6: 247 / 130 / 123 = 49,4% | ≥ 50% ✅ |

Đấu 1-đấu-1: bot Thường, 4 vị trí (3 đường thẳng trống, 1 đường đi qua thùng nhỏ trong kho), đổi bên, tối đa 30 giây, hòa tính là không thắng.

Nhận xét: súng xuyên không thành "luật chính" (bot không cố ý bắn xuyên, chỉ trúng xuyên khi người đang bị bắn núp ra sau thùng). Tốc độ giúp tiểu liên +1,6 điểm %. Mức 51,0% sát ngưỡng nhưng đạt, nên không chỉnh `pierceMult` / `speedMult`.

## npm test
- Mới: `tests/unit/v6-3-bots-balance.test.js` (2 test): bot 3 cấp × 4 súng xuyên không bắn người nấp sau thùng gỗ lớn mà nó không thấy; 3 bài cân bằng.
- Toàn bộ: **203/203** xanh. Tải V5-3: lâu nhất 7,37 ms.

## Chrome DevTools MCP (`TEST_MODE=1`; v5.0 chạy ở worktree riêng cổng 3001 để so FPS)
| # | Thiết bị | Kết quả | Số liệu |
|---|---|---|---|
| V6-3.1 | D (Bắn) + D2 (Bạn) | ✅ PASS | Bắn tỉa xuyên thùng (16, 0, 4): `tracers` = 1 ngay sau phát bắn, `lastPierce.in` = (16, 1.22, **3**) mặt trước, `out` = (16, 1.11, **5**) mặt sau, 8 hạt tia lửa; Bạn mất 54. Ảnh `phase-V6-3-D-xuyen.jpeg` (vệt đạn vào mặt phải, ra mặt sau thùng) |
| V6-3.2 | D + D2 | ✅ PASS | Bảng tin cả 2 tab: `Ban2 [Súng bắn tỉa ⇉] Ban` |
| V6-3.3 | P 844×390 | ✅ PASS | `🔪 Dao` `🏃 100%`; `AK ⇉` `🏃 86%`; `Súng bắn tỉa bán tự động ⇉` `🏃 82%` (tên dài nhất): trong màn, không bị cắt, không đè nút NHẢY. Ảnh `phase-V6-3-P.jpeg` |
| V6-3.3 | T 1180×820 | ✅ PASS | `Súng bắn tỉa ⇉` `🏃 78%`, trong màn, không bị cắt. Ảnh `phase-V6-3-T.jpeg` |
| V6-3.4 | D/P/A/T | ✅ PASS | Phòng 10 nhân vật (9 bot Thường), 5 giây, cùng phiên |

| FPS | v5.0 | v6 |
|---|---|---|
| D 1280×800 | 120 | 120 |
| P 844×390 | 120 | 120 |
| A 915×412 CPU ×4 | ~34 (32–41) | ~46 (40–51) |
| T 1180×820 | 120 | 120 |

A dao động lớn giữa các lần đo (như các phase trước). v6 không thấp hơn v5.0.

Ghi chú: vệt đạn chỉ sống 60 ms nên ảnh chụp đầu tiên không bắt kịp. Đã thêm `__test.tracerMs` để giữ vệt đạn khi chụp, rồi đặt lại 60 ms. Tia lửa tắt nhanh nên xác nhận bằng `__game.fx.lastPierce` thay vì ảnh.
