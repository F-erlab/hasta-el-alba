// Entrada: controles táctiles, teclado y botón atrás.
/* ───────── entrada ───────── */
/* Palanca táctil: aparece donde apoyás el dedo y lo sigue si te pasás del borde.
   La velocidad sube suave desde una zona muerta chica hasta el máximo. */
const RJ = 52, // radio de la palanca, en píxeles de pantalla
  MUERTA = 0.12, // fracción del radio que no mueve (evita temblores del dedo)
  PLENA = 0.7; // fracción del radio a la que ya vas a velocidad máxima
/* Dedos apoyados en la pantalla. La palanca la maneja siempre el último dedo que tocó:
   si la palma o el otro pulgar quedaron apoyados en el borde, no le roban el control.
   Si se levanta el dedo de la palanca y queda otro apoyado, la palanca pasa a ese. */
const DEDOS = new Map();
function sueltaJ() {
  IN.j = null;
  IN.x = IN.y = IN.kx = IN.ky = 0;
}
function tomaJ(id, x, y) {
  IN.j = { id, x, y };
  IN.x = IN.y = IN.kx = IN.ky = 0;
}
cv.addEventListener('pointerdown', e => {
  audioOn();
  if (modo !== 'juego') return;
  DEDOS.set(e.pointerId, { x: e.clientX, y: e.clientY });
  tomaJ(e.pointerId, e.clientX, e.clientY);
  try {
    cv.setPointerCapture(e.pointerId);
  } catch (_) {}
});
cv.addEventListener('pointermove', e => {
  const f = DEDOS.get(e.pointerId);
  if (f) {
    f.x = e.clientX;
    f.y = e.clientY;
  }
  // un dedo que quedó apoyado mientras había un menú vuelve a manejar la palanca
  if (!IN.j && f && modo === 'juego') tomaJ(e.pointerId, e.clientX, e.clientY);
  const j = IN.j;
  if (!j || j.id !== e.pointerId) return;
  let dx = e.clientX - j.x,
    dy = e.clientY - j.y,
    d = hyp(dx, dy);
  if (d > RJ) {
    j.x += dx * (1 - RJ / d);
    j.y += dy * (1 - RJ / d);
    dx *= RJ / d;
    dy *= RJ / d;
    d = RJ;
  }
  IN.kx = dx;
  IN.ky = dy;
  const m = d / RJ,
    v = m <= MUERTA ? 0 : Math.min(1, (m - MUERTA) / (PLENA - MUERTA));
  IN.x = d ? (dx / d) * v : 0;
  IN.y = d ? (dy / d) * v : 0;
});
for (const k of ['pointerup', 'pointercancel', 'lostpointercapture'])
  cv.addEventListener(k, e => {
    if (!DEDOS.delete(e.pointerId) && k === 'lostpointercapture') return;
    if (IN.j && IN.j.id === e.pointerId) {
      const otro = [...DEDOS].pop();
      if (otro && modo === 'juego') tomaJ(otro[0], otro[1].x, otro[1].y);
      else sueltaJ();
    }
  });
addEventListener('pointerdown', () => (teclado = 0), true);
addEventListener('keydown', e => {
  teclado = 1;
  if (tecladoMenu(e)) return;
  const k = e.key.toLowerCase();
  if (/^arrow/.test(k) && modo === 'juego') e.preventDefault();
  TE[k] = 1;
  if (k === 'escape' && modo === 'menu' && !enMenu) {
    const a = $('.atras');
    a ? a.click() : menu();
    return;
  }
  if ((k === 'escape' || k === 'p') && !e.repeat) {
    if (modo === 'juego') pausa();
    else if (modo === 'pausa') sigue();
  }
  if (modo === 'nivel' && /^[123]$/.test(k)) {
    const b = document.querySelectorAll('button.carta')[k - 1];
    b && b.click();
  }
});
addEventListener('keyup', e => (TE[e.key.toLowerCase()] = 0));
addEventListener('blur', () => {
  for (const k in TE) TE[k] = 0;
  DEDOS.clear();
  sueltaJ();
});
addEventListener('pagehide', guardaPartida);
setInterval(() => {
  if (modo === 'juego') guardaPartida();
}, 4000);
addEventListener('contextmenu', e => {
  if (e.target.tagName !== 'TEXTAREA') e.preventDefault();
});
document.addEventListener('gesturestart', e => zoomFijo && e.preventDefault());
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    pausa();
    guardaPartida();
    if (ac) ac.suspend();
  } else {
    if (ac) ac.resume();
    verHora();
  }
});
$('#bpausa').addEventListener('click', pausa);
addEventListener('popstate', () => {
  if (ignorar) {
    ignorar = 0;
    if (modo === 'menu' && !enMenu) guarda(); // se abrió algo mientras se volvía al menú
    return;
  }
  if (modo === 'juego') {
    pausa();
    guarda();
    return;
  }
  if (modo === 'pausa' || modo === 'nivel' || modo === 'cofre') {
    guarda();
    return;
  }
  if (modo === 'fin' || (modo === 'menu' && !enMenu)) {
    const a = $('.atras') || $('#menu .hoja :is(.cerrar,.bt.pr)'); // en la Tienda vuelve a la pantalla de donde se entró
    a ? a.click() : menu();
  }
});
