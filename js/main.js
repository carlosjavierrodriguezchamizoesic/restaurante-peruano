(function () {
  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('menu');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }
  var y = document.getElementById('anio');
  if (y) y.textContent = new Date().getFullYear();

  // Formulario de reservas: abre el correo con los datos (sin backend).
  var form = document.getElementById('form-reserva');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = form.elements;
      var body = 'Nombre: ' + d.nombre.value + '\nTeléfono: ' + d.telefono.value +
        '\nFecha: ' + d.fecha.value + '\nHora: ' + d.hora.value +
        '\nPersonas: ' + d.personas.value + '\nComentarios: ' + d.comentarios.value;
      window.location.href = 'mailto:hola@ajiamarillo.com?subject=' +
        encodeURIComponent('Reserva · ' + d.fecha.value) + '&body=' + encodeURIComponent(body);
    });
  }
})();
