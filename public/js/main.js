// Khởi động client: vòng lặp mô phỏng cố định 30Hz + vẽ nội suy. Logic chuyển động nằm ở /shared.
import { C } from '/shared/constants.js';
import { MAPS } from '/shared/maps/index.js';
import { newBody, stepBody } from '/shared/physics.js';
import { createRenderer } from './render.js';
import { createDesktopInput } from './input-desktop.js';
import { createTouchInput } from './input-touch.js';

const params = new URLSearchParams(location.search);
const TEST = params.get('test') === '1';
const DT = 1 / C.TICK_RATE;
const coarse = matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;
const low = coarse || (navigator.hardwareConcurrency || 8) <= 4;

// Thiết bị điều khiển: dùng cái được thao tác gần nhất.
let device = coarse ? 'touch' : 'desktop';
const setDevice = (d) => { device = d; document.body.classList.toggle('touch', d === 'touch'); };
setDevice(device);

const map = MAPS.lab;
const look = { yaw: 0, pitch: 0, jumpQueued: false };
const spawn = map.spawns[0];
const body = newBody(spawn);
look.yaw = Math.atan2(spawn.x, spawn.z); // quay mặt về giữa map
let prev = { x: body.x, y: body.y, z: body.z };
let testMove = null;

document.getElementById('splash').hidden = true;
document.getElementById('game').hidden = false;
const canvas = document.getElementById('view');
const renderer = createRenderer(canvas, map, { low });
const opts = { sensitivity: () => 1, maxPitch: C.MAX_PITCH, onUse: (d) => d !== device && setDevice(d) };
const desktop = createDesktopInput(canvas, look, opts);
const touch = createTouchInput(document.getElementById('touch'), look, opts);
addEventListener('mousedown', (e) => { if (!e.sourceCapabilities?.firesTouchEvents) opts.onUse('desktop'); });

function currentMove() {
  if (testMove) return testMove;
  return touch.active() ? touch.move() : desktop.move();
}

let fps = 0, frames = 0, fpsT = performance.now(), slow = 0;
let acc = 0, last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  acc += Math.min(0.25, (now - last) / 1000);
  last = now;
  while (acc >= DT) {
    prev = { x: body.x, y: body.y, z: body.z };
    stepBody(map, body, { move: currentMove(), yaw: look.yaw, jump: look.jumpQueued }, DT);
    look.jumpQueued = false;
    acc -= DT;
  }
  const a = acc / DT;
  renderer.render({ x: prev.x + (body.x - prev.x) * a, y: prev.y + (body.y - prev.y) * a, z: prev.z + (body.z - prev.z) * a }, C.EYE_HEIGHT, look.yaw, look.pitch);
  frames++;
  if (now - fpsT >= 1000) {
    fps = Math.round((frames * 1000) / (now - fpsT));
    frames = 0; fpsT = now;
    slow = fps < (device === 'desktop' ? 50 : 30) ? slow + 1 : 0;
    if (slow >= 2 && renderer.lowerResolution()) slow = 0; // tự hạ chất lượng khi FPS thấp
  }
}
requestAnimationFrame(frame);

if (TEST) {
  window.__game = {
    get screen() { return 'game'; },
    get map() { return map.id; },
    get pos() { return { x: body.x, y: body.y, z: body.z }; },
    get yaw() { return look.yaw; },
    get pitch() { return look.pitch; },
    get onGround() { return body.onGround; },
    get fps() { return fps; },
    get device() { return device; },
    get pixelRatio() { return renderer.pixelRatio; },
  };
  window.__test = {
    move(dx, dz, ms = 1000) { testMove = [dx, dz]; return new Promise((r) => setTimeout(() => { testMove = null; r(); }, ms)); },
    look(yaw, pitch = 0) { look.yaw = yaw; look.pitch = pitch; },
    jump() { look.jumpQueued = true; },
  };
}
