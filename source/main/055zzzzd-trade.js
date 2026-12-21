/* TRADE16: the trade and sharing screens (HH.trade16), from the design Jessie sent on 21 Dec (Codex's proposed UI:
   "Castilian trade" and "Keilan sharing"; docs/reference/trade-ui-codex.png).
   What: when Lisuna carries a kill to a buyer or home, a panel opens over the world:
   - Castilian trade (their landing, Diego): YOUR OFFER, wild goat meat ×N (‹ › to choose how many bundles);
     THEIR OFFER, coin or goods; "¿Cuánto?" A make offer · X counteroffer · B leave. He haggles; push him too far and he
     waves her off, and that kill will not sell to him.
   - Trade at Dara's hearth: the same, in Keilan terms. Dara does not haggle ("That is what it is worth").
   - Keilan sharing (her own door): BRING TO THE HEARTH ×N; SHARED BY RALENA & WILLA, food for the hearths, no payment,
     or ask for supplies (the hunter may ask when she is in need: horaa, debt). A give to hearth · X ask · B leave.
   Why: Jessie, 21 Dec: selling "Both"; "these people are not animalistic, they had a whole system"; the Castilian deals
   "would be interesting". A sale counts against her whoever buys (UNRAVEL16); sharing is their own system and does not.
   Research: [S] the maravedí was Castile's money of account in the 1490s; [S] demand sharing (Hadza, Ache) and the
   apañada (docs/plans/LISUNA-UNRAVELING.md section 2). [G] the prices, the bundles, the haggling odds.
   Shown in: the panel (gameplay and look), Diego at the landing (055zzzy draws him), the lines in Castilian with their
   English, her thoughts after, and the supper (UNRAVEL16).
   Frame rules: the DOM is rebuilt only when the panel's state changes; input is read on the hunt's tick, nothing
   allocated per frame. Saves: prep16.coin16, prep16.horaa16 (optional). Owner claudeA. */
HH.trade16 = (() => {
  const PORTIONS = { goat: 4, kid: 2, meat: 4 };          // [G] a guanil cut into four bundles; a kid into two
  const NAME = { goat: 'Wild goat meat', kid: 'Kid meat', meat: 'Goat meat' };
  const BASE = 3;                                          // [G] maravedís a bundle, his first offer
  const KINDS = {
    castilian: { title: 'Castilian trade', left: 'Your offer', right: 'Their offer', rows: ['coin', 'goods'],
      keys: [['A', 'Make offer'], ['X', 'Counteroffer'], ['B', 'Leave']] },
    dara: { title: 'Trade at Dara’s hearth', left: 'Your offer', right: 'Dara offers', rows: ['goods'],
      keys: [['A', 'Make offer'], ['X', 'Ask for more'], ['B', 'Leave']] },
    hearth: { title: 'Keilan sharing', left: 'Bring to the hearth', right: 'Shared by Ralena & Willa', rows: ['give', 'ask'],
      keys: [['A', 'Give to hearth'], ['X', 'Ask for supplies'], ['B', 'Leave']] }
  };
  const S16 = { on: false, kind: '', k: null, n: 1, max: 1, row: 0, price: BASE, asks: 0, say: '', cb: null, prev: 0, dirty: true };
  const BTN = { A: 1, B: 2, X: 4, L: 8, R: 16, U: 32, D: 64 };
  let el = null;

  function show(kind, k, cb) {
    const max = PORTIONS[k.kind] ? PORTIONS[k.kind] - (k.soldN || 0) : 1;
    Object.assign(S16, { on: true, kind, k, n: max, max, row: 0, price: BASE, asks: 0, cb, prev: -1, dirty: true,
      say: kind === 'castilian' ? '¿Cuánto? <i>[How much?]</i>' : kind === 'dara' ? '“What do you want for it, Lisuna?”' : '' });
    draw();
  }
  function close(res) { S16.on = false; if (el) el.style.display = 'none'; document.body.classList.remove('trade16on'); const cb = S16.cb; S16.cb = null; try { cb?.(res) } catch (err) { console.warn('trade16', err) } }
  function offer() {   // what they give for n bundles
    const n = S16.n;
    if (S16.kind === 'castilian') return S16.row === 0 ? { pay: 'coin', coin: n * S16.price, text: n * S16.price + ' maravedís' } :
      n >= 2 ? { pay: 'goods', item: 'knife', text: 'A small knife' + (S16.price > BASE ? ' and ' + (S16.price - BASE) * n + ' maravedís' : ''), coin: S16.price > BASE ? (S16.price - BASE) * n : 0 } :
        { pay: 'goods', item: '', text: 'Nothing for one bundle', coin: 0 };
    if (S16.kind === 'dara') return { pay: 'goods', item: 'cord', text: 'A coil of her good cord', coin: 0 };
    return null;
  }
  // Input, read on the hunt's tick: b is the pad's buttons, held the keys down.
  function input(dt, b, held) {
    if (!S16.on) return false;
    const m = (b[0] || held.has('Enter') || held.has('Space') ? BTN.A : 0) | (b[1] || held.has('Escape') || held.has('Backspace') ? BTN.B : 0) |
      (b[2] || held.has('KeyR') ? BTN.X : 0) | (b[14] || held.has('ArrowLeft') ? BTN.L : 0) | (b[15] || held.has('ArrowRight') ? BTN.R : 0) |
      (b[12] || held.has('ArrowUp') ? BTN.U : 0) | (b[13] || held.has('ArrowDown') ? BTN.D : 0);
    if (S16.prev < 0) { S16.prev = m; return true }          // the press that opened it does not count
    const hit = m & ~S16.prev; S16.prev = m; if (!hit) return true;
    const rows = KINDS[S16.kind].rows.length;
    if (hit & BTN.L) { S16.n = Math.max(1, S16.n - 1); S16.dirty = true }
    if (hit & BTN.R) { S16.n = Math.min(S16.max, S16.n + 1); S16.dirty = true }
    if (hit & BTN.U) { S16.row = (S16.row + rows - 1) % rows; S16.dirty = true }
    if (hit & BTN.D) { S16.row = (S16.row + 1) % rows; S16.dirty = true }
    if (hit & BTN.B) { close({ act: 'leave' }); return true }
    if (S16.kind === 'hearth') {
      if (hit & BTN.A) { close({ act: 'give', n: S16.n }); return true }
      if (hit & BTN.X) { close({ act: 'ask', n: S16.n }); return true }
    } else {
      if (hit & BTN.A) { const o = offer(); if (o.pay === 'goods' && !o.item) { S16.say = '“¿Por uno? No.” <i>[For one? No.]</i>'; S16.dirty = true } else { close({ act: 'deal', n: S16.n, ...o }); return true } }
      if (hit & BTN.X) counter();
    }
    if (S16.dirty) draw();
    return true;
  }
  // Haggling. [G] He gives a little once, maybe twice; a third push and he is done with her.
  function counter() {
    S16.dirty = true;
    if (S16.kind === 'dara') { S16.say = '“That is what it is worth, Lisuna. We are not Castilians.”'; return }
    S16.asks++;
    if (S16.asks === 1 && Math.random() < .75) { S16.price++; S16.say = '“Bueno, bueno. Uno más.” <i>[All right, all right. One more.]</i>'; return }
    if (S16.asks <= 2 && Math.random() < .4) { S16.price++; S16.say = '“¡Ladrona!” <i>[Thief!]</i> He laughs, and gives it.'; return }
    if (S16.asks <= 2) { S16.say = '“Así está bien, o nada.” <i>[That or nothing.]</i>'; return }
    close({ act: 'refused' });
  }

  // ---------- the panel, after the design ----------
  const CSS = `#trade16{position:fixed;inset:0;pointer-events:none;user-select:none;z-index:61;color:#efe4cf;font-family:Georgia,serif;display:none}
  body.trade16on #lisunaTalk{opacity:0!important}
  #trade16 .t{position:absolute;left:0;right:0;top:15%;text-align:center;font-size:clamp(22px,3.2vw,40px);letter-spacing:.12em;text-transform:uppercase;text-shadow:0 2px 12px #000}
  #trade16 .t:before,#trade16 .t:after{content:'';display:inline-block;width:clamp(30px,7vw,90px);height:1px;background:#c9b48f;vertical-align:middle;margin:0 .7em;opacity:.7}
  #trade16 .box{position:absolute;bottom:17%;width:min(29vw,330px);background:rgba(22,16,12,.78);border:1px solid rgba(201,180,143,.55);border-radius:8px;padding:.7em 1em;box-shadow:0 6px 24px rgba(0,0,0,.5)}
  #trade16 .l{left:3%} #trade16 .r{right:3%}
  #trade16 h3{margin:0 0 .5em;font:normal clamp(13px,1.5vw,18px) Georgia,serif;letter-spacing:.1em;text-transform:uppercase;border-bottom:1px solid rgba(201,180,143,.4);padding-bottom:.4em}
  #trade16 .row{display:flex;align-items:center;gap:.7em;padding:.4em .3em;font-size:clamp(13px,1.4vw,17px);border-radius:4px;opacity:.6}
  #trade16 .row.on{opacity:1;background:rgba(201,180,143,.14)}
  #trade16 .row small{display:block;opacity:.75;font-size:.85em}
  #trade16 .ic{width:2.2em;height:1.6em;border-radius:40%;background:linear-gradient(135deg,#a8875a,#6d5434);box-shadow:inset 0 0 0 2px rgba(60,40,20,.5)}
  #trade16 .ic.coin{border-radius:50%;width:1.6em;background:radial-gradient(circle at 35% 35%,#e8cf8e,#8a6a2c)}
  #trade16 .ic.give{background:linear-gradient(135deg,#8c6b45,#4d3a24)}
  #trade16 .step{margin-left:auto;display:flex;align-items:center;gap:.5em}
  #trade16 .step b{border:1px solid rgba(201,180,143,.5);padding:0 .5em;border-radius:3px;font-weight:normal}
  #trade16 .say{position:absolute;left:0;right:0;bottom:13%;text-align:center;font-style:italic;font-size:clamp(14px,1.6vw,20px);text-shadow:0 2px 8px #000}
  #trade16 .say i{opacity:.75}
  #trade16 .keys{position:absolute;left:0;right:0;bottom:6%;text-align:center;font-size:clamp(13px,1.4vw,17px);text-shadow:0 2px 8px #000}
  #trade16 .keys span{margin:0 1em}
  #trade16 .k{display:inline-block;width:1.5em;height:1.5em;line-height:1.5em;border-radius:50%;text-align:center;font:bold .85em sans-serif;margin-right:.4em;border:1px solid rgba(255,255,255,.4)}
  #trade16 .kA{background:#3d6b2f}#trade16 .kX{background:#2f4f8a}#trade16 .kB{background:#8a2f2f}`;
  function draw() {
    S16.dirty = false;
    try {
      if (!el) {
        const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
        el = document.createElement('section'); el.id = 'trade16';   // not a div: body.lisuna16>div is hidden (055zzz6) document.body.appendChild(el);
      }
      if (!el.isConnected) document.body.appendChild(el);   // her act's scenes rebuild the page; come back after
      const K = KINDS[S16.kind], k = S16.k, o = offer();
      const left = '<div class="row on"><div class="ic"></div><div>' + (NAME[k.kind] || 'Meat') + ' ×' + S16.n +
        '</div><div class="step">‹ <b>' + S16.n + '</b> ›</div></div>';
      const row = (id, i) => {
        const on = i === S16.row ? ' on' : '';
        if (id === 'coin') return '<div class="row' + on + '"><div class="ic coin"></div><div>Coin<small>' + S16.n * S16.price + ' maravedís</small></div></div>';
        if (id === 'goods') return '<div class="row' + on + '"><div class="ic"></div><div>' + (S16.kind === 'dara' ? 'Cord' : 'Ask for goods') + '<small>' + (o && (i === S16.row || S16.kind === 'dara') ? o.text : 'A small knife') + '</small></div></div>';
        if (id === 'give') return '<div class="row on"><div class="ic give"></div><div>Food for the hearths<small>No payment</small></div></div>';
        return '<div class="row on"><div class="ic"></div><div>Ask for supplies<small>The hunter may ask</small></div></div>';
      };
      el.innerHTML = '<div class="t">' + K.title + '</div>' +
        '<div class="box l"><h3>' + K.left + '</h3>' + left + '</div>' +
        '<div class="box r"><h3>' + K.right + '</h3>' + K.rows.map(row).join('') + '</div>' +
        (S16.say ? '<div class="say">' + S16.say + '</div>' : '') +
        '<div class="keys">' + K.keys.map(([b, t]) => '<span><span class="k k' + b + '">' + b + '</span>' + t + '</span>').join('') + '</div>';
      el.style.display = 'block'; document.body.classList.add('trade16on');   // her own thoughts wait (#lisunaTalk, 055zzze)
    } catch (_) { }
  }
  return { show, input, close, PORTIONS, get open() { return S16.on }, trace: () => ({ on: S16.on, kind: S16.kind, n: S16.n, max: S16.max, row: S16.row, price: S16.price, asks: S16.asks, say: S16.say.replace(/<[^>]+>/g, ''), text: el && S16.on ? el.innerText : '' }) };
})();
