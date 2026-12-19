async () => { // tự chơi: ngắm và bắn địch gần nhất đang ở trong tầm, đi về phía địch; ghi kết quả từng ván vào window.__rounds
  const s = (ms) => new Promise((r) => setTimeout(r, ms));
  for (const t = performance.now(); !globalThis.__game?.siege && performance.now() - t < 20000;) await s(100);
  window.__rounds = []; let seen = null, walk = false, errs = 0;
  addEventListener('error', () => errs++);
  const key = (t) => dispatchEvent(new KeyboardEvent(t, { code: 'KeyW' }));
  window.__play = setInterval(() => {
    const g = __game.siege; if (!g) return;
    if (g.phase === 'over' && seen !== g.round) { seen = g.round; const me = __game.players.find((p) => p.id === __game.id); window.__rounds.push({ round: g.round, winner: g.result.winner, reason: g.result.reason, score: { ...g.score }, kills: me.kills, deaths: me.deaths, fps: __game.fps, errs }); }
    const foes = __game.players.filter((p) => p.alive && p.team !== __game.players.find((q) => q.id === __game.id)?.team), me = __game.pos;
    if (!__game.alive || !foes.length || g.phase !== 'live') { if (walk) { key('keyup'); walk = false; } return; }
    const d = (p) => Math.hypot(p.x - me.x, p.z - me.z) + Math.abs(p.y - me.y) * 3, f = foes.sort((a, b) => d(a) - d(b))[0];
    __test.look(Math.atan2(-(f.x - me.x), -(f.z - me.z)), Math.atan2(f.y - me.y - 0.4, d(f)));
    if (d(f) < 25) __test.fire(120);
    if (!walk && __game.device === 'desktop') { key('keydown'); walk = true; }
    if (Math.random() < 0.05) __test.jump();
  }, 100);
  return { team: __game.players.find((p) => p.id === __game.id).team, device: __game.device, room: __game.room.name };
}
