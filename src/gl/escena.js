// Escena de fondo: una secuencia de 316 cuadros renderizados (public/cuadros/) que avanza con el scroll,
// más viñeta, brasas y grano dibujados encima.
import { clamp } from '../util.js';

export const TOTAL = 316;
const FIJOS = 16; // uno de cada 16 cuadros queda siempre listo, para los saltos largos
const ADELANTE = 14, ATRAS = 5; // cuadros listos alrededor del actual

export const raton = { x: 0, y: 0 };
/** Avance de la historia (0 a 1) → número de cuadro. El primero y el último se sostienen un momento. */
export const cuadroEn = (p) => 1 + (TOTAL - 1) * clamp((p - 0.055) / 0.885);

/** Un juego de cuadros: el de computadora, o el vertical de celular (encuadre propio y la mitad de los cuadros). */
function crearJuego(vertical) {
  const paso = vertical ? 2 : 1, cantidad = Math.ceil(TOTAL / paso);
  return {
    vertical, paso, cantidad,
    ruta: `${import.meta.env.BASE_URL}cuadros/${vertical ? 'movil' : 'escritorio'}/`,
    archivos: new Array(cantidad), // webp descargados
    listos: new Map(), // índice → ImageBitmap
    enCurso: new Set(),
    actual: 0, sentido: 1,
  };
}
const esVertical = () => innerWidth / innerHeight < 0.8;
const juegos = { true: null, false: null };
const juegoPara = (vertical) => (juegos[vertical] ??= crearJuego(vertical));

let juego = juegoPara(esVertical());
let mostrado = null; // { b: ImageBitmap, j: juego al que pertenece }
let cv, ctx, vw, vh, dpr, grano, espera;

async function bajar(j, i) {
  if (j.archivos[i]) return;
  // el primer cuadro ya se pidió desde index.html; si ese pedido falló, se intenta de nuevo
  const previo = window.primerCuadro;
  if (i === 0 && previo?.vertical === j.vertical) {
    const b = await previo.pedido;
    if (b?.type.startsWith('image/')) {
      j.archivos[0] = b;
      return;
    }
  }
  const r = await fetch(`${j.ruta}f_${String(i * j.paso + 1).padStart(4, '0')}.webp`);
  if (!r.ok || !r.headers.get('content-type')?.startsWith('image/')) throw new Error(`Falta el cuadro ${i * j.paso + 1}`);
  j.archivos[i] = await r.blob();
}

async function abrir(j, i) {
  if (!j.archivos[i] || j.listos.has(i) || j.enCurso.has(i)) return;
  j.enCurso.add(i);
  try {
    const b = await createImageBitmap(j.archivos[i]);
    if (necesario(j, i)) j.listos.set(i, b);
    else b.close();
  } finally {
    j.enCurso.delete(i);
  }
}

const necesario = (j, i) => {
  const d = (i - j.actual) * j.sentido;
  return j === juego && (i % FIJOS === 0 || (d >= -ATRAS && d <= ADELANTE));
};

/** Baja una lista de cuadros de a varios; un fallo suelto no frena al resto. Se corta si cambia el juego. */
async function bajarLista(j, lista, alAvanzar) {
  let sig = 0, hechos = 0;
  const obrero = async () => {
    while (sig < lista.length && j === juego) {
      const i = lista[sig++];
      await bajar(j, i).catch((e) => console.warn(e.message));
      if (necesario(j, i)) await abrir(j, i);
      alAvanzar?.(++hechos / lista.length);
    }
  };
  await Promise.all(Array.from({ length: 8 }, obrero));
}

/** Se resuelve con el primer movimiento de la persona (deslizar, tocar, mover el mouse o usar el teclado). */
const primerGesto = new Promise((listo) => {
  for (const e of ['scroll', 'wheel', 'touchstart', 'pointermove', 'keydown']) addEventListener(e, listo, { once: true, passive: true });
});

/** Con la página ya abierta: el comienzo y una pasada gruesa. El resto baja recién cuando la persona se mueve,
    para no gastar los datos de quien entra y se va. */
async function completar(j) {
  const todos = Array.from({ length: j.cantidad }, (_, i) => i);
  const primeros = todos.filter((i) => i < 16 || i % 8 === 0);
  await bajarLista(j, primeros);
  primerGesto.then(() => bajarLista(j, todos.filter((i) => !primeros.includes(i)).sort((a, b) => (a % 4) - (b % 4) || a - b)));
}

/** Si la ventana pasa de vertical a apaisada (o al revés), se cambia al juego que corresponde. */
function revisarJuego() {
  // el teclado del celular achica la ventana al escribir: no cuenta como giro
  if (document.activeElement?.matches('input,select,textarea')) return;
  if (esVertical() === juego.vertical) return;
  const viejo = juego;
  juego = juegoPara(!viejo.vertical);
  for (const [k, b] of viejo.listos) {
    if (b !== mostrado?.b) b.close();
    viejo.listos.delete(k);
  }
  completar(juego);
}

export async function preparar(canvas, avance) {
  cv = canvas;
  ctx = cv.getContext('2d', { alpha: false });
  const c = document.createElement('canvas'), x = c.getContext('2d'), d = x.createImageData(256, 256);
  c.width = c.height = 256;
  for (let i = 0; i < d.data.length; i += 4) {
    d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.random() * 255;
    d.data[i + 3] = 16;
  }
  x.putImageData(d, 0, 0);
  grano = ctx.createPattern(c, 'repeat');
  medir();
  addEventListener('resize', () => {
    medir();
    clearTimeout(espera);
    espera = setTimeout(revisarJuego, 200);
  });
  // al salir de un campo se revisa de nuevo, con tiempo para que se cierre el teclado
  addEventListener('focusout', () => {
    clearTimeout(espera);
    espera = setTimeout(revisarJuego, 700);
  });

  // la página abre apenas está el primer cuadro (index.html lo pide por adelantado)
  const inicial = juego;
  await bajarLista(inicial, [0], avance);
  const resto = completar(inicial);
  if (inicial.archivos[0]) return;
  await resto; // falló el primero: se espera a tener algún otro
  if (!Object.values(juegos).some((j) => j?.archivos.some(Boolean))) throw new Error('No se pudo cargar la secuencia');
}

function medir() {
  const r = cv.getBoundingClientRect();
  vw = r.width;
  vh = r.height;
  dpr = Math.min(devicePixelRatio || 1, 1.5);
  cv.width = Math.round(vw * dpr);
  cv.height = Math.round(vh * dpr);
}

function elegir(cuadro) {
  const j = juego, i = clamp(Math.round((cuadro - 1) / j.paso), 0, j.cantidad - 1);
  if (i !== j.actual) {
    j.sentido = i > j.actual ? 1 : -1;
    j.actual = i;
    for (const [k, b] of j.listos) {
      if (necesario(j, k) || b === mostrado?.b) continue;
      b.close();
      j.listos.delete(k);
    }
  }
  for (let k = 0; k <= ADELANTE; k++) {
    abrir(j, clamp(i + k * j.sentido, 0, j.cantidad - 1));
    if (k <= ATRAS) abrir(j, clamp(i - k * j.sentido, 0, j.cantidad - 1));
  }
  // cuadros fijos que falten (después de volver a un juego ya descargado)
  if (j.listos.size < j.cantidad / FIJOS) for (let k = 0; k < j.cantidad; k += FIJOS) abrir(j, k);
  // el más cercano que esté listo
  let mejor = null, dist = Infinity;
  for (const [k, b] of j.listos) {
    const q = Math.abs(k - i);
    if (q < dist) [mejor, dist] = [b, q];
  }
  // mientras llega el juego nuevo se sigue viendo el último cuadro del anterior
  if (mejor && mejor !== mostrado?.b) {
    if (mostrado && mostrado.j !== j) mostrado.b.close();
    mostrado = { b: mejor, j };
  }
  return mostrado;
}

const brasas = Array.from({ length: juego.vertical ? 22 : 42 }, () => ({
  x: Math.random(), y: Math.random(), v: 0.01 + Math.random() * 0.03, r: 0.6 + Math.random() * 1.5, f: Math.random() * 6.28,
}));

/** p: avance de la historia (0 a 1) · osc: oscurecimiento posterior (0 a 1) · t: segundos */
export function dibujar(p, osc, t) {
  const visto = elegir(cuadroEn(p)), img = visto?.b, vertical = visto?.j.vertical;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = '#060403';
  ctx.fillRect(0, 0, vw, vh);
  if (img) {
    // en vertical la imagen ocupa la parte de arriba y se funde a negro donde va el texto
    const alto = vertical ? vh * 0.74 : vh, s = Math.max(vw / img.width, alto / img.height) * 1.03;
    const w = img.width * s, h = img.height * s;
    ctx.drawImage(img, (vw - w) / 2 - raton.x * vw * 0.01, (alto - h) / 2 - raton.y * vh * 0.01, w, h);
    if (vertical) {
      const g = ctx.createLinearGradient(0, vh * 0.5, 0, vh * 0.74);
      g.addColorStop(0, 'rgba(6,4,3,0)');
      g.addColorStop(1, '#060403');
      ctx.fillStyle = g;
      ctx.fillRect(0, vh * 0.5, vw, vh * 0.5);
    }
  }
  const m = Math.hypot(vw, vh) / 2, q = ctx.createRadialGradient(vw / 2, vh * 0.45, m * 0.45, vw / 2, vh / 2, m);
  q.addColorStop(0, 'rgba(5,3,2,0)');
  q.addColorStop(1, 'rgba(5,3,2,.6)');
  ctx.fillStyle = q;
  ctx.fillRect(0, 0, vw, vh);
  if (osc > 0) {
    ctx.fillStyle = `rgba(8,6,5,${osc * 0.86})`;
    ctx.fillRect(0, 0, vw, vh);
  }
  ctx.globalCompositeOperation = 'lighter';
  for (const b of brasas) {
    const y = (((b.y - t * b.v) % 1) + 1) % 1, x = b.x + Math.sin(t * 0.4 + b.f) * 0.02;
    ctx.fillStyle = `rgba(185,95,255,${Math.max(0, Math.sin(y * Math.PI) * (0.4 + 0.4 * Math.sin(t * 2 + b.f)))})`;
    ctx.beginPath();
    ctx.arc(x * vw, y * vh, b.r, 0, 6.29);
    ctx.fill();
  }
  ctx.globalCompositeOperation = 'overlay';
  ctx.translate(-((Math.random() * 256) | 0), -((Math.random() * 256) | 0));
  ctx.fillStyle = grano;
  ctx.fillRect(0, 0, vw + 256, vh + 256);
  ctx.globalCompositeOperation = 'source-over';
}
