// Webflow-only config: runs before main.js so its init reads these values.
// Asset paths become absolute (the bundle is hosted off-site), and the page can
// override anything via window.EA_CONFIG = {...} in Webflow custom code.
import { CONFIG } from '../../src/js/config.js';

const BASE = new URL('..', document.currentScript?.src || import.meta.url).href;
CONFIG.CONTACT.photo = {
  portrait: `${BASE}images/team/hardik-kamothi-portrait`,
  avatar: `${BASE}images/team/hardik-kamothi-avatar`,
};

const o = window.EA_CONFIG || {};
for (const [k, v] of Object.entries(o)) {
  CONFIG[k] = v && typeof v === 'object' && !Array.isArray(v) ? { ...CONFIG[k], ...v } : v;
}
