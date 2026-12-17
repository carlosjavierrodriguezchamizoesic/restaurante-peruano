/*
 * Gestor de consentimiento de cookies (RGPD + art. 22.2 LSSI + Guía AEPD 2023).
 * - Aceptar y Rechazar al mismo nivel; nada marcado por defecto.
 * - Nada no necesario se carga sin consentimiento: los scripts opcionales se
 *   escriben como <script type="text/plain" data-consent="analitica|marketing" data-src="...">
 *   y este archivo los activa solo si se aceptan.
 * - La elección se guarda 12 meses (máximo que recomienda la AEPD hasta volver a preguntar)
 *   y se puede cambiar en cualquier momento desde "Configurar cookies" en el pie.
 */
(function () {
  var KEY = 'aa_consent', VERSION = 1, MAX_AGE = 365 * 24 * 3600 * 1000;
  var CATS = [
    { id: 'necesarias', name: 'Necesarias', fixed: true, desc: 'Guardan tu elección sobre cookies. Siempre activas: sin ellas la web no puede recordar tu decisión.' },
    { id: 'analitica', name: 'Analítica', desc: 'Nos ayudarían a medir visitas de forma agregada. Ahora mismo no usamos ninguna.' },
    { id: 'marketing', name: 'Marketing', desc: 'Servirían para mostrar publicidad o contenido de redes sociales. Ahora mismo no usamos ninguna.' }
  ];

  function read() {
    try {
      var c = JSON.parse(localStorage.getItem(KEY));
      if (c && c.v === VERSION && Date.now() - c.t < MAX_AGE) return c;
    } catch (e) {}
    return null;
  }
  function save(choice) {
    var c = { v: VERSION, t: Date.now(), analitica: !!choice.analitica, marketing: !!choice.marketing };
    try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {}
    apply(c);
    close();
  }
  function apply(c) {
    var list = document.querySelectorAll('script[type="text/plain"][data-consent]');
    for (var i = 0; i < list.length; i++) {
      var s = list[i];
      if (!c[s.getAttribute('data-consent')]) continue;
      var n = document.createElement('script');
      if (s.getAttribute('data-src')) n.src = s.getAttribute('data-src'); else n.text = s.text;
      s.parentNode.replaceChild(n, s);
    }
    document.dispatchEvent(new CustomEvent('consentimiento', { detail: c }));
  }

  var box, lastFocus;
  function build() {
    box = document.createElement('div');
    box.className = 'ck';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'false');
    box.setAttribute('aria-labelledby', 'ck-t');
    box.setAttribute('aria-describedby', 'ck-d');
    var cats = '';
    for (var i = 0; i < CATS.length; i++) {
      var c = CATS[i];
      cats += '<div class="ck-cat"><label class="ck-sw"><input type="checkbox" id="ck-' + c.id + '"' +
        (c.fixed ? ' checked disabled' : '') + '><span>' + c.name + (c.fixed ? ' <em>(siempre activas)</em>' : '') +
        '</span></label><p>' + c.desc + '</p></div>';
    }
    box.innerHTML =
      '<h2 id="ck-t">Tu privacidad</h2>' +
      '<p id="ck-d">Usamos solo lo necesario para que la web funcione. Si en el futuro añadimos cookies de analítica o marketing, no se activarán sin tu permiso. Más información en la <a href="cookies.html">política de cookies</a>.</p>' +
      '<div class="ck-cfg" id="ck-cfg" hidden>' + cats + '</div>' +
      '<div class="ck-btns">' +
      '<button type="button" class="ck-b" data-a="rechazar">Rechazar</button>' +
      '<button type="button" class="ck-b" data-a="aceptar">Aceptar todas</button>' +
      '<button type="button" class="ck-b ck-link" data-a="config" aria-expanded="false" aria-controls="ck-cfg">Configurar</button>' +
      '<button type="button" class="ck-b" data-a="guardar" hidden>Guardar selección</button>' +
      '</div>';
    document.body.appendChild(box);
    box.addEventListener('click', function (e) {
      var a = e.target.getAttribute && e.target.getAttribute('data-a');
      if (a === 'aceptar') save({ analitica: true, marketing: true });
      else if (a === 'rechazar') save({});
      else if (a === 'guardar') save({ analitica: box.querySelector('#ck-analitica').checked, marketing: box.querySelector('#ck-marketing').checked });
      else if (a === 'config') toggleCfg(true);
    });
    box.addEventListener('keydown', function (e) { if (e.key === 'Escape') { /* Escape no equivale a aceptar */ toggleCfg(false); } });
  }
  function toggleCfg(on) {
    box.querySelector('#ck-cfg').hidden = !on;
    box.querySelector('[data-a="guardar"]').hidden = !on;
    box.querySelector('[data-a="config"]').hidden = on;
    box.querySelector('[data-a="config"]').setAttribute('aria-expanded', on ? 'true' : 'false');
    if (on) box.querySelector('#ck-analitica').focus();
  }
  function open(showCfg) {
    lastFocus = document.activeElement;
    if (!box) build();
    var c = read() || {};
    box.querySelector('#ck-analitica').checked = !!c.analitica;
    box.querySelector('#ck-marketing').checked = !!c.marketing;
    toggleCfg(!!showCfg);
    box.hidden = false;
    if (!showCfg) box.querySelector('[data-a="rechazar"]').focus();
  }
  function close() {
    if (box) box.hidden = true;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function init() {
    var c = read();
    if (c) apply(c); else open(false);
    var links = document.querySelectorAll('[data-cookies]');
    for (var i = 0; i < links.length; i++) links[i].addEventListener('click', function (e) { e.preventDefault(); open(true); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
