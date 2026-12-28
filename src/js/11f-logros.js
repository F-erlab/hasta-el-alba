// Logros: medallas con premio en monedas. Lo que ya estaba guardado cuenta desde el primer día.
/* ───────── logros ─────────
   D.lg: logros ganados. D.lc: lo que el juego no anotaba antes y hace falta para algunos
   (n5 noche 5 ganada, sf segundos sin fin, ev armas evolucionadas, pw personajes que ganaron,
    tab tabaco dado, gordo premio mayor, alm gastado en el almacén, limpio, una, pod).
   Cada logro: id, grupo, nombre, qué pide, premio, valor actual y meta. */
const GRUPOS = { noches: 'Noches', ruta: 'Ruta del alba', cri: 'Criaturas', armas: 'Armas y personajes', enc: 'Encuentros', haz: 'Hazañas', des: 'Desafío del día' };
const lc = k => D.lc[k] | 0;
const cuenta = k => Object.keys(D.lc[k] || {}).length;
const nEvo = () => Object.keys(ARMAS).filter(k => ARMAS[k].lv.length > 5).length;
const LOGROS = [
  ['alba1', 'noches', 'Primer amanecer', 'Ganá una noche.', 25, () => D.vict, 1],
  ['noche3', 'noches', 'Noche honda', 'Ganá la noche 3 de Noche libre.', 75, () => D.max, 3],
  ['noche5', 'noches', 'Noche cerrada', 'Ganá la noche 5 de Noche libre.', 200, () => lc('n5'), 1],
  ['vict25', 'noches', 'Madrugador', 'Mirá 25 amaneceres.', 150, () => D.vict, 25],
  ['durar', 'noches', 'Hasta el otro día', 'Aguantá 15 minutos en una partida.', 100, () => Math.floor(D.best / 60), 15],
  ['sinfin', 'noches', 'Sin fin', 'Aguantá 10 minutos después del amanecer.', 150, () => Math.floor(lc('sf') / 60), 10],
  ['est10', 'ruta', 'Primeros pasos', 'Juntá 10 estrellas en la ruta.', 50, () => totalEst(), 10],
  ['tres', 'ruta', 'Tres estrellas', 'Sacá las tres estrellas en un departamento.', 50, () => Math.max(0, ...Object.keys(DEPTOS).map(estrellas)), 3],
  ['est27', 'ruta', 'Medio Paraguay', 'Juntá 27 estrellas.', 125, () => totalEst(), 27],
  ['asu', 'ruta', 'Amaneció en Asunción', 'Ganá en Asunción.', 150, () => (D.ruta.asuncion | 0) & 1, 1],
  ['est54', 'ruta', 'Todo el Paraguay', 'Juntá todas las estrellas de la ruta.', 250, () => totalEst(), () => NDEP * 3],
  ['jefe1', 'cri', 'Primer jefe', 'Vencé a un jefe.', 25, () => +Object.values(D.prog).some(v => v > 0), 1],
  ['k1k', 'cri', 'Cazador', 'Vencé 1.000 criaturas.', 25, () => D.kills, 1000],
  ['k10k', 'cri', 'Cazador de leyendas', 'Vencé 10.000 criaturas.', 100, () => D.kills, 10000],
  ['k100k', 'cri', 'Pesadilla del monte', 'Vencé 100.000 criaturas.', 200, () => D.kills, 100000],
  ['bes', 'cri', 'Bestiario completo', 'Encontrá todas las criaturas del bestiario.', 150, () => besLugares()[0].filter(t => D.bes[t]).length, () => besLugares()[0].length],
  ['jefes', 'cri', 'Ningún jefe se salva', 'Vencé al último jefe de cada lugar.', 200, () => ORDEN.filter(id => (D.prog[id] | 0) >= 3).length, () => ORDEN.length],
  ['evo1', 'armas', 'Evolución', 'Evolucioná un arma.', 50, () => cuenta('ev'), 1],
  ['evoT', 'armas', 'Todo evolucionado', 'Evolucioná cada arma al menos una vez.', 200, () => cuenta('ev'), nEvo],
  ['her', 'armas', 'Bien afilada', 'Llevá un arma al nivel 15 de la Herrería.', 100, () => Math.max(0, ...Object.values(D.her).map(v => v | 0)), () => HERR.m],
  ['mej', 'armas', 'Todo comprado', 'Llevá todas las mejoras al máximo.', 150, () => Object.keys(MEJ).filter(k => (D.mej[k] | 0) >= MEJ[k].m).length, () => Object.keys(MEJ).length],
  ['cuadrilla', 'armas', 'La cuadrilla completa', 'Desbloqueá a todos los personajes.', 100, () => D.pers.length, () => Object.keys(PERS).length],
  ['todos', 'armas', 'Todos amanecieron', 'Ganá una noche con cada personaje.', 150, () => cuenta('pw'), () => Object.keys(PERS).length],
  ['tabaco', 'enc', "Tabaco pa'l Pombero", 'Dale tabaco al Pombero.', 50, () => lc('tab'), 1],
  ['gordo', 'enc', 'Premio gordo', 'Sacá el premio mayor del tragamonedas.', 100, () => lc('gordo'), 1],
  ['cliente', 'enc', 'Cliente fiel', 'Gastá 1.000 monedas en el almacén.', 75, () => lc('alm'), 1000],
  ['limpio', 'haz', 'Sin un rasguño', 'Ganá una noche sin revivir y sin bajar de la mitad de la vida.', 150, () => lc('limpio'), 1],
  ['una', 'haz', 'Con lo puesto', 'Ganá una noche con una sola arma.', 200, () => lc('una'), 1],
  ['d1', 'des', 'Desafiante', 'Jugá un desafío del día.', 25, () => +!!D.dsf.u, 1],
  ['d7', 'des', 'Siete días seguidos', 'Jugá el desafío 7 días seguidos.', 200, () => D.dsf.rm | 0, 7],
  ['podio', 'des', 'Podio del día', 'Quedá entre los 3 primeros del top de un desafío.', 100, () => lc('pod'), 1]
].map(([id, g, n, d, m, v, meta]) => ({ id, g, n, d, m, v, meta: typeof meta === 'function' ? meta : () => meta }));
const LG = Object.fromEntries(LOGROS.map(l => [l.id, l]));
const ganado = l => !!D.lg[l.id];
const totalLogros = () => LOGROS.reduce((s, l) => s + l.m, 0);
/* revisa todos y paga los nuevos; en la partida avisa arriba, uno por vez */
function revisaLogros() {
  const nuevos = LOGROS.filter(l => !ganado(l) && l.v() >= l.meta());
  if (!nuevos.length) return nuevos;
  for (const l of nuevos) {
    D.lg[l.id] = 1;
    D.mon += l.m;
    D.gan += l.m;
  }
  if (G && !G.demo && ['juego', 'pausa', 'nivel', 'cofre', 'visita'].includes(modo)) {
    let t = Math.max(G.t + 0.3, ...G.cola.map(c => c.t + 2.2));
    for (const l of nuevos) {
      G.cola.push({ t, s: `Logro: ${l.n} · +${l.m} monedas` });
      t += 2.2;
    }
    son('evo');
  } else nuevosLogros = nuevosLogros.concat(nuevos);
  guardar();
  return nuevos;
}
/* anota algo que el juego no guardaba (con suma, va acumulando) y revisa */
function anotaLogro(k, suma) {
  D.lc[k] = suma ? lc(k) + suma : 1;
  revisaLogros();
}
/* en la partida: lo que se mide sobre la marcha, una vez por segundo */
function logrosVivo(dt) {
  if ((G.lgT = (G.lgT || 0) + dt) < 1) return;
  G.lgT = 0;
  encVivo();
  if (G.ta) D.lc.sf = Math.max(lc('sf'), (G.t - G.ta) | 0);
  const ev = (D.lc.ev = D.lc.ev || {});
  for (const k in G.w) if (G.w[k] > 5) ev[k] = 1;
  revisaLogros();
}
/* al amanecer */
function logrosVictoria() {
  if (G.n >= 4 && !G.ruta && !G.dsf) D.lc.n5 = 1;
  (D.lc.pw = D.lc.pw || {})[D.p] = 1;
  if (!revivio() && G.mh >= 0.5) D.lc.limpio = 1;
  if (Object.keys(G.w).length === 1) D.lc.una = 1;
}
/* los ganados fuera de una partida (o al abrir la versión nueva) se muestran en el menú */
let nuevosLogros = [];
function avisaLogros() {
  const l = nuevosLogros;
  nuevosLogros = [];
  const m = l.reduce((s, x) => s + x.m, 0),
    cierra = () => {
      quitaHoja(fondo);
      menu();
    };
  const fondo = h(
    'div',
    { cl: 'hoja-fondo', on: e => e.target === fondo && cierra() },
    h(
      'div',
      { cl: 'hoja', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Logros nuevos' },
      h('h3', {}, l.length === 1 ? 'Ganaste un logro' : `Ganaste ${l.length} logros`),
      h('ul', { cl: 'logros-nuevos' }, l.map(x => h('li', {}, dibujo('medalla', 40), h('span', {}, x.n), h('b', {}, '+' + x.m)))),
      h('p', { cl: 'mon' }, `+${m} monedas`),
      h('div', { cl: 'dos' }, bt('Ver logros', logros), bt('Listo', cierra, 'pr'))
    )
  );
  ponHoja(fondo);
}
const milesC = n => miles(Math.floor(n));
function fichaLogro(l) {
  const ok = ganado(l),
    v = l.v(),
    meta = l.meta(),
    pr = Math.min(1, v / meta);
  return h(
    'div',
    { cl: 'logro' + (ok ? ' si' : '') },
    dibujo('medalla', 56),
    h(
      'div',
      {},
      h('h3', {}, l.n),
      h('p', {}, l.d),
      ok
        ? h('small', { cl: 'ok' }, 'Ganado · +' + l.m)
        : meta > 1
          ? h(
              'div',
              { cl: 'barrita', role: 'img', 'aria-label': `${milesC(Math.min(v, meta))} de ${milesC(meta)}` },
              h('i', { style: `width:${(pr * 100).toFixed(1)}%` }),
              h('span', {}, `${milesC(Math.min(v, meta))} / ${milesC(meta)}`)
            )
          : h('small', {}, 'Premio: +' + l.m)
    )
  );
}
function logros() {
  restauraPers();
  revisaLogros();
  nuevosLogros = [];
  const n = LOGROS.filter(ganado).length,
    m = LOGROS.filter(ganado).reduce((s, l) => s + l.m, 0);
  pant([
    cab('Logros'),
    h('p', { cl: 'logros-total' }, h('b', {}, `${n} de ${LOGROS.length}`), ` · ${m} de ${totalLogros()} monedas`),
    ...Object.keys(GRUPOS).flatMap(g => [
      h('h3', { cl: 'logros-grupo' }, GRUPOS[g]),
      h('div', { cl: 'logros' }, LOGROS.filter(l => l.g === g).map(fichaLogro))
    ])
  ]);
}
/* en la pantalla final: los logros que se ganaron en esta partida */
function bloqueLogros() {
  const l = nuevosLogros;
  if (!l.length) return null;
  nuevosLogros = [];
  return h(
    'div',
    { cl: 'premio' },
    l.map(x => h('p', { cl: 'mon' }, `Logro: ${x.n} · +${x.m} monedas`))
  );
}
