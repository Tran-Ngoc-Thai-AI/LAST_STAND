# CREDITS — nguồn và giấy phép tài nguyên

Mọi file trong `public/assets/` phải có một dòng ở đây và một mục trong `public/assets/manifest.json` (cùng `source`, `license`).
Chỉ dùng CC0 hoặc giấy phép tương đương cho phép dùng thương mại. Không dùng tài nguyên Half-Life / Valve hay tài nguyên rip từ game khác.

Âm thanh (Web Audio trong `public/js/audio.js`) và texture map (vẽ bằng canvas trong `public/js/render.js`) là tự tạo bằng code, không có file ngoài.

| File | Tác giả | Nguồn | Giấy phép |
|---|---|---|---|
| `public/vendor/three.module.js`, `three.core.js`, `addons/**` | three.js authors | https://github.com/mrdoob/three.js (r187) | MIT |
| `public/assets/characters/soldier.glb` (Swat), `scientist.glb` (Spacesuit), `guard.glb` (Suit), `worker.glb` (Worker), `civilian.glb` (Casual_2), `anims.glb` (khung xương + 8 hoạt ảnh của Worker) | Quaternius | Ultimate Modular Men Pack, https://quaternius.com/packs/ultimatemodularcharacters.html (thư mục Google Drive trong nút Download, bản glTF). Đã đổi sang .glb, bỏ hoạt ảnh thừa và UV bằng `scripts/prep-characters.js` | CC0 1.0 |
