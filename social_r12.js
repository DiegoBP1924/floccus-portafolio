(() => {
  const device = document.querySelector('#CAMPANA_8_MARZO .march-device');
  if (!device) return;
  const screen = device.querySelector('.march-display');

  // Proyección del rectángulo de 640 × 1440 px a las cuatro esquinas del vidrio
  // en el PNG original de 1024 × 1536. El vídeo mantiene su encuadre 9:16.
  function fitScreen() {
    const scale = device.getBoundingClientRect().width / 1024;
    if (!scale) return;
    const matrix = [
      .912184988, -.0989750234, 0, -.000105364980 / scale,
      -.0665337529, .956410678, 0, -.00000180851227 / scale,
      0, 0, 1, 0, 210.17 * scale, 85.25 * scale, 0, 1
    ];
    screen.style.transform = 'matrix3d(' + matrix.join(',') + ')';
    device.classList.add('calibrated');
  }
  fitScreen();
  new ResizeObserver(fitScreen).observe(device);
})();
