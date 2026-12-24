// Encuentros: el almacenero con su tragamonedas y el Pombero que pide tabaco.
/* ───────── encuentros de la noche ───────── */
const VISITAS = [105, 325], // segundos en que abre el almacén; sin fin, cada 160
  T_POMBERO = 215,
  T_PAZ = 20, // segundos que las criaturas se alejan si le diste tabaco
  T_MANADA = 10; // segundos que dura la manada si no le diste
const T_REF = 60,
  X_CHIPA = 25,
  SURTIDO = 4; // cuántas cosas trae cada visita
const COSAS = {
  tabaco: { n: 'Tabaco', d: 'Para cuando el Pombero te pida.', c: 40 },
  mango: { n: 'Mango', d: 'Recuperás # de vida ahora.', c: 60 },
  iman: { n: 'Imán', d: 'Trae todas las semillas del suelo.', c: 40 },
  petardo: { n: 'Petardo', d: 'Explota y golpea a las que te rodean.', c: 80 },
  cartas: { n: 'Cambio de cartas', d: 'Una vuelta más para elegir otras.', c: 70 },
  cofre: { n: 'Cofre', d: 'Mejora al azar algo que llevás.', c: 240 },
  semillas: { n: 'Bolsa de semillas', d: 'Subís un nivel al salir.', c: 180 },
  chipa: { n: 'Chipa caliente', d: `+${X_CHIPA} de vida máxima toda la noche.`, c: 120 },
  kai: { n: "Ka'i ladrillo", d: `Todo al máximo por ${KAI} segundos.`, c: 140 },
  rosario: { n: 'Rosario bendito', d: 'Te levanta una vez si caés.', c: 450 },
  // refuerzos: duran T_REF segundos de juego y se ven debajo de los objetos
  terere: { n: 'Termo de tereré', d: `Atacás más rápido por ${T_REF} segundos.`, c: 100, ref: 1 },
  cana: { n: 'Trago de guaripola', d: `+25 % de daño por ${T_REF} segundos.`, c: 100, ref: 1 },
  alpar: { n: 'Alpargatas nuevas', d: `+15 % de velocidad por ${T_REF} segundos.`, c: 70, ref: 1 },
  poncho: { n: 'Poncho grueso', d: `Los golpes quitan 4 menos, ${T_REF} segundos.`, c: 90, ref: 1 }
};
/* de cada 100 tiros; lo que falta para 100 no da nada */
const TIROS = 5,
  C_TIRO = 40,
  PREMIOS = [
    { p: 22, i: 'mango', t: 'Mango: recuperaste # de vida.' },
    { p: 15, i: 'petardo', t: 'Petardo: golpea a las que te rodean.' },
    { p: 10, i: 'iman', t: 'Imán: todas las semillas vienen a vos.' },
    { p: 9, i: 'moneda', m: 80 },
    { p: 4, i: 'trofeo', m: 200 }
  ];
// más caro en las noches donde también se gana más
// con «Sin descanso» el mango rinde la mitad, y el texto lo dice
const conMango = s => s.replace('#', Math.round(50 * G.vr.cur));
const precio = c => Math.round((c * (1 + G.n * 0.3)) / 5) * 5;
// donde el Pombero es el último jefe no aparece a pedir
const vienePombero = () => !G.po && !G.m.jefes.some(j => j[1] === 'pombero');
/* Se paga primero con lo juntado esta noche y después con lo guardado.
   G.gas es lo gastado de esta noche que cuentas() todavía no descontó. */
const deNoche = () => Math.max(0, Math.floor(G.mon - (G.cob || 0) - G.gas));
const plata = () => (desAct ? 0 : D.mon) + deNoche(); // en el desafío, solo lo de esta noche
function paga(c) {
  if (plata() < c) return false;
  const n = Math.min(c, deNoche());
  G.gas += n;
  G.gst += c;
  anotaLogro('alm', c);
  D.mon -= c - n;
  guardaPartida();
  return true;
}
const horaVisita = i => VISITAS[i] ?? 330 + i * 160;
// saltea las visitas que ya pasaron, para que no abran dos seguidas al retomar o tras un jefe largo
function pasaVisita() {
  do G.al++;
  while (horaVisita(G.al) < G.t + 45);
}
function encuentros(dt) {
  const t = G.t,
    p = G.p;
  if (G.paz > 0 && (G.paz -= dt) <= 0) {
    G.paz = 0;
    aviso('El Pombero se fue');
  }
  if (G.man > 0) {
    G.man = Math.max(0, G.man - dt);
    G.manS = (G.manS || 0) + dt * 4;
    while (G.manS > 1) {
      G.manS--;
      crea(R() < 0.7 ? G.m.banda : G.m.cerco, ...borde());
    }
  }
  for (const k in G.bu)
    if ((G.bu[k] -= dt) <= 0) {
      delete G.bu[k];
      calc();
      aviso('Se terminó: ' + COSAS[k].n);
    }
  const v = G.vis;
  if (v) {
    v.f += dt;
    const dx = p.x - v.x,
      dy = p.y - v.y,
      d = hyp(dx, dy) || 1;
    if (G.jefe) {
      G.vis = null; // con un jefe encima no se queda nadie
      return;
    }
    if (v.t === 'pombero') {
      const q = G.S.vel * 1.3 * dt;
      v.x += (dx / d) * Math.min(q, d);
      v.y += (dy / d) * Math.min(q, d);
      v.mi = dx < 0 ? -1 : 1;
      if (d < 46) {
        if (p.hp > G.S.vida * 0.3) abrePombero();
        else {
          // llegó cuando estabas por caer: no molesta
          G.vis = null;
          G.po = 1;
          aviso('El Pombero te vio mal y se fue');
        }
      }
    } else if (d < 58) abreAlmacen();
    else if ((v.l -= dt) <= 0) {
      G.vis = null;
      pasaVisita();
      aviso('El almacenero siguió camino');
    }
    return;
  }
  const JF = G.m.jefes,
    prox = G.ij < 3 ? JF[G.ij][0] : G.gano ? G.pj : 1e9;
  if (G.jefe || t + 15 > prox || G.paz > 0 || G.man > 0) return;
  if (t >= horaVisita(G.al)) {
    const a = R() * TAU,
      r = (Math.min(W, H) / 2 / Z) * 1.1 + 40;
    G.vis = { t: 'almacen', x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r, l: 40, f: 0 };
    aviso('Hay un almacén abierto cerca');
    son('toma');
  } else if (t >= T_POMBERO && vienePombero() && p.hp > G.S.vida * 0.4) {
    const [x, y] = borde();
    G.vis = { t: 'pombero', x, y, f: 0 };
    aviso('Alguien silba en lo oscuro');
    son('silbo');
  }
}
/* dibujo de la escena que encabeza cada encuentro */
function cuadroVis(id, k, y) {
  const c = lienzo(320, 132, 2, g => {
    g.fillStyle = '#122328';
    g.fillRect(0, 0, 320, 132);
    ov(g, 268, 28, 13, 13, '#f4e8d0');
    ov(g, 274, 25, 11, 11, '#122328');
    for (const [a, b] of [[30, 20], [70, 34], [120, 14], [205, 22], [232, 44]]) ov(g, a, b, 1.1, 1.1, '#f4e8d0aa');
    for (const [x, r] of [[14, 30], [52, 20], [292, 24], [318, 34]]) {
      pa(g, `M${x - 4} 70h8v42h-8z`, '#22170f');
      ov(g, x, 66, r, r * 0.9, '#1b3527');
    }
    g.fillStyle = G.m.su[0];
    g.fillRect(0, 108, 320, 24);
    g.fillStyle = '#0005';
    g.fillRect(0, 108, 320, 24);
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = 0.45;
    g.drawImage(LUZ, 60, -20, 200, 170);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    const s = SP[id];
    g.drawImage(s, 160 - (s.w * k) / 2, y - s.h * k, s.w * k, s.h * k);
  });
  c.className = 'cuadro-vis';
  c.setAttribute('aria-hidden', 'true');
  return c;
}
function entraVis() {
  modo = 'cofre';
  $('#aviso').style.opacity = 0;
  sueltaJ();
}
function saleVis() {
  G.vis = null;
  G.p.inv = Math.max(G.p.inv, 1.5);
  guardaPartida();
  sigue();
}
function abrePombero() {
  entraVis();
  G.po = 1;
  son('silbo');
  // evita que un dedo que venía manejando elija sin querer
  const listo = performance.now() + 450,
    elige = f => () => {
      if (performance.now() < listo) return;
      f();
      saleVis();
    };
  const no = elige(() => {
    G.man = T_MANADA;
    aviso('El Pombero suelta los animales');
    son('jefe');
    vib([60, 40, 60]);
  });
  pant([
    h('h2', {}, 'El Pombero te pide tabaco'),
    cuadroVis('pombero', 1.35, 120),
    h('p', {}, G.tab ? 'Si le das, te cuida por un rato.' : 'No llevás tabaco. Se vende en el almacén y a veces sale de los cántaros.'),
    G.tab
      ? h(
          'button',
          {
            cl: 'bt pr con-sub',
            on: elige(() => {
              G.tab--;
              G.paz = T_PAZ;
              anotaLogro('tab');
              aviso('El Pombero te cuida');
              son('evo');
            })
          },
          h('span', {}, 'Darle tabaco'),
          h('small', {}, `Las criaturas se alejan por ${T_PAZ} segundos`)
        )
      : null,
    h(
      'button',
      { cl: 'bt con-sub', on: no },
      h('span', {}, G.tab ? 'No darle nada' : 'No tengo tabaco'),
      h('small', {}, `Te manda una manada por ${T_MANADA} segundos`)
    )
  ], { cl: 'velo oscuro' });
}
// el cofre solo se vende si todavía hay algo que mejorar
const hayMejora = () =>
  Object.keys(G.w).some(k => G.w[k] < 5 || puedeEvo(k)) || Object.values(G.ps).some(l => l < 5);
function abreAlmacen() {
  entraVis();
  son('toma');
  // si se cerró el juego acá adentro, vuelve a la misma visita
  if (G.vis && G.vis.e) return pintaAlmacen(Object.assign(G.vis.e, { listo: performance.now() + 450 }));
  pasaVisita();
  // no ofrece lo de la visita anterior ni lo que ahora no serviría
  const sirve = k =>
      k !== 'tabaco' &&
      !G.ult.includes(k) &&
      !(G.bu[k] > 0) &&
      (k !== 'cofre' || hayMejora()) &&
      (k !== 'rosario' || !G.rev),
    libres = Object.keys(COSAS).filter(sirve),
    surtido = vienePombero() && !G.tab ? ['tabaco'] : [];
  while (surtido.length < SURTIDO && libres.length) surtido.push(libres.splice((R() * libres.length) | 0, 1)[0]);
  G.ult = surtido;
  const e = { surtido, vendido: {}, tiros: TIROS, listo: performance.now() + 450 };
  if (G.vis) G.vis.e = e;
  pintaAlmacen(e);
}
const bolsa = () => h('span', { cl: 'mon', 'aria-label': plata() + ' monedas' }, moneda(), String(plata()));
function llevate(k) {
  if (k === 'mango') cura(50);
  else if (k === 'tabaco') G.tab++;
  else if (k === 'cartas') G.cam++;
  else if (k === 'cofre') G.cofre = (G.cofre || 0) + 1; // se abre al salir
  else if (k === 'semillas') G.xp += falta(); // sube al salir
  else if (k === 'rosario') G.rev = G.ros = 1;
  else if (k === 'chipa') {
    G.xv += X_CHIPA;
    calc();
  } else if (k === 'kai') {
    G.kai = KAI;
    calc();
    pintaItems();
  } else if (COSAS[k].ref) {
    G.bu[k] = T_REF;
    calc();
  }
  else toma({ t: k });
}
function pintaAlmacen(e) {
  const y0 = $('.pant') ? $('.pant').scrollTop : 0;
  pant([
    h('div', { cl: 'tope' }, h('h2', {}, 'El almacén'), bolsa()),
    cuadroVis('almacen', 1.22, 126),
    ...e.surtido.map(k => {
      const o = COSAS[k],
        c = precio(o.c),
        ya = e.vendido[k],
        lleno = k === 'mango' && !ya && G.p.hp >= G.S.vida;
      return h(
        'div',
        { cl: 'carta venta' },
        dibujo(k, 96),
        h('div', {}, h('h3', {}, o.n), h('p', {}, k === 'cofre' && ya ? 'Se abre al salir.' : lleno ? 'Tenés la vida completa.' : conMango(o.d))),
        h(
          'button',
          {
            cl: 'precio',
            disabled: ya || lleno || plata() < c,
            'aria-label': ya ? o.n + ', comprado' : `Comprar ${o.n} por ${c} monedas`,
            on() {
              if (performance.now() < e.listo || !paga(c)) return;
              e.vendido[k] = 1;
              llevate(k);
              guardaPartida();
              pintaAlmacen(e);
            }
          },
          ya ? 'Tuyo' : [moneda(), String(c)]
        )
      );
    }),
    h(
      'div',
      { cl: 'salida' },
      bt('Jugar al tragamonedas', () => performance.now() > e.listo && tragamonedas(e)),
      bt('Seguir camino', () => performance.now() > e.listo && saleVis(), 'pr')
    )
  ], { cl: 'velo oscuro' });
  $('.pant').scrollTop = y0;
}
function tragamonedas(e) {
  const c = precio(C_TIRO),
    monto = o => precio(o.m),
    ids = PREMIOS.map(o => o.i),
    rod = [0, 1, 2].map(i => h('div', { cl: 'rodillo' }, dibujo(ids[i], 132))),
    pon = (i, id) => rod[i].replaceChildren(dibujo(id, 132)),
    dice = h('p', { cl: 'trag-dice', 'aria-live': 'polite' }, 'Tres iguales y ganás.'),
    caja = h('div', {}, bolsa()),
    tirar = h('button', { cl: 'bt pr', on: tira }),
    volver = bt('Volver al almacén', () => !gira && pintaAlmacen(e));
  let gira = false;
  const pinta = () => {
    caja.replaceChildren(bolsa());
    tirar.textContent = e.tiros ? `Tirar por ${c}` : 'No quedan tiros';
    tirar.disabled = gira || !e.tiros || plata() < c;
    volver.disabled = gira;
    quedan.textContent =
      !e.tiros ? `Son ${TIROS} tiros por visita.` : plata() < c ? 'No te alcanza para otro tiro.' : `Te ${e.tiros === 1 ? 'queda 1 tiro' : `quedan ${e.tiros} tiros`}.`;
  };
  const quedan = h('p', { cl: 'nota' });
  function tira() {
    if (gira || !e.tiros || plata() < c) return;
    gira = true;
    e.tiros--;
    paga(c);
    let r = R() * 100,
      g = null,
      fin;
    for (const o of PREMIOS)
      if ((r -= o.p) < 0) {
        g = o;
        break;
      }
    if (g) fin = [g.i, g.i, g.i];
    else
      do fin = [pick(ids), pick(ids), pick(ids)];
      while (fin[0] === fin[1] && fin[1] === fin[2]);
    // el premio en monedas se guarda ya, por si se cierra el juego mientras gira
    if (g && g.m) {
      D.mon += monto(g);
      guardar();
    }
    dice.textContent = 'Girando';
    dice.className = 'trag-dice';
    tirar.disabled = volver.disabled = true;
    const tope = D.tem ? [9, 14, 19] : [1, 2, 3];
    let n = 0;
    const iv = setInterval(() => {
      n++;
      for (let i = 0; i < 3; i++)
        if (n <= tope[i]) {
          pon(i, n === tope[i] ? fin[i] : pick(ids));
          if (n === tope[i]) son('golpe', 0);
        }
      if (n < tope[2]) return;
      clearInterval(iv);
      gira = false;
      if (g) {
        if (!g.m) llevate(g.i);
        if (g.i === 'trofeo') anotaLogro('gordo');
        son('evo');
        vib([30, 40, 60]);
        dice.classList.add('gana');
      }
      dice.textContent = g ? (g.m ? `¡Ganaste ${monto(g)} monedas!` : conMango(g.t)) : 'Nada esta vez.';
      guardaPartida();
      pinta();
    }, 80);
  }
  pant([
    h('div', { cl: 'tope' }, h('h2', {}, 'Tragamonedas'), caja),
    h('div', { cl: 'trag' }, rod),
    dice,
    tirar,
    quedan,
    volver,
    h(
      'div',
      { cl: 'trag-premios' },
      PREMIOS.map(o => h('span', {}, dibujo(o.i, 60), o.m ? h('b', {}, String(monto(o))) : null, h('small', {}, o.p + ' %')))
    ),
    h('p', { cl: 'nota' }, `Chance de cada premio por tiro. ${100 - PREMIOS.reduce((s, o) => s + o.p, 0)} % no da nada.`)
  ], { cl: 'velo oscuro' });
  pinta();
}
/* en la pausa: lo que llevás encima y no se ve en el marcador */
function llevas() {
  const l = [];
  if (G.tab) l.push(['tabaco', 'Tabaco']);
  if (G.rev) l.push(['rosario', G.ros ? 'Rosario bendito' : 'Promesa']);
  if (G.mg) l.push(['mango', 'Mango guardado']);
  if (G.pet) l.push(['petardo', 'Petardos para jefes']);
  if (G.xv) l.push(['chipa', `+${G.xv} de vida`]);
  if (G.cam) l.push(['cartas', G.cam === 1 ? '1 cambio de cartas' : G.cam + ' cambios de cartas']);
  for (const k in G.bu) l.push([k, `${COSAS[k].n}: ${Math.ceil(G.bu[k])} s`]);
  return l.length ? h('div', { cl: 'llevas' }, h('h3', {}, 'Llevás'), l.map(([i, t]) => h('span', {}, dibujo(i, 60), t))) : null;
}
/* refuerzos activos, con los segundos que les quedan */
function pintaActivos() {
  $('#activos').replaceChildren(
    ...Object.keys(G.bu).map(k =>
      h(
        'span',
        { cl: 'it', 'aria-label': `${COSAS[k].n}, quedan ${Math.ceil(G.bu[k])} segundos` },
        icono(k),
        h('b', { cl: 'max' }, String(Math.ceil(G.bu[k])))
      )
    )
  );
}
