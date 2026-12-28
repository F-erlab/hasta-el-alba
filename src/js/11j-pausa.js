// Pausa: la noche queda a la vista y sube un tablero, con «Seguir» siempre abajo, al alcance del pulgar.
/* ───────── pausa ───────── */
function pausa() {
  if (modo !== 'juego' || G.fin > 0) return;
  modo = 'pausa';
  sueltaJ();
  if (G.intro) return pausaIntro();
  const dice = h('div', { cl: 'dice-pau', role: 'status' }),
    todos = [],
    // un dibujo que se toca: abajo dice qué es
    ficha = (c, n, t, l, lleno, cl = '', suelto) => {
      const b = h('button', { cl: suelto ? 'suelto' : '', 'aria-label': n, 'aria-pressed': 'false', on: () => b.muestra() }, c, l ? h('b', { cl: lleno ? 'lleno' : '' }, l) : null);
      b.muestra = () => {
        for (const x of todos) x.setAttribute('aria-pressed', String(x === b));
        dice.replaceChildren(h('strong', {}, n), h('p', { cl }, t));
      };
      todos.push(b);
      return b;
    },
    arma = k => {
      const l = G.w[k],
        w = ARMAS[k],
        evo = l > 5,
        tiene = !evo && G.ps[w.pas],
        her = hj(k) ? ` · ${textoHerr(k)}` : '';
      return ficha(
        icono(k, evo),
        evo ? w.evo : `${w.n}, nivel ${l}`,
        (evo ? w.ed : (tiene ? '✓ Evoluciona con: ' : 'Evoluciona con: ') + PASIVOS[w.pas].n) + her,
        evo ? '★' : String(l),
        l > 4,
        tiene ? 'tiene' : ''
      );
    },
    fila = (t, l) => (l.length ? [h('h3', {}, t), h('div', { cl: 'fila-pau' }, l)] : []);
  const armas = Object.keys(G.w).map(arma),
    objetos = Object.keys(G.ps).map(k => ficha(icono(k), `${PASIVOS[k].n}, nivel ${G.ps[k]}`, PASIVOS[k].d, String(G.ps[k]), G.ps[k] > 4)),
    encima = loQueLlevas().map(([i, t]) => ficha(dibujo(i, 92), t, 'Lo llevás encima esta noche.', '', 0, '', 1));
  pantPausa([fila('Armas', armas), fila('Objetos', objetos), fila('Llevás', encima)], dice, bt('Guardar y salir', guardaYSale), bt('Abandonar', confirma));
  if (armas[0]) armas[0].muestra(); // empieza contando la primera arma
}
/* también la usa la pausa de la introducción */
function pantPausa(cuerpo, dice, ...otros) {
  pant([h('div', { cl: 'tablero' }, h('h2', {}, 'En pausa', dice ? h('small', { cl: 'pau-hora' }, $('#reloj').textContent) : null), h('div', { cl: 'papel' }, cuerpo.flat()), dice, h('footer', {}, otros, bt('Seguir', sigue, 'pr')))], { cl: '', id: 'pausa', crudo: 1 });
}
