// Visual effects only: heart monitor on the login page, entrance animation and number count-up.
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let timer;
  const fresh = () => {
    document.body.classList.add('fresh');
    clearTimeout(timer);
    timer = setTimeout(() => document.body.classList.remove('fresh'), 1600);
  };
  const beat = x => `L${x + 60} 60 q12 -16 24 0 L${x + 100} 60 l8 10 l10 -62 l12 96 l10 -44 L${x + 170} 60 q20 -28 40 0 L${x + 300} 60`;
  function decorate() {
    const hero = document.querySelector('.hero');
    if (hero && !hero.querySelector('.ecg'))
      hero.insertAdjacentHTML('beforeend', `<svg class="ecg" viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60 ${[0, 300, 600, 900].map(beat).join(' ')}"/></svg>`);
    if (still || !document.body.classList.contains('fresh')) return;
    document.querySelectorAll('.kpi b:not([data-n])').forEach(el => {
      const text = el.textContent.trim();
      if (!/^\d+$/.test(text)) return;
      el.dataset.n = text;
      const t0 = performance.now();
      const step = t => {
        const k = Math.max(0, Math.min(1, (t - t0) / 800));
        el.textContent = Math.round(+text * k);
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }
  document.addEventListener('click', e => { if (e.target.closest('.tabs button, #go')) fresh(); }, true);
  new MutationObserver(decorate).observe(document.getElementById('app'), { childList: true, subtree: true });
  fresh();
  decorate();
})();
