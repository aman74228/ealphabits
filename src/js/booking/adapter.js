// Contact / booking backend adapter. Swap the internals for the chosen provider.
// TODO(client): choose backend — Cal.com / Calendly / HubSpot / Webflow form. §7 item 7.
//
// Flow: step 1 submits the LEAD (always captured), step 2 optionally books a SLOT.
//  - Cal.com:   lead → your CRM/webhook; slot → POST https://api.cal.com/v2/bookings
//               { start, eventTypeId, attendee:{name,email,timeZone,phoneNumber}, metadata:{company,source,leadId} }
//               availability → GET /v2/slots?eventTypeId=…&start=…&end=…
//  - Calendly:  lead → CRM; replace step 2 with the Calendly embed, prefilled (name, email, a1=company, a2=phone, utm_source=source).
//  - HubSpot:   lead → Forms API v3 submit; slot → Meetings scheduler.
//  - Webflow:   lead → POST to a Webflow form; slot sent as a second submission (or a hidden field update).
//
// Generic webhook: set CONFIG.LEAD_ENDPOINT (HubSpot / Make / Zapier / your API) and both
// steps POST JSON there ({type:'lead'|'slot', ...payload}). Empty = log-only stub.
//
// Cloudflare Turnstile (the live site uses it): every payload carries `turnstileToken`.
// TODO(client): set CONFIG.TURNSTILE_SITE_KEY and VERIFY the token server-side
// (POST https://challenges.cloudflare.com/turnstile/v0/siteverify with your secret key).

/**
 * Booked-out slot start times (ISO strings) for an IST date. Placeholder: all free.
 * @param {string} dateISO  YYYY-MM-DD (IST calendar date)
 * @returns {Promise<string[]>}
 */
import { CONFIG } from '../config.js';

async function post(type, payload) {
  try {
    const res = await fetch(CONFIG.LEAD_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type, page: location.href, ...payload }),
    });
    if (!res.ok) return { ok: false, error: 'Something went wrong. Please try again or call us.' };
    const data = await res.json().catch(() => ({}));
    return { ok: true, leadId: data.leadId || data.id || `lead-${Date.now()}` };
  } catch {
    return { ok: false, error: 'Network error. Please check your connection and try again.' };
  }
}

export async function fetchUnavailableSlots(dateISO) { // eslint-disable-line no-unused-vars
  return [];
}

/**
 * Step 1 — submit the lead.
 * @param {{name:string, company:string, email:string, countryCode:string, phone:string,
 *          message:string, source:string, timeZone:string, turnstileToken:string|null}} payload
 * @returns {Promise<{ok:boolean, leadId?:string, error?:string}>}
 */
export async function submitBooking(payload) {
  if (CONFIG.LEAD_ENDPOINT) return post('lead', payload);
  console.info('[contact] submitBooking (lead)', payload);
  await new Promise((r) => setTimeout(r, 400));
  return { ok: true, leadId: `lead-${Date.now()}` };
}

/**
 * Step 2 (optional) — attach a time slot to the lead.
 * @param {{leadId:string, slot:string, timeZone:string, source:string, email:string, name:string}} payload  slot = ISO start (UTC)
 * @returns {Promise<{ok:boolean, error?:string}>}
 */
export async function bookSlot(payload) {
  if (CONFIG.LEAD_ENDPOINT) return post('slot', payload);
  console.info('[contact] bookSlot', payload);
  await new Promise((r) => setTimeout(r, 400));
  return { ok: true };
}
