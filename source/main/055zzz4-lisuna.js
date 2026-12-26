/* =====================================================================================================================
   055zzz4 LISUNA16 opening: a new Story starts with Lisuna (Jessie, 17 Dec: "she's a main character and the story will
   start off with her"). Built by Codex on gameplay/first-light-landing; headers and test hooks added in the merge.
   What: "The Second Knock" film (game/lisuna-opening.mp4), then campaign setup, her night on the island and Mateo's
   "Weight of a Name" film (game/alvaro-opening.mp4). A, B, Escape or a tap skips a film, and only the film: every way out of
   the first one leads to her night. (Jessie, 23 Dec 2026: "when I start the game, it starts as Mateo again ... we literally
   have the whole first 3 days as Lisuna". "Skip intro" used to drop her whole act and land as Mateo.) A pending save re-
   enters the opening. If the film cannot play (no codec, error) the chapter starts anyway (onerror -> next), and a 30 s watchdog
   moves on if it stalls.
   Research and design: docs/LISUNA-OPENING.md, docs/LISUNA-FIRST-NIGHT.md, docs/THE-WEIGHT-OF-A-NAME.md, docs/LISUNA.md.
   ===================================================================================================================== */
// A new Story starts with Lisuna. A pending checkpoint resumes on the island.
// tools/lisuna/alvaro.js has nineteen six-second beats. Start on the ship
// Lisuna saw. The remaining beats play in order as the landing advances.
const MATEO_REELS16=[[90,114],[0,24],[24,48],[48,72],[72,90]];
// later: one of Lisuna's days or nights inside Mateo's story (HH.whoWakes16, 055zzzzo): no film before or after.
function lisunaOpening(begin, island=false, memory=null, later=false) {
  if (document.getElementById('secondKnock')) return;
  if(!island&&memory===null){
    HH.firstNight.stage(null);
    // The heir's questions leave their answers behind until that game starts. Someone who answered them, went back and chose the
    // Story got the heir's start on top of it: no landing, no Lisuna, Mateo in the village (052 asks HR3.start before begin()).
    try{HR3.start=null;localStorage.removeItem('hr3start')}catch(_){}
  }
  const modal = document.createElement('dialog');
  modal.id = 'secondKnock';
  modal.setAttribute('aria-label', 'The Second Knock · Lisuna');
  modal.style.cssText = 'position:fixed;inset:0;margin:0;padding:0;border:0;width:100%;height:100%;max-width:none;max-height:none;background:black';
  modal.innerHTML = '<video playsinline style="width:100%;height:100%;object-fit:contain"></video><div style="position:absolute;right:2%;top:2%;z-index:2;display:flex;gap:6px"><button class="btn" style="color:#f4e6cc;background:rgba(14,12,16,.72);border:1px solid #ad927699">Skip film · A / B</button></div>';
  const film = modal.querySelector('video'), skip=modal.querySelector('button');
  document.body.appendChild(modal);
  modal.showModal();
  let done=false,timeout,skipping=false,chapter=null,first=memory===null,epoch=0,result=null,cut=null,localURL=null;
  function finish(){
    if(done)return;
    done=true;clearTimeout(timeout);
    window.removeEventListener('keydown',key,true);
    lisunaOpening.poll=null;
    film.ontimeupdate=film.onerror=film.onended=film.onloadedmetadata=film.onseeked=null;
    chapter?.exit();film.pause();
    if(localURL)URL.revokeObjectURL(localURL);
    modal.close();modal.remove();begin(result);
  }
  function start(){
    if(done||!first)return;
    // Mateo's own tests start at his landing. Nothing in the game sets this.
    if(!island){HH.firstNight.stage(window.__HH_TEST&&window.__asMateo16?null:{pending:true});finish();return}
    first=false;epoch++;clearTimeout(timeout);
    film.onended=film.onerror=film.ontimeupdate=null;
    film.pause();film.hidden=true;skip.parentElement.hidden=true;
    skip.parentElement.style.display='none';
    chapter=HH.firstNight.play(modal,outcome=>{
      chapter=null;result=outcome;
      if(later)finish();else playMemory(0);
    });
  }
  function playMemory(index){
    modal.setAttribute('aria-label','The Weight of a Name · Mateo and Don Álvaro');
    skip.parentElement.style.display='flex';skip.parentElement.hidden=false;
    skip.textContent='Skip memory · B / Esc';
    cut=MATEO_REELS16[index];
    playChapter('alvaro',finish);
  }
  // Skipping drops the film, never her chapter.
  function leave(){
    if(chapter)return;
    if(first)start();else finish();
  }
  function key(e){
    e.stopImmediatePropagation();e.preventDefault();
    if(chapter?.moving()){chapter.key(e);return}
    if(e.repeat)return;
    if(e.key==='Escape')leave();
    else if(e.code==='KeyC')chapter?.low();
    else if(e.key==='Enter'||e.key===' ')chapter?chapter.input(0):first?start():finish();
    else if(e.key==='ArrowUp'||e.key==='ArrowDown')chapter?.input(e.key==='ArrowUp'?-1:1);
  }
  window.addEventListener('keydown',key,true);
  lisunaOpening.poll=function(inputOnly=false){
    if(cut&&!film.seeking&&film.currentTime>=cut[1])return finish();
    const g=padGet(),buttons=g?g.buttons.map(b=>b.pressed||b.value>.5):[],prev=PAD.prev;
    PAD.prev=buttons;
    if(buttons[1]&&!prev[1]){if(chapter)chapter.low();else skipping=true;}
    if(skipping){if(!buttons[1])leave();return}
    if(chapter)chapter.frame(g,buttons,prev,inputOnly);
    else if(first&&buttons[0]&&!prev[0])start();
  };
  skip.onclick=leave;modal.oncancel=e=>{e.preventDefault();leave()};
  function playChapter(name,next){
    const id=++epoch;
    const live=()=>!done&&epoch===id;
    const watchdog=()=>{clearTimeout(timeout);if(live())timeout=setTimeout(next,30000)};
    film.onerror=film.onended=next;
    film.ontimeupdate=()=>{
      if(!live())return;
      if(cut&&!film.seeking&&film.currentTime>=cut[1])return next();
      watchdog();
    };
    function run(){
      if(!live())return;
      film.hidden=false;
      film.play().catch(()=>{
        if(!live())return;
        film.muted=true;film.play().catch(()=>{if(live())next()});
      });
    }
    // Hold black until the first frame of the requested beat. Never flash the
    // first childhood card before the ship, or continue into a later memory.
    if(cut){
      film.hidden=true;
      film.onloadedmetadata=function cue(){
        if(!live())return;
        film.onloadedmetadata=null;
        if(!cut[0])return run();
        film.onseeked=()=>{
          if(!live())return;
          film.onseeked=null;
          if(Math.abs(film.currentTime-cut[0])>.25){
            // A simple static host can return the whole file without byte
            // ranges and silently clamp a seek to zero. A local blob is
            // seekable. Release it on every exit, including a controller skip.
            if(localURL)return next();
            fetch('./alvaro-opening.mp4').then(r=>{
              if(!r.ok)throw Error('Unavailable film');
              return r.blob();
            }).then(blob=>{
              if(!live())return;
              localURL=URL.createObjectURL(blob);
              film.onloadedmetadata=cue;film.src=localURL;
            }).catch(()=>{if(live())next()});
            return;
          }
          run();
        };
        try{film.currentTime=cut[0]}catch(_){next()}
      };
    }
    watchdog();
    film.preservesPitch=true;
    film.defaultPlaybackRate=film.playbackRate=cut ? .8 : 1;
    film.dataset.story=name;film.preload='auto';film.src='./'+name+'-opening.mp4';
    if(!cut)run();
  }
  if(memory!==null)playMemory(memory);
  else if(island)start();else playChapter('lisuna',start);
}
