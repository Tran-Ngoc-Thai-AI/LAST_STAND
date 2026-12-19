async () => {
  const s = (ms) => new Promise((r) => setTimeout(r, ms)), el = document.querySelector('#touch');
  for (const t0 = Date.now(); __game.screen !== 'game' && Date.now() - t0 < 20000;) await s(200);
  await s(500);
  const touch = (node, type, x, y, id) => { const t = new Touch({ identifier: id, target: node, clientX: x, clientY: y }); node.dispatchEvent(new TouchEvent(type, { bubbles: true, cancelable: true, changedTouches: [t], touches: type === 'touchend' ? [] : [t] })); };
  const out = {}, jx = innerWidth * 0.2, jy = innerHeight * 0.6;
  const run = async (name, [x, y, z, yaw], crouch, done) => {
    __test.teleport(x, y, z); __test.look(yaw, 0); await s(300);
    const b = document.querySelector('#btn-crouch'), want = () => __game.me.wantCrouch;
    if (crouch !== want()) { touch(b, 'touchstart', 5, 5, 9); await s(60); touch(b, 'touchend', 5, 5, 9); await s(300); }
    let ok = false;
    touch(el, 'touchstart', jx, jy, 1); touch(el, 'touchmove', jx, jy - 60, 1);
    for (const t = performance.now(); performance.now() - t < 6000 && !ok;) { await s(50); ok = done(__game.pos); }
    touch(el, 'touchend', jx, jy - 60, 1); await s(200);
    out[name] = ok ? 'PASS' : `FAIL ${JSON.stringify(__game.pos)}`;
  };
  await run('cửa chính', [0, 3, -4, 0], false, (p) => p.z < -10);
  await run('lỗ chui: đứng thì bị chặn', [-23, 3, -14, -Math.PI / 2], false, (p) => p.x > -18);
  out['lỗ chui: đứng thì bị chặn'] = out['lỗ chui: đứng thì bị chặn'] === 'PASS' ? 'FAIL' : 'PASS';
  await run('lỗ chui: ngồi qua được', [-23, 3, -14, -Math.PI / 2], true, (p) => p.x > -18);
  await run('cổng chính', [6, 3, 22, Math.PI], false, (p) => p.z > 29);
  const fps = async (x, y, z, yaw) => { __test.teleport(x, y, z); __test.look(yaw, 0); await s(2500); const a = []; for (let i = 0; i < 4; i++) { a.push(__game.fps); await s(1000); } return a; };
  return { out, device: __game.device, fpsSan: await fps(0, 3, 24, 0), fpsNha: await fps(-2, 3, -12, -0.4) };
}
