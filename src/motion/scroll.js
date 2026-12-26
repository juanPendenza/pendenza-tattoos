// Rueda suavizada (solo con mouse) y enlaces internos
import { $, $$, clamp, fino, quieto } from '../util.js';

/** Posición de scroll de un enlace interno. Estilos queda centrada, sin su espacio de arriba. */
export function destino(id) {
  if (id === '#top') return 0;
  const e = $(id), r = e.getBoundingClientRect();
  if (id !== '#estilos') return r.top + scrollY;
  const c = getComputedStyle(e), arriba = parseFloat(c.paddingTop);
  const alto = r.height - arriba - parseFloat(c.paddingBottom);
  const barra = $('.nav').offsetHeight;
  // la barra siempre está: se centra en el espacio que queda debajo
  const centro = (innerHeight - alto + barra) / 2;
  const margen = Math.max(centro, barra + 12);
  return r.top + scrollY + arriba - margen;
}

export function crearScroll() {
  let meta = scrollY, activo = false, propio = -1;
  if (fino && !quieto) {
    addEventListener('wheel', (e) => {
      if (e.ctrlKey || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      const area = e.target.closest('textarea');
      if (area && area.scrollHeight > area.clientHeight) return;
      e.preventDefault();
      if (!activo) meta = scrollY;
      const unidad = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1;
      meta = clamp(meta + e.deltaY * unidad, 0, document.documentElement.scrollHeight - innerHeight);
      activo = true;
    }, { passive: false });
    // si el scroll lo mueve otra cosa (barra, teclado), se suelta
    addEventListener('scroll', () => { if (activo && Math.abs(scrollY - propio) > 4) activo = false; }, { passive: true });
    for (const n of ['keydown', 'pointerdown']) addEventListener(n, () => { activo = false; });
  }
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    activo = false;
    const id = a.getAttribute('href');
    const y = destino(id);
    // saltos largos: directo, para no recorrer toda la historia
    scrollTo({ top: y, behavior: quieto || Math.abs(y - scrollY) > innerHeight * 5 ? 'instant' : 'smooth' });
    history.replaceState(null, '', id);
  }));
  return (dt) => {
    if (!activo) return;
    const y = scrollY + (meta - scrollY) * (1 - Math.exp(-dt * 9));
    propio = Math.abs(meta - y) < 1 ? meta : y;
    scrollTo({ top: propio, behavior: 'instant' });
    if (propio === meta) activo = false;
  };
}
