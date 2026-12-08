# Báo cáo Phase 6 — 2026-12-08

Công cụ: **Chrome DevTools MCP**. Server `TEST_MODE=1 npm start`, Phòng chung có bot (đủ 10 nhân vật).
- D "PC" 1920×1080, không cảm ứng.
- P/A/T ở isolatedContext riêng, giả lập lần lượt P 844×390 dpr 3, A 915×412 dpr 2.625 với CPU chậm 4 lần, T 1180×820 dpr 2.

Thao tác: evaluate_script đọc `window.__game` và đo khung các phần tử, click/press_key mở menu và đổi cài đặt, navigate tải lại trang, list_console_messages, take_screenshot. Kịch bản: `tests/browser/phase-6.md`. `npm test` 76/76.

| # | Thiết bị | Kết quả |
|---|---|---|
| 6.1 | D, P, A, T | PASS HUD khớp `__game` (máu 100, giáp 0, đạn "—" khi cầm xà beng); nhặt súng lục, bắn 1 phát: `__game.ammo` 17 → 16, HUD "17" → "16" trên cả 4 thiết bị |
| 6.2 | P | PASS ở cỡ nút 0.8 / 1 / 1.3: không nút nào đè nút khác hay đè khối HUD, không khối nào ra ngoài màn hình; giả lập tai thỏ (safe-area trái/phải 47px, dưới 21px) vẫn không đè và nút cách mép đúng khoảng an toàn |
| 6.3 | D | PASS FOV 90, chất lượng Thấp, âm lượng 0.3 áp dụng ngay (`__game.fov` 90, pixelRatio 0.75); tải lại trang vẫn giữ (`__game.settings`); sau đó trả về mặc định |
| 6.4 | D | PASS `__game.audio.state` = "running"; số âm thanh đã phát tăng 32 → 82 sau vài phát bắn và bước chân |
| 6.5 | D | PASS texture bê tông/gạch/lưới thép/gỗ/kim loại, đường ống, đèn, quạt trên tường; nhân vật có tay chân, chạy có vung tay chân (ảnh) |
| 6.6 | D, P, A, T | PASS 0 lỗi/cảnh báo console |

FPS trong Phòng chung đủ 10 nhân vật (3 lần đo):
- D: 120/120/120
- P: 120/120/120
- A (CPU chậm 4 lần): 120/120/119
- T: 120/120/120

## Lỗi tìm thấy khi test và đã sửa

1. **P, cỡ nút 1.3: nút zoom đè khối đạn, nút bắn đè kill feed.** Sửa: nút zoom lên cùng hàng nút nhặt (vị trí nút tính theo `--btn`); kill feed trên màn cảm ứng thấp (cao ≤ 500px) chỉ hiện 2 dòng. Đo lại ở 0.8 / 1 / 1.3 và khi có tai thỏ: không còn đè.
2. **Dòng "Bấm vào màn hình để chơi" đè bảng điểm** (ghi chú từ Phase 5). Sửa: ẩn dòng này khi bảng điểm đang mở.

## Ghi chú

- Âm thanh tự tạo bằng WebAudio (không có file âm thanh). Texture vẽ bằng canvas. Không dùng tài nguyên bên ngoài.
- Ảnh map ở sảnh `public/img/maps/lab.jpg` được chụp lại từ đồ họa mới.
- Lúc test D, menu có lần tự đóng vì trang nhận phím KeyA/KeyW không do tôi gửi (có thể bạn đang thao tác cùng lúc). Tôi mở lại menu và test xong bước 6.3.

## Ảnh chụp

![phase-6-map-D.jpg](img/phase-6-map-D.jpg)
![phase-6-map2-D.jpg](img/phase-6-map2-D.jpg)
![phase-6-menu-D.jpg](img/phase-6-menu-D.jpg)
![phase-6-nhan-vat-D.jpg](img/phase-6-nhan-vat-D.jpg)
![phase-6-sanh-P.jpg](img/phase-6-sanh-P.jpg)
![phase-6-tran-P.jpg](img/phase-6-tran-P.jpg)
![phase-6-A.jpg](img/phase-6-A.jpg)
![phase-6-T.jpg](img/phase-6-T.jpg)

Kết luận: **PASS toàn bộ** (6 bước; sửa 2 lỗi giao diện tìm thấy khi test).
