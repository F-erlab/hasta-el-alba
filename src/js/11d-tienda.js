// Tienda del menú: Mejoras, Herrería (daño de cada arma) y Provista (para la próxima noche).
/* ───────── tienda ───────── */
const HERR = { m: 10, c: 150, d: 0.04 }, // niveles por arma, precio del primero y daño por nivel
  MAXPROV = 2, // cosas de provista por noche
  PROV = {
    arma: { n: 'Arma de repuesto', d: 'Arrancás con otra arma a elección.', c: 250, v: 120, i: 'machete' },
    mango: { n: 'Mango guardado', d: 'Te cura 50 solo, una vez, cuando te queda poca vida.', c: 200, v: 80, i: 'mango' },
    petardo: { n: 'Petardos', d: 'Explota uno cuando llega cada jefe.', c: 160, v: 80, i: 'petardo' },
    semillas: { n: 'Puñado de semillas', d: 'Arrancás en nivel 3: elegís dos cartas al salir.', c: 220, v: 100, i: 'semillas' }
  };
// lo comprado antes de la versión 41 no tiene anotado el pago: se devuelve el precio de entonces (v)
const devuelve = k => clamp(D.pago[k] ?? PROV[k].v, 0, PROV[k].c);
const hj = k => clamp(D.her[k] | 0, 0, HERR.m);
const textoHerr = k => `Herrería nivel ${hj(k)}: +${Math.round(hj(k) * HERR.d * 100)} % de daño`;
const filo = k => 1 + hj(k) * HERR.d;
/* solo lo que existe, por si el código de respaldo viene raro */
function limpiaTienda(b) {
  const her = {},
    prov = {};
  for (const k in ARMAS) if (b.her && b.her[k] > 0) her[k] = clamp(b.her[k] | 0, 0, HERR.m);
  for (const k in PROV)
    if (b.prov && b.prov[k] && Object.keys(prov).length < MAXPROV && (k !== 'arma' || ARMAS[b.prov.arma])) prov[k] = k === 'arma' ? b.prov.arma : 1;
  b.her = her;
  b.prov = prov;
  const pago = {};
  for (const k in prov) if (b.pago && b.pago[k] > 0) pago[k] = +b.pago[k];
  b.pago = pago;
}
/* al arrancar la noche se gasta la provista */
function usaProvista() {
  const v = D.prov;
  if (!Object.keys(v).length) return;
  if (ARMAS[v.arma]) G.w[v.arma] = (G.w[v.arma] || 0) + 1; // si ya era la suya, un nivel más
  if (v.mango) G.mg = 1;
  if (v.petardo) G.pet = 1;
  if (v.semillas) {
    G.xp += falta();
    G.lv++;
    G.xp += falta();
    G.lv--;
  }
  D.prov = {};
  D.pago = {};
  guardaPartida();
}
function mangoGuardado() {
  if (!G.mg || G.p.hp > G.S.vida * 0.3) return;
  G.mg = 0;
  G.p.hp = Math.max(0, G.p.hp);
  cura(50);
  G.p.inv = 1;
  son('toma');
  aviso('Comiste tu mango guardado');
}
const nomProv = k => (k === 'arma' && D.prov.arma ? ARMAS[D.prov.arma].n : PROV[k].n);
/* renglón en las pantallas donde se elige la noche */
function filaProv(vuelve) {
  const v = Object.keys(D.prov);
  return h(
    'button',
    { cl: 'fila-prov' + (v.length ? ' llena' : ''), on: () => tienda('prov', vuelve) },
    h('span', { cl: 'fp-ic' }, v.length ? v.map(k => (k === 'arma' ? icono(D.prov.arma) : dibujo(PROV[k].i, 72))) : dibujo('tienda', 72)),
    h('span', { cl: 'fp-tx' }, v.length ? 'Provista: ' + v.map(nomProv).join(' y ') : 'Salís sin provista'),
    h('b', {}, v.length ? 'Cambiar' : 'Comprar')
  );
}
let tiendaVuelve = null;
const abreTienda = () => tienda('mej', menu);
const PESTANAS = [
  ['mej', 'Mejoras', () => pestMejoras()],
  ['her', 'Herrería', () => pestHerreria()],
  ['prov', 'Provista', () => pestProvista()]
];
function tienda(cual, vuelve) {
  const mismo = $('.tienda') && $('.tienda').dataset.p === cual,
    y0 = mismo ? $('.pant').scrollTop : 0;
  if (vuelve) tiendaVuelve = vuelve;
  pant([
    h(
      'div',
      { cl: 'tope' },
      h('button', { cl: 'atras', on: () => (tiendaVuelve || menu)() }, '‹ Volver'),
      h('h2', {}, 'Tienda'),
      h('span', { cl: 'mon', 'aria-label': D.mon + ' monedas' }, moneda(), String(D.mon))
    ),
    h(
      'div',
      { cl: 'top-pest tienda', 'data-p': cual },
      PESTANAS.map(([id, n]) => h('button', { cl: 'pest' + (id === cual ? ' on' : ''), 'aria-pressed': String(id === cual), on: () => tienda(id) }, n))
    ),
    ...PESTANAS.find(p => p[0] === cual)[2]()
  ]);
  if (y0) $('.pant').scrollTop = y0;
}
/* lo que da ahora y lo que daría el nivel siguiente: «+10 → +20 de vida máxima» */
const textoMej = (m, l) =>
  m.d.replace(/^\+(\d+)( %)?/, (_, n, u = '') => (l && l < m.m ? `+${n * l}${u} → ` : '') + `+${n * Math.min(l + 1, m.m)}${u}`).replace('cambio ', l ? 'cambios ' : 'cambio ');
/* Mejoras en fichas de a dos; la Promesa ocupa la fila entera */
function pestMejoras() {
  return [
    h('p', { cl: 'receta-ayuda' }, 'Quedan para siempre, en todas las partidas.'),
    h(
      'div',
      { cl: 'mej-grilla' },
      Object.keys(MEJ).map(k => {
        const m = MEJ[k],
          l = mj(k),
          c = m.c * (l + 1),
          x = l >= m.m;
        return h(
          'div',
          { cl: 'mej' + (m.m === 1 ? ' ancha' : '') + (x ? ' max' : '') },
          dibujo(ICMEJ[k], 96),
          h('div', { cl: 'mej-tx' }, h('h3', {}, m.n), m.m > 1 ? niv(l, x ? 0 : l + 1) : null, h('p', {}, textoMej(m, l))),
          botonPrecio(m.n, c, x, () => {
            D.mej[k] = l + 1;
            tienda('mej');
          })
        );
      })
    )
  ];
}
const botonPrecio = (n, c, max, f) =>
  h(
    'button',
    {
      cl: 'precio',
      disabled: max || D.mon < c,
      'aria-label': max ? n + ' al máximo' : `Comprar ${n} por ${c} monedas`,
      on() {
        if (D.mon < c) return;
        D.mon -= c;
        f();
        guardar();
      }
    },
    max ? 'Máx.' : [moneda(), String(c)]
  );
function pestHerreria() {
  const pc = Math.round(HERR.d * 100);
  return [
    h('p', { cl: 'receta-ayuda' }, `+${pc} % de daño al arma por nivel, para siempre.`),
    h(
      'div',
      { cl: 'mej-grilla herr' },
      Object.keys(ARMAS).map(k => {
        const l = hj(k),
          x = l >= HERR.m;
        return h(
          'div',
          { cl: 'mej' + (x ? ' max' : '') },
          icono(k),
          h('div', { cl: 'mej-tx' }, h('h3', {}, ARMAS[k].n), niv(l, x ? 0 : l + 1), h('p', {}, x || !l ? `+${(l || 1) * pc} % de daño` : `+${l * pc} % → +${(l + 1) * pc} %`)),
          botonPrecio(ARMAS[k].n, HERR.c * (l + 1), x, () => {
            D.her[k] = l + 1;
            tienda('her');
          })
        );
      })
    )
  ];
}
function pestProvista() {
  const n = Object.keys(D.prov).length;
  return [
    h('p', { cl: 'receta-ayuda' }, `Para la próxima noche, hasta ${MAXPROV} cosas. Se gastan al salir.`),
    ...Object.keys(PROV).map(k => {
      const o = PROV[k],
        ya = D.prov[k],
        lleno = !ya && n >= MAXPROV;
      return h(
        'div',
        { cl: 'carta venta' + (ya ? ' sel' : '') },
        k === 'arma' && ya ? icono(ya) : dibujo(o.i, 96),
        h('div', {}, h('h3', {}, nomProv(k)), h('p', {}, k === 'arma' && ya ? 'Tu arma de repuesto.' : o.d)),
        h(
          'button',
          {
            cl: 'precio' + (ya ? ' devuelve' : ''),
            disabled: !ya && (lleno || D.mon < o.c),
            'aria-label': ya ? `Devolver ${nomProv(k)} y recuperar ${devuelve(k)} monedas` : `Comprar ${o.n} por ${o.c} monedas`,
            on() {
              if (ya) {
                D.mon += devuelve(k);
                delete D.prov[k];
                delete D.pago[k];
              } else if (k === 'arma') return eligeArma();
              else {
                D.prov[k] = 1;
                D.pago[k] = o.c;
                D.mon -= o.c;
              }
              guardar();
              tienda('prov');
            }
          },
          ya ? 'Devolver' : [moneda(), String(o.c)]
        )
      );
    }),
    h('p', { cl: 'nota' }, n >= MAXPROV ? 'Ya llevás dos cosas. Devolvé una para cambiarla.' : `Llevás ${n} de ${MAXPROV}. Si te arrepentís, devolvés y recuperás las monedas.`)
  ];
}
function eligeArma() {
  const propia = PERS[D.p].arma,
    cierra = () => fondo.remove();
  const hoja = h(
    'div',
    { cl: 'hoja', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Elegí tu arma de repuesto' },
    h('button', { cl: 'cerrar', on: cierra, 'aria-label': 'Cerrar' }, '✕'),
    h('h3', {}, '¿Qué arma llevás?'),
    h('p', {}, `${PERS[D.p].n} ya sale con ${ARMAS[propia].n}. Si elegís la misma, arranca un nivel más alta.`),
    h(
      'div',
      { cl: 'elige-arma' },
      Object.keys(ARMAS).map(k =>
        h(
          'button',
          {
            on() {
              if (D.mon < PROV.arma.c || D.prov.arma) return;
              D.mon -= PROV.arma.c;
              D.prov.arma = k;
              D.pago.arma = PROV.arma.c;
              guardar();
              tienda('prov');
            }
          },
          icono(k),
          h('span', {}, ARMAS[k].n)
        )
      )
    )
  );
  const fondo = h('div', { cl: 'hoja-fondo', on: e => e.target === fondo && cierra() }, hoja);
  $('.pant').append(fondo);
  hoja.querySelector('.cerrar').focus();
}
