const portfolioProjects = [{"id": 1, "brand": "Devria Sweets", "title": "Logo & Brand Identity", "category": "Branding", "description": "A warm identity system for a sweets brand, built around a distinctive monogram and a soft, inviting palette.", "image": "assets/work-01.jpg"}, {"id": 2, "brand": "Devria Sweets", "title": "Business Card", "category": "Print Design", "description": "A two-sided business card layout combining the brand mark, contact information and illustrated details.", "image": "assets/work-02.jpg"}, {"id": 3, "brand": "Devria Sweets", "title": "Thank You Card", "category": "Print Design", "description": "A branded thank-you card designed to extend the customer experience beyond the purchase.", "image": "assets/work-03.jpg"}, {"id": 4, "brand": "Devron Technologies", "title": "Corporate Flyer", "category": "Advertising", "description": "A corporate promotional flyer presenting software, mobile app, web and IT support services.", "image": "assets/work-04.jpg"}, {"id": 5, "brand": "Devron Technologies", "title": "Letterhead", "category": "Print Design", "description": "A clean stationery layout with a strong header, footer and structured contact details.", "image": "assets/work-05.jpg"}, {"id": 6, "brand": "Devria Sweets", "title": "Invoice Design", "category": "Print Design", "description": "A branded bill layout with clear item rows, totals and payment information.", "image": "assets/work-06.jpg"}, {"id": 7, "brand": "Devria Sweets", "title": "Menu Design", "category": "Advertising", "description": "A product menu presenting sweets, savouries, cakes and drinks with pricing and product imagery.", "image": "assets/work-07.jpg"}, {"id": 8, "brand": "Devria Sweets", "title": "Promotional Banner", "category": "Advertising", "description": "A promotional banner highlighting product quality, freshness and ordering information.", "image": "assets/work-08.jpg"}, {"id": 9, "brand": "Devron Solutions", "title": "Corporate Banner", "category": "Branding", "description": "A technology brand banner built around a bold symbol, service icons and a clear value proposition.", "image": "assets/work-09.jpg"}];

/* ==========================================================================
   Helpers
   ========================================================================== */
const root = document.documentElement;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(pointer: fine)').matches;
const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const smooth = t => t * t * (3 - 2 * t);

/* ==========================================================================
   1. INTRO — scroll / swipe / key to enter.
      Drives --p (intro progress) and --q (hero reveal) on <html>.
      The page can never rest half-open: it magnetically settles to open or closed.
   ========================================================================== */
(() => {
  const intro = document.querySelector('#name-intro');
  const skip = document.querySelector('#intro-skip');
  const cue = document.querySelector('#intro-cue');

  const open = () => {
    root.classList.remove('intro-pending');
    root.classList.add('intro-done');
    root.style.removeProperty('--p');
    root.style.removeProperty('--q');
    intro?.remove();
    window.scrollTo(0, 0);
  };
  const apply = p => {
    root.style.setProperty('--p', p.toFixed(4));
    root.style.setProperty('--q', smooth(clamp((p - 0.22) / 0.78)).toFixed(4));
  };

  window.__introReady = true;
  if (!intro || reducedMotion) { open(); return; }

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);

  let target = 0, current = 0, last = performance.now(), idle = 0, finished = false;

  const settle = () => { target = target >= 0.15 ? 1 : 0; wake(); };
  const nudge = delta => {
    if (finished) return;
    target = clamp(target + delta);
    clearTimeout(idle);
    idle = setTimeout(settle, 650);
    wake();
  };
  const jumpOpen = () => { clearTimeout(idle); target = 1; wake(); };

  let running = false;
  function wake() { if (!running && !finished) { running = true; last = performance.now(); requestAnimationFrame(tick); } }
  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    current += (target - current) * (1 - Math.exp(-dt * (target === 1 ? 6.5 : 9)));
    if (Math.abs(target - current) < 0.0006) current = target;
    apply(current);
    if (current >= 0.999) { finished = true; cleanup(); open(); return; }
    if (current === target) { running = false; return; }
    requestAnimationFrame(tick);
  }

  /* wheel / trackpad */
  const onWheel = e => {
    e.preventDefault();
    const unit = e.deltaMode === 1 ? 32 : 1;
    nudge(clamp(e.deltaY * unit, -140, 140) / 620);
  };
  /* touch swipe */
  let touchY = null;
  const onTouchStart = e => { touchY = e.touches[0].clientY; };
  const onTouchMove = e => {
    if (touchY === null) return;
    e.preventDefault();
    const y = e.touches[0].clientY;
    nudge((touchY - y) / (window.innerHeight * 0.62));
    touchY = y;
  };
  const onTouchEnd = () => { touchY = null; clearTimeout(idle); idle = setTimeout(settle, 120); };
  /* keyboard */
  const onKey = e => {
    if (['ArrowDown', 'PageDown', ' ', 'Enter', 'End'].includes(e.key)) { e.preventDefault(); jumpOpen(); }
    else if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); nudge(-0.3); }
  };

  intro.addEventListener('wheel', onWheel, { passive: false });
  intro.addEventListener('touchstart', onTouchStart, { passive: true });
  intro.addEventListener('touchmove', onTouchMove, { passive: false });
  intro.addEventListener('touchend', onTouchEnd, { passive: true });
  intro.addEventListener('touchcancel', onTouchEnd, { passive: true });
  window.addEventListener('keydown', onKey);
  skip?.addEventListener('click', jumpOpen);
  cue?.addEventListener('click', jumpOpen);
  function cleanup() { window.removeEventListener('keydown', onKey); }

  apply(0);
})();

/* ==========================================================================
   2. PORTRAIT — real 3D scene: pointer / drag tilt, idle sway, scroll depth
   ========================================================================== */
(() => {
  const scene = document.querySelector('#portrait-scene');
  const hero = document.querySelector('.hero');
  if (!scene || !hero) return;

  let tx = 0, ty = 0, cx = 0, cy = 0, engaged = 0, visible = true, running = false;

  const setTarget = (event) => {
    const r = scene.getBoundingClientRect();
    const nx = clamp((event.clientX - r.left) / r.width, 0, 1) - .5;
    const ny = clamp((event.clientY - r.top) / r.height, 0, 1) - .5;
    tx = nx; ty = ny; engaged = 1;
    wake();
  };
  const release = () => { tx = 0; ty = 0; engaged = 0; wake(); };
  if (!reducedMotion) {
    scene.addEventListener('pointermove', setTarget);
    scene.addEventListener('pointerleave', release);
    scene.addEventListener('pointerup', release);
    scene.addEventListener('pointercancel', release);
  }

  const io = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; if (visible) wake(); }, { threshold: 0 });
  io.observe(hero);
  window.addEventListener('scroll', () => wake(), { passive: true });

  function wake() { if (!running && visible) { running = true; requestAnimationFrame(frame); } }
  function frame(now) {
    running = false;
    if (!visible) return;
    const t = now / 1000;
    const introOpen = !root.classList.contains('intro-pending');
    const sway = reducedMotion || !introOpen ? 0 : Math.sin(t * 0.75) * 6.5 * (1 - engaged * 0.75);
    const bob  = reducedMotion || !introOpen ? 0 : Math.cos(t * 0.55) * 1.8 * (1 - engaged * 0.75);
    cx += (tx - cx) * 0.09;
    cy += (ty - cy) * 0.09;

    const hs = clamp(window.scrollY / Math.max(1, hero.offsetHeight * 0.9));
    scene.style.setProperty('--tilt-y', `${(cx * 24 + sway).toFixed(2)}deg`);
    scene.style.setProperty('--tilt-x', `${(-cy * 18 + bob).toFixed(2)}deg`);
    scene.style.setProperty('--move-x', `${(cx * 14).toFixed(2)}px`);
    scene.style.setProperty('--move-y', `${(cy * 10).toFixed(2)}px`);
    scene.style.setProperty('--px', (cx * 2 + sway / 6.5 * .6).toFixed(3));
    scene.style.setProperty('--py', (cy * 2).toFixed(3));
    root.style.setProperty('--hs', hs.toFixed(3));

    running = true;               // keep sampling while visible (idle sway is continuous)
    requestAnimationFrame(frame);
  }
  wake();
})();

/* ==========================================================================
   3. PROJECT UNIVERSE — designs float around a 3D portal core.
      Point at a card: the core turns to it, a beam links them, the card steps forward.
      Phones: the card nearest the screen centre is picked as you scroll. Select a card to open it.
   ========================================================================== */
(() => {
  const stage = document.querySelector('#s4-stage');
  const section = document.querySelector('#work');
  const deck = document.querySelector('#s4-deck');
  const core = document.querySelector('#s4-core');
  const rig = document.querySelector('#core-rig');
  const beam = document.querySelector('#s4-beam');
  const beamPath = document.querySelector('#beam-path');
  const beamGlow = document.querySelector('#beam-glow');
  const viewer = document.querySelector('#viewer');
  if (!stage || !deck) return;

  /* card position on the stage: [x%, y%, width%, depth, tilt°] */
  const AT = {
    1: [11, 58, 13, 1, -3], 2: [50, 93, 11, 1.4, 0], 3: [24, 83, 16, 1.3, -3],
    4: [89, 58, 13, 1, 3], 5: [72, 57, 10.5, .85, -2], 6: [76, 82, 18, 1.3, 3],
    7: [28, 57, 10.5, .85, 2], 8: [66, 41, 18, .7, 2], 9: [34, 41, 18, .7, -2]
  };
  const phone = () => window.matchMedia('(max-width: 760px)').matches;
  const items = portfolioProjects.slice().sort((p, q) => AT[p.id][3] - AT[q.id][3]);

  items.forEach(p => {
    const [x, y, w, d, rot] = AT[p.id];
    const li = document.createElement('li');
    li.className = 'g-pos';
    li.dataset.id = p.id;
    li.style.cssText = `--x:${x};--y:${y};--w:${w};--d:${d};--n:${p.id};z-index:${d <= .85 ? 4 : 6}`;
    li.innerHTML = `<div class="g-mat"><button class="g-card" type="button" style="rotate:${rot}deg" aria-label="Open ${p.brand}, ${p.title}"><img src="${p.image}" alt="${p.brand}, ${p.title}" loading="lazy" decoding="async"><span class="g-cap"><b>${p.brand}</b><span>${p.title}</span></span></button></div>`;
    deck.appendChild(li);
  });
  const cards = [...deck.querySelectorAll('.g-pos')];

  /* ---- viewer (click to open, prev / next) ---- */
  const byId = portfolioProjects.slice().sort((p, q) => p.id - q.id);
  let viewIndex = 0;
  function showProject(i) {
    viewIndex = (i + byId.length) % byId.length;
    const p = byId[viewIndex];
    viewer.querySelector('#viewer-img').src = p.image;
    viewer.querySelector('#viewer-img').alt = `${p.brand}, ${p.title}`;
    viewer.querySelector('#viewer-title').textContent = `${p.brand} — ${p.title}`;
    viewer.querySelector('#viewer-cat').textContent = `${String(p.id).padStart(2, '0')} · ${p.category}`;
    viewer.querySelector('#viewer-desc').textContent = p.description;
  }
  cards.forEach(li => li.querySelector('button').addEventListener('click', () => {
    showProject(byId.findIndex(p => p.id === Number(li.dataset.id)));
    if (typeof viewer.showModal === 'function') viewer.showModal(); else viewer.setAttribute('open', '');
  }));
  viewer.querySelector('.viewer-close').addEventListener('click', () => viewer.close());
  viewer.querySelector('.viewer-prev').addEventListener('click', () => showProject(viewIndex - 1));
  viewer.querySelector('.viewer-next').addEventListener('click', () => showProject(viewIndex + 1));
  viewer.addEventListener('click', e => { if (e.target === viewer) viewer.close(); });
  viewer.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') showProject(viewIndex - 1);
    if (e.key === 'ArrowRight') showProject(viewIndex + 1);
  });

  /* ---- entrance ---- */
  if (reducedMotion || !('IntersectionObserver' in window)) {
    stage.classList.add('is-live'); cards.forEach(li => li.classList.add('in'));
  } else {
    const once = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { stage.classList.add('is-live'); once.disconnect(); } }, { threshold: 0.4 });
    once.observe(stage);
    const per = new IntersectionObserver(es => es.forEach(e => {      /* phones: each card flies in as it arrives */
      if (!e.isIntersecting) return;
      e.target.style.setProperty('--td', `${(cards.indexOf(e.target) % 2) * 0.12}s`);
      e.target.classList.add('in'); per.unobserve(e.target);
    }), { threshold: 0.12 });
    cards.forEach(li => per.observe(li));
  }

  /* ---- selection: core looks at the card, beam links them ---- */
  let selected = null, leaveTimer = 0;
  const pt = { x: 0, y: 0, sx: 0, sy: 0 };
  addEventListener('pointermove', e => { pt.x = e.clientX / innerWidth * 2 - 1; pt.y = e.clientY / innerHeight * 2 - 1; }, { passive: true });

  function aim() {
    if (!selected) return;
    const cr = core.getBoundingClientRect();
    const r = selected.querySelector('.g-card').getBoundingClientRect();
    const cx = cr.left + cr.width / 2, cy = cr.top + cr.height / 2;
    const tx = r.left + r.width / 2, ty = r.top + r.height / 2;
    const dx = tx - cx, dy = ty - cy;
    rig.style.setProperty('--cry', `${clamp(dx / 260 * 20, -34, 34).toFixed(1)}deg`);
    rig.style.setProperty('--crx', `${clamp(-dy / 260 * 16, -26, 26).toFixed(1)}deg`);
    if (phone()) return;
    const sr = stage.getBoundingClientRect();
    const len = Math.hypot(dx, dy) || 1;
    const mx = (cx + tx) / 2 - sr.left, my = (cy + ty) / 2 - sr.top - len * 0.16;
    const d = `M${(cx - sr.left).toFixed(1)} ${(cy - sr.top).toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${(tx - sr.left).toFixed(1)} ${(ty - sr.top).toFixed(1)}`;
    beamPath.setAttribute('d', d); beamGlow.setAttribute('d', d);
  }
  function select(li, soft = false) {
    clearTimeout(leaveTimer);
    if (selected && selected !== li) selected.classList.remove('is-selected', 'is-soft');
    selected = li;
    li.classList.add('is-selected'); li.classList.toggle('is-soft', soft);
    deck.classList.add('has-sel'); stage.classList.add('has-focus');
    aim(); if (!phone()) beam.classList.add('on');
  }
  function release(delay = 140) {
    clearTimeout(leaveTimer);
    leaveTimer = setTimeout(() => {
      selected?.classList.remove('is-selected', 'is-soft'); selected = null;
      deck.classList.remove('has-sel'); stage.classList.remove('has-focus'); beam.classList.remove('on');
    }, delay);
  }
  if (finePointer) {
    cards.forEach(li => {
      li.addEventListener('pointerenter', () => select(li));
      li.addEventListener('pointerleave', () => release());
      li.addEventListener('focusin', () => select(li));
      li.addEventListener('focusout', () => release());
    });
  }
  /* phones: nearest card to the screen centre */
  let pickTick = false;
  function autoPick() {
    pickTick = false;
    if (!phone() || finePointer && window.innerWidth > 760) return;
    const vh = innerHeight; let best = null, bestD = 1e9;
    cards.forEach(li => {
      const r = li.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return;
      const dist = Math.abs(r.top + r.height / 2 - vh * 0.55);
      if (dist < bestD) { bestD = dist; best = li; }
    });
    if (best && bestD < vh * 0.3 && best.classList.contains('in')) select(best, true); else if (selected) release(0);
  }
  addEventListener('scroll', () => { if (!pickTick) { pickTick = true; requestAnimationFrame(autoPick); } }, { passive: true });

  /* ---- frame loop: pointer parallax + depth, only while the stage is on screen ---- */
  let onScreen = false, running = false;
  new IntersectionObserver(es => { onScreen = es[0].isIntersecting; if (onScreen) wake(); }, { rootMargin: '120px' }).observe(section);
  function wake() { if (!running) { running = true; requestAnimationFrame(frame); } }
  function frame() {
    if (!onScreen) { running = false; return; }
    pt.sx += (pt.x - pt.sx) * 0.1; pt.sy += (pt.y - pt.sy) * 0.1;
    if (!phone() && !reducedMotion) {
      const r = section.getBoundingClientRect();
      const p = clamp(-r.top / Math.max(1, r.height - innerHeight));
      cards.forEach(li => {
        const d = parseFloat(li.style.getPropertyValue('--d'));
        li.style.transform = `translate3d(${(-pt.sx * 30 * d).toFixed(1)}px,${(-pt.sy * 18 * d + (p - .5) * -60 * (d - .9)).toFixed(1)}px,${((d - 1) * 80).toFixed(1)}px)`;
      });
      if (selected) aim();
      else {                                            /* idle: the core follows your pointer */
        rig.style.setProperty('--cry', `${(pt.sx * 14).toFixed(1)}deg`);
        rig.style.setProperty('--crx', `${(-pt.sy * 10).toFixed(1)}deg`);
      }
    } else if (phone() && selected) aim();
    requestAnimationFrame(frame);
  }
  addEventListener('resize', () => { if (!phone()) cards.forEach(li => li.classList.remove('in')); else cards.forEach(li => li.classList.add('in')); });
})();

/* ==========================================================================
   4. Navigation, reveals, contact, work progress
   ========================================================================== */
const menuButton = document.querySelector('.menu-button');
const navigation = document.querySelector('.navigation');
menuButton.addEventListener('click', () => {
  const isOpen = navigation.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(isOpen));
});
navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  navigation.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
}));

const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
  if (entry.isIntersecting) { entry.target.classList.add('visible'); revealObserver.unobserve(entry.target); }
}), { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(element => revealObserver.observe(element));

const cfg = window.PORTFOLIO_CONFIG || {};
const actions = document.querySelector('#contact-actions');
const contactLinks = [];
if (cfg.email) contactLinks.push({ label: 'Email me ↗', href: `mailto:${cfg.email}` });
if (cfg.phone) contactLinks.push({ label: 'Call me ↗', href: `tel:${cfg.phone.replace(/[^+0-9]/g, '')}` });
for (const [network, url] of Object.entries(cfg.links || {})) {
  if (url) contactLinks.push({ label: `${network.charAt(0).toUpperCase()}${network.slice(1)} ↗`, href: url, external: true });
}
if (contactLinks.length) {
  actions.innerHTML = contactLinks.map(item => `<a href="${item.href}" ${item.external ? 'target="_blank" rel="noopener noreferrer"' : ''}>${item.label}</a>`).join('');
}
document.querySelector('#year').textContent = new Date().getFullYear();


/* Contact portrait: same 3D photo as the hero, pointer tilt + idle sway */
(() => {
  const wrap = document.querySelector('#contact-portrait');
  const rig = wrap && wrap.querySelector('.cportrait-rig');
  if (!rig) return;
  let tx = 0, ty = 0, cx = 0, cy = 0, visible = false, running = false;
  if (!reducedMotion) {
    wrap.addEventListener('pointermove', e => {
      const r = wrap.getBoundingClientRect();
      tx = clamp((e.clientX - r.left) / r.width, 0, 1) - .5;
      ty = clamp((e.clientY - r.top) / r.height, 0, 1) - .5;
      wake();
    });
    wrap.addEventListener('pointerleave', () => { tx = 0; ty = 0; wake(); });
  }
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) wake(); }, { threshold: 0 }).observe(wrap);
  function wake() { if (!running && visible) { running = true; requestAnimationFrame(frame); } }
  function frame(now) {
    running = false;
    if (!visible) return;
    const sway = reducedMotion ? 0 : Math.sin(now / 1000 * .75) * 5;
    cx += (tx - cx) * .09; cy += (ty - cy) * .09;
    rig.style.setProperty('--tilt-y', (cx * 24 + sway).toFixed(2) + 'deg');
    rig.style.setProperty('--tilt-x', (-cy * 18).toFixed(2) + 'deg');
    rig.style.setProperty('--px', (cx * 2).toFixed(3));
    rig.style.setProperty('--py', (cy * 2).toFixed(3));
    running = true; requestAnimationFrame(frame);
  }
})();
