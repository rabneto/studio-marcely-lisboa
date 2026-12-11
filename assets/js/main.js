(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------- Básico (funciona sem bibliotecas) ---------- */
  $('#year').textContent = new Date().getFullYear();

  const header = $('.site-header');
  const toggle = $('.menu-toggle');
  const nav = $('.nav-links');
  const setMenu = (open) => {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Fechar' : 'Menu';
  };
  toggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });

  const hero = $('.hero');
  const onScrollHeader = () => header.classList.toggle('solid', window.scrollY > hero.offsetHeight - 120);
  window.addEventListener('scroll', onScrollHeader, { passive: true });
  onScrollHeader();

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !window.gsap || !window.ScrollTrigger) return;

  /* ---------- Rolagem suave + GSAP ---------- */
  gsap.registerPlugin(ScrollTrigger);
  const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const target = $(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    lenis.scrollTo(target, { duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4) });
  }));

  /* Palavras: cada uma vira um <span> para acender no scroll */
  $$('[data-split]').forEach((el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', el.textContent.trim());
    el.innerHTML = words.map((w) => `<span class="w" aria-hidden="true">${w} </span>`).join('');
  });
  const lightWords = (el, scrollTrigger) =>
    gsap.fromTo($$('.w', el), { opacity: .16 }, { opacity: 1, ease: 'none', stagger: .1, scrollTrigger });

  /* Abertura */
  gsap.timeline({ defaults: { ease: 'expo.out' } })
    .from('.hero .eyebrow', { autoAlpha: 0, y: 14, duration: 1 }, .1)
    .from('.hero .line > span', { yPercent: 115, duration: 1.5, stagger: .13 }, .2)
    .from('.hero-lead, .hero-actions, .hero-note', { autoAlpha: 0, y: 24, duration: 1.2, stagger: .12 }, .8);

  gsap.to('.hero-media', { yPercent: 7, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
  gsap.fromTo('.hero-media img', { scale: 1.12 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero-content', { y: -70, autoAlpha: 0, ease: 'none', scrollTrigger: { trigger: hero, start: '35% top', end: 'bottom 20%', scrub: true } });

  /* Galeria: revelação em máscara + paralaxe interna */
  $$('.g').forEach((g, i) => {
    gsap.fromTo(g, { clipPath: 'inset(100% 0% 0% 0%)' },
      { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.out', delay: (i % 2) * .08,
        scrollTrigger: { trigger: g, start: 'top 88%', toggleActions: 'play none none none' } });
    gsap.fromTo($('img', g), { yPercent: -9, scale: 1.2 }, { yPercent: 9, scale: 1.2, ease: 'none',
      scrollTrigger: { trigger: g, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  gsap.from('.space-top > *', { autoAlpha: 0, y: 40, duration: 1.2, ease: 'expo.out', stagger: .15,
    scrollTrigger: { trigger: '.space-top', start: 'top 85%' } });

  /* Fechamento */
  gsap.fromTo('.contact-image', { clipPath: 'inset(0% 0% 100% 0%)' },
    { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '.contact-image', start: 'top 80%' } });
  gsap.fromTo('.contact-image img', { yPercent: -8, scale: 1.2 }, { yPercent: 8, scale: 1.2, ease: 'none',
    scrollTrigger: { trigger: '.contact-image', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from('.contact-copy > *', { autoAlpha: 0, y: 36, duration: 1.1, ease: 'expo.out', stagger: .1,
    scrollTrigger: { trigger: '.contact-copy', start: 'top 80%' } });

  /* Item ativo no menu */
  ['sobre', 'metodo', 'principios', 'espaco', 'contato'].forEach((id) => {
    const link = $(`.nav-links a[href="#${id}"]`);
    ScrollTrigger.create({ trigger: `#${id}`, start: 'top 55%', end: 'bottom 55%',
      onToggle: (s) => link.classList.toggle('active', s.isActive) });
  });

  const mm = gsap.matchMedia();

  /* ---------- Desktop: cenas fixas ---------- */
  mm.add('(min-width: 901px)', () => {
    document.documentElement.classList.add('fx');

    // Manifesto: texto acende palavra a palavra enquanto a cena fica parada
    lightWords($('.manifesto-text'), { trigger: '.manifesto', start: 'top top', end: '+=140%', scrub: .6, pin: true });

    // Método: três capítulos, uma única cena
    const chapters = $$('.chapter'), frames = $$('.frame'), dots = $$('.method-dots i');
    gsap.set(chapters.slice(1), { autoAlpha: 0, y: 36 });
    gsap.set(frames.slice(1), { clipPath: 'inset(100% 0% 0% 0%)' });
    gsap.set($$('img', $('.method-frames')).slice(1), { scale: 1.25 });
    dots[0].classList.add('on');
    const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' }, scrollTrigger: {
      trigger: '.method-stage', start: 'top top', end: '+=330%', pin: true, scrub: .8,
      onUpdate: (self) => {
        const i = self.progress < .36 ? 0 : self.progress < .72 ? 1 : 2;
        dots.forEach((d, k) => d.classList.toggle('on', k === i));
      } } });
    [1, 2].forEach((n, k) => {
      const at = 1 + k * 1.5;
      tl.to(chapters[n - 1], { autoAlpha: 0, y: -36, duration: .6 }, at)
        .to(frames[n], { clipPath: 'inset(0% 0% 0% 0%)', duration: 1 }, at)
        .to($('img', frames[n]), { scale: 1, duration: 1.2 }, at)
        .to(chapters[n], { autoAlpha: 1, y: 0, duration: .7 }, at + .4);
    });
    tl.to({}, { duration: .6 });

    // Princípios: travessia horizontal
    const track = $('.principles-track');
    const dist = () => Math.max(0, track.scrollWidth - window.innerWidth + 56);
    const travel = gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: {
      trigger: '.principles-stage', start: 'top top', end: () => '+=' + dist() * 1.15, pin: true, scrub: .8, invalidateOnRefresh: true,
      onUpdate: (s) => gsap.set('.pprogress i', { scaleX: s.progress }) } });
    $$('.pcard').forEach((card) => {
      gsap.fromTo($('img', card), { xPercent: -6 }, { xPercent: 6, ease: 'none', scrollTrigger: {
        trigger: card, containerAnimation: travel, start: 'left right', end: 'right left', scrub: true } });
      gsap.from(card, { clipPath: 'inset(0% 0% 0% 100%)', ease: 'none', scrollTrigger: {
        trigger: card, containerAnimation: travel, start: 'left 98%', end: 'left 70%', scrub: true } });
    });

    // Frase: o momento central
    lightWords($('.quote blockquote'), { trigger: '.quote', start: 'top top', end: '+=150%', scrub: .6, pin: true });
    gsap.fromTo('.quote-media img', { scale: 1.35 }, { scale: 1, ease: 'none',
      scrollTrigger: { trigger: '.quote', start: 'top bottom', end: '+=250%', scrub: true } });
    gsap.from('.quote-by', { autoAlpha: 0, y: 20, scrollTrigger: { trigger: '.quote', start: 'top top', end: '+=150%', scrub: true } });

    // Assinatura: respiração conduzida pela rolagem
    const breath = $('.breath'), dot = $('i', breath), label = $('span', breath);
    let last = '';
    const CYCLE = 1300;
    const upd = () => {
      const y = window.scrollY, c = (y % CYCLE) / CYCLE;
      const k = c < .5 ? c * 2 : 2 - c * 2;
      const e = .5 - Math.cos(k * Math.PI) / 2;
      dot.style.transform = `scale(${(.6 + .75 * e).toFixed(3)})`;
      const word = c < .5 ? 'Inspire' : 'Expire';
      if (word !== last) { label.textContent = word; last = word; }
      breath.classList.toggle('on', y > 300 && y < document.documentElement.scrollHeight - innerHeight - 500);
    };
    lenis.on('scroll', upd); upd();

    return () => {
      document.documentElement.classList.remove('fx');
      lenis.off('scroll', upd);
      breath.classList.remove('on');
    };
  });

  /* ---------- Mobile / tablet: revelações simples ---------- */
  mm.add('(max-width: 900px)', () => {
    lightWords($('.manifesto-text'), { trigger: '.manifesto-text', start: 'top 85%', end: 'bottom 55%', scrub: true });
    lightWords($('.quote blockquote'), { trigger: '.quote blockquote', start: 'top 80%', end: 'bottom 50%', scrub: true });
    gsap.fromTo('.quote-media img', { scale: 1.3 }, { scale: 1, ease: 'none',
      scrollTrigger: { trigger: '.quote', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.from('.chapter, .frame', { autoAlpha: 0, y: 40, duration: 1, ease: 'expo.out', stagger: .08,
      scrollTrigger: { trigger: '.method-grid', start: 'top 80%' } });
  });

  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
