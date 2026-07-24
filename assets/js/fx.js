// Aumigo & Cia — helpers de animação (reveal com stagger de entrada + contadores)
window.AumigoFX = {
  reveal() {
    const ease = 'cubic-bezier(.22,1,.36,1)';
    const els = Array.from(document.querySelectorAll('[data-reveal]')).filter((el) => !el.dataset.fxDone);
    els.forEach((el) => { el.dataset.fxDone = '1'; el.style.opacity = '0'; el.style.transform = 'translateY(26px)'; });
    const inView = [], below = [];
    els.forEach((el) => (el.getBoundingClientRect().top < window.innerHeight * 0.92 ? inView : below).push(el));
    const enter = (el, d) => {
      el.style.transition = `opacity .8s ${ease} ${d}ms, transform .8s ${ease} ${d}ms`;
      el.style.opacity = '1';
      el.style.transform = 'none';
    };
    // Entrada da página: elementos visíveis entram em stagger (após intro/transição, se houver)
    const base = window.__aumigoRevealDelay || 100;
    inView.sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top);
    requestAnimationFrame(() => requestAnimationFrame(() => inView.forEach((el, i) => enter(el, base + i * 110))));
    if (below.length) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          enter(e.target, parseFloat(e.target.dataset.reveal) || 0);
          io.unobserve(e.target);
        });
      }, { threshold: 0.12 });
      below.forEach((el) => io.observe(el));
    }
  },
  counters() {
    const els = Array.from(document.querySelectorAll('[data-count]'));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target;
        io.unobserve(el);
        const target = parseFloat(el.dataset.count);
        const decimals = (el.dataset.count.split('.')[1] || '').length;
        const prefix = el.dataset.prefix || '';
        const suffix = el.dataset.suffix || '';
        const dur = 1700;
        const t0 = performance.now();
        const tick = (t) => {
          const p = Math.min(1, (t - t0) / dur);
          const eased = 1 - Math.pow(1 - p, 3);
          const val = target * eased;
          el.textContent = prefix + (decimals
            ? val.toFixed(decimals).replace('.', ',')
            : Math.round(val).toLocaleString('pt-BR')) + suffix;
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
    }, { threshold: 0.5 });
    els.forEach((el) => io.observe(el));
  }
};
