// Sticky header: hide on scroll down, show on scroll up. Full-screen mobile menu + dropdowns.
import { lockScroll, unlockScroll } from './lenis.js';
export function initHeader() {
  const header = document.querySelector('[data-header]');
  if (!header) return;

  const setH = () => document.documentElement.style.setProperty('--header-h', `${header.offsetHeight}px`);
  setH();
  new ResizeObserver(setH).observe(header);

  // Hide/show on scroll direction
  let lastY = window.scrollY;
  let ticking = false;
  const THRESH = 6;
  const hero = document.body.classList.contains('has-hero') ? document.querySelector('[data-hero], [data-page-hero]') : null;
  const navbar = header.querySelector('.navbar');
  const onScroll = () => {
    const y = window.scrollY;
    const menuOpen = header.querySelector('[data-nav-menu].is-open');
    header.classList.toggle('is-scrolled', y > 8);
    header.classList.toggle('is-compact', y > 80);
    // Homepage: transparent over the hero, solid cream once the hero has scrolled under the bar.
    const pastHero = !hero || hero.getBoundingClientRect().bottom <= navbar.getBoundingClientRect().bottom + 1;
    header.classList.toggle('is-solid', pastHero || Boolean(menuOpen));
    if (!menuOpen && Math.abs(y - lastY) > THRESH) {
      const down = y > lastY && y > header.offsetHeight * 1.5;
      header.classList.toggle('is-hidden', down);
      if (down) closeAllDropdowns();
      lastY = y;
    }
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();

  // Mobile menu
  const toggle = header.querySelector('[data-nav-toggle]');
  const menu = header.querySelector('[data-nav-menu]');
  const desktop = window.matchMedia('(min-width: 992px)');
  const outside = () => [document.querySelector('main'), document.querySelector('.site-footer'), document.querySelector('.wa-float'), header.querySelector('.topbar')].filter(Boolean);
  const setMenu = (open) => {
    if (menu.classList.contains('is-open') === open) return;
    toggle.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('is-open', open);
    toggle.querySelector('.visually-hidden').textContent = open ? 'Close menu' : 'Menu';
    // Full-screen overlay: lock page scroll (pauses Lenis) and make the page behind inert.
    outside().forEach((el) => { el.inert = open; });
    if (open) { header.classList.remove('is-hidden'); lockScroll('menu'); } else { unlockScroll('menu'); }
    onScroll();
  };
  toggle?.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  desktop.addEventListener('change', () => setMenu(false));
  menu?.addEventListener('click', (e) => { if (e.target.closest('a, [data-book]') && !desktop.matches) setMenu(false); });

  // Dropdowns (disclosure pattern): click/Enter toggles, hover opens on desktop, Esc closes.
  const dropdowns = [...header.querySelectorAll('[data-dropdown]')];
  function closeAllDropdowns(except) {
    dropdowns.forEach((dd) => { if (dd !== except) dd.querySelector('button').setAttribute('aria-expanded', 'false'); });
  }
  dropdowns.forEach((dd) => {
    const btn = dd.querySelector('button');
    let hoverTimer;
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') !== 'true';
      closeAllDropdowns(dd);
      btn.setAttribute('aria-expanded', String(open));
    });
    dd.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse' || !desktop.matches) return;
      clearTimeout(hoverTimer); closeAllDropdowns(dd); btn.setAttribute('aria-expanded', 'true');
    });
    dd.addEventListener('pointerleave', (e) => {
      if (e.pointerType !== 'mouse' || !desktop.matches) return;
      hoverTimer = setTimeout(() => btn.setAttribute('aria-expanded', 'false'), 120);
    });
    // Desktop only: on mobile the menu is inline, so collapsing on focusout would shift the layout under the user's tap.
    dd.addEventListener('focusout', (e) => { if (desktop.matches && !dd.contains(e.relatedTarget)) btn.setAttribute('aria-expanded', 'false'); });
    dd.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') {
        btn.setAttribute('aria-expanded', 'false'); btn.focus();
      }
    });
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('[data-dropdown]')) closeAllDropdowns(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('is-open')) { setMenu(false); toggle.focus(); }
  });
}
