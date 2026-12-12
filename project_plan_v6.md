# PROJECT PLAN v6 — LAST STAND (súng mạnh bắn xuyên vật cản mỏng · tốc độ đi theo vũ khí)

> Tài liệu cho Claude Code thực hiện bản **v6**. Đi kèm các plan v1 → v5, **không thay thế** các file đó.
> Phase của v6 đặt tên **V6-1 → V6-5**.
> **Cổng qua phase (giống các bản trước):** `npm test` xanh 100% (gồm test các bản cũ, trừ test bị v6 cố ý đổi luật) **và** báo cáo Chrome DevTools MCP đạt hết → mới sang phase kế tiếp.
> **Chạy tự động** V6-1 → V6-3. Chỉ dừng chờ tôi ở các điểm ghi ⛔.

---

## 0. Điều kiện bắt đầu

- [ ] v5 đã deploy, có tag `v5.0`. Làm trên nhánh mới `v6` tách từ `main` (`main` = `v5.0` + commit tài liệu `c4f75bc`).
- [ ] Gọi được **codebase memory MCP**, **Chrome DevTools MCP**, ponytail. Thiếu cái nào thì DỪNG và báo.
- [ ] **Index codebase bằng codebase memory MCP TRƯỚC khi đọc hay sửa code** (Bước 0, mục 4).
- [ ] Luật của các bản trước vẫn áp dụng, **trừ chỗ v6 ghi rõ là thay đổi** (mục 2).

---

## 1. Phạm vi v6 (yêu cầu ngày 13/12/2026)

1. **Bắn xuyên:** một số **súng mạnh** bắn **xuyên được vật cản mỏng** (thùng gỗ, vách mỏng, lan can). Đạn xuyên qua thì **mất bớt sát thương**. Tường dày, cột, sàn, cầu thang vẫn chắn đạn như cũ.
2. **Tốc độ đi theo vũ khí:** vũ khí càng nặng / càng mạnh thì đi càng chậm. Cầm dao đi nhanh nhất.

Ngoài phạm vi v6: đổi sát thương / tốc bắn / số đạn của súng, thêm súng mới, vật cản bị phá hủy, xuyên qua người (một viên trúng 2 người), thể lực / chạy nước rút.

---

## 2. Thay đổi luật so với các bản trước

### 2A. Bắn xuyên

**Luật cũ (v1 → v5):** mọi tia đạn dừng ở vật cản đầu tiên; người phía sau không mất máu.

**Luật mới (v6):**

| Thông số | Giá trị khởi đầu | Ghi chú |
|---|---|---|
| Súng xuyên được | **Bắn tỉa, Bắn tỉa bán tự động, AK, Súng ổ quay** | Thêm cờ `pierce` trong `shared/weapons.js`. Súng khác (gồm Súng trường, 2 loại shotgun, tiểu liên, súng lục, dao) **không xuyên** |
| Vật cản xuyên được | Hộp có cờ `pierce: true` trong map: **thùng gỗ** (`crate_small`, `crate_large`), **vách trong dày ≤ 0.6 m**, **tường tầng trệt tòa nhà 0.3 m**, **lan can** | Đánh dấu trong `shared/maps/lab.js`. **Không** xuyên: tường bao ngoài (1 m), cột, sàn, cầu thang |
| Số vật cản xuyên tối đa mỗi viên | **1** | Gặp vật cản thứ hai thì dừng |
| Sát thương sau khi xuyên | **× 0.5** (bắn tỉa × 0.6) | Hệ số `pierceMult` theo từng súng. Trúng đầu vẫn × 2 sau khi đã giảm |
| Tầm bắn | Không đổi | Đoạn đi trong vật cản vẫn tính vào tầm |

- Server vẫn là bên quyết định trúng / trượt (hitscan + tua ngược độ trễ như cũ). Client chỉ vẽ.
- Bắn xuyên trúng thì người bị bắn thấy dấu hiệu bị bắn **từ hướng thật** của người bắn, như mọi phát trúng khác.

**Hiển thị:**
- Tia đạn vẽ **tới điểm cuối thật** (qua vật cản), có tia lửa nhỏ ở **cả hai mặt** vật cản.
- Bảng chọn / tên súng: súng xuyên được có ký hiệu nhỏ (ví dụ `⇉`) cạnh tên, để người chơi biết.
- Bảng tin hạ gục: phát hạ gục xuyên vật cản có ký hiệu `⇉`.

**Bot:**
- Bot **không cố ý** bắn xuyên tường vào người nó không thấy (giữ luật v5 "không nhìn xuyên tường, không biết vị trí khi không thấy").
- Bot đang bắn người nó thấy, người đó núp ra sau vật cản mỏng: viên đạn bay ra vẫn theo luật xuyên như người chơi (bot không có luật đạn riêng).

**Phòng chung và phòng tạo:** luật xuyên áp dụng cho mọi phòng, không có công tắc (xem Q3).

### 2B. Tốc độ đi theo vũ khí

**Luật cũ (v1 → v5):** mọi người đi 7 m/s (`RUN_SPEED`), ngồi đi 3 m/s (`CROUCH_SPEED`), không phụ thuộc vũ khí.

**Luật mới (v6):** tốc độ = tốc độ cũ (đứng 7 / ngồi 3 m/s) × **hệ số `speedMult` của vũ khí đang cầm**. Hệ số đặt trong `shared/weapons.js` để chỉnh sau.

| Vũ khí | `speedMult` khởi đầu | Đứng đi (m/s) |
|---|---|---|
| Dao | **1.00** | 7.0 |
| Súng lục 9mm | 0.97 | 6.8 |
| Tiểu liên, Tiểu liên gọn | 0.95 | 6.7 |
| Súng ổ quay .357 | 0.95 | 6.7 |
| Shotgun cưa nòng | 0.93 | 6.5 |
| Bullpup | 0.90 | 6.3 |
| Shotgun | 0.90 | 6.3 |
| Súng trường | 0.88 | 6.2 |
| AK | 0.86 | 6.0 |
| Bắn tỉa bán tự động | 0.82 | 5.7 |
| Bắn tỉa | **0.78** | 5.5 |

- **Đang zoom** (súng có ngắm): đi thêm **× 0.6** (xem Q7).
- **Không đổi:** độ cao nhảy, trọng lực, tốc độ ngồi xuống / đứng lên. Dao (`1.00`) giữ đúng tốc độ cũ → các test cũ cầm dao vẫn đúng y nguyên.
- Đổi / nhặt / rơi / hết đạn súng → tốc độ đổi **ngay ở tick kế tiếp**.
- **Một chỗ tính tốc độ:** `stepBody()` trong `shared/physics.js` (server, client đoán trước, bot đều dùng). Không tính tốc độ ở chỗ thứ hai.
- **Client đoán trước** (prediction) phải dùng đúng vũ khí của input đó, để không bị giật khi server sửa lại vị trí.
- **Bot:** đi bằng đúng luật này (qua `game.input`). Cạnh nhảy trong mạng đường đi (`shared/nav.js`) phải đi được với **vũ khí chậm nhất** (bắn tỉa); cạnh nào không đi được thì bỏ hoặc bot chỉ dùng khi cầm vũ khí đủ nhanh.
- **Hiển thị:** cạnh tên vũ khí đang cầm có biểu tượng tốc độ nhỏ, ví dụ `🏃 78%` (xem Q8).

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
| V6-1 | **Luật xuyên ở server:** cờ súng, cờ vật cản, tia đạn xuyên, giảm sát thương, sự kiện bắn mang điểm xuyên |
| V6-2 | **Tốc độ theo vũ khí:** `speedMult`, `stepBody`, client đoán trước, bot / mạng đường đi |
| V6-3 | **Hiển thị + bot + cân bằng:** tia đạn / tia lửa hai mặt, ký hiệu `⇉`, biểu tượng tốc độ, kiểm tra bot, đo cân bằng |
| V6-4 | ⛔ Nghiệm thu v6 |
| V6-5 | ⛔ Deploy v6 lên Azure |

---

### Phase V6-1 — Luật bắn xuyên ở server
**MVP:** 4 súng mạnh bắn xuyên được đúng 1 vật cản mỏng, mất bớt sát thương; mọi thứ khác bắn như cũ.

**Code:**
- `shared/weapons.js`: thêm `pierce: true` và `pierceMult` cho 4 súng ở mục 2.
- `shared/maps/lab.js`: thêm `pierce: true` cho các hộp vật cản mỏng ở mục 2.
- `server/game.js` `trace()`: tia đạn của súng `pierce` đi tiếp qua **1** hộp có `pierce`, ghi lại đã xuyên; trúng người phía sau thì `damage × pierceMult`. Không viết hàm tia đạn thứ hai — sửa đúng hàm đang dùng.
- Sự kiện `shot` thêm `through: [x, y, z]` (điểm ra khỏi vật cản) khi có xuyên; sự kiện `hit` / `kill` thêm `pierced: true`.

**`npm test`:**
- [ ] Mỗi súng `pierce`: trúng người sau thùng gỗ / vách 0.6 m, sát thương đúng `damage × pierceMult` (đầu thì × 2 thêm).
- [ ] Súng không `pierce` (súng lục, súng trường, 2 shotgun, 2 tiểu liên, bullpup, dao): vật cản mỏng vẫn chắn hoàn toàn.
- [ ] Tường bao 1 m, cột, sàn, cầu thang: **mọi súng** đều bị chắn.
- [ ] Hai vật cản mỏng liên tiếp: đạn dừng ở cái thứ hai, người phía sau không mất máu.
- [ ] Tầm bắn: người sau vật cản nhưng ngoài tầm súng → không trúng.
- [ ] Tua ngược độ trễ vẫn đúng với phát bắn xuyên.
- [ ] Sự kiện `shot` có `through` khi xuyên, không có khi không xuyên; `hit` / `kill` có `pierced`.
- [ ] Mọi hộp có `pierce` trên map đều mỏng (≤ 0.6 m theo một chiều ngang) hoặc là thùng; tường bao không có `pierce`.
- [ ] Toàn bộ test các bản trước vẫn xanh. Đặc biệt `combat.test.js` và `phase19-weapons.test.js` ("tường phải chắn") vẫn đúng vì tường thử dày 1 m, không có `pierce`. Nếu test cũ nào đỏ vì luật mới → **dừng, ghi lý do, hỏi tôi**, không tự sửa.

**DevTools MCP:**
- [ ] D (`TEST_MODE`): cầm Bắn tỉa, bạn ở sau thùng gỗ → bạn mất đúng máu đã giảm (`__game`).
- [ ] D: cầm Súng trường, cùng chỗ → bạn không mất máu.
- [ ] D: cầm Bắn tỉa, bạn sau tường bao 1 m → không mất máu.

---

### Phase V6-2 — Tốc độ đi theo vũ khí
**MVP:** cầm vũ khí nào đi đúng tốc độ của vũ khí đó, trên server, client và bot; không giật hình khi đổi súng.

**Code:**
- `shared/weapons.js`: thêm `speedMult` cho mọi vũ khí (bảng mục 2B).
- `shared/physics.js` `stepBody()`: nhân tốc độ với `speedMult` của vũ khí trong input (và × 0.6 khi đang zoom). Không truyền vũ khí → hệ số 1 (giữ đúng hành vi cũ cho mọi chỗ gọi khác).
- `server/game.js`, `public/js/main.js` (đoán trước + phát lại input chờ): truyền vũ khí / zoom của đúng input đó vào `stepBody()`.
- `shared/nav.js`: kiểm tra cạnh nhảy với vũ khí chậm nhất.

**`npm test`:**
- [ ] Mỗi vũ khí: đi thẳng 1 giây được `7 × speedMult` m (± 2%); ngồi đi `3 × speedMult` m.
- [ ] Đang zoom: thêm × 0.6; bỏ zoom → tốc độ cũ ngay tick kế tiếp.
- [ ] Đổi súng / nhặt súng / hết đạn → tốc độ đổi ngay tick kế tiếp.
- [ ] Nhảy cao vẫn ≈ 1.32 m với mọi vũ khí; cầm bắn tỉa vẫn nhảy lên được mọi thùng nhỏ.
- [ ] Client đoán trước và server cho cùng vị trí (sai lệch ≤ 1 cm) sau 3 giây chạy + đổi súng giữa chừng.
- [ ] Bot cầm bắn tỉa không kẹt quá 5 giây (giống test v1), không bao giờ đi nhanh hơn `7 × speedMult` của súng đang cầm.
- [ ] Toàn bộ test các bản trước + V6-1 vẫn xanh (test tốc độ cũ đều cầm dao = hệ số 1).

**DevTools MCP:**
- [ ] D (`TEST_MODE`): cầm dao chạy 2 giây, cầm bắn tỉa chạy 2 giây → quãng đường đúng tỉ lệ (`__game`).
- [ ] D: đổi súng khi đang chạy → không giật / nhảy vị trí (ảnh chụp khi FAIL).
- [ ] P, A: chạy bằng cần điều khiển cảm ứng với súng nặng → tốc độ đúng, không giật (A có CPU ×4).

---

### Phase V6-3 — Hiển thị, bot, cân bằng
**MVP:** người chơi nhìn là biết đạn đã xuyên; bot không gian lận; súng xuyên không làm game mất cân bằng.

**Giao diện (`public/js`):**
- Tia đạn vẽ tới điểm cuối thật; có tia lửa ở điểm vào và điểm `through`.
- Ký hiệu `⇉` cạnh tên súng xuyên được (chỗ hiện tên súng đang cầm, và khi nhặt súng) và trong bảng tin hạ gục khi `pierced`.
- Biểu tượng tốc độ `🏃 NN%` cạnh tên vũ khí đang cầm (mục 2B).
- Mobile / iPad: không thêm nút mới.

**Bot (`server/bot.js`):** không sửa não bot để bắn xuyên. Chỉ kiểm tra lại luật v5 vẫn đúng.

**Cân bằng (giả lập, seed cố định):**
- Trận 9 bot Thường + 1 người đứng yên sau thùng gỗ, 60 giây × 5 seed: tỉ lệ phát hạ gục xuyên vật cản **≤ 15%** tổng hạ gục (không để súng xuyên thành "luật chính").
- Đấu 1-đấu-1 Bắn tỉa vs Súng trường (500 trận, map thật): tỉ lệ thắng của Bắn tỉa **không tăng quá 10 điểm %** so với trước v6.
- Đấu 1-đấu-1 trên map thật (500 trận / cặp) giữa người cầm **Bắn tỉa** và người cầm **Tiểu liên** khởi đầu ở 15 m: tiểu liên (nhanh hơn) thắng **≥ 50%** ở cự ly gần — tốc độ phải có ý nghĩa.
- Ghi bảng kết quả vào `tests/reports/phase-V6-3.md`. Không đạt → chỉnh `pierceMult` / `speedMult` hoặc bớt súng / vật cản `pierce`, ghi lại.

**`npm test`:**
- [ ] Bot mọi cấp vẫn không bắn khi địch sau tường hay sau thùng mà nó không thấy (test v5 vẫn xanh, thêm 1 case thùng gỗ).
- [ ] Bot đi qua đúng đường input (test cũ vẫn xanh).
- [ ] Kết quả cân bằng đạt ngưỡng ở trên.
- [ ] Toàn bộ test các bản trước + V6-1 + V6-2 vẫn xanh.

**DevTools MCP:**
- [ ] D: bắn tỉa xuyên thùng → thấy tia đạn qua thùng, tia lửa hai mặt (ảnh chụp).
- [ ] D: hạ gục xuyên thùng → bảng tin có `⇉`.
- [ ] P, T: tên súng có `⇉` và `🏃 NN%` hiển thị đủ, không bị cắt (ảnh chụp).
- [ ] FPS không giảm so với v5 (D/P/A/T).

---

### Phase V6-4 — ⛔ Nghiệm thu v6 (vẫn chạy ở máy, CHƯA deploy)

- AI chạy toàn bộ test, đo tải server **8 phòng × 10 nhân vật, bot cầm súng xuyên** → mỗi tick vẫn < 15 ms.
- AI chuẩn bị link `http://IP-máy-tính:3000` và **DỪNG chờ tôi nghiệm thu**.

**Kiểm tra tay:**
- [ ] Bắn tỉa / AK xuyên thùng, vách mỏng thấy rõ, cảm giác hợp lý; tường dày vẫn chắn.
- [ ] Núp sau thùng vẫn có ích với đa số súng; không có cảm giác "chỗ nào cũng bị bắn xuyên".
- [ ] Bot không bắn xuyên tường vào mình khi nó không thấy mình.
- [ ] Cầm súng nặng thấy chậm hơn rõ nhưng không ì; cầm dao chạy nhanh nhất; đổi súng không giật.
- [ ] PC, điện thoại, iPad đều thấy tia đạn và ký hiệu `⇉`.

Lỗi tìm được thì sửa, chạy lại test, nghiệm thu lại. Tôi xác nhận "**v6 hoàn tất**" thì mới sang V6-5.

---

### Phase V6-5 — ⛔ Deploy v6 lên Azure
- Dùng App Service đã có (B1). Gộp `v6` vào `main`, tag `v6.0`.
- **Deploy bằng GitHub Actions** (đã có secret `AZURE_WEBAPP_PUBLISH_PROFILE` từ v5): push `main` + tag → Actions chạy `npm test` trên Linux rồi deploy. Push tag **trước hoặc cùng lúc** với `main` để mã phiên bản hiện `v6.0`.
- Ghi cách quay về `v5.0` trong `README.md`.
- **Trước khi gộp, push và deploy: báo các bước và chờ tôi đồng ý.** Không tự đăng nhập Azure / GitHub hay nhập mật khẩu / khóa thay tôi.

**Kiểm tra sau deploy:** GitHub Actions xanh mọi bước; `/health` trả `X-App-Version: v6.0`; DevTools MCP trên link Azure: vào phòng, bắn tỉa vào thùng gỗ thấy tia đạn xuyên, tên súng có `⇉` và `🏃 78%`; cầm bắn tỉa đi chậm hơn cầm dao.

---

## 5. Câu hỏi cần chốt (có mặc định)

| # | Câu hỏi | Mặc định nếu không trả lời |
|---|---|---|
| Q1 | Súng nào được xuyên? | Bắn tỉa, Bắn tỉa bán tự động, AK, Súng ổ quay |
| Q2 | Sát thương sau khi xuyên? | × 0.5 (bắn tỉa × 0.6) |
| Q3 | Có công tắc bật / tắt bắn xuyên trong Cài đặt phòng không? | Không, luôn bật ở mọi phòng |
| Q4 | Bot có được cố ý bắn xuyên vào chỗ nghe / đoán có người không? | Không (giữ luật v5) |
| Q5 | Vật cản xuyên được? | Thùng gỗ, vách ≤ 0.6 m, tường tầng trệt tòa nhà, lan can |
| Q6 | Hệ số tốc độ từng vũ khí? | Bảng mục 2B (dao 1.00 → bắn tỉa 0.78) |
| Q7 | Đang zoom có đi chậm thêm không? | Có, × 0.6 |
| Q8 | Có hiện `🏃 NN%` cạnh tên vũ khí không? | Có |
| Q9 | Tốc độ có ảnh hưởng độ cao / xa khi nhảy không? | Không. Chỉ đổi tốc độ đi ngang, độ cao nhảy giữ nguyên |

---

## 6. Lưu ý từ v5

- Trên Windows, `npm test` có thể đỏ ở `phase7-load` vì hẹn giờ Windows chạy 46 ms thay vì 33 ms (client nhận < 1500 gói). Đo lại tốc độ `setInterval`; nếu đúng nguyên nhân này thì ghi vào báo cáo, **không sửa test**, và dựa vào kết quả GitHub Actions (Linux).
- Không dùng junction `node_modules` trong git worktree tạm (v5 đã làm mất `node_modules`). Worktree tạm cài riêng bằng `npm ci`.

---

## 7. PROMPT CHẠY MỘT LẦN — v6

Dán vào **thread mới** (tab Code → New) trong project `last-stand`:

```
Bạn là lập trình viên chính của game "LAST STAND". Bản v5 đã deploy. Giờ làm bản v6 theo project_plan_v6.md.

BƯỚC 0 — CHUẨN BỊ CÔNG CỤ (đúng mục 3 của plan v6):
1. Bật ponytail mức full (/ponytail full). Chỉ áp dụng cho cách viết code, KHÔNG cắt bớt tính năng,
   test, báo cáo hay điểm dừng của plan.
2. Codebase memory MCP: INDEX TOÀN BỘ CODEBASE TRƯỚC TIÊN. Tra index trước khi tìm hiểu code,
   chỉ mở đúng file cần; đọc nội dung thật của file trước khi sửa; cập nhật index sau mỗi commit phase.
3. Gọi thử Chrome DevTools MCP.
Báo ngắn kết quả. Thiếu / lỗi MCP nào → DỪNG và báo tôi.

SAU BƯỚC 0: đọc project_plan_v6.md; tra các plan cũ khi cần. Luật cũ vẫn áp dụng trừ chỗ v6 ghi rõ là thay đổi.
Câu hỏi mục 5: dùng câu trả lời tôi đã ghi (nếu có), không thì dùng mặc định.
Tạo nhánh v6 từ main.

MỤC TIÊU: Làm TỰ ĐỘNG V6-1 → V6-3, không dừng chờ tôi.
Sau đó V6-4 (dừng chờ nghiệm thu) và V6-5 (dừng chờ đồng ý deploy).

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
- Không sửa/xóa/skip test cũ. Test cũ đỏ vì luật xuyên mới → DỪNG, ghi lý do và hỏi tôi.
- Chỉ MỘT hàm tia đạn (trace) cho mọi phát bắn; luật xuyên nằm trong hàm đó.
- Chỉ MỘT chỗ tính tốc độ đi (stepBody); server, client đoán trước và bot cùng dùng.
- Server quyết định trúng / trượt / xuyên; client chỉ vẽ.
- Bot không cố ý bắn xuyên vào người nó không thấy; bot đi qua đúng đường xử lý input của người chơi.
- Không thêm thư viện mới nếu chưa hỏi tôi. Không tạo tài nguyên Azure mới, không deploy và không push trước V6-5.
- Một phase sửa quá 5 vòng vẫn không pass → DỪNG, ghi lỗi vào PROGRESS.md và báo tôi.
- Thread mới: làm BƯỚC 0, rồi đọc PROGRESS.md và làm tiếp phase dở dang.

ĐIỂM DỪNG BẮT BUỘC:
- V6-4: DỪNG chờ tôi nghiệm thu và trả lời đúng câu "v6 hoàn tất".
- V6-5: trước khi gộp vào main, push và deploy, báo các bước và chờ tôi đồng ý.
  Không tự đăng nhập Azure / GitHub hay nhập mật khẩu/khóa thay tôi.

CUỐI MỖI PHASE, BÁO NGẮN: file đã sửa, kết quả npm test, tóm tắt báo cáo DevTools MCP,
và (ở V6-3) bảng kết quả cân bằng súng xuyên và tốc độ.
```
