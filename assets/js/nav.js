// Aumigo & Cia — comportamento da navegação (barra ao rolar + menu móvel)
(function () {
  function init() {
    var bar = document.querySelector('.nav-bar');
    var toggle = document.querySelector('.nav-toggle');
    var panel = document.querySelector('.nav-mobile-panel');
    if (!bar) return;

    function updateScroll() {
      var solid = window.scrollY > 24 || bar.classList.contains('is-open');
      bar.classList.toggle('is-solid', solid);
    }
    window.addEventListener('scroll', updateScroll, { passive: true });
    updateScroll();

    if (!toggle || !panel) return;
    var open = false;
    function setOpen(next) {
      open = next;
      bar.classList.toggle('is-open', open);
      panel.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      panel.setAttribute('aria-hidden', String(!open));
      updateScroll();
    }
    toggle.addEventListener('click', function () { setOpen(!open); });
    panel.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { setOpen(false); });
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth >= 900 && open) setOpen(false);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
