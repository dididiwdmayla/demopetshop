// Aumigo & Cia — formulário de contato (validação simples + tela de confirmação)
(function () {
  function markToday() {
    const today = new Date().getDay(); // 0=domingo
    document.querySelectorAll('.hour-row').forEach((row) => {
      if (Number(row.dataset.dow) === today) row.classList.add('is-today');
    });
  }
  function init() {
    markToday();
    const form = document.querySelector('.contact-form');
    const sentView = document.querySelector('.contact-sent');
    if (!form || !sentView) return;
    const nameField = form.querySelector('#c-name');
    const contactField = form.querySelector('#c-contact');
    const messageField = form.querySelector('#c-message');
    const errorEl = form.querySelector('.field-error-general');
    const sentNameEl = sentView.querySelector('.sent-name');
    const resetBtn = sentView.querySelector('.contact-reset');

    function markError(field, missing) {
      field.closest('.form-field').classList.toggle('has-error', missing);
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const missingName = !nameField.value.trim();
      const missingContact = !contactField.value.trim();
      const missingMessage = !messageField.value.trim();
      markError(nameField, missingName);
      markError(contactField, missingContact);
      markError(messageField, missingMessage);
      if (missingName || missingContact || missingMessage) {
        errorEl.hidden = false;
        return;
      }
      errorEl.hidden = true;
      sentNameEl.textContent = nameField.value.trim().split(' ')[0];
      form.hidden = true;
      sentView.hidden = false;
    });

    resetBtn.addEventListener('click', () => {
      form.reset();
      [nameField, contactField, messageField].forEach((f) => markError(f, false));
      errorEl.hidden = true;
      sentView.hidden = true;
      form.hidden = false;
    });

    if (window.AumigoFX) window.AumigoFX.reveal();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
