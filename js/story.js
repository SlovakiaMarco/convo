/* =========================================================
   CONVO — scroll príbeh: bodka z loga → koleso → dodávka,
   ktorá ide z práce do hôr, na rave a späť do práce.
   GSAP + ScrollTrigger, všetko so „scrub“ (dopredu aj dozadu).
   ========================================================= */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  buildCity();
  buildCrowd();

  if (!window.gsap || !window.ScrollTrigger) return; // bez knižnice ostane statická verzia
  gsap.registerPlugin(ScrollTrigger);
  const hasMorph = !!window.MorphSVGPlugin;
  if (hasMorph) gsap.registerPlugin(MorphSVGPlugin);
  ScrollTrigger.config({ ignoreMobileResize: true });

  // Začiatky scén v „obrazovkách“ (musí sedieť s výškami v CSS: 200/200/300/300/300vh)
  const S = { hero: 0, convo: 2, life: 4, loud: 7, give: 10, join: 13 };

  const G = {};   // geometria zdieľaná medzi javiskom a úvodom
  const amb = {}; // aktuálne triedy „živých scén“ (is-rave, is-parked)
  // „Čo dostaneš“ po krokoch (deklarované hore, lebo sa používajú hneď pri štarte)
  const TAGS = ['Auto · od nás', 'Náradie · od nás', 'Oblečenie · od nás'];
  const PERK_T = [10.2, 10.7, 11.15]; // stred každého kroku na časovej osi (scrollom sa naň dá skočiť)
  let perkIdx = -1;
  const perkFromT = (t) => (t < 10.45 ? 0 : t < 10.95 ? 1 : 2);
  // riadok nadpisu príde zboku: 1. zľava, 2. sprava… (o celú šírku riadku, takže je skrytý v maske)
  const fromSide = (i, el) => (i % 2 ? 1 : -1) * (el.parentElement.offsetWidth || innerWidth);
  // VODOROVNÝ PÁS: scroll ide dole, scény idú do strany. Prechod i → i+1 začína v čase SLIDE[i] (trvá 0,6).
  const SLIDE = [1.4, 3.4, 6.4, 9.4, 12.4];
  const SLIDE_D = 0.6;
  // kedy je scéna „na mieste“ (stred príchodu): spúšťa sa jej text
  const ENTER = { 'co-je-convo': 1.7, zivot: 3.7, energia: 6.7, 'co-dostanes': 9.7, 'pridaj-sa': 12.7 };
  const U = () => $('#pridaj-sa').offsetTop / S.join; // px na 1 jednotku príbehu (offsetTop ignoruje transformácie)
  const BOX_D = '#roofbox';
  const BOARD_D = 'M84 33C130 24 270 24 314 31Q321 33 314 35C270 42 130 42 84 33Z';

  // ?static v adrese = náhľad verzie bez animácií (ako pri prefers-reduced-motion)
  const forceStatic = new URLSearchParams(location.search).has('static');
  const mm = gsap.matchMedia();
  if (!forceStatic) mm.add('(prefers-reduced-motion: no-preference)', () => {
    document.documentElement.classList.add('is-motion');
    const lenis = initLenis();
    const boxD = $(BOX_D).getAttribute('d');
    buildPerks();
    buildStage(boxD);
    const undoWords = buildTexts();
    buildProgress();
    const undoTilt = buildTilt();
    introHero(window.scrollY < 40);
    window.addEventListener('convo:beat', onBeat);
    return () => {
      document.documentElement.classList.remove('is-motion', 'is-driving', 'is-rave', 'is-parked');
      window.removeEventListener('convo:beat', onBeat);
      $(BOX_D).setAttribute('d', boxD);
      undoWords(); undoTilt();
      if (lenis) { gsap.ticker.remove(lenis.__tick); lenis.destroy(); window.convoLenis = null; gsap.ticker.lagSmoothing(500, 33); }
    };
  });

  if (document.fonts) document.fonts.ready.then(() => ScrollTrigger.refresh());

  /* ---------------- javisko (jedna hlavná časová os) ---------------- */
  function buildStage(boxD) {
    const van = $('.van'), city = $('.city'), mountains = $('.mountains'), dot = $('.roll-dot'), stage = $('.stage');
    const cw = (el) => parseFloat(getComputedStyle(el).width);            // šírka bez transformácií (aj pre SVG)
    const vanR = () => (30 / 420) * cw(van);                                // polomer kolesa v px
    const drive = () => ((stage.clientWidth + cw(city)) / 3.6) * 1.35;      // px „cesty“ na 1 obrazovku scrollu
    const spin = (units) => () => '+=' + (drive() * units) / (2 * Math.PI * vanR()) * 360;

    // pozícia bodky v logu a stredu predného kolesa (bez transformácií → offsety)
    const logoDot = () => {
      const wrap = $('.hero-logo'); let x = 0, y = 0, el = wrap;
      while (el && !el.classList.contains('scene__inner')) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent; }
      const c = $('#logo-dot'), vb = c.ownerSVGElement.viewBox.baseVal, k = wrap.offsetWidth / vb.width;
      const cx = +c.getAttribute('cx'), cy = +c.getAttribute('cy'), r = +c.getAttribute('r');
      return { x: x + cx * k, y: y + cy * k, d: 2 * r * k };
    };
    const hub = () => {
      const W = cw(van), H = W * 190 / 420;
      const left = (stage.clientWidth - W) / 2, top = stage.clientHeight - $('.road').offsetHeight - H;
      return { x: left + (330 / 420) * W, y: top + (160 / 190) * H };
    };
    const D = () => dot.offsetWidth;
    Object.assign(G, { logoDot, hub, D });

    gsap.set(['.city', '.mountains', '.sun', '.lasers', '.crowd'], { visibility: 'visible' });
    gsap.set('.mountains', { yPercent: 100 });
    gsap.set('.sun', { autoAlpha: 0 });
    gsap.set('.lasers', { autoAlpha: 0 });
    gsap.set('.crowd', { yPercent: 100 });
    gsap.set('#eq', { scaleY: 0, transformOrigin: '50% 100%' });
    gsap.set('#speakers .spk', { scale: 0, transformOrigin: '50% 50%' });

    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        start: 0,
        end: () => $('#pridaj-sa').offsetTop,
        scrub: 0.25,
        invalidateOnRefresh: true,
        onUpdate: (self) => { const t = self.progress * S.join; updateClock(t); setAmbient(t); setPerk(perkFromT(t)); },
      },
    });

    /* jazda: cesta, kolesá (0.9 → 10) */
    tl.to('.road__dashes', {
        x: () => -drive() * 9.1, duration: 9.1,
        modifiers: { x: (x) => (parseFloat(x) % 80) + 'px' },
      }, 0.9)
      .to('#wheel-back', { rotation: spin(9.1), transformOrigin: '50% 50%', duration: 9.1 }, 0.9)
      .to('#wheel-front', { rotation: spin(9.1), transformOrigin: '50% 50%', duration: 9.1 }, 0.9);

    /* 2 · ČO JE CONVO — mesto, žeriavy, pracovný deň */
    tl.fromTo(city, { x: () => innerWidth }, { x: () => -cw(city), duration: 3.6 }, 0.9);

    /* 3 · PREMENA 1 — koniec šichty: hory, západ slnka, box → surf */
    const silhouette = ['#van-body', '#door > rect:first-child'];
    tl.to('.sky--purple', { opacity: 1, duration: 0.7 }, 3.3)
      .to(silhouette, { fill: '#000000', duration: 0.6 }, 3.4)
      .to('#van-window', { fill: '#604CFB', duration: 0.6 }, 3.4)
      .to('#van-logo', { opacity: 0, duration: 0.4 }, 3.4)
      .to('#stripe', { opacity: 0.25, duration: 0.4 }, 3.4)
      .to('.mountains', { yPercent: 0, duration: 0.9, ease: 'power2.out' }, 3.6)
      .fromTo('.mountains', { x: 0 }, { x: () => -(cw(mountains) - stage.clientWidth), duration: 3.4 }, 3.6)
      .fromTo('.sun', { autoAlpha: 0, y: () => -innerHeight * 0.12, scale: 0.6 },
        { autoAlpha: 1, y: 0, scale: 1, duration: 0.8, ease: 'power2.out' }, 3.6)
      .to('.sun', { y: () => innerHeight * 0.45, duration: 2.4, ease: 'power1.in' }, 4.6)
      .to('#beam', { opacity: 1, duration: 0.4 }, 4.9);
    if (hasMorph) tl.to(BOX_D, { morphSVG: BOARD_D, fill: '#FFFFFF', duration: 0.5, ease: 'power2.inOut' }, 3.9);
    else tl.to(BOX_D, { fill: '#FFFFFF', scaleX: 1.2, transformOrigin: '50% 50%', duration: 0.5 }, 3.9);

    /* 4 · PREMENA 2 — noc: dodávka je sound systém, kolesá sú platne */
    tl.to('.mountains', { yPercent: 100, duration: 0.7, ease: 'power2.in' }, 6.2)
      .to('.sun', { autoAlpha: 0, duration: 0.3 }, 6.2)
      .to('.sky--black', { opacity: 1, duration: 0.6 }, 6.3)
      .set('.sky--purple', { opacity: 0 }, 7)
      .to('#beam', { opacity: 0, duration: 0.3 }, 6.4)
      .to(BOX_D, { y: -50, rotation: -12, transformOrigin: '50% 50%', opacity: 0, duration: 0.4, ease: 'power2.in' }, 6.4)
      .to(silhouette, { fill: '#604CFB', duration: 0.5 }, 6.5)
      .to('#van-window', { fill: '#000000', duration: 0.5 }, 6.5)
      .to('.road', { borderTopColor: '#604CFB', duration: 0.4 }, 6.5)
      .to('.wheel .grooves', { opacity: 1, duration: 0.4 }, 6.6)
      .set('#speakers', { opacity: 1 }, 6.65)
      .to('#speakers .spk', { scale: 1, stagger: 0.1, duration: 0.4, ease: 'back.out(2)' }, 6.65)
      .to('#eq', { scaleY: 1, duration: 0.4, ease: 'back.out(2)' }, 6.8)
      .to('.lasers', { autoAlpha: 1, duration: 0.4 }, 6.9)
      .to('.crowd', { yPercent: 0, duration: 0.6, ease: 'power2.out' }, 6.9);

    /* ráno: späť do práce (9.4 → 10) */
    tl.to('.crowd', { yPercent: 100, duration: 0.5, ease: 'power2.in' }, 9.4)
      .to('.lasers', { autoAlpha: 0, duration: 0.3 }, 9.4)
      .to('#eq', { scaleY: 0, duration: 0.3 }, 9.4)
      .to('#speakers .spk', { scale: 0, duration: 0.3 }, 9.5)
      .to('.wheel .grooves', { opacity: 0, duration: 0.3 }, 9.6)
      .to('.sky--black', { opacity: 0, duration: 0.6 }, 9.5)
      .to('.road', { borderTopColor: '#000000', duration: 0.4 }, 9.6)
      .to('#van-window', { fill: '#FFFFFF', duration: 0.4 }, 9.7)
      .to(['#van-logo', '#stripe'], { opacity: 1, duration: 0.4 }, 9.7)
      .to(BOX_D, { y: 0, rotation: 0, opacity: 1, fill: '#000000', duration: 0.4, ease: 'power2.out',
        ...(hasMorph ? { morphSVG: boxD } : { scaleX: 1 }) }, 9.7);

    /* 5 · ČO DOSTANEŠ — dodávka zaparkuje, otvorí dvere: auto, náradie, oblečenie */
    tl.to('#door', { scaleX: 0.08, transformOrigin: '0% 50%', duration: 0.35, ease: 'power2.inOut' }, 10.15)
      .fromTo('.van-tag', { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.3 }, 10.3)
      .to('.van-tag', { autoAlpha: 0, duration: 0.2 }, 11.4)
      .to('#door', { scaleX: 1, duration: 0.25, ease: 'power2.in' }, 11.4)
      .to(van, { x: () => stage.clientWidth / 2 + cw(van), duration: 0.6, ease: 'power2.in' }, 11.6)
      .to('#wheel-back', { rotation: spin(0.6), transformOrigin: '50% 50%', duration: 0.6, ease: 'power2.in' }, 11.6)
      .to('#wheel-front', { rotation: spin(0.6), transformOrigin: '50% 50%', duration: 0.6, ease: 'power2.in' }, 11.6);

    /* VODOROVNÁ CESTA: každá scéna príde sprava, podrží sa a odíde doľava */
    const panels = $$('.scene:not(.scene--join) > .scene__inner');
    gsap.set(panels.slice(1), { xPercent: 100 });
    panels.forEach((p, i) => {
      if (i > 0) tl.to(p, { xPercent: 0, duration: SLIDE_D, ease: 'power2.inOut' }, SLIDE[i - 1]);
      tl.to(p, { xPercent: -100, duration: SLIDE_D, ease: 'power2.inOut' }, SLIDE[i]);
    });
    // posledná scéna (Pridaj sa) je bežná stránka: príde sprava a pritom drží hore (y kompenzuje scroll),
    // potom sa už scrolluje normálne dole ku kontaktom
    const join = $('#pridaj-sa'), j0 = S.join - SLIDE_D;
    tl.fromTo(join, { y: () => -SLIDE_D * U() }, { y: 0, duration: SLIDE_D, ease: 'none' }, j0)
      .fromTo(join, { xPercent: 100 }, { xPercent: 0, duration: SLIDE_D, ease: 'power2.inOut' }, j0);

    tl.set({}, {}, S.join); // dĺžka osi = 13 obrazoviek
    const t0 = scrollY / (($('#pridaj-sa').offsetTop / S.join) || innerHeight);
    setAmbient(t0); setPerk(perkFromT(t0));
    return tl;
  }

  /* ---------------- texty scén ---------------- */
  function buildTexts() {
    // odkrývanie slovo po slove (ako citát na Kebabingu): slová sa rozsvietia podľa scrollu
    const words = $$('[data-words]').map((el) => {
      const text = el.textContent.trim();
      el.textContent = '';
      text.split(/\s+/).forEach((w, i) => {
        if (i) el.append(' ');
        const span = document.createElement('span');
        span.className = 'w'; span.textContent = w; el.append(span);
      });
      gsap.fromTo($$('.w', el), { opacity: 0.14 }, {
        opacity: 1, stagger: 0.1, ease: 'none',
        scrollTrigger: { start: () => U() * (ENTER[el.closest('.scene').id] + 0.2), end: () => U() * (ENTER[el.closest('.scene').id] + 1), scrub: true, invalidateOnRefresh: true },
      });
      return [el, text];
    });
    $$('.scene').forEach((sec) => {
      const isHero = sec.classList.contains('scene--hero');
      if (!isHero) {
        gsap.timeline({
          defaults: { ease: 'power3.out' },
          scrollTrigger: { start: () => U() * ENTER[sec.id], toggleActions: 'play none none reverse', invalidateOnRefresh: true },
        })
          .from($$('.line > span', sec), { x: fromSide, stagger: 0.08, duration: 0.6 })
          .from($$('.reveal', sec), { x: -70, autoAlpha: 0, stagger: 0.05, duration: 0.45 }, 0.15);
      }
    });
    return () => words.forEach(([el, text]) => { el.textContent = text; });
  }

  /* ---------------- Lenis: plynulý scroll (ako Kebabing), o niečo rýchlejšie koliesko ---------------- */
  function initLenis() {
    if (!window.Lenis) return null;
    const lenis = new Lenis({ lerp: 0.12, wheelMultiplier: 1.15, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    lenis.__tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(lenis.__tick);
    gsap.ticker.lagSmoothing(0);
    window.convoLenis = lenis; // používa ui.js (menu, formulár, skoky na scény)
    return lenis;
  }

  /* ---------------- náklon dodávky za myšou (iba desktop s myšou) ---------------- */
  function buildTilt() {
    if (!matchMedia('(hover: hover) and (pointer: fine) and (min-width: 961px)').matches) return () => {};
    const van = $('.van');
    gsap.set(van, { transformPerspective: 900 });
    const rx = gsap.quickTo(van, 'rotationX', { duration: 0.8, ease: 'power3' });
    const ry = gsap.quickTo(van, 'rotationY', { duration: 0.8, ease: 'power3' });
    const move = (e) => { ry((e.clientX / innerWidth - 0.5) * 18); rx(-(e.clientY / innerHeight - 0.5) * 10); };
    addEventListener('pointermove', move, { passive: true });
    return () => { removeEventListener('pointermove', move); gsap.set(van, { rotationX: 0, rotationY: 0 }); };
  }

  /* ---------------- „Čo dostaneš“ po krokoch: Auto → Náradie → Oblečenie ---------------- */
  function buildPerks() {
    perkIdx = -1;
    gsap.set('.perk', { opacity: 0 });
    $$('[data-perk]').forEach((btn) => btn.addEventListener('click', () => {
      const y = PERK_T[+btn.dataset.perk] * ($('#pridaj-sa').offsetTop / S.join);
      if (window.convoJump) window.convoJump(y, { cover: false });
      else scrollTo({ top: y, behavior: 'smooth' });
    }));
  }
  function setPerk(i) {
    if (i === perkIdx) return;
    const prev = perkIdx, dir = i > prev ? 1 : -1, perks = $$('.perk');
    perkIdx = i;
    $$('[data-perk]').forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    $('[data-perk-index]').textContent = String(i + 1).padStart(2, '0');
    $('.van-tag span').textContent = TAGS[i];
    if (prev > -1) gsap.to(perks[prev], { opacity: 0, x: -90 * dir, rotation: -3 * dir, scale: 0.94, duration: 0.3, ease: 'power2.in', overwrite: true });
    gsap.fromTo(perks[i], { opacity: 0, x: 120 * dir, rotation: 3 * dir, scale: 0.94 },
      { opacity: 1, x: 0, rotation: 0, scale: 1, duration: 0.55, ease: 'back.out(1.5)', overwrite: true });
    const item = [null, '#cargo-box', '#cargo-jacket'][i]; // náradie a oblečenie „vyskočia“ v otvorenej dodávke
    if (item && prev > -1) gsap.fromTo(item, { scale: 0.3, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.6, ease: 'back.out(3)' });
    if (prev > -1) gsap.fromTo('.van-tag span', { scale: 0.8 }, { scale: 1, duration: 0.4, ease: 'back.out(3)' });
  }

  /* ---------------- úvod po načítaní ---------------- */
  function introHero(play) {
    const root = document.documentElement, dot = $('.roll-dot'), van = $('.van');
    const startDriving = () => root.classList.add('is-driving');
    if (!play) { gsap.set('#logo-dot', { autoAlpha: 0 }); startDriving(); return; }

    gsap.set('#tire-front', { scale: 0.001, transformOrigin: '50% 50%' });
    gsap.set('#hub-front', { autoAlpha: 0 });
    const { logoDot, hub, D } = G;
    const intro = gsap.timeline({ onComplete: startDriving }).timeScale(1.7) // svižnejší úvod (~2 s)
      .from('.hero-logo', { autoAlpha: 0, y: 20, duration: 0.8 }, 0)
      .from('.scene--hero .line > span', { x: fromSide, duration: 1, ease: 'power4.out', stagger: 0.12 }, 0.15)
      .from(['.scene--hero .eyebrow', '.scene--hero .lead', '.scroll-hint'], { autoAlpha: 0, x: (i) => (i % 2 ? 50 : -50), duration: 0.8, stagger: 0.1 }, 0.5)
      .from('#logo-dot', { y: -420, duration: 1.2, ease: 'bounce.out' }, 0.4) // jednotky loga (969 = šírka)
      .from(van, { x: () => -innerWidth, duration: 1.4, ease: 'power3.out' }, 0.2)
      .from('#wheel-back', { rotation: -900, transformOrigin: '50% 50%', duration: 1.4, ease: 'power3.out' }, 0.2)
      // bodka vyskočí z loga a dokotúľa sa na miesto predného kolesa
      .set('#logo-dot', { autoAlpha: 0 }, 1.9)
      .set(dot, { autoAlpha: 1 }, 1.9)
      .fromTo(dot,
        { x: () => logoDot().x - D() / 2, scale: () => logoDot().d / D(), rotation: 0 },
        { x: () => hub().x - D() / 2, scale: 1, rotation: 540, duration: 1, ease: 'power1.inOut', immediateRender: false }, 1.9)
      .fromTo(dot,
        { y: () => logoDot().y - D() / 2 },
        { y: () => hub().y - D() / 2, duration: 1, ease: 'bounce.out', immediateRender: false }, 1.9)
      .set(dot, { autoAlpha: 0 }, 2.9)
      .set('#hub-front', { autoAlpha: 1 }, 2.9)
      .to('#tire-front', { scale: 1, duration: 0.35, ease: 'back.out(2.5)' }, 2.9)
      .call(startDriving, null, 2.95) // koleso je na mieste → dodávka sa rozbehne
      .to(van, { rotation: -2.5, transformOrigin: '20% 100%', duration: 0.12 }, 2.95)
      .to(van, { rotation: 0, duration: 0.25, ease: 'power2.out' }, 3.07);
    // keď návštevník začne scrollovať skôr, úvod sa hneď dokončí (nebije sa so scroll animáciou)
    addEventListener('scroll', () => intro.progress(1), { once: true, passive: true });
  }

  /* ---------------- živé scény: triedy pre pohyb bez scrollu (CSS animácie) ---------------- */
  function setAmbient(t) {
    const root = document.documentElement;
    const want = { 'is-rave': t > 6.6 && t < 9.8, 'is-parked': t > 10.05 && t < 11.55 };
    for (const k in want) if (amb[k] !== want[k]) { amb[k] = want[k]; root.classList.toggle(k, want[k]); }
  }

  /* ---------------- ukazovateľ postupu ---------------- */
  function buildProgress() {
    const rail = $('.rail');
    gsap.to('.rail__wheel', {
      y: () => rail.offsetHeight, rotation: 1440, ease: 'none',
      scrollTrigger: { start: 0, end: 'max', scrub: 0.3, invalidateOnRefresh: true },
    });
  }

  /* ---------------- hodiny v menu: čas dňa podľa scrollu ---------------- */
  const CLOCK = [[0, 420], [2, 450], [3.6, 990], [6.3, 1170], [7, 1425], [9.4, 1560], [10, 1860], [13, 1890]];
  const LABELS = [[3.6, 'v práci'], [6.3, 'po šichte'], [9.5, 'v noci'], [99, 'nový deň']];
  const clockEl = $('[data-clock]'), clockLabel = $('[data-clock-label]');
  let lastClock = '';
  function updateClock(t) {
    let m = CLOCK[CLOCK.length - 1][1];
    for (let i = 1; i < CLOCK.length; i++) {
      if (t <= CLOCK[i][0]) {
        const [t0, m0] = CLOCK[i - 1], [t1, m1] = CLOCK[i];
        m = m0 + ((t - t0) / (t1 - t0)) * (m1 - m0);
        break;
      }
    }
    m = Math.round(m / 5) * 5 % 1440;
    const txt = String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
    if (txt !== lastClock && clockEl) { clockEl.textContent = txt; lastClock = txt; }
    const label = (t < 2 ? 'ráno' : LABELS.find(([u]) => t < u)[1]);
    if (clockLabel && clockLabel.textContent !== label) clockLabel.textContent = label;
  }

  /* ---------------- beat zo zvuku → reproduktory pulzujú ---------------- */
  function onBeat() {
    gsap.fromTo('#speakers', { scale: 1.07, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.28, ease: 'power2.out', overwrite: true });
  }

  /* ---------------- generované ilustrácie ---------------- */
  function rng(seed) {
    return () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function buildCity() {
    const g = $('#city-g'); if (!g) return;
    const r = rng(11); let x = 0, out = '';
    while (x < 2400) {
      const w = (70 + r() * 110) | 0, h = (70 + r() * 200) | 0, y = 300 - h;
      out += `<rect x="${x}" y="${y}" width="${w}" height="${h + 4}" fill="#604CFB" fill-opacity=".08" stroke="#604CFB" stroke-width="3"/>`;
      for (let wy = y + 16; wy < 280; wy += 26)
        for (let wx = x + 12; wx < x + w - 18; wx += 22)
          if (r() > 0.4) out += `<rect x="${wx}" y="${wy}" width="10" height="12" fill="#604CFB" fill-opacity=".4"/>`;
      x += w + ((10 + r() * 30) | 0);
    }
    const crane = (cx) => `<path d="M${cx} 300V30M${cx - 70} 42H${cx + 160}M${cx} 30L${cx + 160} 42M${cx + 120} 42v70" stroke="#604CFB" stroke-width="4" fill="none"/><rect x="${cx + 108}" y="112" width="24" height="16" fill="#00A551"/>`;
    g.innerHTML = out + crane(560) + crane(1640);
  }
  function buildCrowd() {
    const g = $('#crowd-g'); if (!g) return;
    const r = rng(5); let out = '';
    for (let i = 0; i < 27; i++) {
      const x = i * 46 + r() * 18 - 9, hy = 112 + r() * 42, hr = 15 + r() * 6;
      out += `<g class="p" style="animation-delay:${(-r()).toFixed(2)}s;animation-duration:${(0.22 + r() * 0.08).toFixed(2)}s"><circle cx="${x}" cy="${hy}" r="${hr}" stroke="none"/><rect x="${x - hr * 1.5}" y="${hy + hr + 4}" width="${hr * 3}" height="120" rx="${hr}" stroke="none"/>`;
      if (r() > 0.4) {
        const s = r() > 0.5 ? 1 : -1;
        out += `<path d="M${x + s * hr} ${hy + hr + 16}L${x + s * (hr + 16)} ${hy - 36 - r() * 30}" stroke-width="10" stroke-linecap="round" fill="none"/>`;
      }
      out += '</g>';
    }
    g.innerHTML = out;
  }
})();
