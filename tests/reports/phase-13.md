# Báo cáo Phase 13 — Model vũ khí, hoạt ảnh góc nhìn thứ nhất, hiệu ứng bắn — 2026-12-10

Công cụ: **Chrome DevTools MCP**. Server `TEST_MODE=1 npm start` trên nhánh `v2`.
- Thiết bị:
  - D "PC" 1920×1080.
  - P 844×390 dpr 3.
  - T 1180×820 dpr 2.
  - A 915×412 dpr 2.625, CPU chậm 4 lần.
  - P, T và A đều mobile + touch + ngang, ở isolatedContext riêng.
- Các bước 13.1–13.5 chạy trong phòng tắt bot (`POST /api/rooms`). Bước 13.6 chạy ở Phòng chung (10 nhân vật).
- Tab đo được đưa lên trước (`select_page bringToFront`). Lần đo ngay sau khi chuyển trang ra 1 FPS vì tab chưa thật sự lên trước, nên phải đưa lên trước lần nữa rồi đo lại. Đây là lỗi của cách đo, không phải của game (giống Phase 12).

Kịch bản: `tests/browser/phase-13.md`. Kết quả `npm test`: 119/119.

| # | Thiết bị | Kết quả |
|---|---|---|
| 13.1 | D | **PASS.** `fx.viewModel: true` ở cả 7 món.<br>• Xà beng: dựng bằng code.<br>• Dao, súng lục, tiểu liên, shotgun, súng ổ quay, bắn tỉa: model CC0.<br>• Tay phải và ống tay hiện theo màu áo. Tiểu liên, shotgun và bắn tỉa có thêm tay trái đỡ nòng.<br>• Lần 1: ống tay trái dựng đứng che màn hình khi cầm bắn tỉa. Đã sửa: ống tay chéo xuống góc trái.<br>• Ảnh `phase-13-D-melee / pistol / smg / shotgun / revolver / sniper.jpeg` |
| 13.2 | D | **PASS.** Mỗi khẩu bắn 1 lần, ngay sau đó đo được:<br>• Súng lục: vỏ đạn 1, khói 1, tia lửa 2.<br>• Tiểu liên: 2 / 2 / 4.<br>• Shotgun: 1 / 1 / 16 (8 viên).<br>• Súng ổ quay và bắn tỉa: 1 / 1 / 2.<br>• `__game.flashes` tăng đúng số phát bắn. |
| 13.3 | D | **PASS.** Bắn hết đạn thì súng văng ra (`fx.thrown: 1`, khoảng 0,5 giây), rồi `weapon` về đúng món cận chiến của lượt (lúc thử là `knife`, lượt trước là `crowbar`).<br>• Lần 1: ảnh lúc vứt súng có một khối khói xám rất to ngay sát camera. Nguyên nhân là hạt khói lớn tới 0,24 m ngay ở đầu nòng. Đã thu nhỏ còn tối đa 0,075 m.<br>• Ảnh `phase-13-D-vut-sung.jpeg` |
| 13.4 | D + P | **PASS.** P đứng cạnh D và thấy D (model Lính) cầm shotgun ở tay phải, nòng hướng ra trước. Model trên tay khớp `weapon` của D (shotgun). Chưa chụp riêng cảnh D đổi sang súng khác. Súng trên đất là model nhỏ, xoay, có quầng sáng nhạt (đã giảm độ sáng quầng).<br>• Ảnh `phase-13-P-thay-sung-D.jpeg` |
| 13.5 | D, P | **PASS.**<br>• D: `alt(true)` → `zoomed: true`, `#scope` hiện; bỏ zoom thì ẩn.<br>• P: chạm nút ZOOM → hiện khung ống ngắm; chạm lần nữa thì tắt. Khi đang zoom, nút ZOOM vẫn nằm trên cùng và bấm được (`elementFromPoint`).<br>• Ảnh `phase-13-D-ong-ngam.jpeg`, `phase-13-P-ong-ngam.jpeg` |
| 13.6 | D, P, A, T | **PASS.** Phòng chung 10 nhân vật, bot bắn liên tục, máy đo vừa nhắm vừa bắn. Đọc FPS 3 lần cách nhau 5 giây và đếm khung trong 15 giây. Kết quả ở bảng dưới. Console D và A không có lỗi hay cảnh báo. |

## FPS (bước 13.6)

| Máy | 3 lần đọc | Trung bình 15 s | Tiêu chí | Mốc v1.0 (Phase 9) | Hạt cao nhất / giới hạn |
|---|---|---|---|---|---|
| D | 120 / 120 / 120 | 120 | ≥ 55 | 120 | 66 / 200 |
| P | 120 / 120 / 120 | 120 | ≥ 30 | 120 | 67 / 200 |
| T | 120 / 120 / 120 | 120 | ≥ 30 | 120 | 43 / 200 |
| A | 120 / 120 / 113 | 119,2 | ≥ 25 | 120 | 41 / 200 |

- Cả 4 máy không thấp hơn mốc v1.0 quá 15% (ngưỡng 102). A thấp hơn mốc 0,7%, nên không cần đo lại bản v1.0 cùng phiên.
- Lần đo hỏng (1 FPS, tab chưa ở trước): bộ hạt đầy tới 200/200 nhưng không vượt giới hạn. Giới hạn hoạt động đúng.
- Ảnh `phase-13-D/P/T/A-fps.jpeg`

## Sửa trong lúc chạy (đều trước bước đo cuối)
1. Ống tay trái: dựng đứng → chéo xuống góc trái.
2. Hạt khói: cạnh 0,06 → 0,03, phóng to theo tuổi từ ×4 → ×2,5.
3. Quầng sáng của súng trên đất: độ mờ 0,55 → 0,35, cỡ 0,9 → 0,7.
4. Thêm `thrown` (số súng đang văng) vào `__game.fx`, để kiểm tra bước 13.3.
