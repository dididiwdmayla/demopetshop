// Aumigo & Cia — accordion de perguntas frequentes (uma aberta por vez)
(function () {
  function init() {
    const items = Array.from(document.querySelectorAll('.faq-item'));
    items.forEach((item) => {
      const toggle = item.querySelector('.faq-toggle');
      toggle.addEventListener('click', () => {
        const willOpen = !item.classList.contains('is-open');
        items.forEach((i) => {
          i.classList.remove('is-open');
          i.querySelector('.faq-toggle').setAttribute('aria-expanded', 'false');
        });
        if (willOpen) {
          item.classList.add('is-open');
          toggle.setAttribute('aria-expanded', 'true');
        }
      });
    });
    if (window.AumigoFX) window.AumigoFX.reveal();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
