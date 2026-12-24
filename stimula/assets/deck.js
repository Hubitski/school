(() => {
  const slides = [...document.querySelectorAll('.slide')];
  const params = new URLSearchParams(location.search);
  const isExport = params.get('export') === '1';
  const target = Math.max(1, Math.min(slides.length, parseInt(params.get('slide') || '1', 10)));
  const isPrint = params.get('print') === '1';

  const footer = (i) => `
    <div class="sitebar" style="--p:${(i + 1) / slides.length}">
      <div class="prog"></div>
      <div class="bar-left">
        <img class="bar-logo" src="assets/img/stimula-logo.svg" alt="STIMULA ONE">
        <span class="bar-div"></span>
        <span class="bar-tag">Интеллектуальный нейропротез-браслет</span>
      </div>
      <div class="bar-right">
        <span class="bar-event">100 идей для Беларуси · Здравоохранение</span>
        <span class="bar-count"><b>${String(i + 1).padStart(2, '0')}</b> / ${slides.length}</span>
      </div>
    </div>`;
  slides.forEach((s, i) => s.insertAdjacentHTML('beforeend', footer(i)));

  if (isExport) {
    document.body.classList.add('export');
    slides.forEach((s, i) => { if (i === target - 1) s.classList.add('export-target'); });
    return;
  }

  document.body.classList.toggle('print', isPrint);

  const nav = document.getElementById('nav');
  const hint = document.getElementById('hint');
  slides.forEach((s, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', `Слайд ${i + 1}`);
    b.addEventListener('click', () => go(i));
    nav.appendChild(b);
  });
  const dots = [...nav.children];
  let current = target - 1;

  const fit = () => {
    if (isPrint || document.body.classList.contains('export')) return;
    const z = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    document.documentElement.style.setProperty('--zoom', String(z));
  };
  fit();
  window.addEventListener('resize', fit);

  const show = (i) => {
    current = Math.max(0, Math.min(slides.length - 1, i));
    slides.forEach((s, k) => {
      const on = k === current;
      s.classList.toggle('active', on);
      if (on) { s.classList.remove('in'); void s.offsetWidth; s.classList.add('in'); }
    });
    dots.forEach((d, k) => d.classList.toggle('on', k === current));
  };

  const go = (i) => {
    if (isPrint) return;
    show(i);
  };

  if (isPrint) {
    slides.forEach((s) => s.classList.add('in'));
    nav.style.display = 'none';
    if (hint) hint.style.display = 'none';
  }

  addEventListener('keydown', (e) => {
    if (isPrint) return;
    const k = e.key;
    if (['ArrowDown', 'ArrowRight', 'PageDown', ' '].includes(k)) { e.preventDefault(); go(current + 1); }
    else if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(k)) { e.preventDefault(); go(current - 1); }
    else if (k === 'Home') { e.preventDefault(); go(0); }
    else if (k === 'End') { e.preventDefault(); go(slides.length - 1); }
    else if (k === 'f' || k === 'F' || k === 'а' || k === 'А') {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
      else document.exitFullscreen?.();
    }
  });

  let tx = 0, ty = 0;
  addEventListener('touchstart', (e) => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
  addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - tx;
    const dy = e.changedTouches[0].clientY - ty;
    if (Math.abs(dy) > 60 && Math.abs(dy) > Math.abs(dx)) go(current + (dy < 0 ? 1 : -1));
  }, { passive: true });

  show(current);
  if (hint) setTimeout(() => { hint.style.transition = 'opacity .6s'; hint.style.opacity = '0'; }, 5200);
})();
