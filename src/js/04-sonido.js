// Sonido: efectos de sonido y música generada para cada lugar.
/* ───────── sonido ───────── */
let ac,
  gm,
  gs,
  ult = {};
function audioOn() {
  if (!ac) {
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      gs = ac.createGain();
      gm = ac.createGain();
      gs.gain.value = 0.5;
      gm.gain.value = 0.32;
      gs.connect(ac.destination);
      gm.connect(ac.destination);
      prox = ac.currentTime + 0.1;
    } catch (e) {}
  }
  if (ac && ac.state !== 'running') ac.resume().catch(() => {});
}
function nota(f, t, d, v, tipo, dest, f2) {
  const o = ac.createOscillator(),
    g = ac.createGain();
  o.type = tipo;
  o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(v, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g);
  g.connect(dest);
  o.start(t);
  o.stop(t + d + 0.02);
}
let ruidoB;
function ruido(t, d, v, fr, dest) {
  if (!ruidoB) {
    ruidoB = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const a = ruidoB.getChannelData(0);
    for (let i = 0; i < a.length; i++) a[i] = R() * 2 - 1;
  }
  const s = ac.createBufferSource(),
    f = ac.createBiquadFilter(),
    g = ac.createGain();
  s.buffer = ruidoB;
  f.type = 'lowpass';
  f.frequency.value = fr;
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  s.connect(f);
  f.connect(g);
  g.connect(dest);
  s.start(t, R() * 0.4, d + 0.02);
}
const SFX = {
  tiro: t => nota(620, t, 0.06, 0.07, 'triangle', gs, 260),
  tajo: t => ruido(t, 0.12, 0.22, 2600, gs),
  golpe: t => nota(190, t, 0.05, 0.1, 'square', gs, 90),
  muere: t => ruido(t, 0.1, 0.15, 900, gs),
  gema: t => nota(880 + Math.min(G.racha, 14) * 55, t, 0.08, 0.1, 'sine', gs),
  rayo: t => {
    ruido(t, 0.3, 0.35, 1500, gs);
    nota(90, t, 0.25, 0.25, 'sawtooth', gs, 40);
  },
  dano: t => {
    nota(150, t, 0.22, 0.4, 'sawtooth', gs, 55);
    ruido(t, 0.12, 0.3, 700, gs);
  },
  nivel: t => [523, 659, 784, 1047].forEach((f, i) => nota(f, t + i * 0.07, 0.28, 0.2, 'triangle', gs)),
  evo: t =>
    [392, 523, 659, 784, 1047, 1319].forEach((f, i) => nota(f, t + i * 0.08, 0.5, 0.22, 'triangle', gs)),
  toma: t => {
    nota(660, t, 0.1, 0.18, 'triangle', gs);
    nota(990, t + 0.07, 0.16, 0.18, 'triangle', gs);
  },
  boton: t => nota(440, t, 0.05, 0.12, 'triangle', gs, 560),
  jefe: t => {
    nota(220, t, 1.4, 0.3, 'sawtooth', gs, 70);
    nota(330, t + 0.1, 1.3, 0.18, 'sawtooth', gs, 104);
  },
  bomba: t => {
    ruido(t, 0.6, 0.6, 800, gs);
    nota(110, t, 0.5, 0.4, 'sine', gs, 30);
  },
  silbo: t => [1480, 1760, 1480, 2100].forEach((f, i) => nota(f, t + i * 0.14, 0.2, 0.12, 'sine', gs)),
  fin: t => [392, 349, 311, 233].forEach((f, i) => nota(f, t + i * 0.18, 0.5, 0.22, 'triangle', gs)),
  gana: t =>
    [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => nota(f, t + i * 0.13, 0.6, 0.22, 'triangle', gs))
};
function son(k, min = 0.04) {
  if (!D.son || !ac || ac.state !== 'running') return;
  const t = ac.currentTime;
  if (t - (ult[k] || -9) < min) return;
  ult[k] = t;
  SFX[k](t);
}
const vib = n => {
  if (D.vib && navigator.vibrate)
    try {
      navigator.vibrate(n);
    } catch (e) {}
};
/* arpa en 6/8, generada */
let prox = 0,
  paso = 0;
const ACORD = [
  [220, 261.6, 329.6, 440],
  [146.8, 220, 293.7, 349.2],
  [164.8, 207.7, 246.9, 329.6],
  [220, 261.6, 329.6, 440],
  [174.6, 220, 261.6, 349.2],
  [196, 246.9, 293.7, 392],
  [130.8, 196, 261.6, 329.6],
  [164.8, 207.7, 293.7, 329.6]
];
const PAT = [0, 1, 2, 3, 2, 1];
const MUS = {
  monte: { ac: ACORD, ti: 'triangle', v: 1, ri: 1 },
  chaco: {
    ac: [
      [164.8, 196, 246.9, 329.6],
      [174.6, 220, 261.6, 349.2],
      [164.8, 196, 246.9, 329.6],
      [146.8, 174.6, 220, 293.7],
      [130.8, 164.8, 196, 261.6],
      [146.8, 174.6, 220, 293.7],
      [174.6, 220, 261.6, 349.2],
      [164.8, 207.7, 246.9, 329.6]
    ],
    ti: 'square',
    v: 0.42,
    ri: 1.1
  },
  ypa: {
    ac: [
      [174.6, 220, 261.6, 329.6],
      [196, 246.9, 293.7, 329.6],
      [164.8, 196, 246.9, 293.7],
      [220, 261.6, 329.6, 392],
      [174.6, 220, 261.6, 329.6],
      [146.8, 220, 261.6, 349.2],
      [196, 246.9, 293.7, 392],
      [164.8, 207.7, 246.9, 329.6]
    ],
    ti: 'sine',
    v: 1.35,
    ri: 1.22
  },
  cemen: {
    ac: [
      [146.8, 174.6, 220, 293.7],
      [155.6, 196, 233.1, 311.1],
      [146.8, 174.6, 220, 293.7],
      [138.6, 164.8, 220, 277.2],
      [146.8, 174.6, 220, 293.7],
      [116.5, 146.8, 174.6, 233.1],
      [130.8, 164.8, 196, 261.6],
      [138.6, 174.6, 207.7, 277.2]
    ],
    ti: 'sine',
    v: 1.25,
    ri: 1.32,
    campana: 1
  }
};
function musica() {
  if (!ac || ac.state !== 'running' || !D.mus) return;
  if (prox < ac.currentTime - 0.3) prox = ac.currentTime + 0.05;
  const M = MUS[G && G.m && G.m.id] || MUS.monte;
  while (prox < ac.currentTime + 0.18) {
    const a = M.ac[((paso / 12) | 0) % M.ac.length],
      i = paso % 12,
      ju = modo === 'juego',
      bo = ju && G.jefe;
    nota(a[PAT[i % 6]] * (i > 5 && i % 2 ? 2 : 1), prox, 0.7, 0.2 * M.v, M.ti, gm);
    if (i % 6 === 0) nota(a[0] / 2, prox, 0.9, 0.3, 'sine', gm);
    if (ju && G.t > 60 && i % 3 === 0) ruido(prox, 0.06, 0.12, i % 6 ? 1800 : 300, gm);
    if (bo && i % 2 === 0) nota(a[0] / 2, prox, 0.16, 0.16, 'sawtooth', gm);
    if (M.campana && paso % 24 === 0) {
      nota(a[3] * 2, prox, 1.8, 0.12, 'sine', gm);
      nota(a[3] * 5.52, prox, 1.1, 0.035, 'sine', gm);
    }
    if (R() < 0.16) nota(a[3] * pick([1, 1.5, 2]), prox + 0.02, 0.9, 0.1 * M.v, M.ti, gm);
    prox += (bo ? 0.15 : ju ? 0.19 : 0.23) * M.ri;
    paso++;
  }
}
