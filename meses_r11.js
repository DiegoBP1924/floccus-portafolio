(() => {
  for (const edition of document.querySelectorAll('#CALENDARIOS .monthly-edition')) {
    const track = edition.querySelector('.monthly-track');
    const cards = [...track.querySelectorAll('figure')];
    const output = edition.querySelector('output');
    let selected = 2;
    let drag;
    let suppressClick = false;

    function select(index) {
      selected = (index + cards.length) % cards.length;
      cards.forEach((card, i) => {
        const slot = (i - selected + 18) % 12 - 6;
        const month = card.querySelector('figcaption').textContent.trim();
        const anchor = card.querySelector('a');
        const previous = Number(card.dataset.slot);
        if (Math.abs(previous - slot) > 6) {
          card.classList.add('jump');
          requestAnimationFrame(() => requestAnimationFrame(() => card.classList.remove('jump')));
        }
        card.dataset.slot = String(slot);
        card.style.setProperty('--slot', String(slot));
        anchor.tabIndex = slot === 0 ? 0 : -1;
        anchor.setAttribute('aria-label', (slot === 0 ? 'Ampliar' : 'Centrar') + ' · ' + edition.dataset.edition + ' · ' + month);
      });
      const name = cards[selected].querySelector('figcaption').textContent.trim();
      output.textContent = name + ' · ' + (selected + 1) + ' / ' + cards.length;
    }
    select(selected);
    edition.querySelectorAll('[data-step]').forEach(button => {
      button.addEventListener('click', () => select(selected + Number(button.dataset.step)));
    });
    track.addEventListener('keydown', event => {
      if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
      event.preventDefault();
      const destination = {Home:0, End:cards.length - 1, ArrowLeft:selected - 1, ArrowRight:selected + 1};
      select(destination[event.key]);
      track.focus({preventScroll:true});
    });
    function finishDrag() {
      drag = undefined;
      track.classList.remove('dragging');
      track.style.removeProperty('--drag');
    }
    track.addEventListener('dragstart', e => e.preventDefault());
    track.addEventListener('pointerdown', e => {
      if (!e.isPrimary || e.button !== 0) return;
      suppressClick = false;
      drag = {x:e.clientX, y:e.clientY, id:e.pointerId, offset:0, active:false};
    });
    track.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      const x = e.clientX - drag.x;
      const y = e.clientY - drag.y;
      if (!drag.active) {
        if (Math.abs(y) > 10 && Math.abs(y) > Math.abs(x)) return finishDrag();
        if (Math.abs(x) < 8 || Math.abs(x) < Math.abs(y)) return;
        track.setPointerCapture(e.pointerId);
        track.classList.add('dragging');
        drag.active = true;
      }
      const limit = cards[0].offsetWidth;
      drag.offset = Math.max(-limit, Math.min(x,limit));
      track.style.setProperty('--drag', drag.offset + 'px');
    });
    track.addEventListener('pointerup', e => {
      if (!drag || drag.id !== e.pointerId) return;
      const {active,offset} = drag;
      finishDrag();
      if (active) {
        suppressClick = true;
        if (Math.abs(offset) >= 24) select(selected - Math.sign(offset));
      }
    });
    track.addEventListener('pointercancel', finishDrag);
    track.addEventListener('lostpointercapture', finishDrag);
    track.addEventListener('click', e => {
      if (suppressClick) {e.preventDefault();suppressClick = false;return;}
      const card = e.target.closest('figure');
      if (!card || card.dataset.slot === '0' || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      select(cards.indexOf(card));
    });
  }
})();
