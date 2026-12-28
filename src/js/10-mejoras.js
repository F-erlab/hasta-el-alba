// Mejoras: cartas de subida de nivel y evoluciones.
/* ───────── mejoras en partida ───────── */
const puedeEvo = k => G.w[k] === 5 && G.ps[ARMAS[k].pas];
function opciones() {
  const ev = Object.keys(G.w)
    .filter(puedeEvo)
    .map(k => ({ a: 1, k, l: 6 }));
  const o = [];
  const nw = Object.keys(G.w).length,
    np = Object.keys(G.ps).length;
  for (const k in ARMAS) {
    const l = G.w[k] || 0;
    if (l ? l < 5 : nw < 4) o.push({ a: 1, k, l: l + 1, p: l ? 3 : nw < 2 ? 3 : 1.6 });
  }
  for (const k in PASIVOS) {
    const l = G.ps[k] || 0;
    if (l ? l < 5 : np < 4)
      o.push({
        a: 0,
        k,
        l: l + 1,
        p: (l ? 2.2 : 1.5) * (Object.keys(G.w).some(w => ARMAS[w].pas === k) && !l ? 1.7 : 1)
      });
  }
  const r = ev.slice(0, 3);
  while (r.length < 3 && o.length) {
    let s = 0;
    for (const q of o) s += q.p;
    s *= R();
    let i = 0;
    while (i < o.length - 1 && (s -= o[i].p) > 0) i++;
    r.push(o.splice(i, 1)[0]);
  }
  if (!r.length) r.push({ x: 'mango' }, { x: 'moneda' });
  return r;
}
function aplica(o) {
  if (o.x === 'mango') cura(50);
  else if (o.x) G.mon += 15;
  else if (o.a) {
    G.w[o.k] = o.l;
    if (o.l > 5) {
      son('evo');
      anotaEnc('evo');
      aviso(ARMAS[o.k].evo);
      explota(260, 40);
      G.flash = 0.6;
      chispas(G.p.x, G.p.y, '#ffe09a', 40, 260);
    }
  } else {
    G.ps[o.k] = o.l;
    calc();
  }
  pintaItems();
}
function describe(o) {
  if (o.x)
    return {
      t: o.x === 'mango' ? 'Mango maduro' : 'Puñado de monedas',
      d: o.x === 'mango' ? 'Recuperás 50 de vida.' : '+15 monedas.',
      i: o.x
    };
  if (!o.a) {
    const p = PASIVOS[o.k],
      w = Object.keys(G.w).find(w => ARMAS[w].pas === o.k && G.w[w] < 6);
    return { t: p.n, d: p.d, i: o.k, l: o.l, h: o.l === 1 && w ? 'Hace evolucionar: ' + ARMAS[w].n : '' };
  }
  const w = ARMAS[o.k];
  if (o.l > 5) return { t: w.evo, d: w.ed, i: o.k, evo: 1, h: 'Evolución' };
  if (o.l === 1) return { t: w.n, d: w.d, i: o.k, l: 1, h: 'Evoluciona con: ' + PASIVOS[w.pas].n };
  const a = w.lv[o.l - 2],
    b = w.lv[o.l - 1],
    q = [];
  for (const k in b)
    if (a[k] !== b[k])
      q.push(
        `${ETQ[k]} ${String(a[k]).replace('.', ',')} → ${String(b[k]).replace('.', ',')}${k === 'cd' || k === 'du' ? ' s' : ''}`
      );
  return {
    t: w.n,
    d: q.join(' · '),
    i: o.k,
    l: o.l,
    h:
      o.l === 5
        ? G.ps[w.pas]
          ? 'Al máximo: lista para evolucionar'
          : 'Para evolucionar falta: ' + PASIVOS[w.pas].n
        : ''
  };
}
