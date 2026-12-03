// Animações da página com GSAP. Se o GSAP não carregar, a página continua funcionando sem animação.
(function () {
  var toggle = document.querySelector('.card__toggle');
  var panel = document.getElementById('proc-list');
  var hasGsap = typeof window.gsap !== 'undefined';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Acordeão de procedimentos
  toggle.addEventListener('click', function () {
    var open = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!open));

    if (!hasGsap || reduce) {
      panel.hidden = open;
      return;
    }
    gsap.killTweensOf(panel);
    if (open) {
      gsap.to(panel, {
        height: 0, duration: 0.3, ease: 'power2.in',
        onComplete: function () { panel.hidden = true; }
      });
    } else {
      panel.hidden = false;
      gsap.fromTo(panel, { height: 0 }, { height: 'auto', duration: 0.4, ease: 'power3.out' });
      gsap.from(panel.querySelectorAll('li'), {
        y: 8, autoAlpha: 0, duration: 0.3, stagger: 0.035, ease: 'power2.out', delay: 0.05
      });
    }
  });

  if (!hasGsap) return;

  var mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', function () {
    var tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.from('.watermark', { autoAlpha: 0, scale: 0.9, duration: 1.2 }, 0)
      .from('.stripes--tl i', { xPercent: -140, duration: 0.7, stagger: 0.08 }, 0.1)
      .from('[data-anim="brand"]', { y: -16, autoAlpha: 0, duration: 0.7 }, 0.15)
      .from('[data-anim="photo"]', { y: 60, autoAlpha: 0, duration: 0.9 }, 0.25)
      .from('[data-anim="badge"]', { scale: 0.4, rotation: -90, autoAlpha: 0, duration: 0.9, ease: 'back.out(1.6)' }, 0.6)
      .from('[data-anim="intro"] > *', { y: 14, autoAlpha: 0, duration: 0.55, stagger: 0.07 }, 0.5)
      .from('[data-anim="card"]', { y: 22, autoAlpha: 0, duration: 0.55, stagger: 0.08 }, 0.7)
      .from('[data-anim="footer"]', { autoAlpha: 0, duration: 0.6 }, 1.1);

    // Brilho suave no botão principal, a cada poucos segundos
    gsap.to('.card--primary .card__icon', {
      scale: 1.08, duration: 0.6, ease: 'sine.inOut', yoyo: true, repeat: -1, repeatDelay: 2.4, delay: 2
    });

    // Leve parallax da foto ao rolar
    var photo = document.querySelector('.hero__photo');
    var onScroll = function () {
      var y = Math.min(window.scrollY, 400);
      gsap.to(photo, { y: y * 0.15, duration: 0.3, overwrite: 'auto' });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return function () { window.removeEventListener('scroll', onScroll); };
  });
})();
