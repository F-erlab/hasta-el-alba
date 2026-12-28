// Encargos: tres pedidos por día que dan monedas.
/* ───────── encargos ─────────
   Cada personaje tiene dos pedidos que se turnan un día cada uno, así mañana nunca se repite uno de hoy.
   El día va por la hora de Paraguay, como el desafío.
   k: nombre en el guardado, q: quién pide, t: texto, e: qué se cuenta, m: meta, p: premio.
   «min» y «niv» valen por el mejor de una sola noche; lo demás se suma en todo el día.
   D.enc = { d: día, v: avance de cada uno, c: cobrados, a: lo de otro día que se cobró solo } */
const ENCARGOS = [
  { k: 'cri', q: 'tomasa', t: 'Vencé 1.500 criaturas', e: 'cri', m: 1500, p: 20 },
  { k: 'can', q: 'tomasa', t: 'Rompé 20 cántaros', e: 'can', m: 20, p: 20 },
  { k: 'jefe', q: 'blas', t: 'Vencé a un jefe', e: 'jefe', m: 1, p: 30 },
  { k: 'jefes', q: 'blas', t: 'Vencé a 2 jefes', e: 'jefe', m: 2, p: 40 },
  { k: 'evo', q: 'ramon', t: 'Evolucioná un arma', e: 'evo', m: 1, p: 40 },
  { k: 'cof', q: 'ramon', t: 'Abrí 3 cofres', e: 'cof', m: 3, p: 20 },
  { k: 'min', q: 'jacinta', t: 'Aguantá 6 minutos en una noche', e: 'min', m: 6, p: 20 },
  { k: 'niv', q: 'jacinta', t: 'Llegá al nivel 15 en una noche', e: 'niv', m: 15, p: 20 }
];
function encargosDe(dia) {
  const n = Math.round(Date.parse(dia) / DIA);
  return baraja(Object.keys(PERS), semilla('encargos' + dia))
    .slice(0, 3)
    .map(q => {
      const l = ENCARGOS.filter(o => o.q === q);
      return l[(n + Object.keys(PERS).indexOf(q)) % l.length];
    });
}
const encV = o => Math.min(o.m, D.enc.v[o.k] | 0);
const encListo = o => encV(o) >= o.m && !D.enc.c[o.k];
let encHoy = [], // los tres de D.enc.d
  encDia = '';
/* pone al día los encargos. Lo cumplido y sin cobrar de un día que ya pasó se cobra solo.
   Si el teléfono tenía el reloj adelantado y ya cobró, hoy no se vuelve a pagar. */
function alDiaEnc() {
  const hoy = hoyPY(),
    e = D.enc;
  if (e.d !== hoy || !e.v || !e.c) {
    const c = {};
    let a = 0;
    if (e.d && e.v && e.c) {
      if (e.d < hoy) for (const o of encargosDe(e.d)) a += encListo(o) ? o.p : 0;
      else if (Object.keys(e.c).length) for (const o of encargosDe(hoy)) c[o.k] = 1;
    }
    D.mon += a;
    D.gan += a;
    D.enc = { d: hoy, v: {}, c, a };
    guardar();
  }
  if (encDia !== hoy) {
    encDia = hoy;
    encHoy = encargosDe(hoy);
  }
}
/* anota algo que pasó en la noche. En la introducción, la práctica y la escena del menú no cuenta. */
function anotaEnc(e, n = 1) {
  if (G.demo || G.intro) return;
  if (!D.enc.d || !encDia) alDiaEnc();
  for (const o of encHoy) {
    if (o.e !== e) continue;
    const v = D.enc.v[o.k] | 0,
      x = e === 'min' || e === 'niv' ? Math.max(v, n) : v + n;
    if (v >= o.m || x === v) continue;
    D.enc.v[o.k] = x;
    if (x < o.m || D.enc.c[o.k]) continue;
    G.cola.push({ t: Math.max(G.t + 0.3, ...G.cola.map(c => c.t + 2.2)), s: `Encargo cumplido: +${o.p} monedas en el menú` });
    son('evo');
  }
}
/* una vez por segundo: el cambio de día y lo que se mide sobre la marcha */
function encVivo() {
  alDiaEnc();
  anotaEnc('min', Math.floor(G.t / 60));
  anotaEnc('niv', G.lv);
}
function cobraEnc(o) {
  alDiaEnc();
  if (!encHoy.includes(o) || !encListo(o)) return false;
  D.enc.c[o.k] = 1;
  D.mon += o.p;
  D.gan += o.p;
  guardar();
  return true;
}
function encargos() {
  alDiaEnc();
  const cierra = () => {
      quitaHoja(f);
      menu();
    },
    a = D.enc.a,
    f = h(
      'div',
      { cl: 'hoja-fondo', on: e => e.target === f && cierra() },
      h(
        'div',
        { cl: 'hoja', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Encargos de hoy' },
        h('button', { cl: 'cerrar', on: cierra, 'aria-label': 'Cerrar' }, '✕'),
        h('h3', {}, 'Encargos de hoy'),
        encHoy.map(o => {
          const v = encV(o);
          return h(
            'div',
            { cl: 'enc' },
            cara(o.q),
            h(
              'div',
              {},
              h('small', {}, PERS[o.q].n + ' te pide'),
              h('b', {}, o.t),
              h('div', { cl: 'barrita', role: 'img', 'aria-label': `${v} de ${o.m}` }, h('i', { style: `width:${(v / o.m) * 100}%` }), h('span', {}, `${v} / ${o.m}`))
            ),
            h(
              'button',
              {
                cl: 'precio',
                disabled: !encListo(o),
                on(e) {
                  cobraEnc(o);
                  e.currentTarget.disabled = true;
                  e.currentTarget.textContent = D.enc.c[o.k] ? 'Cobrado' : `+${o.p}`;
                }
              },
              D.enc.c[o.k] ? 'Cobrado' : encListo(o) ? `Cobrar ${o.p}` : `+${o.p}`
            )
          );
        }),
        h('p', { cl: 'nota' }, (a ? `Te quedaron ${a} monedas sin cobrar del último día: ya las tenés. ` : '') + 'Mañana hay tres nuevos.')
      )
    );
  ponHoja(f);
  // con «atrás» del teléfono se cierra la ficha, no el juego
  guarda();
  enMenu = 0;
}
/* en la pantalla final: los cumplidos que esperan en el menú */
function bloqueEnc() {
  const l = encHoy.filter(encListo);
  return l.length ? h('p', { cl: 'mon' }, `${l.length > 1 ? 'Encargos cumplidos' : 'Encargo cumplido'}: cobrá ${l.reduce((s, o) => s + o.p, 0)} monedas en el menú`) : null;
}
