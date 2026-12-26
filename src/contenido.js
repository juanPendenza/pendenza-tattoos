/* ============================================================
   CONTENIDO EDITABLE: disciplinas, galería y contacto.
   Los textos de la historia y los títulos están en src/sections/.
   Los datos marcados EJEMPLO hay que reemplazarlos por los reales.
   ============================================================ */
export const CONTENIDO = {
  // Número con código de país, solo dígitos. Ej: '5491122334455'.
  // Mientras esté vacío, el formulario funciona en modo demostración.
  // El enlace del pie de página está en src/sections/pie.html: si cambia el número, cambiarlo también ahí.
  whatsapp: '5492214191992',

  // imagen: el archivo va en public/img/ y acá se escribe 'img/mi-foto.jpg'
  disciplinas: [
    { nombre: 'Blackwork', texto: 'Negro sólido, contraste y espacio vacío usado con intención.', imagen: 'img/blackwork.webp' },
    { nombre: 'Lettering', texto: 'Letras góticas y caligrafía dibujadas a la medida del cuerpo.', imagen: 'img/lettering.webp', ancha: true },
    { nombre: 'Tradicional', texto: 'Líneas firmes, sombras marcadas y diseños que no pasan de moda.', imagen: 'img/tradicional.webp' },
    { nombre: 'Cover-up', texto: 'Un tatuaje viejo se convierte en el comienzo de otro.', imagen: 'img/cover-up.webp', ancha: true }
  ],

  // Imagen que aparece al pasar el mouse por "Y mucho más..."
  mucho_mas: { imagen: 'img/y-mucho-mas.webp', ancha: true },

  // ancha: la foto es apaisada. imagenCelular (opcional): otra versión, vertical, para celulares.
  trabajos: [
    { titulo: 'Blackwork', imagen: 'img/blackwork.webp', alt: 'Tatuaje blackwork de un ave fénix en la espalda' },
    { titulo: 'Lettering', imagen: 'img/lettering.webp', ancha: true, alt: 'Tatuaje de la palabra Perspective con letras giradas' },
    { titulo: 'Tradicional', imagen: 'img/tradicional.webp', alt: 'Tatuaje de flores negras y rojas en el antebrazo' },
    { titulo: 'Cover-up', imagen: 'img/cover-up.webp', imagenCelular: 'img/cover-up-celular.webp', ancha: true, alt: 'Antes y después de un cover-up en la muñeca' }
  ]
};
