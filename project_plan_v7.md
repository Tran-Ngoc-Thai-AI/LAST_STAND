# PROJECT PLAN v7 — LAST STAND (nới hitbox cho người bắn bằng cảm ứng · tay cầm súng đẹp hơn · rải thêm súng khắp map)

> Tài liệu cho Claude Code thực hiện bản **v7**. Đi kèm các plan v1 → v6, **không thay thế** các file đó.
> Phase của v7 đặt tên **V7-1 → V7-5**.
> **Cổng qua phase (giống các bản trước):** `npm test` xanh 100% (gồm test các bản cũ, trừ test bị v7 cố ý đổi luật) **và** báo cáo Chrome DevTools MCP đạt hết → mới sang phase kế tiếp.
> **Chạy tự động** V7-1 → V7-3. Chỉ dừng chờ tôi ở các điểm ghi ⛔.

---

## 0. Điều kiện bắt đầu

- [ ] v6 đã deploy, có tag `v6.0` (= `bb5068f`). Làm trên nhánh mới `v7` tách từ `main` (`main` = `v6.0` + commit tài liệu `aa0554e` và commit plan v7, hai commit này chưa push).
- [ ] Gọi được **codebase memory MCP**, **Chrome DevTools MCP**, ponytail. Thiếu cái nào thì DỪNG và báo.
- [ ] **Index codebase bằng codebase memory MCP TRƯỚC khi đọc hay sửa code** (Bước 0, mục 3).
- [ ] Luật của các bản trước vẫn áp dụng, **trừ chỗ v7 ghi rõ là thay đổi** (mục 2).

---

## 1. Phạm vi v7 (yêu cầu ngày 13/12/2026)

1. **Ưu tiên điện thoại / tablet — hitbox lớn hơn cho người bắn bằng cảm ứng:** khi server kiểm tra tia bắn của người chơi đang dùng cảm ứng, **bán kính trúng của mục tiêu được nới rộng thêm khoảng 20–30%**.
2. **Đồ họa tay nhân vật cầm súng đẹp hơn** (góc nhìn thứ nhất).
3. **Súng rải khắp map, thêm nhiều súng:** hiện hành lang vòng ngoài hầu như không có súng ở chỗ hồi sinh.

Ngoài phạm vi v7: súng mới (loại mới), đổi sát thương / tốc bắn / số đạn / `speedMult` / luật xuyên, map mới, đổi hỗ trợ ngắm (aim assist) phía client, nới hitbox cho người chơi máy tính hay bot.

---

## 2. Thay đổi luật so với các bản trước

### 2A. Hitbox nới cho người bắn bằng cảm ứng

**Luật cũ (v1 → v6):** mọi phát bắn dùng cùng hộp trúng đạn: thân `±0.4 m` (`PLAYER_RADIUS`) theo chiều ngang, đầu `±0.25 m`, chiều cao theo tư thế.

**Luật mới (v7):**

| Thông số | Giá trị khởi đầu | Ghi chú |
|---|---|---|
| Ai được nới | **Người bắn** có phát bắn đến từ điều khiển cảm ứng | Mục tiêu bị bắn là ai cũng vậy (người máy tính, người cảm ứng, bot) |
| Hệ số nới | **× 1.25** bán kính ngang (khoảng 20–30%, xem Q1) | Hằng số `TOUCH_HIT_MULT` trong `shared/constants.js` để chỉnh sau |
| Phần được nới | Thân: `0.4 → 0.5 m`; đầu: `0.25 → 0.3125 m`, **chỉ theo chiều ngang** | Chiều cao hộp, ranh giới đầu / thân giữ nguyên (xem Q2) |
| Súng áp dụng | Mọi súng (kể cả từng viên shotgun) | Dao (cận chiến) **không** đổi tầm / hộp đánh |
| Bot | **Không** bao giờ được nới | Bot không có cờ cảm ứng |
| Bắn xuyên (v6) | Vẫn đúng: tia xuyên rồi mới thử hộp đã nới | Vật cản vẫn chắn như cũ, hộp nới không "vượt" qua tường |

- **Cờ cảm ứng:** mỗi input client gửi lên có `touch: true` khi input đó do điều khiển cảm ứng tạo ra (client đã có biến `device` trong `public/js/main.js`). Máy có cảm ứng nhưng đang dùng chuột / bàn phím → `touch: false`. Server chỉ nhận đúng giá trị boolean `true`; giá trị khác coi là `false`.
- **Server quyết định:** việc nới nằm **trong hàm tia đạn duy nhất `Game.trace()`**, dùng cờ của phát bắn đó. Tua ngược độ trễ vẫn đúng như cũ. Client chỉ vẽ, không tự đoán trúng.
- **Rủi ro gian lận (chấp nhận, xem Q3):** server không kiểm chứng được người chơi có thật dùng cảm ứng không; người máy tính sửa client có thể tự gửi `touch: true`. Ghi rõ trong README. Không thêm cơ chế chống gian lận ở v7.
- **Hiển thị:** không thêm gì (xem Q4).

### 2B. Tay cầm súng (góc nhìn thứ nhất)

**Hiện tại (v6):** tay dựng bằng code trong `public/js/render.js`: bàn tay là 1 hộp màu da, ống tay là 1 hình trụ **màu xanh cố định** (`0x3d7bd9`), không theo màu áo người chơi; súng dài thêm tay trái đỡ nòng.

**Mới (v7) — vẫn dựng bằng code, không thêm file model, không thêm thư viện (xem Q5):**
- Ống tay **theo màu áo** người chơi đang chọn ở sảnh; có cổ tay áo (viền đậm hơn).
- Cẳng tay thon dần, khuỷu tay mờ dần ra khỏi khung hình (không thấy đầu cụt của hình trụ).
- Bàn tay có hình dạng tay nắm: lòng bàn tay + ngón cái + khối 4 ngón quấn quanh báng / tay cầm; có thể mang găng (màu tối) thay cho màu da (xem Q6).
- Vị trí tay **khớp từng súng**: tay phải ôm đúng báng / cò, tay trái đỡ đúng ốp nòng của súng dài; súng lục / ổ quay cầm hai tay; dao một tay. Bảng vị trí đặt theo từng súng (một bảng số liệu, không viết code riêng cho từng súng).
- Giữ nguyên mọi chuyển động đã có: lắc khi chạy, giật khi bắn, rút súng, đâm dao, hạ súng khi chạy gần tường.
- Không đổi mô hình người góc nhìn thứ ba (xem Q7).

### 2C. Súng trên map

**Hiện tại (v6):** 22 súng + 4 hộp máu. 8 / 13 chỗ hồi sinh nằm ở hành lang vòng ngoài (|x| hoặc |z| > 31) nhưng hành lang đó chỉ có **2 súng lục** (`-35,10` và `35,-10`).

**Mới (v7):**

| Thông số | Giá trị khởi đầu | Ghi chú |
|---|---|---|
| Tổng số súng | **22 → khoảng 38** (xem Q8) | Vẫn 11 loại súng hiện có; hộp máu giữ 4 (xem Q9) |
| Mỗi chỗ hồi sinh | Có **≥ 1 súng trong 8 m** đường đi bộ | Đo bằng mạng đường đi `shared/nav.js`, không đo đường chim bay |
| Hành lang vòng ngoài | **≥ 2 súng mỗi cạnh** (4 cạnh), ≥ 1 súng ở mỗi góc | |
| Súng mạnh (Bắn tỉa, Bắn tỉa bán tự động, AK, Súng trường) | **Không** đặt trong 8 m quanh chỗ hồi sinh | Súng gần chỗ hồi sinh là súng nhẹ: súng lục, ổ quay, tiểu liên, shotgun cưa nòng, … |
| Thời gian súng xuất hiện lại | Không đổi (20 s / súng mạnh 30 s) | |

- Mọi súng đặt trên sàn đi được, không nằm trong hộp, bot đi tới được (có đường trong mạng đường đi).
- Gói trạng thái gửi client có thêm súng → đo lại kích thước gói và tải server.

---

## 3. Bước 0 — Chuẩn bị công cụ (bắt buộc đầu mỗi thread)

1. **Ponytail mức full** (`/ponytail full`). Chỉ áp dụng cho cách viết code, **không** được cắt bớt tính năng, test, báo cáo hay điểm dừng của plan.
2. **Codebase memory MCP:** index toàn bộ codebase trước tiên; tra index trước khi tìm hiểu code, chỉ mở đúng file cần; đọc nội dung thật của file trước khi sửa; **cập nhật index sau mỗi commit phase**.
3. **Chrome DevTools MCP:** gọi thử 1 công cụ.

Báo ngắn kết quả. MCP nào thiếu hoặc lỗi → **DỪNG và báo**.

---

## 4. Các phase

| Phase | Kết quả |
|---|---|
| V7-1 | **Hitbox nới cho người bắn cảm ứng:** cờ `touch` trong input, nới hộp trong `trace()`, test + đo cân bằng máy tính vs cảm ứng |
| V7-2 | **Tay cầm súng đẹp hơn:** tay theo màu áo, bàn tay nắm, vị trí theo từng súng |
| V7-3 | **Súng khắp map:** thêm / dời súng, kiểm tra chỗ hồi sinh, hành lang, bot nhặt được |
| V7-4 | ⛔ Nghiệm thu v7 |
| V7-5 | ⛔ Deploy v7 lên Azure |

---

### Phase V7-1 — Hitbox nới cho người bắn bằng cảm ứng
**MVP:** người bắn bằng cảm ứng trúng dễ hơn khoảng 25% theo chiều ngang; người máy tính và bot bắn như cũ.

**Code:**
- `shared/constants.js`: `TOUCH_HIT_MULT: 1.25`.
- `public/js/main.js`: input gửi lên có `touch` theo `device` của input đó (đoán trước / phát lại không ảnh hưởng vì không đổi chuyển động).
- `server/game.js`: nhận `touch` (chỉ boolean `true`), lưu theo phát bắn; `trace()` nhân bán kính ngang hộp thân và hộp đầu với `TOUCH_HIT_MULT` khi người bắn là cảm ứng. Không viết hàm tia đạn thứ hai.
- Bot không gửi `touch` (đi qua `game.input` như cũ).

**`npm test`:**
- [ ] Tia bắn đi cách tâm mục tiêu 0.45 m (ngang): người máy tính **trượt**, người cảm ứng **trúng**; cách 0.55 m: cả hai trượt.
- [ ] Hộp đầu: cách tâm 0.28 m ở độ cao đầu → cảm ứng trúng đầu (× 2), máy tính không trúng đầu.
- [ ] Chiều cao không đổi: bắn sát trên đỉnh đầu → cả hai trượt.
- [ ] Input `touch: "true"`, `1`, `{}` → coi là máy tính. Bot không bao giờ được nới.
- [ ] Shotgun: mỗi viên dùng hộp nới; dao không đổi.
- [ ] Bắn xuyên (v6) + hộp nới: vật cản vẫn chắn với súng không xuyên; sát thương xuyên đúng `pierceMult`.
- [ ] Tua ngược độ trễ vẫn đúng với hộp nới.
- [ ] Đổi thiết bị giữa trận (cảm ứng → chuột) → phát bắn kế tiếp dùng hộp thường.
- [ ] Toàn bộ test các bản trước vẫn xanh. Test cũ không gửi `touch` → hành vi y như v6. Nếu test cũ nào đỏ vì luật mới → **dừng, ghi lý do, hỏi tôi**, không tự sửa.

**Cân bằng (giả lập, seed cố định):** 1-đấu-1 trên map thật, cùng súng (Súng trường, Tiểu liên), cùng "độ lệch ngắm" giả lập kiểu người cảm ứng (tâm ngắm lệch ngẫu nhiên): so tỉ lệ trúng cảm ứng có nới / không nới / máy tính. Mục tiêu: cảm ứng có nới **gần bằng** máy tính, **không vượt** máy tính quá 10 điểm %. Ghi bảng vào `tests/reports/phase-V7-1.md`.

**DevTools MCP:**
- [ ] P (`TEST_MODE`, giả lập cảm ứng): đứng yên, ngắm lệch 0.45 m khỏi bạn, bắn → bạn mất máu (`__game`).
- [ ] D (chuột): cùng chỗ, cùng góc → bạn không mất máu.
- [ ] T: như P.

---

### Phase V7-2 — Tay cầm súng đẹp hơn
**MVP:** tay trong góc nhìn thứ nhất trông như tay thật cầm súng, theo màu áo, ôm đúng từng súng; FPS không giảm.

**Code (`public/js/render.js`, không thêm file model / thư viện):**
- Tay dựng bằng code theo mục 2B: ống tay theo màu áo + cổ tay áo, cẳng tay thon, bàn tay nắm (lòng bàn tay + ngón cái + khối ngón).
- Bảng vị trí tay theo từng súng (một bảng số liệu). Súng dài có tay trái ở ốp nòng; súng lục / ổ quay hai tay; dao một tay.
- Đổi màu áo ở sảnh → tay đổi màu ở lần vào phòng kế tiếp.
- Giữ mọi chuyển động cũ (lắc, giật, rút súng, đâm dao, hạ súng gần tường).

**`npm test`:**
- [ ] Mỗi vũ khí có đủ vị trí tay trong bảng (test đọc bảng, không cần WebGL).
- [ ] Toàn bộ test các bản trước + V7-1 vẫn xanh.

**DevTools MCP:**
- [ ] D, P, T, A: chụp ảnh tay với **dao, súng lục, tiểu liên, shotgun, súng trường, bắn tỉa** (ảnh chụp từng súng ở D; P / T / A chỉ ảnh cuối).
- [ ] Tay không xuyên qua súng, không lộ đầu cụt hình trụ, không che tâm ngắm; màu ống tay đúng màu áo đã chọn.
- [ ] Đang zoom (bắn tỉa): tay / súng ẩn như cũ.
- [ ] FPS không giảm so với v6 đo cùng phiên (D/P/A/T); số lệnh vẽ (draw call) tăng ≤ 6.

---

### Phase V7-3 — Súng rải khắp map
**MVP:** hồi sinh ở đâu cũng có súng gần; hành lang vòng ngoài có súng; tổng số súng nhiều hơn rõ.

**Code:**
- `shared/maps/lab.js`: thêm / dời súng theo bảng mục 2C. Không đổi hộp, chỗ hồi sinh, hộp máu.

**`npm test`:**
- [ ] Tổng số súng ≈ 38 (đúng số đã chốt).
- [ ] Mỗi chỗ hồi sinh: có ≥ 1 súng trong 8 m đường đi (mạng đường đi); súng mạnh không nằm trong 8 m quanh chỗ hồi sinh.
- [ ] Hành lang vòng ngoài: ≥ 2 súng mỗi cạnh, ≥ 1 súng mỗi góc.
- [ ] Mọi súng: không nằm trong hộp, đứng trên sàn (y = mặt sàn), có node mạng đường đi gần và đi tới được từ mọi chỗ hồi sinh.
- [ ] Bot 9 con chạy 3 phút: vẫn không kẹt (test cũ); số lần bot nhặt súng ≥ trước v7.
- [ ] Gói trạng thái: kích thước tăng ghi vào báo cáo; tải 8 phòng × 10 nhân vật mỗi tick vẫn < 15 ms.
- [ ] Toàn bộ test các bản trước + V7-1 + V7-2 vẫn xanh. Test cũ nào phụ thuộc đúng vị trí / số súng cũ mà đỏ → **dừng, ghi lý do, hỏi tôi**.

**DevTools MCP:**
- [ ] D (`TEST_MODE`): dịch chuyển tới từng chỗ hồi sinh ở hành lang vòng ngoài → thấy súng trong tầm nhìn (ảnh 1 chỗ).
- [ ] P, T: chạy hành lang vòng ngoài, nhặt được súng bằng nút cảm ứng.
- [ ] FPS không giảm so với V7-2 (D/P/A/T).

---

### Phase V7-4 — ⛔ Nghiệm thu v7 (vẫn chạy ở máy, CHƯA deploy)

- AI chạy toàn bộ test, đo tải server **8 phòng × 10 nhân vật** với map mới → mỗi tick vẫn < 15 ms.
- AI chuẩn bị link `http://IP-máy-tính:3000` và **DỪNG chờ tôi nghiệm thu**.

**Kiểm tra tay:**
- [ ] Điện thoại / iPad: bắn trúng dễ hơn rõ, nhưng không có cảm giác "bắn trượt vẫn trúng".
- [ ] PC: bị người điện thoại bắn không thấy vô lý.
- [ ] Tay cầm súng đẹp hơn, ôm đúng từng súng, đúng màu áo.
- [ ] Hồi sinh ở hành lang vòng ngoài luôn có súng gần; súng có ở khắp map.

Lỗi tìm được thì sửa, chạy lại test, nghiệm thu lại. Tôi xác nhận "**v7 hoàn tất**" thì mới sang V7-5.

---

### Phase V7-5 — ⛔ Deploy v7 lên Azure
- Dùng App Service đã có (B1). Gộp `v7` vào `main`, tag `v7.0`.
- **Deploy bằng GitHub Actions** (secret `AZURE_WEBAPP_PUBLISH_PROFILE` đã có; checkout đã lấy tag từ v6). Push tag **trước** `main` để mã phiên bản hiện `v7.0`.
- Ghi cách quay về `v6.0` trong `README.md`.
- **Trước khi gộp, push và deploy: báo các bước và chờ tôi đồng ý.** Không tự đăng nhập Azure / GitHub hay nhập mật khẩu / khóa thay tôi.

**Kiểm tra sau deploy:** GitHub Actions xanh mọi bước; `/health` trả `X-App-Version: v7.0`; DevTools MCP trên link Azure: vào phòng, tay cầm súng mới hiện đúng, số súng trong gói trạng thái đúng như đã chốt.

---

## 5. Câu hỏi cần chốt (có mặc định)

| # | Câu hỏi | Mặc định nếu không trả lời |
|---|---|---|
| Q1 | Nới bao nhiêu? | × 1.25 (giữa khoảng 20–30%) |
| Q2 | Nới cả chiều cao hộp không? | Không, chỉ chiều ngang (thân và đầu) |
| Q3 | Chống người máy tính giả cờ cảm ứng? | Không ở v7; chấp nhận rủi ro, ghi README |
| Q4 | Có hiện cho người chơi biết đang được nới không? | Không |
| Q5 | Tay dựng bằng code hay dùng file model 3D có sẵn (cần tìm model miễn phí, có giấy phép, thêm file vào `public/assets`)? | Dựng bằng code, không thêm file |
| Q6 | Bàn tay màu da hay găng tay? | Găng tay tối màu, cổ tay áo theo màu áo |
| Q7 | Sửa cả tay của nhân vật người khác (góc nhìn thứ ba)? | Không |
| Q8 | Tổng số súng trên map? | Khoảng 38 |
| Q9 | Thêm hộp máu ở hành lang vòng ngoài? | Không (giữ 4) |

---

## 6. Lưu ý từ v6

- Trên Windows, `npm test` có thể đỏ ở `phase7-load` / tải nặng khi máy đang chạy Chrome + server cùng lúc. Chạy lại khi máy rảnh; nếu đúng nguyên nhân hẹn giờ Windows thì ghi báo cáo, **không sửa test**, dựa vào kết quả GitHub Actions (Linux).
- Tab nền bị giới hạn ~6 FPS và người đứng yên bị đưa về sảnh: chạy kịch bản DevTools liền một lượt, đưa tab ra trước.
- Link Azure không có `TEST_MODE` (không có `__game` / `__test`): kiểm tra chi tiết làm ở máy; trên Azure chỉ kiểm phần nhìn được.
- Test đoán trước phía client phải có kiểm tra độ lệch khi khớp lại (v6 bắt được lỗi 0.31 m khi nhặt súng).

---

## 7. PROMPT CHẠY MỘT LẦN — v7

Dán vào **thread mới** (tab Code → New) trong project `last-stand`:

```
Bạn là lập trình viên chính của game "LAST STAND". Bản v6 đã deploy. Giờ làm bản v7 theo project_plan_v7.md.

BƯỚC 0 — CHUẨN BỊ CÔNG CỤ (đúng mục 3 của plan v7):
1. Bật ponytail mức full (/ponytail full). Chỉ áp dụng cho cách viết code, KHÔNG cắt bớt tính năng,
   test, báo cáo hay điểm dừng của plan.
2. Codebase memory MCP: INDEX TOÀN BỘ CODEBASE TRƯỚC TIÊN. Tra index trước khi tìm hiểu code,
   chỉ mở đúng file cần; đọc nội dung thật của file trước khi sửa; cập nhật index sau mỗi commit phase.
3. Gọi thử Chrome DevTools MCP.
Báo ngắn kết quả. Thiếu / lỗi MCP nào → DỪNG và báo tôi.

SAU BƯỚC 0: đọc project_plan_v7.md; tra các plan cũ khi cần. Luật cũ vẫn áp dụng trừ chỗ v7 ghi rõ là thay đổi.
Câu hỏi mục 5: dùng câu trả lời tôi đã ghi (nếu có), không thì dùng mặc định.
Tạo nhánh v7 từ main.

MỤC TIÊU: Làm TỰ ĐỘNG V7-1 → V7-3, không dừng chờ tôi.
Sau đó V7-4 (dừng chờ nghiệm thu) và V7-5 (dừng chờ đồng ý deploy).

VỚI MỖI PHASE:
1. Đọc lại mục phase đó. Chỉ làm đúng phạm vi.
2. Viết code + toàn bộ test trong mục "npm test".
3. Viết tests/browser/phase-<tên>.md từ mục "DevTools MCP".
4. Chạy `npm test`, sửa đến khi xanh 100% (gồm test các bản trước).
5. Bật `TEST_MODE=1 npm start`, chạy kịch bản bằng Chrome DevTools MCP trên D/P/A/T.
   Chỉ chụp ảnh ở bước FAIL và bước cuối mỗi thiết bị (V7-2: thêm ảnh từng súng ở D).
   Ghi PASS/FAIL + FPS vào tests/reports/phase-<tên>.md.
6. FAIL → sửa → chạy lại TỪ BƯỚC 4.
7. PASS hết → cập nhật PROGRESS.md, commit "Phase <tên>: <tóm tắt>", tag phase-<tên>,
   CẬP NHẬT INDEX codebase memory, rồi sang phase tiếp.

LUẬT BẮT BUỘC:
- Không sửa/xóa/skip test cũ. Test cũ đỏ vì luật mới (hitbox, vị trí / số súng) → DỪNG, ghi lý do và hỏi tôi.
- Chỉ MỘT hàm tia đạn (trace) cho mọi phát bắn; việc nới hitbox nằm trong hàm đó.
- Server quyết định trúng / trượt; client chỉ gửi cờ touch (boolean) và vẽ. Server chỉ nhận đúng true.
- Chỉ người bắn bằng cảm ứng được nới; người máy tính và bot giữ hitbox cũ.
- Bot đi qua đúng đường xử lý input của người chơi.
- Tay cầm súng dựng bằng code, không thêm file model hay thư viện nếu chưa hỏi tôi.
- Không thêm thư viện mới nếu chưa hỏi tôi. Không tạo tài nguyên Azure mới, không deploy và không push trước V7-5.
- Một phase sửa quá 5 vòng vẫn không pass → DỪNG, ghi lỗi vào PROGRESS.md và báo tôi.
- Thread mới: làm BƯỚC 0, rồi đọc PROGRESS.md và làm tiếp phase dở dang.

ĐIỂM DỪNG BẮT BUỘC:
- V7-4: DỪNG chờ tôi nghiệm thu và trả lời đúng câu "v7 hoàn tất".
- V7-5: trước khi gộp vào main, push và deploy, báo các bước và chờ tôi đồng ý.
  Không tự đăng nhập Azure / GitHub hay nhập mật khẩu/khóa thay tôi.

CUỐI MỖI PHASE, BÁO NGẮN: file đã sửa, kết quả npm test, tóm tắt báo cáo DevTools MCP,
và (ở V7-1) bảng cân bằng cảm ứng vs máy tính, (ở V7-3) bảng súng theo khu vực.
```

---

## 8. Thực hiện thực tế (cập nhật 13/12/2026)

Nhánh `v7` tách từ `main`. Câu hỏi mục 5: người dùng không ghi câu trả lời trước → dùng mặc định Q1–Q9. Riêng **Q5** (tay dựng bằng code) và mục **2B** bị thay ở lần nghiệm thu (xem V7-2b).

| Phase | Commit / tag | npm test | DevTools MCP | FPS |
|---|---|---|---|---|
| Bước 0 | — | — | ponytail full, codebase memory MCP index 1496 node, Chrome DevTools MCP chạy được | — |
| V7-1 | `687696e` / `phase-V7-1` | 213/214 | P/D/T PASS (4 bước) | P 116, D 120, T 120 |
| V7-2 | `803272c` / `phase-V7-2` | 215/216 | D/P/T/A PASS (5 bước) | D/P/T 120, A 119–120 (v6.0: 120/120/120/117–120) |
| V7-3 | `05ebe12` / `phase-V7-3` | 221/222 | D/P/T/A PASS (4 bước), 1 vòng sửa | D/P/T 120, A 116.7–118.5 |
| V7-2b | `b55a77f` / `phase-V7-2b` | 221/222 | D/P/T/A PASS (3 bước) | D/P/T 120, A 115–120 |
| V7-4 | — | 221/222 | Tải 8 phòng × 10: tick trung bình 3.24 ms, lớn nhất 7.5 ms (< 15 ms) | Người dùng nghiệm thu trên máy thật: **"v7 hoàn tất"** |

Test đỏ duy nhất ở mọi phase: `phase7-load` (client nhận ~1358 gói < 1500, tick vẫn ≤ 11 ms). Code v6 cũng đỏ y vậy trên máy này: lỗi hẹn giờ Windows (mục 6). Không sửa test, kiểm lại ở GitHub Actions (Linux) khi deploy.

### V7-1 — Hitbox nới cho người bắn cảm ứng (đúng như plan)
- `TOUCH_HIT_MULT: 1.25` trong `shared/constants.js`. Client gửi `touch` theo thiết bị của từng input. Server chỉ nhận `msg.touch === true`, bot không bao giờ được nới, dao không nới.
- Việc nới nằm trong hàm tia đạn duy nhất `Game.trace()` (tham số `touch`).
- Test mới: `tests/unit/v7-1-touch-hitbox.test.js` (11 test).
- Cân bằng (giả lập, độ lệch ngắm máy tính 0.8°, cảm ứng 1.2°), máy tính / cảm ứng không nới / cảm ứng có nới: Súng trường 90,0 / 74,3 / 85,0%; Tiểu liên 73,8 / 63,5 / 74,1%. Cảm ứng có nới không vượt máy tính quá 10 điểm → giữ 1.25.

### V7-2 — Tay cầm súng dựng bằng code (làm xong, sau đó bị thay ở V7-2b)
- Bảng vị trí tay theo từng vũ khí ở `public/js/hands.js` (`HAND_POSE`, không dùng three.js để test đọc được). Test: `tests/unit/v7-2-hands.test.js`.
- Tay: găng gộp 1 lưới, cổ tay áo, cẳng tay thon theo màu áo. Nâng súng 5 cm để báng và tay lọt vào khung hình. Lệnh vẽ tăng +1 … +3.

### V7-3 — Súng rải khắp map (đúng như plan)
- `shared/maps/lab.js`: 22 → **38 súng** (11 loại, 4 hộp máu giữ nguyên). Thêm 16, dời 3: súng bắn tỉa và bắn tỉa bán tự động từ mái tòa xuống hành lang (cấm súng mạnh trong 8 m quanh chỗ hồi sinh), súng trường khỏi kho giữa.
- Hành lang: 4 súng mỗi cạnh đông / tây, 2 mỗi cạnh nam / bắc, 1 súng mỗi góc. Mọi chỗ hồi sinh có súng trong 8 m đường đi bộ. Bảng đầy đủ: `tests/reports/phase-V7-3.md`.
- Vòng sửa 1: FPS A thấp do mỗi súng trên sàn 4–8 lệnh vẽ → gộp mỗi súng thành 1 lưới.
- Gói trạng thái +21.3% (4421 → 5364 B). Bot nhặt súng 252 → 302 lần.

### V7-4 — Nghiệm thu: lần 1 không duyệt tay → làm thêm V7-2b
Người dùng thấy tay cầm súng vẫn xấu và không cần thanh chỉnh góc nhìn. Các bước đã thử:
1. Bỏ thanh "Góc nhìn (FOV)", **FOV cố định 60** (mức thấp nhất cũ, nhìn rõ nhân vật nhất). Bước 6.3 của Phase 6 (đổi FOV) không còn áp dụng; trường `fov` trong cài đặt giữ lại để không đổi test cũ.
2. Thử tay lấy từ model nhân vật đã chọn ở sảnh → không duyệt.
3. Thử model tay góc nhìn thứ nhất PSX First Person Arms (CC0, Drillimpact, người dùng tải về) → không duyệt. Đã gỡ, **không thêm file model**.
4. Theo yêu cầu người dùng: **không vẽ tay**. Súng kéo sát camera (`VIEW_X/Y/Z` 0.28 / −0.21 / −0.5 → 0.2 / −0.2 / −0.3) để chỗ cầm (báng, băng đạn) ra khỏi khung hình, che việc không có tay. Súng to (dài > 0.3: tiểu liên, shotgun, súng trường, AK, bullpup, bắn tỉa) hạ thêm 0.11 và dạt phải 0.04 để súng chiếm ít chỗ và thấy map nhiều hơn. Súng lục / ổ quay / dao chỉ kéo sát.
5. `HAND_POSE` và `__game.hands` giữ nguyên nên test V7-2 vẫn xanh.

Báo cáo: `tests/reports/phase-V7-2b.md`. Lần nghiệm thu 2: người dùng xác nhận **"v7 hoàn tất"**.

Kiểm tra tay V7-4 (người dùng): bắn bằng điện thoại dễ trúng hơn ✅; súng có khắp map, hồi sinh có súng gần ✅; tay cầm súng → thay bằng súng sát camera, không tay ✅.

### V7-5 — Deploy: xong (13/12/2026)

Tag `v7.0` = `86da76e`, GitHub Actions xanh (gồm `npm test` trên Linux), `/health` trả `X-App-Version: v7.0`, vào Phòng chung trên Azure OK, 38 súng + 4 hộp máu. README thêm mục 13 "Quay về v6.0". Báo cáo: `tests/reports/phase-V7-5.md`.
