# LAST STAND

FPS deathmatch chạy trên trình duyệt (PC, điện thoại, iPad), lấy cảm hứng từ các game deathmatch thời xưa. Âm thanh, texture map, xà beng và tay góc nhìn thứ nhất tự tạo bằng code; nhân vật và súng là model CC0 của Quaternius (xem `CREDITS.md`).

## Chạy trên máy

Cần Node.js 22 trở lên.

```bash
npm install
npm start          # http://localhost:3000  (đổi cổng: PORT=8080 npm start)
npm test           # test logic + test mạng (~2 phút, có load test 60 giây)
TEST_MODE=1 npm start   # bật móc test (window.__test.teleport) cho test trình duyệt
```

Tiến độ: xem `PROGRESS.md`. Kế hoạch: `project_plan.md` (v1), `project_plan_v2.md` (v2).

## Phím (PC)

WASD đi · chuột ngắm / bắn · chuột phải zoom · Space nhảy · Ctrl hoặc C ngồi · E nhặt · **giữ `~`** (phím dưới Esc) xem bảng điểm (v4: thay Tab; Tab không làm gì trong trận) · Esc menu.

## Tính năng v2

- **Ngồi** (Ctrl hoặc C, nút NGỒI trên điện thoại): hộp trúng đạn thấp hơn, súng ít giật hơn; nấp sau thùng thấp, chui qua lối thấp. Cài đặt NGỒI: Giữ / Bấm bật-tắt.
- **Cận chiến ngẫu nhiên** mỗi lượt: xà beng hoặc dao (dao đâm sau lưng ×2). Hết đạn thì súng văng ra, về món cận chiến của lượt.
- **Nhân vật 3D có hoạt ảnh** (đứng, đi, chạy, ngồi, bắn, chém, trúng đạn, chết): 5 mẫu, chọn mẫu và màu áo ở sảnh. Cao: mọi nhân vật là model 3D. Vừa: model trong 30 m và trong khung nhìn, xa hơn là hình khối. Thấp: hình khối.
- **Model súng**: bản cầm tay góc nhìn thứ nhất (tay theo màu áo, súng dài có tay trái đỡ nòng), bản nhỏ trên tay người khác và trên đất (xoay, có quầng sáng); khung ống ngắm khi zoom súng bắn tỉa.
- **Hiệu ứng bắn**: chớp lửa, vỏ đạn, khói, tia lửa chỗ đạn trúng (tường kim loại tóe nhiều hơn). Dùng chung một bộ hạt tối đa 200 hạt.
- **Chất lượng** Tự động / Thấp / Vừa / Cao. Tự động: máy cảm ứng hoặc ≤ 4 nhân dùng độ phân giải ×1, tầm nhìn 55 m; model 3D bắt đầu ở mức Cao (máy mạnh) hoặc Vừa (máy yếu); FPS thấp thì hạ model một bậc trước, rồi mới hạ độ phân giải.
- Thiếu hoặc hỏng model thì game vẫn chạy bằng hình khối như v1. Model chỉ để nhìn: hộp trúng đạn và vật lý vẫn do `shared/physics.js` quyết định.

### Tài nguyên

Mọi file trong `public/assets/` là CC0, ghi nguồn trong `CREDITS.md` và `public/assets/manifest.json`. Chuẩn bị lại từ file gốc:

```bash
node scripts/prep-characters.js <thư mục glTF của Ultimate Modular Men Pack>
node scripts/prep-weapons.js <thư mục chứa các file .glb tải từ poly.pizza>
node scripts/glb-info.js public/assets/weapons/pistol-view.glb   # xem số tam giác, texture, dung lượng
```

So tốc độ server giữa hai bản (8 phòng × 10 nhân vật): `node scripts/bench-server.js <thư mục repo> [giây]`.

## Hitbox nới cho cảm ứng (v7)

Phát bắn từ điều khiển cảm ứng gửi `touch: true`; server nới bán kính ngang hộp trúng đạn (thân và đầu) × `TOUCH_HIT_MULT` (1.25, `shared/constants.js`). Chiều cao hộp, dao và bot không đổi.

**Rủi ro đã chấp nhận:** server không kiểm chứng được người chơi có thật dùng cảm ứng. Người chơi máy tính sửa client có thể tự gửi `touch: true` để được hộp lớn hơn. v7 không có cơ chế chống việc này.


## Deploy lên Azure App Service

> ⚠️ **Tốn tiền.** Gói B1 tính tiền theo giờ, kể cả khi không ai chơi. Đừng dùng gói Free (F1): F1 chỉ cho 5 kết nối WebSocket, người thứ 6 bị lỗi 429.
> Không chơi nữa thì **tắt** (mục 6), bỏ hẳn thì **xóa** (mục 7).

Tên dùng trong hướng dẫn:

| | Tên |
|---|---|
| Resource group | `last-stand-rg` |
| App Service plan | `last-stand-plan` (B1, Linux, East Asia – Hong Kong) |
| Web app | `last-stand-7k3q` → `https://last-stand-7k3q.azurewebsites.net` |

Region: tài khoản **Azure for Students** chỉ cho tạo ở centralindia, japanwest, eastasia, koreacentral, malaysiawest (policy "Allowed resource deployment regions"), nên dùng eastasia (gần Việt Nam). Subscription khác thì southeastasia (Singapore) cũng được.

Cần [Azure CLI](https://learn.microsoft.com/cli/azure/install-azure-cli). Đăng nhập trước: `az login`.
Lệnh viết cho bash. Trong PowerShell, thay `\` cuối dòng bằng dấu `` ` ``.

### 1. Tạo resource group, plan B1 Linux, web app Node 22

```bash
az group create --name last-stand-rg --location eastasia

az appservice plan create --resource-group last-stand-rg --name last-stand-plan \
  --is-linux --sku B1 --location eastasia --number-of-workers 1

az webapp create --resource-group last-stand-rg --plan last-stand-plan \
  --name last-stand-7k3q --runtime "NODE:22-lts"
```

### 2. Cấu hình

```bash
# Always On (không ngủ khi vắng người), bật WebSocket, lệnh khởi động
az webapp config set --resource-group last-stand-rg --name last-stand-7k3q \
  --always-on true --web-sockets-enabled true --startup-file "npm start"

# Health check: Azure gọi /health để biết server còn sống
az webapp config set --resource-group last-stand-rg --name last-stand-7k3q \
  --generic-configurations '{"healthCheckPath": "/health"}'

# Chỉ cho HTTPS (http tự chuyển sang https, WebSocket chạy wss://)
az webapp update --resource-group last-stand-rg --name last-stand-7k3q --https-only true

# Azure tự chạy npm install khi nhận file zip
az webapp config appsettings set --resource-group last-stand-rg --name last-stand-7k3q \
  --settings SCM_DO_BUILD_DURING_DEPLOYMENT=true

# Chỉ 1 instance: phòng và trận đấu nằm trong RAM của MỘT server, không được scale-out
az appservice plan update --resource-group last-stand-rg --name last-stand-plan --number-of-workers 1
```

Không cần đặt `PORT`: Azure tự đặt, server đọc `process.env.PORT`.
Server tự nhận ra đang chạy sau proxy Azure (biến `WEBSITE_SITE_NAME` do Azure đặt). Khi đó nó lấy IP người chơi từ `X-Forwarded-For` để giới hạn tạo phòng / thử mật khẩu theo từng người. Chạy sau proxy khác thì đặt `TRUST_PROXY=1`.

### 3. Deploy lần đầu (file zip)

Tạo file zip từ commit hiện tại. Zip không có `node_modules`, `.git`, ảnh báo cáo test; Azure tự cài `node_modules`:

```bash
npm run zip        # = git archive → last-stand.zip (chỉ gồm file đã commit)
az webapp deploy --resource-group last-stand-rg --name last-stand-7k3q \
  --src-path last-stand.zip --type zip
```

Kiểm tra:
- `https://last-stand-7k3q.azurewebsites.net/health` trả `ok`;
- `/api/rooms` có "Phòng chung".

### 4. GitHub Actions (tự deploy khi push lên `main`)

`.github/workflows/azure.yml`: push lên `main` → `npm ci` → `npm test` → test xanh mới deploy. Cần secret chứa publish profile.

```bash
# Web app mới tạo thường tắt đăng nhập kiểu publish profile → bật lên
az resource update --resource-group last-stand-rg --namespace Microsoft.Web \
  --resource-type basicPublishingCredentialsPolicies --parent sites/last-stand-7k3q \
  --name scm --set properties.allow=true

# Lấy publish profile (XML, là mật khẩu deploy: không commit, không gửi ai)
az webapp deployment list-publishing-profiles --resource-group last-stand-rg \
  --name last-stand-7k3q --xml > publish-profile.xml
```

Trên GitHub: repo → **Settings → Secrets and variables → Actions → New repository secret**.
- Tên: `AZURE_WEBAPP_PUBLISH_PROFILE`
- Giá trị: toàn bộ nội dung `publish-profile.xml`

Dán xong thì xóa file `publish-profile.xml` trên máy.

### 5. Xem log

```bash
az webapp log config --resource-group last-stand-rg --name last-stand-7k3q \
  --docker-container-logging filesystem
az webapp log tail --resource-group last-stand-rg --name last-stand-7k3q
```

CPU/RAM: Azure Portal → web app → **Metrics**. Bot chạy trên server nên tốn CPU. CPU thường xuyên > 70% thì lên B2 hoặc giảm số phòng tối đa (`MAX_ROOMS` trong `shared/constants.js`).

### 6. Tắt / bật lại

```bash
az webapp stop  --resource-group last-stand-rg --name last-stand-7k3q
az webapp start --resource-group last-stand-rg --name last-stand-7k3q
```

⚠️ `stop` chỉ làm web app ngừng chạy. **Plan B1 vẫn tính tiền** đến khi bị xóa. Muốn hết tốn tiền hẳn thì xóa (mục 7).

### 7. Xóa toàn bộ (hết tiền)

```bash
az group delete --name last-stand-rg --yes
```

Lệnh này xóa resource group cùng plan và web app bên trong, không lấy lại được. Muốn chơi lại thì làm lại từ mục 1.

### 8. Quay về v1.0 (nếu v2 lỗi nặng trên Azure)

Lịch sử git và tag `v1.0` giữ nguyên, nên chỉ cần deploy lại đúng bản đó:

```bash
git checkout v1.0
npm run zip        # zip của v1.0
az webapp deploy --resource-group last-stand-rg --name last-stand-7k3q \
  --src-path last-stand.zip --type zip
git checkout main  # quay lại nhánh đang làm
```

Kiểm tra `/health` trả `ok`. Mọi phòng bị xóa như mỗi lần deploy. Sửa xong v2 thì deploy lại từ `main` (mục 3).

### 9. Quay về v2.0 (nếu v3 lỗi nặng trên Azure)

Tag `v2.0` giữ nguyên. Deploy lại đúng bản đó:

```bash
git checkout v2.0
npm run zip        # zip của v2.0
az webapp deploy --resource-group last-stand-rg --name last-stand-7k3q \
  --src-path last-stand.zip --type zip
git checkout main  # quay lại nhánh đang làm
```

Kiểm tra `/health` trả `ok`. Mọi phòng bị xóa như mỗi lần deploy; cài đặt người chơi lưu ở trình duyệt (`ls.settings`) vẫn dùng được với v2 (khóa thừa bị bỏ qua). Sửa xong v3 thì deploy lại từ `main` (mục 3).

### 10. Quay về v3.0 (nếu v4 lỗi nặng trên Azure)

Tag `v3.0` giữ nguyên. Deploy lại đúng bản đó:

```bash
git checkout v3.0
npm run zip        # zip của v3.0 (không có file VERSION)
az webapp deploy --resource-group last-stand-rg --name last-stand-7k3q \
  --src-path last-stand.zip --type zip
git checkout main  # quay lại nhánh đang làm
```

Kiểm tra `/health` trả `ok`. Mọi phòng bị xóa như mỗi lần deploy. Bản v3 không có mã phiên bản nên tab đang mở v4 không tự tải lại, người chơi phải tải lại tay. Sửa xong v4 thì deploy lại từ `main` (mục 3). Từ v4, sảnh hiện mã phiên bản ở góc dưới phải và `/health` trả header `X-App-Version`.

### 11. Quay về v4.0 (nếu v5 lỗi nặng trên Azure)

Tag `v4.0` giữ nguyên. Deploy lại đúng bản đó:

```bash
git checkout v4.0
npm run zip        # file VERSION = v4.0
az webapp deploy --resource-group last-stand-rg --name last-stand-7k3q \
  --src-path last-stand.zip --type zip
git checkout main  # quay lại nhánh đang làm
```

Kiểm tra `/health` trả `ok` và header `X-App-Version: v4.0`. Mọi phòng bị xóa như mỗi lần deploy. v4 có tự tải lại khi lệch phiên bản nên tab đang mở v5 tự chuyển về v4. v4 không biết số lượng / cấp độ bot: mọi phòng lại lấp đủ 10 nhân vật bằng bot kiểu cũ.

### 12. Quay về v5.0 (nếu v6 lỗi nặng trên Azure)

Tag `v5.0` giữ nguyên. Deploy lại đúng bản đó:

```bash
git checkout v5.0
npm run zip        # file VERSION = v5.0
az webapp deploy --resource-group last-stand-rg --name last-stand-7k3q \
  --src-path last-stand.zip --type zip
git checkout main  # quay lại nhánh đang làm
```

Kiểm tra `/health` trả `ok` và header `X-App-Version: v5.0`. Mọi phòng bị xóa như mỗi lần deploy. Tab đang mở v6 tự tải lại về v5. v5 không có bắn xuyên và tốc độ theo vũ khí: mọi súng bị vật cản chắn, ai cũng đi 7 m/s.

### 13. Quay về v6.0 (nếu v7 lỗi nặng trên Azure)

Tag `v6.0` giữ nguyên. Deploy lại đúng bản đó:

```bash
git checkout v6.0
npm run zip        # file VERSION = v6.0
az webapp deploy --resource-group last-stand-rg --name last-stand-7k3q \
  --src-path last-stand.zip --type zip
git checkout main  # quay lại nhánh đang làm
```

Kiểm tra `/health` trả `ok` và header `X-App-Version: v6.0`. Mọi phòng bị xóa như mỗi lần deploy. Tab đang mở v7 tự tải lại về v6. v6 không nới hitbox cho cảm ứng, chỉ có 22 súng trên map, tay cầm súng kiểu cũ và có lại thanh chỉnh góc nhìn.

### Lưu ý

- **Mỗi lần deploy hoặc Azure khởi động lại server thì mọi phòng bị xóa** (game không có database, phòng chỉ nằm trong RAM). Người đang chơi tự kết nối lại vào Phòng chung hoặc về sảnh. Đây là đúng thiết kế.
- Nên báo người chơi trước khi deploy (từ v1.0 lên v2 cũng vậy): đang chơi sẽ bị đưa về Phòng chung / sảnh.
- Model 3D (`public/assets/*.glb`) được tải kèm `?v=<mã nội dung>` lấy từ `manifest.json` và được trình duyệt cache 1 năm. Sửa model thì chạy lại `scripts/prep-*.js` để mã đổi; `manifest.json` luôn được hỏi lại server.
- Chỉ chạy 1 instance (8 phòng × 10 người). Muốn nhiều server hơn phải đổi kiến trúc.
