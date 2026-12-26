import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// Una sección por archivo: <!-- @seccion barra --> en index.html se reemplaza por src/sections/barra.html
const MARCA = /<!--\s*@seccion\s+([\w-]+)\s*-->/g;
const incluir = (html) =>
  html.replace(MARCA, (_, nombre) => incluir(readFileSync(resolve(import.meta.dirname, `src/sections/${nombre}.html`), 'utf8')));
const secciones = () => ({
  name: 'secciones',
  transformIndexHtml: { order: 'pre', handler: incluir },
  handleHotUpdate({ file, server }) {
    if (file.includes('/src/sections/') && file.endsWith('.html')) server.ws.send({ type: 'full-reload' });
  },
});

export default defineConfig({
  plugins: [secciones()],
  // base relativa: dist/ funciona en la raíz de un dominio o en una subcarpeta (GitHub Pages)
  base: './',
  build: { target: 'es2022' },
});
