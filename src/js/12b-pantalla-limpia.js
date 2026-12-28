// Pantalla limpia: números juntos, menos chispas y destellos, lo importante por encima y los carteles en una franja, fuera de la pelea.
// Solo cambia lo que se dibuja: el daño, la vida y la dificultad quedan igual.
const evoluciones = () => {
  if (G.kai > 0) return Object.keys(G.w).length;
  let n = 0;
  for (const k in G.w) if (G.w[k] > 5) n++;
  return n;
};
/* los golpes cercanos se suman en un mismo número; como mucho hay ocho, más el del jefe */
const TOPE_NUM = 8;
function numero(e, dm, cr) {
  const n = Math.max(1, Math.round(dm)),
    y = e.y - e.r * 1.3;
  let c = null,
    cd = 64 * 64,
    hay = 0;
  for (const o of G.tx) {
    if (!o.num || o.l <= 0.12) continue;
    hay++;
    if (e.jf || o.jf ? o.jf !== e : G.t - o.t0 > 1.1) continue;
    const d = o.jf === e ? 0 : (o.x - e.x) ** 2 + (o.y - y) ** 2;
    if (d < cd) {
      cd = d;
      c = o;
    }
  }
  if (c) {
    c.s += n;
    c.l = Math.max(c.l, 0.45);
    if (cr) c.c = '#ffc45e';
    if (c.jf && G.t - c.t0 > 0.9) {
      // el del jefe se renueva: así no queda un total eterno
      c.s = n;
      c.t0 = G.t;
      c.y = y;
      c.l = 0.7;
    }
    return;
  }
  if (hay >= TOPE_NUM && !e.jf) return;
  G.tx.push({ x: e.x, y, s: n, c: cr ? '#ffc45e' : '#fff', l: 0.7, g: e.jf ? 1 : 0, num: 1, t0: G.t, jf: e.jf ? e : 0 });
}
/* cuantas más evoluciones, menos chispas por golpe */
function menosChispas(n) {
  const ev = evoluciones(),
    tope = Math.max(45, 110 - ev * 20),
    hay = G.fx.length;
  if (hay > tope * 1.3) return 0;
  if (hay > tope) return n >> 2;
  return ev > 1 ? Math.ceil(n * 0.6) : n;
}
/* el destello blanco del golpe: una vez cada medio segundo por criatura y, en toda la pantalla,
   como mucho tres criaturas nuevas cada cuarto de segundo. El jefe siempre responde. */
const TOPE_BLA = 3,
  VENT_BLA = 0.25;
let ultBla = [];
function destella(e) {
  if (!(Math.abs(G.t - (e.bla ?? -9)) < 0.5)) {
    e.bla = G.t;
    if (!e.jf) {
      ultBla = ultBla.filter(t => t <= G.t && G.t - t < VENT_BLA);
      if (ultBla.length < TOPE_BLA) ultBla.push(G.t);
      else e.bla -= 0.1; // sin lugar: este golpe no destella
    }
  }
  return G.t - e.bla < 0.09;
}
/* de cada efecto evolucionado que queda en el suelo, los dos más nuevos van completos y el resto baja */
function prepCalma() {
  const c = {};
  for (let i = G.fu.length - 1; i >= 0; i--) {
    const f = G.fu[i],
      k = f.k || 'fuego';
    f.sv = (c[k] = (c[k] || 0) + 1) > 2 ? 0.4 : k === 'tela' ? 0.7 : 0.9;
  }
}
let OSCURO;
/* se dibuja después de todos los efectos: avisos de ataque y personaje */
function encima(t) {
  cx.globalCompositeOperation = 'source-over';
  cx.lineCap = 'round';
  for (const h of G.hz)
    if (h.w > 0) {
      cx.globalAlpha = 0.9;
      cx.strokeStyle = '#ff6a4a';
      cx.lineWidth = 2.5;
      cx.beginPath();
      cx.ellipse(h.x, h.y, h.r, h.r * 0.75, 0, 0, TAU);
      cx.stroke();
    }
  for (const e of G.en)
    if (e.es === 1 && !e.dead) {
      const l = e.jf ? 250 : 150;
      cx.globalAlpha = 0.75;
      cx.strokeStyle = '#ff5a3c';
      cx.lineWidth = 3;
      cx.beginPath();
      cx.moveTo(e.x + Math.cos(e.an) * e.r, e.y + Math.sin(e.an) * e.r);
      cx.lineTo(e.x + Math.cos(e.an) * l, e.y + Math.sin(e.an) * l);
      cx.stroke();
    }
  avisosTeju();
  cx.globalAlpha = 1;
  if (evoluciones() || G.fu.length > 2) {
    OSCURO = OSCURO || brillo('#0a0c10', '#0a0c1000');
    halo(OSCURO, G.p.x, G.p.y, 42, 0.36);
    cx.globalAlpha = 1;
    jugador(t);
  }
  cx.globalAlpha = 1;
}
/* ───────── franja de carteles ─────────
   Debajo del marcador: cuánto queda de un estado, el anuncio del momento y lo nuevo del Bestiario.
   Va con el reloj de la noche, así un cartel no se pierde detrás de una pantalla. */
let FR = { g: null, a: '', ta: 0, b: [], tb: 0 };
const T_FRA = 2.3;
function franjaDe() {
  if (FR.g !== G) FR = { g: G, a: '', ta: 0, b: [], tb: 0 };
  return FR;
}
/* devuelve 1 si el anuncio va en la franja; en los menús sigue saliendo grande */
function avisoFranja(s) {
  if (!G || G.demo || $('#hud').hidden || $('#ui').firstChild) return 0;
  const f = franjaDe();
  f.a = s;
  f.ta = G.t + T_FRA;
  $('#aviso').style.opacity = 0;
  return 1;
}
/* las criaturas nuevas que caen seguidas se juntan en un solo renglón */
const viveFr = t => t > G.t && t - G.t <= T_FRA; // si el reloj vuelve a cero, el cartel viejo no queda pegado
function nuevaBes(t) {
  const f = franjaDe();
  if (!viveFr(f.tb)) f.b = [];
  f.b.push(NOM[t]);
  f.tb = G.t + T_FRA;
}
function textoBes(l) {
  if (!l.length) return '';
  return l.length > 1 ? `${l.length} nuevas en el bestiario` : 'Nueva en el bestiario: ' + l[0];
}
function franja(set) {
  const f = franjaDe(),
    pon = id => v => {
      $(id).hidden = !v;
      $(id).textContent = v;
    };
  let e = '';
  if (G.paz > 0) e = (G.x.pzt ? 'Teju descansa: ' : 'El Pombero te cuida: ') + Math.ceil(G.paz);
  else if (G.man > 0) e = '¡Manada! ' + Math.ceil(G.man);
  set('fe', e, v => {
    pon('#fr-e')(v);
    $('#fr-e').className = v[0] === '¡' ? 'mal' : '';
  });
  set('fa', viveFr(f.ta) ? f.a : '', pon('#fr-a'));
  set('fb', viveFr(f.tb) ? textoBes(f.b) : '', pon('#fr-b'));
}
/* un número de daño no se dibuja encima del personaje: ahí importan tu vida y lo que te toca */
const sobreVos = o => o.num && !o.jf && Math.abs(o.x - G.p.x) < 30 && o.y > G.p.y - 46 && o.y < G.p.y + 30;
