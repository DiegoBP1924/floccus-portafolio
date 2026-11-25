(() => {
  const set = document.querySelector('#BLACK_VIDEOS .set');
  if (!set) return;
  const reducedMotion = matchMedia('(prefers-reduced-motion:reduce)');
  const screens = [...set.querySelectorAll('.projection')];
  let transition;

  // Captura el decorado y los dos fotogramas en sus posiciones ANTES de cambiar
  // de plano. Los vídeos reales conservan los controles, el audio y su posición.
  function previousScene() {
    const scene = document.createElement('div');
    scene.className = 'cambio-plano';
    scene.setAttribute('aria-hidden', 'true');
    const plate = set.querySelector(':scope > img').cloneNode(false);
    plate.alt = '';
    if (set.dataset.front === 'viernes') plate.style.transform = 'scaleX(-1)';
    scene.append(plate);
    const bounds = set.getBoundingClientRect();
    for (const screen of screens) {
      const player = screen.querySelector('video');
      let frame = new Image();
      frame.alt = '';
      frame.src = player.poster;
      if (player.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA && player.videoWidth && player.currentTime > 0) {
        const canvas = document.createElement('canvas');
        const scale = Math.min(1, 950 / player.videoHeight);
        canvas.width = Math.round(player.videoWidth * scale);
        canvas.height = Math.round(player.videoHeight * scale);
        const context = canvas.getContext('2d');
        if (context) {
          try {
            context.drawImage(player, 0, 0, canvas.width, canvas.height);
            frame = canvas;
          } catch { /* El póster conserva el plano si el decodificador sigue arrancando. */ }
        }
      }
      const rect = screen.getBoundingClientRect();
      frame.className = 'fotograma';
      Object.assign(frame.style, {
        left: (rect.left - bounds.left) / bounds.width * 100 + '%',
        top: (rect.top - bounds.top) / bounds.height * 100 + '%',
        width: rect.width / bounds.width * 100 + '%',
        height: rect.height / bounds.height * 100 + '%'
      });
      scene.append(frame);
    }
    return scene;
  }

  set.addEventListener('click', event => {
    const button = event.target.closest('.promote26');
    if (!button) return;
    transition?.cancel();
    set.querySelector('.cambio-plano')?.remove();
    if (reducedMotion.matches || !Element.prototype.animate ||
        !CSS.supports('mask-image', 'linear-gradient(black,transparent)')) return;
    const scene = previousScene();
    const fromLeft = button.closest('.projection').classList.contains('teaser');
    scene.classList.toggle('desde-izquierda', fromLeft);
    set.append(scene);
    const start = fromLeft ? '100% 0%' : '0% 0%';
    const finish = fromLeft ? '0% 0%' : '100% 0%';
    transition = scene.animate([{maskPosition:start}, {maskPosition:finish}],
                                {duration:285, easing:'cubic-bezier(.4,0,.25,1)', fill:'both'});
    transition.onfinish = transition.oncancel = () => scene.remove();
  }, true);
})();
