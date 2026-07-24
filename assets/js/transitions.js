// Aumigo & Cia — intro de sessão (uma vez por sessão) + transições entre páginas
(function () {
  var CREAM = '#FFF6EA', BLUE = '#4535E8', INK = '#2B2277', YELLOW = '#FFC93C', CORAL = '#FF8FAB';
  var EASE = 'cubic-bezier(.7,0,.2,1)';
  var PAW = '<svg width="72" height="72" viewBox="0 0 64 64" fill="none" stroke="' + CREAM + '" stroke-width="3" stroke-linecap="round" aria-hidden="true"><ellipse cx="32" cy="42" rx="13" ry="10"></ellipse><ellipse cx="13" cy="28" rx="5" ry="7"></ellipse><ellipse cx="25" cy="19" rx="5" ry="7"></ellipse><ellipse cx="39" cy="19" rx="5" ry="7"></ellipse><ellipse cx="51" cy="28" rx="5" ry="7"></ellipse></svg>';
  var navigating = false;
  function ss(fn) { try { return fn(); } catch (e) { return null; } }
  function overlay(bg) {
    var o = document.createElement('div');
    o.setAttribute('aria-hidden', 'true');
    o.style.cssText = 'position:fixed;inset:0;z-index:99999;background:' + bg + ';display:flex;align-items:center;justify-content:center;overflow:hidden;will-change:transform';
    document.body.appendChild(o);
    return o;
  }
  function playIntro() {
    ss(function () { sessionStorage.setItem('aumigo-intro', '1'); sessionStorage.removeItem('aumigo-nav'); });
    window.__aumigoRevealDelay = 1700;
    var o = overlay(BLUE);
    var wrap = document.createElement('div');
    wrap.style.cssText = 'display:flex;flex-direction:column;align-items:center;text-align:center;line-height:.95';
    o.appendChild(wrap);
    [['au au', YELLOW, 100], ['miau miau', CORAL, 500]].forEach(function (w) {
      var s = document.createElement('div');
      s.textContent = w[0];
      s.style.cssText = 'font-family:"Instrument Serif",serif;font-style:italic;font-size:clamp(56px,13vw,150px);color:' + w[1] + ';opacity:0';
      wrap.appendChild(s);
      s.animate([
        { opacity: 0, transform: 'scale(.3) translateY(50px)' },
        { opacity: 1, transform: 'scale(1.15) translateY(-6px)', offset: 0.65 },
        { opacity: 1, transform: 'scale(1) translateY(0)' }
      ], { duration: 500, delay: w[2], easing: 'cubic-bezier(.34,1.56,.64,1)', fill: 'forwards' });
    });
    setTimeout(function () {
      var a = o.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-102%)' }], { duration: 600, easing: EASE, fill: 'forwards' });
      a.onfinish = function () { o.remove(); };
    }, 1550);
  }
  function playReveal() {
    ss(function () { sessionStorage.removeItem('aumigo-nav'); });
    window.__aumigoRevealDelay = 450;
    var o = overlay(INK);
    o.innerHTML = PAW;
    setTimeout(function () {
      var a = o.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-102%)' }], { duration: 500, easing: EASE, fill: 'forwards' });
      if (o.firstChild) o.firstChild.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' });
      a.onfinish = function () { o.remove(); };
    }, 180);
  }
  function playCover(go) {
    var o = overlay(INK);
    o.innerHTML = PAW;
    o.style.transform = 'translateY(102%)';
    o.firstChild.style.opacity = '0';
    o.animate([{ transform: 'translateY(102%)' }, { transform: 'translateY(0)' }], { duration: 380, easing: EASE, fill: 'forwards' });
    o.firstChild.animate([
      { opacity: 0, transform: 'scale(.4)' },
      { opacity: 1, transform: 'scale(1.1)', offset: 0.7 },
      { opacity: 1, transform: 'scale(1)' }
    ], { duration: 320, delay: 200, easing: 'cubic-bezier(.34,1.56,.64,1)', fill: 'forwards' });
    setTimeout(go, 520);
  }
  function init() {
    if (!ss(function () { return sessionStorage.getItem('aumigo-intro'); })) playIntro();
    else if (ss(function () { return sessionStorage.getItem('aumigo-nav'); })) playReveal();
    document.addEventListener('click', function (e) {
      var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (!a || navigating) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0 || a.target === '_blank') return;
      var href = a.getAttribute('href');
      if (!href || href.charAt(0) === '#' || /^[a-z]+:/i.test(href)) return;
      if (!/\.html([?#]|$)/.test(href)) return;
      e.preventDefault();
      navigating = true;
      ss(function () { sessionStorage.setItem('aumigo-nav', '1'); });
      playCover(function () { window.location.href = href; });
    }, true);
  }
  if (document.body) init();
  else document.addEventListener('DOMContentLoaded', init);
})();
