// Shared contact component (modal + inline "#contact" section).
// Step 1: details → submitBooking() captures the LEAD. Step 2 (optional): pick a
// 30-min slot (10:00–18:00 IST, shown in local time) → bookSlot(). "Skip" goes
// straight to the confirmation; the lead is already saved.
// Every [data-book] CTA opens the modal instance and passes its data-source.
import { gsap, prefersReducedMotion } from './motion.js';
import { createModal } from './modal.js';
import { scrollToTarget } from './lenis.js';
import { CONFIG } from './config.js';
import { submitBooking, bookSlot, fetchUnavailableSlots } from './booking/adapter.js';
import { mountTurnstile } from './booking/turnstile.js';

const B = CONFIG.BOOKING;
const OFFSET_MS = B.utcOffsetMinutes * 60_000;
const DAY_MS = 86_400_000;
const visitorTZ = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
const visitorIsIST = -new Date().getTimezoneOffset() === B.utcOffsetMinutes;
const fmtTimeLocal = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });
const fmtTimeIST = new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: B.timeZone });
const fmtLongDate = new Intl.DateTimeFormat(undefined, { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
const fmtMonth = new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric', timeZone: 'UTC' });

// IST calendar days are UTC-midnight timestamps whose getUTC* fields are the IST date.
const istToday = () => { const d = new Date(Date.now() + OFFSET_MS); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); };
const isoOf = (day) => new Date(day).toISOString().slice(0, 10);
const isWeekend = (day) => { const w = new Date(day).getUTCDay(); return w === 0 || w === 6; };
const monthKey = (day) => { const d = new Date(day); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1); };
const slotsFor = (day) => {
  const out = [];
  for (let m = B.startHour * 60; m + B.slotMinutes <= B.endHour * 60; m += B.slotMinutes) out.push(day + m * 60_000 - OFFSET_MS);
  return out;
};

const RULES = {
  name: (v) => (v.trim().length >= 2 ? '' : 'Please enter your full name.'),
  company: (v) => (v.trim().length >= 2 ? '' : 'Please enter your company name.'),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Please enter a valid email address.'),
  phone: (v) => (/^\d{6,14}$/.test(v.replace(/[\s\-().]/g, '')) ? '' : 'Please enter a valid phone number (digits only).'),
};

/** One instance per [data-contact]. */
function createContact(root) {
  const form = root.querySelector('[data-contact-form]');
  const sourceInput = root.querySelector('[data-contact-source]');
  const defaultSource = sourceInput.value;
  const steps = [...root.querySelectorAll('[data-cstep]')];
  const submitBtn = root.querySelector('[data-contact-submit]');
  const formError = root.querySelector('[data-form-error]');
  const grid = root.querySelector('[data-cal-grid]');
  const monthLabel = root.querySelector('[data-cal-month]');
  const prevBtn = root.querySelector('[data-cal-prev]');
  const nextBtn = root.querySelector('[data-cal-next]');
  const slotsWrap = root.querySelector('[data-slots]');
  const slotsScroll = root.querySelector('[data-slots-scroll]');
  const slotsTitle = root.querySelector('[data-slots-title]');
  const slotsTz = root.querySelector('[data-slots-tz]');
  const slotError = root.querySelector('[data-slot-error]');
  const confirmBtn = root.querySelector('[data-confirm-slot]');
  const skipBtn = root.querySelector('[data-skip]');
  const confirmText = root.querySelector('[data-confirm-text]');
  const photo = root.querySelector('[data-contact-photo]');

  let step = 1;
  let lead = null;          // { leadId, ...payload } after step 1
  let selectedDay = null; let selectedSlot = null; let focusDay = null; let viewMonth = null;
  let firstDay; let lastDay;
  let turnstile = null;

  // ---- Lazy assets: photo + Turnstile only when the form is actually shown ----
  function prepare() {
    const ph = CONFIG.CONTACT?.photo;
    if (!photo.dataset.loaded && ph?.portrait) {
      // Desktop card = portrait crop; mobile 56px avatar = square crop (1x/1.5x/2x via sizes).
      const pic = document.createElement('picture');
      pic.innerHTML = `
        <source media="(min-width: 992px)" type="image/avif" srcset="${ph.portrait}.avif">
        <source media="(min-width: 992px)" type="image/webp" srcset="${ph.portrait}.webp">
        <source type="image/avif" srcset="${ph.avatar}-112.avif 112w, ${ph.avatar}-168.avif 168w" sizes="56px">`;
      const img = document.createElement('img');
      img.alt = CONFIG.CONTACT.photoAlt || '';
      img.decoding = 'async';
      img.srcset = `${ph.avatar}-112.webp 112w, ${ph.avatar}-168.webp 168w`;
      img.sizes = '56px';
      img.src = `${ph.avatar}-112.webp`;
      img.onload = () => photo.classList.add('has-photo');
      pic.appendChild(img);
      photo.prepend(pic);
      photo.dataset.loaded = '1';
    }
    turnstile ??= mountTurnstile(root.querySelector('[data-turnstile]'));
  }

  // ---- Steps ---------------------------------------------------------------
  function goTo(n, { focus = true } = {}) {
    const from = steps[step - 1]; const to = steps[n - 1];
    const dir = n > step ? 1 : -1;
    step = n;
    root.dataset.step = String(n);
    const swap = () => {
      from.classList.remove('is-active'); to.classList.add('is-active');
      if (focus) (n === 2 ? to.querySelector('.cal__day[tabindex="0"]') || to : to).focus({ preventScroll: true });
    };
    if (prefersReducedMotion() || from === to) { swap(); return; }
    gsap.timeline()
      .to(from, { x: -32 * dir, opacity: 0, duration: 0.22, ease: 'eaOut' })
      .add(() => { swap(); gsap.set(from, { clearProps: 'all' }); })
      .fromTo(to, { x: 32 * dir, opacity: 0 }, { x: 0, opacity: 1, duration: 0.4, ease: 'eaOut', immediateRender: false, clearProps: 'all' });
  }

  function reset() {
    form.reset();
    form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
    root.querySelectorAll('.cf-error').forEach((el) => { el.textContent = ''; });
    lead = null; selectedDay = null; selectedSlot = null; confirmBtn.disabled = true;
    steps.forEach((s, i) => s.classList.toggle('is-active', i === 0));
    step = 1; root.dataset.step = '1';
    grid.replaceChildren(); slotsWrap.replaceChildren();
    turnstile?.reset();
  }

  // ---- Validation ----------------------------------------------------------
  function validateField(input) {
    const msg = RULES[input.name]?.(input.value) ?? '';
    const err = document.getElementById(`${input.id}-err`);
    input.setAttribute('aria-invalid', String(Boolean(msg)));
    if (err) err.textContent = msg;
    return !msg;
  }
  Object.keys(RULES).forEach((name) => {
    const input = form.elements[name];
    input.addEventListener('blur', () => { if (input.value || input.hasAttribute('aria-invalid')) validateField(input); });
    input.addEventListener('input', () => { if (input.getAttribute('aria-invalid') === 'true') validateField(input); });
  });

  // ---- Step 1: submit lead ------------------------------------------------------
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    formError.textContent = '';
    const invalid = Object.keys(RULES).map((n) => form.elements[n]).filter((el) => !validateField(el));
    if (invalid.length) { invalid[0].focus(); return; }
    const fd = new FormData(form);
    const payload = {
      name: fd.get('name').trim(), company: fd.get('company').trim(), email: fd.get('email').trim(),
      countryCode: fd.get('countryCode'), phone: fd.get('phone').replace(/[\s\-().]/g, ''),
      message: (fd.get('message') || '').trim(), source: fd.get('source'), timeZone: visitorTZ,
      turnstileToken: turnstile?.getToken() ?? null,
    };
    submitBtn.disabled = true;
    const label = submitBtn.querySelector('.btn__label'); const text = label.textContent;
    label.textContent = 'Sending…';
    try {
      const res = await submitBooking(payload);
      if (!res.ok) throw new Error(res.error || 'Submit failed');
      lead = { ...payload, leadId: res.leadId };
      buildCalendarRange();
      goTo(2);
    } catch (err) {
      formError.textContent = 'Something went wrong. Please try again, or call or WhatsApp us directly.';
      console.error(err);
    } finally {
      submitBtn.disabled = false; label.textContent = text;
    }
  });

  // ---- Step 2: optional calendar ---------------------------------------------
  const isAvailable = (day) => day >= firstDay && day <= lastDay && !isWeekend(day) && slotsFor(day).length > 0;
  const availableDays = () => { const a = []; for (let d = firstDay; d <= lastDay; d += DAY_MS) if (isAvailable(d)) a.push(d); return a; };

  function buildCalendarRange() {
    firstDay = istToday() + DAY_MS;               // no same-day bookings: next working day
    while (isWeekend(firstDay)) firstDay += DAY_MS;
    lastDay = istToday() + B.daysAhead * DAY_MS;
    focusDay = availableDays()[0] ?? firstDay;
    viewMonth = monthKey(focusDay);
    selectedDay = null; selectedSlot = null; confirmBtn.disabled = true;
    renderCalendar(); renderSlots();
  }

  function renderCalendar() {
    const m = new Date(viewMonth); const y = m.getUTCFullYear(); const mo = m.getUTCMonth();
    const daysInMonth = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate();
    const lead0 = (m.getUTCDay() + 6) % 7;
    monthLabel.textContent = fmtMonth.format(viewMonth);
    prevBtn.disabled = viewMonth <= monthKey(firstDay);
    nextBtn.disabled = viewMonth >= monthKey(lastDay);
    if (monthKey(focusDay) !== viewMonth) focusDay = availableDays().find((d) => monthKey(d) === viewMonth) ?? Math.max(viewMonth, firstDay);
    const frag = document.createDocumentFragment();
    for (let i = 0; i < lead0; i++) frag.appendChild(document.createElement('span'));
    for (let n = 1; n <= daysInMonth; n++) {
      const day = Date.UTC(y, mo, n);
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'cal__day'; b.textContent = String(n); b.dataset.day = String(day);
      const avail = isAvailable(day);
      let label = fmtLongDate.format(day);
      if (!avail) { b.setAttribute('aria-disabled', 'true'); label += isWeekend(day) ? ', weekend, unavailable' : ', unavailable'; }
      b.setAttribute('aria-label', label);
      b.setAttribute('aria-pressed', String(day === selectedDay));
      b.tabIndex = day === focusDay ? 0 : -1;
      frag.appendChild(b);
    }
    grid.replaceChildren(frag);
  }
  function moveFocus(day) {
    day = Math.min(lastDay, Math.max(firstDay, day));
    focusDay = day;
    if (monthKey(day) !== viewMonth) { viewMonth = monthKey(day); renderCalendar(); }
    grid.querySelectorAll('.cal__day').forEach((b) => { b.tabIndex = Number(b.dataset.day) === day ? 0 : -1; });
    grid.querySelector(`[data-day="${day}"]`)?.focus();
  }
  grid.addEventListener('click', (e) => {
    const b = e.target.closest('.cal__day');
    if (!b || b.getAttribute('aria-disabled') === 'true') return;
    selectDay(Number(b.dataset.day));
  });
  grid.addEventListener('keydown', (e) => {
    const b = e.target.closest('.cal__day'); if (!b) return;
    const day = Number(b.dataset.day); const dow = (new Date(day).getUTCDay() + 6) % 7;
    const mv = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -dow, End: 6 - dow }[e.key];
    if (mv !== undefined) { e.preventDefault(); moveFocus(day + mv * DAY_MS); }
  });
  prevBtn.addEventListener('click', () => { const d = new Date(viewMonth); viewMonth = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - 1, 1); renderCalendar(); });
  nextBtn.addEventListener('click', () => { const d = new Date(viewMonth); viewMonth = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1); renderCalendar(); });

  async function selectDay(day) {
    selectedDay = day; focusDay = day; selectedSlot = null; confirmBtn.disabled = true; slotError.textContent = '';
    grid.querySelectorAll('.cal__day').forEach((b) => { const on = Number(b.dataset.day) === day; b.setAttribute('aria-pressed', String(on)); b.tabIndex = on ? 0 : -1; });
    await renderSlots();
  }

  slotsTz.textContent = visitorIsIST ? 'Times shown in IST (India Standard Time).' : `Times shown in your time zone (${visitorTZ.replace(/_/g, ' ')}), with IST noted.`;
  const updateHint = () => slotsScroll.classList.toggle('has-more', slotsWrap.scrollHeight - slotsWrap.clientHeight - slotsWrap.scrollTop > 4);
  slotsWrap.addEventListener('scroll', updateHint, { passive: true });
  new ResizeObserver(updateHint).observe(slotsWrap);

  async function renderSlots() {
    if (!selectedDay) { slotsTitle.textContent = 'Select a date to see times'; slotsWrap.replaceChildren(); updateHint(); return; }
    slotsTitle.textContent = fmtLongDate.format(selectedDay);
    const taken = new Set((await fetchUnavailableSlots(isoOf(selectedDay))).map((x) => new Date(x).getTime()));
    const free = slotsFor(selectedDay).filter((t) => !taken.has(t));
    const frag = document.createDocumentFragment();
    if (!free.length) { const p = document.createElement('p'); p.className = 'slots__empty'; p.textContent = 'No times left on this date. Please pick another day.'; frag.appendChild(p); }
    free.forEach((t) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'slot'; b.dataset.slot = new Date(t).toISOString(); b.setAttribute('aria-pressed', 'false');
      const local = fmtTimeLocal.format(t); const ist = `${fmtTimeIST.format(t)} ${B.tzLabel}`;
      if (visitorIsIST) b.textContent = ist; else { b.textContent = local; const s = document.createElement('small'); s.textContent = ist; b.appendChild(s); }
      b.setAttribute('aria-label', visitorIsIST ? ist : `${local}, ${ist}`);
      frag.appendChild(b);
    });
    slotsWrap.replaceChildren(frag); slotsWrap.scrollTop = 0; updateHint();
  }
  slotsWrap.addEventListener('click', (e) => {
    const b = e.target.closest('.slot'); if (!b) return;
    slotsWrap.querySelectorAll('.slot').forEach((s) => s.setAttribute('aria-pressed', String(s === b)));
    selectedSlot = b.dataset.slot; confirmBtn.disabled = false; slotError.textContent = '';
  });

  confirmBtn.addEventListener('click', async () => {
    if (!selectedSlot || !lead) return;
    confirmBtn.disabled = true;
    try {
      const res = await bookSlot({ leadId: lead.leadId, slot: selectedSlot, timeZone: visitorTZ, source: lead.source, email: lead.email, name: lead.name });
      if (!res.ok) throw new Error(res.error || 'Booking failed');
      const t = new Date(selectedSlot).getTime();
      const when = visitorIsIST ? `${fmtLongDate.format(selectedDay)} at ${fmtTimeIST.format(t)} IST` : `${fmtLongDate.format(selectedDay)} at ${fmtTimeLocal.format(t)} (${fmtTimeIST.format(t)} IST)`;
      confirmText.textContent = `Your call is booked for ${when}. We will contact you at ${lead.email} to confirm.`;
      goTo(3);
    } catch (err) {
      slotError.textContent = 'Something went wrong booking that time. Please try again, or skip and we will contact you.';
      confirmBtn.disabled = false; console.error(err);
    }
  });
  skipBtn.addEventListener('click', () => {
    if (!lead) return;
    confirmText.textContent = `We have your details. Our team will contact you at ${lead.email} shortly.`;
    goTo(3);
  });

  // Continue reading: modal → close and return the reader where they were; inline → back to the top of the form.
  root.querySelector('[data-continue]').addEventListener('click', () => {
    root.dispatchEvent(new CustomEvent('contact:continue', { bubbles: true }));
  });

  return {
    root, prepare, reset,
    get completed() { return step === 3; },
    setSource(src) { sourceInput.value = src || defaultSource; },
    firstField: () => form.elements.name,
    focusTarget: () => (step === 1 ? form.elements.name : step === 2 ? grid.querySelector('[tabindex="0"]') || steps[1] : steps[2]),
  };
}

export function initContact() {
  const instances = [...document.querySelectorAll('[data-contact]')].map(createContact);
  const modalEl = document.querySelector('[data-booking]');
  const modalContact = instances.find((c) => modalEl?.contains(c.root));
  const inline = instances.filter((c) => c !== modalContact);

  // Inline section: prepare (photo, Turnstile) when it comes near the viewport.
  inline.forEach((c) => c.root.addEventListener('contact:continue', () => {
    scrollToTarget(c.root);
    c.root.querySelector('[data-cstep="3"]').focus({ preventScroll: true });
  }));
  inline.forEach((c) => new IntersectionObserver(([en], ob) => { if (en.isIntersecting) { c.prepare(); ob.disconnect(); } }, { rootMargin: '300px' }).observe(c.root));

  if (!modalEl || !modalContact) return;
  const modal = createModal(modalEl, {
    initialFocus: () => modalContact.focusTarget(),
    onOpen: () => { if (modalContact.completed) modalContact.reset(); modalContact.prepare(); },
  });
  modalContact.root.addEventListener('contact:continue', () => modal.close());
  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-book]');
    if (!trigger) return;
    e.preventDefault();
    modalContact.setSource(trigger.dataset.source || trigger.closest('section[id]')?.id || 'unknown');
    // Optional per-button modal title (e.g. "Become a partner"); otherwise the default headline.
    const title = modalEl.querySelector('.contact__title');
    if (title) {
      title.dataset.default ??= title.innerHTML;
      if (trigger.dataset.bookTitle) title.textContent = trigger.dataset.bookTitle; else title.innerHTML = title.dataset.default;
    }
    modal.open(trigger);
  });
}
