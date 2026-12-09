// Client giả cho load test, chạy trong worker thread riêng (heap và GC riêng) để rác của client
// không làm chậm tick server khi đo. workerData: { url, rooms: [roomId…], perRoom }.
// Gửi về luồng chính: { ready } khi đã vào hết phòng, { report } khi nhận lệnh 'stop'.
import { parentPort, workerData } from 'node:worker_threads';
import WebSocket from 'ws';

const { url, rooms, perRoom, tickMs } = workerData;
const clients = [];
let i = 0;
for (const roomId of rooms) {
  for (let j = 0; j < perRoom; j++, i++) {
    const ws = new WebSocket(url);
    const c = { ws, states: 0, players: 0, closed: false, joined: false, timer: 0 };
    ws.on('message', (d) => {
      const m = JSON.parse(d);
      if (m.t === 'init') c.joined = true;
      else if (m.t === 'state') { c.states++; c.players = m.players.length; }
    });
    ws.on('close', () => { c.closed = true; });
    await new Promise((res, rej) => { ws.once('open', res); ws.once('error', rej); });
    ws.send(JSON.stringify({ t: 'join', roomId, name: `Tai ${i}`, device: 'desktop' }));
    let seq = 0;
    const k = i;
    // chạy vòng, xoay nhìn, bắn liên tục, thỉnh thoảng nhảy và bấm nhặt súng
    c.timer = setInterval(() => {
      if (ws.readyState !== 1) return;
      seq++;
      ws.send(JSON.stringify({ t: 'input', seq, move: [Math.sin(seq / 20), 1], yaw: seq / 15 + k, pitch: Math.sin(seq / 30) * 0.3, jump: seq % 45 === 0, fire: true, alt: false, pick: seq % 10 === 0, view: null }));
    }, tickMs);
    clients.push(c);
  }
}
parentPort.postMessage({ ready: true });
parentPort.on('message', (m) => {
  if (m !== 'stop') return;
  const report = clients.map(({ joined, states, players, closed }) => ({ joined, states, players, closed }));
  for (const c of clients) { clearInterval(c.timer); c.ws.terminate(); }
  parentPort.postMessage({ report });
});
