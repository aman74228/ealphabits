// Booking modal (§5): details → date + 30-min slot (10:00–18:00 IST, shown in the
// visitor's local time) → confirmation. Every [data-book] element opens it and
// passes its data-source for lead attribution.
import { gsap, prefersReducedMotion } from './motion.js';
import { createModal } from './modal.js';
import { CONFIG } from './config.js';
import { submitBooking, fetchUnavailableSlots } from './booking/adapter.js';

const B = CONFIG.BOOKING;
const OFFSET_MS = B.utcOffsetMinutes * 60_000;
const DAY_MS = 86_400_000;
const visitorTZ = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
const visitorIsIST = (() => {
  // Same offset as IST right now → don't show the time twice.
  const probe = new Date();
  return -probe.getTimezoneOffset() === B.utcOffsetMinutes;
})();

const fmtTimeLocal = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });
const fmtTimeIST = new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: B.timeZone });
const fmtLongDate = new Intl.DateTimeFormat(undefined, { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
const fmtMonth = new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric', timeZone: 'UTC' });

/* ---------- IST calendar-date helpers. A "day" is a UTC-midnight timestamp
   representing an IST calendar date (so getUTC* returns IST y/m/d). ---------- */
const istToday = () => { const d = new Date(Date.now() + OFFSET_MS); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); };
const isoOf = (day) => new Date(day).toISOString().slice(0, 10);
const isWeekend = (day) => { const w = new Date(day).getUTCDay(); return w === 0 || w === 6; };
const monthKey = (day) => { const d = new Date(day); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1); };

function slotsFor(day) {
  const out = [];
  for (let m = B.startHour * 60; m + B.slotMinutes <= B.endHour * 60; m += B.slotMinutes) {
    out.push(day + m * 60_000 - OFFSET_MS);
  }
  return out;
}

export function initBookingModal() {
  const dialog = document.querySelector('[data-booking]');
  if (!dialog) return;

  const form = dialog.querySelector('[data-booking-form]');
  const sourceInput = dialog.querySelector('[data-booking-source]');
  const slotInput = dialog.querySelector('[data-booking-slot]');
  const steps = [...dialog.querySelectorAll('.booking__step')];
  const progress = [...dialog.querySelectorAll('[data-progress]')];
  const grid = dialog.querySelector('[data-cal-grid]');
  const monthLabel = dialog.querySelector('[data-cal-month]');
  const prevBtn = dialog.querySelector('[data-cal-prev]');
  const nextBtn = dialog.querySelector('[data-cal-next]');
  const slotsWrap = dialog.querySelector('[data-slots]');
  const slotsTitle = dialog.querySelector('[data-slots-title]');
  const slotsTz = dialog.querySelector('[data-slots-tz]');
  const slotError = dialog.querySelector('[data-slot-error]');
  const submitBtn = dialog.querySelector('[data-submit]');
  const confirmText = dialog.querySelector('[data-confirm-text]');
  const progressBar = dialog.querySelector('[data-progress-bar]');
  const slotsScroll = dialog.querySelector('[data-slots-scroll]');

  let step = 1;
  let completed = false;
  let selectedDay = null;
  let focusDay = null;
  let viewMonth = null;
  let firstDay; let lastDay;

  const modal = createModal(dialog, {
    initialFocus: () => (step === 1 ? form.elements.name : step === 2 ? grid.querySelector('[tabindex="0"]') : steps[2]),
    onOpen: () => { if (completed) reset(); else if (!grid.children.length) buildCalendarRange(); },
  });

  // Open from any CTA ----------------------------------------------------
  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-book]');
    if (!trigger) return;
    e.preventDefault();
    sourceInput.value = trigger.dataset.source || trigger.closest('section[id]')?.id || 'unknown';
    modal.open(trigger);
  });

  // Steps ---------------------------------------------------------------
  function goTo(n, { focus = true } = {}) {
    const from = steps[step - 1];
    const to = steps[n - 1];
    const dir = n > step ? 1 : -1;
    step = n;
    setProgress(n);
    const swap = () => {
      from.classList.remove('is-active');
      to.classList.add('is-active');
      if (!focus) return;
      const target = n === 3 ? to : n === 2 ? to.querySelector('.cal__day[tabindex="0"]') : to.querySelector('input');
      target?.focus({ preventScroll: true });
    };
    if (prefersReducedMotion() || from === to) { swap(); return; }
    gsap.timeline()
      .to(from, { x: -40 * dir, autoAlpha: 0, duration: 0.22, ease: 'power2.in' })
      .add(() => { swap(); gsap.set(from, { clearProps: 'all' }); })
      .fromTo(to, { x: 40 * dir, opacity: 0 }, { x: 0, opacity: 1, duration: 0.4, ease: 'power3.out', immediateRender: false, clearProps: 'all' });
  }

  function reset() {
    form.reset();
    form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
    form.querySelectorAll('.field__error').forEach((el) => { el.textContent = ''; });
    selectedDay = null; slotInput.value = ''; completed = false; submitBtn.disabled = true;
    steps.forEach((s, i) => s.classList.toggle('is-active', i === 0));
    step = 1;
    setProgress(1);
    buildCalendarRange();
    renderSlots();
  }

  function setProgress(n) {
    progress.forEach((li, i) => {
      if (i === n - 1) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
      li.classList.toggle('is-done', i < n - 1);
    });
    progressBar.style.transform = `scaleX(${n / steps.length})`;
  }

  // Validation ------------------------------------------------------------
  const rules = {
    name: (v) => (v.trim().length >= 2 ? '' : 'Please enter your name.'),
    company: (v) => (v.trim().length >= 2 ? '' : 'Please enter your company name.'),
    email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Please enter a valid email address.'),
    phone: (v) => { const d = v.replace(/[\s\-().]/g, ''); return /^\d{6,14}$/.test(d) ? '' : 'Please enter a valid phone number (digits only).'; },
  };
  function validateField(input) {
    const msg = rules[input.name]?.(input.value) ?? '';
    const err = document.getElementById(`${input.id}-err`);
    input.setAttribute('aria-invalid', String(Boolean(msg)));
    if (err) err.textContent = msg;
    return !msg;
  }
  Object.keys(rules).forEach((name) => {
    const input = form.elements[name];
    input.addEventListener('blur', () => { if (input.value || input.hasAttribute('aria-invalid')) validateField(input); });
    input.addEventListener('input', () => { if (input.getAttribute('aria-invalid') === 'true') validateField(input); });
  });

  dialog.querySelector('[data-step-next]').addEventListener('click', () => {
    const invalid = Object.keys(rules).map((n) => form.elements[n]).filter((el) => !validateField(el));
    if (invalid.length) { invalid[0].focus(); return; }
    goTo(2);
  });
  dialog.querySelector('[data-step-back]').addEventListener('click', () => goTo(1));
  // Enter in step 1 fields advances instead of submitting
  steps[0].addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.matches('input')) { e.preventDefault(); dialog.querySelector('[data-step-next]').click(); }
  });

  // Calendar --------------------------------------------------------------
  function buildCalendarRange() {
    // No same-day bookings: the earliest bookable day is the next working day (IST).
    firstDay = istToday() + DAY_MS;
    while (isWeekend(firstDay)) firstDay += DAY_MS;
    lastDay = istToday() + B.daysAhead * DAY_MS;
    focusDay = availableDays()[0] ?? firstDay;
    viewMonth = monthKey(focusDay);
    renderCalendar();
  }
  const isAvailable = (day) => day >= firstDay && day <= lastDay && !isWeekend(day) && slotsFor(day).length > 0;
  const availableDays = () => { const a = []; for (let d = firstDay; d <= lastDay; d += DAY_MS) if (isAvailable(d)) a.push(d); return a; };

  function renderCalendar() {
    const m = new Date(viewMonth);
    const y = m.getUTCFullYear(); const mo = m.getUTCMonth();
    const daysInMonth = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate();
    const lead = (new Date(viewMonth).getUTCDay() + 6) % 7; // Monday first
    monthLabel.textContent = fmtMonth.format(viewMonth);
    prevBtn.disabled = viewMonth <= monthKey(firstDay);
    nextBtn.disabled = viewMonth >= monthKey(lastDay);
    if (monthKey(focusDay) !== viewMonth) {
      const firstAvail = availableDays().find((d) => monthKey(d) === viewMonth);
      focusDay = firstAvail ?? Math.max(viewMonth, firstDay);
    }

    const frag = document.createDocumentFragment();
    for (let i = 0; i < lead; i++) frag.appendChild(document.createElement('span'));
    for (let dnum = 1; dnum <= daysInMonth; dnum++) {
      const day = Date.UTC(y, mo, dnum);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cal__day';
      btn.textContent = String(dnum);
      btn.dataset.day = String(day);
      const avail = isAvailable(day);
      let label = fmtLongDate.format(day);
      if (!avail) { btn.setAttribute('aria-disabled', 'true'); label += isWeekend(day) ? ', weekend, unavailable' : ', unavailable'; }
      btn.setAttribute('aria-label', label);
      btn.setAttribute('aria-pressed', String(day === selectedDay));
      if (day === firstDay) btn.classList.add('is-today');
      btn.tabIndex = day === focusDay ? 0 : -1;
      frag.appendChild(btn);
    }
    grid.replaceChildren(frag);
  }

  function moveFocus(day) {
    if (day < firstDay) day = firstDay;
    if (day > lastDay) day = lastDay;
    focusDay = day;
    if (monthKey(day) !== viewMonth) { viewMonth = monthKey(day); renderCalendar(); }
    grid.querySelectorAll('.cal__day').forEach((b) => { b.tabIndex = Number(b.dataset.day) === day ? 0 : -1; });
    grid.querySelector(`[data-day="${day}"]`)?.focus();
  }

  grid.addEventListener('click', (e) => {
    const btn = e.target.closest('.cal__day');
    if (!btn || btn.getAttribute('aria-disabled') === 'true') return;
    selectDay(Number(btn.dataset.day));
  });
  grid.addEventListener('keydown', (e) => {
    const btn = e.target.closest('.cal__day');
    if (!btn) return;
    const day = Number(btn.dataset.day);
    const dow = (new Date(day).getUTCDay() + 6) % 7;
    const moves = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -dow, End: 6 - dow };
    if (e.key in moves) { e.preventDefault(); moveFocus(day + moves[e.key] * DAY_MS); }
  });
  prevBtn.addEventListener('click', () => { const d = new Date(viewMonth); viewMonth = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - 1, 1); renderCalendar(); });
  nextBtn.addEventListener('click', () => { const d = new Date(viewMonth); viewMonth = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1); renderCalendar(); });

  async function selectDay(day) {
    selectedDay = day; focusDay = day; slotInput.value = ''; slotError.textContent = '';
    submitBtn.disabled = true;
    grid.querySelectorAll('.cal__day').forEach((b) => {
      const on = Number(b.dataset.day) === day;
      b.setAttribute('aria-pressed', String(on));
      b.tabIndex = on ? 0 : -1;
    });
    await renderSlots();
  }

  // Slots ------------------------------------------------------------------
  slotsTz.textContent = visitorIsIST
    ? 'Times shown in IST (India Standard Time).'
    : `Times shown in your time zone (${visitorTZ.replace(/_/g, ' ')}), with IST noted.`;

  async function renderSlots() {
    if (!selectedDay) {
      slotsTitle.textContent = 'Select a date to see times';
      slotsWrap.replaceChildren();
      return;
    }
    slotsTitle.textContent = fmtLongDate.format(selectedDay);
    const taken = new Set((await fetchUnavailableSlots(isoOf(selectedDay))).map((s) => new Date(s).getTime()));
    const frag = document.createDocumentFragment();
    const free = slotsFor(selectedDay).filter((t) => !taken.has(t));
    if (!free.length) {
      const p = document.createElement('p'); p.className = 'slots__empty'; p.textContent = 'No times left on this date. Please pick another day.';
      frag.appendChild(p);
    }
    free.forEach((t) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'slot'; b.dataset.slot = new Date(t).toISOString();
      const local = fmtTimeLocal.format(t); const ist = `${fmtTimeIST.format(t)} ${B.tzLabel}`;
      b.setAttribute('aria-pressed', 'false');
      if (visitorIsIST) { b.textContent = ist; } else {
        b.textContent = local;
        const s = document.createElement('small'); s.textContent = ist; b.appendChild(s);
      }
      b.setAttribute('aria-label', visitorIsIST ? ist : `${local}, ${ist}`);
      frag.appendChild(b);
    });
    slotsWrap.replaceChildren(frag);
    slotsWrap.scrollTop = 0;
    updateScrollHint();
    if (!prefersReducedMotion()) gsap.from(slotsWrap.children, { autoAlpha: 0, y: 6, duration: 0.3, stagger: 0.015, clearProps: 'all' });
  }
  // Bottom fade + hint while the slot list has more content below.
  function updateScrollHint() {
    const more = slotsWrap.scrollHeight - slotsWrap.clientHeight - slotsWrap.scrollTop > 4;
    slotsScroll.classList.toggle('has-more', more);
  }
  slotsWrap.addEventListener('scroll', updateScrollHint, { passive: true });
  new ResizeObserver(updateScrollHint).observe(slotsWrap);

  slotsWrap.addEventListener('click', (e) => {
    const b = e.target.closest('.slot');
    if (!b) return;
    slotsWrap.querySelectorAll('.slot').forEach((s) => s.setAttribute('aria-pressed', String(s === b)));
    slotInput.value = b.dataset.slot;
    slotError.textContent = '';
    submitBtn.disabled = false;
  });

  // Submit -----------------------------------------------------------------
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (step !== 2) return;
    if (!slotInput.value) {
      slotError.textContent = selectedDay ? 'Please choose a time.' : 'Please choose a date and time.';
      (selectedDay ? slotsWrap.querySelector('.slot') : grid.querySelector('[tabindex="0"]'))?.focus();
      return;
    }
    const fd = new FormData(form);
    const payload = {
      name: fd.get('name').trim(),
      company: fd.get('company').trim(),
      email: fd.get('email').trim(),
      countryCode: fd.get('countryCode'),
      phone: fd.get('phone').replace(/[\s\-().]/g, ''),
      slot: fd.get('slot'),
      timeZone: visitorTZ,
      source: fd.get('source'),
    };
    submitBtn.disabled = true;
    submitBtn.querySelector('.btn__label').textContent = 'Booking…';
    try {
      const res = await submitBooking(payload);
      if (!res.ok) throw new Error(res.error || 'Booking failed');
      const t = new Date(payload.slot).getTime();
      const when = visitorIsIST
        ? `${fmtLongDate.format(selectedDay)} at ${fmtTimeIST.format(t)} IST`
        : `${fmtLongDate.format(selectedDay)} at ${fmtTimeLocal.format(t)} (${fmtTimeIST.format(t)} IST)`;
      confirmText.textContent = `Your call is booked for ${when}. We will contact you at ${payload.email} to confirm.`;
      completed = true;
      goTo(3);
    } catch (err) {
      slotError.textContent = 'Something went wrong. Please try again, or message us on WhatsApp.';
      console.error(err);
    } finally {
      submitBtn.disabled = !slotInput.value;
      submitBtn.querySelector('.btn__label').textContent = 'Confirm booking';
    }
  });

  steps[0].classList.add('is-active');
  setProgress(1);
  // Calendar is built on first open (keeps ~40 DOM nodes off the critical path).
}
