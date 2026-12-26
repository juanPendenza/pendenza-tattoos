// Conecta todo: carga, contenido, movimiento y el bucle de dibujo.
import * as escena from './gl/escena.js';
import { montarContenido } from './montaje.js';
import { iniciarFormulario } from './formulario.js';
import { iniciarApariciones } from './motion/apariciones.js';
import { crearScroll, destino } from './motion/scroll.js';
import { iniciarMenu } from './motion/menu.js';
import { crearCursor } from './motion/cursor.js';
import { crearHistoria } from './motion/historia.js';
import { crearGaleria } from './motion/galeria.js';
import { $ } from './util.js';

document.documentElement.classList.add('js');

// Al refrescar se vuelve siempre a la portada, sin importar en qué sección se estaba
const recarga = performance.getEntriesByType('navigation')[0]?.type === 'reload';
history.scrollRestoration = recarga ? 'manual' : 'auto';
if (recarga) {
  history.replaceState(null, '', location.pathname + location.search);
  scrollTo({ top: 0, behavior: 'instant' });
}

async function iniciar() {
  await escena.preparar($('.escena'), (v) => {
    $('.loader__n').textContent = Math.round(v * 100);
    $('.loader__barra i').style.transform = `scaleX(${v})`;
  });
  montarContenido();
  const partes = [crearScroll(), crearHistoria(), crearGaleria(), crearCursor()];
  iniciarApariciones();
  iniciarFormulario();
  iniciarMenu();

  let antes = performance.now();
  const cuadro = (ahora) => {
    const dt = Math.min(0.05, Math.max(0, (ahora - antes) / 1000));
    antes = ahora;
    for (const parte of partes) parte(dt, ahora);
    requestAnimationFrame(cuadro);
  };
  requestAnimationFrame(cuadro);
  document.body.classList.remove('cargando');
  if (recarga) scrollTo({ top: 0, behavior: 'instant' });
  else if (location.hash.length > 1 && document.getElementById(location.hash.slice(1))) scrollTo({ top: destino(location.hash), behavior: 'instant' });
}

iniciar().catch((e) => {
  console.error(e);
  document.documentElement.classList.remove('js');
  document.body.classList.remove('cargando');
});
