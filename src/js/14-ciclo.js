// Ciclo: ciclo principal y arranque.
/* ───────── ciclo ───────── */
const TEST = false;
let ant = performance.now(),
  ac2 = 0;
/* prepara de a poco los dibujos del lugar en el tamaño justo, así no se arman en plena pelea */
let calMapa = '',
  porHacer = [];
function calienta() {
  const s = dpr * Z,
    m = G.m.id + s;
  if (m !== calMapa) {
    calMapa = m;
    preparaSuelo();
    const ts = new Set([G.m.banda, G.m.cerco, 'cantaro', ...G.m.el.flat(), ...G.m.jefes.map(j => j[1])]);
    for (const [, o] of G.m.olas) for (const t in o) ts.add(t);
    porHacer = [];
    for (const t of ts)
      for (const id of [t, t + '0', t + '1'])
        for (const f of ['', '!']) if (SP[id + f]) porHacer.push([SP[id + f], s], [SP[id + f], s * 1.7]);
  }
  const p = porHacer.pop();
  if (p) red(...p);
}
function ciclo(now) {
  requestAnimationFrame(ciclo);
  let dt = Math.min(0.08, (now - ant) / 1000);
  ant = now;
  if (dt < 0) dt = 0;
  if (modo === 'juego' && !window.__para) {
    if (G.lento > 0) {
      G.lento -= dt;
      dt *= 0.3;
    }
    ac2 += dt;
    let n = 0;
    while (ac2 >= 1 / 60 && modo === 'juego' && n++ < 5) {
      ac2 -= 1 / 60;
      paso1(1 / 60);
    }
    if (ac2 > 0.05) ac2 = 0;
    hud();
  }
  if (modo !== 'juego' || G.t < 0.5) calienta();
  musica();
  // detrás de un menú la escena casi no se ve (el patio la tapa entera): alcanza con pocos cuadros
  const cada = modo === 'juego' ? 0 : 250;
  if (!ultDib || now - ultDib >= cada) dibuja(now);
}
if (TEST)
  window.T = {
    retomar,
    leePartida,
    get G() {
      return G;
    },
    get modo() {
      return modo;
    },
    get D() {
      return D;
    },
    paso1,
    IN,
    empezar,
    aplica,
    sigue,
    hud,
    dibuja,
    nueva,
    jefe,
    crea,
    pintaItems,
    calc,
    victoria
  };
menu();
verHora();
enviarTop();
requestAnimationFrame(ciclo);
if ('serviceWorker' in navigator) {
  const habia = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (habia) {
      if (modo === 'menu') location.reload();
      else window.__recarga = 1;
    }
  });
  navigator.serviceWorker
    .register('sw.js', { updateViaCache: 'none' })
    .then(() => navigator.serviceWorker.ready)
    .then(() =>
      setTimeout(() => {
        if (modo === 'menu' && !habia) aviso('Listo para jugar sin conexión');
      }, 600)
    )
    .catch(() => {});
}
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
