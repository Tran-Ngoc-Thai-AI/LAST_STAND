async () => { // trong phòng Dinh Thự ở phe lính hoặc dân, server chạy bằng tests/browser/siege-server.mjs
  const s = (ms) => new Promise((r) => setTimeout(r, ms)), $ = (q) => document.querySelector(q), out = {};
  const until = async (f, ms = 12000) => { for (const t = performance.now(); performance.now() - t < ms;) { if (f()) return true; await s(30); } return false; };
  await until(() => globalThis.__game?.siege, 20000);
  const cmd = (q) => fetch(`http://${location.hostname}:3001/?room=${__game.room.id}&${q}`).then((r) => r.json());
  const me = __game.id, team = __game.players.find((p) => p.id === me).team, touch = __game.device === 'touch';
  const E = (down) => { // phím E thật / ngón tay thật trên nút DÙNG
    if (!touch) return dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code: 'KeyE', bubbles: true }));
    const b = $('#btn-pick'), t = new Touch({ identifier: 5, target: b, clientX: 5, clientY: 5 });
    b.dispatchEvent(new TouchEvent(down ? 'touchstart' : 'touchend', { bubbles: true, cancelable: true, changedTouches: [t], touches: down ? [t] : [] }));
  };
  const walk = async (pts) => { // phím W thật / joystick thật
    const pad = $('#touch'), x = innerWidth * 0.2, y = innerHeight * 0.6;
    const tt = (type, yy) => { const t = new Touch({ identifier: 3, target: pad, clientX: x, clientY: yy }); pad.dispatchEvent(new TouchEvent(type, { bubbles: true, cancelable: true, changedTouches: [t], touches: type === 'touchend' ? [] : [t] })); };
    if (touch) { tt('touchstart', y); tt('touchmove', y - 60); } else dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW' }));
    for (const [gx, gz] of pts) await until(() => { const p = __game.pos; __test.look(Math.atan2(-(gx - p.x), -(gz - p.z)), 0); return Math.hypot(gx - p.x, gz - p.z) < 0.5; }, 6000);
    if (touch) tt('touchend', y - 60); else dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyW' }));
  };
  const fresh = async () => { await until(() => __game.siege.phase === 'live' && __game.alive, 9000); await cmd('do=freeze'); await cmd('do=god&who=' + __game.players.map((p) => p.id)); await cmd('do=left&ms=200000'); };
  const at = async (x, y, z) => { await cmd(`do=put&who=${me}&x=${x}&y=${y}&z=${z}`); await s(250); };
  const over = async (reason) => (await until(() => __game.siege.phase === 'over', 4000)) && __game.siege.result.reason === reason;
  const H = [[-16, 6, -34], [-6, 0, -26]], A = [-20, 3, 38];
  await cmd('do=left&ms=0'); await until(() => __game.siege.phase === 'over'); await until(() => __game.siege.phase === 'live', 9000); await fresh();
  out['đầu ván cầm dao'] = __game.weapon === 'knife'; // v8.1
  if (team === 'sol') {
    out['chỗ trống: không có nút DÙNG'] = (await at(0, 3, 31), !__game.canUse);
    for (const i of [0]) { // v8.1: cứu 1 con tin là thắng
      await at(H[i][0] + 1.2, H[i][1], H[i][2]);
      out[`gợi ý dẫn con tin ${i + 1}`] = __game.canUse?.kind === 'lead' && (touch ? !$('#btn-pick').hidden && $('#btn-pick').textContent === 'DÙNG' : $('#pick-hint').textContent);
      E(true); await s(120); E(false);
      out[`con tin ${i + 1} đi theo`] = await until(() => __game.siege.hostages[i].by === me, 2000);
      // rút ngắn: dời cả hai tới trước cổng chính, đoạn cuối tự đi qua cổng vào khu cứu hộ
      await cmd(`do=hostage&i=${i}&x=6&y=3&z=20&lead=${me}`); await s(200);
      await walk([[6, 30], [0, 33.5]]);
      out[`con tin ${i + 1} về trại`] = await until(() => __game.siege.hostages[i].safe, 5000);
    }
    out['lính thắng vì cứu con tin'] = await over('rescue'); out.banner = $('#sg-banner').innerText;
    await until(() => __game.siege.phase === 'live', 9000); await fresh();
    await cmd(`do=bomb&x=${A[0]}&y=3&z=${A[2]}`); await at(A[0] + 1, 3, A[2]);
    out['gợi ý gỡ bom'] = __game.canUse?.kind === 'defuse'; out.marks = __game.marks;
    E(true); out['thanh tiến trình'] = await until(() => !$('#use-bar').hidden && $('#use-bar progress').value > 0.2, 3000);
    E(false); await s(200); out['thả ra thì về 0'] = $('#use-bar').hidden && __game.siege.bomb.state === 'planted';
    E(true); out['gỡ xong sau 5 giây'] = await until(() => __game.siege.bomb.state === 'defused', 6500); E(false);
    out['ván tiếp tục'] = __game.siege.phase === 'live';
  } else {
    await at(...H[0]); out['dân không dẫn con tin'] = !__game.canUse;
    await at(...A); out['gợi ý đặt bom'] = __game.canUse?.kind === 'plant'; out.marks = __game.marks;
    E(true); out['thanh tiến trình'] = await until(() => !$('#use-bar').hidden && $('#use-bar progress').value > 0.2, 2000);
    out['đặt xong sau 3 giây'] = await until(() => __game.siege.bomb.state === 'planted', 4500); E(false);
    await s(300); out.info = $('#sg-info').innerText; out['không đặt lại được'] = !__game.canUse;
    await cmd('do=fuse&ms=1500'); out['bom nổ, dân thắng'] = await over('bomb'); out.banner = $('#sg-banner').innerText;
  }
  const r = [...document.querySelectorAll('.tbtn')].filter((b) => b.offsetParent).map((b) => [b.id, b.getBoundingClientRect()]);
  out['nút chồng nhau'] = r.flatMap(([a, p], i) => r.slice(i + 1).filter(([, q]) => p.left < q.right && q.left < p.right && p.top < q.bottom && q.top < p.bottom).map(([b]) => a + '/' + b));
  return { device: __game.device, team, size: [innerWidth, innerHeight], out };
}
