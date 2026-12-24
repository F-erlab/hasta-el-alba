// Introducción: medio minuto jugable para aprender a moverse, juntar, elegir y esquivar.
/* ───────── introducción ─────────
   Sale sola en la primera noche (menos en el Desafío) y se puede saltear. El reloj de la noche
   arranca recién cuando termina. Desde la Guía se puede practicar: ahí no se gana ni se gasta nada. */
let practica = 0;
const tocaIntro = () => practica || (!D.intro && !D.part && !desAct);
function diceIntro(s) {
  $('#intro').hidden = !s;
  if (s) $('#intro p').textContent = s;
}
function empiezaIntro() {
  G.intro = { paso: 0, d: 0, x: 0, y: 0, s: 0, veces: 0, lv: G.lv, practica };
  practica = 0;
  diceIntro(tactil() ? 'Arrastrá un dedo por la pantalla para moverte.' : 'Movete con las flechas o WASD.');
}
function introPaso(dt) {
  const I = G.intro,
    p = G.p;
  I.s += dt;
  p.hp = Math.max(p.hp, G.S.vida * 0.4); // aprendiendo no se pierde
  const sigue = (n, s) => {
    I.paso = n;
    I.s = 0;
    diceIntro(s);
  };
  if (I.paso === 0) {
    I.d += hyp(p.x - I.x, p.y - I.y);
    I.x = p.x;
    I.y = p.y;
    if (I.d < 130) return;
    for (let i = 0; i < 5; i++) gema(p.x + Math.cos((i / 5) * TAU) * 105, p.y + Math.sin((i / 5) * TAU) * 105, 1);
    sigue(1, 'Juntá las semillas para subir de nivel.');
  } else if (I.paso === 1) {
    if (G.lv === I.lv) return;
    for (const a of [-0.5, 0, 0.5]) crea('anima', p.x + Math.cos(a) * 200, p.y + Math.sin(a) * 200);
    sigue(2, 'Tus armas atacan solas: no dejes que te toquen.');
  } else if (I.paso === 2) {
    if (I.s < 3 || (I.s < 14 && G.en.some(e => !e.dead))) return;
    G.en.length = 0;
    p.hp = G.S.vida;
    sigue(3, 'Si el suelo se pone rojo, salí de ahí.');
  } else if (I.paso === 3) {
    if (I.s < 0.8) return;
    peligro(p.x, p.y, 62, 1.8, 0.25, 6, 'fuego');
    I.hp = p.hp;
    I.veces++;
    sigue(4, 'Si el suelo se pone rojo, salí de ahí.');
  } else if (!G.hz.length) {
    const toco = p.hp < I.hp - 1;
    p.hp = G.S.vida;
    if (toco && I.veces < 3) sigue(3, 'Te alcanzó. Salí del círculo antes de que se llene.');
    else finIntro();
  }
}
function finIntro() {
  const fue = G.intro.practica;
  diceIntro('');
  D.intro = 1;
  guardar();
  if (fue) {
    menu();
    aviso('Práctica terminada');
    return;
  }
  G.intro = null;
  for (const l of [G.en, G.eb, G.hz, G.ge, G.ob, G.fu]) l.length = 0;
  G.t = G.kills = G.mon = 0;
  G.mh = 1;
  G.p.hp = G.S.vida;
  usaProvista(); // recién ahora empieza la noche de verdad
  pintaItems();
  aviso('Ahora sí: aguantá hasta el alba');
}
/* pausa durante la introducción o la práctica: salir no cuenta como noche ni paga */
function pausaIntro() {
  const pr = G.intro.practica;
  pant([
    h('h2', {}, 'En pausa'),
    h('p', {}, pr ? 'Estás practicando: nada de esto cuenta.' : 'La noche todavía no empezó. Si salís, la introducción vuelve a salir la próxima vez.'),
    bt('Seguir', sigue, 'pr'),
    pr ? null : bt('Saltar la introducción', () => {
      sigue();
      finIntro();
    }),
    bt(pr ? 'Terminar la práctica' : 'Salir al menú', menu)
  ]);
}
function practicar() {
  restauraPers();
  practica = 1;
  rutaAct = desAct = null;
  empezar();
}
$('#intro button').addEventListener('click', () => modo === 'juego' && G.intro && finIntro());
