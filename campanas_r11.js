(() => {
  const panel = document.getElementById('CARRUSEL');
  const screen = panel.querySelector('#cartel');
  const original = panel.querySelector('.bw-open');
  function updateLink() {
    const tile = panel.querySelector('.selector [aria-pressed="true"]');
    if (!tile) return;
    screen.alt = tile.getAttribute('aria-label');
    original.href = tile.dataset.src;
    original.setAttribute('aria-label', 'Ampliar · ' + screen.alt);
    const [day, category] = screen.alt.split(' · ');
    panel.querySelector('.bw-feed-caption span').textContent = category + ' · ' + day;
  }
  panel.querySelector('.weekfoot').addEventListener('click', updateLink);
  const firstCover = panel.querySelector('.selector button[data-src*="miercoles-portada"]');
  firstCover.click();
})();
