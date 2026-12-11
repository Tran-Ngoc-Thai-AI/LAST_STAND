# Phase 25 — Báo cáo (bảng điểm `~`, Tab không mở menu)

## Nguyên nhân gốc (tái hiện trước khi sửa)
Lỗi #4 "giữ Tab xem bảng điểm thì menu bật ra" xảy ra theo chuỗi:
1. `public/js/input-desktop.js` thoát khỏi `keydown` khi `e.repeat` **trước** khi gọi `preventDefault()` cho Tab. Giữ Tab lâu thì các sự kiện lặp không bị chặn.
2. Chrome làm việc mặc định là chuyển focus. Trong trận trên PC không có phần tử nào nhận focus được, nên focus rời khỏi trang (sang thanh địa chỉ).
3. Mất focus thì mất khóa chuột, và `pointerlockchange` gọi `openMenu()`.

| # | Thiết bị | Kết quả |
|---|---|---|
| 25.0 | D | **Tái hiện được (code cũ).** Khóa chuột. Tab thật lần 1 (game chặn) → không sao. Chặn listener của game cho 1 lần Tab (giống sự kiện lặp bị bỏ qua) → `locked: null`, `menu: true`, `document.hasFocus(): false` |

## Sửa
- Giữ `~` (`KeyboardEvent.code === 'Backquote'`, phím vật lý, không đổi theo bộ gõ — MDN qua Context7) = bảng điểm; thả hoặc mất focus thì ẩn.
- Tab trong trận (menu đóng): `preventDefault` cho **mọi** sự kiện, cả lặp phím. Sảnh, menu và ô nhập: Tab chuyển ô như thường. Trước đây ở sảnh, Tab trên các nút cũng bị chặn.
- Chữ hướng dẫn: màn "bấm để chơi" (thêm "Bảng điểm: giữ ~"), menu (dòng phím PC mới), README (mục "Phím (PC)").

## Test tự động
`npm test`: **167/167 xanh** (163 + 4 mới trong `tests/unit/phase25-score-key.test.js`).
- Test cũ cập nhật vì v4 đổi luật: `tests/browser/phase-3.md` bước 3.5 "D giữ Tab" → "D giữ `~`".
- Không có test `npm test` nào của v1–v3 kiểm phím Tab.

## Chrome DevTools MCP (sau khi sửa)
| # | Thiết bị | Kết quả |
|---|---|---|
| 25.1 | D | **PASS.** `~` thật → `code = Backquote`. Giữ `~` 2 giây: bảng điểm hiện 4/4 lần đo, thả → ẩn; vẫn khóa chuột; menu không mở. Ảnh `phase-25-D.jpeg` (đang giữ `~`) |
| 25.2 | D | **PASS.** 10 lần Tab thật (lần 2–10 có `repeat = true`): 10/10 bị chặn mặc định. Vẫn khóa chuột, `hasFocus` true, menu không mở lần nào, bảng điểm không hiện |
| 25.3 | D | **PASS.** Sảnh: ô tên → Tab → ◀ → Tab → ▶ (không bị chặn) |
| 25.4 | T + bàn phím | **PASS.** `~` thật nhận được. Giữ 2 giây: bảng điểm hiện 4/4. Dùng bàn phím thì máy tự chuyển sang chế độ PC (như trước). Ảnh `phase-25-T.jpeg` |

Giới hạn công cụ: DevTools MCP không giữ được phím thật và không gửi được sự kiện lặp thật.
- "Giữ `~`" dùng sự kiện tạo bằng script.
- "Tab lặp" dùng sự kiện Tab thật được đánh dấu `repeat`, nên trình duyệt vẫn chạy hành vi mặc định.

Kiểm tra trên bàn phím thật, kể cả khi Unikey / EVKey đang bật, sẽ làm ở Phase 26.

FPS: phase này không đổi phần vẽ nên không đo. Phase 24 vừa đo: D / P / T / TP / TA 120, A 43–54 khi bắn.
