/* SEGUDAB — menú del encabezado (compu y celu). Se usa en todas las páginas. */

const header = document.getElementById('site-header');
const toggle = document.getElementById('mobile-toggle');
const overlay = document.getElementById('nav-overlay');

const productsItem = document.getElementById('nav-products');
const productsLink = document.getElementById('products-link');

function isMobile() {
  return window.matchMedia('(max-width: 980px)').matches;
}

function setProductsExpanded(expanded) {
  productsItem.classList.toggle('open', expanded);
  productsLink.setAttribute('aria-expanded', String(expanded));
}

function openMenu() {
  header.classList.add('nav-open');
  toggle.setAttribute('aria-expanded', 'true');
  overlay.setAttribute('aria-hidden', 'false');
  document.documentElement.style.overflow = 'hidden';
  document.body.style.overflow = 'hidden';
}

function closeMenu() {
  header.classList.remove('nav-open');
  toggle.setAttribute('aria-expanded', 'false');
  overlay.setAttribute('aria-hidden', 'true');
  setProductsExpanded(false);
  document.documentElement.style.overflow = '';
  document.body.style.overflow = '';
}

toggle.addEventListener('click', () => {
  header.classList.contains('nav-open') ? closeMenu() : openMenu();
});

overlay.addEventListener('click', closeMenu);

productsLink.addEventListener('click', (e) => {
  if (!isMobile()) return;
  e.preventDefault();
  e.stopPropagation();
  setProductsExpanded(!productsItem.classList.contains('open'));
});

document.getElementById('main-nav').addEventListener('click', (e) => {
  const link = e.target.closest('a');
  if (!link || !isMobile()) return;
  if (link === productsLink) return;
  closeMenu();
});


document.addEventListener('click', (e) => {
  if (!isMobile()) return;
  if (!productsItem.classList.contains('open')) return;
  if (productsItem.contains(e.target)) return;
  setProductsExpanded(false);
});

window.addEventListener('resize', () => {
  if (!isMobile()) closeMenu();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && header.classList.contains('nav-open')) closeMenu();
});
