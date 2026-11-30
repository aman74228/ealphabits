// "Watch the Demo" video modal. The iframe is created on open and removed on
// close so nothing loads until asked (and playback stops on close).
import { createModal } from './modal.js';
import { CONFIG } from './config.js';

export function initVideoModal() {
  const dialog = document.querySelector('[data-video-modal]');
  if (!dialog) return;
  const frame = dialog.querySelector('[data-video-frame]');

  const modal = createModal(dialog, {
    initialFocus: '[data-modal-close]',
    onOpen: () => {
      const url = CONFIG.DEMO_VIDEO_URL;
      if (!url) {
        // TODO(client): demo video URL (§7 item 8). Placeholder state until supplied.
        const p = document.createElement('p');
        p.textContent = 'Demo video coming soon.';
        frame.replaceChildren(p);
        return;
      }
      if (/\.(mp4|webm)(\?|$)/i.test(url)) {
        const v = document.createElement('video');
        Object.assign(v, { src: url, controls: true, autoplay: true, playsInline: true });
        v.style.width = '100%';
        frame.replaceChildren(v);
      } else {
        const f = document.createElement('iframe');
        f.src = url + (url.includes('?') ? '&' : '?') + 'autoplay=1';
        f.title = 'E-Alphabits demo video';
        f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
        f.allowFullscreen = true;
        frame.replaceChildren(f);
      }
    },
    onClosed: () => frame.replaceChildren(),
  });

  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-video]');
    if (!t) return;
    e.preventDefault();
    modal.open(t);
  });
}
