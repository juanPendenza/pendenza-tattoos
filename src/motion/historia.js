// El scroll como línea de tiempo: portada, cinco capítulos, contador y escena
import { cuadroEn, dibujar, TOTAL } from '../gl/escena.js';
import { $, $$, clamp, dos, quieto } from '../util.js';

// Inicio y fin de cada capítulo dentro de la historia (0 a 1)
const TRAMOS = [[0.045, 0.14], [0.165, 0.3], [0.335, 0.625], [0.665, 0.785], [0.875, 1]];
const FUNDIDO = 0.022;

export function crearHistoria() {
  const historia = $('.historia'), hero = $('.hero'), caps = $$('.cap'), hud = $('.hud'), riel = $$('.riel li'), nav = $('.nav'), franjas = $$('.franja');
  let p = 0;
  return (dt, ahora) => {
    const y = scrollY, vh = innerHeight, fin = historia.offsetHeight - vh, obj = clamp(y / fin);
    p = Math.abs(obj - p) > 0.25 || quieto ? obj : p + (obj - p) * (1 - Math.exp(-dt * 8));
    const salida = clamp((y - fin) / (vh * 0.8));
    dibujar(p, salida, quieto ? 0 : ahora / 1000);

    const h = clamp(1 - p / 0.035);
    hero.style.opacity = h;
    hero.style.visibility = h ? 'visible' : 'hidden';
    hero.style.transform = `translateY(${-(1 - h) * 60}px)`;

    let activo = 0;
    caps.forEach((c, i) => {
      const [a, b] = TRAMOS[i], entra = clamp((p - a) / FUNDIDO);
      const sale = i === caps.length - 1 ? 1 - salida * 2 : clamp((b - p) / FUNDIDO), o = clamp(Math.min(entra, sale));
      if (p >= a - 0.02) activo = i;
      c.style.visibility = o ? 'visible' : 'hidden';
      if (!o) return;
      const maquina = $('.cap__maquina', c), texto = $('.cap__texto', c);
      c.style.opacity = o;
      texto.style.transform = `translateY(${entra < 1 ? (1 - entra) * 50 : -(1 - o) * 40}px)`;
      texto.style.filter = o < 1 ? `blur(${(1 - o) * 10}px)` : 'none';
      if (maquina) maquina.style.transform = `translateY(${((a + b) / 2 - p) * 700}px)`;
    });

    const visible = Math.min(1 - h, 1 - clamp(salida * 2));
    hud.style.opacity = visible;
    for (const f of franjas) f.style.transform = `scaleY(${visible})`;
    riel.forEach((r, i) => r.classList.toggle('activo', i === activo));
    const cu = Math.round(cuadroEn(p)) - 1;
    $('.tiempo__f').textContent = `F ${String(cu + 1).padStart(3, '0')} / ${TOTAL}`;
    $('.tiempo__t').textContent = `00:00:${dos(cu / 24)}:${dos(cu % 24)}`;

    // la barra está siempre a la vista y desenfoca lo que pasa por detrás apenas se hace scroll
    nav.classList.toggle('firme', y > 12);
  };
}
