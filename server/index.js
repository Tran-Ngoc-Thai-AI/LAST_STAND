import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import { C } from '../shared/constants.js';
import { MAPS, mapList } from '../shared/maps/index.js';
import { Rooms } from './rooms.js';
import { buildNav } from '../shared/nav.js';
import { createClientLog } from './client-log.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// URL prefix -> folder on disk. /shared is served so the browser runs the same game code as the server.
const STATIC = [['/shared/', path.join(ROOT, 'shared')], ['/', path.join(ROOT, 'public')]];
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml',
  '.wav': 'audio/wav', '.ogg': 'audio/ogg', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json', '.glb': 'model/gltf-binary',
};

const GZIP = new Set(['.html', '.js', '.css', '.json', '.svg', '.glb']);
const fileCache = new Map(); // file → { raw, tag, gz }
// Mã phiên bản (v4): APP_VERSION, hoặc file VERSION do `npm run zip` thêm vào gói deploy; chạy ở máy = 'dev'.
const FILE_VERSION = (() => { try { return fs.readFileSync(path.join(ROOT, 'VERSION'), 'utf8').trim(); } catch { return ''; } })();

function serveStatic(req, res, pathname, version) {
  for (const [prefix, dir] of STATIC) {
    if (!pathname.startsWith(prefix)) continue;
    let rel = decodeURIComponent(pathname.slice(prefix.length));
    if (rel === '' || rel.endsWith('/')) rel += 'index.html';
    const file = path.resolve(dir, rel);
    if (!file.startsWith(dir + path.sep)) break; // path traversal
    fs.readFile(file, (err, data) => {
      // Windows / macOS không phân biệt hoa-thường còn Azure (Linux) thì có: sai chữ hoa → 404 cả ở máy dev để lộ lỗi sớm
      if (!err) try { if (!fs.realpathSync.native(file).endsWith(path.normalize(rel))) err = true; } catch { err = true; }
      if (err) { res.writeHead(404); res.end('Not found'); return; }
      if (prefix === '/' && rel === 'index.html') data = Buffer.from(data.toString('utf8').replaceAll('%APP_VERSION%', version));
      const ext = path.extname(file), headers = { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': 'no-cache', Vary: 'Accept-Encoding' };
      // model có mã phiên bản (?v=, lấy từ manifest) → cache 1 năm; manifest và file khác vẫn hỏi lại server mỗi lần
      if (prefix === '/' && rel.startsWith('assets/') && /[?&]v=/.test(req.url)) headers['Cache-Control'] = 'public, max-age=31536000, immutable';
      // Nén gzip (three.js 2.1MB → ~0.5MB) để sảnh hiện nhanh trên 4G. Cache theo nội dung nên sửa file vẫn đúng.
      let c = fileCache.get(file);
      if (!c || !c.raw.equals(data)) fileCache.set(file, (c = { raw: data, tag: crypto.createHash('sha1').update(data).digest('base64url').slice(0, 20) }));
      const gz = GZIP.has(ext) && /\bgzip\b/.test(req.headers['accept-encoding'] || '');
      // ETag theo nội dung (v4): `no-cache` mới hỏi lại được server và nhận 304 khi chưa đổi (MDN). Bản nén có ETag riêng.
      headers.ETag = `"${c.tag}${gz ? '-gz' : ''}"`;
      if ((req.headers['if-none-match'] || '').split(/\s*,\s*/).some((t) => t.replace(/^W\//, '') === headers.ETag)) { res.writeHead(304, headers); res.end(); return; }
      if (gz) {
        c.gz ??= zlib.gzipSync(data);
        headers['Content-Encoding'] = 'gzip';
        data = c.gz;
      }
      res.writeHead(200, headers);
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

// IP người chơi (giới hạn tạo phòng / thử mật khẩu theo IP). Chạy sau proxy (Azure): proxy NỐI IP thật vào CUỐI
// X-Forwarded-For dạng "ip:port"; các giá trị phía trước do client tự gửi nên giả được → chỉ lấy giá trị cuối.
// Không chạy sau proxy thì bỏ qua header (ai cũng giả được) và lấy IP của socket.
export function clientIp(req, trustProxy) {
  const xff = trustProxy && req.headers['x-forwarded-for'];
  const last = typeof xff === 'string' ? xff.split(',').pop().trim() : '';
  if (!last) return req.socket.remoteAddress;
  const v6 = last.match(/^\[([^\]]+)\](?::\d+)?$/); // [2001:db8::1]:443
  if (v6) return v6[1];
  const v4 = last.match(/^(\d{1,3}(?:\.\d{1,3}){3})(?::\d+)?$/); // 1.2.3.4:5678
  return v4 ? v4[1] : last; // IPv6 không ngoặc vuông (không có cổng)
}

const send = (ws, msg) => { if (ws.readyState === 1) ws.send(typeof msg === 'string' ? msg : JSON.stringify(msg)); };

export async function startServer({ port = Number(process.env.PORT) || 3000, testMode = process.env.TEST_MODE === '1', now, rng, bots = true,
  idleMs = C.IDLE_KICK_MS, heartbeatMs = C.HEARTBEAT_MS,
  trustProxy = process.env.TRUST_PROXY === '1' || !!process.env.WEBSITE_SITE_NAME,
  clientLog = testMode || process.env.DEBUG_LOG === '1', logDir = path.join(ROOT, 'logs'),
  version = process.env.APP_VERSION || FILE_VERSION || 'dev' } = {}) { // Azure App Service tự đặt WEBSITE_SITE_NAME
  // Windows hay tạm dừng tiến trình nền vài chục ms (đo được tick 40–90ms mà CPU gần 0); ưu tiên cao để tick đều.
  // Không có quyền (Linux không phải root) thì bỏ qua.
  try { os.setPriority(0, os.constants.priority.PRIORITY_HIGH); } catch {}
  for (const m of Object.values(MAPS)) buildNav(m); // v8: dựng trước khi nhận kết nối (vài trăm ms), không để dựng giữa trận
  const rooms = new Rooms({ now, rng, testMode, bots });
  const ipOf = (req) => clientIp(req, trustProxy);
  const logClient = clientLog ? createClientLog({ dir: logDir, now, version }) : null; // tắt (Azure) → 404 như đường dẫn không tồn tại

  const server = http.createServer(async (req, res) => {
    const { pathname } = new URL(req.url, 'http://x');
    if (pathname === '/health') { res.writeHead(200, { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store', 'X-App-Version': version }); res.end('ok'); return; }
    if (pathname === '/api/maps' && req.method === 'GET') return json(res, 200, mapList().filter((m) => !m.mode)); // v8: test cũ khóa đúng danh sách này; sảnh đọc mọi map từ /shared/maps/index.js
    if (pathname === '/api/rooms' && req.method === 'GET') return json(res, 200, rooms.list());
    if (pathname === '/api/rooms' && req.method === 'POST') {
      const body = await readJson(req);
      if (!body) return json(res, 400, { error: 'bad_request', message: 'Dữ liệu không hợp lệ' });
      const r = await rooms.create(body, ipOf(req));
      return json(res, r.error ? (r.error === 'too_many_rooms' || r.error === 'ip_room_limit' ? 429 : 400) : 201, r);
    }
    if (pathname === '/api/client-log' && req.method === 'POST' && logClient) return logClient(req, res, ipOf(req), readJson, json);
    if (pathname === '/api/client-log') { res.writeHead(404); res.end('Not found'); return; }
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); res.end(); return; }
    serveStatic(req, res, pathname, version);
  });

  // Gói lớn hơn maxPayload: thư viện ws tự ngắt kết nối (mã 1009).
  const wss = new WebSocketServer({ server, maxPayload: C.MAX_PACKET_BYTES });
  wss.on('connection', (ws, req) => {
    if (wss.clients.size > C.MAX_CONNECTIONS) { send(ws, { t: 'error', code: 'server_full' }); ws.close(1013); return; }
    const ip = ipOf(req);
    let me = null, joining = false, win = 0, winStart = performance.now(), lastIn = '', lastDeaths = 0;
    ws.alive = true;
    ws.lastActive = performance.now();
    ws.watching = () => { const g = me && rooms.rooms.get(me.roomId)?.game; return !!g?.siege && g.players.get(me.id)?.alive === false; }; // v8: chết / chờ ván sau thì không tính treo máy
    ws.on('pong', () => { ws.alive = true; });
    ws.on('message', async (data) => {
      const t = performance.now();
      if (t - winStart >= 1000) { winStart = t; win = 0; }
      if (++win > C.MAX_MSGS_PER_SEC) { ws.terminate(); return; } // spam gói: ngắt
      let msg;
      try { msg = JSON.parse(data); } catch { return; }
      if (!msg || typeof msg !== 'object') return;
      if (msg.t === 'ping') return send(ws, { t: 'pong', c: msg.c });
      if (msg.t === 'join') {
        if (me || joining) return;
        joining = true;
        const r = await rooms.join(String(msg.roomId), { name: msg.name, password: msg.password, ip, conn: ws, resume: typeof msg.resume === 'string' ? msg.resume : null, character: msg.character, color: msg.color, team: msg.team });
        joining = false;
        if (r.error) return send(ws, { t: 'error', code: r.error });
        me = { roomId: r.room.id, id: r.player.id };
        if (ws.readyState !== 1) { rooms.leave(me.roomId, me.id); return; }
        const { room } = r;
        return send(ws, { t: 'init', id: me.id, token: r.token, testMode, version, constants: C, map: MAPS[room.mapId],
          room: { id: room.id, name: room.name, mapId: room.mapId, ownerId: room.ownerId, botsEnabled: room.botsEnabled, botCount: room.botCount, botLevel: room.botLevel, private: room.private, permanent: room.permanent } });
      }
      if (!me) return;
      const room = rooms.rooms.get(me.roomId);
      if (!room) return;
      if (msg.t === 'input') {
        // Có thao tác thật (đi, bắn, nhảy, nhặt, xoay nhìn) thì không tính là treo máy.
        // Hồi sinh làm hướng nhìn đổi (về hướng điểm spawn) mà người chơi không làm gì: không tính.
        const key = JSON.stringify([msg.move, msg.yaw, msg.pitch, msg.jump, msg.fire, msg.pick, msg.alt, msg.crouch]);
        const deaths = room.game.players.get(me.id)?.deaths;
        if ((key !== lastIn && deaths === lastDeaths) || msg.move?.[0] || msg.move?.[1] || msg.fire || msg.jump) ws.lastActive = t;
        lastIn = key; lastDeaths = deaths;
        room.game.input(me.id, msg);
      }
      else if (msg.t === 'roomSettings') { const r = rooms.setRoomSettings(me.roomId, me.id, { botsEnabled: msg.botsEnabled, botCount: msg.botCount, botLevel: msg.botLevel }); if (r.error) send(ws, { t: 'error', code: r.error }); }
      else if (msg.t === 'teleport' && testMode) room.game.teleport(me.id, Number(msg.x), Number(msg.y), Number(msg.z));
    });
    ws.on('close', () => { if (me) rooms.leave(me.roomId, me.id); me = null; });
    ws.on('error', () => {});
  });

  // Vòng lặp tick chung cho mọi phòng; mỗi người chỉ nhận trạng thái phòng mình.
  // setInterval trễ dần (Windows ~37ms thay vì 33.3ms): chạy bù tick theo đồng hồ thật để giờ trận khớp giờ thật.
  const TICK_MS = 1000 / C.TICK_RATE;
  let nextTick = performance.now();
  const stats = { ticks: 0, maxTickMs: 0, lastTickMs: 0 }; // thời gian 1 tick (mọi phòng + gửi trạng thái)
  const loop = setInterval(() => {
    const now = performance.now();
    if (now - nextTick > 1000) nextTick = now - TICK_MS; // máy bị treo lâu: bỏ phần nợ, không chạy dồn
    if (now < nextTick) return;
    let n = 0;
    while (now >= nextTick) { rooms.tick(1 / C.TICK_RATE); nextTick += TICK_MS; n++; }
    for (const room of rooms.rooms.values()) {
      if (!room.members.size) { room.game.flushEvents(); continue; }
      const snap = room.game.snapshot();
      snap.room = { ownerId: room.ownerId, botsEnabled: room.botsEnabled, botCount: room.botCount, botLevel: room.botLevel };
      const base = JSON.stringify(snap).slice(1);
      for (const m of room.members.values()) send(m.conn, `{"t":"state","ackSeq":${room.game.players.get(m.id)?.ackSeq ?? 0},${base}`);
      room.game.flushEvents();
    }
    stats.lastTickMs = (performance.now() - now) / n;
    stats.maxTickMs = Math.max(stats.maxTickMs, stats.lastTickMs);
    stats.ticks += n;
  }, 1000 / C.TICK_RATE);
  // Ping giữ kết nối mỗi heartbeatMs; không trả pong từ lần trước là kết nối chết → bỏ.
  const heartbeat = setInterval(() => {
    for (const ws of wss.clients) {
      if (!ws.alive) { ws.terminate(); continue; }
      ws.alive = false;
      ws.ping();
    }
  }, heartbeatMs);
  // Treo máy quá idleMs: báo lỗi rồi đóng (client về sảnh, không tự vào lại).
  const idleCheck = setInterval(() => {
    const t = performance.now();
    for (const ws of wss.clients) if (ws.watching?.()) ws.lastActive = t; else if (t - ws.lastActive > idleMs) { send(ws, { t: 'error', code: 'idle_kick' }); ws.close(4000); ws.lastActive = Infinity; }
  }, Math.min(1000, idleMs / 4));
  server.on('close', () => { clearInterval(loop); clearInterval(heartbeat); clearInterval(idleCheck); wss.close(); });
  server.stats = stats;
  server.rooms = rooms;
  server.wss = wss;
  server.version = version;
  return new Promise((resolve) => server.listen(port, () => resolve(server)));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const server = await startServer();
  console.log(`LAST STAND chạy tại http://localhost:${server.address().port}`);
}
