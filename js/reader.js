/* Páginas dos livros, leitura, navegação e ampliação de fotografias. */
const photoProgress = new Map();
const photoMotionSamples = new Map();
let hasDevelopingPhotos = false;
let finishPageTurn = () => {};
let coverClosed = false;
const coverGestureHint = 'Move a mão da direita para a esquerda junto ao livro para abrir a capa.';

function updatePhotoReveal() {
  const progress = photoProgress.get(spreadIndex) || 0;
  $('#spread').style.setProperty('--photo-reveal', progress);
  $('#photo-view').style.setProperty('--photo-reveal', progress);
}

function trackPhotoMotion(source, points, now) {
  if (!currentBook || !hasDevelopingPhotos || photoProgress.get(spreadIndex) === 1) return;
  const previous = photoMotionSamples.get(source);
  if (!points.length) {
    photoMotionSamples.delete(source);
    return;
  }
  photoMotionSamples.set(source, {points, now});
  if (!previous || now <= previous.now || now - previous.now > (source === 'hand' ? 350 : 850)) return;
  const shifts = points.map((point, index) => point && previous.points[index] &&
    distance(point, previous.points[index])).filter(shift => typeof shift === 'number');
  if (!shifts.length) return;
  const movement = shifts.reduce((sum, shift) => sum + shift, 0) / shifts.length;
  if (movement < (source === 'hand' ? .009 : .014) || movement > .24) return;
  const progress = Math.min(1, (photoProgress.get(spreadIndex) || 0) + Math.min(movement, .09) / .65);
  photoProgress.set(spreadIndex, progress);
  updatePhotoReveal();
}

function bookPages(book) {
  const pages = [];
  if (Array.isArray(book.pages) && book.pages.length) pages.push(...book.pages.map(design => ({
    design
  })));
  else if (book.design) pages.push({
    design: book.design
  });
  for (const [index, memory] of (book.memories || []).entries()) {
    if ((book.pages || []).some(page => page.sourceMemoryId === (memory.id || 'legacy-memory-' + index))) continue;
    pages.push(memory.design ? {
    design: memory.design
  } : {
    title: memory.title,
    text: memory.text,
    author: memory.author,
    photo: photoSource(memory.media) ? memory.media : null
  });
  }
  if (!pages.length) pages.push({
    title: 'Uma história por começar',
    text: 'As primeiras memórias vão dar vida a estas páginas.'
  });
  return pages;
}

function openBook(id) {
  const book = books.find(item => item.id === id);
  if (!book) return;
  const spineBounds = [...$('#shelf').querySelectorAll('[data-book]')]
    .find(node => node.dataset.book === id)?.getBoundingClientRect();
  currentBook = book;
  updateShelfArrows();
  readingPages = bookPages(book);
  spreadIndex = 0;
  photoProgress.clear();
  lastPresence = performance.now();
  document.body.classList.add('reading');
  $('#shelf').inert = true;
  $('#reader').hidden = false;
  $('#book-name').textContent = book.name;
  $('#book-code').textContent = 'Código · ' + (book.code || 'POY-' + book.id.slice(0, 8).toUpperCase());
  coverClosed = true;
  $('#spread').hidden = true;
  $('#cover-preview').hidden = false;
  renderCover();
  const cover = $('#cover-preview');
  if (spineBounds?.width && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    const bounds = coverSlotBounds();
    const x = spineBounds.left + spineBounds.width / 2 - bounds.left - bounds.width / 2;
    const y = spineBounds.top + spineBounds.height / 2 - bounds.top - bounds.height / 2;
    const scale = Math.min(1, spineBounds.height / Math.max(1, bounds.height));
    cover.firstElementChild.animate([
      {transform: `translate(${x}px, ${y}px) perspective(1200px) rotateY(78deg) scale(${scale})`},
      {transform: 'translate(0, 0) perspective(1200px) rotateY(0deg) scale(1)'}
    ], {duration: 660, easing: 'cubic-bezier(.22,.7,.25,1)'});
  }
  resetNavigation();
  hint(coverGestureHint);
  $('#return-shelf').focus({
    preventScroll: true
  });
}

function renderCover() {
  $('#cover-preview').innerHTML = currentBook.coverDesign ? designHTML(currentBook.coverDesign) :
    '<div class="sheet plain-cover" style="background-color:' + color(currentBook.spine?.background || currentBook.color) +
    '"><div class="page-prose"><h3>' + escapeText(currentBook.name) + '</h3></div></div>';
}

function coverSlotBounds() {
  const bounds = $('#cover-preview').getBoundingClientRect();
  return {left: bounds.left + bounds.width / 2, right: bounds.right,
    top: bounds.top, bottom: bounds.bottom, width: bounds.width / 2, height: bounds.height};
}

function openCover() {
  if (!currentBook || !coverClosed) return;
  const preview = $('#cover-preview');
  const front = matchMedia('(prefers-reduced-motion: no-preference)').matches && preview.firstElementChild?.cloneNode(true);
  preview.getAnimations({subtree: true}).forEach(animation => animation.cancel());
  coverClosed = false;
  preview.hidden = true;
  $('#spread').hidden = false;
  renderSpread();
  if (front) {
    const spread = $('#spread');
    const firstPage = spread.firstElementChild;
    const back = firstPage.cloneNode(true);
    const style = getComputedStyle(firstPage);
    back.style.boxShadow = style.boxShadow;
    back.style.borderLeft = style.borderLeft;
    firstPage.style.visibility = 'hidden';
    spread.classList.add('opening-cover');
    animateReaderLeaf(front, back, 1, () => {
      firstPage.style.removeProperty('visibility');
      spread.classList.remove('opening-cover');
    });
  }
  resetNavigation();
  hint('Dentro do livro, mão aberta: margem direita → centro avança; margem esquerda → centro recua.');
}

function returnToShelf() {
  finishPageTurn();
  closePhoto();
  currentBook = null;
  coverClosed = false;
  $('#cover-preview').getAnimations({subtree: true}).forEach(animation => animation.cancel());
  updateShelfArrows();
  readingPages = [];
  hasDevelopingPhotos = false;
  photoProgress.clear();
  photoMotionSamples.clear();
  resetNavigation();
  fistStart = null;
  document.body.classList.remove('reading');
  $('#reader').hidden = true;
  $('#shelf').inert = false;
  hint('Percorre a estante com a mão. Fecha os dedos e puxa para abrir.');
  const button = [...$('#shelf').querySelectorAll('[data-book]')].find(node => node.dataset.book ===
    selectedId);
  button?.focus({
    preventScroll: true
  });
}

function designHTML(design) {
  const patterns = ['lines', 'grid', 'dots', 'stripes'],
    pattern = patterns.includes(design?.pattern) ? design.pattern : '';
  return '<div class="sheet pattern-' + pattern + '" style="background-color:' + color(design?.background) +
    '">' + (design?.elements || []).map(item => {
      if (!['text', 'rectangle', 'ellipse', 'postit', 'sticker', 'tape', 'clip', 'photo', 'stroke']
        .includes(item.type)) return '';
      const style = (window.PoyObjects?.style(item) || '') + 'left:' + number(item.x, 0, 600) / 6 + '%;top:' + number(item.y, 0, 840) / 8.4 +
        '%;width:' + number(item.width, 1, 600, 180) / 6 + '%;height:' + number(item.height, 1, 840, 180) /
        8.4 + '%;transform:rotate(' + number(item.rotation, -180, 180) + 'deg);font-size:' + number(item
          .fontSize, 1, 160, 24) / 6 + 'cqw;font-family:' + ({
          sans: 'Arial',
          serif: 'Georgia',
          mono: 'monospace'
        } [item.font] || 'Arial') + ';text-align:' + (['left', 'center', 'right'].includes(item.align) ?
          item.align : 'left') + ';font-weight:' + (item.bold ? 700 : 400) + ';color:' + color(item.color) +
        ';background:' + (item.type === 'text' || ['clip', 'sticker', 'stroke', 'photo'].includes(item
          .type) ? 'transparent' : color(item.color)) + ';border-radius:' + (item.type === 'ellipse' ?
          '50%' : '0') + ';';
      let content = escapeText(item.text || '');
      if (item.type === 'photo') {
        if (!photoSource(item.src)) return '';
        const x = number(item.cropX, 0, 100, 50),
          y = number(item.cropY, 0, 100, 50);
        return '<button class="element photo' + (item.readingPortrait === true ? ' developing-photo' : '') +
          '" data-photo="' + escapeText(item.src) +
          '" aria-label="Ampliar ' + escapeText(item.text || 'fotografia') + '" style="' + style +
          '"><img alt="' + escapeText(item.text || 'Fotografia') + '" src="' + escapeText(item.src) +
          '" style="object-position:' + x + '% ' + y + '%;transform:scale(' + number(item.zoom, 100, 300,
            100) / 100 + ');transform-origin:' + x + '% ' + y + '%"></button>';
      }
      if (!window.PoyObjects?.find(item.objectStyle) && (item.type === 'sticker' || item.type === 'clip')) content = '<span class="symbol">' + (item
        .type === 'clip' ? '📎' : content || '🌸') + '</span>';
      if (item.type === 'stroke') content = '<svg viewBox="0 0 ' + number(item.width, 1, 600, 600) + ' ' +
        number(item.height, 1, 840, 840) +
        '" width="100%" height="100%" preserveAspectRatio="none"><path d="' + escapeText(item.path) +
        '" fill="none" stroke="' + color(item.color) + '" stroke-width="' + number(item.strokeWidth, 1, 80,
          6) + '" stroke-linecap="round" stroke-linejoin="round" opacity="' + (item.brush === 'marker' ?
          .3 : item.brush === 'pencil' ? .65 : 1) + '"/></svg>';
      return '<div class="element ' + item.type + (item.templateLine ? ' template-line' : '') +
        '" style="' + style + '">' + content + '</div>';
    }).join('') + '</div>';
}

function pageHTML(page) {
  if (!page) return '<div class="sheet" aria-label="Página em branco"></div>';
  if (page.design) return designHTML(page.design);
  return '<div class="sheet"><div class="page-prose"><h3>' + escapeText(page.title) + '</h3>' + (
      page.photo ? '<img data-photo="' + escapeText(page.photo) +
      '" tabindex="0" role="button" aria-label="Ampliar fotografia" src="' + escapeText(page.photo) +
      '" alt="' + escapeText(page.title) + '">' : '') + '<p>' + escapeText(page.text) + '</p>' + (page
      .author ? '<small>Partilhada por ' + escapeText(page.author) + '</small>' : '') + '</div></div>';
}

function renderSpread(direction = 0) {
  finishPageTurn();
  const start = spreadIndex * 2,
    spread = $('#spread');
  const motion = direction && matchMedia('(prefers-reduced-motion: no-preference)').matches;
  const stationaryIndex = direction > 0 ? 0 : 1;
  const stationary = motion && spread.children[stationaryIndex];
  const front = motion && spread.children[direction > 0 ? 1 : 0]?.cloneNode(true);
  if (stationary) stationary.style.setProperty('--photo-reveal', spread.style.getPropertyValue('--photo-reveal'));
  if (front) front.style.setProperty('--photo-reveal', spread.style.getPropertyValue('--photo-reveal'));
  spread.innerHTML = pageHTML(readingPages[start]) + pageHTML(readingPages[start + 1]);
  hasDevelopingPhotos = Boolean(spread.querySelector('.developing-photo'));
  photoMotionSamples.clear();
  updatePhotoReveal();
  if (front) {
    const landing = spread.children[stationaryIndex];
    const back = landing.cloneNode(true);
    if (stationary) landing.replaceWith(stationary);
    animateReaderLeaf(front, back, direction, () => {
      if (stationary) stationary.replaceWith(landing);
    });
  }
  $('#previous').disabled = spreadIndex === 0;
  $('#next').disabled = start + 2 >= readingPages.length;
  $('#page-status').textContent = (start + 1) + '–' + Math.min(start + 2, readingPages.length) + ' / ' +
    readingPages.length;

}

function animateReaderLeaf(front, back, direction, onFinish) {
  const leaf = document.createElement('div');
  leaf.className = 'reader-leaf' + (direction < 0 ? ' reader-leaf-backward' : '');
  leaf.setAttribute('aria-hidden', 'true');
  leaf.inert = true;
  leaf.append(front, back);
  $('#spread').append(leaf);
  const settle = finishPageTurn = () => {
    onFinish();
    leaf.remove();
    finishPageTurn = () => {};
  };
  leaf.onanimationend = event => {
    if (event.target === leaf) settle();
  };
}

function turn(direction) {
  if (!currentBook || coverClosed || $('#photo-view').open) return;
  const next = spreadIndex + direction;
  if (next < 0 || next * 2 >= readingPages.length) return;
  spreadIndex = next;
  renderSpread(direction);
}

function showPhoto(src, fromGesture = false, alt = 'Fotografia', developing = false) {
  if (!photoSource(src)) return;
  const dialog = $('#photo-view');
  dialog.querySelector('img').src = src;
  dialog.querySelector('img').alt = alt || 'Fotografia';
  dialog.classList.toggle('developing-photo', developing);
  gesturePhoto = fromGesture;
  if (!dialog.open) dialog.showModal();
}

function closePhoto() {
  const dialog = $('#photo-view');
  if (dialog.open) dialog.close();
  dialog.querySelector('img').style.transform = '';
  gesturePhoto = false;
  zoomStart = 0;
}
