/* Original character score: Hesa's low call and Tavi's rising answer.
   Fictional themes, not a reconstruction of historical Canary Island music.
   Uses the game's existing modeled instruments and shared music/mute/duck bus. */
(function (root) {
  'use strict';
  const H = root.HearthScore, C = root.HearthCultures;
  if (!H || !C) return;
  const tempo = 68, secondsPerBeat = 60 / tempo;
  const call = [
    [[0, 62, 1], [1.5, 69, .8], [3, 65, .7]],
    [[0, 64, 1.3], [2, 62, 1.5]],
    [[0, 62, 1], [1.5, 67, .8], [3, 69, .7]],
    [[0, 65, 1.2], [2, 62, 1.2]]
  ];
  const answer = [
    [[.5, 74, 1], [2, 77, 1.2]],
    [[.5, 76, 1], [2, 74, 1.3]],
    [[.5, 77, 1], [2, 81, 1.2]],
    [[.5, 79, 1], [2, 76, 1]]
  ];
  const titles = {
    sistersHesa: 'Hesa · A Name in the Book', sistersTavi: 'Tavi · The Note She Kept',
    sistersWithheld: 'Behind the Kitchen Door', sistersDuet: 'The Other Half', sistersHome: 'Two Bowls, Two Voices'
  };
  const descriptions = {
    sistersHesa: 'A deliberate plucked call: two steps out, one step home. Hesa learns to recognise her own name in the company book.',
    sistersTavi: 'A rising breath answer with its last phrase still missing. Tavi remembers what the tally never held.',
    sistersWithheld: 'The low call breaks off. The answering space stays empty while either sister is held.',
    sistersDuet: 'The low call and higher answer leave each other room, growing from separate phrases into two voices together.',
    sistersHome: 'The same two voices, with Tavi’s final answer returning to its home note after the sisters finish their song.'
  };
  for (const [id, title] of Object.entries(titles)) {
    const d = { title, tempo, beats: 4, bars: 16, meter: '4/4', barSeconds: 4 * secondsPerBeat,
      level: .72, colour: 2600, roomSend: .2, collection: 'sisters',
      description: descriptions[id] };
    H.scenes[id] = C.scenes[id] = d;
  }
  const previous = C.compose;
  C.compose = function (id, index, intensity) {
    if (!titles[id]) return previous.apply(this, arguments);
    const bar = (index % 16 + 16) % 16, j = bar % 4, notes = [];
    const add = (kind, midi, beat, length, volume, pan, role) => notes.push({
      kind, midi, beat, length, volume, pan, role, secondsPerBeat, offset: 0,
      rawSound: true, cleanSound: true, produced: true, releaseSeconds: .12, gateBeats: Math.min(length, 4 - beat - .04)
    });
    const duet = id === 'sistersDuet' || id === 'sistersHome';
    const voiceCall = id === 'sistersHesa' || duet || id === 'sistersWithheld';
    const voiceAnswer = id === 'sistersTavi' || duet;
    const soft = .9 + .1 * Math.sin(bar * .7);
    // Captivity leaves the call unfinished and the answering space empty.
    if (voiceCall && !(id === 'sistersWithheld' && bar % 2)) {
      for (const [beat, midi, length] of call[j]) {
        if (id === 'sistersWithheld' && beat > 1.5) continue;
        add('guitar', midi, beat, length, .055 * soft, -.16, 'hesa-call');
      }
    }
    if (voiceAnswer && !(id === 'sistersTavi' && j === 3)) {
      // In the duet they alternate bars first, then learn to leave each other room.
      for (const [beat, midi, length] of answer[j]) {
        if (duet && bar < 8 && bar % 2 === 0) continue;
        add('breath', id === 'sistersHome' && j === 3 && beat === 2 ? 74 : midi,
          beat, length, .031 * soft, .16, 'tavi-answer');
      }
    }
    if (id !== 'sistersWithheld' && bar % 2 === 0) add('guitar', [50, 53, 48, 55][j], 0, 1.8, .017, 0, 'hearth');
    return notes;
  };
  const select = H.select;
  H.select = function (s) {
    const ordinary = select.apply(this, arguments); // keep the recorded player's snapshot current
    return s.running && s.dialogue && !s.dead && !s.raid && !s.fight && !s.danger && !s.night106 &&
      !s.search && !s.lowHealth && titles[s.sistersScene] ? s.sistersScene : ordinary;
  };
  root.HearthSistersMusic = { titles, call, answer, tempo };
})(globalThis);
