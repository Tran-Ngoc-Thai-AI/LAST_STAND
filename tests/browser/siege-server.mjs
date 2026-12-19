// Server thử nghiệm cho kịch bản DevTools v8 (không dùng khi chạy thật): TEST_MODE + cổng 3001 để ép trạng thái ván.
// GET :3001/?room=<id>&do=kill&who=<id,id>   hạ người chơi   | &do=killteam&team=civ&keep=<id>
//     &do=left&ms=5000  đổi giờ còn lại của ván              | &do=god&who=<id>  bất tử | &do=put&who=&x=&y=&z=
import http from 'node:http';
import { startServer } from '../../server/index.js';
const server = await startServer({ port: 3000, testMode: true });
http.createServer((req, res) => {
  const q = new URL(req.url, 'http://x').searchParams, g = server.rooms.rooms.get(q.get('room'))?.game;
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (!g) { res.statusCode = 404; return res.end('no room'); }
  const ids = (q.get('who') ?? '').split(',').map(Number), keep = Number(q.get('keep')), ps = [...g.players.values()];
  const foe = (p) => ps.find((o) => o.team !== p.team);
  const kill = (p) => { p.protectUntil = 0; g.damage(p, 999, foe(p), 'pistol'); };
  const act = q.get('do');
  if (act === 'kill') ps.filter((p) => ids.includes(p.id)).forEach(kill);
  if (act === 'killteam') ps.filter((p) => p.team === q.get('team') && p.id !== keep).forEach(kill);
  if (act === 'left') g.siege.until = g.time + Number(q.get('ms'));
  if (act === 'god') ps.filter((p) => ids.includes(p.id)).forEach((p) => { p.protectUntil = Infinity; });
  if (act === 'put') ps.filter((p) => ids.includes(p.id)).forEach((p) => Object.assign(p.body, { x: Number(q.get('x')), y: Number(q.get('y')), z: Number(q.get('z')), vy: 0 }));
  if (act === 'freeze') server.rooms.rooms.get(q.get('room')).bots.forEach((b) => { b.think = () => null; });
  res.end(JSON.stringify(g.siege?.snapshot() ?? null));
}).listen(3001, '127.0.0.1');
console.log('3000 / 3001');
