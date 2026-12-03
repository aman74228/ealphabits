// WAI-ARIA tabs (automatic activation) with a shared sliding indicator and
// animated panel swaps. All panels exist in the HTML; JS only toggles [hidden].
import { gsap, ScrollTrigger, prefersReducedMotion } from './motion.js';

const registry = new Map(); // id -> controller

export function getTabs(id) { return registry.get(id); }

export function initAllTabs(scope = document) {
  scope.querySelectorAll('[data-tabs]').forEach((el) => initTabs(el));
}

export function initTabs(root) {
  if (root._tabs) return root._tabs;
  const list = root.querySelector('[role="tablist"]');
  const tabs = [...list.querySelectorAll('[role="tab"]')];
  const panelsWrap = root.querySelector('.tabs__panels');
  const panels = tabs.map((t) => document.getElementById(t.getAttribute('aria-controls')));
  const indicator = list.querySelector('.tabs__indicator');
  let current = Math.max(0, tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true'));
  let busy = null;

  // Initial state (JS takes over from the no-JS stacked layout)
  tabs.forEach((t, i) => {
    const on = i === current;
    t.setAttribute('aria-selected', String(on));
    t.tabIndex = on ? 0 : -1;
    panels[i].hidden = !on;
  });
  root.classList.add('is-ready');

  const placeIndicator = (animate) => {
    if (!indicator) return;
    const tab = tabs[current];
    // Vertical tablists (aria-orientation=vertical, e.g. homepage "What we do") slide a bar up/down,
    // unless CSS has turned the list into a horizontal pill row (phones): then fall back to x/width.
    const vertical = list.getAttribute('aria-orientation') === 'vertical' && getComputedStyle(list).flexDirection !== 'row';
    const vars = vertical ? { x: 0, y: tab.offsetTop, height: tab.offsetHeight, width: '' } : { y: 0, height: '', x: tab.offsetLeft - 4, width: tab.offsetWidth };
    if (animate && !prefersReducedMotion()) gsap.to(indicator, { ...vars, duration: 0.5, ease: 'eaInOut', overwrite: 'auto' });
    else gsap.set(indicator, vars);
  };
  placeIndicator(false);
  new ResizeObserver(() => placeIndicator(false)).observe(list);

  // Mobile pill row: keep the active tab scrolled into view (horizontal only — never moves the page).
  const revealTab = (animate) => {
    if (list.scrollWidth <= list.clientWidth + 1) return;
    const tab = tabs[current];
    const left = tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2;
    list.scrollTo({ left: Math.max(0, left), behavior: animate && !prefersReducedMotion() ? 'smooth' : 'auto' });
  };
  revealTab(false);

  // Right-edge fade while more tabs are hidden off to the right (mobile pill row).
  const updateFade = () => {
    const more = list.scrollWidth - list.clientWidth - list.scrollLeft > 2;
    list.classList.toggle('has-more-right', more);
  };
  list.addEventListener('scroll', updateFade, { passive: true });
  new ResizeObserver(updateFade).observe(list);
  updateFade();

  const items = (panel) => {
    const marked = panel.querySelectorAll('[data-tab-item]');
    return marked.length ? [...marked] : [...panel.children];
  };

  function activate(indexOrKey, { focus = false, animate = true } = {}) {
    const next = typeof indexOrKey === 'number'
      ? indexOrKey
      : tabs.findIndex((t) => t.dataset.tabKey === indexOrKey);
    if (next < 0) return;
    if (focus) tabs[next].focus();
    if (next === current) return;

    const prev = current;
    current = next;
    tabs.forEach((t, i) => {
      const on = i === next;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    placeIndicator(animate);
    revealTab(animate);

    // Interruption-safe: if a swap is still running, stop it where it is (no jump to its end) and
    // fade out whichever panel is currently on screen; every other panel is hidden at once.
    let outPanel = panels[prev];
    const inPanel = panels[next];
    if (busy && busy.isActive()) {
      busy.kill();
      const shown = panels.find((pnl) => !pnl.hidden && pnl !== inPanel) || outPanel;
      panels.forEach((pnl) => { if (pnl !== shown) { pnl.hidden = true; gsap.set(items(pnl), { clearProps: 'all' }); } });
      outPanel = shown;
    }
    busy = null;

    const done = () => {
      ScrollTrigger.refresh();
      root.dispatchEvent(new CustomEvent('tabs:change', { bubbles: true, detail: { key: tabs[next].dataset.tabKey, index: next, panel: inPanel } }));
    };

    const announce = () => root.dispatchEvent(new CustomEvent('tabs:show', { bubbles: true, detail: { key: tabs[next].dataset.tabKey, panel: inPanel } }));
    if (!animate || prefersReducedMotion()) {
      outPanel.hidden = true; inPanel.hidden = false;
      announce();
      done();
      return;
    }

    const startH = panelsWrap.offsetHeight;
    const tl = gsap.timeline({ onComplete: () => { gsap.set(panelsWrap, { clearProps: 'height,overflow' }); done(); } });
    busy = tl;
    tl.to(items(outPanel), { autoAlpha: 0, y: 12, duration: 0.25, stagger: 0.03, ease: 'eaOut' })
      .add(() => {
        outPanel.hidden = true;
        gsap.set(items(outPanel), { clearProps: 'all' });
        inPanel.hidden = false;
        announce();
        const endH = inPanel.offsetHeight;
        tl.add(gsap.fromTo(panelsWrap, { height: startH, overflow: 'hidden' }, { height: endH, duration: 0.5, ease: 'eaInOut' }), tl.time());
        tl.add(gsap.fromTo(items(inPanel), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.06, ease: 'eaOut', clearProps: 'opacity,visibility,transform' }), tl.time());
      });
  }

  list.addEventListener('click', (e) => {
    const tab = e.target.closest('[role="tab"]');
    if (tab) activate(tabs.indexOf(tab));
  });
  list.addEventListener('keydown', (e) => {
    // Horizontal tablists use ←/→; vertical ones (aria-orientation=vertical, e.g. IoT s4) use ↑/↓.
    const vertical = list.getAttribute('aria-orientation') === 'vertical';
    const map = vertical ? { ArrowDown: 1, ArrowUp: -1 } : { ArrowRight: 1, ArrowLeft: -1 };
    let idx = null;
    if (e.key in map) idx = (current + map[e.key] + tabs.length) % tabs.length;
    else if (e.key === 'Home') idx = 0;
    else if (e.key === 'End') idx = tabs.length - 1;
    if (idx === null) return;
    e.preventDefault();
    activate(idx, { focus: true });
  });

  const ctrl = { root, activate, get key() { return tabs[current].dataset.tabKey; } };
  root._tabs = ctrl;
  if (root.id) registry.set(root.id, ctrl);
  return ctrl;
}
