// "See how it works" (§4.5): smooth-scroll to the matching How it works block in
// §4.7, activate the matching Result tab, and update the URL hash so it's linkable.
import { getTabs } from './tabs.js';
import { scrollToTarget } from './lenis.js';

const KEYS = ['camera-ai', 'iot', 'enterprise-ai'];

function go(key, { push = true, immediate = false } = {}) {
  const tabs = getTabs('result-tabs');
  // Scroll to the Result panel (A4 thumbnail tabs: the panel sits above the thumbnails); the hash stays how-it-works-*
  const target = document.getElementById(`res-panel-${key}`) || document.getElementById(`how-it-works-${key}`);
  if (!tabs || !target) return;
  // Swap instantly: the panel must be laid out before we measure the scroll target,
  // and the visitor is about to scroll there anyway.
  tabs.activate(key, { animate: false });
  if (push) history.pushState(null, '', `#how-it-works-${key}`);
  // Wait a frame so the panel is laid out before measuring the scroll target.
  requestAnimationFrame(() => requestAnimationFrame(() => {
    scrollToTarget(target, { immediate, onComplete: () => target.focus({ preventScroll: true }) });
  }));
}

export function initHowItWorksLinks() {
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-howto]');
    if (!a) return;
    e.preventDefault();
    go(a.dataset.howto);
  });
  const fromHash = () => {
    const m = location.hash.match(/^#how-it-works-(.+)$/);
    if (m && KEYS.includes(m[1])) go(m[1], { push: false, immediate: true });
  };
  window.addEventListener('popstate', fromHash);
  if (location.hash) {
    if (document.readyState === 'complete') fromHash();
    else window.addEventListener('load', fromHash, { once: true });
  }
}
