/* =====================================================================================================================
   055zzz4 LISUNA16 opening: a new Story starts with Lisuna (Jessie, 17 Dec: "she's a main character and the story will
   start off with her"). Built by Codex on gameplay/first-light-landing; headers and test hooks added in the merge.
   What: "The Second Knock" film (game/lisuna-opening.mp4), then campaign setup, her night on the island and Mateo's
   "Weight of a Name" film (game/alvaro-opening.mp4). B or Escape skips films. A pending save re-
   enters the opening. If the film cannot play (no codec, error) the chapter starts anyway (onerror -> next), and a 30 s watchdog
   moves on if it stalls.
   Research and design: docs/LISUNA-OPENING.md, docs/LISUNA-FIRST-NIGHT.md, docs/THE-WEIGHT-OF-A-NAME.md, docs/LISUNA.md.
   ===================================================================================================================== */
// A new Story starts with Lisuna. A pending checkpoint resumes on the island.
function lisunaOpening(begin, island=false) {
  if (document.getElementById('secondKnock')) return;
  if(!island)HH.firstNight.stage(null);
  const modal = document.createElement('dialog');
  modal.id = 'secondKnock';
  modal.setAttribute('aria-label', 'The Second Knock · Lisuna');
  modal.style.cssText = 'position:fixed;inset:0;margin:0;padding:0;border:0;width:100%;height:100%;max-width:none;max-height:none;background:black';
  modal.innerHTML = '<video playsinline style="width:100%;height:100%;object-fit:contain"></video><div style="position:absolute;right:2%;top:2%;z-index:2;display:flex;gap:6px"><button class="btn">Play Lisuna · A</button><button class="btn">Skip intro · B / Esc</button></div>';
  const film = modal.querySelector('video'), [play,skip]=modal.querySelectorAll('button');
  document.body.appendChild(modal);
  modal.showModal();
  let done=false,timeout,skipping=false,chapter=null,first=true,epoch=0,result=null;
  function finish(){
    if(done)return;
    done=true;clearTimeout(timeout);
    window.removeEventListener('keydown',key,true);
    lisunaOpening.poll=null;
    chapter?.exit();film.pause();modal.close();modal.remove();begin(result);
  }
  function start(){
    if(done||!first)return;
    if(!island){HH.firstNight.stage({pending:true});finish();return}
    first=false;epoch++;clearTimeout(timeout);
    film.onended=film.onerror=film.ontimeupdate=null;
    film.pause();film.hidden=true;play.parentElement.hidden=true;
    play.parentElement.style.display='none';
    chapter=HH.firstNight.play(modal,outcome=>{
      chapter=null;result=outcome;
      modal.setAttribute('aria-label','The Weight of a Name · Mateo and Don Álvaro');
      film.hidden=false;play.parentElement.style.display='flex';play.parentElement.hidden=false;
      play.style.display='none';playChapter('alvaro',finish);
    });
  }
  function key(e){
    e.stopImmediatePropagation();e.preventDefault();
    if(chapter?.moving()){chapter.key(e);return}
    if(e.repeat)return;
    if(e.key==='Escape'){if(!chapter)finish();}
    else if(e.code==='KeyC')chapter?.low();
    else if(e.key==='Enter'||e.key===' ')chapter?chapter.input(0):first?start():finish();
    else if(e.key==='ArrowUp'||e.key==='ArrowDown')chapter?.input(e.key==='ArrowUp'?-1:1);
  }
  window.addEventListener('keydown',key,true);
  lisunaOpening.poll=function(){
    const g=padGet(),buttons=g?g.buttons.map(b=>b.pressed||b.value>.5):[],prev=PAD.prev;
    PAD.prev=buttons;
    if(buttons[1]&&!prev[1]){if(chapter)chapter.low();else skipping=true;}
    if(skipping){if(!buttons[1])finish();return}
    if(chapter)chapter.frame(g,buttons,prev);
    else if(first&&buttons[0]&&!prev[0])start();
  };
  play.onclick=start;skip.onclick=finish;modal.oncancel=e=>{e.preventDefault();if(!chapter)finish()};
  function playChapter(name,next){
    const id=++epoch;
    const live=()=>!done&&epoch===id;
    const watchdog=()=>{clearTimeout(timeout);if(live())timeout=setTimeout(next,30000)};
    film.ontimeupdate=watchdog;film.onerror=film.onended=next;
    watchdog();film.src='./'+name+'-opening.mp4';
    film.preservesPitch=true;
    film.defaultPlaybackRate=film.playbackRate=name==='alvaro'?.8:1;
    film.play().catch(()=>{
      if(!live())return;
      film.muted=true;film.play().catch(()=>{if(live())next()});
    });
  }
  if(island)start();else playChapter('lisuna',start);
}
