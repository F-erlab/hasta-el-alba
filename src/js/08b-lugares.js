// Lugares: lo propio de cada uno. Esteros con agua, Selva con copas y claros, Ruinas con columnas, Chaco con estampidas y Cementerio con tierra removida.
/* Las novedades de la noche, por grupo. En 0, ese grupo queda como antes: sirve para medir la dificultad.
   golpe: cuánto más fuerte pegan las criaturas. Lo nuevo da más respiros; con 1.2 se ganan tantas noches como en la v54. */
const NUEVO = { lugares: 1, jefes: 1, golpe: 1.2 };
/* Lo que hay en el suelo sale de la posición (como los decorados), así no hace falta guardarlo.
   Cada casilla tiene a lo sumo una cosa y entra entera, así alcanza con mirar una sola casilla. */
const nuevoX = () => ({
  cl: {}, // vida que ya dio cada claro
  rot: {}, // columnas rotas
  fr: [], // franjas de estampida
  est: 32, // segundo de la próxima estampida
  tum: 14, // segundo de la próxima tierra removida
  ag: 0, // cuánto falta para que suelten las manos
  pin: null, // pindó
  bas: null, // bastón
  ola: null, // marea
  sil: [], // sombras falsas
  oscK: 0, // cuánto bajó la luz en el apagón
  pzt: 0 // 1 si las criaturas se apartan porque Teju descansa
});
const CON_ALGO = ['esteros', 'selva', 'ruinas', 'chaco', 'cemen'];
const enLugar = k => NUEVO.lugares && G.m.id === k && !G.demo && !G.intro && CON_ALGO.includes(k);
const casillas = new Map();
function casilla(tipo, tam, i, j, f) {
  const k = tipo + i + ',' + j;
  let c = casillas.get(k);
  if (c === undefined) {
    if (casillas.size > 4000) casillas.clear();
    casillas.set(k, (c = f(hash(i * 7 + tipo.length * 131, j * 13 + tam), i * tam, j * tam, i + ',' + j)));
  }
  return c;
}
const T_AGUA = 300,
  T_COL = 210,
  T_COPA = 200,
  T_CLARO = 760;
const frac = (q, n) => ((q >>> n) & 255) / 255;
const charcoEn = (i, j) =>
  casilla('a', T_AGUA, i, j, (q, x, y) => {
    if (q % 100 > 58 || (Math.abs(x + 150) < 200 && Math.abs(y + 150) < 200)) return null;
    const a = 78 + frac(q, 8) * 62,
      b = a * 0.66;
    return { x: x + a + 4 + frac(q, 16) * (T_AGUA - 2 * a - 8), y: y + b + 4 + frac(q, 24) * (T_AGUA - 2 * b - 8), a, b };
  });
function enAgua(x, y) {
  const c = charcoEn(Math.floor(x / T_AGUA), Math.floor(y / T_AGUA));
  if (!c) return false;
  const u = (x - c.x) / c.a,
    v = (y - c.y) / c.b;
  return u * u + v * v < 1;
}
const R_COL = 17;
const columnaEn = (i, j) =>
  casilla('c', T_COL, i, j, (q, x, y, k) => {
    if (q % 100 > 55) return null;
    const c = { x: x + 48 + frac(q, 8) * (T_COL - 96), y: y + 48 + frac(q, 16) * (T_COL - 96), k, v: (q >>> 24) % 3 };
    return hyp(c.x, c.y) < 90 ? null : c;
  });
/* devuelve la columna que toca ese círculo */
function chocaCol(x, y, r) {
  const c = columnaEn(Math.floor(x / T_COL), Math.floor(y / T_COL));
  if (!c || G.x.rot[c.k]) return null;
  return (x - c.x) ** 2 + (y - c.y) ** 2 < (r + R_COL) ** 2 ? c : null;
}
/* corre algo fuera de la columna y lo hace resbalar hacia un costado: nadie queda trabado */
function saca(o, c, r, dt, m = 1) {
  let dx = o.x - c.x,
    dy = o.y - c.y,
    d = hyp(dx, dy);
  if (d < 0.01) [dx, dy, d] = [1, 0, 1];
  const f = r + R_COL;
  o.x = c.x + (dx / d) * f;
  o.y = c.y + (dy / d) * f;
  if (m) {
    const px = G.p.x - o.x,
      py = G.p.y - o.y,
      s = dx * py - dy * px > 0 ? 1 : -1; // hacia el lado más corto
    o.x += (-dy / d) * s * 46 * dt;
    o.y += (dx / d) * s * 46 * dt;
  }
}
const claroEn = (i, j) =>
  casilla('l', T_CLARO, i, j, (q, x, y, k) => ({ x: x + 200 + frac(q, 8) * (T_CLARO - 400), y: y + 200 + frac(q, 16) * (T_CLARO - 400), r: 118, k }));
const V_CLARO = 20; // vida que da cada claro
function claroCerca(x, y, conVida) {
  let m = null,
    md = 1e9;
  const i0 = Math.floor(x / T_CLARO),
    j0 = Math.floor(y / T_CLARO);
  for (let i = i0 - 1; i <= i0 + 1; i++)
    for (let j = j0 - 1; j <= j0 + 1; j++) {
      const c = claroEn(i, j),
        d = hyp(c.x - x, c.y - y);
      if (d < md && !(conVida && (G.x.cl[c.k] || 0) >= V_CLARO)) [md, m] = [d, c];
    }
  return m && { c: m, d: md };
}
const copaEn = (i, j) =>
  casilla('o', T_COPA, i, j, (q, x, y) => {
    if (q % 100 > 52) return null;
    const c = { x: x + 30 + frac(q, 8) * (T_COPA - 60), y: y + 30 + frac(q, 16) * (T_COPA - 60), v: (q >>> 24) % 3 };
    if (hyp(c.x, c.y) < 170) return null;
    const l = claroCerca(c.x, c.y);
    return l && l.d < l.c.r + 78 ? null : c;
  });
const AGUATICAS = new Set(['sapo', 'yacare', 'mosquito', 'pirai', 'mbopi', 'carancho', 'lechuza', 'anima', 'pora', 'seg', 'segm']);
const PASAN = new Set(['mbopi', 'carancho', 'anima', 'pora', 'mosquito', 'remolino', 'cantaro', 'seg', 'segm']);

/* velocidad del jugador según dónde pisa */
function pasoJugador(dt) {
  const x = G.x,
    p = G.p;
  let k = x.ag > 0 ? 0.55 : 1; // las manos del cementerio frenan
  if (enLugar('esteros') && enAgua(p.x, p.y + 14)) {
    k *= 0.8;
    x.on = (x.on || 0) - dt;
    if (x.on <= 0) {
      x.on = 0.32;
      G.ef.push({ t: 'ondita', x: p.x, y: p.y + 15, r: 26, l: 0.8, m: 0.8 });
    }
  }
  return k;
}
/* criaturas: el agua las frena y las columnas las paran */
const frenoLugar = e => (enLugar('esteros') && !e.jf && !AGUATICAS.has(e.t) && enAgua(e.x, e.y + e.r * 0.7) ? 0.74 : 1);
function terrenoCriatura(e, dt) {
  if (PASAN.has(e.t)) return;
  if (e.jf) {
    // solo una embestida rompe la columna
    if (e.es !== 2 || e.int) return;
    const c = chocaCol(e.x, e.y, e.r * 0.75);
    if (!c) return;
    G.x.rot[c.k] = 1;
    chispas(c.x, c.y - 20, '#b47a5e', 26, 170);
    G.tem = Math.max(G.tem, 0.35);
    son('bomba');
    aturde(e, 1.5);
    return;
  }
  const r = Math.min(e.r, 20) * 0.7,
    c = chocaCol(e.x, e.y, r);
  if (!c) return;
  saca(e, c, r, dt, !e.rx);
  if (e.es === 2) {
    e.es = 0;
    e.cd = 2.2;
    e.rep = 0;
    e.at = 0.9;
    chispas(e.x, e.y, '#e6c58e', 6, 90);
  }
}
/* deja quieta a una criatura; a los jefes además les entra más daño */
function aturde(e, s) {
  e.at = s;
  e.es = 0;
  e.rep = 0;
  e.cd = Math.max(e.cd, s + 0.6);
  if (e.jf) {
    e.vul = G.t + s;
    texto(e.x, e.y - e.r - 24, 'Mareado', '#ffe09a', 1);
  }
}

/* lo que pasa en cada lugar con el tiempo */
function pasoLugar(dt) {
  const x = G.x,
    p = G.p;
  if (enLugar('ruinas')) {
    for (const b of G.eb) if (!b.lz && !b.hm && chocaCol(b.x, b.y, 4)) ((b.l = 0), chispas(b.x, b.y, '#b47a5e', 3, 60));
  }
  if (enLugar('selva')) {
    const l = claroCerca(p.x, p.y),
      dio = l && (x.cl[l.c.k] || 0);
    x.enCl = l && l.d < l.c.r ? 1 : 0;
    if (x.enCl && dio < V_CLARO && p.hp < G.S.vida) {
      const n = Math.min(3 * dt, V_CLARO - dio);
      x.cl[l.c.k] = dio + n;
      cura(n);
      x.ch = (x.ch || 0) - dt;
      if (x.ch <= 0) {
        x.ch = 0.9;
        texto(p.x, p.y - 30, '+3', '#9fe08f');
      }
      if (x.cl[l.c.k] >= V_CLARO) aviso('Este claro ya te dio su descanso');
    }
  }
  if (enLugar('chaco')) {
    if (G.jefe) x.est = Math.max(x.est, G.t + 8); // con un jefe encima no se suma otro peligro
    else if (G.t >= x.est && !(G.paz > 0)) {
      x.est = G.t + 34;
      estampida();
    }
    for (const f of x.fr) {
      f.w -= dt;
      if (f.w <= 0 && !f.z) {
        f.z = 1;
        const c = Math.cos(f.a),
          s = Math.sin(f.a),
          n = 5;
        for (let i = 0; i < n; i++)
          crea('tatu', f.x - c * (f.l + i * 46), f.y - s * (f.l + i * 46), { rx: c * 340, ry: s * 340, vida: (f.l * 2 + 260) / 340, es: 2, an: f.a });
        son('tajo');
      }
    }
    deja(x.fr, f => f.w > -1.6);
  }
  if (x.ag > 0) x.ag -= dt;
  if (enLugar('cemen')) {
    if (G.hz.some(h => h.k === 'tumba' && h.w <= 0 && h.l > 0 && hyp(h.x - p.x, h.y - p.y) < h.r + 6)) {
      if (!(x.ag > 0)) {
        texto(p.x, p.y - 46, '¡Te agarraron!', '#d9c0ff', 1);
        son('golpe');
        vib(40);
      }
      x.ag = 0.35;
    }
    if (G.jefe) x.tum = Math.max(x.tum, G.t + 6);
    else if (G.t >= x.tum) {
      x.tum = G.t + 10;
      tierraRemovida();
    }
  }
}
function estampida() {
  // tres franjas separadas, una sobre el jugador: entre una y otra siempre hay lugar para pararse
  const a = pick([0, Math.PI, Math.PI / 2, -Math.PI / 2]) + rnd(-0.35, 0.35),
    l = hyp(W, H) / 2 / Z + 40;
  for (const k of [-1, 0, 1]) G.x.fr.push({ x: G.p.x - Math.sin(a) * k * 135, y: G.p.y + Math.cos(a) * k * 135, a, l, w: 1.6, an: 26 });
  aviso('Tiembla el suelo: estampida');
  son('jefe', 0.5);
}
function tierraRemovida() {
  const p = G.p,
    b = p.mov ? Math.atan2(p.dy, p.dx) + rnd(-0.3, 0.3) : R() * TAU;
  // una donde estás, una hacia donde vas y otra al costado, siempre con paso libre. El daño ya cuenta tu armadura
  for (const [d, k] of [[0, 0], [128, 0], [128, 2.4]]) peligro(p.x + Math.cos(b + k) * d, p.y + Math.sin(b + k) * d, 48, 1.7, 4.2, 9 * (1 + G.n * 0.2) + G.S.arm, 'tumba');
}

/* las manos también lastiman a las criaturas */
function pasoManos(dt) {
  for (const h of G.hz)
    if (h.k === 'tumba' && h.w <= 0) {
      h.tk = (h.tk || 0) - dt;
      if (h.tk <= 0) {
        h.tk = 0.5;
        for (const e of cerca(h.x, h.y, h.r)) if (!e.jf) pega(e, 6 * dur());
      }
    }
}
/* el jugador no atraviesa las columnas */
function pasoColumnas(dt) {
  if (!enLugar('ruinas')) return;
  const p = G.p,
    c = chocaCol(p.x, p.y + 8, 9);
  if (!c) return;
  const o = { x: p.x, y: p.y + 8 };
  saca(o, c, 9, dt, 0);
  if (p.mov) {
    // caminando de frente contra la columna, el cuerpo resbala solo hacia un lado
    const nx = (o.x - c.x) / (9 + R_COL),
      ny = (o.y - c.y) / (9 + R_COL),
      s = nx * p.dy - ny * p.dx >= 0 ? 1 : -1,
      f = Math.max(0, -(nx * p.dx + ny * p.dy)) * 95 * dt;
    o.x += -ny * s * f;
    o.y += nx * s * f;
  }
  p.x = o.x;
  p.y = o.y - 8;
}
/* todo lo propio de lugares y jefes que avanza en cada paso */
function pasoX(dt) {
  if (G.demo || G.intro) return;
  pasoLugar(dt);
  pasoJefes(dt);
  pasoManos(dt);
  pasoColumnas(dt);
}

/* ───────── dibujo de los lugares ───────── */
const COL_S = [],
  COPA_S = [];
function figurasLugar() {
  if (COL_S.length) return;
  for (let v = 0; v < 3; v++)
    COL_S.push(
      lienzo(56, 92, 3, g => {
        const al = [10, 22, 4][v];
        ov(g, 28, 84, 21, 6.5, '#0006');
        pa(g, 'M8 84V76H48V84Q28 90 8 84Z', '#6f3d2e');
        pa(g, 'M8 76H48V79H8Z', '#a5604a');
        pa(g, `M14 77V${al + 8}H42V77Z`, '#9a5a44');
        pa(g, `M14 77V${al + 8}H21V77Z`, '#bd8266');
        pa(g, `M36 77V${al + 8}H42V77Z`, '#7a4434');
        li(g, `M14 ${al + 28}H42M14 ${al + 50}H42`, '#6a3a2a', 1.4);
        if (v === 1) pa(g, `M14 ${al + 9}L18 ${al - 3}L25 ${al + 5}L31 ${al - 6}L42 ${al + 9}Z`, '#9a5a44');
        else {
          pa(g, `M9 ${al + 9}V${al + 1}H47V${al + 9}Z`, '#a5604a');
          pa(g, `M9 ${al + 3}V${al + 1}H47V${al + 3}Z`, '#cf9678');
          // flor de las misiones tallada
          ov(g, 28, al + 18, 4.4, 4.4, '#7a4434');
          for (let i = 0; i < 6; i++) ov(g, 28 + Math.cos((i / 6) * TAU) * 5, al + 18 + Math.sin((i / 6) * TAU) * 5, 1.7, 1.7, '#cf9678');
        }
        li(g, 'M12 80Q17 66 14 55M44 80Q40 70 43 60', '#4f6a3a', 2);
        ov(g, 15, 62, 3, 1.8, '#6a8448', 0.6);
        ov(g, 42, 68, 3, 1.8, '#6a8448', -0.6);
      })
    );
  COL_S.push(
    lienzo(56, 40, 3, g => {
      ov(g, 28, 30, 22, 7, '#0005');
      for (const [x, y, a] of [[16, 28, 9], [36, 30, 11], [27, 20, 8]]) {
        pa(g, `M${x - a} ${y + 4}L${x - a * 0.7} ${y - 7}H${x + a * 0.8}L${x + a} ${y + 4}Z`, '#8a4c3a');
        pa(g, `M${x - a * 0.7} ${y - 7}H${x + a * 0.8}L${x + a * 0.5} ${y - 4}H${x - a * 0.8}Z`, '#bd8266');
      }
    })
  );
  for (let v = 0; v < 3; v++)
    COPA_S.push(
      lienzo(190, 160, 2, g => {
        const T = [['#0f2a1c', '#1c4429', '#2d6238'], ['#12301a', '#24502a', '#3b7040'], ['#0d2622', '#184038', '#286052']][v];
        let s = 11 + v * 37;
        const rn = () => ((s = (s * 16807) % 2147483647) / 2147483647);
        for (const [c, n, k] of [[T[0], 15, 1], [T[1], 13, 0.8], [T[2], 10, 0.55]])
          for (let i = 0; i < n; i++) {
            const a = rn() * TAU,
              d = Math.sqrt(rn()) * 52 * k,
              r = 27 - k * 3 + rn() * 9;
            ov(g, 95 + Math.cos(a) * d * 1.18, 80 - (1 - k) * 14 + Math.sin(a) * d * 0.9, r * (0.6 + k * 0.4), r * 0.78 * (0.6 + k * 0.4), c, a);
          }
        g.lineCap = 'round';
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * TAU + v;
          li(g, `M95 74Q${95 + Math.cos(a) * 32} ${66 + Math.sin(a) * 20} ${95 + Math.cos(a) * 60} ${80 + Math.sin(a) * 44}`, T[2] + 'aa', 2.4);
        }
      })
    );
}
/* recorre las casillas que se ven */
function porCasilla(tam, x0, y0, x1, y1, m, f) {
  for (let i = Math.floor((x0 - m) / tam); i <= (x1 + m) / tam; i++) for (let j = Math.floor((y0 - m) / tam); j <= (y1 + m) / tam; j++) f(i, j);
}
function sueloLugar(x0, y0, x1, y1, t) {
  figurasLugar();
  if (enLugar('esteros')) {
    const l = [];
    porCasilla(T_AGUA, x0, y0, x1, y1, 0, (i, j) => {
      const c = charcoEn(i, j);
      if (c) l.push(c);
    });
    const capa = (k, col, al) => {
      cx.globalAlpha = al;
      cx.fillStyle = col;
      cx.beginPath();
      for (const c of l) {
        cx.moveTo(c.x + c.a * k, c.y);
        cx.ellipse(c.x, c.y, c.a * k, c.b * k, 0, 0, TAU);
      }
      cx.fill();
    };
    capa(1.04, '#6a7a4a', 0.4);
    capa(1, '#1f4a58', 0.92);
    capa(0.8, '#2b6272', 0.75);
    // reflejos quietos si se redujo el movimiento
    cx.globalAlpha = 0.5;
    cx.strokeStyle = '#9fd0d8';
    cx.lineWidth = 1.6;
    cx.lineCap = 'round';
    cx.beginPath();
    for (const c of l)
      for (let i = 0; i < 3; i++) {
        const s = D.des ? 0 : Math.sin(t * 0.9 + c.x + i * 2) * 5,
          y = c.y + (i - 1) * c.b * 0.42,
          w = c.a * (0.24 - Math.abs(i - 1) * 0.06);
        cx.moveTo(c.x - w + s + (i - 1) * 16, y);
        cx.quadraticCurveTo(c.x + s + (i - 1) * 16, y - 3, c.x + w + s + (i - 1) * 16, y);
      }
    cx.stroke();
    cx.globalAlpha = 1;
  }
  if (enLugar('selva'))
    porCasilla(T_CLARO, x0, y0, x1, y1, 130, (i, j) => {
      const c = claroEn(i, j);
      const q = 1 - (G.x.cl[c.k] || 0) / V_CLARO;
      cx.globalAlpha = 0.5;
      ov(cx, c.x, c.y, c.r, c.r * 0.78, '#3f6a34');
      cx.globalAlpha = 0.45;
      ov(cx, c.x, c.y - 4, c.r * 0.72, c.r * 0.54, '#5a8a44');
      cx.globalAlpha = 1;
      for (let n = 0; n < 12; n++) {
        const a = (n / 12) * TAU + i,
          x = c.x + Math.cos(a) * c.r * 0.94,
          y = c.y + Math.sin(a) * c.r * 0.73;
        ov(cx, x, y, 3.4, 2.8, q > 0.01 ? (n % 3 ? '#f4e8d0' : '#e0b0e0') : '#7a8a6a');
        ov(cx, x, y, 1.3, 1.1, q > 0.01 ? '#ffc45e' : '#5a6a4a');
      }
      if (q > 0.01) {
        cx.globalCompositeOperation = 'lighter';
        halo(LUZV, c.x, c.y, c.r * 1.15, 0.2 + 0.18 * q);
        cx.globalAlpha = 1;
        cx.globalCompositeOperation = 'source-over';
      }
    });
  if (enLugar('ruinas'))
    for (const k in G.x.rot) {
      const [i, j] = k.split(',').map(Number),
        c = columnaEn(i, j);
      if (c && c.x > x0 - 40 && c.x < x1 + 40 && c.y > y0 - 40 && c.y < y1 + 40) cx.drawImage(red(COL_S[3], dpr * Z), c.x - 28, c.y - 24, 56, 40);
    }
}
/* columnas que se ven, de atrás para adelante, para intercalarlas con las criaturas */
let colsVis = [],
  colsI = 0;
function columnasVisibles(x0, y0, x1, y1) {
  colsVis = [];
  colsI = 0;
  if (!enLugar('ruinas')) return;
  porCasilla(T_COL, x0, y0, x1, y1, 80, (i, j) => {
    const c = columnaEn(i, j);
    if (c && !G.x.rot[c.k]) colsVis.push(c);
  });
  colsVis.sort((a, b) => a.y - b.y);
}
function columnasHasta(y) {
  while (colsI < colsVis.length && colsVis[colsI].y <= y) {
    const c = colsVis[colsI++],
      tapa = Math.abs(G.p.x - c.x) < 26 && G.p.y < c.y && G.p.y > c.y - 74; // si te tapa, se transparenta
    cx.globalAlpha = tapa ? 0.55 : 1;
    cx.drawImage(red(COL_S[c.v], dpr * Z), c.x - 28, c.y - 76, 56, 92);
    cx.globalAlpha = 1;
  }
}
function copasLugar(x0, y0, x1, y1) {
  if (!enLugar('selva')) return;
  const p = G.p,
    j = G.jefe;
  porCasilla(T_COPA, x0, y0, x1, y1, 60, (a, b) => {
    const c = copaEn(a, b);
    if (!c) return;
    // cerca tuyo y cerca del jefe se abre, para no perder nada importante
    let k = clamp((hyp(c.x - p.x, c.y - p.y) - 70) / 110, 0, 1);
    if (j && !j.dead) k = Math.min(k, clamp((hyp(c.x - j.x, c.y - j.y) - 60) / 110, 0.15, 1));
    cx.globalAlpha = 0.16 + 0.62 * k;
    cx.drawImage(red(COPA_S[c.v], dpr * Z), c.x - 95, c.y - 92, 190, 160);
  });
  cx.globalAlpha = 1;
}
function franjas() {
  for (const f of G.x.fr) {
    if (f.w <= 0) continue;
    const c = Math.cos(f.a),
      s = Math.sin(f.a),
      u = 1 - f.w / 1.6;
    cx.lineCap = 'butt';
    cx.globalAlpha = 0.2;
    cx.strokeStyle = '#ff5a3c';
    cx.lineWidth = f.an * 2;
    cx.beginPath();
    cx.moveTo(f.x - c * f.l, f.y - s * f.l);
    cx.lineTo(f.x + c * f.l, f.y + s * f.l);
    cx.stroke();
    // se va llenando desde donde vienen
    cx.globalAlpha = 0.28;
    cx.beginPath();
    cx.moveTo(f.x - c * f.l, f.y - s * f.l);
    cx.lineTo(f.x + c * f.l * (2 * u - 1), f.y + s * f.l * (2 * u - 1));
    cx.stroke();
    cx.globalAlpha = 0.85;
    cx.strokeStyle = '#ffb08a';
    cx.lineWidth = 3;
    cx.beginPath();
    for (let q = -f.l; q < f.l; q += 70) {
      cx.moveTo(f.x + c * q - s * 9, f.y + s * q + c * 9);
      cx.lineTo(f.x + c * (q + 13), f.y + s * (q + 13));
      cx.lineTo(f.x + c * q + s * 9, f.y + s * q - c * 9);
    }
    cx.stroke();
  }
  cx.globalAlpha = 1;
}
/* zonas nuevas ya activas: manos del cementerio y raíces (dibujos en 12c-suelo.js) */
function zonaX(h, t) {
  if (h.k === 'tumba') tumbaX(h, t);
  else raizX(h);
}
