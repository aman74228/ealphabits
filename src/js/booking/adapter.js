// Booking backend adapter (§5). Swap the internals for the chosen provider.
// TODO(client): choose backend — Cal.com / Calendly / HubSpot Meetings / Webflow form. §7 item 7.
//
// Integration hooks:
//  - Cal.com:   POST https://api.cal.com/v2/bookings  { start, eventTypeId, attendee:{name,email,timeZone,phoneNumber}, metadata:{company,source} }
//               Availability: GET /v2/slots?eventTypeId=…&start=…&end=…
//  - Calendly:  No public booking-create API; use the embed/scheduling link with prefill
//               (name, email, a1=company, a2=phone, utm_source=source) instead of this modal's step 2.
//  - HubSpot:   Meetings API (scheduler) or Forms API v3 submit with the slot as a property.
//  - Webflow:   POST the fields to a Webflow form endpoint / native form; slot stored as text.

/**
 * Returns the booked-out slot start times (ISO strings) for an IST date.
 * Placeholder: everything is available.
 * @param {string} dateISO  YYYY-MM-DD (IST calendar date)
 * @returns {Promise<string[]>}
 */
export async function fetchUnavailableSlots(dateISO) { // eslint-disable-line no-unused-vars
  return [];
}

/**
 * Submit a booking.
 * @param {{name:string, company:string, email:string, phone:string, countryCode:string,
 *          slot:string, timeZone:string, source:string}} payload  slot = ISO start (UTC)
 * @returns {Promise<{ok:boolean, id?:string, error?:string}>}
 */
export async function submitBooking(payload) {
  console.info('[booking] submitBooking', payload);
  await new Promise((r) => setTimeout(r, 500));
  return { ok: true, id: `local-${Date.now()}` };
}
