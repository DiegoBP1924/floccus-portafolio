(() => {
  function installOilSampler() {
    const views = document.querySelector('.product .oilviews');
    if (!views || views.querySelector('button')) return;
    const group = views.closest('.productgroup');
    const main = group.querySelector('.productmain a');
    const image = main.querySelector('img');
    const firstView = document.createElement('figure');
    firstView.append(main.cloneNode(true));
    views.prepend(firstView);

    const status = document.createElement('p');
    status.className = 'sample-caption';
    status.setAttribute('aria-live', 'polite');
    group.append(status);
    views.setAttribute('role', 'group');
    views.setAttribute('aria-label', 'Vistas del aceite de almendras');

    const samples = Array.from(views.querySelectorAll('a')).map(link => {
      const thumb = link.querySelector('img');
      const url = link.href;
      const label = thumb.alt;
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label', 'Mostrar · ' + label);
      button.title = label;
      button.append(thumb);
      link.replaceWith(button);
      return {button, url, label};
    });
    function select(sample) {
      main.href = sample.url;
      main.setAttribute('aria-label', 'Ampliar · ' + sample.label);
      image.src = sample.url;
      image.alt = sample.label;
      status.textContent = sample.label;
      samples.forEach(({button}) => button.setAttribute('aria-pressed', String(button === sample.button)));
    }
    samples.forEach(sample => sample.button.addEventListener('click', () => select(sample)));
    select(samples[0]);
  }

  function installCalendarProofs() {
    const section = document.querySelector('.cal');
    const board = section?.querySelector(':scope > .layout');
    if (!board || section.querySelector('.proof-controls')) return;
    const editions = Array.from(section.querySelectorAll('.meses > div'));
    const large = Array.from(board.querySelectorAll('figure'));
    if (editions.length !== 2 || large.length !== 2) return;
    const proofs = editions.map((edition, index) => {
      const title = edition.querySelector('h3').textContent.trim();
      const frame = large[index];
      const anchor = frame.querySelector('a');
      const image = frame.querySelector('img');
      const caption = frame.querySelector('figcaption');
      const entries = [{
        name: 'Portadas', src: image.getAttribute('src'), url: anchor.getAttribute('href'),
        label: caption.textContent.trim()
      }];
      for (const leaf of edition.querySelectorAll('.minimeses figure')) {
        const month = leaf.querySelector('figcaption').textContent.trim();
        const artwork = leaf.querySelector('a').getAttribute('href');
        entries.push({name: month, src: artwork, url: artwork, label: title + ' · ' + month});
      }
      return {anchor, image, caption, entries};
    });
    if (proofs.some(proof => proof.entries.length !== 13)) return;
    const controls = document.createElement('div');
    controls.className = 'proof-controls';
    controls.setAttribute('role', 'group');
    controls.setAttribute('aria-label', 'Comparar el mismo mes en las dos ediciones');
    const current = document.createElement('output');
    current.setAttribute('aria-live', 'polite');
    let index = 0;
    function show(step) {
      index = (index + step + 13) % 13;
      for (const {anchor, image, caption, entries} of proofs) {
        const entry = entries[index];
        anchor.href = entry.url;
        anchor.setAttribute('aria-label', 'Ampliar · ' + entry.label);
        image.src = entry.src;
        image.alt = entry.label;
        caption.textContent = entry.label;
      }
      current.textContent = proofs[0].entries[index].name;
    }
    function arrow(visual, label, step) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = visual;
      button.setAttribute('aria-label', label);
      button.title = label;
      button.addEventListener('click', () => show(step));
      return button;
    }
    controls.append(arrow('←', 'Ver el mes anterior en ambas ediciones', -1), current,
      arrow('→', 'Ver el mes siguiente en ambas ediciones', 1));
    board.after(controls);
    show(0);
  }

  function installColophon() {
    const close = document.querySelector('.closing');
    const text = close?.querySelectorAll(':scope > svg g:nth-child(2) text');
    if (text?.length !== 4 || close.querySelector('.colophon')) return;
    const colophon = document.createElement('div');
    colophon.className = 'colophon';
    for (const [index, tag] of ['h2', 'h3', 'p', 'small'].entries()) {
      const element = document.createElement(tag);
      element.textContent = Array.from(text[index].querySelectorAll('tspan'), span => span.textContent).join(' ').trim();
      colophon.append(element);
    }
    close.append(colophon);
    close.classList.add('has-colophon');
  }

  function initialize() {
    installOilSampler();
    installCalendarProofs();
    installColophon();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialize, {once: true});
  else initialize();
})();
