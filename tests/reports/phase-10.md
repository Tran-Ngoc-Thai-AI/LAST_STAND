# Báo cáo Phase 10 — Ngồi — 2026-12-09

Công cụ: **Chrome DevTools MCP**. Server `TEST_MODE=1 npm start` trên nhánh `v2`.
- D "PC" 1920×1080, không cảm ứng.
- P/A/T ở isolatedContext riêng: P 844×390 dpr 3, A 915×412 dpr 2.625 với CPU chậm 4 lần, T 1180×820 dpr 2 (đều mobile + touch + ngang).
- 10.1–10.4 chạy trong phòng "Ngoi" tạo bằng `POST /api/rooms` với **bot tắt**. 10.5 chạy ở Phòng chung (10 nhân vật).

Kịch bản: `tests/browser/phase-10.md`. `npm test` 104/104.

| # | Thiết bị | Kết quả |
|---|---|---|
| 10.1 | D | PASS giữ Ctrl (keydown `ControlLeft`): `__game.me` = `{crouch:true, h:1.1, eye:0.95}`; thả: `{crouch:false, h:1.8, eye:1.65}`. Phím C cho kết quả y hệt |
| 10.2 | P, T | PASS chạm giữ NGỒI rồi kéo chính ngón đó 100px: `crouch:true`, `yaw` đổi (vừa ngồi vừa ngắm); nhấc ngón: `crouch:false`. P: nút NGỒI 76×76 ngay dưới BẮN, cách 10px, cách mép phải 32px, mép dưới 24px; không đè nút / khối HUD nào ở cỡ nút 0.8 / 1 / 1.3, cả khi giả lập tai thỏ (safe-area trái/phải 47px, dưới 21px: nút lùi vào 79px / 45px). T: không đè |
| 10.3 | D + P | PASS D ngồi tại (−3.1, 0, 1) sau thùng 1.1m, P cầm súng lục ở (−14, 0, 1) bắn 5 phát nhắm độ cao 0.5–1.05m: 0 phát trúng, D vẫn 100 máu. D đứng dậy, P bắn 2 phát (đầu 1.6m, ngực 1.3m): trúng cả 2, D còn 55 máu. Tab P thấy `players[PC].crouch = true` |
| 10.4 | D | PASS chọn "Bấm bật-tắt": nhấn-thả Ctrl lần 1 → ngồi (thả phím vẫn ngồi), lần 2 → đứng; lưu localStorage đúng; trả về "Giữ" |
| 10.5 | D, P, A, T | PASS 10 nhân vật; 0 lỗi / cảnh báo console. FPS: D 120/120/120, P 120/120/120, T 120/120/120. A: lần 1 120/94/91 (đang chết / vừa vào trận); đo lại 6 lần khi còn sống: 117/120/120/119/117/116 |

## Lỗi tìm thấy khi làm và đã sửa (trước khi chạy trình duyệt)

1. **Test v1 "9 bot chạy 3 phút: không kẹt quá 5 giây" đỏ.** Bot ngồi nấp sau thùng thấp ở hành lang để bắn người chơi đứng yên, nhưng khi ngồi đạn của chính bot găm vào thùng, nên không hạ được và ngồi đó mãi. Sửa ở `server/bot.js`: khi nấp, bot luân phiên ngồi 1 giây / đứng lên bắn 1 giây, và vẫn nhích ngang. Test v1 giữ nguyên, xanh lại.

## Ghi chú

- 10.5 không bắt buộc cho Phase 10 (plan chỉ đòi FPS từ Phase 12). Tôi đo để so với mốc v1. Hai số 94 và 91 của A chỉ có ở lần đo đầu, lúc nhân vật đang chết / vừa vào trận. Đo lại khi còn sống thì 116–120. Chưa xác định chắc nguyên nhân 2 số thấp đó; sẽ đo lại ở Phase 12.
- Lần đo 10.5 đầu trên A, `__test.crouch(true)` không có tác dụng vì nhân vật đang chết (đúng luật: chết thì không điều khiển được). Đo lại lúc còn sống thì ngồi được.
- Thao tác phím gửi bằng `KeyboardEvent` qua `evaluate_script`. Thao tác chạm gửi bằng `TouchEvent`, như các phase v1.
- **Keyboard Lock** (chặn Ctrl+W đóng tab khi toàn màn hình) chưa test được bằng DevTools MCP: cần thao tác toàn màn hình thật của người dùng. Để lại cho phần kiểm tra tay ở Phase 14.

## Ảnh chụp

![phase-10-ngoi-D.jpeg](img/phase-10-ngoi-D.jpeg)
![phase-10-nap-thung-P.jpeg](img/phase-10-nap-thung-P.jpeg) — tab P nhìn D đang ngồi sau thùng thấp: chỉ thấy thùng
![phase-10-nut-P.jpeg](img/phase-10-nut-P.jpeg)
![phase-10-A.jpeg](img/phase-10-A.jpeg)
![phase-10-T.jpeg](img/phase-10-T.jpeg)

Kết luận: **PASS toàn bộ** (5 bước).
