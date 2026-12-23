(function() {
  // Theme toggle (the initial theme is set inline in <head>)
  var html = document.documentElement;
  var toggle = document.getElementById('themeToggle');

  function labelToggle() {
    var other = html.getAttribute('data-theme') === 'dark' ? 'claro' : 'oscuro';
    toggle.setAttribute('aria-label', 'Cambiar a modo ' + other);
  }
  labelToggle();

  toggle.addEventListener('click', function() {
    var next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    html.classList.remove('encendido'); // the spotlight only turns on at page load
    html.setAttribute('data-theme', next);
    try { localStorage.setItem('af-theme', next); } catch (e) {}
    labelToggle();
    toggle.classList.add('girando');
  });
  toggle.addEventListener('animationend', function() { toggle.classList.remove('girando'); });

  // Burger menu
  var burger = document.getElementById('burger');
  var headerNav = document.getElementById('headerNav');
  function setMenu(open) {
    headerNav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  burger.addEventListener('click', function() { setMenu(!headerNav.classList.contains('open')); });
  headerNav.querySelectorAll('a').forEach(function(a) {
    a.addEventListener('click', function() { setMenu(false); });
  });
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && headerNav.classList.contains('open')) { setMenu(false); burger.focus(); }
  });

  // Contact form: opens WhatsApp with the message already written
  document.getElementById('contactForm').addEventListener('submit', function(e) {
    e.preventDefault();
    var f = this.elements;
    var servicio = f.servicio.value ? f.servicio.options[f.servicio.selectedIndex].text : 'Sin especificar';
    var texto = [
      'Hola Ainhoa, vengo de la web.',
      '',
      'Nombre: ' + f.nombre.value.trim(),
      'Email: ' + f.email.value.trim(),
      'Servicio: ' + servicio,
      'Mensaje: ' + f.mensaje.value.trim()
    ].join('\n');
    var url = 'https://wa.me/34626582377?text=' + encodeURIComponent(texto);
    var win = window.open(url, '_blank');
    if (win) win.opener = null;
    else window.location.href = url; // popup blocked
  });

  // IMC calculator (live)
  function calcIMC() {
    var pesoEl = document.getElementById('imcPeso');
    var altEl = document.getElementById('imcAltura');
    var val = document.getElementById('imcVal');
    var cat = document.getElementById('imcCat');
    if (!pesoEl || !altEl || !val || !cat) return;
    var kg = parseFloat(pesoEl.value.replace(',', '.'));
    var cm = parseFloat(altEl.value.replace(',', '.'));
    if (!(kg > 0) || !(cm > 0)) {
      val.textContent = '—';
      cat.textContent = 'Introduce tus datos';
      return;
    }
    var imc = kg / Math.pow(cm / 100, 2);
    var c;
    if (imc < 18.5) c = 'Bajo peso';
    else if (imc < 25) c = 'Peso normal';
    else if (imc < 30) c = 'Sobrepeso';
    else c = 'Obesidad';
    val.textContent = imc.toFixed(1).replace('.', ',');
    cat.textContent = c;
  }
  var imcPesoEl = document.getElementById('imcPeso');
  var imcAltEl = document.getElementById('imcAltura');
  if (imcPesoEl) imcPesoEl.addEventListener('input', calcIMC);
  if (imcAltEl) imcAltEl.addEventListener('input', calcIMC);

  // Accessible tabs (tienda and extras)
  document.querySelectorAll('[role="tablist"]').forEach(function(list) {
    var tabs = Array.from(list.querySelectorAll('[role="tab"]'));
    var select = function(tab) {
      tabs.forEach(function(t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute('aria-controls'));
        panel.hidden = !on;
      });
    };
    list.addEventListener('click', function(e) {
      var t = e.target.closest('[role="tab"]');
      if (t) select(t);
    });
    list.addEventListener('keydown', function(e) {
      var i = tabs.indexOf(document.activeElement);
      if (i < 0) return;
      var next = null;
      if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
      else if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
      else if (e.key === 'Home') next = tabs[0];
      else if (e.key === 'End') next = tabs[tabs.length - 1];
      if (next) { e.preventDefault(); next.focus(); select(next); }
    });
  });

  // Videos: nothing is loaded until the button is pressed.
  // A real YouTube ID in data-yt wins over the sample clip in data-video.
  var reelBtns = document.querySelectorAll('.reel-btn');
  var samples = 0;
  reelBtns.forEach(function(btn) {
    var yt = btn.dataset.yt && btn.dataset.yt.indexOf('REEMPLAZAR_') !== 0 ? btn.dataset.yt : '';
    if (yt) {
      var img = btn.querySelector('img');
      img.src = 'https://i.ytimg.com/vi/' + encodeURIComponent(yt) + '/hqdefault.jpg';
      img.alt = '';
      btn.querySelector('.reel-dur').remove(); // it is the length of the sample clip
    } else {
      samples++;
    }
    btn.addEventListener('click', function() {
      var player;
      if (yt) {
        player = document.createElement('iframe');
        player.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(yt) + '?autoplay=1&rel=0';
        player.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
        player.allowFullscreen = true;
        player.title = btn.dataset.title;
      } else {
        player = document.createElement('video');
        player.muted = player.loop = player.controls = player.playsInline = true;
        player.setAttribute('playsinline', '');
        player.setAttribute('aria-label', btn.dataset.title);
        player.poster = btn.querySelector('img').src;
        player.src = btn.dataset.video;
        player.addEventListener('play', function() {
          document.querySelectorAll('.reel-marco video').forEach(function(v) { if (v !== player) v.pause(); });
        });
      }
      btn.replaceWith(player);
      player.focus();
      if (!yt) player.play().catch(function() {}); // if blocked, the controls are there
    });
  });
  if (reelBtns.length && !samples) document.getElementById('videosNota').remove();
})();
