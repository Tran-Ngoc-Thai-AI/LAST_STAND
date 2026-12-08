import WebSocket from 'ws';
import { startServer } from '../server/index.js';

// Starts the real server on a random port; closes it after the test.
export async function withServer(t, opts = {}) {
  const server = await startServer({ port: 0, bots: false, ...opts }); // bot tắt mặc định để test Phase 0–4 giữ nguyên; test Phase 5 truyền bots: true (người dùng đồng ý 2026-12-08)
  t.after(() => new Promise((r) => { for (const c of server.wss.clients) c.terminate(); server.closeAllConnections?.(); server.close(r); }));
  const base = `http://127.0.0.1:${server.address().port}`;
  return { server, base, ws: base.replace('http', 'ws') };
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Fake WebSocket player: keeps every message, lets tests wait for one.
export async function connect(wsUrl) {
  const ws = new WebSocket(wsUrl);
  const c = { ws, msgs: [], raw: [], last: null, seq: 0 };
  ws.on('message', (d) => {
    const s = String(d); c.raw.push(s);
    const m = JSON.parse(s); c.msgs.push(m);
    if (m.t === 'state') c.last = m;
  });
  await new Promise((res, rej) => { ws.once('open', res); ws.once('error', rej); });
  c.send = (m) => ws.readyState === 1 && ws.send(JSON.stringify(m));
  c.waitFor = (pred, ms = 3000, from = 0) => new Promise((res, rej) => {
    const found = c.msgs.slice(from).find(pred);
    if (found) return res(found);
    const to = setTimeout(() => { ws.off('message', on); rej(new Error('waitFor timeout')); }, ms);
    const on = () => { const m = c.msgs[c.msgs.length - 1]; if (pred(m)) { clearTimeout(to); ws.off('message', on); res(m); } };
    ws.on('message', on);
  });
  c.join = async (roomId, extra = {}) => {
    const from = c.msgs.length;
    c.send({ t: 'join', roomId, name: 'Bot', device: 'desktop', ...extra });
    const m = await c.waitFor((m) => m.t === 'init' || m.t === 'error', 3000, from);
    if (m.t === 'init') { c.id = m.id; c.init = m; }
    return m;
  };
  c.input = (over = {}) => c.send({ t: 'input', seq: ++c.seq, move: [0, 0], yaw: 0, pitch: 0, ...over });
  c.me = () => c.last?.players.find((p) => p.id === c.id);
  c.close = () => ws.terminate();
  return c;
}

export const post = (base, body) => fetch(base + '/api/rooms', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  .then(async (r) => ({ status: r.status, body: await r.json() }));

export function fakeClock(start = 1_000_000) {
  let t = start;
  const now = () => t;
  now.advance = (ms) => { t += ms; };
  return now;
}
