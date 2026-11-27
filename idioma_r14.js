(() => {
  const link = document.querySelector('.lang-switch a');
  if (!link) return;
  link.addEventListener('click', () => {
    const active = document.querySelector('#jump-index a[aria-current="location"]');
    const base = link.getAttribute('href').split('#')[0];
    if (active && active.hash && active.hash !== '#INTRO') {
      link.setAttribute('href', base + active.hash);
    } else {
      link.setAttribute('href', base);
    }
  });
})();
