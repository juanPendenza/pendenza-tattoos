// Elementos con data-ver: aparecen al entrar en pantalla
import { $$ } from '../util.js';

export function iniciarApariciones() {
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    e.target.classList.add('visto');
  }), { rootMargin: '0px 0px -10% 0px' });
  $$('[data-ver]').forEach((e) => io.observe(e));
}
