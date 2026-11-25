(() => {
  const deck = document.querySelector('#BLACK_2025_VIDEO .films25');
  const cards = Array.from(deck.querySelectorAll('figure'));
  const shuffle = document.querySelector('#BLACK_2025_VIDEO .shuffle25');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const places = ['center', 'right', 'back', 'left'];
  let index = 0;
  let visible = false;

  function show(indexWanted, play) {
    index = (indexWanted + cards.length) % cards.length;
    cards.forEach((card, position) => {
      const chosen = position === index;
      const video = card.querySelector('video');
      card.dataset.place = places[(position - index + cards.length) % cards.length];
      video.controls = chosen;
      video.tabIndex = chosen ? 0 : -1;
      if (!chosen) video.pause();
    });
    const current = cards[index];
    shuffle.querySelector('output').textContent = current.querySelector('figcaption').textContent;
    if (play) current.querySelector('video').play().catch(() => {});
  }
  cards.forEach((card, position) => {
    const video = card.querySelector('video');
    video.muted = true;
    card.querySelector('.choose25').addEventListener('click', () => {
      show(position, true);
      video.focus({preventScroll:true});
    });
  });
  function turn(direction) { show(index + direction, true); }
  shuffle.querySelectorAll('button').forEach(button => {
    button.addEventListener('click', () => turn(Number(button.dataset.turn)));
  });
  deck.addEventListener('keydown', event => {
    if (event.target.tagName === 'VIDEO') return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      turn(event.key === 'ArrowRight' ? 1 : -1);
      deck.focus({preventScroll:true});
    }
  });
  function updatePlayback() {
    const active = cards[index].querySelector('video');
    if (!visible || document.hidden) active.pause();
    else if (!motion.matches) active.play().catch(() => {});
  }
  show(0, false);
  const observer = new IntersectionObserver(entries => {
    visible = entries[0].intersectionRatio >= .35;
    updatePlayback();
  }, {threshold:[0,.35]});
  observer.observe(deck);
  document.addEventListener('visibilitychange', updatePlayback);

  const set = document.querySelector('#BLACK_VIDEOS .set');
  const screens = Array.from(set.querySelectorAll('.projection'));
  function project(chosen, play) {
    set.dataset.front = chosen.classList.contains('teaser') ? 'teaser' : 'viernes';
    screens.forEach(screen => {
      const video = screen.querySelector('video');
      const front = screen === chosen;
      video.controls = front;
      video.tabIndex = front ? 0 : -1;
      if (!front) video.pause();
    });
    if (play) {
      const video = chosen.querySelector('video');
      video.play().catch(() => {});
      video.focus({preventScroll:true});
    }
  }
  screens.forEach(screen => {
    screen.querySelector('.promote26').addEventListener('click', () => project(screen, true));
  });
  project(set.querySelector('.teaser'), false);
})();
