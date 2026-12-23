(function() {
  // Theme toggle (the initial theme is set inline in <head>)
  var html = document.documentElement;
  var toggle = document.getElementById('themeToggle');
  var toggleText = toggle.querySelector('.theme-toggle-text');

  function labelToggle() {
    var other = html.getAttribute('data-theme') === 'dark' ? 'claro' : 'oscuro';
    toggle.setAttribute('aria-label', 'Cambiar a modo ' + other);
    toggleText.textContent = 'Modo ' + other;
  }
  labelToggle();

  toggle.addEventListener('click', function() {
    var next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    html.classList.remove('encendido'); // the spotlight only turns on at page load
    html.setAttribute('data-theme', next);
    try { localStorage.setItem('af-theme', next); } catch (e) {}
    labelToggle();
  });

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
        if (on && typeof gsap !== 'undefined') {
          var els = panel.querySelectorAll('.reveal');
          if (els.length) gsap.fromTo(els, { opacity: 0, y: 20 }, { opacity: 1, y: 0, scale: 1, duration: 0.4, stagger: 0.06, ease: 'power2.out', overwrite: true });
        }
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

  // Videos: drop cards without a real YouTube ID; show the section only if any card is left.
  // Runs before gsap-animations.js, so GSAP never targets removed elements.
  var videos = document.getElementById('videos');
  if (videos) {
    videos.querySelectorAll('.reel-btn').forEach(function(btn) {
      if (!btn.dataset.yt || btn.dataset.yt.indexOf('REEMPLAZAR_') === 0) btn.closest('.reel').remove();
    });
    if (videos.querySelector('.reel')) videos.hidden = false;
    else videos.remove();
  }

  // Video facade: iframe created on click only
  document.querySelectorAll('.reel-btn').forEach(function(btn) {
    btn.addEventListener('click', function() {
      var id = btn.dataset.yt;
      var frame = document.createElement('iframe');
      frame.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0';
      frame.title = btn.dataset.title || 'Vídeo';
      frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      frame.allowFullscreen = true;
      frame.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0';
      btn.parentElement.style.position = 'relative';
      btn.parentElement.style.aspectRatio = '16/10';
      btn.replaceWith(frame);
    });
  });

  // Counter animation for stats
  var statNumbers = document.querySelectorAll('.stat-number[data-count]');
  var statObserver = new IntersectionObserver(function(entries) {
    entries.forEach(function(e) {
      if (e.isIntersecting) {
        var target = parseInt(e.target.dataset.count);
        var current = 0;
        var step = Math.ceil(target / 40);
        var timer = setInterval(function() {
          current += step;
          if (current >= target) { current = target; clearInterval(timer); }
          e.target.textContent = current;
        }, 30);
        statObserver.unobserve(e.target);
      }
    });
  }, { threshold: 0.5 });
  statNumbers.forEach(function(el) { statObserver.observe(el); });
})();
