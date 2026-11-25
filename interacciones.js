const one = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => [...root.querySelectorAll(selector)];
const cycle = (n, count) => (n % count + count) % count;

function swipe(element, action) {
  let start;
  element.addEventListener('touchstart', event => {
    start = [event.touches[0].clientX, event.touches[0].clientY];
  }, { passive: true });
  element.addEventListener('touchend', event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start[0];
    const dy = event.changedTouches[0].clientY - start[1];
    if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy) * 1.7) action(dx < 0 ? 1 : -1);
    start = null;
  }, { passive: true });
}

const deck = one('.deck');
const filmCards = all('.filmcard', deck);
let currentFilm = 0;
function selectFilm(i) {
  currentFilm = cycle(i, filmCards.length);
  filmCards.forEach((card, idx) => {
    const delta = cycle(idx - currentFilm, filmCards.length);
    const current = delta === 0;
    const video = one('video', card);
    const position = delta > filmCards.length / 2 ? delta - filmCards.length : delta;
    card.dataset.pos = String(position);
    card.hidden = Math.abs(position) > 2;
    card.inert = card.hidden;
    video.controls = current;
    video.tabIndex = current ? 0 : -1;
    if (!current) video.pause();
    one('button', card).tabIndex = card.hidden || current ? -1 : 0;
  });
  one('.filmcount').textContent = (currentFilm + 1) + ' / ' + filmCards.length;
  one('.filmname').textContent = filmCards[currentFilm].dataset.name;
  one('.filmdetail').textContent = filmCards[currentFilm].dataset.detail;
}
filmCards.forEach((card, idx) => one('button', card).addEventListener('click', () => selectFilm(idx)));
all('.filmbar button').forEach(button => button.addEventListener('click', () => selectFilm(currentFilm + Number(button.dataset.step))));
deck.addEventListener('keydown', e => {
  if (e.target.tagName === 'VIDEO') return;
  if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
    e.preventDefault();
    selectFilm(currentFilm + (e.key === 'ArrowRight' ? 1 : -1));
    deck.focus({ preventScroll: true });
  }
});
swipe(deck, direction => selectFilm(currentFilm + direction));
selectFilm(0);

const album = one('.ig');
const slides = all('.slide', album);
let currentSlide = 0;
function showSlide(delta) {
  one('video', slides[currentSlide])?.pause();
  slides[currentSlide].hidden = true;
  currentSlide = cycle(currentSlide + delta, slides.length);
  slides[currentSlide].hidden = false;
  one('output', album).textContent = (currentSlide + 1) + ' / ' + slides.length;
}
all('.navalbum button', album).forEach((b, i) => b.addEventListener('click', () => showSlide(i ? 1 : -1)));
swipe(album, showSlide);
album.addEventListener('keydown', e => {
  if (e.target.tagName === 'VIDEO') return;
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault();
    showSlide(e.key === 'ArrowRight' ? 1 : -1);
  }
});

const feed = one('.feedscroll');
const tiles = all('.feedgrid a');
const ranges = all('.dayranges button');
let selectedRange = 0;
function gotoRange(i) {
  selectedRange = i;
  const tile = tiles[Number(ranges[i].dataset.row) * 3];
  feed.scrollTop += tile.getBoundingClientRect().top - feed.getBoundingClientRect().top;
  ranges.forEach((b, index) => b.setAttribute('aria-pressed', String(i === index)));
}
ranges.forEach((button, i) => button.addEventListener('click', () => gotoRange(i)));
feed.addEventListener('scroll', () => {
  const firstHeight = tiles[0].getBoundingClientRect().height + 2;
  const row = feed.scrollTop / firstHeight;
  selectedRange = row >= 3.5 ? 0 : row >= 1 ? 1 : 2;
  ranges.forEach((b, i) => b.setAttribute('aria-pressed', String(i === selectedRange)));
}, { passive: true });
new ResizeObserver(() => gotoRange(selectedRange)).observe(feed);
gotoRange(0);

const originals = all('.selector button');
const weekdays = all('.weekdays button');
function selectPoster(idx) {
  const button = originals[idx];
  one('#cartel').src = button.dataset.src;
  one('.postlabel').textContent = button.getAttribute('aria-label');
  originals.forEach((b, i) => b.setAttribute('aria-pressed', String(i === idx)));
  let activeDay = weekdays.findLastIndex(b => Number(b.dataset.choice) <= idx);
  weekdays.forEach((b, i) => b.setAttribute('aria-pressed', String(i === activeDay)));
}
originals.forEach((b, i) => b.addEventListener('click', () => selectPoster(i)));
weekdays.forEach(b => b.addEventListener('click', () => selectPoster(Number(b.dataset.choice))));
selectPoster(3);
document.addEventListener('play', event => {
  if (event.target.tagName === 'VIDEO') all('video').forEach(v => { if (v !== event.target) v.pause(); });
}, true);
