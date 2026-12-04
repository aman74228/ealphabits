// Single place for client-supplied values (BUILD_SPEC §7).
export const CONFIG = {
  // Hero: ms per word/slide (BetterUp-style roll). Tune freely.
  HERO_INTERVAL: 3000,

  // TODO(client): real WhatsApp number in international format, digits only (e.g. '9198XXXXXXXX'). §7 item 6.
  WHATSAPP_NUMBER: '',
  WHATSAPP_MESSAGE: 'Hi E-Alphabits, I would like to talk to your team.',

  // TODO(client): real social URLs (all '#' on the live site). §7 item 6.
  SOCIAL: { linkedin: '#', instagram: '#', youtube: '#', x: '#' },

  // Contact form person card: photo from the live site's newsletter section (portrait for the
  // desktop card, square avatar for mobile). TODO(client): hi-res photo of Hardik Kamothi.
  CONTACT: {
    photo: { portrait: 'images/team/hardik-kamothi-portrait', avatar: 'images/team/hardik-kamothi-avatar' },
    photoAlt: 'Hardik Kamothi, Founder & CEO of E-Alphabits',
  },

  // TODO(client): lead webhook URL (HubSpot / Make / Zapier / own API). Empty = console stub.
  LEAD_ENDPOINT: '',

  // TODO(client): Cloudflare Turnstile site key (the live site uses Turnstile). Empty = widget off.
  TURNSTILE_SITE_KEY: '',

  // TODO(client): demo video embed URL (YouTube/Vimeo embed or .mp4). §7 item 8.
  DEMO_VIDEO_URL: '',

  // Booking rules (§5). TODO(client): confirm calendar backend, slot rules and holidays. §7 item 7.
  BOOKING: {
    timeZone: 'Asia/Kolkata',
    tzLabel: 'IST',
    utcOffsetMinutes: 330,  // IST has no DST
    daysAhead: 30,
    startHour: 10,          // 10:00 IST
    endHour: 18,            // last slot ends 18:00 IST
    slotMinutes: 30,
    // Earliest bookable day = next working day (no same-day bookings).
  },
};

export const whatsappHref = () =>
  CONFIG.WHATSAPP_NUMBER
    ? `https://wa.me/${CONFIG.WHATSAPP_NUMBER}?text=${encodeURIComponent(CONFIG.WHATSAPP_MESSAGE)}`
    : '#';
