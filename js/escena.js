// Movimiento de la página. Es un añadido: sin GSAP o con prefers-reduced-motion,
// todo se ve completo y quieto. La portada no se anima aquí.
(function() {
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  var SCRUB = 0.4;
  var LLEGADA = 88; // % de la pantalla: la entrada empieza con el elemento ya dentro
  var PREVIA = 150; // px antes de asomar en los que se prepara. Hasta entonces todo está a la vista (y con contraste)
  var ENTRADA = { opacity: 0.25, y: 50 }; // nunca desde 0, para que no haya huecos
  var pendientes = new Set(); // elementos que aún no han terminado de entrar
  var vistos = new Set(); // cada elemento entra una sola vez
  var unir = null;
  var lineaMetodo = null;

  function todos(sel) { return gsap.utils.toArray(sel); }

  // Al llegar un elemento a la pantalla pasa de `desde` a su sitio.
  // Los que llegan a la vez lo hacen en cascada.
  function entrada(elementos, desde, cascada) {
    elementos = elementos.filter(function(el) {
      var caja = el.getBoundingClientRect();
      // Fuera los ya vistos, los de pestañas ocultas y los que ya están en pantalla
      return !vistos.has(el) && caja.width && caja.top - (gsap.getProperty(el, 'y') || 0) > window.innerHeight * LLEGADA / 100;
    });
    if (!elementos.length) return;
    elementos.forEach(function(el) {
      pendientes.add(el);
      ScrollTrigger.create({
        trigger: el, start: 'top bottom+=' + PREVIA, once: true,
        onEnter: function() { if (pendientes.has(el) && !vistos.has(el)) gsap.set(el, desde); }
      });
    });
    ScrollTrigger.batch(elementos, {
      // Se descuenta el desplazamiento inicial: cuenta el sitio real del elemento
      start: function(st) { return 'top-=' + gsap.getProperty(st.trigger, 'y') + ' ' + LLEGADA + '%'; },
      once: true,
      onEnter: function(grupo) {
        grupo = grupo.filter(function(el) { return pendientes.has(el) && !vistos.has(el); });
        if (!grupo.length) return;
        grupo.forEach(function(el) { vistos.add(el); });
        gsap.to(grupo, {
          opacity: 1, y: 0, scale: 1, duration: 0.8, stagger: cascada || 0, ease: 'power2.out',
          clearProps: 'transform,opacity' // deja libres los efectos de :hover
        });
      }
    });
  }

  // Al saltar desde un enlace, todo aparece ya colocado
  function colocar() {
    var elementos = Array.from(pendientes);
    gsap.killTweensOf(elementos);
    gsap.set(elementos, { clearProps: 'transform,opacity' });
    elementos.forEach(function(el) { vistos.add(el); });
    pendientes.clear();
    vistos.add(document.querySelector('.sobre-title'));
    if (unir) unir();
    if (lineaMetodo) {
      lineaMetodo.scrollTrigger.kill();
      lineaMetodo.progress(1);
      lineaMetodo = null;
    }
  }

  function capa(clase, padre) {
    var el = document.createElement('div');
    el.className = clase;
    el.setAttribute('aria-hidden', 'true');
    padre.appendChild(el);
    return el;
  }

  // Separa en letras; al terminar se recupera el título original
  function letras(titulo) {
    var original = titulo.innerHTML;
    titulo.setAttribute('aria-label', titulo.textContent);
    (function separar(nodo) {
      Array.from(nodo.childNodes).forEach(function(n) {
        if (n.nodeType !== 3) return separar(n);
        var trozo = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(function(palabra) {
          if (!palabra.trim()) return trozo.append(palabra);
          var p = document.createElement('span');
          p.className = 'palabra';
          Array.from(palabra).forEach(function(l) {
            var s = document.createElement('span');
            s.className = 'letra';
            s.setAttribute('aria-hidden', 'true');
            s.textContent = l;
            p.append(s);
          });
          trozo.append(p);
        });
        n.replaceWith(trozo);
      });
    })(titulo);
    return function() { titulo.innerHTML = original; titulo.removeAttribute('aria-label'); };
  }

  gsap.matchMedia().add({
    movimiento: '(prefers-reduced-motion: no-preference)',
    ancho: '(min-width: 901px)'
  }, function(ctx) {
    if (!ctx.conditions.movimiento) return;
    var ancho = ctx.conditions.ancho;
    var creados = [];

    // ── Entradas ──
    var hola = document.querySelector('.sobre-title');
    if (!vistos.has(hola) && hola.getBoundingClientRect().top > window.innerHeight * LLEGADA / 100) {
      var titulo = null;
      ScrollTrigger.create({ trigger: hola, start: 'top bottom+=' + PREVIA, once: true, onEnter: function() {
        if (vistos.has(hola)) return;
        var juntar = letras(hola);
        titulo = gsap.from(hola.querySelectorAll('.letra'), {
          opacity: 0.25, y: 50, rotateX: -45, duration: 0.5, stagger: { amount: 0.3 }, ease: 'back.out(1.7)', paused: true,
          onComplete: function() { if (unir) unir(); }
        });
        unir = function() { unir = null; vistos.add(hola); titulo.kill(); juntar(); };
      } });
      ScrollTrigger.create({ trigger: hola, start: 'top ' + LLEGADA + '%', once: true, onEnter: function() { if (titulo) titulo.play(); } });
    }

    entrada(todos('.sec-title:not(.sobre-title), .comp-title, .sobre-texto p, .comp-texto, .sec-desc, .videos-nota, .tabs, .planes-grupo, .tienda-note, .recs-nota, .contacto-datos > div, .contacto-form'), ENTRADA);
    ['.fila', '.plan-card', '.reel', '.recs li'].forEach(function(sel) { entrada(todos(sel), ENTRADA, 0.12); });
    entrada(todos('.sobre-foto img, .comp-foto img'), { scale: 1.08 });

    // ── Luz que acompaña al scroll ──
    todos('#servicios, #tienda, #contacto').forEach(function(sec) {
      var foco = capa('foco', sec.querySelector('.luz'));
      creados.push(foco);
      gsap.set(foco, { xPercent: -50, yPercent: -50 });
      gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: SCRUB, invalidateOnRefresh: true } })
        .fromTo(foco, { y: 0 }, { y: function() { return sec.offsetHeight; }, duration: 1 }, 0)
        .fromTo(foco, { opacity: 0 }, { opacity: 1, duration: 0.25 }, 0)
        .to(foco, { opacity: 0, duration: 0.25 }, 0.75);
    });

    todos('#sobre, #competicion, #servicios, #metodo, #videos, #tienda, #recomendados, #contacto').forEach(function(sec) {
      var borde = capa('borde', sec);
      borde.style.top = -sec.clientTop + 'px';
      creados.push(borde);
      gsap.fromTo(borde, { opacity: 0, scaleX: 0.3 }, {
        opacity: 1, scaleX: 1, ease: 'none',
        scrollTrigger: { trigger: sec, start: 'top 95%', end: 'top 50%', scrub: SCRUB }
      });
    });

    // ── Frase: las palabras se iluminan una a una ──
    var frase = document.querySelector('.filo-frase');
    var texto = frase.textContent;
    frase.innerHTML = texto.split(' ').map(function(p) { return '<span>' + p + '</span>'; }).join(' ');
    gsap.set(frase.children, { opacity: 0.14 });
    gsap.set('.filo .luz', { opacity: 0.2 });
    // Fuera de pantalla la frase está encendida del todo (ver .filo-frase en el CSS)
    ScrollTrigger.create({ trigger: frase, start: 'top bottom+=' + PREVIA, end: 'bottom top-=' + PREVIA, toggleClass: 'en-escena' });
    gsap.timeline({ scrollTrigger: { trigger: frase, start: 'top 78%', end: 'center 55%', scrub: SCRUB } })
      .to(frase.children, { opacity: 1, duration: 1, stagger: 0.8, ease: 'none' }, 0)
      .to('.filo .luz', { opacity: 1, duration: 4.2, ease: 'none' }, 0);

    // ── Método: la línea se dibuja y cada punto se enciende al llegar a su paso ──
    var linea = lineaMetodo = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: '.pasos', start: ancho ? 'top 95%' : 'top 75%', end: ancho ? 'top 55%' : 'bottom 65%', scrub: SCRUB }
    });
    todos('.pasos li').forEach(function(li, i) {
      var punto = li.querySelector('.paso-punto');
      var tramo = li.querySelector('.paso-linea');
      gsap.set(punto, { opacity: 0, scale: 0.3 });
      gsap.set(tramo, ancho ? { scaleX: 0 } : { scaleY: 0 });
      linea.to(punto, { opacity: 1, scale: 1, duration: 0.2 }, i)
        .to(tramo, { scaleX: 1, scaleY: 1, duration: 1 }, i);
    });

    return function() {
      // Lo que ya ha entrado se queda en su sitio; lo demás se vuelve a preparar
      gsap.killTweensOf(Array.from(pendientes));
      gsap.set(Array.from(pendientes), { clearProps: 'transform,opacity' });
      pendientes.clear();
      if (unir) unir();
      frase.textContent = texto;
      frase.classList.remove('en-escena');
      creados.forEach(function(el) { el.remove(); });
      lineaMetodo = null;
    };
  });

  document.addEventListener('click', function(e) {
    if (e.target.closest('a[href^="#"]')) colocar();
    // Cambiar de pestaña cambia la altura de la página
    else if (e.target.closest('.tab')) ScrollTrigger.refresh();
  });
  window.addEventListener('beforeprint', colocar);
  if (location.hash.length > 1) colocar();

  // Las fuentes y el cambio de tema mueven la página: se recalculan las posiciones
  if (document.fonts) document.fonts.ready.then(function() { ScrollTrigger.refresh(); });
  new MutationObserver(function() { ScrollTrigger.refresh(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
})();
