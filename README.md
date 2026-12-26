# Pendenza Tattoos

Landing del estudio. Vite sin framework.

```
npm install     # solo la primera vez
npm run dev     # desarrollo, http://localhost:5173
npm run build   # versión final en dist/
npm run preview # ver la versión final
```

| Qué cambiar | Dónde |
|---|---|
| Disciplinas, galería y WhatsApp | `src/contenido.js` |
| Textos de cada sección | `src/sections/*.html` |
| Colores y fuentes | `src/styles/tokens.css` |
| Estilo de cada sección | `src/styles/*.css` |
| Fotos | `public/img/` |
| Animación de fondo (reproductor) | `src/gl/escena.js` |
| Cuadros de la animación | `public/cuadros/` |
| Movimiento (scroll, capítulos, galería, cursor) | `src/motion/` |

`index.html` solo tiene el `<head>` y el orden de las secciones (`<!-- @seccion nombre -->`).
