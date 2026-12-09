# Báo cáo Phase 11 — Vũ khí cận chiến ngẫu nhiên (xà beng / dao) — 2026-12-09

Công cụ: **Chrome DevTools MCP**. Server `TEST_MODE=1 npm start` trên nhánh `v2`.
- D "PC" 1920×1080.
- P/A/T ở isolatedContext riêng: P 844×390 dpr 3, A 915×412 dpr 2.625 với CPU chậm 4 lần, T 1180×820 dpr 2 (đều mobile + touch + ngang).
- 11.1–11.2 chạy trong phòng "Dao" **tắt bot** (`POST /api/rooms`). 11.3 chạy ở Phòng chung (10 nhân vật).

Kịch bản: `tests/browser/phase-11.md`. `npm test` 110/110.

| # | Thiết bị | Kết quả |
|---|---|---|
| 11.1 | D (+P) | PASS P (cầm dao) teleport sát D và chém tới khi D chết, lặp 10 lần. 10 lần D hồi sinh: crowbar, knife, crowbar, knife, crowbar, knife, knife, knife, knife, crowbar (4 xà beng / 6 dao; lúc vào trận: crowbar). Cả 11 lần `weapon === melee`; HUD "🔧 Xà beng" / "🔪 Dao" đúng món; ô đạn "—"; dòng `#wmelee` ẩn |
| 11.2 | D, P | PASS D (món của lượt: xà beng) nhặt súng lục: HUD "Súng lục 9mm 17" + dòng nhỏ "🔧 Xà beng"; bắn hết đạn → `weapon = crowbar`, HUD "🔧 Xà beng", "—", dòng nhỏ ẩn. P (món của lượt: dao) làm tương tự → về `knife`, HUD "🔪 Dao" |
| 11.3 | P, A, T | PASS Phòng chung 10 nhân vật (9 bot); món cận chiến hợp lệ (P crowbar, A knife, T crowbar), HUD đúng; khối HUD không đè nút nào (P, T); 0 lỗi / cảnh báo console. FPS: P 120/120/120, A 120/111/120/114, T 120/120/120 (mốc v1: 120) |

## Cân bằng (giả lập, `tests/unit/melee.test.js`)

500 trận 1-đấu-1: bot xà beng đối bot dao, đứng cách 3–6 m, hướng ngẫu nhiên, seed 1..500.

| Thông số dao (sát thương / tầm / ms mỗi nhát) | Dao thắng |
|---|---|
| 18 / 1.5 / 300 (khởi điểm) | 64.8% |
| 15 / 1.5 / 300 | 45.2% |
| 14 / 1.5 / 300 | 32.4% |
| 15 / 1.4 / 320 | 47.2% |
| 15 / 1.5 / 330 | 50.2% |
| **16 / 1.5 / 320 (chọn)** | **50.2%** |

Xà beng giữ nguyên v1: 25 / 1.8 / 400. Dao: đâm sau lưng ×2.

## Lỗi tìm thấy khi làm và đã sửa

1. **Bot cầm đồ cận chiến bị kẹt ở thùng thấp (lỗi từ Phase 10, trước đó bị che vì may seed).**
   - Ở bản Phase 10, test v1 "9 bot chạy 3 phút: không kẹt quá 5 giây" chỉ xanh với đúng seed 7 mà test dùng; thử seed 1–12 thì 11/12 seed có bot kẹt.
   - Phần lớn chỗ kẹt ở thùng thấp (±35, ∓5): bot cầm xà beng thấy người ở xa 30 m thì lao thẳng tới, đâm vào thùng.
   - Phase 11 rút thêm 1 số ngẫu nhiên khi hồi sinh, chuỗi số lệch đi nên lỗi lộ ra.
   - Sửa trong `server/bot.js`:
     - (a) Cầm đồ cận chiến mà địch xa hơn 6 m thì không lao thẳng, vẫn đi đường A* tìm súng.
     - (b) Bot tự phát hiện kẹt thì lùi chéo 0,6 giây và thôi để ý địch 2 giây. Hai trường hợp kẹt còn lại có từ v1: góc tường (±24, ±16) và địch ló ra thụt vào ở mép tường.
     - (c) Vừa vào trận thì nhìn quanh ngay ở lần nghĩ đầu tiên. Trước đó bot quay người theo đường đi trước khi kịp nhìn, nên test v1 "bot thấy người đứng yên → bắn trúng trong 5 giây" cũng chỉ xanh nhờ may seed.
   - Sau khi sửa: seed 1–24 đều 0 bot kẹt. Test v1 giữ nguyên tiêu chí.
2. **Load test v1 (8 phòng, 60 giây)**: trong 4 lần chạy `npm test` với code cuối, có 1 lần đỏ.
   - Lần đỏ đó: 24 client đều còn kết nối và nhận đủ 10 nhân vật, nhưng mỗi client chỉ nhận ~1376 gói trạng thái (ngưỡng > 1500).
   - Chạy riêng file thì xanh, và 3 lần `npm test` liền sau đều xanh.
   - Giống hiện tượng chập chờn đã ghi ở Phase 9 (chạy chung máy với các giả lập bot dài). Không sửa test.

## Ghi chú

- Kill feed dùng tên vũ khí trong `WEAPONS`, nên hạ bằng dao hiện "[Dao]" mà không cần sửa gì.
- Dao tạm vẽ bằng hình khối (lưỡi + cán); model thật làm ở Phase 13.
- Biểu tượng xà beng dùng 🔧, vì Unicode không có emoji xà beng.

## Ảnh chụp

![phase-11-xabeng-D.jpeg](img/phase-11-xabeng-D.jpeg)
![phase-11-dao-P.jpeg](img/phase-11-dao-P.jpeg)
![phase-11-sung-P.jpeg](img/phase-11-sung-P.jpeg) — cầm súng, dòng nhỏ "🔪 Dao" là món sẽ quay về khi hết đạn
![phase-11-A.jpeg](img/phase-11-A.jpeg)
![phase-11-T.jpeg](img/phase-11-T.jpeg)

Kết luận: **PASS toàn bộ** (3 bước).
