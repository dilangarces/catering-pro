(function () {
  var root = document.documentElement;
  var all = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  // Idioma: el inicial lo decide el script del encabezado de cada página.
  function setLang(l, save) {
    root.className = 'cp-' + l;
    root.lang = l;
    all('[data-attr]').forEach(function (el) { el.setAttribute(el.dataset.attr, el.dataset[l]); });
    all('.cp-lang').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lang === l)); });
    document.title = document.body.dataset[l === 'en' ? 'titleEn' : 'titleEs'];
    if (save) { try { localStorage.setItem('cateringpro-idioma', l); } catch (e) {} }
  }
  setLang(root.className === 'cp-en' ? 'en' : 'es', false);
  all('.cp-lang').forEach(function (b) { b.addEventListener('click', function () { setLang(b.dataset.lang, true); }); });

  // Menú del celular
  var menu = document.getElementById('menu'), toggle = document.getElementById('abrir-menu');
  toggle.addEventListener('click', function () {
    menu.hidden = !menu.hidden;
    toggle.setAttribute('aria-expanded', String(!menu.hidden));
  });

  // Botones de una sola opción: categorías de Gastronomía y tipo de evento
  function choose(sel, then) {
    var bs = all(sel);
    bs.forEach(function (b) {
      b.addEventListener('click', function () {
        bs.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        if (then) then(b.dataset.value);
      });
    });
  }
  choose('.cp-cat', function (v) { all('[data-cat]').forEach(function (f) { f.hidden = v !== 'Todo' && f.dataset.cat !== v; }); });
  choose('.cp-tipo');

  // Contacto: la solicitud se envía por correo o se abre en WhatsApp con los datos ya escritos.
  var form = document.querySelector('form');
  if (!form) return;
  var campo = function (n) { return form.elements[n].value.trim(); };
  var tipo = function () { return form.querySelector('.cp-tipo[aria-pressed=true]'); };
  var boton = form.querySelector('button[type=submit]');
  var avisar = function (cual) { all('[data-aviso]').forEach(function (a) { a.hidden = a.dataset.aviso !== cual; }); };
  var hoy = new Date();
  form.elements.fecha.min = new Date(hoy - hoy.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (boton.disabled) return;
    boton.disabled = true;
    avisar('enviando');
    var datos = { tipo: tipo().dataset.value, idioma: root.lang, acepta: form.elements.datos.checked };
    ['fecha', 'invitados', 'ciudad', 'nombre', 'whatsapp', 'mensaje', 'empresa_web'].forEach(function (n) { datos[n] = campo(n); });
    fetch('/api/solicitud', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos) })
      .then(function (r) { if (!r.ok) throw new Error(r.status); form.reset(); avisar('listo'); })
      .catch(function () { avisar('error'); })
      .then(function () { boton.disabled = false; });
  });

  document.getElementById('por-whatsapp').addEventListener('click', function () {
    var en = root.lang === 'en';
    var lineas = [en ? 'Hello, I would like a catering proposal.' : 'Hola, quiero pedir una propuesta de catering.', ''];
    var sumar = function (es, ingles, v) { if (v) lineas.push((en ? ingles : es) + ': ' + v); };
    sumar('Tipo de evento', 'Type of event', tipo().querySelector(en ? '.l-en' : '.l-es').textContent);
    sumar('Fecha', 'Date', campo('fecha'));
    sumar('Invitados', 'Guests', campo('invitados'));
    sumar('Ciudad o municipio', 'City or town', campo('ciudad'));
    sumar('Nombre', 'Name', campo('nombre'));
    sumar('Mensaje', 'Message', campo('mensaje'));
    this.href = 'https://wa.me/573006261090?text=' + encodeURIComponent(lineas.join('\n'));
  });
})();
