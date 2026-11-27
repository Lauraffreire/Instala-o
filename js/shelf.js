/* Apresentação, seleção e deslocamento da estante. */
const BOOKS_PER_SHELF = 6;
let shelfStart = 0;
let finishShelfSlide = null;

function lastShelfStart() {
  return Math.max(0, books.length - BOOKS_PER_SHELF);
}

function renderShelf() {
  finishShelfSlide?.();
  shelfStart = Math.min(shelfStart, lastShelfStart());
  const visibleBooks = books.slice(shelfStart, shelfStart + BOOKS_PER_SHELF);
  if (!visibleBooks.some(book => book.id === selectedId)) selectedId = null;
  $('#shelf').innerHTML = visibleBooks.map((book, index) => {
    const spine = book.spine || {};
    const preset = spine.format ? PoyObjects.spinePreset(spine.format) : null;
    const radius = spine.corners === 'rounded' ? '32% / 9%' :
      spine.corners === 'straight' ? '0' : preset?.radius || '0';
    const format = preset?.id || spine.format;
    const background = spine.background || preset?.background || book.color || '#909653';
    const patternColor = spine.patternColor || preset?.patternColor || '#ffffff';
    const textColor = spine.color || (preset ? PoyObjects.spineTextColor(preset) : '');
    const title = typeof spine.title === 'string' ? spine.title : book.name;
    const fontSize = Number(spine.fontSize ?? NaN);
    const textStyle = (textColor ? 'color:' + color(textColor) + ';' : '') +
      (Number.isFinite(fontSize) && fontSize >= 0 ? '--spine-font-size:' + fontSize + 'px;' : '') +
      (spine.direction === 'up' ? 'transform:rotate(180deg);' : '');
    const pattern = ['lines', 'grid', 'dots', 'stripes'].includes(spine.pattern) ? spine.pattern : 'none';
    const bookIndex = shelfStart + index;
    const shelfStyle = !spine.format && !spine.background ? ' data-shelf-style="' + (bookIndex % 6) + '"' : '';
    const leaning = bookIndex % 3 === 1 && index + 1 < visibleBooks.length;
    return '<button class="spine spine-preset spine-pattern-' + pattern +
      (leaning ? ' spine-leaning' : '') + (selectedId === book.id ? ' selected' : '') +
      '" data-book="' + escapeText(book.id) + '"' + shelfStyle + ' style="--cover:' + color(background) +
      ';--spine-pattern-color:' + color(patternColor) + ';--spine-radius:' + radius +
      '" aria-label="Abrir o livro de ' +
      escapeText(book.name) + '"><i class="spine-art" aria-hidden="true" style="' + PoyObjects.spineArt(format, patternColor) + '"></i><span style="' + textStyle + '">' + escapeText(title) + '</span></button>';
  }).join('');
  updateShelfArrows();
}

function updateShelfArrows() {
  $('#shelf-left').hidden = Boolean(currentBook) || shelfStart === 0;
  $('#shelf-right').hidden = Boolean(currentBook) || shelfStart >= lastShelfStart();
}
function slideShelf(direction) {
  const next = shelfStart + direction;
  if (currentBook || next < 0 || next > lastShelfStart()) return;
  const shelf = $('#shelf');
  finishShelfSlide?.();
  const outgoing = direction > 0 ? shelf.firstElementChild : shelf.lastElementChild;
  const motion = outgoing && matchMedia('(prefers-reduced-motion: no-preference)').matches;
  const distance = motion ?
    parseFloat(getComputedStyle(outgoing).width) + parseFloat(getComputedStyle(shelf).columnGap) : 0;
  const left = motion ? outgoing.offsetLeft : 0;
  const top = motion ? outgoing.offsetTop : 0;
  shelfStart = next;
  resetNavigation();
  renderShelf();
  if (!motion || !distance) return;
  const offset = direction * distance;
  const timing = {id: 'shelf-slide', duration: 320, easing: 'cubic-bezier(.25,.65,.3,1)'};
  const animations = [...shelf.children].map(book => book.animate(
    [{translate: offset + 'px 0'}, {translate: '0 0'}], timing));
  outgoing.removeAttribute('data-book');
  outgoing.setAttribute('aria-hidden', 'true');
  outgoing.inert = true;
  outgoing.classList.remove('selected');
  outgoing.style.position = 'absolute';
  outgoing.style.left = left + 'px';
  outgoing.style.top = top + 'px';
  shelf.append(outgoing);
  const exit = outgoing.animate([{translate: '0 0'}, {translate: -offset + 'px 0'}], timing);
  animations.push(exit);
  const finish = finishShelfSlide = () => {
    exit.onfinish = null;
    outgoing.remove();
    animations.forEach(animation => animation.cancel());
    finishShelfSlide = null;
  };
  exit.onfinish = finish;
}

function shelfEdgeDirection(x, y) {
  if (finishShelfSlide) return 0;
  const shelf = $('#shelf');
  const edges = [
    [shelfStart > 0 && shelf.firstElementChild, -1],
    [shelfStart < lastShelfStart() && shelf.lastElementChild, 1]
  ];
  for (const [book, direction] of edges) {
    if (!book) continue;
    const bounds = book.getBoundingClientRect();
    const padding = Math.min(16, bounds.width * .12);
    if (x >= bounds.left - padding && x <= bounds.right + padding &&
        y >= bounds.top - padding && y <= bounds.bottom + padding) return direction;
  }
  return 0;
}

function shelfBookAt(screenX) {
  const bounds = $('#shelf').getBoundingClientRect();
  if (screenX < bounds.left || screenX > bounds.right) return null;
  return [...$('#shelf').querySelectorAll('[data-book]')].find(button => {
    const rect = button.getBoundingClientRect();
    return screenX >= rect.left && screenX <= rect.right;
  });
}

function selectBook(id) {
  selectedId = id;
  $('#shelf').querySelectorAll('[data-book]').forEach(button => button.classList.toggle('selected', button
    .dataset.book === id));
}
