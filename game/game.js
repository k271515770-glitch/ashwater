'use strict';

// ASHWATER - A Crater Lake Fishing Day
// A single-file canvas game. All art is drawn procedurally, all sound is synthesised.
(function () {

// ---------------------------------------------------------------------------
// Constants, palette and content tables
// ---------------------------------------------------------------------------

const W = 960;
const H = 600;
const WATER_Y = 250;
const STEP = 1 / 60;
const SAVE_KEY = 'ashwater.save.v2';
const DAY_START = 5 * 60;
const DAY_DUSK = 19 * 60;
const DAY_DARK = 18 * 60;
const MINUTES_PER_SECOND = 2.4;

const PALETTE = {
  ink: '#14100f', ember: '#ff7a2f', gold: '#ffc24b', teal: '#17494d',
  paleTeal: '#6fd6c8', mist: '#d9cbb8', paper: '#eadfce', soot: '#0a0807'
};

const FONT_SERIF = 'Georgia, "Palatino Linotype", "Times New Roman", serif';
const FONT_SANS = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';

const RARITY = {
  common:    { label: 'Common',    color: '#b7ad9e', glow: '#d9cbb8' },
  uncommon:  { label: 'Uncommon',  color: '#6fd6c8', glow: '#6fd6c8' },
  rare:      { label: 'Rare',      color: '#ff9a4f', glow: '#ff7a2f' },
  legendary: { label: 'Legendary', color: '#ffc24b', glow: '#ffc24b' }
};

const SPECIES = [
  { id: 'cinder_roach', name: 'Cinder Roach', spot: 0, rarity: 'common', body: 'roach',
    len: 52, h: 26, weight: [0.22, 0.95], perKg: 11, base: 2, fight: 0.55,
    baseColor: '#5b3a2c', belly: '#d7a26d', accent: '#ff9a4f', glow: '#ff7a2f', pattern: 'scales',
    flavor: 'A warm-bellied scrapper that naps against the black stones.' },
  { id: 'ashfin_darter', name: 'Ashfin Darter', spot: 0, rarity: 'uncommon', body: 'darter',
    len: 64, h: 17, weight: [0.18, 0.62], perKg: 16, base: 2, fight: 0.7,
    baseColor: '#403336', belly: '#b69b83', accent: '#ffc24b', glow: '#ff7a2f', pattern: 'stripe',
    flavor: 'It moves like a struck match, all speed and one bright fin.' },
  { id: 'slagback_perch', name: 'Slagback Perch', spot: 0, rarity: 'uncommon', body: 'perch',
    len: 55, h: 33, weight: [0.45, 1.9], perKg: 13, base: 2, fight: 0.8,
    baseColor: '#4b3230', belly: '#c9986e', accent: '#ff7a2f', glow: '#ff7a2f', pattern: 'bars',
    flavor: 'Its back carries the ridged crust of an old lava flow.' },
  { id: 'ember_koi', name: 'Ember Koi', spot: 0, rarity: 'rare', body: 'koi',
    len: 68, h: 35, weight: [1.1, 4.4], perKg: 28, base: 4, fight: 1.15,
    baseColor: '#8a3a22', belly: '#ffd7a1', accent: '#ffc24b', glow: '#ff7a2f', pattern: 'patches',
    flavor: 'A living coal, trailing gold through the shallows.' },

  { id: 'sulphur_moth_ray', name: 'Sulphur Moth Ray', spot: 1, rarity: 'common', body: 'ray',
    len: 82, h: 48, weight: [1.6, 6.2], perKg: 9, base: 3, fight: 0.9,
    baseColor: '#6a5a38', belly: '#d9cbb8', accent: '#ffc24b', glow: '#ffc24b', pattern: 'speckle',
    flavor: 'It glides on the vent haze like a pale moth over a lamp.' },
  { id: 'basalt_trout', name: 'Basalt Trout', spot: 1, rarity: 'common', body: 'trout',
    len: 60, h: 25, weight: [0.7, 3.2], perKg: 15, base: 3, fight: 0.7,
    baseColor: '#374245', belly: '#b9cfc7', accent: '#6fd6c8', glow: '#6fd6c8', pattern: 'spots',
    flavor: 'Cold, banded and stubborn; it knows every crack in the shelf.' },
  { id: 'glowgill_eel', name: 'Glowgill Eel', spot: 1, rarity: 'uncommon', body: 'eel',
    len: 100, h: 16, weight: [1.2, 5.4], perKg: 19, base: 4, fight: 1.0,
    baseColor: '#263d3d', belly: '#6fd6c8', accent: '#7fffe3', glow: '#6fd6c8', pattern: 'dots',
    flavor: 'Its gills pulse teal in time with the breathing vent.' },
  { id: 'obsidian_pike', name: 'Obsidian Pike', spot: 1, rarity: 'rare', body: 'pike',
    len: 84, h: 20, weight: [2.2, 8.8], perKg: 32, base: 4, fight: 1.25,
    baseColor: '#1e2426', belly: '#7c8a86', accent: '#ffc24b', glow: '#ff7a2f', pattern: 'spots',
    flavor: 'A black blade with a bad temper and a mouth full of glass.' },

  { id: 'magma_sturgeon', name: 'Magma Sturgeon', spot: 2, rarity: 'common', body: 'sturgeon',
    len: 102, h: 30, weight: [6, 20], perKg: 12, base: 6, fight: 1.15,
    baseColor: '#463b33', belly: '#c7a37a', accent: '#ff7a2f', glow: '#ff7a2f', pattern: 'scutes',
    flavor: 'An armoured river of a fish, older than the crater itself.' },
  { id: 'pale_lanternfish', name: 'Pale Lanternfish', spot: 2, rarity: 'uncommon', body: 'lantern',
    len: 46, h: 32, weight: [0.3, 1.4], perKg: 38, base: 7, fight: 0.8,
    baseColor: '#2a3538', belly: '#d9cbb8', accent: '#ffc24b', glow: '#ffea9a', pattern: 'glow',
    flavor: 'It carries its own small funeral lamp through the dark.' },
  { id: 'furnace_marlin', name: 'Furnace Marlin', spot: 2, rarity: 'rare', body: 'marlin',
    len: 108, h: 28, weight: [12, 36], perKg: 22, base: 12, fight: 1.5,
    baseColor: '#22333a', belly: '#8fc4bb', accent: '#ff7a2f', glow: '#ffc24b', pattern: 'stripe',
    flavor: 'A spear of hot muscle that turns the whole line to wire.' },
  { id: 'the_caldeira', name: 'The Caldeira', spot: 2, rarity: 'legendary', body: 'caldeira',
    len: 132, h: 50, weight: [28, 66], perKg: 38, base: 50, fight: 1.8,
    baseColor: '#2d1512', belly: '#ff7a2f', accent: '#ffc24b', glow: '#ff7a2f', pattern: 'cracks',
    flavor: "The lake's oldest hunger. They say it wears the vent like a crown." }
];

const SPECIES_BY_ID = {};
for (const species of SPECIES) SPECIES_BY_ID[species.id] = species;
const RARITY_ORDER = ['common', 'uncommon', 'rare', 'legendary'];

const RODS = [
  { name: 'Driftwood Rod', cost: 0, cast: 430, band: 0.175, reel: 1.00,
    note: 'The starter stick. Honest, whippy, a little tired.' },
  { name: 'Longcaster', cost: 80, cast: 520, band: 0.195, reel: 1.08,
    note: 'A patient ash-wood rod with a longer reach.' },
  { name: 'Braided Rod', cost: 220, cast: 610, band: 0.215, reel: 1.16,
    note: 'Braided vent-fibre line; it forgives a heavy hand.' },
  { name: 'Volcanic Rod', cost: 520, cast: 700, band: 0.245, reel: 1.26,
    note: 'Basalt ferrules and a reel that sounds like a furnace.' }
];
const LANTERN_COST = 260;

const BAITS = [
  { id: 'worm', name: 'Worm', price: 0, pack: 0, wait: [3.2, 6.2],
    odds: { common: 0.72, uncommon: 0.22, rare: 0.055, legendary: 0.005 },
    color: '#d9cbb8', note: 'Free and endless. The honest option.' },
  { id: 'ember_grub', name: 'Ember Grub', price: 24, pack: 6, wait: [2.7, 5.2],
    odds: { common: 0.46, uncommon: 0.34, rare: 0.17, legendary: 0.03 },
    color: '#ff9a4f', note: 'Wriggles with warmth. Rare fish notice.' },
  { id: 'vent_shrimp', name: 'Vent Shrimp', price: 65, pack: 6, wait: [2.1, 4.2],
    odds: { common: 0.26, uncommon: 0.35, rare: 0.31, legendary: 0.08 },
    color: '#6fd6c8', note: 'Bottled from a hot crack. Almost unfair.' }
];

const BAIT_BY_ID = {};
for (const bait of BAITS) BAIT_BY_ID[bait.id] = bait;

const SPOTS = [
  { name: 'Shore', sub: 'Cinder Flats', cost: 0, wait: 0.0,
    note: 'Warm shallows under the old pier stones.' },
  { name: 'Vent Shelf', sub: 'Sulphur Terrace', cost: 40, wait: 0.25,
    note: 'Steaming ledges where the shelf drops away.' },
  { name: 'Deep Vent', sub: 'The Black Kettle', cost: 120, wait: 0.45,
    note: 'The bottom of the crater. Something down there is awake.' }
];

const LIGHT_STOPS = [
  { t: 0.00, skyTop: '#14100f', skyMid: '#2a1a18', horizon: '#ff7a2f', sun: '#ffc24b', haze: '#d9cbb8', waterTop: '#17494d', waterDeep: '#071417', ember: 1.00, rim: '#ff7a2f' },
  { t: 0.25, skyTop: '#1b1716', skyMid: '#3a2a24', horizon: '#ffae58', sun: '#ffd27a', haze: '#e0d3c1', waterTop: '#1b5154', waterDeep: '#07171a', ember: 0.82, rim: '#ff9a4f' },
  { t: 0.50, skyTop: '#2b2f33', skyMid: '#5a5f5e', horizon: '#e6b07a', sun: '#ffe0a0', haze: '#d9cbb8', waterTop: '#1f5b5e', waterDeep: '#081b1e', ember: 0.52, rim: '#c9a27a' },
  { t: 0.75, skyTop: '#251c1c', skyMid: '#5b3c2c', horizon: '#ff8b3f', sun: '#ffc24b', haze: '#d9cbb8', waterTop: '#1a4c50', waterDeep: '#071619', ember: 0.76, rim: '#ff7a2f' },
  { t: 1.00, skyTop: '#120d0c', skyMid: '#301a15', horizon: '#d9562a', sun: '#ff9a4f', haze: '#b7a794', waterTop: '#143c40', waterDeep: '#050d0f', ember: 1.00, rim: '#ff6a2a' }
];

// ---------------------------------------------------------------------------
// Small utilities
// ---------------------------------------------------------------------------

const TAU = Math.PI * 2;

function clamp(value, low, high) {
  return value < low ? low : value > high ? high : value;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function invlerp(a, b, value) {
  return clamp((value - a) / (b - a), 0, 1);
}

function smoothstep(t) {
  t = clamp(t, 0, 1);
  return t * t * (3 - 2 * t);
}

function easeOutCubic(t) {
  t = clamp(t, 0, 1);
  return 1 - Math.pow(1 - t, 3);
}

function easeInOut(t) {
  t = clamp(t, 0, 1);
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function mulberry32(seedValue) {
  let a = seedValue >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeRng(seedValue) {
  const next = mulberry32(seedValue >>> 0);
  return {
    next,
    range(low, high) { return low + (high - low) * next(); },
    int(low, high) { return Math.floor(low + (high - low + 1) * next()); },
    pick(list) { return list[Math.floor(next() * list.length)]; },
    chance(p) { return next() < p; }
  };
}

function hashSeed(seedValue, salt) {
  let h = (seedValue >>> 0) ^ 0x9e3779b9;
  for (let i = 0; i < salt.length; i += 1) h = Math.imul(h ^ salt.charCodeAt(i), 16777619);
  return h >>> 0;
}

function hexToRgb(hex) {
  const value = hex.replace('#', '');
  return {
    r: parseInt(value.slice(0, 2), 16),
    g: parseInt(value.slice(2, 4), 16),
    b: parseInt(value.slice(4, 6), 16)
  };
}

function mixHex(a, b, t) {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  const hexPair = function (value) {
    const clamped = Math.max(0, Math.min(255, Math.round(value)));
    const text = clamped.toString(16);
    return text.length < 2 ? '0' + text : text;
  };
  return '#' + hexPair(lerp(ca.r, cb.r, t)) + hexPair(lerp(ca.g, cb.g, t)) + hexPair(lerp(ca.b, cb.b, t));
}

function withAlpha(hex, alpha) {
  const c = hexToRgb(hex);
  return 'rgba(' + c.r + ',' + c.g + ',' + c.b + ',' + alpha + ')';
}

function formatCoins(value) {
  return Math.max(0, Math.round(value)).toString().replace(/\\B(?=(\\d{3})+(?!\\d))/g, ',');
}

function formatWeight(value) {
  return value.toFixed(2) + ' kg';
}

function formatClock(minutes) {
  const total = Math.round(minutes);
  const hh = Math.floor(total / 60) % 24;
  const mm = total % 60;
  return (hh < 10 ? '0' : '') + hh + ':' + (mm < 10 ? '0' : '') + mm;
}

function dayFraction(clock) {
  return clamp((clock - DAY_START) / (DAY_DUSK - DAY_START), 0, 1);
}

function roundRectPath(ctx, x, y, w, h, r) {
  const radius = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function trackedText(ctx, text, x, y, spacing, align) {
  const chars = Array.from(text);
  const widths = chars.map(function (ch) { return ctx.measureText(ch).width; });
  const total = widths.reduce(function (sum, w) { return sum + w; }, 0) + spacing * Math.max(0, chars.length - 1);
  let cursor = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
  for (let i = 0; i < chars.length; i += 1) {
    ctx.fillText(chars[i], cursor, y);
    cursor += widths[i] + spacing;
  }
  return total;
}

function pickLight(clock) {
  const t = dayFraction(clock);
  let a = LIGHT_STOPS[0];
  let b = LIGHT_STOPS[LIGHT_STOPS.length - 1];
  for (let i = 0; i < LIGHT_STOPS.length - 1; i += 1) {
    if (t >= LIGHT_STOPS[i].t && t <= LIGHT_STOPS[i + 1].t) {
      a = LIGHT_STOPS[i];
      b = LIGHT_STOPS[i + 1];
      break;
    }
  }
  const f = invlerp(a.t, b.t, t);
  return {
    t,
    skyTop: mixHex(a.skyTop, b.skyTop, f),
    skyMid: mixHex(a.skyMid, b.skyMid, f),
    horizon: mixHex(a.horizon, b.horizon, f),
    sun: mixHex(a.sun, b.sun, f),
    haze: mixHex(a.haze, b.haze, f),
    waterTop: mixHex(a.waterTop, b.waterTop, f),
    waterDeep: mixHex(a.waterDeep, b.waterDeep, f),
    ember: lerp(a.ember, b.ember, f),
    rim: mixHex(a.rim, b.rim, f)
  };
}

function valueOf(species, weight) {
  return Math.max(1, Math.round(weight * species.perKg + species.base));
}

function rarityOf(species) {
  return RARITY[species.rarity] || RARITY.common;
}

function speciesDifficulty(species, weight) {
  const span = species.weight[1] - species.weight[0];
  return species.fight + ((weight - species.weight[0]) / Math.max(0.01, span)) * 0.35;
}

// ---------------------------------------------------------------------------
// Audio: a small WebAudio instrument, muted until a user gesture
// ---------------------------------------------------------------------------

const Sound = (function () {
  let ctx = null;
  let master = null;
  let noiseBuffer = null;
  let muted = false;
  let ready = false;

  function ensure() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume().catch(function () {});
      return true;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try {
      ctx = new AC();
    } catch (err) {
      return false;
    }
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.62;
    master.connect(ctx.destination);

    noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i += 1) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }

    const wind = ctx.createBufferSource();
    wind.buffer = noiseBuffer;
    wind.loop = true;
    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'lowpass';
    windFilter.frequency.value = 420;
    windFilter.Q.value = 0.6;
    const windGain = ctx.createGain();
    windGain.gain.value = 0.055;
    wind.connect(windFilter).connect(windGain).connect(master);
    wind.start();

    const water = ctx.createBufferSource();
    water.buffer = noiseBuffer;
    water.loop = true;
    const waterFilter = ctx.createBiquadFilter();
    waterFilter.type = 'bandpass';
    waterFilter.frequency.value = 760;
    waterFilter.Q.value = 0.9;
    const waterGain = ctx.createGain();
    waterGain.gain.value = 0.022;
    water.connect(waterFilter).connect(waterGain).connect(master);
    water.start();

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.12;
    lfoGain.gain.value = 0.011;
    lfo.connect(lfoGain).connect(waterGain.gain);
    lfo.start();

    ready = true;
    return true;
  }

  function tone(freq, endFreq, duration, type, volume, delay) {
    if (!ready || muted) return;
    const start = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(Math.max(20, freq), start);
    if (endFreq && endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), start + duration);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain).connect(master);
    osc.start(start);
    osc.stop(start + duration + 0.03);
  }

  function noise(duration, volume, frequency, q, delay, type) {
    if (!ready || muted) return;
    const start = ctx.currentTime + (delay || 0);
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = type || 'bandpass';
    filter.frequency.setValueAtTime(frequency || 900, start);
    filter.Q.value = q || 0.8;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    src.connect(filter).connect(gain).connect(master);
    src.start(start);
    src.stop(start + duration + 0.04);
  }

  return {
    unlock: ensure,
    isMuted: function () { return muted; },
    toggleMute: function () {
      muted = !muted;
      if (master && ctx) master.gain.setTargetAtTime(muted ? 0 : 0.62, ctx.currentTime, 0.04);
      return muted;
    },
    setMuted: function (value) {
      muted = !!value;
      if (master && ctx) master.gain.setTargetAtTime(muted ? 0 : 0.62, ctx.currentTime, 0.02);
    },
    cast: function () {
      if (!ready) return;
      noise(0.24, 0.07, 1400, 1.6, 0, 'bandpass');
      tone(520, 260, 0.18, 'sine', 0.025);
    },
    plop: function () {
      if (!ready) return;
      tone(210, 62, 0.2, 'sine', 0.16);
      noise(0.16, 0.08, 700, 0.9);
    },
    splash: function () {
      if (!ready) return;
      noise(0.34, 0.11, 1500, 0.7);
      tone(120, 42, 0.24, 'sine', 0.06);
    },
    bite: function () {
      if (!ready) return;
      tone(760, 940, 0.07, 'triangle', 0.11);
      tone(1180, 1460, 0.1, 'triangle', 0.09, 0.075);
    },
    reel: function () {
      if (!ready || muted) return;
      tone(1500, 1080, 0.022, 'square', 0.018);
    },
    snap: function () {
      if (!ready) return;
      noise(0.18, 0.2, 2300, 0.5);
      tone(160, 38, 0.34, 'sawtooth', 0.14);
      tone(980, 240, 0.08, 'square', 0.08);
    },
    chime: function () {
      if (!ready) return;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      for (let i = 0; i < notes.length; i += 1) {
        tone(notes[i], notes[i], 0.5 + i * 0.12, 'sine', 0.075, i * 0.09);
        tone(notes[i] * 2, notes[i] * 2, 0.28, 'triangle', 0.018, i * 0.09);
      }
    },
    coin: function () {
      if (!ready) return;
      tone(880, 880, 0.08, 'triangle', 0.06);
      tone(1320, 1320, 0.14, 'sine', 0.05, 0.06);
    },
    miss: function () {
      if (!ready) return;
      tone(260, 140, 0.22, 'sine', 0.06);
    }
  };
})();

// ---------------------------------------------------------------------------
// Save data. Every storage failure is survivable.
// ---------------------------------------------------------------------------

function defaultSave() {
  return {
    coins: 0,
    rod: 0,
    rods: [true, false, false, false],
    baits: { ember_grub: 0, vent_shrimp: 0 },
    bait: 'worm',
    lantern: false,
    spots: [true, false, false],
    spot: 0,
    log: {},
    days: 0
  };
}

function sanitizeSave(raw) {
  const clean = defaultSave();
  if (!raw || typeof raw !== 'object') return clean;
  clean.coins = Number.isFinite(raw.coins) ? Math.max(0, Math.floor(raw.coins)) : 0;
  clean.rod = Number.isInteger(raw.rod) ? clamp(raw.rod, 0, RODS.length - 1) : 0;
  if (Array.isArray(raw.rods)) {
    for (let i = 0; i < RODS.length; i += 1) clean.rods[i] = i === 0 ? true : !!raw.rods[i];
  }
  clean.rods[clean.rod] = true;
  if (raw.baits && typeof raw.baits === 'object') {
    for (const bait of BAITS) {
      if (bait.id === 'worm') continue;
      const count = raw.baits[bait.id];
      clean.baits[bait.id] = Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0;
    }
  }
  clean.bait = raw.bait && BAIT_BY_ID[raw.bait] ? raw.bait : 'worm';
  clean.lantern = !!raw.lantern;
  if (Array.isArray(raw.spots)) {
    for (let i = 0; i < SPOTS.length; i += 1) clean.spots[i] = i === 0 ? true : !!raw.spots[i];
  }
  clean.spot = Number.isInteger(raw.spot) && clean.spots[raw.spot] ? raw.spot : 0;
  clean.days = Number.isFinite(raw.days) ? Math.max(0, Math.floor(raw.days)) : 0;
  if (raw.log && typeof raw.log === 'object') {
    for (const species of SPECIES) {
      const entry = raw.log[species.id];
      if (!entry || typeof entry !== 'object') continue;
      const count = Number.isFinite(entry.count) ? Math.max(0, Math.floor(entry.count)) : 0;
      const best = Number.isFinite(entry.best) ? Math.max(0, entry.best) : 0;
      if (count > 0) clean.log[species.id] = { count: count, best: best };
    }
  }
  return clean;
}

function loadSave() {
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return defaultSave();
    return sanitizeSave(JSON.parse(raw));
  } catch (err) {
    return defaultSave();
  }
}

function persistSave() {
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch (err) {
    // Private windows and file URLs can refuse storage; the visit still plays.
  }
}

function discoveredCount() {
  let total = 0;
  for (const id in save.log) {
    if (save.log[id] && save.log[id].count > 0) total += 1;
  }
  return total;
}

function loggedCatches() {
  let total = 0;
  for (const id in save.log) {
    if (save.log[id]) total += save.log[id].count || 0;
  }
  return total;
}

let save = loadSave();

// ---------------------------------------------------------------------------
// Runtime state
// ---------------------------------------------------------------------------

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');
const view = { dpr: 1, scale: 1, offsetX: 0, offsetY: 0 };
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seedRaw = Number.parseInt(params.get('seed') || '', 10);
const seed = Number.isInteger(seedRaw) ? (seedRaw >>> 0) : (Math.random() * 4294967296) >>> 0;
let game = null;
let shotMode = !!shotName;
let ambientTime = 0;
let uiButtons = [];
let lastFrame = performance.now();
let accumulator = 0;
let shotFrames = 0;
let shotTime = 4.2;
let debugApi = null;

function announce(message) {
  if (statusLine) statusLine.textContent = message;
}

function currentRod() {
  return RODS[save.rod] || RODS[0];
}

function currentBait() {
  return BAIT_BY_ID[save.bait] || BAITS[0];
}

function createGame(initialScreen) {
  const dayNumber = save.days + 1;
  return {
    screen: initialScreen || 'TITLE',
    screenBeforePause: 'PLAYING',
    dayNumber,
    clock: DAY_START,
    dayCoins: 0,
    catches: [],
    recent: [],
    phase: 'aim',
    phaseTime: 0,
    rng: makeRng(hashSeed(seed, 'day-' + dayNumber)),
    aim: { x: 640, y: 410 },
    cast: null,
    bobber: null,
    biteWait: 0,
    biteTime: 0,
    pendingBait: save.bait,
    pendingCatch: null,
    fight: null,
    caught: null,
    catchAnim: 0,
    ripples: [],
    particles: [],
    shake: 0,
    redFlash: 0,
    snapFx: 0,
    toast: null,
    toastTime: 0,
    duskTimer: 0,
    duskPending: false
  };
}

function showToast(message, tone) {
  game.toast = { text: message, tone: tone || 'normal' };
  game.toastTime = 2.4;
}

function addRipple(x, y, size, strength) {
  game.ripples.push({ x: x, y: y, t: 0, max: 1.5, size: size || 34, alpha: strength || 0.5 });
  if (game.ripples.length > 40) game.ripples.shift();
}

function addParticles(x, y, count, kind) {
  const rng = game.rng;
  for (let i = 0; i < count; i += 1) {
    const angle = rng.range(-Math.PI * 0.95, -Math.PI * 0.05);
    const speed = kind === 'big' ? rng.range(40, 130) : rng.range(18, 70);
    game.particles.push({
      x: x, y: y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: rng.range(0.35, 0.9),
      maxLife: 0.9,
      size: rng.range(1.2, 3.6),
      color: rng.chance(0.35) ? '#ffc24b' : '#d9cbb8',
      gravity: rng.range(120, 260)
    });
  }
  if (game.particles.length > 180) game.particles.splice(0, game.particles.length - 180);
}

// ---------------------------------------------------------------------------
// Input and screen navigation
// ---------------------------------------------------------------------------

const input = {
  pointerX: 700,
  pointerY: 405,
  pointerInside: false,
  down: false,
  reeling: false,
  keys: {}
};

function toLogical(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / W, rect.height / H);
  return {
    x: (clientX - rect.left - (rect.width - W * scale) / 2) / scale,
    y: (clientY - rect.top - (rect.height - H * scale) / 2) / scale
  };
}

function updateAimFromPointer() {
  if (!game) return;
  if (game.screen !== 'PLAYING' || game.phase !== 'aim') return;
  const tip = rodTip();
  let x = clamp(input.pointerX, 300, 920);
  let y = clamp(input.pointerY, 292, 548);
  const dx = x - tip.x;
  const dy = y - tip.y;
  const distance = Math.hypot(dx, dy);
  const reach = currentRod().cast;
  if (distance > reach) {
    x = tip.x + (dx / distance) * reach;
    y = clamp(tip.y + (dy / distance) * reach, 294, 548);
  }
  if (distance < 90) {
    const angle = Math.atan2(dy || 0.4, dx || 0.9);
    x = tip.x + Math.cos(angle) * 90;
    y = tip.y + Math.sin(angle) * 90;
  }
  game.aim.x = x;
  game.aim.y = y;
}

function updateAimFromKeyboard() {
  if (!game || game.screen !== 'PLAYING' || game.phase !== 'aim') return;
  if (!input.pointerInside) {
    game.aim.x = 690;
    game.aim.y = 410;
  }
}

function hitButton(x, y) {
  for (let i = uiButtons.length - 1; i >= 0; i -= 1) {
    const button = uiButtons[i];
    if (x >= button.x && x <= button.x + button.w && y >= button.y && y <= button.y + button.h) {
      button.action();
      return true;
    }
  }
  return false;
}

function onPointerMove(event) {
  const point = toLogical(event.clientX, event.clientY);
  input.pointerX = point.x;
  input.pointerY = point.y;
  input.pointerInside = point.x >= 0 && point.x <= W && point.y >= 0 && point.y <= H;
  if (!shotMode) updateAimFromPointer();
}

function onPointerDown(event) {
  event.preventDefault();
  Sound.unlock();
  const point = toLogical(event.clientX, event.clientY);
  input.pointerX = point.x;
  input.pointerY = point.y;
  input.pointerInside = true;
  input.down = true;
  if (shotMode || !game) return;
  if (hitButton(point.x, point.y)) return;
  switch (game.screen) {
    case 'TITLE':
      startDay();
      break;
    case 'PLAYING':
      if (game.phase === 'aim') {
        updateAimFromPointer();
        castLine();
      } else if (game.phase === 'wait') {
        spookFish();
      } else if (game.phase === 'bite') {
        hookFish();
      }
      break;
    case 'FIGHT':
      input.reeling = true;
      break;
    case 'CATCH':
      if (game.catchAnim > 0.35) continueAfterCatch();
      break;
    case 'SUMMARY':
      if (game.catchAnim >= 1) startDay();
      break;
    default:
      break;
  }
}

function onPointerUp() {
  input.down = false;
  input.reeling = false;
}

function onKeyDown(event) {
  if (event.repeat && event.code !== 'Space') return;
  const code = event.code;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].indexOf(code) >= 0) event.preventDefault();
  Sound.unlock();
  input.keys[code] = true;
  if (shotMode || !game) return;

  if (code === 'KeyM') {
    const muted = Sound.toggleMute();
    showToast(muted ? 'Sound muted' : 'Sound on', 'normal');
    return;
  }
  if (code === 'Escape') {
    handleEscape();
    return;
  }
  if (code === 'KeyL') {
    toggleLog();
    return;
  }
  if (code === 'KeyS') {
    toggleShop();
    return;
  }
  if (code === 'KeyB') {
    cycleBait();
    return;
  }
  if (code === 'Digit1' || code === 'Digit2' || code === 'Digit3') {
    selectSpot(Number(code.slice(-1)) - 1, true);
    return;
  }
  if (code === 'Space') {
    switch (game.screen) {
      case 'TITLE':
        startDay();
        break;
      case 'PLAYING':
        if (game.phase === 'aim') {
          updateAimFromKeyboard();
          castLine();
        } else if (game.phase === 'wait') {
          spookFish();
        } else if (game.phase === 'bite') {
          hookFish();
        }
        break;
      case 'FIGHT':
        input.reeling = true;
        break;
      case 'CATCH':
        if (game.catchAnim > 0.35) continueAfterCatch();
        break;
      case 'SUMMARY':
        if (game.catchAnim >= 1) startDay();
        break;
      case 'PAUSED':
        resumeGame();
        break;
      default:
        break;
    }
  }
}

function onKeyUp(event) {
  input.keys[event.code] = false;
  if (event.code === 'Space') input.reeling = false;
}

function handleEscape() {
  if (!game) return;
  if (game.screen === 'PAUSED') {
    resumeGame();
  } else if (game.screen === 'SHOP' || game.screen === 'LOG') {
    closeOverlay();
  } else if (game.screen === 'PLAYING' || game.screen === 'FIGHT') {
    pauseGame();
  }
}

function pauseGame() {
  if (game.screen === 'PLAYING' || game.screen === 'FIGHT') {
    game.screenBeforePause = game.screen;
    game.screen = 'PAUSED';
    input.reeling = false;
    announce('Paused. Press Escape to resume.');
  }
}

function resumeGame() {
  if (game.screen === 'PAUSED') {
    game.screen = game.screenBeforePause;
    announce('Fishing again.');
  }
}

function toggleLog() {
  if (!game) return;
  if (game.screen === 'LOG') {
    closeOverlay();
  } else if (game.screen === 'PLAYING') {
    game.screenBeforePause = 'PLAYING';
    game.screen = 'LOG';
    input.reeling = false;
    announce('Catch log open. ' + discoveredCount() + ' of 12 species discovered.');
  } else if (game.screen === 'PAUSED' && game.screenBeforePause === 'PLAYING') {
    game.screen = 'LOG';
  }
}

function toggleShop() {
  if (!game) return;
  if (game.screen === 'SHOP') {
    closeOverlay();
  } else if (game.screen === 'PLAYING' && game.phase === 'aim') {
    game.screenBeforePause = 'PLAYING';
    game.screen = 'SHOP';
    input.reeling = false;
    announce('The Charcoal Shack. ' + save.coins + ' coins.');
  } else if (game.screen === 'PLAYING') {
    showToast('Reel in before visiting the Shack');
  }
}

function closeOverlay() {
  if (!game) return;
  if (game.screen === 'SHOP' || game.screen === 'LOG') {
    game.screen = 'PLAYING';
    announce('Back to the water.');
  }
}

function cycleBait() {
  if (!game || game.screen !== 'PLAYING' || game.phase !== 'aim') return;
  const owned = BAITS.filter(function (bait) { return bait.id === 'worm' || save.baits[bait.id] > 0; });
  let index = owned.findIndex(function (bait) { return bait.id === save.bait; });
  index = (index + 1) % owned.length;
  save.bait = owned[index].id;
  persistSave();
  showToast('Bait set: ' + BAIT_BY_ID[save.bait].name, 'good');
  announce('Bait: ' + BAIT_BY_ID[save.bait].name);
}

function selectSpot(index, announceIt) {
  if (!game || !SPOTS[index]) return;
  if (!save.spots[index]) {
    showToast('That water is not unlocked');
    return;
  }
  if (game.screen !== 'PLAYING' || game.phase !== 'aim') {
    if (announceIt) showToast('Reel in before changing water');
    return;
  }
  save.spot = index;
  persistSave();
  if (announceIt) {
    showToast('Fishing the ' + SPOTS[index].name, 'good');
    announce('Now fishing the ' + SPOTS[index].name + '.');
  }
}

// ---------------------------------------------------------------------------
// Day flow, casting and the bite
// ---------------------------------------------------------------------------

function startDay() {
  game = createGame('PLAYING');
  game.clock = DAY_START;
  input.reeling = false;
  updateAimFromPointer();
  announce('Day ' + game.dayNumber + ' begins at the crater lake. Aim and click to cast.');
  Sound.coin();
}

function dayEndClock() {
  return save.lantern ? DAY_DUSK : DAY_DARK;
}

function rodTip() {
  if (!game) return { x: 251, y: 172 };
  if (game.screen === 'FIGHT' && game.fight) return { x: 294, y: 238 };
  const bob = Math.sin(ambientTime * 1.1) * 2.2;
  return { x: 251, y: 172 + bob };
}

function castLine() {
  if (!game || game.phase !== 'aim') return;
  updateAimFromPointer();
  const tip = rodTip();
  const target = { x: game.aim.x, y: game.aim.y };
  let bait = currentBait();
  if (bait.id !== 'worm') {
    if (save.baits[bait.id] > 0) {
      save.baits[bait.id] -= 1;
    } else {
      showToast('Out of bait - using Worm');
      save.bait = 'worm';
      bait = BAIT_BY_ID.worm;
    }
  }
  if (bait.id !== 'worm') persistSave();
  game.pendingBait = bait.id;
  game.cast = {
    t: 0,
    duration: 0.7 + Math.hypot(target.x - tip.x, target.y - tip.y) / 900,
    fromX: tip.x,
    fromY: tip.y,
    toX: target.x,
    toY: target.y
  };
  game.bobber = { x: tip.x, y: tip.y, tx: target.x, ty: target.y, r: 5.5 };
  game.phase = 'cast';
  game.phaseTime = 0;
  game.biteWait = game.rng.range(bait.wait[0], bait.wait[1]) + SPOTS[save.spot].wait;
  Sound.cast();
  announce('Cast. Watch the float.');
}

function finishCast() {
  const bobber = game.bobber;
  game.phase = 'wait';
  game.phaseTime = 0;
  addRipple(bobber.tx, bobber.ty, 34, 0.8);
  addRipple(bobber.tx, bobber.ty, 56, 0.38);
  addParticles(bobber.tx, bobber.ty - 2, 12, 'small');
  game.shake = Math.max(game.shake, 1.8);
  Sound.plop();
}

function spookFish() {
  if (!game || game.phase !== 'wait') return;
  game.phase = 'spooked';
  game.phaseTime = 0;
  showToast('SPOOKED - the shadow fled', 'bad');
  announce('Too early. The fish spooked.');
  addRipple(game.bobber.tx, game.bobber.ty, 42, 0.6);
  Sound.miss();
}

function startBite() {
  const species = rollSpecies();
  const weight = rollWeight(species);
  game.pendingCatch = {
    species: species,
    weight: weight,
    value: valueOf(species, weight),
    weightFill: (weight - species.weight[0]) / Math.max(0.01, species.weight[1] - species.weight[0])
  };
  game.phase = 'bite';
  game.phaseTime = 0;
  game.biteTime = 0.9;
  addRipple(game.bobber.tx, game.bobber.ty, 28, 0.7);
  Sound.bite();
  announce('Bite! Click now to strike.');
}

function missBite() {
  game.phase = 'missed';
  game.phaseTime = 0;
  game.pendingCatch = null;
  showToast('MISSED - bait stolen', 'bad');
  announce('The bite was missed.');
  addRipple(game.bobber.tx, game.bobber.ty, 22, 0.4);
  Sound.miss();
}

function hookFish() {
  if (!game || game.phase !== 'bite' || !game.pendingCatch) return;
  const caught = game.pendingCatch;
  game.screen = 'FIGHT';
  game.phase = 'fight';
  game.fight = createFight(caught);
  input.reeling = true;
  Sound.splash();
  addParticles(game.bobber.tx, game.bobber.ty, 20, 'big');
  addRipple(game.bobber.tx, game.bobber.ty, 56, 0.9);
  announce('Hooked. Hold to reel, release when the line strains.');
}

function createFight(caught) {
  const rod = currentRod();
  const difficulty = speciesDifficulty(caught.species, caught.weight);
  const width = clamp(rod.band - difficulty * 0.035, 0.10, 0.30);
  const surfaceX = game.bobber ? game.bobber.tx : 650;
  const surfaceY = game.bobber ? game.bobber.ty : 420;
  return {
    species: caught.species,
    weight: caught.weight,
    value: caught.value,
    weightFill: caught.weightFill,
    difficulty: difficulty,
    stamina: 1,
    drain: 0.9 / (5.5 + difficulty * 3.4),
    tension: 0.52,
    bandCenter: 0.52,
    bandWidth: width,
    bandPhase: game.rng.range(0, TAU),
    elapsed: 0,
    redTime: 0,
    holding: false,
    startX: surfaceX,
    startY: surfaceY,
    fishX: surfaceX,
    fishY: surfaceY + 28,
    distance: 1,
    thrash: game.rng.range(0, TAU),
    runTimer: game.rng.range(2.6, 4.4),
    run: 0,
    splashTimer: 0,
    reelTimer: 0
  };
}

function rollSpecies() {
  const bait = BAIT_BY_ID[game.pendingBait] || BAITS[0];
  const odds = Object.assign({}, bait.odds);
  if (game.clock >= DAY_DARK) {
    odds.rare += odds.common * 0.18;
    odds.legendary += odds.common * 0.04;
    odds.common *= 0.78;
  }
  if (save.spot === 2) {
    odds.rare += 0.02;
    odds.legendary += 0.004;
  }
  let roll = game.rng.next();
  let rarity = 'common';
  for (const key of RARITY_ORDER) {
    if (roll < odds[key]) {
      rarity = key;
      break;
    }
    roll -= odds[key];
  }
  let pool = SPECIES.filter(function (species) {
    return species.spot === save.spot && species.rarity === rarity;
  });
  if (pool.length === 0) {
    const order = ['rare', 'uncommon', 'common'];
    for (const fallback of order) {
      pool = SPECIES.filter(function (species) {
        return species.spot === save.spot && species.rarity === fallback;
      });
      if (pool.length) break;
    }
  }
  if (pool.length === 0) pool = SPECIES.filter(function (species) { return species.spot === save.spot; });
  return game.rng.pick(pool);
}

function rollWeight(species) {
  const t = game.rng.next();
  const shaped = Math.pow(t, 1.55);
  const value = lerp(species.weight[0], species.weight[1], shaped);
  return Math.round(value * 100) / 100;
}

// ---------------------------------------------------------------------------
// The fight: hold to reel, release to let it run
// ---------------------------------------------------------------------------

function updateFight(dt) {
  const fight = game.fight;
  if (!fight) return;
  fight.elapsed += dt;
  fight.runTimer -= dt;
  if (fight.runTimer <= 0 && fight.run <= 0) {
    fight.run = game.rng.range(0.9, 1.35);
    fight.runTimer = game.rng.range(4.2, 6.8);
    fight.bandPhase = game.rng.range(0, TAU);
    showToast('RUN - let the line go', 'bad');
    Sound.splash();
  }
  if (fight.run > 0) fight.run = Math.max(0, fight.run - dt);

  const holding = !!(input.reeling || input.keys.Space);
  fight.holding = holding;
  const center = 0.5
    + Math.sin(fight.elapsed * 0.82 + fight.bandPhase) * 0.145
    + Math.sin(fight.elapsed * 0.29 + 1.7) * 0.045
    + (fight.run > 0 ? 0.075 : 0);
  fight.bandCenter = clamp(center, 0.16, 0.84);

  if (holding) {
    fight.tension += (0.34 + (fight.run > 0 ? 0.55 : 0)) * dt;
    fight.distance = Math.max(0.18, fight.distance - dt * 0.052);
  } else {
    fight.tension -= (0.48 - (fight.run > 0 ? 0.12 : 0)) * dt;
    fight.distance = Math.min(1, fight.distance + dt * 0.012);
  }
  fight.tension = clamp(fight.tension, 0, 1);

  const inside = Math.abs(fight.tension - fight.bandCenter) <= fight.bandWidth * 0.5;
  if (holding && inside) {
    fight.stamina -= fight.drain * currentRod().reel * dt;
    fight.reelTimer -= dt;
    if (fight.reelTimer <= 0) {
      fight.reelTimer = 0.105;
      Sound.reel();
      addParticles(fight.fishX + 12, fight.fishY - 4, 2, 'small');
    }
  }
  if (fight.tension > 0.875) {
    fight.redTime += dt;
  } else {
    fight.redTime = Math.max(0, fight.redTime - dt * 2.2);
  }
  if (fight.redTime > 0.72) {
    snapLine();
    return;
  }
  if (fight.stamina <= 0) {
    landFish();
    return;
  }

  fight.fishX = lerp(390, fight.startX, fight.distance);
  fight.fishY = lerp(472, fight.startY + 24, fight.distance);
  fight.thrash += dt * (holding ? 13 : 8);
  fight.splashTimer -= dt;
  if (fight.splashTimer <= 0) {
    fight.splashTimer = game.rng.range(0.22, 0.48);
    addParticles(fight.fishX, fight.fishY - 16, 3, 'small');
    addRipple(fight.fishX, fight.fishY - 18, 16 + (1 - fight.distance) * 18, 0.25);
  }
}

function snapLine() {
  const fight = game.fight;
  game.screen = 'PLAYING';
  game.phase = 'snapped';
  game.phaseTime = 0;
  game.fight = null;
  game.bobber = null;
  game.cast = null;
  game.pendingCatch = null;
  game.redFlash = 1;
  game.shake = 16;
  game.snapFx = 1.4;
  input.reeling = false;
  Sound.snap();
  showToast('SNAP - the line parts', 'bad');
  announce('The line snapped. The fish is gone.');
}

function landFish() {
  const fight = game.fight;
  if (!fight) return;
  const species = fight.species;
  const weight = fight.weight;
  const value = fight.value;
  const record = save.log[species.id] || { count: 0, best: 0 };
  record.count += 1;
  record.best = Math.max(record.best, weight);
  save.log[species.id] = record;
  save.coins += value;
  persistSave();

  const catchEntry = { species: species, weight: weight, value: value };
  game.dayCoins += value;
  game.catches.push(catchEntry);
  game.recent.unshift(catchEntry);
  if (game.recent.length > 3) game.recent.pop();
  game.caught = catchEntry;
  game.catchAnim = 0;
  game.screen = 'CATCH';
  game.phase = 'aim';
  game.fight = null;
  game.bobber = null;
  game.cast = null;
  game.pendingCatch = null;
  input.reeling = false;
  game.shake = Math.max(game.shake, 4);
  Sound.chime();
  announce('Landed ' + species.name + ', ' + formatWeight(weight) + ', worth ' + value + ' coins.');
}

function continueAfterCatch() {
  if (game.screen !== 'CATCH') return;
  game.caught = null;
  game.catchAnim = 0;
  if (game.duskPending || game.clock >= dayEndClock()) {
    showSummary();
  } else {
    game.screen = 'PLAYING';
    game.phase = 'aim';
    updateAimFromPointer();
    announce('Keep fishing. Aim and click to cast.');
  }
}

function showSummary() {
  if (!game || game.screen === 'SUMMARY') return;
  game.screen = 'SUMMARY';
  game.screenBeforePause = 'SUMMARY';
  game.summaryDay = game.dayNumber;
  game.catchAnim = 0;
  input.reeling = false;
  if (!game.dayCounted) {
    game.dayCounted = true;
    save.days += 1;
    persistSave();
  }
  announce('Dusk summary. ' + game.catches.length + ' fish landed, ' + game.dayCoins + ' coins earned.');
}

function biggestCatch() {
  let biggest = null;
  for (const entry of game.catches) {
    if (!biggest || entry.weight > biggest.weight) biggest = entry;
  }
  return biggest;
}

// ---------------------------------------------------------------------------
// Simulation update
// ---------------------------------------------------------------------------

function updateClock(dt) {
  game.clock += dt * MINUTES_PER_SECOND;
  if (game.clock >= dayEndClock()) {
    game.clock = dayEndClock();
    if (!game.duskPending) {
      game.duskPending = true;
      game.duskTimer = 2.2;
      showToast('THE LIGHT DIES - heading home', 'bad');
      announce('Dusk. The fishing day is over.');
    }
  }
  if (game.screen === 'PLAYING' && game.duskPending) {
    game.duskTimer -= dt;
    if (game.duskTimer <= 0) showSummary();
  }
}

function updatePlaying(dt) {
  game.phaseTime += dt;
  if (game.phase === 'cast' && game.cast) {
    game.cast.t = Math.min(1, game.cast.t + dt / game.cast.duration);
    const t = game.cast.t;
    const x = lerp(game.cast.fromX, game.cast.toX, t);
    const baseY = lerp(game.cast.fromY, game.cast.toY, t);
    const arc = Math.sin(t * Math.PI) * (55 + Math.hypot(game.cast.toX - game.cast.fromX, game.cast.toY - game.cast.fromY) * 0.18);
    game.bobber.x = x;
    game.bobber.y = baseY - arc;
    if (game.cast.t >= 1) finishCast();
    return;
  }
  if (game.phase === 'wait') {
    game.biteWait -= dt;
    if (game.biteWait <= 0) startBite();
    return;
  }
  if (game.phase === 'bite') {
    game.biteTime -= dt;
    if (game.biteTime <= 0) missBite();
    return;
  }
  if (game.phase === 'spooked' || game.phase === 'missed') {
    if (game.phaseTime > 1.15) {
      game.phase = 'aim';
      game.phaseTime = 0;
      game.bobber = null;
      game.pendingCatch = null;
      updateAimFromPointer();
      announce('Line back in. Aim and click to cast.');
    }
    return;
  }
  if (game.phase === 'snapped') {
    if (game.phaseTime > 1.6) {
      game.phase = 'aim';
      game.phaseTime = 0;
      updateAimFromPointer();
    }
    return;
  }
  if (game.phase === 'aim') updateAimFromPointer();
}

function updateEffects(dt) {
  game.shake = Math.max(0, game.shake - dt * 22);
  game.redFlash = Math.max(0, game.redFlash - dt * 1.7);
  game.snapFx = Math.max(0, game.snapFx - dt);
  if (game.toastTime > 0) {
    game.toastTime -= dt;
    if (game.toastTime <= 0) game.toast = null;
  }
  for (let i = game.ripples.length - 1; i >= 0; i -= 1) {
    const ripple = game.ripples[i];
    ripple.t += dt;
    if (ripple.t > ripple.max) game.ripples.splice(i, 1);
  }
  for (let i = game.particles.length - 1; i >= 0; i -= 1) {
    const particle = game.particles[i];
    particle.life -= dt;
    particle.vy += particle.gravity * dt;
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    if (particle.life <= 0) game.particles.splice(i, 1);
  }
}

function update(dt) {
  if (!game) return;
  ambientTime += dt;
  updateEffects(dt);
  if (game.screen === 'PLAYING' || game.screen === 'FIGHT') {
    updateClock(dt);
  }
  if (game.screen === 'PLAYING') {
    updatePlaying(dt);
  } else if (game.screen === 'FIGHT') {
    updateFight(dt);
  } else if (game.screen === 'CATCH' || game.screen === 'SUMMARY') {
    game.catchAnim = Math.min(1, game.catchAnim + dt * 3.8);
  }
}

// ---------------------------------------------------------------------------
// Procedural fish art
// ---------------------------------------------------------------------------

function fishBodyPath(ctx, species) {
  const L = species.len;
  const Hh = species.h;
  ctx.beginPath();
  switch (species.body) {
    case 'darter':
      ctx.moveTo(-L * 0.47, 0);
      ctx.bezierCurveTo(-L * 0.42, -Hh * 0.35, L * 0.05, -Hh * 0.52, L * 0.51, -Hh * 0.10);
      ctx.quadraticCurveTo(L * 0.59, 0, L * 0.51, Hh * 0.10);
      ctx.bezierCurveTo(L * 0.05, Hh * 0.52, -L * 0.42, Hh * 0.35, -L * 0.47, 0);
      break;
    case 'perch':
      ctx.moveTo(-L * 0.43, 0);
      ctx.bezierCurveTo(-L * 0.38, -Hh * 0.70, L * 0.08, -Hh * 0.82, L * 0.39, -Hh * 0.35);
      ctx.quadraticCurveTo(L * 0.50, 0, L * 0.39, Hh * 0.35);
      ctx.bezierCurveTo(L * 0.08, Hh * 0.82, -L * 0.38, Hh * 0.70, -L * 0.43, 0);
      break;
    case 'koi':
      ctx.moveTo(-L * 0.45, 0);
      ctx.bezierCurveTo(-L * 0.42, -Hh * 0.65, L * 0.12, -Hh * 0.74, L * 0.43, -Hh * 0.25);
      ctx.quadraticCurveTo(L * 0.52, 0, L * 0.43, Hh * 0.25);
      ctx.bezierCurveTo(L * 0.12, Hh * 0.74, -L * 0.42, Hh * 0.65, -L * 0.45, 0);
      break;
    case 'trout':
      ctx.moveTo(-L * 0.47, 0);
      ctx.bezierCurveTo(-L * 0.40, -Hh * 0.44, L * 0.12, -Hh * 0.54, L * 0.48, -Hh * 0.12);
      ctx.quadraticCurveTo(L * 0.55, 0, L * 0.48, Hh * 0.12);
      ctx.bezierCurveTo(L * 0.12, Hh * 0.54, -L * 0.40, Hh * 0.44, -L * 0.47, 0);
      break;
    case 'pike':
      ctx.moveTo(-L * 0.48, 0);
      ctx.bezierCurveTo(-L * 0.38, -Hh * 0.42, L * 0.22, -Hh * 0.44, L * 0.46, -Hh * 0.06);
      ctx.lineTo(L * 0.54, -Hh * 0.035);
      ctx.quadraticCurveTo(L * 0.59, 0, L * 0.54, Hh * 0.035);
      ctx.lineTo(L * 0.46, Hh * 0.06);
      ctx.bezierCurveTo(L * 0.22, Hh * 0.44, -L * 0.38, Hh * 0.42, -L * 0.48, 0);
      break;
    case 'sturgeon':
      ctx.moveTo(-L * 0.48, 0);
      ctx.bezierCurveTo(-L * 0.44, -Hh * 0.50, L * 0.12, -Hh * 0.60, L * 0.43, -Hh * 0.16);
      ctx.quadraticCurveTo(L * 0.55, -Hh * 0.06, L * 0.58, 0);
      ctx.quadraticCurveTo(L * 0.55, Hh * 0.06, L * 0.43, Hh * 0.16);
      ctx.bezierCurveTo(L * 0.12, Hh * 0.60, -L * 0.44, Hh * 0.50, -L * 0.48, 0);
      break;
    case 'lantern':
      ctx.moveTo(-L * 0.47, 0);
      ctx.bezierCurveTo(-L * 0.40, -Hh * 0.55, L * 0.02, -Hh * 0.80, L * 0.28, -Hh * 0.70);
      ctx.bezierCurveTo(L * 0.50, -Hh * 0.60, L * 0.52, Hh * 0.60, L * 0.28, Hh * 0.70);
      ctx.bezierCurveTo(L * 0.02, Hh * 0.80, -L * 0.40, Hh * 0.55, -L * 0.47, 0);
      break;
    case 'marlin':
      ctx.moveTo(-L * 0.46, 0);
      ctx.bezierCurveTo(-L * 0.40, -Hh * 0.52, L * 0.18, -Hh * 0.55, L * 0.47, -Hh * 0.10);
      ctx.quadraticCurveTo(L * 0.53, 0, L * 0.47, Hh * 0.10);
      ctx.bezierCurveTo(L * 0.18, Hh * 0.55, -L * 0.40, Hh * 0.52, -L * 0.46, 0);
      break;
    case 'caldeira':
      ctx.moveTo(-L * 0.44, 0);
      ctx.lineTo(-L * 0.47, -Hh * 0.15);
      ctx.lineTo(-L * 0.38, -Hh * 0.20);
      ctx.lineTo(-L * 0.35, -Hh * 0.55);
      ctx.lineTo(-L * 0.20, -Hh * 0.46);
      ctx.lineTo(-L * 0.08, -Hh * 0.80);
      ctx.lineTo(L * 0.07, -Hh * 0.62);
      ctx.lineTo(L * 0.20, -Hh * 0.85);
      ctx.lineTo(L * 0.30, -Hh * 0.55);
      ctx.lineTo(L * 0.46, -Hh * 0.30);
      ctx.quadraticCurveTo(L * 0.56, 0, L * 0.45, Hh * 0.28);
      ctx.lineTo(L * 0.30, Hh * 0.60);
      ctx.lineTo(L * 0.12, Hh * 0.70);
      ctx.lineTo(-L * 0.05, Hh * 0.55);
      ctx.lineTo(-L * 0.22, Hh * 0.68);
      ctx.lineTo(-L * 0.34, Hh * 0.48);
      ctx.lineTo(-L * 0.44, Hh * 0.25);
      ctx.closePath();
      break;
    case 'roach':
    default:
      ctx.moveTo(-L * 0.46, 0);
      ctx.bezierCurveTo(-L * 0.38, -Hh * 0.56, L * 0.08, -Hh * 0.64, L * 0.43, -Hh * 0.12);
      ctx.quadraticCurveTo(L * 0.52, 0, L * 0.43, Hh * 0.12);
      ctx.bezierCurveTo(L * 0.08, Hh * 0.64, -L * 0.38, Hh * 0.56, -L * 0.46, 0);
      break;
  }
  ctx.closePath();
}

function drawFishTail(ctx, species, fill, stroke) {
  const L = species.len;
  const Hh = species.h;
  ctx.beginPath();
  switch (species.body) {
    case 'marlin':
      ctx.moveTo(-L * 0.44, 0);
      ctx.quadraticCurveTo(-L * 0.63, -Hh * 0.75, -L * 0.70, -Hh * 0.42);
      ctx.quadraticCurveTo(-L * 0.56, 0, -L * 0.70, Hh * 0.42);
      ctx.quadraticCurveTo(-L * 0.63, Hh * 0.75, -L * 0.44, 0);
      break;
    case 'sturgeon':
      ctx.moveTo(-L * 0.44, 0);
      ctx.quadraticCurveTo(-L * 0.62, -Hh * 0.48, -L * 0.74, -Hh * 0.62);
      ctx.quadraticCurveTo(-L * 0.58, -Hh * 0.04, -L * 0.66, Hh * 0.30);
      ctx.quadraticCurveTo(-L * 0.54, Hh * 0.22, -L * 0.44, 0);
      break;
    case 'koi':
      ctx.moveTo(-L * 0.44, 0);
      ctx.quadraticCurveTo(-L * 0.66, -Hh * 0.58, -L * 0.78, -Hh * 0.70);
      ctx.quadraticCurveTo(-L * 0.62, -Hh * 0.05, -L * 0.72, Hh * 0.35);
      ctx.quadraticCurveTo(-L * 0.58, Hh * 0.55, -L * 0.44, 0);
      break;
    case 'caldeira':
      ctx.moveTo(-L * 0.43, 0);
      ctx.lineTo(-L * 0.72, -Hh * 0.95);
      ctx.lineTo(-L * 0.60, -Hh * 0.28);
      ctx.lineTo(-L * 0.82, -Hh * 0.10);
      ctx.lineTo(-L * 0.61, Hh * 0.10);
      ctx.lineTo(-L * 0.72, Hh * 0.78);
      ctx.lineTo(-L * 0.43, 0);
      break;
    case 'lantern':
      ctx.moveTo(-L * 0.45, 0);
      ctx.quadraticCurveTo(-L * 0.62, -Hh * 0.30, -L * 0.66, -Hh * 0.24);
      ctx.quadraticCurveTo(-L * 0.54, 0, -L * 0.66, Hh * 0.24);
      ctx.quadraticCurveTo(-L * 0.62, Hh * 0.30, -L * 0.45, 0);
      break;
    default:
      ctx.moveTo(-L * 0.43, 0);
      ctx.quadraticCurveTo(-L * 0.62, -Hh * 0.58, -L * 0.68, -Hh * 0.45);
      ctx.quadraticCurveTo(-L * 0.58, 0, -L * 0.68, Hh * 0.45);
      ctx.quadraticCurveTo(-L * 0.62, Hh * 0.58, -L * 0.43, 0);
      break;
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

function drawFishFins(ctx, species, fill, accent) {
  const L = species.len;
  const Hh = species.h;
  ctx.fillStyle = fill;
  ctx.strokeStyle = accent;
  ctx.lineWidth = 0.9;
  if (species.body === 'perch') {
    for (let i = 0; i < 5; i += 1) {
      const x = -L * 0.18 + i * L * 0.10;
      ctx.beginPath();
      ctx.moveTo(x, -Hh * 0.50);
      ctx.lineTo(x + L * 0.025, -Hh * 0.85);
      ctx.lineTo(x + L * 0.06, -Hh * 0.50);
      ctx.closePath();
      ctx.fill();
    }
  } else if (species.body === 'marlin') {
    ctx.beginPath();
    ctx.moveTo(-L * 0.12, -Hh * 0.48);
    ctx.quadraticCurveTo(L * 0.02, -Hh * 1.45, L * 0.18, -Hh * 0.42);
    ctx.closePath();
    ctx.fill();
  } else if (species.body === 'caldeira') {
    for (let i = 0; i < 4; i += 1) {
      const x = -L * 0.22 + i * L * 0.13;
      ctx.beginPath();
      ctx.moveTo(x, -Hh * 0.56);
      ctx.lineTo(x + L * 0.04, -Hh * (1.0 + i * 0.08));
      ctx.lineTo(x + L * 0.09, -Hh * 0.50);
      ctx.closePath();
      ctx.fill();
    }
  } else if (species.body !== 'ray' && species.body !== 'eel') {
    ctx.beginPath();
    ctx.moveTo(-L * 0.18, -Hh * 0.44);
    ctx.quadraticCurveTo(-L * 0.04, -Hh * 0.82, L * 0.12, -Hh * 0.36);
    ctx.closePath();
    ctx.fill();
  }
  if (species.body !== 'ray' && species.body !== 'eel') {
    ctx.beginPath();
    ctx.moveTo(L * 0.02, Hh * 0.32);
    ctx.quadraticCurveTo(L * 0.12, Hh * 0.70, L * 0.22, Hh * 0.24);
    ctx.closePath();
    ctx.fill();
  }
}

function drawFishPattern(ctx, species) {
  const L = species.len;
  const Hh = species.h;
  ctx.save();
  fishBodyPath(ctx, species);
  ctx.clip();
  ctx.fillStyle = species.accent;
  ctx.strokeStyle = species.accent;
  if (species.pattern === 'scales') {
    ctx.globalAlpha = 0.22;
    ctx.lineWidth = 1;
    for (let row = -3; row <= 3; row += 1) {
      for (let col = -4; col <= 4; col += 1) {
        ctx.beginPath();
        ctx.arc(col * L * 0.10, row * Hh * 0.14 + (col % 2) * Hh * 0.05, Math.min(4, Hh * 0.13), 0.1, Math.PI - 0.1);
        ctx.stroke();
      }
    }
  } else if (species.pattern === 'stripe') {
    ctx.globalAlpha = 0.34;
    ctx.lineWidth = Math.max(1, Hh * 0.09);
    for (let i = -3; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.moveTo(i * L * 0.13, -Hh * 0.6);
      ctx.quadraticCurveTo(i * L * 0.10 + L * 0.03, 0, i * L * 0.13, Hh * 0.6);
      ctx.stroke();
    }
  } else if (species.pattern === 'bars') {
    ctx.globalAlpha = 0.28;
    for (let i = -2; i <= 2; i += 1) {
      ctx.fillRect(i * L * 0.14 - L * 0.02, -Hh * 0.7, L * 0.035, Hh * 1.4);
    }
  } else if (species.pattern === 'patches') {
    ctx.globalAlpha = 0.64;
    const blobs = [[-0.2, -0.1, 0.17], [0.10, -0.26, 0.13], [0.20, 0.2, 0.15], [-0.34, 0.18, 0.10]];
    for (const b of blobs) {
      ctx.beginPath();
      ctx.ellipse(b[0] * L, b[1] * Hh, b[2] * L, b[2] * Hh * 1.4, -0.3, 0, TAU);
      ctx.fill();
    }
  } else if (species.pattern === 'spots' || species.pattern === 'speckle') {
    ctx.globalAlpha = 0.48;
    for (let i = 0; i < 16; i += 1) {
      const x = ((i * 37) % 53) / 53 * L * 0.78 - L * 0.30;
      const y = ((i * 29) % 43) / 43 * Hh * 0.9 - Hh * 0.45;
      ctx.beginPath();
      ctx.arc(x, y, species.pattern === 'speckle' ? 1.6 : 2.1, 0, TAU);
      ctx.fill();
    }
  } else if (species.pattern === 'dots') {
    ctx.globalAlpha = 0.8;
    ctx.shadowColor = species.glow;
    ctx.shadowBlur = 6;
    for (let i = 0; i < 10; i += 1) {
      ctx.beginPath();
      ctx.arc(-L * 0.34 + i * L * 0.075, Math.sin(i * 1.8) * Hh * 0.25, 1.8, 0, TAU);
      ctx.fill();
    }
    ctx.shadowBlur = 0;
  } else if (species.pattern === 'scutes') {
    ctx.globalAlpha = 0.72;
    for (let i = 0; i < 7; i += 1) {
      const x = -L * 0.34 + i * L * 0.10;
      ctx.beginPath();
      ctx.moveTo(x, -Hh * 0.46);
      ctx.lineTo(x + L * 0.015, -Hh * 0.62);
      ctx.lineTo(x + L * 0.04, -Hh * 0.45);
      ctx.closePath();
      ctx.fill();
    }
  } else if (species.pattern === 'glow') {
    const grad = ctx.createRadialGradient(L * 0.22, -Hh * 0.18, 1, L * 0.22, -Hh * 0.18, Hh * 0.9);
    grad.addColorStop(0, withAlpha(species.glow, 0.55));
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(-L * 0.6, -Hh, L * 1.2, Hh * 2);
  } else if (species.pattern === 'cracks') {
    ctx.globalAlpha = 0.9;
    ctx.shadowColor = species.glow;
    ctx.shadowBlur = 8;
    ctx.lineWidth = 1.7;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-L * 0.25 + i * L * 0.14, -Hh * 0.45);
      ctx.lineTo(-L * 0.18 + i * L * 0.14, -Hh * 0.10);
      ctx.lineTo(-L * 0.28 + i * L * 0.14, Hh * 0.10);
      ctx.lineTo(-L * 0.20 + i * L * 0.14, Hh * 0.48);
      ctx.stroke();
    }
    ctx.shadowBlur = 0;
  }
  ctx.restore();
}

function drawFishEye(ctx, species, silhouette) {
  if (silhouette) return;
  const L = species.len;
  const Hh = species.h;
  ctx.beginPath();
  ctx.arc(L * 0.33, -Hh * 0.10, Math.max(2.2, Hh * 0.09), 0, TAU);
  ctx.fillStyle = '#f6e9cf';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(L * 0.345, -Hh * 0.10, Math.max(1.1, Hh * 0.045), 0, TAU);
  ctx.fillStyle = '#0a0807';
  ctx.fill();
  if (species.rarity !== 'common') {
    ctx.beginPath();
    ctx.arc(L * 0.33, -Hh * 0.10, Math.max(3.2, Hh * 0.14), 0, TAU);
    ctx.strokeStyle = withAlpha(species.glow, 0.45);
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

function drawRay(ctx, species, silhouette) {
  const L = species.len;
  const Hh = species.h;
  const fill = silhouette ? '#080605' : species.baseColor;
  const edge = silhouette ? 'rgba(255,194,75,0.10)' : withAlpha(species.accent, 0.5);
  ctx.beginPath();
  ctx.moveTo(0, -Hh * 0.12);
  ctx.bezierCurveTo(-L * 0.14, -Hh * 0.55, -L * 0.38, -Hh * 0.55, -L * 0.50, -Hh * 0.05);
  ctx.bezierCurveTo(-L * 0.38, Hh * 0.32, -L * 0.18, Hh * 0.38, 0, Hh * 0.24);
  ctx.bezierCurveTo(L * 0.18, Hh * 0.38, L * 0.38, Hh * 0.32, L * 0.50, -Hh * 0.05);
  ctx.bezierCurveTo(L * 0.38, -Hh * 0.55, L * 0.14, -Hh * 0.55, 0, -Hh * 0.12);
  ctx.closePath();
  if (silhouette) {
    ctx.fillStyle = fill;
  } else {
    const grad = ctx.createLinearGradient(0, -Hh * 0.5, 0, Hh * 0.4);
    grad.addColorStop(0, species.baseColor);
    grad.addColorStop(1, species.belly);
    ctx.fillStyle = grad;
  }
  ctx.fill();
  ctx.strokeStyle = edge;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  if (!silhouette) {
    ctx.save();
    ctx.globalAlpha = 0.4;
    ctx.fillStyle = species.accent;
    for (let i = 0; i < 14; i += 1) {
      const x = (i % 7 - 3) * L * 0.09;
      const y = (Math.floor(i / 7) - 0.5) * Hh * 0.20;
      ctx.beginPath();
      ctx.arc(x, y, 1.8, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.beginPath();
  ctx.moveTo(-L * 0.44, 0);
  ctx.quadraticCurveTo(-L * 0.64, Hh * 0.12, -L * 0.82, Hh * 0.05);
  ctx.strokeStyle = silhouette ? fill : species.accent;
  ctx.lineWidth = Math.max(1.4, Hh * 0.055);
  ctx.stroke();
  drawFishEye(ctx, species, silhouette);
}

function drawEel(ctx, species, silhouette) {
  const L = species.len;
  const Hh = species.h;
  const grad = ctx.createLinearGradient(0, -Hh, 0, Hh);
  if (silhouette) {
    grad.addColorStop(0, '#080605');
    grad.addColorStop(1, '#080605');
  } else {
    grad.addColorStop(0, species.baseColor);
    grad.addColorStop(1, species.belly);
  }
  ctx.beginPath();
  ctx.moveTo(-L * 0.47, 0);
  ctx.bezierCurveTo(-L * 0.25, -Hh * 0.75, L * 0.02, Hh * 0.85, L * 0.34, -Hh * 0.10);
  ctx.bezierCurveTo(L * 0.42, -Hh * 0.24, L * 0.46, -Hh * 0.18, L * 0.49, 0);
  ctx.strokeStyle = grad;
  ctx.lineWidth = Hh;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.lineCap = 'butt';
  if (!silhouette) {
    ctx.save();
    ctx.globalAlpha = 0.88;
    ctx.fillStyle = species.glow;
    ctx.shadowColor = species.glow;
    ctx.shadowBlur = 7;
    for (let i = 0; i < 8; i += 1) {
      const t = i / 8;
      const x = -L * 0.40 + t * L * 0.80;
      const y = Math.sin(t * 7.2) * Hh * 0.28;
      ctx.beginPath();
      ctx.arc(x, y, 1.7, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.beginPath();
  ctx.moveTo(-L * 0.46, 0);
  ctx.lineTo(-L * 0.56, -Hh * 0.5);
  ctx.lineTo(-L * 0.54, Hh * 0.5);
  ctx.closePath();
  ctx.fillStyle = silhouette ? '#080605' : species.accent;
  ctx.globalAlpha = silhouette ? 1 : 0.45;
  ctx.fill();
  ctx.globalAlpha = 1;
  drawFishEye(ctx, species, silhouette);
}

function drawSpeciesAt(ctx, species, cx, cy, scale, options) {
  const opts = options || {};
  const silhouette = !!opts.silhouette;
  const alpha = opts.alpha === undefined ? 1 : opts.alpha;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(opts.rotation || 0);
  ctx.scale(scale * (opts.flip ? -1 : 1), scale);
  ctx.globalAlpha = alpha;

  if (!silhouette && opts.glow) {
    const radius = species.len * 0.62;
    const aura = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
    aura.addColorStop(0, withAlpha(species.glow, 0.20));
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, TAU);
    ctx.fill();
  }

  if (species.body === 'ray') {
    drawRay(ctx, species, silhouette);
    ctx.restore();
    return;
  }
  if (species.body === 'eel') {
    drawFishTail(ctx, species, silhouette ? '#080605' : species.accent, null);
    drawEel(ctx, species, silhouette);
    ctx.restore();
    return;
  }

  const dark = silhouette ? '#080605' : species.baseColor;
  drawFishTail(ctx, species, dark, silhouette ? 'rgba(255,194,75,0.08)' : withAlpha(species.accent, 0.28));
  drawFishFins(ctx, species, dark, silhouette ? 'rgba(255,194,75,0.08)' : withAlpha(species.accent, 0.5));

  fishBodyPath(ctx, species);
  if (silhouette) {
    ctx.fillStyle = dark;
  } else {
    const grad = ctx.createLinearGradient(0, -species.h * 0.55, 0, species.h * 0.55);
    grad.addColorStop(0, species.baseColor);
    grad.addColorStop(0.55, mixHex(species.baseColor, species.belly, 0.45));
    grad.addColorStop(1, species.belly);
    ctx.fillStyle = grad;
    if (opts.glow) {
      ctx.shadowColor = withAlpha(species.glow, 0.55);
      ctx.shadowBlur = 16;
    }
  }
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = silhouette ? 'rgba(255,194,75,0.10)' : withAlpha(species.accent, 0.65);
  ctx.lineWidth = silhouette ? 1 : 1.1;
  ctx.stroke();

  if (!silhouette) drawFishPattern(ctx, species);
  if (!silhouette) drawFishEye(ctx, species, silhouette);

  if (species.body === 'marlin') {
    ctx.beginPath();
    ctx.moveTo(species.len * 0.47, -species.h * 0.055);
    ctx.lineTo(species.len * 0.76, -species.h * 0.01);
    ctx.lineTo(species.len * 0.47, species.h * 0.055);
    ctx.closePath();
    ctx.fillStyle = silhouette ? dark : species.baseColor;
    ctx.fill();
  }
  if (species.body === 'lantern' && !silhouette) {
    ctx.beginPath();
    ctx.moveTo(species.len * 0.34, -species.h * 0.62);
    ctx.quadraticCurveTo(species.len * 0.48, -species.h * 1.05, species.len * 0.58, -species.h * 0.82);
    ctx.strokeStyle = withAlpha(species.glow, 0.8);
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(species.len * 0.58, -species.h * 0.82, 3, 0, TAU);
    ctx.fillStyle = species.glow;
    ctx.shadowColor = species.glow;
    ctx.shadowBlur = 14;
    ctx.fill();
    ctx.shadowBlur = 0;
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// The crater lake: sky, cliffs, water, ash and steam
// ---------------------------------------------------------------------------

function drawSky(ctx, light, clock, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, WATER_Y + 36);
  sky.addColorStop(0, light.skyTop);
  sky.addColorStop(0.62, light.skyMid);
  sky.addColorStop(1, light.horizon);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, WATER_Y + 40);

  if (light.t < 0.22) {
    ctx.save();
    for (let i = 0; i < 42; i += 1) {
      const x = ((i * 137 + 41) % 940) + 10;
      const y = ((i * 53 + 23) % 150) + 8;
      const flicker = 0.35 + Math.sin(time * 0.8 + i * 1.7) * 0.18;
      ctx.globalAlpha = (1 - light.t / 0.22) * flicker;
      ctx.fillStyle = i % 4 === 0 ? PALETTE.gold : PALETTE.mist;
      ctx.fillRect(x, y, i % 5 === 0 ? 1.6 : 1, 1);
    }
    ctx.restore();
  }

  const sunX = 700 - light.t * 285 + Math.sin(time * 0.05) * 4;
  const sunY = 184 - Math.sin(light.t * Math.PI) * 88;
  const glow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 300);
  glow.addColorStop(0, light.sun);
  glow.addColorStop(0.07, light.sun);
  glow.addColorStop(0.24, light.horizon);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = 0.54;
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, WATER_Y + 30);
  ctx.globalAlpha = 1;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 16, 0, TAU);
  ctx.fillStyle = light.sun;
  ctx.fill();
  ctx.globalAlpha = 0.38;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 26, 0, TAU);
  ctx.strokeStyle = light.sun;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = 0.18;
  for (let i = 0; i < 3; i += 1) {
    const y = 78 + i * 43 + Math.sin(time * 0.08 + i) * 7;
    const band = ctx.createLinearGradient(0, y, W, y);
    band.addColorStop(0, 'rgba(255,255,255,0)');
    band.addColorStop(0.45, light.haze);
    band.addColorStop(0.55, light.haze);
    band.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = band;
    ctx.fillRect(0, y, W, 2 + i);
  }
  ctx.restore();
}

function drawCliffs(ctx, light, time) {
  const far = [[0, 236], [52, 211], [104, 226], [162, 198], [218, 216], [276, 186], [336, 208], [392, 178], [448, 202], [500, 188], [548, 216], [608, 186], [666, 210], [724, 192], [786, 216], [842, 198], [902, 224], [960, 208]];
  ctx.beginPath();
  ctx.moveTo(0, 260);
  for (const point of far) ctx.lineTo(point[0], point[1]);
  ctx.lineTo(W, 260);
  ctx.closePath();
  const farGrad = ctx.createLinearGradient(0, 160, 0, 260);
  farGrad.addColorStop(0, '#1b1210');
  farGrad.addColorStop(1, '#0d0908');
  ctx.fillStyle = farGrad;
  ctx.fill();
  ctx.beginPath();
  for (let i = 0; i < far.length; i += 1) {
    if (i === 0) ctx.moveTo(far[i][0], far[i][1]); else ctx.lineTo(far[i][0], far[i][1]);
  }
  ctx.strokeStyle = light.rim;
  ctx.globalAlpha = 0.35;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.globalAlpha = 1;

  const near = [[0, 250], [74, 234], [128, 247], [196, 222], [258, 240], [316, 214], [382, 236], [430, 222], [486, 244], [556, 228], [620, 246], [690, 226], [756, 246], [826, 232], [890, 250], [960, 238]];
  ctx.beginPath();
  ctx.moveTo(0, 278);
  for (const point of near) ctx.lineTo(point[0], point[1]);
  ctx.lineTo(W, 278);
  ctx.closePath();
  const nearGrad = ctx.createLinearGradient(0, 205, 0, 278);
  nearGrad.addColorStop(0, '#100b0a');
  nearGrad.addColorStop(1, '#080605');
  ctx.fillStyle = nearGrad;
  ctx.fill();
  ctx.beginPath();
  for (let i = 0; i < near.length; i += 1) {
    if (i === 0) ctx.moveTo(near[i][0], near[i][1]); else ctx.lineTo(near[i][0], near[i][1]);
  }
  ctx.strokeStyle = light.rim;
  ctx.globalAlpha = 0.48;
  ctx.lineWidth = 1.3;
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Thin volcanic smoke, always drifting to the right.
  ctx.save();
  for (let s = 0; s < 3; s += 1) {
    const baseX = 465 + s * 188;
    const baseY = 184 - s * 4;
    for (let i = 0; i < 4; i += 1) {
      const lift = i * 24 + ((time * 9) % 24);
      ctx.globalAlpha = (0.16 - i * 0.026) * (0.5 + light.ember * 0.7);
      ctx.beginPath();
      ctx.moveTo(baseX + i * 2, baseY - lift);
      ctx.bezierCurveTo(baseX - 18 + Math.sin(time * 0.4 + s + i) * 10, baseY - lift - 20, baseX + 28, baseY - lift - 38, baseX + 44 + i * 3, baseY - lift - 54);
      ctx.strokeStyle = light.haze;
      ctx.lineWidth = 8 + i * 5;
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawWater(ctx, light, clock, time) {
  const water = ctx.createLinearGradient(0, WATER_Y, 0, H);
  water.addColorStop(0, light.waterTop);
  water.addColorStop(0.48, mixHex('#17494d', light.waterDeep, 0.70));
  water.addColorStop(1, light.waterDeep);
  ctx.fillStyle = water;
  ctx.fillRect(0, WATER_Y, W, H - WATER_Y);

  ctx.save();
  ctx.globalAlpha = 0.32;
  const horizonGlow = ctx.createLinearGradient(0, WATER_Y - 4, 0, WATER_Y + 70);
  horizonGlow.addColorStop(0, light.horizon);
  horizonGlow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = horizonGlow;
  ctx.fillRect(0, WATER_Y - 4, W, 78);
  ctx.restore();

  const sunX = 700 - light.t * 285;
  ctx.save();
  ctx.globalAlpha = 0.34;
  const column = ctx.createLinearGradient(sunX, WATER_Y, sunX, H);
  column.addColorStop(0, light.sun);
  column.addColorStop(0.42, light.horizon);
  column.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = column;
  ctx.beginPath();
  ctx.moveTo(sunX - 28, WATER_Y);
  ctx.lineTo(sunX + 28, WATER_Y);
  ctx.lineTo(sunX + 93, H);
  ctx.lineTo(sunX - 93, H);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.save();
  for (let i = 0; i < 34; i += 1) {
    const y = WATER_Y + 8 + i * 10.5;
    const spread = 30 + i * 4.2;
    const wobble = Math.sin(time * 1.2 + i * 1.8) * (4 + i * 0.4);
    const alpha = (0.10 + (i % 5) * 0.028) * (0.5 + light.ember * 0.5);
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = i % 3 === 0 ? light.sun : light.haze;
    ctx.lineWidth = i % 4 === 0 ? 2.2 : 1;
    ctx.beginPath();
    ctx.moveTo(sunX - spread + wobble, y);
    ctx.quadraticCurveTo(sunX + wobble, y + 1.5, sunX + spread + wobble, y);
    ctx.stroke();
  }
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = PALETTE.paleTeal;
  for (let i = 0; i < 20; i += 1) {
    const y = WATER_Y + 18 + i * 17;
    const x = ((i * 173 + time * (6 + (i % 3) * 2)) % 1100) - 80;
    ctx.globalAlpha = 0.055 + (i % 4) * 0.018;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 28, y - 3, x + 60, y);
    ctx.stroke();
  }
  ctx.restore();

  const streakCount = save.spot === 2 ? 8 : save.spot === 1 ? 5 : 3;
  ctx.save();
  ctx.shadowColor = PALETTE.ember;
  ctx.shadowBlur = 13;
  for (let i = 0; i < streakCount; i += 1) {
    const x = 190 + i * 112 + Math.sin(time * 0.55 + i) * 20;
    const y = 340 + (i % 4) * 49;
    const sway = Math.sin(time * 0.95 + i * 2.1) * 13;
    ctx.globalAlpha = (0.28 + (i % 3) * 0.12) * light.ember;
    ctx.strokeStyle = i % 2 === 0 ? PALETTE.ember : PALETTE.gold;
    ctx.lineWidth = 1.8 + (i % 2);
    ctx.beginPath();
    ctx.moveTo(x - 30, y + 14);
    ctx.bezierCurveTo(x - 8, y - 14, x + sway, y - 4, x + 18, y - 20);
    ctx.bezierCurveTo(x + 32, y - 32, x + 40, y - 18, x + 52, y - 26);
    ctx.stroke();
  }
  ctx.restore();

  ctx.save();
  for (let i = 0; i < 18; i += 1) {
    const baseX = 260 + i * 43;
    const rise = (time * (13 + (i % 4) * 4) + i * 23) % 190;
    const y = 555 - rise;
    const alpha = 0.18 * (1 - rise / 200);
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = PALETTE.paleTeal;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.arc(baseX + Math.sin(time + i) * 3, y, 1.6 + (i % 3) * 0.9, 0, TAU);
    ctx.stroke();
  }
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = 0.10;
  ctx.strokeStyle = light.haze;
  for (let i = 0; i < 8; i += 1) {
    const y = 286 + i * 32;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.quadraticCurveTo(W * 0.5, y + 3, W, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSteam(ctx, light, time) {
  const vents = save.spot === 2 ? [245, 390, 545, 705, 840] : save.spot === 1 ? [330, 520, 720] : [420, 690];
  ctx.save();
  for (let v = 0; v < vents.length; v += 1) {
    const x = vents[v];
    for (let i = 0; i < 3; i += 1) {
      const rise = ((time * 15 + i * 34 + v * 17) % 160);
      const y = 430 - rise;
      const sway = Math.sin(time * 0.45 + i * 1.4 + v) * 15;
      ctx.globalAlpha = 0.085 * (1 - rise / 190);
      ctx.strokeStyle = light.haze;
      ctx.lineWidth = 12 + i * 5;
      ctx.beginPath();
      ctx.moveTo(x + sway * 0.2, y + 34);
      ctx.bezierCurveTo(x - 18 + sway, y + 10, x + 22 + sway * 0.4, y - 24, x + sway, y - 48);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawAsh(ctx, light, time) {
  ctx.save();
  for (let i = 0; i < 74; i += 1) {
    const speed = 7 + (i % 7) * 2.2;
    const x = ((i * 139 + time * speed * 3.1) % 1040) - 40;
    const y = ((i * 71 + time * speed + Math.sin(time * 0.7 + i) * 9) % 580) - 10;
    const size = i % 11 === 0 ? 2.2 : i % 4 === 0 ? 1.5 : 1;
    ctx.globalAlpha = (0.18 + (i % 5) * 0.045) * (0.6 + light.ember * 0.4);
    ctx.fillStyle = i % 3 === 0 ? PALETTE.gold : i % 3 === 1 ? PALETTE.mist : PALETTE.ember;
    ctx.beginPath();
    ctx.arc(x, y, size, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function drawShoreBase(ctx, light, time) {
  ctx.save();
  const shore = ctx.createLinearGradient(0, 330, 0, H);
  shore.addColorStop(0, '#191210');
  shore.addColorStop(0.55, '#0d0a09');
  shore.addColorStop(1, '#050404');
  ctx.beginPath();
  ctx.moveTo(0, H);
  ctx.lineTo(0, 360);
  ctx.lineTo(34, 347);
  ctx.lineTo(74, 352);
  ctx.lineTo(118, 339);
  ctx.lineTo(166, 348);
  ctx.lineTo(211, 363);
  ctx.lineTo(252, 385);
  ctx.lineTo(289, 420);
  ctx.lineTo(312, 470);
  ctx.lineTo(326, H);
  ctx.closePath();
  ctx.fillStyle = shore;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, 360);
  ctx.lineTo(34, 347);
  ctx.lineTo(74, 352);
  ctx.lineTo(118, 339);
  ctx.lineTo(166, 348);
  ctx.lineTo(211, 363);
  ctx.lineTo(252, 385);
  ctx.lineTo(289, 420);
  ctx.strokeStyle = light.rim;
  ctx.globalAlpha = 0.52;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Old pier stones, half-sunk at the water edge.
  ctx.fillStyle = '#0b0807';
  for (let i = 0; i < 5; i += 1) {
    const x = 222 + i * 28;
    const y = 370 + i * 9 + Math.sin(i * 2.1) * 4;
    ctx.beginPath();
    ctx.ellipse(x, y, 13 + (i % 2) * 4, 5, -0.12, 0, TAU);
    ctx.fill();
  }

  // A creel and a tin cup: small human shapes on the black rock.
  ctx.save();
  ctx.translate(198, 344);
  ctx.fillStyle = '#0a0807';
  roundRectPath(ctx, -13, -11, 28, 20, 5);
  ctx.fill();
  ctx.strokeStyle = withAlpha(PALETTE.gold, 0.18);
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(1, -11, 12, Math.PI, TAU);
  ctx.strokeStyle = withAlpha(PALETTE.gold, 0.28);
  ctx.stroke();
  ctx.fillStyle = '#0a0807';
  ctx.beginPath();
  ctx.ellipse(32, 2, 7, 5, 0, 0, TAU);
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

function drawFrontPlants(ctx, light, time) {
  ctx.save();
  // Right-hand basalt shelf and a screen of reeds.
  const rockGrad = ctx.createLinearGradient(0, 440, 0, H);
  rockGrad.addColorStop(0, '#17100e');
  rockGrad.addColorStop(1, '#050404');
  ctx.beginPath();
  ctx.moveTo(W, H);
  ctx.lineTo(W, 436);
  ctx.lineTo(930, 449);
  ctx.lineTo(888, 442);
  ctx.lineTo(844, 470);
  ctx.lineTo(790, 488);
  ctx.lineTo(748, 530);
  ctx.lineTo(724, H);
  ctx.closePath();
  ctx.fillStyle = rockGrad;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(W, 436);
  ctx.lineTo(930, 449);
  ctx.lineTo(888, 442);
  ctx.lineTo(844, 470);
  ctx.strokeStyle = light.rim;
  ctx.globalAlpha = 0.38;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.globalAlpha = 1;

  const reedXs = [846, 862, 880, 897, 914, 935, 950];
  for (let i = 0; i < reedXs.length; i += 1) {
    const baseX = reedXs[i];
    const height = 118 + (i % 4) * 39;
    const sway = Math.sin(time * 0.64 + i * 1.3) * 8;
    ctx.strokeStyle = '#090706';
    ctx.lineWidth = 2.5 - (i % 3) * 0.5;
    ctx.beginPath();
    ctx.moveTo(baseX, 560);
    ctx.quadraticCurveTo(baseX + sway * 0.4, 500, baseX + sway, 560 - height);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(baseX + sway, 560 - height - 2, 3.2, 12, 0.15 + sway * 0.01, 0, TAU);
    ctx.fillStyle = '#0b0807';
    ctx.fill();
    ctx.strokeStyle = withAlpha(light.rim, 0.25);
    ctx.lineWidth = 0.8;
    ctx.stroke();
  }

  // Near-black foreground grasses on the left edge.
  for (let i = 0; i < 12; i += 1) {
    const x = 8 + i * 9;
    const sway = Math.sin(time * 0.8 + i) * 5;
    ctx.strokeStyle = '#070505';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x, 600);
    ctx.quadraticCurveTo(x + sway, 566, x + sway * 1.8, 540 + (i % 4) * 9);
    ctx.stroke();
  }
  ctx.restore();
}

function drawFisher(ctx, light, time) {
  const tip = rodTip();
  const bob = Math.sin(time * 1.1) * 1.2;
  ctx.save();
  ctx.translate(0, bob);

  ctx.beginPath();
  ctx.ellipse(154, 383, 39, 7, 0, 0, TAU);
  ctx.fillStyle = 'rgba(0,0,0,0.46)';
  ctx.fill();

  // Legs and boots.
  ctx.fillStyle = '#080605';
  ctx.beginPath();
  ctx.moveTo(142, 340);
  ctx.lineTo(131, 384);
  ctx.lineTo(143, 384);
  ctx.lineTo(155, 342);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(162, 340);
  ctx.lineTo(171, 383);
  ctx.lineTo(183, 382);
  ctx.lineTo(176, 338);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(132, 385, 12, 4, 0, 0, TAU);
  ctx.ellipse(177, 384, 13, 4, 0, 0, TAU);
  ctx.fill();

  // Long coat.
  const coat = ctx.createLinearGradient(120, 270, 196, 360);
  coat.addColorStop(0, '#191311');
  coat.addColorStop(1, '#080605');
  ctx.beginPath();
  ctx.moveTo(133, 286);
  ctx.quadraticCurveTo(120, 330, 125, 353);
  ctx.lineTo(170, 355);
  ctx.quadraticCurveTo(186, 322, 178, 287);
  ctx.quadraticCurveTo(154, 276, 133, 286);
  ctx.closePath();
  ctx.fillStyle = coat;
  ctx.fill();
  ctx.strokeStyle = withAlpha(light.rim, 0.58);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(132, 288);
  ctx.quadraticCurveTo(124, 328, 127, 352);
  ctx.stroke();

  // Arm reaching to the rod grip.
  ctx.beginPath();
  ctx.moveTo(169, 292);
  ctx.quadraticCurveTo(186, 298, 187, 317);
  ctx.strokeStyle = '#0a0807';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.strokeStyle = withAlpha(light.rim, 0.32);
  ctx.lineWidth = 1.1;
  ctx.stroke();
  ctx.lineCap = 'butt';

  // Head and wide hat.
  ctx.beginPath();
  ctx.arc(158, 274, 12, 0, TAU);
  ctx.fillStyle = '#0a0807';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(158, 265, 27, 6.5, -0.03, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(139, 264);
  ctx.quadraticCurveTo(154, 240, 176, 262);
  ctx.closePath();
  ctx.fillStyle = '#0b0807';
  ctx.fill();
  ctx.strokeStyle = withAlpha(light.rim, 0.65);
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(134, 265);
  ctx.quadraticCurveTo(158, 259, 183, 264);
  ctx.stroke();
  ctx.restore();

  // Rod: dark wood with a warm lit edge. A fight bends it toward the water.
  ctx.save();
  const fight = game.screen === 'FIGHT' && game.fight;
  const base = { x: 181, y: 326 };
  const control = fight ? { x: 238, y: 256 } : { x: 224, y: 210 };
  ctx.beginPath();
  ctx.moveTo(base.x, base.y);
  ctx.quadraticCurveTo(control.x, control.y, tip.x, tip.y);
  ctx.strokeStyle = '#080605';
  ctx.lineWidth = 5.5;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.strokeStyle = mixHex('#6c4529', PALETTE.gold, 0.42);
  ctx.lineWidth = 2.7;
  ctx.stroke();
  ctx.strokeStyle = withAlpha(light.rim, 0.75);
  ctx.lineWidth = 0.9;
  ctx.stroke();
  ctx.lineCap = 'butt';
  ctx.beginPath();
  ctx.arc(187, 316, 5, 0, TAU);
  ctx.fillStyle = '#120c0a';
  ctx.fill();
  ctx.strokeStyle = withAlpha(PALETTE.gold, 0.55);
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(187, 316, 1.8, 0, TAU);
  ctx.fillStyle = PALETTE.gold;
  ctx.globalAlpha = 0.7;
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.restore();
}

function drawBobber(ctx, x, y, time, bitePhase) {
  const dip = bitePhase ? 7 + Math.sin(time * 30) * 2 : Math.sin(time * 1.8) * 1.3;
  const by = y + dip;
  ctx.save();
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = '#050404';
  ctx.beginPath();
  ctx.ellipse(x, y + 4, 9, 3, 0, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.beginPath();
  ctx.ellipse(x, by + 1, 4.5, 1.6, 0, 0, TAU);
  ctx.fillStyle = 'rgba(217,203,184,0.20)';
  ctx.fill();
  roundRectPath(ctx, x - 3.4, by - 8, 6.8, 15, 3.4);
  ctx.fillStyle = '#e6d8c0';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, by - 4.8, 3.4, Math.PI, TAU);
  ctx.fillStyle = '#d84e31';
  ctx.fill();
  ctx.strokeStyle = 'rgba(20,16,15,0.55)';
  ctx.lineWidth = 0.8;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x, by - 12);
  ctx.lineTo(x, by - 6);
  ctx.strokeStyle = '#f0e4cf';
  ctx.lineWidth = 1.1;
  ctx.stroke();
  if (bitePhase) {
    const pulse = 1 + Math.sin(time * 24) * 0.08;
    ctx.save();
    ctx.translate(x, by - 42);
    ctx.scale(pulse, pulse);
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, TAU);
    ctx.fillStyle = 'rgba(20,16,15,0.80)';
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 19px ' + FONT_SANS;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', 0, 1);
    ctx.restore();
  }
  ctx.restore();
}

function drawAimArc(ctx, time) {
  if (!game || game.phase !== 'aim') return;
  const tip = rodTip();
  const target = game.aim;
  const dx = target.x - tip.x;
  const dy = target.y - tip.y;
  const distance = Math.hypot(dx, dy);
  const controlX = tip.x + dx * 0.5;
  const controlY = Math.min(tip.y, target.y) - 48 - distance * 0.28;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.setLineDash([2, 9]);
  ctx.lineDashOffset = -time * 27;
  ctx.strokeStyle = 'rgba(255,194,75,0.16)';
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo(controlX, controlY, target.x, target.y);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(234,223,206,0.80)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.setLineDash([]);

  const pulse = 1 + Math.sin(time * 2.8) * 0.06;
  ctx.save();
  ctx.translate(target.x, target.y);
  ctx.scale(pulse, pulse);
  ctx.beginPath();
  ctx.ellipse(0, 0, 31, 11, 0, 0, TAU);
  ctx.strokeStyle = 'rgba(255,194,75,0.76)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, 0, 20, 7, 0, 0, TAU);
  ctx.strokeStyle = 'rgba(255,194,75,0.35)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, 0, 5, 2, 0, 0, TAU);
  ctx.fillStyle = 'rgba(255,194,75,0.8)';
  ctx.fill();
  for (let i = 0; i < 4; i += 1) {
    const angle = i * Math.PI / 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * 34, Math.sin(angle) * 12);
    ctx.lineTo(Math.cos(angle) * 41, Math.sin(angle) * 15);
    ctx.strokeStyle = 'rgba(234,223,206,0.55)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.restore();
  ctx.restore();
}

function drawRipples(ctx) {
  ctx.save();
  for (const ripple of game.ripples) {
    const t = clamp(ripple.t / ripple.max, 0, 1);
    const radius = 6 + ripple.size * easeOutCubic(t);
    ctx.globalAlpha = (1 - t) * ripple.alpha;
    ctx.strokeStyle = PALETTE.mist;
    ctx.lineWidth = 1.4 - t * 0.7;
    ctx.beginPath();
    ctx.ellipse(ripple.x, ripple.y, radius, radius * 0.32, 0, 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(ripple.x, ripple.y, radius * 0.64, radius * 0.20, 0, 0, TAU);
    ctx.strokeStyle = PALETTE.paleTeal;
    ctx.lineWidth = 0.8;
    ctx.stroke();
  }
  ctx.restore();
}

function drawParticles(ctx) {
  ctx.save();
  for (const particle of game.particles) {
    const life = clamp(particle.life / particle.maxLife, 0, 1);
    ctx.globalAlpha = life * 0.9;
    ctx.fillStyle = particle.color;
    ctx.beginPath();
    ctx.ellipse(particle.x, particle.y, particle.size, particle.size * 0.68, 0, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function drawTautLine(ctx, from, to, curve, alpha) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.globalAlpha = alpha === undefined ? 1 : alpha;
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.quadraticCurveTo(curve.x, curve.y, to.x, to.y);
  ctx.strokeStyle = 'rgba(5,4,3,0.65)';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(234,223,206,0.88)';
  ctx.lineWidth = 0.9;
  ctx.stroke();
  ctx.restore();
}

function drawFishingRig(ctx, light, time) {
  if (!game) return;
  const tip = rodTip();

  if (game.screen === 'FIGHT' && game.fight) {
    const fight = game.fight;
    const surface = { x: fight.fishX, y: fight.fishY };
    const curve = {
      x: lerp(tip.x, surface.x, 0.64),
      y: lerp(tip.y, surface.y, 0.58) + 10
    };
    ctx.save();
    ctx.globalAlpha = 0.14;
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo(curve.x, curve.y, surface.x, surface.y);
    ctx.stroke();
    ctx.restore();
    drawTautLine(ctx, tip, surface, curve, 1);

    ctx.save();
    ctx.globalAlpha = 0.42;
    ctx.strokeStyle = PALETTE.mist;
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 4; i += 1) {
      const t = (time * 0.7 + i * 0.25) % 1;
      ctx.beginPath();
      ctx.ellipse(surface.x + Math.sin(time * 3 + i) * 11, surface.y, 10 + t * 34, 4 + t * 12, 0, 0, TAU);
      ctx.globalAlpha = 0.34 * (1 - t);
      ctx.stroke();
    }
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = PALETTE.teal;
    ctx.beginPath();
    ctx.ellipse(surface.x, surface.y + 13, 64, 20, 0, 0, TAU);
    ctx.fill();
    ctx.restore();

    const thrash = fight.thrash;
    drawSpeciesAt(ctx, fight.species, surface.x + Math.sin(thrash) * (7 + fight.run * 7), surface.y + 42,
      1.04 + fight.weightFill * 0.16, {
        rotation: Math.sin(thrash * 0.76) * 0.10 + Math.sin(time * 2.1) * 0.015,
        alpha: 0.92,
        glow: true
      });

    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = PALETTE.paleTeal;
    ctx.lineWidth = 0.8;
    for (let i = 0; i < 8; i += 1) {
      const angle = time * 1.2 + i * 1.7;
      const radius = 28 + i * 13;
      ctx.beginPath();
      ctx.arc(surface.x + Math.cos(angle) * radius, surface.y + 28 + Math.sin(angle * 0.8) * 10, 1.3, 0, TAU);
      ctx.stroke();
    }
    ctx.restore();
  } else if (game.screen === 'PLAYING' && game.phase === 'aim') {
    drawAimArc(ctx, time);
  } else if (game.bobber && (game.phase === 'cast' || game.phase === 'wait' || game.phase === 'bite' || game.phase === 'spooked' || game.phase === 'missed')) {
    const bobber = game.bobber;
    const bx = game.phase === 'cast' ? bobber.x : bobber.tx;
    const biteDip = game.phase === 'bite' ? 7 : 0;
    const by = (game.phase === 'cast' ? bobber.y : bobber.ty) + biteDip;
    const sag = game.phase === 'cast' ? 4 : 16;
    drawTautLine(ctx, tip, { x: bx, y: by - 11 }, {
      x: (tip.x + bx) * 0.5,
      y: (tip.y + by) * 0.5 + sag
    }, 0.82);
    drawBobber(ctx, bx, by, time, game.phase === 'bite');
    if (game.phase === 'bite') {
      const remaining = clamp(game.biteTime / 0.9, 0, 1);
      ctx.save();
      ctx.beginPath();
      ctx.arc(bx, by - 42, 20, -Math.PI / 2, -Math.PI / 2 + remaining * TAU);
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }
  } else if (game.phase === 'snapped' && game.snapFx > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo(tip.x + 22, tip.y + 20, tip.x + 14, tip.y + 43);
    ctx.strokeStyle = 'rgba(234,223,206,0.8)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(tip.x + 14, tip.y + 43);
    ctx.quadraticCurveTo(tip.x + 27, tip.y + 56, tip.x + 18, tip.y + 66);
    ctx.strokeStyle = 'rgba(234,223,206,0.40)';
    ctx.stroke();
    ctx.restore();
  }
}

function drawTitleJump(ctx, light, time) {
  if (!game || game.screen !== 'TITLE') return;
  const fish = SPECIES[0];
  ctx.save();
  ctx.globalAlpha = 0.62;
  ctx.strokeStyle = PALETTE.mist;
  ctx.lineWidth = 1;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.ellipse(748, 345, 20 + i * 13, 6 + i * 4, 0, 0, TAU);
    ctx.stroke();
  }
  ctx.restore();
  drawSpeciesAt(ctx, fish, 746, 313, 0.86, {
    rotation: -0.48,
    alpha: 0.72,
    silhouette: true
  });
}

function drawVignette(ctx, light) {
  const vignette = ctx.createRadialGradient(480, 295, 170, 480, 300, 610);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(0.56, 'rgba(5,4,3,0.06)');
  vignette.addColorStop(1, 'rgba(5,4,3,0.70)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, W, H);
  const bottom = ctx.createLinearGradient(0, 500, 0, H);
  bottom.addColorStop(0, 'rgba(5,4,3,0)');
  bottom.addColorStop(1, 'rgba(5,4,3,0.48)');
  ctx.fillStyle = bottom;
  ctx.fillRect(0, 500, W, 100);
  ctx.save();
  ctx.globalAlpha = 0.05;
  ctx.fillStyle = light.rim;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

function drawWorld(ctx, g, time) {
  const light = pickLight(g.clock);
  drawSky(ctx, light, g.clock, time);
  drawCliffs(ctx, light, time);
  drawWater(ctx, light, g.clock, time);
  drawSteam(ctx, light, time);
  drawAsh(ctx, light, time);
  drawRipples(ctx);
  drawShoreBase(ctx, light, time);
  drawTitleJump(ctx, light, time);
  drawFisher(ctx, light, time);
  drawFishingRig(ctx, light, time);
  drawParticles(ctx);
  drawFrontPlants(ctx, light, time);
  drawVignette(ctx, light);
  if (g.redFlash > 0) {
    ctx.save();
    ctx.globalAlpha = clamp(g.redFlash, 0, 1) * 0.34;
    ctx.fillStyle = '#ff3b1f';
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------
// Shared UI furniture
// ---------------------------------------------------------------------------

function drawPanel(ctx, x, y, w, h, options) {
  const opts = options || {};
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.65)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;
  roundRectPath(ctx, x, y, w, h, opts.radius === undefined ? 10 : opts.radius);
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, opts.top || 'rgba(28,20,17,0.985)');
  grad.addColorStop(1, opts.bottom || 'rgba(15,11,10,0.985)');
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = opts.border || 'rgba(255,194,75,0.42)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  roundRectPath(ctx, x + 5, y + 5, w - 10, h - 10, Math.max(2, (opts.radius || 10) - 3));
  ctx.strokeStyle = 'rgba(217,203,184,0.10)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

function drawButton(ctx, x, y, w, h, label, action, options) {
  const opts = options || {};
  const hover = !shotMode && input.pointerX >= x && input.pointerX <= x + w && input.pointerY >= y && input.pointerY <= y + h;
  const variant = opts.variant || 'dark';
  ctx.save();
  roundRectPath(ctx, x, y, w, h, opts.radius === undefined ? 5 : opts.radius);
  if (variant === 'primary') {
    const grad = ctx.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, hover ? '#ffd77a' : PALETTE.gold);
    grad.addColorStop(1, hover ? '#ff9a4f' : PALETTE.ember);
    ctx.fillStyle = grad;
    ctx.fill();
  } else if (variant === 'ghost') {
    ctx.fillStyle = hover ? 'rgba(255,194,75,0.10)' : 'rgba(10,8,7,0.18)';
    ctx.fill();
    ctx.strokeStyle = hover ? 'rgba(255,194,75,0.72)' : 'rgba(217,203,184,0.24)';
    ctx.lineWidth = 1;
    ctx.stroke();
  } else if (variant === 'danger') {
    ctx.fillStyle = hover ? 'rgba(255,80,45,0.24)' : 'rgba(60,20,15,0.58)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,122,47,0.62)';
    ctx.lineWidth = 1;
    ctx.stroke();
  } else {
    ctx.fillStyle = hover ? 'rgba(255,194,75,0.18)' : 'rgba(53,36,28,0.72)';
    ctx.fill();
    ctx.strokeStyle = hover ? 'rgba(255,194,75,0.88)' : 'rgba(255,194,75,0.34)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.fillStyle = variant === 'primary' ? '#1a100c' : opts.color || PALETTE.paper;
  ctx.font = (opts.weight || 'bold') + ' ' + (opts.size || 9.5) + 'px ' + FONT_SANS;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  trackedText(ctx, label.toUpperCase(), x + w / 2, y + h / 2 + 0.5, opts.tracking === undefined ? 1 : opts.tracking, 'center');
  ctx.restore();
  if (action && !opts.disabled) uiButtons.push({ x: x, y: y, w: w, h: h, action: action });
}

function drawSmallCaps(ctx, text, x, y, size, color, align, tracking) {
  ctx.save();
  ctx.font = '600 ' + (size || 10) + 'px ' + FONT_SANS;
  ctx.fillStyle = color || PALETTE.mist;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  trackedText(ctx, text.toUpperCase(), x, y, tracking === undefined ? 1.6 : tracking, align || 'left');
  ctx.restore();
}

function drawCoinIcon(ctx, x, y, r) {
  ctx.save();
  const grad = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, 1, x, y, r);
  grad.addColorStop(0, '#ffe7a6');
  grad.addColorStop(0.55, PALETTE.gold);
  grad.addColorStop(1, '#b9651f');
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(20,16,15,0.55)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = 'rgba(45,20,8,0.78)';
  ctx.font = 'bold ' + Math.round(r * 1.35) + 'px ' + FONT_SERIF;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('A', x, y + 0.5);
  ctx.restore();
}

function drawToast(ctx) {
  if (!game || !game.toast) return;
  ctx.save();
  ctx.font = 'bold 10px ' + FONT_SANS;
  const width = Math.min(560, ctx.measureText(game.toast.text).width + 54);
  const x = (W - width) / 2;
  const y = 560;
  roundRectPath(ctx, x, y, width, 28, 14);
  ctx.fillStyle = 'rgba(10,8,7,0.88)';
  ctx.fill();
  const tone = game.toast.tone;
  ctx.strokeStyle = tone === 'bad' ? 'rgba(255,90,48,0.72)' : tone === 'good' ? 'rgba(111,214,200,0.72)' : 'rgba(255,194,75,0.50)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = tone === 'bad' ? '#ffb18e' : tone === 'good' ? PALETTE.paleTeal : PALETTE.paper;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  trackedText(ctx, game.toast.text.toUpperCase(), W / 2, y + 14.5, 0.8, 'center');
  ctx.restore();
}

function drawHUD(ctx, fightMode) {
  const top = ctx.createLinearGradient(0, 0, 0, 92);
  top.addColorStop(0, 'rgba(9,7,6,0.90)');
  top.addColorStop(0.74, 'rgba(9,7,6,0.62)');
  top.addColorStop(1, 'rgba(9,7,6,0)');
  ctx.fillStyle = top;
  ctx.fillRect(0, 0, W, 92);

  drawCoinIcon(ctx, 38, 32, 11);
  drawSmallCaps(ctx, 'Bank', 57, 25, 8.5, 'rgba(217,203,184,0.64)', 'left', 1.8);
  drawSmallCaps(ctx, formatCoins(save.coins), 57, 44, 16, PALETTE.paper, 'left', 0.3);

  ctx.save();
  ctx.globalAlpha = 0.55;
  drawSpeciesAt(ctx, SPECIES[0], 171, 33, 0.47, { silhouette: true });
  ctx.restore();
  drawSmallCaps(ctx, 'Today', 194, 25, 8.5, 'rgba(217,203,184,0.64)', 'left', 1.8);
  drawSmallCaps(ctx, String(game.catches.length).padStart(2, '0'), 194, 44, 16, PALETTE.paper, 'left', 0.3);

  ctx.save();
  ctx.font = '600 21px ' + FONT_SERIF;
  ctx.fillStyle = PALETTE.paper;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(formatClock(game.clock), W / 2, 32);
  ctx.restore();
  drawSmallCaps(ctx, '05:00', W / 2 - 98, 56, 7.5, 'rgba(217,203,184,0.42)', 'left', 0.8);
  drawSmallCaps(ctx, save.lantern ? '19:00' : '18:00', W / 2 + 98, 56, 7.5, 'rgba(217,203,184,0.42)', 'right', 0.8);
  roundRectPath(ctx, W / 2 - 98, 44, 196, 3, 1.5);
  ctx.fillStyle = 'rgba(217,203,184,0.14)';
  ctx.fill();
  const progress = clamp((game.clock - DAY_START) / (dayEndClock() - DAY_START), 0, 1);
  roundRectPath(ctx, W / 2 - 98, 44, Math.max(2, 196 * progress), 3, 1.5);
  const barGrad = ctx.createLinearGradient(W / 2 - 98, 0, W / 2 + 98, 0);
  barGrad.addColorStop(0, PALETTE.paleTeal);
  barGrad.addColorStop(1, PALETTE.gold);
  ctx.fillStyle = barGrad;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(W / 2 - 98 + 196 * progress, 45.5, 3.6, 0, TAU);
  ctx.fillStyle = PALETTE.gold;
  ctx.fill();

  if (!fightMode) {
    drawButton(ctx, 692, 17, 82, 30, 'Shack [S]', toggleShop, { variant: 'ghost', size: 8.8 });
    drawButton(ctx, 782, 17, 66, 30, 'Log [L]', toggleLog, { variant: 'ghost', size: 8.8 });
    drawButton(ctx, 864, 17, 62, 30, 'Sound [M]', function () {
      const muted = Sound.toggleMute();
      showToast(muted ? 'Sound muted' : 'Sound on', 'normal');
    }, { variant: 'ghost', size: 7.4 });

    const spot = SPOTS[save.spot];
    drawButton(ctx, 22, 62, 128, 22, 'Spot ' + (save.spot + 1) + ' - ' + spot.name, function () { toggleShop(); }, { variant: 'ghost', size: 7.8 });
    const bait = currentBait();
    const count = bait.id === 'worm' ? 'ENDLESS' : 'x' + save.baits[bait.id];
    drawButton(ctx, 156, 62, 150, 22, 'Bait - ' + bait.name + ' ' + count, cycleBait, { variant: 'ghost', size: 7.8 });
  }

  if (!fightMode) drawRecentPanel(ctx);
  drawToast(ctx);
}

function drawRecentPanel(ctx) {
  if (!game.recent.length) return;
  const x = 716;
  const y = 438;
  const w = 220;
  drawPanel(ctx, x, y, w, 136, { radius: 7, border: 'rgba(255,194,75,0.20)' });
  drawSmallCaps(ctx, 'Recent catches', x + 14, y + 20, 8, 'rgba(217,203,184,0.58)', 'left', 1.4);
  for (let i = 0; i < game.recent.length; i += 1) {
    const entry = game.recent[i];
    const rowY = y + 37 + i * 31;
    ctx.fillStyle = i === 0 ? 'rgba(255,194,75,0.06)' : 'rgba(217,203,184,0.015)';
    roundRectPath(ctx, x + 8, rowY, w - 16, 28, 4);
    ctx.fill();
    drawSpeciesAt(ctx, entry.species, x + 36, rowY + 14, 0.46, { silhouette: true, alpha: 0.72 });
    ctx.save();
    ctx.fillStyle = rarityOf(entry.species).color;
    ctx.fillRect(x + 66, rowY + 8, 2, 12);
    ctx.restore();
    ctx.save();
    ctx.font = '600 10px ' + FONT_SANS;
    ctx.fillStyle = PALETTE.paper;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(entry.species.name, x + 75, rowY + 13);
    ctx.font = '10px ' + FONT_SANS;
    ctx.fillStyle = 'rgba(217,203,184,0.64)';
    ctx.fillText(formatWeight(entry.weight) + '   +' + entry.value, x + 75, rowY + 24);
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------
// Title, fight overlay and catch card
// ---------------------------------------------------------------------------

function drawTitle(ctx) {
  const fadeTop = ctx.createLinearGradient(0, 0, 0, 180);
  fadeTop.addColorStop(0, 'rgba(7,5,4,0.72)');
  fadeTop.addColorStop(1, 'rgba(7,5,4,0)');
  ctx.fillStyle = fadeTop;
  ctx.fillRect(0, 0, W, 180);
  const fadeBottom = ctx.createLinearGradient(0, 380, 0, H);
  fadeBottom.addColorStop(0, 'rgba(7,5,4,0)');
  fadeBottom.addColorStop(1, 'rgba(7,5,4,0.82)');
  ctx.fillStyle = fadeBottom;
  ctx.fillRect(0, 380, W, 220);

  drawSmallCaps(ctx, 'Ashwater field notes / no. 01', 30, 34, 8.5, 'rgba(217,203,184,0.58)', 'left', 2);
  drawSmallCaps(ctx, 'Volcanic crater / 1,840 m', 930, 34, 8.5, 'rgba(217,203,184,0.48)', 'right', 2);

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.font = '400 84px ' + FONT_SERIF;
  const titleGrad = ctx.createLinearGradient(0, 136, 0, 216);
  titleGrad.addColorStop(0, '#f6ead2');
  titleGrad.addColorStop(0.52, PALETTE.gold);
  titleGrad.addColorStop(1, PALETTE.ember);
  ctx.fillStyle = titleGrad;
  ctx.shadowColor = 'rgba(0,0,0,0.68)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 5;
  trackedText(ctx, 'ASHWATER', W / 2, 218, 7, 'center');
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.restore();

  drawSmallCaps(ctx, 'A crater lake fishing day', W / 2, 248, 11, PALETTE.mist, 'center', 5.2);

  ctx.save();
  ctx.strokeStyle = 'rgba(255,194,75,0.55)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(300, 270);
  ctx.lineTo(454, 270);
  ctx.moveTo(506, 270);
  ctx.lineTo(660, 270);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(480, 264);
  ctx.lineTo(486, 270);
  ctx.lineTo(480, 276);
  ctx.lineTo(474, 270);
  ctx.closePath();
  ctx.fillStyle = PALETTE.gold;
  ctx.fill();
  ctx.restore();

  drawButton(ctx, 330, 302, 300, 46, 'Click to begin the day', startDay, { variant: 'primary', size: 10.5, tracking: 2 });
  drawSmallCaps(ctx, 'Space also casts', W / 2, 369, 8, 'rgba(217,203,184,0.46)', 'center', 2.2);

  drawSmallCaps(ctx, 'Twelve species / three waters / one long day', 30, 544, 8.2, 'rgba(217,203,184,0.58)', 'left', 1.8);
  const stats = 'Day ' + String(save.days + 1).padStart(2, '0') + ' / bank ' + formatCoins(save.coins) + ' / ' + discoveredCount() + ' of 12 species';
  drawSmallCaps(ctx, stats, 930, 544, 8.2, 'rgba(217,203,184,0.58)', 'right', 1.8);
  drawSmallCaps(ctx, save.lantern ? 'Vent lantern lit' : 'Vent lantern unlit', 30, 564, 7.4, 'rgba(255,194,75,0.45)', 'left', 1.6);
  drawSmallCaps(ctx, 'M sound / L journal', 930, 564, 7.4, 'rgba(217,203,184,0.36)', 'right', 1.6);
}

function drawFightUI(ctx) {
  drawHUD(ctx, true);
  const fight = game.fight;
  if (!fight) return;
  drawSmallCaps(ctx, 'Fish on', W / 2, 106, 9, 'rgba(255,194,75,0.72)', 'center', 4);
  drawSmallCaps(ctx, 'Something heavy  /  line taut', W / 2, 122, 8, 'rgba(217,203,184,0.42)', 'center', 2);

  if (fight.run > 0) {
    const pulse = 0.8 + Math.sin(ambientTime * 18) * 0.2;
    ctx.save();
    ctx.globalAlpha = pulse;
    drawSmallCaps(ctx, 'Run - let the line go', W / 2, 152, 16, '#ff9a4f', 'center', 4.2);
    ctx.restore();
  } else {
    drawSmallCaps(ctx, fight.holding ? 'Reeling' : 'Letting it run', W / 2, 152, 9, 'rgba(217,203,184,0.50)', 'center', 2.2);
  }

  drawPanel(ctx, 120, 472, 720, 110, { radius: 7, border: 'rgba(255,194,75,0.28)' });
  drawSmallCaps(ctx, 'Line tension', 142, 490, 8, 'rgba(217,203,184,0.58)', 'left', 1.6);
  drawSmallCaps(ctx, 'Hold to reel / release to let it run', 818, 490, 7.4, 'rgba(217,203,184,0.38)', 'right', 1.4);

  const barX = 142;
  const barY = 500;
  const barW = 676;
  const barH = 25;
  roundRectPath(ctx, barX, barY, barW, barH, 4);
  const track = ctx.createLinearGradient(barX, barY, barX + barW, barY);
  track.addColorStop(0, 'rgba(23,73,77,0.92)');
  track.addColorStop(0.6, 'rgba(34,65,63,0.92)');
  track.addColorStop(1, 'rgba(76,36,25,0.92)');
  ctx.fillStyle = track;
  ctx.fill();
  ctx.strokeStyle = 'rgba(217,203,184,0.16)';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.save();
  ctx.globalAlpha = 0.75;
  const red = ctx.createLinearGradient(barX + barW * 0.84, 0, barX + barW, 0);
  red.addColorStop(0, 'rgba(255,60,25,0)');
  red.addColorStop(1, 'rgba(255,60,25,0.45)');
  ctx.fillStyle = red;
  ctx.fillRect(barX + barW * 0.84, barY + 1, barW * 0.16, barH - 2);
  ctx.restore();

  const bandW = barW * fight.bandWidth;
  const bandX = barX + barW * clamp(fight.bandCenter, 0, 1) - bandW / 2;
  roundRectPath(ctx, bandX, barY + 2, Math.max(6, bandW), barH - 4, 3);
  const bandGrad = ctx.createLinearGradient(bandX, 0, bandX + bandW, 0);
  bandGrad.addColorStop(0, 'rgba(111,214,200,0.55)');
  bandGrad.addColorStop(0.5, 'rgba(111,214,200,0.78)');
  bandGrad.addColorStop(1, 'rgba(255,194,75,0.60)');
  ctx.fillStyle = bandGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(234,223,206,0.38)';
  ctx.lineWidth = 1;
  ctx.stroke();

  const needleX = barX + barW * fight.tension;
  ctx.save();
  ctx.shadowColor = fight.tension > 0.875 ? '#ff4c2a' : PALETTE.gold;
  ctx.shadowBlur = 10;
  ctx.strokeStyle = fight.tension > 0.875 ? '#ff6a3d' : '#ffe3a3';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(needleX, barY - 3);
  ctx.lineTo(needleX, barY + barH + 3);
  ctx.stroke();
  ctx.fillStyle = fight.tension > 0.875 ? '#ff6a3d' : PALETTE.gold;
  ctx.beginPath();
  ctx.moveTo(needleX - 5, barY - 3);
  ctx.lineTo(needleX + 5, barY - 3);
  ctx.lineTo(needleX, barY + 4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  drawSmallCaps(ctx, 'Fish stamina', 142, 545, 7.6, 'rgba(217,203,184,0.48)', 'left', 1.4);
  roundRectPath(ctx, 220, 539, 598, 7, 3.5);
  ctx.fillStyle = 'rgba(217,203,184,0.11)';
  ctx.fill();
  const staminaW = 598 * clamp(fight.stamina, 0, 1);
  roundRectPath(ctx, 220, 539, Math.max(2, staminaW), 7, 3.5);
  ctx.fillStyle = fight.stamina < 0.25 ? PALETTE.ember : PALETTE.paleTeal;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(220 + staminaW, 542.5, 4.2, 0, TAU);
  ctx.fillStyle = fight.stamina < 0.25 ? PALETTE.ember : PALETTE.gold;
  ctx.fill();

  if (fight.tension > 0.875) {
    ctx.save();
    ctx.globalAlpha = 0.34 + Math.sin(ambientTime * 22) * 0.14;
    ctx.strokeStyle = '#ff5b32';
    ctx.lineWidth = 4;
    roundRectPath(ctx, 119, 471, 722, 112, 7);
    ctx.stroke();
    ctx.restore();
  }
}

function drawCatchCard(ctx) {
  const entry = game.caught;
  if (!entry) return;
  const species = entry.species;
  const rarity = rarityOf(species);
  ctx.save();
  ctx.globalAlpha = 0.58 * clamp(game.catchAnim * 2.2, 0, 1);
  ctx.fillStyle = '#070504';
  ctx.fillRect(0, 0, W, H);
  ctx.restore();

  const slide = (1 - easeOutCubic(game.catchAnim)) * 440;
  const x = 258 + slide;
  const y = 116;
  const w = 444;
  const h = 376;
  drawPanel(ctx, x, y, w, h, { radius: 9, border: 'rgba(255,194,75,0.58)' });
  ctx.save();
  roundRectPath(ctx, x + 1, y + 1, w - 2, 8, 5);
  ctx.fillStyle = rarity.color;
  ctx.globalAlpha = 0.85;
  ctx.fill();
  ctx.restore();

  drawSmallCaps(ctx, rarity.label + ' catch', x + 26, y + 30, 8.2, rarity.color, 'left', 2.6);
  if ((save.log[species.id] || {}).count === 1) {
    drawSmallCaps(ctx, 'New species', x + w - 26, y + 30, 8.2, PALETTE.gold, 'right', 2.2);
  }
  const gloss = ctx.createRadialGradient(x + w / 2, y + 130, 6, x + w / 2, y + 132, 175);
  gloss.addColorStop(0, withAlpha(species.glow, 0.16));
  gloss.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gloss;
  ctx.fillRect(x + 18, y + 40, w - 36, 190);

  const scale = Math.min(2.15, 246 / Math.max(74, species.len));
  drawSpeciesAt(ctx, species, x + w / 2, y + 132, scale, { glow: true, alpha: 1 });
  ctx.save();
  ctx.strokeStyle = 'rgba(255,194,75,0.18)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + 44, y + 224);
  ctx.lineTo(x + w - 44, y + 224);
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '400 30px ' + FONT_SERIF;
  ctx.fillStyle = PALETTE.paper;
  ctx.fillText(species.name, x + w / 2, y + 258);
  ctx.restore();
  drawSmallCaps(ctx, formatWeight(entry.weight) + '  /  ' + entry.value + ' coins', x + w / 2, y + 281, 10, rarity.color, 'center', 2);

  ctx.save();
  ctx.font = 'italic 12.5px ' + FONT_SERIF;
  ctx.fillStyle = 'rgba(217,203,184,0.74)';
  ctx.textAlign = 'center';
  const words = species.flavor.split(' ');
  let line = '';
  let lineY = y + 306;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > 360) {
      ctx.fillText(line, x + w / 2, lineY);
      line = word;
      lineY += 17;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x + w / 2, lineY);
  ctx.restore();

  drawButton(ctx, x + 92, y + 326, w - 184, 36, 'Keep fishing', continueAfterCatch, { variant: 'primary', size: 9.4, tracking: 1.6 });
  drawSmallCaps(ctx, 'The day keeps moving', x + w / 2, y + 368, 7.4, 'rgba(217,203,184,0.36)', 'center', 1.4);
}

// ---------------------------------------------------------------------------
// The Charcoal Shack
// ---------------------------------------------------------------------------

function fitText(ctx, text, maxWidth) {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let value = text;
  while (value.length > 2 && ctx.measureText(value + '...').width > maxWidth) value = value.slice(0, -1);
  return value + '...';
}

function equipOrBuyRod(index) {
  const rod = RODS[index];
  if (save.rods[index]) {
    save.rod = index;
    persistSave();
    showToast(rod.name + ' equipped', 'good');
    Sound.coin();
    return;
  }
  if (save.coins < rod.cost) {
    showToast('Not enough coins for the ' + rod.name, 'bad');
    Sound.miss();
    return;
  }
  save.coins -= rod.cost;
  save.rods[index] = true;
  save.rod = index;
  persistSave();
  showToast(rod.name + ' bought and equipped', 'good');
  Sound.coin();
}

function buyBaitPack(index) {
  const bait = BAITS[index];
  if (bait.id === 'worm') {
    save.bait = 'worm';
    persistSave();
    showToast('Worm is endless and free', 'good');
    return;
  }
  if (save.coins < bait.price) {
    showToast('Not enough coins for ' + bait.name, 'bad');
    Sound.miss();
    return;
  }
  save.coins -= bait.price;
  save.baits[bait.id] += bait.pack;
  save.bait = bait.id;
  persistSave();
  showToast('Bought ' + bait.pack + ' ' + bait.name + ' and equipped it', 'good');
  Sound.coin();
}

function equipBait(index) {
  const bait = BAITS[index];
  if (bait.id !== 'worm' && save.baits[bait.id] <= 0) {
    showToast('Buy a pack of ' + bait.name + ' first', 'bad');
    return;
  }
  save.bait = bait.id;
  persistSave();
  showToast(bait.name + ' equipped', 'good');
}

function buyLantern() {
  if (save.lantern) {
    showToast('The vent lantern is already lit', 'good');
    return;
  }
  if (save.coins < LANTERN_COST) {
    showToast('The lantern costs ' + LANTERN_COST + ' coins', 'bad');
    Sound.miss();
    return;
  }
  save.coins -= LANTERN_COST;
  save.lantern = true;
  persistSave();
  showToast('Vent lantern lit - the last hour is yours', 'good');
  Sound.chime();
}

function unlockOrEnterSpot(index) {
  if (!save.spots[index]) {
    const spot = SPOTS[index];
    if (save.coins < spot.cost) {
      showToast('That water costs ' + spot.cost + ' coins to unlock', 'bad');
      Sound.miss();
      return;
    }
    save.coins -= spot.cost;
    save.spots[index] = true;
    save.spot = index;
    persistSave();
    showToast(spot.name + ' unlocked', 'good');
    Sound.coin();
    return;
  }
  save.spot = index;
  persistSave();
  showToast('Fishing the ' + SPOTS[index].name, 'good');
}

function drawShop(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(6,4,3,0.72)';
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
  drawPanel(ctx, 28, 26, 904, 548, { radius: 10, border: 'rgba(255,194,75,0.50)' });

  drawSmallCaps(ctx, 'The', 52, 58, 8.5, 'rgba(217,203,184,0.50)', 'left', 3);
  ctx.save();
  ctx.font = '400 30px ' + FONT_SERIF;
  ctx.fillStyle = PALETTE.paper;
  ctx.textAlign = 'left';
  ctx.fillText('Charcoal Shack', 52, 88);
  ctx.restore();
  drawSmallCaps(ctx, 'Rods / bait / the last light', 356, 82, 8.2, 'rgba(217,203,184,0.42)', 'left', 2);
  drawCoinIcon(ctx, 812, 68, 10);
  drawSmallCaps(ctx, formatCoins(save.coins), 828, 74, 15, PALETTE.gold, 'left', 0.4);
  drawSmallCaps(ctx, 'Bank', 828, 55, 7, 'rgba(217,203,184,0.45)', 'left', 1.4);
  drawButton(ctx, 884, 42, 34, 28, 'Esc', closeOverlay, { variant: 'ghost', size: 8 });

  drawSmallCaps(ctx, 'Rods', 46, 112, 8.2, 'rgba(255,194,75,0.64)', 'left', 3.2);
  for (let i = 0; i < RODS.length; i += 1) {
    const rod = RODS[i];
    const x = 44 + i * 218;
    const y = 120;
    const w = 202;
    const h = 124;
    const equipped = save.rod === i;
    const owned = save.rods[i];
    drawPanel(ctx, x, y, w, h, { radius: 6, border: equipped ? 'rgba(255,194,75,0.72)' : 'rgba(217,203,184,0.12)' });
    drawSmallCaps(ctx, rod.name, x + 12, y + 20, 10.4, equipped ? PALETTE.gold : PALETTE.paper, 'left', 0.8);
    ctx.save();
    ctx.font = '9px ' + FONT_SANS;
    ctx.fillStyle = 'rgba(217,203,184,0.55)';
    ctx.textAlign = 'left';
    ctx.fillText(fitText(ctx, rod.note, w - 24), x + 12, y + 38);
    ctx.restore();
    drawSmallCaps(ctx, 'Cast ' + rod.cast + ' / Tol ' + Math.round(rod.band * 100) + ' / Reel ' + rod.reel.toFixed(2) + 'x', x + 12, y + 56, 7.2, 'rgba(217,203,184,0.52)', 'left', 0.6);
    drawSmallCaps(ctx, owned ? (equipped ? 'Equipped' : 'Owned') : rod.cost + ' coins', x + 12, y + 76, 8.8, owned ? (equipped ? PALETTE.gold : PALETTE.paleTeal) : 'rgba(255,194,75,0.82)', 'left', 1.4);
    drawButton(ctx, x + 12, y + 88, w - 24, 25, equipped ? 'Equipped' : owned ? 'Equip' : 'Buy ' + rod.cost, function (idx) { return function () { equipOrBuyRod(idx); }; }(i), {
      variant: equipped ? 'ghost' : owned ? 'dark' : 'primary', size: 8.2, disabled: equipped
    });
  }

  drawSmallCaps(ctx, 'Bait', 46, 262, 8.2, 'rgba(255,194,75,0.64)', 'left', 3.2);
  drawSmallCaps(ctx, 'Lantern', 704, 262, 8.2, 'rgba(255,194,75,0.64)', 'left', 3.2);
  for (let i = 0; i < BAITS.length; i += 1) {
    const bait = BAITS[i];
    const x = 44 + i * 218;
    const y = 270;
    const w = 202;
    const h = 108;
    const equipped = save.bait === bait.id;
    const stock = bait.id === 'worm' ? 'Endless' : 'Stock ' + save.baits[bait.id];
    const rare = Math.round((bait.odds.rare + bait.odds.legendary) * 100);
    drawPanel(ctx, x, y, w, h, { radius: 6, border: equipped ? 'rgba(255,194,75,0.72)' : 'rgba(217,203,184,0.12)' });
    drawSmallCaps(ctx, bait.name, x + 12, y + 20, 10.2, equipped ? PALETTE.gold : PALETTE.paper, 'left', 0.8);
    ctx.save();
    ctx.font = '9px ' + FONT_SANS;
    ctx.fillStyle = 'rgba(217,203,184,0.56)';
    ctx.fillText(fitText(ctx, bait.note, w - 24), x + 12, y + 37);
    ctx.restore();
    drawSmallCaps(ctx, 'Rare+ ' + rare + '% / ' + stock, x + 12, y + 53, 7.2, bait.color, 'left', 0.5);
    drawSmallCaps(ctx, bait.price === 0 ? 'Free' : bait.price + ' coins / ' + bait.pack, x + 12, y + 69, 7.8, 'rgba(217,203,184,0.54)', 'left', 0.7);
    drawButton(ctx, x + 10, y + 78, 92, 22, bait.price === 0 ? 'Free' : 'Buy x' + bait.pack, function (idx) { return function () { buyBaitPack(idx); }; }(i), {
      variant: equipped ? 'ghost' : 'dark', size: 7.4
    });
    drawButton(ctx, x + 108, y + 78, 84, 22, equipped ? 'Equipped' : 'Equip', function (idx) { return function () { equipBait(idx); }; }(i), {
      variant: equipped ? 'ghost' : 'primary', size: 7.4, disabled: equipped
    });
  }

  const lanternX = 702;
  drawPanel(ctx, lanternX, 270, 198, 108, { radius: 6, border: save.lantern ? 'rgba(255,194,75,0.72)' : 'rgba(217,203,184,0.12)' });
  drawSmallCaps(ctx, 'Vent Lantern', lanternX + 12, 290, 10.2, save.lantern ? PALETTE.gold : PALETTE.paper, 'left', 0.8);
  ctx.save();
  ctx.font = '9px ' + FONT_SANS;
  ctx.fillStyle = 'rgba(217,203,184,0.56)';
  ctx.fillText('A last-hour light for the crater rim.', lanternX + 12, 307);
  ctx.restore();
  drawSmallCaps(ctx, save.lantern ? 'Lit / fishing until 19:00' : 'Unlocks 18:00 to 19:00', lanternX + 12, 323, 7.2, save.lantern ? PALETTE.paleTeal : 'rgba(217,203,184,0.50)', 'left', 0.5);
  drawButton(ctx, lanternX + 12, 346, 174, 22, save.lantern ? 'Lit' : 'Buy - ' + LANTERN_COST, buyLantern, {
    variant: save.lantern ? 'ghost' : 'primary', size: 7.6, disabled: save.lantern
  });

  drawSmallCaps(ctx, 'Waters', 46, 400, 8.2, 'rgba(255,194,75,0.64)', 'left', 3.2);
  for (let i = 0; i < SPOTS.length; i += 1) {
    const spot = SPOTS[i];
    const x = 44 + i * 292;
    const y = 408;
    const w = 276;
    const h = 76;
    const active = save.spot === i;
    const unlocked = save.spots[i];
    drawPanel(ctx, x, y, w, h, { radius: 6, border: active ? 'rgba(255,194,75,0.72)' : 'rgba(217,203,184,0.12)' });
    drawSmallCaps(ctx, spot.name, x + 12, y + 20, 9.8, active ? PALETTE.gold : PALETTE.paper, 'left', 0.7);
    drawSmallCaps(ctx, spot.sub + ' / four species', x + 12, y + 35, 7.1, 'rgba(217,203,184,0.46)', 'left', 0.5);
    drawSmallCaps(ctx, unlocked ? (active ? 'Fishing here' : 'Unlocked') : spot.cost + ' coins', x + 12, y + 57, 7.8, unlocked ? (active ? PALETTE.gold : PALETTE.paleTeal) : 'rgba(255,194,75,0.78)', 'left', 0.7);
    drawButton(ctx, x + 200, y + 46, 64, 22, active ? 'Here' : unlocked ? 'Fish' : 'Unlock', function (idx) { return function () { unlockOrEnterSpot(idx); }; }(i), {
      variant: active ? 'ghost' : unlocked ? 'dark' : 'primary', size: 7.2, disabled: active
    });
  }

  ctx.save();
  ctx.font = '9px ' + FONT_SANS;
  ctx.fillStyle = 'rgba(217,203,184,0.40)';
  ctx.textAlign = 'left';
  ctx.fillText('Every purchase is kept for the next day. Esc closes the Shack.', 46, 524);
  ctx.textAlign = 'right';
  ctx.fillText('Bait is consumed on every cast. Worm is free and endless.', 914, 524);
  ctx.restore();
  drawSmallCaps(ctx, 'Day ' + game.dayNumber + ' / ' + SPOTS[save.spot].name, 46, 548, 7.4, 'rgba(255,194,75,0.44)', 'left', 1.4);
  drawSmallCaps(ctx, 'L journal', 914, 548, 7.4, 'rgba(217,203,184,0.40)', 'right', 1.4);
}

// ---------------------------------------------------------------------------
// Catch log, dusk summary and pause
// ---------------------------------------------------------------------------

function drawLog(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(6,4,3,0.74)';
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
  drawPanel(ctx, 42, 38, 876, 524, { radius: 10, border: 'rgba(255,194,75,0.50)' });
  drawSmallCaps(ctx, 'The', 66, 68, 8.2, 'rgba(217,203,184,0.48)', 'left', 3);
  ctx.save();
  ctx.font = '400 28px ' + FONT_SERIF;
  ctx.fillStyle = PALETTE.paper;
  ctx.textAlign = 'left';
  ctx.fillText("Angler's Ledger", 66, 96);
  ctx.restore();
  drawSmallCaps(ctx, 'Every shape that has come out of the black water', 66, 114, 8, 'rgba(217,203,184,0.44)', 'left', 1.6);
  drawSmallCaps(ctx, discoveredCount() + ' / 12 discovered', 848, 72, 11, PALETTE.gold, 'right', 2);
  drawSmallCaps(ctx, loggedCatches() + ' total catches', 848, 91, 8, 'rgba(217,203,184,0.45)', 'right', 1.5);
  drawButton(ctx, 858, 104, 38, 24, 'L', closeOverlay, { variant: 'ghost', size: 8.4 });

  for (let c = 0; c < 3; c += 1) {
    const x = 64 + c * 278;
    drawSmallCaps(ctx, SPOTS[c].name, x, 146, 8.5, 'rgba(255,194,75,0.64)', 'left', 2.4);
    ctx.strokeStyle = 'rgba(255,194,75,0.18)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, 154);
    ctx.lineTo(x + 252, 154);
    ctx.stroke();
    const list = SPECIES.filter(function (species) { return species.spot === c; });
    for (let r = 0; r < list.length; r += 1) {
      const species = list[r];
      const entry = save.log[species.id];
      const known = !!(entry && entry.count > 0);
      const y = 162 + r * 84;
      const rarity = rarityOf(species);
      ctx.fillStyle = r % 2 === 0 ? 'rgba(217,203,184,0.018)' : 'rgba(217,203,184,0.006)';
      roundRectPath(ctx, x, y, 252, 76, 5);
      ctx.fill();
      drawSpeciesAt(ctx, species, x + 55, y + 39, Math.min(0.62, 76 / Math.max(60, species.len)), {
        silhouette: !known,
        alpha: known ? 0.95 : 0.72
      });
      ctx.save();
      ctx.fillStyle = known ? rarity.color : 'rgba(217,203,184,0.16)';
      ctx.fillRect(x + 104, y + 17, 2.4, 10);
      ctx.font = '600 11px ' + FONT_SANS;
      ctx.fillStyle = known ? PALETTE.paper : 'rgba(217,203,184,0.26)';
      ctx.textAlign = 'left';
      ctx.fillText(known ? species.name : '???', x + 114, y + 27);
      ctx.font = '8px ' + FONT_SANS;
      ctx.fillStyle = known ? rarity.color : 'rgba(217,203,184,0.20)';
      ctx.fillText(known ? rarity.label.toUpperCase() : 'UNRECORDED', x + 114, y + 42);
      ctx.font = '9px ' + FONT_SANS;
      ctx.fillStyle = known ? 'rgba(217,203,184,0.62)' : 'rgba(217,203,184,0.18)';
      ctx.fillText(known ? 'Caught ' + entry.count + ' / best ' + formatWeight(entry.best) : 'The water keeps it', x + 114, y + 58);
      ctx.restore();
    }
  }

  ctx.strokeStyle = 'rgba(255,194,75,0.16)';
  ctx.beginPath();
  ctx.moveTo(64, 502);
  ctx.lineTo(896, 502);
  ctx.stroke();
  drawSmallCaps(ctx, 'Total catches ' + loggedCatches() + ' / species ' + discoveredCount() + ' of 12', 66, 528, 8.2, 'rgba(217,203,184,0.55)', 'left', 1.5);
  drawSmallCaps(ctx, 'L to close / Esc to return', 896, 528, 8.2, 'rgba(217,203,184,0.40)', 'right', 1.5);
  drawSmallCaps(ctx, 'Day ' + (game.summaryDay || game.dayNumber), 66, 548, 7.2, 'rgba(255,194,75,0.40)', 'left', 1.4);
  drawSmallCaps(ctx, 'Clouds above the caldera', 896, 548, 7.2, 'rgba(217,203,184,0.28)', 'right', 1.4);
}

function drawSummary(ctx) {
  const biggest = biggestCatch();
  const discovered = discoveredCount();
  ctx.save();
  ctx.fillStyle = 'rgba(6,4,3,0.60)';
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
  const shift = (1 - easeOutCubic(game.catchAnim)) * 34;
  const x = 90;
  const y = 56 + shift;
  const w = 780;
  const h = 488;
  drawPanel(ctx, x, y, w, h, { radius: 10, border: 'rgba(255,194,75,0.54)' });

  drawSmallCaps(ctx, 'Day ' + String(game.summaryDay || game.dayNumber).padStart(2, '0') + ' / dusk', x + 32, y + 36, 8.2, 'rgba(255,194,75,0.60)', 'left', 2.4);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '400 38px ' + FONT_SERIF;
  ctx.fillStyle = PALETTE.paper;
  ctx.fillText('Dusk at the Crater', W / 2, y + 82);
  ctx.restore();
  drawSmallCaps(ctx, 'The vents go quiet. The lake keeps its own counsel.', W / 2, y + 106, 8.2, 'rgba(217,203,184,0.52)', 'center', 1.8);

  const blocks = [
    { label: 'Coins earned', value: formatCoins(game.dayCoins), detail: 'Bank ' + formatCoins(save.coins), color: PALETTE.gold },
    { label: 'Fish landed', value: String(game.catches.length), detail: game.catches.length === 1 ? 'one good fish' : 'from the black water', color: PALETTE.paleTeal },
    { label: 'Biggest catch', value: biggest ? formatWeight(biggest.weight) : 'None', detail: biggest ? biggest.species.name : 'the day stayed quiet', color: biggest ? rarityOf(biggest.species).color : PALETTE.mist },
    { label: 'Species discovered', value: discovered + ' / 12', detail: discovered === 12 ? 'the whole ledger' : 'the ledger grows', color: PALETTE.ember }
  ];
  for (let i = 0; i < 4; i += 1) {
    const block = blocks[i];
    const bx = x + 32 + (i % 2) * 360;
    const by = y + 132 + Math.floor(i / 2) * 86;
    const bw = 348;
    const bh = 72;
    ctx.fillStyle = 'rgba(217,203,184,0.025)';
    roundRectPath(ctx, bx, by, bw, bh, 6);
    ctx.fill();
    drawSmallCaps(ctx, block.label, bx + 14, by + 20, 7.8, 'rgba(217,203,184,0.50)', 'left', 1.5);
    ctx.save();
    ctx.font = '400 28px ' + FONT_SERIF;
    ctx.fillStyle = block.color;
    ctx.textAlign = 'left';
    ctx.fillText(block.value, bx + 14, by + 52);
    ctx.font = '9px ' + FONT_SANS;
    ctx.fillStyle = 'rgba(217,203,184,0.45)';
    ctx.fillText(block.detail, bx + 14, by + 65);
    ctx.restore();
  }

  drawSmallCaps(ctx, 'The ledger', x + 32, y + 306, 8, 'rgba(255,194,75,0.58)', 'left', 2.2);
  for (let i = 0; i < SPECIES.length; i += 1) {
    const species = SPECIES[i];
    const entry = save.log[species.id];
    const known = !!(entry && entry.count > 0);
    const cx = x + 58 + i * 58;
    const cy = y + 345;
    ctx.fillStyle = known ? 'rgba(255,194,75,0.035)' : 'rgba(0,0,0,0.14)';
    roundRectPath(ctx, cx - 25, cy - 26, 50, 44, 4);
    ctx.fill();
    drawSpeciesAt(ctx, species, cx, cy - 5, Math.min(0.36, 44 / Math.max(50, species.len)), {
      silhouette: !known,
      alpha: known ? 0.88 : 0.45
    });
    if (known) {
      ctx.beginPath();
      ctx.arc(cx, cy + 18, 1.8, 0, TAU);
      ctx.fillStyle = rarityOf(species).color;
      ctx.fill();
    }
  }

  drawButton(ctx, W / 2 - 150, y + 398, 300, 40, 'Fish another day', startDay, { variant: 'primary', size: 9.8, tracking: 1.8 });
  drawSmallCaps(ctx, 'Progress kept in this browser', W / 2, y + 458, 7.6, 'rgba(217,203,184,0.44)', 'center', 1.6);
  drawSmallCaps(ctx, 'Bank ' + formatCoins(save.coins) + ' / ' + loggedCatches() + ' lifetime catches', x + 32, y + 458, 7.4, 'rgba(217,203,184,0.30)', 'left', 1.2);
  drawSmallCaps(ctx, save.lantern ? 'Vent lantern lit' : 'Vent lantern unlit', x + w - 32, y + 458, 7.4, 'rgba(255,194,75,0.38)', 'right', 1.2);
}

function drawPause(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(6,4,3,0.66)';
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
  drawPanel(ctx, 245, 130, 470, 330, { radius: 10, border: 'rgba(255,194,75,0.48)' });
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '400 38px ' + FONT_SERIF;
  ctx.fillStyle = PALETTE.paper;
  ctx.fillText('Paused', W / 2, 194);
  ctx.restore();
  drawSmallCaps(ctx, 'The wind keeps the time', W / 2, 218, 8.4, 'rgba(217,203,184,0.52)', 'center', 2.2);
  ctx.strokeStyle = 'rgba(255,194,75,0.18)';
  ctx.beginPath();
  ctx.moveTo(300, 236);
  ctx.lineTo(660, 236);
  ctx.stroke();
  const lines = [
    ['Mouse / Space', 'Cast; hold to reel during a fight'],
    ['Release', 'Let the line run when it strains'],
    ['L', 'Open the angler ledger'],
    ['S', 'Visit the Charcoal Shack'],
    ['M', 'Toggle sound'],
    ['Esc', 'Resume the day']
  ];
  for (let i = 0; i < lines.length; i += 1) {
    const ly = 266 + i * 23;
    drawSmallCaps(ctx, lines[i][0], 322, ly, 8.2, 'rgba(255,194,75,0.62)', 'left', 1.3);
    ctx.save();
    ctx.font = '10px ' + FONT_SANS;
    ctx.fillStyle = 'rgba(217,203,184,0.58)';
    ctx.textAlign = 'left';
    ctx.fillText(lines[i][1], 416, ly);
    ctx.restore();
  }
  drawButton(ctx, W / 2 - 110, 410, 220, 36, 'Resume', resumeGame, { variant: 'primary', size: 9.2 });
}

// ---------------------------------------------------------------------------
// Play-screen hints and dusk transition
// ---------------------------------------------------------------------------

function drawContextHint(ctx) {
  let text = '';
  if (game.phase === 'aim') text = 'Move to aim / click or space to cast';
  else if (game.phase === 'cast') text = 'The line is flying';
  else if (game.phase === 'wait') text = 'Wait for the dip / click early and it spooks';
  else if (game.phase === 'bite') text = 'Strike now / click or space';
  if (!text) return;
  ctx.save();
  ctx.font = 'bold 9px ' + FONT_SANS;
  const width = ctx.measureText(text.toUpperCase()).width + 40;
  roundRectPath(ctx, 22, 558, width, 24, 12);
  ctx.fillStyle = 'rgba(10,8,7,0.62)';
  ctx.fill();
  ctx.strokeStyle = game.phase === 'bite' ? 'rgba(255,194,75,0.70)' : 'rgba(217,203,184,0.18)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = game.phase === 'bite' ? PALETTE.gold : 'rgba(217,203,184,0.62)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  trackedText(ctx, text.toUpperCase(), 22 + width / 2, 570.5, 0.9, 'center');
  ctx.restore();
}

function drawDuskBanner(ctx) {
  if (!game.duskPending) return;
  ctx.save();
  ctx.globalAlpha = 0.86;
  ctx.textAlign = 'center';
  ctx.font = '400 34px ' + FONT_SERIF;
  ctx.fillStyle = PALETTE.gold;
  ctx.fillText('The light dies', W / 2, 190);
  ctx.restore();
  drawSmallCaps(ctx, 'The crater is closing for the night', W / 2, 214, 8.4, 'rgba(217,203,184,0.68)', 'center', 2.4);
}

// ---------------------------------------------------------------------------
// Shot hooks: deterministic, fully populated frames
// ---------------------------------------------------------------------------

function sampleSave() {
  const sample = defaultSave();
  sample.coins = 286;
  sample.rod = 1;
  sample.rods = [true, true, false, false];
  sample.baits = { ember_grub: 5, vent_shrimp: 2 };
  sample.bait = 'ember_grub';
  sample.lantern = true;
  sample.spots = [true, true, false];
  sample.spot = 1;
  sample.days = 3;
  sample.log = {
    cinder_roach: { count: 4, best: 0.81 },
    ashfin_darter: { count: 2, best: 0.42 },
    slagback_perch: { count: 3, best: 1.44 },
    ember_koi: { count: 1, best: 2.31 },
    sulphur_moth_ray: { count: 2, best: 3.70 },
    basalt_trout: { count: 5, best: 1.92 },
    glowgill_eel: { count: 1, best: 2.41 },
    obsidian_pike: { count: 1, best: 4.80 },
    magma_sturgeon: { count: 2, best: 11.80 }
  };
  return sanitizeSave(sample);
}

function makeCatch(id, weight) {
  const species = SPECIES_BY_ID[id];
  return {
    species: species,
    weight: weight,
    value: valueOf(species, weight)
  };
}

function seedPlayRipples(x, y) {
  game.ripples = [
    { x: x, y: y, t: 0.24, max: 1.5, size: 40, alpha: 0.72 },
    { x: x, y: y, t: 0.86, max: 1.5, size: 62, alpha: 0.32 },
    { x: x + 7, y: y + 3, t: 1.12, max: 1.5, size: 30, alpha: 0.24 }
  ];
  game.particles = [
    { x: x - 11, y: y - 5, vx: 0, vy: 0, life: 0.72, maxLife: 0.9, size: 2.1, color: '#d9cbb8', gravity: 0 },
    { x: x + 8, y: y - 9, vx: 0, vy: 0, life: 0.55, maxLife: 0.9, size: 1.5, color: '#ffc24b', gravity: 0 },
    { x: x + 18, y: y - 2, vx: 0, vy: 0, life: 0.40, maxLife: 0.9, size: 1.2, color: '#d9cbb8', gravity: 0 }
  ];
}

function stageShot(name) {
  save = sampleSave();
  shotTime = 4.2;
  if (name === 'play') {
    save.coins = 214;
    save.spot = 1;
    save.baits.ember_grub = 4;
    save.bait = 'ember_grub';
    game = createGame('PLAYING');
    game.clock = 11 * 60 + 42;
    game.dayCoins = 68;
    game.phase = 'wait';
    game.phaseTime = 2.0;
    game.pendingBait = 'ember_grub';
    game.bobber = { x: 641, y: 392, tx: 641, ty: 392, r: 5.5 };
    game.biteWait = 2.8;
    game.catches = [
      makeCatch('cinder_roach', 0.54), makeCatch('ashfin_darter', 0.31),
      makeCatch('slagback_perch', 1.12), makeCatch('basalt_trout', 1.84),
      makeCatch('sulphur_moth_ray', 3.22), makeCatch('glowgill_eel', 2.41),
      makeCatch('cinder_roach', 0.62)
    ];
    game.recent = [
      makeCatch('cinder_roach', 0.62), makeCatch('glowgill_eel', 2.41), makeCatch('basalt_trout', 1.84)
    ];
    seedPlayRipples(641, 392);
    shotTime = 3.6;
  } else if (name === 'fight') {
    save.coins = 248;
    save.spot = 2;
    save.spots = [true, true, true];
    save.rod = 2;
    save.rods = [true, true, true, false];
    save.bait = 'vent_shrimp';
    save.baits.vent_shrimp = 3;
    game = createGame('FIGHT');
    game.clock = 16 * 60 + 12;
    game.dayCoins = 184;
    game.phase = 'fight';
    game.pendingBait = 'vent_shrimp';
    game.bobber = { x: 690, y: 356, tx: 690, ty: 356, r: 5.5 };
    const species = SPECIES_BY_ID.furnace_marlin;
    const weight = 19.4;
    const caught = { species: species, weight: weight, value: valueOf(species, weight), weightFill: 0.31 };
    game.fight = createFight(caught);
    game.fight.stamina = 0.64;
    game.fight.tension = 0.548;
    game.fight.bandCenter = 0.552;
    game.fight.bandWidth = 0.216;
    game.fight.elapsed = 7.3;
    game.fight.distance = 0.55;
    game.fight.startX = 646;
    game.fight.startY = 354;
    game.fight.fishX = 646;
    game.fight.fishY = 354;
    game.fight.run = 0;
    game.fight.runTimer = 2.8;
    game.fight.thrash = 2.4;
    game.fight.redTime = 0;
    game.catches = [
      makeCatch('magma_sturgeon', 11.8), makeCatch('sulphur_moth_ray', 4.2),
      makeCatch('basalt_trout', 2.1), makeCatch('glowgill_eel', 2.4),
      makeCatch('magma_sturgeon', 8.6), makeCatch('pale_lanternfish', 1.1)
    ];
    game.ripples = [
      { x: 646, y: 354, t: 0.3, max: 1.5, size: 54, alpha: 0.65 },
      { x: 646, y: 354, t: 1.0, max: 1.5, size: 28, alpha: 0.35 }
    ];
    game.particles = [
      { x: 632, y: 345, vx: 0, vy: 0, life: 0.6, maxLife: 0.9, size: 2.2, color: '#d9cbb8', gravity: 0 },
      { x: 661, y: 340, vx: 0, vy: 0, life: 0.44, maxLife: 0.9, size: 1.6, color: '#ffc24b', gravity: 0 },
      { x: 674, y: 350, vx: 0, vy: 0, life: 0.32, maxLife: 0.9, size: 1.4, color: '#6fd6c8', gravity: 0 }
    ];
    shotTime = 5.3;
  } else if (name === 'log') {
    save.coins = 286;
    save.spot = 1;
    game = createGame('LOG');
    game.clock = 13 * 60 + 18;
    game.dayCoins = 122;
    game.phase = 'wait';
    game.pendingBait = 'ember_grub';
    game.bobber = { x: 708, y: 424, tx: 708, ty: 424, r: 5.5 };
    game.biteWait = 2.2;
    game.catches = [makeCatch('cinder_roach', 0.62), makeCatch('basalt_trout', 1.84), makeCatch('glowgill_eel', 2.41)];
    game.recent = [
      makeCatch('cinder_roach', 0.62), makeCatch('glowgill_eel', 2.41), makeCatch('basalt_trout', 1.84)
    ];
    seedPlayRipples(708, 424);
    shotTime = 4.6;
  } else if (name === 'shop') {
    save.coins = 318;
    save.spot = 1;
    save.baits.ember_grub = 5;
    save.baits.vent_shrimp = 2;
    game = createGame('SHOP');
    game.clock = 9 * 60 + 35;
    game.phase = 'aim';
    game.catches = [makeCatch('cinder_roach', 0.62), makeCatch('basalt_trout', 1.84), makeCatch('glowgill_eel', 2.41)];
    game.recent = game.catches.slice();
    shotTime = 4.9;
  } else if (name === 'end') {
    save.coins = 712;
    save.spots = [true, true, true];
    save.spot = 2;
    save.rods = [true, true, true, true];
    save.rod = 3;
    save.days = 3;
    game = createGame('SUMMARY');
    game.clock = 1140;
    game.dayNumber = 4;
    game.summaryDay = 4;
    game.dayCoins = 486;
    game.phase = 'aim';
    game.catchAnim = 1;
    game.duskPending = true;
    game.catches = [
      makeCatch('cinder_roach', 0.71), makeCatch('basalt_trout', 2.1), makeCatch('magma_sturgeon', 12.8),
      makeCatch('sulphur_moth_ray', 4.2), makeCatch('glowgill_eel', 2.4), makeCatch('ember_koi', 2.9),
      makeCatch('magma_sturgeon', 10.6), makeCatch('pale_lanternfish', 1.1), makeCatch('furnace_marlin', 14.22),
      makeCatch('obsidian_pike', 5.1), makeCatch('cinder_roach', 0.66), makeCatch('basalt_trout', 1.7),
      makeCatch('furnace_marlin', 11.2)
    ];
    game.recent = game.catches.slice(-3).reverse();
    shotTime = 6.4;
  } else {
    save.coins = 214;
    save.spot = 0;
    save.baits.ember_grub = 3;
    game = createGame('TITLE');
    game.clock = 5 * 60 + 20;
    game.catches = [makeCatch('cinder_roach', 0.62), makeCatch('basalt_trout', 1.84), makeCatch('glowgill_eel', 2.41)];
    game.recent = game.catches.slice();
    shotTime = 1.35;
  }
  ambientTime = shotTime;
  announce(name === 'start' ? 'ASHWATER title screen.' : 'Screenshot scene: ' + name + '.');
}

// ---------------------------------------------------------------------------
// Presentation: letterboxed scaling and screen composition
// ---------------------------------------------------------------------------

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const cssW = Math.max(320, window.innerWidth || W);
  const cssH = Math.max(240, window.innerHeight || H);
  canvas.width = Math.round(cssW * dpr);
  canvas.height = Math.round(cssH * dpr);
  canvas.style.width = cssW + 'px';
  canvas.style.height = cssH + 'px';
  view.dpr = dpr;
  view.scale = Math.min(cssW / W, cssH / H);
  view.offsetX = (cssW - W * view.scale) / 2;
  view.offsetY = (cssH - H * view.scale) / 2;
}

function draw() {
  if (!game) return;
  uiButtons.length = 0;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#080606';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const scale = view.dpr * view.scale;
  ctx.setTransform(scale, 0, 0, scale, view.dpr * view.offsetX, view.dpr * view.offsetY);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  ctx.clip();

  if (game.shake > 0.05) {
    const magnitude = game.shake * 0.55;
    ctx.translate(
      Math.sin(ambientTime * 97.3) * magnitude,
      Math.cos(ambientTime * 83.7) * magnitude * 0.7
    );
  }

  drawWorld(ctx, game, ambientTime);

  switch (game.screen) {
    case 'TITLE':
      drawTitle(ctx);
      break;
    case 'PLAYING':
      drawHUD(ctx, false);
      drawContextHint(ctx);
      drawDuskBanner(ctx);
      break;
    case 'FIGHT':
      drawFightUI(ctx);
      break;
    case 'CATCH':
      drawHUD(ctx, false);
      drawCatchCard(ctx);
      break;
    case 'LOG':
      drawHUD(ctx, false);
      drawLog(ctx);
      break;
    case 'SHOP':
      drawHUD(ctx, false);
      drawShop(ctx);
      break;
    case 'SUMMARY':
      drawSummary(ctx);
      break;
    case 'PAUSED':
      drawHUD(ctx, false);
      drawPause(ctx);
      break;
    default:
      break;
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Main loop: fixed 60 Hz simulation, rendered once per animation frame
// ---------------------------------------------------------------------------

function frame(now) {
  const stamp = typeof now === 'number' ? now : performance.now();
  const raw = (stamp - lastFrame) / 1000;
  lastFrame = stamp;
  const dt = clamp(raw, 0, 0.25);

  if (shotMode) {
    // A screenshot hook is a frozen, deterministic composition.
    ambientTime = shotTime;
    draw();
    shotFrames += 1;
    if (shotFrames >= 3) window.__shotReady = true;
  } else {
    accumulator += dt;
    let steps = 0;
    while (accumulator >= STEP && steps < 5) {
      update(STEP);
      accumulator -= STEP;
      steps += 1;
    }
    if (steps === 5) accumulator = Math.min(accumulator, STEP);
    draw();
    window.__shotReady = true;
  }
  requestAnimationFrame(frame);
}

// ---------------------------------------------------------------------------
// Boot and browser wiring
// ---------------------------------------------------------------------------

function releaseReel() {
  input.down = false;
  input.reeling = false;
}

if (shotName) {
  stageShot(shotName);
} else {
  game = createGame('TITLE');
}

resize();
lastFrame = performance.now();
requestAnimationFrame(frame);

window.addEventListener('resize', resize);
canvas.addEventListener('pointermove', onPointerMove);
canvas.addEventListener('pointerdown', onPointerDown);
window.addEventListener('pointerup', onPointerUp);
window.addEventListener('pointercancel', onPointerUp);
window.addEventListener('keydown', onKeyDown);
window.addEventListener('keyup', onKeyUp);
window.addEventListener('blur', releaseReel);
canvas.addEventListener('contextmenu', function (event) {
  event.preventDefault();
});
document.addEventListener('visibilitychange', function () {
  if (document.hidden) {
    releaseReel();
    if (game && (game.screen === 'PLAYING' || game.screen === 'FIGHT')) pauseGame();
  }
});

debugApi = {
  get state() { return game; },
  get save() { return save; },
  get view() { return view; },
  get ready() { return !!window.__shotReady; },
  shot: function (name) {
    shotMode = true;
    shotFrames = 0;
    window.__shotReady = false;
    stageShot(name);
    draw();
  },
  draw: draw
};
window.__ashwater = debugApi;

})();
