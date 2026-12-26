export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const dos = (n) => String(Math.floor(n)).padStart(2, '0');
export const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const fino = matchMedia('(hover:hover) and (pointer:fine)').matches;
export const crear = (tag, clase, texto) => {
  const e = document.createElement(tag);
  if (clase) e.className = clase;
  if (texto != null) e.textContent = texto;
  return e;
};
