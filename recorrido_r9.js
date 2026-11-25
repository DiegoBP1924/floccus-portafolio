(() => {
  const intro = document.querySelector('.inicio');
  const dock = document.querySelector('.reading-dock');
  const toggle = dock.querySelector('.jump-toggle');
  const menu = dock.querySelector('nav');
  const readings = [...menu.querySelectorAll('a')].map(link => ({
    link, section: document.getElementById(link.hash.slice(1))
  }));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const canPin = matchMedia('(min-width: 761px) and (min-height: 530px) and (prefers-reduced-motion: no-preference)');
  const clamp = value => Math.max(0, Math.min(1, value));
  const label = dock.querySelector('.where');
  let pending = false;
  let current;
  let offsets = [];

  function closeIndex(focusButton = false) {
    menu.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
    if (focusButton) toggle.focus();
  }
  toggle.addEventListener('click', () => {
    if (!menu.hidden) return closeIndex();
    menu.hidden = false;
    toggle.setAttribute('aria-expanded', 'true');
    (menu.querySelector('[aria-current]') || menu.firstElementChild).focus({preventScroll:true});
  });
  menu.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link) return;
    closeIndex();
    const target = document.getElementById(link.hash.slice(1));
    target.tabIndex = -1;
    target.focus({preventScroll:true});
  });
  document.addEventListener('pointerdown', event => { if (!dock.contains(event.target)) closeIndex(); });
  dock.addEventListener('keydown', event => { if (event.key === 'Escape') closeIndex(true); });
  dock.addEventListener('focusout', event => { if (event.relatedTarget && !dock.contains(event.relatedTarget)) closeIndex(); });

  function measure() {
    intro.classList.toggle('has-travel', canPin.matches);
    offsets = readings.map(({section}) => section.getBoundingClientRect().top + window.scrollY);
    schedule();
  }
  function render() {
    pending = false;
    const y = window.scrollY;
    const stage = intro.querySelector('.hero-stage');
    const travel = canPin.matches ? clamp(y / Math.max(1, intro.offsetHeight - stage.offsetHeight)) : 0;
    intro.style.setProperty('--travel', travel.toFixed(4));
    intro.style.setProperty('--detail', clamp((travel - .12) / .53).toFixed(4));
    const visible = y > intro.offsetHeight - innerHeight * .27;
    if (dock.hidden === visible) dock.hidden = !visible;
    if (!visible && !menu.hidden) closeIndex();
    if (!visible) return;
    dock.style.setProperty('--read', clamp(y / Math.max(1, document.documentElement.scrollHeight - innerHeight)).toFixed(4));
    const pos = Math.max(0, offsets.findLastIndex(value => value <= y + innerHeight * .38));
    if (current !== pos) {
      if (current !== undefined) readings[current].link.removeAttribute('aria-current');
      current = pos;
      readings[pos].link.setAttribute('aria-current', 'location');
      label.textContent = readings[pos].link.textContent;
    }
  }
  function schedule() {
    if (!pending) { pending = true; requestAnimationFrame(render); }
  }
  window.addEventListener('scroll', schedule, {passive:true});
  new ResizeObserver(measure).observe(document.querySelector('main'));
  window.addEventListener('resize', measure, {passive:true});
  canPin.addEventListener('change', measure);
  document.fonts.ready.then(measure);
  measure();

  // Une entrée muette, une seule fois. Le lecteur natif garde la main ensuite.
  const previews = document.querySelectorAll('.sfmobile video,.filmcard:first-child video,.projection.teaser video');
  const seen = new WeakSet();
  const activePreviews = new WeakSet();
  const observer = new IntersectionObserver(entries => {
    for (const {target:video, intersectionRatio:ratio} of entries) {
      if (activePreviews.has(video) && ratio < .12) {
        video.pause();
        activePreviews.delete(video);
      }
      if (ratio < .7 || reduce.matches || document.hidden || seen.has(video)) continue;
      if (video.closest('.filmcard') && video.closest('.filmcard').dataset.pos !== '0') continue;
      if ([...document.querySelectorAll('video')].some(other => !other.paused)) continue;
      seen.add(video);
      video.muted = true;
      activePreviews.add(video);
      video.play().catch(() => activePreviews.delete(video));
    }
  }, {threshold:[0, .12, .7, 1]});
  previews.forEach(video => {
    video.addEventListener('pointerdown', () => {seen.add(video); activePreviews.delete(video);});
    observer.observe(video);
  });
  reduce.addEventListener('change', () => {
    if (reduce.matches) previews.forEach(video => {if (activePreviews.has(video)) video.pause();});
  });
})();
