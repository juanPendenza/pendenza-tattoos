// Valida el formulario y abre WhatsApp con el mensaje escrito (número en contenido.js)
import { CONTENIDO } from './contenido.js';
import { $ } from './util.js';

// Todos los campos son obligatorios: este es el aviso de cada uno si queda vacío
const AVISOS = {
  nombre: 'Escribí tu nombre.',
  apellido: 'Escribí tu apellido.',
  zona: 'Escribí la zona del cuerpo.',
  idea: 'Contame tu idea.',
};

export function iniciarFormulario() {
  const form = $('form'), nota = $('.nota');
  const campos = Object.keys(AVISOS).map((n) => form.elements[n]);
  // al completar un campo marcado en rojo, se le quita la marca
  form.addEventListener('input', (e) => { if (e.target.value.trim()) e.target.removeAttribute('aria-invalid'); });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const vacios = campos.filter((c) => !c.value.trim());
    for (const c of campos) c.setAttribute('aria-invalid', vacios.includes(c));
    if (vacios.length) {
      nota.textContent = vacios.length > 1 ? 'Completá todos los campos.' : AVISOS[vacios[0].name];
      vacios[0].focus();
      return;
    }
    if (!CONTENIDO.whatsapp) {
      nota.textContent = 'Modo demostración: falta configurar WhatsApp. No se envió nada.';
      return;
    }
    const [nombre, apellido, zona, idea] = campos.map((c) => c.value.trim());
    const txt = `Hola, vengo desde tu página de tatuajes.\nNombre: ${nombre}\nApellido: ${apellido}\nZona del cuerpo: ${zona}\nMensaje: ${idea}`;
    window.open(`https://wa.me/${CONTENIDO.whatsapp}?text=${encodeURIComponent(txt)}`, '_blank', 'noopener');
    nota.textContent = 'Abrimos WhatsApp con tu mensaje listo para enviar.';
  });
}
