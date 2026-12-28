// Pausa: un descanso junto al fogón. «Seguir» va siempre abajo, al alcance del pulgar.
/* ───────── pausa ───────── */
function pausa() {
  if (modo !== 'juego' || G.fin > 0) return;
  modo = 'pausa';
  sueltaJ();
  if (G.intro) return pausaIntro();
  const donde = dondeGuardada({ ...G, m: G.m.id }),
    dato = (n, t) => h('span', {}, h('b', {}, n), ' ', t),
    ps = Object.keys(G.ps);
  pantPausa(
    G.dsf || G.ruta ? donde : `${donde} · Noche ${G.n + 1}`,
    [
      h(
        'div',
        { cl: 'pau-datos' },
        G.gano ? dato(fmt(G.t), 'aguantados') : G.t < FIN ? dato(fmt(Math.ceil(FIN - G.t)), 'al último jefe') : dato('¡Ya!', 'último jefe'),
        dato(G.lv, 'nivel'),
        dato(miles(G.kills), G.kills === 1 ? 'vencida' : 'vencidas'),
        dato(miles(Math.round(G.mon)), Math.round(G.mon) === 1 ? 'moneda' : 'monedas')
      ),
      h('div', { cl: 'pau-armas' }, Object.keys(G.w).map(cartaO2)),
      ps.length
        ? h('div', { cl: 'llevas' }, h('h3', {}, 'Objetos'), ps.map(k => h('span', {}, dibujo(k, 60), PASIVOS[k].n + ' ', h('b', { cl: 'niv', 'aria-label': 'nivel ' + G.ps[k] }, String(G.ps[k])))))
        : null,
      llevas()
    ],
    bt('Guardar y salir', guardaYSale),
    bt('Abandonar', confirma)
  );
}
const cartaO2 = k => {
  const l = G.w[k],
    w = ARMAS[k],
    tiene = G.ps[w.pas];
  return h(
    'div',
    { cl: 'carta' + (l > 5 ? ' evo' : '') },
    icono(k, l > 5),
    h(
      'div',
      {},
      h('h3', {}, (l > 5 ? w.evo : w.n) + ' ', l < 6 ? niv(l) : null),
      h('p', { cl: l < 6 && tiene ? 'tiene' : '' }, l > 5 ? w.ed : (tiene ? '✓ Evoluciona con: ' : 'Evoluciona con: ') + PASIVOS[w.pas].n),
      hj(k) ? h('small', {}, textoHerr(k)) : null
    )
  );
};
/* arriba el título y el fogón, al medio lo que se lee (se desliza) y abajo los botones, siempre a la vista */
function pantPausa(sub, cuerpo, ...otros) {
  pant(
    [
      h('header', {}, h('h2', {}, 'En pausa'), h('p', {}, sub)),
      h('div', { cl: 'pau-fogon', 'aria-hidden': 'true' }),
      h('div', { cl: 'pau-cuerpo' }, cuerpo),
      h('footer', {}, otros, bt('Seguir', sigue, 'pr'))
    ],
    { cl: '', id: 'pausa', crudo: 1 }
  );
  ponPausa();
}
/* el fondo: el mismo monte del patio. El cielo aclara a medida que pasa la noche */
function ponPausa() {
  const p = $('#pausa');
  if (!p) return;
  p.querySelectorAll('.patio').forEach(e => e.remove());
  const c = h('canvas', { cl: 'patio', 'aria-hidden': 'true' }),
    k = Math.min(2, devicePixelRatio || 1),
    w = innerWidth,
    hh = innerHeight,
    g = c.getContext('2d'),
    f = p.querySelector('.pau-fogon').getBoundingClientRect(),
    e = Math.min(1.25, f.height / 88, f.width / 118),
    y = f.bottom - 8 * e,
    x = f.left + f.width / 2,
    q = G.gano || G.intro ? 0 : Math.min(1, G.t / FIN) * 0.5,
    L = { e, suelo: Math.max(24, y - 26 * e), luna: acostado() ? [w * 0.93, 34] : [w * 0.54, Math.max(26, y - 80 * e)] },
    en = (dx, dib) => {
      g.save();
      g.translate(x + dx * e, y);
      g.scale(e, e);
      dib();
      g.restore();
    };
  c.width = w * k;
  c.height = hh * k;
  g.scale(k, k);
  cieloPatio(g, L, w, hh, q, semilla('pausa'));
  pastoPatio(g, L, w, hh, q, semilla('descanso'));
  ov(g, x, y + 2 * e, 66 * e, 13 * e, tono(['#6e3a28', '#86462e', '#ad6640'], q));
  luzPatio(g, x - 24 * e, y - 10 * e, 150 * e, 0.5);
  en(-26, () => {
    ov(g, 0, 4, 36, 7, '#2a100a90');
    fuegoPatio(g);
  });
  en(32, () => {
    const s = SP[D.p];
    ov(g, 0, 0, 24, 5, '#2a100a90');
    g.drawImage(s, -s.width / 4, -74, s.width / 2, s.height / 2);
  });
  luzPatio(g, x - 26 * e, y - 20 * e, 70 * e, 0.3);
  p.prepend(c);
}
