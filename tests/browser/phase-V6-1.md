# Phase V6-1 — Kịch bản Chrome DevTools MCP (luật bắn xuyên ở server)

`TEST_MODE=1 node server/index.js`, mở `/?name=<tên>&test=1`. Thiết bị: D (PC 1280×800). Phase này chỉ đổi server nên chỉ chạy D.
Hai tab D: **Bắn** (chủ phòng riêng, tắt bot) và **Bạn** (vào cùng phòng bằng `?room=<id>`). Lấy súng bằng cách `__test.teleport` lên chỗ đặt súng (cầm dao thì tự nhặt).
Đọc máu bằng `__game.players` / `__game.hp`. Chỉ chụp ảnh ở bước FAIL và bước cuối.

| # | Làm | Mong đợi |
|---|---|---|
| V6-1.1 | Bắn: lấy Bắn tỉa ở (20, 3, 21). Bạn đứng (16, 0, 7) sau thùng gỗ lớn (16, 0, 4); Bắn đứng (16, 0, -5) nhìn +Z ngắm thân, bắn 1 phát | Bạn mất đúng `90 × 0.6 = 54` máu (`__game`), sự kiện `hit.pierced = true` |
| V6-1.2 | Bắn: chết / đổi sang Súng trường ở (0, 0, -3), cùng chỗ đứng như 6.1, bắn | Bạn không mất máu |
| V6-1.3 | Bắn: cầm Bắn tỉa, Bạn đứng (20, 0, 34) sau tường hành lang dày 1 m (z = 31), Bắn đứng (20, 0, 27) nhìn +Z, bắn | Bạn không mất máu |
