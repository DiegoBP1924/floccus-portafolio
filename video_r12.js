(() => {
  function installPlayer(video) {
    const alternate = video.querySelector('source[type="video/mp4"]');
    if (!alternate) return;
    let triedAlternate = false;
    let intended = false;
    let notice;
    let stalled;

    function explain() {
      if (notice || !intended) return;
      notice = document.createElement('div');
      notice.className = 'video-retry';
      notice.setAttribute('role', 'status');
      const retry = document.createElement('button');
      retry.type = 'button';
      retry.textContent = 'Reintentar vídeo';
      const direct = document.createElement('a');
      direct.href = alternate.src;
      direct.target = '_blank';
      direct.rel = 'noopener';
      direct.textContent = 'Abrir MP4';
      retry.addEventListener('click', () => {
        notice.remove();
        notice = undefined;
        triedAlternate = false;
        video.removeAttribute('src');
        video.load();
        video.play().catch(explain);
      });
      notice.append(retry, direct);
      if (getComputedStyle(video.parentElement).position === 'static') {
        video.parentElement.classList.add('video-host-error');
      }
      video.parentElement.append(notice);
    }

    function recover() {
      clearTimeout(stalled);
      if (!intended) return;
      if (triedAlternate || video.currentSrc === alternate.src) {
        explain();
        return;
      }
      triedAlternate = true;
      const position = video.currentTime;
      video.addEventListener('loadedmetadata', () => {
        if (position > 0 && Number.isFinite(video.duration)) {
          video.currentTime = Math.min(position, Math.max(0, video.duration - .2));
        }
      }, {once:true});
      video.src = alternate.src;
      video.load();
      video.play().catch(error => {
        if (error.name !== 'AbortError') explain();
      });
    }
    video.addEventListener('pointerdown', () => {
      intended = true;
      if (video.error) recover();
    });
    video.addEventListener('play', () => {intended = true;});
    video.addEventListener('pause', () => {
      clearTimeout(stalled);
      if (!video.error) intended = false;
    });
    video.addEventListener('error', recover);
    alternate.addEventListener('error', explain);
    video.addEventListener('waiting', () => {
      clearTimeout(stalled);
      if (video.paused) return;
      const at = video.currentTime;
      stalled = setTimeout(() => {
        if (!video.paused && video.currentTime <= at + .1 && !document.hidden) recover();
      }, 6500);
    });
    video.addEventListener('playing', () => {
      clearTimeout(stalled);
      notice?.remove();
      notice = undefined;
      video.parentElement.classList.remove('video-host-error');
    });
    video.addEventListener('ended', () => {
      intended = false;
      clearTimeout(stalled);
      video.load();
    });
  }
  document.querySelectorAll('video').forEach(installPlayer);

  const panel = document.getElementById('REDES_VIDEO');
  const deck = panel.querySelector('.deck');
  function playSelected() {
    const active = deck.querySelector('.filmcard[data-pos="0"] video');
    if (!active || !active.paused) return;
    active.muted = true;
    active.play().catch(() => {});
  }
  panel.addEventListener('click', event => {
    if (event.target.closest('.pickfilm, .filmbar button')) playSelected();
  });
  deck.addEventListener('keydown', event => {
    if (event.target.tagName !== 'VIDEO' && ['ArrowLeft','ArrowRight'].includes(event.key)) playSelected();
  });
  let beforeSwipe;
  deck.addEventListener('touchstart', () => {
    beforeSwipe=deck.querySelector('[data-pos="0"]');
  }, {passive:true});
  deck.addEventListener('touchend', () => {
    if (beforeSwipe && beforeSwipe!==deck.querySelector('[data-pos="0"]')) playSelected();
    beforeSwipe=undefined;
  }, {passive:true});
})();
