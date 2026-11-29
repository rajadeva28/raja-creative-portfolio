const portfolioProjects = [{"id": 1, "brand": "Devria Sweets", "title": "Logo & Brand Identity", "category": "Branding", "description": "A warm identity system for a sweets brand, built around a distinctive monogram and a soft, inviting palette.", "image": "assets/work-01.jpg"}, {"id": 2, "brand": "Devria Sweets", "title": "Business Card", "category": "Print Design", "description": "A two-sided business card layout combining the brand mark, contact information and illustrated details.", "image": "assets/work-02.jpg"}, {"id": 3, "brand": "Devria Sweets", "title": "Thank You Card", "category": "Print Design", "description": "A branded thank-you card designed to extend the customer experience beyond the purchase.", "image": "assets/work-03.jpg"}, {"id": 4, "brand": "Devron Technologies", "title": "Corporate Flyer", "category": "Advertising", "description": "A corporate promotional flyer presenting software, mobile app, web and IT support services.", "image": "assets/work-04.jpg"}, {"id": 5, "brand": "Devron Technologies", "title": "Letterhead", "category": "Print Design", "description": "A clean stationery layout with a strong header, footer and structured contact details.", "image": "assets/work-05.jpg"}, {"id": 6, "brand": "Devria Sweets", "title": "Invoice Design", "category": "Print Design", "description": "A branded bill layout with clear item rows, totals and payment information.", "image": "assets/work-06.jpg"}, {"id": 7, "brand": "Devria Sweets", "title": "Menu Design", "category": "Advertising", "description": "A product menu presenting sweets, savouries, cakes and drinks with pricing and product imagery.", "image": "assets/work-07.jpg"}, {"id": 8, "brand": "Devria Sweets", "title": "Promotional Banner", "category": "Advertising", "description": "A promotional banner highlighting product quality, freshness and ordering information.", "image": "assets/work-08.jpg"}, {"id": 9, "brand": "Devron Solutions", "title": "Corporate Banner", "category": "Branding", "description": "A technology brand banner built around a bold symbol, service icons and a clear value proposition.", "image": "assets/work-09.jpg"}];
const grid = document.querySelector('#work-grid');
const dialog = document.querySelector('#project-dialog');
const dialogImage = document.querySelector('#dialog-image');
const dialogTitle = document.querySelector('#dialog-title');
const dialogCategory = document.querySelector('#dialog-category');
const dialogDescription = document.querySelector('#dialog-description');

const workCardObserver = new IntersectionObserver(entries => entries.forEach(entry => {
  if (entry.isIntersecting) {
    entry.target.classList.add('is-visible');
    workCardObserver.unobserve(entry.target);
  }
}), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
function observeWorkCards() {
  document.querySelectorAll('.work-card:not(.is-visible)').forEach(card => workCardObserver.observe(card));
}
function renderProjects(filter = 'All') {
  const items = portfolioProjects.filter(project => filter === 'All' || project.category === filter);
  grid.innerHTML = items.map(project => `
    <article class="work-card" tabindex="0" role="button" aria-label="View ${project.brand} ${project.title}" data-id="${project.id}">
      <div class="work-image"><img src="${project.image}" alt="${project.brand} — ${project.title}" loading="lazy"></div>
      <div class="work-meta"><div><h3>${project.brand}</h3><p>${project.title}</p></div><span>${project.category}</span></div>
    </article>`).join('');
  grid.querySelectorAll('.work-card').forEach((card, index) => {
    const open = () => showProject(Number(card.dataset.id));
    const flightPaths = [
      [-360,-240,-13], [0,-340,10], [360,-230,14],
      [-420,0,-16], [420,20,17], [-350,250,-12],
      [0,340,9], [360,250,15], [-470,-170,-18]
    ];
    const [flyX,flyY,flyR] = flightPaths[index % flightPaths.length];
    card.style.setProperty('--fly-x', `${flyX}px`);
    card.style.setProperty('--fly-y', `${flyY}px`);
    card.style.setProperty('--fly-r', `${flyR}deg`);
    card.style.animationDelay = `${index * 105}ms`;
    card.addEventListener('click', open);
    card.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); open(); } });
    if (!window.matchMedia('(pointer: coarse)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      card.addEventListener('pointermove', event => {
        const r = card.getBoundingClientRect();
        const x = (event.clientX - r.left) / r.width;
        const y = (event.clientY - r.top) / r.height;
        const rx = (0.5 - y) * 9;
        const ry = (x - 0.5) * 11;
        card.style.transform = `perspective(1000px) translateY(-5px) rotateX(${rx}deg) rotateY(${ry}deg)`;
        card.style.setProperty('--pointer-x', `${x * 100}%`);
        card.style.setProperty('--pointer-y', `${y * 100}%`);
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    }
  });
  observeWorkCards();
}
function showProject(id) {
  const project = portfolioProjects.find(item => item.id === id);
  if (!project) return;
  dialogImage.src = project.image;
  dialogImage.alt = `${project.brand} — ${project.title}`;
  dialogTitle.textContent = `${project.brand} — ${project.title}`;
  dialogCategory.textContent = project.category;
  dialogDescription.textContent = project.description;
  dialog.showModal();
}
renderProjects();
document.querySelectorAll('.filter').forEach(button => button.addEventListener('click', () => {
  document.querySelector('.filter.is-active')?.classList.remove('is-active');
  button.classList.add('is-active');
  renderProjects(button.dataset.filter);
}));
document.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });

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

const workSection=document.querySelector('#work');
const workProgress=document.querySelector('#work-progress-bar');
if(workSection && workProgress){
 const updateWorkProgress=()=>{
  const rect=workSection.getBoundingClientRect();
  const total=workSection.offsetHeight-window.innerHeight;
  const passed=Math.min(1,Math.max(0,-rect.top/Math.max(1,total)));
  workProgress.style.width=`${passed*100}%`;
 };
 window.addEventListener('scroll',updateWorkProgress,{passive:true});
 updateWorkProgress();
}

// Cinematic RAJA name reveal before the portfolio is uncovered.
(() => {
  const intro = document.querySelector('#name-intro');
  const skip = document.querySelector('#intro-skip');
  if (!intro) return;
  const finish = () => {
    if (intro.classList.contains('is-leaving')) return;
    intro.classList.add('is-leaving');
    document.body.classList.remove('intro-pending');
    document.body.classList.add('intro-done');
    window.setTimeout(() => intro.remove(), 1300);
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
