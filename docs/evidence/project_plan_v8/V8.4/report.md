# v8.4 — Chuột phải nhấn một lần để nhắm (2026-12-23)

Người dùng yêu cầu: trên PC, nhấn chuột phải một lần để nhắm, nhấn lần nữa để tắt, giống nút ZOOM trên điện thoại (trước đây phải giữ chuột phải).

## Thay đổi
- `public/js/input-desktop.js`: chuột phải đảo `look.alt`; buông chuột phải không tắt nhắm nữa. Mất khóa chuột (mở menu, Esc) hoặc chuyển cửa sổ thì tắt nhắm. Đổi sang súng không có zoom vẫn tự tắt như cũ (`main.js`).
- Chữ hướng dẫn trong menu (`public/index.html`) và `README.md`.
- Không đổi server, luật hay thông số súng.

## npm test (`npm-test.txt`)
257/258. Đỏ duy nhất `phase7-load` (tick lâu nhất 15.14 ms, giới hạn 15). Thay đổi này chỉ ở trình duyệt, không đụng server. Chạy lại riêng test đó lúc máy rảnh: xanh, tick lâu nhất 7.58 ms (`load-rerun.txt`).
Test mới `tests/unit/v8-6-zoom-toggle.test.js`: 2/2 xanh (nhấn → nhắm, buông vẫn nhắm, bắn không tắt nhắm, nhấn lần nữa → tắt; mở menu / chuyển cửa sổ → tắt).

## Chưa test
- **Chrome DevTools MCP không dùng được:** trình duyệt của nó đang bị một phiên Claude khác giữ ("The browser is already running for …chrome-profile"). Chưa thử bấm chuột phải thật trong game, chưa chụp ảnh khung ống ngắm.
- Chuột thật trên máy người dùng.
