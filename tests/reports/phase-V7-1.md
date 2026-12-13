# Phase V7-1 — Báo cáo (nới hitbox cho người bắn bằng cảm ứng)

## Thay đổi
- `shared/constants.js`: `TOUCH_HIT_MULT: 1.25`.
- `public/js/main.js`: mỗi input gửi lên có `touch: device === 'touch'` (`device` đổi theo điều khiển vừa dùng, nên máy cảm ứng đang dùng chuột gửi `false`).
- `server/game.js`:
  - `input()`: `touch = msg.touch === true && !p.bot` (chỉ đúng boolean `true`; bot không bao giờ được nới).
  - `fire(p, view, touch)` → `trace(..., touch && !w.melee)`: dao không đổi hộp đánh.
  - `trace()` (vẫn là hàm tia đạn duy nhất): bán kính ngang hộp thân `0.4 × m`, hộp đầu `0.25 × m`, `m = TOUCH_HIT_MULT` khi người bắn dùng cảm ứng. Chiều cao, ranh giới đầu / thân, luật xuyên, tua ngược độ trễ giữ nguyên.

## npm test
- Mới: `tests/unit/v7-1-touch-hitbox.test.js` (11 test, đủ mục "npm test" của plan + bảng cân bằng).
- Toàn bộ: **213/214**. Test đỏ duy nhất: `phase7-load` "mọi client nhận đủ trạng thái" (client nhận 1356–1360 gói, ngưỡng 1500). Tick server bình thường (1803 tick / 60 s, lâu nhất 11 ms < 15 ms).
  - **Không phải lỗi v7:** chạy lại test này trên code v6 (git stash) trên cùng máy → đỏ y như vậy (1356–1360 gói, tick lâu nhất 9,8 ms). Đây là lỗi hẹn giờ Windows đã ghi ở plan v7 mục 6 / PROGRESS Phase 7, 9, 11. Không sửa test; kiểm lại trên GitHub Actions (Linux) ở V7-5.
- Không test cũ nào đỏ vì luật mới.

## Cân bằng (giả lập, seed cố định, map lab thật)
A ở hành lang (-15, 0, -35) bắn B cách 15 m; B đứng lệch ngẫu nhiên ±0.6 m (đang chạy). Người ngắm vào tâm thân + sai số góc Gauss: máy tính σ = 0.8°, cảm ứng σ = 1.2°. Tản đạn của súng tính như thật. 3000 phát mỗi ô.

| Súng | Máy tính | Cảm ứng không nới | Cảm ứng có nới (× 1.25) | Có nới − máy tính |
|---|---|---|---|---|
| Súng trường | 90,0% | 74,3% | 85,0% | −5,0 điểm |
| Tiểu liên | 73,8% | 63,5% | 74,1% | +0,3 điểm |

→ Cảm ứng có nới gần bằng máy tính, không vượt quá 10 điểm %. Giữ hệ số 1.25 (Q1).

## Chrome DevTools MCP (`TEST_MODE=1`, phòng riêng tắt bot)
Hai tab: **Shooter** (đổi thiết bị, tải lại trang) và **Ban** (D). Bắn tỉa zoom (độ lệch 0), Shooter (0, 0, -14) nhìn thẳng -Z, Ban (0.45, 0, -19) → tia lệch tâm 0.45 m.

| # | Thiết bị | Kết quả | Số liệu |
|---|---|---|---|
| V7-1.1 | P 844×390 cảm ứng | ✅ PASS | `device = touch`; Ban 100 → 10 (mất 90) |
| V7-1.2 | D 1280×800 chuột | ✅ PASS | `device = desktop`; 2 phát, Ban 100 → 100. Kiểm chứng ngắm đúng: dời Ban vào x = 0.3 (trong hộp cũ) → 100 → 10 |
| V7-1.3 | T 1024×768 cảm ứng | ✅ PASS | `device = touch`; Ban 10 → 0, bị hạ (bảng tin "Shooter [Súng bắn tỉa] Ban") |
| V7-1.4 | FPS | ✅ PASS | P 116, D 120, T 120 (màn 120 Hz, như v6) |

Ảnh bước cuối: `phase-V7-1-P.jpeg` (tâm ngắm lệch rõ khỏi thân Ban mà vẫn trúng), `phase-V7-1-D.jpeg`, `phase-V7-1-T.jpeg`.

Ghi chú: tab Ban chạy nền bị đưa về sảnh vì đứng yên 60 giây (luật cũ) trong lúc chờ súng bắn tỉa hiện lại; vào lại phòng và chạy tiếp. Không phải lỗi v7.
