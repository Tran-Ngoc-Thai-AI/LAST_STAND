async () => { // v8: người nhìn thấy được thì phải được vẽ, người khuất tường thì không. Đứng ở sân, quay nhìn theo từng người.
  const s = (ms) => new Promise((r) => setTimeout(r, ms));
  for (const t = performance.now(); !(globalThis.__game?.screen === 'game' && __game.players.length === 10) && performance.now() - t < 20000;) await s(100);
  const { rayNear } = await import('/shared/cells.js'), { MAPS } = await import('/shared/maps/index.js');
  const clear = (p) => { const m = __game.pos, o = [m.x, m.y + __game.me.eye, m.z], v = [p.x - m.x, p.y + 1 - o[1], p.z - m.z], l = Math.hypot(...v); return rayNear(MAPS.manor, o, v.map((k) => k / l), l) >= l - 0.01; };
  let visible = 0, missing = 0, behind = 0, skipped = 0; const spots = [[0, 3, 10], [6, 3, 28], [-18, 3, 10], [0, 3, -12]];
  for (const t = performance.now(); performance.now() - t < 60000;) {
    if (!__game.alive) { await s(300); continue; }
    const at = spots[Math.floor((performance.now() - t) / 15000) % 4];
    if (Math.hypot(__game.pos.x - at[0], __game.pos.z - at[2]) > 3) { __test.teleport(...at); await s(400); }
    for (const q of __game.others.filter((o) => o.alive)) {
      const look = __game.others.find((o) => o.id === q.id), m = __game.pos; if (!look || !__game.alive) continue;
      const d = Math.hypot(look.x - m.x, look.z - m.z); if (d < 2 || d > 45) continue;
      __test.look(Math.atan2(-(look.x - m.x), -(look.z - m.z)), Math.atan2(look.y - m.y - 0.6, d)); await s(120);
      const p = __game.others.find((o) => o.id === q.id), a = __game.avatars.find((o) => o.id === q.id); if (!p?.alive || !a) continue;
      if (clear(p)) { visible++; if (a.lvl === 'hidden') missing++; } else { behind++; if (a.lvl === 'hidden') skipped++; }
    }
  }
  return { models: __game.quality.models, device: __game.device, visible, missing, behind, skipped };
}
