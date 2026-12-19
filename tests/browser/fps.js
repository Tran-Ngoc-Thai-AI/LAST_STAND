async () => { // FPS có 9 bot đang chơi, ở hai chỗ của map hiện tại; server: tests/browser/siege-server.mjs
  const s = (ms) => new Promise((r) => setTimeout(r, ms));
  for (const t = performance.now(); !(globalThis.__game?.screen === 'game' && __game.players.length === 10) && performance.now() - t < 20000;) await s(100);
  const cmd = (q) => fetch(`http://${location.hostname}:3001/?room=${__game.room.id}&${q}`);
  const spots = __game.map === 'manor' ? { san: [0, 3, 24, 0], nha: [-2, 3, -12, -0.4] } : { san: [0, 0, 27, 0], goc: [-35, 0, -35, -2.3] };
  const out = {};
  for (const [k, [x, y, z, yaw]] of Object.entries(spots)) {
    await cmd(`do=god&who=${__game.id}`); await cmd(`do=put&who=${__game.id}&x=${x}&y=${y}&z=${z}`); __test.look(yaw, 0); await s(1500);
    const dt = []; let last = performance.now();
    await new Promise((r) => { const f = (n) => { dt.push(n - last); last = n; dt.length < 2 || performance.now() - t0 < 5000 ? requestAnimationFrame(f) : r(); }, t0 = performance.now(); requestAnimationFrame(f); });
    dt.shift(); dt.sort((a, b) => a - b);
    out[k] = { fps: Math.round(1000 / (dt.reduce((a, b) => a + b, 0) / dt.length)), p95ms: +dt[Math.floor(dt.length * 0.95)].toFixed(1), song: __game.alive };
  }
  return { map: __game.map, device: __game.device, w: innerWidth, quality: __game.quality, out };
}
