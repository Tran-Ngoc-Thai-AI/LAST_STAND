// Âm thanh tự tạo bằng WebAudio (không dùng file âm thanh nào): súng, dao, bước chân, nhặt đồ, trúng đạn.
// Âm thanh 3D: PannerNode đặt ở vị trí sự kiện, tai nghe đặt ở camera.
// iOS/Safari chỉ cho phát sau lần chạm đầu tiên → AudioContext được tạo/mở khóa trong sự kiện chạm/bấm/phím.
const SHOT = { // tần số lọc, độ dài (s), độ to, tiếng "bụp" trầm
  pistol: [2400, 0.16, 0.7, 140], revolver: [1600, 0.32, 1, 90], smg: [2800, 0.1, 0.55, 160],
  shotgun: [1200, 0.38, 1, 70], sniper: [1900, 0.5, 1, 60],
  rifle: [2100, 0.2, 0.75, 110], ak47: [1800, 0.22, 0.85, 100], bullpup: [2300, 0.16, 0.65, 130], smg2: [3000, 0.09, 0.5, 170],
  sawedoff: [1000, 0.42, 1, 60], marksman: [2000, 0.36, 0.9, 80],
};

export function createAudio() {
  let ctx = null, master = null, noise = null, volume = 0.7, played = 0;

  function unlock() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!ctx && AC) {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = volume;
      master.connect(ctx.destination);
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx?.state === 'suspended') ctx.resume().catch(() => {});
  }
  for (const ev of ['pointerdown', 'touchend', 'keydown']) addEventListener(ev, unlock, { capture: true, passive: true });

  const ready = () => ctx && ctx.state === 'running';

  // Nút ra: có vị trí thì qua panner 3D, không thì thẳng vào loa.
  function out(pos) {
    if (!pos) return master;
    const p = ctx.createPanner();
    p.panningModel = 'equalpower';
    p.distanceModel = 'inverse';
    p.refDistance = 3; p.maxDistance = 80; p.rolloffFactor = 1.2;
    if (p.positionX) { p.positionX.value = pos[0]; p.positionY.value = pos[1]; p.positionZ.value = pos[2]; } else p.setPosition(...pos);
    p.connect(master);
    return p;
  }
  function burst(dest, { freq, type = 'lowpass', dur, gain, q = 0.8, sweep }) {
    const t = ctx.currentTime, src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = noise;
    f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
    if (sweep) f.frequency.exponentialRampToValueAtTime(sweep, t + dur);
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(f).connect(g).connect(dest);
    src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.02);
  }
  function tone(dest, { freq, to, dur, gain, type = 'sine', at = 0 }) {
    const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(dest);
    o.start(t); o.stop(t + dur + 0.02);
  }

  const SOUNDS = {
    shot(dest, weapon) {
      if (weapon === 'knife') return burst(dest, { freq: 2400, type: 'bandpass', dur: 0.1, gain: 0.3, q: 3, sweep: 1200 });
      const [f, dur, gain, thump] = SHOT[weapon] ?? SHOT.pistol;
      burst(dest, { freq: f, dur, gain });
      tone(dest, { freq: thump, to: 40, dur: dur * 0.8, gain: gain * 0.8 });
    },
    step(dest) { burst(dest, { freq: 380, dur: 0.07, gain: 0.25 }); },
    pickup(dest) { tone(dest, { freq: 660, dur: 0.08, gain: 0.3, type: 'square' }); tone(dest, { freq: 990, dur: 0.12, gain: 0.3, type: 'square', at: 0.08 }); },
    hit(dest) { tone(dest, { freq: 160, to: 60, dur: 0.12, gain: 0.6 }); burst(dest, { freq: 700, dur: 0.06, gain: 0.3 }); },
    hitmark(dest) { tone(dest, { freq: 1700, dur: 0.05, gain: 0.25, type: 'triangle' }); },
    beep(dest) { tone(dest, { freq: 1300, dur: 0.09, gain: 0.5, type: 'square' }); },
    boom(dest) { burst(dest, { freq: 500, dur: 1.6, gain: 1, sweep: 60 }); tone(dest, { freq: 70, to: 25, dur: 1.4, gain: 1 }); },
    drop(dest) { tone(dest, { freq: 520, to: 260, dur: 0.25, gain: 0.3, type: 'square' }); },
    death(dest) { tone(dest, { freq: 300, to: 70, dur: 0.6, gain: 0.4, type: 'sawtooth' }); },
  };

  return {
    // kind: tên âm thanh; pos: [x,y,z] để nghe 3D (bỏ trống = phát ngay bên tai)
    play(kind, pos, arg) {
      if (!ready() || !SOUNDS[kind] || volume <= 0) return;
      SOUNDS[kind](out(pos), arg);
      played++;
    },
    listener(x, y, z, yaw) {
      if (!ready()) return;
      const l = ctx.listener, fx = -Math.sin(yaw), fz = -Math.cos(yaw);
      if (l.positionX) {
        l.positionX.value = x; l.positionY.value = y; l.positionZ.value = z;
        l.forwardX.value = fx; l.forwardY.value = 0; l.forwardZ.value = fz;
        l.upX.value = 0; l.upY.value = 1; l.upZ.value = 0;
      } else { l.setPosition(x, y, z); l.setOrientation(fx, 0, fz, 0, 1, 0); }
    },
    setVolume(v) { volume = v; if (master) master.gain.value = v; },
    unlock,
    get state() { return ctx ? ctx.state : 'locked'; },
    get played() { return played; },
  };
}
