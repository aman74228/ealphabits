// Shared <dialog> behaviour: GSAP open/close, scroll lock (pauses Lenis),
// ESC to close, focus returns to the trigger. Native showModal() makes the
// rest of the page inert, which traps focus inside the dialog.
import { gsap, prefersReducedMotion } from './motion.js';
import { lockScroll, unlockScroll } from './lenis.js';

export function createModal(dialog, { onOpen, onClosed, initialFocus } = {}) {
  const panel = dialog.querySelector('.modal__panel');
  let trigger = null;
  let closing = false;

  function open(fromEl) {
    if (dialog.open) return;
    trigger = fromEl || document.activeElement;
    dialog.showModal();
    lockScroll('modal');
    onOpen?.();
    const focusEl = typeof initialFocus === 'function' ? initialFocus() : dialog.querySelector(initialFocus || 'input, button:not([data-modal-close])');
    focusEl?.focus({ preventScroll: true });
    if (!prefersReducedMotion()) {
      gsap.fromTo(dialog, { '--bd': 0, opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'power1.out' });
      gsap.fromTo(panel, { scale: 0.96, opacity: 0, y: 8 }, { scale: 1, opacity: 1, y: 0, duration: 0.45, ease: 'power3.out', clearProps: 'transform' });
    }
  }

  function finish() {
    dialog.close();
    gsap.set([dialog, panel], { clearProps: 'opacity,transform' });
    unlockScroll('modal');
    closing = false;
    onClosed?.();
    if (trigger && document.contains(trigger)) trigger.focus({ preventScroll: true });
  }

  function close() {
    if (!dialog.open || closing) return;
    closing = true;
    if (prefersReducedMotion()) return finish();
    gsap.timeline({ onComplete: finish })
      .to(panel, { scale: 0.97, opacity: 0, y: 6, duration: 0.22, ease: 'power2.in' })
      .to(dialog, { opacity: 0, duration: 0.2 }, '<0.05');
  }

  // ESC fires `cancel`: animate instead of the instant native close.
  dialog.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
  // Click on the backdrop (the dialog element itself, outside the panel)
  dialog.addEventListener('click', (e) => { if (e.target === dialog) close(); });
  dialog.addEventListener('click', (e) => { if (e.target.closest('[data-modal-close]')) close(); });

  return { open, close, dialog };
}
