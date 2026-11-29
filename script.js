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
   3. SELECTED WORK — projects with 3D fly-in, scroll "drum" curve, pointer tilt
   ========================================================================== */
const grid = document.querySelector('#work-grid');
let workCardObserver = null;
const isPhone = () => window.matchMedia('(max-width: 600px)').matches;

function observeWorkCards() {
  workCardObserver?.disconnect();
  const cards = grid.querySelectorAll('.work-card');
  if (reducedMotion || !('IntersectionObserver' in window)) {
    cards.forEach(card => card.classList.add('is-visible'));
    return;
  }
  workCardObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      workCardObserver.unobserve(entry.target);
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -4% 0px' });
  cards.forEach(card => workCardObserver.observe(card));
}

function renderProjects(filter = 'All') {
  const items = portfolioProjects.filter(project => filter === 'All' || project.category === filter);
  workCardObserver?.disconnect();

  grid.innerHTML = items.map(project => `
    <article class="work-card" data-id="${project.id}">
      <div class="work-depth">
        <div class="work-card-shell">
          <div class="work-stack">
            <span class="work-plate" aria-hidden="true"></span>
            <div class="work-image">
              <img src="${project.image}" alt="${project.brand} — ${project.title}" loading="lazy" decoding="async">
            </div>
            <span class="work-glare" aria-hidden="true"></span>
            <span class="work-image-index">${String(project.id).padStart(2, '0')}</span>
          </div>
          <div class="work-meta">
            <div><h3>${project.brand}</h3><p>${project.title}</p></div>
            <span>${project.category}</span>
          </div>
        </div>
      </div>
    </article>`).join('');

  const desktopFlights = [
    [-480, -300, -16, 40], [0, -460, 10, 0], [480, -300, 16, -40],
    [-560, 0, -18, 46], [0, 480, 8, 0], [560, 0, 18, -46],
    [-480, 300, -14, 40], [0, 460, 10, 0], [480, 300, 15, -40]
  ];
  const mobileFlights = [
    [-150, -120, -10, 34], [150, -120, 9, -34], [-160, -60, -12, 36],
    [160, -50, 11, -36], [-150, 60, -9, 32], [150, 70, 10, -32],
    [-140, 110, -8, 30], [140, 120, 8, -30], [0, 150, 6, 0]
  ];
  const flights = isPhone() ? mobileFlights : desktopFlights;

  grid.querySelectorAll('.work-card').forEach((card, order) => {
    const projectIndex = portfolioProjects.findIndex(item => item.id === Number(card.dataset.id));
    const [flyX, flyY, flyRotate, flyRY] = flights[projectIndex % flights.length];
    card.style.setProperty('--entry-x', `${flyX}px`);
    card.style.setProperty('--entry-y', `${flyY}px`);
    card.style.setProperty('--entry-rotate', `${flyRotate}deg`);
    card.style.setProperty('--entry-ry', `${flyRY}deg`);
    card.style.setProperty('--entry-delay', `${(order % 3) * 110 + Math.floor(order / 3) * 60}ms`);

    const shell = card.querySelector('.work-card-shell');
    if (finePointer && !reducedMotion) {
      shell.addEventListener('pointermove', event => {
        const rect = shell.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        shell.style.setProperty('--tilt-x', `${(0.5 - y) * 12}deg`);
        shell.style.setProperty('--tilt-y', `${(x - 0.5) * 16}deg`);
        shell.style.setProperty('--shine-x', `${x * 100}%`);
        shell.style.setProperty('--shine-y', `${y * 100}%`);
      });
      shell.addEventListener('pointerleave', () => {
        shell.style.setProperty('--tilt-x', '0deg');
        shell.style.setProperty('--tilt-y', '0deg');
      });
    }
  });

  observeWorkCards();
  updateDrum();
}

/* scroll-linked 3D "drum": cards curve away from the centre of the viewport */
let drumTicking = false;
function updateDrum() {
  drumTicking = false;
  if (reducedMotion || !grid) return;
  const vh = window.innerHeight;
  const gridTop = grid.getBoundingClientRect().top;
  if (gridTop > vh + 400 || gridTop + grid.offsetHeight < -400) return;
  grid.querySelectorAll('.work-card').forEach(card => {
    const centre = gridTop + card.offsetTop + card.offsetHeight / 2;
    const sx = clamp((centre - vh / 2) / (vh * 0.62), -1, 1);
    const depth = card.firstElementChild;
    depth.style.setProperty('--sx', sx.toFixed(3));
    depth.style.setProperty('--sa', Math.abs(sx).toFixed(3));
  });
}
window.addEventListener('scroll', () => {
  if (drumTicking) return;
  drumTicking = true;
  requestAnimationFrame(updateDrum);
}, { passive: true });
window.addEventListener('resize', () => { if (!drumTicking) { drumTicking = true; requestAnimationFrame(updateDrum); } });

renderProjects();
document.querySelectorAll('.filter').forEach(button => button.addEventListener('click', () => {
  document.querySelector('.filter.is-active')?.classList.remove('is-active');
  button.classList.add('is-active');
  renderProjects(button.dataset.filter);
}));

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

const workSection = document.querySelector('#work');
const workProgress = document.querySelector('#work-progress-bar');
const exhibitionStage = document.querySelector('#exhibition-stage');
if (workSection && workProgress) {
  let galleryTicking = false;
  const updateGalleryScroll = () => {
    const rect = workSection.getBoundingClientRect();
    const total = Math.max(1, workSection.offsetHeight - window.innerHeight);
    const progress = Math.min(1, Math.max(0, -rect.top / total));
    workProgress.style.width = `${progress * 100}%`;
    exhibitionStage?.style.setProperty('--gallery-shift', `${progress * -34}px`);
    galleryTicking = false;
  };
  window.addEventListener('scroll', () => {
    if (galleryTicking) return;
    galleryTicking = true;
    window.requestAnimationFrame(updateGalleryScroll);
  }, { passive: true });
  updateGalleryScroll();
}
