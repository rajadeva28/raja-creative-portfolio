const portfolioProjects = [{"id": 1, "brand": "Devria Sweets", "title": "Logo & Brand Identity", "category": "Branding", "description": "A warm identity system for a sweets brand, built around a distinctive monogram and a soft, inviting palette.", "image": "assets/work-01.jpg"}, {"id": 2, "brand": "Devria Sweets", "title": "Business Card", "category": "Print Design", "description": "A two-sided business card layout combining the brand mark, contact information and illustrated details.", "image": "assets/work-02.jpg"}, {"id": 3, "brand": "Devria Sweets", "title": "Thank You Card", "category": "Print Design", "description": "A branded thank-you card designed to extend the customer experience beyond the purchase.", "image": "assets/work-03.jpg"}, {"id": 4, "brand": "Devron Technologies", "title": "Corporate Flyer", "category": "Advertising", "description": "A corporate promotional flyer presenting software, mobile app, web and IT support services.", "image": "assets/work-04.jpg"}, {"id": 5, "brand": "Devron Technologies", "title": "Letterhead", "category": "Print Design", "description": "A clean stationery layout with a strong header, footer and structured contact details.", "image": "assets/work-05.jpg"}, {"id": 6, "brand": "Devria Sweets", "title": "Invoice Design", "category": "Print Design", "description": "A branded bill layout with clear item rows, totals and payment information.", "image": "assets/work-06.jpg"}, {"id": 7, "brand": "Devria Sweets", "title": "Menu Design", "category": "Advertising", "description": "A product menu presenting sweets, savouries, cakes and drinks with pricing and product imagery.", "image": "assets/work-07.jpg"}, {"id": 8, "brand": "Devria Sweets", "title": "Promotional Banner", "category": "Advertising", "description": "A promotional banner highlighting product quality, freshness and ordering information.", "image": "assets/work-08.jpg"}, {"id": 9, "brand": "Devron Solutions", "title": "Corporate Banner", "category": "Branding", "description": "A technology brand banner built around a bold symbol, service icons and a clear value proposition.", "image": "assets/work-09.jpg"}];
const grid = document.querySelector('#work-grid');
const dialog = document.querySelector('#project-dialog');
const dialogImage = document.querySelector('#dialog-image');
const dialogTitle = document.querySelector('#dialog-title');
const dialogCategory = document.querySelector('#dialog-category');
const dialogDescription = document.querySelector('#dialog-description');
const dialogCounter = document.querySelector('#dialog-counter');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let workCardObserver = null;
let activeProjectId = portfolioProjects[0]?.id ?? null;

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
  }, { threshold: 0.14, rootMargin: '0px 0px -5% 0px' });
  cards.forEach(card => workCardObserver.observe(card));
}

function openProject(id) {
  const project = portfolioProjects.find(item => item.id === id);
  if (!project) return;
  activeProjectId = id;
  dialogImage.src = project.image;
  dialogImage.alt = `${project.brand} — ${project.title}`;
  dialogTitle.textContent = `${project.brand} — ${project.title}`;
  dialogCategory.textContent = project.category;
  dialogDescription.textContent = project.description;
  const projectIndex = portfolioProjects.findIndex(item => item.id === id);
  dialogCounter.textContent = `${String(projectIndex + 1).padStart(2, '0')} / ${String(portfolioProjects.length).padStart(2, '0')}`;
  if (!dialog.open) dialog.showModal();
}

function moveProject(direction) {
  const currentIndex = portfolioProjects.findIndex(item => item.id === activeProjectId);
  const nextIndex = (currentIndex + direction + portfolioProjects.length) % portfolioProjects.length;
  openProject(portfolioProjects[nextIndex].id);
}

function renderProjects(filter = 'All') {
  const items = portfolioProjects.filter(project => filter === 'All' || project.category === filter);
  workCardObserver?.disconnect();

  grid.innerHTML = items.map(project => `
    <article class="work-card" tabindex="0" role="button" aria-haspopup="dialog"
      aria-label="View ${project.brand} ${project.title}" data-id="${project.id}">
      <div class="work-card-shell">
        <div class="work-image">
          <img src="${project.image}" alt="${project.brand} — ${project.title}" loading="lazy" decoding="async">
          <span class="work-image-index">${String(project.id).padStart(2, '0')}</span>
          <span class="work-open-label">EXPLORE PROJECT <b>↗</b></span>
        </div>
        <div class="work-meta">
          <div><h3>${project.brand}</h3><p>${project.title}</p></div>
          <span>${project.category}</span>
        </div>
      </div>
    </article>`).join('');

  const desktopFlights = [
    [-420, -260, -15], [0, -420, 11], [420, -260, 15],
    [-500, 0, -17], [0, 440, 8], [500, 0, 17],
    [-420, 270, -13], [0, 430, 10], [420, 270, 14]
  ];
  const mobileFlights = [
    [-180, -230, -10], [180, -250, 9], [-190, -120, -12],
    [190, -100, 11], [-180, 80, -9], [180, 100, 10],
    [-170, 200, -8], [170, 210, 8], [0, 250, 6]
  ];
  const flights = window.matchMedia('(max-width: 600px)').matches ? mobileFlights : desktopFlights;

  grid.querySelectorAll('.work-card').forEach(card => {
    const projectId = Number(card.dataset.id);
    const projectIndex = portfolioProjects.findIndex(item => item.id === projectId);
    const [flyX, flyY, flyRotate] = flights[projectIndex % flights.length];
    card.style.setProperty('--entry-x', `${flyX}px`);
    card.style.setProperty('--entry-y', `${flyY}px`);
    card.style.setProperty('--entry-rotate', `${flyRotate}deg`);
    card.style.setProperty('--entry-delay', `${items.findIndex(item => item.id === projectId) * 95}ms`);

    const shell = card.querySelector('.work-card-shell');
    const open = () => openProject(projectId);
    card.addEventListener('click', open);
    card.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        open();
      }
    });

    if (window.matchMedia('(pointer: fine)').matches && !reducedMotion) {
      shell.addEventListener('pointermove', event => {
        const rect = shell.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        shell.style.setProperty('--tilt-x', `${(0.5 - y) * 8}deg`);
        shell.style.setProperty('--tilt-y', `${(x - 0.5) * 10}deg`);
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
}

renderProjects();
document.querySelectorAll('.filter').forEach(button => button.addEventListener('click', () => {
  document.querySelector('.filter.is-active')?.classList.remove('is-active');
  button.classList.add('is-active');
  renderProjects(button.dataset.filter);
}));
document.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
document.querySelector('#dialog-prev').addEventListener('click', () => moveProject(-1));
document.querySelector('#dialog-next').addEventListener('click', () => moveProject(1));
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
dialog.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') { event.preventDefault(); moveProject(-1); }
  if (event.key === 'ArrowRight') { event.preventDefault(); moveProject(1); }
});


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

// Cinematic RAJA name reveal before the portfolio is uncovered.
(() => {
  const intro = document.querySelector('#name-intro');
  const skip = document.querySelector('#intro-skip');
  if (!intro) return;
  let revealTimer = null;
  const finish = () => {
    if (intro.classList.contains('is-leaving')) return;
    intro.classList.add('is-leaving');
    document.body.classList.remove('intro-pending');
    document.body.classList.add('intro-done');

    // Start the portrait reveal only AFTER the name-intro overlay has fully left.
    revealTimer = window.setTimeout(() => {
      intro.remove();
      const portraitScene = document.querySelector('#portrait-scene');
      if (portraitScene) {
        document.body.classList.add('portrait-reveal-start');
        portraitScene.classList.add('is-revealing');
      }
    }, 1250);
  };
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    finish();
  } else {
    window.setTimeout(finish, 2850);
    skip?.addEventListener('click', finish, {once:true});
    intro.addEventListener('click', event => {
      if (event.target === intro) finish();
    });
  }
})();

// Pointer-driven 3D parallax for the original, unaltered portrait photo.
(() => {
  const scene = document.querySelector('#portrait-scene');
  const frame = scene?.querySelector('.portrait-frame');
  if (!scene || !frame) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  if (reduce || !finePointer) return;
  let bounds;
  scene.addEventListener('pointerenter', () => { bounds = scene.getBoundingClientRect(); });
  scene.addEventListener('pointermove', event => {
    bounds ||= scene.getBoundingClientRect();
    const nx = (event.clientX - bounds.left) / bounds.width - .5;
    const ny = (event.clientY - bounds.top) / bounds.height - .5;
    scene.style.setProperty('--tilt-x', `${-ny * 9}deg`);
    scene.style.setProperty('--tilt-y', `${nx * 11}deg`);
    scene.style.setProperty('--move-x', `${nx * 5}px`);
    scene.style.setProperty('--move-y', `${ny * 4}px`);
    scene.style.setProperty('--pointer-x', `${(nx + .5) * 100}%`);
    scene.style.setProperty('--pointer-y', `${(ny + .5) * 100}%`);
  });
  scene.addEventListener('pointerleave', () => {
    bounds = null;
    scene.style.setProperty('--tilt-x', '0deg');
    scene.style.setProperty('--tilt-y', '0deg');
    scene.style.setProperty('--move-x', '0px');
    scene.style.setProperty('--move-y', '0px');
  });
})();
