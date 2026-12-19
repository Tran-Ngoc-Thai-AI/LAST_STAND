# PROJECT PLAN v8 — LAST STAND (map "Dinh Thự" · hai phe · đánh theo ván)

> **Status: HOÀN TẤT** — đã duyệt, đã làm xong và deploy. Bản đang chạy trên Azure: **v8.3** (19/12/2026).
>
> **Cách đọc để viết plan v9:** đọc **mục 0** (game hiện tại) và **mục 12** (đầu vào cho v9) trước. Mục 1–9 là plan gốc, giữ làm lịch sử; chỗ không còn đúng có dấu ⚠️. Mâu thuẫn thì mục 0 đúng. Mục 10 và 11 là những gì đã làm thật.

---

## 0. Trạng thái cuối cùng (v8.3)

**Tóm tắt:** con tin và bom đã làm xong ở v8.0 rồi **bị bỏ hẳn** ở v8.2 theo yêu cầu người dùng. Giới hạn giờ bị bỏ ở v8.3. Dinh Thự giờ là đấu đội thuần bắn nhau.

### Luật đang chạy ở Dinh Thự

| Chủ đề | Hiện tại |
|---|---|
| Phe | 5 đấu 5: Thường dân (`civ`, trong nhà) và Lính (`sol`, trại phía nam). Tự chọn phe, bot lấp chỗ |
| Thắng | Diệt hết phe kia. Hai phe chết hết cùng tick: hòa, không cộng điểm |
| Thời gian | Không giới hạn, không đồng hồ. Màn hình hiện "Ván N", tỉ số, số người còn sống |
| Hết ván | Màn kết quả 6 giây, rồi tự sang ván mới; đồ trên map đặt lại, súng rơi bị xóa |
| Đầu ván | 100 máu, **cầm dao**; 8 súng nằm quanh chỗ xuất phát mỗi phe. Cầm dao chạm súng là tự nhặt |
| Chết / vào giữa ván | Xem đồng đội tới ván sau |
| Đồng đội | Không làm hại nhau, đạn đi xuyên qua |
| Phím E / nút NHẶT | Chỉ để đổi súng |

Phòng chung và map Khu Thí Nghiệm (`lab`) giữ luật cũ: ai cũng là địch, chết 5 giây hồi sinh.

### Bot ở Dinh Thự (`Bot.mission()` trong `server/bot.js`)

1. Máu thấp thì tìm hộp máu gần; cầm dao hoặc súng lục thì tìm súng gần.
2. Mình hoặc đồng đội thấy địch trong 3 giây qua: kéo tới (dân trong 42 m, lính trong 16 m).
3. Chưa có gì: dân chia hai nhóm giữ hai phòng, đổi cặp phòng theo ván; lính vào bằng các lối khác nhau rồi lùng từng phòng.
4. Ván quá 60 giây: bot cả hai phe đi lùng cả map, để người trốn cũng bị tìm ra.

### Code chính

| File | Vai trò |
|---|---|
| `shared/maps/manor.js` | Map: 315 hộp, 36 súng, 6 hộp máu, 6 chỗ xuất phát mỗi phe, `posts` (4 phòng bot giữ / lùng, xếp theo cặp), `entries` (5 lối vào nhà cho bot) |
| `shared/teams.js` | Hai phe: id, tên, nhân vật, mục tiêu hiện đầu ván |
| `shared/constants.js` → `SIEGE` | `TEAM_SIZE` 5, `HUNT_MS` 60 giây, `OVER_MS` 6 giây |
| `server/siege.js` | Luật ván: `wait` → `live` → `over`; thắng thua, tỉ số, đặt lại ván |
| `server/rooms.js` | Xếp phe, lỗi `team_full`, chia bot theo phe |
| `shared/cells.js` | Chỉ xét hộp ở gần khi tính va chạm và tia đạn; `mayBeSeen` để không vẽ người khuất tường |
| `scripts/siege-balance.mjs` | Bot đấu bot: `node scripts/siege-balance.mjs [số ván] [easy\|normal\|hard] [seed đầu]` |
| `tests/browser/siege-server.mjs` | Server để thử trong trình duyệt, cổng 3001 ép trạng thái ván |

Gói `state` của phòng Dinh Thự có thêm `siege: { phase, round, age, left, score, alive, result }`; `left` chỉ có nghĩa ở màn kết quả.

**Đã xóa khỏi code:** `shared/objectives.js`, trường `use` của gói `input`, nút DÙNG, thanh tiến trình, nhãn nhìn xuyên tường, tiếng bíp và tiếng nổ bom, `hostages` / `bombSites` / `rescueZone` trong map. Muốn dùng lại thì xem tag `v8.1`.

### Số đo mới nhất

| Cấp | Dân thắng | Lính thắng | Cỡ mẫu (bot đấu bot) |
|---|---|---|---|
| Dễ | 57.5% | 42.5% | 400 ván |
| Thường | 48% | 52% | 400 ván |
| Khó | 49.5% | 50.5% | 400 ván |

- Trung bình khoảng 40 giây một ván, lâu nhất 187 giây; cả 1.200 ván đều có kết quả.
- `npm test`: 256 test, xanh hết trên GitHub Actions. Trên máy Windows đỏ `phase7-load` (mục 8).
- Tải 8 phòng × 10 nhân vật: tick trung bình ~3 ms, lâu nhất ~10 ms (giới hạn 15 ms).

## Context

v7 đã deploy (tag `v7.0`). Game mới có một map `lab`, ai cũng là địch, chết 5 giây thì hồi sinh. v8 thêm kiểu chơi thứ hai: phe **Thường dân** cố thủ trong dinh thự, phe **Lính** tấn công từ sân ngoài, chết thì chờ ván sau. Map `lab` giữ nguyên luật cũ. *(Đây là bối cảnh lúc viết plan.)*

Plan này đi kèm plan v1 → v7, không thay thế. Phase đặt tên **V8-1 → V8-7**.

---

## 1. Phạm vi (yêu cầu ngày 19/12/2026)

| # | Yêu cầu | Làm ở |
|---|---|---|
| 1 | Map mới có tên; vào game chọn 1 = Thường dân hoặc 2 = Lính, rồi chọn màu | V8-1, V8-2 |
| 2 | Hai khu rõ rệt: trong nhà (dân), bên ngoài (lính); phe nào bị diệt hết là thua | V8-1, V8-2 |
| 3 | Súng rải toàn map; chỗ xuất phát mỗi phe có vũ khí ngay | V8-1, V8-2 |
| 4 | Đánh theo ván, không hồi sinh giữa ván | V8-2 |
| 5 | Nhiều lối: chui lỗ, lên cao, chui hầm, nhiều lối vào nhà | V8-1 |
| 6 | Lính cứu con tin về khu mình thì thắng; dân đặt bom ở khu lính mà nổ thì thắng | V8-3. ⚠️ Làm xong ở v8.0, **bỏ ở v8.2** |

**Ngoài phạm vi:** súng mới, đổi thông số súng, đổi luật hay bố cục map `lab`, đổi vật lý di chuyển, model nhân vật mới, thư viện mới, trò chuyện trong trận, đổi phe giữa trận (về sảnh rồi vào lại), map Dinh Thự thứ hai.

---

## 2. Quyết định

### 2A. Bạn đã chốt

> ⚠️ Đã thay: **Ván** (v8.3, không giới hạn giờ), **Con tin** và **Bom** (v8.2, bỏ), **Vũ khí đầu ván** (v8.1, cầm dao), **Bot** (v8.2, không còn nhiệm vụ). Các dòng khác vẫn đúng.

| Chủ đề | Quyết định |
|---|---|
| Tên map | **Dinh Thự** (`id: 'manor'`): biệt thự 2 tầng, có tầng hầm, gác và mái; ngoài là sân, tường rào, trại lính |
| Chia phe | 5 đấu 5. Người chơi tự chọn phe, tối đa 5 mỗi phe; phe đầy thì khóa nút. Bot lấp chỗ |
| Ván | Nối tiếp, 4 phút. Hết ván hiện kết quả 6 giây rồi tự sang ván mới, cộng tỉ số. **Hết giờ: dân thắng** |
| Con tin | 2 con tin ở 2 phòng khác nhau; lính phải đưa về **cả 2** |
| Bom | Ai phe dân cũng đặt được, 1 quả mỗi ván, 2 điểm đặt trong khu lính. Giữ E 3 giây để đặt, 35 giây sau nổ. Lính giữ E 5 giây để gỡ |
| Vũ khí đầu ván | Cầm sẵn súng lục; cạnh chỗ xuất phát mỗi phe có khoảng 8 súng; súng còn lại rải toàn map |
| Bot | Có làm nhiệm vụ đơn giản |
| Đồng đội | Không gây hại cho nhau. Người chết và người vào giữa ván xem đồng đội tới ván sau |

### 2B. Mặc định tôi chọn (sửa ngay trong bảng nếu bạn không đồng ý)

> ⚠️ M4, M5, M6 hết hiệu lực từ v8.2. Các dòng khác vẫn đúng.

| # | Điểm | Mặc định |
|---|---|---|
| M1 | Nhân vật theo phe | Dân luôn dùng mẫu `civilian`, lính luôn dùng mẫu `soldier`, để nhìn là biết phe. Màu áo chọn tự do trong 8 màu có sẵn |
| M2 | Phân biệt bạn / địch | Tên đồng đội xanh lá, tên địch cam như cũ |
| M3 | Đạn gặp đồng đội | Đi xuyên qua, không bị chặn |
| M4 | Con tin | Không bị thương, đạn đi xuyên qua. Một lính dẫn được cả 2. Người dẫn chết hoặc đi xa quá 15 m thì con tin đứng lại tại chỗ, lính khác dẫn tiếp. Dân không kéo con tin về được |
| M5 | Bom đã đặt mà dân bị diệt hết | Lính thắng ngay (đúng yêu cầu "bị tiêu diệt hết là thua") |
| M6 | Bom bị gỡ | Dân hết bom trong ván đó, ván đánh tiếp |
| M7 | Phe trống vì người chơi thoát (không phải bị giết) | Hủy ván, không cộng điểm, mở ván mới |
| M8 | Tắt bot và có phe chưa có người | Hiện "Đang chờ đối thủ", đi lại tự do, chưa tính ván |
| M9 | Số bot cố định N | Thêm từng bot vào phe ít người hơn, tối đa 5 mỗi phe |
| M10 | Vào phòng map này | Qua nút "Tạo phòng" hoặc link mời. **Không** thêm phòng cố định thứ hai (test cũ và giới hạn 8 phòng dựa vào việc lúc khởi động chỉ có Phòng chung) |
| M11 | Rớt mạng rồi vào lại giữa ván | Tính như người mới vào: xem tới ván sau |
| M12 | Treo máy | Đang chết / đang xem thì không tính 60 giây treo máy |
| M13 | Súng trong ván | Xuất hiện lại sau 20 / 30 giây như cũ; đầu ván đặt lại toàn bộ, xóa súng rơi |
| M14 | Điểm hạ / chết | Giữ qua các ván trong phòng |

### 2C. Điều kiện thắng (kiểm tra theo đúng thứ tự này mỗi tick)

> ⚠️ Chỉ còn điều kiện 3. Bỏ 1 và 2 ở v8.2, bỏ 4 ở v8.3.

1. Bom nổ → **dân thắng**.
2. Cả 2 con tin ở trong khu cứu hộ → **lính thắng**.
3. Một phe không còn ai sống do bị hạ → phe kia thắng. Cả hai phe chết hết cùng tick → hòa, không cộng điểm.
4. Hết 4 phút → **dân thắng**.

---

## 3. Thiết kế map Dinh Thự

**Hầm mà không sửa vật lý.** Vật lý, tia đạn và mạng đường đi đều coi y = 0 là đáy. Vì vậy **nâng mặt đất lên y = 3**: nền là các khối đặc cao 3 m, hầm là rãnh giữa các khối với sàn y = 0 và nắp dày 0.3 m. Đã chạy thử với `shared/nav.js` hiện có: đường đi từ mặt đất xuống hầm và ngược lại đều tìm được.

| Tầng | y |
|---|---|
| Hầm | 0 |
| Mặt đất, tầng trệt | 3 |
| Tầng 2, bục cao của lính | 6 |
| Mái | 9 |

**Bố cục** (khoảng 68 × 92 m, dân phía bắc, lính phía nam):

```
 z=-46  ┌──────────────────────────────┐
        │  lối sau · vườn hẹp           │
 z=-38  │ ┌──────────────────────────┐ │
        │ │ DINH THỰ: trệt + tầng 2  │ │   chỗ xuất phát phe dân
        │ │ + gác/mái + tầng hầm     │ │   con tin A (tầng 2), B (hầm)
 z=-8   │ └──cửa chính──ban công─────┘ │
        │  SÂN: đài nước, xe, tường    │   vùng giao tranh
        │  thấp, nắp giếng xuống hầm   │
 z=26   │ ═══ tường rào trại lính ═══  │
        │  TRẠI LÍNH: tháp canh, bục   │   chỗ xuất phát phe lính
        │  container, bom 1, bom 2     │   khu cứu hộ
 z=46   └──────────────────────────────┘
```

**Lối vào nhà (≥ 8):** cửa chính rộng 4 m · cửa hông · cửa sau · cửa sổ vỡ phải nhảy qua · lỗ chui tường (cao 1.3 m, phải ngồi) · hầm từ giếng ngoài sân lên tầng hầm · cầu thang ngoài lên ban công tầng 2 · giàn giáo lên mái rồi xuống gác.

**Lối vào trại lính (≥ 5):** cổng chính · cổng phụ · lỗ chui hàng rào · nhánh hầm lên sau trại · đường cao men tường rào.

**Vị trí cao:** nhà có ban công và mái; lính có tháp canh và bục container. Mỗi chỗ cao có ≥ 2 lối lên và có vật chắn thấp.

**Ràng buộc để bot đi được:** lưới đường đi 2 m, nên tim cửa, hành lang và cầu thang đặt ở tọa độ chẵn, lối đi rộng ≥ 2 m, bậc cao 0.3 m sâu 0.6 m như `lab`. Lỗ chui chỉ người dùng được vì bot không ngồi chui; mỗi khu vẫn phải có lối đứng thẳng cho bot.

**Tầm nhìn:** hai chỗ xuất phát không nhìn thấy nhau. Không có đường ngắm thẳng từ tháp canh vào chỗ xuất phát của dân.

> ⚠️ Từ v8.2, `hostages`, `bombSites`, `rescueZone` được thay bằng `posts` và `entries`. Trong hình trên, bom, con tin và khu cứu hộ không còn; tường, lối đi và chỗ xuất phát giữ nguyên.

**Dữ liệu thêm trong file map:** `mode: 'siege'`, `groundY: 3`, `spawns` có thêm `team` (6 mỗi phe), `hostages` (2), `bombSites` (2), `rescueZone` (1). `bounds`, `boxes`, `items` cùng dạng với `lab`.

**Súng (36) và máu (6):** 8 súng trong 6 m quanh chỗ xuất phát mỗi phe; 20 súng còn lại rải ở sân, hầm, tầng 2, mái, trại. Đủ 11 loại, súng bắn tỉa 1–2 khẩu (test cũ yêu cầu). Hai phe có súng mạnh tương đương.

---

## 4. Thiết kế code

> ⚠️ Mọi phần về con tin, bom, `use`, nút DÙNG, đồng hồ và "E dùng chung" đã bỏ. Danh sách file hiện tại ở mục 0.

**Nguyên tắc:** mọi luật theo ván nằm trong một file mới `server/siege.js`. `Game` chỉ gọi tới nó khi `map.mode === 'siege'`. Map `lab` đi đúng đường code cũ.

| File | Thay đổi |
|---|---|
| `shared/maps/manor.js` (mới) | Dữ liệu map |
| `shared/maps/index.js` | Đăng ký map; `mapList()` trả thêm `mode` |
| `shared/teams.js` (mới) | Hai phe: id `civ` / `sol`, tên, mẫu nhân vật; hàm kiểm tra phe hợp lệ |
| `shared/constants.js` | Nhóm `SIEGE`: 240 s mỗi ván, 6 s kết quả, 5 người mỗi phe, đặt 3 s, nổ 35 s, gỡ 5 s, tầm tương tác, 15 m theo con tin |
| `server/siege.js` (mới) | Trạng thái ván, điều kiện thắng, con tin, bom, tỉ số, đặt lại ván |
| `server/game.js` | Chỗ gọi vào `siege`: xuất phát theo phe, không hồi sinh, bỏ sát thương đồng đội, `trace()` bỏ qua đồng đội, `input.use`, thêm trạng thái vào `snapshot()` |
| `server/rooms.js` | `join` nhận `team`, lỗi `team_full`; `balance()` chia bot theo phe |
| `server/index.js` | Chuyển `team`; không tính treo máy khi đang chết; dựng sẵn mạng đường đi của mọi map lúc khởi động |
| `server/bot.js` | Không nhắm đồng đội; chọn đích theo nhiệm vụ |
| `public/index.html`, `public/css/style.css`, `public/js/lobby.js` | Hộp chọn phe rồi chọn màu |
| `public/js/hud.js`, `public/js/main.js` | Đồng hồ, tỉ số, số người còn sống, trạng thái con tin / bom, thanh tiến trình, màn kết quả, chế độ xem đồng đội |
| `public/js/input-desktop.js`, `public/js/input-touch.js` | Giữ E / nút **DÙNG** |
| `public/js/render.js` | Vẽ con tin, bom, điểm đặt bom, khu cứu hộ; nhấc đèn và ống trang trí theo `groundY` |

**Dùng lại, không viết mới:** `stepBody` (con tin đi lại), `makeCharacter` / `animate` (vẽ con tin), `findPath` / `nodeNear` (bot), `createBotPicker`, `ERR_TEXT`, `C.SIEGE` gửi qua gói `init` như các hằng số khác.

**Giao thức:**
- `join` thêm `team`. Thiếu hoặc lạ ở map siege → server tự xếp vào phe ít **người thật** hơn (bằng nhau thì dân). Map `lab` bỏ qua trường này. Người thật chiếm chỗ thì bớt một bot của đúng phe đó, ưu tiên bot đã chết.
- `input` thêm `use` (chỉ nhận đúng `true`). Server quyết định mọi thứ về tầm, thời gian giữ và phe.
- `state` chỉ ở phòng siege có thêm `siege`: pha, giờ còn lại, tỉ số, con tin, bom, người đang thao tác. Trong `players` có thêm `team`. Gói của `lab` không đổi.
- Danh sách phòng: chỉ phòng siege có thêm số người thật từng phe, vì test cũ so khớp đúng từng khóa của Phòng chung.

**Con tin đi theo:** server ghi lại dấu chân người dẫn (vị trí, ngồi, nhảy) và cho con tin đi theo từng điểm bằng `stepBody`. Cách này qua được cầu thang, hầm và lỗ chui mà không cần tìm đường riêng. Kẹt quá 3 giây thì đứng lại, bấm E lần nữa để dẫn tiếp. Con tin **không** nằm trong `game.players`, vì test tải yêu cầu mỗi phòng đúng 10 nhân vật.

**E dùng chung:** đứng trong tầm con tin / điểm bom / bom thì E là tương tác; chỗ khác E vẫn là nhặt súng. Thả E, di chuyển, bắn hoặc chết thì tiến trình về 0.

**Màn chọn phe:** chỉ hiện khi vào phòng map siege, gồm cả tạo phòng và link mời:
`1 · THƯỜNG DÂN (3/5)` | `2 · LÍNH (5/5 – đầy)` → 8 màu áo → **Vào trận**. Phím 1 / 2 chọn phe. Nhận `?team=civ|sol` để test.

---

## 5. Bước 0 — Chuẩn bị công cụ (đầu mỗi thread)

1. `/ponytail full`. Chỉ áp dụng cho cách viết code, không cắt tính năng, test hay điểm dừng.
2. **Codebase memory MCP:** index lại toàn bộ trước khi đọc / sửa code; cập nhật sau mỗi commit phase.
3. **Chrome DevTools MCP:** gọi thử một công cụ. Thiếu thì **DỪNG và báo**, không dùng trình duyệt khác thay thế.
4. `README.md` đang có thay đổi chưa commit của bạn (xóa mục hitbox v7, mục 12 và 13 về cách quay lại v5 / v6). **Không hoàn tác, không gộp vào commit của v8.**
5. Tạo nhánh `v8` từ `main`.

---

## 6. Các phase

> Đây là yêu cầu gốc, nên các ô `[ ]` để nguyên; kết quả thật ở mục 10 và `docs/evidence/project_plan_v8/`. ⚠️ Các yêu cầu về con tin, bom, hết 240 giây và súng lục đầu ván không còn áp dụng; test tương ứng đã xóa hoặc đổi theo luật mới.

**Xong một phase** nghĩa là: `npm test` xanh, kịch bản DevTools đạt, bằng chứng lưu ở `docs/evidence/project_plan_v8/<phase>/` (lệnh, kết quả gốc, số đạt / trượt, phần chưa test, ảnh), cập nhật bảng trạng thái và `PROGRESS.md`, một commit, tag `phase-V8-x`.

Thiết bị DevTools như các bản trước: D máy tính, P điện thoại, T tablet, A Android yếu.

### V8-1 — Map Dinh Thự
**MVP:** tạo phòng Dinh Thự, đi được mọi khu, tạm thời vẫn luật cũ.

**`npm test`** (`tests/unit/v8-1-manor.test.js`):
- [ ] Test cũ chạy trên mọi map vẫn xanh với `manor` (spawn, đồ, 1000 bước ngẫu nhiên).
- [ ] Từ mọi chỗ xuất phát, bot đi tới được: 2 con tin, 2 điểm bom, khu cứu hộ, mọi súng.
- [ ] Đóng lần lượt từng lối đứng thẳng: vẫn vào được nhà và trại bằng lối khác. Ít nhất 8 lối vào nhà, 5 lối vào trại; mỗi lối đi thử bằng `stepBody`.
- [ ] Lỗ chui: ngồi qua được, đứng không qua được. Cửa sổ: nhảy qua được, đi bộ không qua được.
- [ ] Hầm: đứng thẳng đi được, nối sân với nhà và trại. Đạn không xuyên nền đất.
- [ ] Hai nhóm xuất phát không nhìn thấy nhau.
- [ ] 36 súng, 6 hộp máu, 8 súng trong 6 m đường đi mỗi phe, đủ 11 loại.

**DevTools:** D đi qua từng lối (ảnh mặt trước nhà, sân, hầm, mái, trại); P / T đi cửa chính và lỗ chui bằng cảm ứng; đèn và ống trang trí không chắn lối. Chụp `public/img/maps/manor.jpg`. FPS trên A thấp hơn `lab` quá 10% → gộp hộp tĩnh theo vật liệu bằng `mergeGeometries` rồi đo lại.

### V8-2 — Hai phe và đánh theo ván
**MVP:** chọn phe, chọn màu, đánh 5 đấu 5, phe bị diệt hết thua, tự sang ván mới.

**`npm test`** (`tests/unit/v8-2-rounds.test.js`, `tests/integration/v8-2-teams.test.js`):
- [ ] Phe thứ 6 bị từ chối `team_full`; phe lạ / thiếu → tự xếp. Nhân vật theo phe, màu giữ nguyên.
- [ ] Chia bot: tự động, số cố định, tắt; 1 đến 10 người; không phe nào quá 5. Người vào thay đúng bot cùng phe.
- [ ] Đầu ván: đúng chỗ xuất phát, 100 máu, súng lục 17 viên, đồ trên map đặt lại.
- [ ] Chết không hồi sinh trong ván; người vào giữa ván chờ tới ván sau.
- [ ] Diệt hết → phe kia +1; chết cùng tick → hòa; hết 240 s → dân +1; đúng 6 s sau mở ván mới.
- [ ] Phe trống do thoát → hủy ván, tỉ số giữ nguyên. Chờ đối thủ khi tắt bot.
- [ ] Đạn, shotgun, dao không hại đồng đội; đạn qua đồng đội trúng địch phía sau. Bắn xuyên, nới hitbox cảm ứng và tua độ trễ vẫn đúng.
- [ ] Người chết / đang xem quá 60 s không bị đá; sang ván mới mà đứng yên 60 s thì bị đá.
- [ ] `lab`: gói trạng thái và hành vi y như v7.

**DevTools:** D và P chọn phe rồi màu (phím 1 / 2, chạm), phe đầy bị khóa; link mời hiện đúng hộp chọn phe; HUD có đồng hồ, tỉ số, số người sống; chết → xem đồng đội, đổi người xem được; hết ván → màn kết quả → ván mới. Vào `lab` không thấy hộp chọn phe.

### V8-3 — Con tin và bom (⚠️ đã làm, bỏ ở v8.2)
**MVP:** cả hai cách thắng đặc biệt chạy được trên máy tính và cảm ứng.

**`npm test`** (`tests/unit/v8-3-objectives.test.js`):
- [ ] Chỉ lính dẫn được con tin, trong đúng tầm, không qua tường. Dẫn cùng lúc 2 con tin.
- [ ] Con tin theo qua cầu thang, hầm, lỗ chui (có người ngồi) từ cả 2 phòng về khu cứu hộ.
- [ ] Người dẫn chết / xa > 15 m / thoát → con tin đứng lại, lính khác dẫn tiếp được.
- [ ] Đưa 1 con tin về chưa thắng; đủ 2 → lính +1.
- [ ] Chỉ dân đặt bom, chỉ ở điểm bom, mỗi ván 1 quả. Thả E ở 2.9 s → về 0.
- [ ] Bom nổ ở 35 s → dân +1. Gỡ xong trước → ván tiếp tục, không đặt lại được. Gỡ và nổ cùng tick → nổ thắng.
- [ ] Đã đặt bom mà dân chết hết → lính thắng. Đúng thứ tự mục 2C.
- [ ] `use: "true"`, `1`, `{}` bị bỏ qua. Đứng gần nhiệm vụ: E không đổi súng.

**DevTools:** D, P, T mỗi máy: dẫn 2 con tin về (dùng `teleport` để rút ngắn), đặt bom, gỡ bom, để bom nổ. Nút **DÙNG** chỉ hiện khi dùng được, không đè nút khác. Không có lỗi console / network.

### V8-4 — Bot làm nhiệm vụ
**MVP:** một người chơi với 9 bot vẫn gặp đủ các kiểu thắng thua.

- **Bot dân:** 1 bot đi đặt bom (chết thì bot khác thay), còn lại giữ các vị trí trong nhà, ưu tiên phòng con tin.
- **Bot lính:** chia 2 nhóm đi các lối khác nhau, tới con tin, dẫn về; có bom thì 2 bot gần nhất đi gỡ.
- Bot vẫn đi qua `Game.input()` như người, không nhìn xuyên tường, dừng nhiệm vụ để bắn khi thấy địch. Vị trí con tin và điểm bom là thông tin công khai nên bot được biết.

**`npm test`** (`tests/unit/v8-4-bots.test.js`):
- [ ] Không bot nào bắn đồng đội.
- [ ] Không có địch: bot lính đưa được 2 con tin về; bot dân đặt được bom; bot lính gỡ được bom. Mỗi việc xong trong một ván.
- [ ] 9 bot chạy 3 phút không kẹt, ở cả 3 cấp độ.
- [ ] Test bot cũ trên `lab` vẫn xanh.

**DevTools:** D chơi 3 ván mỗi phe, P chơi 1 ván; ghi lý do thắng từng ván.

### V8-5 — Cân bằng và tải
- [ ] 200 ván bot đấu bot, seed cố định, cấp Thường: mỗi phe thắng **40–60%**; mỗi kiểu thắng (diệt hết, con tin, bom, hết giờ) xuất hiện **≥ 5%** số ván.
- [ ] Lệch thì chỉ chỉnh thời gian ván, thời gian bom, chỗ đặt súng, chỗ xuất phát, vật chắn. **Không** đổi thông số súng. Giữ quyết định ở 2A; nếu phải đổi thời gian thì ghi rõ để bạn duyệt ở V8-6.
- [ ] Tải 8 phòng × 10 nhân vật, có cả hai map: mỗi tick < 15 ms. Mạng đường đi của mọi map dựng xong trước khi server nhận kết nối (map `lab` mất khoảng 180 ms, không được dựng giữa trận).
- [ ] Ghi kích thước gói trạng thái siege so với `lab`.
- [ ] FPS D / P / T / A ở sân và trong nhà, so với `lab` cùng phiên.

Khi đang đo tải hoặc FPS thì không chạy việc khác trên máy.

### V8-6 — ⛔ Nghiệm thu (chạy ở máy, chưa deploy)
Chuẩn bị link `http://IP-máy-tính:3000` và **DỪNG**. Bạn kiểm tra:
- [ ] Chọn phe và màu dễ hiểu trên điện thoại và máy tính.
- [ ] Hai khu rõ rệt; chui lỗ, hầm, leo cao đều dùng được; cảm giác giống map mansion.
- [ ] Đầu ván có vũ khí ngay. Chết thì xem được đồng đội.
- [ ] Cứu con tin, đặt bom, gỡ bom rõ ràng, không cần giải thích.
- [ ] Chơi một mình với bot có đủ thử thách ở cả hai phe.

Chỉ sang V8-7 khi bạn trả lời đúng câu "**v8 hoàn tất**".

### V8-7 — ⛔ Deploy lên Azure
Báo các bước và **chờ bạn đồng ý** trước khi gộp, push, deploy. Dùng App Service hiện có: gộp `v8` vào `main`, tag `v8.0`, push tag **trước** `main`, GitHub Actions tự deploy. README thêm map mới, luật phe và cách quay về `v7.0`; hỏi bạn về phần README đang sửa dở trước khi commit file này.

**Kiểm tra sau deploy:** Actions xanh; `/health` trả `X-App-Version: v8.0`; DevTools trên link Azure: tạo phòng Dinh Thự, chọn phe, vào ván; Phòng chung `lab` vẫn như cũ.

---

## 7. Luật khi thực hiện

- Chạy tự động V8-1 → V8-5 theo thứ tự, không dừng hỏi. Gặp điều bất ngờ: chọn cách an toàn nhất, ghi vào mục 10, làm tiếp.
- Sửa 3 cách khác nhau vẫn không đạt → bỏ qua phase đó và các phase phụ thuộc, ghi lý do. Phụ thuộc: V8-2 cần V8-1; V8-3 cần V8-2; V8-4 cần V8-3; V8-5 cần V8-4.
- Trước khi viết code dùng three.js hoặc `ws`: tra Context7 đúng phiên bản của dự án.

**Cấm:**
- Sửa, xóa, bỏ qua hoặc nới test cũ. Test cũ đỏ → sửa code mới. Luật v8 chỉ áp dụng ở map siege nên không có lý do hợp lệ để test `lab` đỏ.
- Đổi `shared/physics.js`, thông số trong `shared/weapons.js`, hoặc `shared/maps/lab.js`.
- Viết hàm tia đạn thứ hai; để client tự quyết trúng đạn, thắng thua, con tin hay bom.
- Thêm thư viện hoặc file model.
- Push, deploy, tạo tài nguyên Azure, đọc khóa / mật khẩu trước khi bạn đồng ý ở V8-7.

---

## 8. Lưu ý đã biết

- `phase7-load` đỏ trên máy Windows này từ v6 (client nhận khoảng 1358 gói < 1500) do hẹn giờ của Windows. Chạy lại khi máy rảnh; vẫn đỏ đúng lý do đó thì ghi lại, không sửa test, xác nhận trên GitHub Actions. Đỏ vì tick ≥ 15 ms thì là lỗi thật.
- Hai test tải tự chia phòng cho mọi map, nên từ V8-1 sẽ có 4 phòng `manor`. Client giả không gửi `team`: server phải tự xếp.
- `lab` có 94 hộp. Tia đạn và va chạm duyệt mọi hộp, nên giữ `manor` ≤ 180 hộp. *(⚠️ Đã giải quyết: `manor` có 315 hộp, nhờ `shared/cells.js` chỉ xét hộp ở gần.)*
- Tab nền bị giới hạn khoảng 6 FPS: đưa tab ra trước khi đo.
- Link Azure không có `TEST_MODE`: kiểm tra chi tiết làm ở máy.

---

## 9. PROMPT CHẠY MỘT LẦN — v8 (đã chạy xong, đừng chạy lại)

Dán vào **thread mới** trong project `LAST STAND`:

```
Bạn là lập trình viên chính của game "LAST STAND". Bản v7 đã deploy. Làm bản v8 theo project_plan_v8.md
(Status: APPROVED).

1. Làm BƯỚC 0 đúng mục 5. Thiếu codebase memory MCP hoặc Chrome DevTools MCP → DỪNG và báo tôi.
2. Đọc project_plan_v8.md và PROGRESS.md. Có phase dở dang thì làm tiếp phase đó. Plan cũ chỉ tra khi cần.
3. Làm TỰ ĐỘNG V8-1 → V8-5, không dừng hỏi. Mỗi phase:
   a. Viết code và toàn bộ test trong mục "npm test" của phase.
   b. Chạy npm test. Đỏ thì sửa code mới, không sửa test cũ.
   c. Chạy TEST_MODE=1, làm kịch bản DevTools bằng Chrome DevTools MCP. Trượt thì sửa rồi quay lại bước b.
   d. Lưu bằng chứng vào docs/evidence/project_plan_v8/<phase>/, cập nhật mục 10 và PROGRESS.md,
      commit "Phase V8-x: <tóm tắt>", tag phase-V8-x, cập nhật index codebase memory.
4. Tuân thủ mục 7 (luật và điều cấm).
5. V8-6: DỪNG chờ tôi trả lời đúng câu "v8 hoàn tất".
6. V8-7: báo các bước và chờ tôi đồng ý trước khi gộp, push, deploy. Không tự đăng nhập Azure / GitHub.

Cuối cùng báo: phần đã xong, phần bỏ qua và lý do, phần tôi cần kiểm tra, bảng cân bằng hai phe.
```

---

## 10. Thực hiện thực tế

| Phase | Trạng thái | Commit / tag | npm test | DevTools | Ghi chú |
|---|---|---|---|---|---|
| V8-1 | ✅ Xong | tag `phase-V8-1` | 230/231 (đỏ: `phase7-load` hẹn giờ Windows) | D/P/T/A PASS | FPS A 65–103, `lab` 67–90 |
| V8-2 | ✅ Xong | tag `phase-V8-2` | 247/248 (đỏ: `phase7-load` hẹn giờ Windows) | D/P PASS | tick lớn nhất 11.4 ms |
| V8-3 | ✅ Xong | tag `phase-V8-3` | 261/262 (đỏ: `phase7-load` hẹn giờ Windows) | D/P/T PASS | tick lớn nhất 12.5 ms |
| V8-4 | ✅ Xong | tag `phase-V8-4` | 270/271 (đỏ: `phase7-load` hẹn giờ Windows; chạy chung với V8-5) | D 3 ván, P 1 ván PASS | 9 bot không kẹt ở 3 cấp |
| V8-5 | ✅ Xong | tag `phase-V8-5` | 270/271 (đỏ: `phase7-load` hẹn giờ Windows) | D/P/T/A đo FPS | Thường: dân 47%, lính 53%; tick lớn nhất 13.4 ms |
| V8-6 | ✅ Bạn xác nhận "v8 hoàn tất" (2026-12-19) | | | | Link: `http://192.168.1.8:3000` |
| V8-7 | ✅ Đã deploy | tag `v8.0` | GitHub Actions xanh toàn bộ | D/P trên link Azure PASS | `X-App-Version: v8.0` |

**Quyết định phát sinh:**

- V8-1: map có 315 hộp (mục 8 gợi ý ≤ 180). Thay vì cắt bớt lối đi, thêm `shared/cells.js`: chỉ duyệt hộp ở gần, kết quả giống hệt duyệt cả map (có test). `physics.js` không đổi. Tick còn nhẹ hơn v7.
- V8-1: hộp tĩnh được gộp theo vật liệu ngay từ đầu (cả `lab`), nhìn không đổi.
- V8-1: test cũ `phase2-online` khóa `GET /api/maps` đúng 1 map. Không sửa test → API này chỉ trả map kiểu cũ; sảnh đọc mọi map từ `/shared/maps/index.js`.
- V8-2: thêm `tests/browser/siege-server.mjs` (chỉ để thử): cổng 3001 ép trạng thái ván, server thật không có đường này.
- V8-3: trên cảm ứng không thêm nút mới: nút NHẶT đổi nhãn thành DÙNG khi đứng ở nhiệm vụ (hai việc không bao giờ cùng lúc), nên bố cục nút không đổi.
- V8-3: thêm nhãn nhìn xuyên tường cho con tin, điểm bom, bom, khu cứu hộ để người mới biết phải đi đâu.
- V8-4 / V8-5: cân bằng bằng cách chơi của bot, không đổi thời gian, súng hay map.
- V8-5: ở Dinh Thự không vẽ người bị tường che kín (trừ mức model cao nhất), vì máy yếu bị chậm ở sân. Cấp Khó còn lệch về lính (68.5%); đã cân lại từ v8.2 (mục 0).

---

## 11. Sau v8.0: các bản chỉnh theo yêu cầu người dùng

Cả ba bản làm ngày 19/12/2026, sau khi người dùng chơi thử. Mỗi bản có nhánh, tag, bằng chứng riêng và chỉ deploy khi người dùng trả lời "Đồng ý deploy".

| Bản | Người dùng yêu cầu | Đã làm thêm vì cần | `npm test` ở máy | Commit gộp | Bằng chứng |
|---|---|---|---|---|---|
| v8.0 | Plan gốc V8-1 → V8-7 | — | 270/271 | `c6fdb92` | `V8-1` … `V8-7` |
| v8.1 | Cứu 1 con tin là thắng; gỡ bom xong bom biến mất; đầu ván cầm dao | Lính thắng 62.5% → chỉnh bot dân (gọi nhau, chặn đường, giữ bom) | 270/271 | `95437dd` | `V8.1` |
| v8.2 | Bỏ con tin và bom, chỉ bắn nhau | Bot lùng phòng thay cho nhiệm vụ; sửa lỗi bot kẹt ở chân cầu thang | 255/256 | `21f3b89` | `V8.2` |
| v8.3 | Bỏ thời gian, đánh tới khi một phe thua | Quá 60 giây bot lùng cả map; sửa lỗi bot cầm dao chạy vòng quanh địch mãi | 255/256 | `c3df031` | `V8.3` |

Test đỏ ở máy luôn là `phase7-load`; GitHub Actions xanh ở cả bốn bản. Số test giảm ở v8.2 vì bỏ test con tin và bom.

Ngoài game: đã gỡ hook codebase-memory trong cài đặt Claude của người dùng vì báo lỗi "A hook didn't answer in time" (theo yêu cầu).

---

## 12. Đầu vào cho plan v9

### Sở thích người dùng đã thể hiện
- Muốn **tập trung bắn nhau**. Đã lần lượt bỏ con tin, bom, đồng hồ. Đừng thêm lại nhiệm vụ phụ nếu người dùng không yêu cầu.
- Thích luật ngắn, hiểu ngay, và tự đi nhặt súng đầu ván.
- Chơi thử rồi chỉnh từng bước nhỏ, deploy ngay sau mỗi bước.

### Còn mở (chưa quyết, hỏi người dùng khi viết v9)
- Ván giữa bot chỉ khoảng 40 giây. Có quá nhanh khi người thật chơi không?
- Trong 60 giây đầu, bot dân giữ phòng: người chơi Lính phải vào nhà tìm. Có cần bot dân chủ động ra đánh không?
- Cấp Dễ nghiêng về dân (57.5%). Có cần cân lại không?
- Không giới hạn giờ: người vừa trốn vừa di chuyển liên tục có thể kéo dài ván. Có cần cách ép giao tranh không?
- Map còn 4 phòng và sân trại vốn làm cho con tin và bom. Có muốn dùng vào việc khác không?

### Chưa kiểm tra
- Điện thoại thật và tablet thật, ở mọi bản.
- T và A giả lập, và FPS: chưa đo lại từ v8.1 (phần vẽ từ đó chỉ bớt đi).
- Nhiều người thật cùng chơi một phòng, và CPU trên Azure khi đông người.
- Cân bằng chỉ đo bằng bot đấu bot, chưa có số liệu người thật.

### Bài học kỹ thuật
- **Cân bằng:** chọn bằng một bộ seed, xác nhận bằng seed khác. Ở v8.1 có phương án đạt 41% ở seed đã chọn nhưng chỉ 35% ở seed mới. 200 ván vẫn dao động nhiều (cấp Dễ: 53% và 62%).
- **Bỏ đồng hồ làm lộ lỗi bot:** hai kiểu kẹt vô hạn trước đó bị giới hạn 4 phút che đi. Đổi luật kết thúc ván thì phải đo xem mọi ván có kết thúc không.
- **Nâng hạ độ khó hai phe** bằng cách chơi của bot (`CALL_RANGE`, `posts`, `HUNT_MS`), chưa từng cần đổi thông số súng.
- **Đo tải** phải chạy một mình. `v5-3-load-hard` dao động 10–15 ms trên máy này với cùng một code, có lúc chạm giới hạn 15 ms.
- `GET /api/maps` cố ý chỉ trả map kiểu cũ vì test `phase2-online` khóa danh sách; sảnh đọc mọi map từ `shared/maps/index.js`.
- Mỗi máy tạo tối đa 2 phòng, server tối đa 8 phòng: kịch bản thử phải dùng lại phòng.
- Trên Azure, nhân vật thử đứng yên 60 giây sẽ bị đưa về sảnh: kịch bản phải cho nhân vật nhích.

### Quy trình deploy đang dùng
1. Nhánh `vX.Y` từ `main` → test, kiểm tra trình duyệt, bằng chứng → commit.
2. Hỏi và chờ người dùng đồng ý.
3. Gộp vào `main`, gắn tag `vX.Y`, push **tag trước**, `main` sau. Push `main` là tự deploy và ngắt người đang chơi.
4. Chờ GitHub Actions xanh, `/health` trả đúng `X-App-Version`, rồi thử trên link thật bằng `tests/browser/azure-v8.js`.
5. Commit báo cáo deploy ở máy, không push riêng; nó đi cùng bản sau.

Cần quay lại bản cũ: các tag `v7.0`, `v8.0`, `v8.1`, `v8.2`, `v8.3`; làm theo mục 12 của `README.md` (viết cho `v7.0`), thay tên tag.
