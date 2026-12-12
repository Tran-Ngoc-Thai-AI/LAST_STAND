# Phase V6-2 — Báo cáo (tốc độ đi theo vũ khí)

## Thay đổi
- `shared/weapons.js`: `speedMult` cho cả 12 vũ khí (bảng mục 2B plan v6), `ZOOM_SPEED_MULT = 0.6`.
- `shared/physics.js` `stepBody()`: chỗ **duy nhất** tính tốc độ: `(đứng 7 | ngồi 3) × speedMult(input.weapon) × (0.6 nếu input.alt và súng có zoom)`. Không có `weapon` → hệ số 1 (mọi chỗ gọi cũ). Nhảy / trọng lực / ngồi-đứng không đổi.
- `server/game.js`: gán `inp.weapon = p.weapon` (vũ khí server đang giữ, không tin client) trước `stepBody`.
- `shared/items.js`: `weaponAfterPick()` — vũ khí sau phần nhặt đồ của 1 input (dùng lại `inPickRange` / `pickMode`).
- `public/js/main.js`: input mang `weapon` = vũ khí client đoán mình đang cầm; sau mỗi bước đoán luôn việc tự nhặt / bấm Nhặt. Khi khớp lại: lấy vũ khí server, chạy lại các input chờ với cùng cách đoán.
  - Lý do (test phát hiện): chỉ dùng vũ khí server thì lúc nhặt súng, các input đang trên đường đi vẫn mang tốc độ cũ. Ping ~200 ms → khớp lại kéo nhân vật 0,31 m (vượt ngưỡng giật 0,3 m của phase 7). Có đoán nhặt → lệch 0.
- `shared/nav.js`: cạnh của mạng đường đi được kiểm bằng vũ khí chậm nhất (bắn tỉa). Kết quả: vẫn đủ 10242 cạnh, 77 cạnh nhảy (giống hệt trước) → không cạnh nào phải bỏ.
- `server/bot.js` (lỗi lộ ra từ test cũ, xem dưới): bot cầm dao chỉ lao thẳng vào địch khi đường thẳng thông ở tầm gối; bị chặn thì đi đường A* như khi địch ở xa.

## Test cũ đỏ trong lúc làm (đã sửa code, không sửa test)
- `bots.test.js` "9 bot chạy 3 phút: không bot nào kẹt": bot Rắn kẹt ở (-14.6, 0, -11.7).
  - Tái hiện: hai bot cầm dao đứng hai bên cầu thang tòa nhà, nhìn thấy nhau qua bậc thang (< 6 m). Cả hai cứ lao thẳng, húc vào cạnh bậc. Mỗi 2 giây vẫn trượt được > 0,5 m nên bộ phát hiện kẹt của bot không bật.
  - Đây là lỗi có sẵn của não bot. v6 đổi tốc độ nên mô phỏng (cùng seed) rẽ sang tình huống này.
  - Sửa ở `server/bot.js` như trên. Mô phỏng 3 phút với seed 1–24: 24/24 không kẹt.
- `v5-3-load-hard` lần 1 có 1 tick 113 ms (trung bình 4,2 ms): lúc đó đang chạy server + Chrome cùng máy. Chạy lại khi máy rảnh: lâu nhất 8,97 ms.

## npm test
- Mới: `tests/unit/v6-2-speed.test.js` (8 test). Đã thử bỏ phần đoán nhặt súng → test "client đoán trước" đỏ, tức test bắt được lỗi.
- Toàn bộ: **201/201** xanh (193 + 8).

## Chrome DevTools MCP (`TEST_MODE=1`, phòng riêng tắt bot)
| # | Thiết bị | Kết quả | Số liệu |
|---|---|---|---|
| V6-2.1 | D 1280×800 | ✅ PASS | Dao 2 giây 13,77–14,00 m; bắn tỉa 2 giây 10,92 m → tỉ lệ 0,78–0,79 (± 3%). Server khớp client (lệch 0) |
| V6-2.2 | D | ✅ PASS | Dao → tự nhặt súng trường (z = -3.3) → bấm Nhặt súng lục khi đang chạy (z = 8.5). 0 khung hình lùi, khung lớn nhất 0,233 m (≤ 0,3). Súng trường 6,16 m/s (= 7 × 0.88) |
| V6-2.3 | P 844×390 cảm ứng | ✅ PASS | Bắn tỉa + cần điều khiển (TouchEvent thật, nửa trái): 5,46 m/s (mong đợi 5,46), 0 lùi |
| V6-2.3 | A 915×412 cảm ứng, CPU ×4 | ✅ PASS | Bắn tỉa: 5,39 m/s (−1,3%), 0 lùi, khung lớn nhất 0,182 m |

FPS: D 120, P 108, A 97 (CPU ×4). Ảnh bước cuối: `phase-V6-2-D.jpeg`, `phase-V6-2-P.jpeg`, `phase-V6-2-A.jpeg`.

Ghi chú: các lần đo "lùi" với ngưỡng 1e-6 m thấy lùi 0,0001 m khi cầm dao. Đó là làm tròn 4 chữ số vị trí trong gói state, có từ v1, không phải giật → tính lùi với ngưỡng 1 mm. Tab chạy nền bị trình duyệt hạ còn 6 FPS và bị đưa về sảnh khi đứng im → đưa tab lên trước, đo liền một mạch.
