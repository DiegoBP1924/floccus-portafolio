/* Las miniaturas utilizan los mismos originales que la pantalla del teléfono. */
(() => {
  const selector = document.querySelector('#CARRUSEL .selector');
  if (!selector || selector.classList.contains('poster-contact')) return;
  for (const button of selector.querySelectorAll('button[data-src]')) {
    const image = new Image();
    image.alt = '';
    image.decoding = 'async';
    image.src = button.dataset.src;
    button.append(image);
  }
  selector.classList.add('poster-contact');
})();
