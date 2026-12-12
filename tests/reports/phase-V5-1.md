# Phase V5-1 — Báo cáo (chọn số lượng bot)

## Thay đổi
- Server (`server/rooms.js`): phòng có `botCount` = `"auto"` (mặc định) hoặc số nguyên 1–9. `balance()` vẫn là hàm cân bằng **duy nhất**: Tự động → `10 − người`; số N → `min(N, 10 − người)`.
  - `setRoomSettings()` nhận `botsEnabled` / `botCount`; trường nào không gửi thì giữ nguyên; một trường sai → không đổi gì.
  - Chỉ chủ phòng đổi được; Phòng chung trả `not_allowed`.
  - `setBots()` cũ giữ lại, gọi sang `setRoomSettings()`.
- Kiểm tra hợp lệ: `validBotCount()` — chỉ nhận `"auto"` hoặc số nguyên 1–9; `0, 10, -1, "abc", 3.5, "6", null, true` → lỗi `invalid_bot_count` (HTTP 400 khi tạo phòng).
- Giao thức:
  - `POST /api/rooms` nhận `botCount`.
  - `GET /api/rooms` trả thêm `botCount`.
  - `init.room`, `state.room` và sự kiện `bots` (`{ enabled, botCount }`) có `botCount`.
- Giao diện: `public/js/bot-picker.js` (nút Tự động + − [N] +, nút 44px) dùng chung cho hộp Tạo phòng và menu Cài đặt phòng.
  - Tắt bot / không phải chủ phòng → dòng bị làm mờ, nút `disabled`.
  - Mọi người trong phòng thấy thông báo "Chủ phòng đổi bot: N"; menu đang mở thì cập nhật luôn.

## Test tự động
- Mới: `tests/unit/v5-1-botcount.test.js` (7 test), `tests/integration/v5-1-botcount.test.js` (1 test).
- `npm test`: xem PROGRESS.md (đợi duyệt sửa 1 test cũ, mục dưới).
- Test cũ bị v5 cố ý đổi luật: `tests/integration/phase2-online.test.js` dòng 10 kiểm danh sách trường **chính xác** của `/api/rooms`. Plan v5 yêu cầu `GET /api/rooms` trả thêm `botCount`, nên chỉ cần thêm đúng 1 tên trường vào danh sách mong đợi.
- Lỗi do kịch bản trình duyệt phát hiện và đã sửa: `<output>` mới trong menu không có `for`, làm `showSettings()` gọi `$('#')` → lỗi khi tải trang. Đã đổi vòng lặp thành `#menu output[for]`.

## Chrome DevTools MCP
| # | Thiết bị | Kết quả |
|---|---|---|
| V5-1.1 | D | **PASS.** Bấm − thật 4 lần (Tự động → 6 → 5 → 4 → 3) rồi Tạo → `screen: game`, 1 người + 3 bot, `room.botCount = 3`. |
| V5-1.2 | D + P | **PASS.** D mở menu (Esc thật), bấm + thật 3 lần → 6 bot, `botCount = 6`; thông báo "Chủ phòng đổi bot: 7" hiện ở lần đổi kiểm tra. P vào bằng link mời → 2 người + 6 bot, tổng 8. |
| V5-1.3 | P | **PASS.** P (không phải chủ) mở ☰: dòng Số lượng bot hiện 6, `opacity 0.45`, cả 3 nút `disabled`, ghi chú "Chỉ chủ phòng đổi được."; bấm + → `botCount` vẫn 6. Về sảnh: dòng phòng hiện `👤 1 🤖 6`. |
| V5-1.4 | P, A, T | **PASS.** Hộp Tạo phòng: Tự động 87×44, − 44×44, + 44×44; nằm trong màn, không bị phần tử khác đè (`elementFromPoint`), không tràn ngang; hộp cuộn được ở P/A. Bấm thật: Tự động → 6 → 7 → 6 (P). Ảnh `phase-V5-1-{P,A,T}.jpeg`. |
| V5-1.5 | D | **PASS.** Bỏ tick "Cho phép bot" (click thật) → dòng số lượng `opacity 0.45`, nút `disabled`. Ảnh `phase-V5-1-D.jpeg`. |

Ghi chú: lần đầu ở D bị đá về sảnh sau 60 giây không thao tác (luật cũ) trong lúc kiểm tra → vào lại phòng (phòng còn giữ trong 60 giây) và làm tiếp. Không phải lỗi.

## FPS (Phòng chung, 10 nhân vật, 5 giây)
| Thiết bị | v5 | v4.0 cùng phiên |
|---|---|---|
| D | 120 | — |
| P | 120 | — |
| A (CPU ×4) | 19–33 | 20–21 |
| T | 120 | — |

A thấp hơn mốc Phase 26 (~49) vì máy đang tải nặng hơn. Bản v4.0 chạy cùng phiên (worktree tạm, cổng 3001) cũng chỉ 20–21, nên v5 không làm chậm. V5-1 không đổi phần vẽ.
