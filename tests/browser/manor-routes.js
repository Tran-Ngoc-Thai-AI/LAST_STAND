async () => {
  const s = (ms) => new Promise((r) => setTimeout(r, ms)), key = (t) => dispatchEvent(new KeyboardEvent(t, { code: 'KeyW', bubbles: true }));
  for (const t0 = Date.now(); __game.screen !== 'game' && Date.now() - t0 < 15000;) await s(200);
  await s(500);
  const out = {};
  const to = async (x, z, jump) => {
    let d;
    for (const t = performance.now(); performance.now() - t < 9000;) {
      const p = __game.pos; d = Math.hypot(x - p.x, z - p.z);
      if (d < 0.4) return true;
      __test.look(Math.atan2(-(x - p.x), -(z - p.z)), 0); key('keydown'); if (jump) __test.jump();
      await s(8);
    }
    return false;
  };
  const route = async (name, yEnd, pts, { jump, crouch } = {}) => {
    key('keyup'); __test.crouch(!!crouch); __test.teleport(pts[0][0], 3, pts[0][1]); await s(250);
    let ok = true;
    for (const [x, z] of pts.slice(1)) ok = ok && (await to(x, z, jump));
    key('keyup'); await s(500);
    out[name] = ok && Math.abs(__game.pos.y - yEnd) < 0.1 ? 'PASS' : `FAIL ${JSON.stringify(__game.pos)}`;
  };
  await route('cửa chính', 3, [[0, -5], [0, -11]]);
  await route('cửa sau', 3, [[10, -40], [10, -36]]);
  await route('cửa hông', 3, [[22, -30], [18, -30]]);
  await route('cửa sổ nam', 3, [[12, -5], [12, -10]], { jump: true });
  await route('cửa sổ tây', 3, [[-22, -28], [-18, -28]], { jump: true });
  await route('lỗ chui', 3, [[-22, -14], [-18, -14]], { crouch: true });
  await route('hầm vào nhà', 3, [[0, 18], [0, 8], [0, -19], [8, -19], [8, -28]]);
  await route('ban công', 6, [[-22, -6], [-12, -6], [-8, -6], [-8, -10]]);
  await route('giàn giáo, mái, gác', 6, [[22, -7], [22, -22], [18, -22], [12, -23.5], [12, -14]]);
  await route('cổng chính', 3, [[6, 23], [6, 29]]);
  await route('cổng phụ', 3, [[-18, 23], [-18, 29]]);
  await route('lỗ chui rào', 3, [[18, 23], [18, 28]], { crouch: true });
  await route('hầm ra trại', 3, [[0, 18], [0, 6], [-26, 6], [-26, 42]]);
  await route('đường cao', 3, [[30, 10], [30, 26], [30, 44]]);
  __test.crouch(false);
  return { out, fps: __game.fps, device: __game.device };
}
