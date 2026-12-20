// Top de jugadores: apodo, envío de puntajes y pantalla con podio.
/* ───────── top ─────────
   Es opcional: sin apodo no se manda nada. Sin internet el juego sigue igual y
   los puntajes se mandan después. La clave de acá es la pública (publishable);
   la base solo deja usar las funciones de supabase/top.sql.
   Con url vacía, el Top no aparece en el menú. */
const NUBE = { url: 'https://yjkmsbolyhhmtlutxdth.supabase.co', clave: 'sb_publishable_aoRccXkIfQQf1sEggRUbew_IS-YFlZ1' };
const TOPS = {
  tiempo: { n: 'Más duró', d: 'Mejor tiempo en una partida', f: fmt },
  bajas: { n: 'Más mató', d: 'Criaturas vencidas en total', f: v => miles(v) },
  plata: { n: 'Más plata', d: 'Monedas ganadas en total', f: v => miles(v) },
  hoy: { n: 'Hoy', d: '', f: fmt } // desafío del día (11e-desafio.js)
};
const descTop = k => {
  if (k !== 'hoy') return TOPS[k].d;
  const o = reto(hoyPY());
  return `Desafío del día: ${MAPAS[o.m].n} con ${PERS[o.p].n}. Cuenta lo que aguantaste.`;
};
const miles = v => String(v).replace(/\B(?=(\d{3})+$)/g, '.');
const APODO = /^[A-Za-z0-9ÁÉÍÓÚÜÑÃẼĨÕŨỸáéíóúüñãẽĩõũỹ _-]{3,14}$/;
let topSel = 'tiempo',
  topDatos = null,
  topVez = 0,
  topEnviado = '';
// D.top = { i: id, c: clave secreta, a: apodo }. El apodo va codificado porque el código de respaldo no admite ẽ, ỹ…
const miApodo = () => (D.top && D.top.a ? decodeURIComponent(D.top.a) : '');
const azar = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => b.toString(16).padStart(2, '0')).join('');
function nuevaId() {
  const x = azar(16);
  return `${x.slice(0, 8)}-${x.slice(8, 12)}-4${x.slice(13, 16)}-a${x.slice(17, 20)}-${x.slice(20)}`;
}
async function nube(fn, datos) {
  const corte = new AbortController(),
    reloj = setTimeout(() => corte.abort(), 9000);
  try {
    const r = await fetch(`${NUBE.url}/rest/v1/rpc/${fn}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: NUBE.clave },
      body: JSON.stringify(datos),
      signal: corte.signal
    });
    if (!r.ok) throw new Error('nube ' + r.status);
    return await r.json();
  } finally {
    clearTimeout(reloj);
  }
}
const anota = (t, apodo) =>
  nube('anotar', {
    p_id: t.i,
    p_clave: t.c,
    p_apodo: apodo,
    p_tiempo: clamp(D.best | 0, 0, 14400),
    p_bajas: clamp(D.kills | 0, 0, 1e7),
    p_plata: clamp(D.gan | 0, 0, 1e7)
  });
// manda los puntajes si cambiaron; si falla, se reintenta en la próxima ocasión
async function enviarTop() {
  if (TEST || !NUBE.url || !miApodo()) return;
  enviarDes();
  const t = D.top,
    marca = [t.i, t.a, D.best, D.kills, D.gan].join();
  if (marca === topEnviado) return;
  try {
    if ((await anota(t, miApodo())) === 'ok') topEnviado = marca;
  } catch (e) {}
}
/* el mejor tiempo del desafío: se manda el de hoy o el de ayer (si se jugó cerca de la medianoche) */
async function enviarDes() {
  const s = D.dsf,
    t = D.top;
  if (!s.d || !s.b || s.d < otroDia(hoyPY(), -1)) return;
  const marca = [t.i, s.d, s.b].join();
  if (marca === s.s) return;
  try {
    const r = await nube('anotar_desafio', { p_id: t.i, p_clave: t.c, p_dia: s.d, p_tiempo: clamp(s.b, 0, 14400), p_bajas: clamp(s.k | 0, 0, 1e6) });
    if (r && r.r === 'ok') {
      s.s = marca;
      if (r.puesto <= 3) anotaLogro('pod');
      guardar();
    }
  } catch (e) {}
}
addEventListener('online', enviarTop);

function top10(sel) {
  if (TOPS[sel]) topSel = sel;
  pant([
    barra('Top'),
    h(
      'div',
      { cl: 'top-pest', role: 'tablist' },
      Object.keys(TOPS).map(k =>
        h(
          'button',
          { cl: 'pest' + (k === topSel ? ' on' : ''), role: 'tab', 'aria-selected': String(k === topSel), on: () => top10(k) },
          TOPS[k].n
        )
      )
    ),
    h('p', { cl: 'nota' }, descTop(topSel)),
    h('div', { cl: 'top-cuerpo', role: 'status' }),
    miApodo()
      ? h('button', { cl: 'top-yo', on: topApodo }, 'Jugás como ', h('b', {}, miApodo()), ' · Cambiar')
      : bt('Elegir apodo y participar', topApodo, 'pr')
  ]);
  if (topDatos) pintaTop();
  else pideTop();
}
async function pideTop() {
  const vez = ++topVez,
    caja = () => (vez === topVez ? $('.top-cuerpo') : null);
  caja().replaceChildren(h('p', { cl: 'top-aviso' }, 'Buscando los puntajes…'));
  try {
    await enviarTop();
    const yo = miApodo() ? D.top.i : null,
      [d, hoy] = await Promise.all([
        nube('ver_top', { p_id: yo }),
        // si todavía no existe en la base, el resto del top anda igual
        nube('ver_desafio', { p_dia: hoyPY(), p_id: yo }).catch(() => null)
      ]);
    if (vez !== topVez) return;
    topDatos = { ...d, hoy };
    if (caja()) pintaTop();
    // al salir y volver a entrar se piden de nuevo
    setTimeout(() => vez === topVez && (topDatos = null), 30000);
  } catch (e) {
    if (caja())
      caja().replaceChildren(
        h('p', { cl: 'top-aviso' }, 'No se pudo cargar el top. Revisá tu internet y probá de nuevo.'),
        bt('Reintentar', pideTop)
      );
  }
}
function pintaTop() {
  const l = topDatos[topSel] || [],
    f = TOPS[topSel].f,
    caja = $('.top-cuerpo');
  if (topSel === 'hoy' && !topDatos.hoy) {
    caja.replaceChildren(h('p', { cl: 'top-aviso' }, 'El top del desafío todavía no está listo. Probá más tarde.'));
    return;
  }
  if (!l.length) {
    caja.replaceChildren(
      h('p', { cl: 'top-aviso' }, 'Todavía no hay nadie. Podés ser el primer puesto.'),
      topSel === 'hoy' ? bt('Jugar el desafío', desafio, 'pr') : null
    );
    return;
  }
  const podio = l.filter(x => x.puesto <= 3),
    resto = l.filter(x => x.puesto > 3);
  const fila = x =>
    h('li', { cl: 'top-fila' + (x.yo ? ' yo' : '') }, h('b', {}, String(x.puesto)), h('span', {}, x.apodo), h('em', {}, f(x.valor)));
  caja.replaceChildren(
    h(
      'ol',
      { cl: 'podio' },
      podio.map(x =>
        h(
          'li',
          { cl: 'p' + x.puesto + (x.yo ? ' yo' : '') },
          h('span', {}, x.apodo),
          h('div', {}, h('b', {}, String(x.puesto)), h('em', {}, f(x.valor)))
        )
      )
    ),
    h(
      'ol',
      { cl: 'top-lista' },
      resto.flatMap(x => [x.puesto > 10 ? h('li', { cl: 'top-salto', 'aria-hidden': 'true' }, '···') : null, fila(x)])
    )
  );
}
function topApodo() {
  const antes = miApodo(),
    cierra = () => fondo.remove();
  const campo = h('input', {
      cl: 'campo',
      type: 'text',
      value: antes,
      maxLength: 14,
      autocomplete: 'off',
      spellcheck: false,
      'aria-label': 'Apodo'
    }),
    av = h('p', { role: 'status' }, 'De 3 a 14 letras o números.');
  const listo = bt(
    antes ? 'Guardar apodo' : 'Participar',
    async () => {
      const a = campo.value.normalize('NFC').trim().replace(/\s+/g, ' ');
      if (!APODO.test(a)) {
        av.textContent = 'Usá de 3 a 14 letras, números, espacios o guiones.';
        return;
      }
      listo.disabled = true;
      av.textContent = 'Guardando…';
      // la identidad se guarda antes de mandar: si se corta la respuesta, al reintentar es el mismo jugador
      if (!D.top) {
        D.top = { i: nuevaId(), c: azar(24), a: '' };
        guardar();
      }
      const t = D.top;
      try {
        const r = await anota(t, a);
        if (r === 'ok') {
          t.a = encodeURIComponent(a);
          guardar();
          topDatos = null;
          if (fondo.isConnected) top10();
          return;
        }
        av.textContent = r === 'apodo_usado' ? 'Ese apodo ya está en uso. Probá con otro.' : 'No se pudo guardar ese apodo. Probá con otro.';
      } catch (e) {
        av.textContent = 'No se pudo conectar. Revisá tu internet y probá de nuevo.';
      }
      listo.disabled = false;
    },
    'pr'
  );
  campo.addEventListener('keydown', e => {
    if (e.key === 'Enter') listo.click();
    if (e.key === 'Escape') cierra();
    e.stopPropagation();
  });
  let seguro = 0;
  const salir = antes
    ? bt('Salir del top', async () => {
        if (!seguro) {
          seguro = 1;
          salir.textContent = 'Sí, borrar mi apodo y puntajes';
          av.textContent = 'Se borran del top. Tu progreso en el juego no cambia.';
          return;
        }
        salir.disabled = true;
        try {
          await nube('salir_del_top', { p_id: D.top.i, p_clave: D.top.c });
          D.top = null;
          guardar();
          topDatos = null;
          if (fondo.isConnected) top10();
        } catch (e) {
          salir.disabled = false;
          av.textContent = 'No se pudo conectar. Revisá tu internet y probá de nuevo.';
        }
      }, 'peligro')
    : null;
  const fondo = h(
    'div',
    { cl: 'hoja-fondo', on: e => e.target === fondo && cierra() },
    h(
      'div',
      { cl: 'hoja hoja-apodo', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Tu apodo' },
      h('button', { cl: 'cerrar', on: cierra, 'aria-label': 'Cerrar' }, '✕'),
      h('h3', {}, 'Tu apodo'),
      campo,
      av,
      listo,
      h('p', { cl: 'nota' }, 'Todos los jugadores van a ver tu apodo y tus tres puntajes. No pongas tu nombre completo.'),
      salir
    )
  );
  $('.pant').append(fondo);
  campo.focus();
}
