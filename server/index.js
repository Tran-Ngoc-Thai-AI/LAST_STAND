import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import { C } from '../shared/constants.js';
import { MAPS, mapList } from '../shared/maps/index.js';
import { Rooms } from './rooms.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// URL prefix -> folder on disk. /shared is served so the browser runs the same game code as the server.
const STATIC = [['/shared/', path.join(ROOT, 'shared')], ['/', path.join(ROOT, 'public')]];
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml',
  '.wav': 'audio/wav', '.ogg': 'audio/ogg', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json',
};

function serveStatic(req, res, pathname) {
  for (const [prefix, dir] of STATIC) {
    if (!pathname.startsWith(prefix)) continue;
    let rel = decodeURIComponent(pathname.slice(prefix.length));
    if (rel === '' || rel.endsWith('/')) rel += 'index.html';
    const file = path.resolve(dir, rel);
    if (!file.startsWith(dir + path.sep)) break; // path traversal
    fs.readFile(file, (err, data) => {
      if (err) { res.writeHead(404); res.end('Not found'); return; }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
      res.end(data);
    });
    return;
  }
  res.writeHead(404); res.end('Not found');
}

const json = (res, code, body) => { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(body)); };

function readJson(req, limit = 4096) {
  return new Promise((resolve) => {
    let size = 0; const chunks = [];
    req.on('data', (c) => { size += c.length; if (size > limit) { req.destroy(); resolve(null); } else chunks.push(c); });
    req.on('end', () => { try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))); } catch { resolve(null); } });
    req.on('error', () => resolve(null));
  });
}

const send = (ws, msg) => { if (ws.readyState === 1) ws.send(typeof msg === 'string' ? msg : JSON.stringify(msg)); };

export async function startServer({ port = Number(process.env.PORT) || 3000, testMode = process.env.TEST_MODE === '1', now, rng, bots = true } = {}) {
  const rooms = new Rooms({ now, rng, testMode, bots });
  // shortcut: IP lấy từ socket; sau proxy (Azure, Phase 8) cần đọc X-Forwarded-For do proxy gắn.
  const ipOf = (req) => req.socket.remoteAddress;

  const server = http.createServer(async (req, res) => {
    const { pathname } = new URL(req.url, 'http://x');
    if (pathname === '/health') { res.writeHead(200, { 'Content-Type': 'text/plain' }); res.end('ok'); return; }
    if (pathname === '/api/maps' && req.method === 'GET') return json(res, 200, mapList());
    if (pathname === '/api/rooms' && req.method === 'GET') return json(res, 200, rooms.list());
    if (pathname === '/api/rooms' && req.method === 'POST') {
      const body = await readJson(req);
      if (!body) return json(res, 400, { error: 'bad_request', message: 'Dữ liệu không hợp lệ' });
      const r = await rooms.create(body, ipOf(req));
      return json(res, r.error ? (r.error === 'too_many_rooms' || r.error === 'ip_room_limit' ? 429 : 400) : 201, r);
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); res.end(); return; }
    serveStatic(req, res, pathname);
  });

  const wss = new WebSocketServer({ server, maxPayload: 16 * 1024 });
  wss.on('connection', (ws, req) => {
    const ip = ipOf(req);
    let me = null, joining = false;
    ws.on('message', async (data) => {
      let msg;
      try { msg = JSON.parse(data); } catch { return; }
      if (!msg || typeof msg !== 'object') return;
      if (msg.t === 'ping') return send(ws, { t: 'pong', c: msg.c });
      if (msg.t === 'join') {
        if (me || joining) return;
        joining = true;
        const r = await rooms.join(String(msg.roomId), { name: msg.name, password: msg.password, ip, conn: ws, resume: typeof msg.resume === 'string' ? msg.resume : null });
        joining = false;
        if (r.error) return send(ws, { t: 'error', code: r.error });
        me = { roomId: r.room.id, id: r.player.id };
        if (ws.readyState !== 1) { rooms.leave(me.roomId, me.id); return; }
        const { room } = r;
        return send(ws, { t: 'init', id: me.id, token: r.token, testMode, constants: C, map: MAPS[room.mapId],
          room: { id: room.id, name: room.name, mapId: room.mapId, ownerId: room.ownerId, botsEnabled: room.botsEnabled, private: room.private, permanent: room.permanent } });
      }
      if (!me) return;
      const room = rooms.rooms.get(me.roomId);
      if (!room) return;
      if (msg.t === 'input') room.game.input(me.id, msg);
      else if (msg.t === 'roomSettings') { const r = rooms.setBots(me.roomId, me.id, msg.botsEnabled); if (r.error) send(ws, { t: 'error', code: r.error }); }
      else if (msg.t === 'teleport' && testMode) room.game.teleport(me.id, Number(msg.x), Number(msg.y), Number(msg.z));
    });
    ws.on('close', () => { if (me) rooms.leave(me.roomId, me.id); me = null; });
    ws.on('error', () => {});
  });

  // Vòng lặp tick chung cho mọi phòng; mỗi người chỉ nhận trạng thái phòng mình.
  // setInterval trễ dần (Windows ~37ms thay vì 33.3ms): chạy bù tick theo đồng hồ thật để giờ trận khớp giờ thật.
  const TICK_MS = 1000 / C.TICK_RATE;
  let nextTick = performance.now();
  const loop = setInterval(() => {
    const now = performance.now();
    if (now - nextTick > 1000) nextTick = now - TICK_MS; // máy bị treo lâu: bỏ phần nợ, không chạy dồn
    if (now < nextTick) return;
    while (now >= nextTick) { rooms.tick(1 / C.TICK_RATE); nextTick += TICK_MS; }
    for (const room of rooms.rooms.values()) {
      if (!room.members.size) { room.game.flushEvents(); continue; }
      const snap = room.game.snapshot();
      snap.room = { ownerId: room.ownerId, botsEnabled: room.botsEnabled };
      const base = JSON.stringify(snap).slice(1);
      for (const m of room.members.values()) send(m.conn, `{"t":"state","ackSeq":${room.game.players.get(m.id)?.ackSeq ?? 0},${base}`);
      room.game.flushEvents();
    }
  }, 1000 / C.TICK_RATE);
  server.on('close', () => { clearInterval(loop); wss.close(); });
  server.rooms = rooms;
  server.wss = wss;
  return new Promise((resolve) => server.listen(port, () => resolve(server)));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const server = await startServer();
  console.log(`LAST STAND chạy tại http://localhost:${server.address().port}`);
}
