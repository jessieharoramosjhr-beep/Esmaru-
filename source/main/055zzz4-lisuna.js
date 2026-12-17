// The Second Knock plays only on a new Story, before the island resize/reload.
function lisunaOpening(begin) {
  if (document.getElementById('secondKnock')) return;
  const modal = document.createElement('dialog');
  modal.id = 'secondKnock';
  modal.setAttribute('aria-label', 'The Second Knock · Lisuna');
  modal.style.cssText = 'position:fixed;inset:0;margin:0;padding:0;border:0;width:100%;height:100%;max-width:none;max-height:none;background:black';
  modal.innerHTML = '<video playsinline style="width:100%;height:100%;object-fit:contain"></video><button class="btn" style="position:absolute;right:2%;top:3%;opacity:.75">Skip intro · B / Esc</button>';
  const film = modal.querySelector('video'), skip = modal.querySelector('button');
  document.body.appendChild(modal);
  modal.showModal();
  let done = false, timeout, skipping = false;
  function finish() {
    if (done) return;
    done = true;
    clearTimeout(timeout);
    window.removeEventListener('keydown', key, true);
    lisunaOpening.poll = null;
    film.pause();
    modal.close();
    modal.remove();
    begin();
  }
  function key(e) {
    e.stopImmediatePropagation();
    e.preventDefault();
    if (!e.repeat && (e.key === 'Escape' || e.key === 'Enter')) finish();
  }
  window.addEventListener('keydown', key, true);
  lisunaOpening.poll = function () {
    const g = padGet();
    if (!g) return skipping && finish();
    const buttons = g.buttons.map(b => b.pressed || b.value > .5);
    const back = buttons[1] && !PAD.prev[1];
    PAD.prev = buttons;
    if (back) skipping = true;
    if (skipping && !buttons[1]) finish();
  };
  skip.onclick = modal.oncancel = film.onerror = finish;
  function watchdog() {
    clearTimeout(timeout);
    if (!done) timeout = setTimeout(finish, 30000);
  }
  film.ontimeupdate = watchdog;
  function playChapter(name) {
    watchdog();
    film.src = './' + name + '-opening.mp4';
    film.play().catch(() => {
      if (done) return;
      film.muted = true;
      film.play().catch(finish);
    });
  }
  film.onended = () => {
    if (done) return;
    film.onended = finish;
    modal.setAttribute('aria-label', 'The Weight of a Name · Mateo and Don Álvaro');
    playChapter('alvaro');
  };
  playChapter('lisuna');
}
