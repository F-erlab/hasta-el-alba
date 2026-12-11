// Entrada: controles táctiles, teclado y botón atrás.
/* ───────── entrada ───────── */
function sueltaJ() {
  IN.j = null;
  IN.x = IN.y = 0;
}
cv.addEventListener('pointerdown', e => {
  audioOn();
  if (modo !== 'juego' || IN.j) return;
  IN.j = { id: e.pointerId, x: e.clientX, y: e.clientY };
  IN.x = IN.y = 0;
  try {
    cv.setPointerCapture(e.pointerId);
  } catch (_) {}
});
cv.addEventListener('pointermove', e => {
  const j = IN.j;
  if (!j || j.id !== e.pointerId) return;
  let dx = e.clientX - j.x,
    dy = e.clientY - j.y;
  const d = hyp(dx, dy);
  if (d > 52) {
    j.x += dx * (1 - 52 / d);
    j.y += dy * (1 - 52 / d);
    dx *= 52 / d;
    dy *= 52 / d;
  }
  IN.x = dx / 52;
  IN.y = dy / 52;
  const m = hyp(IN.x, IN.y);
  if (m > 0.3) {
    IN.x /= m;
    IN.y /= m;
  }
});
for (const k of ['pointerup', 'pointercancel'])
  cv.addEventListener(k, e => {
    if (IN.j && IN.j.id === e.pointerId) sueltaJ();
  });
addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (/^arrow/.test(k) && modo === 'juego') e.preventDefault();
  TE[k] = 1;
  if (k === 'escape' && modo === 'menu' && $('.tope')) {
    menu();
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
});
addEventListener('pagehide', guardaPartida);
setInterval(() => {
  if (modo === 'juego') guardaPartida();
}, 4000);
addEventListener('contextmenu', e => {
  if (e.target.tagName !== 'TEXTAREA') e.preventDefault();
});
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    pausa();
    guardaPartida();
    if (ac) ac.suspend();
  } else if (ac) ac.resume();
});
$('#bpausa').addEventListener('click', pausa);
addEventListener('popstate', () => {
  if (ignorar) {
    ignorar = 0;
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
  if (modo === 'fin' || (modo === 'menu' && $('.tope'))) menu();
});
