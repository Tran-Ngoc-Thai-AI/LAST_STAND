async () => { // đang ở trong phòng Dinh Thự, server chạy bằng tests/browser/siege-server.mjs
  const s = (ms) => new Promise((r) => setTimeout(r, ms)), $ = (q) => document.querySelector(q), out = {};
  const until = async (f, ms = 12000) => { for (const t = performance.now(); performance.now() - t < ms;) { if (f()) return true; await s(50); } return false; };
  const cmd = (q) => fetch(`http://${location.hostname}:3001/?room=${__game.room.id}&${q}`).then((r) => r.json());
  await until(() => __game.siege?.phase === 'live');
  const team = __game.players.find((p) => p.id === __game.id).team, foe = team === 'civ' ? 'sol' : 'civ';
  const tap = () => { // đổi người xem: chạm thật trên cảm ứng, nút chuột trên máy tính
    if (__game.device !== 'touch') return __test.fire(60);
    const el = $('#touch'), t = new Touch({ identifier: 7, target: el, clientX: innerWidth * 0.6, clientY: innerHeight * 0.4 });
    for (const type of ['touchstart', 'touchend']) el.dispatchEvent(new TouchEvent(type, { bubbles: true, cancelable: true, changedTouches: [t], touches: type === 'touchend' ? [] : [t] }));
  };
  // v8.2: chỉ bắn nhau, không còn con tin, bom, nút DÙNG
  out['trạng thái ván không có con tin / bom'] = !('hostages' in __game.siege) && !('bomb' in __game.siege);
  out['màn hình không nhắc con tin / bom'] = !/con tin|bom|dùng|cứu hộ/i.test($('#game').innerText + $('#sg-banner').textContent);
  // v8.3: không giới hạn giờ, không đồng hồ
  out['hiện số ván, không có đồng hồ'] = $('#sg-round').textContent === 'Ván ' + __game.siege.round && !/\d:\d\d/.test($('#siege').innerText);
  const gun = __game.items.find((i) => i.type === 'rifle'); // đầu ván cầm dao, chạm súng là nhặt
  await cmd('do=god&who=' + __game.id); await cmd(`do=put&who=${__game.id}&x=${gun.x}&y=${gun.y}&z=${gun.z}`);
  out['cầm dao chạm súng thì nhặt'] = await until(() => __game.weapon === 'rifle', 2000);
  await cmd('do=kill&who=' + __game.id);
  out['chết → xem đồng đội'] = (await until(() => __game.alive === false && __game.watching)) && !$('#spectate').hidden && $('#death').hidden;
  out.chu = $('#spectate').textContent;
  const w1 = __game.watching; tap(); out['đổi người xem'] = await until(() => __game.watching !== w1, 2000);
  const c = [...document.querySelectorAll('#game *')].length; out.phanTu = c;
  const round = __game.siege.round, before = __game.siege.score[team];
  await cmd('do=killteam&team=' + foe);
  out['hết ván, tỉ số +1'] = await until(() => __game.siege.phase === 'over' && __game.siege.score[team] === before + 1, 3000);
  await s(100); out.banner = $('#sg-banner').innerText;
  out['ván mới sau 6 giây, sống lại'] = await until(() => __game.siege.round === round + 1 && __game.alive && __game.hp === 100 && __game.weapon === 'knife', 8000);
  await s(150); out['thoát chế độ xem'] = $('#spectate').hidden;
  __test.score(true); await s(100); out.bangDiem = $('#score').innerText.split('\n').filter((l) => /Thường dân|Lính/.test(l)); __test.score(false);
  return { device: __game.device, team, out };
}
