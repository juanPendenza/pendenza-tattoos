// Arma disciplinas y galería a partir de contenido.js
import { CONTENIDO as D } from './contenido.js';
import { $, crear, dos } from './util.js';

const ROMANOS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

function foto(src, alt) {
  const i = crear('img', 'arte');
  i.loading = 'lazy'; // antes que src: si no, el navegador ya empezó a bajarla
  i.decoding = 'async';
  i.src = src;
  i.alt = alt;
  return i;
}

export function montarContenido() {
  const vista = $('.disc-vista');
  // al pasar el mouse por un elemento, su imagen acompaña al cursor
  const alPasar = (el, o) => {
    const v = foto(o.imagen, '');
    v.classList.toggle('ancha', Boolean(o.ancha));
    vista.append(v);
    el.addEventListener('mouseenter', () => {
      for (const c of vista.children) c.classList.toggle('ver', c === v);
      vista.classList.add('ver');
    });
    el.addEventListener('mouseleave', () => vista.classList.remove('ver'));
  };
  D.disciplinas.forEach((o, i) => {
    const li = crear('li', 'disc');
    li.dataset.ver = '';
    li.append(crear('span', 'mono', ROMANOS[i] || i + 1), crear('h3', '', o.nombre), crear('p', '', o.texto));
    $('.disc-lista').append(li);
    alPasar(li, o);
  });
  alPasar($('.disc-mas'), D.mucho_mas);

  D.trabajos.forEach((o, i) => {
    const f = crear('figure', o.ancha ? 'obra obra--ancha' : 'obra'), m = crear('div', 'obra__marco'), c = crear('figcaption');
    const p = crear('picture');
    if (o.imagenCelular) {
      const s = crear('source');
      s.media = '(max-width:860px)';
      s.srcset = o.imagenCelular;
      p.append(s);
    }
    p.append(foto(o.imagen, o.alt || o.titulo));
    m.append(p);
    c.append(crear('span', 'mono', dos(i + 1)), crear('span', '', o.titulo));
    f.append(m, c);
    $('.galeria__pista').append(f);
  });
  $('.galeria__cuenta span').textContent = dos(D.trabajos.length);
}
