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
  const Y = L.suelo,
    q = amanecer(),
    f = g.createLinearGradient(0, 0, 0, Y);
  // cada altura del cielo: de noche, a mitad de la ruta y con todo ganado
  f.addColorStop(0, tono(['#071a24', '#14284f', '#2b3f73'], q));
  f.addColorStop(0.45, tono(['#123840', '#3a4775', '#8a5a86'], q));
  f.addColorStop(0.78, tono(['#1a4b56', '#80587f', '#e8875a'], q));
  f.addColorStop(1, tono(['#1f5560', '#c47a72', '#ffd07a'], q));
  g.fillStyle = f;
  g.fillRect(0, 0, w, hh);
  const r = semilla('patio');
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
  // piso de tierra colorada
  const t = g.createLinearGradient(0, Y, 0, hh);
  t.addColorStop(0, tono(['#8a3f26', '#a24d2e'], q));
  t.addColorStop(1, tono(['#3a1a14', '#4d2219'], q));
  g.fillStyle = t;
  g.fillRect(0, Y, w, hh - Y);
  g.fillStyle = '#5a2618';
  for (let i = 0; i < 46; i++) ov(g, r() * w, Y + 6 + r() * (hh - Y), 2 + r() * 5, 1 + r() * 1.6, '#5a261880');
  const luz = (x, y, R0, a) => {
    const q = g.createRadialGradient(x, y, 2, x, y, R0);
    q.addColorStop(0, `rgba(255,186,96,${a})`);
    q.addColorStop(1, 'rgba(255,150,60,0)');
    g.fillStyle = q;
    g.fillRect(x - R0, y - R0, R0 * 2, R0 * 2);
  };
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
    for (let i = 0; i < 8; i++) ov(g, Math.cos(i * 0.785) * 25, Math.sin(i * 0.785) * 8, 6, 4.4, i % 2 ? '#7a6a62' : '#94847a');
    li(g, 'M-16 1L16 -6M-16 -6L16 1', '#4a2a1a', 6);
    pa(g, 'M-15 -3Q-22 -22 -8 -32Q-9 -20 -2 -24Q-4 -42 8 -52Q5 -36 14 -28Q22 -16 14 -3Z', '#ff8a30');
    pa(g, 'M-8 -3Q-11 -15 -3 -20Q1 -30 5 -32Q4 -20 9 -14Q11 -6 7 -3Z', '#ffd86a');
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
        ? { luna: P(0.55, 0.1), rancho: P(0.22, 0.52), cartel: P(0.55, 0.5), arbol: P(0.84, 0.5), mesa: P(0.14, 0.89), fogon: P(0.42, 0.87), pj: P(0.57, 0.9), tronco: P(0.84, 0.89) }
        : { luna: P(0.55, 0.12), rancho: P(0.29, 0.5), arbol: P(0.79, 0.485), cartel: P(0.77, 0.73), mesa: P(0.18, 0.715), tronco: P(0.18, 0.92), fogon: P(0.44, 0.88), pj: P(0.61, 0.905) })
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
  giro = requestAnimationFrame(ponPatio);
});
