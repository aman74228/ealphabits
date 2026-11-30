// Cloudflare Turnstile hook (§ contact form). Loads only when a site key is configured
// and a form is first shown. getToken() returns null until a key is set.
// TODO(client): CONFIG.TURNSTILE_SITE_KEY + server-side verification (see adapter.js).
import { CONFIG } from '../config.js';

let scriptPromise = null;
const loadScript = () => {
  scriptPromise ??= new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    s.async = true; s.defer = true;
    s.onload = () => resolve(window.turnstile); s.onerror = reject;
    document.head.appendChild(s);
  });
  return scriptPromise;
};

/** Render the widget into `container` (once). Returns a getter for the current token. */
export function mountTurnstile(container) {
  const key = CONFIG.TURNSTILE_SITE_KEY;
  if (!key || !container) return { getToken: () => null, reset: () => {} };
  let widgetId = null;
  container.hidden = false;
  loadScript().then((ts) => { widgetId = ts.render(container, { sitekey: key, theme: 'dark', appearance: 'interaction-only' }); }).catch(() => {});
  return {
    getToken: () => (widgetId !== null && window.turnstile ? window.turnstile.getResponse(widgetId) || null : null),
    reset: () => { if (widgetId !== null) window.turnstile?.reset(widgetId); },
  };
}
