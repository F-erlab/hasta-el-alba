// Suelo: raíces de Kurupi, manos del cementerio y preparación de los dibujos de lugares y jefes.
/* rama que se afina, por una curva de tres puntos */
function ramaX(g, x0, y0, xc, yc, x1, y1, w0, w1, col) {
  const A = [],
    B = [];
  for (let i = 0; i <= 14; i++) {
    const u = i / 14,
      v = 1 - u,
      x = v * v * x0 + 2 * v * u * xc + u * u * x1,
      y = v * v * y0 + 2 * v * u * yc + u * u * y1,
      dx = 2 * v * (xc - x0) + 2 * u * (x1 - xc),
      dy = 2 * v * (yc - y0) + 2 * u * (y1 - yc),
      d = Math.hypot(dx, dy) || 1,
      w = w0 + (w1 - w0) * u;
    A.push([x - (dy / d) * w, y + (dx / d) * w]);
    B.unshift([x + (dy / d) * w, y - (dx / d) * w]);
  }
  g.fillStyle = col;
  g.beginPath();
  for (const [x, y] of A.concat(B)) g.lineTo(x, y);
  g.closePath();
  g.fill();
}

/* ───────── raíces de Kurupi ───────── */
let RAIZ_S, MANO_S;
const RAIZ_P = [
  [[60, 76, 34, 70, 12, 26, 7], [62, 78, 88, 74, 104, 34, 7], [58, 80, 24, 92, 6, 66, 6], [64, 80, 100, 96, 116, 72, 6], [60, 78, 56, 40, 74, 8, 9]],
  [[62, 76, 90, 60, 98, 16, 8], [58, 78, 30, 72, 22, 40, 7], [64, 80, 98, 90, 114, 62, 6], [57, 80, 22, 96, 8, 74, 6], [59, 78, 66, 42, 44, 10, 8]]
];
function figurasSuelo() {
  if (RAIZ_S) return;
  RAIZ_S = RAIZ_P.map((l, v) =>
    lienzo(120, 104, 3, g => {
      g.lineCap = 'round';
      for (const [x0, y0, xc, yc, x1, y1, w] of l) {
        ramaX(g, x0, y0 + 1, xc, yc + 1, x1, y1, w + 1.6, 1.2, '#24140b');
        ramaX(g, x0, y0, xc, yc, x1, y1, w, 0.8, '#6b4526');
        ramaX(g, x0 - w * 0.3, y0 - 1, xc - w * 0.25, yc - 1, x1, y1, w * 0.36, 0.3, '#a9773f');
        // nudos y espinas
        for (const u of [0.35, 0.55, 0.75]) {
          const q = 1 - u,
            x = q * q * x0 + 2 * q * u * xc + u * u * x1,
            y = q * q * y0 + 2 * q * u * yc + u * u * y1,
            s = (u * 20 + v) % 2 < 1 ? -1 : 1,
            e = w * q + 5;
          pa(g, `M${x - 2.6} ${y + 2}L${x + s * e} ${y - 5}L${x + 2.6} ${y + 1.5}Z`, '#e8c890');
        }
        ov(g, x1 + 3, y1 + 2, 4.4, 2.3, '#5f9a4a', 0.6);
        ov(g, x1 - 3, y1 + 3, 4, 2, '#7fbf5a', -0.7);
      }
      // tierra levantada
      for (const [x, y, r, c] of [[42, 84, 8, '#7a3d22'], [56, 90, 10, '#8f4a2a'], [72, 88, 9, '#7a3d22'], [82, 82, 6, '#a5603a'], [34, 78, 5, '#a5603a'], [62, 80, 8, '#5a2c18']])
        pa(g, `M${x - r} ${y + r * 0.4}L${x - r * 0.5} ${y - r * 0.6}L${x + r * 0.4} ${y - r * 0.7}L${x + r} ${y + r * 0.3}L${x} ${y + r * 0.7}Z`, c);
    })
  );
  // mano de hueso que sale del suelo
  MANO_S = lienzo(34, 46, 3, g => {
    g.lineCap = 'round';
    g.lineJoin = 'round';
    for (const [c, w] of [['#2a1f33', 3], ['#e6dcf6', 0]]) {
      li(g, 'M15 45L15.5 28M19.5 45L19 28', c, 3 + w);
      li(g, 'M12 27L7 19L8 11M15 25L13.5 13L15 5M19 25L20 13L22 6M22 27L26 18L29 13M11 30L5 27L3 22', c, 2.6 + w);
      ov(g, 17, 27, 6.4 + w / 2, 5 + w / 2, c);
    }
    for (const [x, y] of [[7, 19], [13.5, 13], [20, 13], [26, 18], [5, 27]]) ov(g, x, y, 1.9, 1.9, '#fff');
    li(g, 'M14 25V30M17 25V31M20 25V30', '#8a78a8', 1);
  });
}
/* mano que sale, se cierra y vuelve a bajar */
function manoX(x, y, al, gi, k) {
  cx.save();
  cx.beginPath();
  cx.rect(x - 24, y - 46, 48, 46);
  cx.clip();
  cx.globalAlpha = k;
  cx.translate(x, y);
  cx.rotate(gi);
  cx.drawImage(red(MANO_S, dpr * Z), -14, -38 * al, 28, 38);
  cx.restore();
}
function tumbaX(h, t) {
  figurasSuelo();
  const k = Math.min(1, h.l * 3);
  cx.globalAlpha = 0.5 * k;
  ov(cx, h.x, h.y, h.r * 1.08, h.r * 0.81, '#4a2f22');
  cx.globalAlpha = 0.88 * k;
  ov(cx, h.x, h.y, h.r, h.r * 0.75, '#1a1222');
  cx.globalAlpha = 0.5 * k;
  ov(cx, h.x, h.y + 3, h.r * 0.7, h.r * 0.48, '#5a3f8a');
  cx.globalAlpha = k;
  for (let i = 0; i < 12; i++) {
    const a = i * 0.5236 + h.y;
    ov(cx, h.x + Math.cos(a) * h.r, h.y + Math.sin(a) * h.r * 0.75, 4 + (i % 3), 3, i % 2 ? '#6b4632' : '#8a5a3e');
  }
  for (let i = 0; i < 7; i++) {
    const a = i * 0.9 + h.x,
      q = i ? 0.66 : 0,
      s = D.des ? 0.85 : 0.72 + 0.28 * Math.sin(t * 4 + i * 1.7);
    manoX(h.x + Math.cos(a) * h.r * q, h.y + Math.sin(a) * h.r * q * 0.68 + 7, s * k, D.des ? 0 : Math.sin(t * 6 + i * 2) * 0.16, k);
  }
  cx.globalAlpha = 1;
}
/* las manos te tienen: se ve sobre el personaje */
function agarre(t) {
  if (!(G.x && G.x.ag > 0)) return;
  figurasSuelo();
  const p = G.p;
  for (const [d, g] of [[-13, 0.4], [0, 0], [13, -0.4]]) manoX(p.x + d, p.y + 25, 0.5, g + (D.des ? 0 : Math.sin(t * 14 + d) * 0.08), 1);
}
function raizX(h) {
  figurasSuelo();
  const u = Math.min(1, Math.max(0, (3 - h.l) / 0.22)),
    v = Math.min(1, h.l / 0.35),
    s = u < 1 ? u * (1.6 - 0.6 * u) : v, // salen de golpe y se hunden al final
    w = h.r * 2.5,
    al = w * 0.867;
  cx.globalAlpha = 0.6 * v;
  ov(cx, h.x, h.y, h.r, h.r * 0.75, '#2a150c');
  cx.strokeStyle = '#ff8a5a';
  cx.lineWidth = 1.6;
  cx.beginPath();
  cx.ellipse(h.x, h.y, h.r, h.r * 0.75, 0, 0, TAU);
  cx.stroke();
  // grietas
  cx.strokeStyle = '#120804';
  cx.lineWidth = 3;
  cx.beginPath();
  for (let i = 0; i < 7; i++) {
    const a = i * 0.9 + h.y,
      c = Math.cos(a) * h.r,
      d = Math.sin(a) * h.r * 0.75;
    cx.moveTo(h.x, h.y);
    cx.lineTo(h.x + c * 0.5 + d * 0.12, h.y + d * 0.5 - c * 0.08);
    cx.lineTo(h.x + c * 0.95, h.y + d * 0.95);
  }
  cx.stroke();
  cx.globalAlpha = 1;
  if (s > 0.03) cx.drawImage(red(RAIZ_S[Math.abs(h.x | 0) % 2], (dpr * Z * w) / 120), h.x - w / 2, h.y + 6 - al * 0.8 * s, w, al * s);
}
/* arma estos dibujos antes de que hagan falta, para que no se corte la primera vez */
function preparaSuelo() {
  figurasLugar();
  figurasJefes();
  figurasSuelo();
}
