// Aumigo & Cia — assistente de agendamento em 5 passos (vanilla JS)
import { SERVICES, SIZES, getAvailableSlots, isDateOpen, submitBooking } from './booking-data.js';

(function () {
  const STEP_NAMES = ['Serviço', 'Seu pet', 'Data', 'Você', 'Pronto!'];
  const WEEK_DAYS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

  const state = {
    step: 1,
    service: null, petSize: null, petName: '', petNotes: '',
    date: null, timeSlot: null, calMonth: null,
    ownerName: '', ownerPhone: '', ownerEmail: '',
    attempted: false, submitting: false, protocol: null,
  };

  let els = {};

  function fmtPhone(v) {
    const d = v.replace(/\D/g, '').slice(0, 11);
    if (d.length <= 2) return d;
    if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  }

  function valid(step) {
    if (step === 1) return !!state.service;
    if (step === 2) return !!state.petSize && state.petName.trim().length > 0;
    if (step === 3) return !!state.date && !!state.timeSlot;
    if (step === 4) return state.ownerName.trim().length > 1 && state.ownerPhone.replace(/\D/g, '').length >= 10;
    return true;
  }

  function goToStep(n) {
    state.step = n;
    state.attempted = false;
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function next() {
    if (!valid(state.step)) { state.attempted = true; render(); return; }
    if (state.step === 4) {
      state.submitting = true;
      render();
      const res = await submitBooking({
        service: state.service, petSize: state.petSize, petName: state.petName, petNotes: state.petNotes,
        date: state.date.toISOString().slice(0, 10), timeSlot: state.timeSlot,
        ownerName: state.ownerName, ownerPhone: state.ownerPhone, ownerEmail: state.ownerEmail,
      });
      state.submitting = false;
      state.protocol = res.protocol;
      state.step = 5;
      state.attempted = false;
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    goToStep(state.step + 1);
  }

  function restart() {
    Object.assign(state, {
      step: 1, service: null, petSize: null, petName: '', petNotes: '',
      date: null, timeSlot: null, attempted: false, protocol: null,
    });
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderStepper() {
    els.stepper.innerHTML = STEP_NAMES.map((label, i) => {
      const n = i + 1;
      const done = state.step > n, current = state.step === n;
      const nodeClass = done ? 'is-done' : current ? 'is-current' : '';
      const mark = done ? '✓' : String(n);
      const line = n < 5 ? `<div class="stepper-line ${done ? 'is-done' : ''}"></div>` : '';
      return `<div class="stepper-item">
        <div class="stepper-node ${nodeClass}">
          <div class="stepper-mark" ${current ? 'aria-current="step"' : ''}>${mark}</div>
          <span class="stepper-label">${label}</span>
        </div>
        ${line}
      </div>`;
    }).join('');
    els.stepperWrap.hidden = state.step === 5;
    els.headerSub.textContent = state.step === 5
      ? 'Anota aí na agenda dele (a gente sabe que ele tem uma).'
      : 'Cinco passinhos e pronto. Mais fácil que convencer um gato a entrar na caixa de transporte.';
  }

  function renderStep1() {
    els.serviceCards.innerHTML = SERVICES.map((sv) => {
      const sel = state.service === sv.id;
      return `<button type="button" class="pick-card ${sel ? 'is-selected' : ''}" data-service="${sv.id}" aria-pressed="${sel}">
        <div class="pick-card-top">
          <span class="pick-card-name">${sv.name}</span>
          <span class="pick-card-dot" aria-hidden="true"></span>
        </div>
        <span class="pick-card-desc">${sv.desc}</span>
        <span class="pick-card-meta">${sv.duration} · a partir de R$ ${sv.prices.P}</span>
      </button>`;
    }).join('');
    els.serviceCards.querySelectorAll('[data-service]').forEach((btn) => {
      btn.addEventListener('click', () => { state.service = btn.dataset.service; render(); });
    });
    els.err1.hidden = !(state.attempted && state.step === 1 && !valid(1));
  }

  function renderStep2() {
    els.sizeCards.innerHTML = SIZES.map((sz) => {
      const sel = state.petSize === sz.id;
      return `<button type="button" class="size-card ${sel ? 'is-selected' : ''}" data-size="${sz.id}" aria-pressed="${sel}">
        <span class="size-card-emoji" aria-hidden="true">${sz.emoji}</span>
        <span class="size-card-label">${sz.label}</span>
        <span class="size-card-hint">${sz.hint}</span>
      </button>`;
    }).join('');
    els.sizeCards.querySelectorAll('[data-size]').forEach((btn) => {
      btn.addEventListener('click', () => { state.petSize = btn.dataset.size; render(); });
    });
    els.err2size.hidden = !(state.attempted && state.step === 2 && !state.petSize);
    els.err2name.hidden = !(state.attempted && state.step === 2 && !state.petName.trim());
    els.petNameField.classList.toggle('has-error', state.attempted && state.step === 2 && !state.petName.trim());
    if (els.petName.value !== state.petName) els.petName.value = state.petName;
    if (els.petNotes.value !== state.petNotes) els.petNotes.value = state.petNotes;
  }

  function renderCalendar() {
    if (!state.calMonth) return;
    const m = state.calMonth;
    const today = new Date(); today.setHours(0, 0, 0, 0);
    els.calendarMonth.textContent = m.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
    const sameMonth = m.getFullYear() === today.getFullYear() && m.getMonth() === today.getMonth();
    els.prevMonthBtn.disabled = sameMonth;

    els.calendarWeekdays.innerHTML = WEEK_DAYS.map((d) => `<span>${d}</span>`).join('');

    const firstDow = new Date(m.getFullYear(), m.getMonth(), 1).getDay();
    const daysIn = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
    let cells = '';
    for (let i = 0; i < firstDow; i++) cells += `<button type="button" class="calendar-cell is-empty" tabindex="-1"></button>`;
    for (let d = 1; d <= daysIn; d++) {
      const date = new Date(m.getFullYear(), m.getMonth(), d);
      const open = isDateOpen(date);
      const sel = state.date && date.getTime() === state.date.getTime();
      cells += `<button type="button" class="calendar-cell ${open ? 'is-open' : ''} ${sel ? 'is-selected' : ''}"
        data-date="${date.toISOString().slice(0, 10)}" ${open ? '' : 'disabled'} aria-pressed="${sel}">${d}</button>`;
    }
    els.calendarGrid.innerHTML = cells;
    els.calendarGrid.querySelectorAll('[data-date]:not(:disabled)').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [y, mo, da] = btn.dataset.date.split('-').map(Number);
        state.date = new Date(y, mo - 1, da);
        state.timeSlot = null;
        render();
      });
    });
  }

  function renderSlots() {
    const hasDate = !!state.date;
    els.slotsEmpty.hidden = hasDate;
    els.slotsPanel.hidden = !hasDate;
    if (hasDate) {
      const iso = state.date.toISOString().slice(0, 10);
      els.dateLabel.textContent = state.date.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
      els.slotGrid.innerHTML = getAvailableSlots(iso).map((sl) => {
        const sel = state.timeSlot === sl.time;
        return `<button type="button" class="slot-btn ${sel ? 'is-selected' : ''}" data-time="${sl.time}" ${sl.taken ? 'disabled' : ''} aria-pressed="${sel}">${sl.time}</button>`;
      }).join('');
      els.slotGrid.querySelectorAll('[data-time]:not(:disabled)').forEach((btn) => {
        btn.addEventListener('click', () => { state.timeSlot = btn.dataset.time; render(); });
      });
    }
    els.err3.hidden = !(state.attempted && state.step === 3 && !valid(3));
  }

  function renderStep3() {
    renderCalendar();
    renderSlots();
  }

  function renderStep4() {
    if (els.ownerName.value !== state.ownerName) els.ownerName.value = state.ownerName;
    if (els.ownerPhone.value !== state.ownerPhone) els.ownerPhone.value = state.ownerPhone;
    if (els.ownerEmail.value !== state.ownerEmail) els.ownerEmail.value = state.ownerEmail;
    const errName = state.attempted && state.step === 4 && state.ownerName.trim().length <= 1;
    const errPhone = state.attempted && state.step === 4 && state.ownerPhone.replace(/\D/g, '').length < 10;
    els.err4name.hidden = !errName;
    els.err4phone.hidden = !errPhone;
    els.ownerNameField.classList.toggle('has-error', errName);
    els.ownerPhoneField.classList.toggle('has-error', errPhone);
  }

  function renderStep5() {
    const sv = SERVICES.find((x) => x.id === state.service);
    const sz = SIZES.find((x) => x.id === state.petSize);
    els.confirmPetName.textContent = state.petName || 'seu pet';
    els.protocol.textContent = state.protocol || '';
    const summary = [
      { k: 'Serviço', v: sv ? sv.name : '' },
      { k: 'Pet', v: `${state.petName} · porte ${sz ? sz.label.toLowerCase() : ''}` },
      { k: 'Data', v: state.date ? state.date.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }) : '' },
      { k: 'Horário', v: state.timeSlot || '' },
      { k: 'Tutor(a)', v: state.ownerName },
      { k: 'WhatsApp', v: state.ownerPhone },
    ];
    els.confirmSummary.innerHTML = summary.map((row) => `<div class="confirm-row">
      <span class="confirm-row-k">${row.k}</span><span class="confirm-row-v">${row.v}</span>
    </div>`).join('');
    els.confirmPrice.textContent = sv && sz ? `R$ ${sv.prices[sz.id]}` : '';
  }

  function renderNav() {
    els.wizardNav.hidden = state.step === 5;
    els.backBtn.hidden = state.step <= 1;
    els.nextBtn.disabled = state.submitting;
    els.nextBtn.textContent = state.submitting ? 'Enviando...' : state.step === 4 ? 'Confirmar agendamento' : 'Continuar →';
  }

  function render() {
    document.querySelectorAll('.wizard-step').forEach((sec) => {
      sec.hidden = Number(sec.dataset.step) !== state.step;
    });
    renderStepper();
    renderNav();
    if (state.step === 1) renderStep1();
    else if (state.step === 2) renderStep2();
    else if (state.step === 3) renderStep3();
    else if (state.step === 4) renderStep4();
    else if (state.step === 5) renderStep5();
  }

  function cacheEls() {
    els = {
      stepper: document.getElementById('stepper'),
      stepperWrap: document.getElementById('stepper-wrap'),
      headerSub: document.getElementById('header-sub'),
      serviceCards: document.getElementById('service-cards'),
      err1: document.getElementById('err-1'),
      sizeCards: document.getElementById('size-cards'),
      err2size: document.getElementById('err-2-size'),
      err2name: document.getElementById('err-2-name'),
      petNameField: document.getElementById('pet-name-field'),
      petName: document.getElementById('pet-name'),
      petNotes: document.getElementById('pet-notes'),
      calendarMonth: document.getElementById('calendar-month'),
      prevMonthBtn: document.getElementById('cal-prev'),
      nextMonthBtn: document.getElementById('cal-next'),
      calendarWeekdays: document.getElementById('calendar-weekdays'),
      calendarGrid: document.getElementById('calendar-grid'),
      slotsEmpty: document.getElementById('slots-empty'),
      slotsPanel: document.getElementById('slots-panel'),
      dateLabel: document.getElementById('date-label'),
      slotGrid: document.getElementById('slot-grid'),
      err3: document.getElementById('err-3'),
      ownerName: document.getElementById('owner-name'),
      ownerPhone: document.getElementById('owner-phone'),
      ownerEmail: document.getElementById('owner-email'),
      ownerNameField: document.getElementById('owner-name-field'),
      ownerPhoneField: document.getElementById('owner-phone-field'),
      err4name: document.getElementById('err-4-name'),
      err4phone: document.getElementById('err-4-phone'),
      confirmPetName: document.getElementById('confirm-pet-name'),
      protocol: document.getElementById('protocol'),
      confirmSummary: document.getElementById('confirm-summary'),
      confirmPrice: document.getElementById('confirm-price'),
      wizardNav: document.getElementById('wizard-nav'),
      backBtn: document.getElementById('back-btn'),
      nextBtn: document.getElementById('next-btn'),
      restartBtn: document.getElementById('restart-btn'),
    };
  }

  function bindStaticEvents() {
    els.petName.addEventListener('input', (e) => { state.petName = e.target.value; renderStep1_2Errors(); });
    els.petNotes.addEventListener('input', (e) => { state.petNotes = e.target.value; });
    els.ownerName.addEventListener('input', (e) => { state.ownerName = e.target.value; });
    els.ownerPhone.addEventListener('input', (e) => { const v = fmtPhone(e.target.value); e.target.value = v; state.ownerPhone = v; });
    els.ownerEmail.addEventListener('input', (e) => { state.ownerEmail = e.target.value; });
    els.prevMonthBtn.addEventListener('click', () => {
      const m = state.calMonth;
      const today = new Date(); today.setHours(0, 0, 0, 0);
      const sameMonth = m.getFullYear() === today.getFullYear() && m.getMonth() === today.getMonth();
      if (!sameMonth) { state.calMonth = new Date(m.getFullYear(), m.getMonth() - 1, 1); renderCalendar(); }
    });
    els.nextMonthBtn.addEventListener('click', () => {
      const m = state.calMonth;
      state.calMonth = new Date(m.getFullYear(), m.getMonth() + 1, 1);
      renderCalendar();
    });
    els.backBtn.addEventListener('click', () => goToStep(state.step - 1));
    els.nextBtn.addEventListener('click', () => next());
    els.restartBtn.addEventListener('click', () => restart());
  }

  // pet name typing shouldn't force a full re-render (would steal focus); just refresh the tiny error bits.
  function renderStep1_2Errors() {
    els.err2name.hidden = !(state.attempted && state.step === 2 && !state.petName.trim());
    els.petNameField.classList.toggle('has-error', state.attempted && state.step === 2 && !state.petName.trim());
  }

  function init() {
    cacheEls();
    bindStaticEvents();
    const now = new Date();
    state.calMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
