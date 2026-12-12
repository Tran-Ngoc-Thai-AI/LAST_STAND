# PROJECT PLAN v5 — LAST STAND (chọn số lượng bot và cấp độ bot)

> Tài liệu cho Claude Code thực hiện bản **v5**. Đi kèm các plan v1 → v4, **không thay thế** các file đó.
> Để không trùng số với v4, phase của v5 đặt tên **V5-1 → V5-4**.
> **Cổng qua phase (giống các bản trước):** `npm test` xanh 100% (gồm test các bản cũ, trừ test bị v5 cố ý đổi luật) **và** báo cáo Chrome DevTools MCP đạt hết → mới sang phase kế tiếp.
> **Chạy tự động** V5-1 → V5-2. Chỉ dừng chờ tôi ở các điểm ghi ⛔.
>
> **Trạng thái (13/12/2026):** V5-1 → V5-4 ✅ xong. Người dùng xác nhận "v5 hoàn tất"; v5.0 đã deploy lên Azure. Kết quả thực tế và chỗ làm khác plan: **mục 8**.

---

## 0. Điều kiện bắt đầu

- [x] Bản trước (v4) đã deploy và có tag (ví dụ `v4.0`). Làm trên nhánh mới `v5` tách từ tag đó.
- [x] Gọi được **codebase memory MCP**, **Chrome DevTools MCP**, ponytail. Thiếu cái nào thì DỪNG và báo.
- [x] **Index codebase bằng codebase memory MCP TRƯỚC khi đọc hay sửa code** (Bước 0, mục 4).
- [x] Luật của các bản trước vẫn áp dụng, **trừ chỗ v5 ghi rõ là thay đổi** (mục 2).

---

## 1. Phạm vi v5 (yêu cầu ngày 12/12/2026)

Ở chỗ công tắc **Cho phép bot**, thêm 2 lựa chọn:
1. **Số lượng bot**
2. **Cấp độ bot**

Có ở cả **hộp Tạo phòng** (sảnh) và **Cài đặt phòng** trong trận (menu Esc / ☰, chỉ chủ phòng).

---

## 2. Thay đổi luật so với các bản trước

**Luật cũ (v1):** bật bot → số bot = 10 − số người thật (luôn lấp đủ 10).

**Luật mới (v5):**

| Cài đặt | Giá trị | Ý nghĩa |
|---|---|---|
| Cho phép bot | Bật / Tắt | Giữ nguyên. Tắt = 0 bot, các cài đặt bên dưới bị làm mờ |
| **Số lượng bot** | **Tự động** (mặc định) hoặc **1 – 9** | **Tự động** = như cũ, lấp đủ 10. **Số cố định N** = muốn có N bot |
| **Cấp độ bot** | **Dễ / Thường / Khó** (mặc định **Thường**) | Áp dụng cho mọi bot trong phòng |

**Công thức số bot thực tế:**
- Tự động: `bot = 10 − người thật`
- Số cố định N: `bot = min(N, 10 − người thật)` (tổng nhân vật không bao giờ vượt 10)
- Ví dụ chọn 6 bot:
  - 1 người → 6 bot
  - 4 người → 6 bot
  - 5 người → 5 bot (đã chạm trần 10)
  - Có người thoát còn 4 → lên lại 6 bot
- Bớt bot khi có người vào: giữ luật v1 (ưu tiên bot đang chết, rồi bot ở xa người thật nhất).
- Phòng không có người thật → không chạy bot (giữ luật v1).

**Đổi cài đặt giữa trận (chủ phòng):**
- Đổi số lượng → thêm / bớt bot **ngay trong tick đó**. Bot bị bớt thì súng đang cầm rơi xuống đất.
- Đổi cấp độ → áp dụng **ngay** cho mọi bot đang có.
- Mọi người trong phòng thấy thông báo, ví dụ *"Chủ phòng đổi bot: 6 · Khó"*.

**Phòng chung:** số lượng **Tự động**, cấp độ **Thường**, không ai đổi được (như v1).

**Người không phải chủ phòng:** thấy cài đặt bot hiện tại nhưng không đổi được.

---

## 3. Cấp độ bot

Mọi thông số đặt trong `shared/constants.js` (bảng `BOT_LEVELS`) để chỉnh sau. Giá trị dưới đây là **mức khởi đầu**, sẽ chỉnh khi cân bằng ở V5-2.

| Thông số | Dễ | Thường | Khó |
|---|---|---|---|
| Thời gian phản xạ khi thấy địch | 600–900 ms | 250–400 ms | 150–250 ms |
| Sai số ngắm | ±7° | ±3° | ±1.5° *(thực tế: ±2.2°)* |
| Tốc độ xoay theo mục tiêu | chậm | vừa | nhanh |
| Tầm phát hiện địch | 25 m | 40 m | 60 m |
| Độ chính xác khi đang chạy | rất kém | kém | khá |
| Ngồi nấp sau vật cản | không | đôi khi | thường xuyên |
| Né khi bị bắn (chạy ngang) | không | đôi khi | thường xuyên |
| Ưu tiên nhặt súng mạnh | không | có | có, biết chỗ súng hiếm |
| Đi tìm máu khi HP dưới | 20 | 35 | 50 |
| Nhảy lên thùng để đi tắt | không | có | có |

*(Thực tế V5-2)* Giá trị cuối trong `BOT_LEVELS`: chỉ đổi sai số ngắm Khó 1.5° → 2.2° (1.5° làm Khó trúng người chạy ngang 70,5% > 60%). Mọi cấp đều chạy ngang khi đấu súng như bot v1, "né" = đổi hướng chạy ngang khi trúng đạn (bản đầu đứng yên làm test cũ "không kẹt quá 5 giây" đỏ). Nấp = ngồi khi chưa sẵn sàng bắn, đứng lên bắn (kiểu ngồi 1 giây / đứng 1 giây làm Khó hạ gục ít hơn Thường).

**Ranh giới bắt buộc, kể cả mức Khó:**
- **Không "aimbot":** phản xạ không dưới 150ms, luôn có sai số ngắm.
- Không nhìn xuyên tường, không biết vị trí người khi không thấy.
- Bot vẫn đi qua đúng đường xử lý input của người chơi (luật v1). Cấp độ chỉ đổi **cách bot ra quyết định**, không đổi luật game.

**Hiển thị:**
- Sảnh: cột bot hiện số bot và cấp độ, ví dụ `🤖 6 · Khó`.
- Bảng điểm: cạnh tên bot có ký hiệu cấp độ (★ Dễ, ★★ Thường, ★★★ Khó).

---

## 4. Bước 0 — Chuẩn bị công cụ (bắt buộc đầu mỗi thread)

1. **Ponytail mức full** (`/ponytail full`). Chỉ áp dụng cho cách viết code, **không** được cắt bớt tính năng, test, báo cáo hay điểm dừng của plan.
2. **Codebase memory MCP:**
   - **Index toàn bộ codebase trước tiên.**
   - Tra index trước khi tìm hiểu code, chỉ mở đúng file cần.
   - Đọc nội dung thật của file trước khi sửa.
   - **Cập nhật index sau mỗi commit phase.**
3. **Chrome DevTools MCP:** gọi thử 1 công cụ.

Báo ngắn kết quả. MCP nào thiếu hoặc lỗi → **DỪNG và báo**.

---

## 5. Các phase

| Phase | Kết quả |
|---|---|
| V5-1 | **Số lượng bot:** logic server, API, giao diện Tạo phòng + Cài đặt phòng — ✅ |
| V5-2 | **Cấp độ bot:** 3 cấp độ, giao diện chọn, cân bằng — ✅ |
| V5-3 | ⛔ Nghiệm thu v5 — ✅ |
| V5-4 | ⛔ Deploy v5 lên Azure — ✅ |

---

### Phase V5-1 — Chọn số lượng bot — ✅ Xong (xem mục 8)
**MVP:** tạo phòng chọn được "Tự động" hoặc 1–9 bot; chủ phòng đổi được giữa trận; số bot luôn đúng công thức ở mục 2.

**Server (`server/rooms.js`):**
- Thêm `botCount` vào cài đặt phòng: `"auto"` hoặc số nguyên 1–9. Mặc định `"auto"`.
- Sửa hàm cân bằng bot theo công thức mới. **Dùng chung một hàm** cho mọi trường hợp: người vào, người ra, đổi cài đặt, bật/tắt bot.
- Kiểm tra hợp lệ ở server: giá trị ngoài `"auto"` / 1–9 → từ chối với lỗi rõ ràng. Chỉ chủ phòng được đổi. Phòng chung không đổi được.

**API / giao thức:**
- `POST /api/rooms` nhận thêm `botCount`.
- `GET /api/rooms` trả thêm `botCount` (cài đặt) bên cạnh `bots` (số bot đang có).
- Gói `roomSettings` nhận thêm `botCount`.
- `init.room` trả thêm `botCount`.
- Sự kiện `bots` gửi kèm cài đặt mới.

**Giao diện:**
- **Hộp Tạo phòng:** dưới công tắc "Cho phép bot" có dòng **Số lượng bot** gồm nút **Tự động** và bộ chọn số **− [ 6 ] +** (1–9).
- **Cài đặt phòng** (menu Esc / ☰, chủ phòng): giống hộp trên. Người khác thấy nhưng bị làm mờ.
- Tắt bot → dòng số lượng bị làm mờ.
- Mobile / iPad: nút **−** / **+** đủ to để chạm (≥ 44px), không dùng thanh kéo nhỏ.
- Sảnh: cột bot hiện số bot đang có.

**`npm test`:**
- [x] Chế độ Tự động: số người 1, 3, 9, 10 → bot = 9, 7, 1, 0 (giữ đúng luật v1).
- [x] Chọn 6 bot: số người 1, 4, 5, 8, 10 → bot = 6, 6, 5, 2, 0; tổng nhân vật không bao giờ vượt 10.
- [x] Chọn 6 bot, 5 người → 5 bot; 1 người thoát → lên 6 bot ngay.
- [x] Đổi từ 6 xuống 2 giữa trận → còn 2 bot trong 1 tick, súng của bot bị bớt rơi xuống đất; đổi lên 8 → đủ 8 (nếu còn chỗ).
- [x] Giá trị không hợp lệ (0, 10, -1, "abc", 3.5) → bị từ chối.
- [x] Người không phải chủ phòng gửi `roomSettings` → bị từ chối. Phòng chung không đổi được.
- [x] `/api/rooms` trả đúng `botCount` và `bots`.
- [x] Tắt bot → 0 bot bất kể `botCount`; bật lại → đúng theo `botCount`.
- [x] Toàn bộ test các bản trước vẫn xanh (test "bot = 10 − người" vẫn đúng ở chế độ Tự động).

**DevTools MCP:**
- [x] D: tạo phòng, chọn 3 bot → vào trận thấy 1 người + 3 bot (`__game`); sảnh hiện `🤖 3`.
- [x] D (chủ phòng) đổi sang 6 trong menu Esc → 6 bot; tab P vào cùng phòng → vẫn 6 bot (tổng 8).
- [x] P (không phải chủ) mở menu → thấy cài đặt bot bị làm mờ, không đổi được.
- [x] P, T: hộp Tạo phòng hiện đủ, nút − / + bấm được, không bị đè hay tràn màn hình (ảnh chụp).

---

### Phase V5-2 — Cấp độ bot — ✅ Xong (xem mục 8)
**MVP:** chọn được Dễ / Thường / Khó; bot ở mỗi cấp chơi khác nhau rõ rệt; Khó vẫn "giống người", không phải aimbot.

**Server (`server/bot.js`):**
- Thêm bảng `BOT_LEVELS` (mục 3) vào `shared/constants.js`.
- Não bot đọc thông số theo cấp độ của phòng, **không** viết 3 bộ não riêng.
- Đổi cấp độ giữa trận → bot dùng thông số mới ngay ở lần "suy nghĩ" kế tiếp.

**API / giao thức:** thêm `botLevel` (`"easy"` / `"normal"` / `"hard"`) vào `POST /api/rooms`, `GET /api/rooms`, `roomSettings`, `init.room`, sự kiện `bots`. Server kiểm tra hợp lệ; sai thì từ chối.

**Giao diện:**
- Hộp Tạo phòng và Cài đặt phòng: dòng **Cấp độ bot** gồm 3 nút **Dễ | Thường | Khó**, mặc định Thường.
- Sảnh: `🤖 6 · Khó`. Bảng điểm: ký hiệu ★ / ★★ / ★★★ cạnh tên bot.
- Thông báo trong trận khi chủ phòng đổi cấp độ.

**Cân bằng (tự động bằng giả lập, seed cố định):**
- Chỉnh `BOT_LEVELS` đến khi đạt:
  - **Khó thắng Thường ≥ 65%**, **Thường thắng Dễ ≥ 65%** (đấu 1-đấu-1, 500 trận mỗi cặp, cùng loại súng).
  - **Khó không quá mạnh:** độ chính xác trúng mục tiêu đang chạy ngang ở 20m **≤ 60%**.
  - **Dễ vẫn biết chơi:** trong 3 phút vẫn nhặt được súng và có hạ gục.
- Ghi bảng kết quả cân bằng cuối cùng vào `tests/reports/phase-V5-2.md`.

**`npm test`:**
- [x] `BOT_LEVELS` có đủ 3 cấp, đủ mọi thông số ở mục 3.
- [x] Mọi cấp: phản xạ ≥ 150ms, sai số ngắm > 0 (không aimbot).
- [x] Bot mọi cấp không bắn khi địch sau tường; không biết vị trí địch ngoài tầm nhìn.
- [x] Bot mọi cấp đi qua đúng đường xử lý input (không chạy quá tốc độ, không bắn quá nhanh, không cầm 2 vũ khí).
- [x] Kết quả cân bằng đạt các ngưỡng ở trên.
- [x] Đổi cấp độ giữa trận → bot dùng thông số mới trong ≤ 1 giây.
- [x] Giá trị `botLevel` không hợp lệ → bị từ chối; người không phải chủ phòng → bị từ chối.
- [x] Toàn bộ test các bản trước + V5-1 vẫn xanh.

**DevTools MCP:**
- [x] D: tạo phòng 4 bot · Dễ → sảnh hiện `🤖 4 · Dễ`; bảng điểm có ★ cạnh tên bot.
- [x] D đổi sang Khó trong menu → thông báo hiện cho mọi tab; bảng điểm đổi sang ★★★.
- [x] Theo dõi 60 giây mỗi cấp: số lần hạ gục của bot tăng dần Dễ < Thường < Khó (ghi vào báo cáo).
- [x] P, T: 3 nút cấp độ bấm được, không đè, chữ không bị cắt (ảnh chụp).
- [x] FPS không giảm so với trước v5 (cấp Khó không làm server hay client nặng hơn đáng kể).

---

### Phase V5-3 — ⛔ Nghiệm thu v5 (vẫn chạy ở máy, CHƯA deploy) — ✅ Xong (xem mục 8)

- AI chạy toàn bộ test, đo tải server: **8 phòng × 10 nhân vật, toàn bot cấp Khó** → mỗi tick vẫn < 15ms (như v1).
- AI chuẩn bị link `http://IP-máy-tính:3000` và **DỪNG chờ tôi nghiệm thu**.

**Kiểm tra tay:**
- [x] Tạo phòng chọn số bot và cấp độ dễ hiểu, dễ bấm trên PC, điện thoại, iPad.
- [x] Số bot đúng như đã chọn khi người vào / ra.
- [x] **Dễ** thì người mới chơi vẫn thắng được; **Khó** thì khó thật nhưng không có cảm giác bot "hack" (bắn xuyên tường, quay 180° bắn trúng ngay).
- [x] Đổi cài đặt giữa trận chạy đúng, mọi người thấy thông báo.

Lỗi tìm được thì sửa, chạy lại test, nghiệm thu lại. Tôi xác nhận "**v5 hoàn tất**" thì mới sang V5-4.

---

### Phase V5-4 — ⛔ Deploy v5 lên Azure — ✅ Xong (xem mục 8)
Giống các bản trước:
- Dùng App Service đã có. Gộp `v5` vào `main`, tag `v5.0`, GitHub Actions chạy `npm test` rồi deploy.
  - *(Thực tế)* Deploy bằng `npm run zip` + `az webapp deploy` từ máy (như v3, v4), vì GitHub lúc đó chưa có khóa deploy. Sau đó push `main` + tag `v4.0`, `v5.0` lên GitHub; người dùng thêm secret `AZURE_WEBAPP_PUBLISH_PROFILE`, từ đó push lên `main` là tự test và deploy.
- Ghi cách quay về bản trước trong `README.md`.
- **Nếu đang ở gói F1:** nhắc tôi nâng lên B1 trước khi deploy và test (F1 dễ hết hạn mức CPU mỗi ngày khi nhiều bot cấp Khó).
- **Trước khi gộp và deploy: báo các bước và chờ tôi đồng ý.**

**Kiểm tra sau deploy:** DevTools MCP trên link Azure: tạo phòng 5 bot · Khó → vào thấy đúng 5 bot, sảnh hiện `🤖 5 · Khó`; đổi cấp độ giữa trận chạy đúng.

---

## 6. Câu hỏi cần chốt (có mặc định)

| # | Câu hỏi | Mặc định nếu không trả lời |
|---|---|---|
| Q1 | Có thêm cấp **"Hỗn hợp"** (bot trong phòng mỗi con một cấp ngẫu nhiên) không? | Không |
| Q2 | Có cấp thứ 4 **"Ác mộng"** (mạnh hơn Khó) không? | Không. Khó là mức cao nhất |
| Q3 | Số bot tối đa khi chọn tay: **9** (luôn còn chỗ cho ít nhất 1 người) có ổn không? | 9 |
| Q4 | Phòng chung có cho đổi cấp độ không? | Không, luôn Tự động · Thường |

*(Thực tế)* Người dùng không ghi câu trả lời → dùng cả 4 mặc định.

---

## 7. PROMPT CHẠY MỘT LẦN — v5

Dán vào **thread mới** (tab Code → New) trong project `last-stand`:

```
Bạn là lập trình viên chính của game "LAST STAND". Bản trước đã deploy. Giờ làm bản v5 theo project_plan_v5.md.

BƯỚC 0 — CHUẨN BỊ CÔNG CỤ (đúng mục 4 của plan v5):
1. Bật ponytail mức full (/ponytail full). Chỉ áp dụng cho cách viết code, KHÔNG cắt bớt tính năng,
   test, báo cáo hay điểm dừng của plan.
2. Codebase memory MCP: INDEX TOÀN BỘ CODEBASE TRƯỚC TIÊN. Tra index trước khi tìm hiểu code,
   chỉ mở đúng file cần; đọc nội dung thật của file trước khi sửa; cập nhật index sau mỗi commit phase.
3. Gọi thử Chrome DevTools MCP.
Báo ngắn kết quả. Thiếu / lỗi MCP nào → DỪNG và báo tôi.

SAU BƯỚC 0: đọc project_plan_v5.md; tra các plan cũ khi cần. Luật cũ vẫn áp dụng trừ chỗ v5 ghi rõ là thay đổi.
Câu hỏi mục 6: dùng câu trả lời tôi đã ghi (nếu có), không thì dùng mặc định.
Tạo nhánh v5 từ tag của bản trước.

MỤC TIÊU: Làm TỰ ĐỘNG V5-1 → V5-2, không dừng chờ tôi.
Sau đó V5-3 (dừng chờ nghiệm thu) và V5-4 (dừng chờ đồng ý deploy).

VỚI MỖI PHASE:
1. Đọc lại mục phase đó. Chỉ làm đúng phạm vi.
2. Viết code + toàn bộ test trong mục "npm test".
3. Viết tests/browser/phase-<tên>.md từ mục "DevTools MCP".
4. Chạy `npm test`, sửa đến khi xanh 100% (gồm test các bản trước).
5. Bật `TEST_MODE=1 npm start`, chạy kịch bản bằng Chrome DevTools MCP trên D/P/A/T.
   Chỉ chụp ảnh ở bước FAIL và bước cuối mỗi thiết bị. Ghi PASS/FAIL + FPS vào tests/reports/phase-<tên>.md.
6. FAIL → sửa → chạy lại TỪ BƯỚC 4.
7. PASS hết → cập nhật PROGRESS.md, commit "Phase <tên>: <tóm tắt>", tag phase-<tên>,
   CẬP NHẬT INDEX codebase memory, rồi sang phase tiếp.

LUẬT BẮT BUỘC:
- Không sửa/xóa/skip test cũ. Test cũ về số bot phải vẫn đúng ở chế độ "Tự động".
- Chỉ MỘT hàm cân bằng số bot dùng cho mọi trường hợp. Chỉ MỘT não bot đọc thông số theo cấp độ.
- Bot mọi cấp: phản xạ ≥ 150ms, luôn có sai số ngắm, không nhìn xuyên tường,
  đi qua đúng đường xử lý input của người chơi.
- Server kiểm tra hợp lệ botCount / botLevel; chỉ chủ phòng được đổi; Phòng chung không đổi được.
- Không thêm thư viện mới nếu chưa hỏi tôi. Không tạo tài nguyên Azure mới, không deploy trước V5-4.
- Một phase sửa quá 5 vòng vẫn không pass → DỪNG, ghi lỗi vào PROGRESS.md và báo tôi.
- Thread mới: làm BƯỚC 0, rồi đọc PROGRESS.md và làm tiếp phase dở dang.

ĐIỂM DỪNG BẮT BUỘC:
- V5-3: DỪNG chờ tôi nghiệm thu và trả lời đúng câu "v5 hoàn tất".
- V5-4: trước khi gộp vào main và deploy, báo các bước và chờ tôi đồng ý (nhắc nâng gói nếu đang ở F1).
  Không tự đăng nhập Azure hay nhập mật khẩu/khóa thay tôi.

CUỐI MỖI PHASE, BÁO NGẮN: file đã sửa, kết quả npm test, tóm tắt báo cáo DevTools MCP,
và (ở V5-2) bảng kết quả cân bằng các cấp độ bot.
```

---

## 8. Thực tế thực hiện (cập nhật 13/12/2026)

Chi tiết từng phase: `PROGRESS.md`, `tests/reports/phase-V5-1.md` … `phase-V5-4.md`. Nhánh `v5` tách từ tag `v4.0`.

| Phase | Commit / tag | `npm test` | Đã làm | Chỗ khác plan / lỗi tìm được |
|---|---|---|---|---|
| V5-1 | `5ea15c5` / phase-V5-1 | 175/175 | `botCount` (`"auto"` / 1–9) ở server, API, `roomSettings`, `init.room`, sự kiện `bots`; một hàm `balance()` cho mọi trường hợp; bộ chọn **Tự động · − [6] +** (nút 44px) ở Tạo phòng và menu | Test cũ `phase2-online` (danh sách trường `/api/rooms`) thêm `botCount` — người dùng cho phép. Kịch bản trình duyệt bắt lỗi `$('#')` do `<output>` mới không có `for` |
| V5-2 | `5d6e5e4` / phase-V5-2 | 184/184 | `BOT_LEVELS` trong `shared/constants.js`; một não bot đọc cấp của phòng mỗi lần suy nghĩ; nút **Dễ \| Thường \| Khó**; sảnh `🤖 6 · Khó`; ★ trong bảng điểm; thông báo đổi cấp | Sai số Khó 2.2° (mục 3). Test cũ `phase2-online` thêm `botLevel` — người dùng cho phép. DevTools lần 1 FAIL (Khó 26 < Thường 28 hạ gục) → sửa cách nấp → Dễ 9 < Thường 17 < Khó 19 |
| V5-3 | `9b98dfd` / phase-V5-3 | 185/185 | Test tải mới 8 phòng × (1 client + 9 bot Khó): tick TB ~4 ms, lâu nhất 8,5 / 14,2 ms < 15 ms; link nghiệm thu LAN | Đỉnh tick lẻ gặp cả ở cấp Thường (do hệ điều hành / GC), không do cấp Khó. Người dùng xác nhận **"v5 hoàn tất"** |
| V5-4 | `75e6f7c` (README), `465f693` / `v5.0` | 184/185 trên Windows · xanh trên GitHub Actions | README mục 11 "Quay về v4.0"; deploy `RuntimeSuccessful`; kiểm tra link Azure: phòng 5 bot · Khó đúng 5 bot ★★★, sảnh `🤖 5 · Khó`, đổi cấp giữa trận có thông báo; `/health` `X-App-Version: v5.0` | `phase7-load` đỏ trên Windows vì `setInterval(33 ms)` chạy mỗi 46 ms (hẹn giờ Windows) → client nhận ~1364 gói < 1500; v4.0 đỏ y hệt; người dùng chọn vẫn deploy. Trên GitHub Actions (Linux) test xanh |

**Cân bằng cuối (500 trận / cặp, súng trường, seed cố định, hòa tính là không thắng):**

| Chỉ số | Kết quả | Ngưỡng |
|---|---|---|
| Khó thắng Thường | 84,2% | ≥ 65% ✅ |
| Thường thắng Dễ | 69,2% | ≥ 65% ✅ |
| Khó thắng Dễ | 91,6% | — |
| Trúng người chạy ngang 20 m | Khó 51,1% · Thường 47,3% · Dễ 21,7% | Khó ≤ 60% ✅ |
| Hạ gục / 60 giây (9 bot, 5 seed) | Dễ 7,6 · Thường 16,8 · Khó 22,4 | tăng dần ✅ |

**FPS:** V5-1: D/P/T 120, A 19–33 (v4.0 cùng phiên 20–21). V5-2 cấp Khó: D/P 120, A ~25 (v4.0 ~26), T ~87 (v4.0 ~81). Sau deploy (Azure): D 121, P 121. Tick server 1 phòng: Dễ 0,39 · Thường 0,43 · Khó 0,43 ms (v4.0: 0,52 ms).

**Việc còn để ngỏ:** trên server chạy Windows, số gói trạng thái gửi đi phụ thuộc độ chính xác hẹn giờ (~21 thay vì 30 gói/giây khi máy ở chế độ hẹn giờ thường). Azure (Linux) không bị. Sửa tận gốc (gửi theo tick) nằm ngoài phạm vi v5.
