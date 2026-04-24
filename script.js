/* =====================================================
   MADARASI MOTO ACCESSORIES — ULTRA PREMIUM SCRIPT
   Pure JS, RAF-based, GPU-accelerated, zero lag
   ===================================================== */
'use strict';

/* ── UTILS ── */
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);
const lerp = (a, b, t) => a + (b - a) * t;

/* ── CUSTOM CURSOR ── */
function initCursor() {
  const dot = document.createElement('div'); dot.id = 'cursor';
  const ring = document.createElement('div'); ring.id = 'cursor-ring';
  document.body.append(dot, ring);
  let mx = 0, my = 0, rx = 0, ry = 0;
  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
  function tickCursor() {
    dot.style.left = mx + 'px'; dot.style.top = my + 'px';
    rx = lerp(rx, mx, 0.14); ry = lerp(ry, my, 0.14);
    ring.style.left = rx + 'px'; ring.style.top = ry + 'px';
    requestAnimationFrame(tickCursor);
  }
  tickCursor();
  $$('a,button,.product-card,.gear-card,.trust-card,.build-card,.review-card').forEach(el => {
    el.addEventListener('mouseenter', () => { dot.classList.add('hovered'); ring.classList.add('hovered'); });
    el.addEventListener('mouseleave', () => { dot.classList.remove('hovered'); ring.classList.remove('hovered'); });
  });
}

/* ── LOADER ── */
function initLoader() {
  const fill = $('#loader-fill'), loader = $('#loader');
  document.body.style.overflow = 'hidden';
  let pct = 0;
  const step = () => {
    pct += Math.random() * 7 + 3;
    if (pct >= 100) pct = 100;
    fill.style.width = pct + '%';
    if (pct < 100) setTimeout(step, 50 + Math.random() * 40);
    else setTimeout(() => {
      loader.classList.add('hidden');
      document.body.style.overflow = '';
      initHeroSequence();
    }, 350);
  };
  step();
}

/* ── ROAD CANVAS ── */
const canvas = $('#road-canvas');
const ctx = canvas.getContext('2d');
let W, H, frame = 0, speed = 28, phase = 'riding';
let particles = [];

function resize() { W = canvas.width = innerWidth; H = canvas.height = innerHeight; }
addEventListener('resize', resize, { passive: true }); resize();

function mkParticle() {
  return { x: Math.random() * W, y: Math.random() * H * .6,
    vx: (Math.random() - .5) * .6, vy: Math.random() * 1.2 + .3,
    r: Math.random() * 1.4 + .2, a: Math.random() * .35 + .05,
    c: Math.random() > .5 ? [255,32,32] : [0,195,255] };
}
function initParticles() { particles = Array.from({ length: 70 }, mkParticle); }
initParticles();

function drawCanvas() {
  /* sky */
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const sky = ctx.createLinearGradient(0, 0, 0, H * .55);
  sky.addColorStop(0, 'rgba(0,0,0,1)'); sky.addColorStop(1, 'rgba(6,6,18,1)');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H * .55);

  /* horizon glow */
  const hg = ctx.createRadialGradient(W/2, H*.53, 0, W/2, H*.53, W*.55);
  hg.addColorStop(0, 'rgba(255,32,32,.09)');
  hg.addColorStop(.4, 'rgba(0,180,255,.04)');
  hg.addColorStop(1, 'transparent');
  ctx.fillStyle = hg; ctx.fillRect(0, 0, W, H);

  /* vanishing point */
  const vp = { x: W * .5, y: H * .52 };

  /* road surface */
  const rg = ctx.createLinearGradient(0, vp.y, 0, H);
  rg.addColorStop(0, '#0e0e1a'); rg.addColorStop(1, '#151520');
  ctx.beginPath();
  ctx.moveTo(W * .04, H); ctx.lineTo(W * .96, H);
  ctx.lineTo(vp.x + 55, vp.y); ctx.lineTo(vp.x - 55, vp.y);
  ctx.closePath(); ctx.fillStyle = rg; ctx.fill();

  /* road lane marks */
  const laneCount = 14;
  for (let i = 0; i < laneCount; i++) {
    const t = ((i / laneCount) + (frame * speed * .00042)) % 1;
    const y = vp.y + (H - vp.y) * t;
    const w = 4 * t * t;
    const h2 = (H - vp.y) * .065 * t;
    const a = clamp(t * 1.6, 0, 1) * .75;
    ctx.fillStyle = `rgba(255,255,220,${a})`;
    ctx.fillRect(vp.x - w/2, y, w, h2);
  }

  /* neon edge lines */
  const drawEdge = (x1, y1, x2, y2, col) => {
    const g = ctx.createLinearGradient(x1, y1, x2, y2);
    g.addColorStop(0, `rgba(${col},.35)`); g.addColorStop(1, 'transparent');
    ctx.strokeStyle = g; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  };
  drawEdge(W*.04, H, vp.x-55, vp.y, '255,32,32');
  drawEdge(W*.96, H, vp.x+55, vp.y, '0,195,255');

  /* headlight cone */
  const cone = ctx.createLinearGradient(vp.x, vp.y, vp.x, H);
  cone.addColorStop(0, 'rgba(255,240,160,.22)'); cone.addColorStop(1, 'rgba(255,240,160,.02)');
  ctx.fillStyle = cone;
  ctx.beginPath(); ctx.moveTo(vp.x-20,vp.y); ctx.lineTo(vp.x+20,vp.y);
  ctx.lineTo(W*.85,H); ctx.lineTo(W*.15,H); ctx.closePath(); ctx.fill();

  /* headlight bloom */
  const bloom = ctx.createRadialGradient(vp.x, vp.y+10, 0, vp.x, vp.y+10, 180);
  bloom.addColorStop(0, 'rgba(255,240,160,.45)'); bloom.addColorStop(1, 'transparent');
  ctx.fillStyle = bloom; ctx.fillRect(0, 0, W, H);

  /* speed lines */
  if (speed > 5) {
    const sAlpha = clamp(speed / 30, 0, 1) * .28;
    ctx.save();
    for (let i = 0; i < 18; i++) {
      const bx = Math.random() > .5 ? Math.random()*W*.42 : W*.58+Math.random()*W*.42;
      const by = Math.random() * H;
      const len = (speed/30) * (50 + Math.random()*140);
      const sg = ctx.createLinearGradient(bx, by, bx+len, by);
      sg.addColorStop(0, 'transparent');
      sg.addColorStop(.5, `rgba(255,255,255,${sAlpha})`);
      sg.addColorStop(1, 'transparent');
      ctx.strokeStyle = sg;
      ctx.lineWidth = Math.random()*1.5+.2;
      ctx.beginPath(); ctx.moveTo(bx,by); ctx.lineTo(bx+len,by); ctx.stroke();
    }
    ctx.restore();
  }

  /* particles */
  particles.forEach(p => {
    p.x += p.vx * (speed / 22); p.y += p.vy * (speed / 22);
    if (p.y > H || p.x < 0 || p.x > W) Object.assign(p, mkParticle(), {y: 0});
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
    ctx.fillStyle = `rgba(${p.c[0]},${p.c[1]},${p.c[2]},${p.a})`; ctx.fill();
  });
}

let rafRunning = false;
function startCanvasLoop() {
  if (rafRunning) return; rafRunning = true;
  (function loop() {
    if (window.scrollY > window.innerHeight * 1.2) {
      requestAnimationFrame(loop);
      return;
    }
    frame++;
    if (phase === 'slowing') speed = Math.max(0, speed - .22);
    drawCanvas();
    requestAnimationFrame(loop);
  })();
}

/* ── HERO SEQUENCE ── */
function initHeroSequence() {
  startCanvasLoop();
  createDOMSpeedLines();

  const bike = $('#hero-bike');
  const tag = $('#hero-tag');
  const mada = $('#title-madarasi');
  const moto = $('#title-moto');
  const tagline = $('#hero-tagline');
  const btns = $('#hero-buttons');

  /* staggered reveal */
  setTimeout(() => bike && bike.classList.add('show'), 900);
  setTimeout(() => tag && tag.classList.add('anim'), 3200);
  setTimeout(() => mada && mada.classList.add('anim'), 3500);
  setTimeout(() => moto && moto.classList.add('anim'), 3750);
  setTimeout(() => tagline && tagline.classList.add('anim'), 4050);
  setTimeout(() => btns && btns.classList.add('anim'), 4350);

  /* slowdown + shake at 3s */
  setTimeout(() => {
    phase = 'slowing';
    const hero = $('#hero');
    if (hero) { hero.classList.add('shaking'); setTimeout(() => hero.classList.remove('shaking'), 520); }
  }, 3000);

  /* glitch on MADARASI at intervals */
  setTimeout(() => {
    let g = 0;
    const maxGlitch = 4;
    const doGlitch = () => {
      if (!mada) return;
      mada.classList.add('glitch');
      setTimeout(() => mada.classList.remove('glitch'), 400);
      if (++g < maxGlitch) setTimeout(doGlitch, 3000 + Math.random() * 4000);
    };
    setTimeout(doGlitch, 1000);
  }, 5000);

  /* neon flicker on title-moto */
  setTimeout(() => moto && moto.classList.add('flicker'), 7000);
}

/* DOM speed lines over hero */
function createDOMSpeedLines() {
  const container = $('#speed-lines');
  if (!container) return;
  container.innerHTML = '';
  for (let i = 0; i < 18; i++) {
    const l = document.createElement('div'); l.className = 'speed-line';
    const t = 20 + Math.random() * 62;
    const w = 70 + Math.random() * 220;
    const dur = .7 + Math.random() * 1.2;
    const d = Math.random() * 2;
    l.style.cssText = `top:${t}%;width:${w}px;--dur:${dur}s;--delay:${d}s;opacity:${.15+Math.random()*.35}`;
    container.appendChild(l);
  }
}

/* ── NAVBAR ── */
function initNavbar() {
  const nav = $('#navbar'), toggle = $('#nav-toggle'), links = $('#nav-links');
  const spans = $$('span', toggle);

  addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', scrollY > 60);
  }, { passive: true });

  toggle.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    spans[0].style.transform = open ? 'translateY(7px) rotate(45deg)' : '';
    spans[1].style.opacity = open ? '0' : '';
    spans[2].style.transform = open ? 'translateY(-7px) rotate(-45deg)' : '';
  });

  $$('.nav-link, .nav-cta', links).forEach(l => {
    l.addEventListener('click', () => {
      links.classList.remove('open');
      spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    });
  });

  /* active section highlight */
  const sections = $$('section[id]');
  const navLinks = $$('.nav-link');
  const onScroll = () => {
    let cur = '';
    sections.forEach(s => { if (scrollY >= s.offsetTop - 220) cur = s.id; });
    navLinks.forEach(l => l.classList.toggle('active', l.getAttribute('href') === `#${cur}`));
  };
  addEventListener('scroll', onScroll, { passive: true });
}

/* ── SCROLL REVEAL (IntersectionObserver) ── */
function initReveal() {
  /* Add data-reveal to elements dynamically from CSS classes */
  const map = {
    '.section-tag': 'up', '.section-title': 'up', '.section-subtitle': 'up',
    '.garage-text': 'left', '.garage-visual': 'right',
    '.product-card': 'up', '.gear-card': 'up',
    '.trust-card': 'up', '.build-card': 'up',
    '.info-card': 'left', '.contact-map': 'right',
    '.safety-banner': 'up', '.reviews-title': 'up',
    '.whatsapp-cta': 'up'
  };
  Object.entries(map).forEach(([sel, dir]) => {
    $$(sel).forEach((el, i) => {
      if (!el.dataset.reveal) {
        el.dataset.reveal = dir;
        el.style.transitionDelay = `${i * 0.08}s`;
      }
    });
  });

  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });

  $$('[data-reveal]').forEach(el => io.observe(el));
}

/* ── PARALLAX (RAF-throttled) ── */
function initParallax() {
  const road = $('#hero-road');
  let ticking = false;
  addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        if (road) road.style.transform = `scale(1.12) translateY(${scrollY * .12}px)`;
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
}

/* ── 3-D CARD TILT ── */
function initCardTilt() {
  $$('.product-card, .gear-card, .trust-card, .build-card').forEach(card => {
    const inner = card;
    let raf;
    card.addEventListener('mousemove', e => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5;
        const y = (e.clientY - r.top) / r.height - .5;
        inner.style.transform = `perspective(800px) rotateX(${-y * 10}deg) rotateY(${x * 10}deg) translateY(-8px) scale(1.02)`;
      });
    });
    card.addEventListener('mouseleave', () => {
      cancelAnimationFrame(raf);
      inner.style.transform = '';
    });
  });
}

/* ── MAGNETIC BUTTONS ── */
function initMagneticBtns() {
  $$('.btn-primary, .btn-outline, .nav-cta').forEach(btn => {
    btn.addEventListener('mousemove', e => {
      const r = btn.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width/2)) * .28;
      const dy = (e.clientY - (r.top + r.height/2)) * .28;
      btn.style.transform = `translate(${dx}px,${dy}px)`;
    });
    btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
  });
}

/* ── COUNTER ANIMATION ── */
function animateCounter(el, target, dur = 1600) {
  const suffix = el.textContent.replace(/[\d]/g, '');
  let start = null;
  const ease = t => t < .5 ? 2*t*t : -1+(4-2*t)*t; // ease-in-out
  const raf = ts => {
    if (!start) start = ts;
    const p = clamp((ts - start) / dur, 0, 1);
    el.textContent = Math.floor(ease(p) * target) + suffix;
    if (p < 1) requestAnimationFrame(raf);
    else el.textContent = target + suffix;
  };
  requestAnimationFrame(raf);
}

function initCounters() {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        $$('.stat-num', e.target).forEach(el => {
          const num = parseInt(el.textContent.replace(/\D/g, ''));
          if (num) animateCounter(el, num);
        });
        io.unobserve(e.target);
      }
    });
  }, { threshold: .5 });
  const about = $('#about');
  if (about) io.observe(about);
}

/* ── REVIEWS SLIDER ── */
function initReviews() {
  const track = $('#reviews-track'), dotsWrap = $('#reviews-dots');
  if (!track) return;
  const cards = $$('.review-card', track);
  const total = cards.length;
  let cur = 0, autoT, isDragging = false, dragStartX = 0, dragDelta = 0;

  /* dots */
  dotsWrap.innerHTML = '';
  for (let i = 0; i < total; i++) {
    const d = document.createElement('button');
    d.className = 'review-dot' + (i === 0 ? ' active' : '');
    d.setAttribute('aria-label', `Review ${i+1}`);
    d.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(d);
  }

  function goTo(idx) {
    cur = (idx + total) % total;
    const cardW = cards[0].offsetWidth + 24;
    track.style.transform = `translateX(-${cur * cardW}px)`;
    $$('.review-dot', dotsWrap).forEach((d, i) => d.classList.toggle('active', i === cur));
    resetAuto();
  }

  function resetAuto() {
    clearInterval(autoT);
    autoT = setInterval(() => goTo(cur + 1), 4500);
  }
  resetAuto();

  /* Drag / touch */
  const wrap = track.parentElement;
  wrap.addEventListener('mousedown', e => { isDragging = true; dragStartX = e.clientX; });
  addEventListener('mousemove', e => { if (isDragging) dragDelta = e.clientX - dragStartX; });
  addEventListener('mouseup', () => {
    if (!isDragging) return; isDragging = false;
    if (Math.abs(dragDelta) > 50) goTo(cur + (dragDelta < 0 ? 1 : -1));
    dragDelta = 0;
  });
  wrap.addEventListener('touchstart', e => { dragStartX = e.touches[0].clientX; }, { passive: true });
  wrap.addEventListener('touchend', e => {
    const diff = dragStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 45) goTo(cur + (diff > 0 ? 1 : -1));
  });

  addEventListener('resize', () => goTo(cur));
}

/* ── FLOATING BUTTONS ── */
function initFloatingBtns() {
  const fc = $('#float-call'), fw = $('#float-wa');
  addEventListener('scroll', () => {
    const show = scrollY > 400;
    if (fc) fc.style.opacity = show ? '1' : '0';
    if (fw) fw.style.opacity = show ? '1' : '0';
  }, { passive: true });
}

/* ── SECTION ENTRY PULSE ── */
function initSectionPulse() {
  $$('.section').forEach(sec => {
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        sec.style.setProperty('--entry-ts', Date.now());
        io.unobserve(sec);
      }
    }, { threshold: .05 });
    io.observe(sec);
  });
}

/* ── SMOKE PARTICLE CANVAS OVERLAY ── */
function initSmokeCanvas() {
  const c = document.createElement('canvas');
  c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:5;';
  const hero = $('#hero');
  if (!hero) return;
  hero.appendChild(c);
  const cx = c.getContext('2d');
  let sw = c.width = hero.offsetWidth, sh = c.height = hero.offsetHeight;
  new ResizeObserver(() => { sw = c.width = hero.offsetWidth; sh = c.height = hero.offsetHeight; }).observe(hero);
  const smokes = Array.from({ length: 12 }, () => ({
    x: Math.random()*sw, y: sh * (.6 + Math.random()*.35),
    r: 40 + Math.random()*60, a: 0, va: .001 + Math.random()*.002,
    vx: (Math.random()-.5)*.3, vy: -(Math.random()*.4+.2)
  }));
  (function smokeLoop() {
    requestAnimationFrame(smokeLoop);
    if (window.scrollY > window.innerHeight * 1.2) return;
    cx.clearRect(0, 0, sw, sh);
    smokes.forEach(s => {
      s.x += s.vx; s.y += s.vy; s.r += .15; s.a = Math.sin(s.a + s.va) * .04 + .02;
      if (s.y < sh * .4 || s.r > 180) {
        Object.assign(s, { x: Math.random()*sw, y: sh*.95, r: 40+Math.random()*30, a: 0 });
      }
      const g = cx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r);
      g.addColorStop(0, `rgba(80,60,60,${s.a})`);
      g.addColorStop(1, 'transparent');
      cx.fillStyle = g; cx.fillRect(s.x-s.r, s.y-s.r, s.r*2, s.r*2);
    });
  })();
}

/* ── AMBIENT SECTION GLOW FOLLOW ── */
function initAmbientGlow() {
  const glow = document.createElement('div');
  glow.style.cssText = `position:fixed;width:600px;height:600px;border-radius:50%;
    background:radial-gradient(circle,rgba(255,32,32,.04) 0%,transparent 70%);
    pointer-events:none;z-index:0;transform:translate(-50%,-50%);
    transition:left 1.2s cubic-bezier(.16,1,.3,1),top 1.2s cubic-bezier(.16,1,.3,1);`;
  document.body.appendChild(glow);
  let mx = 0, my = 0;
  addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
  setInterval(() => { glow.style.left = mx+'px'; glow.style.top = (my+scrollY)+'px'; }, 60);
}

/* ── MAP IFRAME SRC FIX (real Salem coordinates) ── */
function fixMapEmbed() {
  const iframe = $('iframe[title*="Madarasi"]');
  if (!iframe) return;
  /* Real coordinates: 11.600000, 78.140000 approx Kondalampatti Salem */
  iframe.src = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3908.4!2d78.1378!3d11.598!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3babf0e6c32c5b29%3A0x79d3ba34d5c37c9c!2s242B%2C%20Bangalore%20Bypass%20Rd%2C%20Kondalampatti%2C%20Salem%2C%20Tamil%20Nadu%20636010!5e0!3m2!1sen!2sin!4v1680000000000';
}

/* ── SCROLL PROGRESS BAR ── */
function initScrollProgress() {
  const bar = document.createElement('div');
  bar.style.cssText = `position:fixed;top:0;left:0;height:2px;width:0%;
    background:linear-gradient(90deg,var(--red),var(--blue));
    z-index:2000;transition:width .1s linear;pointer-events:none;`;
  document.body.appendChild(bar);
  addEventListener('scroll', () => {
    const pct = (scrollY / (document.body.scrollHeight - innerHeight)) * 100;
    bar.style.width = clamp(pct, 0, 100) + '%';
  }, { passive: true });
}

/* ── SECTION HORIZONTAL STRIPE ENTRY ── */
function initStripeReveal() {
  $$('.section-tag').forEach(tag => {
    tag.dataset.clip = 'true';
    tag.style.cssText += ';clip-path:inset(0 100% 0 0);transition:clip-path .8s cubic-bezier(.16,1,.3,1) .1s;';
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { tag.style.clipPath = 'inset(0 0% 0 0)'; io.unobserve(tag); }
    }, { threshold: .5 });
    io.observe(tag);
  });
}

/* ── INIT ALL ── */
function boot() {
  initLoader();     /* must be first */
  initNavbar();
  initReveal();
  initParallax();
  initCardTilt();
  initMagneticBtns();
  initCounters();
  initReviews();
  initFloatingBtns();
  initSectionPulse();
  initSmokeCanvas();
  initScrollProgress();
  initStripeReveal();
  fixMapEmbed();
  /* cursor only on non-touch devices */
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    initCursor();
    initAmbientGlow();
  }
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();

/* ── DEV LOG ── */
console.log('%c🏍️ MADARASI MOTO ACCESSORIES', 'color:#ff2020;font-size:20px;font-weight:900;font-family:monospace;');
console.log('%cRide Hard. Upgrade Your Machine. | Salem, Tamil Nadu', 'color:#00c3ff;font-size:11px;');
