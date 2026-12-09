// Khu xem trước nhân vật ở sảnh: model xoay chậm, đang đứng thở. Chỉ chạy khi sảnh hiện (dừng hẳn khi vào trận).
import * as THREE from '/vendor/three.module.js';
import { makeCharacter, animate } from './characters3d.js';

export function createPreview(canvas) {
  let renderer = null, scene, camera, ch = null, raf = 0, last = 0;
  function init() {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight(0xc8d8ff, 0x3a3020, 1.6), new THREE.AmbientLight(0xffffff, 0.6));
    const sun = new THREE.DirectionalLight(0xffe2b0, 1.6); sun.position.set(2, 4, 3); scene.add(sun);
    camera = new THREE.PerspectiveCamera(30, 1, 0.1, 20);
    camera.position.set(0, 1.05, 4.2); camera.lookAt(0, 0.9, 0);
  }
  function loop(now) {
    raf = requestAnimationFrame(loop);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h || !ch) return;
    if (canvas.width !== Math.round(w * renderer.getPixelRatio())) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
    ch.root.rotation.y = now / 2500;
    animate(ch, { alive: true, speed: 0, pitch: 0 }, Math.min(0.1, (now - (last || now)) / 1000), now);
    last = now;
    renderer.render(scene, camera);
  }
  return {
    // trả false nếu không có model (sảnh ẩn khung xem trước)
    show(models, id, color) {
      if (!renderer) init();
      if (ch) scene.remove(ch.root);
      ch = makeCharacter(models, id, color);
      if (ch) { ch.root.rotation.y = 0; scene.add(ch.root); }
      return !!ch;
    },
    start() { if (!raf) raf = requestAnimationFrame(loop); },
    stop() { cancelAnimationFrame(raf); raf = 0; last = 0; },
  };
}
