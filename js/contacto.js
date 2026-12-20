/* SEGUDAB — funciones de la página: Contacto (contacto.html) */

const WHATSAPP_SEGUDAB = '5491137286846';
const formContacto = document.getElementById('contact-form');
const avisoContacto = document.getElementById('aviso-contacto');

function avisar(texto, campos) {
  formContacto.querySelectorAll('.campo-error').forEach(el => el.classList.remove('campo-error'));
  if (!texto) { avisoContacto.hidden = true; return; }
  avisoContacto.textContent = texto;
  avisoContacto.hidden = false;
  campos.forEach(el => el.classList.add('campo-error'));
  campos[0].focus();
}

formContacto.addEventListener('submit', function (e) {
  e.preventDefault();
  const campos = { nombre: 'Nombre', telefono: 'Teléfono', consulta: 'Consulta' };
  const faltan = Object.keys(campos).map(id => document.getElementById(id)).filter(el => !el.value.trim());
  if (faltan.length) {
    avisar('Completá ' + faltan.map(el => campos[el.id].toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' y $1') + ' para enviar tu consulta.', faltan);
    return;
  }
  avisar('');

  const nombre = document.getElementById('nombre').value.trim();
  const telefono = document.getElementById('telefono').value.trim();
  const email = document.getElementById('email').value.trim();
  const consulta = document.getElementById('consulta').value.trim();

  const texto =
    'Hola Segudab, quiero hacer una consulta:\n\n' +
    'Nombre: ' + nombre + '\n' +
    'Teléfono: ' + telefono + '\n' +
    (email ? 'Email: ' + email + '\n' : '') +
    '\nMensaje:\n' + consulta;

  window.open('https://wa.me/' + WHATSAPP_SEGUDAB + '?text=' + encodeURIComponent(texto), '_blank', 'noopener');
});

formContacto.querySelectorAll('input, textarea').forEach(el => {
  el.addEventListener('input', () => el.classList.remove('campo-error'));
});
