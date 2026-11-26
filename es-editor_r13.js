(() => {
  'use strict';
  const modeButton = document.getElementById('copy-mode');
  if (!modeButton) return;

  // Keep the original gallery, navigation and video markup for portable copies.
  const source = '<!doctype html>\n' + document.documentElement.outerHTML;
  const status = document.getElementById('copy-status');
  const tools = document.getElementById('copy-tools');
  const exportButton = document.getElementById('copy-export');
  const doneButton = document.getElementById('copy-done');
  const fieldSelector = 'h1,h2,h3,h4,p,figcaption,.folio,.assetline,.inicio small,.typeproof b,.typeproof span,a';
  const dynamicSelector = '.filmname,.filmdetail,.sample-caption';
  const mediaSelector = 'svg,video,picture,img,button,output,script,[aria-hidden="true"]';
  const prefix = 'floccus-textos/' + location.pathname + '/' + (document.documentElement.dataset.copyVersion || 'r13') + '/';
  let editing = false;

  function mapFields(doc) {
    const fields = new Map();
    if (!doc.documentElement.hasAttribute('data-copy-layout')) {
      for (const section of doc.querySelectorAll('main section[id]')) {
        let number = 0;
        function mark(element) {
          if (element.matches(mediaSelector) || element.closest('[data-copy-key]')) return;
          if (!/[\p{L}\p{N}]/u.test(element.textContent)) return;
          const mixed = [...element.children].some(child => child.tagName !== 'BR');
          if (!mixed) {
            element.dataset.copyKey = section.id + '/' + (++number);
            return;
          }
          for (const child of [...element.childNodes]) {
            if (child.nodeType === Node.ELEMENT_NODE) {
              mark(child);
            } else if (child.nodeType === Node.TEXT_NODE && /[\p{L}\p{N}]/u.test(child.data)) {
              const run = doc.createElement('copy-run');
              child.replaceWith(run);
              run.append(child);
              mark(run);
            }
          }
        }
        for (const candidate of section.querySelectorAll(fieldSelector)) {
          // Keep printed artwork, simulated feed chrome and icon-only links intact.
          if (!candidate.closest('svg,button,output,.ig,.profilebox,.bw-feed-caption,.feedscroll')) mark(candidate);
        }
      }
      doc.documentElement.setAttribute('data-copy-layout', '1');
    }
    doc.querySelectorAll('[data-copy-key]').forEach(node => fields.set(node.dataset.copyKey, {node}));
    const cards = [...doc.querySelectorAll('.filmcard[data-name][data-detail]')];
    for (const card of cards) {
      const video = card.querySelector('video');
      const sourceName = video.querySelector('source')?.getAttribute('src') || video.getAttribute('src');
      for (const prop of ['name', 'detail']) {
        fields.set('video/' + sourceName + '/' + prop, {card, prop});
      }
    }
    for (const views of doc.querySelectorAll('.oilviews')) {
      const group = views.closest('.productgroup');
      for (const image of group.querySelectorAll('.productmain img,.oilviews img')) {
        const src = image.getAttribute('src');
        fields.set('oil/' + src, {group, image, src});
      }
    }
    return fields;
  }

  function setText(node, value) {
    node.replaceChildren();
    value.split('\n').forEach((line, index) => {
      if (index) node.append(node.ownerDocument.createElement('br'));
      node.append(line);
    });
  }

  function render(field, value, reflectActive = true) {
    if (field.node) {
      setText(field.node, value);
      return;
    }
    if (field.image) {
      const {group, image, src} = field;
      const caption = group.querySelector('.sample-caption');
      if (!caption) {
        image.alt = value;
        image.closest('a').setAttribute('aria-label', 'Ampliar · ' + value);
        return;
      }
      const thumb = [...group.querySelectorAll('.oilviews button img')].find(img => img.getAttribute('src') === src);
      if (!thumb) return;
      const button = thumb.closest('button');
      thumb.alt = value;
      button.title = value;
      button.setAttribute('aria-label', 'Mostrar · ' + value);
      if (button.getAttribute('aria-pressed') === 'true') {
        group.querySelector('.productmain img').alt = value;
        group.querySelector('.productmain a').setAttribute('aria-label','Ampliar · ' + value);
        if (reflectActive) caption.textContent = value;
      }
      return;
    }
    const {card, prop} = field;
    card.dataset[prop] = value;
    if (prop === 'name') {
      card.querySelector('video').setAttribute('aria-label', value || 'Vídeo de redes');
      card.querySelector('.pickfilm').setAttribute('aria-label', value ? 'Ver ' + value : 'Ver vídeo');
    }
    if (reflectActive && card.dataset.pos === '0') {
      const target = prop === 'name' ? '.filmname' : '.filmdetail';
      card.ownerDocument.querySelector(target).textContent = value;
    }
  }

  const fields = mapFields(document);
  const changes = new Map();
  const galleryKeys = new WeakMap();
  for (const [key, field] of fields) {
    if (field.card) {
      if (!galleryKeys.has(field.card)) galleryKeys.set(field.card, {});
      galleryKeys.get(field.card)[field.prop] = key;
    }
    try {
      const value = localStorage.getItem(prefix + key);
      if (value !== null) {
        changes.set(key, value);
        render(field, value);
      }
    } catch {
      // Private/file browsing can disable storage; the HTML download still works.
    }
  }

  function keyFor(node) {
    if (node.dataset.copyKey) return node.dataset.copyKey;
    if (node.matches('.sample-caption')) {
      const thumb = node.closest('.productgroup').querySelector('.oilviews [aria-pressed="true"] img');
      return thumb ? 'oil/' + thumb.getAttribute('src') : undefined;
    }
    const active = document.querySelector('.filmcard[data-pos="0"]');
    return galleryKeys.get(active)?.[node.matches('.filmname') ? 'name' : 'detail'];
  }
  function syncCaption(node) {
    const card = node.closest('figure');
    if (!card || !node.closest('figcaption')) return;
    const caption = card.querySelector('figcaption').textContent.trim();
    if (card.dataset.place === 'center') {
      const output = card.closest('section').querySelector('.shuffle25 output');
      if (output) output.textContent = caption;
    }
    if (card.hasAttribute('data-slot')) {
      const edition = card.closest('.monthly-edition');
      const active = card.dataset.slot === '0';
      card.querySelector('a')?.setAttribute('aria-label', (active ? 'Ampliar' : 'Centrar') + ' · ' + edition.dataset.edition + ' · ' + caption);
      if (active) {
        const cards = [...edition.querySelectorAll('.monthly-track figure')];
        edition.querySelector('output').textContent = caption + ' · ' + (cards.indexOf(card) + 1) + ' / ' + cards.length;
      }
    }
  }

  function setMode(on) {
    editing = on;
    const menu = modeButton.closest('nav');
    if (!menu.hidden) document.querySelector('.jump-toggle').click();
    document.documentElement.classList.toggle('editing-copy', on);
    modeButton.setAttribute('aria-pressed', String(on));
    tools.hidden = !on;
    for (const node of document.querySelectorAll('[data-copy-key],' + dynamicSelector)) {
      if (on) {
        node.setAttribute('contenteditable', 'plaintext-only');
      } else {
        node.removeAttribute('contenteditable');
      }
    }
    if (on) {
      status.textContent = 'Edición activa';
      doneButton.focus({preventScroll:true});
    } else {
      document.querySelector('.jump-toggle').focus({preventScroll:true});
    }
  }
  modeButton.addEventListener('click', () => setMode(!editing));
  doneButton.addEventListener('click', () => setMode(false));
  document.addEventListener('click', event => {
    const thumb = event.target.closest?.('.oilviews button')?.querySelector('img');
    if (!thumb) return;
    const key = 'oil/' + thumb.getAttribute('src');
    if (changes.has(key)) render(fields.get(key), changes.get(key));
  });

  function editedNode(event) {
    return editing && event.target.closest?.('[contenteditable="plaintext-only"]');
  }
  // The original deck handles arrows and swipes. Let the caret use these while writing.
  for (const type of ['keydown','pointerdown','touchstart','touchend','click']) {
    document.addEventListener(type, event => {
      const node = editedNode(event);
      if (!node) return;
      event.stopPropagation();
      if (type === 'click' && node.closest('a')) event.preventDefault();
    }, true);
  }
  document.addEventListener('input', event => {
    const node = editedNode(event);
    if (!node || event.isComposing) return;
    const key = keyFor(node);
    if (!key) return;
    // innerText applies CSS text-transform; read the actual editable DOM instead.
    const copy = node.cloneNode(true);
    copy.querySelectorAll('br').forEach(br => br.replaceWith('\n'));
    copy.querySelectorAll('div,p').forEach(block => {
      if (block.previousSibling) block.prepend('\n');
    });
    const value = copy.textContent.replace(/\r\n?/g, '\n');
    changes.set(key, value);
    const field = fields.get(key);
    if (!field.node) render(field, value, false);
    if (field.node) syncCaption(field.node);
    try {
      localStorage.setItem(prefix + key, value);
      status.textContent = 'Guardado aquí';
    } catch {
      status.textContent = 'Guarda una copia HTML';
    }
  });
  window.addEventListener('storage', event => {
    if (!event.key?.startsWith(prefix) || event.newValue === null) return;
    const key = event.key.slice(prefix.length);
    const field = fields.get(key);
    if (!field) return;
    let value = event.newValue;
    try { value = localStorage.getItem(event.key) ?? value; } catch { /* Storage may now be unavailable. */ }
    if (changes.get(key) === value) return;
    changes.set(key, value);
    render(field, value);
    if (field.node) syncCaption(field.node);
  });
  exportButton.addEventListener('click', () => {
    const doc = new DOMParser().parseFromString(source, 'text/html');
    const cleanFields = mapFields(doc);
    for (const [key, value] of changes) {
      render(cleanFields.get(key), value);
    }
    // A newly saved copy starts from its embedded text, including on the same computer.
    doc.documentElement.dataset.copyVersion = Array.from(crypto.getRandomValues(new Uint32Array(3))).join('-');
    const file = new Blob(['<!doctype html>\n', doc.documentElement.outerHTML], {type:'text/html;charset=utf-8'});
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.download = 'Floccus-ES-textos.html';
    link.href = url;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    status.textContent = 'Copia preparada';
  });
})();
