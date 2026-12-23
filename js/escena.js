// Movimiento de la página. Es un añadido: sin GSAP o con prefers-reduced-motion,
// todo se ve completo y quieto. La portada no se anima aquí.
(function() {
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  var SCRUB = 0.4;
  var ADELANTO = 100; // las entradas empiezan 100 px antes de que el elemento asome
  var entradas = [];
  var lineaMetodo = null;

  function todos(sel) { return gsap.utils.toArray(sel); }

  // Entrada única (0,6 s como mucho). Lo que ya está en pantalla o por encima no se anima.
  function entrada(disparador, elementos, desde) {
    if (disparador.getBoundingClientRect().top < window.innerHeight) return;
    desde.paused = true;
    desde.clearProps = 'transform,opacity'; // deja libres los efectos de :hover
    var tween = gsap.from(elementos, desde);
    entradas.push(tween);
    ScrollTrigger.create({
      trigger: disparador, start: 'top bottom+=' + ADELANTO, once: true,
      // cuanto más rápido se baja, más corta es la entrada: así no se ven huecos
      onEnter: function(st) { tween.timeScale(gsap.utils.clamp(1, 5, Math.abs(st.getVelocity()) / 300)).play(); }
    });
    return tween;
  }

  // Al saltar desde un enlace, todo aparece ya colocado
  function colocar() {
    entradas.forEach(function(t) { t.progress(1); });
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
    entradas = [];

    // ── Entradas ──
    var hola = document.querySelector('.sobre-title');
    var unir = letras(hola);
    if (!entrada(hola, hola.querySelectorAll('.letra'), {
      opacity: 0, y: 40, rotateX: -90, duration: 0.35, stagger: { amount: 0.25 }, ease: 'back.out(1.7)', onComplete: unir
    })) unir();

    todos('.sec-title:not(.sobre-title), .comp-title').forEach(function(t) {
      entrada(t, t, { opacity: 0, y: 30, duration: 0.6, ease: 'power3.out' });
    });

    // Cascada por filas, para que en móvil cada tarjeta entre a su tiempo
    ['.planes', '.reels', '.recs'].forEach(function(sel) {
      todos(sel).forEach(function(grupo) {
        var filas = {};
        Array.from(grupo.children).forEach(function(c) { (filas[c.offsetTop] = filas[c.offsetTop] || []).push(c); });
        Object.keys(filas).forEach(function(y) {
          entrada(filas[y][0], filas[y], { opacity: 0, y: 40, scale: 0.95, duration: 0.4, stagger: { amount: 0.2 }, ease: 'back.out(1.4)' });
        });
      });
    });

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

    // ── Competición: la foto se acerca despacio ──
    gsap.fromTo('.comp-foto img', { scale: 1 }, {
      scale: 1.12, ease: 'none',
      scrollTrigger: { trigger: '.comp', start: 'top bottom', end: 'bottom top', scrub: SCRUB }
    });

    // ── Frase: las palabras se iluminan una a una ──
    var frase = document.querySelector('.filo-frase');
    var texto = frase.textContent;
    frase.innerHTML = texto.split(' ').map(function(p) { return '<span>' + p + '</span>'; }).join(' ');
    gsap.set(frase.children, { opacity: 0.14 });
    gsap.set('.filo .luz', { opacity: 0.2 });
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
      unir();
      frase.textContent = texto;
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
