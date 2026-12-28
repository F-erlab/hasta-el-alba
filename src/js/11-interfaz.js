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
  const vieja = $('.pant'),
    lugar = vieja ? tocables(vieja).indexOf(document.activeElement) : -1,
    p = h(
      'div',
      { cl: 'pant ' + (o.cl ?? 'velo'), id: o.id || '' },
      o.crudo ? hijos : h('div', { cl: 'caja' }, hijos)
    ),
    tit = (p.querySelector('h1,h2') || {}).textContent || '';
  p.tabIndex = -1;
  p.setAttribute('role', 'group');
  p.setAttribute('aria-label', tit);
  ui.replaceChildren(p);
  enMenu = !!o.raiz;
  // con teclado, el foco va a la opción principal, o queda donde estaba si es la misma pantalla
  const l = tocables(p);
  if (teclado && l.length) {
    const misma = vieja && vieja.getAttribute('aria-label') === tit && lugar >= 0;
    (misma ? l[Math.min(lugar, l.length - 1)] : p.querySelector('button.carta:not(:disabled),.bt.pr:not(:disabled)') || l.find(b => !b.matches('.atras')) || l[0]).focus();
  } else p.focus({ preventScroll: true });
}
/* ───── foco y teclado ───── */
let teclado = 0, // 1 si lo último que se usó fue el teclado
  enMenu = 0; // 1 en la pantalla principal
const tocables = e => [...e.querySelectorAll('button:not(:disabled),input,textarea')].filter(b => b.getClientRects().length);
/* fichas que suben desde abajo: al cerrarse, el foco vuelve a lo que las abrió */
function ponHoja(f) {
  const antes = document.activeElement;
  f.vuelve = () => antes && antes.isConnected && antes.focus({ preventScroll: true });
  $('.pant').append(f);
  // sobre el menú, «atrás» del teléfono cierra la ficha, no el juego. Esas fichas se cierran con menu()
  if (enMenu) {
    guarda();
    enMenu = 0;
  }
  const b = f.querySelector('.cerrar,.bt.pr');
  if (b) b.focus();
}
function quitaHoja(f) {
  f.remove();
  f.vuelve();
}
/* Tab da la vuelta dentro de la pantalla (o de la ficha abierta) y las flechas pasan de un botón a otro */
function tecladoMenu(e) {
  const p = $('.pant');
  if (!p || modo === 'juego') return false;
  const hoja = [...p.querySelectorAll('.hoja')].pop(),
    k = e.key;
  if (k === 'Escape' && hoja) {
    (hoja.querySelector('.cerrar') || tocables(hoja).pop()).click();
    return true;
  }
  const act = document.activeElement,
    escribe = act && /^(INPUT|TEXTAREA)$/.test(act.tagName),
    paso = k === 'Tab' ? (e.shiftKey ? -1 : 1) : escribe ? 0 : { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[k];
  if (!paso) return false;
  e.preventDefault();
  // la flecha que venía apretada para caminar no mueve la elección
  if (e.repeat && (modo === 'nivel' || modo === 'cofre')) return true;
  const l = tocables(hoja || p),
    i = l.indexOf(act);
  if (l.length) l[i < 0 ? (paso > 0 ? 0 : l.length - 1) : (i + paso + l.length) % l.length].focus();
  return true;
}
/* tamaño de texto, destellos y zoom con los dedos */
const TXT = [1, 1.15, 1.3],
  NTXT = ['Normal', 'Grande', 'Muy grande'];
function aplicaAjustes() {
  const r = document.documentElement;
  r.style.setProperty('--zt', TXT[D.txt] || 1);
  r.classList.toggle('grande', !!D.txt);
  r.classList.toggle('quieto', !!D.des);
}
// en los menús se puede ampliar con dos dedos; durante la noche no, para no perder el control
let zoomFijo = 0;
function fijaZoom(si) {
  if (zoomFijo === si) return;
  zoomFijo = si;
  $('meta[name=viewport]').content = 'width=device-width,initial-scale=1,viewport-fit=cover' + (si ? ',maximum-scale=1,user-scalable=no' : '');
}
/* nivel en números: «Nivel 1 → 2» si se puede subir, «Nivel 5» si es el que se tiene */
const niv = (l, sig) => h('b', { cl: 'niv' }, sig ? `Nivel ${l} → ${sig}` : `Nivel ${l}`);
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
  fijaZoom(0);
  aplicaAjustes();
  $('#aviso').style.opacity = 0;
  $('#hud').hidden = true;
  desAct = null;
  restauraPers();
  revisaLogros();
  nueva(1);
  menuPatio();
  if (D.aj) avisaAjuste();
  else if (nuevosLogros.length) avisaLogros();
}
const moneda = () => {
  const c = document.createElement('canvas');
  c.width = c.height = 60;
  c.getContext('2d').drawImage(IS.moneda, 0, 0, 60, 60);
  return c;
};
/* íconos del menú: dibujados con el mismo estilo que los objetos del juego */
const ICO = { mej: 'mejora', bes: 'libro', hab: 'machete', gui: 'farol', aju: 'engranaje', top: 'trofeo', log: 'medalla' };
// recorta lo dibujado de cada ícono y lo centra, así todos ocupan lo mismo
const centrado = s => {
  const w = s.width,
    d = s.getContext('2d').getImageData(0, 0, w, s.height).data;
  let x0 = w,
    y0 = w,
    x1 = 0,
    y1 = 0;
  for (let y = 0; y < s.height; y++)
    for (let x = 0; x < w; x++)
      if (d[(y * w + x) * 4 + 3] > 40) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
  return [x0, y0, x1 - x0 + 1, y1 - y0 + 1];
};
const ico = (t, k, on) => {
  const c = document.createElement('canvas'),
    s = IS[ICO[k]],
    [x, y, w, hh] = centrado(s),
    e = 84 / Math.max(w, hh);
  c.width = c.height = 96;
  c.getContext('2d').drawImage(s, x, y, w, hh, 48 - (w * e) / 2, 48 - (hh * e) / 2, w * e, hh * e);
  c.setAttribute('aria-hidden', 'true');
  return h('button', { cl: 'ico', on }, c, h('span', {}, t));
};
// mapa chico de la ruta: solo colores, el departamento elegido en dorado
function miniRuta() {
  const c = h('canvas', { cl: 'mini-ruta', 'aria-hidden': 'true' }),
    g = c.getContext('2d'),
    P = caminos(),
    k = 0.25;
  c.width = RW * k;
  c.height = RH * k;
  g.scale(k, k);
  for (const id in P) {
    g.fillStyle = id === D.rutaSel ? '#ffc45e' : rutaAbierta(id) ? TONO[estrellas(id)] : '#3a5a60';
    g.fill(P[id]);
    g.strokeStyle = '#0b1518';
    g.lineWidth = 6;
    g.stroke(P[id]);
  }
  return c;
}
function jugar() {
  restauraPers();
  const tope = Object.keys(DEPTOS).length * 3,
    abiertos = ORDEN.filter(abierto).length;
  pant([
    cab('Jugar'),
    h(
      'button',
      { cl: 'carta modo', on: ruta },
      miniRuta(),
      h('div', {}, h('h3', {}, 'Ruta del alba'), h('p', {}, 'Recorré el Paraguay de departamento en departamento.'), h('b', {}, `★ ${totalEst()} de ${tope}`))
    ),
    h(
      'button',
      { cl: 'carta modo', on: prepara },
      vistaMapa(abierto(D.mapa) ? D.mapa : 'monte'),
      h(
        'div',
        {},
        h('h3', {}, 'Noche libre'),
        h('p', {}, 'Elegí lugar, personaje y dificultad.'),
        h('b', {}, `${abiertos} de ${ORDEN.length} lugares · Mejor noche ${fmt(D.best)}`)
      )
    ),
    cartaDesafio(),
    filaProv(jugar)
  ]);
}
const barra = (t, x) =>
  h('div', { cl: 'tope' }, h('button', { cl: 'atras', on: menu }, '‹ Volver'), h('h2', {}, t), x || null);
const cab = t => barra(t, h('span', { cl: 'mon', 'aria-label': D.mon + ' monedas' }, moneda(), String(D.mon)));
let verP, verL; // personaje y lugar cerrados que se están mirando en Noche libre
function prepara(keep) {
  if (!abierto(D.mapa)) D.mapa = 'monte';
  if (keep !== 1) verP = verL = null;
  const y0 = keep === 1 && $('.pant') ? $('.pant').scrollTop : 0,
    kp = verP || D.p,
    p = PERS[kp],
    kl = verL || D.mapa,
    ficha = (cl, sel, ver, cerrada, nom, on, ...hi) =>
      h(
        'button',
        { cl: cl + (sel ? ' sel' : '') + (ver ? ' ver' : '') + (cerrada ? ' cerrada' : ''), 'aria-label': nom, 'aria-pressed': String(!!sel), on },
        ...hi
      );
  pant([
    cab('Noche libre'),
    h('h3', {}, 'Personaje'),
    h(
      'div',
      { cl: 'pers-ruta' },
      Object.keys(PERS).map(k => {
        const t = D.pers.includes(k);
        return ficha('', D.p === k, verP === k, !t, PERS[k].n + (t ? '' : `, cuesta ${PERS[k].c} monedas`), () => {
          verP = t ? null : k;
          if (t) {
            D.p = k;
            guardar();
          }
          prepara(1);
        }, cara(k), h('span', {}, PERS[k].n), t ? null : h('small', {}, moneda(), String(PERS[k].c)));
      })
    ),
    h(
      'div',
      { cl: 'detalle' },
      h('p', {}, h('b', {}, `${p.n}, ${p.o.toLowerCase()}. `), p.d),
      verP
        ? h(
            'button',
            {
              cl: 'precio',
              disabled: D.mon < p.c,
              'aria-label': `Desbloquear a ${p.n} por ${p.c} monedas`,
              on() {
                D.mon -= p.c;
                D.pers.push(kp);
                D.p = kp;
                verP = null;
                guardar();
                prepara(1);
              }
            },
            'Comprar'
          )
        : null
    ),
    h('h3', {}, 'Lugar'),
    h(
      'div',
      { cl: 'lugares' },
      ORDEN.map(id => {
        const ok = abierto(id);
        return ficha('lugar', D.mapa === id, verL === id, !ok, MAPAS[id].n + (ok ? '' : ', cerrado'), () => {
          verL = ok ? null : id;
          if (ok) {
            D.mapa = id;
            guardar();
          }
          prepara(1);
        }, vistaMapa(id), h('span', {}, MAPAS[id].n), (D.prog[id] || 0) >= 3 ? h('i', { 'aria-label': 'Ya amaneció acá' }, '★') : null);
      })
    ),
    h('div', { cl: 'detalle' }, h('p', {}, h('b', {}, MAPAS[kl].n + '. '), textoLugar(kl))),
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
    filaProv(prepara),
    h(
      'div',
      { cl: 'pie' },
      bt(
        (MAPAS[D.mapa] || MAPAS.monte).go,
        () =>
          alEmpezar(() => {
            rutaAct = null;
            desAct = null;
            empezar();
          }),
        'pr'
      )
    )
  ]);
  if (y0) $('.pant').scrollTop = y0;
}
const ICMEJ = { vida: 'corazon', fuer: 'machete', vel: 'alpar', exp: 'pluma', mon: 'ojo', cam: 'cartas', rev: 'rosario' };
const dibujo = (id, px) => {
  const c = document.createElement('canvas'),
    s = IS[id],
    [x, y, w, hh] = centrado(s),
    e = (px * 0.86) / Math.max(w, hh);
  c.width = c.height = px;
  c.getContext('2d').drawImage(s, x, y, w, hh, px / 2 - (w * e) / 2, px / 2 - (hh * e) / 2, w * e, hh * e);
  c.setAttribute('aria-hidden', 'true');
  return c;
};
/* Guía: un renglón por tema; al tocarlo se despliega su explicación y se cierra el anterior */
const TEMAS = [
  ['Moverte', 'alpar', 'Arrastrá un dedo por la pantalla. En computadora, flechas o WASD. Las armas atacan solas.'],
  ['Subir de nivel', 'cartas', 'Juntá las semillas que sueltan las criaturas. En cada nivel elegís una de tres cartas. Con Cambiar cartas ves otras tres.'],
  ['Armas y objetos', 'machete', 'Llevás hasta 4 de cada uno. En la noche suben hasta nivel 5, y un arma en nivel 5 evoluciona si tenés su objeto. Ese nivel arranca de cero cada noche; el de la Herrería queda para siempre. Todas están en Habilidades.'],
  ['Cántaros y cofres', 'cofre', 'Rompé los cántaros: dan mango, imán, petardo, monedas o tabaco. Las criaturas que brillan en rojo sueltan cofres.'],
  ['La Tienda', 'moneda', 'Está en el menú. Mejoras y Herrería quedan para siempre: la Herrería da más daño a cada arma, hasta 15 niveles, y también vale cuando evoluciona. La Provista es para la próxima noche: llevás hasta dos cosas y se gastan al salir. Antes de salir podés devolverlas.'],
  ['El almacén', 'tienda', 'Dos veces por noche abre un almacén cerca: seguí la flecha verde y tocalo para entrar. Cada visita trae cuatro cosas distintas y casi nunca repite. Algunas sirven al momento y otras duran un rato: esas se ven arriba a la izquierda con los segundos que les quedan. Pagás con lo que juntaste en la noche y con lo que tenías guardado (en el desafío del día, solo con lo de la noche). En las noches difíciles sale más caro.'],
  ['Tragamonedas', 'tragamonedas', `Está dentro del almacén. Con tres dibujos iguales ganás un mango, un petardo, un imán o monedas. Tenés ${TIROS} tiros por visita, y ahí mismo ves la chance de cada premio.`],
  ['El Pombero', 'tabaco', 'Una vez por noche puede venir a pedirte tabaco. Lo comprás en el almacén o sale de los cántaros. Si le das, las criaturas se alejan de vos por 20 segundos. Si no, te manda una manada por 10 segundos. Donde él es el último jefe, no viene a pedir.'],
  ["Ka'i ladrillo", 'kai', 'Muy de vez en cuando una criatura suelta un ka\'i ladrillo: por 3 segundos todas tus armas y objetos quedan al máximo. A veces también lo vende el almacén.'],
  ['Lugares', 'farol', 'Cada lugar tiene sus criaturas y tres jefes, que vienen de a uno: el siguiente no sale hasta que venzas al que está. Vencé al segundo jefe para abrir el siguiente. Al vencer al tercero amanece: podés seguir sin fin, pero las monedas rinden la tercera parte.'],
  ['Lo propio de cada lugar', 'trebol', [
    ['Estero', 'El agua baja te frena un poco y frena más a las criaturas que caminan.'],
    ['Selva', 'Las copas tapan parte de la vista. En los claros con flores recuperás hasta 20 de vida; cada claro cura una sola vez.'],
    ['Ruinas', 'Las columnas paran criaturas, balas y embestidas. Si un jefe choca al embestir, la rompe y queda mareado.'],
    ['Chaco', 'Se marcan tres franjas en el suelo y por ahí pasa una estampida de tatúes. Parate entre dos franjas.'],
    ['Cementerio', 'La tierra se marca y salen manos: si te agarran, te frenan y te sacan vida. También lastiman a las criaturas.']
  ]],
  ['Trucos de los jefes', 'corazon', [
    ['', 'Cuando un jefe queda mareado o cansado, recibe 30 % más de daño.'],
    ['Ao Ao', 'Aparece un pindó. Parate al lado cuando te viene a embestir y queda mareado.'],
    ['Jasy Jateré', 'Se le cae el bastón. Si lo agarrás, pierde el poder por un momento.'],
    ['Moñái', 'Te atrae hacia él y te roba semillas: alejate. Al caer las devuelve con algunas de más.'],
    ['Kurupi', 'Marca cinco zonas de raíces alrededor tuyo. Salí por el medio de dos.'],
    ['Luisón', 'Aúlla y sale a correrte, pero dobla mal. Después queda cansado.'],
    ['Teju Jagua', 'Marca en rojo dónde va a tirar fuego. Con las siete líneas, quedate en el medio de dos: después descansa 2 segundos y podés acercarte. Si te alejás, se mete en su cueva y sale cerca tuyo, donde marca el círculo.'],
    ["Mbói Tu'i", 'Al salir del agua levanta una ola con dos huecos marcados en verde. Pasá por uno.'],
    ['Pombero', 'Apaga la luz y aparece entre dos sombras falsas. La línea roja marca al verdadero.']
  ]],
  ['Ruta del alba', 'ruta', 'Una noche por departamento de Paraguay. Arrancás en Central y cada vez que amanece se abren los vecinos. Cada departamento da hasta tres estrellas: llegar al amanecer, no revivir (tampoco con la Promesa ni con un rosario) y cumplir su reto. Asunción pide 30 estrellas. Con cada departamento que ganás aclara un poco en el patio del menú, y con todos amanece.'],
  ['Zonas rojas', 'petardo', 'Si el suelo se marca en rojo, salí de ahí: en un instante cae un ataque fuerte. Una línea roja avisa que algo va a embestir.'],
  ['Desorientación', 'ojo', 'El grito de Mala Visión tuerce tu movimiento por un momento. Lo notás por los puntitos que giran sobre tu cabeza.'],
  ['El Top', 'trofeo', 'Compará con otros jugadores quién aguantó más, quién venció más criaturas y quién ganó más plata. En Hoy está el top del desafío del día. Entrá en Top desde el menú y elegí un apodo para aparecer. Gastar monedas no te baja de puesto.'],
  ['Logros', 'medalla', 'Medallas por lo que vas haciendo: ganar noches, juntar estrellas, vencer criaturas, evolucionar armas y más. Cada una da monedas una sola vez. Lo que ya habías hecho antes también cuenta. Están en Logros, en el menú, con lo que te falta para cada una.'],
  ['Desafío del día', 'calendario', 'Todos los días hay una noche nueva, igual para todos: el mismo lugar, el mismo personaje y las mismas variantes. Se juega sin mejoras, sin herrería y sin provista, así gana el que mejor juega. Vale lo que aguantes y podés intentarlo todas las veces que quieras. La primera vez de cada día que aguantás 1 minuto da monedas. Si lo jugás días seguidos sumás racha (la llama de arriba en el menú): cada 3 días te da un premio extra que crece, de 100 hasta 300 monedas. Si un día no lo jugás, la racha vuelve a cero. Cambia a la medianoche de Paraguay.'],
  ['Encargos', 'cartas', 'En el cartel del patio hay tres pedidos por día. Los de vencer, romper, abrir o evolucionar suman en todas las noches del día, también en el desafío; los que dicen «en una noche» valen por la mejor. Cuando cumplís uno, tocá el cartel y cobrá. Si te olvidás, se cobra solo al otro día. Cambian a la medianoche de Paraguay.'],
  ['Pausa', 'terere', 'Con el botón de arriba a la derecha, o Esc en computadora.']
];
function guia() {
  const cajas = [];
  const filas = TEMAS.map(([t, ic, d], i) => {
    // un tema es un párrafo o una lista de [nombre, texto]
    const tx = Array.isArray(d)
        ? h('div', { cl: 'tema-tx', hidden: true }, d.map(([n, x]) => h('p', {}, n ? h('b', {}, n + '. ') : null, x)))
        : h('p', { cl: 'tema-tx', hidden: true }, d),
      b = h(
        'button',
        {
          cl: 'tema',
          'aria-expanded': 'false',
          on() {
            const abre = b.getAttribute('aria-expanded') !== 'true';
            for (const [ob, otx] of cajas) {
              ob.setAttribute('aria-expanded', 'false');
              otx.hidden = true;
            }
            if (abre) {
              b.setAttribute('aria-expanded', 'true');
              tx.hidden = false;
              b.parentNode.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
            }
          }
        },
        ic === 'ruta' ? miniRuta() : dibujo(ic, 72),
        h('span', {}, t),
        h('b', { cl: 'mas', 'aria-hidden': 'true' })
      );
    cajas.push([b, tx]);
    return h('div', { cl: 'tema-caja' }, b, tx);
  });
  pant([barra('Guía'), bt('Practicar los controles', practicar), h('div', { cl: 'temas' }, filas)]);
}
/* Habilidades como recetas: arma + su objeto = evolución. Al tocar una fila sube el detalle. */
function habilidades() {
  const fila = k => {
    const w = ARMAS[k],
      p = PASIVOS[w.pas];
    return h(
      'button',
      { cl: 'receta', on: () => habFicha(k), 'aria-label': `${w.n} más ${p.n}: ${w.evo}` },
      icono(k),
      h('b', { cl: 'op', 'aria-hidden': 'true' }, '+'),
      icono(w.pas),
      h('b', { cl: 'op', 'aria-hidden': 'true' }, '='),
      icono(k, 1),
      h('span', { cl: 'receta-tx' }, h('strong', {}, w.evo), h('small', {}, `${w.n} + ${p.n}`))
    );
  };
  pant([
    barra('Habilidades'),
    h('p', { cl: 'receta-ayuda' }, 'Llevá un arma a nivel 5 junto con su objeto y evoluciona. Tocá una para ver qué hace.'),
    h('div', { cl: 'recetas' }, Object.keys(ARMAS).map(fila))
  ]);
}
function habFicha(k) {
  const w = ARMAS[k],
    p = PASIVOS[w.pas],
    cierra = () => quitaHoja(fondo);
  const parte = (ic, t, d, cl) => h('div', { cl: 'parte' + (cl ? ' ' + cl : '') }, ic, h('div', {}, h('h3', {}, t), h('p', {}, d)));
  const hoja = h(
    'div',
    { cl: 'hoja', role: 'dialog', 'aria-modal': 'true', 'aria-label': w.evo },
    h('button', { cl: 'cerrar', on: cierra, 'aria-label': 'Cerrar' }, '✕'),
    parte(icono(k), w.n, w.d + (hj(k) ? ` ${textoHerr(k)}.` : '')),
    parte(icono(w.pas), p.n, p.d),
    h('div', { cl: 'flecha', 'aria-hidden': 'true' }, 'Nivel 5 + objeto ↓'),
    parte(icono(k, 1), w.evo, w.ed, 'evo')
  );
  const fondo = h('div', { cl: 'hoja-fondo', on: e => e.target === fondo && cierra() }, hoja);
  ponHoja(fondo);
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
/* descripción del lugar o, si está cerrado, cómo se abre */
function textoLugar(id) {
  if (abierto(id)) return MAPAS[id].d;
  const pv = MAPAS[ORDEN[ORDEN.indexOf(id) - 1]],
    dr = Object.keys(DEPTOS)
      .filter(k => DEPTOS[k].m === id)
      .map(k => DEPTOS[k].n);
  return `Vencé a ${NOM[pv.jefes[1][1]]} en ${pv.n} para abrirlo` + (dr.length ? `, o amanecé en ${dr.join(' o ')} en la Ruta del alba.` : '.');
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
/* Bestiario: una pestaña por lugar, grilla de retratos y una ficha que sube al tocar. */
const besId = t => (t === 'mbopi' || t === 'carancho' ? t + '0' : t);
function besLugares() {
  const vistos = [],
    sec = [];
  for (const id of ORDEN) {
    const m = MAPAS[id],
      ts = [],
      // cada lugar muestra todo lo que aparece ahí; el total cuenta cada criatura una vez
      add = t => {
        if (!NOM[t]) return;
        if (!vistos.includes(t)) vistos.push(t);
        if (!ts.includes(t)) ts.push(t);
      };
    for (const [, o] of m.olas) for (const t in o) add(t);
    add(m.banda);
    add(m.cerco);
    m.el.forEach(l => l.forEach(add));
    m.jefes.forEach(([, t]) => {
      add(t);
      if (t === 'aoao') add('cria');
    });
    // jefes al final, el resto en el orden en que aparecen
    ts.sort((a, b) => !!EN[a].jefe - !!EN[b].jefe);
    sec.push([id, ts]);
  }
  return [vistos, sec];
}
let besSel = null;
function bestiario(id) {
  const [vistos, sec] = besLugares(),
    cuenta = ts => ts.filter(t => D.bes[t]).length;
  if (typeof id === 'string') besSel = id;
  if (!sec.some(([k]) => k === besSel)) besSel = ORDEN.includes(D.mapa) ? D.mapa : ORDEN[0];
  const i = sec.findIndex(([k]) => k === besSel),
    [sid, ts] = sec[i],
    tot = cuenta(vistos),
    hecho = cuenta(ts);
  const barra2 = (a, b) => h('div', { cl: 'avance' }, h('i', { style: `width:${(a / b) * 100}%` }));
  const pest = h(
    'div',
    { cl: 'pestanas', role: 'tablist' },
    sec.map(([k, l]) => {
      const c = cuenta(l);
      return h(
        'button',
        {
          cl: 'pest' + (k === sid ? ' on' : '') + (c === l.length ? ' llena' : ''),
          role: 'tab',
          'aria-selected': String(k === sid),
          on: () => bestiario(k)
        },
        MAPAS[k].n.replace(/ de noche$/, ''),
        h('small', {}, `${c}/${l.length}`)
      );
    })
  );
  const grilla = h(
    'div',
    { cl: 'bes-grilla' },
    ts.map(t => {
      const n = D.bes[t] || 0;
      return h(
        'button',
        { cl: 'bicho' + (EN[t].jefe ? ' jefe' : '') + (n ? '' : ' falta'), on: () => besFicha(t) },
        retrato(besId(t), !n),
        h('span', {}, n ? NOM[t] : '???')
      );
    })
  );
  // deslizar a los costados cambia de lugar
  let x0 = null;
  grilla.addEventListener('touchstart', e => (x0 = e.touches[0].clientX), { passive: true });
  grilla.addEventListener('touchend', e => {
    if (x0 == null) return;
    const dx = e.changedTouches[0].clientX - x0;
    x0 = null;
    if (Math.abs(dx) > 60) {
      const k = sec[(i + (dx < 0 ? 1 : sec.length - 1)) % sec.length][0];
      bestiario(k);
    }
  });
  pant([
    barra('Bestiario'),
    h('p', { cl: 'bes-total' }, `${tot} de ${vistos.length} criaturas descubiertas`),
    barra2(tot, vistos.length),
    pest,
    h('div', { cl: 'bes-lugar' }, h('h3', {}, MAPAS[sid].n), h('span', {}, `${hecho} de ${ts.length}`)),
    barra2(hecho, ts.length),
    grilla
  ]);
  const p = $('.pest.on');
  if (p) p.scrollIntoView({ block: 'nearest', inline: 'center' });
}
function besFicha(t) {
  const n = D.bes[t] || 0,
    sec = besLugares()[1],
    donde = sec.find(([k, l]) => k === besSel && l.includes(t)) || sec.find(([, l]) => l.includes(t));
  const cierra = () => quitaHoja(fondo);
  const hoja = h(
    'div',
    { cl: 'hoja', role: 'dialog', 'aria-modal': 'true', 'aria-label': n ? NOM[t] : 'Criatura sin descubrir' },
    h('button', { cl: 'cerrar', on: cierra, 'aria-label': 'Cerrar' }, '✕'),
    h(
      'div',
      { cl: 'hoja-cab' + (EN[t].jefe ? ' jefe' : '') },
      retrato(besId(t), !n),
      h(
        'div',
        {},
        h('h3', {}, n ? NOM[t] : '???'),
        h('small', {}, n ? (EN[t].jefe ? 'Jefe · ' : '') + 'Vencidas: ' + n : 'Aparece en ' + MAPAS[donde[0]].n)
      )
    ),
    h('p', {}, n ? LORE[t] : 'Todavía no la venciste. Vencela una vez para conocer su historia.')
  );
  const fondo = h('div', { cl: 'hoja-fondo', on: e => e.target === fondo && cierra() }, hoja);
  ponHoja(fondo);
}
function ajustes() {
  const ta = h('textarea', { value: codigo(), 'aria-label': 'Código de respaldo', spellcheck: false }),
    av = h(
      'p',
      { role: 'status' },
      guardaOk && partidaOk
        ? 'El progreso se guarda en este navegador. Copiá el código si vas a cambiar de teléfono o borrar datos.'
        : 'El navegador puede no guardar tu progreso. Copiá este código antes de cerrar y pegalo la próxima vez.'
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
          aplicaAjustes();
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
    h(
      'button',
      {
        cl: 'aj',
        on() {
          D.txt = ((D.txt | 0) + 1) % TXT.length;
          guardar();
          aplicaAjustes();
          ajustes();
        }
      },
      'Tamaño de texto',
      h('b', {}, NTXT[D.txt | 0])
    ),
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
        aplicaAjustes();
        ajustes();
        $('.pant p').textContent = 'Progreso cargado.';
      } catch (e) {
        av.textContent = 'Ese código no es válido. Revisá que esté completo, desde ALBA- hasta el final.';
      }
    }),
    h('h3', {}, 'Restablecer progreso'),
    h('p', { cl: 'nota' }, 'Borra monedas, mejoras, herrería, provista, personajes, lugares abiertos, estrellas de la ruta, Bestiario y la partida en curso.'),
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
      `Perdés ${D.mon} monedas, todas las mejoras, la herrería, la provista, los personajes y lugares abiertos, las estrellas de la ruta, el Bestiario y la partida en curso. No se puede deshacer.`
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
        const aj = { son: D.son, mus: D.mus, vib: D.vib, tem: D.tem, des: D.des, txt: D.txt, top: D.top };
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
  fijaZoom(1);
  modo = 'juego';
  ui.replaceChildren();
  $('#hud').hidden = false;
  diceIntro('');
  if (tocaIntro()) empiezaIntro();
  if (!G.intro) usaProvista();
  pintaItems();
  HU = {};
  if (G.intro) return;
  aviso(
    G.dsf
      ? 'Desafío del día'
      : G.ruta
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
/* lo que cambia de un nivel a otro, dicho en palabras */
function enPalabras(a, b) {
  const l = [],
    pc = (x, y) => Math.round((y / x - 1) * 100);
  if (b.dm > a.dm) l.push(`+${pc(a.dm, b.dm)} % de daño`);
  if (b.n > a.n) l.push(b.n - a.n === 1 ? 'uno más por ataque' : `${b.n - a.n} más por ataque`);
  if (b.cd < a.cd) l.push(`ataca ${Math.max(1, Math.round((a.cd / b.cd - 1) * 100))} % más seguido`);
  if (b.ar > a.ar) l.push(`+${pc(a.ar, b.ar)} % de alcance`);
  if (b.pi > a.pi) l.push(`atraviesa ${b.pi - a.pi} más`);
  if (b.rb > a.rb) l.push(b.rb - a.rb === 1 ? 'un rebote más' : `${b.rb - a.rb} rebotes más`);
  if (b.du > a.du) l.push(`dura ${String(+(b.du - a.du).toFixed(1)).replace('.', ',')} s más`);
  if (!l.length) return '';
  const s = l.join(', ');
  return s[0].toUpperCase() + s.slice(1) + '.';
}
function cartaO(o, on) {
  const d = describe(o);
  let tx = d.d,
    pie = d.evo ? '' : d.h; // «Evolución» ya lo dice el rótulo de arriba
  if (o.a && o.l < 6) {
    const w = ARMAS[o.k],
      pn = PASIVOS[w.pas].n;
    if (o.l > 1) tx = enPalabras(w.lv[o.l - 2], w.lv[o.l - 1]) || d.d;
    pie = !G.ps[w.pas] ? `Evoluciona en nivel 5 con ${pn}` : o.l === 5 ? `Lista para evolucionar: ya tenés ${pn}` : `Evoluciona en nivel 5: ya tenés ${pn}`;
  }
  return h(
    on ? 'button' : 'div',
    { cl: 'carta clara' + (d.evo ? ' evo' : ''), ...(on ? { on } : {}) },
    icono(d.i, d.evo),
    h(
      'div',
      {},
      h('span', { cl: 'tipo' }, d.evo ? 'Evolución' : o.x ? 'Ayuda' : o.a ? 'Arma' : 'Objeto'),
      h('h3', {}, d.t + ' ', d.l > 1 ? niv(d.l - 1, d.l) : d.l ? h('b', { cl: 'niv nuevo' }, 'Nuevo') : null),
      h('p', {}, tx),
      d.l ? h('span', { cl: 'pips', 'aria-hidden': 'true' }, [1, 2, 3, 4, 5].map(n => h('i', { cl: n < d.l ? 'si' : n === d.l ? 'si va' : '' }))) : null,
      pie ? h('small', {}, pie) : null
    )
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
    ops = (!re && G.opsG) || opciones(); // opsG: las que se estaban eligiendo al guardar
  G.opsG = null;
  G.ops = ops;
  pant([
    h('h2', {}, 'Nivel ' + G.lv),
    G.intro ? h('p', {}, 'Elegí una carta. En cada nivel sumás un arma o un objeto, o mejorás lo que llevás.') : null,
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
function cuentas() {
  borraPartida();
  const seg = G.ta ? G.ta + (G.t - G.ta) * SINFIN : G.t,
    bo = (seg / 6) * (1 + G.n * 0.3);
  G.mon += bo - (G.bo || 0);
  G.bo = bo;
  const m = Math.round(G.mon - (G.cob || 0));
  G.cob = (G.cob || 0) + m;
  D.mon += m - G.gas; // lo gastado en el almacén ya salió de lo de esta noche
  G.gas = 0;
  D.gan += m;
  D.best = Math.max(D.best, G.t | 0);
  D.kills += G.kills - (G.ck || 0);
  G.ck = G.kills;
  if (!G.cp) {
    G.cp = 1;
    D.part++;
  }
  if (G.dsf) cuentaDesafio();
  revisaLogros();
  guardar();
  enviarTop();
}
const tabla = () =>
  h(
    'table',
    {},
    [
      ['Tiempo', fmt(G.t)],
      ['Criaturas vencidas', G.kills],
      ['Nivel', G.lv],
      ['Monedas ganadas', Math.round(G.mon)],
      ...(G.gst ? [['Gastado en el almacén', G.gst]] : [])
    ].map(([a, b]) => h('tr', {}, h('td', {}, a), h('td', {}, b)))
  );
const abrio = () => (G.abrio ? h('p', { cl: 'mon' }, 'Se abrió un lugar nuevo: ' + G.abrio) : null);
const avG = () =>
  guardaOk && partidaOk
    ? null
    : h('p', { cl: 'nota' }, 'Este navegador puede no guardar el progreso. Copiá tu código en Ajustes.');
function guardaYSale() {
  if (guardaPartida()) return menu();
  const o = leePartida();
  pant([
    h('h2', {}, 'No se pudo guardar'),
    h('p', {}, 'El navegador no dejó guardar esta noche. Puede faltar espacio en el teléfono.'),
    h('p', { cl: 'nota' }, o ? `Si salís ahora, queda la última que se guardó bien: ${fmt(o.t)}, nivel ${o.lv}.` : 'Si salís ahora, esta noche se pierde.'),
    bt('Reintentar', guardaYSale, 'pr'),
    bt('Seguir jugando', sigue),
    bt('Salir sin guardar', menu)
  ]);
}
function confirma() {
  pant([
    h('h2', {}, '¿Abandonar la noche?'),
    h('p', {}, 'Se termina esta partida. Te quedás con las monedas que juntaste y no gastaste.'),
    bt('No, seguir jugando', sigue, 'pr'),
    bt('Sí, abandonar', perder)
  ]);
}
/* Revivir con monedas: 50 + 25 por minuto aguantado, más caro en noches altas,
   y se duplica cada vez que revivís en la misma partida. */
const costoRev = () => Math.round((100 + (G.t / 60) * 50) * (1 + G.n * 0.3) * 2 ** (G.rv || 0));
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
  if (G.demo || G.p.hp > 0 || G.dsf) return null; // en el desafío no se revive con monedas guardadas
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
  if (G.intro) return menu(); // la introducción y la práctica no cuentan como noche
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
    G.dsf ? bloqueDes() : null,
    tabla(),
    abrio(),
    bloqueLogros(),
    bloqueEnc(),
    avG(),
    rev,
    bt('Otra vez', empezar, rev && D.mon >= costoRev() ? '' : 'pr'),
    G.dsf
      ? botonesDes()
      : G.ruta
      ? h('div', { cl: 'dos' }, bt('Ver la ruta', ruta), bt('Menú', menu))
      : h('div', { cl: 'dos' }, bt('Tienda', abreTienda), bt('Menú', menu))
  ]);
}
function victoria() {
  modo = 'fin';
  sueltaJ();
  G.mon += 40 * (1 + G.n * 0.3);
  D.vict++;
  logrosVictoria();
  const nu = !G.ruta && !G.dsf && G.n === D.max && D.max < 4;
  if (nu) D.max++;
  const pre = G.ruta ? premioRuta() : null;
  cuentas();
  pant(
    [
      h('h2', {}, 'Amaneció'),
      h('p', {}, G.m.fin + (nu ? ` Se abrió la noche ${D.max + 1}.` : '')),
      pre,
      G.dsf ? bloqueDes() : null,
      tabla(),
      abrio(),
      bloqueLogros(),
      bloqueEnc(),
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
      h('p', { cl: 'nota' }, G.dsf ? 'Si seguís, el tiempo sigue contando para el desafío.' : 'Pasado el amanecer, las monedas rinden la tercera parte.'),
      G.dsf
        ? botonesDes()
        : G.ruta
        ? h('div', { cl: 'dos' }, bt('Ver la ruta', ruta), bt('Menú', menu))
        : h('div', { cl: 'dos' }, bt('Tienda', abreTienda), bt('Menú', menu))
    ],
    { cl: '' }
  );
  ui.firstChild.style.background = '#2a1a1ac0';
}
let avT;
function aviso(s) {
  if (avisoFranja(s)) return;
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
  set('b', Object.keys(G.bu).map(k => k + Math.ceil(G.bu[k])).join(), pintaActivos);
  set('l', G.lv, v => ($('#nivel').textContent = 'Nivel ' + v));
  set('r', G.intro ? fmt(FIN) : G.gano ? fmt(G.t) : G.t < FIN ? fmt(Math.ceil(FIN - G.t)) : '¡Aguantá!', v => {
    $('#reloj').textContent = v;
    $('#reloj').style.fontSize = v[0] === '¡' ? '22px' : '';
  });
  set('k', Math.round(G.mon - G.gas), v => {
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
  franja(set);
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
