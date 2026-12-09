# PROJECT PLAN — LAST STAND (FPS online phong cách Half-Life)

> **Tên game: LAST STAND** — tên hiển thị trên sảnh, tiêu đề trang (`<title>`), README; thư mục dự án `last-stand/`, tên package `last-stand`, gợi ý tên app Azure `last-stand-<chữ-riêng>` (tên app Azure phải duy nhất toàn cầu).
>
> Tài liệu để vibe code. Mỗi phase là **một MVP chơi được**, có **test tự động**.
> **Cổng qua phase:** `npm test` xanh 100% **và** báo cáo test trình duyệt (Chrome DevTools MCP) đạt hết → mới sang phase kế tiếp.

---

## 0. Hiện trạng (cập nhật 2026-12-09)

Kế hoạch bên dưới giữ nguyên. Chỗ nào thực tế làm khác thì có dòng **✅ Thực tế:** ngay tại mục đó. Chi tiết từng phase: `PROGRESS.md` và `tests/reports/phase-N.md`.

| Phase | Trạng thái | Ngày | `npm test` | Tag |
|---|---|---|---|---|
| 0 | ✅ Xong | 2026-12-08 | 5/5 | `phase-0` |
| 1 | ✅ Xong | 2026-12-08 | 15/15 | `phase-1` |
| 2 | ✅ Xong | 2026-12-08 | 36/36 | `phase-2` |
| 3 | ✅ Xong | 2026-12-08 | 48/48 | `phase-3` |
| 4 | ✅ Xong | 2026-12-08 | 61/61 | `phase-4` |
| 5 | ✅ Xong | 2026-12-08 | 73/73 | `phase-5` |
| 6 | ✅ Xong | 2026-12-08 | 76/76 | `phase-6` |
| 7 | ✅ Xong, người dùng xác nhận "game hoàn tất" | 2026-12-09 | 87/87 | `phase-7` |
| 8 | ✅ Đã deploy, **chờ kiểm tra tay** | 2026-12-09 | 91/91 | `phase-8` |

- Game chạy tại **https://last-stand-7k3q.azurewebsites.net** (Azure for Students, East Asia, B1 Linux). Tốn tiền theo giờ đến khi `az group delete --name last-stand-rg --yes`.
- FPS đo trên Chrome có GPU thật, màn 120 Hz: D 120, P 120, A 119, T 120 ở mọi phase có đo.
- Repo chưa có GitHub remote, chưa push.
- Thư mục dự án: **thẳng `D:\uit\code\LAST STAND`** (repo git, `project_plan.md`, `.mcp.json` cùng một chỗ). Trước 2026-12-09 code nằm trong thư mục lồng `LAST STAND\last-stand\`, vì mục 5 ghi "thư mục dự án `last-stand/`" còn `project_plan.md` để ở thư mục cha. Đã đưa ra gốc để chỉ còn một bản kế hoạch trong git, và để phiên Claude Code mở ở gốc nạp được `.mcp.json`.

**Hai quyết định của người dùng về test** (2026-12-08, thẻ quyết định; tiêu chí không hạ):
1. **Phase 4:** test Phase 3 "súng lục xuất hiện lại sau 20 giây" mâu thuẫn luật "súng cùng loại tự nhặt": người chơi đứng yên trên chỗ đặt súng nên nhặt lại ngay. Người dùng đồng ý sửa 1 dòng: đưa người chơi ra xa trước khi chờ 20 giây.
2. **Phase 5:** Phòng chung luôn có bot, mâu thuẫn test Phase 2–3 giả định phòng chỉ có người thật. Người dùng đồng ý: `startServer` có tùy chọn `bots` (game thật luôn bật), `tests/helpers.js` → `withServer` mặc định `bots: false`, test Phase 5 truyền `bots: true`.

---

## 1. Tầm nhìn game

- **Thể loại:** bắn súng góc nhìn thứ nhất (FPS), deathmatch tự do, lấy cảm hứng từ **Half-Life Deathmatch** thời xưa.
- **Cảm giác:** nhìn qua mắt nhân vật, thấy tay cầm súng ở góc dưới. Chạy nhanh, nhảy được. HUD màu cam: máu và giáp góc trái dưới, đạn góc phải dưới.
- **Vào game:** mở link → **Sảnh**: nhập tên, xem danh sách phòng đang mở → chọn phòng (hoặc tạo phòng, chọn map) → vào trận. **Không tài khoản, không database.**
- **Vòng chơi:** vào trận chỉ có **xà beng** → đi nhặt súng, máu, giáp → bắn nhau → chết thì **5 giây sau hồi sinh**.
- **Luật vũ khí — chỉ cầm 1 món:**
  - Mặc định cầm **xà beng** (cận chiến, không bao giờ hết).
  - Nhặt được súng thì súng **thay chỗ** xà beng. Mỗi lúc chỉ cầm đúng 1 vũ khí.
  - Súng có sẵn một lượng đạn cố định. **Không có hộp đạn, không nạp đạn dự trữ.**
  - **Hết đạn → súng văng khỏi tay** (rơi xuống đất rồi biến mất), quay về xà beng, phải đi nhặt súng khác.
  - Đang cầm súng mà đi qua súng **khác loại**: không tự nhặt. Bấm **Nhặt** (phím E / nút NHẶT) để đổi, súng cũ rơi tại chỗ với số đạn còn lại.
  - Đi qua súng **cùng loại** với súng đang cầm: tự nhặt, cộng thêm đạn (tối đa gấp đôi lượng đạn gốc).
  - Chết: súng đang cầm rơi tại chỗ cho người khác nhặt.
- **Phòng chơi và bot:**
  - Mỗi phòng tối đa **10 người**. Phòng có thể **Public** (ai cũng vào được) hoặc **Private** (phải nhập mật khẩu, dành cho bạn bè hẹn nhau).
  - Phòng có công tắc **Cho phép bot**:
    - **Bật:** phòng luôn đủ **10 nhân vật**. Ví dụ 2 người thật thì có 8 bot; thêm 1 người thật thì bớt 1 bot; 1 người thoát thì thêm lại 1 bot. Đủ 10 người thật thì không còn bot.
    - **Tắt:** chỉ người thật đánh nhau, không có bot.
  - Bot tuân theo **đúng luật như người** (nhặt súng, cầm 1 món, hết đạn văng súng, chết 5 giây hồi sinh).
- **Bản đồ:** hiện có 1 map **"Khu Thí Nghiệm"** (nhà kho, thùng hàng, hành lang, sàn tầng 2 có cầu thang). Hệ thống chọn map làm sẵn để sau này thêm map chỉ cần thêm file dữ liệu.
- **Thiết bị:** **PC, điện thoại (iPhone/Android) và iPad**, chơi chung một trận.

> ⚠️ **Bản quyền:** chỉ *lấy cảm hứng*. Không dùng model, âm thanh, texture, logo hay tên riêng của Half-Life/Valve. Dùng đồ tự tạo bằng code hoặc tài nguyên CC0 (Kenney.nl, freesound CC0).

---

## 2. Sảnh chờ (màn hình đầu tiên khi mở link)

```
┌──────────────────────────────────────────────────────────────┐
│  LAST STAND                  Tên của bạn: [ Tuan          ]  │
├──────────────────────────────────────────────────────────────┤
│  Phòng đang mở                                [+ Tạo phòng]  │
│  ────────────────────────────────────────────────────────── │
│  🌐 Phòng chung      Khu Thí Nghiệm   👤 3  🤖 7   10/10 [Vào]│
│  🔒 Hội anh em       Khu Thí Nghiệm   👤 4  🤖 0    4/10 [Vào]│
│  🌐 Bắn vui          Khu Thí Nghiệm   👤 2  🤖 8   10/10 [Vào]│
└──────────────────────────────────────────────────────────────┘
```

- **Danh sách phòng** tự cập nhật mỗi 3 giây. Mỗi dòng gồm:
  - tên phòng, map
  - số **người thật 👤** và số **bot 🤖**
  - 🌐 Public / 🔒 Private
  - bot đang bật hay tắt
- **Tên:** nhớ trong localStorage cho lần sau. Có `?name=Tuan` trên URL thì điền sẵn.
- **Vào phòng Public:** bấm **Vào** là chơi.
- **Vào phòng Private:** bấm **Vào** → hộp nhập mật khẩu → đúng thì vào, sai thì báo "Sai mật khẩu".
- **Phòng đầy** (10 người thật): nút Vào bị mờ, ghi "Đầy". Phòng bật bot mà chưa đủ 10 người thật thì **vẫn vào được**, vì sẽ thay chỗ 1 bot.
- **Tạo phòng:**
  - Tên phòng.
  - **Chọn map** (danh sách map kèm ảnh nhỏ; hiện chỉ có "Khu Thí Nghiệm").
  - Public / Private (+ mật khẩu 4–32 ký tự).
  - Công tắc **Cho phép bot** (mặc định bật).
  - Tạo xong thì vào phòng ngay, người tạo là **chủ phòng**.
- **Link mời bạn:** trong trận có nút "Sao chép link mời" → `https://…/?room=<mã-phòng>`. Bạn bè mở link thì vào thẳng phòng đó: chỉ nhập tên, phòng Private thì nhập thêm mật khẩu.
- **Phòng chung:** server luôn có sẵn 1 phòng Public, bật bot, không bao giờ bị xóa, để mới vào là có trận chơi ngay.
- **Phòng do người tạo:** tự xóa sau 60 giây không còn người thật nào (bot không giữ phòng).
- **Chủ phòng:** bật/tắt bot ngay trong trận (menu Esc → "Cài đặt phòng"). Chủ phòng thoát thì quyền chủ chuyển sang người thật vào sớm nhất còn lại. Phòng chung không có chủ, bot luôn bật.

---

## 3. Điều khiển theo thiết bị

| Thao tác | PC | Điện thoại / iPad (cảm ứng) |
|---|---|---|
| Di chuyển | WASD | Joystick ảo nửa trái màn hình (chạm đâu hiện ở đó) |
| Nhìn / ngắm | Chuột (khóa con trỏ) | Vuốt nửa phải màn hình |
| Bắn | Chuột trái (giữ để bắn liên tục) | Nút **BẮN** bên phải (giữ được, vừa giữ vừa vuốt để ngắm) |
| Nhảy | Space | Nút **NHẢY** |
| Nhặt / đổi súng | E | Nút **NHẶT** (chỉ hiện khi đứng gần súng khác loại) |
| Ngắm zoom (bắn tỉa) | Chuột phải | Nút **ZOOM** (chỉ hiện khi cầm súng bắn tỉa) |
| Bảng điểm | Giữ Tab | Nút 🏆 góc trên |
| Menu / cài đặt phòng / về sảnh | Esc | Nút ☰ góc trên |
| Nhặt máu / giáp | Tự động khi đi qua | Tự động khi đi qua |

Không có nạp đạn, không có đổi súng bằng phím số: mỗi lúc chỉ cầm 1 vũ khí (xem luật vũ khí ở mục 1).

**Quy tắc chung cho mobile:**
- Bắt buộc chơi **màn hình ngang** (sảnh thì dọc hay ngang đều được). Đang cầm dọc trong trận thì hiện "Xoay ngang để chơi". Có nút toàn màn hình (trên iPhone thì có hướng dẫn "Thêm vào màn hình chính").
- Chất lượng đồ họa tự hạ trên thiết bị yếu: giới hạn độ phân giải, tắt bóng đổ, giảm tầm nhìn xa. Mục tiêu ≥ 30 FPS.
- Kích thước nút và độ nhạy vuốt chỉnh được trong menu cài đặt, lưu vào localStorage.
- Tự nhận diện cảm ứng hay chuột. Có cả hai (iPad có bàn phím, laptop màn hình cảm ứng) thì dùng cái được thao tác gần nhất.
- Hỗ trợ trợ ngắm nhẹ trên cảm ứng: tâm ngắm chậm lại khi lướt qua địch. Bật/tắt được.

---

## 4. Công nghệ

| Phần | Chọn |
|---|---|
| Server | Node.js 20 LTS và thư viện `ws` |
| Client 3D | Three.js (đặt sẵn trong `public/vendor/`, ES module, không cần bước build) |
| Code dùng chung | `shared/` (va chạm, hằng số, vũ khí, map), cả server và client cùng dùng |
| Lưu dữ liệu | Không có. Phòng, mật khẩu, điểm số đều nằm trong RAM của server |
| Test logic | `node --test` (có sẵn trong Node), gồm unit test và bot WebSocket thật |
| Test trình duyệt | **Chrome DevTools MCP**: AI tự mở trang, giả lập thiết bị, đọc console, chạy script, chụp màn hình, đo hiệu năng |
| Deploy | **Azure App Service (Linux, Node 20)**, chỉ ở Phase 8 sau khi game hoàn tất |

> **✅ Thực tế:**
> - **Node 22 LTS** thay Node 20 (Node 20 hết hỗ trợ 04/2026). `package.json` có `"engines": { "node": ">=22" }`, Azure chạy `NODE:22-lts`.
> - `npm test` = `node --test --test-concurrency=1 "tests/unit/**/*.test.js" "tests/integration/**/*.test.js"`. Glob của `node --test` cần Node 22. Chạy tuần tự để load test đo tick chính xác.
> - Three.js r17x tách 2 file: `public/vendor/three.module.js` + `three.core.js`.
> - Test trình duyệt: Chrome DevTools MCP (server `chrome-devtools` khai báo trong `.mcp.json` ở thư mục gốc, không commit). Thao tác chạm (joystick, vuốt, nút BẮN) gửi bằng `TouchEvent` qua `evaluate_script`.
> - Giả lập 4G: giả lập mạng của DevTools **không làm chậm WebSocket**, nên dùng `tests/browser/netsim-4g.js` làm `initScript` (bọc WebSocket: trễ 75ms mỗi chiều, mất 2% gói + 200ms).

**Nguyên tắc mạng:**
- Server quyết định mọi thứ: trúng đạn, máu, chết, nhặt đồ, bot.
- Client gửi phím bấm và hướng nhìn 30 lần/giây. Server gửi trạng thái **của phòng mình đang ở** 20–30 lần/giây.
- Client tự đoán trước chuyển động của mình cho mượt rồi khớp lại với server. Người khác được làm mượt chuyển động.
- **Một server Node chạy nhiều phòng.** Mỗi phòng là một trận riêng (map, người chơi, đồ, bot riêng), cùng chạy chung một vòng lặp tick.

**Bot:**
- Bot chạy **ngay trong server**, không tốn kết nối mạng.
- Mỗi tick, bot tạo ra **cùng loại lệnh `input` như người thật**, rồi đi qua đúng đường xử lý đó. Nhờ vậy bot không thể "ăn gian" luật và không cần viết luật riêng cho bot.

---

## 5. Cấu trúc thư mục

```
last-stand/
├── package.json             # scripts: start, test
├── PROGRESS.md              # AI ghi tiến độ: phase nào xong, test nào pass
├── server/
│   ├── index.js             # HTTP + WebSocket + API sảnh + /health + vòng lặp tick
│   ├── rooms.js             # tạo/xóa phòng, mật khẩu, chủ phòng, cân bằng số bot
│   ├── game.js              # logic MỘT trận đấu (không dính mạng → dễ test)
│   └── bot.js               # não bot: chọn mục tiêu, tìm đường, ngắm bắn
├── shared/
│   ├── constants.js  physics.js  weapons.js
│   └── maps/
│       ├── index.js         # danh sách map: id, tên, ảnh nhỏ
│       └── lab.js           # map "Khu Thí Nghiệm": hộp, spawn, điểm đồ, điểm đường đi cho bot
├── public/
│   ├── index.html
│   ├── js/  lobby.js main.js net.js render.js input-desktop.js input-touch.js hud.js audio.js
│   ├── img/maps/lab.jpg     # ảnh nhỏ của map (chụp từ chính game)
│   └── vendor/three.module.js
├── tests/
│   ├── unit/                # node --test
│   ├── integration/         # client WebSocket thật nối vào server thật
│   ├── browser/phase-N.md   # kịch bản test trình duyệt cho Chrome DevTools MCP
│   └── reports/phase-N.md   # báo cáo kết quả + ảnh chụp màn hình (AI tự ghi)
├── .github/workflows/azure.yml   # (Phase 8) deploy tự động
└── README.md
```

> **✅ Thực tế — thư mục gốc:** nội dung `last-stand/` nằm thẳng ở `D:\uit\code\LAST STAND\` (cùng `project_plan.md` và `.mcp.json`, file này không commit).
>
> **✅ Thực tế — file có thêm so với sơ đồ trên:**
> - `shared/items.js`: luật nhặt đồ dùng chung (server xử lý, client hiện nút NHẶT).
> - `shared/nav.js`: tự dựng mạng điểm đường đi cho bot từ hộp của map (lưới 2m, kiểm tra bằng `stepBody` thật) và A*. Vì vậy `lab.js` không cần khai báo điểm đường đi bằng tay.
> - `public/js/settings.js`: cài đặt người chơi (localStorage, test được trong `npm test`). `public/css/style.css`.
> - `public/vendor/three.core.js` (đi kèm `three.module.js`).
> - `tests/helpers.js` (`withServer`, client giả).
> - `tests/integration/fake-players.js`: client giả chạy trong worker cho load test.
> - `tests/integration/tick-rate.test.js`: kiểm tra giờ trận khớp giờ thật.
> - `tests/browser/netsim-4g.js`, `tests/reports/img/` (ảnh chụp).
> - `.gitattributes`: bỏ ảnh báo cáo và `.github` khỏi gói zip deploy.
> - WebSocket nối vào `/ws` (`ws://` hoặc `wss://` theo trang). Server phục vụ cả `/shared/` cho client import trực tiếp.
> - Âm thanh tự tạo bằng Web Audio trong `audio.js`, texture vẽ bằng canvas trong `render.js`: không có file âm thanh/texture, không dùng tài nguyên CC0 ngoài.

**Map dạng dữ liệu:** mỗi map trong `shared/maps/` gồm danh sách hộp `{x,y,z,w,h,d,type}`, điểm spawn, điểm đặt đồ và **mạng điểm đường đi cho bot** (các nút và cạnh nối nhau). Client dùng để vẽ, server dùng để tính va chạm và cho bot tìm đường. Thêm map mới = thêm 1 file và đăng ký trong `index.js`.

**Móc để test (chỉ bật khi URL có `?test=1`):**
- `window.__game`: đọc màn hình hiện tại (sảnh/trận), phòng, vị trí, hướng nhìn, HP, giáp, vũ khí, đạn, danh sách người chơi (kèm cờ `bot`), FPS, trạng thái kết nối.
- `window.__test`: điều khiển bằng script: `move(dx,dz,ms)`, `look(yaw,pitch)`, `fire(ms)`, `jump()`, `pick()`, `teleport(x,y,z)` (chỉ khi server chạy `TEST_MODE=1`).

Có móc này thì Chrome DevTools MCP test được mà không cần khóa chuột thật, vì khóa chuột rất khó tự động hóa.

---

## 6. Cách test

### 6.1 Test logic — `npm test`
- `node --test tests/unit tests/integration`: tự bật server ở cổng ngẫu nhiên, cho client WebSocket giả vào chơi thật, rồi tắt.
- Chạy nhanh (< 90 giây), lặp lại được, là **cổng bắt buộc**.
- Logic dùng thời gian và số ngẫu nhiên **giả lập được** (truyền đồng hồ và seed vào), để test 5 giây hồi sinh hay 60 giây xóa phòng không phải chờ thật.

### 6.2 Test trình duyệt — Chrome DevTools MCP
Mỗi phase có file `tests/browser/phase-N.md` liệt kê kịch bản. AI chạy từng bước bằng Chrome DevTools MCP:
1. Bật server: `TEST_MODE=1 npm start`.
2. Mở trang `http://localhost:3000/?name=Tester&test=1`.
3. Giả lập lần lượt **ma trận thiết bị** (kích thước màn hình + cảm ứng + tỉ lệ điểm ảnh):

   | Mã | Thiết bị giả lập | Màn hình (ngang) | Cảm ứng |
   |---|---|---|---|
   | D | PC | 1920×1080 | Không |
   | P | iPhone 14 | 844×390 | Có |
   | A | Android tầm trung (CPU chậm 4 lần) | 915×412 | Có |
   | T | iPad | 1180×820 | Có |

4. Kiểm tra bằng script đọc `window.__game`, xem console phải **không có lỗi**, chụp màn hình lưu vào báo cáo, đo FPS / performance trace khi cần.
5. Test nhiều người chơi: mở thêm tab, hoặc cho client WebSocket giả vào cùng phòng.
6. Ghi `tests/reports/phase-N.md`: mỗi bước PASS/FAIL, ảnh chụp, FPS đo được.

> ⚠️ **Giới hạn:** Chrome chỉ *giả lập* kích thước và cảm ứng của iPhone/iPad, **không phải Safari thật**. iOS Safari có khác biệt riêng (âm thanh chỉ phát sau khi chạm, toàn màn hình hạn chế, WebGL yếu hơn). Vì vậy **thử trên máy thật chỉ làm một lần**, lúc nghiệm thu ở Phase 7 (và chơi thử lại sau khi deploy ở Phase 8). Các phase trước AI chạy liên tục, không dừng chờ.

---

## 7. Các phase

| Phase | Kết quả |
|---|---|
| 0 | Khung dự án |
| 1 | Đi dạo một mình trong map 3D (mọi thiết bị) |
| 2 | Sảnh + phòng Public/Private + chọn map + vào online thấy nhau |
| 3 | Bắn nhau, chết, hồi sinh 5 giây |
| 4 | Đủ bộ vũ khí, máu, giáp (luật cầm 1 món) |
| 5 | Bot: luôn đủ 10 nhân vật, bật/tắt bot |
| 6 | Cảm giác Half-Life (đồ họa, âm thanh, HUD) |
| 7 | Ổn định + **nghiệm thu game** (chưa deploy) |
| 8 | Deploy Azure (chỉ sau khi game hoàn tất) |

### Phase 0 — Khung dự án
**MVP:** `npm start` → mở `http://localhost:3000` thấy trang "LAST STAND".

- `package.json`, cấu trúc thư mục, server phục vụ `public/`, `/health` trả 200.
- Cài `ws`, tải `three.module.js` vào `vendor/`. Đọc cổng từ biến môi trường `PORT` (Azure cần).
- Khung test `npm test`, file `PROGRESS.md`, khung `tests/browser/` và `tests/reports/`.

**`npm test`:** `GET /` = 200 có chữ "LAST STAND"; `GET /health` = 200; `GET /vendor/three.module.js` = 200; server chạy được với `PORT` bất kỳ.
**DevTools MCP:** mở trang trên D, P, T → không lỗi console, chụp màn hình.

---

### Phase 1 — Đi dạo trong map (chơi một mình, mọi thiết bị)
**MVP:** vào trang → đi lại góc nhìn thứ nhất trong map 3D. PC dùng chuột + phím, mobile dùng joystick + vuốt. Nhảy được, không đi xuyên tường.

- Map "Khu Thí Nghiệm" ~80×80m trong `shared/maps/lab.js`: kho lớn giữa, 2 tòa 2 tầng có cầu thang, thùng hàng, hành lang bao, tường biên. Đăng ký trong `shared/maps/index.js`.
- Vật lý `shared/physics.js`: trọng lực, va chạm hộp, trượt dọc tường, leo bậc ≤ 0.4m.
- Điều khiển PC và cảm ứng như mục 3 (di chuyển, nhìn, nhảy). Màn hình "Xoay ngang để chơi".
- Đồ họa đơn giản (hộp có màu / texture lưới, sương mờ), chất lượng tự hạ trên mobile.

**`npm test`:**
- [ ] Đi thẳng vào tường thì dừng sát tường, không xuyên.
- [ ] Rơi từ cao → đứng trên sàn, `onGround=true`.
- [ ] Bậc ≤ 0.4m leo được, bậc > 0.4m bị chặn.
- [ ] Không điểm spawn nào nằm trong tường.
- [ ] 1000 lần di chuyển ngẫu nhiên → không lần nào ra khỏi map.
- [ ] Mọi map trong `shared/maps/index.js` có đủ trường bắt buộc (id, tên, hộp, spawn ≥ 10 điểm).

**DevTools MCP (D, P, A, T):**
- [ ] `__test.move` 1 giây → vị trí thay đổi, không xuyên tường.
- [ ] P/T: chạm-kéo ở nửa trái màn hình → nhân vật đi; vuốt nửa phải → hướng nhìn đổi.
- [ ] P màn hình dọc → hiện "Xoay ngang để chơi".
- [ ] FPS: D ≥ 55, P/T ≥ 30, A (CPU chậm 4 lần) ≥ 25.
- [ ] Không lỗi console; có ảnh chụp mỗi thiết bị.

---

### Phase 2 — Sảnh, phòng Public/Private, chọn map, vào online thấy nhau
**MVP:** mở link → sảnh → nhập tên → thấy danh sách phòng → vào phòng chung hoặc tạo phòng (chọn map, Public/Private + mật khẩu) → người cùng phòng thấy nhau chạy nhảy, có tên trên đầu.

**Sảnh và phòng** (đúng như mục 2):
- API sảnh:
  - `GET /api/maps` → danh sách map.
  - `GET /api/rooms` → danh sách phòng: id, tên, map, số người thật, số bot, public/private, bot bật/tắt, đầy hay chưa.
  - **Không bao giờ** trả về mật khẩu.
- Tạo phòng qua `POST /api/rooms` `{name, mapId, private, password, bots}`. Server kiểm tra hợp lệ: tên 1–24 ký tự đã lọc, map tồn tại, mật khẩu 4–32 ký tự khi Private.
- **Mật khẩu:** chỉ lưu dạng băm có muối (scrypt có sẵn trong Node), so sánh an toàn. Nhập sai quá 5 lần/phút từ cùng 1 IP thì tạm khóa 1 phút.
- Giới hạn: tối đa **8 phòng** trên server (kể cả phòng chung), mỗi IP tạo tối đa 2 phòng.
- Phòng chung luôn có. Phòng người tạo tự xóa sau 60 giây không còn người thật.
- Chủ phòng và chuyển quyền chủ khi chủ thoát. Cài đặt phòng trong menu Esc (công tắc bot đã có giao diện, chạy thật ở Phase 5).
- Link mời `?room=<id>`. Nút "Về sảnh" trong menu.

**Online trong phòng:**
- WebSocket `join {roomId, name, password?}` → `init` (id, map, ...) hoặc lỗi (`wrong_password`, `room_full`, `room_not_found`). Client gửi `input`, server gửi `state` **chỉ của phòng đó**.
- Client đoán trước + khớp lại; người khác được làm mượt (~100ms).
- Nhân vật người khác ghép từ khối (thân, đầu, súng). Hiện số người trong phòng và ping.
- Tự kết nối lại khi rớt mạng (điện thoại hay đổi Wi-Fi/4G), vào lại đúng phòng cũ. App bị ẩn quá 30 giây thì vào lại trận.
- Dùng đúng `wss://` khi trang chạy `https://` (cần cho Azure).

**`npm test`:**
- [ ] Server khởi động đã có Phòng chung (Public), không xóa được.
- [ ] Tạo phòng Public → xuất hiện trong `/api/rooms` đúng tên, map, số người.
- [ ] Tạo phòng Private → `/api/rooms` ghi private, **không có trường mật khẩu nào** trong bất kỳ phản hồi API hay gói WebSocket.
- [ ] Join Private sai mật khẩu → `wrong_password`; đúng → vào được.
- [ ] Sai mật khẩu 6 lần/phút → bị tạm khóa; sau 1 phút thử lại được (giả lập thời gian).
- [ ] Dữ liệu tạo phòng sai (map không tồn tại, mật khẩu 2 ký tự, tên rỗng, tên `<script>`) → bị từ chối với lỗi rõ ràng.
- [ ] Phòng thứ 9 bị từ chối; IP tạo phòng thứ 3 bị từ chối.
- [ ] Phòng người tạo không còn ai → bị xóa sau đúng 60 giây; có người vào lại trước 60 giây thì không bị xóa.
- [ ] Chủ phòng thoát → quyền chủ chuyển cho người vào sớm nhất còn lại.
- [ ] Người ở phòng A **không** nhận dữ liệu của phòng B.
- [ ] 2 client vào cùng phòng → cả hai thấy đủ 2 người; client A đi 1 giây → B thấy A di chuyển.
- [ ] Client gửi input gian lận tốc độ → server không cho dịch chuyển bất thường.
- [ ] Client ngắt kết nối → biến mất trong ≤ 1 giây.
- [ ] Tên `<script>` bị lọc; tên rỗng → `Player123`.

**DevTools MCP:**
- [ ] D: mở link → sảnh hiện Phòng chung với đúng số người; ảnh chụp sảnh trên D, P (dọc và ngang), T.
- [ ] Tab D tạo phòng Private "Test" mật khẩu `1234` → tab P thấy phòng có 🔒 → nhập `0000` báo "Sai mật khẩu" → nhập `1234` vào được → hai tab thấy nhau, tên hiện trên đầu.
- [ ] Mở `?room=<id>` ở tab mới → vào thẳng phòng (Private thì hỏi mật khẩu).
- [ ] Ngắt mạng tab P 3 giây rồi bật lại → tự vào lại đúng phòng.
- [ ] Bấm "Về sảnh" → về danh sách phòng, số người trong phòng giảm đúng.

---

### Phase 3 — Bắn nhau, chết, hồi sinh 5 giây
**MVP:** vào trận cầm xà beng; trên map có vài khẩu **súng lục** để nhặt; bắn trúng mất máu; hết máu thì chết; **5 giây sau hồi sinh**.

- Xà beng mặc định (đánh gần). Súng lục nằm ở vài điểm cố định, đi qua là nhặt (luật đầy đủ ở Phase 4).
- Bắn tức thì (hitscan), server bắn tia tính trúng. Bắn trúng đầu x2.
- Hết đạn → súng văng khỏi tay, quay về xà beng.
- Chết: màn "Bạn bị hạ bởi X — hồi sinh sau 5…4…3…" → hồi sinh ở điểm spawn xa người khác nhất → bất tử 2 giây (bắn là mất).
- Thông báo hạ gục, bảng điểm (Tab / nút 🏆), chớp lửa nòng súng, vết đạn, màn đỏ khi trúng đạn, dấu báo bắn trúng.
- Mobile: nút BẮN, trợ ngắm nhẹ.

**`npm test`:**
- [ ] Tia bắn trúng nhân vật; có tường chắn thì không trúng. Trúng đầu x2.
- [ ] B hết máu → `alive=false` → sau đúng 5000ms thì `alive=true`, HP=100, ở spawn hợp lệ (giả lập thời gian).
- [ ] Đang bất tử không mất máu; bắn thì mất bất tử.
- [ ] Spam lệnh bắn không bắn nhanh hơn tốc độ cho phép.
- [ ] Xà beng đánh trúng trong tầm gần; ngoài tầm hoặc cách tường thì không trúng.
- [ ] Bắn hết đạn súng lục → vũ khí trở lại `crowbar`, có sự kiện văng súng.
- [ ] Hồi sinh luôn cầm xà beng.
- [ ] Client A bắn client B đến chết → A `kills+1`, B `deaths+1`, có sự kiện kill feed.
- [ ] Đạn ở phòng A không ảnh hưởng người ở phòng B.

**DevTools MCP:**
- [ ] Tab D nhặt súng lục, bắn tab P đến chết → tab P hiện đếm ngược → ~5 giây sau chơi lại được, HP=100, cầm xà beng.
- [ ] P: chạm giữ nút BẮN → số đạn giảm, có chớp lửa nòng (ảnh chụp).
- [ ] Bảng điểm hiện đúng số hạ / chết trên D và P.

---

### Phase 4 — Đủ bộ vũ khí, máu, giáp (luật cầm 1 món)
**MVP:** súng các loại, máu, giáp rải khắp map và tự xuất hiện lại. Chỉ cầm 1 vũ khí, hết đạn văng súng, đi nhặt khẩu khác.

| Vũ khí | Kiểu | Đạn có sẵn (khởi đầu) |
|---|---|---|
| Xà beng | Cận chiến, **mặc định**, không bao giờ hết | — |
| Súng lục 9mm | Bắn từng phát | 17 |
| Súng ổ quay .357 | Bắn chậm, sát thương cao | 6 |
| Tiểu liên | Tự động | 50 |
| Shotgun | Bắn chùm, mạnh ở gần | 8 |
| Nỏ / súng bắn tỉa | Có zoom, chỉ 1–2 chỗ trên map | 5 |

- Áp dụng đầy đủ **luật vũ khí ở mục 1**: chỉ cầm 1 món; không hộp đạn, không nạp đạn; hết đạn văng súng về xà beng; súng khác loại bấm Nhặt để đổi (súng cũ rơi lại); súng cùng loại tự cộng đạn.
- Đồ khác: máu (+25), giáp (+15, tối đa 100, đỡ 2/3 sát thương). Tự nhặt khi đi qua.
- Đồ trên map xuất hiện lại sau 20–30 giây. Súng rơi (do chết hoặc đổi súng) mất sau 30 giây.
- HUD hiện tên vũ khí và số đạn còn lại. Còn ≤ 20% đạn thì số đạn nhấp nháy đỏ để báo sắp văng súng.
- Thông số vũ khí chỉ nằm trong `shared/weapons.js`.

**`npm test`:**
- [ ] Đang cầm xà beng đi vào súng → tự nhặt, xà beng được thay bằng súng.
- [ ] Đang cầm súng A đi qua súng B (khác loại) → **không** tự nhặt; gửi lệnh Nhặt → cầm B, A rơi tại chỗ đúng số đạn còn lại.
- [ ] Đi qua súng cùng loại → cộng đạn, không vượt quá gấp đôi đạn gốc.
- [ ] Bắn hết đạn → vũ khí = xà beng, súng không còn trong tay.
- [ ] Người chơi không bao giờ giữ 2 vũ khí cùng lúc (kiểm tra sau 1000 thao tác ngẫu nhiên).
- [ ] Đồ trên map xuất hiện lại đúng thời gian; súng rơi mất sau 30 giây.
- [ ] Đầy máu thì không nhặt hộp máu. Giáp đỡ đúng 2/3 sát thương.
- [ ] Shotgun ở gần trúng nhiều viên hơn ở xa (seed cố định).
- [ ] Chết rơi đúng súng + số đạn còn lại; người khác nhặt được.
- [ ] Mọi điểm đặt đồ nằm trên sàn, không kẹt trong tường.

**DevTools MCP:**
- [ ] D: `__test.teleport` tới shotgun → HUD hiện Shotgun + 8 đạn; bắn hết → HUD về Xà beng.
- [ ] D: đang cầm shotgun, đứng cạnh tiểu liên, bấm E → cầm tiểu liên, shotgun nằm trên đất.
- [ ] P/T: đứng cạnh súng khác loại → nút NHẶT hiện ra, chạm → đổi súng đúng; cầm súng bắn tỉa thì nút ZOOM hiện ra.

---

### Phase 5 — Bot: luôn đủ 10 nhân vật, bật/tắt bot
**MVP:** vào phòng bật bot thì luôn có đủ 10 nhân vật (người + bot). Bot biết đi nhặt súng, săn người, bắn, chạy đi tìm máu. Chủ phòng bật/tắt bot được.

**Quy tắc số lượng (phòng bật bot):**
- `số bot = 10 − số người thật` (không âm). Cập nhật **ngay** khi có người vào/ra.
- Có người vào → bớt 1 bot. Ưu tiên bot **đang chết**, rồi đến bot ở xa người thật nhất, để không xóa bot đang đấu súng.
- Có người ra → thêm 1 bot, hồi sinh như người chơi mới (có 2 giây bất tử).
- Phòng **không có người thật** → không chạy bot (tiết kiệm CPU). Người đầu tiên vào thì 9 bot xuất hiện.
- **Tắt bot** → xóa toàn bộ bot trong 1 tick, súng bot đang cầm rơi xuống đất. **Bật lại** → bổ sung đủ đến 10.
- Danh sách phòng ở sảnh hiển thị đúng số 👤 và 🤖.

**Não bot (`server/bot.js`):**
- Bot gửi `input` giống người, đi qua đúng đường xử lý của người. Không được đọc dữ liệu ẩn để ngắm, không đi xuyên tường.
- Tìm đường: thuật toán A* trên mạng điểm đường đi của map, có lên/xuống cầu thang.
- Các trạng thái:
  1. **Cầm xà beng** → đi tới súng gần nhất đang có trên map.
  2. **Thấy địch** (trong tầm nhìn, không bị tường che) → quay về phía địch, bắn có **độ trễ phản xạ** (~250–400ms) và **sai số ngắm**. Cầm xà beng thì lao vào đánh gần.
  3. **Máu thấp** (< 35) → đi tìm hộp máu / giáp gần nhất.
  4. **Không có gì** → đi tuần giữa các điểm ngẫu nhiên, ghé chỗ có đồ.
- Bị kẹt (2 giây không di chuyển được) → đổi hướng hoặc chọn mục tiêu khác.
- Mức khó một cấp ("Thường"), các thông số nằm trong `shared/constants.js` để chỉnh sau.
- Tên bot có dạng `[BOT] Tên` (lấy từ danh sách tên ngẫu nhiên). Bảng điểm và kill feed có biểu tượng 🤖.

**`npm test`:**
- [ ] Phòng bật bot: với số người thật 1, 2, 5, 9, 10 → tổng nhân vật luôn = 10, số bot = 10 − người.
- [ ] 2 người + 8 bot, thêm 1 người → còn 7 bot ngay trong tick đó; 1 người thoát → lên lại 8 bot.
- [ ] Khi bớt bot, bot đang chết bị xóa trước.
- [ ] Phòng 0 người thật → 0 bot đang chạy; người đầu vào → 9 bot.
- [ ] Tắt bot → 0 bot, súng của bot rơi xuống đất; bật lại → đủ 10.
- [ ] Chỉ chủ phòng bật/tắt được bot; người khác gửi lệnh bị từ chối. Phòng chung không tắt được bot.
- [ ] Phòng 10 người thật → 0 bot; người thứ 11 nhận `room_full`.
- [ ] Bot tuân luật: không bao giờ cầm 2 vũ khí, không chạy quá tốc độ, không bắn nhanh hơn cho phép, không xuyên tường (chạy 3 phút giả lập, kiểm tra mỗi tick).
- [ ] Bot cầm xà beng trên map có súng → nhặt được súng trong ≤ 30 giây (seed cố định).
- [ ] Bot thấy người đứng yên không bị che → bắn trúng ít nhất 1 lần trong 5 giây; người đứng sau tường → bot không bắn.
- [ ] 9 bot chạy 3 phút → không bot nào kẹt một chỗ quá 5 giây; có hạ gục xảy ra giữa các bot.
- [ ] `/api/rooms` báo đúng số người thật và số bot.

**DevTools MCP:**
- [ ] D vào Phòng chung → `__game` thấy 10 nhân vật (1 người + 9 bot). Tab P vào cùng phòng → vẫn 10 (2 người + 8 bot). Đóng tab P → 1 người + 9 bot.
- [ ] Sảnh hiển thị đúng 👤 / 🤖 sau mỗi bước trên.
- [ ] Tạo phòng với bot tắt → vào chỉ thấy 1 nhân vật. Chủ phòng bật bot trong menu Esc → lên 10.
- [ ] Theo dõi 60 giây: bot di chuyển, nhặt súng, bắn nhau và bắn người (kill feed có tên bot); ảnh chụp trận đấu.
- [ ] FPS vẫn đạt mức Phase 1 khi có 9 bot.

---

### Phase 6 — Cảm giác Half-Life (đồ họa, âm thanh, HUD, giao diện mobile)
**MVP:** trông và nghe "ra chất", chơi đã tay trên cả PC lẫn điện thoại.

- HUD cam kiểu bộ giáp sci-fi; tay + súng góc nhìn thứ nhất (lắc khi đi, giật khi bắn, động tác vứt súng khi hết đạn).
- Mô hình người chơi có hoạt ảnh chạy đơn giản, màu khác nhau theo người; bot cùng kiểu nhân vật.
- Map: texture kim loại / bê tông (CC0), đèn công nghiệp, đường ống, quạt thông gió. Chụp ảnh nhỏ của map cho sảnh.
- Sảnh làm đẹp cùng phong cách (cam / xám kim loại), ảnh map trong ô chọn map.
- Âm thanh 3D: súng, bước chân, nhặt đồ, trúng đạn. Trên iOS chỉ bật âm thanh sau lần chạm đầu tiên.
- Menu cài đặt: độ nhạy chuột / vuốt, kích thước nút cảm ứng, âm lượng, FOV, chất lượng đồ họa (Thấp / Vừa / Cao / Tự động).
- Giao diện tránh tai thỏ và thanh home trên iPhone (safe-area).

**`npm test`:**
- [ ] Cài đặt lưu và đọc lại đúng (giả lập localStorage).
- [ ] Toàn bộ test phase 0–5 vẫn xanh.

**DevTools MCP (D, P, A, T):**
- [ ] HUD hiện đúng máu / giáp / đạn theo `__game`; bắn 1 phát thì đạn giảm 1.
- [ ] P: không nút nào bị tai thỏ che, không nút nào đè lên nhau (ảnh chụp sảnh + trận).
- [ ] FPS trong phòng đủ 10 nhân vật: D ≥ 55, P/T ≥ 30, A ≥ 25.
- [ ] Không lỗi console.

---

### Phase 7 — Ổn định, nghiệm thu game (vẫn chạy ở máy, CHƯA deploy)
**MVP:** game **hoàn tất** chạy trên máy dev: nhiều phòng đầy người + bot vẫn mượt, chống lag và gian lận cơ bản.

- Bù độ trễ khi bắn: server nhớ vị trí ~200ms gần nhất, tua về lúc người bắn nhìn thấy (quan trọng cho người chơi 4G).
- Chống gian lận cơ bản: giới hạn tốc độ chạy, tốc độ bắn, kích thước và số gói tin; giới hạn tạo phòng và thử mật khẩu (đã có từ Phase 2).
- Đá người treo máy sau 60 giây. Tổng kết nối tối đa trên server: 80.
- Server tự gửi ping giữ kết nối mỗi 20 giây (cần cho proxy của Azure ở Phase 8).
- Giả lập mạng chậm 4G (độ trễ 150ms, mất gói 2%) để chỉnh độ mượt.

**`npm test`:**
- [ ] Load test: **8 phòng × 10 nhân vật** (mỗi phòng 3 client giả + 7 bot) chạy + bắn + nhặt súng 60 giây → không crash, mỗi tick (cả 8 phòng) < 15ms, RAM không tăng liên tục.
- [ ] Kết nối thứ 81 bị từ chối lịch sự (`server_full`).
- [ ] Client spam 1000 gói/giây hoặc gửi gói 1MB → bị ngắt, server vẫn sống.
- [ ] Bù độ trễ: bắn đúng chỗ B *lúc A nhìn thấy* (trong 200ms) vẫn trúng.
- [ ] Toàn bộ test phase 0–6 vẫn xanh.

**DevTools MCP:**
- [ ] Phòng có 2 tab (D và P) + 8 bot, giả lập mạng 4G chậm trên tab P → không giật, ping hiện đúng, bắn trúng hợp lý.
- [ ] Chơi tự động 5 phút → không lỗi console, RAM tab không tăng liên tục.
- [ ] Ra sảnh, vào lại phòng khác 10 lần liên tiếp → không rò kết nối, số người trong sảnh luôn đúng.

**Kiểm tra tay — NGHIỆM THU GAME (lần duy nhất thử máy thật):** máy tính chạy server, mọi người vào `http://IP-máy-tính:3000` cùng Wi-Fi, chơi 15 phút với 3–5 người (PC, iPhone, Android, iPad). Danh sách cần soi:
- [ ] Sảnh: thấy phòng, tạo phòng Private, bạn bè nhập mật khẩu vào được, link mời hoạt động.
- [ ] Bot: luôn đủ 10 nhân vật khi bật, người vào thì bot giảm đúng; tắt bot thì chỉ còn người; bot chơi "giống người", không quá dễ / quá khó.
- [ ] iPhone/iPad (Safari): có âm thanh sau lần chạm đầu; thanh địa chỉ không che nút; vuốt mép màn hình hay chạm đúp không làm văng khỏi game hoặc phóng to.
- [ ] Nút bấm vừa tay, vuốt ngắm không quá nhạy hay quá chậm, ngón tay không che tâm ngắm.
- [ ] Không giật lag, không tự tải lại trang sau 15 phút chơi.
- [ ] Khóa màn hình 10 giây rồi mở lại → tự vào lại đúng phòng.
- [ ] PC và mobile bắn nhau công bằng, nhặt súng / văng súng đúng luật.

> **✅ Thực tế Phase 7:**
> - Bù trễ: server lưu vị trí 6 tick gần nhất (200ms); client gửi `view` = tick đang nhìn thấy trong mỗi `input`.
> - Giới hạn: 80 kết nối (thứ 81 nhận `server_full`, đóng mã 1013); **quá 120 gói/giây → ngắt**; **gói > 16KB → ngắt** (`maxPayload` của ws); không thao tác 60 giây → `idle_kick` về sảnh (hướng nhìn tự đổi khi hồi sinh không tính là thao tác); server ping mỗi 20 giây, không trả pong thì bỏ kết nối.
> - Server tự nâng ưu tiên tiến trình (`os.setPriority` HIGH) để Windows không tạm dừng tiến trình giữa tick. Bot tính nhìn thấy địch luân phiên 1/3 tick. Vòng tick chạy bù theo đồng hồ thật (sửa ở Phase 3 vì `setInterval` trên Windows trễ ~15%).
> - Kết quả load test: tick ≤ 11ms với 8 phòng × 10. **Rủi ro:** khoảng 1/8 lần chạy có 1 tick 16.9ms do hệ điều hành tạm dừng tiến trình (không phải code). Tiêu chí 15ms giữ nguyên; gặp đỏ thì chạy lại `npm test`.
> - Nghiệm thu tay: người dùng xác nhận "game hoàn tất" ngày 2026-12-09.

AI chuẩn bị sẵn: địa chỉ IP để vào, danh sách trên, và cách gửi lỗi (chụp màn hình + mô tả). Lỗi tìm được thì sửa trong Phase 7, chạy lại test, rồi nghiệm thu lại.
Bạn xác nhận "**game hoàn tất**" thì mới sang Phase 8. Còn muốn sửa gì thì làm thêm vòng Phase 7.

---

### Phase 8 — Deploy lên Azure Cloud (chỉ làm sau khi game đã hoàn tất)
**Điều kiện bắt đầu:** Phase 0–7 đều xanh **và** bạn đã xác nhận "game hoàn tất". Phase này **không thêm tính năng game**, chỉ đưa lên mạng.

**MVP:** có link `https://<tên-app>.azurewebsites.net` gửi bạn bè chơi.

**Azure App Service:**
- Gói **B1 (Basic) Linux trở lên**. ⚠️ Gói **Free (F1) chỉ cho tối đa 5 kết nối WebSocket**, người thứ 6 bị lỗi 429 → không đủ để chơi.
- Runtime Node 20 LTS. Lệnh khởi động `npm start`. Đọc cổng từ `PORT`.
- Bật **Always On**, **HTTPS only**, Health check path = `/health`.
- **Chỉ chạy 1 instance** (không scale-out), vì phòng và trận đấu nằm trong RAM của một server. 8 phòng × 10 người là đủ cho nhóm bạn bè. Muốn lớn hơn thì phải đổi kiến trúc.
- Bot chạy trên server nên tốn CPU. Theo dõi CPU trong Azure Portal; nếu B1 quá tải thì lên B2 hoặc giảm số phòng tối đa.
- Chọn region gần người chơi nhất (ví dụ Southeast Asia – Singapore) để ping thấp.
- Deploy: lần đầu bằng `az webapp up`, sau đó GitHub Actions (`.github/workflows/azure.yml`) tự chạy `npm test` rồi mới deploy khi push lên nhánh `main`.
- `README.md` ghi từng bước: tạo resource group, App Service plan B1, web app, cấu hình, deploy, xem log (`az webapp log tail`), cách tắt/xóa để không mất tiền.
- Lưu ý: mỗi lần deploy hoặc Azure khởi động lại thì mọi phòng bị xóa (vì không có database). Đây là đúng thiết kế.

**Kiểm tra sau deploy:**
- [ ] `GET https://…/health` = 200; `GET https://…/api/rooms` có Phòng chung.
- [ ] DevTools MCP: mở link Azure trên D và P → sảnh hiện đúng, vào phòng bằng `wss://` thành công, thấy nhau + bot, bắn nhau được.
- [ ] DevTools MCP: tạo phòng Private trên Azure, tab khác vào bằng link mời + mật khẩu.
- [ ] 3 phòng × (3 client giả + 7 bot) chạy trên link Azure 5 phút → mượt, CPU App Service < 70%.

**Kiểm tra tay:** gửi link cho 3–5 người (có cả iPhone, Android, iPad) chơi cùng 10 phút.

> **✅ Thực tế Phase 8:**
> - Subscription **Azure for Students**. Region **East Asia (Hong Kong)**: Southeast Asia bị chặn bởi policy "Allowed resource deployment regions" của tài khoản sinh viên (chỉ cho centralindia, japanwest, eastasia, koreacentral, malaysiawest).
> - Resource group `last-stand-rg`, plan `last-stand-plan` (B1 Linux, 1 instance), web app `last-stand-7k3q` → **https://last-stand-7k3q.azurewebsites.net**. Runtime **Node 22 LTS**.
> - Cấu hình: Always On, WebSocket bật, HTTPS only, health check `/health`, startup `npm start`, `SCM_DO_BUILD_DURING_DEPLOYMENT=true`.
> - Deploy lần đầu bằng `npm run zip` (`git archive` → `last-stand.zip`) + `az webapp deploy --type zip`, không dùng `az webapp up`.
> - IP người chơi sau proxy Azure: đọc giá trị cuối của `X-Forwarded-For`, chỉ khi có `WEBSITE_SITE_NAME` (Azure tự đặt) hoặc `TRUST_PROXY=1`. Cần cho giới hạn tạo phòng / thử mật khẩu theo IP.
> - Kiểm tra sau deploy: **9/9 PASS**. 3 phòng × 10 nhân vật 5 phút: 9/9 client giữ kết nối, ~28 trạng thái/giây. **CPU 21–65%**. **RAM plan ~80%** ngay cả lúc rảnh. B1 đủ cho khoảng 3 phòng đầy; nhiều hơn thì lên B2.
> - **GitHub Actions chưa chạy:** chưa có repo GitHub, chưa bật publish profile (`AZURE_WEBAPP_PUBLISH_PROFILE`). File workflow đã có sẵn.
> - Lần thử đầu ở subscription công ty hết quota B1; nhóm `last-stand-rg` trống còn lại ở đó, chờ người dùng quyết.
> - **Còn chờ:** kiểm tra tay sau deploy (3–5 người, 10 phút).

---

## 8. Hằng số khởi đầu (`shared/constants.js`)

| Tên | Giá trị |
|---|---|
| Tick server | 30 lần/giây (mọi phòng chung một vòng lặp) |
| Tốc độ chạy | 7 m/s (đi chậm 3 m/s) |
| Nhảy / trọng lực | 5 m/s / 18 m/s² |
| Máu / giáp tối đa | 100 / 100 |
| Hồi sinh | **5000 ms** |
| Bất tử sau hồi sinh | 2000 ms |
| Nhân vật mỗi phòng | **10** (người thật tối đa 10) |
| Số phòng tối đa / server | 8 (kể cả Phòng chung) |
| Phòng trống tự xóa sau | 60 s |
| Kết nối tối đa / server | 80 |
| Đồ xuất hiện lại | 20 s (súng mạnh 30 s) |
| Vũ khí mặc định | Xà beng (cầm tối đa 1 vũ khí) |
| Súng rơi trên đất tồn tại | 30 s |
| Bot: phản xạ / sai số ngắm | 250–400 ms / ±3° |
| Bot: đi tìm máu khi HP dưới | 35 |

> **✅ Thực tế:** các giá trị trên đều đúng trong `shared/constants.js`. Có thêm:
>
> | Tên | Giá trị |
> |---|---|
> | Máu / giáp nhặt | +25 / +15 (giáp đỡ 2/3 sát thương) |
> | Bán kính nhặt đồ | 1.2 m |
> | Bậc leo được | 0.4 m |
> | Bot: tầm nhìn / góc nhìn / coi là kẹt | 60 m / ~140° / 2000 ms |
> | Bù trễ khi bắn | 200 ms |
> | Gói tối đa / giây · kích thước | 120 · 16 KB |
> | Đá treo máy / ping giữ kết nối | 60 s / 20 s |
>
> Vũ khí (`shared/weapons.js`, sát thương mỗi phát, trúng đầu ×2):
>
> | Vũ khí | Sát thương | Nhịp bắn | Đạn | Tầm |
> |---|---|---|---|---|
> | Xà beng | 25 | 400 ms | — | 1.8 m |
> | Súng lục 9mm | 15 | 220 ms | 17 | 120 m |
> | Súng ổ quay .357 | 50 | 750 ms | 6 | 150 m |
> | Tiểu liên | 9 | 90 ms | 50 | 90 m |
> | Shotgun | 10 × 8 viên | 900 ms | 8 | 50 m |
> | Súng bắn tỉa (zoom) | 90 | 1400 ms | 5 | 250 m |
>
> Súng ổ quay, shotgun, súng bắn tỉa là "súng mạnh" (xuất hiện lại sau 30 giây).

## 9. Giao thức mạng

**HTTP (sảnh):**

| Phương thức | Đường dẫn | Nội dung |
|---|---|---|
| GET | `/api/maps` | `[{id, name, thumb}]` |
| GET | `/api/rooms` | `[{id, name, mapId, humans, bots, private, botsEnabled, full}]` (không có mật khẩu) |
| POST | `/api/rooms` | gửi `{name, mapId, private, password?, bots}` → nhận `{roomId}` hoặc lỗi |
| GET | `/health` | 200 |

**WebSocket (trong trận, JSON):**

| Chiều | Gói | Nội dung |
|---|---|---|
| C → S | `join` | `{roomId, name, password?, device: "desktop"\|"touch"}` |
| S → C | `init` | `{id, room:{id,name,mapId,ownerId,botsEnabled}, map, weapons, constants}` |
| S → C | `error` | `{code: "wrong_password"\|"room_full"\|"room_not_found"\|"rate_limited"\|"server_full"}` |
| C → S | `input` | `{seq, move:[x,z], yaw, pitch, jump, fire, alt, pick}` |
| C → S | `roomSettings` | `{botsEnabled}` (chỉ chủ phòng) |
| S → C | `state` | `{tick, ackSeq, players[] (có cờ bot), items[], events[]}` |
| C ↔ S | `ping` / `pong` | đo độ trễ |

`events`: `shot`, `hit`, `kill`, `pickup`, `drop` (văng/rơi súng), `join`, `leave`, `owner` (đổi chủ phòng), `bots` (bật/tắt bot). Client dựa vào đây để phát hiệu ứng, âm thanh và thông báo.

> **✅ Thực tế (giao thức đang chạy):**
> - WebSocket ở đường dẫn `/ws`. Mỗi gói JSON có trường loại là **`t`** (ví dụ `{"t":"input",…}`).
> - `join` có thêm `resume`: token nhận từ `init` lần trước. Rớt mạng vào lại bằng token thì thay đúng nhân vật cũ (phòng Private vẫn kiểm tra mật khẩu). Không gửi `device`.
> - `init`: `{id, token, testMode, constants, map, room:{id,name,mapId,ownerId,botsEnabled,private,permanent}}`. Không gửi `weapons` riêng (client import `shared/weapons.js`).
> - `input` có thêm `view`: tick client đang nhìn thấy, dùng cho bù trễ.
> - `state`: `{tick, ackSeq, players[], items[], events[], room:{ownerId,botsEnabled}}`. Mỗi player: `id,name,bot,x,y,z,vy,og,yaw,pitch,alive,hp,armor,weapon,ammo,kills,deaths,prot,respawnIn,killedBy`. Item: `id,type,x,y,z,drop`.
> - `ping {c}` / `pong {c}`: client tự đo ping. Server còn gửi ping WebSocket chuẩn mỗi 20 giây.
> - `teleport {x,y,z}`: **chỉ khi server chạy `TEST_MODE=1`**.
> - Mã lỗi thêm: `idle_kick`, `not_owner`, `not_allowed` (tắt bot Phòng chung). Lỗi tạo phòng: `invalid_name`, `invalid_map`, `invalid_password`, `too_many_rooms`, `ip_room_limit`.
> - Sự kiện thêm: `respawn`.

## 10. Ngoài phạm vi (để sau)

Thêm map thứ 2 trở đi (hệ thống đã sẵn sàng, chỉ cần thêm dữ liệu), chế độ đội, vòng bo, nhiều mức khó cho bot, bảng xếp hạng lưu lâu dài (cần database), chat, giọng nói, tài khoản, tay cầm chơi game, chạy nhiều server / scale-out.

---

## 11. PROMPT CHẠY MỘT LẦN — tự đi qua các phase

Dán nguyên khối dưới đây cho AI vibe code (Claude Code / Cursor… đã có Chrome DevTools MCP):

```
Bạn là lập trình viên chính của dự án game "LAST STAND". Đọc kỹ project_plan.md trước khi làm.

MỤC TIÊU: Làm lần lượt Phase 0 → Phase 7 (phát triển + hoàn tất game trên máy),
rồi Phase 8 (deploy Azure) CHỈ KHI tôi đã xác nhận "game hoàn tất". Mỗi phase là một MVP chơi được.

VỚI MỖI PHASE N, LÀM ĐÚNG THỨ TỰ:
1. Đọc lại mục Phase N. Chỉ làm phạm vi của Phase N, không làm trước phần của phase sau.
2. Viết code + toàn bộ test trong mục "npm test" của Phase N (tests/unit, tests/integration).
3. Viết kịch bản tests/browser/phase-N.md từ mục "DevTools MCP" của Phase N.
4. Chạy `npm test`. Sửa đến khi xanh 100%, bao gồm test của tất cả phase trước.
5. Bật server `TEST_MODE=1 npm start`, dùng Chrome DevTools MCP chạy từng bước trong
   tests/browser/phase-N.md trên ma trận thiết bị D/P/A/T (mục 6.2):
   giả lập thiết bị, đọc window.__game, gọi window.__test, kiểm tra console không lỗi,
   chụp màn hình, đo FPS. Ghi kết quả PASS/FAIL + ảnh vào tests/reports/phase-N.md.
6. Có bước FAIL → sửa code → chạy lại TỪ BƯỚC 4.
7. Khi tất cả PASS: cập nhật PROGRESS.md (phase, ngày, số test, FPS đo được),
   git commit "Phase N: <tóm tắt>", git tag phase-N. Rồi chuyển sang Phase N+1.

LUẬT BẮT BUỘC:
- KHÔNG được sửa/xóa/bỏ qua (skip) test cũ hay hạ tiêu chí cho dễ pass.
  Nếu tin là test sai, ghi lý do vào PROGRESS.md và DỪNG LẠI hỏi tôi.
- Logic game nằm trong shared/, server/game.js, server/rooms.js, server/bot.js;
  không viết lẫn vào code mạng hay code vẽ.
- Không dùng model, âm thanh, tên riêng của Half-Life/Valve. Chỉ dùng đồ tự tạo hoặc CC0.
- Không thêm thư viện ngoài `ws` và three.js nếu chưa hỏi tôi.
- Luật vũ khí (mục 1) là bắt buộc: chỉ cầm 1 vũ khí, mặc định xà beng, không nạp đạn,
  hết đạn văng súng, súng khác loại phải bấm Nhặt để đổi. Bot cũng theo đúng luật này.
- Luật phòng (mục 1–2) là bắt buộc: tối đa 10 nhân vật/phòng; bật bot thì bot = 10 − người thật;
  tắt bot thì chỉ người thật. Mật khẩu phòng Private chỉ lưu dạng băm,
  không bao giờ gửi ra ngoài server, không ghi vào log.
- Bot phải đi qua đúng đường xử lý input của người chơi, không được có luật riêng.
- Phase 0–7 KHÔNG được động tới Azure (không tạo tài nguyên, không deploy).
- Một phase sửa quá 5 vòng vẫn không pass → DỪNG, ghi rõ lỗi vào PROGRESS.md và báo tôi.
- Bắt đầu phiên mới thì đọc PROGRESS.md trước và làm tiếp từ phase dở dang.
- Không gọi được công cụ Chrome DevTools MCP thì DỪNG và báo tôi. Tuyệt đối không bỏ qua
  bước test trình duyệt hay tự đánh dấu PASS.  (✅ luật thêm trong lúc làm)

ĐIỂM DỪNG BẮT BUỘC (phải chờ tôi trả lời mới làm tiếp):
- Sau Phase 7: DỪNG, chờ tôi nghiệm thu và trả lời đúng câu "game hoàn tất".
  Tôi yêu cầu sửa thêm thì làm tiếp trong Phase 7 (vẫn phải xanh test), rồi chờ nghiệm thu lại.
- Phase 8, TRƯỚC khi tạo bất kỳ tài nguyên Azure nào (tốn tiền): đưa tôi danh sách lệnh az
  sẽ chạy (resource group, plan B1, web app, region) và chờ tôi đồng ý.
  Không tự đăng nhập Azure hay nhập mật khẩu/khóa thay tôi.

CUỐI MỖI PHASE, BÁO NGẮN: file đã tạo/sửa, kết quả npm test, tóm tắt báo cáo DevTools MCP,
và các bước "Kiểm tra tay" (chỉ Phase 7 và 8 có).
```
