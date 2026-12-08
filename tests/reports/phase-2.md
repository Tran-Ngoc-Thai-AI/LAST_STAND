# Báo cáo Phase 2 — 2026-12-08

Công cụ: Chromium điều khiển qua Chrome DevTools Protocol (Playwright CDP; cùng giao thức với Chrome DevTools MCP, phiên cloud này không có MCP đó). Giả lập thiết bị theo mục 6.2 (kích thước, cảm ứng, tỉ lệ điểm ảnh; A có CPU chậm 4 lần). Kịch bản: `tests/browser/phase-2.md`.

| # | D | P | A | T |
|---|---|---|---|---|
| 2.1 | PASS dòng: "🌐 Phòng chungKhu Thí Nghiệm 👤 0 🤖 0Bot bật · 0/10 Vào" | — | — | — |
| 2.2 | PASS ảnh sảnh D | PASS ảnh sảnh P dọc + ngang | — | PASS ảnh sảnh T |
| 2.3 | PASS phòng 9b3e437e, URL ?name=Dai&test=1&room=9b3e437e | — | — | — |
| 2.4 | — | PASS dòng: "🔒 TestKhu Thí Nghiệm 👤 1 🤖 0Bot bật · 1/10 Vào" | — | — |
| 2.5 | — | PASS "Sai mật khẩu" | — | — |
| 2.6 | — | PASS D thấy 2, P thấy 2 | — | — |
| 2.7 | PASS thấy "Phuong" (ảnh phase-2-thay-nhau-D.jpg) | PASS thấy "Dai" (ảnh phase-2-thay-nhau-P.jpg) | — | — |
| 2.8 | PASS Private hỏi mật khẩu rồi vào đúng phòng; Phòng chung vào thẳng | — | — | — |
| 2.9 | — | PASS khi mất mạng connected=false; sau đó vào lại phòng 9b3e437e, id 2→5, D thấy 2 người | — | — |
| 2.10 | — | PASS sảnh: "🔒 TestKhu Thí Nghiệm 👤 1 🤖 0Bot bật · 1/10 Vào" | — | — |
| console | PASS 0 lỗi | PASS 0 lỗi | — | — |

## Ảnh chụp

![phase-2-lobby-D.jpg](img/phase-2-lobby-D.jpg)
![phase-2-lobby-P-doc.jpg](img/phase-2-lobby-P-doc.jpg)
![phase-2-lobby-P-ngang.jpg](img/phase-2-lobby-P-ngang.jpg)
![phase-2-lobby-T.jpg](img/phase-2-lobby-T.jpg)
![phase-2-tao-phong-D.jpg](img/phase-2-tao-phong-D.jpg)
![phase-2-sai-mat-khau-P.jpg](img/phase-2-sai-mat-khau-P.jpg)
![phase-2-thay-nhau-D.jpg](img/phase-2-thay-nhau-D.jpg)
![phase-2-thay-nhau-P.jpg](img/phase-2-thay-nhau-P.jpg)
![phase-2-menu-P.jpg](img/phase-2-menu-P.jpg)

Kết luận: **PASS toàn bộ** (15 bước).
