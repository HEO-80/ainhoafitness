// Movimiento ligado al scroll en tres momentos: competición, frase y método.
// Es un añadido: sin GSAP o con prefers-reduced-motion, la página se ve completa y quieta.
(function() {
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  var SCRUB = 0.4;

  gsap.matchMedia().add({
    movimiento: '(prefers-reduced-motion: no-preference)',
    ancho: '(min-width: 901px)'
  }, function(ctx) {
    if (!ctx.conditions.movimiento) return;
    var ancho = ctx.conditions.ancho;

    // Competición: la foto se acerca y el título entra desde la izquierda
    gsap.fromTo('.comp-foto img', { scale: 1 }, {
      scale: 1.12, ease: 'none',
      scrollTrigger: { trigger: '.comp', start: 'top bottom', end: 'bottom top', scrub: SCRUB }
    });
    gsap.fromTo('.comp-title', { xPercent: -70 }, {
      xPercent: 0, ease: 'power1.out',
      scrollTrigger: { trigger: '.comp-inner', start: function() { return 'top+=' + document.querySelector('.comp-title').offsetTop + ' bottom'; }, end: '+=' + (ancho ? 260 : 220), scrub: SCRUB, invalidateOnRefresh: true }
    });

    // Frase: las palabras se iluminan una a una
    var frase = document.querySelector('.filo-frase');
    var texto = frase.textContent;
    frase.innerHTML = texto.split(' ').map(function(p) { return '<span>' + p + '</span>'; }).join(' ');
    gsap.set(frase.children, { opacity: 0.14 });
    gsap.set('.filo .luz', { opacity: 0.2 });
    gsap.timeline({ scrollTrigger: { trigger: frase, start: 'top 78%', end: 'center 55%', scrub: SCRUB } })
      .to(frase.children, { opacity: 1, duration: 1, stagger: 0.8, ease: 'none' }, 0)
      .to('.filo .luz', { opacity: 1, duration: 4.2, ease: 'none' }, 0);

    // Método: la línea se dibuja y cada punto se enciende al llegar a su paso
    var linea = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: '.pasos', start: ancho ? 'top 95%' : 'top 75%', end: ancho ? 'top 55%' : 'bottom 65%', scrub: SCRUB }
    });
    gsap.utils.toArray('.pasos li').forEach(function(li, i) {
      var punto = li.querySelector('.paso-punto');
      var tramo = li.querySelector('.paso-linea');
      gsap.set(punto, { opacity: 0, scale: 0.3 });
      gsap.set(tramo, ancho ? { scaleX: 0 } : { scaleY: 0 });
      linea.to(punto, { opacity: 1, scale: 1, duration: 0.2 }, i)
        .to(tramo, { scaleX: 1, scaleY: 1, duration: 1 }, i);
    });

    return function() { frase.textContent = texto; };
  });

  // Las fuentes y el cambio de tema mueven la página: se recalculan las posiciones
  if (document.fonts) document.fonts.ready.then(function() { ScrollTrigger.refresh(); });
  new MutationObserver(function() { ScrollTrigger.refresh(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
})();
