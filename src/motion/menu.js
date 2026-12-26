// Menú para celulares: el botón de tres rayitas lo abre y cada enlace lo cierra
import { $, $$ } from '../util.js';

export function iniciarMenu() {
  const boton = $('.hamburguesa'), menu = $('.menu'), pagina = $('main');
  const poner = (abierto) => {
    boton.setAttribute('aria-expanded', abierto);
    boton.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');
    menu.classList.toggle('abierto', abierto);
    menu.inert = !abierto;
    pagina.inert = abierto;
    document.body.classList.toggle('con-menu', abierto);
  };
  const estaAbierto = () => boton.getAttribute('aria-expanded') === 'true';
  boton.addEventListener('click', () => poner(!estaAbierto()));
  $$('.nav a, .menu a').forEach((a) => a.addEventListener('click', () => { if (estaAbierto()) poner(false); }));
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !estaAbierto()) return;
    poner(false);
    boton.focus();
  });
  // al agrandar la ventana vuelve la barra normal
  matchMedia('(max-width:860px)').addEventListener('change', (e) => { if (!e.matches && estaAbierto()) poner(false); });
}
