// Menú principal: el patio de un rancho, donde cada cosa abre una pantalla.
/* ───────── el patio ───────── */
const acostado = () => matchMedia('(max-height:520px) and (orientation:landscape)').matches;
const fichas = () =>
  h(
    'div',
    { cl: 'fichas' },
    h('span', { 'aria-label': `${totalEst()} de ${NDEP * 3} estrellas` }, `★ ${totalEst()}/${NDEP * 3}`),
    chipRacha(),
    h('span', { cl: 'mon', 'aria-label': D.mon + ' monedas' }, moneda(), miles(D.mon))
  );
const dosR = (t, s, on, cl = '') => h('button', { cl: 'bt dos-r ' + cl, on }, h('span', {}, t), h('small', {}, s));
const subDes = () => {
  const o = reto(hoyPY());
  return `${MAPAS[o.m].n} con ${PERS[o.p].n} · ${jugoHoy() ? 'tu mejor: ' + fmt(mejorHoy()) : 'sin jugar'}`;
};
// cuánto amaneció en el patio: de 0 (ningún departamento ganado) a 1 (todos)
const amanecer = () => Object.keys(DEPTOS).filter(k => (D.ruta[k] | 0) & 1).length / NDEP;
// color intermedio de una lista que va de la noche al día
function tono(l, q) {
  const n = Math.min(l.length - 2, Math.floor(q * (l.length - 1))),
    t = q * (l.length - 1) - n,
    v = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)),
    a = v(l[n]),
    b = v(l[n + 1]);
  return `rgb(${a.map((x, i) => Math.round(x + (b[i] - x) * t)).join()})`;
}
/* el pasto, desde el horizonte (L.suelo) hasta abajo. Los colores siguen al cielo (q) */
function pastoPatio(g, L, w, hh, q, r) {
  const e = L.e,
    Y = L.suelo,
    t = g.createLinearGradient(0, Y, 0, hh);
  t.addColorStop(0, tono(['#23503a', '#3a5c3e', '#7c9446'], q));
  t.addColorStop(0.45, tono(['#1c4230', '#2d4f36', '#577a3a'], q));
  t.addColorStop(1, tono(['#10281f', '#1a3325', '#2f4d2a'], q));
  g.fillStyle = t;
  g.fillRect(0, Y, w, hh - Y);
  // lomitas de pasto más claro y más oscuro
  for (let i = 0; i < 26; i++) {
    const y = Y + 8 + r() * (hh - Y);
    ov(g, r() * w, y, (30 + r() * 60) * e, (4 + r() * 6) * e, i % 2 ? '#ffffff0a' : '#00000014');
  }
  const pasto = (x, y, a) => {
    const c = tono(r() < 0.5 ? ['#3a7350', '#4f7a4c', '#a3b85a'] : ['#15382a', '#24432f', '#456a32'], q);
    li(g, `M${x - 3 * a} ${y - 5 * a}L${x - a} ${y}L${x} ${y - 8 * a}L${x + a} ${y}L${x + 3.4 * a} ${y - 6 * a}`, c, 1.3 * a);
  };
  const n = Math.min(260, (w * (hh - Y)) / 1300);
  for (let i = 0; i < n; i++) {
    const v = r();
    pasto(r() * w, Y + 8 + v * (hh - Y - 8), (0.6 + v * 0.7) * Math.max(0.7, e));
  }
}
/* el piso: pasto, con la tierra colorada solo donde se pisa */
function pisoPatio(g, L, w, hh, q) {
  const r = semilla('suelo'),
    e = L.e,
    Y = L.suelo;
  pastoPatio(g, L, w, hh, q, r);
  // tierra pisada: un caminito de la puerta al fogón, que se ensancha al acercarse, y un claro bajo cada cosa
  const [fx, fy] = L.fogon,
    px = L.rancho[0] - 4 * e,
    py = L.rancho[1],
    m1 = py + (fy - py) * 0.3,
    m2 = py + (fy - py) * 0.4,
    tierra = (mas, c) => {
      const a = (12 + mas) * e,
        b = (34 + mas) * e;
      pa(g, `M${px - a} ${py}C${px - a} ${m1} ${fx - b} ${m2} ${fx - b} ${fy}H${fx + b}C${fx + b} ${m2} ${px + a} ${m1} ${px + a} ${py}Z`, c);
      ov(g, fx + 14 * e, fy + 2 * e, (92 + mas) * e, (26 + mas / 2) * e, c);
      ov(g, L.rancho[0], py + 2 * e, (98 + mas) * e, (14 + mas / 2) * e, c);
      for (const [x, y] of [L.mesa, L.tronco, L.cartel]) ov(g, x, y + 3 * e, (48 + mas) * e, (11 + mas / 2) * e, c);
    };
  tierra(4, tono(['#33342a', '#46422e', '#7a6a38'], q));
  tierra(0, tono(['#6e3a28', '#86462e', '#ad6640'], q));
  // piedritas, y flores del campo en el pasto de los bordes
  for (let i = 0; i < 14; i++) {
    const a = r() * TAU,
      d = 0.5 + r() * 0.4;
    ov(g, fx + (14 + Math.cos(a) * 88 * d) * e, fy + Math.sin(a) * 25 * d * e, (1.5 + r() * 2) * e, (1 + r()) * e, i % 2 ? '#00000030' : '#ffd9b040');
  }
  for (let i = 0; i < 34; i++) {
    const lado = i % 2,
      x = (lado ? 1 - r() * 0.3 : r() * 0.3) * w,
      y = Y + 14 + r() * (hh - Y - 14),
      c = tono([['#b9c4b0', '#d8cfc0', '#fff4d8'], ['#b89a4a', '#d8ac4e', '#ffd75e'], ['#8d6aa0', '#a87ab0', '#d090d0']][i % 3], q),
      a = Math.max(0.8, e);
    li(g, `M${x} ${y}V${y + 5 * a}`, '#2d5a38', a);
    for (const [dx, dy] of [[-1.7, 0], [1.7, 0], [0, -1.7], [0, 1.7]]) ov(g, x + dx * a, y + dy * a, 1.5 * a, 1.5 * a, c);
    ov(g, x, y, a, a, '#c9822e');
  }
}
/* una gallina con sus pollitos, picoteando */
function gallina(g, [x, y], e) {
  g.save();
  g.translate(x, y);
  g.scale(e, e);
  ov(g, 0, 1, 15, 3, '#00000040');
  li(g, 'M-2 -5V1M3 -5V1', '#d98a2e', 1.6);
  pa(g, 'M-15 -20Q-10 -14 -3 -16Q4 -17 8 -25Q13 -27 14 -21Q14 -4 1 -4Q-12 -4 -15 -20Z', '#f2e6d0');
  pa(g, 'M-6 -13Q0 -15 5 -12Q2 -6 -4 -8Z', '#d9c4a0');
  pa(g, 'M8 -25Q8 -30 10 -27Q11 -31 13 -26Z', '#d8402c');
  pa(g, 'M14 -23L18 -21L14 -20Z', '#e8a02e');
  ov(g, 11, -22.5, 0.9, 0.9, '#2a1a10');
  for (const [px, py] of [[21, 3], [29, 0]]) {
    ov(g, px, py + 1, 5, 1.4, '#00000038');
    ov(g, px, py - 3, 4, 3.4, '#ffd75e');
    ov(g, px + 3, py - 7, 2.6, 2.6, '#ffd75e');
    pa(g, `M${px + 5} ${py - 7.6}L${px + 7.6} ${py - 6.6}L${px + 5} ${py - 6}Z`, '#e8862e');
    ov(g, px + 3.7, py - 7.4, 0.6, 0.6, '#2a1a10');
  }
  g.restore();
}
/* el cielo y el monte de fondo: q va de 0 (noche) a 1 (amanecer) */
function cieloPatio(g, L, w, hh, q, r) {
  const Y = L.suelo,
    f = g.createLinearGradient(0, 0, 0, Y);
  // cada altura del cielo: de noche, a mitad de la ruta y con todo ganado
  f.addColorStop(0, tono(['#071a24', '#14284f', '#2b3f73'], q));
  f.addColorStop(0.45, tono(['#123840', '#3a4775', '#8a5a86'], q));
  f.addColorStop(0.78, tono(['#1a4b56', '#80587f', '#e8875a'], q));
  f.addColorStop(1, tono(['#1f5560', '#c47a72', '#ffd07a'], q));
  g.fillStyle = f;
  g.fillRect(0, 0, w, hh);
  // las estrellas y la luna se apagan a medida que aclara
  g.fillStyle = '#e8fff4';
  for (let i = 0; i < 60; i++) {
    g.globalAlpha = (0.25 + r() * 0.6) * (1 - q);
    g.fillRect(r() * w, r() * Y * 0.8, 1.5, 1.5);
  }
  g.globalAlpha = Math.max(0, 1 - q * 1.35);
  ov(g, L.luna[0], L.luna[1], 21, 21, '#f6ecc8');
  ov(g, L.luna[0] - 6, L.luna[1] - 4, 4, 3, '#dccf9f');
  ov(g, L.luna[0] + 6, L.luna[1] + 6, 5, 4, '#dccf9f');
  g.globalAlpha = 1;
  if (q > 0) {
    // el sol sube detrás del monte: primero la claridad, el disco asoma pasada la mitad
    const sx = L.luna[0],
      sy = Y - 34 * q + 22 * L.e * (2 - 3 * q),
      R0 = (90 + 100 * q) * L.e,
      s = g.createRadialGradient(sx, sy, 8, sx, sy, R0);
    s.addColorStop(0, `rgba(255,236,170,${0.95 * q})`);
    s.addColorStop(0.3, `rgba(255,205,120,${0.5 * q})`);
    s.addColorStop(1, 'rgba(255,190,110,0)');
    g.fillStyle = s;
    g.fillRect(0, 0, w, Y);
    ov(g, sx, sy, 30 * L.e, 30 * L.e, tono(['#e8703a', '#ffb45e', '#fff0b8'], q));
    g.globalAlpha = q * 0.4;
    for (const [x, y, a] of [[0.12, 0.42, 34], [0.24, 0.45, 24], [0.86, 0.3, 30], [0.72, 0.27, 20]]) ov(g, w * x, Y * y, a, 4, '#ffc9a0');
    g.globalAlpha = 1;
  }
  // monte de fondo
  for (const [dy, col, a] of [[-26, tono(['#174048', '#3d4252', '#6d5a4e'], q), 20], [-8, tono(['#0f2e35', '#263a3a', '#3f4a38'], q), 15]]) {
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(0, Y + 10);
    for (let x = -10; x <= w + 20; x += 22) g.arc(x, Y + dy, a + r() * 9, Math.PI, 0);
    g.lineTo(w, Y + 10);
    g.fill();
  }
}
function luzPatio(g, x, y, R0, a) {
  const q = g.createRadialGradient(x, y, 2, x, y, R0);
  q.addColorStop(0, `rgba(255,186,96,${a})`);
  q.addColorStop(1, 'rgba(255,150,60,0)');
  g.fillStyle = q;
  g.fillRect(x - R0, y - R0, R0 * 2, R0 * 2);
}
/* las piedras, los leños y la llama del fogón */
function fuegoPatio(g) {
  for (let i = 0; i < 8; i++) ov(g, Math.cos(i * 0.785) * 25, Math.sin(i * 0.785) * 8, 6, 4.4, i % 2 ? '#7a6a62' : '#94847a');
  li(g, 'M-16 1L16 -6M-16 -6L16 1', '#4a2a1a', 6);
  pa(g, 'M-15 -3Q-22 -22 -8 -32Q-9 -20 -2 -24Q-4 -42 8 -52Q5 -36 14 -28Q22 -16 14 -3Z', '#ff8a30');
  pa(g, 'M-8 -3Q-11 -15 -3 -20Q1 -30 5 -32Q4 -20 9 -14Q11 -6 7 -3Z', '#ffd86a');
}
/* el dibujo del patio: rancho, árbol, mesa, tronco, poste y fogón */
function patio(L) {
  const c = h('canvas', { cl: 'patio', 'aria-hidden': 'true' }),
    k = Math.min(2, devicePixelRatio || 1),
    w = innerWidth,
    hh = innerHeight,
    g = c.getContext('2d');
  c.width = w * k;
  c.height = hh * k;
  g.scale(k, k);
  const q = amanecer(),
    r = semilla('patio');
  cieloPatio(g, L, w, hh, q, r);
  pisoPatio(g, L, w, hh, q);
  const luz = (...a) => luzPatio(g, ...a);
  const en = (p, dib) => {
    g.save();
    g.translate(p[0], p[1]);
    g.scale(L.e, L.e);
    dib();
    g.restore();
  };
  const som = (x, y, a) => ov(g, x, y, a, a * 0.2, '#2a100a90');
  // rancho: pared de adobe, puerta con luz y techo de paja
  en(L.rancho, () => {
    som(0, 2, 92);
    pa(g, 'M-74 0V-62H74V0Z', '#c98a5a');
    pa(g, 'M30 0V-62H74V0Z', '#a86a44');
    for (let i = 0; i < 9; i++) li(g, `M${-70 + i * 17} ${-12 - (i % 3) * 17}h9`, '#9a5f3c', 1.6);
    pa(g, 'M-22 0V-46H14V0Z', '#5a2f1c');
    pa(g, 'M-18 0V-42H10V0Z', '#ffd27a');
    pa(g, 'M-18 -16H10V-12H-18Z', '#7a4526');
    pa(g, 'M-62 -44H-38V-24H-62Z', '#5a2f1c');
    pa(g, 'M-59 -41H-41V-27H-59Z', '#ffd27a');
    li(g, 'M-50 -41V-27', '#5a2f1c', 2);
    pa(g, 'M-94 -54L-58 -104H58L94 -54Z', '#b8924e');
    pa(g, 'M22 -104H58L94 -54H40Z', '#8f6c36');
    for (let i = 0; i < 17; i++) li(g, `M${-56 + i * 7} -103L${-90 + i * 11.2} -55`, i % 2 ? '#d3ae66' : '#8a6632', 1.4);
    pa(g, 'M-61 -107H61V-100H-61Z', '#7a5426');
    li(g, 'M-84 -54V0M84 -54V0', '#5a3420', 5);
    g.drawImage(IS.farol, 46, -56, 26, 26);
  });
  luz(L.rancho[0] - 4 * L.e, L.rancho[1] - 14 * L.e, 95 * L.e, 0.5);
  // lapacho en flor, con las medallas colgadas
  en(L.arbol, () => {
    som(0, 2, 44);
    pa(g, 'M-9 0Q-5 -40 -14 -76L-4 -70Q0 -90 4 -70L16 -80Q6 -40 10 0Z', '#4a2a1e');
    const fl = [[-34, -92, 26], [0, -112, 32], [34, -94, 27], [-14, -84, 23], [18, -82, 23]];
    for (const [x, y, a] of fl) ov(g, x, y + 4, a, a * 0.85, '#8a3563');
    for (const [x, y, a] of fl) ov(g, x - 3, y - 2, a * 0.88, a * 0.7, '#c9588f');
    for (let i = 0; i < 34; i++) ov(g, -52 + r() * 104, -132 + r() * 60, 2.6, 2.2, '#f29ac0');
    for (const [x, y] of [[-34, -66], [0, -60], [32, -66]]) {
      li(g, `M${x} ${y - 14}V${y}`, '#e8d9b0', 1.2);
      g.drawImage(IS.medalla, x - 12, y - 4, 24, 24);
    }
  });
  // flores caídas del lapacho
  for (let i = 0; i < 26; i++) {
    const a = r() * TAU,
      d = 12 + r() * 44;
    ov(g, L.arbol[0] + Math.cos(a) * d * L.e, L.arbol[1] + (3 + Math.sin(a) * d * 0.24) * L.e, 2.4 * L.e, 1.5 * L.e, i % 3 ? '#d873a4' : '#f29ac0');
  }
  gallina(g, L.gallina, L.e);
  // mesa con el libro
  en(L.mesa, () => {
    som(0, 2, 40);
    li(g, 'M-28 -26L-32 0M28 -26L32 0', '#4a2a1a', 5);
    pa(g, 'M-40 -34H40V-25H-40Z', '#9a6238');
    pa(g, 'M-40 -28H40V-25H-40Z', '#6a3f22');
    g.drawImage(IS.libro, -28, -68, 40, 40);
    g.drawImage(IS.terere, 10, -60, 27, 27);
  });
  // tronco con el machete clavado
  en(L.tronco, () => {
    som(0, 2, 34);
    pa(g, 'M-25 -24V-4Q0 8 25 -4V-24Z', '#6a4028');
    ov(g, 0, -24, 25, 8, '#c08a54');
    ov(g, 0, -24, 15, 4.6, '#a06c3c');
    ov(g, 0, -24, 6, 2, '#c08a54');
    g.save();
    g.translate(2, -44);
    g.rotate(2.45);
    g.drawImage(IS.machete, -24, -24, 48, 48);
    g.restore();
  });
  // cartel con los encargos
  en(L.cartel, () => {
    som(0, 2, 40);
    li(g, 'M-30 -20V0M30 -20V0', '#4a2a1a', 6);
    pa(g, 'M-48 -78H48V-18H-48Z', '#6a4028');
    pa(g, 'M-43 -73H43V-23H-43Z', '#8a5a34');
    encHoy.forEach((o, i) => {
      g.save();
      g.translate(-27 + i * 27, -49);
      g.rotate([-0.06, 0.04, -0.03][i]);
      pa(g, 'M-11 -17H11V17H-11Z', encListo(o) ? '#ffd27a' : '#f4e8d0');
      li(g, 'M-7 -6H7M-7 0H7M-7 6H3', '#7a5a40', 1.8);
      ov(g, 0, -15, 2.4, 2.4, '#b4452c');
      g.restore();
    });
  });
  // fogón
  luz(L.fogon[0], L.fogon[1] - 10, 170 * L.e, 0.55);
  en(L.fogon, () => {
    som(0, 4, 36);
    fuegoPatio(g);
  });
  en(L.pj, () => {
    som(0, 0, 24);
    g.drawImage(SP[D.p], -SP[D.p].width / 4, -74, SP[D.p].width / 2, SP[D.p].height / 2);
  });
  luz(L.fogon[0], L.fogon[1] - 20, 80 * L.e, 0.3);
  return c;
}
function menuPatio() {
  const hay = leePartida();
  alDiaEnc();
  pant(
    [
      h(
        'header',
        {},
        fichas(),
        h(
          'div',
          { cl: 'tit' },
          h('h1', {}, 'Hasta el alba'),
          h('div', { cl: 'chis' }, NUBE.url ? ico('Top', 'top', top10) : null, ico('Guía', 'gui', guia), ico('Ajustes', 'aju', ajustes))
        )
      ),
      h(
        'main',
        {},
        D.part ? null : h('p', { cl: 'nota' }, (tactil() ? 'Mové con un dedo.' : 'Movete con las flechas o WASD.') + ' Las armas atacan solas.'),
        hay ? dosR('Continuar', `${dondeGuardada(hay)} con ${PERS[hay.q].n} · ${fmt(hay.t)}`, retomar, 'pr') : null,
        bt('Jugar', jugar, hay ? '' : 'pr'),
        dosR('Desafío del día', subDes(), desafio)
      )
    ],
    { cl: '', id: 'menu', crudo: 1, raiz: 1 }
  );
  ponPatio();
}
/* dibuja el patio en lo que queda libre entre el título y los botones, y pone encima lo que se toca */
function ponPatio() {
  const p = $('#menu');
  if (!p) return;
  p.querySelectorAll('.patio,.brasa,.lug').forEach(e => e.remove());
  const m = p.querySelector('main'),
    zt = TXT[D.txt] || 1,
    a = acostado(),
    y0 = p.querySelector('header').getBoundingClientRect().bottom,
    alto = () => (a ? innerHeight : m.getBoundingClientRect().top) - y0;
  // con poco lugar, Jugar y Desafío van en el mismo renglón
  m.classList.remove('junto');
  if (!a && alto() < 340) m.classList.add('junto');
  const al = alto() - (a ? 0 : 12 * zt), // el nombre de abajo no toca los botones
    e = a ? Math.min(1, m.getBoundingClientRect().left / 560, al / 300) : Math.min(1.5, innerWidth / 375, al / 500),
    // en pantallas anchas las cosas quedan juntas, al medio
    w = a ? m.getBoundingClientRect().left : Math.min(innerWidth, Math.max(620 * e, 340)),
    x0 = a ? 0 : (innerWidth - w) / 2,
    P = (x, y) => [x0 + w * x, y0 + al * y],
    L = {
      e,
      suelo: P(0, a ? 0.4 : 0.42)[1],
      ...(a
        ? { luna: P(0.55, 0.1), rancho: P(0.22, 0.52), cartel: P(0.55, 0.5), arbol: P(0.84, 0.5), mesa: P(0.14, 0.89), fogon: P(0.42, 0.87), pj: P(0.57, 0.9), tronco: P(0.84, 0.89), gallina: P(0.36, 0.66) }
        : { luna: P(0.55, 0.12), rancho: P(0.29, 0.5), arbol: P(0.79, 0.485), cartel: P(0.77, 0.73), mesa: P(0.18, 0.715), tronco: P(0.18, 0.92), fogon: P(0.44, 0.88), pj: P(0.61, 0.905), gallina: P(0.49, 0.66) })
    },
    px = v => (v / zt).toFixed(1) + 'px',
    // cada lugar ocupa lo que mide su dibujo; el nombre va al pie
    lugar = ([x, y], an, al, t, on, cl = '') => {
      const lw = Math.max(46, an * e),
        lh = Math.max(46, al * e + 22 * zt);
      return h('button', { cl: 'lug ' + cl, on, style: `left:${px(x - lw / 2)};top:${px(y + 22 * zt - lh)};width:${px(lw)};height:${px(lh)}` }, h('span', {}, t));
    },
    listo = encHoy.some(encListo);
  p.style.setProperty('--lf', px(Math.max(14, Math.min(15 * zt, w * (a ? 0.042 : 0.05))))); // los nombres, sin pasarse del lugar que hay
  p.prepend(patio(L), h('i', { cl: 'brasa', style: `left:${px(L.fogon[0])};top:${px(L.fogon[1] - 20 * e)};width:${px(190 * e)}` }));
  m.before(
    lugar(L.rancho, 160, 100, 'Tienda', abreTienda),
    lugar(L.arbol, 110, 130, 'Logros', logros),
    lugar(L.mesa, 100, 66, 'Bestiario', bestiario),
    lugar(L.tronco, 100, 66, 'Habilidades', habilidades),
    lugar(L.cartel, 104, 78, !listo ? 'Encargos' : e < 0.9 || zt > 1 ? 'Cobrar' : 'Cobrá tu encargo', encargos, listo ? 'listo' : '')
  );
}
// al girar el teléfono se acomoda sin rearmar la pantalla: una ficha abierta queda como está
let giro = 0;
addEventListener('resize', () => {
  cancelAnimationFrame(giro);
  giro = requestAnimationFrame(() => {
    ponPatio();
    ponPausa();
  });
});
