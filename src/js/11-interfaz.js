// Interfaz: menús, pantallas, pausa, fin de partida y marcador.
/* ───────── interfaz ───────── */
const ui = $('#ui');
function h(tag, at = {}, ...hi) {
  const e = document.createElement(tag);
  for (const k in at) {
    if (k === 'on')
      e.addEventListener('click', ev => {
        audioOn();
        son('boton');
        at.on(ev);
      });
    else if (k === 'cl') e.className = at[k];
    else if (k in e && k !== 'style') e[k] = at[k];
    else e.setAttribute(k, at[k]);
  }
  for (const x of hi.flat()) if (x != null && x !== false) e.append(x);
  return e;
}
const bt = (t, on, cl = '') => h('button', { cl: 'bt ' + cl, on }, t);
let ignorar = 0;
const guarda = () => {
  if (!(history.state && history.state.hea))
    try {
      history.pushState({ hea: 1 }, '');
    } catch (e) {}
};
function pant(hijos, o = {}) {
  if (!o.raiz) guarda();
  ui.replaceChildren(
    h(
      'div',
      { cl: 'pant ' + (o.cl ?? 'velo'), id: o.id || '' },
      o.crudo ? hijos : h('div', { cl: 'caja' }, hijos)
    )
  );
}
const pips = (l, m = 5) =>
  h(
    'span',
    { cl: 'pips' },
    Array.from({ length: m }, (_, i) => h('b', { cl: i < l ? 'on' : '' }))
  );
function menu() {
  if (history.state && history.state.hea) {
    ignorar = 1;
    try {
      history.back();
    } catch (e) {}
  }
  if (window.__recarga) {
    location.reload();
    return;
  }
  modo = 'menu';
  $('#aviso').style.opacity = 0;
  $('#hud').hidden = true;
  nueva(1);
  pant(
    [
      h(
        'div',
        { cl: 'caja' },
        h('h1', {}, 'Hasta el alba'),
        h('p', {}, 'El farol está prendido y algo se mueve en el monte. Aguantá la noche.')
      ),
      h(
        'div',
        { cl: 'caja' },
        ...(leePartida()
          ? [bt('Continuar partida', retomar, 'pr'), h('div', { cl: 'dos' }, bt('Ruta del alba', ruta), bt('Noche libre', prepara))]
          : [bt('Ruta del alba', ruta, 'pr'), bt('Noche libre', prepara)]),
        h('div', { cl: 'dos' }, bt('Mejoras', mejoras), bt('Bestiario', bestiario)),
        h('div', { cl: 'dos' }, bt('Guía', guia), bt('Habilidades', habilidades)),
        bt('Ajustes', ajustes),
        h(
          'p',
          { cl: 'nota' },
          D.part
            ? [h('span', { cl: 'mon' }, D.mon + ' monedas'), ` · Mejor noche ${fmt(D.best)}`]
            : (tactil() ? 'Mové con un dedo.' : 'Movete con las flechas o WASD.') + ' Las armas atacan solas.'
        )
      )
    ],
    { cl: '', id: 'menu', crudo: 1, raiz: 1 }
  );
}
const barra = (t, x) =>
  h('div', { cl: 'tope' }, h('button', { cl: 'atras', on: menu }, '‹ Volver'), h('h2', {}, t), x || null);
const cab = t => {
  const c = document.createElement('canvas');
  c.width = c.height = 60;
  c.getContext('2d').drawImage(IS.moneda, 0, 0, 60, 60);
  return barra(t, h('span', { cl: 'mon', 'aria-label': D.mon + ' monedas' }, c, String(D.mon)));
};
function prepara(keep) {
  if (!abierto(D.mapa)) D.mapa = 'monte';
  const y0 = keep && $('.pant') ? $('.pant').scrollTop : 0;
  pant([
    cab('Noche libre'),
    h('h3', {}, 'Personaje'),
    ...Object.keys(PERS).map(k => {
      const p = PERS[k],
        t = D.pers.includes(k);
      return h(
        t ? 'button' : 'div',
        {
          cl: 'carta' + (D.p === k ? ' sel' : ''),
          ...(t
            ? {
                on() {
                  D.p = k;
                  guardar();
                  prepara(1);
                }
              }
            : {})
        },
        cara(k),
        h('div', {}, h('h3', {}, `${p.n}, ${p.o.toLowerCase()}`), h('p', {}, p.d)),
        !t &&
          h(
            'button',
            {
              cl: 'precio',
              disabled: D.mon < p.c,
              'aria-label': `Desbloquear a ${p.n} por ${p.c} monedas`,
              on() {
                D.mon -= p.c;
                D.pers.push(k);
                D.p = k;
                guardar();
                prepara(1);
              }
            },
            p.c
          )
      );
    }),
    h('h3', {}, 'Lugar'),
    ...ORDEN.map(cartaMapa),
    h('h3', {}, 'Dificultad'),
    h(
      'div',
      { cl: 'noches' },
      [0, 1, 2, 3, 4].map(i =>
        h(
          'button',
          {
            cl: D.noche === i ? 'sel' : '',
            disabled: i > D.max,
            'aria-label': 'Noche ' + (i + 1),
            on() {
              D.noche = i;
              guardar();
              prepara(1);
            }
          },
          i + 1
        )
      )
    ),
    h(
      'p',
      {},
      D.noche
        ? `Criaturas ${D.noche * 35} % más duras, ${D.noche * 30} % más monedas.`
        : D.max
          ? 'La noche original.'
          : 'Superá esta noche para abrir la siguiente.'
    ),
    bt(
      (MAPAS[D.mapa] || MAPAS.monte).go,
      () => {
        rutaAct = null;
        empezar();
      },
      'pr'
    )
  ]);
  if (y0) $('.pant').scrollTop = y0;
}
function mejoras() {
  pant([
    cab('Mejoras'),
    h('p', {}, 'Quedan para siempre, en todas las partidas.'),
    ...Object.keys(MEJ).map(k => {
      const m = MEJ[k],
        l = mj(k),
        c = m.c * (l + 1),
        x = l >= m.m;
      return h(
        'div',
        { cl: 'carta' },
        h('div', {}, h('h3', {}, m.n, pips(l, m.m)), h('p', {}, m.d)),
        h(
          'button',
          {
            cl: 'precio',
            disabled: x || D.mon < c,
            'aria-label': x ? m.n + ' al máximo' : `Comprar ${m.n} por ${c} monedas`,
            on() {
              D.mon -= c;
              D.mej[k] = l + 1;
              guardar();
              mejoras();
            }
          },
          x ? 'Máx.' : c
        )
      );
    })
  ]);
}
function guia() {
  const L = (t, d) =>
    h('div', { cl: 'carta', style: 'min-height:0' }, h('div', {}, h('h3', {}, t), h('p', {}, d)));
  pant([
    barra('Guía'),
    L('Moverte', 'Arrastrá un dedo por la pantalla. En computadora, flechas o WASD. Las armas atacan solas.'),
    L(
      'Subir de nivel',
      'Juntá las semillas que sueltan las criaturas. En cada nivel elegís una de tres cartas.'
    ),
    L(
      'Armas y objetos',
      'Llevás hasta 4 de cada uno. Un arma en nivel 5 evoluciona si tenés su objeto. Todas están en Habilidades.'
    ),
    L(
      'Cántaros y cofres',
      'Rompé los cántaros: dan mango, imán, petardo o monedas. Las criaturas que brillan en rojo sueltan cofres.'
    ),
    L(
      "Ka'i ladrillo",
      'Muy de vez en cuando una criatura suelta un ka\'i ladrillo: por 3 segundos todas tus armas y objetos quedan al máximo.'
    ),
    L(
      'Lugares',
      'Cada lugar tiene sus criaturas y tres jefes. Vencé al segundo jefe para abrir el siguiente.'
    ),
    L(
      'Ruta del alba',
      'Una noche por departamento de Paraguay. Arrancás en Central y cada vez que amanece se abren los vecinos. Cada departamento da hasta tres estrellas: llegar al amanecer, no revivir y cumplir su reto. Asunción pide 30 estrellas.'
    ),
    L(
      'Zonas rojas',
      'Si el suelo se marca en rojo, salí de ahí: en un instante cae un ataque fuerte. Una línea roja avisa que algo va a embestir.'
    ),
    L(
      'Desorientación',
      'El grito de Mala Visión tuerce tu movimiento por un momento. Lo notás por los puntitos que giran sobre tu cabeza.'
    ),
    L('Pausa', 'Con el botón de arriba a la derecha, o Esc en computadora.')
  ]);
}
function habilidades() {
  const pip = (k, e) => icono(k, e);
  pant([
    barra('Habilidades'),
    h('p', {}, 'Cada arma sube hasta nivel 5 y evoluciona si llevás su objeto.'),
    h('h3', {}, 'Armas'),
    ...Object.keys(ARMAS).map(k => {
      const w = ARMAS[k];
      return h(
        'div',
        { cl: 'carta' },
        pip(k),
        h(
          'div',
          {},
          h('h3', {}, w.n),
          h('p', {}, w.d),
          h(
            'small',
            {},
            `Con ${PASIVOS[w.pas].n} evoluciona a ${w.evo}: ${w.ed.charAt(0).toLowerCase() + w.ed.slice(1)}`
          )
        )
      );
    }),
    h('h3', {}, 'Objetos'),
    ...Object.keys(PASIVOS).map(k => {
      const p = PASIVOS[k],
        w = Object.keys(ARMAS).find(a => ARMAS[a].pas === k);
      return h(
        'div',
        { cl: 'carta' },
        pip(k),
        h(
          'div',
          {},
          h('h3', {}, p.n),
          h('p', {}, p.d),
          w ? h('small', {}, 'Hace evolucionar: ' + ARMAS[w].n) : null
        )
      );
    })
  ]);
}
function vistaMapa(id) {
  const m = visual(MAPAS[id]),
    c = document.createElement('canvas');
  c.width = c.height = 135;
  const g = c.getContext('2d');
  g.drawImage(m.sueloC, 0, 0, 135, 135, 0, 0, 135, 135);
  [
    [0, 20, 30],
    [2, 72, 12],
    [4, 16, 82],
    [1, 80, 76],
    [3, 48, 46]
  ].forEach(([i, x, y]) => g.drawImage(m.decoC[i], x, y, 40, 40));
  const q = g.createRadialGradient(67, 67, 10, 67, 67, 95);
  q.addColorStop(0, '#0000');
  q.addColorStop(1, '#061218cc');
  g.fillStyle = q;
  g.fillRect(0, 0, 135, 135);
  return c;
}
function cartaMapa(id) {
  const m = MAPAS[id],
    ok = abierto(id),
    pv = MAPAS[ORDEN[ORDEN.indexOf(id) - 1]],
    pr = D.prog[id] || 0;
  return h(
    ok ? 'button' : 'div',
    {
      cl: 'carta' + (D.mapa === id && ok ? ' sel' : ''),
      ...(ok
        ? {
            on() {
              D.mapa = id;
              guardar();
              prepara(1);
            }
          }
        : { style: 'opacity:.55' })
    },
    vistaMapa(id),
    h(
      'div',
      {},
      h('h3', {}, m.n),
      h(
        'p',
        {},
        ok
          ? m.d
          : `Vencé a ${NOM[pv.jefes[1][1]]} en ${pv.n} para abrirlo` +
              ((dr => (dr.length ? `, o amanecé en ${dr.join(' o ')} en la Ruta del alba.` : '.'))(
                Object.keys(DEPTOS)
                  .filter(k => DEPTOS[k].m === id)
                  .map(k => DEPTOS[k].n)
              ))
      ),
      ok && pr >= 3 ? h('small', {}, 'Ya amaneció acá') : null
    )
  );
}
function retrato(id, os) {
  const c = document.createElement('canvas');
  c.width = c.height = 162;
  const g = c.getContext('2d'),
    s = SP[id + (os ? '!' : '')],
    q = 150 / Math.max(s.width, s.height);
  if (os) g.globalAlpha = 0.16;
  g.drawImage(s, (162 - s.width * q) / 2, (162 - s.height * q) / 2, s.width * q, s.height * q);
  return c;
}
function ficha(t) {
  const n = D.bes[t] || 0;
  return h(
    'div',
    { cl: 'carta' },
    retrato(t === 'mbopi' || t === 'carancho' ? t + '0' : t, !n),
    h(
      'div',
      {},
      h('h3', {}, n ? NOM[t] : '???'),
      h('p', {}, n ? LORE[t] : 'Todavía no la venciste.'),
      n ? h('small', {}, (EN[t].jefe ? 'Jefe · ' : '') + 'Vencidas: ' + n) : null
    )
  );
}
function bestiario() {
  const vistos = [],
    sec = [];
  for (const id in MAPAS) {
    const m = MAPAS[id],
      ts = [],
      add = t => {
        if (NOM[t] && !vistos.includes(t)) {
          vistos.push(t);
          ts.push(t);
        }
      };
    for (const [, o] of m.olas) for (const t in o) add(t);
    add(m.banda);
    add(m.cerco);
    m.el.forEach(l => l.forEach(add));
    m.jefes.forEach(([, t]) => {
      add(t);
      if (t === 'aoao') add('cria');
    });
    sec.push([m, ts]);
  }
  pant([
    barra('Bestiario'),
    h('p', {}, `${vistos.filter(t => D.bes[t]).length} de ${vistos.length} criaturas descubiertas.`),
    ...sec.flatMap(([m, ts]) => [h('h3', {}, m.n), ...ts.map(ficha)])
  ]);
}
function ajustes() {
  const ta = h('textarea', { value: codigo(), 'aria-label': 'Código de respaldo', spellcheck: false }),
    av = h(
      'p',
      { role: 'status' },
      guardaOk
        ? 'El progreso se guarda en este navegador. Copiá el código si vas a cambiar de teléfono o borrar datos.'
        : 'Abierto de esta forma, el navegador puede no guardar tu progreso. Copiá este código antes de cerrar y pegalo la próxima vez.'
    );
  const it = (k, t) =>
    h(
      'button',
      {
        cl: 'aj',
        'aria-pressed': String(!!D[k]),
        on() {
          D[k] = D[k] ? 0 : 1;
          guardar();
          const y = $('.pant').scrollTop;
          ajustes();
          $('.pant').scrollTop = y;
        }
      },
      t,
      h('b', {}, D[k] ? 'Sí' : 'No')
    );
  pant([
    barra('Ajustes'),
    it('mus', 'Música'),
    it('son', 'Efectos de sonido'),
    it('vib', 'Vibración'),
    it('tem', 'Temblor de pantalla'),
    it('des', 'Reducir destellos'),
    h('h3', {}, 'Respaldo'),
    av,
    ta,
    h(
      'div',
      { cl: 'dos' },
      bt('Copiar código', async () => {
        ta.value = codigo();
        let ok = 0;
        try {
          await navigator.clipboard.writeText(ta.value);
          ok = 1;
        } catch (e) {
          ta.focus();
          ta.select();
          try {
            ok = document.execCommand('copy');
          } catch (e) {}
        }
        av.textContent = ok
          ? 'Código copiado.'
          : 'No se pudo copiar solo: mantené apretado el texto y copialo.';
      }),
      bt('Borrar casilla', () => {
        ta.value = '';
        ta.focus();
      })
    ),
    bt('Cargar el código pegado', () => {
      try {
        cargarCodigo(ta.value);
        ajustes();
        $('.pant p').textContent = 'Progreso cargado.';
      } catch (e) {
        av.textContent = 'Ese código no es válido. Revisá que esté completo, desde ALBA- hasta el final.';
      }
    }),
    h('h3', {}, 'Restablecer progreso'),
    h('p', { cl: 'nota' }, 'Borra monedas, mejoras, personajes, lugares abiertos, Bestiario y la partida en curso.'),
    bt('Restablecer progreso', borrar1, 'peligro')
  ]);
}
/* Restablecer progreso: dos confirmaciones para que no se apriete sin querer. */
function borrar1() {
  pant([
    h('h2', {}, '¿Borrar todo tu progreso?'),
    h(
      'p',
      {},
      `Perdés ${D.mon} monedas, todas las mejoras, los personajes y lugares abiertos, el Bestiario y la partida en curso. No se puede deshacer.`
    ),
    h('p', { cl: 'nota' }, 'Si querés guardarlo, copiá antes tu código de respaldo en Ajustes.'),
    bt('No, volver a Ajustes', ajustes, 'pr'),
    bt('Sí, quiero borrarlo', borrar2, 'peligro')
  ]);
}
function borrar2() {
  // El botón de borrar queda arriba (donde antes estaba "No, volver") y se habilita
  // al segundo, para que un doble toque en la pantalla anterior no lo confirme.
  const fin = h(
    'button',
    {
      cl: 'bt peligro',
      disabled: true,
      on() {
        const aj = { son: D.son, mus: D.mus, vib: D.vib, tem: D.tem, des: D.des };
        borraPartida();
        D = Object.assign(BASE(), aj);
        guardar();
        menu();
        aviso('Progreso restablecido');
      }
    },
    'Sí, borrar todo'
  );
  setTimeout(() => (fin.disabled = false), 1000);
  pant([
    h('h2', {}, 'Última confirmación'),
    h('p', {}, 'Se borra todo tu progreso para siempre. ¿Seguro?'),
    fin,
    bt('Cancelar', ajustes, 'pr')
  ]);
}
function empezar() {
  guarda();
  nueva();
  modo = 'juego';
  ui.replaceChildren();
  $('#hud').hidden = false;
  pintaItems();
  HU = {};
  aviso(
    G.ruta
      ? DEPTOS[G.ruta].n
      : D.part
        ? 'Noche ' + (G.n + 1)
      : tactil()
        ? 'Arrastrá el dedo para moverte'
        : 'Movete con las flechas o WASD'
  );
}
function sigue() {
  ui.replaceChildren();
  modo = 'juego';
  ant = performance.now();
  sueltaJ();
}
function pintaItems() {
  // Íconos del marcador con su nivel: número, borde dorado en nivel 5 y estrella si evolucionó.
  const it = (k, l, arma) => {
    const evo = arma && l > 5;
    return h(
      'span',
      {
        cl: 'it',
        'aria-label': (arma ? ARMAS[k].n : PASIVOS[k].n) + (evo ? ', evolucionada' : ', nivel ' + l)
      },
      icono(k, evo),
      h('b', { cl: evo ? 'evo' : l >= 5 ? 'max' : '' }, evo ? '★' : String(l))
    );
  };
  // Con el ka'i ladrillo activo, los íconos muestran el poder del momento:
  // armas evolucionadas y objetos en nivel 5, con un brillo dorado.
  const kai = G.kai > 0,
    filas = [
      Object.keys(G.w).map(k => it(k, kai ? 6 : G.w[k], 1)),
      Object.keys(G.ps).map(k => it(k, kai ? 5 : G.ps[k], 0))
    ].filter(f => f.length),
    el = $('#items');
  el.classList.toggle('kai', kai);
  el.classList.toggle('quieto', !!D.des);
  el.replaceChildren(...filas.map(f => h('div', { cl: 'fila-it' }, f)));
}
function cartaO(o, on) {
  const d = describe(o);
  return h(
    on ? 'button' : 'div',
    { cl: 'carta' + (d.evo ? ' evo' : ''), ...(on ? { on } : {}) },
    icono(d.i, d.evo),
    h('div', {}, h('h3', {}, d.t, d.l ? pips(d.l) : null), h('p', {}, d.d), d.h ? h('small', {}, d.h) : null)
  );
}
function subeNivel(re) {
  modo = 'nivel';
  $('#aviso').style.opacity = 0;
  if (!re) {
    son('nivel');
    vib(20);
    G.ef.push({ t: 'sube', l: 0.9, m: 0.9 });
    G.flash = 0.3;
    chispas(G.p.x, G.p.y, '#ffd37a', 26, 200);
  }
  const listo = performance.now() + (re ? 150 : 380),
    ops = opciones();
  G.ops = ops;
  pant([
    h('h2', {}, 'Nivel ' + G.lv),
    ...ops.map(o =>
      cartaO(o, () => {
        if (performance.now() < listo) return;
        aplica(o);
        sigue();
      })
    ),
    G.cam > 0 && !ops[0].x
      ? bt(`Cambiar cartas (${G.cam})`, () => {
          if (performance.now() < listo) return;
          G.cam--;
          subeNivel(1);
        })
      : null
  ]);
}
function abreCofre(n) {
  modo = 'cofre';
  $('#aviso').style.opacity = 0;
  son('golpe');
  const g = [];
  for (let i = 0; i < n; i++) {
    const ev = Object.keys(G.w).find(puedeEvo);
    let o;
    if (ev) o = { a: 1, k: ev, l: 6 };
    else {
      const c = [
        ...Object.keys(G.w)
          .filter(k => G.w[k] < 5)
          .map(k => ({ a: 1, k, l: G.w[k] + 1 })),
        ...Object.keys(G.ps)
          .filter(k => G.ps[k] < 5)
          .map(k => ({ a: 0, k, l: G.ps[k] + 1 }))
      ];
      o = c.length ? pick(c) : { x: 'moneda' };
    }
    const c = cartaO(o);
    c.classList.add('revela');
    c.style.setProperty('--i', i);
    g.push(c);
    aplica(o);
  }
  // El cofre tiembla, se abre con un destello y después aparecen las cartas de a una.
  const espera = D.tem ? 0.9 : 0.15,
    listo = performance.now() + (espera + 0.35 + n * 0.28 + 0.3) * 1000;
  const seguir = bt(
    'Seguir',
    () => {
      if (performance.now() > listo) sigue();
    },
    'pr'
  );
  seguir.classList.add('revela');
  seguir.style.setProperty('--i', n);
  pant([h('h2', {}, 'Encontraste un cofre'), cofreAnimado(), ...g, seguir]);
  const p = $('.pant');
  if (!D.tem) p.classList.add('sin-mov');
  const abrir = () => {
    if (p.classList.contains('cofre-abierto')) return;
    p.classList.add('cofre-abierto');
    son('evo');
    vib([30, 40, 60]);
  };
  setTimeout(abrir, espera * 1000);
  p.addEventListener('pointerdown', abrir);
}
function cofreAnimado() {
  // El ícono del cofre partido en dos piezas: la tapa sale volando y la caja queda.
  const pieza = (y0, y1) => {
    const c = document.createElement('canvas');
    c.width = c.height = 144;
    const g = c.getContext('2d');
    g.beginPath();
    g.rect(0, y0 * 3, 144, (y1 - y0) * 3);
    g.clip();
    g.drawImage(IS.cofre, 0, 0);
    return c;
  };
  return h(
    'div',
    { cl: 'cofre-anim', 'aria-hidden': 'true' },
    h('div', { cl: 'cofre-luz' }),
    pieza(22.5, 48),
    h('div', { cl: 'cofre-tapa' }, pieza(0, 22.5))
  );
}
function pausa() {
  if (modo !== 'juego' || G.fin > 0) return;
  modo = 'pausa';
  sueltaJ();
  pant([
    h('h2', {}, 'En pausa'),
    bt('Seguir', sigue, 'pr'),
    ...Object.keys(G.w).map(k => cartaO2(k)),
    bt('Guardar y salir al menú', () => {
      guardaPartida();
      menu();
    }),
    bt('Abandonar la noche', confirma)
  ]);
}
const cartaO2 = k => {
  const l = G.w[k],
    w = ARMAS[k];
  return h(
    'div',
    { cl: 'carta' + (l > 5 ? ' evo' : '') },
    icono(k, l > 5),
    h(
      'div',
      {},
      h('h3', {}, l > 5 ? w.evo : w.n, l < 6 ? pips(l) : null),
      h('p', {}, l > 5 ? w.ed : 'Evoluciona con: ' + PASIVOS[w.pas].n + (G.ps[w.pas] ? ' (ya lo tenés)' : ''))
    )
  );
};
function cuentas() {
  borraPartida();
  const bo = (G.t / 6) * (1 + G.n * 0.3);
  G.mon += bo - (G.bo || 0);
  G.bo = bo;
  const m = Math.round(G.mon - (G.cob || 0));
  G.cob = (G.cob || 0) + m;
  D.mon += m;
  D.best = Math.max(D.best, G.t | 0);
  D.kills += G.kills - (G.ck || 0);
  G.ck = G.kills;
  if (!G.cp) {
    G.cp = 1;
    D.part++;
  }
  guardar();
}
const tabla = () =>
  h(
    'table',
    {},
    [
      ['Tiempo', fmt(G.t)],
      ['Criaturas vencidas', G.kills],
      ['Nivel', G.lv],
      ['Monedas ganadas', Math.round(G.mon)]
    ].map(([a, b]) => h('tr', {}, h('td', {}, a), h('td', {}, b)))
  );
const abrio = () => (G.abrio ? h('p', { cl: 'mon' }, 'Se abrió un lugar nuevo: ' + G.abrio) : null);
const avG = () =>
  guardaOk
    ? null
    : h('p', { cl: 'nota' }, 'Este navegador puede no guardar el progreso. Copiá tu código en Ajustes.');
function confirma() {
  pant([
    h('h2', {}, '¿Abandonar la noche?'),
    h('p', {}, 'Se termina esta partida. Te quedás con las monedas que juntaste.'),
    bt('No, seguir jugando', sigue, 'pr'),
    bt('Sí, abandonar', perder)
  ]);
}
/* Revivir con monedas: 50 + 25 por minuto aguantado, más caro en noches altas,
   y se duplica cada vez que revivís en la misma partida. */
const costoRev = () => Math.round((50 + (G.t / 60) * 25) * (1 + G.n * 0.3) * 2 ** (G.rv || 0));
function revivir() {
  const c = costoRev();
  if (D.mon < c || G.p.hp > 0) return;
  D.mon -= c;
  G.rv = (G.rv || 0) + 1;
  guardar();
  G.p.hp = G.S.vida * 0.6;
  G.p.inv = 3;
  sigue();
  explota(200, 200);
  son('evo');
  aviso('Te levantás otra vez');
}
const botonRev = () => {
  if (G.demo || G.p.hp > 0) return null;
  const c = costoRev(),
    ok = D.mon >= c;
  return h(
    'div',
    { cl: 'revivir' },
    h('button', { cl: 'bt' + (ok ? ' pr' : ''), disabled: !ok, on: revivir }, `Revivir por ${c} monedas`),
    h('p', { cl: 'nota' }, ok ? `Tenés ${D.mon} monedas.` : `Tenés ${D.mon} monedas: te faltan ${c - D.mon}.`)
  );
};
function perder() {
  if (modo === 'fin') return;
  modo = 'fin';
  $('#aviso').style.opacity = 0;
  sueltaJ();
  cuentas();
  son('fin');
  vib([60, 50, 160]);
  const f = FIN - G.t,
    rev = botonRev();
  pant([
    h('h2', {}, G.gano ? 'Hasta acá llegaste' : 'La noche te alcanzó'),
    h(
      'p',
      {},
      G.gano
        ? 'Ya habías visto el amanecer. Esto fue de regalo.'
        : f > 0
          ? `Faltaban ${fmt(f)} para enfrentar a ${NOM[G.m.jefes[2][1]]}.`
          : 'Estuviste a un paso del amanecer.'
    ),
    tabla(),
    abrio(),
    avG(),
    rev,
    bt('Otra vez', empezar, rev && D.mon >= costoRev() ? '' : 'pr'),
    G.ruta
      ? h('div', { cl: 'dos' }, bt('Ver la ruta', ruta), bt('Menú', menu))
      : h('div', { cl: 'dos' }, bt('Mejoras', mejoras), bt('Menú', menu))
  ]);
}
function victoria() {
  modo = 'fin';
  sueltaJ();
  G.mon += 40 * (1 + G.n * 0.3);
  D.vict++;
  const nu = !G.ruta && G.n === D.max && D.max < 4;
  if (nu) D.max++;
  const pre = G.ruta ? premioRuta() : null;
  cuentas();
  pant(
    [
      h('h2', {}, 'Amaneció'),
      h('p', {}, G.m.fin + (nu ? ` Se abrió la noche ${D.max + 1}.` : '')),
      pre,
      tabla(),
      abrio(),
      avG(),
      bt(
        'Seguir sin fin',
        () => {
          G.fin = 0;
          G.p.inv = 2;
          sigue();
          aviso('La noche vuelve a caer');
        },
        'pr'
      ),
      G.ruta
        ? h('div', { cl: 'dos' }, bt('Ver la ruta', ruta), bt('Menú', menu))
        : h('div', { cl: 'dos' }, bt('Mejoras', mejoras), bt('Menú', menu))
    ],
    { cl: '' }
  );
  ui.firstChild.style.background = '#2a1a1ac0';
}
let avT;
function aviso(s) {
  const a = $('#aviso');
  a.textContent = s;
  a.style.opacity = 1;
  clearTimeout(avT);
  avT = setTimeout(() => (a.style.opacity = 0), 2300);
}
let HU = {},
  MI;
function hud() {
  const set = (k, v, f) => {
    if (HU[k] !== v) {
      HU[k] = v;
      f(v);
    }
  };
  set(
    'x',
    Math.round((G.xp / falta()) * 200),
    v => ($('#xp i').style.transform = `scaleX(${Math.min(1, v / 200)})`)
  );
  set('l', G.lv, v => ($('#nivel').textContent = 'Nivel ' + v));
  set('r', G.gano ? fmt(G.t) : G.t < FIN ? fmt(Math.ceil(FIN - G.t)) : '¡Aguantá!', v => {
    $('#reloj').textContent = v;
    $('#reloj').style.fontSize = v[0] === '¡' ? '22px' : '';
  });
  set('k', Math.round(G.mon), v => {
    const c = $('#cuenta');
    if (!MI) {
      MI = document.createElement('canvas');
      MI.width = MI.height = 54;
      MI.getContext('2d').drawImage(IS.moneda, 0, 0, 54, 54);
    }
    c.replaceChildren(MI, String(v));
    c.className = 'mon';
    c.setAttribute('aria-label', v + ' monedas');
  });
  const j = G.jefe;
  set('j', j ? j.nm : '', v => {
    $('#jefe').hidden = !v;
    $('#jefe span').textContent = v;
  });
  if (j)
    set(
      'jv',
      Math.round((j.hp / j.mx) * 200),
      v => ($('#jefe i').style.transform = `scaleX(${Math.max(0, v / 200)})`)
    );
}
