# Phase V5-2 — Báo cáo (cấp độ bot)

## Thay đổi
- `shared/constants.js`: bảng `BOT_LEVELS` (easy / normal / hard) gồm đủ thông số mục 3 plan v5.
  - Thông số: phản xạ, sai số ngắm, tốc độ xoay, tầm phát hiện, sai số thêm khi chạy, xác suất nấp, xác suất né, ưu tiên súng mạnh, ngưỡng máu đi tìm hộp máu, nhảy lên thùng.
  - Kèm tên và số sao để hiển thị.
  - Bỏ các hằng `BOT_REACT_*`, `BOT_AIM_ERROR`, `BOT_LOW_HP`, `BOT_VIEW_RANGE` (giờ nằm trong bảng); giữ `BOT_FOV`, `BOT_STUCK_MS`.
- `server/bot.js`: **một** não bot. `new Bot(game, id, level)`, trong đó `level()` trả cấp hiện tại của phòng. Thông số đọc lại mỗi lần suy nghĩ, nên đổi giữa trận có hiệu lực ngay ở tick kế tiếp.
  - Xoay về mục tiêu có giới hạn tốc độ (như kéo chuột). Chỉ bắn khi tâm ngắm đã xoay tới gần mục tiêu (≤ 6° hoặc 1 bước xoay), nên không quay 180° là bắn trúng ngay.
  - Sai số ngắm luôn > 0, cộng thêm khi bot đang chạy.
  - Né: trúng đạn thì đổi hướng chạy ngang ngay (xác suất theo cấp). Khi đấu súng vẫn chạy ngang như v1.
  - Nấp (xác suất theo cấp): ngồi sau vật cản thấp khi chưa sẵn sàng bắn (đang phản xạ, chưa ngắm tới, vừa trúng đạn), đứng lên để bắn.
  - Súng mạnh: Thường đổi sang súng mạnh trong 15m, Khó đi lấy súng mạnh cả map (bấm Nhặt như người).
  - Dễ không nhảy lên thùng: `findPath(..., noJump)` trong `shared/nav.js` bỏ cạnh nhảy.
- `server/rooms.js` / `server/index.js`: `botLevel` ("easy" / "normal" / "hard", mặc định "normal").
  - Có trong `POST/GET /api/rooms`, `roomSettings`, `init.room`, `state.room`; sự kiện `bots` kèm `botLevel` khi cấp độ đổi.
  - Sai → `invalid_bot_level`. Chỉ chủ phòng đổi được. Phòng chung luôn "normal".
- Giao diện:
  - Hộp Tạo phòng và menu có dòng **Cấp độ bot** (Dễ | Thường | Khó, nút 44px), bị làm mờ khi tắt bot hoặc không phải chủ phòng.
  - Sảnh hiện `🤖 N · Cấp`. Bảng điểm có ★ / ★★ / ★★★ cạnh tên bot.
  - Thông báo "Chủ phòng đổi bot: N · Cấp".

## Cân bằng (giả lập, seed cố định, `tests/unit/v5-2-levels.test.js`)
Đấu 1-đấu-1, 500 trận mỗi cặp, cả hai cầm súng trường. Hai bot cách nhau 15m (3 vị trí, đổi bên mỗi trận), hướng nhìn lệch ngẫu nhiên tới 60°, tối đa 30 giây. Tỉ lệ thắng = thắng / 500 (hòa tính là không thắng).

| Cặp | Thắng / Thua / Hòa | Tỉ lệ thắng | Ngưỡng |
|---|---|---|---|
| Khó – Thường | 421 / 37 / 42 | **84,2%** | ≥ 65% ✅ |
| Thường – Dễ | 346 / 12 / 142 | **69,2%** | ≥ 65% ✅ |
| Khó – Dễ | 458 / 1 / 41 | 91,6% | — |

| Độ chính xác bắn người chạy ngang (đổi hướng mỗi 0,8 giây) ở 20m, súng trường, 3 × 30 giây | Trúng / Bắn |
|---|---|
| Khó | 316 / 618 = **51,1%** (ngưỡng ≤ 60% ✅) |
| Thường | 47,3% |
| Dễ | 21,7% |

| Trận 9 bot + 1 người đứng yên, 60 giây, 5 seed | Hạ gục của bot (trung bình) |
|---|---|
| Dễ | 7,6 |
| Thường | 16,8 |
| Khó | 22,4 |

- Dễ vẫn biết chơi: trận 3 phút toàn bot Dễ có bot nhặt súng và có hạ gục ✅.
- Thông số cuối: như bảng `BOT_LEVELS`. So với mức khởi đầu của plan, chỉ đổi sai số ngắm Khó **1,5° → 2,2°**: với 1,5°, bot Khó trúng người chạy ngang 70,5% (> 60%).

## Test tự động
- Mới: `tests/unit/v5-2-levels.test.js` (8 test), `tests/integration/v5-2-botlevel.test.js` (1 test).
- Lỗi do test cũ phát hiện, đã sửa: `tests/unit/bots.test.js` "9 bot 3 phút không kẹt quá 5 giây" đỏ ở bản đầu.
  - Nguyên nhân: bản đầu cho bot chỉ chạy ngang khi bị bắn, nên lúc đấu súng bot đứng yên quá 5 giây.
  - Sửa: giữ chạy ngang như v1 cho mọi cấp; "né" là đổi hướng khi trúng đạn.
- Test cũ bị v5 cố ý đổi luật: `tests/integration/phase2-online.test.js` dòng 10 (danh sách trường chính xác của `/api/rooms`) cần thêm `'botLevel'`, vì plan yêu cầu `GET /api/rooms` trả `botLevel`. Chờ người dùng cho phép, giống lần thêm `'botCount'` ở V5-1.
- `npm test`: xem PROGRESS.md.

## Chrome DevTools MCP
| # | Thiết bị | Kết quả |
|---|---|---|
| V5-2.1 | D | **PASS.** Tạo phòng bằng click thật (− 3 lần → 4, Dễ, Tạo) → 1 người + 4 bot, `botLevel: easy`. Bảng điểm: `🤖 [BOT] Bão ★` (cả 4 bot). Sảnh ở P hiện `👤 1 🤖 4 · Dễ`. |
| V5-2.2 | D + P | **PASS.** P vào cùng phòng. D mở menu (Esc thật), bấm Khó (click thật) → thông báo "Chủ phòng đổi bot: 4 · Khó" ở **cả D và P**; bảng điểm cả hai tab đổi sang `★★★`. |
| V5-2.3 | D | Lần 1 **FAIL**: Dễ 15 · Thường 28 · Khó 26 (Khó không hơn Thường). Nguyên nhân: bot Khó ngồi nấp 1 giây / đứng 1 giây, nửa thời gian không bắn. Sửa cách nấp (ngồi khi chưa sẵn sàng bắn), chạy lại `npm test` rồi lặp lại bước này. Lần 2 **PASS**: phòng 9 bot, người ở tầng 2 tòa nhà, mỗi cấp 60 giây → bot hạ gục **Dễ 9 < Thường 17 < Khó 19**. Ảnh `phase-V5-2-D.jpeg` (bảng điểm ★★★). |
| V5-2.4 | P, A, T | **PASS.** Hộp Tạo phòng: 3 nút 136×44; menu: 101×44. Nằm trong màn, không bị đè, chữ không bị cắt, không tràn ngang; bấm Khó → được chọn. Người thường (P, A): dòng cấp độ mờ, nút `disabled`, bấm Dễ → vẫn `hard`. T (là chủ phòng sau khi D bị đá vì treo máy) bấm Dễ → đổi được. Ảnh `phase-V5-2-{P,A,T}.jpeg`. |
| V5-2.5 | D, P, A, T | **PASS.** Xem bảng FPS. Tick server (1 người + 9 bot, 60 giây giả lập): Dễ 0,39 ms · Thường 0,43 ms · Khó 0,43 ms trung bình; v4.0 cùng máy 0,52 ms. |

Bước V5-2.1 / V5-2.2 chạy trước bản sửa nấp/né. Bản sửa chỉ đổi `server/bot.js` (không đổi giao diện, giao thức), nên không chạy lại. V5-2.3 → V5-2.5 chạy trên server đã sửa.

## FPS (phòng 10 nhân vật, cấp Khó)
| Thiết bị | v5 cấp Khó | v4.0 cùng phiên |
|---|---|---|
| D | 120 | — |
| P | 120 | — |
| A (CPU ×4) | 20–29 (TB ~25) | 23–29 (TB ~26) |
| T | 50–120 (TB ~87) | 59–96 (TB ~81) |

A và T dao động theo tải máy (lúc đo đang chạy 2 server + `npm test`), nhưng v5 ngang v4.0 đo liền kề. Cấp độ bot chỉ chạy ở server, client không vẽ thêm gì.
