// Cursor propio, botones con imán, vista previa de disciplinas y paralaje de la escena
import { raton } from '../gl/escena.js';
import { $, $$, clamp, fino, quieto } from '../util.js';

export function crearCursor() {
  if (!fino) return () => {};
  const cur = $('.cursor'), [punto, aro] = cur.children, vista = $('.disc-vista');
  const m = { x: -100, y: -100, ax: -100, ay: -100, vx: 0, vy: 0 };
  addEventListener('pointermove', (e) => {
    if (m.x < 0) {
      m.ax = m.vx = e.clientX;
      m.ay = m.vy = e.clientY;
      cur.style.opacity = 1;
    }
    m.x = e.clientX;
    m.y = e.clientY;
    cur.classList.toggle('grande', Boolean(e.target.closest?.('a,button,.obra')));
  });
  if (!quieto) $$('[data-iman]').forEach(iman);
  return (dt) => {
    const k = 1 - Math.exp(-dt * 14), kv = 1 - Math.exp(-dt * 7), d = (m.x - m.vx) * kv;
    m.ax += (m.x - m.ax) * k;
    m.ay += (m.y - m.ay) * k;
    m.vx += d;
    m.vy += (m.y - m.vy) * kv;
    punto.style.transform = `translate(${m.x}px,${m.y}px)`;
    aro.style.transform = `translate(${m.ax}px,${m.ay}px)`;
    // la imagen no se sale de la pantalla, aunque el cursor esté cerca de un borde
    const v = $('.ver', vista), mx = v ? v.offsetWidth / 2 + 12 : 0, my = v ? v.offsetHeight / 2 + 12 : 0;
    const px = clamp(m.vx, mx, innerWidth - mx), py = clamp(m.vy, my, innerHeight - my);
    vista.style.transform = `translate(${px}px,${py}px) rotate(${clamp(d * 0.6, -14, 14)}deg)`;
    if (m.x < 0 || quieto) return;
    raton.x += ((m.x / innerWidth - 0.5) * 2 - raton.x) * k * 0.3;
    raton.y += ((m.y / innerHeight - 0.5) * 2 - raton.y) * k * 0.3;
  };
}

function iman(el) {
  el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect(), x = (e.clientX - r.left - r.width / 2) * 0.22, y = (e.clientY - r.top - r.height / 2) * 0.3;
    el.animate({ transform: `translate(${x}px,${y}px)` }, { duration: 350, fill: 'forwards', easing: 'ease-out' });
  });
  el.addEventListener('pointerleave', () => el.animate({ transform: 'none' }, { duration: 700, fill: 'forwards', easing: 'cubic-bezier(.16,1,.3,1)' }));
}
