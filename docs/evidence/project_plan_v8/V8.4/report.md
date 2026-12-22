# v8.4 — Chuột phải nhấn một lần để nhắm (2026-12-23)

Người dùng yêu cầu: trên PC, nhấn chuột phải một lần để nhắm, nhấn lần nữa để tắt, giống nút ZOOM trên điện thoại (trước đây phải giữ chuột phải).

## Thay đổi
- `public/js/input-desktop.js`: chuột phải đảo `look.alt`; buông chuột phải không tắt nhắm nữa. Mất khóa chuột (mở menu, Esc) hoặc chuyển cửa sổ thì tắt nhắm. Đổi sang súng không có zoom vẫn tự tắt như cũ (`main.js`).
- Chữ hướng dẫn trong menu (`public/index.html`) và `README.md`.
- Không đổi server, luật hay thông số súng.

## npm test (`npm-test.txt`)
257/258. Đỏ duy nhất `phase7-load` (tick lâu nhất 15.14 ms, giới hạn 15). Thay đổi này chỉ ở trình duyệt, không đụng server. Chạy lại riêng test đó lúc máy rảnh: xanh, tick lâu nhất 7.58 ms (`load-rerun.txt`).
Test mới `tests/unit/v8-6-zoom-toggle.test.js`: 2/2 xanh (nhấn → nhắm, buông vẫn nhắm, bắn không tắt nhắm, nhấn lần nữa → tắt; mở menu / chuyển cửa sổ → tắt).

## Chrome DevTools MCP (D 1280×800, Phòng chung `lab`, TEST_MODE)
Lần đầu DevTools bị tiến trình DevTools cũ (mở từ 22/12) giữ trình duyệt; người dùng cho phép dừng, lần hai chạy được.
Nhặt súng bắn tỉa, rồi gửi sự kiện chuột vào khung game. DevTools không khóa được con trỏ thật, nên script giả trạng thái "đã khóa chuột" để sự kiện đi đúng đường của chuột thật.

| Bước | Ống ngắm | Góc nhìn (fov) | Kết quả |
|---|---|---|---|
| Trước khi nhấn | tắt | 60 | – |
| Nhấn chuột phải rồi buông | **bật** | 25 | PASS |
| Chờ 2 giây, không giữ gì | bật | 25 | PASS |
| Bắn bằng chuột trái | bật | 25 | PASS |
| Nhấn chuột phải lần 2 | **tắt** | 60 | PASS |
| Nhấn lần 3 → bật, rồi chuyển cửa sổ | tắt | 60 | PASS |
| Bật lại, rồi mất khóa chuột (Esc) | tắt | 60 | PASS |

Ảnh `D-dang-nham.jpeg`: đang nhắm sau khi đã buông chuột phải. Dòng "Bấm vào màn hình để chơi" trong ảnh hiện vì con trỏ không khóa thật.
Console: không có lỗi / cảnh báo.

## Chưa test
- Chuột thật có khóa con trỏ trên máy người dùng.
