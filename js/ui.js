/* =========================================================
   CONVO — UI: menu, farba menu podľa scény, formulár,
   vlastný kurzor (zelená bodka) a beat (iba po kliknutí)
   ========================================================= */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const body = document.body;
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const isMotion = () => root.classList.contains('is-motion');

  /* ---------- menu ---------- */
  const nav = $('.nav'), links = $$('.nav__menu a');
  const menuBtns = $$('.nav__burger, .dock__menu'); // menu sa otvára hore aj z docku dole
  const lenis = () => window.convoLenis; // plynulý scroll (vytvára ho story.js iba s animáciami)
  const setMenu = (open) => {
    nav.classList.toggle('nav--open', open);
    menuBtns.forEach((b) => { b.setAttribute('aria-expanded', String(open)); b.textContent = open ? 'Zavrieť' : 'Menu'; });
    root.style.overflow = open ? 'hidden' : '';
    if (lenis()) open ? lenis().stop() : lenis().start();
  };
  menuBtns.forEach((b) => b.addEventListener('click', () => setMenu(!nav.classList.contains('nav--open'))));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  /* ---------- skok na miesto: hneď tam, bez prehrávania všetkých animácií cestou ---------- */
  const curtain = $('.curtain');
  const snapScrubs = () => {
    if (!window.ScrollTrigger) return;
    ScrollTrigger.update();
    // scroll-animácie (scrub) sa hneď dokončia na cieľovej pozícii, nedobiehajú postupne
    ScrollTrigger.getAll().forEach((st) => { const tw = st.getTween && st.getTween(); if (tw) tw.progress(1); });
  };
  const instantScroll = (y) => {
    if (lenis()) lenis().scrollTo(y, { immediate: true, force: true });
    else scrollTo(0, y);
    snapScrubs();
  };
  window.convoJump = (y, { cover = true } = {}) => {
    if (!isMotion() || !window.gsap) { scrollTo({ top: y, behavior: reduce.matches ? 'auto' : 'smooth' }); return; }
    if (!cover || !curtain) { instantScroll(y); return; }
    // krátka opona vo farbe značky zakryje strih, scéna sa potom ukáže už „hotová“
    // presun sa stane hneď pri kliknutí (nečaká na animačný cyklus), opona potom len zmizne
    gsap.set(curtain, { autoAlpha: 1 });
    instantScroll(y);
    gsap.to(curtain, { autoAlpha: 0, duration: 0.35, delay: 0.05, ease: 'power1.out', overwrite: true });
  };

  // skok na scénu: pri animovanej verzii trochu „do“ scény, aby už bola premena rozbehnutá
  const INTO = { 'co-je-convo': 0.5, zivot: 0.6, energia: 0.6, 'co-dostanes': 0.4 };
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const target = document.getElementById(a.hash.slice(1));
      if (!target) return;
      e.preventDefault();
      setMenu(false);
      const extra = isMotion() ? (INTO[target.id] || 0) * unit() : 0;
      const top = target.offsetTop + extra;
      window.convoJump(top);
      history.replaceState(null, '', a.hash);
    });
  });

  /* ---------- aktívna scéna: podčiarknutie v menu + farba menu (bez animácií) ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => a.setAttribute('aria-current', String(a.hash === '#' + e.target.id)));
      if (!isMotion()) body.dataset.theme = e.target.dataset.theme;
    });
  }, { rootMargin: '-6% 0px -93% 0px' });
  $$('.scene').forEach((s) => io.observe(s));

  /* ---------- dock dole: názov scény, v ktorej práve si ---------- */
  const dockLabel = $('[data-dock-label]');
  const setDock = (label) => {
    if (!dockLabel || !label || dockLabel.textContent === label) return;
    dockLabel.textContent = label;
    if (window.gsap && isMotion()) gsap.fromTo(dockLabel, { x: 14, opacity: 0 }, { x: 0, opacity: 1, duration: 0.3, overwrite: true });
  };
  // s animáciami: názov podľa toho, ktorá scéna je práve na mieste (v jednotkách príbehu)
  const DOCK_T = [[1.7, 'uvod'], [3.7, 'co-je-convo'], [6.7, 'zivot'], [9.7, 'energia'], [12.7, 'co-dostanes'], [99, 'pridaj-sa']];
  const dockIo = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting || isMotion()) return;
      setDock(e.target.dataset.label);
    });
  }, { rootMargin: '-50% 0px -50% 0px' });
  $$('.scene[data-label]').forEach((s) => dockIo.observe(s));

  // pri animovanej verzii sa farba menu riadi tým, čo je práve na javisku
  // 1 jednotka príbehu = 1/13 cesty po scénu Pridaj sa (sedí s časovou osou v story.js)
  const unit = () => document.getElementById('pridaj-sa').offsetTop / 13;
  const THEMES = [[3.55, 'light'], [6.45, 'purple'], [9.75, 'dark'], [12.95, 'light'], [99, 'purple']];
  const syncTheme = () => {
    if (!isMotion()) return;
    const u = unit(); if (!u) return;
    const t = scrollY / u;
    const theme = (THEMES.find(([u]) => t < u) || THEMES[THEMES.length - 1])[1];
    if (body.dataset.theme !== theme) body.dataset.theme = theme;
    const id = (DOCK_T.find(([u]) => t < u) || DOCK_T[DOCK_T.length - 1])[1];
    setDock(document.getElementById(id).dataset.label);
  };
  addEventListener('scroll', syncTheme, { passive: true });
  addEventListener('load', syncTheme);

  /* ---------- formulár „Chcem sa pridať“ ---------- */
  const dialog = $('.form-dialog'), form = $('.join-form');
  const errorEl = $('.join-form__error'), doneEl = $('.join-form__done');
  const email = () => ($('[data-contact-email]')?.textContent || '').trim();

  $$('[data-open-form]').forEach((btn) => btn.addEventListener('click', () => {
    if (typeof dialog.showModal === 'function') {
      errorEl.hidden = true; doneEl.hidden = true;
      dialog.showModal();
      if (lenis()) lenis().stop();
      $('input[name="meno"]', form).focus();
    } else {
      location.href = 'mailto:' + email() + '?subject=' + encodeURIComponent('Chcem sa pridať');
    }
  }));
  $('[data-close-form]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => { if (lenis()) lenis().start(); });
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const meno = (data.get('meno') || '').trim();
    const kontakt = (data.get('kontakt') || '').trim();
    let msg = '';
    if (!meno) msg = 'Napíš nám, ako sa voláš.';
    else if (!kontakt) msg = 'Nechaj nám e-mail alebo telefón, nech sa ti vieme ozvať.';
    else if (!data.get('suhlas')) msg = 'Potrebujeme tvoj súhlas, aby sme ťa mohli kontaktovať.';
    errorEl.textContent = msg;
    errorEl.hidden = !msg;
    if (msg) return;

    const lines = [
      'Ahoj Convo, chcem sa pridať!', '',
      'Meno: ' + meno,
      'Kontakt: ' + kontakt,
      'Mesto: ' + ((data.get('mesto') || '').trim() || '-'),
      'Mimo práce ma baví: ' + (data.getAll('baví').join(', ') || '-'),
    ];
    // Bez servera: formulár pripraví e-mail na info@convo.sk (mailto).
    location.href = 'mailto:' + email() +
      '?subject=' + encodeURIComponent('Chcem sa pridať – ' + meno) +
      '&body=' + encodeURIComponent(lines.join('\n'));
    doneEl.hidden = false;
  });

  /* ---------- vlastný kurzor: zelená bodka ---------- */
  if (window.gsap && matchMedia('(pointer: fine)').matches && !reduce.matches) {
    const cur = $('.cursor');
    body.classList.add('has-cursor');
    const mx = gsap.quickTo(cur, 'x', { duration: 0.18, ease: 'power3' });
    const my = gsap.quickTo(cur, 'y', { duration: 0.18, ease: 'power3' });
    gsap.set(cur, { autoAlpha: 0 });
    addEventListener('pointermove', (e) => { mx(e.clientX); my(e.clientY); gsap.set(cur, { autoAlpha: 1 }); }, { passive: true });
    document.addEventListener('pointerleave', () => gsap.set(cur, { autoAlpha: 0 }));
    document.addEventListener('pointerover', (e) => {
      const hot = e.target.closest('a, button, label');
      gsap.to(cur, { scale: hot ? 2.8 : 1, duration: 0.25, overwrite: 'auto' });
    });
  }

  /* ---------- beat (Web Audio, iba po kliknutí) ---------- */
  const beatBtn = $('.beat-btn'), beatLabel = $('[data-beat-label]');
  let ctx, out, noise, timer, playing = false, step = 0, next = 0;
  const STEP = 60 / 124 / 2; // osminy pri 124 BPM
  const BASS = [55, 55, 65.4, 49];

  function initAudio() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    out = ctx.createGain(); out.gain.value = 0.45; out.connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  function kick(t) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
    g.gain.setValueAtTime(1, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
    o.connect(g).connect(out); o.start(t); o.stop(t + 0.36);
  }
  function hat(t) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noise; f.type = 'highpass'; f.frequency.value = 7000;
    g.gain.setValueAtTime(0.22, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + 0.06);
  }
  function bass(t, hz) {
    const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = 'sawtooth'; o.frequency.value = hz; f.type = 'lowpass'; f.frequency.value = 420;
    g.gain.setValueAtTime(0.28, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    o.connect(f).connect(g).connect(out); o.start(t); o.stop(t + 0.21);
  }
  function schedule() {
    while (next < ctx.currentTime + 0.12) {
      if (step % 2 === 0) {
        kick(next);
        const delay = Math.max(0, (next - ctx.currentTime) * 1000);
        setTimeout(() => dispatchEvent(new Event('convo:beat')), delay);
      } else {
        hat(next);
        bass(next, BASS[Math.floor(step / 8) % BASS.length]);
      }
      next += STEP; step++;
    }
    timer = setTimeout(schedule, 25);
  }
  function setBeat(on) {
    if (on === playing) return;
    playing = on;
    beatBtn.setAttribute('aria-pressed', String(on));
    beatLabel.textContent = on ? 'Stop beat' : 'Pusti beat';
    if (on) {
      if (!ctx) initAudio();
      ctx.resume();
      step = 0; next = ctx.currentTime + 0.05;
      schedule();
    } else {
      clearTimeout(timer);
    }
  }
  beatBtn.addEventListener('click', () => setBeat(!playing));
  // keď odídeš z rave scény, beat stíchne
  new IntersectionObserver(([e]) => { if (!e.isIntersecting) setBeat(false); }).observe($('#energia'));
})();
