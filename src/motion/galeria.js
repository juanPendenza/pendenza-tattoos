// Galería: en computadora la sección queda fija y el scroll mueve la pista de costado; en celulares es una columna
import { $, $$, clamp, dos, quieto } from '../util.js';

export function crearGaleria() {
  const gal = $('.galeria'), pista = $('.galeria__pista'), obras = $$('.obra'), cuenta = $('.galeria__cuenta b');
  const columna = matchMedia('(max-width:860px)');
  let max = 0, x = 0;
  const medir = () => {
    if (columna.matches) {
      max = x = 0;
      gal.style.height = pista.style.transform = '';
      return;
    }
    max = Math.max(0, pista.scrollWidth - document.documentElement.clientWidth);
    gal.style.height = `${max + innerHeight}px`;
  };
  medir();
  addEventListener('resize', medir);
  document.fonts?.ready.then(medir);
  $$('img.arte').forEach((i) => i.addEventListener('load', medir));
  return (dt) => {
    if (columna.matches) return;
    const r = gal.getBoundingClientRect(), vh = innerHeight;
    if (r.top > vh || r.bottom < 0) return;
    const k = clamp(-r.top / Math.max(1, r.height - vh));
    x += (k - x) * (quieto ? 1 : 1 - Math.exp(-dt * 10));
    pista.style.transform = `translate3d(${-x * max}px,0,0)`;
    cuenta.textContent = dos(1 + Math.round(x * (obras.length - 1)));
  };
}
