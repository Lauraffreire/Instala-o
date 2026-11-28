/* Eventos e arranque. Carregar depois dos ficheiros em js/. */
'use strict';

function hint(text) {
  $('#instruction').textContent = text;
}

$('#shelf').addEventListener('scroll', updateShelfArrows, { passive: true });
window.addEventListener('resize', updateShelfArrows);
$('#shelf-left').onclick = () => slideShelf(-1);
$('#shelf-right').onclick = () => slideShelf(1);

$('#return-shelf').onclick = returnToShelf;
$('#previous').onclick = () => turn(-1);
$('#next').onclick = () => turn(1);
document.querySelectorAll('dialog .close').forEach(button => button.onclick = closePhoto);
$('#photo-view').addEventListener('cancel', event => event.preventDefault());
// Com os gestos ativos, os cliques da instalação são programáticos.
document.addEventListener('click', event => {
  if (cameraRunning && event.isTrusted) {
    event.preventDefault();
    event.stopImmediatePropagation();
  }
}, true);
$('#installation').addEventListener('click', event => {
  if (cameraRunning) return;
  const spine = event.target.closest('[data-book]');
  const photo = event.target.closest('[data-photo]');
  if (spine) openBook(spine.dataset.book);
  if (photo) showPhoto(photo.dataset.photo, false, photo.getAttribute('alt') || 'Fotografia');
});
document.addEventListener('keydown', event => {
  if (!cameraRunning || event.key === 'Tab') return;
  if (['Enter', ' ', 'Escape', 'ArrowLeft', 'ArrowRight'].includes(event.key)) {
    event.preventDefault();
    event.stopImmediatePropagation();
  }
}, true);
window.addEventListener('pagehide', stopCamera);
window.addEventListener('pageshow', () => {
  if (!cameraRunning && !cameraStarting) startCamera();
});
loadBooks();
startCamera();
