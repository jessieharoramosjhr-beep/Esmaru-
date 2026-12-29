/* Canonical soundscape source. Built by build.py; recordings documented in audio/sfx/MANIFEST.json. */
(function (root) {
  "use strict";
  const SFX_LABELS = {
    rabbitMove: 'A rabbit rustles and stamps', ratFeed: 'A rat nibbles', cat: 'A cat meows', dog: 'A dog barks', pig: 'A pig grunts', hen: 'A hen calls',
    donkey: 'A donkey brays', wolf: 'A wolf howls', lynx: 'A lynx huffs', cattle: 'Cattle lowing',
    shearwater: 'A shearwater calls at night', crane: 'A crane calls', reedhen: 'A reedhen calls',
    eagle: 'An eagle calls', insectBuzz: 'An insect flies past',
    stepGrass: 'Footsteps on grass', stepGrassRun: 'Running through grass', stepStone: 'Footsteps on stone',
    stepWood: 'Footsteps on timber', stepSand: 'Footsteps on sand', stepGravel: 'Footsteps on gravel',
    stepMud: 'Footsteps in mud', stepLeaves: 'Footsteps in leaves', stepWater: 'Wading through water', stepHoof: 'Hooves on the path',
    swimStroke: 'Swimming strokes', swimEnter: 'A splash into water', swimDuck: 'A dive beneath water',
    swimHaul: 'Climbing out of water', swimBubble: 'Underwater bubbles',
    hitWood: 'An impact on timber', hitStone: 'An impact on stone', hitClay: 'An impact on pottery',
    hitMetal: 'An impact on metal', hitAxe: 'An axe strikes', hitKnife: 'A knife strikes',
    breakClay: 'Pottery breaks', breakWood: 'Wood cracks', swingWeapon: 'A weapon sweeps the air'
  };
  const LABELS = {
    bird: "Canopy birds",
    cricket: "Night insects",
    owl: "Distant night bird",
    frog: "Frogs by the water",
    leaves: "Leaves moving above",
    water: "Water against the bank",
    goat: "A goat bleats",
    horse: "A horse whinnies",
    deer: "A deer calls",
    breath: "A Pale One breathing nearby",
    whisper: "A broken, wordless whisper",
    cry: "A distant Pale lament",
    shriek: "A Pale One screams",
    heart: "A frightened heartbeat",
    twig: "A branch breaks",
    sting: "Something at the treeline",
    selaVoice: "A voice at the door, almost Sela’s",
    knock: "A knock at the door",
    breach: "A door gives way; a human scream",
    repair: "The latch settles into place",
    supper: "Bowls and voices at the table",
    parcel: "Cloth around a loaf",
    chronicle: "A quill crosses the page",
    fuel: "A hearth catches",
    morning: "First light",
    loss: "A bell for someone missing",
    rescue: "Someone comes home",
    stone: "A hand against an old stone",
    dove: "A soft canopy coo",
    birdAnswer: "A bird answers across the clearing",
    cicada: "Afternoon cicadas",
    stream: "Water over small stones",
    shoreWash: "Water washing the shore",
    roofRain: "Rain on a shelter roof",
    drip: "Drops falling from wet leaves",
    gust: "A gust through broad leaves",
    fireCrackle: "A close fire crackles",
    woodWork: "Timber being worked nearby",
    rope: "A rope pulled taut",
    page: "A page turned carefully",
    paleSob: "A Pale One sobbing",
    paleRattle: "A close, rattling breath",
    rainRoad: "Rain on a rutted road",
    horseBreath: "A horse breathing in the rain",
    leather: "Leather moving against cloth",
    coins: "Marked coins in a cloth purse",
    wax: "Wax rubbed beneath a thumb",
    hullCreak: "The hull shifts around the sea chest",
    linen: "Linen handled quietly",
    gull: "A gull over the water",
    oars: "Oars drawing away",
    shipBell: "The ship’s bell recedes",
    wetCough: "A wet cough beyond the light",
    clayBowl: "A bowl set on the table",
    broth: "Broth cooling in a clay bowl",
    quillKnife: "A quill trimmed with a small knife",
    charcoal: "Charcoal recording a count",
    bedFrame: "A wooden bed frame settles",
    doorBar: "The bar drops across the door",
    doorUnbar: "The bar is lifted from the door",
    lampLight: "A lamp is struck alight",
    lampGutter: "A lamp gutters",
    shutter: "A shutter closes",
    doorDraught: "Wind under the door",
    surfNight: "Surf in the dark",
    hitFist: "A fist lands",
    hitStool: "A stool cracks against someone",
    hitJar: "A clay jar strikes",
    hitLog: "A log thuds into someone",
    hitBlade: "A blade bites",
    block: "A blow is blocked",
    parry: "A blow is turned aside",
    grab: "Hands grab cloth",
    grabBreak: "A grip is shaken off",
    koFall: "Someone falls, knees then shoulder",
    koWake: "Someone wakes, coughing",
    bodyDown: "Someone hits the ground",
    dodge: "A quick sidestep",
    crowd: "The crowd murmurs",
    crowdGasp: "The crowd gasps",
    crowdCheer: "The crowd shouts",
    weaponGrab: "Something is snatched up",
    weaponBreak: "Something breaks in a hand",
    bucket: "A bucket goes down the well",
    rigging: "Rigging creaks at the landing",
    bellDistant: "A bell, far off",
    townMurmur: "Voices across the town",
    rooster: "A rooster",
    swifts: "Swifts over the roofs",
    graveWind: "Wind among the stones",
    roomCreak: "The house settles",
  };
  const NATURE = new Set([
    "bird",
    "cricket",
    "owl",
    "frog",
    "leaves",
    "water",
    "goat",
    "horse",
    "deer",
    "dove",
    "birdAnswer",
    "cicada",
    "stream",
    "shoreWash",
    "roofRain",
    "drip",
    "gust",
    "fireCrackle",
    "rainRoad",
    "gull",
    "horseBreath",
    "doorDraught",
    "surfNight",
    "bucket",
    "rigging",
    "bellDistant",
    "townMurmur",
    "rooster",
    "swifts",
    "graveWind",
    "roomCreak",
  ]);
  const PALE = new Set([
    "breath",
    "whisper",
    "cry",
    "shriek",
    "heart",
    "twig",
    "sting",
    "selaVoice",
    "paleSob",
    "paleRattle",
    "wetCough",
  ]);
  const PRIORITY = new Set([
    "bodyDown",
    "knock",
    "selaVoice",
    "doorBar",
    "breach",
    "koFall",
    "hitFist",
    "hitStool",
    "hitJar",
    "hitLog",
    "hitBlade",
    "block",
    "parry",
  ]);
  const PLACES = {
    landing: [
      ["rigging", 12, 10, 0.5, "any"],
      ["shoreWash", 8, 6, 0.6, "any"],
      ["gull", 14, 14, 0.45, "day"],
    ],
    churchyard: [
      ["graveWind", 10, 8, 0.5, "any"],
      ["bellDistant", 80, 60, 0.5, "dawn"],
      ["bellDistant", 80, 60, 0.5, "dusk"],
      ["dove", 18, 14, 0.4, "day"],
    ],
    well: [
      ["bucket", 20, 16, 0.6, "day"],
      ["bucket", 30, 20, 0.4, "dawn"],
      ["drip", 9, 8, 0.4, "any"],
    ],
    house: [
      ["roomCreak", 12, 12, 0.5, "any"],
      ["fireCrackle", 2.5, 4, 0.3, "any"],
    ],
    town: [
      ["townMurmur", 11, 9, 0.42, "day"],
      ["woodWork", 22, 20, 0.3, "day"],
      ["rooster", 50, 40, 0.45, "dawn"],
      ["swifts", 18, 16, 0.4, "dusk"],
    ],
    wild: [["rooster", 90, 60, 0.2, "dawn"]],
  };
  const AMB_SLOTS = [
    "insectsDay",
    "insectsNight",
    "birdsDawn",
    "gulls",
    "surf",
    "wind",
    "windTrees",
    "windDoor",
    "rain",
    "drips",
    "fire",
    "leaves",
  ];
  const AMB_SHOTS = ["frogs", "robin", "goats"];
  const AMB_FILES = {
    insectsDay: "day-insects",
    insectsNight: "night-insects",
    birdsDawn: "dawn-chorus",
    gulls: "gulls",
    surf: "surf-shingle",
    wind: "wind-open",
    windTrees: "wind-trees",
    windDoor: "wind-door",
    rain: "rain",
    drips: "drips-well",
    fire: "fire",
    leaves: "leaves",
    frogs: "night-frog",
    robin: "bird-robin",
    goats: "goats",
  };
  const AMB_TRIM = { fire: 1.6 },
    AMB_LEVEL = 0.3,
    SHOT_LEVEL = 0.5;
  const SHOT_OF = { frog: "frogs", goat: "goats" };
  const AMB_COVERS = {
    cricket: "insectsNight",
    cicada: "insectsDay",
    bird: "birdsDawn",
    birdAnswer: "birdsDawn",
    dove: "birdsDawn",
    gull: "gulls",
    shoreWash: "surf",
    surfNight: "surf",
    gust: "wind",
    graveWind: "wind",
    doorDraught: "windDoor",
    roofRain: "rain",
    rainRoad: "rain",
    drip: "drips",
    fireCrackle: "fire",
    leaves: "leaves",
  };
  const AMB_PRESENT = [
    "insectsDay",
    "insectsNight",
    "birdsDawn",
    "gulls",
    "surf",
    "wind",
    "windTrees",
    "windDoor",
    "rain",
    "drips",
    "fire",
    "leaves",
    "frogs",
    "robin",
    "goats",
  ];
  AMB_SLOTS.push("stream");
  AMB_PRESENT.push("stream");
  AMB_FILES.stream = "../sfx/stream";
  AMB_COVERS.stream = "stream";
  const AMB_MAX = 4,
    AMB_SEAM = 1.5,
    AMB_BYTES = new Map();
  Object.assign(LABELS, SFX_LABELS);
  for (const kind of ["rabbitMove", "ratFeed", "cat", "dog", "pig", "hen", "donkey", "wolf", "lynx", "cattle", "shearwater", "crane", "reedhen", "eagle", "insectBuzz"]) NATURE.add(kind);
  const categoryOf = (kind) =>
    NATURE.has(kind) ? "nature" : PALE.has(kind) ? "pale" : "story";
  const clamp = (v, a, b) => (Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : a <= 0 && b >= 0 ? 0 : a), // a NaN or Infinity (a sound with no position) must not reach an AudioParam: it throws
    VOICE_BUDGET = 24;
  const LABELS110 = {
    tossThrow: "A stone is thrown",
    tossLand: "A stone skips over the water",
    bowDraw: "A bow creaks as it is drawn",
    bowRelease: "The bowstring snaps forward",
    arrowHit: "An arrow strikes the target",
    arrowMiss: "An arrow hisses into the grass",
    actDone: "Two quiet notes",
    matchWin: "A quick bright tune",
    matchLose: "A falling tune",
    matchTie: "Two matching notes",
    matchBest: "A rising flourish",
    discShortcut: "An open, rising tune",
    discCamp: "Warm strings and wood",
    discStory: "A low drone and a bell",
    questStep: "A soft note",
    questImpossible: "A single low bell",
    questFailed: "A low, falling tune",
    goatFret: "A frightened goat",
    goatCalm: "The goat settles",
    lostReturned: "A goat bell in the yard",
    boundaryPost: "A loose post creaks",
    boundaryCompromise: "Two tunes meet",
    boundaryLabour: "Hammering, then a chord",
    boundarySide: "One tune resolves",
    packFind: "Something heavy in the brush",
    packRustle: "Straps and canvas",
    packReturned: "A pack handed over",
    packKept: "A pack shouldered",
    packWitness: "A low drone",
    homeStore: "Something put away",
    homeDisplay: "A find set on the shelf",
    postCreak: "A fence post creaks",
    clothFlap: "Canvas stirs in the wind",
    potClink: "A hanging pot taps",
    stoneHum: "Wind hums in the old stones",
  };
  Object.assign(LABELS, LABELS110);
  for (const k of ["postCreak", "clothFlap", "potClink", "stoneHum"])
    NATURE.add(k);
  AMB_FILES.foley110 = "activity-foley";
  AMB_PRESENT.push("foley110");
  const SPRITE110 = {
    twang: [[0.05, 0.33]],
    thunk: [
      [0.5, 0.355],
      [0.975, 0.355],
      [1.45, 0.355],
      [1.925, 0.355],
      [2.4, 0.355],
      [2.875, 0.21],
    ],
    plop: [
      [3.205, 0.95],
      [4.275, 0.32],
      [4.715, 0.31],
    ],
    bag: [
      [5.145, 0.51],
      [5.775, 0.51],
      [6.405, 0.51],
      [7.035, 0.51],
    ],
  };
  const SITES110 = {
    "site.lostAnimal": {
      amb: { leaves: 0.3, wind: 0.15 },
      shots: [
        ["birdAnswer", 16, 14, 0.4, "day"],
        ["drip", 12, 10, 0.35, "any"],
        ["owl", 30, 20, 0.35, "night"],
      ],
    },
    "site.lostAnimal.trail": {
      amb: { leaves: 0.26 },
      shots: [
        ["dove", 20, 16, 0.35, "day"],
        ["birdAnswer", 18, 14, 0.38, "day"],
        ["drip", 16, 12, 0.3, "any"],
      ],
    },
    "site.boundary": {
      amb: {},
      shots: [
        ["postCreak", 13, 12, 0.45, "any"],
        ["townMurmur", 14, 10, 0.38, "day"],
        ["woodWork", 34, 26, 0.25, "day"],
        ["rooster", 60, 40, 0.4, "dawn"],
      ],
    },
    "site.pack": {
      amb: { leaves: 0.3, wind: 0.18 },
      shots: [
        ["clothFlap", 11, 10, 0.45, "any"],
        ["drip", 12, 10, 0.35, "any"],
        ["birdAnswer", 20, 16, 0.35, "day"],
      ],
    },
    "site.pack.clue": {
      amb: { leaves: 0.2, drips: 0.16 },
      shots: [
        ["drip", 8, 8, 0.4, "any"],
        ["clothFlap", 18, 14, 0.3, "any"],
        ["owl", 26, 18, 0.35, "night"],
      ],
    },
    "disc.shortcut": {
      amb: { wind: 0.22, birdsDawn: 0.3 },
      shots: [
        ["gust", 12, 10, 0.45, "any"],
        ["birdAnswer", 14, 12, 0.42, "day"],
        ["swifts", 20, 14, 0.38, "dusk"],
      ],
    },
    "disc.camp": {
      amb: { leaves: 0.22 },
      shots: [
        ["potClink", 10, 9, 0.4, "any"],
        ["clothFlap", 14, 12, 0.35, "any"],
        ["drip", 13, 10, 0.3, "any"],
      ],
    },
    "disc.story": {
      amb: { wind: 0.1 },
      hush: { insectsDay: 0.5, birdsDawn: 0.6 },
      shots: [
        ["stoneHum", 16, 14, 0.42, "any"],
        ["graveWind", 12, 10, 0.4, "any"],
        ["dove", 24, 18, 0.3, "day"],
      ],
    },
  };
  function site110Targets(t, st, out, night) {
    const s = st.site && SITES110[st.site];
    if (!s || !out) return;
    const dry = 1 - clamp(st.rain || 0, 0, 1) * 0.5;
    for (const slot in s.amb) {
      if (slot === "birdsDawn" && night) continue;
      t[slot] = Math.max(t[slot] || 0, s.amb[slot] * dry);
    }
    for (const slot in s.hush || {}) if (t[slot]) t[slot] *= s.hush[slot];
  }
  function hash(value) {
    let h = 2166136261;
    for (const c of String(value)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return (h >>> 0) / 4294967296;
  }
  /* what sounds inside the room itself; everything else the engine makes by itself is the world out of doors (055zzzzzzz3) */
  const ROOM_SLOTS = new Set(["fire", "windDoor", "drips"]),
    ROOM_KINDS = new Set(["roofRain", "roomCreak", "doorDraught", "fireCrackle"]);
  function create(ctx, destination, options = {}) {
    const sfxBank = root.HearthSfxBank?.shared(ctx);
    const mix = ctx.createGain(),
      limiter = ctx.createDynamicsCompressor();
    mix.gain.value = 0;
    limiter.threshold.value = -10;
    limiter.knee.value = 16;
    limiter.ratio.value = 5;
    limiter.attack.value = 0.01;
    limiter.release.value = 0.2;
    mix.connect(limiter);
    limiter.connect(destination);
    let nature,
      pale,
      story,
      groups,
      disposed = false;
    let state = { enabled: false, nature: true, pale: true, story: true },
      rng = 68317,
      last = ctx.currentTime,
      lastKnock = "",
      lastSela = -1,
      lastDraught = 0,
      lastSurf = 0,
      lastBed = 0;
    const placeNext = new Map();
    let lastAnimal = 0,
      lastLeaf = 0,
      lastFrog = 0,
      lastRoof = 0,
      lastWater = 0,
      lastExtraBird = 0,
      lastInsect = 0,
      lastDrip = 0,
      dripUntil = 0;
    const rnd = () => {
      rng = (Math.imul(rng, 1664525) + 1013904223) >>> 0;
      return rng / 4294967296;
    };
    const noise = ctx.createBuffer(
      1,
      Math.floor(ctx.sampleRate * 4),
      ctx.sampleRate,
    );
    {
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (rnd() * 2 - 1) * 0.8;
    }
    const ir = ctx.createBuffer(
      2,
      Math.floor(ctx.sampleRate * 1.7),
      ctx.sampleRate,
    );
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c);
      for (let i = 0; i < d.length; i++)
        d[i] = (rnd() * 2 - 1) * Math.pow(1 - i / d.length, 3) * 0.5;
    }
    const verb = ctx.createConvolver();
    verb.buffer = ir;
    /* a tail of 1.7 s belongs to a cave. Out of doors there is none, and a room has its own (options.room, PLACE SOUND 16) */
    const verbOut = ctx.createGain();
    verbOut.gain.value = 0;
    verb.connect(verbOut);
    verbOut.connect(mix);
    let caveOn = false,
      caveOff = 0;
    function caveVerb(on, now) {
      if (on === caveOn) {
        if (!on && caveOff && now > caveOff) {
          caveOff = 0;
          for (const g of Object.values(groups)) g.wet.disconnect(); // a sleeping reverb costs a phone nothing
        }
        return;
      }
      caveOn = on;
      if (on) for (const g of Object.values(groups)) g.wet.connect(verb);
      caveOff = on ? 0 : now + 4;
      verbOut.gain.setTargetAtTime(on ? 1 : 0, now, 0.4);
    }
    function group(wetLevel) {
      const input = ctx.createGain(),
        filter = ctx.createBiquadFilter(),
        fader = ctx.createGain(),
        wet = ctx.createGain();
      filter.type = "lowpass";
      filter.frequency.value = 12e3;
      wet.gain.value = wetLevel;
      input.connect(filter);
      filter.connect(fader);
      fader.connect(mix);
      fader.connect(wet);
      return { input, filter, fader, wet };
    }
    groups = { nature: group(0.08), pale: group(0.21), story: group(0.1) };
    const worldInput = ctx.createGain();
    worldInput.connect(groups.nature.input);
    nature = groups.nature.fader;
    pale = groups.pale.fader;
    story = groups.story.fader;
    if (options.room) {
      story.connect(options.room);
      pale.connect(options.room);
    }
    /* the way in from outside: whole in the open, through the door and the walls when you are in a room */
    const outs = {};
    for (const [name, into] of [
      ["nature", worldInput],
      ["pale", groups.pale.input],
      ["story", groups.story.input],
    ]) {
      const f = ctx.createBiquadFilter(),
        g = ctx.createGain();
      f.type = "lowpass";
      f.Q.value = -4; // in dB: no lift at its edge
      f.frequency.value = 2e4;
      f.connect(g);
      g.connect(into);
      outs[name] = { f, g };
    }
    let outGain = 1,
      outHz = 2e4,
      fromSky = false;
    const active = new Set(),
      cooldowns = new Map(),
      history = [];
    function free(r) {
      if (r.freed) return;
      r.freed = true;
      for (const s of r.sources)
        try {
          s.stop();
        } catch (_) {}
      for (const n of r.nodes) n.disconnect();
      r.gain.disconnect();
      r.pan.disconnect();
      active.delete(r);
    }
    function route(category, position, time, duration) {
      const gain = ctx.createGain(),
        pan = ctx.createStereoPanner
          ? ctx.createStereoPanner()
          : ctx.createGain(),
        filter = ctx.createBiquadFilter();
      gain.gain.value = clamp(position.gain ?? 1, 0, 1.5);
      if (pan.pan) pan.pan.value = clamp(position.pan ?? 0, -1, 1);
      filter.type = "lowpass";
      filter.Q.value = 0.5;
      filter.frequency.value = clamp(
        (position.lowpass ?? 9e3 / (1 + (position.distance || 0) * 0.035)) *
          (position.occluded ? 0.55 : 1),
        650,
        12e3,
      );
      gain.connect(filter);
      filter.connect(pan);
      pan.connect(position.outside ? outs[category].f : groups[category].input);
      const r = {
        gain,
        pan,
        category,
        start: time,
        nodes: [filter],
        sources: [],
        end: time + duration + 0.1,
        group: null,
        freed: false,
        stopping: false,
      };
      active.add(r);
      return r;
    }
    function envelope(g, t, d, v, a = 0.015, hold = 0.15) {
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(v, t + Math.min(a, d * 0.25));
      g.gain.linearRampToValueAtTime(v * 0.75, t + d * hold);
      g.gain.exponentialRampToValueAtTime(1e-4, t + d);
    }
    function tone(r, t, d, f, f2, v, type = "sine", a = 0.025, vibrato = 0) {
      const o = ctx.createOscillator(),
        g = ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f, t);
      o.frequency.exponentialRampToValueAtTime(Math.max(25, f2 || f), t + d);
      envelope(g, t, d, v, a, 0.55);
      o.connect(g);
      g.connect(r.gain);
      r.sources.push(o);
      r.nodes.push(o, g);
      if (vibrato) {
        const l = ctx.createOscillator(),
          depth = ctx.createGain();
        l.frequency.value = 6.4;
        depth.gain.value = vibrato;
        l.connect(depth);
        depth.connect(o.frequency);
        l.start(t);
        l.stop(t + d);
        r.sources.push(l);
        r.nodes.push(l, depth);
      }
      o.start(t);
      o.stop(t + d + 0.01);
    }
    function hiss(r, t, d, f, f2, v, q = 1, a = 0.04, type = "bandpass") {
      const s = ctx.createBufferSource(),
        filter = ctx.createBiquadFilter(),
        g = ctx.createGain();
      s.buffer = noise;
      s.loop = true;
      filter.type = type;
      filter.Q.value = q;
      filter.frequency.setValueAtTime(f, t);
      filter.frequency.exponentialRampToValueAtTime(f2 || f, t + d);
      envelope(g, t, d, v, a, 0.4);
      s.connect(filter);
      filter.connect(g);
      g.connect(r.gain);
      s.start(t, rnd() * 2);
      s.stop(t + d + 0.01);
      r.sources.push(s);
      r.nodes.push(s, filter, g);
    }
    function vowel(r, t, d, f, end, v, rough = false, profile = "pale") {
      const o = ctx.createOscillator(),
        amp = ctx.createGain(),
        vib = ctx.createOscillator(),
        depth = ctx.createGain();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(f, t);
      o.frequency.linearRampToValueAtTime(f * 1.18, t + d * 0.2);
      o.frequency.exponentialRampToValueAtTime(end, t + d);
      vib.frequency.value =
        profile === "crowd"
          ? 4.4
          : profile === "rooster"
            ? 11
            : profile === "goat"
              ? 13
              : profile === "horse"
                ? 7.8
                : rough
                  ? 9.5
                  : 5.2;
      depth.gain.value = f * (profile === "goat" ? 0.12 : rough ? 0.06 : 0.023);
      vib.connect(depth);
      depth.connect(o.frequency);
      envelope(amp, t, d, v, 0.11, 0.5);
      for (const [hz, q, gain] of profile === "crowd"
        ? [
            [620, 3, 0.5],
            [1350, 4, 0.3],
            [2500, 5, 0.1],
          ]
        : profile === "rooster"
          ? [
              [1100, 4, 0.5],
              [2500, 6, 0.3],
              [3600, 7, 0.1],
            ]
          : profile === "goat"
            ? [
                [750, 4, 0.44],
                [1800, 6, 0.4],
                [3200, 7, 0.16],
              ]
            : profile === "horse"
              ? [
                  [450, 3, 0.55],
                  [1700, 5, 0.33],
                  [2900, 6, 0.12],
                ]
              : profile === "deer"
                ? [
                    [400, 3, 0.6],
                    [950, 4, 0.3],
                    [2100, 5, 0.1],
                  ]
                : [
                    [560, 3.5, 0.55],
                    [1180, 4.5, 0.32],
                    [2450, 6, 0.13],
                  ]) {
        const filter = ctx.createBiquadFilter(),
          g = ctx.createGain();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(hz, t);
        filter.frequency.linearRampToValueAtTime(
          hz * (profile === "pale" ? 0.76 : 0.88),
          t + d,
        );
        filter.Q.value = q;
        g.gain.value = gain;
        o.connect(filter);
        filter.connect(g);
        g.connect(amp);
        r.nodes.push(filter, g);
      }
      amp.connect(r.gain);
      o.start(t);
      vib.start(t);
      o.stop(t + d + 0.01);
      vib.stop(t + d + 0.01);
      r.sources.push(o, vib);
      r.nodes.push(o, amp, vib, depth);
      hiss(r, t, d, 1300, 800, v * 0.18, 1.4, 0.13);
    }
    function sing(
      r,
      t,
      d,
      f,
      peak,
      end,
      v,
      formants,
      crack = false,
      air = 0.22,
    ) {
      const o = ctx.createOscillator(),
        amp = ctx.createGain(),
        vib = ctx.createOscillator(),
        depth = ctx.createGain();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(f, t);
      o.frequency.linearRampToValueAtTime(peak, t + d * 0.3);
      o.frequency.exponentialRampToValueAtTime(end, t + d * (crack ? 0.62 : 1));
      vib.frequency.value = 5.6;
      depth.gain.setValueAtTime(f * 0.012, t);
      if (crack) {
        o.frequency.setValueAtTime(end * 0.5, t + d * 0.64);
        o.frequency.exponentialRampToValueAtTime(end * 0.42, t + d);
        depth.gain.setValueAtTime(f * 0.09, t + d * 0.64);
        vib.frequency.setValueAtTime(23, t + d * 0.64);
      }
      vib.connect(depth);
      depth.connect(o.frequency);
      envelope(amp, t, d, v, 0.07, 0.6);
      for (const [hz, q, gain] of formants) {
        const filter = ctx.createBiquadFilter(),
          g = ctx.createGain();
        filter.type = "bandpass";
        filter.frequency.value = hz;
        filter.Q.value = q;
        g.gain.value = gain;
        o.connect(filter);
        filter.connect(g);
        g.connect(amp);
        r.nodes.push(filter, g);
      }
      amp.connect(r.gain);
      o.start(t);
      vib.start(t);
      o.stop(t + d + 0.01);
      vib.stop(t + d + 0.01);
      r.sources.push(o, vib);
      r.nodes.push(o, amp, vib, depth);
      if (air) hiss(r, t, d, 2600, 2100, v * air, 1.6, 0.06);
    }
    function knockTake(r, t, door, n) {
      const wood = 88 + hash(door || "door") * 44,
        insist = Math.min(4, Math.max(1, n || 1));
      let pattern = null,
        sig = "",
        tries = 0;
      do {
        const style = Math.floor(rnd() * 5),
          count = Math.min(6, 2 + Math.floor(rnd() * 3) + (insist > 2 ? 1 : 0));
        pattern = [];
        let at = 0;
        for (let i = 0; i < count; i++) {
          pattern.push({
            at,
            v:
              (0.72 + rnd() * 0.28) *
              (i === 0 && style !== 4 ? 1.12 : 1) *
              (style === 4 ? 0.75 + i * 0.1 : 1) *
              (1 + (insist - 1) * 0.07),
          });
          at +=
            style === 0
              ? 0.15 + rnd() * 0.05
              : style === 1
                ? i === count - 2
                  ? 0.42
                  : 0.18
                : style === 2
                  ? 0.3 + rnd() * 0.14
                  : style === 3
                    ? 0.1 + rnd() * 0.03
                    : 0.2 + (rnd() - 0.5) * 0.08;
        }
        sig = style + ":" + pattern.map((p) => Math.round(p.at * 25)).join(",");
      } while (sig === lastKnock && ++tries < 5);
      lastKnock = sig;
      if (insist >= 3 && rnd() < 0.45)
        hiss(r, t, 0.55, 2600, 1500, 0.05, 3, 0.08);
      const lead = insist >= 3 && r.sources.length ? 0.6 : 0;
      for (const p of pattern) {
        const at = t + lead + p.at,
          m = wood * (1 + (rnd() - 0.5) * 0.05),
          v = p.v;
        hiss(r, at, 0.028, 1250 + rnd() * 800, 800, 0.17 * v, 1.6, 0.002);
        tone(r, at, 0.2, m * 3.1, m * 2.9, 0.08 * v, "triangle", 0.002);
        tone(r, at, 0.12, m * 5.4, m * 5.2, 0.03 * v, "sine", 0.002);
        tone(r, at, 0.28, m, m * 0.88, 0.1 * v, "sine", 0.003);
      }
      return sig;
    }
    const mf = (m) => 440 * Math.pow(2, (m - 69) / 12),
      ks110 = new Map();
    let primed110 = false;
    const lastThunk110 = { i: -1 };
    const DUL = [
        [1, 0.58, 1],
        [2.006, 0.25, 0.7],
        [3.98, 0.12, 0.45],
        [5.31, 0.05, 0.3],
      ],
      BAM = [
        [1, 0.78, 1],
        [2.76, 0.17, 0.5],
        [5.4, 0.05, 0.25],
      ],
      BELL = [
        [1, 0.6, 1],
        [2.4, 0.3, 0.6],
        [5.95, 0.1, 0.3],
      ],
      POT = [
        [1, 0.5, 1],
        [2.7, 0.3, 0.5],
        [5.2, 0.15, 0.3],
      ];
    function prime110() {
      if (!primed110 && state.enabled) {
        primed110 = true;
        shotBuf("foley110");
      }
    }
    function vout(r, pan) {
      const g = ctx.createGain();
      if (pan && ctx.createStereoPanner) {
        const p = ctx.createStereoPanner();
        p.pan.value = clamp(pan, -1, 1);
        g.connect(p);
        p.connect(r.gain);
        r.nodes.push(p);
      } else g.connect(r.gain);
      r.nodes.push(g);
      return g;
    }
    function ksBuf(m) {
      let k = ks110.get(m);
      if (k) return k;
      const sr = 22050,
        n = Math.floor(sr * 1.9),
        b = ctx.createBuffer(1, n, sr),
        d = b.getChannelData(0),
        size = Math.max(3, Math.round(sr / mf(m)));
      let s = m * 977 + 11;
      const rr = () =>
          (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296,
        ex = new Float32Array(size),
        ring = new Float32Array(size),
        pick = Math.max(1, Math.floor(size * 0.18));
      for (let i = 0; i < size; i++) ex[i] = rr() * 2 - 1;
      for (let i = 0; i < size; i++)
        ring[i] = (ex[i] - ex[(i + pick) % size]) * 0.5;
      let p = 0;
      const damp = 0.4983;
      for (let i = 0; i < n; i++) {
        const x = ring[p];
        ring[p] = damp * (x + ring[(p + 1) % size]);
        d[i] = x * Math.min(1, i / 30);
        p = (p + 1) % size;
      }
      k = { buf: b, rate: (mf(m) * (size + 0.5)) / sr };
      ks110.set(m, k);
      if (ks110.size > 40) ks110.delete(ks110.keys().next().value);
      return k;
    }
    function pluck(r, t, m, v, pan) {
      const k = ksBuf(m),
        s = ctx.createBufferSource(),
        body = ctx.createBiquadFilter(),
        low = ctx.createBiquadFilter(),
        g = vout(r, pan);
      s.buffer = k.buf;
      s.playbackRate.value = k.rate;
      body.type = "peaking";
      body.frequency.value = 210;
      body.Q.value = 0.7;
      body.gain.value = 3;
      low.type = "lowpass";
      low.frequency.value = 3200;
      low.Q.value = 0.5;
      g.gain.value = 0.3 * v;
      s.connect(body);
      body.connect(low);
      low.connect(g);
      s.start(t);
      s.stop(t + 1.9 / k.rate);
      r.sources.push(s);
      r.nodes.push(s, body, low);
    }
    function ping(r, t, m, v, d, partials, pan) {
      const g = vout(r, pan),
        f = mf(m);
      g.gain.value = v;
      for (const [ratio, amp, len] of partials) {
        const o = ctx.createOscillator(),
          h = ctx.createGain(),
          e = t + Math.max(0.08, d * len);
        o.frequency.value = f * ratio;
        h.gain.setValueAtTime(0, t);
        h.gain.linearRampToValueAtTime(amp, t + 0.004);
        h.gain.exponentialRampToValueAtTime(1e-4, e);
        o.connect(h);
        h.connect(g);
        o.start(t);
        o.stop(e + 0.02);
        r.sources.push(o);
        r.nodes.push(o, h);
      }
    }
    function drone(r, t, d, m, v, pan) {
      const o = ctx.createOscillator(),
        body = ctx.createBiquadFilter(),
        buzz = ctx.createBiquadFilter(),
        bg = ctx.createGain(),
        g = vout(r, pan);
      o.type = "sawtooth";
      o.frequency.value = mf(m);
      body.type = "lowpass";
      body.frequency.value = 900;
      body.Q.value = 0.7;
      buzz.type = "bandpass";
      buzz.frequency.value = 1450;
      buzz.Q.value = 5;
      bg.gain.value = 0.3;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(v, t + Math.min(0.45, d * 0.3));
      g.gain.setValueAtTime(v, t + d * 0.6);
      g.gain.exponentialRampToValueAtTime(1e-4, t + d);
      o.connect(body);
      body.connect(g);
      o.connect(buzz);
      buzz.connect(bg);
      bg.connect(g);
      o.start(t);
      o.stop(t + d + 0.02);
      r.sources.push(o);
      r.nodes.push(o, body, buzz, bg);
    }
    function creak(r, t, d, f1, f2, v) {
      const o = ctx.createOscillator(),
        bp = ctx.createBiquadFilter(),
        g = ctx.createGain(),
        lfo = ctx.createOscillator(),
        depth = ctx.createGain();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(f1, t);
      o.frequency.linearRampToValueAtTime(f2, t + d);
      bp.type = "bandpass";
      bp.frequency.value = 850 + rnd() * 300;
      bp.Q.value = 4;
      lfo.frequency.value = 17 + rnd() * 12;
      depth.gain.value = v * 0.6;
      lfo.connect(depth);
      depth.connect(g.gain);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(v, t + d * 0.2);
      g.gain.setValueAtTime(v, t + d * 0.8);
      g.gain.linearRampToValueAtTime(0, t + d);
      o.connect(bp);
      bp.connect(g);
      g.connect(r.gain);
      o.start(t);
      lfo.start(t);
      o.stop(t + d + 0.02);
      lfo.stop(t + d + 0.02);
      r.sources.push(o, lfo);
      r.nodes.push(o, bp, g, lfo, depth);
    }
    function knock110(r, t, v = 1) {
      tone(r, t, 0.16, 210 + rnd() * 25, 160, 0.11 * v, "triangle", 0.003);
      hiss(r, t, 0.035, 1700, 800, 0.06 * v, 1.4, 0.002);
    }
    function slice110(r, t, buf, seg, rate, v) {
      if (!buf || !seg) return false;
      const [off, len] = seg,
        src = ctx.createBufferSource(),
        g = ctx.createGain(),
        start = Math.max(0, off - 0.012),
        dur = len + 0.04,
        real = dur / rate;
      src.buffer = buf;
      src.playbackRate.value = rate;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(v, t + 0.006);
      g.gain.setValueAtTime(v, t + real * 0.75);
      g.gain.linearRampToValueAtTime(0, t + real);
      src.connect(g);
      g.connect(r.gain);
      src.start(t, start, dur);
      src.stop(t + real + 0.02);
      r.sources.push(src);
      r.nodes.push(src, g);
      r.end = Math.max(r.end, t + real + 0.15);
      return true;
    }
    function sprite(r, t, name, i, rate, v) {
      const buf = shotBuf("foley110"),
        set = SPRITE110[name];
      return slice110(r, t, buf, set && set[i % set.length], rate, v);
    }
    function goatCall(r, t, rate, v, len) {
      const buf = shotBuf("goats");
      if (buf) {
        const d = buf.duration,
          l = Math.min(d, len),
          off = rnd() * Math.max(0.01, d - l);
        return slice110(r, t, buf, [off + 0.012, l - 0.04], rate, v);
      }
      vowel(
        r,
        t,
        (0.42 * len) / 1.4,
        rate > 1.05 ? 560 : 470,
        rate > 1.05 ? 470 : 400,
        0.06 * v,
        true,
        "goat",
      );
      return false;
    }
    function seq(r, t, list, tr = 0, pan = 0) {
      for (const [at, inst, m, v, a, b] of list) {
        const tt = t + at;
        if (inst === "g") pluck(r, tt, m + tr, v, (a || 0) + pan);
        else if (inst === "d")
          ping(r, tt, m + tr, 0.055 * v, 1.6, DUL, (a || 0) + pan);
        else if (inst === "b")
          ping(r, tt, m + tr, 0.06 * v, 0.5, BAM, (a || 0) + pan);
        else if (inst === "bell")
          ping(r, tt, m + tr, 0.05 * v, 2.4, BELL, a || 0);
        else if (inst === "h")
          drone(r, tt, a || 1.2, m + tr, 0.028 * v, b || 0);
        else if (inst === "s")
          hiss(r, tt, a || 0.07, 6500, 5200, 0.035 * v, 0.7, 0.004, "highpass");
        else if (inst === "w")
          tone(
            r,
            tt,
            b || 0.3,
            mf(m + tr),
            mf(m + tr + (a || 5)),
            0.022 * v,
            "sine",
            0.02,
            6,
          );
        else if (inst === "knock") knock110(r, tt, v || 1);
        else if (inst === "creak") creak(r, tt, 0.55, 92, 118, 0.05 * (v || 1));
        else if (inst === "rustle") {
          for (let i = 0; i < 3; i++)
            hiss(
              r,
              tt + i * 0.13,
              0.16,
              700 + rnd() * 500,
              1500,
              0.04 * (v || 1),
              2.5,
              0.02,
            );
        } else if (inst === "bag") {
          if (
            !sprite(r, tt, "bag", Math.floor(rnd() * 4), a || 1, 0.7 * (v || 1))
          ) {
            tone(r, tt, 0.18, 120, 70, 0.08 * (v || 1), "sine", 0.003);
            hiss(r, tt, 0.25, 900, 400, 0.05 * (v || 1), 1, 0.005);
          }
        } else if (inst === "gust")
          hiss(r, tt, 1.6, 500, 900, 0.03 * (v || 1), 2, 0.5);
      }
    }
    const STING110 = {
      matchWin: [
        [
          [0, "s", 0, 0.6],
          [0, "g", 62, 0.9],
          [0.09, "g", 69, 0.8],
          [0.18, "g", 74, 0.8],
          [0.3, "g", 78, 0.9],
          [0.3, "b", 74, 0.7],
          [0.42, "d", 81, 0.6],
          [0, "h", 50, 0.5, 1.1],
        ],
        [
          [0, "g", 64, 0.8],
          [0.1, "g", 71, 0.7],
          [0.2, "g", 76, 0.8],
          [0.36, "g", 78, 1],
          [0.36, "b", 81, 0.6],
          [0.36, "s", 0, 0.5],
          [0.5, "d", 86, 0.5],
          [0.1, "h", 57, 0.45, 1],
        ],
        [
          [0, "d", 74, 0.7],
          [0.08, "d", 78, 0.7],
          [0.16, "d", 81, 0.8],
          [0.28, "g", 62, 0.8],
          [0.3, "g", 69, 0.8],
          [0.32, "g", 78, 0.8],
          [0.44, "b", 86, 0.5],
          [0.28, "w", 86, 0.6, 4, 0.25],
        ],
      ],
      matchLose: [
        [
          [0, "g", 69, 0.8],
          [0.22, "g", 65, 0.75],
          [0.5, "g", 62, 0.85],
          [0.5, "b", 57, 0.5],
          [0, "h", 50, 0.45, 1.6],
        ],
        [
          [0, "g", 67, 0.75],
          [0.2, "g", 65, 0.7],
          [0.42, "g", 60, 0.8],
          [0.42, "d", 72, 0.35],
          [0.1, "h", 48, 0.4, 1.5],
        ],
        [
          [0, "d", 70, 0.6],
          [0.25, "d", 69, 0.6],
          [0.5, "g", 62, 0.8],
          [0.52, "g", 65, 0.6],
          [0.52, "b", 50, 0.5],
        ],
      ],
      matchTie: [
        [
          [0, "g", 62, 0.8, -0.35],
          [0, "g", 69, 0.8, 0.35],
          [0.25, "g", 67, 0.75, -0.35],
          [0.25, "g", 67, 0.75, 0.35],
          [0.25, "b", 74, 0.5],
          [0, "h", 50, 0.4, 1],
        ],
        [
          [0, "b", 69, 0.7, -0.3],
          [0.15, "b", 69, 0.7, 0.3],
          [0.3, "g", 64, 0.8],
          [0.42, "g", 67, 0.8],
          [0.42, "d", 79, 0.4],
        ],
        [
          [0, "d", 74, 0.6, -0.3],
          [0.12, "d", 74, 0.6, 0.3],
          [0.3, "g", 62, 0.75],
          [0.32, "g", 67, 0.75],
          [0.34, "g", 69, 0.75],
        ],
      ],
      matchBest: [
        [
          [0, "s", 0, 0.6],
          [0, "g", 62, 0.9],
          [0.07, "g", 66, 0.8],
          [0.14, "g", 69, 0.8],
          [0.21, "g", 74, 0.85],
          [0.28, "g", 76, 0.85],
          [0.4, "g", 81, 0.95],
          [0.4, "b", 81, 0.6],
          [0.52, "b", 86, 0.5],
          [0.6, "d", 86, 0.5],
          [0, "h", 50, 0.5, 1.7],
          [0, "h", 57, 0.35, 1.7],
          [0.45, "w", 88, 0.6, 3, 0.3],
          [0.4, "s", 0, 0.5],
        ],
        [
          [0, "d", 74, 0.7],
          [0.06, "d", 78, 0.7],
          [0.12, "d", 81, 0.7],
          [0.18, "d", 86, 0.75],
          [0.3, "g", 62, 0.85],
          [0.32, "g", 69, 0.8],
          [0.34, "g", 74, 0.8],
          [0.36, "g", 78, 0.85],
          [0.5, "b", 74, 0.6],
          [0.62, "b", 81, 0.6],
          [0, "h", 50, 0.45, 1.6],
          [0.3, "s", 0, 0.5],
        ],
        [
          [0, "g", 57, 0.8],
          [0.1, "g", 64, 0.8],
          [0.2, "g", 69, 0.85],
          [0.3, "g", 73, 0.8],
          [0.42, "g", 74, 0.95],
          [0.42, "d", 86, 0.55],
          [0.42, "b", 78, 0.6],
          [0.56, "b", 81, 0.55],
          [0, "h", 45, 0.45, 1.6],
          [0.5, "w", 86, 0.55, 5, 0.35],
        ],
      ],
      discShortcut: [
        [
          [0, "gust", 0, 1],
          [0, "d", 62, 0.7],
          [0.25, "d", 69, 0.7],
          [0.5, "d", 76, 0.75],
          [0.6, "w", 88, 0.55, 4, 0.35],
          [0.9, "g", 86, 0.4],
          [0, "s", 0, 0.25, 0.3],
        ],
        [
          [0, "gust", 0, 1],
          [0, "g", 62, 0.6],
          [0.2, "d", 69, 0.6],
          [0.4, "d", 74, 0.65],
          [0.6, "d", 81, 0.6],
          [0.7, "w", 91, 0.5, -3, 0.3],
        ],
        [
          [0, "gust", 0, 1],
          [0, "d", 57, 0.6],
          [0.22, "d", 64, 0.65],
          [0.44, "d", 69, 0.7],
          [0.66, "g", 76, 0.45],
          [0.8, "w", 86, 0.5, 5, 0.3],
          [0.44, "b", 81, 0.35],
        ],
      ],
      discCamp: [
        [
          [0, "g", 50, 0.7],
          [0.03, "g", 57, 0.7],
          [0.06, "g", 62, 0.7],
          [0.09, "g", 64, 0.7],
          [0.12, "g", 69, 0.75],
          [0.5, "b", 69, 0.6],
          [0.65, "b", 67, 0.6],
          [0.8, "b", 62, 0.65],
          [0.5, "s", 0, 0.4],
          [0.8, "s", 0, 0.35],
        ],
        [
          [0, "b", 62, 0.6],
          [0.14, "b", 69, 0.6],
          [0.28, "b", 67, 0.55],
          [0.45, "g", 50, 0.6],
          [0.48, "g", 57, 0.6],
          [0.51, "g", 64, 0.65],
          [0.54, "g", 69, 0.65],
          [0.9, "d", 76, 0.4],
        ],
        [
          [0, "g", 57, 0.65],
          [0.05, "g", 64, 0.65],
          [0.1, "g", 69, 0.65],
          [0.15, "g", 71, 0.6],
          [0.45, "b", 74, 0.55],
          [0.6, "b", 69, 0.55],
          [0.45, "s", 0, 0.4],
          [0.75, "d", 81, 0.35],
        ],
      ],
      discStory: [
        [
          [0, "h", 50, 0.6, 2.6],
          [0, "h", 57, 0.45, 2.6],
          [0.3, "bell", 75, 0.45],
          [1, "bell", 74, 0.55],
          [1.5, "g", 62, 0.45],
          [1.6, "b", 50, 0.5],
        ],
        [
          [0, "h", 45, 0.55, 2.6],
          [0.2, "h", 52, 0.4, 2.4],
          [0.5, "bell", 70, 0.45],
          [1.1, "bell", 69, 0.5],
          [1.6, "g", 57, 0.45],
        ],
        [
          [0, "h", 50, 0.55, 2.4],
          [0.4, "bell", 81, 0.35],
          [0.8, "bell", 75, 0.4],
          [1.3, "bell", 74, 0.5],
          [1.5, "b", 50, 0.45],
          [1.7, "g", 62, 0.4],
        ],
      ],
      questStep: [
        [
          [0, "g", 69, 0.6],
          [0.12, "g", 74, 0.6],
          [0.12, "s", 0, 0.3],
        ],
        [
          [0, "g", 67, 0.6],
          [0.12, "g", 74, 0.6],
        ],
        [
          [0, "g", 64, 0.6],
          [0.12, "g", 69, 0.6],
          [0.12, "s", 0, 0.3],
        ],
        [
          [0, "b", 69, 0.5],
          [0.1, "g", 74, 0.6],
        ],
      ],
      actDone: [
        [
          [0, "g", 69, 0.45],
          [0.15, "g", 62, 0.45],
        ],
        [
          [0, "g", 67, 0.45],
          [0.15, "g", 62, 0.4],
          [0.15, "b", 74, 0.25],
        ],
      ],
      lostReturned: [
        [
          [0, "bell", 86, 0.5],
          [0.18, "bell", 86, 0.35],
          [0.1, "g", 62, 0.75],
          [0.2, "g", 66, 0.7],
          [0.3, "g", 69, 0.75],
          [0.45, "g", 74, 0.85],
          [0.45, "d", 78, 0.55],
          [0.6, "b", 81, 0.5],
          [0, "h", 50, 0.45, 1.6],
          [0.45, "s", 0, 0.4],
        ],
        [
          [0, "bell", 84, 0.45],
          [0.2, "bell", 84, 0.3],
          [0.1, "g", 57, 0.7],
          [0.2, "g", 62, 0.7],
          [0.3, "g", 66, 0.75],
          [0.42, "g", 69, 0.85],
          [0.42, "b", 74, 0.5],
          [0.55, "d", 81, 0.5],
          [0, "h", 45, 0.4, 1.6],
        ],
      ],
      goatCalm: [
        [
          [0, "g", 69, 0.55],
          [0.25, "g", 66, 0.55],
          [0.25, "h", 50, 0.3, 1.6],
          [0.5, "g", 62, 0.5],
        ],
        [
          [0, "g", 71, 0.5],
          [0.25, "g", 69, 0.5],
          [0.25, "h", 50, 0.3, 1.6],
          [0.5, "g", 66, 0.5],
          [0.5, "b", 74, 0.25],
        ],
      ],
      goatFret: [
        [
          [0.15, "g", 69, 0.35],
          [0.3, "g", 68, 0.3],
        ],
      ],
      questFailed: [
        [
          [0, "h", 50, 0.5, 2],
          [0.2, "g", 65, 0.6],
          [0.6, "g", 62, 0.6],
          [0.62, "b", 50, 0.4],
        ],
      ],
      questImpossible: [
        [
          [0, "bell", 62, 0.5],
          [0, "h", 50, 0.35, 1.6],
          [0.6, "bell", 57, 0.35],
        ],
      ],
      boundaryPost: [
        [
          [0, "knock", 0, 1],
          [0.22, "knock", 0, 0.8],
          [0.45, "creak", 0, 1],
        ],
      ],
      boundaryCompromise: [
        [
          [0, "g", 62, 0.7, -0.45],
          [0, "g", 69, 0.7, 0.45],
          [0.25, "g", 64, 0.65, -0.3],
          [0.25, "g", 67, 0.65, 0.3],
          [0.5, "g", 66, 0.75, -0.1],
          [0.5, "g", 66, 0.75, 0.1],
          [0.5, "d", 78, 0.5],
          [0.5, "b", 74, 0.45],
          [0, "h", 50, 0.4, 1.4],
        ],
      ],
      boundaryLabour: [
        [
          [0, "knock", 0, 1.2],
          [0.28, "knock", 0, 1.2],
          [0.56, "knock", 0, 1.2],
          [0.9, "g", 62, 0.7],
          [0.93, "g", 69, 0.7],
          [0.96, "g", 74, 0.75],
          [0.96, "s", 0, 0.35],
          [0.9, "h", 50, 0.4, 1.2],
        ],
      ],
      packFind: [
        [
          [0, "bag", 0, 0.9],
          [0.35, "rustle", 0, 1],
        ],
      ],
      packRustle: [
        [
          [0, "rustle", 0, 0.8],
          [0.3, "bag", 0, 0.45],
        ],
      ],
      packReturned: [
        [
          [0, "bag", 0, 0.6],
          [0.15, "g", 62, 0.7],
          [0.25, "g", 69, 0.7],
          [0.35, "g", 73, 0.7],
          [0.5, "g", 74, 0.85],
          [0.5, "b", 78, 0.5],
          [0.15, "h", 50, 0.4, 1.4],
        ],
      ],
      packKept: [
        [
          [0, "bag", 0, 0.55],
          [0.2, "g", 69, 0.6],
          [0.4, "g", 68, 0.55],
          [0.6, "g", 65, 0.6],
          [0.6, "h", 50, 0.3, 1.2],
        ],
      ],
      packWitness: [
        [
          [0, "h", 46, 0.5, 1.6],
          [0, "b", 45, 0.6],
          [0.3, "b", 45, 0.55],
          [0.6, "d", 63, 0.35],
          [0.75, "g", 62, 0.4],
        ],
      ],
      homeStore: [
        [[0, "bag", 0, 0.5, 0.82]],
        [
          [0, "bag", 0, 0.45, 0.9],
          [0.05, "knock", 0, 0.5],
        ],
        [[0, "bag", 0, 0.5, 0.78]],
      ],
      homeDisplay: [[[0.25, "d", 81, 0.35]]],
    };
    const LVL110 = {
      matchWin: 0.53,
      matchLose: 0.6,
      matchTie: 0.47,
      matchBest: 0.63,
      discCamp: 0.8,
      discShortcut: 2.5,
      discStory: 1.55,
      goatFret: 0.57,
      goatCalm: 0.81,
      lostReturned: 0.77,
      questFailed: 0.92,
      questImpossible: 5,
      boundaryPost: 3.7,
      boundaryCompromise: 0.55,
      boundaryLabour: 0.77,
      boundarySide: 0.84,
      packFind: 1.45,
      packReturned: 0.78,
      packWitness: 1.27,
      homeStore: 1.8,
      homeDisplay: 2.8,
      actDone: 0.9,
      tossLand: 0.52,
      tossThrow: 2.2,
      bowDraw: 3.8,
      bowRelease: 1.37,
      arrowHit: 0.9,
      arrowMiss: 2.5,
    };
    function cue110(kind, r, t, o, variant) {
      const st = STING110[kind];
      if (LVL110[kind]) r.gain.gain.value *= LVL110[kind];
      if (kind === "tossThrow") {
        const p = clamp(o.power ?? 0.6, 0, 1);
        hiss(r, t, 0.26 + 0.14 * p, 700, 2300, 0.05 + 0.07 * p, 1.2, 0.05);
        hiss(r, t, 0.2, 300, 520, 0.03, 1, 0.03);
        return;
      }
      if (kind === "tossLand") {
        const p = clamp(o.power ?? 0.6, 0, 1),
          n = Math.max(0, Math.min(9, o.skips | 0));
        let at = t + 0.45 + 0.2 * p,
          gap = 0.26 + 0.1 * p;
        for (let i = 0; i < n; i++) {
          if (
            !sprite(
              r,
              at,
              "plop",
              1 + (i % 2),
              1 + i * 0.05,
              0.9 * Math.pow(0.86, i),
            )
          ) {
            tone(
              r,
              at,
              0.08,
              950 * (1 + i * 0.05),
              320,
              0.05 * Math.pow(0.86, i),
              "sine",
              0.002,
            );
            hiss(r, at, 0.1, 1300, 500, 0.04 * Math.pow(0.86, i), 1.5, 0.003);
          }
          at += gap;
          gap *= 0.8;
        }
        if (!sprite(r, at + 0.05, "plop", 0, 0.97, n ? 0.6 : 0.85)) {
          tone(r, at, 0.18, 600, 180, 0.06, "sine", 0.003);
          hiss(r, at, 0.35, 900, 300, 0.05, 1.2, 0.004);
        }
        return;
      }
      if (kind === "bowDraw") {
        creak(r, t, 0.85, 68 + variant * 4, 104 + variant * 5, 0.045);
        hiss(r, t, 0.8, 900, 1500, 0.012, 3, 0.25);
        return;
      }
      if (kind === "bowRelease") {
        const p = clamp(o.power ?? 0.5, 0, 1);
        if (!sprite(r, t, "twang", 0, 0.92 + 0.16 * p, 0.8 * (0.6 + 0.4 * p)))
          tone(r, t, 0.3, 190, 95, 0.08, "triangle", 0.002);
        hiss(r, t + 0.02, 0.25, 2600, 900, 0.03 + 0.04 * p, 1, 0.004);
        return;
      }
      if (kind === "arrowHit") {
        const ring = o.ring || "blue",
          rate =
            { gold: 1.04, red: 1.02, blue: 1, black: 0.95, white: 0.92 }[
              ring
            ] || 1,
          v = { gold: 1, red: 0.95, blue: 0.85 }[ring] || 0.75;
        let i = Math.floor(rnd() * 6);
        if (i === lastThunk110.i) i = (i + 1 + Math.floor(rnd() * 5)) % 6;
        lastThunk110.i = i;
        if (!sprite(r, t, "thunk", i, rate, v)) {
          tone(r, t, 0.12, 150, 70, 0.12 * v, "sine", 0.002);
          hiss(r, t, 0.05, 900, 400, 0.08 * v, 1, 0.002);
        }
        if (ring === "gold")
          seq(r, t, [
            [0.03, "b", 86, 0.55],
            [0.13, "d", 93, 0.45],
            [0.13, "s", 0, 0.3],
          ]);
        else if (ring === "red") seq(r, t, [[0.04, "b", 81, 0.4]]);
        return;
      }
      if (kind === "arrowMiss") {
        hiss(r, t, 0.4, 1800, 400, 0.05, 1, 0.01);
        tone(r, t + 0.32, 0.12, 90, 60, 0.05, "sine", 0.003);
        hiss(r, t + 0.32, 0.15, 600, 300, 0.04, 1, 0.003);
        return;
      }
      if (kind === "goatFret") {
        goatCall(r, t, 1.2, 0.9, 1.4);
        goatCall(r, t + 0.7, 1.25, 0.7, 1);
        seq(r, t, st[0]);
        return;
      }
      if (kind === "goatCalm") {
        goatCall(r, t, 0.94, 0.5, 1.6);
        seq(r, t + 0.35, st[variant % st.length]);
        return;
      }
      if (kind === "boundarySide") {
        const s = o.side < 0 ? -1 : 1;
        seq(r, t, [
          [0, "g", 62, 0.7, 0.4 * s],
          [0.18, "g", 69, 0.75, 0.4 * s],
          [0.36, "g", 74, 0.8, 0.4 * s],
          [0.4, "d", 63, 0.3, -0.5 * s],
          [0.8, "d", 63, 0.2, -0.5 * s],
          [0, "h", 50, 0.35, 1.2],
        ]);
        return;
      }
      if (kind === "homeDisplay") {
        hiss(r, t, 0.12, 1400, 700, 0.05, 1.5, 0.004);
        tone(r, t + 0.01, 0.1, 900, 700, 0.03, "triangle", 0.002);
        tone(r, t + 0.02, 0.2, 160, 120, 0.06, "sine", 0.003);
        seq(r, t, st[0]);
        return;
      }
      if (kind === "postCreak") {
        creak(r, t, 0.7 + rnd() * 0.5, 80 + rnd() * 20, 100 + rnd() * 30, 0.09);
        return;
      }
      if (kind === "clothFlap") {
        for (let i = 0, n = 2 + Math.floor(rnd() * 3); i < n; i++)
          hiss(
            r,
            t + i * (0.16 + rnd() * 0.1),
            0.14,
            600 + rnd() * 500,
            1600,
            0.12,
            1.8,
            0.01,
          );
        return;
      }
      if (kind === "potClink") {
        const m = 79 + Math.floor(rnd() * 5);
        ping(r, t, m, 0.075, 0.3, POT, 0);
        if (rnd() < 0.6)
          ping(
            r,
            t + 0.18 + rnd() * 0.2,
            m + (rnd() < 0.5 ? 1 : -2),
            0.055,
            0.25,
            POT,
            0,
          );
        return;
      }
      if (kind === "stoneHum") {
        const f = 72 + rnd() * 6;
        tone(r, t, 3, f, f, 0.05, "sine", 1.2, 0);
        tone(r, t, 3, f * 1.006, f * 1.006, 0.035, "sine", 1.2, 0);
        tone(r, t, 3, f * 3.01, f * 3, 0.02, "sine", 1.4, 0);
        tone(r, t, 3, f * 5.02, f * 5, 0.008, "sine", 1.6, 0);
        hiss(r, t, 3, 340, 300, 0.035, 8, 1.2);
        return;
      }
      if (st) {
        const list = st[variant % st.length];
        if (kind === "questStep" && o.quest) {
          const extra = {
            lostAnimal: [[0.2, "b", 81, 0.35]],
            boundary: [[0.2, "knock", 0, 0.6]],
            pack: [[0, "bag", 0, 0.35]],
          }[o.quest];
          seq(r, t, extra || []);
        }
        seq(r, t, list, 0, o.pan || 0);
        if (o.rival && kind === "matchWin")
          seq(r, t, [
            [0.75, "g", 57, 0.6, 0.45],
            [0.9, "g", 62, 0.55, 0.45],
          ]);
        else if (o.rival && kind === "matchLose")
          seq(r, t, [
            [0.7, "g", 74, 0.6, 0.45],
            [0.8, "g", 76, 0.6, 0.45],
            [0.92, "g", 78, 0.65, 0.45],
            [0.92, "s", 0, 0.4],
          ]);
      }
    }
    function cleanup() {
      const now = ctx.currentTime;
      for (const r of active) if (now >= r.end) free(r);
    }
    function recordedEffect(r, t, clip, options) {
      const src = ctx.createBufferSource(), gain = ctx.createGain();
      src.buffer = clip.buffer;
      // Preserve species pitch. Small variation is limited to material foley.
      const animal = NATURE.has(options.kind);
      const rate = animal ? 1 : 0.98 + rnd() * 0.04;
      src.playbackRate.value = rate;
      const duration = Math.min(clip.duration, clip.buffer.duration - clip.offset, options.maxDuration ?? (options.item === "knife" || options.item === "dagger" ? .22 : Infinity));
      const level = .55 * (options.sampleLevel ?? 1);
      const end = t + duration / rate;
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(level, t + Math.min(.008, duration / 4));
      gain.gain.setValueAtTime(level, Math.max(t + .008, end - .025));
      gain.gain.linearRampToValueAtTime(0, end);
      src.connect(gain); gain.connect(r.gain);
      src.start(t, clip.offset, duration); src.stop(end + .01);
      r.sources.push(src); r.nodes.push(src, gain); r.end = r.recording ? Math.max(r.end, end + .1) : end + .1;
      r.recording = r.recording ? r.recording + "+" + clip.asset : clip.asset;
    }
    function play(kind, position = {}, options = {}) {
      const category = categoryOf(kind);
      if (disposed) return false;
      cleanup();
      if (kind === "fireCrackle") {
        fireAt = ctx.currentTime;
        fireLvl = Math.max(fireLvl * 0.9, clamp(options.level ?? 0.6, 0, 1.2));
      }
      if (AMB_COVERS[kind] && !options.authored && !options.entityCue && covered(kind)) return false;
      if (
        state.night106 > 0 &&
        !options.authored &&
        ["bird", "birdAnswer", "dove", "gull", "cicada"].includes(kind)
      )
        return false;
      if (
        !LABELS[kind] ||
        !state.enabled ||
        state[category] === false ||
        (ctx.state === "suspended" && typeof ctx.startRendering !== "function")
      )
        return false;
      const now = ctx.currentTime,
        key = options.key || kind,
        limit =
          options.cooldown ??
          (kind === "shriek" ? 3 : kind === "breath" ? 1.5 : 0.12);
      if ((cooldowns.get(key) ?? -Infinity) + limit > now) return false;
      let present = 0,
        old = null,
        spare = null;
      for (const r2 of active) {
        if (r2.stopping || r2.start > now + 0.25) continue;
        present++;
        if (!old && r2.category === "nature") old = r2;
        else if (!spare && !r2.priority) spare = r2;
      }
      if (present >= VOICE_BUDGET) {
        const prio = PRIORITY.has(kind);
        const victim = old || (prio ? spare : null);
        if ((category === "nature" && !prio) || !victim) {
          if (!prio) return false;
        } else {
          victim.stopping = true;
          victim.gain.gain.setTargetAtTime(0, now, 0.025);
          victim.end = now + 0.12;
        }
      }
      cooldowns.set(key, now);
      const t = Math.max(now, options.when ?? now + 0.015);
      const variant = options.variant ?? Math.floor(rnd() * 4),
        identity = position.id ?? options.seed;
      const p =
        identity === void 0
          ? 0.93 + rnd() * 0.14
          : 0.92 + hash(identity) * 0.16;
      const pos = { ...position };
      if (Number.isFinite(options.pan)) pos.pan = options.pan;
      if (fromSky && !options.entityCue && !ROOM_KINDS.has(kind) && state.zone !== "house") pos.outside = true;
      if (
        category === "nature" &&
        !options.authored &&
        !["roofRain", "fireCrackle", "roomCreak", "doorDraught"].includes(kind)
      )
        pos.gain =
          (pos.gain ?? 1) *
          (state.inside ? 0.22 : 1) *
          (1 - clamp(state.rain || 0, 0, 0.8) * 0.45);
      if (Number.isFinite(options.level))
        pos.gain = (pos.gain ?? 1) * clamp(options.level, 0, 1.5);
      const r = route(category, pos, t, 8);
      r.group = options.group || null;
      r.priority = PRIORITY.has(kind);
      if (kind === "selaVoice") r.gain.gain.value *= 3.2;
      const fieldRecording = sfxBank?.pick(kind, options);
      const shotSlot = SHOT_OF[kind],
        recorded = shotSlot && shotBuf(shotSlot);
      if (fieldRecording) {
        recordedEffect(r, t, fieldRecording, { ...options, kind });
        if (kind === "hitBlade" && options.item === "axe") {
          const edge = sfxBank.pick("hitBlade");
          if (edge) recordedEffect(r, t, edge, { kind, maxDuration: .18, sampleLevel: .3 });
        }
      }
      else if (recorded)
        sample(
          r,
          t,
          recorded,
          shotSlot,
          SHOT_LEVEL * (kind === "goat" ? 0.5 : 0.45),
        );
      else if (LABELS110[kind]) cue110(kind, r, t, options, variant);
      else if (kind === "bird") {
        const f = ([1900, 2350, 2850, 2100][variant % 4] + rnd() * 220) * p;
        for (let i = 0; i < 3; i++) {
          const at = t + i * 0.17;
          tone(
            r,
            at,
            0.18,
            f * (1 + i * 0.05),
            f * (variant % 2 ? (i === 1 ? 1.12 : 0.86) : i === 1 ? 0.82 : 1.25),
            0.032 / (1 + i * 0.2),
            "sine",
            0.015,
            8,
          );
          tone(r, at, 0.12, f * 2, f * 2.1, 0.003);
        }
      } else if (kind === "cricket") {
        const f = 4100 + rnd() * 1e3;
        for (let i = 0; i < 5; i++)
          tone(r, t + i * 0.075, 0.04, f, f * 1.01, 0.009, "sine", 0.005);
      } else if (kind === "owl") {
        tone(r, t, 0.45, 430, 365, 0.038, "sine", 0.08, 3);
        tone(r, t + 0.58, 0.7, 405, 320, 0.03, "sine", 0.1, 3);
      } else if (kind === "frog") {
        for (let i = 0; i < 3; i++) {
          tone(
            r,
            t + i * 0.26,
            0.19,
            180 * p,
            145 * p,
            0.045,
            "triangle",
            0.025,
            14,
          );
          hiss(r, t + i * 0.26, 0.13, 650, 450, 0.025, 5);
        }
      } else if (kind === "leaves")
        hiss(r, t, 3.5, 2600, 1100, 0.042, 0.6, 0.65, "highpass");
      else if (kind === "water") {
        hiss(r, t, 2.8, 600, 240, 0.08, 0.7, 0.5);
        for (let i = 0; i < 4; i++)
          tone(r, t + 0.4 + i * 0.28, 0.11, 1200 - i * 120, 450, 0.01);
      } else if (kind === "goat") {
        vowel(r, t, 0.75, 310 * p, 240 * p, 0.19, true, "goat");
        if (variant % 2 === 0)
          vowel(r, t + 0.95, 0.55, 280 * p, 230 * p, 0.11, true, "goat");
      } else if (kind === "horse") {
        vowel(r, t, 1.35, 520 * p, 240 * p, 0.21, true, "horse");
        hiss(r, t + 1.3, 0.45, 1500, 650, 0.08, 1.5, 0.03);
      } else if (kind === "deer")
        vowel(r, t, 0.65, 240 * p, 145 * p, 0.13, true, "deer");
      else if (kind === "breath") {
        hiss(r, t, 0.85, 850, 1450, 0.095, 2, 0.3);
        hiss(r, t + 1.05, 1.1, 1300, 600, 0.075, 2, 0.25);
      } else if (kind === "whisper") {
        for (let i = 0; i < 4; i++) {
          hiss(r, t + i * 0.23, 0.24, 1400 + i * 260, 900, 0.075, 3, 0.05);
          if (i % 2 === 0) vowel(r, t + i * 0.23, 0.23, 115, 90, 0.033);
        }
      } else if (kind === "cry") {
        vowel(r, t, 1.8, 360 * p, 180 * p, 0.19);
        vowel(r, t + 2.1, 1.45, 294 * p, 196 * p, 0.12);
        hiss(r, t + 1.75, 0.35, 1e3, 750, 0.07, 2, 0.1);
      } else if (kind === "selaVoice") {
        let take = Math.floor(rnd() * 4);
        if (take === lastSela) take = (take + 1 + Math.floor(rnd() * 3)) % 4;
        lastSela = take;
        const f = (218 + rnd() * 30) * p,
          I = [
            [380, 6, 0.6],
            [2150, 9, 0.34],
            [2900, 10, 0.12],
          ],
          A = [
            [820, 5, 0.6],
            [1250, 6, 0.32],
            [2750, 9, 0.1],
          ],
          O = [
            [520, 5, 0.6],
            [920, 6, 0.3],
            [2500, 9, 0.08],
          ];
        if (take === 0) {
          sing(r, t, 0.42, f * 1.04, f * 1.13, f * 0.97, 0.12, I);
          hiss(r, t + 0.44, 0.08, 1800, 1400, 0.03, 2, 0.01);
          sing(r, t + 0.54, 0.78, f * 0.96, f, f * 0.72, 0.11, A, true);
        } else if (take === 1) {
          sing(r, t, 1.5, f * 0.9, f * 1.08, f * 0.66, 0.11, A, rnd() < 0.7);
          hiss(r, t + 1.55, 0.5, 900, 1300, 0.05, 1.5, 0.2);
        } else if (take === 2) {
          sing(r, t, 0.5, f, f * 1.02, f * 0.94, 0.07, O, false, 0.12);
          sing(
            r,
            t + 0.6,
            0.5,
            f * 1.12,
            f * 1.14,
            f * 1.06,
            0.07,
            O,
            false,
            0.12,
          );
          sing(
            r,
            t + 1.2,
            0.9,
            f * 0.94,
            f * 0.95,
            f * 0.6,
            0.075,
            O,
            true,
            0.12,
          );
        } else {
          for (let i = 0; i < 3; i++)
            hiss(r, t + i * 0.32, 0.3, 2300 + i * 200, 1500, 0.06, 3.5, 0.06);
          sing(r, t + 1, 0.6, f * 0.98, f, f * 0.7, 0.05, A, true, 0.6);
        }
        if (rnd() < 0.5) vowel(r, t + 2.2, 0.5, 95 * p, 70 * p, 0.05, true);
      } else if (kind === "shriek") {
        vowel(r, t, 1.05, 430 * p, 240, 0.3, true);
        tone(r, t + 0.05, 0.8, 650, 340, 0.018, "sine", 0.09, 22);
        hiss(r, t, 0.65, 2200, 1300, 0.065, 1, 0.09);
      } else if (kind === "twig") {
        hiss(r, t, 0.035, 3200, 1800, 0.22, 0.7, 0.004, "highpass");
        tone(r, t, 0.07, 240, 100, 0.045, "triangle", 0.003);
      } else if (kind === "heart") {
        tone(r, t, 0.15, 61, 43, 0.11, "sine", 0.015);
        tone(r, t + 0.22, 0.15, 56, 40, 0.085, "sine", 0.015);
      } else if (kind === "sting") {
        hiss(r, t, 0.07, 1800, 700, 0.08);
        tone(r, t, 1.8, 73.42, 69.3, 0.045, "triangle", 0.1);
        vowel(r, t + 0.18, 0.9, 160, 130, 0.045);
      } else if (kind === "knock") {
        if (options.soft) {
          const m = 110 + rnd() * 20;
          hiss(r, t, 0.028, 1300, 800, 0.1, 1.6, 0.002);
          tone(r, t, 0.2, m * 3, m * 2.8, 0.05, "triangle", 0.002);
        } else knockTake(r, t, options.door || position.door, options.n || 1);
      } else if (kind === "breach") {
        hiss(r, t, 0.48, 650, 180, 0.22, 0.7, 0.008);
        tone(r, t, 0.3, 92, 47, 0.15, "triangle", 0.008);
        for (let i = 0; i < 4; i++)
          hiss(r, t + i * 0.075, 0.07, 2500, 800, 0.06, 1, 0.006);
        vowel(r, t + 0.28, 1.2, 510, 330, 0.24, true);
      } else if (kind === "repair") {
        for (let i = 0; i < 3; i++)
          tone(r, t + i * 0.23, 0.12, 230, 145, 0.08, "triangle", 0.005);
        tone(r, t + 0.9, 0.4, 170, 100, 0.06, "triangle", 0.015);
      } else if (kind === "supper") {
        for (let i = 0; i < 5; i++) {
          tone(
            r,
            t + i * 0.32,
            0.22,
            760 + i * 83,
            760 + i * 83,
            0.027,
            "sine",
            0.004,
          );
          hiss(r, t + i * 0.25, 0.4, 650, 450, 0.016, 1, 0.1);
        }
      } else if (kind === "parcel")
        hiss(r, t, 1.2, 2800, 1100, 0.065, 0.7, 0.09, "highpass");
      else if (kind === "chronicle")
        for (let i = 0; i < 7; i++)
          hiss(r, t + i * 0.2, 0.13, 2400, 1700, 0.04, 3, 0.015, "highpass");
      else if (kind === "fuel") {
        hiss(r, t, 1.6, 350, 1900, 0.12, 0.7, 0.3);
        for (let i = 0; i < 5; i++)
          hiss(r, t + i * 0.18, 0.035, 3500, 2e3, 0.035, 1, 0.003, "highpass");
      } else if (kind === "morning" || kind === "rescue") {
        [293.66, 440, 523.25].forEach((f, i) =>
          tone(r, t + i * 0.4, 2.4, f, f, 0.045 - i * 0.007, "sine", 0.05),
        );
      } else if (kind === "loss") {
        for (const [f, v] of [
          [293.66, 0.05],
          [810.5, 0.012],
          [1585, 0.005],
        ])
          tone(r, t, 4.5, f, f, v, "sine", 0.02);
      } else if (kind === "stone") {
        hiss(r, t, 0.75, 1400, 450, 0.055, 1.5, 0.08);
        tone(r, t + 0.22, 1.4, 146.83, 146.83, 0.025);
      } else if (kind === "dove") {
        tone(r, t, 0.65, 350 * p, 310 * p, 0.032, "sine", 0.11, 2);
        tone(r, t + 0.8, 0.9, 325 * p, 285 * p, 0.035, "sine", 0.13, 2);
      } else if (kind === "birdAnswer") {
        for (let i = 0; i < 4; i++)
          tone(
            r,
            t + i * 0.22,
            0.19,
            (1350 + i * 170) * p,
            (1900 - i * 110) * p,
            0.019,
            "sine",
            0.025,
            6,
          );
      } else if (kind === "cicada") {
        for (let i = 0; i < 8; i++)
          hiss(r, t + i * 0.22, 0.2, 5400, 6200, 0.024, 3, 0.03);
      } else if (kind === "stream") {
        hiss(r, t, 4.5, 900, 460, 0.075, 0.65, 0.65);
        for (let i = 0; i < 8; i++)
          tone(
            r,
            t + i * 0.42,
            0.09,
            950 + rnd() * 750,
            450,
            0.012,
            "sine",
            0.008,
          );
      } else if (kind === "shoreWash") {
        hiss(r, t, 5, 380, 120, 0.11, 0.5, 1.1);
        hiss(r, t + 0.4, 4.4, 1700, 650, 0.035, 0.7, 0.9, "highpass");
      } else if (kind === "roofRain") {
        for (let i = 0; i < 12; i++) {
          const at = t + i * 0.18;
          tone(r, at, 0.075, 500 + rnd() * 650, 340, 0.017, "triangle", 0.004);
          hiss(r, at, 0.045, 2600, 1300, 0.014, 1, 0.004);
        }
      } else if (kind === "drip") {
        for (let i = 0; i < 3; i++) {
          tone(
            r,
            t + i * 0.61,
            0.12,
            1800 - i * 260,
            500,
            0.019,
            "sine",
            0.005,
          );
          hiss(r, t + i * 0.61, 0.045, 1700, 900, 0.012, 1, 0.003);
        }
      } else if (kind === "gust") {
        hiss(r, t, 4.8, 600, 1800, 0.07, 0.55, 0.9);
        hiss(r, t + 0.4, 3.8, 3500, 1600, 0.045, 0.7, 0.8, "highpass");
      } else if (kind === "fireCrackle") {
        hiss(
          r,
          t,
          0.045,
          3500 + rnd() * 1800,
          1800,
          0.095,
          0.7,
          0.003,
          "highpass",
        );
        tone(r, t, 0.07, 130 + rnd() * 80, 65, 0.027, "triangle", 0.003);
      } else if (kind === "woodWork") {
        for (let i = 0; i < 3; i++) {
          tone(
            r,
            t + i * 0.31,
            0.12,
            260 - i * 20,
            145,
            0.09,
            "triangle",
            0.004,
          );
          hiss(r, t + i * 0.31, 0.04, 1500, 700, 0.045, 1.2, 0.003);
        }
      } else if (kind === "rope") {
        for (let i = 0; i < 5; i++) {
          hiss(r, t + i * 0.21, 0.23, 1100, 450, 0.055, 3, 0.06);
          tone(r, t + i * 0.21, 0.15, 150, 125, 0.02, "triangle", 0.03);
        }
      } else if (kind === "page") {
        hiss(r, t, 0.85, 3600, 1500, 0.05, 0.6, 0.12, "highpass");
        hiss(r, t + 0.7, 0.25, 1400, 650, 0.023, 1, 0.03);
      } else if (kind === "paleSob") {
        for (let i = 0; i < 3; i++) {
          vowel(r, t + i * 0.67, 0.42, (210 - i * 15) * p, 140 * p, 0.12);
          hiss(r, t + 0.44 + i * 0.67, 0.2, 1200, 900, 0.07, 2, 0.07);
        }
      } else if (kind === "paleRattle") {
        hiss(r, t, 1.5, 650, 1100, 0.09, 3, 0.35);
        for (let i = 0; i < 5; i++)
          vowel(r, t + 0.16 + i * 0.18, 0.17, 88 * p, 70 * p, 0.025, true);
      } else if (kind === "rainRoad") {
        hiss(r, t, 4, 2600, 1300, 0.08, 0.8, 0.5, "highpass");
        for (let i = 0; i < 7; i++)
          hiss(r, t + i * 0.44, 0.11, 450, 220, 0.045, 1, 0.01);
      } else if (kind === "horseBreath") {
        hiss(r, t, 1.1, 750, 1400, 0.11, 2, 0.3);
        hiss(r, t + 1.3, 0.75, 1500, 600, 0.09, 2, 0.2);
      } else if (kind === "leather") {
        for (let i = 0; i < 3; i++) {
          hiss(r, t + i * 0.37, 0.38, 650, 1100, 0.065, 4, 0.08);
          tone(r, t + i * 0.37, 0.31, 135, 118, 0.017, "triangle", 0.07);
        }
      } else if (kind === "coins") {
        for (let i = 0; i < 6; i++) {
          const at = t + i * 0.11;
          const f = 1700 + rnd() * 1800;
          tone(r, at, 0.25, f, f, 0.028, "sine", 0.003);
          tone(r, at, 0.14, f * 1.73, f * 1.73, 0.009, "sine", 0.003);
        }
        hiss(r, t, 0.9, 2600, 1e3, 0.028, 0.6, 0.13, "highpass");
      } else if (kind === "wax") {
        hiss(r, t, 0.8, 950, 600, 0.043, 2.5, 0.12);
        hiss(r, t + 0.55, 0.13, 2200, 1400, 0.02, 2, 0.012);
      } else if (kind === "hullCreak") {
        tone(r, t, 3.4, 95, 130, 0.04, "triangle", 0.5, 2);
        tone(r, t + 0.4, 2.6, 152, 105, 0.026, "sine", 0.45, 3);
        hiss(r, t + 0.4, 2.4, 450, 650, 0.035, 5, 0.3);
      } else if (kind === "linen") {
        hiss(r, t, 1.3, 3800, 1700, 0.045, 0.7, 0.18, "highpass");
        hiss(r, t + 0.9, 0.7, 1900, 900, 0.025, 0.8, 0.1);
      } else if (kind === "gull") {
        tone(r, t, 0.65, 1150, 780, 0.05, "sine", 0.08, 30);
        tone(r, t + 0.8, 0.45, 900, 650, 0.032, "sine", 0.08, 20);
      } else if (kind === "oars") {
        for (let i = 0; i < 2; i++) {
          hiss(r, t + i * 1.5, 0.9, 700, 300, 0.08, 0.7, 0.18);
          tone(r, t + i * 1.5, 0.19, 175, 105, 0.035, "triangle", 0.01);
        }
      } else if (kind === "shipBell") {
        for (const [f, v] of [
          [740, 0.045],
          [2042, 0.016],
          [3996, 0.006],
        ])
          tone(r, t, 4.2, f, f, v, "sine", 0.008);
      } else if (kind === "wetCough") {
        hiss(r, t, 0.16, 850, 1250, 0.1, 2, 0.015);
        vowel(r, t + 0.07, 0.22, 130 * p, 90 * p, 0.1, true);
        hiss(r, t + 0.35, 0.23, 1400, 650, 0.075, 2, 0.02);
      } else if (kind === "clayBowl") {
        tone(r, t, 0.35, 690, 690, 0.042, "sine", 0.004);
        tone(r, t, 0.22, 1210, 1210, 0.017, "sine", 0.004);
        hiss(r, t, 0.045, 1e3, 600, 0.025, 0.8, 0.003);
      } else if (kind === "broth") {
        for (let i = 0; i < 5; i++)
          tone(
            r,
            t + i * 0.47,
            0.07,
            740 + rnd() * 500,
            350,
            0.014,
            "sine",
            0.004,
          );
      } else if (kind === "quillKnife") {
        for (let i = 0; i < 3; i++)
          hiss(r, t + i * 0.29, 0.18, 3100, 1800, 0.04, 4, 0.025);
      } else if (kind === "charcoal") {
        for (let i = 0; i < 4; i++)
          hiss(r, t + i * 0.27, 0.18, 1700, 900, 0.045, 3, 0.025, "highpass");
      } else if (kind === "bedFrame") {
        tone(r, t, 0.75, 160, 110, 0.045, "triangle", 0.08, 1);
        hiss(r, t + 0.05, 0.45, 700, 450, 0.03, 4, 0.1);
      } else if (kind === "doorBar") {
        hiss(r, t, 0.38, 520, 1150, 0.09, 3, 0.05);
        tone(r, t + 0.4, 0.25, 122, 86, 0.15, "sine", 0.003);
        hiss(r, t + 0.4, 0.05, 950, 500, 0.15, 1.2, 0.002);
        tone(r, t + 0.4, 0.18, 330, 290, 0.07, "triangle", 0.002);
        tone(r, t + 0.48, 0.16, 140, 100, 0.08, "sine", 0.003);
        hiss(r, t + 0.48, 0.04, 1200, 700, 0.07, 1.4, 0.002);
      } else if (kind === "doorUnbar") {
        tone(r, t, 0.12, 300, 260, 0.05, "triangle", 0.002);
        hiss(r, t, 0.04, 1e3, 600, 0.07, 1.2, 0.002);
        hiss(r, t + 0.12, 0.35, 1150, 520, 0.07, 3, 0.04);
      } else if (kind === "lampLight") {
        const n = 2 + (variant % 2);
        for (let i = 0; i < n; i++) {
          hiss(r, t + i * 0.14, 0.02, 4300, 3100, 0.09, 2, 0.001, "highpass");
          tone(r, t + i * 0.14, 0.03, 2600, 2200, 0.015, "square", 0.001);
        }
        hiss(
          r,
          t + n * 0.14 + 0.08,
          0.9,
          280,
          1300,
          0.08,
          0.8,
          0.25,
          "lowpass",
        );
        hiss(r, t + n * 0.14 + 0.3, 1.3, 1800, 1200, 0.018, 1, 0.3);
      } else if (kind === "lampGutter") {
        for (let i = 0; i < 6; i++) {
          const at = t + rnd() * 1.4;
          hiss(
            r,
            at,
            0.03,
            2400 + rnd() * 1600,
            1500,
            0.05,
            1,
            0.002,
            "highpass",
          );
        }
        hiss(r, t + 0.2, 0.7, 420, 240, 0.05, 1, 0.15, "lowpass");
      } else if (kind === "shutter") {
        tone(r, t, 0.36, 330 * p, 420 * p, 0.028, "triangle", 0.06, 4);
        hiss(r, t + 0.38, 0.04, 1200, 700, 0.12, 1.5, 0.002);
        tone(r, t + 0.38, 0.1, 190, 140, 0.06, "triangle", 0.002);
      } else if (kind === "doorDraught") {
        hiss(r, t, 4, 880 * p, 1380 * p, 0.028, 8, 1.3);
        hiss(r, t, 4.5, 300, 520, 0.05, 0.7, 1.3, "lowpass");
      } else if (kind === "surfNight") {
        hiss(r, t, 6, 320, 110, 0.14, 0.5, 1.8, "lowpass");
        hiss(r, t + 0.6, 5, 1500, 600, 0.04, 0.7, 1.2, "highpass");
        tone(r, t + 0.3, 1.2, 62, 46, 0.04, "sine", 0.3);
      } else if (kind === "hitFist") {
        const h = options.heavy ? 1.4 : 1;
        hiss(r, t, 0.025, 2600 + rnd() * 600, 1500, 0.16 * h, 1.2, 0.001);
        hiss(r, t, 0.12 * h, 700, 250, 0.2 * h, 0.8, 0.002, "lowpass");
        tone(r, t, 0.1 * h, 140, 70, 0.12 * h, "sine", 0.002);
        if (options.zone === "head")
          tone(r, t, 0.05, 900, 600, 0.03, "triangle", 0.001);
      } else if (kind === "hitStool") {
        tone(r, t, 0.18, 520 * p, 500 * p, 0.11, "triangle", 0.001);
        tone(r, t, 0.12, 1310 * p, 1290 * p, 0.05, "sine", 0.001);
        tone(r, t + 0.01, 0.25, 233, 220, 0.07, "triangle", 0.002);
        hiss(r, t, 0.03, 3e3, 2e3, 0.09, 1.5, 0.001);
        tone(r, t + 0.07, 0.06, 610, 600, 0.03, "triangle", 0.001);
        tone(r, t + 0.13, 0.05, 580, 570, 0.02, "triangle", 0.001);
        hiss(r, t, 0.1, 600, 250, 0.12, 0.8, 0.002, "lowpass");
      } else if (kind === "hitJar") {
        tone(r, t, 0.16, 720 * p, 700 * p, 0.1, "sine", 0.001);
        tone(r, t, 0.1, 1650 * p, 1600 * p, 0.05, "sine", 0.001);
        hiss(r, t, 0.02, 2200, 1600, 0.09, 4, 0.001);
        hiss(r, t, 0.1, 600, 250, 0.1, 0.8, 0.002, "lowpass");
        if (options.broke)
          for (let i = 0; i < 9; i++) {
            const at = t + 0.02 + rnd() * 0.28,
              f = 2500 + rnd() * 3e3;
            tone(r, at, 0.05, f, f * 0.95, 0.02, "sine", 0.001);
            if (i % 3 === 0)
              hiss(r, at, 0.06, 4200, 3e3, 0.04, 1, 0.001, "highpass");
          }
      } else if (kind === "hitLog") {
        tone(r, t, 0.3, 180 * p, 150 * p, 0.16, "triangle", 0.002);
        tone(r, t, 0.2, 410 * p, 390 * p, 0.08, "sine", 0.002);
        hiss(r, t, 0.18, 900, 300, 0.22, 0.7, 0.002, "lowpass");
        hiss(r, t, 0.08, 2200, 1400, 0.07, 1, 0.001);
      } else if (kind === "hitBlade") {
        hiss(r, t, 0.12, 5200, 2500, 0.08, 1, 0.002, "highpass");
        tone(r, t, 0.25, 3150, 3100, 0.022, "sine", 0.001);
        tone(r, t, 0.2, 4400, 4380, 0.01, "sine", 0.001);
        hiss(r, t, 0.08, 700, 300, 0.08, 0.8, 0.002, "lowpass");
      } else if (kind === "block") {
        if (options.item && options.item !== "fist") {
          tone(r, t, 0.14, 460, 430, 0.08, "triangle", 0.001);
          hiss(r, t, 0.03, 2200, 1400, 0.08, 1.2, 0.001);
        } else {
          hiss(r, t, 0.06, 900, 500, 0.17, 1, 0.001, "lowpass");
          hiss(r, t, 0.15, 2500, 1500, 0.045, 0.8, 0.01);
          tone(r, t, 0.07, 200, 140, 0.06, "sine", 0.002);
        }
      } else if (kind === "parry") {
        hiss(r, t, 0.02, 3600, 2600, 0.18, 2, 0.001);
        tone(r, t, 0.09, 1250, 1180, 0.05, "triangle", 0.001);
        tone(r, t, 0.05, 2480 * p, 2400 * p, 0.03, "square", 0.001);
        hiss(r, t + 0.03, 0.2, 3e3, 1200, 0.05, 0.7, 0.02, "highpass");
      } else if (kind === "grab") {
        hiss(r, t, 0.35, 1700, 900, 0.09, 2.5, 0.04);
        tone(r, t, 0.2, 160, 130, 0.03, "triangle", 0.02);
        hiss(r, t + 0.05, 0.08, 600, 300, 0.1, 0.8, 0.002, "lowpass");
      } else if (kind === "grabBreak") {
        hiss(r, t, 0.18, 2600, 1e3, 0.1, 1.2, 0.01);
        hiss(r, t + 0.1, 0.1, 500, 250, 0.14, 0.8, 0.002, "lowpass");
      } else if (kind === "bodyDown") {
        hiss(r, t, 0.14, 560, 200, 0.2, 0.8, 0.002, "lowpass");
        tone(r, t, 0.14, 96 * p, 60, 0.11, "sine", 0.002);
        hiss(r, t + 0.05, 0.12, 1700, 900, 0.04, 1, 0.01);
      } else if (kind === "dodge") {
        hiss(r, t, 0.18, 800, 2600, 0.07, 0.9, 0.03);
        hiss(r, t + 0.13, 0.07, 3200, 2200, 0.035, 1.5, 0.004, "highpass");
      } else if (kind === "koFall") {
        hiss(r, t, 0.1, 620, 250, 0.22, 0.8, 0.002, "lowpass");
        tone(r, t, 0.12, 110, 70, 0.12, "sine", 0.002);
        hiss(r, t + 0.42, 0.18, 520, 180, 0.3, 0.7, 0.002, "lowpass");
        tone(r, t + 0.42, 0.2, 85, 50, 0.18, "sine", 0.002);
        hiss(r, t + 0.44, 0.2, 1600, 800, 0.06, 1, 0.01);
        hiss(r, t + 0.55, 1.1, 1800, 900, 0.035, 0.6, 0.2, "highpass");
        vowel(r, t + 0.6, 0.5, 110 * p, 80 * p, 0.04, true, "crowd");
      } else if (kind === "koWake") {
        hiss(r, t, 0.45, 700, 2e3, 0.12, 1.5, 0.25);
        hiss(r, t + 0.7, 0.12, 900, 1300, 0.12, 2, 0.01);
        vowel(r, t + 0.72, 0.18, 140 * p, 100 * p, 0.08, true, "crowd");
        hiss(r, t + 1.1, 0.6, 2400, 1400, 0.05, 0.8, 0.1, "highpass");
      } else if (kind === "crowd") {
        for (let i = 0; i < 4; i++)
          vowel(
            r,
            t + i * 0.55 + rnd() * 0.3,
            0.5 + rnd() * 0.4,
            (110 + rnd() * 120) * p,
            (100 + rnd() * 90) * p,
            0.032,
            false,
            "crowd",
          );
        hiss(r, t, 2.6, 700, 900, 0.022, 1.2, 0.4);
      } else if (kind === "crowdGasp") {
        hiss(r, t, 0.5, 800, 2200, 0.09, 1, 0.15);
        for (let i = 0; i < 3; i++)
          vowel(
            r,
            t + 0.05 * i,
            0.35,
            (150 + i * 40) * p,
            (190 + i * 40) * p,
            0.04,
            false,
            "crowd",
          );
      } else if (kind === "crowdCheer") {
        for (let i = 0; i < 5; i++)
          vowel(
            r,
            t + i * 0.09 + rnd() * 0.1,
            0.6,
            (160 + rnd() * 90) * p,
            (220 + rnd() * 80) * p,
            0.04,
            true,
            "crowd",
          );
        hiss(r, t, 0.9, 900, 1400, 0.04, 1, 0.1);
      } else if (kind === "weaponGrab") {
        if (options.item === "jar") {
          tone(r, t, 0.2, 900, 880, 0.04, "sine", 0.002);
          tone(r, t, 0.12, 2100, 2080, 0.015, "sine", 0.002);
        } else {
          hiss(r, t, 0.25, 600, 1e3, 0.07, 2.5, 0.03);
          tone(r, t + 0.22, 0.12, 300, 260, 0.06, "triangle", 0.002);
        }
      } else if (kind === "weaponBreak") {
        if (options.item === "jar")
          for (let i = 0; i < 10; i++) {
            const at = t + rnd() * 0.3,
              f = 2400 + rnd() * 3200;
            tone(r, at, 0.06, f, f * 0.96, 0.022, "sine", 0.001);
            if (i % 3 === 0)
              hiss(r, at, 0.08, 4e3, 2800, 0.05, 1, 0.001, "highpass");
          }
        else {
          tone(r, t, 0.12, 400, 150, 0.1, "triangle", 0.001);
          for (let i = 0; i < 7; i++)
            hiss(
              r,
              t + rnd() * 0.2,
              0.03,
              1500 + rnd() * 2500,
              1200,
              0.06,
              1.5,
              0.001,
            );
        }
      } else if (kind === "bucket") {
        tone(r, t, 0.6, 220, 260, 0.025, "triangle", 0.1, 4);
        tone(r, t + 0.7, 0.6, 230, 270, 0.022, "triangle", 0.1, 4);
        hiss(r, t + 1.5, 0.5, 1200, 400, 0.08, 0.8, 0.01);
        for (let i = 0; i < 4; i++)
          tone(
            r,
            t + 1.6 + i * 0.21,
            0.14,
            1400 - i * 140,
            700,
            0.012,
            "sine",
            0.003,
          );
        hiss(r, t + 1.68, 0.4, 1e3, 400, 0.03, 0.8, 0.01);
      } else if (kind === "rigging") {
        tone(r, t, 1.6, 180 * p, 230 * p, 0.028, "triangle", 0.4, 3);
        tone(r, t + 1.8, 0.15, 140, 100, 0.05, "triangle", 0.003);
        hiss(r, t + 1.8, 1.2, 600, 300, 0.04, 0.7, 0.3);
      } else if (kind === "bellDistant") {
        for (const [f, v] of [
          [392, 0.03],
          [934, 0.012],
          [1490, 0.006],
          [196, 0.012],
        ])
          tone(r, t, 5, f, f, v, "sine", 0.005);
      } else if (kind === "townMurmur") {
        for (let i = 0; i < 3; i++)
          vowel(
            r,
            t + i * 0.8 + rnd() * 0.4,
            0.6 + rnd() * 0.5,
            (120 + rnd() * 110) * p,
            (100 + rnd() * 80) * p,
            0.022,
            false,
            "crowd",
          );
        if (variant % 2)
          for (let i = 0; i < 2; i++)
            tone(r, t + 1.4 + i * 0.5, 0.1, 250, 150, 0.035, "triangle", 0.003);
      } else if (kind === "rooster") {
        vowel(r, t, 0.28, 480 * p, 600 * p, 0.08, true, "rooster");
        vowel(r, t + 0.3, 1.05, 640 * p, 410 * p, 0.09, true, "rooster");
      } else if (kind === "swifts") {
        for (let i = 0; i < 5; i++)
          tone(
            r,
            t + i * 0.09 + rnd() * 0.05,
            0.08,
            (5200 + rnd() * 900) * p,
            4300,
            0.011,
            "sine",
            0.003,
            30,
          );
      } else if (kind === "graveWind") {
        hiss(r, t, 5, 320, 520, 0.05, 6, 1.5);
        hiss(r, t, 5, 900, 720, 0.014, 10, 1.5);
      } else if (kind === "roomCreak") {
        tone(
          r,
          t,
          0.6,
          (140 + rnd() * 60) * p,
          180 * p,
          0.025,
          "triangle",
          0.15,
          3,
        );
        hiss(r, t, 0.5, 700, 500, 0.02, 5, 0.1);
      }
      if (!r.sources.length) { free(r); cooldowns.delete(key); return false; }
      let waiting = r.sources.length;
      for (const source of r.sources)
        source.onended = () => {
          if (--waiting === 0) free(r);
        };
      history.push({
        recording: r.recording || null,
        time: now,
        kind,
        category,
        variant,
        gain: pos.gain ?? 1,
        pan: pos.pan ?? 0,
        distance: position.distance || 0,
        occluded: !!position.occluded,
        outside: !!pos.outside,
      });
      if (history.length > 120) history.shift();
      cleanup();
      return true;
    }
    const amb = {};
    let fireLvl = 0,
      fireAt = -99;
    function ambBytes(slot) {
      if (!AMB_BYTES.has(slot)) {
        const base = "audio/amb/";
        AMB_BYTES.set(
          slot,
          !(root.HH_AMB_FILES || AMB_PRESENT).includes(slot) ||
            typeof fetch !== "function" ||
            /^file:/.test(root.location?.protocol || "")
            ? Promise.reject(Error("no fetch"))
            : fetch(base + (AMB_FILES[slot] || slot) + ".mp3").then((r) =>
                r.ok ? r.arrayBuffer() : Promise.reject(Error(r.status)),
              ),
        );
        AMB_BYTES.get(slot).catch(() => {});
      }
      return AMB_BYTES.get(slot);
    }
    function ambLoad(a) {
      a.state = "loading";
      ambBytes(a.slot)
        .then(
          (bytes) =>
            new Promise((res, rej) => {
              const p = ctx.decodeAudioData(bytes.slice(0), res, rej);
              if (p && p.catch) p.catch(rej);
            }),
        )
        .then((buf) => {
          if (disposed) return;
          if (AMB_SLOTS.includes(a.slot) && buf.duration < AMB_SEAM * 3)
            throw Error("short");
          a.buf = buf;
          a.state = "ready";
        })
        .catch(() => {
          a.state = "missing";
        });
    }
    const covered = (kind) => {
      const slot = AMB_COVERS[kind];
      const a = slot === "wind" && amb.windTrees?.target ? amb.windTrees : amb[slot];
      return !!(a && a.state === "ready" && a.out && a.target > 0.01);
    };
    function ambSource(a, at) {
      const src = ctx.createBufferSource(),
        env = ctx.createGain();
      src.buffer = a.buf;
      src.connect(env);
      env.connect(a.out);
      const len = a.buf.duration - 0.1;
      env.gain.setValueAtTime(0, at);
      env.gain.linearRampToValueAtTime(1, at + AMB_SEAM);
      env.gain.setValueAtTime(1, at + len - AMB_SEAM);
      env.gain.linearRampToValueAtTime(0, at + len);
      src.start(at, 0.05, len);
      src.onended = () => {
        src.disconnect();
        env.disconnect();
        a.srcs.delete(src);
      };
      a.srcs.add(src);
      a.nextAt = at + len - AMB_SEAM;
    }
    function ambStop(a, now) {
      for (const src of a.srcs)
        try {
          src.stop(now + 0.05);
        } catch (_) {}
      a.out.disconnect();
      a.pan?.disconnect();
      a.out = a.pan = null;
      a.srcs.clear();
    }
    const windBed = slot => slot === "wind" || slot === "windTrees";
    function priority(t, slot) {
      // Keep a passing gust audible even on a crowded shore. Never boost its actual gain here.
      if (windBed(slot)) return t[slot] + 0.45;
      return t[slot] * (slot === "fire" || slot === "windDoor" ? 3 : 1);
    }
    function ambTargets(now) {
      const t = {},
        st = state;
      if (
        !st.enabled ||
        st.nature === false ||
        st.underwater ||
        st.overhead ||
        st.worldGain === 0
      )
        return t;
      const out = !st.inside,
        room = !out || (st.room || 0) > 0.5,
        night = (st.daylight ?? 1) < 0.35 || st.night106 > 0,
        rain = clamp(st.rain || 0, 0, 1),
        dry = 1 - rain * 0.7,
        h = st.hour ?? 12,
        sea = st.shore || st.sea || st.zone === "landing",
        k = clamp(st.night106 || 0, 0, 1);
      if (!night)
        t.insectsDay =
          (out ? 0.22 + (h >= 10 && h < 16 ? 0.18 : 0) : 0.06) * dry;
      if (night) t.insectsNight = (out ? 0.45 : 0.16) * dry;
      if (!night && h < 17.5)
        t.birdsDawn = (out ? (h < 9 ? 0.5 : 0.26) : 0.05) * (1 - rain * 0.85);
      if (sea && !night && out) t.gulls = 0.3 * (1 - rain * 0.5);
      if (sea) t.surf = out ? 0.55 : 0.2;
      else if (k) t.surf = 0.14 + k * 0.12;
      const cave = st.zone === "cave" || st.cave;
      if (!cave && room && (k || rain > 0.3)) t.windDoor = 0.25 + k * 0.35 + rain * 0.15;
      if (rain > 0.1) t.rain = rain * (out ? 0.75 : 0.45);
      if (st.zone === "well" || st.zone === "cave" || st.cave) t.drips = 0.3;
      if (now - fireAt < 4) t.fire = clamp(fireLvl, 0, 1) * 0.6;
      if (out && st.forest) t.leaves = 0.24 * dry;
      /* down by the water (OPEN AIR 16): strand 0..1 is how near. The surf leads, the wind has nothing in its way, the wood falls back */
      const q = out ? clamp(st.strand || 0, 0, 1) : 0;
      if (q > 0.02) {
        t.surf = 0.10 + 0.70 * q * q + 0.35 * q;
        if (t.gulls) t.gulls = 0.04 + 0.05 * q;
        for (const s of ["insectsDay", "insectsNight", "birdsDawn", "leaves"])
          if (t[s]) t[s] *= 1 - 0.8 * q;
        delete t.stream;
      }
      if (!sea && out && (st.water || 0) > .15) t.stream = Math.min(.4, st.water * .4);
      site110Targets(t, st, out, night);
      // One outdoor bed, including through the house's existing door filter.
      // Typical trades are ~0.5 on the island and 1–2 m/s in the cloth field.
      if (out && !cave) {
        const weather = clamp((st.windStrength ?? 0.4) - 0.15, 0, 1);
        const gust = clamp((st.localSpeed || 0) / 4, 0, 1);
        const exposed = Math.max(q, st.zone === "landing" || st.zone === "churchyard" ? 0.6 : 0);
        const bed = st.forest && q < 0.5 ? "windTrees" : "wind";
        const siteWind = t.wind || 0;
        delete t.wind;
        t[bed] = Math.max(siteWind, (0.06 + 0.59 * weather + 0.32 * gust) * (1 + 0.2 * exposed));
      } else delete t.wind;
      const hush = 1 - clamp(st.hush || 0, 0, 1) * 0.45;
      for (const s in t) t[s] *= hush;
      const keep = Object.keys(t)
        .sort((x, y) => priority(t, y) - priority(t, x))
        .slice(0, AMB_MAX);
      for (const s in t) if (!keep.includes(s)) delete t[s];
      return t;
    }
    function ambUpdate(now) {
      const t = ambTargets(now);
      for (const slot of AMB_SLOTS) {
        let a = amb[slot];
        const want = t[slot] || 0;
        if (!a) {
          if (!want) continue;
          a = amb[slot] = {
            slot,
            state: "idle",
            buf: null,
            out: null,
            srcs: new Set(),
            target: 0,
            idle: now,
            nextAt: 0,
          };
        }
        a.target = want;
        if (want > 0.01) {
          a.idle = now;
          if (a.state === "idle") ambLoad(a);
        }
        if (a.state !== "ready") continue;
        if (want > 0.01 && !a.out) {
          a.out = ctx.createGain();
          a.out.gain.value = 0;
          a.pan = (slot === "surf" || windBed(slot)) && ctx.createStereoPanner ? ctx.createStereoPanner() : null;
          if (a.pan) {
            a.out.connect(a.pan);
            a.pan.connect(outs.nature.f);
          } else a.out.connect(ROOM_SLOTS.has(slot) ? worldInput : outs.nature.f);
          ambSource(a, now + 0.05);
        }
        if (a.out) {
          if (a.pan)
            a.pan.pan.setTargetAtTime(clamp((slot === "surf" ? state.strandPan : state.windPan) || 0, -0.8, 0.8), now, 0.35);
          const gain = want * AMB_LEVEL * (AMB_TRIM[slot] || 1);
          const fade = windBed(slot) ? (gain > a.out.gain.value ? 0.18 : 0.48)
            : (want > a.out.gain.value ? 1.4 : 1);
          a.out.gain.setTargetAtTime(gain, now, fade);
          if (want > 0.01 && now > a.nextAt - 1)
            ambSource(a, Math.max(now + 0.02, a.nextAt));
          if (want <= 0.01 && now - a.idle > 6) ambStop(a, now);
        } else if (now - a.idle > 90) {
          a.buf = null;
          a.state = "idle";
        }
      }
    }
    function shotBuf(slot) {
      let a = amb[slot];
      if (!a)
        a = amb[slot] = {
          slot,
          state: "idle",
          buf: null,
          out: null,
          srcs: new Set(),
          target: 0,
          idle: ctx.currentTime,
          nextAt: 0,
        };
      a.idle = ctx.currentTime;
      if (a.state === "idle") ambLoad(a);
      return a.state === "ready" ? a.buf : null;
    }
    const shotLast = {};
    function sample(r, t, buf, slot, v) {
      const src = ctx.createBufferSource(),
        g = ctx.createGain(),
        dur = buf.duration;
      let len = Math.min(dur, slot === "robin" ? dur : 2.2 + rnd() * 3),
        off = Math.max(0, rnd() * (dur - len));
      if (shotLast[slot] !== void 0 && Math.abs(off - shotLast[slot]) < 0.6)
        off = (off + dur * 0.37) % Math.max(0.01, dur - len);
      shotLast[slot] = off;
      src.buffer = buf;
      src.playbackRate.value = 0.9 + rnd() * 0.22;
      const real = len / src.playbackRate.value,
        fade = Math.min(0.35, real * 0.2);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(v, t + fade);
      g.gain.setValueAtTime(v, t + real - fade);
      g.gain.linearRampToValueAtTime(0, t + real);
      src.connect(g);
      g.connect(r.gain);
      src.start(t, off, len);
      src.stop(t + real + 0.02);
      r.sources.push(src);
      r.nodes.push(src, g);
      r.end = t + real + 0.15;
    }
    const shotNext = { robin: 0, goats: 0, frogs: 0 };
    function shotLayer(now) {
      const st = state;
      if (
        !st.enabled ||
        st.nature === false ||
        st.inside ||
        st.underwater ||
        st.overhead ||
        st.authoredFilm
      )
        return;
      const night = (st.daylight ?? 1) < 0.35 || st.night106 > 0,
        ph = night ? "night" : st.phase || "day",
        rain = st.rain || 0,
        z = st.zone;
      const want = {
        robin: !night && rain < 0.4 && ph !== "dusk" && z !== "landing",
        goats: false, // Livestock calls now require a nearby real animal.
        frogs:
          night &&
          ((st.water || 0) > 0.1 || z === "well" || z === "wild" || rain > 0.3),
      };
      for (const slot of AMB_SHOTS) {
        if (!want[slot]) {
          if (shotNext[slot] < now) shotNext[slot] = now + 3 + rnd() * 6;
          continue;
        }
        if (now < shotNext[slot]) continue;
        const gap = { robin: [16, 28], goats: [30, 45], frogs: [9, 20] }[slot];
        shotNext[slot] = now + gap[0] + rnd() * gap[1];
        const buf = shotBuf(slot);
        if (!buf) continue;
        const r = route(
          "nature",
          {
            outside: true,
            pan: rnd() * 1.6 - 0.8,
            distance: slot === "goats" ? 40 + rnd() * 30 : 8 + rnd() * 20,
          },
          now + 0.02,
          8,
        );
        sample(
          r,
          now + 0.02 + rnd() * 0.3,
          buf,
          slot,
          SHOT_LEVEL *
            (slot === "goats" ? 0.35 : slot === "robin" ? 0.32 : 0.4) *
            (0.75 + rnd() * 0.4),
        );
        let waiting = r.sources.length;
        for (const source of r.sources)
          source.onended = () => {
            if (--waiting === 0) free(r);
          };
        history.push({
          time: now,
          kind: "amb:" + slot,
          category: "nature",
          variant: 0,
          gain: 1,
          pan: 0,
          distance: 0,
          occluded: false,
        });
        if (history.length > 120) history.shift();
      }
    }
    function update(next) {
      if (disposed) return;
      state = { ...state, ...next };
      const now = ctx.currentTime;
      cleanup();
      mix.gain.setTargetAtTime(state.enabled ? 1 : 0, now, 0.12);
      const nLevel = clamp(state.natureLevel ?? 1, 0, 1.5),
        pLevel = clamp(state.paleLevel ?? 1, 0, 1.5),
        sLevel = clamp(state.storyLevel ?? 1, 0, 1.5);
      nature.gain.setTargetAtTime(
        state.nature === false ? 0 : nLevel * (state.threat ? 0.45 : 1),
        now,
        0.5,
      );
      pale.gain.setTargetAtTime(state.pale === false ? 0 : pLevel, now, 0.15);
      story.gain.setTargetAtTime(state.story === false ? 0 : sLevel, now, 0.15);
      for (const [name, g] of Object.entries(groups))
        g.filter.frequency.setTargetAtTime(
          state.underwater ? (name === "story" ? 1200 : 650) : 12e3,
          now,
          0.3,
        );
      worldInput.gain.setTargetAtTime(
        clamp(state.worldGain ?? 1, 0, 1),
        now,
        0.18,
      );
      caveVerb(state.zone === "cave" || !!state.cave, now);
      {
        const g = clamp(state.outGain ?? 1, 0, 1),
          hz = clamp(state.outHz ?? 2e4, 200, 2e4);
        if (Math.abs(g - outGain) > 0.004 || Math.abs(hz / outHz - 1) > 0.02) {
          outGain = g;
          outHz = hz;
          for (const q of Object.values(outs)) {
            q.g.gain.setTargetAtTime(g, now, 0.12);
            q.f.frequency.setTargetAtTime(hz, now, 0.12);
          }
        }
      }
      if ((state.rain || 0) > 0.15) dripUntil = now + 35;
      ambUpdate(now);
      shotLayer(now);
      prime110();
      if (!state.enabled) {
        last = now;
        return;
      }
      if (now - last > 1) {
        lastLeaf = now + 2;
        lastFrog = now + 3;
        lastAnimal = now + 4;
      }
      last = now;
      fromSky = true;
      try {
        themselves(now);
      } finally {
        fromSky = false;
      }
      if (cooldowns.size > 200) cooldowns.clear();
    }
    /* what the land does by itself: leaves, birds, frogs, the sea at night, the sounds of a named place */
    function themselves(now) {
      if (!state.inside && !state.overhead && !state.authoredFilm) {
        if (now >= lastLeaf) {
          lastLeaf = now + 5 + rnd() * 8;
          play("leaves", { pan: rnd() * 1.6 - 0.8, gain: 0.65 });
        }
        if (
          (state.water || 0) > 0.15 &&
          state.daylight < 0.35 &&
          now >= lastFrog
        ) {
          lastFrog = now + 4 + rnd() * 8;
          play("frog", { pan: -0.65 + rnd() * 1.3, gain: state.water * 0.65 });
        }
        if (
          state.daylight > 0.45 &&
          (state.rain || 0) < 0.35 &&
          now >= lastExtraBird
        ) {
          lastExtraBird = now + 18 + rnd() * 16;
          play(rnd() < 0.35 ? "dove" : "birdAnswer", {
            pan: rnd() * 1.6 - 0.8,
            gain: 0.45,
            distance: 18,
          });
        }
        if (
          state.hour >= 10 &&
          state.hour < 16 &&
          state.daylight > 0.65 &&
          (state.rain || 0) < 0.1 &&
          now >= lastInsect
        ) {
          lastInsect = now + 17 + rnd() * 20;
          play("cicada", { pan: rnd() - 0.5, gain: 0.35 });
        }
        if ((state.water || 0) > 0.2 && now >= lastWater) {
          lastWater = now + 8 + rnd() * 7;
          play(state.shore ? "shoreWash" : "stream", {
            pan: state.waterPan || 0,
            gain: (state.water || 0) * 0.55,
          });
        }
        if (
          state.forest &&
          (state.rain || 0) < 0.15 &&
          now < dripUntil &&
          now >= lastDrip
        ) {
          lastDrip = now + 4 + rnd() * 8;
          play("drip", { pan: rnd() * 1.6 - 0.8, gain: 0.55 });
        }
        if (state.animal && now >= lastAnimal) {
          lastAnimal = now + 9 + rnd() * 14;
          play(state.animal.kind, state.animal, { entityCue: true });
        }
      }
      if (
        !state.authoredFilm &&
        (state.inside || (state.room || 0) > 0.5) &&
        (state.rain || 0) > 0.2 &&
        now >= lastRoof
      ) {
        lastRoof = now + 3 + rnd() * 3;
        play("roofRain", { gain: clamp(state.rain, 0, 1) * 0.6, pan: 0.1 });
      }
      if (state.bed !== false && !state.underwater && now >= lastBed) {
        const hush = clamp(state.hush || 0, 0, 1),
          night = (state.daylight ?? 1) < 0.35 || state.night106 > 0,
          wet = (state.rain || 0) > 0.25 || state.inside || state.sea;
        lastBed = now + (state.authoredFilm ? 3.5 : 5) + rnd() * 4 + hush * 4;
        const kind = wet
          ? "drip"
          : night
            ? rnd() < 0.75
              ? "cricket"
              : "owl"
            : rnd() < 0.5
              ? "birdAnswer"
              : state.hour >= 10 && state.hour < 16
                ? "cicada"
                : "bird";
        if (!covered(kind))
          play(
            kind,
            {
              pan: rnd() * 1.6 - 0.8,
              gain: (state.authoredFilm ? 0.4 : 0.3) * (1 - hush * 0.5),
              distance: 12,
            },
            { authored: true, key: "bed", cooldown: 2 },
          );
      }
      const site110 = state.site && SITES110[state.site],
        placeName = site110 ? state.site : state.zone,
        placeList = site110 ? site110.shots : state.zone && PLACES[state.zone];
      if (placeList && !state.authoredFilm && !state.overhead) {
        const ph = state.night106 > 0 ? "night" : state.phase || "day";
        for (const [kind, gap, extra, gain, when] of placeList) {
          if (when !== "any" && when !== ph) continue;
          const key = placeName + ":" + kind + ":" + when,
            due = placeNext.get(key);
          if (due === void 0) {
            placeNext.set(key, now + 2 + rnd() * extra);
            continue;
          }
          if (now < due) continue;
          placeNext.set(key, now + gap + rnd() * extra);
          play(
            kind,
            {
              pan: rnd() * 1.4 - 0.7,
              gain,
              distance: kind === "bellDistant" ? 60 : 10,
            },
            {
              authored: state.zone === "house",
              key: "place-" + kind,
              cooldown: 1,
            },
          );
        }
      }
      if (state.night106) {
        const k = clamp(state.night106, 0, 1);
        if (now >= lastDraught) {
          lastDraught = now + 7 + rnd() * 6;
          if (!covered("doorDraught"))
            play(
              "doorDraught",
              { pan: -0.3 + rnd() * 0.6, gain: 0.45 + k * 0.3 },
              { authored: true, key: "draught", cooldown: 2 },
            );
        }
        if (now >= lastSurf) {
          lastSurf = now + 9 + rnd() * 6;
          if (!covered("surfNight"))
            play(
              "surfNight",
              { pan: 0.5, gain: 0.4 + k * 0.2, distance: 30 },
              { authored: true, key: "surfN", cooldown: 2 },
            );
        }
      }
    }
    function dispose() {
      if (disposed) return;
      disposed = true;
      state.enabled = false;
      for (const r of [...active]) free(r);
      for (const a of Object.values(amb))
        if (a.out) ambStop(a, ctx.currentTime);
      for (const group2 of Object.values(groups))
        for (const n of Object.values(group2)) n.disconnect();
      worldInput.disconnect();
      for (const q of Object.values(outs)) {
        q.f.disconnect();
        q.g.disconnect();
      }
      verb.disconnect();
      verbOut.disconnect();
      mix.disconnect();
      limiter.disconnect();
    }
    return {
      update,
      play,
      covers(kind) { return covered(kind); },
      dispose,
      stopGroup(name) {
        const now = ctx.currentTime;
        for (const r of active)
          if (r.group === name) {
            r.stopping = true;
            r.gain.gain.setTargetAtTime(0, now, 0.025);
            r.end = now + 0.12;
          }
      },
      input: (category) =>
        category === "nature" ? outs.nature.f : groups[category]?.input,
      get status() {
        return {
          version: "2.1",
          enabled: state.enabled,
          samples: sfxBank?.status,
          voices: active.size,
          nodes: [...active].reduce((n, r) => n + r.nodes.length + 2, 0),
          levels: {
            nature: state.nature === false ? 0 : (state.natureLevel ?? 1),
            pale: state.pale === false ? 0 : (state.paleLevel ?? 1),
            story: state.story === false ? 0 : (state.storyLevel ?? 1),
          },
          history: history.slice(-32),
          place: { outGain, outHz, room: state.room || 0, cave: caveOn },
          amb: Object.fromEntries(
            Object.values(amb).map((a) => [
              a.slot,
              {
                state: a.state,
                target: +a.target.toFixed(2),
                playing: !!a.out,
              },
            ]),
          ),
        };
      },
    };
  }
  let owner = null;
  const dormant = {
    update() {},
    play() {
      return false;
    },
    dispose() {},
    stopGroup() {},
    get status() {
      return { enabled: false, history: [], voices: 0 };
    },
  };
  function ownedCreate(ctx, destination, options = {}) {
    return owner && options.owner !== owner
      ? dormant
      : create(ctx, destination, options);
  }
  root.HearthSoundscape = {
    claim(name) {
      owner = name;
    },
    version: "2.1",
    create: ownedCreate,
    labels: LABELS,
    categoryOf,
    ambSlots: AMB_SLOTS,
    ambShots: AMB_SHOTS,
    ambFiles: AMB_FILES,
    ambCovers: AMB_COVERS,
  };
})(globalThis);
