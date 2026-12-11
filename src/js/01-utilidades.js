// Utilidades: atajos matemáticos y de la página que usa todo el juego.
/* ───────── utilidades ───────── */
'use strict';

const TAU = Math.PI * 2,
  R = Math.random,
  rnd = (a, b) => a + R() * (b - a),
  clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
  hyp = Math.hypot;
const $ = s => document.querySelector(s),
  pick = a => a[(R() * a.length) | 0],
  tactil = () => matchMedia('(pointer:coarse)').matches;
const fmt = s => {
  s = Math.max(0, s | 0);
  return ((s / 60) | 0) + ':' + String(s % 60).padStart(2, '0');
};
const cv = $('#c'),
  cx = cv.getContext('2d', { alpha: false });
