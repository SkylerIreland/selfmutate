/* THE PIT, the big half. Made by build.py from pit-rules.js, pitlook.js, keep.js, ingame.js and page.js. Only for a page: in Node take pit-rules.js. */
if (typeof document !== 'undefined' && document.body && window.Draw) (function () {
/*
 * Self Mutate: THE PIT, the rules. Made by pit/build.py, nothing in here is edited by hand.
 *
 * Its own copy of the game's rules on exact arithmetic, shut away from the page: what other
 * plug-ins do to Speck and Brood while the game runs does not reach these, and these don't
 * reach the game. Only that way two phones and a server see the same fight.
 *   browser: window.Pit, PitLink, PitLobby, DEAD, and Album if there is none yet. Node: the same from require()
 */
(function (real) {
  const node = typeof module === 'object' && module.exports ? module : null, host = { Math: real.Math };
  if (real.Draw && real.Look) { host.Draw = Object.assign(Object.create(real.Draw), { painters: [], grounds: [] }); host.Look = Object.assign(Object.create(real.Look), { ART: {} }); }
(function (self, window, module, require) {
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make();
  else root.DMath = make();
})(typeof self === 'undefined' ? this : self, function () {
  'use strict';
  const PI = 3.141592653589793, TAU = PI * 2, HALF = PI / 2, root = Math.sqrt;
  // pi/2 in two pieces: the first has 33 bits, so k times it is exact for every k we can meet
  const A1 = 1.5707963267341256, A2 = 6.077100506506192e-11, PER = 0.6366197723675814;

  const S1 = -0.16666666666666632, S2 = 0.00833333333332249, S3 = -0.0001984126982985795, S4 = 0.0000027557313707070068, S5 = -2.5050760253406863e-8, S6 = 1.58969099521155e-10;
  const C1 = 0.0416666666666666, C2 = -0.001388888888887411, C3 = 0.00002480158728947673, C4 = -2.7557314351390663e-7, C5 = 2.087572321298175e-9, C6 = -1.1359647557788195e-11;
  const ks = (x) => { const z = x * x; return x + z * x * (S1 + z * (S2 + z * (S3 + z * (S4 + z * (S5 + z * S6))))); };
  const kc = (x) => { const z = x * x; return 1 - (0.5 * z - z * (z * (C1 + z * (C2 + z * (C3 + z * (C4 + z * (C5 + z * C6))))))); };
  function sin(x) {
    if (!(x > -1e5 && x < 1e5)) x %= TAU; // the remainder is exact by definition
    const k = Math.floor(x * PER + 0.5), y = x - k * A1 - k * A2;
    switch (k & 3) { case 0: return ks(y); case 1: return kc(y); case 2: return -ks(y); default: return -kc(y); }
  }
  function cos(x) {
    if (!(x > -1e5 && x < 1e5)) x %= TAU;
    const k = Math.floor(x * PER + 0.5), y = x - k * A1 - k * A2;
    switch (k & 3) { case 0: return kc(y); case 1: return -ks(y); case 2: return -kc(y); default: return ks(y); }
  }

  const T0 = 0.3333333333333293, T1 = -0.19999999999876483, T2 = 0.14285714272503466, T3 = -0.11111110405462356, T4 = 0.09090887133436507, T5 = -0.0769187620504483, T6 = 0.06661073137387531, T7 = -0.058335701337905735, T8 = 0.049768779946159324, T9 = -0.036531572744216916, T10 = 0.016285820115365782;
  const AH = [0.4636476090008061, 0.7853981633974483, 0.982793723247329, 1.5707963267948966], AL = [2.2698777452961687e-17, 3.061616997868383e-17, 1.3903311031230998e-17, 6.123233995736766e-17];
  function atan(x) { // x >= 0 is all we need
    let i = -1;
    if (x >= 0.4375) {
      if (x < 1.1875) { if (x < 0.6875) { i = 0; x = (2 * x - 1) / (2 + x); } else { i = 1; x = (x - 1) / (x + 1); } }
      else if (x < 2.4375) { i = 2; x = (x - 1.5) / (1 + 1.5 * x); } else { i = 3; x = -1 / x; }
    }
    const z = x * x, w = z * z, s = z * (T0 + w * (T2 + w * (T4 + w * (T6 + w * (T8 + w * T10))))) + w * (T1 + w * (T3 + w * (T5 + w * (T7 + w * T9))));
    return i < 0 ? x - x * s : AH[i] - (x * s - AL[i] - x);
  }
  // Zero and minus zero count as the same number here. The usual atan2 tells them apart
  // (it returns pi or minus pi), and a world that was sent over the wire may have lost
  // that sign: the second trap after the last bit.
  function atan2(y, x) {
    if (y === 0) return x < 0 ? PI : 0;
    if (x === 0) return y > 0 ? HALF : -HALF;
    const a = atan(y / x < 0 ? -(y / x) : y / x);
    return x > 0 ? (y > 0 ? a : -a) : y > 0 ? PI - (a - 1.2246467991473532e-16) : a - 1.2246467991473532e-16 - PI;
  }

  const hypot = (x, y = 0, z = 0) => root(x * x + y * y + z * z);

  const TWO = []; for (let i = 0, v = 1; i <= 64; i++, v *= 2) TWO.push(v);
  function exp(x) {
    if (x > 40) x = 40; else if (x < -40) return 0; // nothing in the rules goes there
    const k = Math.floor(x * 1.4426950408889634 + 0.5), hi = x - k * 0.6931471803691238, lo = k * 1.9082149292705877e-10, r = hi - lo, t = r * r;
    const c = r - t * (0.16666666666666602 + t * (-0.0027777777777015593 + t * (0.00006613756321437934 + t * (-0.0000016533902205465252 + t * 4.1381367970572385e-8))));
    const y = 1 - (lo - (r * c) / (2 - c) - hi); return k >= 0 ? y * TWO[k] : y / TWO[-k];
  }

  function log(x) {
    if (!(x > 0)) return x === 0 ? -Infinity : NaN; if (x === Infinity) return x; let k = 0; while (x >= 1.4142135623730951) { x /= 2; k++; } while (x < 0.7071067811865476) { x *= 2; k--; } // halving is exact
    const f = x - 1, s = f / (2 + f), z = s * s, w = z * z, R = z * (0.6666666666666735 + w * (0.2857142874366239 + w * (0.1818357216161805 + w * 0.14798198605116586))) + w * (0.3999999999940942 + w * (0.22222198432149784 + w * 0.15313837699209373)), h = 0.5 * f * f;
    return k * 0.6931471803691238 - (h - (s * (h + R) + k * 1.9082149292705877e-10) - f);
  }
  // Whole powers are plain multiplication. Mind that the ** operator is as shaky as
  // Math.pow, and nothing can shadow it: write Math.pow in rules (check.js looks for it).
  function pow(x, y) {
    if (y === Math.trunc(y) && y < 1024 && y > -1024) { let n = Math.abs(y), v = 1, q = x; while (n) { if (n & 1) v *= q; q *= q; n >>= 1; } return y < 0 ? 1 / v : v; }
    return x === 0 ? 0 : exp(y * log(x));
  }
  const tan = (x) => sin(x) / cos(x), atan1 = (x) => (x < 0 ? -atan(-x) : atan(x));

  const M = { PI, SQRT2: 1.4142135623730951, E: 2.718281828459045, LN2: 0.6931471805599453, tan, atan: atan1, log, pow, sin, cos, atan2, hypot, exp, sqrt: root, abs: Math.abs, floor: Math.floor, ceil: Math.ceil, round: Math.round, min: Math.min, max: Math.max, sign: Math.sign, trunc: Math.trunc, imul: Math.imul };

  // For files that hold rules and drawing at once (plug-in limbs): everything their own
  // Math has, random too, but wherever ours exists, ours. check.js still catches rules
  // that roll the browser's dice.
  M.mixed = (host) => { const o = {}; for (const k of Object.getOwnPropertyNames(host)) o[k] = host[k]; return Object.assign(o, M); };

  // A fingerprint of all of the above, bit by bit.
  M.KNOWN = 3034536309;
  M.print = (o = M) => {
    const f = new Float64Array(1), u = new Uint32Array(f.buffer); let h = 0x811c9dc5, s = 7;
    const add = (v) => { f[0] = v + 0; h = Math.imul(h ^ u[0], 16777619); h = Math.imul(h ^ (h >>> 15) ^ u[1], 16777619); };
    const next = () => { s = (Math.imul(s, 1664525) + 1013904223) | 0; return s / 2147483648; };
    for (let i = 0; i < 900; i++) { const a = next() * 7, b = next() * (i % 3 ? 300 : 0.01), c = next() * 90; add(o.sin(a)); add(o.cos(a)); add(o.sin(c)); add(o.cos(b)); add(o.atan2(b, c)); add(o.atan2(a, b)); add(o.hypot(b, c)); add(o.exp(a)); add(o.sqrt(b * b + 0.1)); add(b % 6.283185307179586); add(o.log(b * b + 0.01)); add(o.pow(1.6, i % 9)); add(o.pow(a * a + 0.1, 0.6)); }
    return h >>> 0;
  };
  return M;
});

// ---- brood.js
(function (Math) {
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make();
  else root.Brood = make();
})(typeof self === 'undefined' ? this : self, function () {
  'use strict';
  const TAU = Math.PI * 2, R = 300;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const turn = (from, to) => { const q = (to - from) % TAU; return q > Math.PI ? q - TAU : q < -Math.PI ? q + TAU : q; };
  const clone = (o) => JSON.parse(JSON.stringify(o));

  function roll(o) {
    let t = (o.rng = (o.rng + 0x6d2b79f5) | 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const any = (o, l) => l[Math.floor(roll(o) * l.length)];
  const int = (o, n) => Math.floor(roll(o) * n);

  // ------------------------------------------------------------- the registries
  // Limbs, moves and body plans register themselves, so new ones are new files.
  // The seven limbs further down are the examples to copy. PLUGINS.md explains it.
  const none = {}, hook = (w) => w.hooks || none; // another game can sit on these rules: speck.js does
  const LIMBS = {}, MOVES = {}, PLANS = {}, ZONES = {}, LIGHT = { spit: 1, runt: 1, spines: 1 }; // LIGHT: hits that never count as heavy
  const limb = (k, def) => { LIMBS[k] = Object.assign({ k, name: k, hp: 30, spot: 'top', most: 2, you: '', covers: false, wind: 0.6, rest: 0.7, odds: () => ({ v: 1 }), label: (n) => (n < 2 ? def.name : `More ${def.name.toLowerCase()}`) }, def); };
  const move = (k, def) => { MOVES[k] = Object.assign({ k, wind: 0.6, rest: 0.7 }, def); };
  const plan = (k, def) => { PLANS[k] = Object.assign({ k, odds: 1, first: () => {}, layout: null, follow: rope, walk: crawl, moves: () => [] }, def); };
  const tickers = [];
  const SPOTS = { arm: ['left', 'right'], back: ['back'], head: ['head'], top: ['top'], feet: ['feet'] };

  const HEADS = ['Blor', 'Glub', 'Plom', 'Mub', 'Quib', 'Thrum', 'Gnor', 'Wob', 'Hork', 'Drib', 'Skwee', 'Bral', 'Sniv', 'Grem', 'Yolm', 'Flim', 'Urk', 'Obber'];
  const TAILS = ['gob', 'mote', 'tusk', 'mund', 'zaz', 'pod', 'gor', 'lump', 'snout', 'gum', 'muck', 'toe', 'lug', 'wick', 'burp', 'nub'];
  const HUES = [354, 14, 38, 78, 168, 286, 322]; // raw, salmon, jaundice, bile, drowned, bruise, gum
  const GROWTHS = ['eye', 'eye', 'mouth', 'lump', 'lump', 'teeth'];

  const growth = (o, segs) => ({ s: int(o, segs), u: roll(o) * 1.2 - 0.6, v: roll(o) * 1.3 - 0.65, k: any(o, GROWTHS), z: 0.7 + roll(o) * 0.6 });
  function firstGenes(o, kind) {
    const kinds = Object.keys(PLANS); if (!kind) { let sum = 0; for (const k of kinds) sum += PLANS[k].odds; let x = roll(o) * sum; kind = kinds[0]; for (const k of kinds) if ((x -= PLANS[k].odds) <= 0) { kind = k; break; } }
    const segs = 4 + int(o, 2), side = roll(o) < 0.5 ? 1 : -1;
    const g = {
      plan: kind, name: any(o, HEADS) + any(o, TAILS), segs, size: 11.5 + roll(o) * 2, bulk: 0.2 + roll(o) * 0.5, taper: 0.55 + roll(o) * 0.25,
      legs: 2 + int(o, 2), leg: 13 + roll(o) * 5, hue: any(o, HUES), twist: 30 + int(o, 110), spots: 2 + int(o, 4), eyes: 2 + int(o, 2), pace: 19 + roll(o) * 5, turn: 1.7 + roll(o) * 0.5, heads: 1, growths: [growth(o, segs), growth(o, segs)],
      gun: { arms: 3, fan: 0.75, burst: 1, speed: 50 },
      parts: [{ k: 'claw', seg: 1, side, size: 1 }, { k: 'spit', seg: 0, side: 0, size: 1 }],
    };
    PLANS[kind].first(o, g); return g;
  }

  const count = (g, k) => g.parts.filter((p) => p.k === k).length;
  // Where the next limb of a kind would go on this body. Once there are as many as
  // the kind allows, the smallest one gets bigger instead.
  const freeSide = (g, seg, side) => !g.parts.some((p) => p.seg === seg && p.side === side && LIMBS[p.k].spot === 'arm');
  const freeTop = (g, seg) => !g.parts.some((p) => p.seg === seg && LIMBS[p.k].covers);
  function sprout(o, g, k) {
    const same = g.parts.filter((p) => p.k === k), L = LIMBS[k], at = same.length < L.most && g.parts.length < 10 ? (L.socket ? L.socket(o, g, same) : L.covers ? topSocket(o, g) : sideSocket(o, g, [1, 2, 0, 3])) : null;
    if (at) { g.parts.push(Object.assign({ k, seg: 0, side: 0, size: 1 }, at)); return; }
    const p = (same.length ? same : g.parts).slice().sort((a, b) => a.size - b.size)[0]; if (p) p.size = Math.min(3, p.size + 1);
  }
  function sideSocket(o, g, segs) { for (const seg of segs) for (const side of roll(o) < 0.5 ? [1, -1] : [-1, 1]) if (seg >= 0 && seg < g.segs && freeSide(g, seg, side)) return { seg, side }; return null; }
  function topSocket(o, g, head) { const l = [...Array(g.segs).keys()].filter((s) => (s || head) && freeTop(g, s)); return l.length ? { seg: any(o, l), side: 0 } : null; }

  function change(o, c, k) {
    if (k === 'long') { c.segs = Math.min(9, c.segs + 2); c.legs = Math.min(6, c.legs + 1); }
    else if (k === 'legs') { c.pace = Math.min(40, c.pace + 5); c.turn = Math.min(3.2, c.turn + 0.35); c.leg = Math.min(26, c.leg + 4); }
    else if (k === 'heads') c.heads = 2;
    else sprout(o, c, k);
  }

  // The young of a dead giant. Each carries one big change, and the changes that
  // would have helped against you are the likeliest.
  function brood(w, b, n = 5) {
    const o = w, g = b.g, r = b.report, T = Math.max(1, r.t), behind = r.behind / T, close = r.close / T, away = r.away / T;
    const hurtMost = Object.keys(r.hurtBy).sort((x, y) => r.hurtBy[y] - r.hurtBy[x])[0], bites = Object.values(r.bites).reduce((a, x) => a + x, 0) || 1, body = (r.bites.body || 0) / bites;
    const rep = { behind, close, away, body, hurtMost, time: T, gen: b.gen, bites: r.bites, broke: r.broke };
    const pool = Object.values(LIMBS).filter((L) => !L.hidden).map((L) => { const n = count(g, L.k), q = L.odds(rep, n, g); return { k: L.k, v: q.v, why: q.why || '', label: n >= L.most ? `Bigger ${L.name.toLowerCase()}` : L.label(n + 1) }; }).concat([
      { k: 'long', v: g.segs < 9 && !PLANS[g.plan].fixed ? 1.1 : 0, label: 'Longer', why: '' },
      { k: 'legs', v: 0.9, label: 'Faster', why: '' },
      { k: 'heads', v: b.gen > 1 && g.heads < 2 && !PLANS[g.plan].fixed ? 0.9 : 0, label: 'Two heads', why: behind > 0.3 ? 'So you can\u2019t get behind it.' : '' },
    ]);
    const kids = [];
    for (let i = 0; i < n; i++) {
      let sum = 0; for (const q of pool) sum += q.v; let x = roll(o) * sum, pick = pool[0]; for (const q of pool) if ((x -= q.v) <= 0) { pick = q; break; }
      pool.splice(pool.indexOf(pick), 1);
      const c = clone(g); c.hue = (g.hue + Math.round((roll(o) - 0.5) * 50) + 360) % 360; c.size = clamp(g.size * (0.98 + roll(o) * 0.07), 10, 17); c.twist = clamp(g.twist + (roll(o) - 0.5) * 40, 20, 150);
      change(o, c, pick.k);
      for (let n = 1 + int(o, 2); n > 0 && c.growths.length < 22; n--) c.growths.push(growth(o, c.segs)); // every generation is a little more wrong
      if (roll(o) < 0.3) c.eyes = clamp(c.eyes + (roll(o) < 0.6 ? 1 : -1), 1, 6);
      if (pick.k === 'spit' || roll(o) < 0.3) { c.gun.arms = Math.min(7, c.gun.arms + 1); if (roll(o) < 0.3) c.gun.burst = Math.min(2, c.gun.burst + 1); if (roll(o) < 0.2) c.gun.fan = TAU; else c.gun.fan = Math.min(1.7, c.gun.fan + 0.15); }
      kids.push({ g: c, label: pick.label, why: pick.why, k: pick.k });
    }
    return kids;
  }

  // ---------------------------------------------------------------------- bodies

  function build(w, g, gen, x, y, line, note) {
    const segs = [], a = Math.atan2(w.me.y - y, w.me.x - x);
    for (let i = 0; i < g.segs; i++) {
      const u = i / Math.max(1, g.segs - 1), fat = 1 - Math.abs(u - g.bulk) * g.taper, r = i ? g.size * fat : g.size * 0.92;
      segs.push({ x: x - Math.cos(a) * i * g.size * 1.3, y: y - Math.sin(a) * i * g.size * 1.3, r: Math.max(g.small ? 3.5 : 5.5, r), a, pop: false });
    }
    if (PLANS[g.plan].layout) PLANS[g.plan].layout(w, segs, g, a);
    const n = gen - 1, hp = g.hp ? g.hp : 620 * (PLANS[g.plan].hp || 1) * (1 + 0.24 * n + 0.07 * n * n) * (0.7 + g.segs / 16);
    const b = {
      id: ++w.ids, g, gen, name: g.name, line, note: note || null, segs, ang: a, hp, maxHp: hp, wait: 1.2, act: null, last: '', rage: false, dazed: 0, awake: false, flash: 0, grown: 1, dying: 0, t: 0, flip: 6, speed: 0, wander: 0,
      parts: g.parts.map((p, i) => { const q = LIMBS[p.k], h = q.hp * (g.tough || 1.6) * (1 + 0.1 * n + 0.02 * n * n) * (0.75 + 0.25 * p.size); return { id: i, k: p.k, seg: Math.min(p.seg, g.segs - 1), side: p.side, size: p.size, hp: h, maxHp: h, gone: false, x, y, sx: x, sy: y, r: 6, open: 0, raise: 0, swing: 0, flash: 0, phase: roll(w) * TAU }; }),
      report: { t: 0, behind: 0, close: 0, away: 0, bites: {}, broke: [], hurtBy: {} },
    };
    pose(b, 0);
    w.beasts.push(b);
    return b;
  }

  // Puts every limb where the body and its current move say it should be.
  function pose(b, dt) {
    for (const p of b.parts) {
      p.open = Math.max(0, p.open - dt); p.flash = Math.max(0, p.flash - dt); p.phase += dt * 2; if (p.gone) continue;
      const s = b.segs[p.seg], L = LIMBS[p.k], act = b.act && b.act.part === p ? b.act : null;
      if (L.pose) L.pose(b, p, s, act, dt); else { p.x = p.sx = s.x; p.y = p.sy = s.y; p.r = s.r + 1.5; }
      if (p.torn && b.tug) { p.x = b.tug.mx; p.y = b.tug.my; }
    }
  }
  const ease = (p, x, y, k) => { p.x += (x - p.x) * k; p.y += (y - p.y) * k; };

  // ----------------------------------------------------------------------- world

  function newWorld(seed, options) {
    const w = Object.assign({
      rng: seed | 0, t: 0, ids: 0, R, beasts: [], babies: [], runts: [], shots: [], drops: [], growing: [], trees: [], rocks: [], ev: [], me: null,
      kills: 0, ripped: 0, gen: 1, history: [], calm: 0,
    }, options);
    const a = Math.PI / 2 + (roll(w) - 0.5) * 1.1; // you wash up in the south, so the island is always ahead of you
    w.me = {
      x: Math.cos(a) * (R - 46), y: Math.sin(a) * (R - 46), vx: 0, vy: 0, kx: 0, ky: 0, mx: 0, my: 0, a: a + Math.PI, r: 4.5, face: 1,
      lunge: false, dash: null, cool: 0, inv: 1.5, hearts: 3, most: 3, bite: 11, worn: { left: null, right: null, back: null, head: null, top: null, feet: null }, t: 0, dead: false, marks: [], grown: [], long: 0, heads: 0, fast: 0, body: [], ate: [], flesh: 0, charge: 0, holding: false, eaten: 0, hits: 0, squished: 0, combo: 0, comboT: 0,
    };
    const clear = (x, y, d) => Math.hypot(x - w.me.x, y - w.me.y) > 40 && !w.rocks.some((q) => Math.hypot(q.x - x, q.y - y) < d + q.r) && !w.trees.some((q) => Math.hypot(q.x - x, q.y - y) < d);
    for (let i = 0; i < 400 && w.rocks.length < 16; i++) { const x = (roll(w) * 2 - 1) * R, y = (roll(w) * 2 - 1) * R, r = 6 + roll(w) * 6; if (Math.hypot(x, y) < R - 40 && clear(x, y, 46)) w.rocks.push({ x, y, r, v: int(w, 99) }); }
    for (let i = 0; i < 900 && w.trees.length < 105; i++) { const x = (roll(w) * 2 - 1) * R, y = (roll(w) * 2 - 1) * R; if (Math.hypot(x, y) < R - 30 && clear(x, y, 17)) w.trees.push({ x, y, v: int(w, 99), down: false, lean: 0 }); }
    if (!w.empty) { const g = w.first || firstGenes(w), a0 = Math.atan2(-w.me.y, -w.me.x), b = build(w, g, w.firstGen || 1, w.me.x + Math.cos(a0) * 92, w.me.y + Math.sin(a0) * 92, [g]); b.asleep = !w.firstGen; w.trees = w.trees.filter((q) => !b.segs.some((s) => far(s, q) < s.r + 12)); } // the first one is asleep, so your first bite is free
    return w;
  }

  // ----------------------------------------------------------------- what you wear

  const wornList = (me) => Object.entries(me.worn).filter(([, p]) => p);
  // What you grew yourself: works like a worn limb, and comes back if it is lost.
  const grownList = (me) => me.grown.filter((p) => !(p.off > 0)).map((p) => [p.at, p]);
  const allLimbs = (me) => wornList(me).concat(grownList(me));
  const feed = (me, v) => { me.flesh = Math.min(1, me.flesh + v / (1 + 0.55 * (me.forms || 0))); };
  function digest(w, kid) {
    const me = w.me, k = kid.k; me.ate.push(kid.label); me.hearts = Math.min(me.most, me.hearts + 1);
    if (k === 'long') { me.long++; me.most = Math.min(8, me.most + 1); me.hearts = Math.min(me.most, me.hearts + 1); const l = me.body[me.body.length - 1] || me; me.body.push({ x: l.x, y: l.y }); }
    else if (k === 'legs') me.fast += 0.1;
    else if (k === 'heads') { me.heads++; me.snap = 0.5; }
    else { const same = me.grown.filter((p) => p.k === k), had = same.find((p) => p.size < 3); if (had && (same.length > 1 || me.grown.length >= 8)) had.size++; else if (me.grown.length >= 8) me.bite += 1.5; else me.grown.push({ k, size: 1, hue: 44, twist: -24, gun: clone(kid.g.gun), hp: LIMBS[k].armor || 1, t: 0, wait: 0.3, at: LIMBS[k].spot, swing: 0, off: 0 }); }
    for (let i = 0; i < 2; i++) me.marks.push({ k: any(w, GROWTHS), a: roll(w) * TAU, d: 0.3 + roll(w) * 0.5, hue: kid.g.hue, twist: kid.g.twist, z: 0.7 + roll(w) * 0.5 }); if (me.marks.length > 14) me.marks.splice(0, 2);
  }
  function wear(w, limb) {
    const me = w.me, L = LIMBS[limb.k], spots = SPOTS[L.spot], at = spots.find((q) => !me.worn[q]) || spots.slice().sort((a, b) => me.worn[b].t - me.worn[a].t)[0];
    const old = me.worn[at]; if (old) drop(w, old, me.x, me.y, roll(w) * TAU, 40);
    me.worn[at] = { owner: limb.owner, k: limb.k, size: limb.size, hue: limb.hue, twist: limb.twist, gun: limb.gun, hp: L.armor || 1, t: 0, wait: 0.3, at, swing: 0 };
    w.ev.push({ t: 'wear', x: me.x, y: me.y, k: limb.k, at, size: limb.size });
  }
  function drop(w, limb, x, y, a, v) { w.drops.push({ owner: limb.owner, k: limb.k, size: limb.size, hue: limb.hue, twist: limb.twist, gun: limb.gun, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, left: 9, spin: roll(w) * TAU }); }

  function hurt(w, from, how, b) {
    const me = w.me;
    if (me.inv > 0 || me.dead || w.immortal) return false;
    if (w.grip) letgo(w, 'thrown');
    if (hook(w).hurt) return hook(w).hurt(w, from, how, b);
    const a = Math.atan2(me.y - from.y, me.x - from.x); me.kx = Math.cos(a) * 150; me.ky = Math.sin(a) * 150; me.inv = 1.15; me.dash = null; me.hits++; me.combo = 0;
    if (b && b.report) b.report.hurtBy[how] = (b.report.hurtBy[how] || 0) + 1;
    const guard = () => allLimbs(me).find(([, p]) => LIMBS[p.k].armor), g0 = guard();
    if (g0 && --g0[1].hp > 0) { w.ev.push({ t: 'shield', x: me.x, y: me.y, left: g0[1].hp, how }); return true; }
    if (g0 && g0[1].off !== undefined) { g0[1].off = 15; g0[1].hp = LIMBS[g0[1].k].armor; w.ev.push({ t: 'shield', x: me.x, y: me.y, left: 0, how }); return true; }
    if (wornList(me).length) { // something you wear comes off instead of you
      const gen = (b && b.gen) || 1, heavy = LIGHT[how] ? 1 + Math.floor(gen / 4) : 1 + Math.ceil(gen / 2); // old bloodlines take half of you with them
      for (let i = 0; i < heavy && wornList(me).length; i++) {
        const [at, limb] = wornList(me).find(([, p]) => LIMBS[p.k].armor) || any(w, wornList(me)); me.worn[at] = null;
        w.ev.push({ t: 'lose', x: me.x, y: me.y, k: limb.k, hue: limb.hue, twist: limb.twist, size: limb.size, how, n: i, a });
      }
      return true;
    }
    { const l = grownList(me); if (l.length) { const [, p] = any(w, l); p.off = 9; w.ev.push({ t: 'limp', x: me.x, y: me.y, k: p.k, a }); } } // what you grew goes limp for a while, but it does not save you
    { const gen = (b && b.gen) || 1, light = LIGHT[how], blow = light ? 1 : gen >= 9 ? 3 : gen >= 4 ? 2 : 1; me.hearts = Math.max(0, me.hearts - blow); w.ev.push({ t: 'hurt', x: me.x, y: me.y, left: me.hearts, how, blow, a }); }
    if (me.hearts <= 0) { me.dead = true; me.killer = b ? { g: b.g, gen: b.gen, name: b.name, line: b.line, note: b.note } : null; w.ev.push({ t: 'died', x: me.x, y: me.y, how }); }
    return true;
  }

  // ------------------------------------------------------------------- hanging on

  // Keep holding when your teeth are in, and you stay in. It thrashes, and then it
  // does something about you: throws that part of itself down, scrapes you off on a
  // rock, or bends round to bite you. Let go in time and it does that to itself.
  function grab(w, b, at) {
    const me = w.me, p = at.part && !LIMBS[at.part.k].covers ? at.part : null, i = p ? p.seg : at.seg !== undefined ? at.seg : at.part.seg, s = p || b.segs[i], again = w.t - (me.offT === undefined ? -9 : me.offT) < 1.8 && me.offB === b.id;
    w.grip = { b, seg: i, part: p, cover: p ? null : at.part || null, a: Math.atan2(me.y - s.y, me.x - s.x) - (p ? 0 : s.a), t: 0, chew: 0.12, n: 0, x: again ? Math.max(1, (me.offX || 1) * 0.75) : 1, fuse: fuseOf(w, b), hole: null };
    me.dash = null; me.charge = 0; me.kx = me.ky = me.vx = me.vy = 0; if (b.act && b.act.stage !== 'hit') b.act = null; b.wait = 0.5; if (!w.grip.cover && !p) { const h = b.segs[i].holes; w.grip.hole = h && h[h.length - 1]; if (w.grip.hole) { w.grip.hole.a = w.grip.a; w.grip.hole.d = 0.72; } }
    w.ev.push({ t: 'grip', x: me.x, y: me.y, id: b.id, again });
  }
  const fuseOf = (w, b) => Math.max(0.7, 1.5 - 0.06 * b.gen) * (0.8 + 0.5 * roll(w));
  function letgo(w, how) { // how: '' you let go, 'thrown' it got rid of you
    const me = w.me, q = w.grip; if (!q) return; w.grip = null; const s = q.part || q.b.segs[q.seg] || me, out = Math.atan2(me.y - s.y, me.x - s.x), l = Math.hypot(me.mx, me.my), act = q.b.act, late = act && act.shake && act.stage === 'wind' ? act.wind - act.t : 9; me.offT = w.t; me.offB = q.b.id; me.offX = q.x;
    if (how === 'thrown') { me.kx = Math.cos(out) * 260; me.ky = Math.sin(out) * 260; return; }
    let a = out; if (l > 0.12) { const d = turn(out, Math.atan2(me.my, me.mx)); a = out + clamp(d, -1.25, 1.25); } me.kx = Math.cos(a) * 285; me.ky = Math.sin(a) * 285; me.inv = Math.max(me.inv, 0.42); me.cool = 0.12; me.a = a; me.snapT = 0.16; me.snapP = 0.6;
    w.ev.push({ t: 'letgo', x: me.x, y: me.y, a, close: late < 0.3, x4: q.x, id: q.b.id });
  }
  function cling(w) { // after the giant has moved: you go where it goes
    const me = w.me, q = w.grip; if (!q) return; const b = q.b, s = q.part || b.segs[q.seg];
    if (!w.beasts.includes(b) || b.dying || !s || s.pop || (q.part && (q.part.gone || q.part.torn)) || w.tug || w.mine) { w.grip = null; return; }
    const a = q.a + (q.part ? 0 : s.a), d = s.r + me.r * 0.55; me.x = s.x + Math.cos(a) * d; me.y = s.y + Math.sin(a) * d; me.a = a + Math.PI; me.vx = me.vy = me.kx = me.ky = 0;
  }
  function hang(w, dt, bite) {
    const me = w.me, q = w.grip, b = q.b; if (!me.holding) return letgo(w, ''); q.t += dt; q.chew -= dt; q.x = Math.min(5, q.x + dt * 0.85); if (q.chew > 0) return;
    q.chew = 0.2; q.n++; const at = q.part ? { part: q.part } : q.cover && !q.cover.gone && !q.cover.torn ? { part: q.cover, seg: q.seg } : { seg: q.seg };
    feed(me, 0.004 + 0.002 * q.x); if (q.hole) q.hole.z = Math.min(0.66, q.hole.z + 0.012 * q.x); w.ev.push({ t: 'chew', x: me.x, y: me.y, n: q.n, by: q.x, hue: b.g.hue, twist: b.g.twist, k: at.part ? at.part.k : '' });
    strike(w, b, at, me.bite * bite * 0.36 * q.x, 'chew', me.x, me.y); if (hook(w).bite) hook(w).bite(w, { b, at, x: me.x, y: me.y, power: 0, what: 'chew', n: q.n, by: q.x });
  }
  function buck(w, b, dt) { // with you on it, it has only one thought
    const q = w.grip; b.shook = (b.shook || 0) + dt; b.ang += Math.cos(b.shook * 13) * dt * 8.5; q.fuse -= dt; if (q.fuse <= 0) { q.fuse = fuseOf(w, b); const k = shakeWith(w, b, q); begin(w, b, [1, k, null]); if (b.act) b.act.shake = true; }
    return b.g.pace * 2.6;
  }
  const rockBy = (w, s) => w.rocks.filter((o) => { const d = far(o, s) - o.r - s.r; return d > 10 && d < 84; }).sort((a, b) => far(a, s) - far(b, s))[0];
  function shakeWith(w, b, q) { if (PLANS[b.g.plan].shake) { const k = PLANS[b.g.plan].shake(w, b, q); if (k) return k; } if (b.g.small) return 'slam'; const s = b.segs[q.seg], l = [['slam', 1]]; if (rockBy(w, s)) l.push(['scrape', 2.4]); if (q.seg >= 2 && !PLANS[b.g.plan].fixed) l.push(['selfbite', 2]); let sum = 0; for (const e of l) if (e[0] !== b.lastShake) sum += e[1]; let x = roll(w) * sum; for (const e of l) if (e[0] !== b.lastShake && (x -= e[1]) <= 0) { b.lastShake = e[0]; return e[0]; } b.lastShake = ''; return 'slam'; }
  // It missed you and got itself.
  function oops(w, b, k, x, y, share, daze) { b.hp -= b.maxHp * share; b.dazed = Math.max(b.dazed, daze); b.awake = true; feed(w.me, 0.03); w.ev.push({ t: 'oops', k, x, y, id: b.id, hue: b.g.hue, twist: b.g.twist, share }); settle(w, b); }

  // ------------------------------------------------------------ hurting a giant

  // What a bite or a shot at this point would hit: limbs first, then the body.
  function touching(b, x, y, r) {
    let best = null, bd = 0;
    for (const p of b.parts) if (!p.gone && !p.torn && !LIMBS[p.k].covers) { const d = Math.hypot(p.x - x, p.y - y) - p.r - r; if (d < bd) { bd = d; best = { part: p }; } }
    if (best) return best;
    for (let i = 0; i < b.segs.length; i++) { const s = b.segs[i]; if (s.pop) continue; const d = Math.hypot(s.x - x, s.y - y) - s.r - r; if (d < bd) { bd = d; const top = b.parts.find((p) => !p.gone && p.seg === i && LIMBS[p.k].covers); best = top ? { part: top, seg: i } : { seg: i }; } }
    return best;
  }

  function strike(w, b, at, dmg, how, x, y, power = 0) {
    if (hook(w).skin) dmg = hook(w).skin(w, b, dmg, how, x, y);
    const p = at.part, soft = b.dazed > 0 || (p && p.open > 0) || (b.act && b.act.stage === 'rest'); if (soft) dmg *= 1.8;
    if (b.asleep) { b.asleep = false; b.wait = 1.6; if (p) dmg = p.hp + 1; w.ev.push({ t: 'wake', x: b.segs[0].x, y: b.segs[0].y, id: b.id, name: b.name, limb: !!p }); }
    b.awake = true; if (!p) b.segs[at.seg].flash = 0.08; if (hook(w).dealt) hook(w).dealt(w, b, dmg, how, x, y);
    if (how === 'bite') { const k = p ? p.k : 'body'; b.report.bites[k] = (b.report.bites[k] || 0) + 1; }
    else if (how === 'chew') b.report.bites[p ? p.k : 'body'] = (b.report.bites[p ? p.k : 'body'] || 0) + 0.3;
    if (how !== 'chew') w.ev.push({ t: how === 'bite' ? 'chomp' : 'hit', x, y, dmg, soft, k: p ? p.k : '', hue: b.g.hue, power, id: b.id });
    if (how === 'bite' && at.seg !== undefined) { const s = b.segs[at.seg], a = Math.atan2(y - s.y, x - s.x) - s.a; (s.holes = s.holes || []).push({ a, d: 0.45 + roll(w) * 0.35, z: 0.2 + 0.2 * power + roll(w) * 0.08 }); if (s.holes.length > 6) s.holes.shift(); } // it keeps every bite
    if (p) {
      if (p.torn) return;
      p.hp -= dmg; p.flash = 0.09;
      if (p.hp > 0) return;
      if ((how === 'bite' || how === 'chew') && !w.tug) { // your teeth are in: now pull
        const me = w.me; p.torn = true; if (b.act && b.act.part === p) b.act = null; b.act = null; b.dazed = Math.max(b.dazed, 0.5); w.grip = null; w.tug = b.tug = { b, p, t: 0, a: Math.atan2(me.y - p.y, me.x - p.x), far: far(me, socketOf(b, p)), mx: me.x, my: me.y }; me.dash = null; me.kx = me.ky = 0;
        w.ev.push({ t: 'latch', x: me.x, y: me.y, k: p.k, hue: b.g.hue, twist: b.g.twist }); return;
      }
      tear(w, b, p, how); return;
    } else b.hp -= dmg;
    settle(w, b);
  }
  const socketOf = (b, p) => (LIMBS[p.k].covers || p.sx === undefined ? b.segs[p.seg] : { x: p.sx, y: p.sy });
  function tear(w, b, p, how) {
    {
      p.gone = true; p.torn = false; b.hp -= b.maxHp * 0.07; w.ripped++; b.report.broke.push(p.k); feed(w.me, 0.045);
      if (b.act && b.act.part === p) { b.act = null; b.wait = 0.9; }
      b.dazed = Math.max(b.dazed, 0.4);
      const limb = { owner: b.id, k: p.k, size: p.size, hue: b.g.hue, twist: b.g.twist, gun: clone(b.g.gun) };
      w.ev.push({ t: 'rip', x: p.x, y: p.y, k: p.k, hue: b.g.hue, twist: b.g.twist, size: p.size, a: Math.atan2(p.y - w.me.y, p.x - w.me.x), bite: how === 'bite' });
      if (hook(w).tear) { hook(w).tear(w, b, p, limb, how); settle(w, b); return; }
      const room = SPOTS[LIMBS[p.k].spot].some((q) => !w.me.worn[q]);
      if (how === 'bite' && room) wear(w, limb); // you tore it off with your teeth: it is already yours
      else drop(w, limb, p.x, p.y, Math.atan2(w.me.y - p.y, w.me.x - p.x) + (roll(w) - 0.5), 60);
    }
    settle(w, b);
  }
  function settle(w, b) {
    if (b.hp <= 0 && !(w.tug && w.tug.b === b)) return fall(w, b); // let go first, then it can die
    if (!b.rage && b.hp < b.maxHp * 0.42) { b.rage = true; b.act = null; b.wait = 0.9; w.ev.push({ t: 'rage', x: b.segs[0].x, y: b.segs[0].y, id: b.id }); }
  }

  function fall(w, b) {
    if (b.dying) return;
    b.dying = 0.001; b.act = null; b.hp = 0; w.kills++; w.shots = w.shots.filter((s) => s.mine); w.runts = [];
    w.history.push({ g: b.g, gen: b.gen, name: b.name, note: b.note });
    w.ev.push({ t: 'fall', x: b.segs[0].x, y: b.segs[0].y, name: b.name, gen: b.gen });
  }

  // The young come out of the body, and take you for their mother.
  const ROOM = 2;
  function rot(w, b) { // what you tore off it dies with it
    const me = w.me; let n = 0; for (const [at, p] of wornList(me)) if (p.owner === b.id) { me.worn[at] = null; n++; w.ev.push({ t: 'rot', x: me.x, y: me.y, k: p.k, hue: p.hue, twist: p.twist }); }
    for (const q of w.drops) if (q.owner === b.id) q.left = Math.min(q.left, 1.2); return n;
  }
  function spill(w, b) {
    if (hook(w).spill && hook(w).spill(w, b)) return;
    rot(w, b);
    if (b.guest) { // a stranger dies alone
      w.drops.push({ k: 'fruit', x: b.segs[1].x, y: b.segs[1].y, vx: 0, vy: 0, t: 0, left: 25, spin: 0 }); w.beasts = w.beasts.filter((q) => q !== b); w.me.bite += 0.8; w.ev.push({ t: 'alone', x: b.segs[1].x, y: b.segs[1].y, name: b.name }); return;
    }
    const mid = b.segs[1] || b.segs[0], kids = hook(w).young ? hook(w).young(w, b) : brood(w, b, 5), a0 = roll(w) * TAU;
    kids.forEach((k, i) => { const a = a0 + (i / kids.length) * TAU; w.babies.push({ id: ++w.ids, n: i, x: mid.x + Math.cos(a) * 8, y: mid.y + Math.sin(a) * 8, a, v: 80, kid: k, t: 0, r: 5, wob: roll(w) * TAU, fast: 40 + roll(w) * 10, fat: 1, had: [k] }); });
    w.beasts = w.beasts.filter((q) => q !== b); w.me.bite += 1.5; w.me.holding = false; w.me.charge = 0;
    w.brood = { t: 0, left: ROOM, stage: 'mama', from: b.name, gen: b.gen, g: b.g, line: b.line, next: 0, n: kids.length };
    w.ev.push({ t: 'spill', x: mid.x, y: mid.y, n: kids.length });
  }
  // The one you are facing is the one you would eat.
  function aim(w) {
    const me = w.me; let best = null, bv = 1e9; const l = Math.hypot(me.mx, me.my);
    for (const q of w.babies) if (!q.dead) { const d = far(q, me); if (d > 44) continue; const v = d + (l > 0.12 || me.face ? Math.abs(turn(me.a, Math.atan2(q.y - me.y, q.x - me.x))) * 26 : 0); if (v < bv) { bv = v; best = q; } }
    return best;
  }
  function swallow(w, q) {
    const me = w.me; if (w.brood.left <= 0 || w.brood.stage !== 'mama') return; q.dead = true; me.dash = null; me.cool = 0.4; me.snapT = 0.2; me.snapP = 1; w.brood.left--; me.squished++; feed(me, 0.12);
    if (hook(w).swallow) hook(w).swallow(w, q); else digest(w, q.kid); w.ev.push({ t: 'eat', x: q.x, y: q.y, k: q.kid.k, label: q.kid.label, hue: q.kid.g.hue, twist: q.kid.g.twist, left: w.brood.left });
  }
  function tend(w, dt) { // follow, wait, and then turn on each other
    const me = w.me, B = w.brood; B.t += dt;
    for (const q of w.babies) {
      q.t += dt; q.wob += dt * (B.stage === 'mama' ? 11 : 17); let tx, ty, v = q.fast;
      if (B.stage === 'mama') { const a = (q.n / B.n) * TAU + w.t * 0.25; tx = me.x + Math.cos(a) * 25; ty = me.y + Math.sin(a) * 23; }
      else { const o = w.babies.filter((z) => z !== q && !z.dead).sort((a, b) => far(a, q) - far(b, q))[0]; tx = o ? o.x : q.x; ty = o ? o.y : q.y; v = 58; }
      const d = Math.hypot(tx - q.x, ty - q.y), to = Math.atan2(ty - q.y, tx - q.x); if (d > 3) q.a += clamp(turn(q.a, to), -dt * 9, dt * 9); else if (B.stage === 'mama') q.a += clamp(turn(q.a, Math.atan2(me.y - q.y, me.x - q.x)), -dt * 6, dt * 6);
      const want = q.t < 0.55 ? 10 : d > 3 ? Math.min(v, d * 5) : 0; q.v += (want - q.v) * Math.min(1, dt * 7); q.x += Math.cos(q.a) * q.v * dt; q.y += Math.sin(q.a) * q.v * dt; const e = Math.hypot(q.x, q.y); if (e > w.R - 12) { q.x *= (w.R - 12) / e; q.y *= (w.R - 12) / e; }
    }
    if (w.mine && B.stage === 'mama') { const q = w.babies.find((z) => !z.dead && w.mine.segs.some((s) => far(s, z) < s.r + z.r)); if (q && B.left > 0) swallow(w, q); }
    w.babies = w.babies.filter((q) => !q.dead);
    if (B.stage === 'mama' && (B.left <= 0 || B.t > 13)) { B.stage = 'frenzy'; B.next = B.t + 0.9; w.ev.push({ t: 'frenzy', x: me.x, y: me.y, n: w.babies.length, full: B.left <= 0 }); }
    if (B.stage === 'frenzy' && B.t > B.next) {
      if (w.babies.length > 1) { // brothers and sisters
        const l = w.babies.slice().sort((a, b) => b.fat - a.fat || a.id - b.id), eater = l[0], food = l.slice(1).sort((a, b) => far(a, eater) - far(b, eater))[0];
        eater.fat += 0.55; eater.r += 1.6; eater.had = eater.had.concat(food.had); w.babies = w.babies.filter((q) => q !== food); B.next = B.t + 0.72; w.ev.push({ t: 'cannibal', x: food.x, y: food.y, ex: eater.x, ey: eater.y, hue: food.kid.g.hue, twist: food.kid.g.twist, n: w.babies.length });
      } else if (w.babies.length) {
        const q = w.babies[0]; if (!q.swell) { q.swell = 0.001; B.next = B.t + 1.15; w.ev.push({ t: 'winner', x: q.x, y: q.y }); return; }
        if (hook(w).winner && hook(w).winner(w, q, B)) return;
        const c = clone(q.kid.g), rest = q.had.slice(1); for (const k of rest) change(w, c, k.k); // everything you did not take
        w.babies = []; const names = q.had.map((k) => k.label), why = (q.had.find((k) => k.why) || {}).why || '', note = { label: names.join(', '), list: names, why }, b = build(w, c, B.gen + 1, q.x, q.y, B.line.concat(c).slice(-14), note);
        b.grown = 0.3; b.awake = true; b.wait = 1.7; w.gen = Math.max(w.gen, b.gen); w.ev.push({ t: 'grown', x: q.x, y: q.y, id: b.id, name: b.name, gen: b.gen, note });
        if (b.gen % 3 === 0 || b.gen > 6) w.growing.push({ at: w.t + 16, gen: Math.max(1, b.gen - 1) }); // something else heard the noise
      }
    }
  }

  // --------------------------------------------------------------- how giants fight

  const inWedge = (z, q, pad) => { const d = Math.hypot(q.x - z.x, q.y - z.y); return d < z.r + pad && (d < 7 || Math.abs(turn(z.a, Math.atan2(q.y - z.y, q.x - z.x))) < z.w / 2 + pad / Math.max(8, d)); };
  function inZone(z, q, pad = 2) {
    if (ZONES[z.shape]) return ZONES[z.shape].test(z, q, pad);
    if (z.shape === 'wedge') return inWedge(z, q, pad);
    if (z.shape === 'ring') return Math.hypot(q.x - z.x, q.y - z.y) < z.r + pad;
    if (z.shape === 'lane') { const dx = q.x - z.x, dy = q.y - z.y, u = dx * Math.cos(z.a) + dy * Math.sin(z.a), v = -dx * Math.sin(z.a) + dy * Math.cos(z.a); return u > -6 && u < z.l && Math.abs(v) < z.w / 2 + pad; }
    return false;
  }

  function choose(w, b) {
    const me = w.me, H = b.segs[0], dh = far(H, me), i = { me, dh, d: Math.min(...b.segs.map((s) => far(s, me) - s.r)), front: Math.abs(turn(H.a, Math.atan2(me.y - H.y, me.x - H.x))) < 1.25, air: w.shots.filter((s) => !s.mine).length }, list = []; // air: this is a boss fight, not a bullet storm
    for (const p of b.parts) if (!p.gone && !p.torn) { const L = LIMBS[p.k], v = L.want ? L.want(w, b, p, i) : 0; if (v > 0) list.push([v, L.move || p.k, p]); }
    for (const m of PLANS[b.g.plan].moves(w, b, i)) if (m[0] > 0) list.push(m);
    const fresh = list.filter((q) => q[1] !== b.last), pool = fresh.length ? fresh : list; if (!pool.length) return null;
    let sum = 0; for (const q of pool) sum += q[0]; let x = roll(w) * sum; for (const q of pool) if ((x -= q[0]) <= 0) return q; return pool[0];
  }

  function begin(w, b, [, k, part]) {
    const D = MOVES[k] || LIMBS[k], H = b.segs[0], quick = Math.max(0.6, (b.rage ? 0.8 : 1) * (1 - 0.035 * (b.gen - 1)));
    const act = (b.act = { k, part: part || null, def: D, t: 0, stage: 'wind', wind: Math.max(0.5, D.wind * quick), rest: Math.max(hook(w).rest || 0, D.rest * Math.max(0.45, 1 - 0.06 * (b.gen - 1))), zone: { shape: 'none' } });
    D.begin(w, b, part, act); b.last = k; w.ev.push({ t: 'wind', k, x: H.x, y: H.y, id: b.id, sound: D.warn });
  }

  function fire(w, x, y, a, speed, hue, mine, dmg, r, life) { w.shots.push({ x, y, a, v: speed, hue, mine, dmg, r, t: 0, life: life || 3.2, from: 0 }); return w.shots[w.shots.length - 1]; }
  function volley(w, b, p) {
    const q = b.g.gun, n = q.arms, round = q.fan > 5, a = Math.atan2(w.me.y - p.y, w.me.x - p.x);
    for (let i = 0; i < n; i++) { const s = round ? (i / n) * TAU : n === 1 ? 0 : (i / (n - 1) - 0.5) * q.fan; fire(w, p.x, p.y, a + s, q.speed, b.g.hue, false, 1, 2.6).from = b.id; }
    w.ev.push({ t: 'spit', x: p.x, y: p.y });
  }

  function perform(w, b, dt) {
    const act = b.act, D = act.def, H = b.segs[0]; act.t += dt;
    if (act.stage === 'wind') {
      if (D.during) D.during(w, b, act.part, act, dt); if (act.t < act.wind) return;
      act.stage = 'hit'; act.t = 0; if (D.strike) D.strike(w, b, act.part, act);
      for (const o of w.beasts) if (o !== b && !o.dying && !o.asleep) { const i = o.segs.findIndex((s) => !s.pop && (act.zones || [act.zone]).some((z) => z.shape !== 'none' && inZone(z, s, s.r * 0.4))); if (i >= 0) { o.awake = true; o.hp -= o.maxHp * 0.045; o.segs[i].flash = 0.1; o.dazed = Math.max(o.dazed, 0.6); w.ev.push({ t: 'crossfire', x: o.segs[i].x, y: o.segs[i].y, hue: o.g.hue, twist: o.g.twist }); settle(w, o); } } // they don't care who is in the way
      w.ev.push({ t: 'act', k: act.k, x: H.x, y: H.y, id: b.id, zone: act.zone, sound: D.sound }); return;
    }
    if (act.stage === 'hit') {
      const over = D.hit(w, b, act.part, act, dt); if (b.act !== act) return; // it crashed, or lost the limb
      if (over) { act.stage = 'rest'; act.t = 0; if (act.part) act.part.open = act.rest; } return;
    }
    if (act.t > act.rest * (b.rage ? 0.75 : 1)) { b.act = null; b.wait = Math.max(0.1, (b.rage ? 0.3 : 0.6) - 0.045 * (b.gen - 1)) + roll(w) * 0.35; }
  }

  function smash(w, x, y, r) { for (const q of w.trees) if (!q.down && Math.hypot(q.x - x, q.y - y) < r + 4) { q.down = true; w.ev.push({ t: 'tree', x: q.x, y: q.y, a: Math.atan2(q.y - y, q.x - x) }); if (roll(w) < 0.07) w.drops.push({ k: 'fruit', x: q.x, y: q.y, vx: 0, vy: 0, t: 0, left: 25, spin: 0 }); } }

  // The default way to move: comes at you, then circles, and the rest of the body
  // follows the head like a rope.
  function crawl(w, b, dt, dh, to) {
    const keep = 26 + b.segs[0].r, aim = dh > keep ? to : to + 1.25 * (b.id % 2 ? 1 : -1);
    b.ang += clamp(turn(b.ang, aim), -b.g.turn * dt, b.g.turn * dt); return b.g.pace * (dh > 90 ? 1.7 : dh > keep ? 1.1 : 0.75) * (b.rage ? 1.25 : 1);
  }
  function rope(b, dt) {
    const S = b.segs; for (let i = 1; i < S.length; i++) { const p = S[i - 1], s = S[i], L = (p.r + s.r) * 0.74, a = Math.atan2(p.y - s.y, p.x - s.x); s.x = p.x - Math.cos(a) * L; s.y = p.y - Math.sin(a) * L; s.a += turn(s.a, a) * Math.min(1, dt * 14); }
  }

  function live(w, b, dt) {
    const me = w.me, S = b.segs, H = S[0]; b.t += dt; for (const s of S) s.flash = Math.max(0, (s.flash || 0) - dt);
    if (b.dying) { // comes apart from the back, one piece at a time
      b.dying += dt; const n = Math.floor(b.dying / 0.13);
      for (let i = 0; i < S.length; i++) if (!S[S.length - 1 - i].pop && i < Math.min(n - 3, S.length - 3)) { const s = S[S.length - 1 - i]; s.pop = true; w.ev.push({ t: 'pop', x: s.x, y: s.y, r: s.r, hue: b.g.hue, twist: b.g.twist }); }
      if (n === S.length - 2 && !b.swell) { b.swell = 0.001; w.ev.push({ t: 'swell', x: S[1].x, y: S[1].y, id: b.id }); }
      if (b.swell) { b.swell += dt; if (b.swell > 1.25) { for (const s of S) if (!s.pop) { s.pop = true; w.ev.push({ t: 'pop', x: s.x, y: s.y, r: s.r, hue: b.g.hue, twist: b.g.twist }); } spill(w, b); } }
      return;
    }
    if (b.grown < 1) b.grown = Math.min(1, b.grown + dt / 1.3);
    const d = Math.min(...S.map((s) => far(s, me) - s.r)), dh = far(H, me), to = Math.atan2(me.y - H.y, me.x - H.x);
    if (b.asleep) { if (d < 6) b.nudge = (b.nudge || 0) + dt; if ((b.nudge || 0) > 2.5 || b.t > 90) { b.asleep = false; b.awake = true; b.wait = 1.4; w.ev.push({ t: 'wake', x: H.x, y: H.y, id: b.id, name: b.name }); } pose(b, dt * 0.3); push(w, S); return; }
    if (!b.awake && (dh < 105 || b.t > 25)) { b.awake = true; b.wait = 1.1; w.ev.push({ t: 'notice', x: H.x, y: H.y, id: b.id, name: b.name, gen: b.gen, note: b.note }); }
    if (b.awake && !me.dead) { // how you fight, for the young to learn from
      const q = b.report, mid = S[S.length >> 1], rel = Math.abs(turn(H.a, Math.atan2(me.y - mid.y, me.x - mid.x))); q.t += dt; if (rel > 1.9) q.behind += dt; if (d < 13) q.close += dt; if (d > 46) q.away += dt;
    }
    let want = 0;
    if (b.tug) { b.dazed = Math.max(b.dazed, 0.3); } else if (b.dazed > 0) b.dazed -= dt;
    else if (b.act) perform(w, b, dt);
    else if (w.grip && w.grip.b === b && !me.dead) want = buck(w, b, dt);
    else if (!b.awake || me.dead) { b.wander += (roll(w) - 0.5) * dt * 6; const home = Math.hypot(H.x, H.y) > w.R * 0.7; b.ang += home ? clamp(turn(b.ang, Math.atan2(-H.y, -H.x)), -dt, dt) : clamp(b.wander, -1, 1) * dt; want = b.g.pace * 0.5; }
    else {
      b.wait -= dt;
      want = PLANS[b.g.plan].walk(w, b, dt, dh, to);
      if (b.g.heads > 1 && (b.flip -= dt) <= 0 && dh > far(S[S.length - 1], me) + 14) { // the other end takes over
        S.reverse(); for (const p of b.parts) { p.seg = S.length - 1 - p.seg; p.side = -p.side; } const n = S[0]; for (const s of S) s.a += Math.PI; b.ang = n.a; const r0 = S[0].r; S[0].r = Math.max(S[0].r, S[S.length - 1].r); S[S.length - 1].r = r0; b.flip = 5; w.ev.push({ t: 'flip', x: n.x, y: n.y, id: b.id }); return;
      }
      if (b.wait <= 0) { const q = choose(w, b); if (q) begin(w, b, q); else b.wait = 0.2; }
    }
    b.speed += (want - b.speed) * Math.min(1, dt * 5);
    H.x += Math.cos(b.ang) * b.speed * dt; H.y += Math.sin(b.ang) * b.speed * dt; H.a += turn(H.a, b.ang) * Math.min(1, dt * 12);
    const e = Math.hypot(H.x, H.y); if (e > w.R - H.r - 2) { H.x *= (w.R - H.r - 2) / e; H.y *= (w.R - H.r - 2) / e; b.ang += clamp(turn(b.ang, Math.atan2(-H.y, -H.x)), -dt * 2, dt * 2); }
    PLANS[b.g.plan].follow(b, dt);
    if (b.speed > 12) smash(w, H.x, H.y, H.r - 2);
    pose(b, dt);
    push(w, S);
  }
  const push = (w, S) => { const me = w.me; if (!me.dead && !me.dash && !w.tug && !w.grip && !w.mine) for (const s of S) { const q = far(s, me), m = s.r + me.r - 1.5; if (!s.pop && q < m && q > 0.01) { me.x += ((me.x - s.x) / q) * (m - q); me.y += ((me.y - s.y) / q) * (m - q); } } };

  // -------------------------------------------------------------- what you do

  function nearest(w, from, max, wide) {
    let best = null, bd = max;
    for (const b of w.beasts) if (!b.dying && !(b.asleep && w.hooks && from !== w.me)) {
      for (const p of b.parts) if (!p.gone) { const d = Math.hypot(p.x - from.x, p.y - from.y) - p.r; if (d < bd) { bd = d; best = { x: p.x, y: p.y, r: p.r, b, part: p }; } }
      if (wide !== false) for (const s of b.segs) { const d = far(s, from) - s.r + 3; if (d < bd) { bd = d; best = { x: s.x, y: s.y, r: s.r, b }; } }
    }
    for (const q of w.runts) { const d = far(q, from) - q.r; if (d < bd) { bd = d; best = { x: q.x, y: q.y, r: q.r, runt: q }; } }
    if (hook(w).nearest) best = hook(w).nearest(w, from, bd, best) || best;
    return best;
  }
  function damageAt(w, x, y, r, dmg, how) { // everything within a circle, once
    let n = 0;
    for (const b of w.beasts.slice()) if (!b.dying && !(b.asleep && w.hooks)) { const at = touching(b, x, y, r); if (at) { strike(w, b, at, dmg, how, x, y); n++; } }
    for (const q of w.runts.slice()) if (Math.hypot(q.x - x, q.y - y) < r + q.r) { hitRunt(w, q, dmg, x, y); n++; }
    if (hook(w).damage) n += hook(w).damage(w, x, y, r, dmg, how);
    return n;
  }
  function hitRunt(w, q, dmg, x, y) { q.hp -= dmg; q.flash = 0.1; const a = Math.atan2(q.y - y, q.x - x); q.kx += Math.cos(a) * 90; q.ky += Math.sin(a) * 90; if (q.hp <= 0) { w.runts = w.runts.filter((o) => o !== q); w.ev.push({ t: 'squish', x: q.x, y: q.y, hue: q.hue, twist: q.twist, runt: true }); } }

  function act(w, dt) {
    const me = w.me; if (me.drop) { me.drop = false; me.charge = 0; me.holding = false; } me.t += dt; me.cool = Math.max(0, me.cool - dt); me.inv = Math.max(0, me.inv - dt); me.comboT = Math.max(0, me.comboT - dt); if (!me.comboT) me.combo = 0;
    const l = Math.hypot(me.mx, me.my), top = (me.top || 60) * (me.pace || 1) * (me.charge > 0 ? 0.62 : 1); if (l > 0.12) me.a = Math.atan2(me.my, me.mx);
    const boost = { reach: 1, speed: 215, bite: 1, walk: 1 + me.fast }; for (const [, p] of allLimbs(me)) if (LIMBS[p.k].boost) LIMBS[p.k].boost(boost, p);
    if (me.holding && !me.dash && !w.tug && !w.grip) { me.held = (me.held || 0) + dt; if (me.held > 0.16) { if (!me.charge) w.ev.push({ t: 'open', x: me.x, y: me.y }); const was = me.charge; me.charge = Math.min(1, me.charge + dt / 0.6); if (was < 1 && me.charge >= 1) w.ev.push({ t: 'wide', x: me.x, y: me.y }); } }
    else if (!me.holding) { if (me.charge > 0.2) { me.power = me.charge; me.early = 0.2; me.cool = 0; } me.charge = 0; me.held = 0; }
    if (me.lunge) { me.lunge = false; me.early = 0.2; } // a press slightly too early still counts
    if (me.early > 0) {
      me.early -= dt;
      if (me.cool <= 0 && !me.dash && !w.tug && !w.grip && hook(w).lunge && !hook(w).lunge(w)) { me.early = 0; me.lungeA = null; me.power = 0; }
      else if (me.cool <= 0 && !me.dash && !w.tug && !w.grip) {
        me.early = 0;
        let a = me.lungeA === undefined || me.lungeA === null ? me.a : me.lungeA; const t = nearest(w, me, 46); // a little help: if something is roughly that way, go for it
        if (t && me.lungeA == null) { const q = Math.atan2(t.y - me.y, t.x - me.x); if (l < 0.12 || Math.abs(turn(a, q)) < 0.75) a = q; }
        me.lungeA = null; { const q = w.babies.length && w.brood.left > 0 ? aim(w) : null; if (q) a = Math.atan2(q.y - me.y, q.x - me.x); } me.dash = { a, t: 0.17 * boost.reach * (1 + 0.4 * (me.power || 0)), power: me.power || 0, hit: [] }; me.power = 0; me.cool = 0.52; me.inv = Math.max(me.inv, hook(w).safe === undefined ? 0.24 : hook(w).safe); me.a = a; w.ev.push({ t: 'lunge', x: me.x, y: me.y, a });
      }
    }
    if (w.tug) {
      const u = w.tug, o = socketOf(u.b, u.p), out = Math.atan2(me.y - o.y, me.x - o.x), pull = l > 0.12 ? Math.max(0, Math.cos(turn(out, me.a))) : 0; u.t += dt; me.inv = Math.max(me.inv, 0.25);
      const v = 13 + pull * 34 + u.t * 16; me.vx = Math.cos(out) * v + (l > 0.12 ? me.mx * 14 : 0); me.vy = Math.sin(out) * v + (l > 0.12 ? me.my * 14 : 0); u.pull = clamp((far(me, o) - u.far) / (25 + 4 * u.p.size), 0, 1); u.mx = me.x; u.my = me.y; u.a = out;
      if (u.pull >= 1 || u.t > 1.5 || u.b.dying || !w.beasts.includes(u.b)) { w.tug = u.b.tug = null; me.kx = Math.cos(out) * 210; me.ky = Math.sin(out) * 210; me.cool = 0.2; me.inv = Math.max(me.inv, 0.45); if (w.beasts.includes(u.b)) tear(w, u.b, u.p, 'bite'); }
    } else if (w.grip) hang(w, dt, boost.bite);
    else if (me.dash) {
      const v = boost.speed; me.dash.t -= dt; me.vx = Math.cos(me.dash.a) * v; me.vy = Math.sin(me.dash.a) * v; smash(w, me.x, me.y, 5);
      for (const b of w.beasts.slice()) if (!b.dying && me.dash) {
        const at = touching(b, me.x + Math.cos(me.dash.a) * 3, me.y + Math.sin(me.dash.a) * 3, 4.5 + 5 * me.dash.power); if (!at) continue;
        me.combo++; me.comboT = 1.6;
        const power = me.dash.power, a = me.dash.a, x = me.x + Math.cos(a) * 5, y = me.y + Math.sin(a) * 5; me.dash = null; me.cool = 0.36; me.inv = Math.max(me.inv, 0.2);
        me.kx = -Math.cos(a) * 125; me.ky = -Math.sin(a) * 125; me.vx = me.vy = 0; // you bounce off, ready to go again
        feed(me, 0.009 + 0.02 * power); me.snapT = 0.16; me.snapP = power; const hp0 = b.hp;
        strike(w, b, at, me.bite * boost.bite * (1 + 2.4 * power), 'bite', x, y, power);
        if (hook(w).bite) hook(w).bite(w, { b, at, x, y, power, dealt: hp0 - b.hp, what: 'bite' });
        if (me.holding && !w.tug && !b.dying && w.beasts.includes(b) && !(at.part && at.part.gone)) grab(w, b, at);
      }
      if (me.dash) for (const q of w.runts.slice()) if (far(q, me) < q.r + 7) hitRunt(w, q, me.bite, me.x, me.y);
      if (me.dash && hook(w).dash) hook(w).dash(w, me);
      if (me.dash) { const q = w.babies.filter((z) => !z.dead && z.t > 0.6 && far(z, me) < z.r + me.r + 4).sort((a, b) => far(a, me) - far(b, me))[0]; if (q) swallow(w, q); }
      if (me.dash && me.dash.t <= 0) { me.dash = null; if (hook(w).missed) hook(w).missed(w); }
    } else { const k = 1 - Math.exp(-dt * 20); me.vx += ((l > 0.12 ? (me.mx / Math.max(1, l)) * top : 0) - me.vx) * k; me.vy += ((l > 0.12 ? (me.my / Math.max(1, l)) * top : 0) - me.vy) * k; }
    me.x += (me.vx + me.kx) * dt; me.y += (me.vy + me.ky) * dt; me.kx *= Math.exp(-dt * 9); me.ky *= Math.exp(-dt * 9);
    if (Math.abs(me.vx) > 6) me.face = Math.sign(me.vx);
    const d = Math.hypot(me.x, me.y); if (d > w.R - 5) { me.x *= (w.R - 5) / d; me.y *= (w.R - 5) / d; }
    for (const q of w.rocks) { const e = far(q, me), m = q.r + me.r - 0.5; if (e < m && e > 0.01) { me.x = q.x + ((me.x - q.x) / e) * m; me.y = q.y + ((me.y - q.y) / e) * m; } }

    me.pace = boost.walk; me.snapT = Math.max(0, (me.snapT || 0) - dt);
    for (const p of me.grown) if (p.off > 0 && (p.off -= dt) <= 0) w.ev.push({ t: 'regrow', x: me.x, y: me.y, k: p.k });
    { let l = me, gap = me.gap || 5.5; for (const q of me.body) { const d = Math.hypot(l.x - q.x, l.y - q.y), a = Math.atan2(l.y - q.y, l.x - q.x); if (d > gap) { q.x = l.x - Math.cos(a) * gap; q.y = l.y - Math.sin(a) * gap; } q.a = a; l = q; gap = me.gap || 5; } }
    if (me.heads) { me.snap = (me.snap || 0) - dt; if (me.snap <= 0) { const l = me.body[me.body.length - 1] || me, t = nearest(w, l, 15); if (t) { me.snap = 1.05 / me.heads; me.nipA = Math.atan2(t.y - l.y, t.x - l.x); me.nip = 0.2; damageAt(w, l.x + Math.cos(me.nipA) * 9, l.y + Math.sin(me.nipA) * 9, 8, me.bite * 0.55, 'limb'); w.ev.push({ t: 'nip', x: l.x, y: l.y }); } } me.nip = Math.max(0, (me.nip || 0) - dt); }
    for (const [at, p] of allLimbs(me)) { // every limb you wear does what it did on them
      const L = LIMBS[p.k]; p.t += dt; p.wait -= dt * (p.off === undefined ? 1 : 0.62) /* your own growths are slower than what you tore off */; p.swing = Math.max(0, p.swing - dt); if (p.wait <= 0 && L.worn) L.worn(w, me, p, dt, at);
      if (L.armor && p.hp < L.armor) { p.mend = (p.mend || 0) + dt; if (p.mend > 16) { p.mend = 0; p.hp++; } }
    }
  }

  // ----------------------------------------------------------- becoming one of them

  // Wear enough of them at once and it takes over: for a while you ARE a giant,
  // with everything you wore. Then it falls apart and you crawl out, small again.
  const FULL = 5, FORM = 10;
  function become(w) {
    const me = w.me, list = allLimbs(me).map(([, p]) => p), g = { plan: 'crawler', name: 'You', segs: Math.min(9, 5 + me.long), size: 12.5, bulk: 0.3, taper: 0.55, legs: 3, leg: 17, hue: 44, twist: -24, spots: 2, eyes: Math.min(6, 2 + me.marks.filter((q) => q.k === 'eye').length), pace: 60, turn: 5, heads: me.heads ? 2 : 1, growths: me.marks.slice(0, 10).map((q, i) => ({ s: i % 5, u: Math.cos(q.a) * 0.5, v: Math.sin(q.a) * 0.5, k: q.k, z: q.z })), gun: { arms: 3, fan: 0.6, burst: 1, speed: 120 }, parts: [] };
    for (const p of list) for (let n = LIMBS[p.k].spot === 'arm' ? 2 : 1; n > 0; n--) { const c = g.parts.length; sprout(w, g, p.k); if (g.parts.length > c) g.parts[c].size = Math.min(3, p.size + 1); }
    const b = build(w, g, 1, me.x, me.y, []); w.beasts = w.beasts.filter((q) => q !== b); b.mine = true; b.awake = true; b.grown = 0.3; w.grip = null; w.mine = b; me.forms = (me.forms || 0) + 1; me.form = FORM; me.dash = null; me.inv = 1; w.tug = null; for (const q of w.beasts) if (q.tug) { q.tug.p.torn = false; q.tug = null; }
    w.ev.push({ t: 'become', x: me.x, y: me.y, n: list.length });
  }
  function rampage(w, dt) {
    const me = w.me, b = w.mine, S = b.segs, H = S[0], l = Math.hypot(me.mx, me.my); me.form -= dt; me.inv = 0.4; me.t += dt; me.cool = Math.max(0, me.cool - dt); b.t += dt; b.grown = Math.min(1, b.grown + dt / 0.5); b.wait -= dt; for (const s of S) s.flash = 0;
    if (l > 0.12) { me.a = Math.atan2(me.my, me.mx); b.ang += clamp(turn(b.ang, me.a), -dt * 6, dt * 6); }
    if (me.lunge) { me.lunge = false; if (me.cool <= 0) { me.cool = 0.75; b.rush = 0.36; const t = nearest(w, H, 110); if (me.lungeA != null) b.ang = me.lungeA; else if (t && Math.abs(turn(b.ang, Math.atan2(t.y - H.y, t.x - H.x))) < 1.1) b.ang = Math.atan2(t.y - H.y, t.x - H.x); me.lungeA = null; w.ev.push({ t: 'rush', x: H.x, y: H.y }); } }
    if (b.rush > 0) { b.rush -= dt; b.speed = 235; const t = nearest(w, H, H.r + 8); if (t) { b.rush = 0; b.speed = 30; damageAt(w, H.x + Math.cos(b.ang) * 16, H.y + Math.sin(b.ang) * 16, 22, me.bite * 3.4, 'maul'); if (t.b) t.b.dazed = Math.max(t.b.dazed, 1.1); w.ev.push({ t: 'maul', x: t.x, y: t.y, a: b.ang, big: true }); } }
    else { b.speed += ((l > 0.12 ? Math.min(1, l) * 64 : 0) - b.speed) * Math.min(1, dt * 7); if (b.wait <= 0) { const t = nearest(w, H, 34); if (t) { b.wait = 0.46; const a = Math.atan2(t.y - H.y, t.x - H.x); damageAt(w, t.x, t.y, 15, me.bite * 1.5, 'maul'); w.ev.push({ t: 'maul', x: t.x, y: t.y, a }); } } }
    H.x += Math.cos(b.ang) * b.speed * dt; H.y += Math.sin(b.ang) * b.speed * dt; H.a += turn(H.a, b.ang) * Math.min(1, dt * 12); const d = Math.hypot(H.x, H.y); if (d > w.R - H.r) { H.x *= (w.R - H.r) / d; H.y *= (w.R - H.r) / d; }
    rope(b, dt); pose(b, dt); for (const s of S) { smash(w, s.x, s.y, s.r); for (const q of w.runts.slice()) if (far(q, s) < s.r + q.r) hitRunt(w, q, 99, s.x, s.y); } w.shots = w.shots.filter((q) => q.mine || !S.some((s) => Math.hypot(q.x - s.x, q.y - s.y) < s.r + 3));
    me.x = H.x; me.y = H.y; me.vx = Math.cos(b.ang) * b.speed; me.vy = Math.sin(b.ang) * b.speed; me.kx = me.ky = 0;
    if (me.form <= 0) { w.mine = null; me.inv = 1.6; for (const q of me.body) { q.x = me.x; q.y = me.y; } w.ev.push({ t: 'unbecome', x: me.x, y: me.y, segs: S.map((s) => ({ x: s.x, y: s.y, r: s.r })) }); }
  }

  // ------------------------------------------------------------------- one step

  function step(w, dt) {
    const me = w.me; w.t += dt;
    if (!me.dead) { if (w.mine) rampage(w, dt); else { act(w, dt); if (me.wish) { me.wish = false; if (me.flesh >= 1 && !w.tug && !w.babies.length) { me.flesh = 0; become(w); } } } }
    for (const b of w.beasts.slice()) live(w, b, dt);
    if (w.grip) cling(w);

    // little helpers you hatched
    for (const q of w.pals || []) {
      q.t += dt; q.wait -= dt; const t = nearest(w, q, 90), g = t || me, d = far(g, q), a = Math.atan2(g.y - q.y, g.x - q.x); q.a = a;
      if (t ? d > (t.r || 0) + 4 : d > 14) { q.x += Math.cos(a) * 62 * dt; q.y += Math.sin(a) * 62 * dt; }
      if (t && d < t.r + 6 && q.wait <= 0) { q.wait = 0.8; q.bites = (q.bites || 0) + 1; damageAt(w, t.x, t.y, 2, q.dmg || 5, 'limb'); }
    }
    if (w.pals) w.pals = w.pals.filter((q) => { const on = q.t < 14 && (q.bites || 0) < 7; if (!on) w.ev.push({ t: 'poof', x: q.x, y: q.y }); return on; });

    for (const q of w.runts) {
      q.t += dt; q.wait -= dt; q.flash = Math.max(0, q.flash - dt); const d = far(q, me), a = Math.atan2(me.y - q.y, me.x - q.x); q.a = a; const v = q.wait > 0 ? 0 : 36;
      q.x += (Math.cos(a) * v + q.kx) * dt; q.y += (Math.sin(a) * v + q.ky) * dt; q.kx *= Math.exp(-dt * 6); q.ky *= Math.exp(-dt * 6);
      if (d < q.r + me.r && q.wait <= 0 && !me.dead) { if (hurt(w, q, 'runt', w.beasts[0])) { q.wait = 1; q.kx = -Math.cos(a) * 90; q.ky = -Math.sin(a) * 90; } }
    }

    for (const f of tickers) f(w, dt); // whatever plug-ins need to move along every step
    for (const s of w.shots) {
      s.t += dt; if (s.tick) s.tick(w, s, dt); s.x += Math.cos(s.a) * s.v * dt; s.y += Math.sin(s.a) * s.v * dt;
      if (s.t > s.life || Math.hypot(s.x, s.y) > w.R + 20 || w.rocks.some((q) => Math.hypot(q.x - s.x, q.y - s.y) < q.r)) { s.off = true; continue; }
      if (s.mine) { let hit = false; for (const b of w.beasts) if (!b.dying && !hit && !(b.asleep && w.hooks)) { const at = touching(b, s.x, s.y, s.r); if (at) { strike(w, b, at, s.dmg, 'shot', s.x, s.y); hit = true; } } if (!hit) for (const q of w.runts.slice()) if (Math.hypot(q.x - s.x, q.y - s.y) < q.r + s.r) { hitRunt(w, q, s.dmg, s.x, s.y); hit = true; break; } if (!hit && hook(w).damage && hook(w).damage(w, s.x, s.y, s.r, s.dmg, 'shot')) hit = true; if (hit && s.sick && hook(w).sick) hook(w).sick(w, s); if (hit) s.off = true; }
      else if (!me.dead && Math.hypot(s.x - me.x, s.y - me.y) < s.r + me.r - 1.2 && me.inv <= 0) { hurt(w, s, s.quill ? 'spines' : 'spit', w.beasts.find((b) => b.id === s.from) || w.beasts[0]); s.off = true; }
    }
    w.shots = w.shots.filter((s) => !s.off);

    if (w.babies.length) tend(w, dt);
    for (const q of w.growing.slice()) if (w.t > q.at && !w.babies.length && !w.beasts.some((b) => b.dying) && w.beasts.length < 3) {
      w.growing = w.growing.filter((o) => o !== q); const g = firstGenes(w); for (let i = 1; i < q.gen; i++) { change(w, g, any(w, Object.keys(LIMBS).filter((k) => !LIMBS[k].hidden))); for (let n = 0; n < 2; n++) g.growths.push(growth(w, g.segs)); }
      const a = roll(w) * TAU; let x = me.x + Math.cos(a) * 165, y = me.y + Math.sin(a) * 165; const d = Math.hypot(x, y); if (d > w.R - 20) { x *= (w.R - 20) / d; y *= (w.R - 20) / d; }
      const b = build(w, g, q.gen, x, y, [g], null); b.awake = true; b.wait = 2; b.guest = true; w.ev.push({ t: 'guest', x, y, id: b.id, name: b.name, gen: b.gen });
    }

    for (const q of w.drops) {
      q.t += dt; q.left -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= Math.exp(-dt * 5); q.vy *= Math.exp(-dt * 5); q.spin += Math.hypot(q.vx, q.vy) * dt * 0.1;
      const e = Math.hypot(q.x, q.y); if (e > w.R - 6) { q.x *= (w.R - 6) / e; q.y *= (w.R - 6) / e; }
      if (me.dead || q.t < 0.55 || far(q, me) > 10) continue;
      if (q.k === 'fruit') { if (me.hearts < me.most) { me.hearts++; q.left = 0; w.ev.push({ t: 'heal', x: q.x, y: q.y }); } continue; }
      const spots = SPOTS[LIMBS[q.k].spot], full = spots.every((a) => me.worn[a]);
      if (full && q.size <= Math.min(...spots.map((a) => me.worn[a].size)) && !q.want) { q.near = true; continue; } // already wearing one as good
      q.left = 0; wear(w, q);
    }
    w.drops = w.drops.filter((q) => q.left > 0);
  }

  // =============================================================== what there is so far

  const NUM = ['', 'One', 'Two', 'Three', 'Four', 'Five'], many = (word) => (n) => (n < 2 ? word[0] : `${NUM[n]} ${word[1]}`);
  const reach = (p) => 27 + p.size * 6;

  limb('claw', {
    name: 'Claw', hp: 34, spot: 'arm', most: 4, you: 'Swipes at anything close', wind: 0.62, rest: 0.95, sound: 'swipe',
    label: many(['Claw', 'claws']), odds: (r) => ({ v: 1.2 + (r.hurtMost === 'claw' ? 3 : 0), why: r.hurtMost === 'claw' ? 'Claws worked on you.' : '' }),
    pose(b, p, s, act, dt) {
      const n = s.a + p.side * Math.PI / 2; p.sx = s.x + Math.cos(n) * s.r * 0.75; p.sy = s.y + Math.sin(n) * s.r * 0.75;
      const wide = 15 + p.size * 5; let a = s.a + p.side * (0.75 + Math.sin(p.phase) * 0.12), d = wide;
      if (act && act.stage === 'wind') { const k = clamp(act.t / act.wind, 0, 1); a = act.zone.a + p.side * (1.2 + k * 0.5); d = wide * (1 + k * 0.25); }
      else if (act && act.stage === 'hit') { const k = clamp(act.t / 0.14, 0, 1); a = act.zone.a + p.side * (1.6 - k * 2.6); d = reach(p); }
      else if (act) { a = act.zone.a - p.side * 0.9; d = reach(p) * 0.92; }
      ease(p, p.sx + Math.cos(a) * d, p.sy + Math.sin(a) * d, act && act.stage === 'hit' ? 1 : 1 - Math.exp(-dt * 12) || 1); p.r = 5.5 + p.size * 1.7;
    },
    want: (w, b, p, i) => (Math.hypot(p.sx - i.me.x, p.sy - i.me.y) < reach(p) + 9 ? 4 : 0),
    begin(w, b, p, act) { act.zone = { shape: 'wedge', x: p.sx, y: p.sy, a: Math.atan2(w.me.y - p.sy, w.me.x - p.sx), w: 1.75, r: reach(p) + 3 }; },
    hit(w, b, p, act) { if (inZone(act.zone, w.me)) hurt(w, act.zone, 'claw', b); return act.t > 0.14; },
    worn(w, me, p) { const t = nearest(w, me, 13 + p.size * 3); if (!t) return; p.wait = 0.72; p.swing = 0.2; p.a = Math.atan2(t.y - me.y, t.x - me.x); w.ev.push({ t: 'swipe', x: me.x, y: me.y, a: p.a, r: 15 + p.size * 4 }); damageAt(w, me.x + Math.cos(p.a) * 11, me.y + Math.sin(p.a) * 11, 9 + p.size * 2, 3 + p.size * 2, 'limb'); },
  });

  limb('spit', {
    name: 'Mouth', hp: 26, spot: 'arm', most: 3, you: 'Shoots by itself', wind: 0.55, rest: 0.45,
    label: many(['Mouth', 'mouths']), odds: (r) => ({ v: 1 + 4 * r.away, why: r.away > 0.35 ? 'You kept your distance.' : '' }),
    socket: (o, g, same) => (same.some((p) => !p.side) ? sideSocket(o, g, [2, 3, 1, g.segs - 1]) : { seg: 0, side: 0 }),
    pose(b, p, s) { const a = p.side ? s.a + p.side * 1.2 : s.a, d = p.side ? s.r * 1.02 : s.r * 0.72; p.x = p.sx = s.x + Math.cos(a) * d; p.y = p.sy = s.y + Math.sin(a) * d; p.r = 4.5 + p.size * 1.3; },
    want: (w, b, p, i) => (i.dh > 24 && i.dh < 140 && i.air < 9 ? (p.side ? 1.6 : 2.4) : 0),
    begin() {},
    during(w, b, p, act, dt) { const H = b.segs[0]; if (!p.side) b.ang += clamp(turn(b.ang, Math.atan2(w.me.y - H.y, w.me.x - H.x)), -dt * 2.4, dt * 2.4); },
    hit(w, b, p, act) {
      act.shots = act.shots || 0; if (act.t >= act.shots * 0.24 && act.shots < b.g.gun.burst) { act.shots++; volley(w, b, p); if (b.rage && act.shots === 1) { const q = b.parts.find((x) => x.k === 'spit' && x !== p && !x.gone); if (q) volley(w, b, q); } } return act.shots >= b.g.gun.burst;
    },
    worn(w, me, p) { const t = nearest(w, me, 88); if (!t) return; p.wait = 0.95 / (0.8 + 0.2 * p.size); p.swing = 0.12; const n = Math.min(3, Math.ceil(p.gun.arms / 3)), a = Math.atan2(t.y - me.y, t.x - me.x); for (let i = 0; i < n; i++) fire(w, me.x, me.y, a + (n === 1 ? 0 : (i / (n - 1) - 0.5) * 0.3), 135, p.hue, true, 1.6 + p.size * 0.6, 2, 0.9); w.ev.push({ t: 'shoot', x: me.x, y: me.y }); },
  });

  limb('tail', {
    name: 'Tail', hp: 32, spot: 'back', most: 3, you: 'Sweeps everything around you', wind: 0.68, rest: 0.75, sound: 'tail',
    label: many(['Tail', 'tails']), odds: (r) => ({ v: 1 + 6 * r.behind, why: r.behind > 0.3 ? 'You kept getting behind it.' : '' }),
    socket: (o, g, same) => ({ seg: g.segs - 1, side: [0, 1, -1][same.length] || 0 }),
    pose(b, p, s, act, dt) {
      p.sx = s.x - Math.cos(s.a) * s.r * 0.6; p.sy = s.y - Math.sin(s.a) * s.r * 0.6; let a = s.a + Math.PI + p.side * 0.75 + Math.sin(p.phase * 0.9) * 0.35, d = 21 + p.size * 6; const swing = b.act && b.act.k === 'tail' ? b.act : null; // they all swing together
      if (swing && swing.stage === 'wind') a = s.a + Math.PI + p.side * 0.75 + clamp(swing.t / swing.wind, 0, 1) * 0.9;
      if (swing && swing.stage === 'hit') { a = s.a + Math.PI + p.side * 0.75 + 0.9 - (swing.t / 0.42) * (TAU + 0.9); d = swing.zone.r * 0.86; }
      ease(p, p.sx + Math.cos(a) * d, p.sy + Math.sin(a) * d, swing && swing.stage === 'hit' ? 1 : 1 - Math.exp(-dt * 9) || 1); p.r = 5 + p.size * 1.6;
    },
    want: (w, b, p, i) => (far(b.segs[p.seg], i.me) < 46 ? 4 : 0),
    begin(w, b, p, act) { const s = b.segs[p.seg]; act.zone = { shape: 'ring', x: s.x, y: s.y, r: 30 + 6 * p.size }; },
    hit(w, b, p, act) { const k = act.t / 0.42, s = b.segs[p.seg]; if (k > 0.12 && inZone(act.zone, w.me)) hurt(w, s, 'tail', b); smash(w, act.zone.x, act.zone.y, act.zone.r - 4); return k >= 1; },
    worn(w, me, p) { if (!nearest(w, me, 14 + p.size * 3) && !w.shots.some((s) => !s.mine && Math.hypot(s.x - me.x, s.y - me.y) < 17)) return; p.wait = 1.35; p.swing = 0.28; const r = 18 + p.size * 3; w.ev.push({ t: 'sweep', x: me.x, y: me.y, r }); damageAt(w, me.x, me.y, r - 4, 4 + p.size * 2, 'limb'); w.shots = w.shots.filter((s) => s.mine || Math.hypot(s.x - me.x, s.y - me.y) > r + 3); },
  });

  limb('horn', {
    name: 'Horn', hp: 34, spot: 'head', most: 1, you: 'Longer, harder lunges', move: 'charge',
    label: () => 'Horn', odds: (r) => ({ v: 0.8 + 4 * r.away, why: r.away > 0.35 ? 'You kept running.' : '' }),
    socket: () => ({ seg: 0, side: 0 }),
    pose(b, p, s) { p.x = s.x + Math.cos(s.a) * (s.r + 3 + p.size * 2); p.y = s.y + Math.sin(s.a) * (s.r + 3 + p.size * 2); p.sx = s.x; p.sy = s.y; p.r = 5 + p.size; },
    want: (w, b, p, i) => (i.dh > 44 && i.dh < 150 ? 3.6 : 0),
    boost(q, p) { q.reach *= 1.15 + 0.1 * p.size; q.speed = Math.max(q.speed, 235); q.bite *= 1.35 + 0.2 * p.size; },
  });

  limb('shell', { name: 'Shell', hp: 46, spot: 'top', most: 4, covers: true, armor: 3, you: 'Takes three hits for you', socket: (o, g) => topSocket(o, g, true), odds: (r) => ({ v: 1.2 + 4 * r.body, why: r.body > 0.4 ? 'You kept biting its back.' : '' }) });

  limb('spines', {
    name: 'Spines', hp: 28, spot: 'top', most: 3, covers: true, you: 'Fires quills when crowded', wind: 0.6, rest: 0.7, sound: 'spines',
    odds: (r) => ({ v: 1 + 4 * r.close, why: r.close > 0.4 ? 'You kept hugging it.' : '' }),
    want: (w, b, p, i) => (far(b.segs[p.seg], i.me) < b.segs[p.seg].r + 24 ? 3 : 0),
    begin(w, b, p, act) { act.zones = b.parts.filter((q) => q.k === 'spines' && !q.gone).map((q) => ({ shape: 'ring', x: b.segs[q.seg].x, y: b.segs[q.seg].y, r: b.segs[q.seg].r + 13 + 3 * q.size })); },
    strike(w, b, p, act) { for (const z of act.zones) { if (inZone(z, w.me)) hurt(w, z, 'spines', b); for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + b.t, s = fire(w, z.x + Math.cos(a) * z.r * 0.7, z.y + Math.sin(a) * z.r * 0.7, a, 62, 44, false, 1, 2, 1.1); s.from = b.id; s.quill = true; } } },
    hit: (w, b, p, act) => act.t > 0.12,
    worn(w, me, p) { if (!nearest(w, me, 26)) return; p.wait = 1.7; p.swing = 0.15; const n = 7 + p.size * 2; for (let i = 0; i < n; i++) fire(w, me.x, me.y, (i / n) * TAU + me.t, 120, 44, true, 1.4 + p.size * 0.7, 1.8, 0.4).quill = true; w.ev.push({ t: 'quills', x: me.x, y: me.y }); },
  });

  limb('sac', {
    name: 'Egg sac', hp: 24, spot: 'top', most: 1, covers: true, you: 'Hatches little helpers', wind: 0.7, rest: 0.6,
    label: () => 'Egg sac', odds: (r, n) => ({ v: n ? 0.2 : 0.7 + (r.time > 75 ? 2 : 0), why: r.time > 75 ? 'You took your time.' : '' }),
    want: (w) => (w.runts.length < 3 ? 1.6 : 0), begin() {},
    strike(w, b, p) { for (let i = 0; i < 2; i++) { const a = roll(w) * TAU; w.runts.push({ id: ++w.ids, x: p.x, y: p.y, kx: Math.cos(a) * 90, ky: Math.sin(a) * 90, hp: 9, hue: b.g.hue, twist: b.g.twist, a, t: 0, wait: 0.8, r: 4.5, flash: 0 }); } w.ev.push({ t: 'birth', x: p.x, y: p.y }); },
    hit: () => true,
    worn(w, me, p) { if (!w.beasts.some((b) => b.awake && !b.dying) || (w.pals || []).length >= 1 + p.size) return; p.wait = 4.2; (w.pals = w.pals || []).push({ x: me.x, y: me.y, t: 0, hue: p.hue, twist: p.twist, wait: 0.5, a: 0, wob: roll(w) * TAU }); w.ev.push({ t: 'pal', x: me.x, y: me.y }); },
  });

  // Things a body can do without any limb.
  move('bite', {
    wind: 0.55, rest: 0.7, sound: 'swipe',
    begin(w, b, p, act) { const H = b.segs[0]; act.zone = { shape: 'wedge', x: H.x, y: H.y, a: Math.atan2(w.me.y - H.y, w.me.x - H.x), w: 1.35, r: H.r + 21 }; },
    hit(w, b, p, act, dt) { const H = b.segs[0]; H.x += Math.cos(act.zone.a) * dt * 90; H.y += Math.sin(act.zone.a) * dt * 90; if (inZone(act.zone, w.me)) hurt(w, act.zone, 'bite', b); return act.t > 0.14; },
  });
  move('charge', {
    wind: 0.85, rest: 0.9, warn: 'roar', sound: 'charge',
    begin(w, b, p, act) { const H = b.segs[0]; act.zone = { shape: 'lane', x: H.x, y: H.y, a: Math.atan2(w.me.y - H.y, w.me.x - H.x), l: 145, w: H.r * 1.9 }; },
    during(w, b, p, act, dt) { const H = b.segs[0], a = act.zone.a; b.ang += clamp(turn(b.ang, a), -dt * 5, dt * 5); H.x -= Math.cos(a) * dt * 9; H.y -= Math.sin(a) * dt * 9; },
    hit(w, b, p, act, dt) {
      const H = b.segs[0], a = act.zone.a, v = 190 + 6 * b.gen; H.x += Math.cos(a) * v * dt; H.y += Math.sin(a) * v * dt; b.ang = a; smash(w, H.x, H.y, H.r + 3); if (far(w.me, H) < H.r + 5) hurt(w, H, 'charge', b);
      const rock = w.rocks.find((q) => far(q, H) < q.r + H.r - 2), d = Math.hypot(H.x, H.y), edge = d > w.R - H.r - 4;
      if (rock || edge) { b.act = null; b.dazed = rock ? 2.4 : 1.6; b.wait = 0.5; w.ev.push({ t: 'crash', x: H.x, y: H.y, rock: !!rock }); if (edge) { H.x *= (w.R - H.r - 6) / d; H.y *= (w.R - H.r - 6) / d; } return true; }
      return act.t > 145 / v;
    },
  });

  move('slam', { // throws itself down on that side
    wind: 0.68, rest: 1.15, warn: 'growl', sound: 'slam',
    begin(w, b, p, act) { const q = w.grip, s = b.segs[q ? q.seg : 0]; act.seg = q ? q.seg : 0; act.zone = { shape: 'ring', x: s.x, y: s.y, r: s.r + 15 }; },
    during(w, b, p, act, dt) { const s = b.segs[act.seg]; act.zone.x = s.x; act.zone.y = s.y; s.lift = Math.sin(Math.min(1, act.t / act.wind) * Math.PI * 0.86) * 9; },
    hit(w, b, p, act) { const s = b.segs[act.seg]; if (!act.done) { act.done = true; s.lift = 0; smash(w, s.x, s.y, s.r + 12); if ((w.grip && w.grip.b === b) || inZone(act.zone, w.me, 0)) hurt(w, s, 'slam', b); else oops(w, b, 'slam', s.x, s.y, 0.035, 0.9); } return act.t > 0.12; },
  });
  move('scrape', { // runs you into a rock
    wind: 0.72, rest: 0.8, warn: 'roar', sound: 'charge',
    begin(w, b, p, act) { const q = w.grip, i = q ? q.seg : 0, s = b.segs[i], o = rockBy(w, s); act.seg = i; act.rock = o; if (!o) { act.zone = { shape: 'none' }; act.t = act.wind; return; } act.zone = { shape: 'lane', x: s.x, y: s.y, a: Math.atan2(o.y - s.y, o.x - s.x), l: far(o, s), w: s.r * 2 + 6 }; },
    during(w, b, p, act, dt) { const s = b.segs[act.seg], o = act.rock; if (!o) return; const z = act.zone; z.x = s.x; z.y = s.y; z.a = Math.atan2(o.y - s.y, o.x - s.x); z.l = far(o, s); for (const q of b.segs) { q.x -= Math.cos(z.a) * dt * 10; q.y -= Math.sin(z.a) * dt * 10; } },
    hit(w, b, p, act, dt) {
      const s = b.segs[act.seg], o = act.rock; if (!o) return true; const v = 245, a = Math.atan2(o.y - s.y, o.x - s.x); for (const q of b.segs) { q.x += Math.cos(a) * v * dt; q.y += Math.sin(a) * v * dt; } smash(w, s.x, s.y, s.r + 2);
      if (far(s, o) < s.r + o.r) { if (w.grip && w.grip.b === b) hurt(w, o, 'scrape', b); else oops(w, b, 'scrape', o.x, o.y, 0.07, 2.2); w.ev.push({ t: 'crash', x: o.x, y: o.y, rock: true, quiet: true }); return true; }
      return act.t > 0.7;
    },
  });
  move('selfbite', { // bends round and bites where you were
    wind: 0.74, rest: 1, warn: 'growl', sound: 'swipe',
    begin(w, b, p, act) { const q = w.grip; act.seg = q ? q.seg : b.segs.length - 1; const s = b.segs[act.seg]; act.zone = { shape: 'ring', x: w.me.x, y: w.me.y, r: 13 }; act.s = s; },
    during(w, b, p, act, dt) { const s = b.segs[act.seg], H = b.segs[0], q = w.grip, x = q && q.b === b ? w.me.x : act.zone.x, y = q && q.b === b ? w.me.y : act.zone.y, d = Math.hypot(x - H.x, y - H.y) || 1, near = H.r + 7, k = Math.min(1, dt * (3 + 7 * (act.t / act.wind))); act.zone.x = x; act.zone.y = y; if (d > near) { H.x += (x - H.x) * k * ((d - near) / d); H.y += (y - H.y) * k * ((d - near) / d); } b.ang = Math.atan2(y - H.y, x - H.x); H.a += turn(H.a, b.ang) * Math.min(1, dt * 14); },
    hit(w, b, p, act, dt) { const H = b.segs[0], z = act.zone; if (!act.done) { act.done = true; H.x += (z.x - H.x) * 0.55; H.y += (z.y - H.y) * 0.55; if (w.grip && w.grip.b === b) hurt(w, H, 'bite', b); else { const s = b.segs[act.seg]; (s.holes = s.holes || []).push({ a: Math.atan2(z.y - s.y, z.x - s.x) - s.a, d: 0.62, z: 0.46 }); if (s.holes.length > 6) s.holes.shift(); oops(w, b, 'selfbite', z.x, z.y, 0.08, 1.4); } } return act.t > 0.16; },
  });

  plan('crawler', { odds: 1, moves: (w, b, i) => [[i.dh < b.segs[0].r + 20 && i.front ? 3 : 0, 'bite', null], [i.dh > 72 && i.dh < 150 && i.front ? 1 : 0, 'charge', null]] });

  return { R, ROOM, aim, digest, change, allLimbs, grownList, LIMBS, MOVES, PLANS, ZONES, LIGHT, SPOTS, tickers, limb, move, plan, sideSocket, topSocket, freeSide, freeTop, many, ease, reach, rope, crawl, firstGenes, sprout, brood, build, pose, newWorld, step, wear, drop, wornList, nearest, touching, strike, damageAt, fire, volley, smash, inZone, roll, any, int, turn, clamp, far, clone, hurt, become, grab, letgo, oops, feed, hitRunt, wedge: inWedge, SHAKE: { rockBy }, FULL, FORM };
});

}).call(self, self.DMath.mixed(self.Math));

// ---- speck.js
(function (Math) {
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make(require('./brood.js'));
  else root.Speck = make(root.Brood);
})(typeof self === 'undefined' ? this : self, function (B) {
  'use strict';
  const TAU = Math.PI * 2, { roll, any, int, clamp, turn, far } = B;
  const LANDS = ['woods', 'bones', 'meat', 'nursery', 'fever', 'sleeper'], MOST = 10;

  // ------------------------------------------------------------- the registries
  const ORGANS = {}, KINDS = {}, LAWS = {};
  const organ = (k, def) => { ORGANS[k] = Object.assign({ k, name: k, tier: 1, does: '', fire() {} }, def); };
  const kind = (k, def) => { KINDS[k] = Object.assign({ k, name: k, organ: null, r: [4, 5], herd: [1, 2], lands: null, speed: 40, sees: 50, hp: 12, mind: null, draw: null }, def); };
  const law = (k, def) => { LAWS[k] = Object.assign({ k }, def); };

  // ------------------------------------------------------------------ the chain
  // P is one pulse on its way down: mult and the rest are what earlier organs did to it.

  const seat = (w, i) => w.me.body[i] || w.me;
  function pulse(w, o) {
    const me = w.me; if (!me.spine.length || w.pulses.length > 5) return;
    w.pulses.push(Object.assign({ i: -1, t: 0, mix: new Set(me.spine.filter((s) => ORGANS[s.k] && !ORGANS[s.k].plain).map((s) => s.k)).size, mult: 1, share: 1, again: 0, poison: 0, dir: 1, turns: 0, bends: 0, next: null, top: 0, loud: null, loops: 0, steps: 0, total: 0, last: null, forget: !!(w.boss && w.boss.trait === 'forget' && !w.boss.asleep), since: w.t - (me.bitAt === undefined ? -9 : me.bitAt) }, o)); me.bitAt = w.t; if (api.begin) api.begin(w, w.pulses[w.pulses.length - 1]);
  }
  function run(w, dt) {
    const me = w.me, rate = 11 + me.spine.length * 1.5;
    for (const P of w.pulses) {
      P.t -= dt; while (P.t <= 0 && !P.done) {
        P.t += 1 / rate; P.i += P.dir; if (P.i < 0 && P.turns > 0) { P.turns--; P.dir = 1; P.i = 0; } if (P.i < (P.from || 0) && P.turns > 0) { P.turns--; P.dir = 1; P.i = P.from || 0; } if (P.i < (P.from || 0) || P.i > (P.to === undefined ? 99 : P.to) || P.i >= me.spine.length || P.steps > 60) { P.done = true; finish(w, P); break; }
        const s = me.spine[P.i], O = ORGANS[s.k], n = 1 + (O.plain ? 0 : P.again), q = seat(w, P.i); if (n > 1) P.again = 0; if (!O) continue; const g = touch(w, P, O), was = P.total; P.mult *= g;
        for (let k = 0; k < n && !P.done; k++) { P.steps++; s.swing = 0.22; s.n = (s.n || 0) + 1; w.ev.push({ t: 'fire', i: P.i, k: s.k, x: q.x, y: q.y, step: P.steps, size: s.size, again: k }); O.fire(w, s, P, q); }
        P.mult /= g; if (P.from && P.i < P.from - 1) P.i = P.from - 1; if (!O.plain) { P.last = s; if (P.total - was > P.top) { P.top = P.total - was; P.loud = s; } }
      }
    }
    w.pulses = w.pulses.filter((P) => !P.done);
  }
  function touch(w, P, O) { let g = 1; if (O.plain) return g; if (P.next) { g = P.next.m; if (--P.next.left <= 0) P.next = null; } const l = w.me.spine; for (const o of [l[P.i - 1], l[P.i + 1]]) if (o && ORGANS[o.k] && ORGANS[o.k].beside) g *= ORGANS[o.k].beside(w, o, P); return g; }
  // One bite lasts from teeth in to teeth out. Its number only counts if you let go in time.
  function tally(w, v) { const q = w.sum; q.n += v; q.t = 0; }
  function bank(w, dt) { const q = w.sum, me = w.me; q.t += dt; if (q.n < 1 || w.grip || w.tug || q.t < 0.75) return; const n = Math.round(q.n); q.n = 0; { const b = w.boss; if (b && b.trait === 'sour' && !b.asleep && !b.dying && me.best > 40 && n < me.best * 0.25) { b.hp = Math.min(b.maxHp, b.hp + b.maxHp * 0.012); w.ev.push({ t: 'fed', x: b.segs[0].x, y: b.segs[0].y }); } } if (n > me.best) { me.best = n; me.bestAt = me.spine.map((s) => ({ k: s.k, size: s.size })); w.ev.push({ t: 'record', n, x: me.x, y: me.y }); } w.ev.push({ t: 'bank', n, x: me.x, y: me.y }); }
  function finish(w, P) { w.ev.push({ t: 'chain', steps: P.steps, x: P.x, y: P.y, what: P.what }); }
  const gave = (w, P, q, v) => { P.total += v; if (P.what !== 'eat') w.ev.push({ t: 'num', i: P.i, v, x: q.x, y: q.y, step: P.steps }); return v; };
  const more = (w, P, q, m) => { P.plus = (P.plus || 0) + m; w.ev.push({ t: 'num', i: P.i, m: 1 + P.plus, x: q.x, y: q.y, step: P.steps }); };
  const times = (w, P, q, m) => { P.mult *= m; w.ev.push({ t: 'num', i: P.i, m, x: q.x, y: q.y, step: P.steps }); };
  const worth = (P, v) => v * (1 + 0.3 * Math.max(0, (P.mix || 1) - 1)) /* every different weapon helps all the others */ * P.mult * (1 + (P.plus || 0)) * P.share * (P.forget && P.i > 4 ? 0.5 : 1);
  // --------------------------------------------------------------------- the kit
  // A weapon and the helpers in front of it are one skill (helpers marked `after` stand behind
  // their weapon). The first three have a key; the rest only fires with the whole body.
  const COOL = { claw: 1.4, spit: 2.2, spines: 3.4, tail: 3, tentacle: 3.2, bladder: 5, lung: 8, eye: 6, sac: 7 }, SKILL = 5, BURST = 9, BREATH = 3;
  const armed = (s) => { const O = ORGANS[s.k]; return !!O && !O.plain && !O.after && !O.quiet; };
  function kitOf(me) {
    const l = me.spine, out = []; let from = 0; for (let i = 0; i < l.length; i++) { if (!armed(l[i])) continue; let to = i; while (l[to + 1] && ORGANS[l[to + 1].k] && ORGANS[l[to + 1].k].after) to++; const s = l[i], O = ORGANS[s.k], same = out.find((q) => q.k === s.k); if (same) { same.more.push({ i, from, to }); from = to + 1; i = to; continue; } /* the same organ twice is one key: the second swings along */ if (out.length > 2) { from = to + 1; i = to; continue; } if (!s.id) s.id = me.oid = Math.max(me.oid || 0, ...l.map((o) => o.id || 0)) + 1; out.push({ i, k: s.k, size: s.size, from, to, at: s, id: s.id, more: [], cool: (O.cool || COOL[s.k] || 3) * (1 + 0.12 * (to - from)) * l.slice(from, to + 1).reduce((a, h) => a * ((ORGANS[h.k] || {}).slow || 1), 1) }); from = to + 1; i = to; } return out;
  }
  const busy = (w) => w.me.dead || w.pull || w.tug || w.mine;
  function cast(w, n, aim = null) { // one key: helpers, then their weapon
    const me = w.me, q = (me.kit = kitOf(me))[n]; if (!q || busy(w)) return false; if (me.cd[q.id] > 0) { w.ev.push({ t: 'dry', n, left: me.cd[q.id] }); return false; }
    me.cd[q.id] = q.cool; me.cds = me.cds || {}; me.cds[q.id] = q.cool; me.casts = (me.casts || 0) + 1; const a = aim ? aim.a : me.a; if (aim) me.a = aim.a; pulse(w, { what: 'skill', slot: n, i: q.from - 1, from: q.from, to: q.to, aim, x: me.x + Math.cos(a) * 14, y: me.y + Math.sin(a) * 14, b: w.grip ? w.grip.b : null, share: SKILL }); q.more.forEach((m, j) => pulse(w, { what: 'skill', along: true, slot: n, i: m.from - 1, from: m.from, to: m.to, aim, t: 0.13 * (j + 1), x: me.x + Math.cos(a) * 14, y: me.y + Math.sin(a) * 14, b: w.grip ? w.grip.b : null, share: SKILL * 0.8 })); w.ev.push({ t: 'cast', n, k: q.k, i: q.i, x: me.x, y: me.y, a }); return true;
  }
  function burst(w, aim = null) { // everything you are, head to tail, once
    const me = w.me; if (busy(w) || !me.spine.length) return false; if (me.fury < 1) { w.ev.push({ t: 'dry', n: 3, left: 1 - me.fury }); return false; } me.fury = 0; const a = aim ? aim.a : me.a; if (aim) me.a = aim.a;
    pulse(w, { what: 'burst', aim, x: me.x + Math.cos(a) * 14, y: me.y + Math.sin(a) * 14, b: w.grip ? w.grip.b : null, share: BURST }); w.ev.push({ t: 'burst', x: me.x, y: me.y, a, n: me.spine.length }); return true;
  }
  function slip(w, a) { // out of the way, and nothing can touch you while you're going
    const me = w.me; if (me.dead || w.pull || w.tug) return false; if (w.grip) { me.holding = false; return true; } if (me.slipT > 0) { w.ev.push({ t: 'dry', n: 4, left: me.slipT }); return false; } if (a === undefined || a === null) a = Math.hypot(me.mx, me.my) > 0.12 ? Math.atan2(me.my, me.mx) : me.a + Math.PI;
    me.slipT = SLIP; me.dash = null; me.charge = 0; me.holding = false; me.inv = Math.max(me.inv, 0.3); me.kx = Math.cos(a) * 300; me.ky = Math.sin(a) * 300; w.ev.push({ t: 'slip', x: me.x, y: me.y, a }); return true;
  }
  const SLIP = 1.3;
  function reload(w, secs, fury) { const me = w.me; for (const k in me.cd) me.cd[k] -= secs; me.fury = Math.min(1, me.fury + fury); }
  function kitStep(w, dt) {
    const me = w.me; me.slipT = Math.max(0, (me.slipT || 0) - dt); if (!w.grip && !me.dash) me.breath = Math.min(BREATH, me.breath + dt / 1.1); if (me.gasp > 0) me.gasp -= dt;
    for (const k in me.cd) if ((me.cd[k] -= dt) <= 0) { delete me.cd[k]; const n = (me.kit || []).findIndex((q) => String(q.id) === k); if (n >= 0) w.ev.push({ t: 'ready', n, k: me.kit[n].k }); }
    const key = me.spine.map((s) => s.k + s.size).join(); if (key !== me.kitKey || !me.kit) { me.kitKey = key; const old = (me.kit || []).map((q) => q.id); me.kit = kitOf(me); me.kit.forEach((q, n) => { if (!old.includes(q.id)) w.ev.push({ t: 'key', n, k: q.k, x: me.x, y: me.y }); }); }
    const full = me.fury >= 1; if (full && !me.furious) w.ev.push({ t: 'full', x: me.x, y: me.y }); me.furious = full;
  }
  // A giant that has just attacked is out of breath: that is when you hit it.
  const open = (b) => b.dazed > 0 || b.gape > 0 || !!(b.act && b.act.stage === 'rest');

  // Hits everything alive around a point. A sleeping giant only minds your teeth.
  function hit(w, P, x, y, r, v) {
    let n = 0; for (const b of w.beasts.slice()) if (!b.dying && !b.mine && !(b.asleep && P.b !== b)) { const at = B.touching(b, x, y, r); if (at) { hurtBeast(w, b, at, v, x, y); if (P.poison) b.sick = (b.sick || 0) + v * P.poison; n++; } }
    for (const q of w.food.slice()) if (!q.dead && far(q, { x, y }) < r + q.r) { harm(w, q, v, x, y, P.what || 'slime'); n++; }
    return n;
  }
  function hurtBeast(w, b, at, v, x, y) { b.fed = 0; B.strike(w, b, at, v, 'organ', x, y); }
  function harm(w, q, v, x, y, how = 'skill', shot = null) { const K = KINDS[q.kind]; if (K && K.on) { const r = K.on('hurt', w, q, { v, x, y, how, shot }); if (r === false) return false; if (typeof r === 'number') v = r; } q.hp -= v; q.flash = 0.1; const a = Math.atan2(q.y - y, q.x - x); q.kx = (q.kx || 0) + Math.cos(a) * 60; q.ky = (q.ky || 0) + Math.sin(a) * 60; if (q.hp > 0) return; q.dead = true; w.ev.push({ t: 'splat', x: q.x, y: q.y, r: q.r, hue: q.hue, twist: q.twist }); if (q.k) loot(w, q.k, q.size || 1, q.x, q.y, a, 40); crumbs(w, q.x, q.y, q.k ? 2 : 0); }
  const target = (w, from, max) => { // the closest thing worth hitting
    let best = null, bd = max; for (const b of w.beasts) if (!b.dying && !b.mine && !b.asleep) { for (const p of b.parts) if (!p.gone && !p.torn) { const d = Math.hypot(p.x - from.x, p.y - from.y) - p.r; if (d < bd) { bd = d; best = { x: p.x, y: p.y, r: p.r, b }; } } for (const s of b.segs) { const d = far(s, from) - s.r + 3; if (d < bd) { bd = d; best = { x: s.x, y: s.y, r: s.r, b }; } } }
    if (!best) for (const q of w.food) if (!q.dead && q.angry) { const d = far(q, from) - q.r; if (d < bd) { bd = d; best = { x: q.x, y: q.y, r: q.r, food: q }; } }
    if (!best) for (const q of w.runts) { const d = far(q, from) - q.r; if (d < bd) { bd = d; best = { x: q.x, y: q.y, r: q.r }; } }
    return best;
  };

  // --------------------------------------------------------------- your body

  const ALIAS = { stilt: 'skitter', leg: 'skitter', face: 'spit', head: 'spit', jaw: 'claw', hand: 'claw', wings: 'skitter' }, known = (k) => (ORGANS[k] ? k : ORGANS[ALIAS[k]] ? ALIAS[k] : 'claw'); // a body part nobody made an organ of yet
  function grow(w, k, size = 1, quiet) {
    k = known(k);
    const me = w.me, s = me.spine; if (!quiet && s.slice().some((o) => ORGANS[o.k] && ORGANS[o.k].takes && ORGANS[o.k].takes(w, o, k, size))) return; s.push({ k, size, n: 0, swing: 0, t: 0, wob: roll(w) * TAU }); if (!quiet) w.ev.push({ t: 'grew', k, size, i: s.length - 1, x: me.x, y: me.y });
    for (let again = true; again;) { // three alike become one bigger
      again = false; for (const z of [1, 2]) for (const q of s) { const l = s.filter((o) => o.k === q.k && o.size === z); const need = z === 1 ? 3 : 2; if (q.size === z && l.length >= need) { l[0].size = z + 1; l[0].n = Math.max(...l.map((o) => o.n || 0)); for (const o of l.slice(1, need)) s.splice(s.indexOf(o), 1); w.ev.push({ t: 'fuse', k: q.k, size: z + 1, i: s.indexOf(l[0]), x: me.x, y: me.y }); again = true; break; } }
    }
    if (s.length > me.slots) { const o = s.splice(me.slots - 1, 1)[0], q = seat(w, me.slots - 1); loot(w, o.k, o.size, q.x, q.y, roll(w) * TAU, 50, o.n); w.ev.push({ t: 'spat', k: o.k, x: q.x, y: q.y }); }
    fitBody(w);
  }
  function fitBody(w) { const me = w.me; while (me.body.length < me.spine.length) { const l = me.body[me.body.length - 1] || me; me.body.push({ x: l.x, y: l.y, a: l.a || 0 }); } me.body.length = me.spine.length; }
  function swap(w, i, j) { const s = w.me.spine; if (!s[i] || !s[j] || i === j) return; [s[i], s[j]] = [s[j], s[i]]; w.ev.push({ t: 'swap', i, j, x: w.me.x, y: w.me.y }); }
  function shed(w, i) { const me = w.me, o = me.spine[i]; if (!o) return; const q = seat(w, i); me.spine.splice(i, 1); loot(w, o.k, o.size, q.x, q.y, roll(w) * TAU, 60, o.n); fitBody(w); w.ev.push({ t: 'spat', k: o.k, x: q.x, y: q.y }); }
  function loot(w, k, size, x, y, a, v, n = 0) { k = known(k); w.loot.push({ id: ++w.ids, k, size, n, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, left: 22, spin: roll(w) * TAU }); }
  function crumbs(w, x, y, n) { for (let i = 0; i < n; i++) { const a = roll(w) * TAU, q = crumb(w, x, y); q.kx = Math.cos(a) * 70; q.ky = Math.sin(a) * 70; q.free = 0.25; } }
  function crumb(w, x, y) { const q = { id: ++w.ids, kind: 'crumb', x, y, a: roll(w) * TAU, v: 0, r: 1.5 + roll(w) * 1.2, hue: any(w, [348, 20, 48, 96, 190, 280]), twist: 60, hp: 1, t: 0, wob: roll(w) * TAU, home: { x, y }, kx: 0, ky: 0, free: 0 }; w.food.push(q); return q; }

  function feast(w, xp) { const me = w.me; me.xp += xp; if (me.xp >= me.need && me.slots < MOST) { me.xp -= me.need; me.slots++; me.need = Math.round(me.need * 1.45 + 5); if (me.hearts < me.most) me.hearts++; w.ev.push({ t: 'slot', n: me.slots, x: me.x, y: me.y }); } else if (me.slots >= MOST) me.xp = Math.min(me.xp, me.need); }
  function swallow(w, q) {
    const me = w.me, K = KINDS[q.kind]; if (K && K.on && K.on('bite', w, q) === false) { if (me.dash) { me.dash = null; me.cool = 0.3; } return; } q.dead = true; me.snapT = 0.16; me.snapP = Math.min(1, q.r / 8); w.ate[q.kind] = (w.ate[q.kind] || 0) + 1; w.ev.push({ t: 'gulp', x: q.x, y: q.y, r: q.r, kind: q.kind, k: q.k, hue: q.hue, twist: q.twist });
    if (K && K.on) K.on('eaten', w, q);
    if (q.k) { me.dash = null; me.cool = 0.14; feast(w, 2); grow(w, q.k, q.size || 1); me.fury = Math.min(1, me.fury + 0.04); } else feast(w, 1);
  }
  const canEat = (me, q) => q.r <= me.r + 2.6;

  // --------------------------------------------------------- what brood.js asks us

  // Full, and it wouldn't complete a set? Then it is not a target: the button goes for the giant.
  const wants = (me, q) => me.spine.length < me.slots || me.spine.filter((s) => s.k === q.k && s.size === q.size).length >= (q.size === 1 ? 2 : 1);
  const HOOKS = {
    safe: 0, rest: 1, // biting protects nobody; every giant needs a second after it has attacked
    lunge(w) { const me = w.me; if (w.babies.length) return true; if (me.breath < 1) { me.cool = 0.3; w.ev.push({ t: 'winded', x: me.x, y: me.y }); return false; } me.breath--; return true; },
    missed(w) { const me = w.me; if (w.babies.length) return; me.cool = 0.5; me.gasp = 0.5; w.ev.push({ t: 'miss', x: me.x, y: me.y }); },
    skin(w, b, v, how, x, y) { if (how !== 'bite' && how !== 'chew' && !b.g.small && !b.asleep) v *= w.mom || open(b) ? 0.9 : 0.34; if (b.trait !== 'hide' || how === 'bite' || how === 'chew' || v >= b.maxHp * 0.009) return v; w.ev.push({ t: 'bounce', x, y }); return v * 0.35; },
    dealt(w, b, v, how) { if (w.sum) tally(w, v); if (how !== 'bite' && how !== 'chew') w.me.fury = Math.min(1, w.me.fury + 0.003 + 1.2 * Math.min(0.05, v / b.maxHp)); }, sick(w, s) { const b = B.nearest(w, s, 30); if (b && b.b) b.b.sick = (b.b.sick || 0) + s.dmg * s.sick; },
    dash(w, me) { // teeth first into something small
      for (const q of w.food) if (!q.dead && (q.k || (q.open && q.r > 3)) && q.t > 0.35 && far(q, me) < q.r + me.r + 4.5) { if (canEat(me, q)) swallow(w, q); else { const ok = harm(w, q, me.bite, me.x, me.y, 'bite'); me.kx = -Math.cos(me.dash.a) * 90; me.ky = -Math.sin(me.dash.a) * 90; me.dash = null; me.cool = 0.3; if (ok !== false) w.ev.push({ t: 'chomp', x: q.x, y: q.y, dmg: me.bite, soft: false, k: '', hue: q.hue, power: 0 }); } if (!me.dash) return; }
      for (const q of w.loot) if (!q.dead && q.t > 0.5 && wants(me, q) && far(q, me) < me.r + 9) { q.dead = true; me.dash = null; me.cool = 0.14; me.snapT = 0.16; me.snapP = 0.6; w.ev.push({ t: 'gulp', x: q.x, y: q.y, r: 5, kind: 'loot', k: q.k, hue: 350, twist: 20 }); grow(w, q.k, q.size); const s = w.me.spine.find((o) => o.k === q.k && o.size === q.size && !o.n); if (s && q.n) s.n = q.n; return; }
    },
    bite(w, o) { if (o.what === 'chew') reload(w, 0.35, 0.014); else reload(w, 0.5, 0.02); w.me.bitAt = w.t; }, // teeth reload the rest of you, that's why you go in
    nearest(w, from, max, best) { let bd = max, out = null; for (const q of w.food) if (!q.dead && (q.k || q.open)) { const d = far(q, from) - q.r - (q.open ? 8 : 2); if (d < bd) { bd = d; out = { x: q.x, y: q.y, r: q.r, food: q }; } } if (from === w.me) for (const q of w.loot) if (!q.dead && q.t > 0.5 && wants(w.me, q)) { const d = far(q, from) - 6; if (d < bd) { bd = d; out = { x: q.x, y: q.y, r: 5, food: q }; } } return out; },
    damage(w, x, y, r, dmg, from) { let n = 0; for (const q of w.food.slice()) if (!q.dead && (q.k || r > 6) && far(q, { x, y }) < r + q.r) { harm(w, q, dmg, x, y, from === 'shot' ? 'shot' : 'helper'); n++; } return n; },
    tear(w, b, p, limb, how) { // a giant's limb is an organ like any other
      const me = w.me, big = Math.min(3, Math.max(1, limb.size - 1)); if ((how === 'bite' || how === 'chew') && me.spine.length < me.slots) grow(w, limb.k, big); else loot(w, limb.k, big, p.x, p.y, Math.atan2(me.y - p.y, me.x - p.x), 70);
    },
    hurt(w, from, how, b) {
      const me = w.me, a = Math.atan2(me.y - from.y, me.x - from.x); me.kx = Math.cos(a) * 150; me.ky = Math.sin(a) * 150; me.inv = 1.15; me.dash = null; me.hits++; if (w.sum.n > 20) w.ev.push({ t: 'spilled', n: Math.round(w.sum.n), x: me.x, y: me.y }); w.sum.n = 0;
      if (me.guard > 0) { me.guard--; w.ev.push({ t: 'shield', x: me.x, y: me.y, left: me.guard, how }); return true; }
      const heavy = !B.LIGHT[how], blow = heavy && w.skin.n >= 4 && b && !b.g.small ? 2 : 1; me.hearts = Math.max(0, me.hearts - blow); w.ev.push({ t: 'hurt', x: me.x, y: me.y, left: me.hearts, how, blow, a });
      if (heavy && me.spine.length > 1 && (roll(w) < 0.3 || (b && b.trait === 'gnash'))) { const o = me.spine.pop(), q = seat(w, me.spine.length); loot(w, o.k, o.size, q.x, q.y, a + (roll(w) - 0.5) * 2, 110, o.n); fitBody(w); w.ev.push({ t: 'bitten', k: o.k, x: q.x, y: q.y }); }
      if (me.hearts <= 0) { me.dead = true; me.killer = b ? { g: b.g, gen: b.gen, name: b.name, line: b.line, note: b.note, small: b.g.small } : null; w.ev.push({ t: 'died', x: me.x, y: me.y, how }); }
      return true;
    },
    spill(w, b) {
      if (!b.g.small) return false; const s = b.segs[0]; w.beasts = w.beasts.filter((q) => q !== b); crumbs(w, s.x, s.y, 6); if (b.prize) loot(w, b.prize, 1, s.x, s.y, roll(w) * TAU, 30); feast(w, 3); w.ev.push({ t: 'felled', x: s.x, y: s.y, name: b.name, k: b.prize }); return true;
    },
    young(w, b) { // the giant's five: strong things, one each
      const n = w.skin.n, strong = Object.keys(ORGANS).filter((k) => !ORGANS[k].hidden), pool = shuffle(w, strong.slice()), kids = [], tint = () => Object.assign(B.clone(b.g), { size: b.g.size / BIG, hue: (b.g.hue + int(w, 80) - 40 + 360) % 360, twist: 30 + int(w, 100) });
      const have = w.me.spine.map((s) => s.k), mine = [...new Set(have)].filter((k) => ORGANS[k]); if (mine.length) kids.push({ g: tint(), k: any(w, mine), size: 2 }); // one that fits what you already are
      if (w.me.slots < MOST) kids.push({ g: tint(), k: 'slot', size: 1 }); kids.push({ g: tint(), k: 'vital', size: 1 });
      while (kids.length < 5) { const k = pool.pop(); if (!kids.some((q) => q.k === k)) kids.push({ g: tint(), k, size: 2 }); }
      return shuffle(w, kids).map((q) => { const O = ORGANS[q.k], X = { slot: ['Room for one more', 'One more segment, for good'], vital: ['One more heart', 'And two of them full again'] }[q.k]; return Object.assign(q, { label: X ? X[0] : `${['', '', 'Big ', 'Huge '][q.size]}${O.name.toLowerCase()}`.replace(/^./, (c) => c.toUpperCase()), does: X ? X[1] : O.does, why: '' }); });
    },
    swallow(w, q) { const me = w.me, k = q.kid.k; if (k === 'slot') { me.slots = Math.min(MOST, me.slots + 1); w.ev.push({ t: 'slot', n: me.slots, x: me.x, y: me.y }); } else if (k === 'vital') { me.most = Math.min(8, me.most + 1); me.hearts = Math.min(me.most, me.hearts + 2); } else grow(w, k, q.kid.size); me.hearts = Math.min(me.most, me.hearts + 1); },
    winner(w, q) { w.me.inv = 9; w.pull = { t: 0, x: q.x, y: q.y, kid: q.kid, left: (q.had || []).slice(1).map((k) => k.k) }; w.babies = []; w.ev.push({ t: 'pull', x: q.x, y: q.y }); return true; },
  };

  // ------------------------------------------------------------------- a world

  const shuffle = (w, l) => { for (let i = l.length - 1; i > 0; i--) { const j = int(w, i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  const TIERS = (n) => Object.keys(ORGANS).filter((k) => !ORGANS[k].hidden && ORGANS[k].tier === n);
  function setFor(w, n) { // what lives here: this world's shop
    const take = (l, m) => { const p = l.slice(), out = []; while (out.length < m && p.length) out.push(p.splice(int(w, p.length), 1)[0]); return out; };
    if (n === 1) return { common: ['claw', 'heart', 'spit', 'spines'], rare: take(['brain', 'twin', 'tail', 'gland'], 2), big: take(['eye', 'sac', 'tentacle', 'lung'].filter((k) => ORGANS[k]), 2) };
    const own = [...new Set(w.me.spine.map((s) => s.k))].filter((k) => ORGANS[k] && ORGANS[k].tier < 3), mine = take(own, 2), c = mine.concat(take(TIERS(1).filter((k) => !mine.includes(k)), 2), take(TIERS(2).filter((k) => !mine.includes(k)), 1)), r = take(TIERS(2).filter((k) => !c.includes(k)), 2), b = take(TIERS(3), 2 + (n > 2)); return { common: c, rare: r, big: b };
  }
  const BIG = 1.35;
  function world(seed, n = 1, carry = null) {
    const w = B.newWorld(seed, { empty: true, land: LANDS[(n - 1) % LANDS.length], hooks: HOOKS }), me = w.me;
    Object.assign(w, { fresh: !!(carry && carry.fresh), seed, born: JSON.stringify([seed, n, carry]), food: [], loot: [], slime: [], pulses: [], sum: { n: 0, t: 0 }, ate: {}, gen: n, skin: { n, land: LANDS[(n - 1) % LANDS.length], wake: 150, set: null } });     Object.assign(me, { spine: [], slots: 4, xp: 0, need: 12, best: 0, bestAt: [], guard: 0, gap: 7, bite: 10, snag: 0, cd: {}, fury: 0, breath: BREATH, slipT: 0, gasp: 0 }, carry ? B.clone(carry) : {}); me.spine = me.spine.filter((s) => s && ORGANS[s.k]); me.bestAt = (me.bestAt || []).filter((s) => ORGANS[s.k]); w.skin.set = (api.shop || setFor)(w, n); me.body = []; me.inv = 0.4; me.top = 60; fitBody(w); for (const q of me.body) { q.x = me.x; q.y = me.y; }
    const spot = (min, max) => { for (let i = 0; i < 60; i++) { const a = roll(w) * TAU, d = Math.sqrt(roll(w)) * (w.R - 26), x = Math.cos(a) * d, y = Math.sin(a) * d, m = Math.hypot(x - me.x, y - me.y); if (m > min && m < max && !w.rocks.some((q) => Math.hypot(q.x - x, q.y - y) < q.r + 8)) return { x, y }; } return { x: 0, y: 0 }; }; w.spot = spot;
    const menu = w.skin.set; if (api.stock) { api.stock(w, carry && carry.heirs); w.stocked = new Set(w.food.map((q) => q.k).filter(Boolean)).size > 3; if (!w.stocked) w.skin.set = menu; } // a land nobody has filled yet gets the plain animals
    if (!w.stocked) { for (let i = 0; i < 26; i++) { const p = spot(i < 9 ? 20 : 40, i < 9 ? 80 : 999); crumb(w, p.x, p.y); }
    w.skin.set.common.forEach((k, i) => { for (let j = 0; j < 4; j++) { const p = spot(j ? 60 : 34, j ? 999 : 90); meal(w, k, p.x, p.y); } }); w.skin.set.rare.forEach((k) => { for (let j = 0; j < 2; j++) { const p = spot(90, 999); meal(w, k, p.x, p.y); } }); }
    w.skin.set.big.forEach((k) => { const p = spot(120, 999); threat(w, k, p.x, p.y); });
    { const g = w.skinGenes || (carry && carry.giant) || B.firstGenes(w); const a = Math.atan2(-me.y, -me.x), x = me.x + Math.cos(a) * 190, y = me.y + Math.sin(a) * 190, b = B.build(w, Object.assign({}, g, { size: g.size * BIG }), n, x, y, [g]); b.asleep = true; b.boss = true; b.hp = b.maxHp = 5000 * 2 ** (n - 1) * Math.max(0.8, Math.min(1.2, B.PLANS[g.plan].hp || 1)); for (const p of b.parts) p.hp = p.maxHp = p.maxHp * (1.2 + 0.25 * (n - 1)); { const l = (me.rules && me.rules.length ? me.rules : shuffle(w, ['hide', 'blood', 'gnash', 'swarm', 'forget', 'sour'])); b.trait = n === 1 ? (w.fresh ? null : 'gnash') : l.shift(); me.rules = l; } b.t = -1e9; w.trees = w.trees.filter((q) => !b.segs.some((s) => far(s, q) < s.r + 12)); w.boss = b; delete me.giant; }
    return w;
  }
  const holds = (s) => s.size > 1 || s.kept || !!(ORGANS[s.k] && ORGANS[s.k].holds);
  const carry = (w) => { const m = w.me, best = m.spine.filter(holds).sort((a, b) => (b.kept || 0) - (a.kept || 0) || b.size - a.size || (ORGANS[b.k].tier || 1) - (ORGANS[a.k].tier || 1)).slice(0, 5), kept = m.spine.filter((q) => best.includes(q)); /* only what has fused holds on when the world falls away, five at most */ return { spine: (kept.length ? kept : m.spine.slice(0, 1)).map((s) => Object.assign({}, s, { swing: 0, t: 0 })), left: m.spine.length - Math.max(1, kept.length), slots: m.slots, xp: m.xp, need: m.need, best: m.best, bestAt: m.bestAt, hearts: m.hearts, most: m.most, bite: m.bite + 1.5, rules: m.rules, diet: m.diet }; };
  function next(w, seed) { // the one that won carries this island on its back
    const n = w.skin.n + 1, g = B.clone(w.pull ? w.pull.kid.g : B.firstGenes(w)), extra = Object.keys(B.LIMBS).filter((k) => !B.LIMBS[k].hidden); const ways = extra.concat(B.PLANS[g.plan].fixed ? ['legs'] : ['long', 'legs']); for (let i = 0; i < 2 + (n > 3); i++) B.change(w, g, any(w, ways)); g.size = Math.min(17, g.size + 0.8); g.name = B.firstGenes(w).name; const c = carry(w); c.giant = g; if (api.heirs) c.heirs = api.heirs(w); c.hearts = Math.min(c.most, c.hearts + 1); return world(seed, n, c);
  }

  // ----------------------------------------------------------------- small animals

  const MEAN = { claw: 1, horn: 1, tentacle: 1 }, SLOW = { heart: 0.72, brain: 0.8, tumor: 0.55, gut: 0.7, shell: 0.62 };
  function meal(w, k, x, y, size = 1) {
    const l = Object.values(KINDS).filter((K) => K.organ === k && (!K.lands || K.lands.includes(w.skin.land))), K = l.length ? any(w, l) : null, hue = [350, 18, 46, 92, 172, 205, 285, 322][Object.keys(ORGANS).indexOf(k) % 8] + int(w, 16) - 8;
    const q = { id: ++w.ids, kind: K ? K.k : 'plain-' + k, k, size, x, y, a: roll(w) * TAU, v: 0, r: K ? K.r[0] + roll(w) * (K.r[1] - K.r[0]) : 4.4 + roll(w) * 0.8, hue, twist: 40 + int(w, 80), hp: (K ? K.hp : 12) * (1 + 0.35 * (w.skin.n - 1)), t: 1, wob: roll(w) * TAU, wait: roll(w) * 3, home: { x, y }, kx: 0, ky: 0, state: '', g: Object.assign({ shell: 0, spike: 0, fast: 0, sly: 0, pack: 0 }, w.learned && w.learned[k]) };
    q.kid = { g: { hue: q.hue, twist: q.twist }, k: B.LIMBS[k] ? k : 'organ-' + k, label: ORGANS[k].name }; q.fat = 1; w.food.push(q); return q;
  }
  function threat(w, k, x, y) { // a giant in the making
    const g = B.firstGenes(w, 'crawler'); g.small = true; g.size = 6.4 + roll(w) * 1.4 + 0.25 * w.skin.n; g.segs = 2 + int(w, 2); g.legs = 2; g.leg = 8; g.pace = 26; g.turn = 2.4; g.hp = 70 * (1 + 0.6 * (w.skin.n - 1)); g.tough = 0.7; g.growths = g.growths.slice(0, 1); g.parts = [{ k: B.LIMBS[k] ? k : 'claw', seg: 0, side: 1, size: 0.6 }]; if (B.LIMBS[k] && B.LIMBS[k].socket) { const at = B.LIMBS[k].socket(w, Object.assign({}, g, { parts: [] }), []); if (at) Object.assign(g.parts[0], at); } g.parts[0].seg = Math.min(g.parts[0].seg, g.segs - 1); g.gun = { arms: 1, fan: 0.4, burst: 1, speed: 55 };
    const b = B.build(w, g, 1, x, y, [g]); b.prize = k; b.awake = false; b.t = -1e9; return b;
  }
  function think(w, q, dt) {
    const me = w.me, d = far(q, me), K = KINDS[q.kind]; q.t += dt; q.wob += dt * (4 + Math.abs(q.v) * 0.22); q.flash = Math.max(0, (q.flash || 0) - dt); q.wait -= dt;
    if (K && K.mind) K.mind(w, q, dt, S); else if (!q.k) { // a crumb: wriggles, and is sucked in when you are close
      const pull = me.dead ? 0 : me.r + 11; if (q.free > 0) { q.free -= dt; q.v = 0; } else if (d < pull) { q.a = Math.atan2(me.y - q.y, me.x - q.x); q.v = 30 + (pull - d) * 13; } else { if (q.wait < 0) { q.wait = 0.6 + roll(w) * 1.6; q.a += (roll(w) - 0.5) * 3; q.v = roll(w) < 0.4 ? 0 : 7; } }
    } else plain(w, q, dt, d);
    const px = q.x, py = q.y; q.x += (Math.cos(q.a) * q.v + q.kx) * dt; q.y += (Math.sin(q.a) * q.v + q.ky) * dt; const k = Math.exp(-dt * 7); q.kx *= k; q.ky *= k;
    const e = Math.hypot(q.x, q.y); if (e > w.R - 14) { q.x *= (w.R - 14) / e; q.y *= (w.R - 14) / e; q.a = Math.atan2(-q.y, -q.x) + (roll(w) - 0.5); }
    if (q.k) for (const o of w.rocks) { const m = o.r + q.r, u = Math.hypot(q.x - o.x, q.y - o.y); if (u < m && u > 0.01) { q.x = o.x + ((q.x - o.x) / u) * m; q.y = o.y + ((q.y - o.y) / u) * m; } }
    if (!q.k && d < me.r + q.r + 1.5 && !me.dead && !(q.free > 0)) swallow(w, q);
  }
  function plain(w, q, dt, d) { // the default: some run, some don't
    const me = w.me, slow = SLOW[q.k] || 1, mean = MEAN[q.k];
    if (mean && !me.dead) {
      if (q.state === 'coil') { q.v = -6; q.a += clamp(turn(q.a, Math.atan2(me.y - q.y, me.x - q.x)), -dt * 7, dt * 7); if (q.wait < 0) { q.state = 'spring'; q.wait = 0.32; q.v = 135; } return; }
      if (q.state === 'spring') { if (d < q.r + me.r + 1) B.hurt(w, q, 'runt', null); if (q.wait < 0) { q.state = 'pant'; q.wait = 1.1; q.v = 0; } return; }
      if (q.state === 'pant') { q.v = 0; if (q.wait < 0) { q.state = ''; q.angry = d < 90; } return; }
      if (d < 34 || (q.angry && d < 80)) { q.angry = true; if (d < 36) { q.state = 'coil'; q.wait = 0.55; } else { q.a += clamp(turn(q.a, Math.atan2(me.y - q.y, me.x - q.x)), -dt * 5, dt * 5); q.v = 34; } return; } q.angry = false;
    } else if (d < 46 + 6 * q.g.sly && !me.dead) { const away = Math.atan2(q.y - me.y, q.x - me.x) + Math.sin(q.t * 3 + q.id) * 0.5; q.a += clamp(turn(q.a, away), -dt * 8, dt * 8); q.v += ((44 + 5 * q.g.fast) * slow - q.v) * Math.min(1, dt * 6); if (!q.state) { q.state = 'run'; w.ev.push({ t: 'scared', x: q.x, y: q.y, id: q.id }); } return; }
    q.state = ''; if (q.wait < 0) { q.wait = 0.9 + roll(w) * 2.4; q.a = far(q, q.home) > 60 ? Math.atan2(q.home.y - q.y, q.home.x - q.x) : q.a + (roll(w) - 0.5) * 2.6; q.want = roll(w) < 0.35 ? 0 : 15; } q.v += ((q.want || 0) - q.v) * Math.min(1, dt * 4);
  }
  const S = {
    near: (w, q, d, f) => { let b = null, bd = d; for (const o of w.food) if (o !== q && !o.dead && (!f || f(o))) { const u = far(o, q); if (u < bd) { bd = u; b = o; } } return b; },
    flee: (q, from, dt, v = 48) => { q.a += clamp(turn(q.a, Math.atan2(q.y - from.y, q.x - from.x)), -dt * 8, dt * 8); q.v += (v - q.v) * Math.min(1, dt * 6); }, seek: (q, to, dt, v = 40) => { q.a += clamp(turn(q.a, Math.atan2(to.y - q.y, to.x - q.x)), -dt * 7, dt * 7); q.v += (v - q.v) * Math.min(1, dt * 6); },
    wander: (w, q, dt) => { if (q.wait < 0) { q.wait = 0.9 + roll(w) * 2.4; q.a = far(q, q.home) > 60 ? Math.atan2(q.home.y - q.y, q.home.x - q.x) : q.a + (roll(w) - 0.5) * 2.6; q.want = roll(w) < 0.35 ? 0 : 15; } q.v += ((q.want || 0) - q.v) * Math.min(1, dt * 4); },
    bite: (w, q) => { if (far(q, w.me) < q.r + w.me.r + 1) return B.hurt(w, q, 'runt', null); return false; }, nip: (w, q) => { const me = w.me, o = me.spine.pop(); if (!o) return null; const p = seat(w, me.spine.length); fitBody(w); w.ev.push({ t: 'bitten', k: o.k, x: p.x, y: p.y, by: q.id }); return { k: o.k, size: o.size }; }, say: (w, q, what) => w.ev.push({ t: 'said', id: q.id, x: q.x, y: q.y, what }), roll, any, int, clamp, turn, far,
  };

  // --------------------------------------------------------------------- one step

  function step(w, dt) {
    const me = w.me; B.step(w, dt); if (!(Math.abs(me.x) < 1e5 && Math.abs(me.y) < 1e5)) { me.x = me.okX || 0; me.y = me.okY || 0; me.vx = me.vy = me.kx = me.ky = 0; w.grip = null; for (const q of me.body) { q.x = me.x; q.y = me.y; } w.ev.push({ t: 'lostway' }); } me.okX = me.x; me.okY = me.y; /* whatever went wrong, you are still somewhere */ run(w, dt); bank(w, dt); for (const s of me.spine) { s.swing = Math.max(0, s.swing - dt); s.t += dt; } me.r = 4.5 + 0.28 * (me.slots - 4);
    kitStep(w, dt); me.quick = Math.max(0, (me.quick || 0) - dt); me.top = 60 * (me.heldTill > w.t ? me.held : 1) * (me.gasp > 0 ? 0.5 : 1) * (me.quick > 0 ? 1.4 : 1) * (1 - 0.012 * me.spine.length);
    if (!me.dead) for (const q of w.food) if (!q.dead && !(far(q, me) > 190 && (w.tick = (w.tick || 0) + 1) % 3)) think(w, q, dt); w.food = w.food.filter((q) => !q.dead);
    for (const q of w.loot) { q.t += dt; q.left -= dt; q.x += q.vx * dt; q.y += q.vy * dt; const k = Math.exp(-dt * 5); q.vx *= k; q.vy *= k; const e = Math.hypot(q.x, q.y); if (e > w.R - 8) { q.x *= (w.R - 8) / e; q.y *= (w.R - 8) / e; } } w.loot = w.loot.filter((q) => !q.dead && q.left > 0);
    for (const q of w.slime) { q.t += dt; q.wait = (q.wait || 0) - dt; if (q.wait <= 0) { q.wait = 0.3; const P = { b: null, poison: q.sick || 0 }; hit(w, P, q.x, q.y, q.r, q.v * 0.12); } } w.slime = w.slime.filter((q) => q.t < q.life);
    for (const b of w.beasts) if (!b.dying) {
      if (b.sick > 0.05) { const v = b.sick * 0.3 * dt; b.sick -= v; b.hp = Math.min(b.maxHp, b.hp - (b.trait === 'blood' ? -v * 0.4 : v)); if (b.hp <= 0) B.strike(w, b, { seg: 0 }, 1, 'organ', b.segs[0].x, b.segs[0].y); }
      if (b.trait === 'blood' && !b.asleep) { b.fed = (b.fed || 0) + dt; if (b.fed > 2.5 && b.hp < b.maxHp) b.hp = Math.min(b.maxHp, b.hp + b.maxHp * 0.014 * dt); }
      if (b.trait === 'swarm' && !b.asleep && (b.hive = (b.hive === undefined ? 5 : b.hive) - dt) <= 0) { b.hive = 9; const s = b.segs[b.segs.length >> 1]; if (w.runts.length < 7) { for (let i = 0; i < 4; i++) { const a = roll(w) * TAU; w.runts.push({ id: ++w.ids, x: s.x, y: s.y, kx: Math.cos(a) * 100, ky: Math.sin(a) * 100, hp: 8 + 6 * w.skin.n, hue: b.g.hue, twist: b.g.twist, a, t: 0, wait: 0.9, r: 4.2, flash: 0 }); } w.ev.push({ t: 'birth', x: s.x, y: s.y }); } }
      if (b.boss && b.asleep && w.t > w.skin.wake) { b.asleep = false; b.awake = true; b.wait = 2; w.ev.push({ t: 'wake', x: b.segs[0].x, y: b.segs[0].y, id: b.id, name: b.name, itself: true }); }
      if (b.g.small && b.awake && far(b.segs[0], me) > 170) b.awake = false;
    }
    if (!w.stocked && !me.dead && !w.pull && !w.babies.length && (w.fill = (w.fill || 0) - dt) <= 0) { // the shop restocks where you can't see it
      w.fill = 0.8; const c = {}; let n = 0; for (const q of w.food) { c[q.k || 'crumb'] = (c[q.k || 'crumb'] || 0) + 1; n++; } const boss = w.boss && !w.boss.asleep; if ((c.crumb || 0) < 22) { const p = w.spot(95, 260); crumb(w, p.x, p.y); }
      if (!boss) { for (const k of w.skin.set.common) if ((c[k] || 0) < 4 && roll(w) < 0.3) { const p = w.spot(110, 300); meal(w, k, p.x, p.y); break; } for (const k of w.skin.set.rare) if ((c[k] || 0) < 2 && roll(w) < 0.1) { const p = w.spot(120, 300); meal(w, k, p.x, p.y); break; } if (w.beasts.filter((b) => b.g.small).length < 2 && roll(w) < 0.05) { const p = w.spot(150, 400); threat(w, any(w, w.skin.set.big), p.x, p.y); } }
    }
    if (w.pull) w.pull.t += dt;
  }

  // =============================================================== the organs so far

  const UP = [0, 1, 3.5, 13]; // same kind adds up, different kinds multiply
  const aimed = (w, q, P, max) => { if (P.b && w.beasts.includes(P.b) && !P.b.dying) { let best = null, bd = max; for (const s of P.b.segs) { const d = far(s, q) - s.r; if (d < bd) { bd = d; best = { x: s.x, y: s.y, r: s.r, b: P.b }; } } if (best) return best; } return target(w, q, max); };
  organ('claw', { name: 'Claw', does: 'Swipes at what is close', fire(w, s, P, q) { const v = gave(w, P, q, worth(P, 7 * UP[s.size])), t = aimed(w, q, P, 16 + 5 * s.size); s.a = t ? Math.atan2(t.y - q.y, t.x - q.x) : (q.a || 0) + 1.57; w.ev.push({ t: 'swipe', x: q.x, y: q.y, a: s.a, r: 13 + s.size * 4 }); if (t) hit(w, P, q.x + Math.cos(s.a) * 11, q.y + Math.sin(s.a) * 11, 8 + s.size * 3, v); } });
  organ('spit', { name: 'Mouth', does: 'Spits at the nearest thing', fire(w, s, P, q) { const n = [0, 1, 3, 5][s.size], v = gave(w, P, q, worth(P, 5 * UP[s.size])) / n, t = aimed(w, q, P, 100), a = t ? Math.atan2(t.y - q.y, t.x - q.x) : w.me.a; s.a = a; if (t) for (let i = 0; i < n; i++) { const o = B.fire(w, q.x, q.y, a + (n > 1 ? (i / (n - 1) - 0.5) * 0.5 : 0), 160, 44, true, v, 2 + Math.min(2, P.mult * 0.25), 0.9); o.sick = P.poison; } w.ev.push({ t: 'shoot', x: q.x, y: q.y }); } });
  organ('spines', { name: 'Spines', does: 'Quills in every direction', fire(w, s, P, q) { const n = 6 + s.size * 2, v = gave(w, P, q, worth(P, 6 * UP[s.size])) / n; for (let i = 0; i < n; i++) B.fire(w, q.x, q.y, (i / n) * TAU + s.wob, 125, 44, true, v * 2.2, 1.8, 0.42).quill = true; hit(w, P, q.x, q.y, 9 + 2 * s.size, v * 2); w.ev.push({ t: 'quills', x: q.x, y: q.y }); } });
  organ('heart', { name: 'Heart', does: 'Everything after it hits harder', plain: true, fire(w, s, P, q) { more(w, P, q, 0.5 * UP[s.size]); } });
  organ('tail', { name: 'Tail', does: 'Sweeps all around, clears shots', fire(w, s, P, q) { const v = gave(w, P, q, worth(P, 6 * UP[s.size])), r = 15 + 5 * s.size; w.ev.push({ t: 'sweep', x: q.x, y: q.y, r }); hit(w, P, q.x, q.y, r, v); w.shots = w.shots.filter((o) => o.mine || Math.hypot(o.x - q.x, o.y - q.y) > r + 4); } });
  organ('brain', { name: 'Second brain', tier: 2, does: 'The next one goes twice', plain: true, fire(w, s, P, q) { P.again = Math.min(3, P.again + s.size); w.ev.push({ t: 'num', i: P.i, say: `again${P.again > 1 ? ' x' + P.again : ''}`, x: q.x, y: q.y, step: P.steps }); } });
  organ('twin', { name: 'Twin', tier: 2, does: 'Does what the one before it did', plain: true, fire(w, s, P, q) { const o = P.last; if (!o || o.k === 'twin' || !ORGANS[o.k]) return; const c = Object.assign({}, o, { size: Math.min(3, Math.max(o.size, s.size)), n: o.n }); ORGANS[o.k].fire(w, c, P, q); s.a = c.a; if (s.size > 2) ORGANS[o.k].fire(w, c, P, q); } });
  organ('gland', { name: 'Gland', tier: 1, does: 'Everything after it poisons', plain: true, fire(w, s, P, q) { P.poison += 0.4 * [0, 1, 2, 4][s.size]; w.ev.push({ t: 'num', i: P.i, say: 'poison', x: q.x, y: q.y, step: P.steps }); } });
  organ('sac', { name: 'Egg sac', tier: 2, does: 'Hatches a helper', fire(w, s, P, q) { const l = (w.pals = w.pals || []); if (l.length < 2 + 2 * s.size) { const d = gave(w, P, q, worth(P, 1.6 * UP[s.size])); l.push({ x: q.x, y: q.y, t: 0, hue: 44, twist: 20, wait: 0.4, a: 0, wob: roll(w) * TAU, dmg: d }); w.ev.push({ t: 'pal', x: q.x, y: q.y }); } } });
  organ('tentacle', { name: 'Tentacle', tier: 2, does: 'Whips whatever is far away', fire(w, s, P, q) { const v = gave(w, P, q, worth(P, 10 * UP[s.size])), t = aimed(w, q, P, 60 + 20 * s.size); if (!t) return; s.a = Math.atan2(t.y - q.y, t.x - q.x); w.ev.push({ t: 'lash', x: q.x, y: q.y, tx: t.x, ty: t.y }); hit(w, P, t.x, t.y, 6 + 2 * s.size, v); } });
  organ('bladder', { name: 'Bladder', tier: 2, does: 'Leaves acid where you bite', fire(w, s, P, q) { const v = gave(w, P, q, worth(P, 8 * UP[s.size])); if (w.slime.length > 9) w.slime.shift(); w.slime.push({ x: P.x, y: P.y, r: 11 + 4 * s.size, t: 0, life: 3, v, sick: P.poison, hue: 84 }); w.ev.push({ t: 'acid', x: P.x, y: P.y }); } });
  organ('lung', { name: 'Lung', tier: 3, does: 'A scream that stops attacks', fire(w, s, P, q) { const v = gave(w, P, q, worth(P, 5 * UP[s.size])), r = 24 + 9 * s.size; w.ev.push({ t: 'shout', x: q.x, y: q.y, r }); hit(w, P, q.x, q.y, r, v); w.shots = w.shots.filter((o) => o.mine || Math.hypot(o.x - q.x, o.y - q.y) > r); for (const b of w.beasts) if (!b.dying && b.act && b.act.stage === 'wind' && !(b.hushed > w.t) && b.segs.some((o) => far(o, q) < r + o.r)) { b.act = null; b.dazed = Math.max(b.dazed, 0.3 + 0.2 * s.size); b.wait = 0.8; b.hushed = w.t + 7 - 1.5 * s.size; w.ev.push({ t: 'hushed', x: b.segs[0].x, y: b.segs[0].y }); } } });
  organ('eye', { name: 'Eye', tier: 3, does: 'A beam straight through everything', fire(w, s, P, q) { const v = gave(w, P, q, worth(P, 10 * UP[s.size])), t = aimed(w, q, P, 130), a = t ? Math.atan2(t.y - q.y, t.x - q.x) : w.me.a, L = 120 + 20 * s.size; s.a = a; w.ev.push({ t: 'beam', x: q.x, y: q.y, a, l: L, w: 2 + s.size }); const seen = new Set(); for (let d = 6; d < L; d += 7) { const x = q.x + Math.cos(a) * d, y = q.y + Math.sin(a) * d; for (const b of w.beasts.slice()) if (!b.dying && !seen.has(b) && !(b.asleep && P.b !== b)) { const at = B.touching(b, x, y, 3); if (at) { seen.add(b); hurtBeast(w, b, at, v, x, y); if (P.poison) b.sick = (b.sick || 0) + v * P.poison; } } for (const f of w.food) if (!f.dead && !seen.has(f) && f.k && far(f, { x, y }) < f.r + 3) { seen.add(f); harm(w, f, v, x, y); } } } });
  organ('horn', { name: 'Horn', tier: 2, does: 'First bite after a pause: x3', plain: true, fire(w, s, P, q) { if (P.since > 1.5 && !P.horned) { P.horned = true; times(w, P, q, 2 + s.size); } } });
  organ('shell', { name: 'Shell', tier: 2, does: 'Every few bites, a shield', plain: true, fire(w, s, P, q) { s.c = (s.c || 0) + 1; const need = [0, 9, 6, 4][s.size]; if (s.c >= need && w.me.guard < s.size) { s.c = 0; w.me.guard++; w.ev.push({ t: 'guard', x: w.me.x, y: w.me.y }); } } });
  organ('gut', { name: 'Gut', tier: 3, does: 'Big chains heal you', plain: true, fire(w, s, P, q) { const need = 60 * w.skin.n / s.size; if (P.total >= need && !(s.full > w.t) && w.me.hearts < w.me.most) { s.full = w.t + 6; w.me.hearts++; w.ev.push({ t: 'heal', x: q.x, y: q.y }); } } });
  organ('tumor', { name: 'Knot', tier: 3, does: 'Stronger every time, forever', fire(w, s, P, q) { const v = gave(w, P, q, worth(P, (2 + (s.n || 0) * 0.12) * UP[s.size])); hit(w, P, q.x, q.y, 14 + 3 * s.size, v); w.ev.push({ t: 'throb', x: q.x, y: q.y, r: 14 + 3 * s.size }); } });
  organ('worm', { name: 'Tapeworm', tier: 3, does: 'Starts the chain again at half force', plain: true, fire(w, s, P, q) { if (P.loops >= s.size || P.steps < 2) return; P.loops++; P.share *= [0, 0.55, 0.75, 0.9][s.size]; P.mult = 1; P.plus = 0; P.next = null; P.poison = 0; P.again = 0; P.last = null; P.i = -1; w.ev.push({ t: 'num', i: P.i, say: 'again!', x: q.x, y: q.y, step: P.steps }); } });
  organ('skitter', { name: 'Legs', tier: 2, does: 'A burst of speed', plain: true, fire(w, s) { w.me.quick = Math.max(w.me.quick || 0, 0.5 + 0.35 * s.size); } });

  const api = { WORLDS: 7, kitOf, cast, burst, slip, reload, open, armed, COOL, BREATH, SLIP, run, UP, holds, wants, aimed, more, hurtBeast, known, ORGANS, KINDS, LAWS, LANDS, MOST, organ, kind, law, world, next, carry, step, pulse, hit, grow, swap, shed, loot, meal, threat, crumb, crumbs, harm, swallow, target, gave, times, worth, canEat, setFor, S, HOOKS, fitBody, seat };
  return api;
});

}).call(self, self.DMath.mixed(self.Math));

// ---- 0-tool.js
(function (Math) {
(function (root, make) {
  if (typeof module === 'object' && module.exports) make(require('../speck.js'), require('../brood.js'), null, null);
  else make(root.Speck, root.Brood, root.Draw, root.Look);
})(typeof self === 'undefined' ? this : self, function (S, B, D, L) {
  'use strict';
  if (S.tool) return; const TAU = Math.PI * 2, UP = S.UP || [0, 1, 3.5, 13], { far, turn, clamp } = B;
  const say = (w, P, q, t) => w.ev.push({ t: 'num', i: P.i, say: t, x: q.x, y: q.y, step: P.steps });
  // One heap per kind of helper, empty again when the tapeworm starts over.
  function stack(w, P, q, k, v) { if (P.fresh !== P.loops) { P.fresh = P.loops; P.heap = {}; } const was = 1 + (P.heap[k] || 0), now = was + v; P.heap[k] = now - 1; P.mult *= now / was; w.ev.push({ t: 'num', i: P.i, m: now, x: q.x, y: q.y, step: P.steps }); }
  const own = (w, P) => P.b && w.beasts.includes(P.b) && !P.b.dying ? P.b : null, awake = (w, P, b) => !b.dying && !b.mine && !(b.asleep && P.b !== b);
  // What you have your teeth in if it is close enough, otherwise the closest thing worth hitting.
  function near(w, q, P, max) { const b = own(w, P); if (b) { let best = null, bd = max; for (const s of b.segs) { const d = far(s, q) - s.r; if (d < bd) { bd = d; best = { x: s.x, y: s.y, r: s.r, b }; } } if (best) return best; } return S.target(w, q, max); }

  // Where a skill starts and where it goes. A key starts at your head; in the whole row every organ
  // starts where it sits. back: it returns from there. at: the twin does it from its own place.
  function aim(w, P, q, max) {
    const me = w.me, o = P.what === 'burst' ? q : me; let a, d, t = null;
    if (P.goal) { const s = P.at || o, b = Math.atan2(P.goal.y - s.y, P.goal.x - s.x), l = Math.min(max, Math.hypot(P.goal.x - s.x, P.goal.y - s.y)), X = s.x + Math.cos(b) * l, Y = s.y + Math.sin(b) * l; return P.back ? { x: X, y: Y, a: b + Math.PI, d: l, tx: s.x, ty: s.y, t: null } : { x: s.x, y: s.y, a: b, d: l, tx: X, ty: Y, t: null }; }
    if (P.aim && P.aim.a !== undefined && P.aim.a !== null) { d = Math.min(max, P.aim.d === undefined || P.aim.d === null ? max : P.aim.d); const x = me.x + Math.cos(P.aim.a) * (P.aim.d || max), y = me.y + Math.sin(P.aim.a) * (P.aim.d || max); a = o === me ? P.aim.a : Math.atan2(y - o.y, x - o.x); }
    else { t = near(w, o, P, max + 14); a = t ? Math.atan2(t.y - o.y, t.x - o.x) : me.a; d = t ? Math.min(max, far(t, o)) : max * 0.6; }
    let r = { x: o.x, y: o.y, a, d, tx: o.x + Math.cos(a) * d, ty: o.y + Math.sin(a) * d, t };
    if (P.at) { const b = Math.atan2(r.ty - P.at.y, r.tx - P.at.x); r = Object.assign(r, { x: P.at.x, y: P.at.y, a: b, d: Math.min(max, Math.hypot(r.tx - P.at.x, r.ty - P.at.y)) }); }
    if (P.back) { const e = Math.max(d, max * 0.7), x = r.x + Math.cos(r.a) * e, y = r.y + Math.sin(r.a) * e; r = { x, y, a: r.a + Math.PI, d: e, tx: r.x, ty: r.y, t }; }
    return r;
  }

  // Shapes. Each says whether a circle is in it.
  const ring = (x, y, R) => (p, q, r) => Math.hypot(p - x, q - y) < R + r * 0.8;
  const arc = (x, y, a, half, R) => (p, q, r) => { const d = Math.hypot(p - x, q - y); return d < R + r * 0.8 && (d < r + 5 || Math.abs(turn(a, Math.atan2(q - y, p - x))) < half + Math.asin(Math.min(1, r / d)) * 0.7); };
  const lane = (x, y, a, l, W) => (p, q, r) => { const c = Math.cos(a), s = Math.sin(a), u = (p - x) * c + (q - y) * s, v = (q - y) * c - (p - x) * s; return u > -r * 0.4 && u < l + r * 0.7 && Math.abs(v) < W / 2 + r * 0.85; };
  // Everybody in a shape takes one blow, limbs first. o.each(target, how many segments, limb or null) may change it; o.first: only the closest one.
  function strike(w, P, test, v, from, o = {}) {
    const l = []; let sum = 0;
    for (const b of w.beasts.slice()) if (awake(w, P, b)) {
      let part = null, seg = -1, pd = 1e9, sd = 1e9, n = 0; for (const p of b.parts) if (!p.gone && !p.torn && !(B.LIMBS[p.k] || {}).covers && test(p.x, p.y, p.r)) { const d = far(p, from); if (d < pd) { pd = d; part = p; } } b.segs.forEach((z, i) => { if (z.pop || !test(z.x, z.y, z.r)) return; n++; const d = far(z, from); if (d < sd) { sd = d; seg = i; } });
      if (!part && seg < 0) continue; const useLimb = part && (seg < 0 || !o.body), z = useLimb ? part : b.segs[seg], top = useLimb ? null : b.parts.find((p) => !p.gone && !p.torn && p.seg === seg && (B.LIMBS[p.k] || {}).covers), e = Math.atan2(from.y - z.y, from.x - z.x); l.push({ b, d: useLimb ? pd : sd, at: useLimb ? { part } : top ? { part: top, seg } : { seg }, n: Math.max(1, n), limb: useLimb ? part : null, x: z.x + Math.cos(e) * z.r * 0.7, y: z.y + Math.sin(e) * z.r * 0.7 });
    }
    for (const q of w.food) if (!q.dead && (q.k || o.crumbs) && test(q.x, q.y, q.r)) l.push({ food: q, d: far(q, from), n: 1, x: q.x, y: q.y }); for (const q of w.runts || []) if (test(q.x, q.y, q.r)) l.push({ runt: q, d: far(q, from), n: 1, x: q.x, y: q.y });
    l.sort((a, b) => a.d - b.d); if (o.first) l.length = Math.min(l.length, o.first === true ? 1 : o.first);
    for (const h of l) { const u = v * (o.each ? o.each(h, l.length) : 1); sum += u; if (h.b) { if (P.self && !P.paid && P.what === 'skill' && !h.b.g.small && S.open && S.open(h.b)) { P.paid = true; const c = w.me.cd; if (c && c[P.self.id] > 0) { c[P.self.id] *= 0.6; w.ev.push({ t: 'timed', k: P.self.k, x: h.x, y: h.y }); } } /* what lands in an opening is ready again much sooner: that's why you wait for it */ S.hurtBeast(w, h.b, h.at, u, h.x, h.y); if (P.poison) h.b.sick = (h.b.sick || 0) + u * P.poison; if (P.opens && !h.b.dying) { h.b.dazed = Math.max(h.b.dazed || 0, P.opens); if (h.b.act && h.b.act.stage !== 'rest') h.b.act = null; w.ev.push({ t: 'opened', x: h.x, y: h.y, for: P.opens }); P.opens = 0; } } else if (h.food) S.harm(w, h.food, u, from.x, from.y); else B.hitRunt(w, h.runt, u, from.x, from.y); }
    if (sum) { S.gave(w, P, l[0], sum); if (P.hungry && S.tool.fed) S.tool.fed(w, P, l); } return l;
  }

  // Something that happens a moment later: a wind-up, an echo, a fuse.
  const later = (w, t, f, frail) => { if (t <= 0) return f(); (w.soon = w.soon || []).push({ t, f, frail }); };
  const tick = (w, dt) => { if (!w.me || !w.me.spine) return; if (!w.woken) { w.woken = true; for (const s of w.me.spine) { delete s.usedAt; delete s.idle; delete s.full; delete s.wait; } } // clocks start again in every world, or a horn would wait for a time that has long passed
    if (w.soon && w.soon.length) { const now = []; w.soon = w.soon.filter((q) => ((q.t -= dt) <= 0 ? (now.push(q), false) : true)); if (!w.me.dead) for (const q of now) q.f(); } if (w.fx) { for (const e of w.fx) { e.t += dt; if (e.tick) e.tick(e, dt); } w.fx = w.fx.filter((e) => e.t < e.life && !e.off); } };
  tick.lab = true; B.tickers.push(tick);
  // A shape to look at. hot: how much its helpers put into it. sick: it is poison, so it is green.
  const fx = (w, P, k, e) => { w.fx = w.fx || []; if (w.fx.length > 40) w.fx.shift(); const q = Object.assign({ k, t: 0, life: 0.2, hot: P ? Math.min(4, Math.log2(Math.max(1, P.mult * (1 + (P.plus || 0))))) : 0, sick: !!(P && P.poison), seed: w.ids + (w.fx.length % 7) }, e); w.fx.push(q); return q; };
  const wide = (P) => 1 + 0.07 * Math.min(5, P.plus || 0); // hearts make it bigger, not only harder: you see what you ate

  const WEAPONS = {};
  function weapon(k, d) {
    WEAPONS[k] = d; S.organ(k, Object.assign({}, d, { fire(w, s, P, q) {
      if (P.who === s) P.rep++; else { P.who = s; P.rep = 0; } const n = P.rep, C = Object.assign({}, P, { total: 0, heap: null, self: s, paid: n > 0 || !!P.back || !!P.at || !!P.echo }), o = aim(w, C, q, d.reach || 60); if (!n && P.what !== 'eat') { s.idle = w.t - (s.usedAt === undefined ? -99 : s.usedAt); s.usedAt = w.t; if (!P.back && !P.at && P.what === 'skill') { if (w.me.did && w.me.did.k !== s.k) w.me.before = w.me.did; w.me.did = { k, size: s.size, n: s.n }; } }
      if (P.what === 'eat') return; s.a = o.a; if (d.wind && d.warn && !P.now) d.warn(w, s, C, o, d.wind + n * 0.24);
      if (!n && d.root !== undefined && P.what !== 'tick' && P.what !== 'hurt' && !P.free) { w.me.heldTill = w.t + Math.max(0.1, d.wind || 0); w.me.held = d.root; } // a key costs something: you slow down, and a hit in that moment breaks it off
      later(w, (P.now ? 0 : d.wind || 0) + n * 0.24, () => { const p = d.wind || n ? aim(w, C, q, d.reach || 60) : o; if (d.wind && !C.back && !C.at) p.a = o.a; d.skill(w, s, C, p, n, q); }, P.what === 'skill' && !n && d.wind > 0.1); // the angle is locked when you press, the place moves with you
    } }));
  }
  // Which weapon a helper belongs to: the next one behind it, or the one before it for those marked after.
  const plain = (s) => !!(S.ORGANS[s.k] || {}).plain, behind = (w, i) => { const l = w.me.spine; for (let j = i + 1; j < l.length; j++) if (!plain(l[j])) return j; return -1; };
  function alone(w, i, o) { const j = behind(w, i); if (j < 0) return false; let to = j; const l = w.me.spine; while (l[to + 1] && (S.ORGANS[l[to + 1].k] || {}).after) to++; S.pulse(w, Object.assign({ from: i + 1, to, i }, o)); return true; } // sets off one skill without its key

  // An organ can be told when something hits you: (w, from, how, b, blocked). And may stop it: parry.
  const struck = [], hurt0 = S.HOOKS.hurt;
  S.HOOKS.hurt = function (w, from, how, b) { const me = w.me; if (me.parry && me.parry.until > w.t && me.parry.f(w, from, how, b)) { me.inv = Math.max(me.inv, 0.6); return true; } const g = me.guard, r = hurt0.apply(this, arguments); if (me.guard >= g && w.soon && w.soon.some((q) => q.frail)) { w.soon = w.soon.filter((q) => !q.frail); w.fx = (w.fx || []).filter((e) => e.k !== 'gape' && e.k !== 'stare'); w.ev.push({ t: 'broken', x: me.x, y: me.y }); } if (!me.dead) for (const f of struck) f(w, from, how, b, me.guard < g); return r; };
  const dealt0 = S.HOOKS.dealt; S.HOOKS.dealt = function (w, b, v, how) { if (how !== 'chew' && b.boss !== undefined) { const l = (b.wounds = b.wounds || []); l.push({ t: w.t, v }); if (l.length > 40) l.splice(0, 12); } return dealt0 ? dealt0.apply(this, arguments) : undefined; };
  const art = (k, f) => { if (L) L.ART[k] = f; }; // z is the size in pixels, up goes from 1 to 0 after it fired
  S.tool = { UP, TAU, INK: '#170d1f', D, say, stack, near, aim, ring, arc, lane, strike, later, fx, wide, weapon, WEAPONS, behind, alone, plain, struck, art };
});

}).call(self, self.DMath.mixed(self.Math));

// ---- 1-order.js
(function (Math) {
(function (root, make) {
  if (typeof module === 'object' && module.exports) make(require('../speck.js'), require('../brood.js'));
  else make(root.Speck, root.Brood);
})(typeof self === 'undefined' ? this : self, function (S, B) {
  'use strict';
  const { UP, say, stack, behind, alone, struck } = S.tool, help = (k, d) => S.organ(k, Object.assign({ plain: true }, d)), mine = (w, P) => { const j = behind(w, P.i); return j < 0 ? null : w.me.spine[j]; };

  // ------------------------------------------------------------------ in front
  help('heart', { name: 'Heart', tier: 1, does: 'Its weapon hits harder and wider', fire(w, s, P, q) { S.more(w, P, q, 0.5 * UP[s.size]); } }); // wide(P) in 0-tool.js makes every shape grow with it
  help('valve', { name: 'Valve', tier: 1, does: 'Twice as hard, half as often', slow: 2, fire(w, s, P, q) { stack(w, P, q, 'valve', [0, 1.3, 3.6, 11][s.size]); } });
  help('brain', { name: 'Second brain', tier: 2, does: 'Its weapon goes off twice', fire(w, s, P, q) { P.again += [0, 1, 2, 4][s.size]; P.mult *= [0, 0.75, 0.95, 1.3][s.size]; say(w, P, q, `x${1 + P.again}`); } });
  help('gland', { name: 'Gland', tier: 1, does: 'Its weapon poisons', fire(w, s, P, q) { P.poison += [0, 0.6, 1.6, 4.5][s.size]; say(w, P, q, 'poison'); } });
  help('liver', { name: 'Liver', tier: 1, does: 'Turns its poison into strength', fire(w, s, P, q) { if (!(P.poison > 0)) return say(w, P, q, 'no poison'); stack(w, P, q, 'liver', P.poison * [0, 1.5, 2.2, 4][s.size]); P.poison *= s.size > 1 ? 0.5 : 0; } });
  // Patience, measured on its own weapon: ready and not used for two seconds, and it's loaded. The page can show that (s.idle, S.loaded).
  help('horn', { name: 'Horn', tier: 2, does: 'Make it wait: three times as hard', fire(w, s, P, q) { const o = mine(w, P), t = P.what === 'burst' ? 99 : o ? w.t - (o.usedAt === undefined ? -99 : o.usedAt) : 99; if (t >= S.loadTime(o)) { stack(w, P, q, 'horn', [0, 2, 5.5, 17][s.size]); w.ev.push({ t: 'charged', x: q.x, y: q.y }); } } });
  S.loadTime = (o) => ((o && (S.ORGANS[o.k] || {}).cool) || 3) + 2; S.loaded = (w, o) => w.t - (o.usedAt === undefined ? -99 : o.usedAt) >= S.loadTime(o);
  help('muscle', { name: 'Muscle', tier: 1, does: 'Every step you take loads it', fire(w, s, P, q) { const v = Math.min([0, 1.3, 4.2, 14][s.size], ((s.ran || 0) / 200) * [0, 1, 3.2, 10][s.size]); s.ran = 0; if (v > 0.05) stack(w, P, q, 'muscle', v); } });
  const walk = (w, dt) => { const me = w.me; if (!me.spine || me.dead || me.dash || w.grip || w.tug) return; const d = Math.min(90, Math.hypot(me.vx || 0, me.vy || 0)) * dt; for (const s of me.spine) if (s.k === 'muscle') s.ran = Math.min(400, (s.ran || 0) + d); }; walk.lab = true; B.tickers.push(walk);
  help('fat', { name: 'Fat', tier: 1, does: 'Helps the weapons on both sides', beside: (w, o) => [1, 1.45, 2.6, 6][o.size], fire(w, s, P, q) { w.ev.push({ t: 'num', i: P.i, m: [1, 1.45, 2.6, 6][s.size], x: q.x, y: q.y, step: P.steps }); } }); // the only one that serves two keys
  help('patch', { name: 'Patchwork', tier: 2, does: 'Stronger for every different organ before it', fire(w, s, P, q) { const l = w.me.spine, seen = new Set(); l.forEach((o, i) => { if (o.k !== 'patch' && (i < P.i || s.size > 1)) seen.add(o.k); }); if (seen.size) stack(w, P, q, 'patch', [0, 0.18, 0.5, 1.5][s.size] * seen.size); } });
  help('spleen', { name: 'Spleen', tier: 2, does: 'The fewer hearts, the harder it hits', fire(w, s, P, q) { const n = Math.max(0, w.me.most - w.me.hearts); if (n) stack(w, P, q, 'spleen', n * [0, 0.45, 1.4, 4.4][s.size]); } });
  help('fever', { name: 'Fever', tier: 3, does: 'Much harder. But so are they', fire(w, s, P, q) { stack(w, P, q, 'fever', [0, 1, 3, 9][s.size]); } });
  struck.push((w, from, how, b, blocked) => { const me = w.me; if (blocked || me.hearts < 2 || !me.spine.some((s) => s.k === 'fever')) return; me.hearts--; w.ev.push({ t: 'num', i: 0, say: 'fever', x: me.x, y: me.y, step: 1 }); });
  // The three that save your skin. They count what you do with their weapon.
  help('shell', { name: 'Shell', tier: 2, does: 'Every few times, a shield', fire(w, s, P, q) { s.c = (s.c || 0) + (P.what === 'burst' ? 2 : 1); if (s.c >= [0, 4, 3, 2][s.size] && w.me.guard < s.size) { s.c = 0; w.me.guard++; w.ev.push({ t: 'guard', x: w.me.x, y: w.me.y }); } } });
  help('wings', { name: 'Wings', tier: 2, does: 'Nothing can touch you while it goes', fire(w, s, P, q) { const me = w.me, o = mine(w, P), d = (o && S.tool.WEAPONS[o.k] && S.tool.WEAPONS[o.k].wind) || 0; me.inv = Math.max(me.inv, d + [0, 0.35, 0.6, 0.9][s.size]); if (s.size > 1) me.slipT = 0; w.ev.push({ t: 'flap', x: me.x, y: me.y }); } });
  help('skitter', { name: 'Legs', tier: 1, does: 'Its weapon makes you fast', fire(w, s) { const me = w.me; me.quick = Math.max(me.quick || 0, [0, 1.1, 1.8, 2.8][s.size]); me.slipT = Math.min(me.slipT || 0, s.size > 1 ? 0 : 0.4); } });
  help('gut', { name: 'Gut', tier: 2, does: 'Hit something open, get a heart', fire(w, s, P) { P.hungry = s; } });
  // Two that press the key for you.
  help('nerve', { name: 'Raw nerve', tier: 2, does: 'Its weapon answers when you\u2019re hit', fire() {} });
  struck.push((w, from, how, b) => { const me = w.me; me.spine.slice().forEach((s, i) => { if (s.k !== 'nerve') return; alone(w, i, { what: 'hurt', share: [0, 7, 11, 16][s.size], x: from.x, y: from.y, b: b && !b.dying ? b : null, aim: { a: Math.atan2(from.y - me.y, from.x - me.x), d: 40 } }); if (s.size > 2 && b) b.dazed = Math.max(b.dazed || 0, 0.8); }); });
  help('clock', { name: 'Pacemaker', tier: 2, does: 'Presses its key by itself', fire() {} });
  const beat = (w, dt) => { const me = w.me; if (!me.spine || me.dead || (w.babies && w.babies.length) || w.pull) return; me.spine.forEach((s, i) => { if (s.k !== 'clock') return; s.wait = (s.wait === undefined ? 1 : s.wait) - dt; if (s.wait > 0) return; const j = behind(w, i), o = j < 0 ? null : me.spine[j], W = o && S.tool.WEAPONS[o.k]; if (!W || !S.target(w, me, (W.reach || 60) + 10)) { s.wait = 0.2; return; } s.wait = (W.cool || 3) * [0, 1.2, 0.9, 0.6][s.size]; alone(w, i, { what: 'tick', share: [0, 2.2, 3, 4][s.size], x: me.x, y: me.y, b: w.grip ? w.grip.b : null, aim: null }); }); }; beat.lab = true; B.tickers.push(beat); // it never asks whether this is a good moment: that's its price
  // Consumables: they stand there until their time comes.
  help('stem', { name: 'Stem cell', tier: 2, does: 'Turns into whatever is before it', fire() {} });
  const turnStem = (w) => { const me = w.me; if (!me.spine) return; const i = me.spine.findIndex((s) => s.k === 'stem' && me.spine[me.spine.indexOf(s) - 1] && me.spine[me.spine.indexOf(s) - 1].k !== 'stem'); if (i < 1 || w.tug) return; const s = me.spine[i], o = me.spine[i - 1]; me.spine.splice(i, 1); w.ev.push({ t: 'guard', x: me.x, y: me.y }); S.grow(w, o.k, s.size, true); const l = me.spine, k = l[l.length - 1]; if (k && k.k === o.k && k !== o && i < l.length - 1) { l.pop(); l.splice(i, 0, k); } w.ev.push({ t: 'grew', k: o.k, size: s.size, i, x: me.x, y: me.y }); }; B.tickers.push(turnStem);
  help('cyst', { name: 'Cyst', tier: 1, holds: true, does: 'Opens in the next world', fire() {} });
  const next0 = S.next; S.next = function (w, seed) { const n = next0.apply(this, arguments), pool = Object.keys(S.ORGANS).filter((k) => S.ORGANS[k].tier === 3 && !S.ORGANS[k].hidden); for (const s of n.me.spine) if (s.k === 'cyst') { const k = pool.splice(B.int(n, pool.length), 1)[0] || 'eye'; s.k = k; s.size = Math.min(3, s.size + 1); s.n = 0; n.ev.push({ t: 'grew', k, size: s.size, i: n.me.spine.indexOf(s), x: n.me.x, y: n.me.y }); } if (n.born) { const b = JSON.parse(n.born); b[2].spine = n.me.spine; n.born = JSON.stringify(b); } return n; };

  // ------------------------------------------------------------------ behind
  const again = (w, P, q, o) => { const s = P.last; if (s && s.k !== 'cheek' && S.ORGANS[s.k]) S.ORGANS[s.k].fire(w, s, Object.assign({}, P, { who: null, rep: 0 }, o), q); };
  // From its own place, at the same spot: two of you.
  help('twin', { name: 'Twin', tier: 2, after: true, does: 'Does it too, from where it sits', fire(w, s, P, q) { again(w, P, q, { at: { x: q.x, y: q.y }, share: P.share * [0, 0.6, 1.2, 2.4][s.size] }); } });
  // It comes back from the far end, and hits from behind.
  help('knee', { name: 'Knee', tier: 2, after: true, does: 'It flies out, and comes back again', fire(w, s, P, q) { S.tool.later(w, 0.34, () => again(w, P, q, { back: true, share: P.share * [0, 0.7, 1.4, 2.8][s.size] })); if (s.size > 2) S.tool.later(w, 0.68, () => again(w, P, q, { share: P.share })); } });
  // The whole skill once more, helpers and all.
  help('worm', { name: 'Tapeworm', tier: 3, after: true, does: 'The whole thing once more, weaker', fire(w, s, P, q) { if (P.loops >= s.size || P.steps < 1) return; P.loops++; P.share *= [0, 0.6, 0.75, 0.9][s.size]; P.mult = 1; P.plus = 0; P.next = null; P.poison = 0; P.again = 0; P.last = null; P.who = null; P.hungry = null; P.t += 0.3; P.i = (P.from || 0) - 1; say(w, P, q, 'again!'); } });
  // Combos: what you pressed before this comes along. So the order of your fingers counts, too.
  help('ear', { name: 'Ear', tier: 2, after: true, does: 'Repeats the skill you used before', fire(w, s, P, q) { const o = P.what === 'burst' ? P.loud : w.me.before; if (!o || !S.tool.WEAPONS[o.k]) return; S.tool.later(w, 0.22, () => S.ORGANS[o.k].fire(w, Object.assign({}, o, { size: Math.max(o.size, s.size) }), Object.assign({}, P, { who: null, rep: 0, share: P.share * [0, 0.55, 0.8, 1.1][s.size], echo: true }), q)); } });

  // The gut looks at what its weapon hit. Everything that lands goes through here.
  S.tool.fed = (w, P, l) => { const s = P.hungry, me = w.me; if (!s || s.full > w.t || me.hearts >= me.most) return; if (l.some((h) => h.b && !h.b.g.small && S.open && S.open(h.b))) { s.full = w.t + [0, 16, 11, 7][s.size]; me.hearts++; w.ev.push({ t: 'heal', x: me.x, y: me.y }); } };
});

}).call(self, self.DMath.mixed(self.Math));

// ---- 2-flesh.js
(function (Math) {
(function (root, make) {
  if (typeof module === 'object' && module.exports) make(require('../speck.js'), require('../brood.js'));
  else make(root.Speck, root.Brood);
})(typeof self === 'undefined' ? this : self, function (S, B) {
  'use strict';
  const { UP, TAU, say, near, ring, arc, lane, strike, later, fx, wide, weapon, struck } = S.tool, { far, clamp, roll } = B, on = (b) => (S.open ? S.open(b) : b.dazed > 0 || !!(b.act && b.act.stage === 'rest'));
  const push = (w, a, v) => { if (!w.grip && !w.me.dead) { w.me.kx += Math.cos(a) * v; w.me.ky += Math.sin(a) * v; } }, val = (P, s, v) => S.worth(P, v * UP[s.size]);
  const stun = (w, b, t, rest = 4) => { if (!b || b.dying || b.stung > w.t) return false; b.stung = w.t + rest; if (b.act && b.act.stage !== 'rest') b.act = null; b.dazed = Math.max(b.dazed || 0, t); b.wait = Math.max(b.wait || 0, 0.4); w.ev.push({ t: 'opened', x: b.segs[0].x, y: b.segs[0].y, for: t }); return true; };

  // ------------------------------------------------------------- close, quick
  weapon('claw', { name: 'Claw', tier: 1, cool: 1.4, wind: 0.07, root: 0.7, reach: 26, does: 'Quick rake. Tears limbs twice as fast', best: 'limbs',
    skill(w, s, P, o, n) { const R = (24 + 4 * s.size) * wide(P), v = val(P, s, 7), rake = (i) => { const q = i ? { x: w.me.x, y: w.me.y } : o, a = o.a + (i % 2 ? 0.35 : -0.2) * (i ? 1 : 0); fx(w, P, 'rake', { x: q.x, y: q.y, a, r: R, half: 0.95, flip: (i + n) % 2, life: 0.18 }); strike(w, P, arc(q.x, q.y, a, 0.95, R), i ? v * 0.5 : v, q, { each: (h) => (h.limb ? 2 : 1) }); }; push(w, o.a, 70); for (let i = 0; i < s.size; i++) later(w, i * 0.13, () => rake(i)); } }); // one rake, two, three
  weapon('jaw', { name: 'Jaw', tier: 1, cool: 5, reach: 34, wind: 0.42, root: 0.4, does: 'Slow heavy bite, best while it\u2019s open', best: 'an opening',
    warn: (w, s, P, o, t) => fx(w, P, 'gape', { x: o.x, y: o.y, a: o.a, r: 20 + 4 * s.size, life: t, on: w.me }),
    skill(w, s, P, o) { const R = (24 + 4 * s.size) * wide(P); push(w, o.a, 190); fx(w, P, 'snap', { x: o.x + Math.cos(o.a) * 10, y: o.y + Math.sin(o.a) * 10, a: o.a, r: R, life: 0.24 }); const l = strike(w, P, arc(o.x, o.y, o.a, 0.8, R + 8), val(P, s, 22), o, { each: (h) => (h.b && on(h.b) ? 1.6 : 1) }); if (s.size > 1 && l[0] && l[0].b && !on(l[0].b)) stun(w, l[0].b, 0.35 * s.size, 6); } }); // from size 2 on it opens what was shut
  weapon('maw', { name: 'Maw', tier: 3, holds: true, cool: 2.6, wind: 0.18, root: 0.4, reach: 24, does: 'Eats the one behind it, grows forever', best: 'a long run',
    skill(w, s, P, o, n) {
      const me = w.me, i = me.spine.indexOf(s), l = me.spine[i + 1]; s.c = (s.c || 0) + 1; if (!n && !P.back && !P.at) s.n = Math.max(0, (s.n || 1) - 1);
      if (l && i >= 0 && l.k !== 'maw' && s.c >= [0, 6, 4, 2][s.size]) { s.c = 0; const p = S.seat(w, i + 1), g = Math.round(UP[l.size] * [0, 3, 4.5, 7][(S.ORGANS[l.k] || {}).tier || 1]); s.n = (s.n || 0) + g; me.spine.splice(i + 1, 1); S.fitBody(w); w.ev.push({ t: 'gulp', x: p.x, y: p.y, r: 5, kind: 'maw', k: l.k, hue: 350, twist: 20 }); say(w, P, p, `+${g}`); }
      for (const q of w.loot) if (!q.dead && q !== w.thrown && q.t > 0.3 && far(q, o) < 34) { q.dead = true; const g = Math.round(UP[q.size] * 4); s.n = (s.n || 0) + g; w.ev.push({ t: 'gulp', x: q.x, y: q.y, r: 5, kind: 'maw', k: q.k, hue: 350, twist: 20 }); say(w, P, q, `+${g}`); break; } // a torn limb on the ground is a meal, too
      const R = (22 + 4 * s.size) * wide(P); push(w, o.a, 90); fx(w, P, 'snap', { x: o.x + Math.cos(o.a) * 9, y: o.y + Math.sin(o.a) * 9, a: o.a, r: R, life: 0.2, purple: true }); strike(w, P, arc(o.x, o.y, o.a, 0.85, R + 6), S.worth(P, (10 + (s.n || 0) * 0.55) * [0, 1, 1.7, 3][s.size]), o);
    } });

  // ------------------------------------------------------------- from afar
  weapon('spit', { name: 'Mouth', tier: 1, cool: 2.2, wind: 0.08, root: 1, reach: 140, does: 'Spits. The farther it flies, the harder', best: 'the far end of its flight',
    skill(w, s, P, o) { const k = [0, 1, 3, 5][s.size], v = val(P, s, 8) / (k > 1 ? k * 0.62 : 1); for (let i = 0; i < k; i++) { const a = o.a + (k > 1 ? (i / (k - 1) - 0.5) * (P.aim ? 0.42 : 0.3) : 0), b = B.fire(w, o.x + Math.cos(o.a) * 6, o.y + Math.sin(o.a) * 6, a, 230, P.poison ? 96 : 44, true, v * 0.7, (2.4 + 0.5 * s.size) * wide(P), 0.68); b.sick = P.poison; const v0 = v; b.tick = (W, q, dt) => { q.dmg = Math.min(v0 * 2.1, q.dmg + v0 * 2.2 * dt); q.r = Math.min(6, q.r + dt * 2.4); }; } fx(w, P, 'puff', { x: o.x + Math.cos(o.a) * 9, y: o.y + Math.sin(o.a) * 9, a: o.a, r: 7, life: 0.14 }); w.ev.push({ t: 'shoot', x: o.x, y: o.y }); push(w, o.a + Math.PI, 40); } });
  weapon('tentacle', { name: 'Tentacle', tier: 2, cool: 4.4, wind: 0.2, root: 0.2, reach: 88, does: 'Hooks what is far, pulls you there', best: 'something out of reach',
    skill(w, s, P, o) { for (const e of s.size > 2 ? [-0.2, 0, 0.2] : [0]) { const a = o.a + e, L = 78 + 8 * s.size, l = strike(w, P, lane(o.x, o.y, a, L, 9 * wide(P)), val(P, s, e ? 7 : 15), o, { first: true, each: (h) => (h.d > 42 ? 1.7 : 1) }), h = l[0], d = h ? Math.max(8, h.d - 6) : L; fx(w, P, 'hook', { x: o.x, y: o.y, a, l: d, life: 0.3, hit: !!h, on: w.me }); if (!h || e) continue; if (h.b) { if (!P.back) { const p = clamp((h.d - 14) * 9.5, 0, 620); push(w, a, p); w.me.inv = Math.max(w.me.inv, 0.3); } if (s.size > 1) stun(w, h.b, 0.4 * s.size); } else if (h.food) { h.food.kx = -Math.cos(a) * h.d * 8; h.food.ky = -Math.sin(a) * h.d * 8; } } } });
  weapon('eye', { name: 'Eye', tier: 3, cool: 6, reach: 150, wind: 0.45, root: 0.1, does: 'Beam. Hits harder down the whole body', best: 'standing in line with it',
    warn: (w, s, P, o, t) => fx(w, P, 'stare', { x: o.x, y: o.y, a: o.a, l: 150, life: t, on: w.me }),
    skill(w, s, P, o) { const W = (7 + 2.5 * s.size) * wide(P), v = val(P, s, 20), beam = (a, k) => { const q = { x: w.me.x, y: w.me.y }, p = P.back || P.at || P.what === 'burst' ? o : q; fx(w, P, 'beam', { x: p.x, y: p.y, a, l: 155, w: W, life: 0.26, on: p === q ? w.me : null }); strike(w, P, lane(p.x, p.y, a, 155, W), v * k, p, { body: true, each: (h) => 1 + 0.4 * (h.n - 1) }); }; if (s.size < 3) { beam(o.a, 1); if (s.size > 1) { later(w, 0.16, () => beam(o.a + 0.16, 0.5)); later(w, 0.16, () => beam(o.a - 0.16, 0.5)); } } else for (let i = 0; i < 4; i++) later(w, i * 0.13, () => { const t = P.aim ? w.me.a : null; beam(o.a + (t === null ? 0 : clamp(B.turn(o.a, t), -0.6, 0.6) * (i / 3)), 0.5); }); push(w, o.a + Math.PI, 90); } }); // size 3 follows where you look
  weapon('bladder', { name: 'Bladder', tier: 2, cool: 5, reach: 80, wind: 0.2, root: 0.5, does: 'Acid pool. Long things burn all along', best: 'a long body that stands still',
    skill(w, s, P, o) { const R = (15 + 4 * s.size) * wide(P), v = val(P, s, 3), put = (x, y, k) => { fx(w, P, 'lob', { x: o.x, y: o.y, tx: x, ty: y, life: 0.3 }); later(w, 0.3, () => { w.ev.push({ t: 'acid', x, y }); let c = 0; fx(w, P, 'pool', { x, y, r: R * k, life: 3.6 + 0.5 * s.size, sick: true, tick: (e, dt) => { if ((c -= dt) > 0) return; c = 0.45; strike(w, P, ring(x, y, R * k), v, { x, y }, { body: true, each: (h) => 1 + 0.35 * (h.n - 1) }); } }); }); }; put(o.tx, o.ty, 1); if (s.size > 1) for (let i = 0; i < s.size; i++) { const a = o.a + (i - (s.size - 1) / 2) * 1.5 + Math.PI / 2; put(o.tx + Math.cos(a) * R * 1.5, o.ty + Math.sin(a) * R * 1.5, 0.6); } } });
  weapon('hand', { name: 'Hand', tier: 2, cool: 4.2, wind: 0.16, root: 0.6, reach: 110, does: 'Throws your last organ. Fetch it again', best: 'something heavy at your end',
    skill(w, s, P, o, n) {
      const me = w.me, i = me.spine.indexOf(s), j = me.spine.length - 1, l = i >= 0 && j > i && !n && !P.back && !P.at && !P.threw && !(S.ORGANS[me.spine[j].k] || {}).after ? me.spine[j] : null, v = S.worth(P, l ? 20 * UP[Math.max(l.size, s.size)] : 11 * UP[s.size]), x = o.tx, y = o.ty, t = 0.12 + o.d / 420; if (l) { me.spine.pop(); S.fitBody(w); w.ev.push({ t: 'spat', k: l.k, x: o.x, y: o.y }); }
      fx(w, P, 'throw', { x: o.x, y: o.y, tx: x, ty: y, life: t, k2: l ? l.k : null }); later(w, t, () => { const R = l ? 17 + 3 * s.size : 11; strike(w, P, ring(x, y, R), v, { x, y }); fx(w, P, 'thud', { x, y, r: R, life: 0.22 }); if (!l) return; if (s.size > 1 && S.ORGANS[l.k] && S.tool.WEAPONS[l.k]) { const Q = Object.assign({}, P, { back: false, at: { x, y }, aim: null, wound: true, who: null, rep: 0, share: P.share * 0.5 }); S.ORGANS[l.k].fire(w, l, Q, { x, y, a: o.a }); } S.loot(w, l.k, l.size, x, y, o.a + Math.PI, 70, l.n); w.thrown = w.loot[w.loot.length - 1]; w.thrown.by = s.id; }); // size 2: what lands goes off as well
    } });
  B.tickers.push((w) => { const q = w.thrown; if (!q || !q.dead) return; w.thrown = null; if (w.me.cd && q.by) { w.me.cd[q.by] = Math.min(w.me.cd[q.by] || 0, 0.05); w.ev.push({ t: 'caught', x: w.me.x, y: w.me.y }); } }); // caught: the hand is ready at once

  // ------------------------------------------------------------- all around you
  weapon('spines', { name: 'Spines', tier: 1, cool: 3.4, wind: 0.14, root: 0.3, reach: 34, does: 'Quills all round. The more, the harder', best: 'being surrounded',
    skill(w, s, P, o) { const go = (R, k) => { const x = P.what === 'burst' || P.back || P.at ? o.x : w.me.x, y = P.what === 'burst' || P.back || P.at ? o.y : w.me.y; fx(w, P, 'quills', { x, y, r: R, life: 0.22, n: 12 + 4 * s.size }); strike(w, P, ring(x, y, R), val(P, s, 11) * k, { x, y }, { crumbs: true, each: (h, n) => 1 + 0.3 * Math.min(5, n - 1) + 0.1 * (h.n - 1) }); }, R = (28 + 5 * s.size) * wide(P); go(R, 1); for (let i = 1; i < s.size; i++) later(w, i * 0.24, () => go(R + 11 * i, 0.55)); w.ev.push({ t: 'quills', x: o.x, y: o.y }); } }); // rings that widen
  weapon('tail', { name: 'Tail', tier: 1, cool: 3, wind: 0.12, root: 0.6, reach: 36, does: 'Sweeps round and bats shots back', best: 'anything that shoots',
    skill(w, s, P, o) { const turnIt = (i) => { const me = w.me, x = P.back || P.at || P.what === 'burst' ? o.x : me.x, y = P.back || P.at || P.what === 'burst' ? o.y : me.y, R = (30 + 5 * s.size) * wide(P); fx(w, P, 'sweep', { x, y, a: o.a, r: R, life: 0.26, flip: i % 2 }); strike(w, P, ring(x, y, R), val(P, s, 10) * (i ? 0.5 : 1), { x, y }); let n = 0; for (const q of w.shots) if (!q.mine && Math.hypot(q.x - x, q.y - y) < R + 8) { n++; const t = near(w, q, P, 260); Object.assign(q, { mine: true, a: t ? Math.atan2(t.y - q.y, t.x - q.x) : q.a + Math.PI, v: 230, t: 0, life: 1.2, dmg: val(P, s, 6), hue: 44, r: q.r + 0.6 }); } if (n) w.ev.push({ t: 'batted', x, y, n }); }; for (let i = 0; i < s.size; i++) later(w, i * 0.26, () => turnIt(i)); } }); // one turn, two, three
  weapon('lung', { name: 'Lung', tier: 3, cool: 8, wind: 0.05, root: 0.5, reach: 60, does: 'Scream. Breaks off whatever it is doing', best: 'a big attack that is about to land',
    skill(w, s, P, o) { const R = (56 + 9 * s.size) * wide(P), half = 0.62 + 0.14 * s.size, test = arc(o.x, o.y, o.a, half, R); fx(w, P, 'cone', { x: o.x, y: o.y, a: o.a, r: R, half, life: 0.34 }); w.ev.push({ t: 'shout', x: o.x, y: o.y, r: R }); const l = strike(w, P, test, val(P, s, 9), o); for (const h of l) if (h.b) { const wind = h.b.act && h.b.act.stage === 'wind'; if (wind) { const late = h.b.act.wind - h.b.act.t < 0.4; h.b.act = null; h.b.stung = 0; stun(w, h.b, (late ? 1.1 : 0.4) + 0.35 * s.size, 3); /* the last moment before it lands pays most */ if (late) w.ev.push({ t: 'perfect', k: 'lung', x: o.x, y: o.y }); w.ev.push({ t: 'hushed', x: h.b.segs[0].x, y: h.b.segs[0].y }); } else if (s.size > 2) stun(w, h.b, 0.7, 8); } else if (h.food) { h.food.kx = Math.cos(o.a) * 260; h.food.ky = Math.sin(o.a) * 260; } w.shots = w.shots.filter((q) => q.mine || !test(q.x, q.y, 2)); } });
  weapon('tumor', { name: 'Knot', tier: 3, holds: true, cool: 3.5, wind: 0.24, root: 0.3, reach: 30, does: 'Stronger forever with every kill', best: 'taking the last hit',
    skill(w, s, P, o) { const X = P.what === 'burst' || P.back || P.at ? o : w.me, x = X.x, y = X.y, R = (24 + 4 * s.size) * wide(P); s.n = Math.max(0, (s.n || 1) - 1); const l = strike(w, P, ring(x, y, R), S.worth(P, (8 + s.n * 0.7) * UP[s.size]), { x, y }); let g = 0; for (const h of l) g += h.food ? (h.food.dead ? 2 : 0) : h.runt ? (h.runt.hp <= 0 ? 2 : 0) : h.limb && (h.limb.gone || h.limb.hp <= 0) ? 5 : h.b.hp <= 0 ? 12 : 0; if (g) { s.n += g * (s.size > 1 ? 2 : 1); say(w, P, l[0], `+${g * (s.size > 1 ? 2 : 1)}`); w.ev.push({ t: 'grown1', k: 'tumor', x, y, n: s.n }); } fx(w, P, 'throb', { x, y, r: R, life: 0.3, fed: g > 0 }); } });

  // ------------------------------------------------------------- timing
  weapon('bristle', { name: 'Bristles', tier: 1, cool: 6, root: 0, reach: 40, does: 'Guard up. Who hits you regrets it', best: 'the moment you\u2019re hit',
    skill(w, s, P, o) { const me = w.me, T = 0.7 + 0.12 * s.size, R = (34 + 5 * s.size) * wide(P); let done = false; const back = (b, k) => { done = true; me.parry = null; const v = val(P, s, 9 + 5 * me.guard) * k; fx(w, P, 'quills', { x: me.x, y: me.y, r: R, life: 0.26, n: 22 }); w.ev.push({ t: 'quills', x: me.x, y: me.y }); strike(w, Object.assign({}, P, { b: b || P.b }), ring(me.x, me.y, R), v, me); }; fx(w, P, 'ward', { x: me.x, y: me.y, r: 11, life: T, on: me }); me.parry = { until: w.t + T, f(W, from, how, b) { if (done) return false; w.ev.push({ t: 'parried', x: me.x, y: me.y }); back(b, 3.4); if (b) stun(w, b, 0.9 + 0.3 * s.size, 1); if (s.size > 2 && me.guard < 3) me.guard++; return true; } }; later(w, T, () => { if (!done) back(null, 1); }); } });
  weapon('appendix', { name: 'Appendix', tier: 1, cool: 8, wind: 0.16, root: 0.5, reach: 70, does: 'Time bomb. Sticks to what it hits', best: 'something big and slow',
    skill(w, s, P, o) { const T = [0, 2, 1.8, 1.5][s.size], e = fx(w, P, 'lob', { x: o.x, y: o.y, tx: o.tx, ty: o.ty, life: 0.26, bomb: true }); later(w, 0.26, () => { let hold = null; for (const b of w.beasts) if (!b.dying && !b.mine) for (const z of b.segs) if (!z.pop && Math.hypot(z.x - o.tx, z.y - o.ty) < z.r + 7) hold = { z, b, dx: (o.tx - z.x) * 0.6, dy: (o.ty - z.y) * 0.6 }; const m = fx(w, P, 'bomb', { x: o.tx, y: o.ty, life: T, tick: (q) => { if (hold && w.beasts.includes(hold.b)) { q.x = hold.z.x + hold.dx; q.y = hold.z.y + hold.dy; } } }), blow = (k) => { const R = (30 + 6 * s.size) * wide(P); fx(w, P, 'blast', { x: m.x, y: m.y, r: R * k, life: 0.4 }); w.ev.push({ t: 'blast', x: m.x, y: m.y, r: R * k }); strike(w, P, ring(m.x, m.y, R * k), val(P, s, 34) * k, m); }; later(w, T, () => { blow(1); if (s.size > 2) later(w, 0.35, () => blow(0.6)); }); }); } });
  weapon('stinger', { name: 'Stinger', tier: 2, cool: 6, reach: 56, wind: 0.3, root: 0.2, does: 'Last blow: adds what you just did', best: 'right after two other keys',
    skill(w, s, P, o) { const now = w.t, l = w.me.spine, i = l.indexOf(s), end = i >= 0 && l.slice(i + 1).every((q) => (S.ORGANS[q.k] || {}).after); const h = strike(w, P, lane(o.x, o.y, o.a, 54 + 5 * s.size, 7 * wide(P)), 1, o, { first: true, each: (q) => { const d = q.b ? (q.b.wounds || []).reduce((a, z) => a + (now - z.t < 2.6 ? z.v : 0), 0) : 0; return val(P, s, 9) + d * [0, 0.35, 0.5, 0.75][s.size] * (end ? 1.3 : 1); } })[0]; fx(w, P, 'sting', { x: o.x, y: o.y, a: o.a, l: h ? Math.max(12, h.d) : 56, life: 0.24, end: end || (h && h.b && (h.b.wounds || []).length > 2) }); if (h && h.b) { h.b.wounds = []; if (s.size > 1) stun(w, h.b, 0.3 * s.size, 6); } push(w, o.a, 60); } }); // a little more when nothing stands behind it

  // ------------------------------------------------------------- together with others
  weapon('sac', { name: 'Egg sac', tier: 2, cool: 7, wind: 0.18, root: 0.5, reach: 64, does: 'Lays helpers. They fight while you run', best: 'when you can\u2019t get near',
    skill(w, s, P, o) { const l = (w.pals = w.pals || []), n = 1 + s.size, d = val(P, s, 2.6) * 2 / n; fx(w, P, 'lob', { x: o.x, y: o.y, tx: o.tx, ty: o.ty, life: 0.28, egg: true }); later(w, 0.28, () => { for (let i = 0; i < n; i++) { if (l.length >= 5 + 3 * s.size) { const old = l.shift(); w.ev.push({ t: 'poof', x: old.x, y: old.y }); } const a = (i / n) * TAU; l.push({ x: o.tx + Math.cos(a) * 5, y: o.ty + Math.sin(a) * 5, t: 0, hue: P.poison ? 96 : 44, twist: 20, wait: 0.3 + 0.1 * i, a, wob: roll(w) * TAU, dmg: d, sick: P.poison }); } w.pals = l; w.ev.push({ t: 'pal', x: o.tx, y: o.ty }); }); } });
  weapon('queen', { name: 'Queen', tier: 2, cool: 4, wind: 0.1, root: 1, reach: 100, does: 'All your helpers dive where you point', best: 'many helpers',
    skill(w, s, P, o) { const l = (w.pals = w.pals || []); if (l.length < s.size) for (let i = l.length; i < s.size; i++) { l.push({ x: o.x, y: o.y, t: 0, hue: 44, twist: 20, wait: 0.5, a: 0, wob: 0, dmg: val(P, s, 1.6) }); w.ev.push({ t: 'pal', x: o.x, y: o.y }); } const v = val(P, s, 4.5); l.forEach((p, i) => later(w, 0.05 * i, () => { const h = strike(w, P, ring(o.tx, o.ty, 15), v, p, { first: true })[0]; fx(w, P, 'dive', { x: p.x, y: p.y, tx: h ? h.x : o.tx, ty: h ? h.y : o.ty, life: 0.2 }); p.x = (h ? h.x : o.tx) + Math.cos(i * 2.4) * 8; p.y = (h ? h.y : o.ty) + Math.sin(i * 2.4) * 8; p.wait = 0.4; if (s.size > 2) { p.t = Math.min(p.t, 5); p.bites = 0; } })); } });
  weapon('boil', { name: 'Boil', tier: 2, cool: 5, wind: 0.2, root: 0.5, reach: 120, does: 'All poison bursts at once', best: 'a lot of poison',
    skill(w, s, P, o) { let n = 0; for (const b of w.beasts.slice()) if (!b.dying && !b.mine && b.sick > 0.5 && b.segs.some((z) => far(z, o) < z.r + 130)) { n++; const v = b.sick * [0, 1.8, 2.6, 4][s.size] * P.mult * (1 + (P.plus || 0)), z = b.segs.reduce((q, y) => (far(y, o) < far(q, o) ? y : q)); b.sick *= Math.max(s.size > 2 ? 0.4 : 0, w.me.is && w.me.is.itch ? 0.7 : 0); b.segs.forEach((y, i) => { if (!y.pop) fx(w, P, 'pop', { x: y.x, y: y.y, r: y.r + 4, life: 0.3 + 0.05 * i, sick: true }); }); S.hurtBeast(w, b, { seg: b.segs.indexOf(z) }, v, z.x, z.y); S.gave(w, P, z, v); w.ev.push({ t: 'acid', x: z.x, y: z.y }); if (s.size > 1) strike(w, Object.assign({}, P, { poison: 0 }), ring(z.x, z.y, 40), v * 0.3, z); } if (!n) { fx(w, P, 'pop', { x: o.tx, y: o.ty, r: 10, life: 0.25, sick: true }); strike(w, Object.assign({}, P, { poison: Math.max(P.poison, 0.5) }), ring(o.tx, o.ty, 14), val(P, s, 6), o); } } });
  weapon('leech', { name: 'Leech', tier: 3, cool: 8, wind: 0.15, root: 0.7, reach: 50, does: 'Drinks as long as you stay close', best: 'staying in its face',
    skill(w, s, P, o) { const h = strike(w, P, lane(o.x, o.y, o.a, 50, 12), val(P, s, 4), o, { first: true })[0]; if (!h || !h.b) return fx(w, P, 'sting', { x: o.x, y: o.y, a: o.a, l: 48, life: 0.18 }); const b = h.b, part = h.limb, seg = Math.max(0, h.at.seg === undefined ? (part ? part.seg : 0) : h.at.seg), T = 3 + 0.4 * s.size, me = w.me; let c = 0.3; fx(w, P, 'drink', { x: me.x, y: me.y, life: T, on: me, to: () => (part && !part.gone ? part : b.segs[seg] || b.segs[b.segs.length - 1]), tick: (e, dt) => { const z = part && !part.gone ? part : b.segs[seg] || b.segs[b.segs.length - 1]; if (!w.beasts.includes(b) || b.dying || far(z, me) > z.r + 62) { e.off = true; return; } if ((c -= dt) > 0) return; c = 0.4; S.hurtBeast(w, b, part && !part.gone && !part.torn ? { part } : { seg }, val(P, s, 4.6), z.x, z.y); S.gave(w, P, z, val(P, s, 4.6)); if (e.t > T - 0.45 && !(s.full > w.t) && me.hearts < me.most) { s.full = w.t + [0, 22, 15, 9][s.size]; me.hearts++; w.ev.push({ t: 'heal', x: me.x, y: me.y }); } } }); } });
  // Remembers. With a full body it catches what you eat, so nothing falls off and the key does something else from now on.
  weapon('cheek', { name: 'Cheek pouch', tier: 2, cool: 3.4, reach: 90, does: 'Does whatever you ate last', best: 'the right snack at the right time',
    takes(w, s, k, size) { if (k === 'cheek') return false; const me = w.me, full = me.spine.length >= me.slots && me.spine.filter((o) => o.k === k && o.size === size).length < (size === 1 ? 2 : 1); if (S.tool.WEAPONS[k]) { s.mem = [{ k, size, n: 0, swing: 0, wob: 1 }].concat(s.mem || []).slice(0, s.size); w.ev.push({ t: 'num', i: me.spine.indexOf(s), say: S.ORGANS[k].name, x: me.x, y: me.y, step: 1 }); } if (full && S.tool.WEAPONS[k]) w.ev.push({ t: 'grew', k, size, i: me.spine.indexOf(s), x: me.x, y: me.y }); return full && !!S.tool.WEAPONS[k]; },
    skill(w, s, P, o, n, q) { const l = (s.mem || []).filter((m) => S.tool.WEAPONS[m.k]); if (!l.length || P.deep > 2) return S.tool.WEAPONS.claw.skill(w, s, P, o, n); l.slice(0, s.size).forEach((m, i) => later(w, i * 0.3, () => { m.n = (m.n || 0) + 1; S.ORGANS[m.k].fire(w, Object.assign(m, { size: Math.max(m.size, s.size - i) }), Object.assign({}, P, { deep: (P.deep || 0) + 1, who: null, rep: 0 }), q); })); } }); // empty, it scratches

  // For the page, while somebody drags a key: what shape to show, and how far it reaches (reach).
  const SHAPE = { claw: 'cone', jaw: 'cone', maw: 'cone', lung: 'cone', spit: 'line', tentacle: 'line', eye: 'line', stinger: 'line', leech: 'line', bladder: 'point', hand: 'point', appendix: 'point', sac: 'point', queen: 'point', spines: 'self', tail: 'self', tumor: 'self', bristle: 'self', boil: 'none', cheek: 'copy' };
  for (const k in SHAPE) if (S.ORGANS[k]) S.ORGANS[k].aim = SHAPE[k];
});

}).call(self, self.DMath.mixed(self.Math));

// ---- 8-builds.js
(function (Math) {
(function (root, make) {
  if (typeof module === 'object' && module.exports) make(require('../speck.js'), require('../brood.js'));
  else make(root.Speck, root.Brood);
})(typeof self === 'undefined' ? this : self, function (S, B) {
  'use strict';
  const { UP, struck } = S.tool, BUILDS = (S.BUILDS = {}), build = (S.build = (k, d) => { BUILDS[k] = Object.assign({ k }, d); }), is = (w, k) => !!(w.me.is && w.me.is[k]);
  // The row, read as skills: every weapon with what helps it. key: 0, 1, 2 or -1 if it has none.
  function skills(me) { const l = me.spine, out = []; let help = []; for (let i = 0; i < l.length; i++) { const O = S.ORGANS[l[i].k] || {}; if (O.after) { if (out.length) out[out.length - 1].help.push(l[i].k); } else if (O.plain) help.push(l[i].k); else { out.push({ i, k: l[i].k, size: l[i].size, help, key: out.length < 3 ? out.length : -1, s: l[i] }); help = []; } } return out; }
  // Building blocks for what a body asks for. need: what the shop should offer if this is the missing piece.
  const has = (...k) => ({ need: k, ok: (q) => q.some((o) => k.includes(o.k)) }), helped = (h, by) => ({ need: [h[0]], ok: (q) => q.some((o) => o.key >= 0 && o.help.some((x) => h.includes(x)) && (!by || by.includes(o.k))) }), both = (a, b, by) => ({ need: [a[0], b[0]], ok: (q) => q.some((o) => o.help.some((x) => a.includes(x)) && o.help.some((x) => b.includes(x)) && (!by || by.includes(o.k))) }), HEAVY = ['jaw', 'eye', 'appendix', 'stinger', 'tentacle', 'hand', 'bladder'], QUICK = ['claw', 'spit', 'maw', 'tail', 'spines', 'cheek'];
  // o in begin is the skill that is about to go off (or null for the whole body).

  build('itch', { name: 'The Itch', tip: 'Gland before a quick weapon, and a boil', with: ['spit', 'claw', 'brain', 'liver'], parts: [helped(['gland'], QUICK), has('boil')], line: 'Your poison never fades, not even when it bursts', step(w) { for (const b of w.beasts) if (b.sick > 0) { b.sick0 = Math.max(b.sick, (b.sick0 || 0) * 0.999); b.sick = Math.max(b.sick, b.sick0 * 0.9); if (b.sick0 > 0 && b.sick < b.sick0 * 0.5) b.sick0 = b.sick; } } });
  build('breath', { name: 'The Long Breath', tip: 'Horn and muscle before something heavy', with: ['jaw', 'stinger', 'eye', 'heart', 'valve'], parts: [helped(['horn'], HEAVY), both(['horn'], ['muscle', 'valve', 'heart'], HEAVY)], line: 'Loaded, your heavy blow opens the giant', begin(w, P, o) { if (o && o.help.includes('horn') && S.loaded(w, o.s)) P.opens = 0.9; } });
  build('wheel', { name: 'The Wheel', tip: 'Brain before a weapon, knee or worm behind it', with: ['knee', 'worm', 'claw', 'heart'], parts: [both(['brain'], ['worm', 'knee', 'twin'])], almost: helped(['brain']), line: 'That key is ready twice as fast', begin(w, P, o) { if (o && P.what === 'skill' && o.help.includes('brain') && o.help.some((x) => ['worm', 'knee', 'twin'].includes(x)) && w.me.cd) w.me.cd[o.s.id] *= 0.45; } });
  build('nest', { name: 'The Nest', tip: 'Egg sac and queen, both with a key', with: ['clock', 'heart', 'gland', 'brain'], parts: [has('sac'), has('queen')], line: 'They hatch by themselves', step(w, dt, m) { const me = w.me, l = (w.pals = w.pals || []); if ((m.t = (m.t || 0) - dt) > 0 || l.length >= 9 || !S.target(w, me, 130)) return; m.t = 2.4; const z = Math.max(...me.spine.filter((s) => s.k === 'sac').map((s) => s.size)), v = l.reduce((a, q) => Math.max(a, q.dmg || 0), 12 * UP[z]); l.push({ x: me.x, y: me.y, t: 0, hue: 44, twist: 20, wait: 0.4, a: 0, wob: 0, dmg: v }); w.ev.push({ t: 'pal', x: me.x, y: me.y }); } });
  build('fort', { name: 'The Fortress', tip: 'Shell before a quick weapon, and bristles', with: ['nerve', 'gut', 'spines', 'claw'], parts: [helped(['shell'], QUICK), has('bristle')], line: 'A good guard leaves two shields', step(w) { for (let i = w.ev.length - 1; i >= 0; i--) if (w.ev[i].t === 'parried' && !w.ev[i].paid) { w.ev[i].paid = true; w.me.guard = Math.min(4, w.me.guard + 2); w.ev.push({ t: 'guard', x: w.me.x, y: w.me.y }); break; } } });
  build('gullet', { name: 'The Gullet', tip: 'A maw, and something behind it to eat', with: ['cheek', 'heart', 'stem', 'valve'], parts: [has('maw'), { need: ['cheek'], ok: (q, me) => { const m = q.find((o) => o.k === 'maw'); return !!m && m.s.n >= 25; } }], line: 'What it swallows heals you', step(w, dt, m) { const s = w.me.spine.find((o) => o.k === 'maw'); if (!s) return; if (m.n !== undefined && s.n > m.n + 1 && w.me.hearts < w.me.most && !(m.full > w.t)) { m.full = w.t + 9; w.me.hearts++; w.ev.push({ t: 'heal', x: w.me.x, y: w.me.y }); } m.n = s.n; } });
  build('quilt', { name: 'The Patchwork', tip: 'Patchwork, and eight different organs', with: ['cheek', 'fat', 'ear', 'tail'], parts: [helped(['patch']), { need: [], ok: (q, me) => new Set(me.spine.map((s) => s.k)).size >= 8 }], line: 'Every kind of organ helps all the others', begin(w, P) { P.mult *= 1 + 0.1 * new Set(w.me.spine.map((s) => s.k)).size; } });
  build('voice', { name: 'One Voice', tip: 'One weapon only, with four helpers', with: ['eye', 'jaw', 'brain', 'twin', 'fat'], parts: [{ need: ['heart', 'valve', 'fat'], ok: (q) => q.length === 1 }, { need: ['heart', 'valve', 'fat'], ok: (q) => q.some((o) => new Set(o.help).size >= 4) }], line: 'No skin is too thick, and it\u2019s ready far sooner', begin(w, P, o) { if (o && P.what === 'skill' && w.me.cd) w.me.cd[o.s.id] *= 0.6; } });
  build('last', { name: 'The Last Heart', tip: 'Spleen and fever before the same weapon', with: ['nerve', 'claw', 'leech', 'wings'], parts: [helped(['spleen']), both(['spleen'], ['fever', 'nerve'])], line: 'Every wound makes all your keys ready', begin(w, P) { P.mult *= 1.3; } });
  struck.push((w, from, how, b, blocked) => { if (!blocked && is(w, 'last') && w.me.cd) for (const k in w.me.cd) w.me.cd[k] = 0.05; });
  build('cannon', { name: 'The Cannon', tip: 'A hand, and something big behind it', with: ['appendix', 'tentacle', 'muscle', 'stem'], parts: [has('hand'), { need: ['hand'], ok: (q, me) => { const i = me.spine.findIndex((s) => s.k === 'hand'), l = me.spine[me.spine.length - 1]; return (i >= 0 && me.spine.length - 1 > i && l.size > 1) || false; } }], line: 'What you throw comes back by itself', step(w) { const me = w.me, q = w.thrown; if (!q || q.dead || q.t < 0.8 || me.spine.length >= me.slots) return; const a = Math.atan2(me.y - q.y, me.x - q.x); q.vx = Math.cos(a) * 170; q.vy = Math.sin(a) * 170; if (B.far(q, me) < me.r + 8) { q.dead = true; S.grow(w, q.k, q.size, true); const l = me.spine[me.spine.length - 1]; if (l && l.k === q.k && q.n) l.n = q.n; w.ev.push({ t: 'gulp', x: q.x, y: q.y, r: 4, kind: 'loot', k: q.k, hue: 44, twist: 20 }); } } });
  build('runner', { name: 'The Runner', tip: 'Pacemaker before a weapon that shoots, and legs or muscle', with: ['spit', 'tentacle', 'wings', 'heart'], parts: [helped(['clock'], ['spit', 'tentacle', 'eye', 'hand', 'bladder', 'sac']), { need: ['muscle', 'skitter'], ok: (q) => q.some((o) => o.help.includes('muscle') || o.help.includes('skitter') || o.help.includes('wings')) }], line: 'While you run, it beats twice as fast and hard', begin(w, P) { if (P.what === 'tick' && Math.hypot(w.me.vx || 0, w.me.vy || 0) > 25) P.mult *= 2.3; }, step(w, dt) { const me = w.me; if (Math.hypot(me.vx || 0, me.vy || 0) > 25 && !w.grip) for (const s of me.spine) if (s.k === 'clock' && s.wait > 0) s.wait -= dt; } });

  const count = (w, D) => { const q = skills(w.me); let n = 0, need = []; for (const p of D.parts) if (p.ok(q, w.me)) n++; else need = need.concat(p.need || []); return { n, need: [...new Set(need)], of: D.parts.length }; };
  // The one you are nearest to being. Needs at least one organ of it in the body, or it isn't near.
  S.closest = (w) => { let best = null, bv = 0; const have = new Set(w.me.spine.map((s) => s.k)); for (const k in BUILDS) { if (is(w, k)) continue; const D = BUILDS[k], c = count(w, D), all = D.parts.flatMap((p) => p.need || []), v = c.n / c.of + 0.3 * all.filter((x) => have.has(x)).length; if (v > bv) { bv = v; best = { k, have: c.n, of: c.of, need: c.need.filter((x) => !have.has(x)) }; } } return best; };
  function look(w, m) {
    const me = w.me, key = me.spine.map((s) => s.k + s.size).join() + (me.spine.find((s) => s.k === 'maw' && s.n >= 25) ? '!' : ''); if (key === m.key) return; m.key = key; me.is = me.is || {}; m.told = m.told || {}; const q = skills(me);
    for (const k in BUILDS) { const D = BUILDS[k], c = count(w, D), on = c.n === c.of; if (on && !me.is[k]) { me.is[k] = true; w.ev.push({ t: 'online', k, name: D.name, line: D.line, x: me.x, y: me.y }); } else if (!on && me.is[k] && !(k === 'cannon' && w.thrown && !w.thrown.dead)) { delete me.is[k]; w.ev.push({ t: 'offline', k, name: D.name, x: me.x, y: me.y }); } else if (!on && !m.told[k] && (c.n === c.of - 1 && c.n > 0 || (D.almost && D.almost.ok(q, me)))) { m.told[k] = true; w.ev.push({ t: 'almost', k, name: D.name, need: c.need, tip: D.tip, line: D.line, x: me.x, y: me.y }); } }
    for (const s of me.spine) delete s.kept; for (const k of Object.keys(me.is)) { const all = BUILDS[k].parts.flatMap((p) => p.need || []); for (const o of q) if (all.includes(o.k) || o.help.some((x) => all.includes(x))) { o.s.kept = 1; for (const s of me.spine) if (all.includes(s.k)) s.kept = 1; } } // whoever belongs to a name holds on when the world falls away
  }
  const tick = (w, dt) => { const me = w.me; if (!me.spine || me.dead) return; const m = (w.named = w.named || {}); look(w, m); if (me.is) for (const k in me.is) if (BUILDS[k] && BUILDS[k].step) BUILDS[k].step(w, dt, (m[k] = m[k] || {})); };
  tick.lab = true; B.tickers.push(tick);
  S.begin = (w, P) => { const on = w.me.is; if (!on) return; let o = null; if (P.to !== undefined) o = skills(w.me).find((q) => q.i >= P.from && q.i <= P.to) || null; for (const k in on) if (BUILDS[k] && BUILDS[k].begin) BUILDS[k].begin(w, P, o); };
  // One voice goes through thick skin. The patchwork keeps its pieces.
  const skin0 = S.HOOKS.skin; if (skin0) S.HOOKS.skin = function (w, b, v, how, x, y) { if (is(w, 'voice') && how === 'organ') { const t = b.trait; b.trait = null; const r = skin0.call(this, w, b, v, how, x, y); b.trait = t; return r; } return skin0.apply(this, arguments); };
  const hurt0 = S.HOOKS.hurt; S.HOOKS.hurt = function (w) { if (!is(w, 'quilt')) return hurt0.apply(this, arguments); const l = w.me.spine.slice(), r = hurt0.apply(this, arguments); if (w.me.spine.length < l.length) { const o = l[l.length - 1]; w.me.spine = l; w.loot = w.loot.filter((q) => !(q.t === 0 && q.k === o.k)); w.ev = w.ev.filter((e) => e.t !== 'bitten'); S.fitBody(w); } return r; };
  Object.assign(S, { skills });
});

}).call(self, self.DMath.mixed(self.Math));

// ---- 8b-builds.js
(function (Math) {
(function (root, make) {
  if (typeof module === 'object' && module.exports) make(require('../speck.js'), require('../brood.js'));
  else make(root.Speck, root.Brood);
})(typeof self === 'undefined' ? this : self, function (S, B) {
  'use strict';
  if (!S || !S.build || !S.tool || S.bodies) return;
  const T = S.tool, O = S.ORGANS, BUILDS = S.BUILDS, H = S.HOOKS, TAU = Math.PI * 2, { far, turn, clamp, roll } = B, { strike, fx, ring, struck, UP } = T;
  const KEY = 7, WHOLE = 9; // what a key and the whole body are worth in speck.js
  const N = {
    skunk: { mult: 3, sick: 0.45, cloud: 28, gag: 1.1, every: 4.5, jet: 80 },
    bone: { of: 2.3, every: 8, share: 0.45, deep: 2, fast: 4, near: 34, pit: [0.1, 0.12, 12] },
    yoyo: { every: 2.2, all: 0.9, reach: 125, out: 0.2, back: 0.4 },
    pinata: { tear: [0, 0.12, 0.16, 0.22], rare: [0, 1, 1.15, 1.35, 1.6], v: 60, open: 1.1, back: 2, top: 8, soon: 1.6, candy: [0, 5, 8, 14], inv: 1, pit: 0.13 },
    sneeze: { most: 5, more: 1, along: 3, hold: 1.2, quick: 0.35, full: 2 },
    kiss: { v: 6, each: 0.16, blow: 2.2, love: 1.7, least: 5, pit: 0.175 },
    carousel: { cool: 0, round: 0.15, more: 1, from: 4, most: 5 },
    peacock: { each: 0.15, seats: 8, ring: 84 },
    divorce: { echo: 1, meet: 0.8, top: 10, gap: 0.28, open: 1.6, calm: 2.4, run: 17, tire: 5, off: 17, least: 5 },
    band: { beat: 0.7, near: 0.14, tired: 2.4, louder: 0.42, fresh: 0.07, most: 8, solo: 0.55 },
    dentist: { flee: 17, wide: 1.5, every: 5, near: 15 },
  };

  // ------------------------------------------------------------------ small tools
  // real: a world somebody plays in. The page also tries bodies out in empty ones, and the pit has its own.
  const real = (w) => w.born !== undefined, pit = (w) => !!w.side, is = (w, k) => !!(w.me.is && w.me.is[k]);
  const mem = (w, k) => { const l = w.named || (w.named = {}); return l[k] || (l[k] = {}); };
  const ev = (w, t, o) => w.ev.push(Object.assign({ t, x: w.me.x, y: w.me.y }, o));
  const busy = (w) => w.me.dead || !!w.pull || !!w.tug || !!w.mine || (w.babies || []).length > 0;
  const bare = (b) => !!(b.law && b.law.bare > 0);
  // How long it still stands open. The last one has no opening: she takes what she gets at any time.
  const left = (b) => (b.m ? 1 : S.openFor ? S.openFor(b) : S.open(b) ? 0.5 : 0), shut = (b) => left(b) <= 0.06;
  function open(w, b, secs) { if (!b || b.dying || b.m || bare(b)) return false; if (b.act && b.act.k !== 'law') b.act = null; b.dazed = Math.max(b.dazed || 0, secs); b.wait = Math.max(b.wait || 0, 0.4); return true; }
  // The nearest piece of a giant, measured from its skin. The last one is made of organs, not of segments.
  function reach(b, q) {
    let best = null, bd = 1e9; const look = (s, i, r) => { const d = Math.hypot(s.x - q.x, s.y - q.y) - r; if (d < bd) { bd = d; best = { b, s, i, d, x: s.x, y: s.y, r }; } };
    if (b.m) b.parts.forEach((p) => { if (!p.gone && !p.torn && p.r > 0) look(p, p.seg, p.r); }); else b.segs.forEach((s, i) => { if (!s.pop) look(s, i, Math.max(3, s.r)); }); return best;
  }
  const foe = (w, q, max, big) => { let best = null; for (const b of w.beasts) { if (b.dying || b.mine || b.asleep || (big && b.g.small)) continue; const h = reach(b, q); if (h && h.d < (best ? best.d : max)) best = h; } return best; };
  const face = (b) => { const G = S.giants, s = b.segs[0]; if (G && G.face0 && !b.m) { try { const f = G.face0(b); if (Number.isFinite(f.x + f.y + f.r + f.a)) return f; } catch (e) { /* a body without a face */ } } return { x: s.x, y: s.y, r: Math.max(5, s.r), a: b.ang || 0 }; };
  // Every weapon with the helpers that really stand next to it, also those without a key.
  function groups(me) { const l = me.spine, out = []; let from = 0; for (let i = 0; i < l.length; i++) { if (!S.armed(l[i])) continue; let to = i; while (l[to + 1] && O[l[to + 1].k] && O[l[to + 1].k].after) to++; out.push({ i, from, to, k: l[i].k, s: l[i] }); from = to + 1; i = to; } return out; }
  const group = (me, k) => groups(me).find((q) => q.k === k), stands = (me, h, k) => { const q = group(me, k); return !!q && me.spine.slice(q.from, q.to + 1).some((s) => s.k === h); };
  // One of your skills once more: nobody pays for it. goal: where it goes, at: where it starts.
  const free = (w, q, share, o) => { if (q) S.pulse(w, Object.assign({ what: 'skill', free: true, echo: true, now: true, i: q.from - 1, from: q.from, to: q.to, share, x: w.me.x, y: w.me.y, b: null, aim: null }, o)); };
  // All of you at once and right at its skin, for the moments in which it can't get away. f: what reach() found.
  const edge = (me, f) => { if (f.d <= 6) return undefined; const a = Math.atan2(f.y - me.y, f.x - me.x); return { x: f.x - Math.cos(a) * (f.r + 6), y: f.y - Math.sin(a) * (f.r + 6) }; };
  const allIn = (w, f, share, more) => S.pulse(w, Object.assign({ what: 'burst', free: true, now: true, x: f.x, y: f.y, b: null, aim: null, share: WHOLE * share, goal: f.s, at: edge(w.me, f) }, more));
  // The same world with somebody else's feet in it: a piece of you that does what you do, somewhere else.
  const double = (w, at, more) => Object.assign(Object.create(w.me), { x: at.x, y: at.y, a: at.a || 0, vx: 0, vy: 0, kx: 0, ky: 0, bitAt: -9 }, more);
  function as(w, who, o) { for (const k of ['soon', 'fx', 'pals']) w[k] = w[k] || []; const W = Object.create(w); W.me = who; W.pulses = []; S.pulse(W, Object.assign({ x: who.x, y: who.y, b: null, aim: null, free: true, echo: true, twice: true }, o)); S.run(W, 99); if (W.shots !== w.shots) w.shots = W.shots; }

  // ----------------------------------------------------------- what a body asks for
  // One thing per part, so that "one is missing" is always true: an organ (z: how big), or the
  // order, which is only asked for when everybody is there. say: what to do about it.
  const have = (me, k, z = 1) => me.spine.some((s) => s.k === k && s.size >= z);
  const got = (k, z = 1, say = '') => ({ need: [k], z, say, ok: (q, me) => have(me, k, z) });
  const order = (say, f, ...ks) => ({ need: [], say, ok: (q, me) => ks.some((k) => !have(me, k)) || f(me) });
  const ONLY = ['divorce', 'kiss', 'carousel', 'sneeze', 'bone', 'pinata'], build = (k, d) => { if (!ONLY || ONLY.includes(k)) S.build(k, d); }; // tools/release.py puts the names here that are finished

  // ============================================================================ easy
  // ---------------------------------------------------------------------- the skunk
  // Walk away from it and press: it comes out at your tail end, from where that is, and it stinks.
  build('skunk', {
    name: 'The Skunk', tip: 'Gland before the tail, and a bladder', line: 'Turn your back to it, then press', with: ['spines', 'muscle', 'skitter', 'liver'],
    parts: [got('tail'), got('gland'), got('bladder'), order('the gland goes before the tail', (me) => stands(me, 'gland', 'tail'), 'gland', 'tail')],
    begin(w, P) {
      if ((P.what !== 'skill' && P.what !== 'burst') || P.free) return; const me = w.me, K = N.skunk; if (pit(w)) { if (P.what === 'skill') P.poison += 0.3; return; } if (!real(w)) return;
      const end = me.body[me.body.length - 1] || me, f = foe(w, end, 74), vx = (me.vx || 0) + (me.kx || 0), vy = (me.vy || 0) + (me.ky || 0); if (!f || Math.hypot(vx, vy) < 18 || Math.abs(turn(Math.atan2(vy, vx), Math.atan2(f.y - me.y, f.x - me.x))) < 1.6) return;
      P.at = edge(end, f) || end; P.goal = f.s; P.x = f.x; P.y = f.y; P.b = null; P.aim = null; P.mult *= K.mult; P.poison += K.sick; const a = Math.atan2(vy, vx), m = mem(w, 'skunk'); me.kx += Math.cos(a) * K.jet; me.ky += Math.sin(a) * K.jet; m.up = w.t; if (P.along) return;
      ev(w, 'bodyreek', { x: end.x, y: end.y, a: Math.atan2(f.y - end.y, f.x - end.x) }); let c = 0; const x = end.x, y = end.y;
      fx(w, P, 'reek', { x, y, r: K.cloud, life: 2.4, sick: true, tick: (e, dt) => { if ((c -= dt) > 0) return; c = 0.3; for (const b of w.beasts) { if (b.dying || b.asleep || b.mine || b.m || !b.segs.some((s) => !s.pop && Math.hypot(s.x - x, s.y - y) < s.r + K.cloud)) continue; if (!(b.gagged > w.t) && shut(b) && !b.g.small && open(w, b, K.gag)) { b.gagged = w.t + K.every; ev(w, 'bodygag', { x: b.segs[0].x, y: b.segs[0].y, id: b.id }); } } } });
    },
    step(w, dt, m) { if (!pit(w) || !m.bit) return; m.bit = false; const b = w.beasts[0]; if (b) { b.sick = (b.sick || 0) + 9 + 3 * w.me.spine.length; ev(w, 'bodyreek', { x: b.segs[0].x, y: b.segs[0].y, a: 0 }); } }, // pit: whoever bites it is sorry
  });

  // ------------------------------------------------------------------- the fishbone
  // A blow from close by doesn't hurt you. You go down, get stuck, and in there all of you goes off, bones
  // first: one stab for every key you press, as many as you have organs. Big spines are big bones, and a long body
  // sticks deeper. Down there every key is ready again almost at once. Whoever presses nothing stabs once.
  build('bone', {
    name: 'The Fishbone', tip: 'Fat before the spines, a knee behind', line: 'Let it swallow you. It will choke', with: ['heart', 'bristle', 'skitter', 'boil'],
    parts: [got('spines'), got('fat'), got('knee'), order('fat before the spines, knee behind', (me) => stands(me, 'fat', 'spines') && stands(me, 'knee', 'spines'), 'spines', 'fat', 'knee')],
    begin(w, P) { const q = pit(w) ? null : mem(w, 'bone').in; if (q && P.what === 'skill' && !P.free && !P.along) q.want = Math.min(2, (q.want || 0) + 1); }, // every key you press in there is one stab
    step(w, dt, m) {
      const me = w.me, K = N.bone; if (pit(w)) { if (!m.bit) return; m.bit = false; if (m.wait > w.t) return; m.wait = w.t + K.pit[2]; const x = w.side.foe, f = foe(w, me, 999); if (!f) return; x.stun = Math.max(x.stun || 0, K.pit[0]); free(w, group(me, 'spines'), K.pit[1], { goal: f.b.segs[0], at: { x: f.b.segs[0].x + 6, y: f.b.segs[0].y } }); ev(w, 'bodychoke', { x: f.b.segs[0].x, y: f.b.segs[0].y }); return; } // pit: every few bites it chokes on you
      const q = m.in; if (!q) return; const b = q.b; q.t += dt; if (b.dying || !w.beasts.includes(b) || bare(b) || q.t > K.of || busy(w)) { cough(w, m); return; }
      const f = face(b), c = Math.cos(f.a), s = Math.sin(f.a), x = f.x - c * f.r * 0.3, y = f.y - s * f.r * 0.3; me.x = x; me.y = y; me.vx = me.vy = me.kx = me.ky = 0; me.inv = Math.max(me.inv, 0.25); me.dash = null; b.dazed = Math.max(b.dazed || 0, K.of - q.t + 0.45); b.speed = 0; for (const k in me.cd) me.cd[k] -= dt * K.fast; /* press everything in there: it is ready again at once */
      me.body.forEach((o, i) => { const l = 7 * (i + 1), v = Math.sin(w.t * 15 - i * 0.9) * Math.min(7, i * 1.3); o.x = x + c * l - s * v; o.y = y + s * l + c * v; o.a = f.a + Math.PI; }); // the rest of you hangs out of its mouth
      if ((q.stab = (q.stab === undefined ? 0.12 : q.stab) - dt) > 0 || (q.n && !(q.want > 0))) return; q.want = Math.max(0, (q.want || 0) - 1); const long = clamp(me.spine.length, 4, 10); q.stab = q.gap = (K.of - 0.2) / long; q.n = (q.n || 0) + 1; const big = q.big = Math.max(1, ...me.spine.filter((o) => o.k === 'spines').map((o) => o.size)); { const h = reach(b, me); if (h) allIn(w, h, K.share * big * Math.pow((long / 7), K.deep), { echo: true, b }); } ev(w, 'bodystab', { x: f.x, y: f.y, r: f.r, n: q.n, big, k: (me.spine[(q.n - 1) % me.spine.length] || {}).k, id: b.id });
    },
  });
  function swallowed(w, from, how, b) {
    const me = w.me, m = mem(w, 'bone'), K = N.bone; if (m.in) return true; if (!b || b.dying || b.mine || b.m || b.g.small || bare(b) || m.wait > w.t || busy(w) || !w.beasts.includes(b)) return false; const h = reach(b, me); if (!h || h.d > K.near) return false;
    m.in = { b, t: 0 }; m.wait = w.t + K.of + K.every; me.hits++; me.inv = Math.max(me.inv, 0.5); me.dash = null; me.charge = 0; me.holding = false; if (w.grip) w.grip = null; open(w, b, K.of + 0.4); const f = face(b); ev(w, 'bodychoke', { x: f.x, y: f.y, r: f.r, id: b.id, hue: b.g.hue, twist: b.g.twist }); return true;
  }
  function cough(w, m, a) { const q = m.in, me = w.me; m.in = null; if (!q) return; const f = face(q.b), e = a === undefined || a === null ? f.a : a; if (w.beasts.includes(q.b)) { me.x = f.x + Math.cos(e) * (f.r + 8); me.y = f.y + Math.sin(e) * (f.r + 8); } me.kx = Math.cos(e) * 270; me.ky = Math.sin(e) * 270; me.a = e; me.inv = Math.max(me.inv, 0.8); m.wait = w.t + N.bone.every; ev(w, 'bodycough', { a: e, id: q.b.id }); }

  // --------------------------------------------------------------------- the yo-yo
  // The string is always on it. Slip away, and it pulls you back in with your jaw open and everything you have
  // behind it. The farther you were, the harder.
  build('yoyo', {
    name: 'The Yo-Yo', tip: 'Muscle before a tentacle, and a jaw', line: 'Slip away and you snap back, jaw first', with: ['heart', 'horn', 'skitter', 'valve'],
    parts: [got('tentacle'), got('muscle'), got('jaw'), order('the muscle goes before the tentacle', (me) => stands(me, 'muscle', 'tentacle'), 'muscle', 'tentacle')],
    begin(w, P) { if (pit(w) && P.what === 'skill' && !P.free) mem(w, 'yoyo').again = 0.75; },
    step(w, dt, m) {
      const me = w.me, K = N.yoyo, jaw = group(me, 'jaw') || groups(me)[0]; if (pit(w)) { if (!(m.again > 0) || (m.again -= dt) > 0) return; const f = foe(w, me, 999); if (!f || !jaw) return; const a = Math.atan2(f.y - me.y, f.x - me.x), d = Math.max(0, f.d + f.r - 18); free(w, jaw, 0.75, { goal: f.s, at: { x: me.x + Math.cos(a) * d, y: me.y + Math.sin(a) * d } }); ev(w, 'bodysnap', { x: f.x, y: f.y, a }); return; } // pit: it lets go and is back again
      const G = m.go; if (!G) return; G.t += dt; const b = G.b; if (b.dying || !w.beasts.includes(b) || busy(w) || w.grip) { m.go = null; return; } if (G.t < K.out) return;
      const f = reach(b, me); if (!f) { m.go = null; return; } if (!G.from) { G.from = { x: me.x, y: me.y }; G.far = Math.max(0, f.d); ev(w, 'bodywhip', { tx: f.x, ty: f.y }); }
      const u = Math.min(1, (G.t - K.out) / K.back), a = Math.atan2(G.from.y - f.y, G.from.x - f.x), k = u < 0.35 ? 0 : Math.pow(((u - 0.35) / 0.65), 1.7), tx = f.x + Math.cos(a) * (f.r + me.r - 1), ty = f.y + Math.sin(a) * (f.r + me.r - 1); me.x = G.from.x + (tx - G.from.x) * k; me.y = G.from.y + (ty - G.from.y) * k; me.vx = me.vy = me.kx = me.ky = 0; me.a = a + Math.PI; me.inv = Math.max(me.inv, 0.14); G.u = u; if (u < 1) return;
      m.go = null; m.wait = w.t + K.every; allIn(w, f, K.all + Math.min(K.all, G.far / 90), { echo: true, b }); m.bounce = { a, t: 0.03 }; ev(w, 'bodysnap', { a: a + Math.PI, far: G.far, x: f.x + Math.cos(a) * f.r, y: f.y + Math.sin(a) * f.r });
    },
  });
  function whip(w, a) { const me = w.me, m = mem(w, 'yoyo'), K = N.yoyo; if (m.go || m.wait > w.t || busy(w)) return; const f = foe(w, me, K.reach, true); if (!f || Math.abs(turn(a, Math.atan2(f.y - me.y, f.x - me.x))) < 1) return; m.go = { b: f.b, t: 0 }; }

  // =========================================================================== rarer
  // -------------------------------------------------------------------- the piñata
  // Whatever hits you knocks something off, and it bursts. Nothing of it comes back: when only the
  // two that make the name are left, the next one is a heart, like for everybody else. For a moment the whole
  // of you is ready, and hits twice as hard; after the second one in the same world four times, then six, then eight.
  build('pinata', {
    name: 'The Pi\u00f1ata', tip: 'A big fat right behind your head, and a cheek pouch', line: 'Hits cost organs, not hearts. Hit back', with: ['appendix', 'claw', 'spines', 'gland'],
    parts: [got('fat', 2, 'the fat has to be big'), got('cheek'), order('the fat goes right behind your head', (me) => me.spine[0].k === 'fat', 'fat')],
    begin(w, P) { const m = mem(w, 'pinata'), K = N.pinata; if (P.what !== 'burst' || P.free || pit(w) || !(w.t - m.hit < K.soon)) return; m.hit = -9; const x = Math.min(K.top, K.back * (m.lost || 1)); P.share *= x; const f = foe(w, w.me, 80, true); if (f) { P.goal = f.s; P.at = edge(w.me, f); P.now = true; P.x = f.x; P.y = f.y; } ev(w, 'bodypay', { x2: x, a: Math.atan2(P.y - w.me.y, P.x - w.me.x) }); }, // payback, right after a hit: twice as hard, and after the next one four times, and six, and eight
    step(w, dt, m) { // pit: what is torn off it bursts over whoever tore it
      if (!pit(w)) return; const l = w.me.spine; if (m.was && l.length < m.was.length) { const f = foe(w, w.me, 999); for (const q of m.was) if (!l.includes(q[0]) && f) { strike(w, { what: 'skill', mult: 1, plus: 0, share: 1, mix: 1, i: 0, steps: 1, total: 0, poison: 0 }, ring(f.x, f.y, 9), N.pinata.v * N.pinata.pit * Math.pow(UP[q[0].size], 0.7), f, { first: true }); ev(w, 'bodypop', { k: q[0].k, size: q[0].size, x: q[1], y: q[2] }); } } m.was = l.map((s, i) => { const q = w.me.body[i] || w.me; return [s, q.x, q.y]; });
    },
  });
  const PAPER = new Set(['fat', 'cheek']);
  function pop(w, from, how, b) {
    const me = w.me, K = N.pinata, l = me.spine; let i = l.length - 1; while (i >= 0 && PAPER.has(l[i].k)) i--; if (i < 0 || busy(w) || me.guard > 0) return false;
    const o = l[i], q = S.seat(w, i), at = { x: q.x, y: q.y, a: q.a || 0 }, a = Math.atan2(me.y - from.y, me.x - from.x), f = b && !b.dying && !b.asleep ? reach(b, me) : foe(w, me, 90); l.splice(i, 1); S.fitBody(w); me.hits++; me.kx = Math.cos(a) * 130; me.ky = Math.sin(a) * 130; me.dash = null; me.inv = Math.max(me.inv, K.inv);
    ev(w, 'bodypop', { k: o.k, size: o.size, x: at.x, y: at.y, tx: f ? f.x : at.x, ty: f ? f.y : at.y, left: l.filter((s) => !PAPER.has(s.k)).length }); S.crumbs(w, me.x, me.y, K.candy[o.size]);
    if (f && !f.b.g.small) open(w, f.b, K.open); if (f) { const mix = 1 + new Set(l.concat(o).filter(S.armed).map((s) => s.k)).size, P = { what: 'skill', mult: 1, plus: 0, share: KEY * 0.4, mix, i, steps: 1, total: 0, poison: 0, free: true }; if (f.b.m || f.b.g.small || !S.giants) strike(w, P, ring(f.x, f.y, 26), S.worth(P, K.v * UP[o.size]), f); else S.giants.wound(w, f.b, K.tear[o.size] * K.rare[(O[o.k] || {}).tier || 1], f.x, f.y); }
    S.reload(w, 1.2, 1); { const m = mem(w, 'pinata'); m.hit = w.t; m.lost = (m.lost || 0) + 1; } for (const g of struck) g(w, from, how, b, true); return true; // it stands open, every key is ready and so is all of you at once: hit back
  }

  // -------------------------------------------------------------------- the sneeze
  // You may press whenever you like. As long as it is shut, everything stays in.
  // Too far for a claw when it opens? Then the claw comes out right in front of it. What flies starts at your
  // nose, because it gets harder on the way. And whatever has no key of its own comes out with the rest.
  build('sneeze', {
    name: 'The Sneeze', tip: 'Valve before a lung, and a gland', line: 'What you press stays in until it opens', with: ['heart', 'horn', 'spit', 'claw', 'clock'],
    parts: [got('lung'), got('valve'), got('gland'), order('the valve goes before the lung', (me) => stands(me, 'valve', 'lung'), 'valve', 'lung')],
    begin(w, P) {
      const m = mem(w, 'sneeze'); if (P.loose || P.free) return; if (pit(w)) { if (P.what === 'skill') { m.n = Math.min(5, (m.n || 0) + 1); P.share *= 0.8; } else if (P.what === 'burst') { P.share *= 1 + 0.4 * (m.n || 0); ev(w, 'bodysneeze', { n: m.n || 0, a: w.me.a, tx: P.x, ty: P.y }); m.n = 0; } return; } // pit: it saves up, and the whole body is a sneeze
      if (!real(w) || P.what === 'hurt') return; const f = foe(w, w.me, 210, true); if (!f || !shut(f.b)) return; const l = m.l || (m.l = []), i = w.pulses.indexOf(P); if (i < 0) return; w.pulses.splice(i, 1); if (l.length >= N.sneeze.most) l.shift(); l.push(P); m.idle = 0; m.new = true; ev(w, 'bodyhold', { n: l.length });
    },
    step(w, dt, m) {
      if (pit(w) || !m.l || !m.l.length) return; const me = w.me, f = foe(w, me, 230, true); if (!f) { if ((m.idle = (m.idle || 0) + dt) > 3) { m.l = []; ev(w, 'bodylost', { n: 0 }); } return; } if (shut(f.b) || busy(w)) return;
      const l = m.l, a = Math.atan2(f.y - me.y, f.x - me.x), near = { x: f.x - Math.cos(a) * (f.r + 7), y: f.y - Math.sin(a) * (f.r + 7) }, far1 = (P) => { let r = 0; for (let i = P.from || 0; i <= (P.to === undefined ? me.spine.length - 1 : P.to); i++) { const s = me.spine[i]; if (s && S.armed(s)) r = Math.max(r, O[s.k].reach || 30); } return f.d > r - 10; }; m.l = []; m.out = w.t; me.a = a; me.kx -= Math.cos(a) * 60 * l.length; me.ky -= Math.sin(a) * 60 * l.length;
      if (l.length > 3) open(w, f.b, N.sneeze.hold); l.forEach((P, i) => { P.loose = true; P.now = true; P.goal = f.s; P.b = null; P.aim = null; if (far1(P)) P.at = near; P.t = i * 0.05; P.mult *= 1 + N.sneeze.more * (l.length - 1); P.x = f.x; P.y = f.y; w.pulses.push(P); }); const kit = S.kitOf(me).map((q) => q.k), more = groups(me).filter((q) => !kit.includes(q.k)); more.forEach((q, i) => free(w, q, KEY * N.sneeze.along * (1 + N.sneeze.more * (l.length - 1)), { loose: true, goal: f.s, x: f.x, y: f.y, t: (l.length + i) * 0.05, at: far1(q) ? near : undefined })); /* what has no key comes out too */ if (l.length >= N.sneeze.most) allIn(w, f, N.sneeze.full, { loose: true }); ev(w, 'bodysneeze', { n: l.length, full: l.length >= N.sneeze.most, along: more.length, a, tx: f.x, ty: f.y, d: f.d + f.r });
    },
  });

  // ---------------------------------------------------------------------- the kiss
  // No keys. Whatever you bite gets everything you are.
  const plainOnes = (me) => new Set(me.spine.filter((s) => O[s.k] && O[s.k].plain).map((s) => s.k)), arms = (me) => me.spine.filter((s) => S.armed(s)), HELP = ['heart', 'valve', 'muscle', 'brain', 'gland', 'liver', 'spleen', 'twin', 'knee', 'wings', 'fat'];
  build('kiss', {
    name: 'The Kiss', tip: 'Five different helpers, and no weapon', line: 'All of you is behind your bite', with: ['heart', 'valve', 'muscle', 'brain', 'liver', 'gland', 'spleen', 'knee'],
    parts: [{ need: ['heart', 'valve', 'muscle'], say: 'one more helper', ok: (q, me) => plainOnes(me).size >= N.kiss.least }, { need: [], say: (me) => `now let go of your ${O[arms(me)[0].k].name.toLowerCase()}`, ok: (q, me) => !arms(me).length }],
    mine: (me) => (arms(me).length < 2 ? plainOnes(me).size : 0), miss: (me) => HELP.filter((k) => O[k] && !plainOnes(me).has(k)), early: (me) => arms(me).length > 1 || plainOnes(me).size < N.kiss.least - 1,
    begin(w, P) { // the whole body at once: it blows a kiss
      if (P.what !== 'burst' || P.free) return; const i = w.pulses.indexOf(P); if (i >= 0) w.pulses.splice(i, 1); const me = w.me, m = mem(w, 'kiss'); if (pit(w) || !real(w)) { const f = foe(w, { x: P.x, y: P.y }, 999); if (f) kiss(w, f, P.share * (pit(w) ? N.kiss.pit : 1)); return; }
      const f = foe(w, me, 190, true); if (!f) { me.fury = 1; return; } m.blown = { b: f.b, x: me.x, y: me.y, t: 0, share: P.share * N.kiss.blow }; ev(w, 'bodyblow', { a: Math.atan2(f.y - me.y, f.x - me.x) });
    },
    step(w, dt, m) {
      for (const s of w.me.spine) s.kept = 1; const q = m.blown; if (!q) return; q.t += dt; const b = q.b, h = w.beasts.includes(b) && !b.dying ? reach(b, q) : null; if (!h || q.t > 4) { m.blown = null; return; } const f = b.m ? h : face(b), a = Math.atan2(f.y - q.y, f.x - q.x), v = (60 + q.t * 160) * dt; q.x += Math.cos(a) * v; q.y += Math.sin(a) * v; if (h.d > 3) return;
      m.blown = null; open(w, b, N.kiss.love); b.smitten = w.t + N.kiss.love; ev(w, 'bodylove', { x: q.x, y: q.y, id: b.id }); kiss(w, reach(b, q), q.share);
    },
  });
  const LIPS = { k: 'kiss', size: 1, n: 0, swing: 0, t: 0, wob: 0, id: 'kiss' };
  T.weapon('kiss', { name: 'Kiss', hidden: true, tier: 1, cool: 1, reach: 90, does: 'A very good kiss', best: 'a face', skill(w, s, P, o, n) { const v = S.worth(P, N.kiss.v * (1 + N.kiss.each * w.me.spine.length)), l = strike(w, P, ring(o.tx, o.ty, 7), v, o, { first: true })[0]; fx(w, P, 'smack', { x: l ? l.x : o.tx, y: l ? l.y : o.ty, a: o.a, r: 6 + Math.min(9, Math.log2(1 + P.mult) * 2.4), life: 0.34 }); if (l && l.b) ev(w, 'bodykiss', { x: l.x, y: l.y, a: o.a, n, id: l.b.id, back: !!P.back }); } });
  function kiss(w, f, share) { // every helper in front of it, the lips, and then those that stand behind their weapon
    const me = w.me, l = me.spine, m = mem(w, 'kiss'), P = { i: 0, t: 0, what: 'skill', mix: Math.max(1, plainOnes(me).size), mult: 1, plus: 0, share, again: 0, poison: 0, dir: 1, turns: 0, bends: 0, next: null, top: 0, loud: null, loops: 0, steps: 0, total: 0, last: null, since: 0, x: f.x, y: f.y, b: f.b, goal: f.s, now: true, free: true, echo: true, aim: null }, rested = w.t - (m.at === undefined ? -99 : m.at) > 3.4; m.at = w.t; if (!me.is || !l.length) return;
    const use = (s, i) => { P.i = i; P.steps++; s.swing = 0.22; s.n = (s.n || 0) + 1; const q = S.seat(w, i); w.ev.push({ t: 'fire', i, k: s.k, x: q.x, y: q.y, step: P.steps, size: s.size, again: 0 }); O[s.k].fire(w, s, P, q); };
    const round = () => { l.forEach((s, i) => { if (!O[s.k].plain || O[s.k].after || (s.k === 'horn' && !rested)) return; use(s, i); if (O[s.k].beside) P.mult *= O[s.k].beside(w, s, P); }); const n = 1 + P.again; for (let k = 0; k < n; k++) O.kiss.fire(w, LIPS, P, me); P.last = LIPS; };
    round(); const loops = P.loops; l.forEach((s, i) => { if (O[s.k].after && s.k !== 'worm') use(s, i); }); const worm = l.findIndex((s) => s.k === 'worm'); if (worm >= 0 && P.loops === loops) { use(l[worm], worm); P.who = null; T.later(w, 0.3, () => { if (!me.dead) round(); }); }
  }

  // ------------------------------------------------------------------ the carousel
  // The helpers keep their seats, the weapons go round: whatever you have just used goes to the end, and the
  // next one sits down behind the helpers it left. So your best ones belong in front of the first seat. When
  // every kind has had its turn, everybody goes off once, and the more of you sit on it, the harder.
  const kinds = (me) => new Set(arms(me).map((s) => s.k)).size;
  build('carousel', {
    name: 'The Carousel', tip: 'A tapeworm, and five different weapons', line: 'What you used goes to the back', with: ['claw', 'spit', 'spines', 'tail', 'jaw', 'tentacle'],
    parts: [got('worm'), { need: ['claw', 'spit', 'spines', 'tail'], say: 'one more kind of weapon', ok: (q, me) => kinds(me) >= N.carousel.most }],
    mine: (me) => (have(me, 'worm') ? 2 : 0) + (kinds(me) > 3 ? 1 : 0), miss: (me) => (have(me, 'worm') ? ['claw', 'spit', 'spines', 'tail', 'jaw', 'tentacle', 'bladder', 'appendix'].filter((k) => O[k] && !have(me, k)) : ['worm']),
    begin(w, P) { if (pit(w) && P.what === 'skill') mem(w, 'carousel').wait = 1; },
    step(w, dt, m) {
      for (const s of w.me.spine) if (S.armed(s)) s.kept = 1; const me = w.me, l = me.spine; if (m.spin > 0) m.spin = Math.max(0, m.spin - dt * 3); if (w.pulses.length) return;
      if (pit(w)) { if (!m.wait) return; m.wait = 0; const g = groups(me).pop(); if (!g || !g.from) return; const q = l.splice(g.from); l.unshift(...q); m.spin = 1; ev(w, 'bodyturn', { n: q.length }); return; } // pit: whoever stands last gets bitten, so nobody stands there for long
      if (!m.turn || !m.turn.length || !real(w)) return; const k = m.turn.shift(), at = []; l.forEach((s, i) => { if (S.armed(s)) at.push(i); }); const all1 = at.map((i) => l[i]), gone = all1.filter((s) => s.k === k), rest = all1.filter((s) => s.k !== k); if (!gone.length || !rest.length) return; rest.concat(gone).forEach((s, j) => { l[at[j]] = s; }); m.spin = 1;
      const kit = S.kitOf(me), up = kit[kit.length - 1]; if (up && me.cd[up.id] > 0) me.cd[up.id] *= N.carousel.cool; /* whatever comes up is ready */ const all = new Set(arms(me).map((s) => s.k)), had = (m.had = (m.had || []).filter((q) => all.has(q))); if (!had.includes(k)) had.push(k); ev(w, 'bodyturn', { n: gone.length, k, had: had.length, of: all.size });
      if (had.length >= all.size && all.size > N.carousel.from) { const K = N.carousel, all1 = l.filter((s) => s.k !== 'worm').length; m.had = []; m.spin = 1.6; m.rounds = (m.rounds || 0) + 1; ev(w, 'bodyround', { n: all1 }); const h = foe(w, me, 90, true); if (h) allIn(w, h, K.round + K.more * Math.pow(Math.max(0, all1 - K.most), 0.75), { round: true }); } // once round: everybody at the same time, and the more of you sit on it, the harder
    },
  });

  // ------------------------------------------------------------------- the peacock
  // Small animals come and sit in a ring around the fight. Each of them is one eye in your tail.
  build('peacock', {
    name: 'The Peacock', tip: 'Wings before an eye, and a tail', line: 'The more of them watch, the harder you hit', with: ['heart', 'horn', 'brain', 'lung'],
    parts: [got('eye'), got('wings'), got('tail'), order('the wings go before the eye', (me) => stands(me, 'wings', 'eye'), 'wings', 'eye')],
    begin(w, P) { if (P.what === 'eat') return; const m = mem(w, 'peacock'); P.mult *= 1 + N.peacock.each * (pit(w) ? 3 : m.n || 0); if (P.what === 'skill' || P.what === 'burst') { m.show = w.t; for (const q of m.l || []) if (q.fan) q.fan.hop = 0.5; } },
    step(w, dt, m) {
      if (pit(w)) { m.n = 8; return; } // pit: the house is always full
      const me = w.me, b = w.boss, K = N.peacock, l = (m.l = (m.l || []).filter((q) => !q.dead && !q.bolt && q.fan && w.food.includes(q))), on = b && !b.asleep && !b.dying && w.beasts.includes(b) && !busy(w); if (!on) { for (const q of l) q.fan = null; m.l = []; m.n = Math.max(0, (m.n || 0) - dt * 4); if (m.n < 0.5) m.n = 0; else m.n = Math.round(m.n * 100) / 100; return; }
      const mid = m.c || (m.c = { x: (me.x + b.segs[0].x) / 2, y: (me.y + b.segs[0].y) / 2 }), k = Math.min(1, dt * 0.9); mid.x += ((me.x + b.segs[0].x) / 2 - mid.x) * k; mid.y += ((me.y + b.segs[0].y) / 2 - mid.y) * k; m.a = (m.a || 0) + dt * 0.05;
      if ((m.t = (m.t || 0) - dt) <= 0 && l.length < K.seats) { m.t = 0.45; let best = null, bd = 340; for (const q of w.food) { if (!q.k || q.dead || q.bolt || q.fan || q.cash || !q.m) continue; const d = far(q, mid); if (d < bd) { bd = d; best = q; } } if (best) { const taken = new Set(l.map((q) => q.fan.i)); let i = 0; while (taken.has(i)) i++; best.fan = { i, x: best.x, y: best.y, c: mid, hop: 0 }; usher(best); l.push(best); } }
      let n = 0; for (const q of l) { const a = m.a + (q.fan.i / K.seats) * TAU; let x = mid.x + Math.cos(a) * K.ring, y = mid.y + Math.sin(a) * K.ring * 0.9; const e = Math.hypot(x, y); if (e > w.R - 22) { x *= (w.R - 22) / e; y *= (w.R - 22) / e; } q.fan.x = x; q.fan.y = y; q.fan.hop = Math.max(0, q.fan.hop - dt); const d = Math.hypot(q.x - x, q.y - y); q.fan.in = d < 34; if (q.fan.in) n++; } for (const q of w.food) if (q.cash && q.cash.stage === 'stand' && !q.dead && far(q, mid) < 130) n++;
      n = Math.min(K.seats, n); if (n > (m.n || 0)) ev(w, 'bodyfan', { n }); m.n = n;
    },
  });
  // Whoever has a seat goes there and stares. Every kind keeps its own mind for everything else.
  function usher(q) { const D = S.KINDS[q.kind]; if (!D || D.ushered || !D.mind) return; const mind = D.mind; D.ushered = true; D.mind = function (w, o, dt) { if (!o.fan || o.bolt || o.dead) return mind.apply(this, arguments); sit(w, o, dt); }; }
  function sit(w, q, dt) { const F = q.fan, m = q.m, dx = F.x - q.x, dy = F.y - q.y, d = Math.hypot(dx, dy); m.t += dt; m.d = far(q, w.me); m.to = Math.atan2(w.me.y - q.y, w.me.x - q.x); m.fear = 0; m.panic = 0; if (d > 6) { q.a = Math.atan2(dy, dx); q.v = Math.min(96, 20 + d * 2.4); m.walk += q.v * dt; m.z = Math.abs(Math.sin(m.t * 13)) * 3; m.f = dx < 0 ? -1 : 1; } else { q.v = 0; m.f = F.c.x < q.x ? -1 : 1; m.z = F.hop > 0 ? Math.abs(Math.sin(F.hop * 12.6)) * 6 : 0; } q.home = { x: F.x, y: F.y, r: 20 }; }
  const harm0 = S.harm; S.harm = function (w, q) { if (q && q.fan && w.me && is(w, 'peacock')) { q.fan.hop = 0.5; return false; } return harm0.apply(this, arguments); }; // you don't shoot your audience

  // ========================================================================= legends
  // ------------------------------------------------------------------- the divorce
  // It takes the back half of you and goes to the other side of the giant, and does whatever you do.
  // It isn't very fast. Run after it: when you two meet, all of you goes off once for every organ that comes
  // back, and every time harder than the last: one, two, three, four.
  build('divorce', {
    name: 'The Divorce', tip: 'The other head, a twin, and five organs', line: 'Your back half runs off. Catch it', with: ['heart', 'spit', 'eye', 'skitter'],
    parts: [got('other'), got('twin'), { need: [], say: 'five organs, then it can leave', ok: (q, me) => me.spine.length >= N.divorce.least }], mine: (me) => (have(me, 'other') ? 2 : 0) + (have(me, 'twin') && (me.slots || 0) > 6 ? 1 : 0), early: (me) => !have(me, 'other') && (me.slots || 0) < 7,
    begin(w, P) {
      if (P.what !== 'skill' || P.free || P.twice) return; const m = mem(w, 'divorce'), K = N.divorce; if (pit(w)) { const f = foe(w, w.me, 999), end = w.me.body[w.me.body.length - 1]; if (f && end) S.pulse(w, { what: 'skill', free: true, echo: true, twice: true, i: (P.from || 0) - 1, from: P.from, to: P.to, share: P.share * 0.32, x: P.x, y: P.y, b: P.b, at: { x: end.x, y: end.y } }); return; } // pit: no room to move out, so both ends bite
      const X = m.ex; if (!X || !real(w)) return; const f = foe(w, X, 120); if (f) as(w, X.me, { what: 'skill', slot: P.slot, i: (P.from || 0) - 1, from: P.from, to: P.to, share: P.share * K.echo, aim: { a: Math.atan2(f.y - X.y, f.x - X.x), d: Math.hypot(f.y - X.y, f.x - X.x) } }); X.did = 0.3;
    },
    step(w, dt, m) {
      if (pit(w)) return; const me = w.me, K = N.divorce, L = me.body, G = m.hug; if (G && (G.t -= dt) <= 0) { G.i++; G.t = K.gap; if (G.i > G.n || busy(w) || G.b.dying || !w.beasts.includes(G.b)) m.hug = null; else { ev(w, 'bodyhug', { i: G.i, n: G.n }); const h = reach(G.b, me); if (h) allIn(w, h, K.meet * Math.min(K.top, (G.i * (G.i + 1)) / 2), { meet: true }); } }
      const f = busy(w) || me.spine.length < 3 ? null : foe(w, me, m.ex ? 190 : 120, true); m.calm = Math.max(0, (m.calm || 0) - dt); let X = m.ex;
      if (!f || f.b.m) { if (X && (!f || f.b.m)) { m.ex = null; ev(w, 'bodyback', {}); } return; } const b = f.b, C = middle(b);
      if (!X) { if (m.calm > 0) return; const k = Math.ceil(me.spine.length / 2), h = L[k] || L[L.length - 1] || me, end = L[L.length - 1] || me; X = m.ex = { k, b, x: end.x, y: end.y, a: Math.atan2(end.y - me.y, end.x - me.x), t: 0, run: 0, did: 0, body: [], me: null }; X.th = Math.atan2(X.y - C.y, X.x - C.x); X.me = double(w, X); ev(w, 'bodyleave', { x: h.x, y: h.y, k }); }
      X.t += dt; X.did = Math.max(0, X.did - dt); X.b = b; X.k = Math.min(X.k, Math.max(1, me.spine.length - 1)); const mine = Math.atan2(me.y - C.y, me.x - C.x), gap = turn(mine, X.th), want = Math.abs(gap) > 3 ? X.th : mine + Math.PI * Math.sign(gap || 1), fast = X.far ? (K.run * (X.t > K.tire ? 0.4 : 1)) / Math.max(26, X.R || 26) : 3, v = clamp(turn(X.th, want), -fast * dt, fast * dt); X.th += v;
      let R = 0; for (const s of b.segs) if (!s.pop) { const u = (s.x - C.x) * Math.cos(X.th) + (s.y - C.y) * Math.sin(X.th), p = Math.abs((s.y - C.y) * Math.cos(X.th) - (s.x - C.x) * Math.sin(X.th)); if (p < s.r + 12) R = Math.max(R, u + s.r); } X.R = X.R === undefined ? Math.max(20, Math.hypot(X.x - C.x, X.y - C.y)) : X.R + (R + K.off - X.R) * Math.min(1, dt * 3);
      let gx = C.x + Math.cos(X.th) * X.R, gy = C.y + Math.sin(X.th) * X.R; const e = Math.hypot(gx, gy); if (e > w.R - 12) { gx *= (w.R - 12) / e; gy *= (w.R - 12) / e; } const dx = gx - X.x, dy = gy - X.y, d = Math.hypot(dx, dy), go = Math.min(d, (X.far ? 118 : 210) * dt); if (d > 0.01) { X.x += (dx / d) * go; X.y += (dy / d) * go; } X.run = go / Math.max(dt, 1e-4); const look = X.run > 14 ? Math.atan2(dy, dx) : Math.atan2(C.y - X.y, C.x - X.x); X.a += clamp(turn(X.a, look), -dt * 8, dt * 8); Object.assign(X.me, { x: X.x, y: X.y, a: X.a });
      let p = X; for (let i = L.length - 1; i >= X.k; i--) { const q = X.body[i] || (X.body[i] = { x: L[i].x, y: L[i].y, a: 0 }), g = Math.hypot(p.x - q.x, p.y - q.y), a = g > 0.5 ? Math.atan2(p.y - q.y, p.x - q.x) : X.a; if (g > 7) { q.x = p.x - Math.cos(a) * 7; q.y = p.y - Math.sin(a) * 7; } q.a = a; p = q; } X.body.length = L.length; // its head is your tail end, so whoever sat last now sits first
      if (Math.abs(gap) > 2) X.far = true; // it has been on the other side: from now on it can be caught
      if (X.far && !w.grip && far(me, X) < 15) { const n = Math.max(1, L.length - X.k); m.ex = null; m.calm = K.calm + n * K.gap; m.met = w.t; m.hug = { n, i: 0, t: 0, b }; open(w, b, K.open + n * K.gap); S.reload(w, 1.5, 0.08); ev(w, 'bodymeet', { x: X.x, y: X.y, id: b.id, n }); } // it is caught between you two
    },
  });
  const apart = (w) => { const X = w.named && w.named.divorce && w.named.divorce.ex, L = w.me.body; if (!X || X.body.length !== L.length) return; for (let i = X.k; i < L.length; i++) { const q = X.body[i]; if (q) { L[i].x = q.x; L[i].y = q.y; L[i].a = q.a; } } }; // the body has just been pulled together again (brood.js): not this half
  const middle = (b) => { let x = 0, y = 0, n = 0; for (const s of b.segs) if (!s.pop) { x += s.x; y += s.y; n++; } return n ? { x: x / n, y: y / n } : { x: b.segs[0].x, y: b.segs[0].y }; };

  // -------------------------------------------------------------- the one-man band
  // There is a beat. You see it; if the music is on, it is the music's (bodies-page.js hands it over
  // as Speck.bodies.music). A key on the beat is always ready, one press a beat. In a row it gets
  // louder, and every eighth is a solo: all of you, once.
  build('band', {
    name: 'The One-Man Band', tip: 'King\u2019s heart before a weapon, a lung, a knee', line: 'On the beat every key is ready', with: ['ear', 'claw', 'spit', 'tail'],
    parts: [got('drum'), got('lung'), got('knee'), order('the king\u2019s heart goes before a weapon', (me) => groups(me).some((q) => me.spine.slice(q.from, q.i).some((s) => s.k === 'drum')), 'drum')],
    mine: (me) => (have(me, 'drum') ? 2 : 0) + (have(me, 'lung') && have(me, 'knee') ? 1 : 0),
    begin(w, P) { const m = mem(w, 'band'); if (m.boost && P.what === 'skill' && !P.free) P.mult *= m.boost; },
    step(w, dt, m) {
      const K = N.band; if (pit(w)) { if ((m.t = (m.t === undefined ? K.beat : m.t) - dt) > 0) return; m.t += K.beat; m.count = (m.count || 0) + 1; const l = groups(w.me), q = l[m.count % Math.max(1, l.length)], f = foe(w, w.me, 999); ev(w, 'bodybeat', { n: 4 }); if (!q || !f) return; const a = Math.atan2(f.y - w.me.y, f.x - w.me.x), d = Math.max(0, f.d + f.r - 16); free(w, q, 0.2, { goal: f.s, at: { x: w.me.x + Math.cos(a) * d, y: w.me.y + Math.sin(a) * d } }); return; } // pit: it just plays
      const q = tempo(w); if (m.u !== undefined && q.u < m.u - 0.4) { m.count = (m.count || 0) + 1; if (m.done !== undefined && m.count - m.done > 5) m.n = Math.max(0, (m.n || 0) - 1); ev(w, 'bodybeat', { n: Math.min(K.most, m.n || 0), secs: q.secs }); } m.u = q.u; m.secs = q.secs;
    },
  });
  function tempo(w) { const q = S.bodies.music && real(w) ? S.bodies.music() : null; return q && q.secs > 0.2 && q.u >= 0 ? q : { u: (w.t / N.band.beat) % 1, secs: N.band.beat }; }
  const off = (q) => Math.min(q.u, 1 - q.u) * q.secs; // seconds to the nearest beat
  let inside = 0; const step0 = S.step; S.step = function (w) { inside++; try { return step0.apply(this, arguments); } finally { inside--; apart(w); } }; // what is pressed in there, no hand has pressed
  const cast0 = S.cast; S.cast = function (w, n, aim) {
    const me = w.me; if (!me.is || !real(w) || inside) return cast0.apply(this, arguments); let r;
    if (is(w, 'band')) {
      const K = N.band, m = mem(w, 'band'), q = (S.kitOf(me) || [])[n], t = tempo(w), at = (m.count || 0) + (t.u > 0.5 || (m.u !== undefined && t.u < m.u - 0.4) ? 1 : 0), hit = q && off(t) <= K.near && m.done !== at; if (!hit) { r = cast0.apply(this, arguments); if (r && m.done !== at) { m.n = Math.floor((m.n || 0) / 2); ev(w, 'bodywrong', { n: m.n }); } return turned(w, n, r); }
      const had = me.cd[q.id] || 0, loud = Math.min(K.most, m.n || 0); m.boost = had > 0.05 ? clamp((t.secs / q.cool) * (K.tired + K.louder * loud), 0.1, 1.5) : 1 + K.fresh * loud; delete me.cd[q.id]; try { r = cast0.apply(this, arguments); } finally { m.boost = 0; } if (had > 0.05) me.cd[q.id] = had; if (!r) return r;
      m.done = at; m.n = (m.n || 0) + 1; ev(w, 'bodynote', { n: m.n, i: n, k: q.k }); if (m.n % 8 === 0) { ev(w, 'bodysolo', { n: m.n }); S.pulse(w, { what: 'burst', free: true, x: me.x, y: me.y, b: null, aim: aim || null, share: WHOLE * K.solo }); } return turned(w, n, r);
    }
    r = cast0.apply(this, arguments); return turned(w, n, r);
  };
  function turned(w, n, r) { if (r && is(w, 'sneeze')) { const s = mem(w, 'sneeze'), q = (w.me.kit || [])[n]; if (q && s.new) { s.new = false; if (w.me.cd[q.id] > 0) w.me.cd[q.id] *= N.sneeze.quick; } } // what stays in is ready again sooner
    if (r && is(w, 'carousel')) { const q = (w.me.kit || [])[n], m = mem(w, 'carousel'); if (q) (m.turn = m.turn || []).push(q.k); } return r; }

  // ------------------------------------------------------------------- the dentist
  // It would rather be somewhere else. Get close, and it has to open wide; what you do then pulls one.
  build('dentist', {
    name: 'The Dentist', tip: 'Hundred hands, a stinger, and a big jaw', line: 'It runs from you. Catch it', with: ['skitter', 'claw', 'muscle', 'horn'],
    parts: [got('hundred'), got('stinger'), got('jaw', 2, 'the jaw has to be big')],
    mine: (me) => (have(me, 'hundred') ? 2 : 0) + (have(me, 'stinger') && have(me, 'jaw', 2) ? 1 : 0),
    begin(w, P) { if (pit(w) && P.what === 'burst') { const x = w.side.foe; x.stun = Math.max(x.stun || 0, 1); ev(w, 'bodywiden', {}); } },
    step(w, dt, m) {
      const me = w.me, K = N.dentist; if (pit(w)) { const x = w.side.foe; if (x.state === 'circle') x.hunger = Math.max(0, x.hunger - dt * 0.13); return; } // pit: whoever it is thinks twice before every bite
      const b = w.boss; m.wait = Math.max(0, (m.wait || 0) - dt); m.wide = Math.max(0, (m.wide || 0) - dt); if (!b || b.dying || b.asleep || b.mine || b.m || !w.beasts.includes(b) || busy(w)) return; const h = reach(b, me); if (!h) return; b.scared = w.t;
      if (m.pull) { const p = m.pull; m.pull = null; const l = b.parts.filter((q) => !q.gone && !q.torn).sort((x, y) => far(x, p) - far(y, p))[0]; ev(w, 'bodytooth', { x: p.x, y: p.y, k: l ? l.k : '' }); S.crumbs(w, p.x, p.y, 3); if (l) B.strike(w, b, { part: l, seg: l.seg }, l.hp * 9 + 99, 'limb', l.x, l.y); else S.hurtBeast(w, b, { seg: h.i }, b.maxHp * 0.012, p.x, p.y); if (b.dying) return; }
      if (bare(b) || !shut(b)) return; if (h.d < K.near && m.wait <= 0 && open(w, b, K.wide)) { m.wait = K.every; m.wide = K.wide; m.due = true; const f = face(b); ev(w, 'bodywiden', { x: f.x, y: f.y, id: b.id, secs: K.wide }); return; }
      if (b.act || b.tug || b.dazed > 0 || h.d > 170 || (w.grip && w.grip.b === b)) return; const s = b.segs[0], away = Math.atan2(s.y - me.y, s.x - me.x), e = Math.hypot(s.x, s.y), rim = clamp((e - (w.R - 74)) / 50, 0, 1), side = Math.sign(turn(Math.atan2(s.y, s.x), away)) || 1, a = away + turn(away, Math.atan2(s.y, s.x) + side * 1.75) * rim, vx = Math.cos(a) * K.flee * dt, vy = Math.sin(a) * K.flee * dt; b.ang += clamp(turn(b.ang, a), -dt * 7, dt * 7); if (e < w.R - 30 || rim > 0.3) for (const q of b.segs) { q.x += vx; q.y += vy; }
    },
  });
  { const f = H.dealt; H.dealt = function (w, b, v, how, x, y) { const r = f ? f.apply(this, arguments) : undefined; if (w.me && w.me.is && w.me.is.dentist && !pit(w) && how !== 'chew' && how !== 'limb' && b === w.boss) { const m = mem(w, 'dentist'); if (m.due && m.wide > 0) { m.due = false; m.pull = { x, y }; } } return r; }; }

  // ============================================================== where they hook in
  const first = () => { const f = H.hurt; H.hurt = function (w, from, how, b) {
    if (!real(w) || !w.me.is) return f.apply(this, arguments); if (is(w, 'bone') && swallowed(w, from, how, b)) return true; if (is(w, 'pinata') && pop(w, from, how, b)) return true; const X = is(w, 'divorce') && w.named && w.named.divorce && w.named.divorce.ex; if (!X) return f.apply(this, arguments);
    const l = w.me.spine.slice(), r = f.apply(this, arguments), o = l[l.length - 1]; if (w.me.spine.length === l.length - 1 && !w.me.spine.includes(o)) { w.me.spine.push(o); S.fitBody(w); w.loot = w.loot.filter((q) => !(q.t === 0 && q.k === o.k)); w.ev = w.ev.filter((e) => e.t !== 'bitten'); } return r; // whoever has left can't be bitten off you
  }; };
  { let hung = false; const world0 = S.world; S.world = function () { if (!hung) { hung = true; first(); } return world0.apply(this, arguments); }; } // when the first world is made everybody else has loaded: a crust or a giant's rule may only have what we leave
  { const f = H.lunge; H.lunge = function (w) { const m = w.named && w.named.bone, y = w.named && w.named.yoyo; if (m && m.in) { m.in.want = Math.min(2, (m.in.want || 0) + 1); return false; } if (y && y.go) return false; return f ? f.apply(this, arguments) : true; }; }
  { const f = H.bite; H.bite = function (w, o) { const r = f && f.apply(this, arguments); if (o.what === 'bite' && o.b && !o.b.dying && w.me.is && is(w, 'kiss') && !pit(w)) { const p = o.at && o.at.part, s = p && !p.gone && !p.torn ? p : o.b.m ? null : o.b.segs[o.at && o.at.seg !== undefined ? o.at.seg : 0], h = s ? { b: o.b, s, x: s.x, y: s.y, r: s.r } : reach(o.b, w.me); if (h) kiss(w, h, KEY); } return r; }; }
  { const f = S.slip; S.slip = function (w, a) { const m = w.named && w.named.bone; if (m && m.in) { cough(w, m, Number.isFinite(a) ? a : Math.hypot(w.me.mx, w.me.my) > 0.12 ? Math.atan2(w.me.my, w.me.mx) : null); return true; } if (w.named && w.named.yoyo && w.named.yoyo.go) return false; const held = w.grip, r = f.apply(this, arguments); if (r && !held && !w.grip && real(w) && is(w, 'yoyo')) whip(w, Math.atan2(w.me.ky, w.me.kx)); return r; }; }
  // Told whenever something hits you. In the pit that is a bite, and what comes of it happens in the next step.
  struck.push((w, from, how, b, blocked) => {
    const on = w.me.is; if (!on || !w.named) return; if (pit(w)) { for (const k of ['skunk', 'bone']) if (on[k] && !blocked) mem(w, k).bit = true; return; } if (blocked) return;
    const s = w.named.sneeze; if (on.sneeze && s && s.l && s.l.length) { ev(w, 'bodylost', { n: s.l.length }); s.l = []; } if (on.band && w.named.band) w.named.band.n = 0;
    const p = w.named.peacock; if (on.peacock && p && p.l) for (const q of p.l.slice(-2)) { q.fan = null; q.bolt = 0.001; q.hp = 1e9; q.t = -60; ev(w, 'bodyboo', { x: q.x, y: q.y }); }
  });
  // After the jaw has closed you fly off again. And who isn't somebody any more lets go of everything.
  const tick = (w, dt) => {
    const me = w.me, l = w.named; if (!l || !me || !me.spine) return; const y = l.yoyo; if (y && y.bounce && (y.bounce.t -= dt) <= 0) { me.kx = Math.cos(y.bounce.a) * 190; me.ky = Math.sin(y.bounce.a) * 190; me.inv = Math.max(me.inv, 0.35); y.bounce = null; }
    if (l.bone && l.bone.in && (!is(w, 'bone') || me.dead)) cough(w, l.bone); if (y && y.go && !is(w, 'yoyo')) y.go = null; if (l.divorce && l.divorce.ex && (!is(w, 'divorce') || me.dead)) { l.divorce.ex = null; } if (l.sneeze && l.sneeze.l && !is(w, 'sneeze')) l.sneeze.l = []; if (l.peacock && l.peacock.l && !is(w, 'peacock')) { for (const q of l.peacock.l) q.fan = null; l.peacock.l = null; l.peacock.n = 0; }
    if (real(w)) hints(w, l);
  };
  tick.lab = true; B.tickers.push(tick);

  // ------------------------------------------------------------- what is still missing
  // The nearest name, for every one of them, old and new. A part that only wants another order is
  // nearly nothing, a monster is a long way off.
  const FAR = [0, 1, 1.15, 1.6, 2.6], tier = (k) => (O[k] || {}).tier || 1;
  function gone(D, me, q) { const l = D.parts.filter((p) => !p.ok(q, me)), own = new Set(me.spine.map((s) => s.k)), need = D.miss && l.some((p) => (p.need || []).length) ? D.miss(me) : [...new Set(l.flatMap((p) => p.need || []))].filter((k) => !own.has(k) || l.some((p) => p.z > 1 && p.need[0] === k)); return { l, need, own }; }
  S.closest = (w) => {
    const me = w.me, q = S.skills(me); let best = null, bv = -1e9; for (const k in BUILDS) {
      if (is(w, k)) continue; const D = BUILDS[k], all = D.parts, { l, need, own } = gone(D, me, q), list = [...new Set(all.flatMap((p) => p.need || []))], mine = D.mine ? D.mine(me) : list.filter((x) => own.has(x)).length; if (!mine || !l.length) continue;
      let v = 0.22 * Math.min(4, mine); for (const p of l) v -= !(p.need || []).length ? 0.3 : p.z > 1 && own.has(p.need[0]) ? 0.8 : FAR[Math.min(4, Math.min(...p.need.map(tier)))]; if (v > bv) { bv = v; best = { k, have: all.length - l.length, of: all.length, need, say: sayOf(l, me) }; }
    } return best;
  };
  const sayOf = (l, me) => { const p = l.length === 1 ? l[0] : null; if (!p || !p.say) return ''; return typeof p.say === 'function' ? p.say(me) : p.say; };
  // One step away, and it isn't an organ you could go and find: say what it is instead.
  function hints(w, l) {
    const me = w.me; for (let i = w.ev.length - 1; i >= 0; i--) { const e = w.ev[i]; if (e.t !== 'almost' || e.told) continue; e.told = true; const D = BUILDS[e.k]; if (!D) continue; if (D.early && D.early(me)) { w.ev.splice(i, 1); if (l.told) l.told[e.k] = false; continue; } const g = gone(D, me, S.skills(me)); e.need = g.need; e.say = sayOf(g.l, me) || (g.need.length ? '' : D.tip.replace(/^./, (c) => c.toLowerCase())); }
    const key = me.spine.map((s) => s.k + s.size).join(); if (l.hint === key) return; l.hint = key; const said = l.said || (l.said = {}); let q = null; for (const k in BUILDS) { const D = BUILDS[k]; if (is(w, k) || said[k] > w.t || !D.parts.some((p) => p.say && !(p.need || []).length)) continue; q = q || S.skills(me); const g = gone(D, me, q); if (g.l.length !== 1 || (g.l[0].need || []).length || (D.early && D.early(me)) || w.ev.some((e) => e.t === 'almost' && e.k === k)) continue; said[k] = w.t + 25; ev(w, 'almost', { k, name: D.name, need: [], say: sayOf(g.l, me), tip: D.tip, line: D.line, told: true }); }
  }
  S.bodies = { N, music: null, tempo, reach, foe, face, left, groups, group, middle, mem, tired: (w) => { const m = w.named && w.named.bone; return m ? Math.max(0, (m.wait || 0) - w.t) : 0; } };
});

}).call(self, self.DMath.mixed(self.Math));

// ---- families.js
(function (Math) {
(function (S, B) {
  'use strict';
  if (!S || S.fam || !S.ORGANS) return;
  const { roll, far, turn, clamp } = B, TAU = Math.PI * 2, H = S.HOOKS, O = S.ORGANS, STEPS = [3, 5, 7, 9], KEYS = [];
  const FAM = (S.FAMILIES = {}), ev = (w, t, o) => w.ev.push(Object.assign({ t }, o));

  // ------------------------------------------------------------------ who belongs where
  const family = (k, d) => { FAM[k] = Object.assign({ k, lines: {}, organs: [] }, d); KEYS.push(k); for (const o of d.organs) if (O[o]) { const l = (O[o].fam = O[o].fam || []); if (!l.includes(k)) l.push(k); } for (const o in O) if (O[o].fam && O[o].fam.includes(k) && !FAM[k].organs.includes(o)) FAM[k].organs.push(o); }; // an organ that says fam: ['teeth'] itself is in, too
  const at = (w, k) => (w.me.famAt && w.me.famAt[k]) || 0, st = (w, k) => { const l = (w.fams = w.fams || {}); return l[k] || (l[k] = {}); };
  const stepOf = (n) => (n >= 9 ? 9 : n >= 7 ? 7 : n >= 5 ? 5 : n >= 3 ? 3 : 0);
  // What else may count: functions (me, n) => ({ teeth: 1 }), or me.famPlus for something that stays.
  const plus = [];
  // Different organs, not copies. A wild one counts for whatever you have most of, a big wild one twice.
  function count(me, extra) {
    const n = {}, seen = new Set(), l = me.spine || []; let wild = 0, top = null; for (const k of KEYS) n[k] = 0;
    for (const s of extra ? l.concat({ k: extra, size: 1 }) : l) { const o = O[s.k]; if (!o || seen.has(s.k)) continue; seen.add(s.k); if (o.wild) { wild += Math.max(1, Math.min(2, ...l.filter((q) => q.k === s.k).map((q) => q.size))); continue; } for (const f of o.fam || []) n[f]++; }
    if (me.famPlus) for (const k in me.famPlus) if (n[k] !== undefined) n[k] += me.famPlus[k]; for (const f of plus) { const q = f(me, n); for (const k in q) if (n[k] !== undefined) n[k] += q[k]; }
    for (const k of KEYS) if (n[k] > (top ? n[top] : 0) || (top && n[k] === n[top] && me.famTop === k)) top = k;
    if (top && n[top]) n[top] += wild; return { n, top, wild };
  }
  // What eating this one would do for you: for every family it is in, how many you'd have and where that is on the way.
  function gain(me, k) {
    const a = count(me).n, b = count(me, k), out = []; for (const f of KEYS) if (b.n[f] > a[f]) out.push({ k: f, n: b.n[f], to: STEPS.find((v) => v >= b.n[f]) || 9, step: stepOf(b.n[f]) > stepOf(a[f]) ? stepOf(b.n[f]) : 0 }); return out;
  }
  function look(w) { // has something changed about you?
    if (w.famOff) { w.me.famAt = {}; return; } const me = w.me, key = me.spine.map((s) => s.k + (O[s.k] && O[s.k].wild ? s.size : '')).join() + (me.famPlus ? JSON.stringify(me.famPlus) : '') + (me.aug ? me.aug.have.join() : ''); if (key === w.famKey) return; const first = w.famKey === undefined; w.famKey = key;
    const c = count(me), was = me.famAt || {}, now = {}; me.fam = c.n; if (c.top) me.famTop = c.top; for (const k of KEYS) { const s = stepOf(c.n[k]); if (s) now[k] = s; }
    const held = w.famHeld || (w.famHeld = {}), said = w.famSaid || (w.famSaid = {}); // a step stays for a moment after you lost it: long enough to fetch the piece, or for a hand that throws your last one
    for (const k of KEYS) { const a = was[k] || 0; if (!first && !me.dead && (now[k] || 0) < a) { if (!held[k]) held[k] = w.t + 2.5; if (w.t < held[k]) { now[k] = a; w.famRe = Math.min(w.famRe || 1e9, held[k]); } else delete held[k]; } else if (held[k]) delete held[k]; } me.famAt = now;
    for (const s of me.spine) { const kin = (O[s.k].fam || []).some((f) => now[f] >= 5) || !!(O[s.k].wild && c.top && now[c.top] >= 5); if (kin) s.kin = true; else delete s.kin; }
    for (const k of KEYS) { const a = was[k] || 0, b = now[k] || 0; if (b > a) { me.famBest = Math.max(me.famBest || 0, b); const again = w.t - said[k + b] < 30; said[k + b] = w.t; if (!first) ev(w, 'famup', { k, step: b, n: c.n[k], again, name: FAM[k].name, line: FAM[k].lines[b], x: me.x, y: me.y }); if (FAM[k].up) FAM[k].up(w, st(w, k), b, first); } else if (b < a) { ev(w, 'famdown', { k, step: a, now: b, x: me.x, y: me.y }); if (FAM[k].down) FAM[k].down(w, st(w, k), b); } }
  }

  // ------------------------------------------------------------------------ what hooks where
  // A family may have: up, down (a step came or went), step (every frame), bite (your teeth hit),
  // slip, slipping, cast, burst, begin (a pulse starts), hurt (true: that one didn't count), lunge.
  // How hard a kind hits at three, five and seven, all of them side by side: tools/even.js measures
  // the same player with the same giants, and this is where the difference is taken out again.
  const HARD = { teeth: { 3: 1.9, 5: 1, 7: 1.1 }, limbs: { 3: 1.8, 5: 2, 7: 1.9 }, hide: { 3: 1.2, 5: 2, 7: 1.7 }, slime: { 3: 0.3, 5: 0.85, 7: 1.35 }, blood: { 3: 1.2, 5: 1.2, 7: 1.35 }, nerves: { 3: 1, 5: 0.85, 7: 1.25 }, brood: { 3: 0.9, 5: 1, 7: 1.2 } }; let who = null;
  const each = (w, what, ...a) => { let r; const was = who; if (w.me && w.me.famAt) for (const k in w.me.famAt) { const F = FAM[k]; if (F && F[what]) { who = k; const v = F[what](w, st(w, k), w.me.famAt[k], ...a); if (v !== undefined) r = v; } } who = was; return r; };
  const tick = (w, dt) => { const me = w.me; if (!me || !me.spine || !w.skin) return; if (w.famRe && w.t >= w.famRe) { w.famRe = 0; w.famKey += '!'; } look(w); flying(w, dt); if (me.dead || w.pull) return; if (me.famAt) { each(w, 'step', dt); her(w, dt); } if (S.fam.more) for (const f of S.fam.more) f(w, dt); };
  tick.lab = true; B.tickers.push(tick);
  { const f = S.begin; S.begin = (w, P) => { if (f) f(w, P); if (w.me.famAt) each(w, 'begin', P); }; }
  { const f = H.hurt; H.hurt = function (w, from, how, b) { if (w.me.famAt && each(w, 'hurt', from, how, b)) return true; const h = w.me.hearts, r = f.apply(this, arguments); if (w.me.hearts < h) each(w, 'lost', h - w.me.hearts, b); return r; }; }
  { const f = H.bite; H.bite = function (w, o) { const r = f && f.apply(this, arguments); each(w, 'bite', o); return r; }; }
  { const f = H.lunge; H.lunge = function (w) { if (!w.babies.length && each(w, 'lunge')) return false; return f ? f.apply(this, arguments) : true; }; }
  { const f = S.slip; if (f) S.slip = function (w, a) { const g = w.grip, r = f.apply(this, arguments); if (r && !g && !w.grip) each(w, 'slip', Math.atan2(w.me.ky, w.me.kx)); return r; }; }
  { const f = S.cast; if (f) S.cast = function (w, n, aim) { const r = f.apply(this, arguments); if (r) each(w, 'cast', n, aim); return r; }; }
  { const f = S.burst; if (f) S.burst = function (w, aim) { each(w, 'before', aim); const r = f.apply(this, arguments); if (r) each(w, 'burst', aim); return r; }; }

  // From five on they hold on to each other when the world falls away, however small they are.
  { const f = S.holds; S.holds = (s) => !!s.kin || f(s); }
  { const f = S.next; S.next = function (w, seed) {
    const me = w.me, stay = me.spine.filter((s) => s.kin), v = f.apply(this, arguments), q = v.me; q.famAt = Object.assign({}, me.famAt); q.famTop = me.famTop; q.famBest = me.famBest; if (!stay.length) return v;
    const had = q.spine.slice(), out = []; for (const s of me.spine) { const i = had.findIndex((o) => o.k === s.k && o.size === s.size); if (i >= 0) out.push(had.splice(i, 1)[0]); else if (s.kin) out.push(Object.assign({}, s, { swing: 0, t: 0, v: undefined, host: undefined })); }
    q.spine = out.concat(had).slice(0, q.slots); S.fitBody(v); for (const p of q.body) { p.x = q.x; p.y = q.y; } if (v.born) { const l = JSON.parse(v.born); if (l[2]) { l[2].spine = q.spine.map((s) => Object.assign({}, s)); v.born = JSON.stringify(l); } } return v;
  }; }

  // ------------------------------------------------------------------------- small tools
  const awake = (b) => !b.dying && !b.mine && !b.asleep && !b.m, live = (w) => w.beasts.filter(awake);
  // f is a share of what it has: a step means the same in the first world and in the seventh.
  // The nines are slowed down a little: nobody should miss one because it was over in a second.
  function hit(w, b, f, x, y, on, nine) {
    if (!b || b.dying || b.mine || b.m) return; if (who && HARD[who]) f *= HARD[who][at(w, who)] || 1; if (nine) { if (b.famT0 === undefined) b.famT0 = w.t; if (!b.g.small && 1 - b.hp / b.maxHp > 0.2 + (w.t - b.famT0) / 6.5) f *= 0.12; b.done = b.done || 'bite'; }
    const s = on || B.touching(b, x, y, 8) || { seg: 0 }; S.hurtBeast(w, b, s, Math.max(5, b.maxHp * f), x, y);
  }
  const gap = (b, q) => { let d = 1e9; for (const s of b.segs) if (!s.pop) d = Math.min(d, far(s, q) - s.r); return d; };
  const closest = (w, q, max) => { let best = null, bd = max; for (const b of live(w)) { const d = gap(b, q); if (d < bd) { bd = d; best = b; } } return best; };
  const nearSeg = (b, q) => { let i = -1, bd = 1e9; b.segs.forEach((s, n) => { if (s.pop) return; const d = far(s, q) - s.r; if (d < bd) { bd = d; i = n; } }); return i; };
  const stun = (b, t) => { b.act = null; b.dazed = Math.max(b.dazed || 0, t); b.wait = Math.max(b.wait || 0, 0.3); };
  const push = (w, a, v) => { w.me.kx = Math.cos(a) * v; w.me.ky = Math.sin(a) * v; };
  // The last one is a ring of your own organs, not a row of segments (plugins/mother-1-rules.js).
  // Whatever you are made of goes on while you fight her, at the organ next to you: the further
  // you got in a kind, the harder.
  function her(w, dt) {
    const me = w.me, b = w.beasts.find((q) => q.m && !q.dying); if (!b || !b.parts) return; const M = st(w, 'her'); if (w.grip || me.dash) M.on = 1.2; else M.on = Math.max(0, (M.on || 0) - dt); if (!(M.on > 0) || (M.t = (M.t || 0) - dt) > 0) return; M.t = 0.5; let f = 0; for (const k in me.famAt) f += { 3: 0.01, 5: 0.02, 7: 0.04, 9: 0.09 }[me.famAt[k]] || 0; // a share of one organ of hers, twice a second
    let p = null, bd = 46; for (const q of b.parts) if (!q.gone && !q.torn && q.r > 0 && !(q.q && q.q.guard && f < 0.04)) { const d = Math.hypot(q.x - me.x, q.y - me.y) - q.r; if (d < bd) { bd = d; p = q; } } if (!p || !f) return; ev(w, 'famnip', { x: p.x, y: p.y, a: Math.atan2(p.y - me.y, p.x - me.x), hue: 44, twist: -24 }); f = p.q && p.q.guard ? 0.15 : Math.min(0.12, f); /* seven of a kind cracks a shell */ if (p.q && p.q.can !== undefined) p.q.can += f; /* she only takes so much a second, however strong you are: this comes on top */ S.hurtBeast(w, b, { part: p, seg: 0 }, Math.max(6, (b.m.unit || 1000) * f), p.x, p.y);
  }
  // Throws a whole giant through the air. It lands on something.
  function hurl(w, b, a, v, t) { b.famFly = { a, v, t, T: t, up: 18, spin: (roll(w) - 0.5) * 9 }; stun(b, t + 1.2); if (w.grip && w.grip.b === b) w.grip = null; }
  function flying(w, dt) {
    const T9 = w.fams && w.fams.teeth; if (T9 && T9.burp && !w.beasts.some((b) => b.famEaten && b.dying)) { T9.burp = 0; T9.fat = 0; ev(w, 'famburp', { x: w.me.x, y: w.me.y }); }
    for (const b of w.beasts) if (b.dying && b.famEat && !b.famEaten && !b.g.small && at(w, 'teeth') === 9) { b.famEaten = true; const s = b.segs.find((q) => !q.pop) || b.segs[0]; ev(w, 'famgulp', { hue: b.g.hue, twist: b.g.twist, n: b.famEat + 1, x: s.x, y: s.y, r: s.r, last: true }); } // whatever killed it: the rest goes down, too
    for (const b of w.beasts) if (b.famEaten && b.dying) { b.insDone = true; if (w.insOffer && w.insOffer.b === b) w.insOffer = null; /* nothing is left of it that you could walk into (inside.js) */ const me = w.me, q = me.body[me.body.length >> 1] || me; for (const s of b.segs) { s.pop = true; s.x = q.x; s.y = q.y; } st(w, 'teeth').burp = b.swell || 0.001; }
    for (const b of w.beasts) { const q = b.famFly; if (!q) continue; if (b.dying && !q.ko) { b.famFly = null; b.z = 0; continue; } if (q.T) b.z = Math.sin(Math.min(1, 1 - q.t / q.T) * Math.PI) * q.up;
      q.t -= dt; const m = b.segs[b.segs.length >> 1], c = Math.cos(q.spin * dt), d = Math.sin(q.spin * dt), dx = Math.cos(q.a) * q.v * dt, dy = Math.sin(q.a) * q.v * dt, cx = m.x, cy = m.y; q.v *= Math.exp(-dt * 1.4); b.dazed = Math.max(b.dazed, 0.4); b.act = null;
      for (const s of b.segs) { const x = s.x - cx, y = s.y - cy; s.x = cx + x * c - y * d + dx; s.y = cy + x * d + y * c + dy; s.a += q.spin * dt; } b.ang += q.spin * dt; b.speed = 0;
      for (const p of b.parts) { p.x += dx; p.y += dy; } if (b.segs[0].r > 4) B.smash(w, m.x + dx, m.y + dy, m.r); const e = Math.hypot(m.x, m.y), rock = w.rocks.find((o) => far(o, m) < o.r + m.r); if (q.t > 0 && (q.ko ? e < w.R - 8 : e < w.R - m.r - 4 && !rock)) continue; // knocked out it flies over everything
      b.famFly = null; b.z = 0; if (b.dying) { ev(w, 'famquake', { x: m.x, y: m.y, r: 50, big: true }); continue; } b.dazed = Math.max(b.dazed, rock ? 2.2 : 1.4); if (e > w.R - m.r - 4) for (const s of b.segs) { s.x -= (m.x / e) * 14; s.y -= (m.y / e) * 14; } ev(w, 'crash', { x: m.x, y: m.y, rock: !!rock }); hit(w, b, rock ? 0.05 : 0.02, m.x, m.y);
    }
  }
  // A limb comes off, and it is yours to eat like any other.
  function rip(w, b, q, max = 60) { let best = null, bd = max; for (const p of b.parts) if (!p.gone && !p.torn) { const d = Math.hypot(p.x - q.x, p.y - q.y) - p.r; if (d < bd) { bd = d; best = p; } } if (!best) return false; B.strike(w, b, { part: best, seg: best.seg }, best.hp * 9 + 99, 'limb', best.x, best.y); return true; }

  // The monsters (organs/7-monsters.js) belong to somebody, too. Whoever isn't there is skipped.
  for (const [k, f] of [['pit', ['teeth', 'slime']], ['other', ['teeth', 'nerves']], ['womb', ['brood', 'blood']], ['passenger', ['brood', 'slime']], ['hundred', ['limbs']], ['drum', ['blood', 'nerves']], ['storm', ['nerves', 'limbs']], ['oldskin', ['hide']]]) if (O[k] && !O[k].fam) O[k].fam = f;

  // =============================================================================== TEETH
  // Your bite. It leaves teeth in things, then it gets a second end, then it won't let go,
  // then there is nothing on you that isn't a mouth.
  const PIN = 14;
  function plant(w, b, x, y) { // a tooth that stays in. Anything you do to it with a key hammers them home
    const i = nearSeg(b, { x, y }); if (i < 0) return; const s = b.segs[i], l = (b.famTeeth = b.famTeeth || []); l.push({ s: i, a: Math.atan2(y - s.y, x - s.x) - s.a + (roll(w) - 0.5) * 0.9, d: 0.72 + roll(w) * 0.25, w: roll(w) }); if (l.length > PIN) l.shift(); ev(w, 'famtooth', { x, y, n: l.length });
  }
  function hammer(w, b) { const l = b.famTeeth; if (!l || !l.length) return; const s = b.segs[l[l.length - 1].s] || b.segs[0]; ev(w, 'famhammer', { x: s.x, y: s.y, n: l.length, id: b.id, l: l.map((q) => { const z = b.segs[q.s] || s; return [z.x + Math.cos(z.a + q.a) * z.r * q.d, z.y + Math.sin(z.a + q.a) * z.r * q.d]; }) }); b.famTeeth = []; hit(w, b, 0.0048 * l.length, s.x, s.y, { seg: Math.min(l[l.length - 1].s, b.segs.length - 1) }, at(w, 'teeth') === 9); }
  // Nine: a whole piece of the giant goes down in one. Your head starts at one end, your tail at
  // the other. A body that can lose pieces loses them; one that can't loses its limbs first and
  // then shrinks around the holes. Eight mouthfuls, whoever it is.
  const MOUTHFULS = 8;
  function swallow(w, b, from, tail) {
    if (b.famGulp > w.t || b.dying) return; b.famGulp = w.t + 0.62; b.done = b.done || 'bite'; const me = w.me, S0 = b.segs, l = S0.map((s, i) => i).filter((i) => !S0[i].pop), loose = !B.PLANS[b.g.plan].fixed && l.length > 2, n = (b.famEat = (b.famEat || 0) + 1), T = st(w, 'teeth'), G = { hue: b.g.hue, twist: b.g.twist, tail, n }; T.fat = Math.min(1, (T.fat || 0) + 0.15); me.fury = Math.min(1, (me.fury || 0) + 0.12); if (w.grip && w.grip.b === b) w.grip = null; if (w.tug && w.tug.b === b) w.tug = b.tug = null; b.act = null; b.dazed = Math.max(b.dazed, 0.7);
    const k0 = l[0]; if (n >= MOUTHFULS || b.hp <= b.maxHp / MOUTHFULS) { ev(w, 'famgulp', Object.assign(G, { x: S0[k0].x, y: S0[k0].y, r: S0[k0].r, last: true })); b.famEaten = true; b.hp = Math.min(b.hp, 1); S.hurtBeast(w, b, { seg: k0 }, 99, S0[k0].x, S0[k0].y); return; }
    b.hp -= b.maxHp / MOUTHFULS; const p = !loose && b.parts.filter((q) => !q.gone && !q.torn).sort((x, y) => far(x, from) - far(y, from))[0]; if (p) { p.gone = true; ev(w, 'famgulp', Object.assign(G, { x: p.x, y: p.y, r: 7 + p.size * 2, limb: p.k })); return; }
    if (!loose) { for (const s of S0) s.r *= 0.86; const s = S0[nearSeg(b, from)] || S0[k0]; (s.holes = s.holes || []).push({ a: Math.atan2(from.y - s.y, from.x - s.x) - s.a, d: 0.7, z: 0.5 }); ev(w, 'famgulp', Object.assign(G, { x: s.x, y: s.y, r: s.r * 0.8 })); return; }
    const i = far(S0[k0], from) < far(S0[l[l.length - 1]], from) ? k0 : l[l.length - 1], s = S0[i]; ev(w, 'famgulp', Object.assign(G, { x: s.x, y: s.y, r: s.r })); for (const q of b.parts) if (!q.gone && q.seg === i) { q.gone = true; q.torn = false; } S0.splice(i, 1); for (const q of b.parts) if (q.seg > i || q.seg >= S0.length) q.seg = Math.max(0, q.seg - 1); if (i === 0) b.ang = S0[0].a; b.g = Object.assign({}, b.g, { segs: S0.length }); b.feet = null; if (b.famTeeth) b.famTeeth = b.famTeeth.filter((q) => q.s !== i).map((q) => Object.assign(q, { s: q.s > i ? q.s - 1 : q.s }));
  }
  family('teeth', { name: 'Teeth', own: 'your bite', organs: ['claw', 'spit', 'jaw', 'valve', 'bristle', 'horn', 'stinger', 'cheek', 'queen', 'gut', 'maw', 'leech'],
    lines: { 3: 'Your teeth stay in. Keys hammer them', 5: 'Your other end bites too', 7: 'Hang on, and all of you bites', 9: 'You eat it from both ends' },
    bite(w, m, n, o) {
      const b = o.b; if (!b || b.dying || b.m) return; if (o.what !== 'chew') { plant(w, b, o.x, o.y); if (o.power > 0.6) plant(w, b, o.x, o.y); } else if (o.n % 3 === 0) plant(w, b, o.x, o.y);
      if (n >= 9 && (o.what !== 'chew' || o.n % 2 === 0)) swallow(w, b, w.me, false);
    },
    cast(w, m, n) { m.nail = 0.16; }, burst(w, m) { m.nail = 0.3; },
    step(w, m, n, dt) {
      const me = w.me; if (m.nail > 0 && (m.nail -= dt) <= 0) for (const b of live(w)) if (b.famTeeth && b.famTeeth.length && gap(b, me) < 130) hammer(w, b);
      const L = me.body.length, l = me.body[L - 1]; m.nip = Math.max(0, (m.nip || 0) - dt); if (n >= 5 && l && (m.t = (m.t || 0) - dt) <= 0) { // the other end has a mind of its own
        const b = closest(w, l, 13); if (b) { const s = b.segs[nearSeg(b, l)], a = Math.atan2(s.y - l.y, s.x - l.x), x = l.x + Math.cos(a) * 8, y = l.y + Math.sin(a) * 8; m.t = 0.75; m.nip = 0.24; m.na = a; plant(w, b, x, y); hit(w, b, 0.0055, x, y, null, n >= 9); if (S.reload) S.reload(w, 0.35, 0.014); ev(w, 'famnip', { x, y, a, hue: b.g.hue, twist: b.g.twist }); if (n >= 9) swallow(w, b, l, true); }
        else { const q = w.food.find((o) => !o.dead && !o.k && far(o, l) < 9) || null; if (q) { m.t = 0.3; m.nip = 0.2; m.na = Math.atan2(q.y - l.y, q.x - l.x); S.swallow(w, q); } }
      }
      const G = w.grip; m.wrap = Math.max(0, Math.min(1, (m.wrap || 0) + (n >= 7 && G && !G.b.m ? dt * 5 : -dt * 7))); if (n >= 7 && G && !G.b.dying && !G.b.m) { // round and round
        if (G !== m.grip) { m.grip = G; G.fuse += 0.55; m.chew = 0.25; } const s = G.part || G.b.segs[G.seg]; if (s) { const a0 = Math.atan2(me.y - s.y, me.x - s.x), side = m.side || (m.side = 1); let on = 0; me.body.forEach((q, i) => { const R = s.r + 3 + Math.floor((i + 1) * 7.4 / (TAU * (s.r + 3))) * 6, a = a0 + side * ((i + 1) * 7.6) / R, x = s.x + Math.cos(a) * R, y = s.y + Math.sin(a) * R * 0.92; q.x += (x - q.x) * Math.min(1, dt * 14); q.y += (y - q.y) * Math.min(1, dt * 14); q.a = a - side * 1.57; if (far(q, s) < s.r + 9) on++; }); if ((m.chew -= dt) <= 0 && on) { m.chew = 0.42; ev(w, 'famwrap', { x: s.x, y: s.y, r: s.r, n: on }); hit(w, G.b, 0.0018 * on, s.x, s.y, { seg: Math.min(G.seg, G.b.segs.length - 1) }, n >= 9); if (n >= 9) swallow(w, G.b, me.body[L - 1] || me, true); } }
      } else m.grip = null;
    },
  });

  // =============================================================================== LIMBS
  // Your legs and your slip. Through it instead of away from it, then with something in your
  // hand, then over its back, then you stand up.
  const inside = (b, q, pad) => b.segs.findIndex((s) => !s.pop && far(s, q) < s.r + pad);
  function kick(w, b, m, n) {
    const me = w.me, i = Math.max(0, inside(b, me, 6)), s = b.segs[i], trip = b.act && b.act.stage === 'wind' && !(b.famTrip > w.t); if (trip) { b.famTrip = w.t + 2.6; me.slipT = Math.min(me.slipT || 0, 0.3); stun(b, 1.1); ev(w, 'famtrip', { x: b.segs[0].x, y: b.segs[0].y, id: b.id }); } ev(w, 'famkick', { x: me.x, y: me.y, a: m.through.a, trip, n: me.body.length }); hit(w, b, trip ? 0.02 : 0.013, me.x, me.y, { seg: i }); if (S.reload) S.reload(w, 0.4, 0.02);
    if (n >= 5 && !(m.grab > w.t) && !b.dying && rip(w, b, me, 46)) m.grab = w.t + 2.6; return s;
  }
  function punch(w, m, a) { const me = w.me; m.arm = m.arm === 1 ? -1 : 1; m.punch = { t: 0, a, arm: m.arm, done: false }; me.a = a; ev(w, 'famswing', { x: me.x, y: me.y, a }); }
  function quake(w, x, y, r, f, big, nine) { ev(w, 'famquake', { x, y, r, big: !!big }); B.smash(w, x, y, r * 0.8); for (const b of live(w)) { const i = inside(b, { x, y }, r); if (i >= 0) hit(w, b, f, b.segs[i].x, b.segs[i].y, { seg: i }, nine); } for (const q of w.runts.slice()) if (Math.hypot(q.x - x, q.y - y) < r + q.r) B.hitRunt(w, q, 99, x, y); }
  family('limbs', { name: 'Limbs', own: 'your slip', organs: ['claw', 'tail', 'muscle', 'jaw', 'tentacle', 'skitter', 'wings', 'hand', 'knee', 'stinger', 'brain', 'lung'],
    lines: { 3: 'Slip through it and trip it up', 5: 'You take a limb on the way', 7: 'You run around on its back', 9: 'You stand up' },
    down(w, m, n) { if (n < 9 && m.tall) { m.tall = 0; ev(w, 'famfall', { x: w.me.x, y: w.me.y }); } },
    slip(w, m, n, a) { const me = w.me; if (n >= 9) { m.jump = { t: 0, a, x: me.x, y: me.y }; me.kx = me.ky = 0; ev(w, 'famjump', { x: me.x, y: me.y }); return; } m.through = { a, t: 0, hit: [] }; me.kx = me.ky = 0; me.inv = Math.max(me.inv, 0.34); },
    lunge(w, m, n) { if (n < 9 || w.tug || w.grip) return; const me = w.me, b = w.beasts.filter((q) => !q.dying && !q.mine && !q.m && gap(q, me) < 84).sort((x, y) => gap(x, me) - gap(y, me))[0]; if (!b) return; me.cool = 0.4; const s = b.segs[nearSeg(b, me)]; punch(w, m, me.lungeA === undefined || me.lungeA === null ? Math.atan2(s.y - me.y, s.x - me.x) : me.lungeA); return true; },
    hurt(w, m, n) { if (n >= 9) { w.me.inv = 0.5; return true; } },
    step(w, m, n, dt) {
      const me = w.me, T = m.through; if (T) { // straight on, whatever is in the way
        T.t += dt; const v = 265 * dt; let x = me.x + Math.cos(T.a) * v, y = me.y + Math.sin(T.a) * v; if (T.x !== undefined) { x = T.x + Math.cos(T.a) * v; y = T.y + Math.sin(T.a) * v; } const e = Math.hypot(x, y); if (e > w.R - 7) { x *= (w.R - 7) / e; y *= (w.R - 7) / e; } T.x = me.x = x; T.y = me.y = y; me.vx = Math.cos(T.a) * 200; me.vy = Math.sin(T.a) * 200; me.inv = Math.max(me.inv, 0.12); let in1 = false;
        for (const b of live(w)) if (inside(b, me, me.r - 1) >= 0) { in1 = true; if (!T.hit.includes(b.id)) { T.hit.push(b.id); kick(w, b, m, n); } } for (const q of w.shots) if (!q.mine && Math.hypot(q.x - me.x, q.y - me.y) < 12) q.off = true;
        if ((T.t > 0.17 && !in1) || T.t > 0.5) { m.through = null; for (const b of w.beasts) if (!b.dying && !b.m && inside(b, me, me.r - 2) >= 0) push(w, T.a, 160); }
      }
      if (n >= 7 && !T && !w.grip && !w.tug && !me.dash && m.x !== undefined) { // it no longer pushes you aside
        const k = Math.exp(dt * 9), x = m.x + (me.vx + me.kx * k) * dt, y = m.y + (me.vy + me.ky * k) * dt, up = live(w).find((b) => inside(b, { x, y }, me.r - 1.5) >= 0); m.on = up ? Math.min(1, (m.on || 0) + dt * 6) : Math.max(0, (m.on || 0) - dt * 5);
        if (up && Math.hypot(x - me.x, y - me.y) < 16) { me.x = x; me.y = y; m.run = (m.run || 0) + Math.hypot(me.vx, me.vy) * dt; if (m.run > 13) { m.run = 0; const i = inside(up, me, me.r); if (i >= 0) { ev(w, 'famstomp', { x: me.x, y: me.y, hue: up.g.hue, twist: up.g.twist }); hit(w, up, 0.0062, me.x, me.y, { seg: i }); if (S.reload) S.reload(w, 0.12, 0.006); } } }
      } else if (m.on) m.on = Math.max(0, m.on - dt * 5); m.x = me.x; m.y = me.y;
      if (n < 9) return; if (!m.tall) ev(w, 'famstand', { x: me.x, y: me.y }); m.tall = Math.min(1, (m.tall || 0) + dt / 0.7); me.inv = Math.max(me.inv, 0.2); if (w.grip && !w.grip.b.m) w.grip = null;
      m.walk = (m.walk || 0) + Math.hypot(me.vx, me.vy) * dt; if (m.walk > 19 && !m.jump) { m.walk = 0; m.foot = m.foot === 1 ? -1 : 1; quake(w, me.x + Math.cos(me.a + 1.57 * m.foot) * 9, me.y + 2, 20, 0.007, false, true); }
      const J = m.jump; if (J) { J.t += dt; const u = J.t / 0.55; J.x += Math.cos(J.a) * 120 * dt; J.y += Math.sin(J.a) * 120 * dt; const e = Math.hypot(J.x, J.y); if (e > w.R - 12) { J.x *= (w.R - 12) / e; J.y *= (w.R - 12) / e; } me.x = m.x = J.x; me.y = m.y = J.y; m.z = Math.sin(Math.min(1, u) * Math.PI) * 60; if (u >= 1) { m.jump = null; m.z = 0; quake(w, me.x, me.y, 46, 0.055, true, true); for (const b of live(w)) if (gap(b, me) < 46) stun(b, 1.3); } }
      const U = m.punch; if (U) { U.t += dt; if (!U.done && U.t > 0.13) { U.done = true; const b = live(w).concat(w.beasts.filter((q) => q.asleep && !q.dying)).filter((q) => gap(q, me) < 60).sort((x, y) => gap(x, me) - gap(y, me))[0]; if (b) { const i = nearSeg(b, me), s = b.segs[i]; ev(w, 'fampunch', { x: s.x, y: s.y, a: U.a, hue: b.g.hue, twist: b.g.twist, r: s.r }); hit(w, b, 0.09, s.x, s.y, { seg: i }, true); if (!b.dying && w.beasts.includes(b)) hurl(w, b, U.a, 250, 0.42); if (!b.dying && roll(w) < 0.6) rip(w, b, s, 80); } } if (U.t > 0.36) m.punch = null; }
      for (const b of w.beasts) if (b.dying && !b.famKo && !b.g.small && !b.m) { b.famKo = true; const s = b.segs[b.segs.length >> 1], a = U ? U.a : Math.atan2(s.y - me.y, s.x - me.x); b.famFly = { a, v: 95, t: 1.2, T: 1.2, up: 190, spin: 12, ko: true }; /* up, not away: its mouth still has something to offer when it comes down (inside.js) */ if (!U) punch(w, m, a); ev(w, 'famko', { x: s.x, y: s.y }); } // whatever finished it: it leaves the ground
    },
  });

  // ================================================================================ HIDE
  // Being hit. Stand still and you turn to stone; what hits a stone breaks; then the stone
  // rolls; then it takes everything along.
  function shatter(w, m, n, from, b) {
    const me = w.me; m.crust = 0; m.wait = 1.6; me.inv = Math.max(me.inv, 0.7); let broke = false; if (b && awake(b)) { const p = b.act && b.act.part; if (n >= 5 && p && !p.gone && !p.torn) { broke = true; B.strike(w, b, { part: p, seg: p.seg }, p.hp * 9 + 99, 'limb', p.x, p.y); } stun(b, n >= 5 && !broke ? 2.1 : 1.35); if (!b.dying) hit(w, b, broke ? 0.02 : 0.035, b.segs[0].x, b.segs[0].y, { seg: 0 }); }
    if (S.reload) S.reload(w, 1.2, 0.06); ev(w, 'famshatter', { x: me.x, y: me.y, bx: from.x, by: from.y, broke, id: b ? b.id : 0 });
  }
  const bounce = (w, m, b, me, f, v, nine) => { const i = nearSeg(b, me), s = b.segs[i], a = Math.atan2(me.y - s.y, me.x - s.x); hit(w, b, f, s.x + Math.cos(a) * s.r, s.y + Math.sin(a) * s.r, { seg: i }, nine); ev(w, 'fambounce', { x: s.x + Math.cos(a) * s.r, y: s.y + Math.sin(a) * s.r, a, r: m.ball ? m.ball.r : 9 }); push(w, a, v); return a; };
  family('hide', { name: 'Hide', own: 'being hit', organs: ['spines', 'tail', 'fat', 'bristle', 'horn', 'shell', 'patch', 'ear', 'boil', 'nerve', 'spleen', 'tumor'],
    lines: { 3: 'Stand still and you turn to stone', 5: 'What hits the stone breaks off', 7: 'Your slip is a rolling stone', 9: 'Everything sticks to you' },
    hurt(w, m, n, from, how, b) { if (m.ball || m.roll) { w.me.inv = 0.4; return true; } if (m.crust >= 1) { shatter(w, m, n, from, b); return true; } },
    down(w, m, n) { if (n < 9 && m.ball) { ev(w, 'famdrop', { x: w.me.x, y: w.me.y, n: m.ball.on.length }); m.ball = null; } if (!n) m.crust = 0; },
    slip(w, m, n, a) { if (n < 7 || n >= 9) return; m.roll = { a, t: 0, n: 0, last: 0 }; w.me.kx = w.me.ky = 0; ev(w, 'famroll', { x: w.me.x, y: w.me.y }); },
    step(w, m, n, dt) {
      const me = w.me, still = Math.hypot(me.mx, me.my) < 0.12 && !w.grip && !w.tug && !me.dash && !m.roll; m.wait = Math.max(0, (m.wait || 0) - dt);
      if (still && !m.wait) { const was = m.crust || 0; m.crust = Math.min(1, was + dt / 0.42); if (was < 1 && m.crust >= 1) ev(w, 'famcrust', { x: me.x, y: me.y }); } else if (m.crust > 0 && !(m.crust >= 1 && still)) m.crust = Math.max(0, m.crust - dt * 3.2); // a moment of it stays on you when you walk off
      const Q = m.roll; if (Q) { Q.t += dt; Q.last -= dt; const l = Math.hypot(me.mx, me.my), foe = Q.n ? closest(w, me, 90) : null, to = foe && foe.segs[nearSeg(foe, me)]; if (to && Q.last < 0.04) { Q.a += clamp(turn(Q.a, Math.atan2(to.y - me.y, to.x - me.x)), -dt * 11, dt * 11); } else if (l > 0.12 && !Q.n) Q.a += clamp(turn(Q.a, Math.atan2(me.my, me.mx)), -dt * 5, dt * 5); const v = 175 + 12 * Q.n; me.vx = Math.cos(Q.a) * v; me.vy = Math.sin(Q.a) * v; me.x += me.vx * dt * 0.66; me.y += me.vy * dt * 0.66; me.inv = Math.max(me.inv, 0.15); if (Math.floor(Q.t * 16) !== Math.floor((Q.t - dt) * 16)) B.smash(w, me.x, me.y, 7); for (const b of live(w)) if (Q.last <= 0 && gap(b, me) < 8) { Q.last = 0.16; Q.n++; Q.a = bounce(w, m, b, me, 0.03, 90) + (roll(w) - 0.5) * 1.1; if (Q.n % 3 === 0) stun(b, 0.9); } if (Math.hypot(me.x, me.y) > w.R - 12) Q.a = Math.atan2(-me.y, -me.x) + (roll(w) - 0.5); if ((Q.t > 0.55 && l <= 0.12 && !Q.n) || Q.t > 1.7 || Q.n > 5) { m.roll = null; me.slipT = Math.max(me.slipT || 0, 0.9); } }
      if (n < 9) return; if (!m.ball) { m.ball = { r: 11, on: [], roll: 0, a: me.a, hit: 0 }; ev(w, 'famball', { x: me.x, y: me.y }); } const Z = m.ball; me.inv = Math.max(me.inv, 0.2); me.quick = Math.max(me.quick || 0, 0.1); if (w.grip && !w.grip.b.m) w.grip = null; Z.hit -= dt; const sp = Math.hypot(me.vx, me.vy); if (sp > 6) { Z.a = Math.atan2(me.vy, me.vx); Z.roll += (sp * dt) / Z.r; }
      const add = (k, o, v) => { if (Z.on.length < 90) Z.on.push(Object.assign({ k, a: Z.a + (roll(w) - 0.5) * 2.2, r: Z.roll, b: (roll(w) - 0.5) * 2.6 }, o)); Z.r = Math.min(44, Z.r + v); ev(w, 'famstick', { k, x: me.x, y: me.y, r: Z.r, n: Z.on.length }); };
      for (const q of w.trees) if (!q.down && Math.hypot(q.x - me.x, q.y - me.y) < Z.r + 4) { q.down = true; add('tree', { v: q.v }, 0.95); } for (const q of w.rocks.slice()) if (Math.hypot(q.x - me.x, q.y - me.y) < Z.r + q.r + 1.5) { w.rocks.splice(w.rocks.indexOf(q), 1); add('rock', { z: q.r, v: q.v }, 1.6); } for (const q of w.runts.slice()) if (Math.hypot(q.x - me.x, q.y - me.y) < Z.r + q.r) { w.runts.splice(w.runts.indexOf(q), 1); add('meat', { hue: q.hue, twist: q.twist, z: 4 }, 0.8); } for (const q of w.food) if (!q.dead && !q.k && Math.hypot(q.x - me.x, q.y - me.y) < Z.r + 3) { q.dead = true; add('meat', { hue: q.hue, twist: q.twist, z: Math.max(2, q.r) }, 0.3); }
      for (const b of w.beasts.slice()) if (!b.dying && !b.mine && !b.m && Z.hit <= 0 && gap(b, me) < Z.r - 1) { Z.hit = 0.4; if (Z.r < 23 && !b.g.small) { bounce(w, m, b, me, 0.03, 170, true); Z.r += 0.5; stun(b, 0.5); } else { b.famFlat = Math.min(1, (b.famFlat || 0) + (b.g.small ? 1 : 0.34)); stun(b, 1.5); const s = b.segs[nearSeg(b, me)]; ev(w, 'famflat', { x: s.x, y: s.y, id: b.id, k: b.famFlat, hue: b.g.hue, twist: b.g.twist }); b.done = b.done || 'bite'; if (b.famFlat >= 1 && b.hp > 0) b.hp = Math.min(b.hp, b.maxHp * 0.05); hit(w, b, b.famFlat >= 1 ? 1.5 : 0.2, s.x, s.y); add('meat', { hue: b.g.hue, twist: b.g.twist, z: 7 }, 1.2); } }
      for (let p = me, q = 0; q < me.body.length; q++) { const o = me.body[q]; o.x += (p.x - o.x) * 0.5; o.y += (p.y - o.y) * 0.5; } // all of you is in there
    },
  });

  // =============================================================================== SLIME
  // Where you walked. A ring of it holds things, then eats them, then it stands in for you,
  // and then there is no ground left, only you.
  const within = (l, x, y) => { let on = false; for (let i = 0, j = l.length - 1; i < l.length; j = i++) if (l[i].y > y !== l[j].y > y && x < ((l[j].x - l[i].x) * (y - l[i].y)) / (l[j].y - l[i].y) + l[i].x) on = !on; return on; };
  function ring(w, m, n, l) { // closed
    let a = 0, cx = 0, cy = 0; l.forEach((p, i) => { const q = l[(i + 1) % l.length]; a += p.x * q.y - q.x * p.y; cx += p.x; cy += p.y; }); if (Math.abs(a) / 2 < 420) return false; cx /= l.length; cy /= l.length; const pts = l.filter((p, i) => i % 2 === 0).map((p) => ({ x: p.x, y: p.y })); let held = 0;
    for (const b of live(w)) if (b.segs.some((s) => !s.pop && within(pts, s.x, s.y))) { held++; const again = b.famRing > w.t; b.famRing = w.t + 6; b.famStuck = w.t + (again ? 0.8 : 2.5); stun(b, again ? 0.8 : 2.5); if (b.famStuck) hit(w, b, 0.012, cx, cy); }
    for (const q of w.food) if (!q.dead && within(pts, q.x, q.y)) { held++; if (q.k) { if (q.m) q.m.dizzy = Math.max(q.m.dizzy || 0, 3.2); q.wait = 3; q.v = 0; } } for (const q of w.runts) if (within(pts, q.x, q.y)) { held++; q.wait = 3; }
    m.pools.push({ pts, x: cx, y: cy, t: 0, wait: 0.2, life: 5, eats: true }); if (m.pools.length > 4) m.pools.shift(); ev(w, 'famring', { x: cx, y: cy, n: held }); return true;
  }
  family('slime', { name: 'Slime', own: 'where you walked', organs: ['spit', 'gland', 'fat', 'liver', 'appendix', 'cyst', 'sac', 'tentacle', 'bladder', 'boil', 'gut', 'worm'],
    lines: { 3: 'Giants get stuck in your trail', 5: 'Walk round it and it dissolves', 7: 'You splash apart, and flow back together', 9: 'No ground any more. Only you' },
    down(w, m, n) { if (n < 9) m.flood = 0; if (!n) { m.trail = []; m.pools = []; } },
    hurt(w, m, n) {
      const me = w.me; if (n >= 9 || m.melt > 0) { me.inv = 0.5; return true; } if (n < 7 || !m.trail || m.trail.length < 22) return; // it costs you your trail: keep one
      m.trail.length = 0; m.melt = 0.85; me.inv = 1.1; me.quick = Math.max(me.quick || 0, 1.1); const pts = []; for (let i = 0; i < 12; i++) pts.push({ x: me.x + Math.cos((i / 12) * TAU) * 19, y: me.y + Math.sin((i / 12) * TAU) * 16 }); m.pools.push({ pts, x: me.x, y: me.y, t: 0, wait: 0.2, life: 3.4, eats: true }); ev(w, 'famsplash', { x: me.x, y: me.y }); return true;
    },
    step(w, m, n, dt) {
      const me = w.me, l = (m.trail = m.trail || []); m.pools = m.pools || []; m.melt = Math.max(0, (m.melt || 0) - dt); while (l.length && w.t - l[0].t > 8.5) l.shift(); const e = l[l.length - 1];
      if (!w.grip && !w.tug && (!e || far(e, me) > 4.6)) { const p = { x: me.x, y: me.y, t: w.t }; l.push(p); if (l.length > 150) l.shift(); if (n >= 5 && !(m.next > w.t)) for (let i = 0; i < l.length - 13; i++) if (far(l[i], p) < 13) { if (ring(w, m, n, l.slice(i))) { m.trail = [p]; m.next = w.t + 0.5; } break; } }
      for (const b of live(w)) if (!(b.famMire > w.t) && !b.g.small) for (let i = 0; i < l.length; i += 2) if (w.t - l[i].t > 0.7 && b.segs.some((s, j) => j < 3 && !s.pop && far(l[i], s) < s.r + 2)) { b.famMire = w.t + 4.6; b.famStuck = w.t + 2.1; stun(b, 2.1); b.famAcid = w.t + 2.4; ev(w, 'fammire', { x: l[i].x, y: l[i].y, id: b.id }); hit(w, b, 0.02, b.segs[0].x, b.segs[0].y, { seg: 0 }); break; }
      for (const b of live(w)) if (b.famAcid > w.t && !((b.famBite = (b.famBite || 0) - dt) > 0)) { b.famBite = 0.3; const i = Math.floor(roll(w) * Math.min(3, b.segs.length)), s = b.segs[i]; if (!s.pop) { hit(w, b, 0.011, s.x, s.y, { seg: i }); ev(w, 'famfizz', { x: s.x, y: s.y }); } } // what sticks is being digested
      if (l.length > 12) for (let i = 0; i < l.length - 9; i += 2) if (far(l[i], me) < 6) { me.quick = Math.max(me.quick || 0, 0.18); m.surf = w.t; break; } // your own slime carries you
      for (const p of m.pools) { p.t += dt; if (!p.eats || (p.wait -= dt) > 0) continue; p.wait = 0.3; for (const b of live(w)) { const i = b.segs.findIndex((s) => !s.pop && within(p.pts, s.x, s.y)); if (i >= 0) { const s = b.segs[i]; hit(w, b, 0.0115, s.x, s.y, { seg: i }); ev(w, 'famfizz', { x: s.x, y: s.y }); } } for (const q of w.food) if (!q.dead && !q.k && within(p.pts, q.x, q.y)) { S.swallow(w, q); break; } for (const q of w.runts.slice()) if (within(p.pts, q.x, q.y)) B.hitRunt(w, q, 9, p.x, p.y); } m.pools = m.pools.filter((p) => p.t < p.life);
      if (n < 9) return; if (!m.flood) ev(w, 'famflood', { x: me.x, y: me.y }); m.flood = Math.min(1, (m.flood || 0) + dt / 2.4); me.quick = Math.max(me.quick || 0, 0.2); me.inv = Math.max(me.inv, 0.2); if ((m.tide = (m.tide || 0) - dt) > 0) return; m.tide = 0.3;
      for (const b of w.beasts.slice()) if (!b.dying && !b.mine && !b.m) { b.famSink = Math.min(1, (b.famSink || 0) + 0.045 * m.flood); if (b.asleep) { b.asleep = false; b.awake = true; } stun(b, 0.6); const i = Math.floor(roll(w) * b.segs.length), s = b.segs[i]; if (m.flood > 0.6 && !s.pop) { hit(w, b, 0.021, s.x, s.y, { seg: i }, true); ev(w, 'famfizz', { x: s.x, y: s.y, big: true }); } } let k = 0; for (const q of w.food) if (!q.dead && !q.k && far(q, me) < 130 && k++ < 2) S.swallow(w, q); for (const q of w.runts.slice()) B.hitRunt(w, q, 9, q.x, q.y); w.shots = w.shots.filter((q) => q.mine);
    },
  });

  // =============================================================================== BLOOD
  // Your hearts. You drink them, losing one makes you dangerous, then you pay with them, and
  // then it is about somebody else's.
  family('blood', { name: 'Blood', own: 'your hearts', organs: ['heart', 'gland', 'valve', 'liver', 'muscle', 'appendix', 'bladder', 'spleen', 'clock', 'lung', 'leech', 'fever'],
    lines: { 3: 'Hang on and drink a heart', 5: 'A heart won or lost readies everything', 7: 'Not ready? A heart pays for it', 9: 'Its heart falls out, still beating' },
    bite(w, m, n, o) { const me = w.me, b = o.b; if (!b || b.dying || o.what !== 'chew' || m.full > w.t) return; m.sip = (m.sip || 0) + 1; ev(w, 'famsip', { x: o.x, y: o.y, n: m.sip, of: 7 }); hit(w, b, 0.005, o.x, o.y); if (m.sip < 7) return; m.sip = 0; m.full = w.t + (n >= 5 ? 5 : 6); if (me.hearts < me.most) { me.hearts++; ev(w, 'heal', { x: me.x, y: me.y }); } else if ((m.clot || 0) < 2) { m.clot = (m.clot || 0) + 1; ev(w, 'famclot', { x: me.x, y: me.y, n: m.clot }); } if (n >= 5) { me.cd = {}; me.fury = Math.min(1, (me.fury || 0) + 0.34); m.hot = 5; ev(w, 'famrush', { x: me.x, y: me.y, won: true }); } },
    hurt(w, m, n) { if (m.clot > 0) { m.clot--; w.me.inv = 1.1; ev(w, 'famclot', { x: w.me.x, y: w.me.y, n: m.clot, gone: true }); return true; } }, // what was too much for you is a scab in front of you
    lost(w, m, n, by, b) { const me = w.me; if (me.dead) return; if (n >= 5) { me.cd = {}; me.fury = 1; m.hot = 5; ev(w, 'famrush', { x: me.x, y: me.y }); } if (n >= 7) spray(w, b && awake(b) ? b : closest(w, me, 120)); },
    before(w, m, n) { const me = w.me; if (n < 7 || me.dead || !me.spine.length || me.fury >= 1 || me.hearts < 2 || m.paid > w.t || !closest(w, me, 130)) return; m.paid = w.t + 3.2; m.thin = true; me.hearts--; me.fury = 1; ev(w, 'fampay', { x: me.x, y: me.y, left: me.hearts }); spray(w, closest(w, me, 130)); },
    begin(w, m, n, P) { if (m.thin && P.what === 'burst') { m.thin = false; P.share *= 0.5; } if (m.hot > 0 && (P.what === 'skill' || P.what === 'bite')) { m.hot = 0; P.share *= 2.5; } },
    down(w, m, n) { if (n < 9) m.heart = null; },
    step(w, m, n, dt) {
      const me = w.me; m.hot = Math.max(0, (m.hot || 0) - dt); if (!w.grip && m.sip) m.sip = Math.max(0, m.sip - dt * 2); if (n < 9) return; let h = m.heart; const b = h && w.beasts.includes(h.b) && !h.b.dying ? h.b : null; if (h && !b) { m.heart = h = null; }
      if (!h) { const c = live(w).filter((q) => !q.g.small).sort((x, y) => gap(x, me) - gap(y, me))[0]; if (!c || gap(c, me) > 120) return; const s = c.segs[Math.min(1, c.segs.length - 1)], a = Math.atan2(me.y - s.y, me.x - s.x) + (roll(w) < 0.5 ? 1.15 : -1.15); m.heart = h = { b: c, x: s.x + Math.cos(a) * s.r, y: s.y + Math.sin(a) * s.r, vx: Math.cos(a) * 190, vy: Math.sin(a) * 190, t: 0, beat: 0.9, k: 0, r: 18, tide: 0 }; stun(c, 2.6); ev(w, 'famheart', { x: s.x, y: s.y, id: c.id, hue: c.g.hue, twist: c.g.twist }); return; }
      h.t += dt; h.tide = Math.min(1, h.tide + dt / 5); h.k = Math.max(0, h.k - dt * 3); const s = b.segs[Math.min(1, b.segs.length - 1)], d = far(h, s) || 1, L = s.r + 42, near = s.r + 28, pull = d > L ? (d - L) * 22 : d < near ? (d - near) * 34 : 0; h.vx += ((s.x - h.x) / d) * pull * dt; h.vy += ((s.y - h.y) / d) * pull * dt; // it hangs beside the giant on what is left of its arteries, never on top of it
      h.vx *= Math.exp(-dt * 3.2); h.vy *= Math.exp(-dt * 3.2); h.x += h.vx * dt; h.y += h.vy * dt; const e = Math.hypot(h.x, h.y); if (e > w.R - 16) { h.x *= (w.R - 16) / e; h.y *= (w.R - 16) / e; }
      if ((h.beat -= dt) <= 0) { h.beat = Math.max(0.42, 0.85 - h.t * 0.02); h.k = 1; ev(w, 'fambeat', { x: h.x, y: h.y }); stun(b, 0.34); hit(w, b, 0.027, s.x, s.y, null, true); }
      if (me.dash && far(me, h) < h.r + 9 && !(h.bit > w.t)) { h.bit = w.t + 0.24; const a = me.dash.a; me.dash = null; me.cool = 0.26; me.breath = Math.min(3, (me.breath || 0) + 1); h.k = 1.6; h.r = Math.max(9, h.r - 1.2); { const q = Math.atan2(h.y - s.y, h.x - s.x) + (Math.sin(a - Math.atan2(h.y - s.y, h.x - s.x)) < 0 ? -1.2 : 1.2); h.vx += Math.cos(q) * 200; h.vy += Math.sin(q) * 200; } if (me.hearts < me.most) { me.hearts++; } ev(w, 'famheartbite', { x: h.x, y: h.y, a }); hit(w, b, 0.1, s.x, s.y, null, true); if (!b.dying) stun(b, 0.9); }
    },
  });
  function spray(w, b) { if (!b || b.dying) return; const s = b.segs[nearSeg(b, w.me)] || b.segs[0]; ev(w, 'famspray', { x: s.x, y: s.y, id: b.id, a: Math.atan2(s.y - w.me.y, s.x - w.me.x) }); hit(w, b, 0.045, s.x, s.y); }

  // ============================================================================== NERVES
  // Your keys. They jump over, a slip at the last moment loads them, one sets off the others,
  // and then you play somebody else.
  const cast0 = S.cast; // with the hooks: a key that is set off by another still jumps over
  family('nerves', { name: 'Nerves', own: 'your keys', organs: ['spines', 'brain', 'twin', 'skitter', 'ear', 'nerve', 'clock', 'hand', 'knee', 'stem', 'eye', 'fever'],
    lines: { 3: 'Every key jumps over and stuns it', 5: 'Slip late, and every key is ready', 7: 'One key sets off all the others', 9: 'It hangs on your strings' },
    cast(w, m, n, i, aim) { m.jolt = 0.2; if (n < 7 || m.auto) return; const k = (w.me.kit || []).length; m.queue = []; for (let j = 1; j <= 2; j++) m.queue.push({ n: (i + j) % k, t: 0.26 * j, aim: aim || null }); }, // always three in a row: with fewer keys it goes round again
    slip(w, m, n) {
      if (n < 5) return; const me = w.me; for (const b of live(w)) { const A = b.act; if (!A || A.stage !== 'wind' || A.wind - A.t > 0.45) continue; if (!(A.zones || [A.zone]).some((z) => z && z.shape !== 'none' && B.inZone(z, { x: me.x, y: me.y }, 7))) continue; me.cd = {}; me.fury = Math.min(1, (me.fury || 0) + 0.25); me.breath = Math.max(me.breath || 0, 3); A.rest = (A.rest || 1) + 0.9; m.slow = 0.7; ev(w, 'famreflex', { x: me.x, y: me.y, id: b.id }); hit(w, b, 0.045, b.segs[0].x, b.segs[0].y, { seg: 0 }); return; }
    },
    down(w, m, n) { if (n < 9) { if (m.on) for (const s of m.on.segs) s.lift = 0; m.on = null; } if (n < 7) m.queue = null; },
    step(w, m, n, dt) {
      const me = w.me; if (m.jolt > 0 && (m.jolt -= dt) <= 0) { const b = closest(w, me, 105); if (b) { const i = nearSeg(b, me), A = b.act; let astray = false; if (A && A.stage === 'wind' && !(b.famTwitch > w.t)) { b.famTwitch = w.t + 3; astray = true; b.ang += (roll(w) < 0.5 ? -1 : 1) * 1.1; stun(b, 1.15); } ev(w, 'famjolt', { x: b.segs[i].x, y: b.segs[i].y, i, id: b.id, astray, n: b.segs.length }); hit(w, b, 0.03, b.segs[i].x, b.segs[i].y, { seg: i }); } }
      if (m.queue && m.queue.length) for (const q of m.queue.slice()) if ((q.t -= dt) <= 0) { m.queue.splice(m.queue.indexOf(q), 1); const K = (me.kit || [])[q.n]; if (!K || !cast0) continue; const left = me.cd[K.id]; delete me.cd[K.id]; m.auto = true; const ok = S.cast(w, q.n, q.aim); m.auto = false; if (left > 0) me.cd[K.id] = left; else if (ok) delete me.cd[K.id]; if (ok) ev(w, 'famchain', { x: me.x, y: me.y, n: q.n }); } // free: it neither needs the key to be ready nor uses it up
      if (n < 9) return; const b = m.on && w.beasts.includes(m.on) && !m.on.dying ? m.on : null; if (!b) { m.on = live(w).filter((q) => gap(q, me) < 130).sort((x, y) => gap(x, me) - gap(y, me))[0] || null; if (m.on) { m.hit = 1.2; stun(m.on, 1); if (w.grip) w.grip = null; ev(w, 'fampuppet', { x: m.on.segs[0].x, y: m.on.segs[0].y, id: m.on.id }); } return; }
      b.act = null; b.dazed = Math.max(b.dazed || 0, 0.25); b.wait = 1; b.famString = 1; b.segs.forEach((s, i) => { s.lift = Math.abs(Math.sin(w.t * 7 + i * 1.1)) * 7; }); if (m.slap) { const L = m.slap; L.t -= dt; const u = Math.sin(Math.max(0, L.t) / 0.34 * Math.PI); if (L.p.gone || L.t <= 0) m.slap = null; else { L.p.x += (L.s.x - L.p.x) * u * 0.7; L.p.y += (L.s.y - L.p.y) * u * 0.7; } } const vx = me.vx * dt * 0.85, vy = me.vy * dt * 0.85, H0 = b.segs[0]; if (Math.hypot(H0.x + vx, H0.y + vy) < w.R - 26) for (const s of b.segs) { s.x += vx; s.y += vy; } if (Math.hypot(me.vx, me.vy) > 8) b.ang += clamp(turn(b.ang, me.a), -dt * 4, dt * 4); // it does as you do
      if ((m.hit -= dt) > 0) return; m.hit = 0.95; m.blows = (m.blows || 0) + 1; const p = b.parts.filter((q) => !q.gone && !q.torn && !(B.LIMBS[q.k] || {}).covers), P = p.length ? p[Math.floor(roll(w) * p.length)] : null, i = Math.floor(roll(w) * b.segs.length), s = b.segs[i]; if (s.pop) return; if (P) { P.swing = 0.3; m.slap = { p: P, s, t: 0.34 }; } ev(w, 'famself', { x: s.x, y: s.y, px: P ? P.x : H0.x, py: P ? P.y : H0.y, id: b.id, k: P ? P.k : '' }); hit(w, b, 0.06, s.x, s.y, { seg: i }, true); if (!b.dying && P && m.blows % 3 === 0) rip(w, b, P, 30);
    },
  });

  // =============================================================================== BROOD
  // What you ate. It hatches, it dies for you, it grows up, and then there is no end of it.
  function self(w, x, y, spine, body, o) { // the same organs, fired from somewhere else
    const W = Object.create(w); W.me = Object.assign(Object.create(w.me), { x, y, spine, body, bitAt: -9 }); W.pulses = []; W.famSelf = true; S.pulse(W, Object.assign({ x, y }, o)); if (S.run) S.run(W, 99); if (W.shots !== w.shots) w.shots = W.shots; return W;
  }
  const MANY = (n) => (n >= 7 ? 6 : n >= 5 ? 5 : 3);
  const armedOf = (me) => me.spine.filter((s) => (S.armed ? S.armed(s) : !O[s.k].plain) && s.k !== 'sac'); // an egg sac on every child would never end
  function hatch(w, m, n, x, y) { const l = armedOf(w.me), o = l.length ? l[(m.born = (m.born || 0) + 1) % l.length] : null; m.kids.push({ id: ++w.ids, x, y, a: roll(w) * TAU, k: o ? o.k : null, t: 0, nip: 0.6 + roll(w) * 0.5, hue: o && o.hue, wob: roll(w) * TAU, z: 0 }); ev(w, 'famhatch', { x, y, n: m.kids.length }); }
  function copy(w, m, n, slot, whole) { // all of yours do it too, one after the other
    const me = w.me; m.do = m.kids.map((q, i) => ({ q, t: 0.1 + i * 0.07, share: whole ? 2.6 : 1.7 })); if (n >= 7 && m.elder) m.do.push({ elder: true, t: 0.22, slot, whole });
  }
  family('brood', { name: 'Brood', own: 'your young', organs: ['heart', 'cyst', 'twin', 'sac', 'shell', 'patch', 'queen', 'wings', 'cheek', 'stem', 'tumor', 'worm'],
    lines: { 3: 'Small ones hatch, and copy you', 5: 'Somebody always jumps in front of you', 7: 'The eldest is as big as you', 9: 'There are hundreds of you' },
    up(w, m, n) { const me = w.me, last = me.body[me.body.length - 1] || me; m.kids = m.kids || []; while (m.kids.length < MANY(n)) hatch(w, m, n, last.x + (roll(w) - 0.5) * 9, last.y + (roll(w) - 0.5) * 9); m.lay = 4; }, // all at once: you see at a glance what you have reached
    down(w, m, n) { if (n < 9) m.swarm = 0; if (n < 7) m.elder = null; if (!n) m.kids = []; },
    cast(w, m, n, i) { if (m.kids) copy(w, m, n, i, false); }, burst(w, m, n) { if (m.kids) copy(w, m, n, 0, true); },
    hurt(w, m, n, from) { const me = w.me; if (n >= 9) { me.inv = 0.5; return true; } if (n < 5 || !m.kids || !m.kids.length) return; const q = m.kids.slice().sort((a, b) => far(a, from) - far(b, from))[0]; m.kids.splice(m.kids.indexOf(q), 1); me.inv = 0.9; ev(w, 'famgave', { x: q.x, y: q.y, mx: me.x, my: me.y, left: m.kids.length }); return true; },
    step(w, m, n, dt) {
      const me = w.me, L = (m.kids = m.kids || []), most = MANY(n), foe = closest(w, me, 95), last = me.body[me.body.length - 1] || me; m.lay = (m.lay === undefined ? 0.8 : m.lay) - dt * (foe ? 1.6 : 1); if (L.length < most && m.lay <= 0) { m.lay = 4.4; hatch(w, m, n, last.x, last.y); } if (m.do) { for (const d of m.do) if ((d.t -= dt) <= 0) { d.done = true; act(w, m, d); } m.do = m.do.filter((d) => !d.done); }
      L.forEach((q, i) => { // they run along, they fetch, they nibble
        q.t += dt; q.nip -= dt; const a = me.a + PI + (i - (L.length - 1) / 2) * 0.75, home = { x: me.x + Math.cos(a) * 21, y: me.y + Math.sin(a) * 21 }; let to = home, v = 74; const s = foe && (w.grip || foe.dazed > 0 || gap(foe, me) < 62) ? foe.segs[(i * 2 + 1) % foe.segs.length] : null, c = !foe && n >= 5 ? (q.c && !q.c.dead ? q.c : (q.c = w.food.find((o) => !o.dead && !o.k && far(o, me) < 62 && !L.some((z) => z !== q && z.c === o)) || null)) : null; if (s && !s.pop) { to = s; v = 96; } else if (c) { to = c; v = 92; }
        const d = far(to, q), stop = s ? s.r + 2 : c ? 2 : 3; if (d > stop) { const u = Math.atan2(to.y - q.y, to.x - q.x), z = Math.min(v, d * 7) * dt; q.a += turn(q.a, u) * Math.min(1, dt * 14); q.x += Math.cos(u) * z; q.y += Math.sin(u) * z; q.go = true; } else q.go = false; if (far(q, me) > 170) { q.x = me.x; q.y = me.y; } if (c && d < 5) { S.swallow(w, c); q.c = null; ev(w, 'famfetch', { x: q.x, y: q.y }); }
        if (s && d < s.r + 7 && q.nip <= 0) { q.nip = 0.8 + roll(w) * 0.3; const j = foe.segs.indexOf(s); ev(w, 'famnibble', { x: q.x, y: q.y }); hit(w, foe, 0.0052, q.x, q.y, { seg: j }); } for (const o of L) if (o !== q) { const e = far(o, q); if (e < 7 && e > 0.01) { q.x += ((q.x - o.x) / e) * (7 - e) * 0.3; q.y += ((q.y - o.y) / e) * (7 - e) * 0.3; } }
      });
      if (n >= 7) { let E = m.elder; if (!E) { E = m.elder = { x: last.x, y: last.y, a: me.a, body: [], t: 0 }; ev(w, 'famelder', { x: E.x, y: E.y }); } E.t += dt; const a = me.a + 1.9 * (m.sideE || 1), hx = me.x + Math.cos(a) * 26, hy = me.y + Math.sin(a) * 26, d = Math.hypot(hx - E.x, hy - E.y), u = Math.atan2(hy - E.y, hx - E.x), v = Math.min(108, d * 5); if (d > 2) { E.x += Math.cos(u) * v * dt; E.y += Math.sin(u) * v * dt; } E.vx = Math.cos(u) * v; E.vy = Math.sin(u) * v; E.a += turn(E.a, foe ? Math.atan2(foe.segs[0].y - E.y, foe.segs[0].x - E.x) : d > 6 ? u : me.a) * Math.min(1, dt * 8); if (d > 190) { E.x = me.x; E.y = me.y; } while (E.body.length < me.body.length) E.body.push({ x: E.x, y: E.y, a: E.a }); E.body.length = me.body.length; let p = E; for (const q of E.body) { const e = far(p, q), b = Math.atan2(p.y - q.y, p.x - q.x); if (e > 7) { q.x = p.x - Math.cos(b) * 7; q.y = p.y - Math.sin(b) * 7; } q.a = b; p = q; } }
      if (n < 9) return; if (!m.swarm) ev(w, 'famswarm', { x: me.x, y: me.y }); m.swarm = Math.min(1, (m.swarm || 0) + dt / 3); me.inv = Math.max(me.inv, 0.2); m.eat = (m.eat || 0) - dt; const c = w.beasts.filter((b) => !b.dying && !b.mine && !b.m).sort((x, y) => gap(x, me) - gap(y, me))[0]; m.on = c && gap(c, me) < 190 ? c : null; if (!m.on || m.swarm < 0.35) return; const b = m.on; if (b.asleep) { b.asleep = false; b.awake = true; } stun(b, 0.6); b.z = Math.min(7, (b.z || 0) + dt * 9); // they pick it up
      const H0 = b.segs[0], u = Math.atan2(me.y - H0.y, me.x - H0.x), d = far(me, H0); if (d > 40) for (const s of b.segs) { s.x += Math.cos(u) * 26 * dt; s.y += Math.sin(u) * 26 * dt; } if (m.eat > 0) return; m.eat = 0.55; const i = Math.floor(roll(w) * b.segs.length), s = b.segs[i]; if (!s.pop) { ev(w, 'famcarry', { x: s.x, y: s.y, hue: b.g.hue, twist: b.g.twist }); hit(w, b, 0.034, s.x, s.y, { seg: i }, true); } m.took = (m.took || 0) + 1; if (!b.dying && m.took % 3 === 0) rip(w, b, s, 60);
    },
  });
  const PI = Math.PI;
  function act(w, m, d) {
    const me = w.me; if (d.elder) { const E = m.elder; if (!E) return; const K = (me.kit || [])[d.slot], all = me.spine.map((s) => Object.assign({}, s)); if (d.whole || !K) self(w, E.x, E.y, all, E.body, { what: 'elder', share: 9 * 0.6 }); else self(w, E.x, E.y, all, E.body, { what: 'elder', i: K.from - 1, from: K.from, to: K.to, share: 5 * 0.6 }); ev(w, 'famecho', { x: E.x, y: E.y, slot: d.slot }); return; }
    const q = d.q; if (!m.kids.includes(q) || !q.k || !O[q.k]) return; q.hop = 0.3; self(w, q.x, q.y, [{ k: q.k, size: 1, n: 0, swing: 0, wob: q.wob }], [{ x: q.x, y: q.y, a: q.a }], { what: 'kid', share: d.share });
  }

  // ========================================================================== THE WILD ONES
  // Rare. A cuckoo passes for one of whatever you have most of, a big one for two. The chimera
  // does the same and is a weapon: it is what a whole family can feed.
  const UP = S.UP || [0, 1, 3.5, 13], tool = S.tool || {};
  if (S.organ) {
    S.organ('cuckoo', { name: 'Cuckoo', tier: 3, plain: true, wild: true, hidden: true, does: 'Counts as one of your biggest kind', fire(w, s, P, q) { const c = count(w.me), n = c.top ? c.n[c.top] : 0; if (tool.stack) tool.stack(w, P, q, 'cuckoo', n * [0, 0.09, 0.25, 0.7][s.size]); } });
    const HEADS = { name: 'Chimera', tier: 3, wild: true, hidden: true, cool: 4, wind: 0.14, root: 0.55, reach: 52, does: 'Three heads. Your biggest kind feeds them', best: 'a whole kind of flesh',
      skill(w, s, P, o) { // three heads, one after the other, side by side
        const c = count(w.me), n = Math.max(1, c.top ? c.n[c.top] : 1), v = S.worth(P, 2.2 * n * UP[s.size]), R = 34 + 5 * s.size;
        for (let i = 0; i < 3; i++) tool.later(w, i * 0.13, () => { const a = o.a + (i - 1) * 0.42; tool.fx(w, P, 'snap', { x: o.x + Math.cos(a) * 14, y: o.y + Math.sin(a) * 14, a, r: R, life: 0.22 }); tool.strike(w, P, tool.arc(o.x, o.y, a, 0.55, R + 12), v, o); });
      } };
    if (tool.weapon) tool.weapon('chimera', HEADS);
  }
  // Luck deals, you choose. Animals carry what the world has to offer. Two things are ours: once
  // in a while one of them carries a wild one, and the piece that would make seven or nine is shy:
  // most of the time it isn't there, wherever you look. That is the piece you hunt for. All odds
  // are here; tools/luck.js says what they make of a thousand runs.
  //   shy   how likely the piece that completes a step is really there      torn  the same for what you tear off a giant: sometimes there is only the muscle of it
  //   seek  by how many you have: something your family is missing
  //   wild  one of three carries a cuckoo or a chimera (from world 2)       young, kin  the same two among a giant's young
  const LUCK = { shy: { 5: 0.2, 7: 0.02, 9: 0.15 }, torn: { 5: 0.35, 7: 0.1, 9: 0.4 }, seek: [0, 0, 0, 0, 0, 0.17, 0, 0.35, 0, 0], wild: 0.018, young: 0.09, kin: 0.25 };
  const missing = (w) => { const me = w.me, c = count(me), own = new Set(me.spine.map((s) => s.k)); return c.top ? FAM[c.top].organs.filter((k) => O[k] && !O[k].hidden && !own.has(k)) : []; };
  const drawn = (w, l) => { let sum = 0; const v = l.map((k) => [0, 5, 3.4, 1.6, 0.5][O[k].tier || 1]); for (const q of v) sum += q; let x = roll(w) * sum; for (let i = 0; i < l.length; i++) if ((x -= v[i]) <= 0) return l[i]; return l[l.length - 1]; };
  const next1 = (w, k) => { let s = 0; for (const g of gain(w.me, k)) s = Math.max(s, g.step); return s; }; // the step this one would complete
  const others = (w, not) => { const set = (w.skin && w.skin.set) || {}, l = [].concat(set.common || [], set.rare || [], (w.me.diet && w.me.diet.organs) || []).filter((k) => O[k] && !O[k].hidden && !not.includes(k) && next1(w, k) < 5); return l.length ? l[Math.floor(roll(w) * l.length)] : null; };
  function shy(w, q, l) { // l: who stands next to it. Every animal is asked once per step, so looking again doesn't help
    const s = next1(w, q.k); if (s < 5 || LUCK.shy[s] >= 1 || q.famShy === s + q.k) return; q.famShy = s + q.k; if (roll(w) < LUCK.shy[s]) return; const k = others(w, l.map((o) => o.k)); if (k) q.k = k;
  }
  function deal(w, t) { // a new three
    const c = count(w.me), n = Math.min(9, c.top ? c.n[c.top] : 0), l = t.l.filter((q) => !q.dead && q.k), have = new Set(l.map((q) => q.k)), pair = {}; for (const s of w.me.spine) pair[s.k] = (pair[s.k] || 0) + 1; if (l.length < 2) return; const free = l.filter((q) => !(pair[q.k] >= 2)), one = free.length ? free[Math.floor(roll(w) * free.length)] : null, x = roll(w), y = roll(w);
    if (one && O.cuckoo && w.skin.n > 1 && x < LUCK.wild) { one.k = roll(w) < 0.6 ? 'cuckoo' : 'chimera'; one.famWild = true; } else if (one && y < LUCK.seek[n]) { const m = missing(w).filter((k) => !have.has(k)); if (m.length) one.k = drawn(w, m); } for (const q of l) shy(w, q, l);
  }
  const INNARDS = ['muscle', 'knee', 'nerve', 'fat', 'valve', 'gland', 'boil', 'liver'];
  function torn(w, k) { const s = next1(w, k); if (s < 5 || LUCK.torn[s] >= 1 || roll(w) < LUCK.torn[s]) return k; const l = INNARDS.filter((q) => O[q] && next1(w, q) < 5); return l.length ? l[Math.floor(roll(w) * l.length)] : k; }
  { const f = H.tear; if (f) H.tear = function (w, b, p, limb, how) { const k = S.known ? S.known(limb.k) : limb.k, q = torn(w, k); return f.call(this, w, b, p, q === k ? limb : Object.assign({}, limb, { k: q }), how); }; }
  const trios = (w) => { // new ones are dealt; when you have changed, whoever you can't see is asked again
    const C = w.crowd; if (!C || !C.trios) return; const again = C.famKey !== w.famKey; C.famKey = w.famKey; if (again) for (const b of w.beasts) if (b.prize && b.g.small && !b.dying && far(b.segs[0], w.me) > 85) { const q = { k: b.prize, famShy: b.famShy }; shy(w, q, []); b.prize = q.k; b.famShy = q.famShy; } for (const t of C.trios) if (!t.fam) { t.fam = 1; if (!t.over) deal(w, t); } else if (again && !t.over && far(t.l[0], w.me) > 85) for (const q of t.l) if (!q.dead && q.k) shy(w, q, t.l);
  };
  { const f = H.young; if (f) H.young = function (w, b) { // and the giant's five
    const l = f.apply(this, arguments), n = w.skin ? w.skin.n : 1, free = () => l.filter((q) => O[q.k] && !w.me.spine.some((s) => s.k === q.k) && !q.wild), put = (q, k, size) => { q.k = k; q.size = size; q.wild = true; q.label = `${['', '', 'Big ', 'Huge '][size]}${size > 1 ? O[k].name.toLowerCase() : O[k].name}`; q.does = O[k].does; };
    if (O.cuckoo && n > 1 && roll(w) < LUCK.young) { const q = free()[0]; if (q) put(q, roll(w) < 0.6 ? 'cuckoo' : 'chimera', 1); } for (const q of l) if (O[q.k] && !q.wild) { const s = next1(w, q.k); if (s >= 5 && roll(w) > LUCK.shy[s]) { const k = others(w, l.map((o) => o.k)); if (k) { const z = q.size || 1; put(q, k, z); q.wild = false; } } } const m = missing(w).filter((k) => !l.some((q) => q.k === k)); if (m.length && roll(w) < LUCK.kin) { const q = free().pop(), k = drawn(w, m); if (q && next1(w, k) < 5) put(q, k, 1); } return l;
  }; }

  S.fam = { KEYS, STEPS, FAM, family, plus, count, gain, at, st, stepOf, look, hit, gap, closest, nearSeg, stun, hurl, rip, live, push, plant, LUCK, missing, deal, shy, torn, trios, self, within, HARD, more: [trios] };
  if (S.famLook) { const f = S.famLook; delete S.famLook; f(); }
})(typeof module === 'object' && module.exports ? require('../speck.js') : window.Speck, typeof module === 'object' && module.exports ? require('../brood.js') : window.Brood);

}).call(self, self.DMath.mixed(self.Math));

// ---- 3-habits.js
if (self.Draw) (function (Math) {
(function (root, make) {
  if (typeof module === 'object' && module.exports) return; // nothing to see in Node
  make(root.Speck, root.Draw);
})(typeof self === 'undefined' ? this : self, function (S, D) {
  'use strict';
  const { art, INK, TAU } = S.tool, { dot, line } = D, box = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };

  art('knee', (g, x, y, z, now, up) => { const b = 0.5 + up * 0.7, c = Math.cos(b), d = Math.sin(b); for (const [e, k] of [[1.3, INK], [0, '#fff1d0']]) { line(g, x, y, x - c * z * 1.35, y - d * z * 1.35, 2 + e, k); line(g, x, y, x - c * z * 1.35, y + d * z * 1.35, 2 + e, k); } dot(g, x + z * 0.2, y, z * 0.62 + 1, INK); dot(g, x + z * 0.2, y, z * 0.62, '#ff7d6a'); dot(g, x + z * 0.35, y - z * 0.1, z * 0.34, '#ffd9b8'); });
  art('valve', (g, x, y, z, now, up) => { const p = z * 1.15, o = 0.25 + up * 0.6 + Math.max(0, Math.sin(now / 260)) * 0.15; dot(g, x, y, p + 1, INK); dot(g, x, y, p, '#c8344a'); dot(g, x, y, p * 0.78, '#3d0a1e'); for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + (i / 3) * TAU; line(g, x + Math.cos(a - 0.6) * p * 0.8, y + Math.sin(a - 0.6) * p * 0.8, x + Math.cos(a) * p * o, y + Math.sin(a) * p * o, 1.4, '#ffd9e0'); line(g, x + Math.cos(a + 0.6) * p * 0.8, y + Math.sin(a + 0.6) * p * 0.8, x + Math.cos(a) * p * o, y + Math.sin(a) * p * o, 1.4, '#ff9fb0'); } });
  art('stinger', (g, x, y, z, now, up) => { const k = up * 1.6, pts = [[-1.15, 0.85, 0.42], [-0.35, 0.95, 0.5], [0.4, 0.6, 0.56], [0.75, -0.15, 0.62]]; for (const e of [1, 0]) { line(g, x + z * 0.6, y - z * 0.3, x - z * 0.35, y - z * 1.15 - k, 1.8 + e * 1.8, e ? INK : '#fff1d0'); pts.forEach(([u, v, r], i) => dot(g, x + u * z, y + v * z, r * z + e, e ? INK : i % 2 ? '#3a1a10' : '#ff9a2e')); } dot(g, x + z * 0.75, y - z * 0.2, z * 0.4, '#ffc15a'); box(g, x - z * 0.45, y - z * 1.2 - k, 1, 1, '#9be04a'); });
  art('patch', (g, x, y, z, now, up) => { const p = Math.round(z * 1.15), j = up > 0.3 ? 1 : 0; box(g, x - p - 1, y - p - 1, p * 2 + 2, p * 2 + 2, INK); box(g, x - p - j, y - p - j, p, p, '#ff8a3d'); box(g, x + j, y - p - j, p, p, '#5be38b'); box(g, x - p - j, y + j, p, p, '#8f6bff'); box(g, x + j, y + j, p, p, '#ffd23f'); for (let i = -p; i < p; i += 2) { box(g, x + i, y, 1, 1, '#fff'); box(g, x, y + i, 1, 1, '#fff'); } });
  art('fat', (g, x, y, z, now, up) => { const j = Math.sin(now / 190) * 0.5 * (1 + up); for (const e of [1, 0]) for (const [u, v, r] of [[-0.6, 0.3, 0.75], [0.65, 0.35, 0.7], [0, -0.35, 0.85]]) dot(g, x + u * z, y + v * z + j * u, r * z + e, e ? INK : v < 0 ? '#fff0c2' : '#ffdf8f'); dot(g, x - z * 0.2, y - z * 0.6, z * 0.3, '#ffffff'); box(g, x - z * 0.7, y + z * 0.4, 1, 1, '#e0a850'); box(g, x + z * 0.6, y + z * 0.5, 1, 1, '#e0a850'); });
  art('ear', (g, x, y, z, now, up) => { const p = z * (1.1 + up * 0.3); for (const e of [1, 0]) { dot(g, x, y - p * 0.25, p * 0.85 + e, e ? INK : '#ffb59a'); dot(g, x - p * 0.15, y + p * 0.6, p * 0.5 + e, e ? INK : '#ffb59a'); } dot(g, x + p * 0.12, y - p * 0.25, p * 0.5, '#c4553f'); dot(g, x + p * 0.05, y - p * 0.15, p * 0.26, '#5a1428'); box(g, x - p * 0.55, y - p * 0.7, 1, 1, '#fff'); if (up > 0.1) for (let i = 1; i < 3; i++) box(g, x + p + i * 2, y - i, 1, i * 2, '#ffe08a'); });
  art('boil', (g, x, y, z, now, up) => { const p = z * (1 + Math.sin(now / 160) * 0.06 + up * 0.4); dot(g, x, y + p * 0.2, p + 1, INK); dot(g, x, y + p * 0.2, p, '#d8344a'); dot(g, x, y - p * 0.1, p * 0.7, '#ff7a6a'); dot(g, x, y - p * 0.45, p * 0.42 + 0.6, '#c2571c'); dot(g, x, y - p * 0.45, p * 0.42, '#f2ff8a'); box(g, x - 1, y - p * 0.75, 1, 1, '#fff'); if (up > 0.2) for (let i = 0; i < 4; i++) dot(g, x + (i - 1.5) * 3, y - p * 1.2 - up * 3 * (i % 2 + 1), 0.9, '#d8ff6a'); });
  art('liver', (g, x, y, z, now, up) => { const p = z * (1 + up * 0.25); for (const e of [1, 0]) for (const [u, v, r, c] of [[-0.45, 0, 0.85, '#8e2f2a'], [0.35, 0.05, 0.66, '#7a2420'], [0.95, 0.2, 0.42, '#7a2420']]) dot(g, x + u * p, y + v * p, r * p + e, e ? INK : c); dot(g, x - p * 0.6, y - p * 0.3, p * 0.4, '#d9705a'); line(g, x - p * 0.05, y - p * 0.6, x + p * 0.1, y + p * 0.6, 1, '#4a1210'); box(g, x + p * 0.3, y + p * 0.55, 2, 2, '#7ed957'); });
  art('maw', (g, x, y, z, now, up, n = 0) => { const p = z * (1.05 + Math.min(0.5, n * 0.004) + up * 0.25), o = 0.35 + 0.25 * Math.abs(Math.sin(now / 330)) + up * 0.4; dot(g, x, y, p + 1.2, INK); dot(g, x, y, p, '#7b2fa8'); dot(g, x - p * 0.3, y - p * 0.5, p * 0.35, '#b56be0'); box(g, x - p * 0.8, y - p * o * 0.6, p * 1.6, Math.max(2, p * o * 1.3), '#1c0420'); for (let i = -2; i <= 2; i++) { box(g, x + i * p * 0.34 - 0.5, y - p * o * 0.6, 1, 2, '#fff'); box(g, x + (i + 0.5) * p * 0.34 - 0.5, y + p * o * 0.7 - 2, 1, 2, '#fff'); } });
  art('nerve', (g, x, y, z, now, up) => { const hot = up > 0.05 || Math.sin(now / 90) > 0.9; for (const e of [1, 0]) { for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.3, r = z * (1.25 + 0.25 * Math.sin(now / 120 + i * 2) + up * 0.6), mx = x + Math.cos(a) * r * 0.55 + (i % 2 ? 1 : -1) * 0.8, my = y + Math.sin(a) * r * 0.55; line(g, x, y, mx, my, 1 + e * 2, e ? INK : '#ffe45c'); line(g, mx, my, x + Math.cos(a + 0.25) * r, y + Math.sin(a + 0.25) * r, 1 + e * 2, e ? INK : hot ? '#fff' : '#ffc23a'); } dot(g, x, y, z * 0.55 + e, e ? INK : hot ? '#fff' : '#ff9a2e'); } });
  art('bristle', (g, x, y, z, now, up) => { for (const e of [1, 0]) for (let i = 0; i < 7; i++) { const a = -Math.PI + (i / 6) * Math.PI, l = z * (1.45 + up * 0.7 + (i % 2) * 0.2); line(g, x + Math.cos(a) * z * 0.4, y + z * 0.4 + Math.sin(a) * z * 0.4, x + Math.cos(a) * l, y + z * 0.4 + Math.sin(a) * l, 1 + e * 2, e ? INK : i % 2 ? '#eef4ff' : '#9aa8c8'); } dot(g, x, y + z * 0.5, z * 0.72 + 1, INK); dot(g, x, y + z * 0.5, z * 0.72, '#4f5b80'); box(g, x - z * 0.4, y + z * 0.25, 1, 1, '#d3dcec'); });
  art('queen', (g, x, y, z, now, up) => { const f = Math.sin(now / 45) * (0.4 + up); for (const e of [-1, 1]) { dot(g, x + e * z * 1.05, y - z * (0.25 + f * 0.25), z * 0.55 + 0.8, INK); dot(g, x + e * z * 1.05, y - z * (0.25 + f * 0.25), z * 0.55, '#dff4ff'); } dot(g, x, y + z * 0.35, z * 0.9 + 1, INK); dot(g, x, y + z * 0.35, z * 0.9, '#ffb02e'); for (const v of [0.1, 0.6]) box(g, x - z * 0.7, y + z * v, z * 1.4, 1, '#3a1a08'); for (let i = -1; i <= 1; i++) line(g, x + i * z * 0.45, y - z * 0.5, x + i * z * 0.6, y - z * (i ? 1.15 : 1.4), 1, '#fff3ad'); box(g, x - z * 0.3, y - z * 0.25, 1, 1, INK); box(g, x + z * 0.3, y - z * 0.25, 1, 1, INK); });
  art('muscle', (g, x, y, z, now, up) => { const l = z * (1.45 - up * 0.5), h = z * (0.62 + up * 0.35); line(g, x - l - 1, y + 1, x + l + 1, y - 1, 3, INK); line(g, x - l, y + 1, x + l, y - 1, 1.4, '#fff1d0'); for (const e of [1, 0]) for (let i = -2; i <= 2; i++) dot(g, x + i * z * 0.36, y - i * 0.3, h * (1 - Math.abs(i) * 0.2) + e, e ? INK : '#d8323c'); for (let i = -1; i <= 1; i++) line(g, x - z * 0.7, y + i * h * 0.5 + 0.6, x + z * 0.7, y + i * h * 0.5 - 0.4, 1, i ? '#a01d2c' : '#ff8a80'); });
  art('jaw', (g, x, y, z, now, up) => { const o = z * (0.28 + up * 0.6 + Math.max(0, Math.sin(now / 420)) * 0.15), W = z * 1.25; for (const s of [-1, 1]) { for (const e of [1, 0]) for (let i = -2; i <= 2; i++) dot(g, x + i * W * 0.42, y + s * (o + z * 0.35 - Math.abs(i) * z * 0.1), z * 0.42 + e, e ? INK : s < 0 ? '#ff4a5e' : '#d8283f'); for (let i = -2; i <= 2; i++) box(g, x + i * W * 0.36 - 0.5, y + s * o - (s > 0 ? 1 : 0), 1, 2, '#fff'); } });
  art('hand', (g, x, y, z, now, up) => { const c = up * z * 0.35; for (const e of [1, 0]) { for (const [u, l] of [[-0.78, 0.95], [-0.26, 1.3], [0.28, 1.2]]) line(g, x + u * z, y + z * 0.2, x + u * z * 1.35, y - z * l + c, 1.5 + e * 1.8, e ? INK : '#ffd2ac'); line(g, x + z * 0.4, y + z * 0.6, x + z * 1.3, y - z * 0.05 + c, 1.5 + e * 1.8, e ? INK : '#ffd2ac'); dot(g, x - z * 0.1, y + z * 0.55, z * 0.72 + e, e ? INK : '#ffc498'); } for (const [u, l] of [[-0.78, 0.95], [-0.26, 1.3], [0.28, 1.2]]) box(g, x + u * z * 1.35 - 0.5, y - z * l + c - 0.5, 1, 1, '#c24a4a'); box(g, x - z * 0.5, y + z * 0.6, z * 0.7, 1, '#d98a66'); });
  art('wings', (g, x, y, z, now, up) => { const f = Math.sin(now / 60) * (0.3 + up * 0.7); for (const s of [-1, 1]) for (const e of [1, 0]) { dot(g, x + s * z * 0.8, y - z * (0.35 + f * 0.5), z * 0.72 + e, e ? INK : '#dcd4ff'); dot(g, x + s * z * 1.25, y - z * (0.6 + f * 0.8), z * 0.45 + e, e ? INK : '#f3efff'); dot(g, x + s * z * 0.6, y + z * 0.4, z * 0.42 + e, e ? INK : '#a995ee'); } dot(g, x, y, z * 0.38 + 1, INK); dot(g, x, y, z * 0.38, '#7a5fd0'); });
  art('spleen', (g, x, y, z, now, up) => { const p = z * (1 + up * 0.35), a = 0.5 + 0.5 * Math.sin(now / 110); for (const e of [1, 0]) for (let i = 0; i < 6; i++) { const b = -1.3 + i * 0.52; dot(g, x - p * 0.35 + Math.cos(b) * p * 0.8, y + Math.sin(b) * p, p * (0.44 + (i === 2 || i === 3 ? 0.12 : 0)) + e, e ? INK : i % 2 ? '#5a2a86' : '#7a3cb0'); } line(g, x + p * 0.3, y - p * 0.7, x + p * 0.55, y + p * 0.2, 1, '#c79aff'); box(g, x + p * 0.4, y - p * 0.1, 2, 2, a > 0.6 ? '#ff5f7d' : '#a02a50'); });
  art('cheek', (g, x, y, z, now, up) => { const j = Math.sin(now / 230) * 0.6; for (const e of [1, 0]) { dot(g, x - z * 0.1, y - z * 0.1, z * 0.95 + e, e ? INK : '#e0a068'); dot(g, x + z * 0.45, y + z * 0.45 + j * 0.4, z * 0.8 + up * 1.5 + e, e ? INK : '#f7c894'); } dot(g, x + z * 0.5, y + z * 0.5 + j, z * 0.42, '#c98a5a'); box(g, x - z * 0.55, y - z * 0.4, 1, 1, INK); box(g, x - z * 1.05, y, 2, 1, '#ff8a9e'); line(g, x - z * 0.7, y + z * 0.35, x - z * 0.1, y + z * 0.4, 1, '#7a4a28'); });
  art('stem', (g, x, y, z, now, up) => { const j = Math.sin(now / 300) * 0.15; dot(g, x, y, z * (1.1 + j * 0.3) + 1.2, INK); dot(g, x, y, z * (1.1 + j * 0.3), '#bff5e4'); dot(g, x + z * 0.1, y + z * 0.1, z * 0.8, '#7fe0c4'); dot(g, x + j * 4, y, z * 0.42, '#2f8f7a'); box(g, x - z * 0.55, y - z * 0.6, 2, 1, '#fff'); if (up > 0.1) for (let i = 0; i < 6; i++) dot(g, x + Math.cos(i) * z * 1.7, y + Math.sin(i) * z * 1.7, 1, '#fff'); });
  art('appendix', (g, x, y, z, now, up, n = 0) => { const hot = Math.min(1, n / 30), p = z * (0.85 + hot * 0.3 + up * 0.2), j = hot > 0.7 ? Math.sin(now / 40) * 0.7 : 0, a = now / 90; for (const e of [1, 0]) { for (let i = 0; i < 6; i++) dot(g, x + p * 0.5 + Math.sin(i * 0.9) * z * 0.45, y - p * 0.6 - i * z * 0.17, 0.9 + e, e ? INK : '#c9b458'); dot(g, x + j, y + z * 0.35, p + e, e ? INK : hot > 0.7 ? '#e8402e' : hot > 0.35 ? '#c98a2e' : '#7f8a3a'); } dot(g, x + j - p * 0.3, y, p * 0.36, hot > 0.7 ? '#ffb08a' : '#c3cf72'); box(g, x + j - 1, y + z * 0.5, 3, 1, INK); dot(g, x + p * 0.5 + Math.sin(4.5) * z * 0.45 + Math.cos(a) * 0.5, y - p * 0.6 - z * 0.95, 0.9 + hot, Math.floor(now / 80) % 2 ? '#fff' : '#ff8a3d'); }); // a little bomb with a gut for a fuse
  art('leech', (g, x, y, z, now, up) => { for (const e of [1, 0]) for (let i = 0; i < 7; i++) { const u = i / 6, a = u * 2.8 + Math.sin(now / 200) * 0.3; dot(g, x + z * (1.1 - u * 2.1), y + Math.sin(a) * z * 0.6 - z * 0.2, z * (0.4 + 0.35 * Math.sin(u * 3.1)) * (1 + up * 0.3) + e, e ? INK : i % 2 ? '#2f3b6e' : '#4557a0'); } dot(g, x + z * 1.15, y - z * 0.2, z * 0.34, '#ff5f7d'); box(g, x - z * 0.2, y + z * 0.05, 2, 1, '#9fb0ff'); });
  art('clock', (g, x, y, z, now, up) => { const p = z * 1.05, on = Math.floor(now / 350) % 2; dot(g, x, y, p + 1.2, INK); dot(g, x, y, p, '#8fa3b8'); dot(g, x, y, p * 0.78, '#e8f2f6'); let py = y; for (let i = -3; i <= 3; i++) { const Y = y + [0, 0, -2.4, 2, 0, 0, 0][i + 3] * (0.7 + up); if (i > -3) line(g, x + (i - 1) * p * 0.24, py, x + i * p * 0.24, Y, 1, '#e0284a'); py = Y; } box(g, x + p * 0.5, y - p * 0.6, 1, 1, on ? '#ff2f55' : '#7a2030'); line(g, x - p, y + p * 0.6, x - p * 1.5, y + p * 1.2, 1, '#8fa3b8'); });
  art('fever', (g, x, y, z, now, up) => { const p = z * (1 + up * 0.3); for (const e of [1, 0]) for (let i = 0; i < 5; i++) { const a = -2.6 + i * 0.52, l = p * (1.35 + 0.3 * Math.sin(now / 80 + i * 1.7)); line(g, x, y, x + Math.cos(a) * l, y + Math.sin(a) * l, 2 + e * 1.8, e ? INK : i % 2 ? '#ffb03a' : '#ff6a2a'); } dot(g, x, y + p * 0.25, p * 0.8 + 1, INK); dot(g, x, y + p * 0.25, p * 0.8, '#ff3d2e'); dot(g, x, y + p * 0.35, p * 0.5, '#ffd23f'); box(g, x - p * 0.35, y + p * 0.1, 1, 1, INK); box(g, x + p * 0.35, y + p * 0.1, 1, 1, INK); });
  art('cyst', (g, x, y, z, now, up) => { const p = z * 1.12, a = Math.sin(now / 700) * 0.4; dot(g, x, y, p + 1.2, INK); dot(g, x, y, p, '#b98ad0'); dot(g, x, y - p * 0.22, p * 0.76, '#dcb8ec'); for (let i = -3; i <= 3; i++) { const v = y + p * 0.32 - Math.abs(i) * Math.abs(i) * 0.12 + a; box(g, x + (i * p) / 4.2, v, 1, 1, '#4a1f5e'); if (i % 2) box(g, x + (i * p) / 4.2 + Math.sign(i) * 0.6, v + 1.4, 1, 1, '#4a1f5e'); } box(g, x - p * 0.5, y - p * 0.6, 2, 1, '#fff'); }); // a lid that is still shut
});

}).call(self, self.DMath.mixed(self.Math));

// ---- 7-fx.js
if (self.Draw) (function (Math) {
(function (root, make) {
  if (typeof module === 'object' && module.exports) return;
  make(root.Speck, root.Brood, root.Draw, root.Look);
})(typeof self === 'undefined' ? this : self, function (S, B, D, L) {
  'use strict';
  const { INK, TAU } = S.tool, { dot, line, hoop } = D, { turn } = B, G = { a: '#ffd23f', b: '#fff7d6', c: '#ff8a3d' }, V = { a: '#8fdc3a', b: '#efffb8', c: '#4f9a1e' }, U = { a: '#a86ae0', b: '#f3dcff', c: '#5a2a86' };
  const pal = (e) => (e.sick ? V : e.purple ? U : G), at = (e) => (e.on ? [e.on.x + (e.dx || 0), e.on.y + (e.dy || 0)] : [e.x, e.y]);
  // A pixel-true wedge between two radii.
  const wedge = (g, x, y, a, half, r0, r1, c, al) => { if (al <= 0.02) return; g.where(x - r1 - 1, y - r1 - 1, x + r1 + 1, y + r1 + 1, c, al, (px, py) => { const dx = px - x, dy = py - y, d = Math.hypot(dx, dy); return d < r1 && d > r0 && Math.abs(turn(a, Math.atan2(dy, dx))) < half ? 1 : 0; }); };
  const P = {
    // three claws dragged across: the shape is the whole wedge, the cuts are what you see
    rake(g, e, x, y, k, c) { const s = e.flip ? -1 : 1, sweep = -e.half + 2 * e.half * Math.min(1, k * 1.9); for (const [u, w, col] of [[0, 4.4, INK], [0, 2.6, c.a], [0.1, 1.2, '#fff']]) for (let i = 0; i < 3; i++) { const R = e.r * (0.62 + i * 0.19); let px = null; for (let j = 0; j <= 7; j++) { const b = e.a + s * (-e.half + (sweep + e.half) * (j / 7)), X = x + Math.cos(b) * R, Y = y + Math.sin(b) * R; if (px !== null && j / 7 > k * 1.3 - 0.55 + u) line(g, px[0], px[1], X, Y, w * (0.5 + 0.5 * (j / 7)), col); px = [X, Y]; } } },
    gape(g, e, x, y, k, c) { const R = e.r * (0.7 + 0.3 * k), o = 0.35 + k * 0.75; for (const s of [1, -1]) for (const [w, col] of [[4.6, INK], [2.8, '#ff4a5e']]) { let p = null; for (let j = 0; j <= 6; j++) { const u = j / 6, b = e.a + s * o * (1 - u * 0.55), r = R * (0.25 + 0.75 * u), X = x + Math.cos(b) * r, Y = y + Math.sin(b) * r; if (p) line(g, p[0], p[1], X, Y, w, col); p = [X, Y]; } } for (const s of [1, -1]) for (let j = 1; j < 5; j++) { const u = j / 5, b = e.a + s * o * (1 - u * 0.55), r = R * (0.25 + 0.75 * u); dot(g, x + Math.cos(b - s * 0.14) * r, y + Math.sin(b - s * 0.14) * r, 1.1, '#fff'); } },
    snap(g, e, x, y, k, c) { const m = Math.max(0, 1 - k * 2.6), R = e.r; for (const s of [1, -1]) { const ox = Math.cos(e.a + (s * TAU) / 4) * m * 14, oy = Math.sin(e.a + (s * TAU) / 4) * m * 14; for (const [w, col] of [[5, INK], [3.2, k < 0.4 ? '#fff' : e.purple ? '#7b2fa8' : '#ff4a5e']]) if (k < 0.7) line(g, x + ox - Math.cos(e.a) * R * 0.4, y + oy - Math.sin(e.a) * R * 0.4, x + ox + Math.cos(e.a) * R * 0.6, y + oy + Math.sin(e.a) * R * 0.6, w * (1 - k * 0.3), col); if (k < 0.7) for (let i = -2; i <= 3; i++) dot(g, x + ox * 0.7 + Math.cos(e.a) * R * 0.17 * i, y + oy * 0.7 + Math.sin(e.a) * R * 0.17 * i, 1.4 * (1 - k * 0.5), '#fff'); } if (k > 0.35) for (let i = 0; i < 6; i++) { const b = e.a + i * 1.05 + 0.4, r = R * (0.3 + k * 0.7); { line(g, x + Math.cos(b) * r * 0.7, y + Math.sin(b) * r * 0.7, x + Math.cos(b) * r, y + Math.sin(b) * r, 2.6, INK); line(g, x + Math.cos(b) * r * 0.7, y + Math.sin(b) * r * 0.7, x + Math.cos(b) * r, y + Math.sin(b) * r, 1.2, '#fff'); } } },
    puff(g, e, x, y, k, c) { const R = e.r * 0.75 * (1 - k * 0.8); dot(g, x + Math.cos(e.a) * k * 5, y + Math.sin(e.a) * k * 5, R + 1, INK); dot(g, x + Math.cos(e.a) * k * 5, y + Math.sin(e.a) * k * 5, R, c.b); for (const s of [-0.7, 0.7]) line(g, x + Math.cos(e.a + s) * 5, y + Math.sin(e.a + s) * 5, x + Math.cos(e.a + s) * (6 + k * 7), y + Math.sin(e.a + s) * (6 + k * 7), 1, c.a); },
    hook(g, e, x, y, k, c) { const out = e.hit ? (k < 0.35 ? k / 0.35 : 1) : k < 0.5 ? k * 2 : 2 - k * 2, l = e.l * out, tx = e.x + Math.cos(e.a) * l - (e.x - x) * 0, ty = e.y + Math.sin(e.a) * l, n = 10; for (const [w, col] of [[4.6, INK], [2.8, e.sick ? c.a : '#37c9b2']]) { let p = [x, y]; for (let j = 1; j <= n; j++) { const u = j / n, z = Math.sin(u * 9 + k * 14) * 3.2 * (1 - out * 0.6) * (1 - u), X = x + (tx - x) * u - Math.sin(e.a) * z, Y = y + (ty - y) * u + Math.cos(e.a) * z; line(g, p[0], p[1], X, Y, w * (1 - u * 0.35), col); p = [X, Y]; } } dot(g, tx, ty, 3.6, INK); dot(g, tx, ty, 2.4, e.hit ? '#fff' : '#d8fff4'); },
    stare(g, e, x, y, k, c) { const l = e.l; for (let i = 6; i < l; i += 5) if ((i + Math.floor(k * 30)) % 10 < 6) dot(g, x + Math.cos(e.a) * i, y + Math.sin(e.a) * i, 0.6 + k * 0.8, c.b); dot(g, x + Math.cos(e.a) * 8, y + Math.sin(e.a) * 8, 1 + k * 5, INK); dot(g, x + Math.cos(e.a) * 8, y + Math.sin(e.a) * 8, k * 5, c.b); },
    beam(g, e, x, y, k, c) { const w = e.w * (k < 0.25 ? 0.6 + k * 1.6 : 1.2 * (1 - k)), X = x + Math.cos(e.a) * e.l, Y = y + Math.sin(e.a) * e.l; if (w < 0.6) return; line(g, x + Math.cos(e.a) * 6, y + Math.sin(e.a) * 6, X, Y, w + 3, INK); line(g, x + Math.cos(e.a) * 6, y + Math.sin(e.a) * 6, X, Y, w + 1, c.a); line(g, x + Math.cos(e.a) * 6, y + Math.sin(e.a) * 6, X, Y, Math.max(1, w * (0.4 + 0.1 * e.hot)), '#fff'); dot(g, x + Math.cos(e.a) * 7, y + Math.sin(e.a) * 7, w * 0.9, '#fff'); },
    sting(g, e, x, y, k, c) { const u = k < 0.3 ? k / 0.3 : 1 - (k - 0.3) * 0.6, X = x + Math.cos(e.a) * e.l * u, Y = y + Math.sin(e.a) * e.l * u; line(g, x, y, X, Y, 4, INK); line(g, x, y, X, Y, 2, '#ff9a2e'); dot(g, X, Y, e.end ? 4.2 : 3, INK); dot(g, X, Y, e.end ? 3 : 2, '#fff'); if (k > 0.25) for (let i = 0; i < 4; i++) { const b = e.a + (i - 1.5) * 0.9, r = 5 + k * 12; line(g, X + Math.cos(b) * 4, Y + Math.sin(b) * 4, X + Math.cos(b) * r, Y + Math.sin(b) * r, 1, i % 2 ? c.b : '#ff9a2e'); } },
    lob(g, e, x, y, k, c, ox, oy, now) { const X = x + (e.tx - e.x) * k, Y = y + (e.ty - e.y) * k, h = Math.sin(k * Math.PI) * 18; g.globalAlpha = 0.35; dot(g, X, Y + 2, 3, '#0b0614'); g.globalAlpha = 1; dot(g, X, Y - h, 4.6, INK); dot(g, X, Y - h, 3.6, e.egg ? '#fff0f4' : e.bomb ? '#7f8a3a' : V.a); dot(g, X - 1, Y - h - 1.2, 1.2, e.bomb ? (Math.floor(now / 50) % 2 ? '#fff' : '#ff8a3d') : '#fff'); },
    throw(g, e, x, y, k, c, ox, oy, now) { const X = x + (e.tx - e.x) * k, Y = y + (e.ty - e.y) * k - Math.sin(k * Math.PI) * 10; for (let i = 3; i > 0; i--) dot(g, X - (e.tx - e.x) * 0.05 * i, Y - (e.ty - e.y) * 0.05 * i, 3 - i * 0.7, G.a); dot(g, X, Y, 6, INK); dot(g, X, Y, 5, '#8c1230'); if (e.k2 && L) L.organ(g, e.k2, X, Y, k * 12, 1, now, 0, 0); else dot(g, X, Y, 3, '#8d95a8'); },
    thud(g, e, x, y, k, c) { hoop(g, x, y, e.r * (0.5 + k * 0.5), 2, k < 0.4 ? '#fff' : c.a, 1 - k); for (let i = 0; i < 7; i++) { const b = i * 0.9 + e.seed, r = e.r * (0.5 + k * 0.8); dot(g, x + Math.cos(b) * r, y + Math.sin(b) * r, 1.6 * (1 - k), '#cfa77a'); } },
    quills(g, e, x, y, k, c) { const n = e.n || 14, r1 = e.r * Math.min(1, 0.35 + k * 1.1), r0 = Math.max(6, e.r * (k * 1.25 - 0.3)); for (const [w, col] of [[3, INK], [1.2, c.b]]) for (let i = 0; i < n; i++) { const b = (i / n) * TAU + e.seed; if (r1 > r0) line(g, x + Math.cos(b) * r0, y + Math.sin(b) * r0, x + Math.cos(b) * r1, y + Math.sin(b) * r1, w, col); } },
    sweep(g, e, x, y, k, c) { const s = e.flip ? -1 : 1, head = e.a + s * k * TAU * 1.05; for (const [q, col, al] of [[0, INK, 0.75], [1.5, c.a, 0.95], [4, c.b, 0.9]]) wedge(g, x, y, head - s * (0.9 - q * 0.06), 0.9 - q * 0.08, e.r * 0.62 + q, e.r - q, col, al * (1 - k * k)); dot(g, x + Math.cos(head) * e.r * 0.86, y + Math.sin(head) * e.r * 0.86, 3.4, INK); dot(g, x + Math.cos(head) * e.r * 0.86, y + Math.sin(head) * e.r * 0.86, 2.2, '#fff'); },
    cone(g, e, x, y, k, c) { for (let i = 0; i < 3; i++) { const r = e.r * Math.min(1, k * 1.5 - i * 0.24); if (r > 5) { wedge(g, x, y, e.a, e.half, r - 5.5, r + 1, INK, Math.min(0.9, (1 - k) * 1.8)); wedge(g, x, y, e.a, e.half, r - 4.5, r, i ? '#9fd8ff' : '#fff', Math.min(1, (1 - k) * 2)); } } },
    throb(g, e, x, y, k, c) { const r = e.r * Math.min(1, 0.3 + k * 1.2); hoop(g, x, y, r + 1, 5, INK, (1 - k) * 0.8); hoop(g, x, y, r, 3, k < 0.35 ? '#fff' : e.sick ? c.a : '#cf4a86', 1 - k); },
    ward(g, e, x, y, k) { const r = e.r + Math.sin(k * 26) * 0.6, n = 12; for (const [w, col] of [[3, INK], [1.3, k > 0.8 ? '#ff8a9e' : '#eef4ff']]) for (let i = 0; i < n; i++) { const b = (i / n) * TAU + k * 2; line(g, x + Math.cos(b) * (r - 2), y + Math.sin(b) * (r - 2), x + Math.cos(b) * (r + 4), y + Math.sin(b) * (r + 4), w, col); } hoop(g, x, y, r - 2, 1, '#eef4ff', 0.9); },
    pool(g, e, x, y, k, c, ox, oy, now) { const r = e.r * Math.min(1, k * 9) * (k > 0.85 ? (1 - k) / 0.15 : 1); if (r < 2) return; g.globalAlpha = 0.85; dot(g, x, y, r + 1.2, '#2c5210'); g.globalAlpha = 0.7; dot(g, x, y, r, V.c); dot(g, x, y, r * 0.8, V.a); g.globalAlpha = 1; for (let i = 0; i < 6; i++) { const b = i * 1.05 + e.seed, u = (now / 700 + i * 0.37) % 1, R = r * (0.25 + 0.55 * ((i * 0.37) % 1)); dot(g, x + Math.cos(b) * R, y + Math.sin(b) * R - u * 3, 1.6 * (1 - u) + 0.5, V.b); } },
    bomb(g, e, x, y, k, c, ox, oy, now) { const f = Math.floor(now / (140 - 100 * k)) % 2, r = 4.5 + k * 2 + (f ? 0.8 : 0); dot(g, x, y, r + 1.2, INK); dot(g, x, y, r, f ? '#fff' : k > 0.6 ? '#e8402e' : '#7f8a3a'); if (!f) dot(g, x - 1.5, y - 1.5, 1.4, '#c3cf72'); line(g, x + 2, y - r, x + 5, y - r - 4 * (1 - k), 1, '#c9b458'); dot(g, x + 5, y - r - 4 * (1 - k), 1.4, f ? '#ff8a3d' : '#fff'); hoop(g, x, y, 10 + (1 - k) * 16, 1, f ? '#ff8a3d' : '#ffd23f', 0.5); },
    blast(g, e, x, y, k, c) { const r = e.r * Math.min(1, 0.4 + k * 1.6); if (k < 0.7) { dot(g, x, y, r + 2, INK); dot(g, x, y, r, k < 0.18 ? '#fff' : '#ff6a2a'); dot(g, x, y, r * (0.8 - k * 0.5), k < 0.3 ? '#fff' : '#ffd23f'); } for (let i = 0; i < 10; i++) { const b = i * 0.63 + e.seed, R = e.r * (0.7 + k * 0.6); dot(g, x + Math.cos(b) * R, y + Math.sin(b) * R, 4.2 * (1 - k) + 1, INK); dot(g, x + Math.cos(b) * R, y + Math.sin(b) * R, 4.2 * (1 - k), i % 2 ? '#ffb03a' : '#8a7a86'); } },
    pop(g, e, x, y, k) { const r = e.r * (0.5 + k * 0.7); dot(g, x, y, r * (1 - k) + 1, INK); dot(g, x, y, r * (1 - k), k < 0.3 ? '#fff' : V.a); for (let i = 0; i < 7; i++) { const b = i * 0.9 + e.seed; dot(g, x + Math.cos(b) * r * 1.2, y + Math.sin(b) * r * 1.2 + k * k * 6, 2.2 * (1 - k) + 0.4, i % 2 ? V.b : V.a); } },
    dive(g, e, x, y, k) { const X = x + (e.tx - x) * k, Y = y + (e.ty - y) * k; line(g, X - (e.tx - x) * 0.3, Y - (e.ty - y) * 0.3, X, Y, 3, INK); line(g, X - (e.tx - x) * 0.3, Y - (e.ty - y) * 0.3, X, Y, 1.2, G.a); if (k > 0.7) dot(g, e.tx, e.ty, 3.5 * (1 - k) + 1, '#fff'); },
    drink(g, e, x, y, k, c, ox, oy, now) { const z = e.to(), X = z.x - ox, Y = z.y - oy, d = Math.hypot(X - x, Y - y) || 1, nx = -(Y - y) / d, ny = (X - x) / d; for (const [w, col] of [[4.4, INK], [2.4, '#a01d3c']]) { let p = [x, y]; for (let j = 1; j <= 10; j++) { const u = j / 10, s = Math.sin(u * 8 - now / 70) * 3 * Math.sin(u * Math.PI), q = [x + (X - x) * u + nx * s, y + (Y - y) * u + ny * s]; line(g, p[0], p[1], q[0], q[1], w, col); p = q; } } for (let i = 0; i < 4; i++) { const u = 1 - ((now / 420 + i / 4) % 1), s = Math.sin(u * 8 - now / 70) * 3 * Math.sin(u * Math.PI); dot(g, x + (X - x) * u + nx * s, y + (Y - y) * u + ny * s, 1.8, '#ff8a9e'); } },
  };
  const LOW = { pool: 1, bomb: 0 }, draw = (low) => (g, w, ox, oy, now) => { if (!w.fx) return; for (const e of w.fx) { if (!!LOW[e.k] !== low || !P[e.k]) continue; const [x, y] = at(e), X = x - ox, Y = y - oy, q = e.tx === undefined || e.on ? e : Object.assign({}, e, { tx: e.tx - ox, ty: e.ty - oy, x: X, y: Y }); P[e.k](g, e.k === 'hook' ? Object.assign({}, e, { x: e.x - ox, y: e.y - oy }) : q, X, Y, Math.min(1, e.t / e.life), pal(e), ox, oy, now); } };
  (D.grounds || D.painters).push(draw(true)); D.painters.push(draw(false)); S.tool.paint = P;
});

}).call(self, self.DMath.mixed(self.Math));

// ---- album.js
(function (root, make) {
  if (typeof module === 'object' && module.exports) { let B; try { B = require('../brood.js'); } catch (e) { B = require('./brood.js'); } module.exports = make(B, null); }
  else root.Album = make(root.Brood, root.Draw);
})(typeof self === 'undefined' ? this : self, function (B, D) {
  'use strict';
  const TAU = Math.PI * 2, { clamp, clone } = B;
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

  // ------------------------------------------------------------------ names
  // Names come from strangers through links. They are only ever plain text: letters,
  // digits, spaces and a little punctuation, twelve at most, never markup.
  const tidy = (s) => { try { return [...String(s === null || s === undefined ? '' : s).slice(0, 80).normalize('NFC').replace(/[^\p{L}\p{N} '.-]/gu, '')].filter((c) => c.length === 1).join('').replace(/ +/g, ' ').trim().slice(0, 12).trim(); } catch (e) { return ''; } };

  // --------------------------------------------------------------- pass it on
  // A giant is a row of small numbers, each with a known number of choices, packed
  // into one very large number and written with letters and digits. First character:
  // the version. Next three: a checksum. Limbs and bodies this file knows have a short
  // number; any other is written as a fingerprint of its key, so new ones work without
  // touching this file. Only ever add to the ends of these lists.
  const VERSION = '1', CHAIN = '2', NEWEST = '2', ABC = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  const LIMB_IDS = ['claw', 'spit', 'tail', 'horn', 'shell', 'spines', 'sac'], PLAN_IDS = ['crawler'], GROWTH_IDS = ['eye', 'mouth', 'lump', 'teeth'];
  const HEADS = ['Vex', 'Mor', 'Quib', 'Skri', 'Glo', 'Thra', 'Pli', 'Zun', 'Kra', 'Obb', 'Yel', 'Fen', 'Dro', 'Wis', 'Chi', 'Gnu', 'Bral', 'Hork'];
  const TAILS = ['gor', 'dle', 'tch', 'mote', 'zaz', 'pod', 'nax', 'gob', 'wug', 'lash', 'mir', 'tusk', 'bix', 'fang', 'mund', 'thrax'];
  const PLAIN = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 -';
  // gene, how it is written (from, step, how many steps), what the game will accept
  const GENES = [['segs', 1, 1, 16, 3, 14], ['size', 5, 0.1, 256, 6, 24], ['bulk', 0, 1 / 255, 256, 0, 1], ['taper', 0, 1 / 255, 256, 0, 1], ['legs', 0, 1, 16, 0, 10], ['leg', 0, 0.25, 256, 4, 40], ['hue', 0, 1, 360, 0, 359], ['twist', 0, 1, 360, 0, 359], ['spots', 0, 1, 10, 0, 9], ['eyes', 0, 1, 10, 1, 8], ['pace', 0, 0.25, 256, 6, 45], ['turn', 0, 0.025, 256, 0.6, 3.6], ['heads', 1, 1, 4, 1, 2]];
  const GUN = [['arms', 1, 1, 12, 1, 9], ['fan', 0, TAU / 63, 64, 0, TAU], ['burst', 1, 1, 4, 1, 3], ['speed', 0, 2, 100, 30, 80]];
  const SAME = new Set(GENES.map((q) => q[0]).concat(['plan', 'name', 'gun', 'parts', 'growths']));
  const MOST_GEN = 40, MOST_PARTS = 40, MOST_GROWTHS = 28, MOST_LIMBS = 16, MOST_OWN = 24, LONGEST = 700;

  const mark = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822519); return (h ^ (h >>> 13)) >>> 0; };
  const print15 = (k) => mark('limb:' + k) >>> 17;
  const check = (s) => { let n = mark(s) % 238328, out = ''; for (let i = 0; i < 3; i++) { out += ABC[n % 62]; n = Math.floor(n / 62); } return out; };

  function writer(tag = VERSION) {
    const list = [];
    return {
      put(v, n) { v = Math.round(v); list.push([v > 0 ? Math.min(v, n - 1) : 0, n]); return undefined; }, // also turns NaN into 0
      kind(k, ids) { const i = ids.indexOf(k); if (i >= 0) this.put(i, 32); else { this.put(31, 32); this.put(print15(k), 32768); } },
      num(v, q) { this.put((v - q[1]) / q[2], q[3]); },
      text(s, made) {
        s = tidy(s); if (!s) return this.put(0, 4);
        if (made) for (let i = 0; i < HEADS.length; i++) { const j = s.startsWith(HEADS[i]) ? TAILS.indexOf(s.slice(HEADS[i].length)) : -1; if (j >= 0) { this.put(1, 4); this.put(i, 32); this.put(j, 32); return undefined; } }
        const plain = [...s].every((c) => PLAIN.includes(c)); this.put(plain ? 2 : 3, 4); this.put(s.length - 1, 12);
        for (let i = 0; i < s.length; i++) if (plain) this.put(PLAIN.indexOf(s[i]), 64); else this.put(s.charCodeAt(i), 65536);
        return undefined;
      },
      done() { let n = 0n, s = ''; for (let i = list.length - 1; i >= 0; i--) n = n * BigInt(list[i][1]) + BigInt(list[i][0]); while (n > 0n) { s += ABC[Number(n % 62n)]; n /= 62n; } return tag + check(tag + s) + s; },
    };
  }
  function reader(s) {
    let n = 0n; for (let i = s.length - 1; i >= 0; i--) n = n * 62n + BigInt(ABC.indexOf(s[i]));
    const take = (k) => { const m = BigInt(k), v = Number(n % m); n /= m; return v; };
    return {
      take,
      kind(ids, all) { const i = take(32); if (i < 31) return i < ids.length && has(all, ids[i]) ? ids[i] : null; const p = take(32768); return Object.keys(all).find((k) => !ids.includes(k) && print15(k) === p) || null; },
      num(q) { return clamp(q[1] + take(q[3]) * q[2], q[4], q[5]); },
      text() { const how = take(4); if (!how) return ''; if (how === 1) { const a = HEADS[take(32)], b = TAILS[take(32)]; return a && b ? a + b : ''; } let s = ''; for (let n = take(12) + 1; n > 0; n--) s += how === 2 ? PLAIN[take(64)] : String.fromCharCode(take(65536)); return tidy(s); },
    };
  }

  const spread = (o, path = '', out = []) => { for (const k of Object.keys(o)) { if (!path && SAME.has(k)) continue; const v = o[k], p = path ? `${path}.${k}` : k; if (typeof v === 'boolean' || (typeof v === 'number' && Number.isFinite(v))) out.push([p, v]); else if (v && typeof v === 'object' && p.split('.').length < 4) spread(v, p, out); } return out; };
  // q: { g, gen, by, from, ate: [names], eaten: how many in all, body: { limbs: [{ k, size }], long, heads, legs } }
  // `body` is what the one it ate had turned into.
  function pack(q) {
    const w = writer(), g = q.g, gun = g.gun || {}, me = q.body || {}, parts = (g.parts || []).slice(0, MOST_PARTS), body = (me.limbs || []).slice(0, MOST_LIMBS), kinds = [...new Set(parts.concat(body).map((p) => p.k))].slice(0, 63), segs = clamp(g.segs, 1, 16);
    w.kind(g.plan, PLAN_IDS); w.put((q.gen || 1) - 1, 99); w.text(g.name, true);
    for (const s of GENES) w.num(g[s[0]], s);
    for (const s of GUN) w.num(gun[s[0]], s);
    w.put(kinds.length, 64); for (const k of kinds) w.kind(k, LIMB_IDS);
    w.put(parts.length, 64); for (const p of parts) { w.put(kinds.indexOf(p.k), Math.max(1, kinds.length)); w.put(p.seg, segs); w.put(p.side + 1, 3); w.put(p.size - 1, 3); }
    const lumps = (g.growths || []).slice(0, MOST_GROWTHS); w.put(lumps.length, 32); for (const p of lumps) { w.put(p.s, segs); w.put((p.u + 0.6) / 0.05, 25); w.put((p.v + 0.65) / 0.05, 27); const k = GROWTH_IDS.indexOf(p.k); w.put(k < 0 ? 2 : k, 8); w.put((p.z - 0.7) / 0.1, 7); }
    // Genes that only a certain body has, by the fingerprint of where they are kept.
    const own = spread(g).sort((x, y) => (x[0] < y[0] ? -1 : 1)).slice(0, MOST_OWN); w.put(own.length, 32); for (const [k, v] of own) { w.put(print15(k), 32768); const n = Number(v), how = Number.isInteger(n) ? (n >= 0 && n < 16 ? 0 : 1) : Math.abs(n) < 65 ? 2 : 3; w.put(how, 4); if (how === 0) w.put(n, 16); else if (how === 1) w.put(n + 512, 1024); else w.put(n * (how === 2 ? 1000 : 100) + 65536, 131072); }
    w.text(q.by); w.text(q.from); const ate = (q.ate || []).map(tidy).filter(Boolean).slice(-3); w.put(ate.length, 4); for (const s of ate) w.text(s); w.put(Math.max(ate.length, q.eaten || 0), 1000);
    w.put(body.length, 32); for (const p of body) { w.put(kinds.indexOf(p.k), Math.max(1, kinds.length)); w.put((p.size || 1) - 1, 3); } w.put(me.long || 0, 12); w.put(me.heads || 0, 6); w.put(me.legs || 0, 12);
    return w.done();
  }

  const SORRY = { none: 'There is no giant in that link.', broken: 'That link is damaged. Whatever was in it didn\u2019t survive.', newer: 'This one is from a newer Self Mutate. Reload the page to meet it.', other: 'That link holds something else.' };
  // Opens the envelope: takes a code, a link that ends in one, or anything else, and never
  // throws. `tag` is the first character, which says what kind of code it is. Nothing here
  // knows about giants, so a new kind of code only needs its own list of fields.
  function envelope(raw, tag, least = 20) {
    const fail = (why) => ({ ok: false, why, say: SORRY[why] });
    try {
      let s = String(raw === null || raw === undefined ? '' : raw).trim(); if (s.length > 4000) return fail('broken'); if (s.includes('#')) s = s.slice(s.lastIndexOf('#') + 1); s = s.slice(s.lastIndexOf('-') + 1); // everything before the last hyphen is only there for people to read
      if (!s) return fail('none'); if (!/^[0-9A-Za-z]+$/.test(s) || s.length > LONGEST) return fail('broken');
      if (s.length < least) return fail(s[0] === tag ? 'broken' : 'none'); const whole = check(s[0] + s.slice(4)) === s.slice(1, 4); if (s[0] !== tag) return fail(whole ? (ABC.indexOf(s[0]) > ABC.indexOf(NEWEST) ? 'newer' : 'other') : 'broken');
      return whole ? { ok: true, read: reader(s.slice(4)) } : fail('broken');
    } catch (e) { return fail('broken'); }
  }
  function unpack(raw) { // a giant
    const fail = (why) => ({ ok: false, why, say: SORRY[why] });
    try {
      const env = envelope(raw, VERSION); if (!env.ok) return env;
      const r = env.read, lost = { body: false, limbs: 0 }; let plan = r.kind(PLAN_IDS, B.PLANS); if (!plan) { plan = has(B.PLANS, 'crawler') ? 'crawler' : Object.keys(B.PLANS)[0]; lost.body = true; }
      const gen = clamp(r.take(99) + 1, 1, MOST_GEN), g = { plan, name: r.text() || 'Nameless', gun: {}, parts: [], growths: [] };
      const at = GENES[0], segs = r.take(at[3]) + at[1]; g.segs = clamp(segs, at[4], at[5]); for (const q of GENES.slice(1)) g[q[0]] = r.num(q); for (const q of GUN) g.gun[q[0]] = r.num(q);
      const kinds = []; for (let n = r.take(64); n > 0; n--) kinds.push(r.kind(LIMB_IDS, B.LIMBS)); const mod = Math.max(1, kinds.length), seen = {};
      for (let n = r.take(64); n > 0; n--) {
        const k = kinds[r.take(mod)], p = { k, seg: Math.min(r.take(segs), g.segs - 1), side: r.take(3) - 1, size: r.take(3) + 1 }; if (!k) { lost.limbs++; continue; }
        const L = B.LIMBS[k]; seen[k] = (seen[k] || 0) + 1; if (seen[k] > Math.max(L.most, 1) || g.parts.length >= MOST_PARTS) continue; // more than the game could ever grow
        if (L.covers && g.parts.some((x) => x.seg === p.seg && B.LIMBS[x.k].covers)) continue; g.parts.push(p);
      }
      for (let n = r.take(32); n > 0; n--) { const p = { s: Math.min(r.take(segs), g.segs - 1), u: r.take(25) * 0.05 - 0.6, v: r.take(27) * 0.05 - 0.65, k: GROWTH_IDS[r.take(8)] || 'lump', z: 0.7 + r.take(7) * 0.1 }; if (g.growths.length < MOST_GROWTHS) g.growths.push(p); }
      const fresh = B.firstGenes({ rng: 1 }, plan), known = {}; for (let i = 4; i > 0; i--) for (const [k, v] of spread(B.firstGenes({ rng: i }, plan))) known[print15(k)] = [k, typeof v]; for (const k of (B.PLANS[plan] || {}).genes || []) known[print15(k)] = known[print15(k)] || [k, 'number']; // only genes this body is born with, or lists in `genes`, can be set
      for (const k of Object.keys(fresh)) if (!SAME.has(k)) g[k] = clone(fresh[k]);
      for (let n = r.take(32); n > 0; n--) { const q = known[r.take(32768)], how = r.take(4), v = how === 0 ? r.take(16) : how === 1 ? r.take(1024) - 512 : (r.take(131072) - 65536) / (how === 2 ? 1000 : 100); if (!q) continue; const path = q[0].split('.'), last = path.pop(); let o = g; for (const k of path) o = o && has(o, k) ? o[k] : null; if (o && typeof o === 'object') o[last] = q[1] === 'boolean' ? !!v : v; }
      if (!g.parts.length) g.parts = clone(fresh.parts); // all of it fell off on the way
      const by = r.text(), from = r.text(), ate = []; for (let n = r.take(4); n > 0; n--) { const s = r.text(); if (s) ate.push(s); } const eaten = Math.max(ate.length, r.take(1000));
      const body = []; for (let n = r.take(32); n > 0; n--) { const k = kinds[r.take(mod)], size = r.take(3) + 1; if (k && body.length < MOST_LIMBS) body.push({ k, size }); }
      return { ok: true, g, gen, by, from, ate, eaten, body: { limbs: body, long: r.take(12), heads: r.take(6), legs: r.take(12) }, lost };
    } catch (e) { return fail('broken'); }
  }
  // One last check before a fight: let it live for two seconds where nobody is looking.
  // Catches forged codes that pass every other test, such as a limb on the wrong body.
  function alive(q) {
    try { const w = B.newWorld(7, { first: clone(q.g), firstGen: q.gen }); for (const b of w.beasts) { b.asleep = false; b.awake = true; } for (let i = 0; i < 120; i++) { w.me.mx = Math.cos(i / 9); w.me.my = Math.sin(i / 9); w.me.lunge = i % 25 === 0; B.step(w, 1 / 60); w.ev.length = 0; } return Number.isFinite(w.me.x + w.me.y) && w.beasts.every((b) => Number.isFinite(b.hp + b.segs[0].x + b.segs[0].y)); } catch (e) { return false; }
  }

  // -------------------------------------------------- the same trick for a chain of organs
  // For the new game: a body is a row of organs in the order they were eaten. `known` is
  // whatever registry holds the organs; one it does not hold is left out and counted.
  // q: { by, organs: [{ k, size }], best, world, hue }
  const ORGAN_IDS = ['claw', 'spit', 'spines', 'tail', 'tentacle', 'bladder', 'sac', 'lung', 'eye', 'skitter', 'shell', 'horn', 'jaw', 'hand', 'wings', 'heart', 'brain', 'twin', 'gland', 'gut', 'tumor', 'worm']; // only ever add to the end
  function packChain(q) {
    const w = writer(CHAIN), l = (q.organs || []).slice(0, 40); w.text(q.by); w.put(q.world || 0, 64); w.put(q.hue === undefined ? 44 : q.hue, 360); w.put(q.best || 0, 2 ** 44); w.put(l.length, 41); for (const p of l) { w.kind(p.k, ORGAN_IDS); w.put((p.size || 1) - 1, 5); } return w.done();
  }
  function unpackChain(raw, known) {
    const env = envelope(raw, CHAIN, 12); if (!env.ok) return env; const r = env.read, out = { ok: true, by: r.text(), world: r.take(64), hue: r.take(360), best: r.take(2 ** 44), organs: [], lost: 0 };
    for (let n = r.take(41); n > 0; n--) { const k = r.kind(ORGAN_IDS, known), size = r.take(5) + 1; if (k) out.organs.push({ k, size: Math.min(3, size) }); else out.lost++; } return out;
  }

  // ------------------------------------------------------------ what happened
  // Called for every event the rules send. What a card may say is kept on the world
  // itself, so a new run starts clean and no line can be about an older one.
  const log = (w) => w.album || (w.album = { bit: false, brood: null, fed: [], form: 0, how: '' });
  function note(e, w) {
    const q = log(w);
    if (e.t === 'wake' && e.limb !== undefined) q.bit = true;
    if (e.t === 'spill') q.brood = { n: e.n, ate: [] };
    if (e.t === 'eat' && q.brood) q.brood.ate.push(String(e.label));
    if (e.t === 'grown' && e.note && q.brood) { const b = w.beasts.find((z) => z.id === e.id); if (b) q.fed.push({ g: b.g, n: q.brood.n, ate: q.brood.ate }); q.brood = null; }
    if (e.t === 'become') q.form++;
    if (e.t === 'died') q.how = e.how;
  }

  // What b has that its parent did not, read off the two bodies.
  function added(a, b) {
    const out = []; if (b.heads > a.heads) out.push('Two heads'); if (b.segs > a.segs) out.push('Longer'); if (b.pace > a.pace + 2) out.push('Faster');
    for (const k of new Set(b.parts.map((p) => p.k))) { const L = B.LIMBS[k], now = b.parts.filter((p) => p.k === k), was = a.parts.filter((p) => p.k === k), fat = (l) => l.reduce((s, p) => s + p.size, 0); if (L && now.length > was.length) out.push(L.label(now.length)); else if (L && fat(now) > fat(was)) out.push(`Bigger ${L.name.toLowerCase()}`); }
    return out;
  }
  const seen = (g) => { // only what you can really see on it: a shell hides whatever is under it
    const under = new Set(g.parts.filter((p) => B.LIMBS[p.k] && B.LIMBS[p.k].covers && p.k !== 'spines').map((p) => p.seg)), open = (g.growths || []).filter((q) => { const s = Math.min(q.s, g.segs - 1); return !under.has(s) && !(s === 0 && q.u > -0.2); });
    return { eyes: g.eyes * g.heads + open.filter((q) => q.k === 'eye').length, mouths: g.heads + g.parts.filter((p) => p.k === 'spit' && p.side).length + open.filter((q) => q.k === 'mouth').length };
  };

  // Everything the card, the album and the link need to know about the run that just
  // ended. If the rules rename something, this is the only place to change.
  function facts(w) {
    const me = w.me, k = me.killer; if (!k || !k.g) return null;
    const q = log(w), b = w.beasts.find((z) => z.g === k.g), line = (k.line && k.line.length ? k.line : [k.g]).slice(-14), told = (g) => (g === k.g ? k.note : (w.history.find((h) => h.g === g) || {}).note), fed = (g) => q.fed.find((f) => f.g === g), gift = w.gift && w.first === line[0] ? w.gift : null;
    const trail = line.map((g, i) => { const n = told(g), f = fed(g); if (!i) return { got: [], why: '', ate: [], n: 0 }; const l = (n && (n.list || (n.label && [n.label]))) || added(line[i - 1], g); return { got: l.slice(0, 3).map(String), why: (n && n.why) || '', ate: f ? f.ate : [], n: f ? f.n : 0 }; });
    return {
      g: k.g, gen: k.gen, line, trail, gift, how: q.how, bit: q.bit, form: q.form, secs: Math.round(w.t), kills: w.kills, sea: !gift && k.gen > 1 && line.length < 2,
      pulled: b ? b.report.broke.length : 0, left: b ? b.parts.filter((p) => !p.gone).length : 0, close: !!b && b.hp > 0 && b.hp <= me.bite,
      body: { limbs: (me.grown || []).map((p) => ({ k: p.k, size: p.size || 1 })), long: me.long || 0, heads: me.heads || 0, legs: Math.round((me.fast || 0) * 10) }, ate: (me.ate || []).length,
    };
  }

  // Puts a body on a player: the one in the picture, or a friend who starts where you left off.
  function dress(w, body) {
    const me = w.me; me.grown = body.limbs.filter((p) => B.LIMBS[p.k]).map((p) => ({ k: p.k, size: p.size, hue: 44, twist: -24, gun: { arms: 3, fan: 0.75, burst: 1, speed: 50 }, hp: B.LIMBS[p.k].armor || 1, t: 0, wait: 0.3, at: B.LIMBS[p.k].spot, swing: 0, off: 0 }));
    me.long = body.long; me.heads = body.heads; me.fast = body.legs * 0.1; me.body = [...Array(Math.min(8, body.long))].map(() => ({ x: me.x, y: me.y, a: me.a })); me.most = Math.min(8, me.most + body.long); me.hearts = me.most;
  }
  // -------------------------------------------------------------------- words
  // Every line is something that happened in this run, in the voice of whoever sends it.
  const NUM = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'], num = (n) => NUM[n] || String(n), Num = (n) => { const s = num(n); return s[0].toUpperCase() + s.slice(1); };
  const own = (s) => (/s$/i.test(s) ? `${s}\u2019` : `${s}\u2019s`), low = (s) => s[0].toLowerCase() + s.slice(1);
  const mine = (s, who) => s.replace(/\byour\b/g, who ? 'their' : 'my').replace(/\bYou\b/g, who || 'I').replace(/\byou\b/g, who || 'me').replace(/\bme can\u2019t\b/g, 'I can\u2019t').replace(/\.$/, '');
  const became = (label) => (/^(longer|faster)$/i.test(label) ? `it got ${low(label)}` : /^(two|three|four|five|more) /i.test(label) ? `now it has ${low(label)}` : /s$/.test(label) ? `it grew ${low(label)}` : `it grew ${/^[aeiou]/i.test(label) ? 'an' : 'a'} ${low(label)}`);
  const NOPE = { claw: 'I thought I was out of reach.', tail: 'I tried the back. The back has a tail.', charge: 'It ran me over.', spines: 'I got close. It has spines.', spit: 'It spat on me. That was enough.', runt: 'It didn\u2019t get me. Its babies did.', bite: 'I got too close to the wrong end.' };
  function lines(f) {
    const l = [], s = seen(f.g), last = f.trail[f.trail.length - 1], lent = f.gift ? f.gift.body : { limbs: [], heads: 0 }, n = f.body.limbs.length - lent.limbs.length, heads = f.body.heads - lent.heads, by = f.gift && f.gift.by, raised = f.gen > 1 && !f.sea && f.trail.length > 1;
    if (f.gift && f.gift.own && f.line.length < 2) l.push('It ate me again.', 'Same giant. Same result.');
    else if (f.gift && f.line.length < 2) { const who = by || 'Somebody', others = f.gift.ate.filter((x) => x !== by); l.push(`${who} raised this. It ate me.`); if (by) l.push(`Blame ${by}.`); if (by && lent.limbs.length > 1) l.push(`I had everything ${by} grew. It ate me anyway.`); if (f.gen > 1) l.push(by ? `It\u2019s made of ${own(by)} leftovers.` : 'It\u2019s made of somebody\u2019s leftovers.'); if (others.length) l.push(`It ate ${others.join(' and ')}. Then me.`); }
    if (f.gift && f.gift.own && f.line.length > 1) l.push('I came back and killed it. Its baby ate me.');
    else if (f.gift && f.line.length > 1) l.push(by ? `I killed ${own(by)} giant. Its baby ate me.` : 'I killed the giant I was sent. Its baby ate me.', `This came out of ${by ? own(by) : 'somebody\u2019s'} giant.`);
    if (raised) {
      const q = f.trail.slice().reverse().find((t) => t.why), label = q && (q.got.find((x) => x && WHYS(q.why, x)) || q.got[0]), because = !q ? '' : /^So /.test(q.why) ? `Now it has two heads, ${low(mine(q.why))}.` : label ? `${mine(q.why)}. So ${became(label)}.` : '';
      if (last.n) l.push(`${Num(last.n)} babies. I ate ${num(last.ate.length)}. It ate the rest.`);
      l.push('It thought I was its mother.'); if (because) l.push(because); l.push('I should have eaten this one.', 'It\u2019s made of my leftovers.');
      if (last.ate.length) l.push('We both got like this by eating babies.'); if (n > 2) l.push(`I grew ${num(n)} extra limbs. It ate them all.`);
      if (last.ate.length > 1) l.push('I ate its brothers and sisters. It ate me.'); if (f.line.length > 3) l.push(`I killed ${num(f.line.length - 1)} of its ancestors. Not this one.`); l.push('Everything it has is something I left.');
    }
    if (f.sea) l.push('This one just walked out of the sea.', 'I don\u2019t even know this one.');
    if (f.gen < 2 && !f.gift) { if (f.bit) l.push('It was asleep. I bit it.'); l.push('It hasn\u2019t even mutated yet.'); if (f.secs < 90) l.push(`I lasted ${f.secs} seconds.`); }
    if (n > 2) l.push(`I grew ${num(n)} extra limbs. It ate them all.`); if (heads > 0 && !lent.heads) l.push(heads > 1 ? `I had ${num(heads + 1)} heads. It ate all of them.` : 'I grew a second head. It ate both.');
    if (s.eyes > 4) l.push(`${Num(s.eyes)} eyes. It saw me coming.`); if (s.mouths > 2) l.push(`${Num(s.mouths)} mouths. It only needed one.`);
    if (f.pulled > 1 && f.left) l.push(`I pulled ${num(f.pulled)} limbs off it. It had spares.`); if (f.close) l.push('One more bite and it was dead.'); if (f.form) l.push('For a few seconds, I was the giant.');
    if (NOPE[f.how] && f.how !== 'claw') l.push(NOPE[f.how]);
    return [...new Set(l)].slice(0, 14);
  }
  // Which of the new limbs the reason belongs to: the rules know, so ask them.
  function WHYS(why, label) { const all = { behind: 1, close: 1, away: 1, body: 1, time: 999, gen: 9, bites: {}, broke: [] }; for (const k of Object.keys(B.LIMBS)) { const L = B.LIMBS[k]; try { if (L.odds(Object.assign({ hurtMost: k }, all), 0, { parts: [], segs: 5, heads: 1 }).why !== why) continue; for (let n = 1; n < 6; n++) if (L.label(n) === label) return true; if (label === `Bigger ${L.name.toLowerCase()}`) return true; } catch (e) { /* a limb with other needs */ } } return false; }

  // What the album keeps. The giants inside are codes, so they are as safe to read
  // back as a link from a stranger. Your own name is added when you send it, not here.
  function entry(w) {
    const f = facts(w); if (!f) return null; const g = f.gift, same = g && f.line.length < 2;
    return {
      code: pack({ g: f.g, gen: f.gen, by: same ? g.by : '', from: same ? g.from : g ? g.by || '?' : '', ate: same ? g.ate : [], eaten: (same ? g.eaten : 0) + 1, body: f.body }),
      line: f.line.slice(0, -1).map((x, i) => pack({ g: x, gen: Math.max(1, f.gen - f.line.length + 1 + i) })), trail: f.trail, says: lines(f), pick: 0, kills: f.kills, at: Date.now(), times: 1, sent: !!same && !g.own,
    };
  }
  // Bloodlines you met that never got you. They go on the wall as shapes in the dark.
  function shy(w) {
    const k = w.me.killer || {}, out = {}; for (const h of (w.history || []).concat(w.beasts.map((b) => ({ g: b.g, gen: b.gen, name: b.name })))) if (h.name !== k.name && (!out[h.name] || out[h.name].gen <= h.gen)) out[h.name] = h;
    return Object.values(out).map((h) => pack({ g: h.g, gen: h.gen }));
  }

  // ------------------------------------------------------------------- the shelf
  // Kept on this device only. Anything unreadable is left out; anything written by a
  // newer version is kept but not shown; a full or forbidden shelf never stops the game.
  const KEY = 'selfmutate.album.v1', MOST_WALL = 48, MOST_SHY = 12, words = (l, n, m) => (Array.isArray(l) ? l : []).filter((s) => typeof s === 'string').slice(0, n).map((s) => s.replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g, '').slice(0, m));
  function sound(e) { // one entry, checked and trimmed, or null
    if (!e || typeof e !== 'object' || typeof e.code !== 'string') return null; const q = unpack(e.code); if (!q.ok) return null;
    const line = words(e.line, 14, LONGEST).filter((s) => unpack(s).ok), trail = (Array.isArray(e.trail) ? e.trail : []).slice(-15).map((t) => (t && typeof t === 'object' ? { got: words(t.got, 5, 24), why: words([t.why], 1, 60)[0] || '', ate: words(t.ate, 5, 24), n: clamp(Math.round(+t.n) || 0, 0, 9) } : { got: [], why: '', ate: [], n: 0 })), says = words(e.says, 14, 90).filter(Boolean); while (trail.length < line.length + 1) trail.unshift({ got: [], why: '', ate: [], n: 0 });
    return { code: e.code, line, trail: trail.slice(-(line.length + 1)), says: says.length ? says : ['It ate me.'], pick: clamp(Math.round(+e.pick) || 0, 0, Math.max(0, says.length - 1)), kills: clamp(Math.round(+e.kills) || 0, 0, 9999), at: Number.isFinite(+e.at) && +e.at > 0 && +e.at < 8e15 ? +e.at : 0, times: clamp(Math.round(+e.times) || 1, 1, 9999), sent: !!e.sent };
  }
  let kept = null, canKeep = true, whole = true; // whole: everything on the wall is also saved
  function shelf() {
    if (kept) return kept; let raw = null; kept = { me: '', wall: [], shy: [], later: [] };
    try { raw = JSON.parse(localStorage.getItem(KEY)); } catch (e) { canKeep = !!(e && e.name === 'SyntaxError'); }
    if (raw && typeof raw === 'object') {
      kept.me = typeof raw.me === 'string' ? tidy(raw.me) : ''; const l = Array.isArray(raw.wall) ? raw.wall.slice(0, 400) : [];
      for (const e of l) { const q = sound(e); if (q) kept.wall.push(q); else if (e && typeof e.code === 'string' && unpack(e.code).why === 'newer' && JSON.stringify(e).length < 6000) kept.later.push(e); }
      kept.wall = kept.wall.slice(0, MOST_WALL); kept.later = kept.later.slice(0, 20); kept.shy = words(raw.shy, MOST_SHY, LONGEST).filter((s) => unpack(s).ok);
    }
    return kept;
  }
  function put() { // newest first; if the shelf is full, the oldest one goes
    const s = shelf(); s.wall = s.wall.slice(0, MOST_WALL); s.shy = s.shy.slice(0, MOST_SHY);
    for (let n = s.wall.length; ; n = Math.floor(n * 0.7)) { try { localStorage.setItem(KEY, JSON.stringify({ v: 1, me: s.me, wall: s.wall.slice(0, n).concat(s.later), shy: n === s.wall.length ? s.shy : [] })); canKeep = true; whole = n === s.wall.length; return true; } catch (e) { whole = false; if (n < 1) { canKeep = false; return false; } } }
  }
  const body = (code) => { const q = unpack(code); return q.ok ? JSON.stringify([q.g, q.gen]) : code; }; // the same giant, whoever it has eaten since
  function hang(e, others = []) {
    if (canKeep && whole) kept = null; const s = shelf(), id = body(e.code), old = s.wall.find((q) => body(q.code) === id); // read again first: another tab may have added some
    if (old) { e.times = old.times + 1; if (old.line.length > e.line.length) { e.line = old.line; e.trail = old.trail; } s.wall = s.wall.filter((q) => q !== old); }
    const lately = s.wall.slice(0, 8).map((q) => q.says[q.pick]), fresh = e.says.findIndex((q) => !lately.includes(q)); e.pick = fresh < 0 ? 0 : fresh; // the best true thing it has not said lately
    s.wall.unshift(e); const names = new Set(s.wall.map((q) => unpack(q.code).g.name)); s.shy = others.concat(s.shy).filter((c, i, l) => l.indexOf(c) === i && !names.has(unpack(c).g.name)); put(); return e;
  }

  // ================================================================ the picture
  // Painted at 135 fat pixels across, then blown up eight times. The words use the
  // game's own faces at whole-number sizes, so every edge in the picture lines up.
  const W0 = 135, UP = 8, CREAM = '#fff4d6', RED = '#ff3d5e', INK = D && D.INK, GOLD = D && D.GOLD;
  const hash2 = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const cloud = (x, y, z) => { const i = Math.floor(x / z), j = Math.floor(y / z), s = (t) => t * t * (3 - 2 * t), a = s(x / z - i), b = s(y / z - j), l = (p, q, t) => p + (q - p) * t; return l(l(hash2(i, j), hash2(i + 1, j), a), l(hash2(i, j + 1), hash2(i + 1, j + 1), a), b); };
  const apart = (a, b) => Math.abs((((a - b) % 360) + 540) % 360 - 180);
  const roomHue = (g) => [194, 232, 270, 330].map((h) => [h, Math.min(apart(h, g.hue), apart(h, g.hue + g.twist) + 30)]).sort((a, b) => b[1] - a[1])[0][0];

  // The kind of blotchy cloth a school photographer hangs up.
  function backdrop(P, hue, cx, cy, seed, x0 = 0, y0 = 0, w = P.w, h = P.h) {
    const tone = [9, 15, 22, 30, 39].map((l) => D.shade(`hsl(${hue} 46% ${l}%)`).v), R = Math.hypot(w, h) * 0.56;
    for (let y = Math.max(0, y0); y < Math.min(P.h, y0 + h); y++) for (let x = Math.max(0, x0); x < Math.min(P.w, x0 + w); x++) { const v = 1.02 - Math.hypot(x - cx, (y - cy) * 0.92) / R + (cloud(x + seed, y, 23) - 0.5) * 0.62 + (cloud(x, y + seed, 8) - 0.5) * 0.2 + ((x + y) % 2) * 0.03; P.px[y * P.w + x] = tone[clamp(Math.floor(v * 5), 0, 4)]; }
  }

  // A giant that stands still for its photograph: facing you, body piled up behind
  // it, the near end swollen as if it were leaning into the lens. `box` is how much
  // room there is, in fat pixels.
  function stand(g0, gen, box, o = {}) {
    const near = o.near || 1, bends = o.bends || [0.35, 0.55, 0.75, 0.95, 1.15], make = (K, bend, wave, rough) => {
      const g = clone(g0), w = { rng: 7, ids: 2, beasts: [], me: { x: 0, y: 900 } }; g.leg *= K; const b = B.build(w, g, gen, 0, 0, []), S = b.segs, plan = B.PLANS[g.plan] || {}, n = Math.max(1, S.length - 1);
      S.forEach((s, i) => { s.r *= K * (near + (0.92 - near) * (i / n)); });
      if (!plan.layout) { let a = Math.PI / 2 + (o.tilt || 0); S[0].a = a; S[0].x = S[0].y = 0; for (let i = 1; i < S.length; i++) { const L = (S[i - 1].r + S[i].r) * 0.74; a += bend * (wave && i > S.length / 2 ? -1 : 1); S[i].x = S[i - 1].x - Math.cos(a) * L; S[i].y = S[i - 1].y - Math.sin(a) * L; S[i].a = a; } }
      else { for (const s of S) { s.x *= K; s.y *= K; } try { for (let i = 0; i < 20; i++) plan.follow(b, 0.016); } catch (e) { /* a body with other needs */ } }
      for (const p of b.parts) p.size = K * p.size + (K - 1) * 2.5; // limbs are drawn from their size alone
      b.speed = 0; for (let i = rough ? 4 : 40; i > 0; i--) B.pose(b, rough ? 0.3 : 0.06); D.legs(b, 0.016); // trying poses out only needs a rough idea of where the limbs end up
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; const grow = (x, y, r) => { x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r); y0 = Math.min(y0, y - r); y1 = Math.max(y1, y + r); };
      for (const s of S) grow(s.x, s.y, s.r + 2); for (const p of b.parts) grow(p.x, p.y, p.r + 3); for (const f of b.feet || []) if (f) grow(f.x, f.y, 3);
      return { b, x0, x1, y0, y1, w: x1 - x0, h: y1 - y0 };
    };
    let best = null; for (const bend of bends) for (const side of o.sides || [1, -1]) for (const wave of [0, 1]) { const q = make(1, bend * side, wave, true), fit = Math.min(box.w / q.w, box.h / q.h); if (!best || fit > best.fit) best = { fit, bend: bend * side, wave }; }
    const K = clamp(best.fit * (o.over || 1), o.least || 0.7, o.most || 2.2), q = make(K, best.bend, best.wave); q.K = K; return q;
  }
  const blank = (w, h) => new D.Paint(Math.ceil(w), Math.ceil(h));
  function lay(P, Q, x, y, shadow) { // put one painting on another; its shadow falls on the cloth behind, as with a flash
    const to = P.px, from = Q.px, d = Q.image.data; x = Math.round(x); y = Math.round(y);
    if (shadow) { const s = D.shade('#0b0614'); for (let j = 0; j < Q.h; j++) for (let i = 0; i < Q.w; i++) if (d[(j * Q.w + i) * 4 + 3] > 200) P.span(x + i + shadow, y + j + shadow, 1, s, 0.5); }
    for (let j = 0; j < Q.h; j++) for (let i = 0; i < Q.w; i++) { const k = j * Q.w + i, X = x + i, Y = y + j; if (X >= 0 && Y >= 0 && X < P.w && Y < P.h && d[k * 4 + 3] > 200) to[Y * P.w + X] = from[k]; }
  }

  // What you had turned into, drawn by the game itself, screaming.
  function self(P, body, x, y, a, seed, hue = 0, trail = a + Math.PI) { // trail: which way the rest of you lies
    const w = B.newWorld(1, { empty: true }), me = w.me; dress(w, body); Object.assign(me, { x, y, a, vx: 0, vy: 0, inv: 0, gape: 0.55, cool: 0 }); w.kills = 12;
    me.body.forEach((q, i) => { const b = trail + Math.sin(i * 1.1 + 0.6) * 0.34, l = i ? me.body[i - 1] : me; q.x = l.x + Math.cos(b) * 7.5; q.y = l.y + Math.sin(b) * 7.5; q.a = b + Math.PI; });
    me.marks = [...Array(Math.min(12, body.limbs.length + body.long + body.heads))].map((_, i) => ({ k: ['eye', 'lump', 'mouth', 'eye', 'teeth'][Math.floor(hash2(i, seed) * 5)], a: hash2(i, seed + 1) * TAU, d: 0.3 + hash2(i, seed + 2) * 0.5, hue: hue + hash2(i, seed + 3) * 50 - 25, twist: 60, z: 0.7 + hash2(i, seed + 4) * 0.5 }));
    try { D.you(P, w, 0, 0, 900); } catch (e) { D.dot(P, x, y, 8, INK); D.ball(P, x, y, 7, D.ME); look(P, x, y, 7, a); }
  }
  function look(P, x, y, r, a) { const c = Math.cos(a), d = Math.sin(a); for (const s of [1, -1]) { const ex = x + c * r * 0.3 - d * s * r * 0.46, ey = y + d * r * 0.3 + c * s * r * 0.46, z = Math.max(1.3, r * 0.34); D.dot(P, ex, ey, z + 0.9, INK); D.dot(P, ex, ey, z, '#fff'); D.dot(P, ex + c * z * 0.4, ey + d * z * 0.4, Math.max(0.6, z * 0.42), INK); } }

  // An ancestor, small. Drawn small, not shrunk, so its pixels are as fat as the rest,
  // and without its sores and spots, which only turn to noise at this size.
  function small(P, g0, x, y, w, h, grow = 1) {
    const g = clone(g0), form = D.SHAPE[g.plan] || {}; g.growths = []; const q = stand(g, 1, { w: 34, h: 40 }, { bends: [0.14, 0.5, 0.8], sides: [1], least: 1, most: 1, tilt: 0.32 }), K = clamp(Math.min(w / q.w, h / q.h) * grow, 0.3, 0.6), b = q.b, S = b.segs, t = D.tint(g.hue, g.twist);
    for (const s of S) { s.x *= K; s.y *= K; } for (const p of b.parts) { p.x *= K; p.y *= K; p.sx *= K; p.sy *= K; } const feet = b.feet || []; for (const f of feet) if (f) { f.x *= K; f.y *= K; f.hx *= K; f.hy *= K; f.L *= K; }
    const cx = Math.round(x - ((q.x0 + q.x1) / 2) * K), cy = Math.round(y - ((q.y0 + q.y1) / 2) * K); b.grown = (K - 0.3) / 0.7;
    if (form.seg || form.before || form.after || form.face || form.leg) { D.giant(P, b, -cx, -cy, 900, null); return; }
    const X = (v) => v + cx, Y = (v) => v + cy, R = (i) => S[i].r * K, G = { ox: -cx, oy: -cy, X, Y, z: K, now: 900, me: null, act: null, wind: 0, t, R, jx: 0, jy: 0 }, wears = (l) => { for (const p of b.parts) if (D.GEAR[p.k] && D.GEAR[p.k].layer === l) D.GEAR[p.k].giant(P, b, p, S[p.seg], G); };
    for (const c of [INK, t.skin]) for (const f of feet) if (f) D.line(P, X(f.hx), Y(f.hy), X(f.x), Y(f.y), c === INK ? 2.6 : 1, c);
    wears('under'); for (let i = S.length - 1; i >= 0; i--) D.dot(P, X(S[i].x), Y(S[i].y), R(i) + 1, INK); for (let i = S.length - 1; i >= 0; i--) { D.ball(P, X(S[i].x), Y(S[i].y), R(i), t); const top = b.parts.find((p) => p.seg === i && D.GEAR[p.k] && D.GEAR[p.k].layer === 'seg'); if (top) { G.x = X(S[i].x); G.y = Y(S[i].y); G.r = R(i); D.GEAR[top.k].giant(P, b, top, S[i], G); } }
    wears('side'); look(P, X(S[0].x), Y(S[0].y), R(0), S[0].a); if (g.heads > 1) { const z = S[S.length - 1]; look(P, X(z.x), Y(z.y), R(S.length - 1), z.a + Math.PI); } wears('over');
  }

  // ------------------------------------------------------------- words on the picture
  const roman = (n) => { let s = ''; for (const [v, r] of [[40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]) while (n >= v) { s += r; n -= v; } return s; };
  const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const PIX = 27; // at this size one dot of the small typeface is one pixel
  let faces = null;
  const ready = () => faces || (faces = (async () => {
    try { await Promise.race([document.fonts.load(`${PIX}px Pix`, 'Ag'), new Promise((r) => setTimeout(r, 1500))]); } catch (e) { /* the plain face will do */ }
    try { const raw = atob(MELT), b = new Uint8Array(raw.length); for (let i = 0; i < b.length; i++) b[i] = raw.charCodeAt(i); const f = new FontFace('Melt', b.buffer, { weight: '100 900' }); await f.load(); document.fonts.add(f); } catch (e) { /* names fall back to the small face */ }
  })());
  function print(c, s, x, y, k, color, o = {}) { // k: how many real pixels one dot of the letters is
    c.font = `${PIX * k}px Pix, monospace`; c.textAlign = o.align || 'left'; c.textBaseline = 'alphabetic'; const edge = o.edge === undefined ? k : o.edge;
    if (edge) { c.fillStyle = o.ink || INK; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 3; j++) if (Math.abs(i) + Math.abs(j) < 5) c.fillText(s, x + i * edge, y + j * edge); }
    c.fillStyle = color; c.fillText(s, x, y);
  }
  const wide = (c, s, k) => { c.font = `${PIX * k}px Pix, monospace`; return c.measureText(s).width; };
  // Breaks a line where it should be read: at the full stops first, evenly if not.
  function fold(c, text, room, rows, sizes) {
    const say = text.match(/[^.!?]+[.!?]+/g) || [text], parts = say.map((s) => s.trim());
    const even = (s, n, k) => { const words = s.split(' '); let best = null; const cut = (i, left, acc) => { if (left === 1) { const l = acc.concat(words.slice(i).join(' ')), w = Math.max(...l.map((q) => wide(c, q, k))); if (words.length > i && (!best || w < best.w)) best = { l, w }; return; } for (let j = i + 1; j <= words.length - left + 1; j++) cut(j, left - 1, acc.concat(words.slice(i, j).join(' '))); }; cut(0, n, []); return best; };
    const whole = parts.length > 1 && parts.length <= rows && sizes.find((k) => parts.every((s) => wide(c, s, k) <= room)); // one sentence to a line is worth a slightly smaller face
    for (const k of sizes) {
      if (whole && k <= whole + 2) return { k: whole, l: parts };
      for (let n = 1; n <= rows; n++) {
        if (parts.length > 1 && parts.length < n) { const long = parts.map((s) => wide(c, s, k)), i = long.indexOf(Math.max(...long)), q = even(parts[i], n - parts.length + 1, k); if (q) { const l = parts.slice(0, i).concat(q.l, parts.slice(i + 1)); if (l.every((s) => wide(c, s, k) <= room)) return { k, l }; } }
        const q = text.split(' ').length >= n && even(text, n, k); if (q && q.w <= room) return { k, l: q.l };
      }
    }
    const k = sizes[sizes.length - 1]; return { k, l: (even(text, rows, k) || { l: [text] }).l };
  }
  // The name, in the face of the title. It melts a little more with every generation.
  function melted(c, s, x, y, room, tall, gen, color, align) {
    const ok = document.fonts.check('100px Melt') && [...s].every((q) => /[a-zA-Z ]/.test(q) && (/[a-z ]/.test(q) || 'VMQSGTPZKOYFDWCBHIX'.includes(q))), k = 2, weight = Math.round(clamp(170 + (gen - 1) * 85, 100, 640));
    const size = tall / k, m = sheet(Math.ceil(room / k) + 4, Math.ceil(size * 1.5)), q = m.getContext('2d', { willReadFrequently: true }); let px = size; const font = () => { q.font = ok ? `${weight} ${px}px Melt` : `${px}px Pix, monospace`; }; font(); while (q.measureText(s).width > room / k - 4 && px > 8) { px--; font(); }
    q.textBaseline = 'alphabetic'; q.fillStyle = '#fff'; q.fillText(s, 2, Math.ceil(size * 1.05)); const w = Math.ceil(q.measureText(s).width) + 4, im = q.getImageData(0, 0, m.width, m.height), d = im.data;
    const left = align === 'right' ? x - w * k : align === 'center' ? x - (w * k) / 2 : x, top = y - Math.ceil(size * 1.05) * k, runs = []; const wide2 = Math.min(m.width, w + 2); for (let j = 0; j < m.height; j++) for (let i = 0, at = j * m.width * 4 + 3; i < wide2; i++) if (d[at + i * 4] > 110) { const from = i; while (i < wide2 && d[at + i * 4] > 110) i++; runs.push([from, j, i - from]); }
    c.fillStyle = INK; for (const [i, j, n] of runs) c.fillRect(left + (i - 4) * k, top + (j - 4) * k, k * (n + 8), k * 11); c.fillStyle = color; for (const [i, j, n] of runs) c.fillRect(left + i * k, top + j * k, n * k, k); return { w: w * k, left };
  }

  const brief = (s) => s.replace(/^(Two|Three|Four|Five) /, (q, n) => `${NUM.indexOf(n.toLowerCase())} `).replace(/^Bigger /, 'Big ');
  // A snapshot with a paper edge, the way relatives are kept. Returns where the caption goes.
  function snapshot(P, q, x, y, w, h, paper) {
    P.fillStyle = '#0b061490'; P.fillRect(x + 1, y + 2, w, h + paper); P.fillStyle = INK; P.fillRect(x - 1, y - 1, w + 2, h + paper + 2); P.fillStyle = CREAM; P.fillRect(x, y, w, h + paper);
    const F = blank(w - 4, h - 3); backdrop(F, roomHue(q.g), F.w / 2, F.h / 2, mark(q.g.name) % 700 + q.gen * 31); small(F, q.g, F.w / 2, F.h / 2, F.w - 1, F.h - 1); lay(P, F, x + 2, y + 2, 0);
  }

  // The card. `e` is an album entry; `tall` for stories, square for everything else.
  function card(e, tall, words, me = 'me', low = 0) { // low: leave this much of the bottom empty
    const q = unpack(e.code), H = tall ? 240 : 135, P = blank(W0, H); if (!q.ok) return null;
    const line = words || e.says[e.pick] || e.says[0] || '', g = q.g, gen = q.gen, t = D.tint(g.hue, g.twist), seed = mark(e.code) % 900, c = sheet(W0 * UP, H * UP), x = c.getContext('2d'), room = W0 * UP - 76;
    const said = (line.match(/[^.!?]+[.!?]+/g) || [line]).length; let text = fold(x, line, room, tall ? 3 : clamp(said, 2, 3), tall ? [8, 7, 6, 5] : [7, 6, 5]); if (text.l.some((l) => wide(x, l, text.k) > room)) text = fold(x, line, room, tall ? 4 : 3, [6, 5, 4]);
    const step = PIX * text.k * 0.72, top = tall ? 168 : 30, under = (top + text.l.length * step) / UP;
    const kin = e.line.map(unpack).filter((z) => z.ok), show = kin.length > 4 ? [0].concat([3, 2, 1].map((i) => kin.length - i)) : kin.map((z, i) => i), labels = show.map((i) => (i ? ((e.trail[i] || {}).got || []).slice(0, tall ? 3 : 1).map(brief) : [kin[0].gen < 2 ? 'The first' : q.from && q.from !== '?' ? own(q.from) : 'As I met it'])), most = Math.max(1, ...labels.map((l) => l.length));
    const pw = 31, ph = tall ? 27 : 18, paper = tall ? 2 + most * 5.4 : 6, floor = Math.round((tall ? 228 : 126) - low - (kin.length ? ph + paper + 3 : 0)), you = { x: tall ? 27 : 18 + Math.min(3, q.body.long) * 3, y: floor - (tall ? 15 : 12) };
    const box = tall ? { x: 0, y: under - 6, w: 135, h: floor - under - 8 } : { x: 26, y: 14, w: 112, h: floor - 12 };
    backdrop(P, roomHue(g), box.x + box.w * 0.5, box.y + box.h * 0.55, seed);
    // it leans over you, tongue first
    const s = stand(g, gen, box, { near: 1.42, over: 1.1, tilt: tall ? 0.3 : 0.5 }), b = s.b, Q = blank(s.w + 8, s.h + 8), ox = s.x0 - 4, oy = s.y0 - 4, h = b.segs[0], at = { x: h.x + Math.cos(h.a) * h.r * 0.68, y: h.y + Math.sin(h.a) * h.r * 0.68 }, gx = Math.round(box.x + (box.w - s.w) / 2 - 4), low2 = (at.y + h.r * 0.75) - oy; let gy = Math.round(box.y + (box.h - s.h) / 2 - 4); gy = Math.min(gy, Math.round(floor - 15 - low2)); // never write its name across its mouth
    if (tall) { const side = Math.min(4, q.body.long) * 5; you.x = clamp(at.x - ox + gx, 22 + side, W0 - 22 - side); } const right = you.x > W0 / 2;
    b.act = { k: 'bite', stage: 'wind', t: 0.69, wind: 1, rest: 1, def: {}, zone: { shape: 'none' } }; D.giant(Q, b, ox, oy, 900, { x: you.x - gx + ox, y: you.y - gy + oy }); lay(P, Q, gx, gy, 5);
    const gap = (W0 - 4 * pw) / 5, px = (n) => Math.round(gap + n * (pw + gap)); show.forEach((i, n) => snapshot(P, kin[i], px(n), floor + 2, pw, ph, Math.round(paper)));
    const M = blank(110, 110); self(M, q.body, 55, 55, Math.atan2(at.y - oy + gy - you.y, at.x - ox + gx - you.x), seed, g.hue, tall && right ? 0.12 : Math.PI - 0.12); lay(P, M, you.x - 55, you.y - 55, 3);
    const p = sheet(W0, H); p.getContext('2d').putImageData(P.image, 0, 0); x.imageSmoothingEnabled = false; x.drawImage(p, 0, 0, W0 * UP, H * UP);
    text.l.forEach((l, i) => print(x, l, 38, top + (i + 0.78) * step, text.k, CREAM));
    labels.forEach((l, n) => l.forEach((z, j) => print(x, z, (px(n) + pw / 2) * UP, (floor + 2 + ph + (tall ? 4.6 : 4.4) + j * 5.4) * UP, 2, INK, { align: 'center', edge: 0 })));
    if (me) print(x, me, (you.x + (tall && right ? -17 : tall ? 17 : 0)) * UP, (you.y - (tall ? -2 : 15)) * UP, tall ? 6 : 5, GOLD, { align: !tall ? 'center' : right ? 'right' : 'left' });
    melted(x, `${g.name}${gen > 1 ? ' ' + roman(gen) : ''}`, tall && right ? 30 : W0 * UP - 30, floor * UP - 18, tall ? (right ? (you.x - 13) * UP - 30 : (W0 - 14 - you.x) * UP - 30) : 640, tall ? 112 : 92, gen, t.light, tall && right ? 'left' : 'right');
    print(x, 'selfmutate.com', W0 * UP - 24, H * UP - (tall ? 30 : 15), 2, CREAM, { align: 'right', edge: 2 });
    return c;
  }
  // What a damaged link looks like: whatever was in it didn't survive.
  function remains() {
    const P = blank(W0, 240), t = D.tint(354, 60); backdrop(P, 262, W0 / 2, 110, 40); const puddle = (dx, dy, k, c) => { for (let i = 0; i < 26; i++) { const a = i * 2.4, d = 38 * hash2(i, 7) ** 0.6; D.dot(P, 67 + Math.cos(a) * d * 1.15 + dx, 118 + Math.sin(a) * d * 0.62 + dy, (6 + hash2(i, 3) * 11) * k, c); } };
    puddle(0, 0, 1.12, INK); puddle(0, 0, 1, '#8c1230'); puddle(-2, -2, 0.72, '#c21c3e'); puddle(-5, -4, 0.3, '#ff8a9e');
    const G = (k, x, y, a, s) => { if (D.GEAR[k]) try { D.GEAR[k].icon(P, x, y, a, s, t, 900); } catch (e) { /* skip it */ } }; G('claw', 32, 106, 2.4, 3); G('tail', 104, 128, 0.4, 3); G('horn', 84, 96, -0.9, 3); D.eye(P, 60, 112, 7, 1.2, '', 900); D.eye(P, 78, 124, 5, 2.2, 'dead', 900); D.eye(P, 44, 134, 4, 0.4, '', 900);
    const p = sheet(W0, 240), c = sheet(W0 * 4, 960), x = c.getContext('2d'); p.getContext('2d').putImageData(P.image, 0, 0); x.imageSmoothingEnabled = false; x.drawImage(p, 0, 0, W0 * 4, 960); return c;
  }

  // The same kind of picture for anything at all: big words, whatever `paint` draws, a melted
  // name and small labels. paint(P, box) gets the painting and the free room in it, in fat
  // pixels (135 across), and may return labels: [{ s, x, y, k, color, align }].
  function poster({ tall = false, words = '', name = '', melt = 1, color = GOLD, cloth = 232, seed = 1, paint, corner = 'selfmutate.com' }) {
    const H = tall ? 240 : 135, P = blank(W0, H), c = sheet(W0 * UP, H * UP), x = c.getContext('2d'), room = W0 * UP - 76, said = (words.match(/[^.!?]+[.!?]+/g) || [words]).length;
    let text = fold(x, words, room, tall ? 3 : clamp(said, 2, 3), tall ? [8, 7, 6, 5] : [7, 6, 5]); if (text.l.some((l) => wide(x, l, text.k) > room)) text = fold(x, words, room, tall ? 4 : 3, [6, 5, 4]);
    const step = PIX * text.k * 0.72, top = tall ? 168 : 30, y0 = (top + text.l.length * step) / UP, box = { x: 0, y: Math.round(y0), w: W0, h: Math.round((tall ? 226 : 124) - (name ? 15 : 0) - y0) };
    backdrop(P, cloth, W0 / 2, box.y + box.h * 0.5, seed); const labels = (paint && paint(P, box)) || [], p = sheet(W0, H); p.getContext('2d').putImageData(P.image, 0, 0); x.imageSmoothingEnabled = false; x.drawImage(p, 0, 0, W0 * UP, H * UP);
    text.l.forEach((l, i) => print(x, l, 38, top + (i + 0.78) * step, text.k, CREAM)); for (const q of labels) print(x, q.s, q.x * UP, q.y * UP, q.k || 4, q.color || GOLD, { align: q.align || 'center' });
    if (name) melted(x, name, 34, (tall ? 226 : 124) * UP - 18, W0 * UP - 68, tall ? 120 : 96, melt, color, 'left'); print(x, corner, W0 * UP - 24, H * UP - (tall ? 30 : 15), 2, CREAM, { align: 'right', edge: 2 }); return c;
  }

  // =================================================================== the page
  // Everything below only runs in a browser. It lays its own sheet over the game, so the
  // game's own menus stay as they are.
  const page = D && (() => {
    const el = (tag, str, cls) => { const e = document.createElement(tag); if (str) e.textContent = str; if (cls) e.className = cls; return e; }; // textContent only: names are never markup
    const framed = () => { try { return window.self !== window.top; } catch (e) { return true; } }, thumb = () => matchMedia('(pointer: coarse)').matches;
    let api = {}, root = null, gift = null, lastRun = null, back = null;

    const CSS = `#alb{position:fixed;inset:0;z-index:20;overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;color:#fff4d6;background:#1c1026;outline:0;text-shadow:2px 2px #170d1f}
#alb *{box-sizing:border-box}#alb .in{min-height:100%;max-width:470px;margin:0 auto;padding:calc(14px + env(safe-area-inset-top)) 18px calc(16px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:12px}
#alb.wall .in{max-width:1080px}#alb h2{margin:0;font-weight:400;font-size:40px;line-height:.95}#alb p{margin:0}#alb .dim{opacity:.75}
#alb .top{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}#alb .x{flex:none;min-width:64px;min-height:44px;background:#170d1f;color:#ffd23f;padding:2px 12px 5px;box-shadow:0 0 0 3px #4a3355}
#alb .hang{display:grid;grid-template-columns:repeat(auto-fill,minmax(148px,1fr));gap:18px 10px;padding:6px 0 10px}
#alb .hang button{background:none;padding:0;display:flex;flex-direction:column;align-items:center;gap:5px;text-shadow:none}#alb .hang button:nth-child(4n+2){margin-top:20px}#alb .hang button:nth-child(4n+3){margin-top:-8px}
#alb .hang canvas{display:block;image-rendering:pixelated;filter:drop-shadow(5px 7px 0 #0b061499)}
#alb .plate{background:#c9a24a;color:#170d1f;padding:1px 9px 4px;line-height:1;font-size:19px;box-shadow:inset 0 -3px #8f6a26,0 0 0 2px #170d1f;max-width:100%;white-space:nowrap}#alb .plate small{display:block;font-size:15px}#alb .none .plate{background:#4a3f58;color:#cfc3dd;box-shadow:inset 0 -3px #352c40,0 0 0 2px #170d1f}
#alb .pic{display:block;margin:0 auto;max-width:100%;image-rendering:auto;box-shadow:0 0 0 4px #170d1f;-webkit-touch-callout:default;-webkit-user-select:auto;user-select:auto;touch-action:pan-y pinch-zoom;pointer-events:auto}
#alb .kin{display:grid;grid-template-columns:72px 1fr;gap:10px 12px;align-items:center}#alb .kin canvas{display:block;image-rendering:pixelated;width:72px}#alb .kin p{line-height:1.1}#alb .kin b{font-weight:400;color:#f0a0a8}#alb .kin .you b{color:#ffd23f}
#alb .row{display:flex;gap:8px}#alb .row>*{flex:1 1 0}#alb .q{background:#36244a;color:#fff4d6;min-height:46px;padding:2px 8px 6px;box-shadow:inset 0 -4px #241633,0 0 0 3px #170d1f}#alb .q.on{background:#fff4d6;color:#170d1f;box-shadow:inset 0 -4px #cdbb8e,0 0 0 3px #170d1f;text-shadow:none}
#alb label{display:flex;align-items:center;gap:10px}#alb input{flex:1;font:inherit;color:#170d1f;background:#fff4d6;border:0;border-radius:0;min-height:46px;padding:2px 10px 5px;box-shadow:0 0 0 3px #170d1f;user-select:text;-webkit-user-select:text;text-shadow:none}#alb input:focus{outline:3px solid #ffd23f}#alb .in>input{flex:none;width:100%}
#alb .b,#deadcard .b{display:block;width:100%;background:#ffd23f;color:#170d1f;font-size:29px;min-height:56px;padding:3px 14px 8px;box-shadow:inset 0 -7px #c9821c,inset 0 5px #ffe98f,0 0 0 4px #170d1f;text-shadow:none}
#alb .l{background:none;text-decoration:underline;text-underline-offset:4px;min-height:44px}
#alb.gift{background:#0b0614}#alb.gift .in{position:relative;max-width:min(470px,56.25vh);min-width:300px;height:100%;justify-content:flex-end;padding-bottom:calc(14px + env(safe-area-inset-bottom))}#alb.gift .pic{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;object-position:50% 18%;box-shadow:none}#alb.gift .in>:not(.pic){position:relative}#alb.gift p{font-size:24px;line-height:1.05;text-shadow:2px 2px #170d1f,-2px 2px #170d1f,2px -2px #170d1f,-2px -2px #170d1f}
#deadcard{display:flex;flex-direction:column;gap:9px}#deadcard .pic{display:block;margin:0 auto;width:min(100%,46vh,430px);height:auto;box-shadow:0 0 0 4px #170d1f;-webkit-touch-callout:default}#deadcard .row{display:flex;gap:8px}#deadcard .row button{flex:1 1 0;background:#36244a;min-height:50px;padding:2px 8px 6px;box-shadow:inset 0 -4px #241633,0 0 0 4px #170d1f;font-size:24px}
.albshare{display:flex;flex-direction:column;gap:9px}.albshare p{margin:0;text-align:center}.albshare .pic{display:block;margin:0 auto;max-width:100%;max-height:60vh;-webkit-touch-callout:default}.albshare input{font:inherit;width:100%;user-select:text;-webkit-user-select:text}
@media (min-width:900px) and (min-height:700px){#alb .hang{grid-template-columns:repeat(auto-fill,minmax(190px,1fr))}}`;

    const style = () => { if (!document.getElementById('albcss')) document.head.append(Object.assign(el('style'), { id: 'albcss', textContent: CSS })); };
    function open(kind, ...kids) { // one sheet at a time, over everything
      style(); if (!root) { root = el('section'); root.id = 'alb'; root.tabIndex = -1; for (const n of ['keydown', 'keyup', 'pointerdown', 'pointerup', 'pointermove', 'contextmenu']) root.addEventListener(n, (e) => { if (n === 'keydown' && e.key === 'Escape' && back) back(); e.stopPropagation(); }); document.body.append(root); } // the game listens on the window: keep it from acting on what happens here, and let a long press open the picture's own menu
      const d = el('div', '', 'in'); d.append(...kids.filter(Boolean)); root.className = kind; root.replaceChildren(d); root.hidden = false; root.scrollTop = 0; root.focus({ preventScroll: true });
    }
    const close = () => { back = null; if (root) { root.hidden = true; root.replaceChildren(); } };
    const button = (str, go, cls = 'b') => { const b = el('button', str, cls); b.type = 'button'; b.onclick = go; return b; };
    // One encoding serves both the image on the page and the file to send. Not toBlob: browsers
    // put that off until the page is idle, and with a game running underneath it never is.
    const made = new WeakMap(), encoded = (c) => { if (!made.has(c)) made.set(c, new Promise((done) => setTimeout(() => { try { done(c.toDataURL('image/png')); } catch (e) { done(''); } }, 40))); return made.get(c); };
    // Shows the canvas at once and swaps in a real image a moment later, because only an image
    // can be held to save. If the page may not show one, the canvas is still a picture.
    const picture = (c, alt) => {
      c.className = 'pic'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', alt); const i = el('img', '', 'pic'); i.alt = alt; i.draggable = false; i.addEventListener('contextmenu', (e) => e.stopPropagation()); // the game swallows long presses
      i.onload = () => { i.style.cssText = c.style.cssText; c.replaceWith(i); }; encoded(c).then((u) => { if (u) i.src = u; }); return c;
    };
    const title = (q) => `${q.g.name}${q.gen > 1 ? ' ' + roman(q.gen) : ''}`;

    // ------------------------------------------------------------ sending it
    const signed = (e) => { const q = unpack(e.code), me = shelf().me; return Object.assign(q, { by: e.sent ? q.by : me, ate: q.ate.concat(me || []).slice(-3) }); };
    const slug = (s) => s.normalize('NFD').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    function link(e) { const q = signed(e), by = slug(q.by); return address(`${by ? by + '-raised-' : ''}${title(q)}`, pack(q)); } // the words in front are for the person reading it
    const file = async (c, name) => { try { const raw = atob((await encoded(c)).split(',')[1]), b = new Uint8Array(raw.length); for (let i = 0; i < b.length; i++) b[i] = raw.charCodeAt(i); return new File([b], `${slug(name) || 'self-mutate'}.png`, { type: 'image/png' }); } catch (e) { return null; } };
    const may = (what) => { const p = document.permissionsPolicy || document.featurePolicy; try { return !p || !p.features || !p.features().includes(what) || p.allowsFeature(what); } catch (e) { return true; } }; // ask first: a forbidden try is written up as an error
    const takes = (what) => { try { return !!(navigator.share && navigator.canShare && navigator.canShare(what)); } catch (e) { return false; } }; // false inside a frame that forbids it

    // ---- the general half: any picture, any link, any browser or frame ----
    // Looks after a button and a line of text for whatever picture is current. Where the share
    // sheet takes pictures the button shows; everywhere else the text does. Returns a function
    // to call with each new canvas. The file is made beforehand, because a share has to follow
    // the tap at once.
    function carrier(go, tip) {
      let png = null, turn = 0, wish = false; const show = (can) => { go.hidden = !can; tip.hidden = can; }; tip.textContent = thumb() ? 'Hold the picture to save it.' : 'Right-click the picture to save it.';
      const fire = () => { wish = false; navigator.share({ files: [png] }).catch((x) => { if (x && x.name !== 'AbortError') show(false); }); }; go.onclick = () => { if (png) fire(); else wish = true; }; // a tap that comes before the file is ready still counts
      { let can = false; try { can = takes({ files: [new File(['x'], 'x.png', { type: 'image/png' })] }); } catch (x) { /* no files here */ } show(can); } // known before the picture is, so nothing jumps
      return async (c, name) => { const mine2 = ++turn; png = null; const f = await file(c, name || 'self mutate'); if (mine2 !== turn) return; png = f; show(!!f && takes({ files: [f] })); if (f && wish) fire(); };
    }
    // Sends a link: the share sheet, or the clipboard, or a box with the link already selected.
    function courier(pass, box, says, get) {
      const label = pass.textContent; box.readOnly = true; box.hidden = true; box.setAttribute('aria-label', 'The link'); box.onfocus = () => box.select();
      pass.onclick = async () => {
        const { url, text } = get(); if (takes({ url })) { try { await navigator.share({ text, url }); return; } catch (x) { if (x && x.name === 'AbortError') return; } }
        try { if (!may('clipboard-write')) throw new Error('not here'); await navigator.clipboard.writeText(url); pass.textContent = 'Link copied'; } catch (x) { box.value = url; box.hidden = false; says.textContent = thumb() ? 'Hold the link to copy it.' : 'Copy this link.'; box.focus(); box.select(); try { if (document.execCommand('copy')) pass.textContent = 'Link copied'; } catch (y) { /* they can still copy it by hand */ } }
      };
      return () => { box.hidden = true; pass.textContent = label; }; // call it when the link changes
    }
    const address = (words, code) => `${api.home || (!framed() && /^https?:$/.test(location.protocol) ? location.href.split('#')[0] : 'https://selfmutate.com/')}#${words ? slug(words) + '-' : ''}${code}`;
    // All of it in one piece, for a page that only has a canvas. link and text are optional.
    function share({ canvas, name, alt, link: url, text, words = 'Send the link' }) {
      style(); const d = el('div', '', 'albshare'), i = picture(canvas, alt || name || 'A picture'), go = button('Send the picture', null), tip = el('p'); d.append(i, go, tip); carrier(go, tip)(canvas, name);
      if (url) { const pass = button(words, null), box = el('input'), says = el('p'); d.append(pass, says, box); courier(pass, box, says, () => ({ url, text: text || '' })); } return d;
    }

    async function send(e, from) {
      await ready(); let tall = false; const q = unpack(e.code), hold = el('div'), tip = el('p', '', 'dim'), go = button('Send the picture', null), square = button('Square', () => { tall = false; paint(); }, 'q'), long = button('Tall', () => { tall = true; paint(); }, 'q'), other = button('New words', () => { e.pick = (e.pick + 1) % e.says.length; put(); paint(); }, 'q'); other.hidden = e.says.length < 2; tip.style.textAlign = 'center'; const carry = carrier(go, tip);
      const paint = () => { const c = card(e, tall), i = picture(c, `${title(q)}. ${e.says[e.pick]}`); i.style.maxHeight = '50vh'; hold.replaceChildren(i); square.classList.toggle('on', !tall); long.classList.toggle('on', tall); square.setAttribute('aria-pressed', !tall); long.setAttribute('aria-pressed', tall); return carry(c, title(q)); };
      const pass = button('Send the giant', null), url = el('input'), says = el('p', 'A link. Whoever opens it fights this exact giant.', 'dim'), reset = courier(pass, url, says, () => ({ url: link(e), text: `${title(q)} ate me. Your turn.` }));
      const name = el('input'); name.maxLength = 12; name.value = shelf().me; name.placeholder = 'Your name'; name.setAttribute('aria-label', 'Your name'); name.autocomplete = 'off'; name.spellcheck = false; name.addEventListener('input', () => { shelf().me = tidy(name.value); put(); reset(); });
      const sign = el('label', 'Signed'), row = el('div', '', 'row'); sign.append(name); row.append(square, long, other); back = from || close; open('send', hold, row, go, tip, sign, pass, says, url, button('Back', back, 'l')); await paint();
    }

    // ------------------------------------------------------------- the wall
    const WOOD = [['#8a5a2c', '#c48a3f', '#4f2f17'], ['#c9982f', '#ffe08a', '#7d5712'], ['#3a2a44', '#6d5480', '#1f1428'], ['#8f8f9c', '#e4e6f2', '#4f505e'], ['#7c2f3a', '#c25b62', '#451520']];
    // A portrait in a frame, painted small. A shape in the dark if it never got you.
    function framedUp(q, n, dark) {
      const w = 74, h = 88, P = blank(w, h), f = WOOD[n % WOOD.length], oval = n % 3 === 1, edge = 7, iw = w - edge * 2, ih = h - edge * 2, F = blank(iw, ih);
      const inside = (x, y, pad) => !oval || ((x - w / 2 + 0.5) / (w / 2 - pad)) ** 2 + ((y - h / 2 + 0.5) / (h / 2 - pad)) ** 2 <= 1, C = f.map((c) => D.shade(c).v), ink = D.shade(INK).v;
      backdrop(F, dark ? 262 : roomHue(q.g), iw / 2, ih * 0.42, n * 97 + 13); const s = stand(q.g, q.gen, { x: 0, y: 0, w: iw, h: ih }, dark ? { near: 1.15, over: 0.94, least: 0.4, most: 1.4, tilt: 0.3 } : { near: 1.5, over: 1.35, tilt: (n % 5) * 0.1 - 0.2, least: 1, most: 1.7 }), b = s.b, Q = blank(s.w + 8, s.h + 8), H = b.segs[0]; b.id = n; D.giant(Q, b, s.x0 - 4, s.y0 - 4, 900 + n * 777, null);
      if (dark) { const d = Q.image.data, v = D.shade('#120a1a').v, white = D.shade('#fff').v, hx = H.x - s.x0 + 4, hy = H.y - s.y0 + 4; for (let i = 0; i < Q.px.length; i++) if (d[i * 4 + 3] > 200 && !(Q.px[i] === white && Math.hypot(i % Q.w - hx, Math.floor(i / Q.w) - hy) < H.r * 0.72)) Q.px[i] = v; } // only its eyes show
      const px = clamp(iw / 2 - (H.x - s.x0 + 4), iw - s.w - 4, 0), py = clamp(ih * 0.6 - (H.y - s.y0 + 4), ih - s.h - 4, 0); lay(F, Q, s.w < iw ? (iw - s.w) / 2 - 4 : px, s.h < ih ? (ih - s.h) / 2 - 4 : py, dark ? 0 : 4);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (!inside(x, y, 0.5)) continue; const i = y * w + x; if (oval ? inside(x, y, edge) : x >= edge && y >= edge && x < w - edge && y < h - edge) { P.px[i] = F.px[(y - edge) * iw + x - edge]; continue; } const d = oval ? 0 : Math.min(x, y, w - 1 - x, h - 1 - y), rim = oval ? (!inside(x, y, 1.6) ? 0 : !inside(x, y, 3.2) ? 1 : !inside(x, y, 5.4) ? 2 : 6) : d; P.px[i] = rim < 1 || rim >= edge - 1 ? ink : rim === 1 || (rim === 4 && (x + y) % 4 < 2) ? C[1] : (x > w / 2) === (y > h / 2) && rim > 3 ? C[2] : C[0]; }
      const c = sheet(w, h); c.getContext('2d').putImageData(P.image, 0, 0); c.style.width = `${w * 2}px`; c.style.height = `${h * 2}px`; return c;
    }
    let paper = ''; // old wallpaper, with a pattern you should not look at closely
    function wallpaper() {
      if (paper) return paper; const P = blank(36, 44), dot = (x, y, r, c) => { for (const [i, j] of [[0, 0], [18, 22], [-18, 22], [18, -22], [-18, -22]]) D.dot(P, x + i, y + j, r, c); }; P.fillStyle = '#2a1a38'; P.fillRect(0, 0, 36, 44); P.fillStyle = '#2f1e3f'; for (let x = 0; x < 36; x += 6) P.fillRect(x, 0, 3, 44);
      dot(9, 11, 5.5, '#3b2750'); dot(9, 11, 4, '#4a3263'); dot(9, 12, 2, '#2a1a38'); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; dot(9 + Math.cos(a) * 8, 11 + Math.sin(a) * 8, 1.2, '#3b2750'); }
      const c = sheet(36, 44); c.getContext('2d').putImageData(P.image, 0, 0); return (paper = `url(${c.toDataURL()})`);
    }
    async function wall() {
      await ready(); const s = shelf(), n = s.wall.length, top = el('div', '', 'top'), head = el('div'), hang2 = el('div', '', 'hang'); head.append(el('h2', n ? 'Everything that ate you' : 'Nothing has eaten you yet'), el('p', n ? (n > 1 ? `${Num(n)} so far. Tap one.` : 'Just the one so far. Tap it.') : 'Give it time.', 'dim')); top.append(head, button('Close', () => { close(); }, 'x'));
      const frame = (code, i, go, dark) => { const q = unpack(code), b = button('', go, dark ? 'none' : ''), hold = el('div'), plate = el('div', title(q), 'plate'); hold.style.cssText = 'width:148px;height:176px'; plate.append(el('small', dark ? 'never got you' : go.times > 1 ? `ate you ${go.times} times` : 'ate you')); if (dark) b.disabled = true; b.append(hold, plate); later.observe(hold); jobs.set(hold, () => hold.replaceChildren(framedUp(q, i, dark))); return b; };
      const jobs = new Map(), later = new IntersectionObserver((l) => { for (const e of l) if (e.isIntersecting && jobs.has(e.target)) { later.unobserve(e.target); jobs.get(e.target)(); jobs.delete(e.target); } }, { root: null, rootMargin: '300px' }); // paint a portrait when it is about to come into view
      s.wall.forEach((e, i) => { const go = () => look2(i); go.times = e.times; hang2.append(frame(e.code, mark(e.code) % 60, go)); }); s.shy.forEach((c) => hang2.append(frame(c, mark(c) % 60, () => {}, true)));
      const got = el('input'); got.placeholder = 'Paste a link from a friend'; got.setAttribute('aria-label', got.placeholder); got.addEventListener('input', () => { if (!got.value.trim()) return; const q = unpack(got.value); if (q.ok && alive(q)) { gift = q; meet(); } else say.textContent = q.ok ? SORRY.broken : q.say; }); const say = el('p', canKeep ? '' : 'This page can\u2019t keep anything, so the wall empties when you leave.', 'dim');
      back = close; open('wall', top, hang2, got, say); root.style.background = `${wallpaper()} 0 0/72px 88px #2a1a38`; root.style.imageRendering = 'pixelated';
    }
    const list = (l) => (l.length < 2 ? l[0] || '' : `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}`);
    async function look2(i) { // one of them, its family, and what you did to make it
      await ready(); const s = shelf(), e = s.wall[i]; if (!e) { wall(); return; } const q = unpack(e.code), top = el('div', '', 'top'), head = el('div'), when = e.at ? new Date(e.at).toLocaleDateString(undefined, { day: 'numeric', month: 'long' }) : '', by = q.by;
      const who = (e.sent ? q.ate.filter((x) => x !== shelf().me) : []).concat('you'), more = e.sent ? q.eaten - who.length : 0; head.append(el('h2', title(q)), el('p', `${e.sent ? `${by || 'Somebody'} raised it. ` : ''}It ate ${list(who.concat(more > 0 ? [more > 1 ? `${num(more)} others` : 'somebody else'] : []))}${e.times > 1 ? ` ${num(e.times)} times` : ''}${when ? `${e.times > 1 ? ', last' : ''} on ${when}` : ''}.`, 'dim')); top.append(head, button('Back', wall, 'x'));
      const pic = picture(card(e, false), `${title(q)}. ${e.says[e.pick]}`), kin = el('div', '', 'kin'), all = e.line.concat(e.code).map(unpack), T = e.trail;
      all.forEach((z, n) => { const P = blank(36, 40); snapshot(P, z, 2, 2, 31, 31, 3); const c = sheet(36, 40); c.getContext('2d').putImageData(P.image, 0, 0); const d = el('div'), t = T[n] || { got: [], ate: [] }; d.append(el('div', title(z))); const row = (a, b, cls) => { const r = el('p', '', cls); r.append(el('b', a), b); d.append(r); };
        if (!n) d.append(el('p', z.gen < 2 ? 'This is how it started.' : q.from && q.from !== '?' ? `${q.from} raised this one.` : e.sent && by ? `Ask ${by} where it came from.` : 'Nobody told you what came before.', 'dim')); else { if (t.n) row('You ate ', t.ate.length ? list(t.ate.map(low)) : 'none of them', 'you'); if (t.got.length) row('It got ', list(t.got.map(low))); if (t.why) d.append(el('p', /^So /.test(t.why) ? t.why : `Because ${low(t.why)}`, 'dim')); } kin.append(c, d); });
      const nav = el('div', '', 'row'), prev = button('Newer', () => look2(i - 1), 'q'), next = button('Older', () => look2(i + 1), 'q'); prev.hidden = i < 1; next.hidden = i >= s.wall.length - 1; nav.append(prev, next); nav.hidden = s.wall.length < 2;
      back = wall; open('one', top, pic, button('Send it', () => send(e, () => look2(i))), button('Fight it again', () => { gift = Object.assign(unpack(e.code), e.sent ? {} : { own: true }); close(); api.begin(); }, 'q'), nav, kin.children.length ? kin : null, button('Take it down', () => { s.wall.splice(i, 1); put(); wall(); }, 'l')); root.style.background = '';
      let x0 = null; root.ontouchstart = (t) => { x0 = root.className === 'one' && t.touches.length === 1 ? [t.touches[0].clientX, t.touches[0].clientY] : null; }; root.ontouchend = (t) => { if (!x0) return; const d = t.changedTouches[0], dx = d.clientX - x0[0]; if (Math.abs(dx) > 70 && Math.abs(d.clientY - x0[1]) < 50) { const j = i + (dx < 0 ? 1 : -1); if (s.wall[j]) look2(j); } x0 = null; }; // flick through them
    }

    // ------------------------------------------------------ one that was sent to you
    function story(q) {
      const by = q.by || 'Somebody', all = q.ate, more = q.eaten - all.length, own2 = q.by && all.includes(q.by), rest = all.filter((x) => x !== q.by).concat(more > 0 ? [more > 1 ? `${num(more)} others` : 'somebody else'] : []);
      const l = []; if (q.from && q.from !== '?') l.push(q.by ? `${q.by} killed ${own(q.from)} giant. This came out of it.` : `Somebody killed ${own(q.from)} giant. This came out of it.`); else if (own2 && !rest.length) l.push(`Then it ate ${q.by}.`); else if (all.length || more > 1) l.push(`So far it has eaten ${list((own2 ? [q.by] : []).concat(rest))}.`); else l.push('Then it ate them.');
      if (q.body.limbs.length > 1) l.push(`You start with everything ${by === 'Somebody' ? 'they' : by} grew.`); if (q.lost.body) l.push('It has a body this version doesn\u2019t know, so it borrowed one.'); if (q.lost.limbs) l.push(q.lost.limbs > 1 ? `${Num(q.lost.limbs)} of its limbs fell off on the way.` : 'One of its limbs fell off on the way.'); return { big: `${by} raised this.`, l };
    }
    async function meet() { // the start, when somebody sent you something
      await ready(); const q = gift, s = story(q), e = { code: pack(q), line: [], trail: [], says: [s.big], pick: 0 }, i = picture(card(e, true, s.big, q.by || 'them', Math.round(38 + s.l.reduce((n, x) => n + Math.ceil(x.length / 36) * 8.5 + 4, 0))), s.big); // the picture ends where the words begin
      back = () => { gift = null; clean(); close(); }; open('gift', i, ...s.l.map((x) => el('p', x)), button('Fight it', () => { back = null; clean(); close(); api.begin(); }), button('Not now', back, 'l')); root.style.background = '';
    }
    const clean = () => { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* a frame may forbid it */ } };
    // A link can also be opened in the middle of a fight, so stop the clock first.
    function arrive() { const stop = document.getElementById('pause'), q = unpack(location.hash); if (stop && stop.offsetParent && location.hash.length > 1) stop.click(); if (q.ok && !alive(q)) Object.assign(q, { ok: false, why: 'broken', say: SORRY.broken }); if (q.ok) { gift = q; meet(); } else if (q.why !== 'none') { back = () => { clean(); close(); }; open('gift', picture(remains(), 'A puddle with eyes in it'), el('p', q.say), button('Play anyway', back)); } }

    // ----------------------------------------------------------- what the game calls
    function plug(a) { api = a || {}; ready(); arrive(); addEventListener('hashchange', () => { if (location.hash.length > 1) arrive(); }); }
    const start = () => (gift && !gift.beaten ? { first: clone(gift.g), firstGen: gift.gen, gift } : undefined);
    function ended(w) { // the picture, right where you died
      const e0 = entry(w); if (!e0) return null; const e = (lastRun = hang(e0, shy(w))), q = unpack(e.code), d = el('div'), row = el('div', '', 'row'); d.id = 'deadcard'; style();
      const i = picture(card(e, false), `${title(q)} ate you. ${e.says[e.pick]}`); d.append(i); const from = w.gift && !w.gift.own && w.gift.by && w.first !== w.me.killer.g ? `Send ${w.gift.by} its baby` : 'Send it'; row.append(button(from, () => send(e), ''), button('Album', wall, '')); d.append(row); return d;
    }
    const leave = () => { gift = null; }; // back to the start screen: the next run is an ordinary one
    // A friend starts in the body the sender had: same giant, same limbs, no excuses. Without
    // it, a giant from a long line cannot be beaten by someone who has just walked in.
    if (B.tickers) B.tickers.push((w) => { const q = w.gift; if (!q || log(w).dressed) return; log(w).dressed = true; dress(w, q.body); w.me.bite += 1.5 * (q.gen - 1); });
    if (D.listeners) D.listeners.push((e, FX, loud, w) => {
      if (!loud) return; note(e, w); const q = w.gift; if (!q) return;
      if (e.t === 'fall' && w.kills === 1 && !q.beaten) { q.beaten = true; if (q.by && !q.own) setTimeout(() => FX.say(`You killed ${own(q.by)} giant`, 'What comes out of it is yours.', 2.2), 900); }
    });
    return { share, picture, carrier, courier, address, plug, start, ended, leave, wall, send, meet, link, story, shelf, hang, put, sound, framedUp, close, last: () => lastRun };
  })();

  // Climate Crisis (SIL Open Font License 1.1), cut to the letters names use. Its melt is its weight.
  const MELT = 'd09GMgABAAAAADq8ABEAAAAAZEQAADpgAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGoFTG6IQHCoGYCcuAHQvJBEICqlgpDcw8GYBNgIkA4E8C2AABCAFgWgHIBsVYBWqWzrkOi8C3qqa3cYPFEUpZg0voprUSfL/t+TGENHvgFoVSMFGsWsw1UK3sGqCCKqGoeWFWoK2jaPgOZjtOsH3hof7DoNx804GOyswI5ixU+//38kEfszIz5a44zZsglJqKZNsMAiEQKwjGOsVpkLRrIctiZES2NkJrR+K8aRrMkmVHaGxT3L/r83/KuKQUAZU3RKkgCS85Em7elpGdTVnViuTpa7a/LseP9fnwHsc3uUj0Fgi41HJzc+ha1UtqrKqrfCtIvDHS6E5ojn/ZyOIP5pCKu5JCKmoPtH0fdGYXcSOELGGoEHMKkAfgVJzqtQsU7rMeyKogm3SpqtTo2ZSPRInR2RbtEDaFbCZIKxZFakqw9jdvETgRWKry0tAjw8Q3d0LEDXv3P+blO/lDwwWN3ZAbsb8HU+kJtyOR48O+SG0adNyAH+e3+afa23aiDnFAikx+9FGgkWUIiH0oyyYc1Hu1/qH+9G5H51bu/y7PMSv/W/myq5/XCMl440QVRvpS6iZd+CTv6pK//EhXQB9qe4bdEHgupNLXbl730l2iLDL9KkeGONGm1JuD/CJUbZL4aEhHgDI/v/71er8vSvmCbEQxSwSov5/39z3bd/4iimmjxlErW+IWMKTlwopcAih0BK98/eq6gqYeQp1x8tRTKNTkf7pCsnLlnECPgBKAASSIuHC4gtIuoCqIOkCkZbTy+Rl9J4GAqIOhKw7kG40naKUUqa6ZYwzbFnG7Fu2rBnWNVrLLEmAndyiGIcFu3M8nrsMdQZ8B29llFHKIo1Zlkb/MmZJ7Hveb7g1fkziJCLLaNvRkIdVQnWpVX4EneY5a4UHAaJaAE0g9HZRM4RX0lJu7PNfoJgGZsJa/9LfX3/xxcDszsP0r3ymf7F/ZWBtcHu40o0htrM9GCVCFIwKNRryFChywhnnXHT3dg90D/YO9Q73jvZPDc4HV4Y36UWUZyAcoDZAHvrVmGufwTte41+H4PohuGE8njQ73exLu3398mHdNesMBFDgmtN0tpX0jcDQY2a9dhh6gnfaBkNPNficMFQHILT6HXDKtNcJISCSQ/E2wn9mAmiAJn4AJsBvzCpCNS109Dwj8t1hSvb6o3XWKO0Zhn9oBjzVuoyFKvmE4l1fTJQ7CWscn9ZnU0qtMHXHkbjO/qmcm4LCelOMfXFCRPBhQKeWnN/4TEWfNaUuxI81YL26Pf4o59TlGU2mKlHa9Uj7IT4nfeifWd0Rv8lE+zxzRyrt3w3z21EDSGocJ44Wuwqi7Xh4Tae/xCkBwZ37TOTc3Vcl1P2Nd/NH4DKvlMbcd1BDHKM+mCtb4mqat1M1l91X4iN1czxOT7PoIKgUZKk5UjkeDrUcqo4wT9znnSV3s6+6VtSi8fxpKK5bsypF74HTdsfrpeu81dfu+DHlGKRltEdWZPuKfYRv8ftHtPpcwo7P1RiWUO/2I67rhL1ef8qtYB9/fGHQdn6xLkIAwIgUqKyo4UOj7h6zvlhpcEtwPEVw20+V4Ij+qMQCeCic1cLjlevJ462Pd+A4ZZAxHl9LD56/QSe69Xh1WmnfnEWkcv5kO+TiRAf9s9H9jFMhe151h07vxEwUkj/AHfcZLORE7eOjJyKuW0nNoLQaUitMa3LtbYmxI0vs7fUFaMU+o1nKPZP3vlg+ThyWl/ugwp/XRyzwuFv/NUil+HjNRuRgBVYqW9/p7oBBWekXw0WosAEDEjAWCgV1HceB8vGRhrJViTuUco7qmEANHb+4z0JClyF+PoQMrSz5PkLe9n9Z1ixbvFjKgurtrFNO+WeaDMyGQ7JDLnfZ5o9H0Pk2Fsnfy8QHjE5Zi+0p1qs+FFLy7LMOdURaO1+pBLMeYp/lkkvcWU/RTK3O+BSv/PukjOMkSRVST3SyOpJU4kOQGn51sPNjLbghQF23VsM4OoXQhjZ2STjBHOwL7QFTUh7lWBINUdzue46Ovt/L+IXErUuE2ZAwAudKmQke1jQwWZJnukO6x99tmtxCOcztiXRHvm9xLSEnWOMISyDLjiglP7BJtjEm7wBd1sw5nqElB5MN1jzrvY73vraiw/SdVMJP32+COAb4HUQC+hlfbBmXIDTWtike3N8YYucxr0S/SttpzkjuolgqtNCHMo5yFtdlzIABTUMIkBIotFwi5HzrFmpzKH6mD0yV3p5aohKBiR6N7qvnCGutsr7JEnRmRxTmanmb5JtCqBkCIISegQKtiFqPHkIBFia2AztEYclmB6WNAGBPPVBw0IM+RDCEGALIgEMCNYzBg44iUzwUgWAAKYTQVnzw0hAyQAArVnj4oAIGOYyUrvBaA+wPKHBVo/WfiB31P0gU9Yjw7k79KboayKB1HWECAF38fAzvcJgbr8pwiuc/64r9BH1QY7WX6pmHhgB05/Pu5+W0To163l9ow+I8/0bhjc//9R9Jah1j2bYVf7gcNcaVvdvnxx1gfys5T6027VjOnqd1fPjjVJty3jnWWm+jrXbY518FC1DhLKzE2Jttt8vRPzIrP0mVVEqFlEuZlEo+IIH/4ZWCpvsOLjBbfHAC3JW3R6P28WAR5ULsmujbvOZs0H8QwP+0cBQ/gOgFeRqw+wgkkCNuyrPZUVIe/pQIHigXyTwR+TxYY7E6WsWaT6LzVLEqbUXPOXZ+nGOr54CkOMAQE2I4l5KfcCIJT+5n1LgZZZm4nXVnpmXBUClG0oNHxnHxXiAbuGbnCAFaeTPnZh+S19vJGLnjpMAEXezfFULqZSXSDilIjqpPsKyYdBqcnWRye54I9HRMLM0OZiiZdQecjdUizjUbAysYSVJLkyATz81TfSH8htfQjqgaBoJQh54hcmll/ovGXNVNo7s5rF/LyXu3mwcftK8ziQlDdANFo9nCXXX6RM6LnZC8jMkIn5pysjk3fZXEN9GCNJ1PHHKc/V7vV8XDQSPWJW8vleOJgKemUfh8HpJ5DIxnth3rldRL/XjOt+RRHwqPD5PIdJ4QXT0q0ZzqW5pXBnsnmVzvvgfEwA6dzCM7jRJg0uYcc27o4pll8d/vBiDTg2UkgITArPhSXyh0m4ixRpOJxOV0bIiphu6qmdjCdsdl+Qd2AkqXsTnEgClpsq7o9NDg7mRoe7sfhGdiweA3XCj5orCTkV6JLMpQITn6nJ0bq0es8e+aZGKTU3vf0HOeoyWSl6Qb4rUou1BajIdUPQyT9ASi96IJa6pI5Bljnf15ObSwGigVng/ke4UTpysVTYJgtqF3tUQib90YT1oIQSPPWp3D+oOm9y55yHfqMbLTcBN114U8Wnq0qDSY69a/M/BuPz84u2szqfaXhwnL6nSo83vM+ewfH79yFmmOmxM9IAQQYfHefba9jUjbY6p6ZiaeNUdIpLWqO0lTy8gpH2Vzd/eV182tK4PsxrPXc1oLLG4eBGE91VtLMdFkny+yenVo7ctFewTuxx8cOl/GhB+auerxSXwoZJlH9zOGf6CPpV1qnSBJh5kZ90NSKs7R1DtpyA+qQPiPeWfIKCnT8dZwHqfsIUihUFfXMuQADum07cxa7SWvBWdnJyfZ543Hy2rpvHHDp55epL6ps+0CAGJ4e3f8r2CUZtIlV5wbzlSSXtt7J8evLKULNglcA/Dclbv9EHKjUjEDPDt6ys3bYFS/eRPkucXVBG3Utj8ReXHfuiVJ5zZx6X94TRF8x/DYOoDLgthMmC+f9OipF96C3vWVMuQhjEYhjs4d4+xdcxnqtV+ZEHqBfev7YGBvaEt2A1t+q25MxbVOrvhp19b3pLAq0buDMUN71ozA2Rktm6tolSUzOh7tk5rOHGfjaXyvrbaTRJWLgd4DoXq9nfB08PfvZzP5v9gzm9T1uaOwNSZs5zUtuc9dxUSYRYRCsp/Z27vtmu9zwkiPhTOGnE8FOnKp63p0+7jCoY2bOeuRotlk1/jqs5XHY/YLAo9f5U8n9jur11OIT5mc3blx338GDMwLcyHxfM848yjD/gNL3DjlXmrfxgPhPRt3TsHeH6y0FHdgKd5w74vV0xKqnLi0D61JTCmpUPQzO7SYunGvHCWaOCHwn4MMUf+LFI7X8AZ5vHKZolYIiOGTmmsVNaX54oOjRc1U0bbtYmadZcdoYlzi+smJTsRNw+5Nj9feF5d4NwDsDqQ9OdntL5iA4trYhceSKDNZUEkb3EJ1l07UC4W8oUxVrbx+eVK3vfP2Au0dfwxu3Rczc5cou4r61lCGN2Y45dmRf8ey6qVczl3chO6epc3HX2sC8++0V7PNUr620NYkrdk6Y7uj0zdCRCIRom22LbowCEjEcwgJFy1QHvyAkmPeDws+akkDAGQTBA7//jAAWqacV3JEumdFubpCVdEN46hJjzwcn9+fqn1w+vbGF2sqraastG97vrrawGMXC4NFoYu3jaf3hfOma/qkNRO5pqaK9DH2UKdkrMnD2Z2Z9GhEi5dslq7sYU3Ayv/sq8JhQv2MZrV9rh1BXItQdNnVttB0btXG7C1drZo0VCM0NUHsdC1Quq7mh7WGN162anjZ0DY72w6iWwIdpRqmmqmpeIVQrqrQsAY3AhxcWVU9U2lmxXVfd61uLUfGWa1Qo3MFikmRqjj0KTVsuO1Y737Erl+yfGgBZO+oh3HOx8r3qCZAURhO+Mzi6D3AH9n60u7SzP+GzeXPf4cA2sMLs2iju7M87LHmDgl7MH28vLXA2qZQSmZrDm5QP3XaPPt4gCgNDJuW+h7j+tvzdrzEDCVHf1oSoD9KefNiTGZwFhS/0+ysUY6VO1o7K9zq8R01qi8AUFx+RLgVXgkNtvr/9SM3V1HSO8hCtW56BQQ8cSCgkML1q3UkBWid83tu/4F2Xv8/jpEvUTA8EmnZ3PjUJukDpQ7/G5XXaYZ3qSdnNj217oK5YjaQlfZecxSdfqXkQkra+63f0IhXja25wYbakZbOIf3VxAtFzrmj9F09In/c1nvyF7fJizNir+9KykmujIpttVvpjvoCT2NlX1VtvWyyYzPnpszx+VfKNg83e1JYN6Tf5ysqylj76eWEpP+Th0XFqqWNS47NPgmAYjUFzoy32rN37zpAwp8egNj6WGYPb1/undUjZCz0XOi+ULrwwljShsSNgtlKY9frgx4jnt74wpKA5aeeGwZruM+UPcvZDM1HrUE3v3GT4COUHvo+xj5guj7u8aacSjmZemoSCClseKi85RAAEuxRBe9A+PlOYh/vo6szwxWRm4pBV1AJn2AqXxF5EPo7gmRi+7zd+SvJ4kcYWv6Lpdrrij8d3pVXmY37r6+x2hEKl/7ujYVTjqPOo4gBgP0P43vKREGmxAE2lv14iarL1b0IUr9uVpohbV9RWPzz82UvAwrLli0rXwEkNueCaIfj7/6d1soUJW/4txBFV+knLzz0hHEN8ozXf2+kVbGkosqxnErWQMocgmsgnvsuvTRMpTqYlBx/ep21ni7hh0U3vGIQSA1z/OsLR8buKQLqf/vY/oifTW2l3JXVupifucRgcQnazQPcdUTcqP5tXJO8JdjfQ3fj6GK5iHY091czANpaKdrGbxmzzgrti2tv4cyNiCOjvPReOlF6Rna0xE1pI5/qCC2mHCKa8igdtCLiw1xq4qkkan5/Wp483kSRJ4QfGdj8HAO2bWCz1VNbKQezW1Y+/jg+7ZrBunPGiTfvp4Bj6erX1dpzmrJP92Dj3gVAK2nYSv3LetUTarjwowX7YL6xwGd6uNX5ZSZGG7P9P+utHI3uJo53rGOzqhiQmPxXXdqQe6pPjUZI+EGgmFr/oQSGX5fkv3dYs3cqoZHan9v3Rh+CWKmTYGvYRCcbQZwh/eNJQGHygp+Uj6fRH2MqChyD2eoU2PDjn5SJ0xJRinhr3SN/f0opk6V1Fb9UHd9bLqyxjHW5mO3c4fikZX9PGSr4MDs+68ZjBVlNR75Kf5r5ySpBysQKDUVW8Io9ofTe0gnxliyybFxQPdYwdwYomqeePlBjqFYWypXcpqFY8rK5xbLRnpwZ1kD/AIv21h/xCwZh1XDq5CY9va2f33/94Y1AqVCpyqlMagvpa27x+VsUatF2obJYICgGgNHp++hAXWwLBANtSvNRs2LvBT+9jLnTs4LNAmWjw+5oBBTRXiaXrpgoUUoBeX3b6+S8aZ5pEhAAyPXrbgfK0OrqZtEOkZIr517DuBYo0j1Xra7WVykFywLFowr3wJEB2tHfExcMwpolR7m91LfGiqpobbQUWn4qsYk/U6wlhlWy1CktRnpHP/8D6D11/9/Y+EEBsbREa/W3/L4Ug+/3gpGcm9JzgxTaF+8gKVOM4cbmnkJti4hnlw27GrZu6NXewq0JRHj9b+Go16/szE9+2lAxuuhdT2lUyksFFbDM0NjbHrSMLvOkjL4kVs7DgCI8cnDHfPudUV2nst5kaugSjazSpfS0rwvKRxTE4NdvbVS7O09dLx4oNcLWU+KG5cZET1duf/jpWSUIc8yyttBQf0vQJN/G7S88F7SZew2fxmUxljKpG0tZ2QcprVS2d97LHn1odOZDy9ARGfx8Ss/074XYyFdOvTHV5G6aWKxP2rlGSuuN+zKzlzwqo8hj3kPok0sIuatpJa9fd0sxP+/Pgn00Y+qMgrj3wuOu/C4lm5FVY0zaVlotaWkXjHjr9mT3qx4q/vHN9w6U2NOqCrPej4jd5+XE1KWS6SMx29NEDA4BPx3yfJYiS3nfq2nasbEXRkeHq021pT0MBDGb+LNpKO3h1Ntm37xttMh8i0AThnklduF2UYvf16Lkjo1zNI+qZ+ptMw1Zf8uiUj4UbV57fguFx+5P/2eCtKHr6i6OnAP1t9iz+ysPVxxqhuz+78pL5xeRydHlLlkCMzExIVFnymJIKd/voG9Ys7U921T5/qz34s1LjanR9XRaTMy6qe4Tc2V2mF29L/FozjPNKooQkaotwgXNm14Jf2dSd5DKidkYAd/2iBxbtdnCDQDIZWsH6zeguNVLLL5GhERcWB1qTkCtiDosGKRms6KfHW3mv8d/v8jkosyUfPbdDJCJSsZ2yN6TsydRombND50dPMueh+G7fvxseM1ws6pJUdnzBYLw8x/fCdqBImYyysRKii+GRM59uwFOhZbQHvUycZnEiQnGUmM/CAquG7rur5APQpvinw2bThybeH/4uYjbkatRrSmXo90xcoqEciZ2Ov3VQXrqrRnOzHWZN2bNZDdl35sTyPl/yOENmRtuz2PkHchbG7Y2W4vGqWAxuGEAbMpNDtA8rhK8NYhaGKGTd/bJDb8tridk/pbF0oJA0KkKqgOqmB0ZXTu8VeFQ2DAlk9upr1DCbYijiXUS5pChtkY4fZ2fCNh0nRvRP5Spmxs3mQK8EqwGSfIJ4UDKTcMSm1DH6weaPDe60NjhQfRaDSalHDYuNIZAJhQx95wmoYwaheFSIxYycmUQLstRnWffyUOj/alMiqYbv5q6DtA1oVhuLpSlhcNXwo4eQFe8b2Filebcc6KoCsQ0bK3ayw9LGTgkVukKT2npWZ8YcE0eC/3GapcvpZJWeffyAT1YoqjuKk+L+f+rWjW1WeWleHGqqckMgigdw3+CD/isRSWdIQLUi0RMxV8WmNOvreGlWhJnNt2Rcar/chqVfrqjkIUj9MwsefUsseVeg3gWc0SgJ2lYbB6f4zNivr53n9NBjYMz/LNyU82gDtXp4br+eCj+kcL8whEnHHf0FHzEh731+sTABy2EQ/UrYuujM/GXRtv0wcDM2jTNslQJ2tplBLSof6os6+kSbWqZf0ytHqdeiLyxO+2C0RbqdGsQFTLpbI1ZY5ZDeMymqFUW2pu4On3Hfd9P6BaD2e2I83+9UlHt4KKYF+U9iIM7FhSVV+VdvqRlYL+6gFHfcLGpZ9JqhZinWofpUgoDsEAAdwkFFSVRz2/qjr/kEHq1mqpu4HBySFOkBpzzCStZ2Y9WFrboFb/JiICF4ouYIECAYWhwMLTHPSCtc8+jRqtYbJlrcjde0qiJ629Tq9um26EbnprxwmiaoZZW64QbS8ihEkA6VqMUpBCbRudRD05Nnm/o9qx/ODOlJ7CWNyIcuYbPppgLwnCVu+iwUuggJ4jIjwi4Zqtl1BHV7HQGXOs5uFi3Piv35frkm7BWk9QyXjZkDCsds2y1ao08tkR/18bCJlJtwtY5lEdWPLcmcAqAI3xUoWG4lykHDqQ3/0FKWlU+Q9pJmr726E5XFp4AxXBKfVLnYyI8IXlDhOephLlh15unwnxwh3hkQQRtYKsu+i4W/XvrmtHH7/7f/W7zvVEPn71UOTRmOVr2HdzNI1koLeXKO/j2MTFcz0hMnqLevKiJccl/nlA/H1CORjSxWSQRCk0ozmJCZCIecQeRZXrp4qKcPbosDU+U7TEOJrYaASQNl/i4dpP8IIeB552bzJ33p0sKMgW6hXOXC+WGYwL7T4RQIkyyjvDsJ6R3Dc4xgA+nntQ3dEqVJKmoy4uP+kUejmMB7tD4kXDEpSF+u9Hp0eeyQd+mZo+6tLjnMUwYhpBFXPdXzZFHrcwupSZVE8FHmwHDKHCO+ZrGYZGPmynQWo543za0EmdeISS4a2sUH5mhzR1GFycYXppgX+/iRWqlxLTVbEpRGZMRrCJTx162H/aFDlyaI1z5RqxHNgQsh7Ftm8ORW0lp+KXqxNl5Yxs8R6DLRN85yPqnxcbEpvbmZB01Pp+KI1YK6KSKqCuvH5sR6KHMQ891ayTr8y+8aPcOl+lfXV1/QltP5xhuZdIOaUNBrwR0fKqUCZN3xtWS+FVjvQbP915O7zbbPR5yng98gsngWDPteJvPrJSyjQQ+eo3GZ8cMB7sawAih+2HRUDX+tbe3R5QBF4KhMO1zTGNyobDjtWORY47e2yJMuZmTn+oqRj2r64SXcAnzJbBOH85R7A9eMagPDIP+Kq7J6g7J1O9DZ60WiKa87gW9i6oLErci2pCQgDRJkuE+WCBdEzDH1EDgMQECBBL6xGqg7YC7yWqgb6zGbJ7yCYBr6AnW99zg2llj/+GLFMTy3DAIpp2e3D/5eIxHKr0nEkW60sOTPBP/JOfCEh0vIUl5WrbuQRRLmnlXDIyVR3m7WbwdqfK1rQY/H1bdrQPtnzTAE5pQMYDjqviCQtqc0exzU38j0HELw1Aq68NekFwIJzESZAstsqvFIhD1V3KImOj3nTME1uQwuXtBwKB21MBKiJni7MlqSofXxJADhVHH7ndm4Lil7exXSEx+P9CDBMIuFS5jgWy6PDXxf8rlWrNjix5d720vt9X8KKBHHrEjLlNaklHONy1jMLBMbdljkwm+TYFwOtgJGEwB+DCkURRC+My6zCFS39WgXGhxvvRiRBJEApBClmSrN9E4NXsbbuhlDSB9EAY5I95vXd2DU4eASqkuzwkcKSx59TaWRqLmAQoqg9ooZ8btPAlmCkz/7eP9ZIkpW/0nWunn4GgEPsvs+K9Lr104bii8FVDbCR5bdSdJjtUdG5CVOzie32fOnMn2Avuw+GbMEIrwENwAP2466tP/a73YcbqKa+TrtkHjktZ5LgNVUMUG7LB1zYr38oG0LFvmhtlkcaNfpVZ7vQ7rzXySukwDhIL60pXaVx5BdaMP/aedGzJJqoYiLR4tAnYL1BQZ9jNL3JysU+oJOUeMCGsUhLgdZINAMmJPXH+A37KHu4AapmQJcsWQhWo2txyJo+y6Gk795d2hiLpX+LXO0HXW5PfkblfS9xQI8ZlVWIHvVl2lf7z2oKBpdmbb2UpAOeKA95K+citJ1ny56X1aAGJmys4CSXZuNRc+ygczx0L/4hXzLiTJsZqDXtG9heMZdTOs/KT2P/sAt8Wdj6F3TP9LOzO082NMn9mRPYgc6I3ASZTrl1KZo6qB5hVidAnNm8sjUg0xYzzhM6kxWl0QJkKQLpi+3wvUQBDM3FTtJpWJW0mvxg/micXtdJFQR2Ttxhi6NhRnWldFOijtF3ODS0QoxnvVGtKZrgtvj3fM8q3eqlVa8OqmC1fuZDGxl1JY+a7f8Oa/MdxBayhimpp16nY5rlCayj/AN+ggo8v8EbdePjg2NcI8XWfisKVAlVQWaP8hBFkZ5iqelnJnQ8WUFKwKlYrfWSwVP+mTdDQ8fAaYhjr1sGu6HAVsC07uLr6AbbVhQbIE0nrmytKUJ8AqYMMuM9mZJQK0zNcJLwU6mWclekq5vwQ+wEGzXMSt8GNhzulYDuj9SHtTJMyQSq06hdtbrCKqyhPaFMovaibjFcSxZCT+H8BzEL19E1jt/CxXzcARVdvVeffX/VJ2ZBUrfxH+zSsBqQzNcHiNkjSiJxvvsbVnsOZvdwI2Qk1Ttf0C98KOdpmdMLTRLAY5O2jS6TEez2SUEXXi5f8ZeNMbD6h1gyLgcoChLbwUaPl3JiAJoZB+AHdpLSncQ+n+iBN/NlcVzhWFkbY58tjV2saMBDXWsY2KGPB6vK2Vg1Espa6vgwcKLCfIyKehK1y4TCZSClAKJAg25H1hel25m1s3UbPZklNhm3MbvH7PL4SW/rNueVsMggLXi5QycCEBXHCdfNcouGZO2mKqQejqoKtsRzMUBtOHFRCgZ1q4q7RO2tf57uLCuoYhzGYKLT0zi6QyGN/PBCr0+6RrMgg7Bll3debFGiUDO8XYZrpLOe5mYMdxg+Mhq37IuVBKOV1teiDYv03JXn+63ZdJx7PBXdRhtrks3lDI5XBZh2qTPs0yKtzCkNlzsVL7hdCYzLUc/VDbb1l6NuTeoPIcAvCdEyoI9oIBnjFk1Hmw/2QLqAssc5idq126MSAS2FIA+pYS47NtFAelytZOWBF7U6P4qdQzNYpptIfEgl8bTdoiASgOoi2nb5AqlNCWYEET/vMt4Uq2nZtq40YfDg9NSgkmzBuIKlxEEjtGI2pZnU3ICto+cMDTIYAg5SUxnNkXMOKKyzThlC5riFTGu2QkpQens3dIuOBLCUAA3QIoK9f4PKpBsrm5JOIc/enlBOzJ/Ueqsy9OIgSNLHbi6Tuf7vgLxsusXn4SfpdLHFsjpuG52jhiOCAEpdsR79tk/v4mJp6Udnhp0/WOc9h1HTW0r41MbIUBnBZGkagY1lwMF3PILa606odxxUMeAQiEeWMT501hUqpDxe3SO07unszzwUJfVtvlAoFYlXOHNSLs0bmwpbZ13S/XKl28DYCmULEeVEYb0j/DQ1lfm/Qe3bKt6RlZbVmmrHfIoANA/xZ0dszvx5hUABjuKzXJx6V1Wlg8/TiiUUzkERAiz92sBmEEnuM9/XiNcYTK91L90GZrLrtNDGrpQHeTxmD+A+DuOITnGfBtos79yIScd/uYo068liSFsd3P+5+cKrpCOdxA4Tw4Fe61cv8a0oJrz7ix39ZvGWEqD6M4TqBcPf7kU0456UQE+Vx/3ouVAiDwORKS6M1qo08w25qWjqUSTUppAmbmjvvhuFmQSopvDgmUWaaNbjybpP2Bm+Dv/DaB8e7XhGCRwyerf61ChHl7Tt2k1xm9/cvgfRGFS++Yd8Tb6Q03wM5RB3qu3B4IkWTX+qbDuF3kdB9dp1CVcbVSA4Z6isp1eJF4KnfZdm1t+mvhr7oKDoAkzi6XfFXdNJPp7Ctb102bRNb57KHni1DWK8uNQt08o1/4Nl0ACFtP61QAJDRwniPhOEIFMURCCeFJArEaGfR2b75JRNBPIGDHnMC4DCcjphAkojOzJj8+NoOvwCaxkGOUIcBITUIfr4irooe3709OTik/67ELEy+nufQbwCBblXL5ijWVRbFTmDDFsQrrrzRlgnseLrjNcAgh02nqWlUKQfzS+gN4wad2B0nOiEAkXUmykExaSNLYVxV3NL8+iwn3lGvo2GdhSErB8VynkIaDnZP6viH/PVzBDuNw6ELq1l7G9+68GjNK6Ax2VX0Nl1fBi7Qt5sFeXXW+Jrn9mhIGAfdcN2ja+uh8Nv4E0fz1ow7LFnQWA+4xU6lbavwMiZmBDEI2M+xQIUTgF4O+TEMBbAGwPvNj81aOn4yuBb7F1kRVZKZ6oM+RFodwuFu87zaFMuWG2sgQDmt8J131Ao8R4ZMi7WYc5vOcrFbI1rc1Q6V7PumJJpf06mw9h2lKv5+TgFeHK7oU0hJUu+Qipfa+k97RkJuWWdp4tIoJCm0aFdMN4dRSM+F//eOvmMS/8pCUHE9RnesaDs0Rr+E47Y787sgzpwjgLLD1wu1f4xVxG9j4kaXsjkO/giRv6D14FPpwSeiMI+HR2nritzaQfqA0scDfoohGupwfffyeJOdC5WFibGpidJiL/SL0oRAduR/6o9N1pUe6EMLhlJqtRtfSdcA0yiDkBTIqRBxGEbSUNuFRiIBlISu85dthPs4TxEjw5OKdrXE6nTa+zVFkN5o40aOiZ3xOCE5tBoIw73vt6frk1OtFaapPW0hahXXwCdIBvDLeSwDetlH/ZJP0DgFwpUmZN9d0PBPHzTqpbDU2aVVJymKCijeU9D3EuIyAGt+pH/k7O3q1tTD+uV5qcmXMIv977OUaCVkMqDejC+u06F6PIVd30iBWLQJYZEi9rFMiJK8pVUzImlwuM0nwlTrPaFIgHF6OPhB24qvfGmH/vbLsmnkhpICfwJ3wd4vTd+sXlR0rijxjnybGo6yIZdqsHdGkwteUVlu23qzW2l0DgGJef49bkFFquoJgYMFDZH7HrU9DBzl9YF3a11uFvaB7ytqGCNIVMGP50mppnfB+k3hxR7mEXWwB7YceA21ASJmgcb9EhRYh/MrlNuIe5g4Xogkz3MMhc3VY5QtByix8M4fc9nDHwst9V0HAtWFDpdztRBSbdeiXGpsA52klRXSwt7+zqBF1EP0Gpxikqtx2XwVp28JZ6/GX8ddhO6U6RRjadTHwCcOu9N3gjpn5eJmOvN99AiYOcw8RfDb9X1TWAoEmboQBoHwrSCFdwCbL8XZe5YaT/t6G2s67sHyG8pu73QSIl424YD01wnhVl9P6fu/NR6RcbBHzS8ebc0gb9sddhZoEXGGz+e5ITiHe354kfgeGhTdyZBkuIW8k0rS91MXScSc2LgqDfVq4x8p2jHZ1ohvmHBrrXK4W7eeYfuFkQaJYm9WgVBRWMaXLz22LZvNY+1Rq26yqskyM9gPxpYjiyHxq23UVxKzl6j2U9nLuSkAj8pBaro+Xr45GlhEJrn4rsx3Cxs9m/v7DTBzhMK2MM684wHvpd8+usBgsmiIupuEVztogKP7GycAL0GG2tK21Xt25cqk+iYHV7zab6/bByYgQjFCSDuF5+tps9RdOB2SpfRWmnrLaRvUOYQk4SoCTOTN7J3XzadVvn+MfJwINrxRKWM/USpLdufgYuuzjAzsQAv4VsKiHEzBWkr5MXtVlKoW/3cbz6dBqPNZw5k5ShCGbtf+vlnrYFRelJIH2ObF100SM16uh4RTFSphLURtoGRYk2XjFa3mQw1tpRClKkz9bOJdGmpdrAjksA2qC0fXq3O04eGEI/oVQp3BYCo8g+fdK4yStXeaytyQ0HLmo66ktyY7+porvxI2k1t62Cv5kSgIOKEHRXwphgGC/3yqG5pf1TOzStG4yd2GFMZ4XzTqdtpmf8X9fmnw1XszXCLDQsZqvIj/hxw680A+360kbDxmbCRHDgeZ2f5hTo1IyAeHeYDBRWVXlglKcJHmlUuSM/pSA3IgqwPpYiHptJ/20ZCu/JwhBqLcWAeiCqK7B0g0MGTL6TPPuohwhEtfFChbvVR43EN4iESMpd2hFfdA7WYfNG4YdppKOinChJGeh+Q38msZEkBFTSlKH1b62y7cKxqve2SI1aZjYgq2Qy/ygsJUNsA0RIZjkyGbqescVQ2LBgD7SDToYKyUqIQtI1yrzQUSOIlWFv7T3D+sYcrrsP45SWjQGmKnUzjtcbtOnu6h/NnicGSVTdubnl6LWqElTqzI7xYrj7Sns5olUHvTBfH+b+OjwkurfNTOG/UoZSOjQHQ0tOJ98hbRCmHH2NzmaWOtcyN1KHIBw/S5EdgKKhUDTOhq6O8yiVKRup4G0JSJwuRU0cAaFdr7vsrld1GQMad1EkoUKmOpVGqreexdh9nbqIzTPxyKgHluIf71OEBbzpWjtIgHOlk/15Nvu2kWuOauCzw2xKl2WyYc//fDCyCU0vPjUjtYWC62dnFp/dvMYPOFsRtc0z3Hrt/EDJGkLs6q68R8XsKgE7xhbPf39432czxAKYakeN/fywq7gi5+/PDvHQoCwcemHfqr9c0KSEXVl6RLr0KLIt/mZQ0t4u9nfYeqCEXaCFMBKA4RAaHEPiVQTCsmClTDwSXXXI072FyQ20wJqjDuaGYdytklSxIzPC8Eu5+3SmQRtxm8DWain8pVsoeisYCcpuTmjnBNa91WcaQBUytnCycrsGC6bYHoTTt99Md9tsdX5nxppODzc7kiRYAAODS9UnqXUxsR+swpVI0sFfIJums1XDn905t+9QV0uLt+Zx20dJ8kp5YjYLYDUvAfoUNy9tn282CgCXt7mnJZ0j01KwwsNFq6GALySy6Az2Zi5ZSJilAulsqqwCYM1DjyKKjMNTCBALFUBcbO5j4iSyq6efq74+Li1RxhO2ECFFGB9+l8rv8oowbaNHY8tXM9vhTWlNAjLr3ykln5SRnTa36FZfWCvM2WCJ47eeYURez8mmi8VFVBRKkc6IYXxAm+Mc5DKpGODT0sJ5Kac8DMbGzfgpbWLbStqHTulCKFQcgug3w7ylE9VxzjR1ztuDYWEoOWShNszyewlrU49f6/MScdGquQJmDnJnS3axamlf6WJTOp1oqdrVAxc14KHpIiFSPXhCb0W7uXSQkYrAgjOdLxY1UX55U7prkWEnU14M/m8TFZ2cetvn9NBj6Aq9RUjzq2PEql8nNskm6B3F31iTKyM+qYBydNxhhGmw5U9TTzeBUNFg/GJBhO0elWMHSwWQpLoC2iZaSR6xSZMhZzcz6eW1pybod6VCBo6HdOGBckqENV2NRZCxQpjf+YfuEICRDgJ1sRZmn2DAWsRxmpotGTi0mRvuKXImUlYspsob4APVizjlcFBuQwTThyyekyflozFuLdMY7bTpFqC55CspvL9c2mUjCNbLFy5yTWxukdnV0UIXAY5cuuarE8LzCzsoxWf0CQ7/zE8yqPJnvRf22u8OO5pPfa1E9SOv7+yjNcOklTwG8uL8xsm+SCliqt5CZgUR851Li/laTvlgyDE08NmvT6fz8b1vIXGChmGifh8B77w1Dt4AgykVB64MnAifAuIlxKLqiIeFxHF02SRJQO2EpfcJmkyYkQIq0LNgc6QRrK9f3pX664hzXVkTvAfnkA/u6W42HRHfaIUz+c9KAkrJw62krJHK6cHouU6nAGYKCAdxB/l5Z07r51R9Qj6pmgYjoMZnK6r2QQUb/kcIrww8OUlZPbQSSAshnDf1AlPguiXSdhG40xdIhxZPlki1RdIvOxgCFgrjJ5AMCjAwVqcW7hnHNj0J6Uz6KniEbAP+ecoi7/+mbb56E3fH26B8+Dl9HyJUYbpItsSFiykrlLRpL4oFbRrukXak5JXZV3lBmw1W47/r02jss5TX4GJuMABs5Le+ikMnEO1HzDYvhKlk7CO1dd0KCmD6dlVx6Z4dhOkMYINzUfDJ1Li3nahhWVMqnIQ17NABeNW5mSqqUefzbXITXk7f6sxX7intFmE3SZYbC1EGdMRFIJLGg9tLHrFIOw9m11yqDQcQ4BVSVnWef7xL6HsLXvEwt+QnDRz4ennuY5kJHxbyiYl0PFOhw7u5MR0cdz1uxWBdkgdCXOdzkZCeaNMPjbssCwMgXNoD8ocEbqXa5/Dwq2TmZdJ2EGFVUNEILIHKawhp51T8d+cgV6dW+XY4XmOInsLQ715H8d9feXB6zsYvPZE17q0uVOnOXnpMV9HoSnqzJHOR1lXjna6OqOYUDfAjIDicq4smH2zy8iAelEl7KMwJsdQac9wkjPmC+1xgNHrk4N3maPihs+YHzh5mXQGMShQk6GYSY3PjP4S2j65BfniBZclIo/XLJQjcDRR8/tyTHgtJOJzhcw3FyCwJORp1xMxvfYS8iEMo1DZiNbssn7s0I56z9QxVWrZZpeAmYtO+fOytPrS3652SWh4cePL0os9SoHndPZdDok/5mblYqboSRrWH79brGXvQM4xZH/B+VtdGRiWf+dEMkKSzUuIoTYZBjP7ords4cVxpZbi86fT2cetscMZT0myOxtEA3NkcSlRkCOftwqkpmLgBjgfntVmMyKXVTkelyx0R4YxovNYDLaCDWRqmhbADPkgq7LCMA01tMBjU2O/QgyKTbwfogEYPjOWuSm/k04X+kFhsQnDiCdtCFhK8nRPYHHx06nbnOFjowurYn2ZDDspRKUO5WYJaJSbg0825+xWIo31XeI6euCNnvSelnGSUwlMpll4k6+ODEiuzE/lKuENfbJdjaXH3x4RA78g8h8++5uvfdn6kJzgOPX/F7FshXPFLVuTM718Vi9qcB1cAE/00/x//DDN8qlypQrhKEkVgz5bDcLwFGMV75sOO4hPzJsN1ULGJITuFXMGL64y4GclfAZ87VGVZmgjwh5tE6BxCBycrOFMMuGPx1PR+FnmjduRRAE1pJwwXpFUM+Dekyb4/O4jTzmrW+fng4mtE+oIGKo/VjF4yFmr97HbxrqZx3xjxbR4yWwzkn+ZvCnYFq7J7iIYv7tkwNCo9foh7yYXyXeNDm/5AxcvDgorw8xrmTovBD/upU0FvOC50H1Hwu99nfil28BCXDIqJAYQY7JYp65RMY83KyKo4YEEnEZFu+WJKteOcjbCXniYFiTHH4wqMU+Bao7E9GyvoF3R/a0RmAaqK4hDW4mUm1bBiik/B7ZHQR69WTqEc8yE2BuzTCqnhtB53HRRjsCGK9BEuf0Rdbaop92TGYWfLsVg8Cr+GT8N7KatcYBDeDB5dBr7OREd+81VkVhyVgg8mFrSnp1STD5yt8rVMW3GmmNEqmjGdjqFaUEEHg8NxB3cuypxefRPNQ54nkefHD9mnuZr8QWMRmn+sWvfW3tyLr9aafFiWNH96PQ/M/gMd9U0yWr/i2wdn+JyXcDlLrNIzhy3/uc3LHPUYBlalRIekprmjK+GkXHZDOjCe1sEW+VXfyy2+iAFqhKmwnxKJ16pdtswejUDFGTSv+EqbA7pECDCRVOx8ZJF5qzz7GOilJdo019YjBEjoYnpz8cSHmjOtI7CCdLe1RzhKcz6khtOgCQSFHF3I9i8gU/uGuXRAoDS7ChZMYrb8MTsxeW2BSLSckE+IBuXNeezhDoP/I/Q3sHX4JBmOYeWb/8OUE3GzF3YCdR74auXrtuwuJtDofwmZWFNCQx5aXm292Poz0Er2rTq2g8kM+YMHvOz1KClKS1k94mPSgAz+mvpKMqxSZjize0o6bVH2c8W0z+0iOb/ya37rTqkO+XlzBWseuC0JzraFc2lv3fnHeeYt6Bi1k0meRwF9lnKIxZEKTqIeeSEwngMgLUVydjaDcQywWm51QZUtihjkJfS5sKWoq0a7xkTSGyK0ni88s16P32TqY7QGCZVzol3Hn8X7EYCND2dqla9P6ptWFxxCwGyIbwEr9hqN7M9V5PkcPKT+kWMFs64RcQww8SfmnP0SMIJl58AJT3AK090Nx/lfcqCkjjPMv3L27cfG8SVbN6J2REqk7ygtp1YDP3VsaeffvJcJl79xZyMnLTc+lKiQ7yx5KOPGBEVnswg2YwHnhza2oYodziRjdp5OKMjzoXPpIkwzOYlCZuZwwLEJ/fw0+g3gBI0bhX3L3MGtIXnS4TDECiKFSjutezeY2G2MRvtdBPZ6exKqD+XSHvIzH/VjEaPPvdOukvF8/EaW3KGP+67J5sc0ULV3OM+L4JPMZN5L/rX7COdLxs08jUqaTt7ANpD5650wgcG6K97JhXSaZXThzX1Imenudlo1c793U+0jxV/eswtTu/pyOsewXxqkQsffWzIu4IGzpwj9vcOSegVA1fAifDA4smM0FpuC/cz8w19wqXzNiKEid38/9u3CgnNBNBB6sGhsy/LPW3T5DbPDLD9MNIWTX43tMr/TaNI59kAf3nS4khvPYWuhWh4OcXVKHDgvH1uJsp9Q/oWy/wj5oU5+3PP/e7MynbNyZpQ4hONCCdPnIjt6sUXprLksKP6g9QDrwkzdiR8UVh4Iu1CfRYNOxe1/3x7VH3F+e5GIwtb9Chzk1wx7XWGHH4BOSfsACnMarzqNxAkirmcl+h0RosNzDKEeOKY1YCQWluOBWRKQ5y+dvvG58q42RKEkJLuKbUy7FiFaDayVJuVlGCjvq0zpkGEStlxCOQDCQpRwyg03+jUEfkSni/dD+gqckEwG8gmmquBoE24qV0H3s8KQCIcqtmZW5QsVsOiRy2v8CZQGe+vUL/onxxzKSkAlei3cunhDQX24808m5xFkmaz0971FYa5yi/MPsHlpmTSf/8LtyeA050zDzUUn165saYEF8BRcJtN+UvH9WI2jdVPl7aOvp92omFbm6RKrKvrwqB+Hv0oG+l0yP5au+eYSYdCQFzPLwuXAMSkZBoH0JUkDMYrrgPOAsh1DG+K0Cor3RH3sM4uOnzFnJrbMPObzr8YiRDAG3/GYzBltdc+FelxV0+J3ejBM6TDcYYwOvNK153XCJD3SVKSY/8oxTCHHaMTvcUoSvPl5/vSRPT+CKGqdDh+OdwEJ8Hjqfmv8zc36HZKEbrHqqx2JrZ0GzkwTZYGjOMylVkkncstCBTkKY98UCwEw92Zy2QEwLttzJJIBpJQ437DJlyhLXMCbstYAzRqGyLchHmwUt0MuIaydwMBTckZ0hAiIUymAkz7zg+kZpe0veiyClKvPyko2/1WAGIOlrhdx+Blqh1Xbfehy+Six23uK2ceE4INp2PAr9xmmJPtSgFsOIesfUVg6TTlEr8qBy4Tud/txFrPPVKd1Tr59PSrqB8bX3qmVPMvH2D8hnG3cPJ6/D2uK3IKqsbpaotfdbu/kYTKmBbLyjJPXVWhBNrXYdpm6gt3lCx6mhw9xmw+8Y6FXAwHT00M7vYmZmB4jsg5EuU2KszwzlAsBQ9OzqYZ3xJp0pGWe/1hc3lxpwQ8fm+nXcnsn1LHHsuvaDNcvSqWuJs/y1kNvJjvp6AjZ5bKO4QTOfb0wEwrmyTwwo27LkjsKysTU9cw7EhX+vc5TjZ5OnEMkyceRwAEUAGK3gqrKpmVJcG6XJpk3yJA5IDnJ5Y+/EQbuAglcHUqdZYChMc066Hr+8rOjY1+LBiLYL5YeArFrs1eCWAxlyR2WjGJxjGR5tUg6FoIeGu47aaCZKyYl4BDrTzKci2Xsu5d4LqdwVUIgUdFQ9ElFavXGKsewvgl5Jzng4J4YZLs+NGMYbUJnL/KvGzTxaN5a9kYVhXU5fylUAVlIBkgs7jouxvX+nr9/s6Onpt9feOZ3DJ2Uc5yZpZJrNujIclfRvnbXfoWxmRlLW8chJEcz+qq3oIAqV/FX7MRqIX3hWSmMkHTKgMEWut6FaMhGPXpj3R56rWroPd7k2lZWbFXXTnlU67UGf1dYJN/rrk+i2UZEIDiY3Tp7YeHU5efDSFWvwQA+DqXDwAA/LFP8kp8ur39RHQEECcBAIj/4iWeGCC/foFHkHVTGZ0N7JgsyIiZhLB6VciIdvSENVj9eRgdFXOf5HeiPiK2JSq2jRvA+uphiKzrd9eBVP0Xnn62wleGKHB67ARi9QZQovdAmNhGjKrS7YH/h7qf3Q4oaBOo0WEYjk0VxZQPvkakkKH45ZaMrVwLcdGSXldgfGvS8NiBODRm+jMAvEmiuUroQfzFDyKzCS4PjEQ9j1hM2L89mbDYVsF6q5AJ1iEr2ISsYWuyBTuTbdib7MDBZLfz0RL85Hs/O+qsk0aPyD9k9lrcdq+c9qefAlz9h70rblfPgeZaXAU1UEUQVQ3NovZPRJ1S748mN4YfzQUA';

  return Object.assign({ VERSION, pack, unpack, alive, dress, writer, envelope, packChain, unpackChain, tidy, note, facts, lines, entry, added, seen, print15, roman }, D ? { card, poster, ready, print, fold, melted, backdrop, lay, blank, sheet, stand, small, self } : {}, typeof page === 'undefined' ? {} : page);
});

// ---- pit.js
(function (Math) {
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make; // Node: tools/load.js hands both over
  else root.Pit = make(root.Brood, root.Speck);
})(typeof self === 'undefined' ? this : self, function (B, P) {
  'use strict';
  const TAU = Math.PI * 2, { roll, int, clamp, turn, far } = B, { ORGANS } = P;
  const RULES = 5, DT = 1 / 30, HOLE = 58, GAP = 7.4, MOST = 10;

  // ------------------------------------------------------------------- the numbers
  const MASS = [0, 1, 3, 8]; // what a body weighs, for finding someone your size
  const T = {
    flesh: [0, 31, 84, 228], head: 12, bend: 0.92, // bend: force counts a little less the more of it there is
    teeth: 8, rest: 0.55, cool: 0.95, after: 2.2, // seconds until the next bite: always, for the cooldown of the skill just used (its root: twice as long costs half as much again), and after the whole body went off
    through: 0.5, // how much of a skill still gets through a shield
    skill: 1.55, along: 0.8, whole: 1.05, // how hard one skill hits, and how hard everything does
    fits: 0.36, late: 15, fury: 0.13, end: 40, // when you fit into the other's mouth; when the hole starts to close
    venom: 1.15, nerve: 0.105, helper: 6, young: 6, name: 1.12, tumor: 8, shell: 1, heal: 26, hush: 0.22, soft: 1.25, gutAt: 0.4, slip: 0.5,
  };
  // How thick each organ is as meat, and how hard it hits down here compared with up there.
  const MEAT = { claw: 1.15, spit: 1.15, spines: 1, heart: 2, tail: 1.1, brain: 1.7, twin: 1.65, gland: 1.1, sac: 0.8, tentacle: 0.85, bladder: 0.85, lung: 0.9, eye: 0.6, horn: 1.7, shell: 1.45, gut: 2.25, tumor: 1.25, worm: 1.75, skitter: 1.35, knee: 1.62, valve: 1.98, stinger: 1.45, patch: 1.6, fat: 1.7, ear: 1.9, boil: 1.1, liver: 1.92, maw: 1, nerve: 1.2, bristle: 1.1, queen: 1.35, muscle: 1.92, jaw: 1.1, hand: 1.1, wings: 1.3, spleen: 1.65, cheek: 1.2, stem: 1.3, appendix: 1.3, leech: 0.9, clock: 1.3, fever: 1.2, cyst: 1.7 }; // what doesn't hit is thick
  const GAIN = { bladder: 0.3, leech: 0.38, appendix: 0.6, tumor: 0.8, jaw: 0.8, gland: 0.97, claw: 1.3, spit: 1.36, spines: 0.95, lung: 1.12, boil: 1.85, stinger: 1.3, bristle: 1.25, queen: 1.05, sac: 0.4 };
  const reach = { claw: 1, tail: 1, tumor: 1, lung: 1, spines: 1, tentacle: 1, eye: 1, spit: 1 }; // these are supposed to touch something
  // Some of them bite back when they are bitten. Shown while you choose.
  const NASTY = {
    spines: { say: 'Hurts to bite.', bitten: (f, s, x, o) => gash(f, x, front(x), 7 * up(o), 'spines', o) },
    bladder: { say: 'Bursts when it comes off.', torn: (f, s, x, o) => { f.ev.push({ t: 'burst', s: s.n, x: o.x, y: o.y }); for (const q of x.me.spine.slice(0, 3)) gash(f, x, q, 11 * up(o), 'bladder', o); } },
    sac: { say: 'Hatches when it comes off.', torn: (f, s, x, o) => { for (let i = 0; i < 1 + o.size; i++) s.w.pals.push({ x: o.x + i * 4 - 4, y: o.y, t: 0, hue: 44, twist: 20, wait: 0.3 + i * 0.1, a: 0, wob: i, dmg: 2.4 * up(o) }); f.ev.push({ t: 'hatch', s: s.n, x: o.x, y: o.y }); } },
    gland: { say: 'Poisons whoever bites it off.', torn: (f, s, x, o) => { x.venom += 26 * up(o); f.ev.push({ t: 'num', s: s.n, i: 0, say: 'poison', x: o.x, y: o.y, step: 1 }); } },
  };
  // What to say about an organ down here, where that differs from the game.
  const HERE = { gut: 'Heals when it hits something open. Thick', shell: 'Now and then it takes most of a bite. Thick', tumor: 'Weak at first, then terrible', nerve: 'Its weapon answers when it\u2019s bitten', heart: 'Its weapon hits harder and wider', skitter: 'Bites sooner, slips away', horn: 'Three times as hard after a long wait', muscle: 'The longer it walks, the harder', wings: 'Nothing here' };
  // Made for hands, hearts or whole worlds. They fight if you bring them, but nobody deals them out down here.
  const ODD = new Set(['hand', 'wings', 'cheek', 'stem', 'fever', 'cyst', 'maw']);
  // Helpers that stand behind their weapon. The game marks them with `after`; until it does, this list.
  const AFTER = new Set(['twin', 'worm', 'knee', 'ear', 'gut']), after = (o) => !!ORGANS[o.k] && !!(ORGANS[o.k].after || (ORGANS[o.k].plain && AFTER.has(o.k))), armed = (o) => !!ORGANS[o.k] && !ORGANS[o.k].plain && !ORGANS[o.k].quiet && !ORGANS[o.k].after;
  function skills(l) { const out = []; let from = 0; for (let i = 0; i < l.length; i++) { if (!armed(l[i])) continue; let to = i; while (l[to + 1] && after(l[to + 1])) to++; const same = out.find((q) => l[q.i].k === l[i].k); /* the same organ twice is one skill, as in the game: the second swings along */ if (same) same.more.push({ i, from, to }); else out.push({ i, from, to, more: [] }); from = to + 1; i = to; } return out; }
  const does = (k) => HERE[k] || (ORGANS[k] || {}).does || '', nasty = (k) => (NASTY[k] ? NASTY[k].say : '');
  const up = (o) => [0, 1, 2.8, 7.5][o.size];

  // Bodies with a name (organs/8-builds.js). Down here a name also makes the whole body a little thicker.
  const named = (l) => { const have = new Set(l.map((o) => o.k)), me = { spine: l, is: {} }, q = P.skills ? P.skills(me) : []; return Object.values(P.BUILDS || {}).filter((D) => D.parts.every((p) => { try { return typeof p === 'number' ? have.size >= p : Array.isArray(p) ? p.some((k) => have.has(k)) : p.ok(q, me); } catch (e) { return false; } })); };
  const wants = (D) => D.parts.flatMap((p) => (Array.isArray(p) ? p : (p && p.need) || [])).concat(D.with || []); // what a shop should offer to somebody who is after it
  const isNow = (me) => { me.is = {}; for (const D of named(me.spine)) me.is[D.k] = true; };

  // Families (more/families.js). In the game their steps are things you do with your hands, so
  // down here every family has one simple habit of its own instead. i is 1 to 4: three, five,
  // seven or nine of a kind. It stays for the whole fight, whatever gets torn off.
  const KIN = { teeth: 'Its teeth go deeper', limbs: 'It bites sooner', hide: 'It is thicker', slime: 'Whoever bites it is poisoned', blood: 'It drinks with every bite', nerves: 'All at once hits harder', brood: 'It brings its young' };
  const F = { teeth: 0.55, limbs: 0.06, hide: 0.09, slime: 7, blood: 5, nerves: 0.13, brood: 1 };
  const kin = (l) => { const o = {}; if (!P.fam) return o; const c = P.fam.count({ spine: l }).n; for (const k in c) { const v = P.fam.stepOf(c[k]); if (v && KIN[k]) o[k] = (v - 1) / 2; } return o; };
  const kinOf = (l) => { const q = kin(l); return Object.keys(q).sort((a, b) => q[b] - q[a]).map((k) => ({ k, name: P.FAMILIES[k].name, step: q[k] * 2 + 1, say: KIN[k] })); };

  // ------------------------------------------------------------------- the bodies
  // Everybody has one color for good, from the name: in the hole, in a film, and wherever else that body turns up. Gold is only ever you.
  const HUES = [352, 276, 176, 14, 208, 318, 104], hueOf = (by, l) => { const t = by || (l || []).map((o) => o.k).join(); let n = 0; for (let i = 0; i < t.length; i++) n = (n * 31 + t.charCodeAt(i)) % 9973; return HUES[n % HUES.length]; };
  const mass = (l) => l.reduce((n, o) => n + MASS[o.size], 0);
  // Whatever comes in through a link or an old save: known organs, real sizes, ten at most.
  const clean = (l) => (Array.isArray(l) ? l : []).filter((o) => o && typeof o.k === 'string' && Object.prototype.hasOwnProperty.call(ORGANS, o.k) && !ORGANS[o.k].hidden).slice(0, MOST).map((o) => ({ k: o.k, size: clamp(Math.round(+o.size) || 1, 1, 3) }));

  function side(f, q, n) {
    const l = clean(q.organs), a = f.a0 + n * Math.PI, me = { x: Math.cos(a) * f.R * 0.62, y: Math.sin(a) * f.R * 0.62, a: a + f.spin * 1.9, r: 5, vx: 0, vy: 0, kx: 0, ky: 0, mx: 0, my: 0, dead: false, spine: l.map((o) => ({ k: o.k, size: o.size, n: 0, swing: 0, t: 0, wob: roll(f) * TAU })), body: [], slots: Math.max(4, l.length), guard: 0, hearts: 5, most: 6, bite: T.teeth, best: 0, bestAt: [], gap: GAP, inv: 9, cool: 0, charge: 0, held: 0, xp: 0, need: 99, flesh: 0, fury: 0, breath: 3, cd: {}, kit: null, eaten: 0, hits: 0, combo: 0, comboT: 0, long: 0, heads: 0, fast: 0, face: 1, holding: false, dash: null, lunge: false, worn: { left: null, right: null, back: null, head: null, top: null, feet: null }, grown: [], marks: [], ate: [] };
    for (const o of me.spine) { o.id = ++f.ids; o.cap = o.hp = T.flesh[o.size] * (MEAT[o.k] || 1) * f.thick; o.did = 0; o.tries = 0; o.hits = 0; }
    isNow(me); const kn = kin(l); if (kn.hide) for (const o of me.spine) o.cap = o.hp = o.hp * (1 + F.hide * kn.hide); if (named(l).length) for (const o of me.spine) o.cap = o.hp = o.hp * T.name;
    me.body = me.spine.map((o, i) => ({ x: me.x - Math.cos(me.a) * GAP * (i + 1), y: me.y - Math.sin(me.a) * GAP * (i + 1), a: me.a }));
    const w = { rng: (f.seed * 2 + n * 7919 + 11) | 0, t: 0, ids: 0, R: 90, beasts: [], babies: [], runts: [], food: [], loot: [], slime: [], pulses: [], pals: [], shots: [], drops: [], growing: [], trees: [], rocks: [], ev: [], me, hooks: HOOKS, skin: { n: T.gutAt, wake: 1e9 }, sum: { n: 0, t: 0 }, ate: {}, gen: 1, history: [], stocked: true, famOff: true };
    const s = { n, f, w, me, by: q.by || '', hue: q.hue === undefined ? 44 : q.hue, foe: null, shape: null, state: 'circle', at: 0, hunger: 0.35 + roll(f) * 0.2, stun: 0, venom: 0, bites: 0, blocked: 0, slipped: 0, lost: [], all: me.spine.slice(), firing: null, head: T.head, turn: 0, horns: 0, kin: kn };
    w.side = s; for (const o of me.spine) if (o.k === 'shell') me.guard = Math.max(me.guard, 1); // it comes in with its shield up
    for (let i = 0; i < (kn.brood || 0); i++) hatch(f, s, me.body[me.body.length - 1] || me, i); s.start = flesh(s); return s;
  }
  const hatch = (f, s, p, i) => { s.w.pals.push({ x: p.x + i * 5 - 5, y: p.y + 4, t: 0, hue: 44, twist: 20, wait: 0.8 + i * 0.2, a: 0, wob: i, dmg: 5 }); };
  // The other body as this one's giant.
  function shape(s) { return { id: s.n + 1, of: s, g: { plan: 'rival', pace: 0, turn: 0, heads: 1, hue: s.hue, twist: 40, parts: [], gun: {}, segs: 1 }, gen: 1, name: s.by, segs: [], parts: [], ang: 0, hp: 1e9, maxHp: 1e9, wait: 1e9, act: null, rage: true, dazed: 0, awake: true, flash: 0, grown: 1, dying: 0, t: 0, flip: 9, speed: 0, wander: 0, sick: 0, report: { t: 0, behind: 0, close: 0, away: 0, bites: {}, broke: [], hurtBy: {} } }; }
  B.plan('rival', { odds: 0, fixed: true, walk: () => 0, moves: () => [], follow: (b) => {
    const s = b.of; if (!s) return; const me = s.me, l = b.segs; while (l.length < me.body.length + 1) l.push({ x: 0, y: 0, r: 5, a: 0, pop: false, flash: 0 });
    for (let i = 0; i < l.length; i++) { const z = l[i]; if (i > me.body.length) { const e = me.body[me.body.length - 1] || me; z.x = e.x; z.y = e.y; z.r = 0.1; z.pop = true; continue; } /* what is gone stays in the list, popped: somebody may still be holding on to it */ z.pop = false; const q = i ? me.body[i - 1] : me; z.x = q.x; z.y = q.y; z.a = q.a; z.r = i ? 4.6 + (me.spine[i - 1] ? me.spine[i - 1].size * 0.5 : 0) : me.r; }
  } });
  const flesh = (s) => s.me.spine.reduce((n, o) => n + o.hp, s.head), front = (s) => s.me.spine[0], last = (s) => s.me.spine[s.me.spine.length - 1];

  // ------------------------------------------------------------------ getting hurt
  // Every blow any organ lands comes through here, because it is what brood.js calls.
  const HOOKS = {
    sick: P.HOOKS.sick, // shots that carry poison
    dealt(w, b, v, how, x, y) {
      const s = w.side, f = s.f, foe = s.foe; if (f.over) return; if (b.dazed > 0) v *= T.soft / 1.8; /* the game's own bonus for a dazed giant is far too much for something your size */ P.HOOKS.dealt(w, b, v, how); let by = null, k = '';
      if (how === 'shot') { const o = w.shots.find((z) => z.x === x && z.y === y); k = o && o.quill ? 'spines' : 'spit'; by = (o && o.own) || s.all.find((q) => q.k === k) || null; } else if (how === 'limb') { by = s.nurse; k = 'sac'; } else if (how === 'organ') { const o = w.slime.find((z) => z.x === x && z.y === y); if (o) { by = o.own; k = 'bladder'; } } else if (how === 'bite') { by = null; k = 'teeth'; }
      if (!foe.me.spine.length) { foe.head -= 1; return; }
      let o = null; if (how === 'bite') o = last(foe); else { let bd = 1e9; for (let i = 0; i < b.segs.length; i++) { const z = b.segs[i]; if (z.pop) continue; const d = Math.hypot(z.x - x, z.y - y) - z.r; if (d < bd) { bd = d; o = foe.me.spine[Math.max(0, i - 1)]; } } }
      if (how === 'bite' && o && NASTY[o.k] && NASTY[o.k].bitten) NASTY[o.k].bitten(f, foe, s, Object.assign(o, seat(foe, o)));
      o = o || last(foe); if (!o) return; const had = o.hp; gash(f, foe, o, v * (k === 'sac' ? GAIN.sac : 1), k || s.last || '', by); if (!by && how === 'organ') s.pending = (s.pending || 0) + had - o.hp; // whose blow it was turns up a moment later, with its number
    },
  };
  const seat = (s, o) => { const q = s.me.body[s.me.spine.indexOf(o)] || s.me; return { x: q.x, y: q.y }; };
  function gash(f, s, o, v, k, by) { // s loses flesh at organ o
    if (!o || o.hp <= 0 || f.over) return; const d = Math.min(o.hp, Math.pow(Math.max(0, v), T.bend) * f.fury); o.hp -= d; o.ouch = 0.16; if (by) { by.did = (by.did || 0) + d; by.hits = (by.hits || 0) + 1; } s.foe.dealt = (s.foe.dealt || 0) + d;
    if (o.hp > 0.5) return; o.hp = 0; const i = s.me.spine.indexOf(o), q = seat(s, o); if (i < 0) return;
    s.me.spine.splice(i, 1); s.me.body.splice(i, 1); o.lostAt = f.t; o.by = k; o.stood = i === s.me.spine.length; s.lost.push(o); Object.assign(o, q); { const was = Object.keys(s.me.is); isNow(s.me); for (const n of was) if (!s.me.is[n]) f.ev.push({ t: 'unnamed', s: s.n, k: n, name: P.BUILDS[n].name, x: q.x, y: q.y }); } const a = roll(f) * TAU; f.meat.push({ k: o.k, size: o.size, x: q.x, y: q.y, vx: Math.cos(a) * 60, vy: Math.sin(a) * 60, t: 0, s: s.n, spin: a, n: o.n });
    f.ev.push({ t: 'torn', s: s.n, k: o.k, size: o.size, i, of: s.me.spine.length + 1, x: q.x, y: q.y, by: k, end: i === s.me.spine.length }); if (NASTY[o.k] && NASTY[o.k].torn) NASTY[o.k].torn(f, s, s.foe, o);
  }

  // -------------------------------------------------------------------- moving about
  const go = (s, state) => { s.state = state; s.at = 0; };
  function steer(s, x, y, v, rate, dt) { const me = s.me; me.a += clamp(turn(me.a, Math.atan2(y - me.y, x - me.x)), -rate * dt, rate * dt); me.v = v; }
  const tailOf = (s) => s.me.body[s.me.body.length - 1] || s.me;
  function move(f, s, dt) {
    const me = s.me, foe = s.foe, q = foe.me, end = tailOf(foe), quick = me.quick > 0 ? 1.35 : 1; s.at += dt; let v = 0;
    const held = foe.state === 'latch';
    if (s.state === 'circle') { // round and round, each after the other's tail
      const th = Math.atan2(me.y, me.x), gap = ((((Math.atan2(q.y, q.x) - th) * f.spin) % TAU) + TAU) % TAU, rr = f.R * (0.56 + 0.09 * Math.sin(f.t * 1.3 + s.n * 2.1)), to = th + f.spin * 0.75;
      v = 47 * quick * (1 + 0.45 * clamp((gap - Math.PI) / Math.PI, -1, 1)) * (held ? 0.45 : 1) * (s.stun > 0 ? 0.15 : 1); steer(s, Math.cos(to) * rr, Math.sin(to) * rr, v, 5.2, dt); me.wig = held ? Math.sin(f.t * 31) * 1.1 : Math.sin(f.t * 8 + s.n * 1.7) * 0.38;
    } else if (s.state === 'stalk') { const d = far(me, end); v = 128 * quick; me.wig = Math.sin(f.t * 15) * 0.25; steer(s, end.x, end.y, v, 10, dt); if (d < 24 || s.at > 0.36) go(s, 'wind'); }
    else if (s.state === 'wind') { const big = s.gulp ? 0.62 : s.turn >= skills(me.spine).length ? 0.34 : 0.17; me.a += clamp(turn(me.a, Math.atan2(end.y - me.y, end.x - me.x)), -12 * dt, 12 * dt); v = -16; me.wig = 0; me.charge = Math.min(1, s.at / big); if (s.at >= big) { go(s, 'lunge'); f.ev.push({ t: 'lunge', s: s.n, x: me.x, y: me.y, a: me.a, big: !!s.gulp }); } }
    else if (s.state === 'lunge') { const d = far(me, end); me.a = Math.atan2(end.y - me.y, end.x - me.x); v = Math.min(270, (d - 4) / dt); if (d < me.r + 6 || s.at > 0.45) bite(f, s); }
    else if (s.state === 'latch') { const o = s.grab && foe.me.body.includes(s.grab) ? s.grab : end, a = Math.atan2(o.y - me.y, o.x - me.x), d = me.r + 3; me.a = a; me.x += (o.x - Math.cos(a) * d - me.x) * 0.6; me.y += (o.y - Math.sin(a) * d - me.y) * 0.6; me.charge = 0.35 + 0.35 * Math.abs(Math.sin(s.at * 24)); if (s.at > s.hold && !s.w.pulses.length && (!(s.w.soon || []).length || s.at > 1.2)) letgo(f, s, 150); } // a beam that is still winding up goes off with the teeth in
    else if (s.state === 'recoil') { me.charge = 0; v = 30; if (s.at > 0.3) go(s, 'circle'); }
    else if (s.state === 'feast') { me.charge = 0.55 + 0.45 * Math.abs(Math.sin(s.at * 13)); }
    else if (s.state === 'proud') { me.charge = 0; const a = Math.atan2(-me.y, -me.x); me.a += clamp(turn(me.a, a), -2 * dt, 2 * dt); v = Math.hypot(me.x, me.y) > 14 ? 26 : 5; me.wig = Math.sin(f.t * 5) * 0.4; }
    if (s.state !== 'latch' && s.state !== 'eaten') { const a = me.a + (me.wig || 0); me.vx = Math.cos(a) * v; me.vy = Math.sin(a) * v; me.x += (me.vx + me.kx) * dt; me.y += (me.vy + me.ky) * dt; }
    const k = Math.exp(-dt * 8); me.kx *= k; me.ky *= k; const e = Math.hypot(me.x, me.y), lim = f.R - me.r + 1; if (e > lim) { me.x *= lim / e; me.y *= lim / e; }
    if (s.state === 'eaten') return; let l = me; for (const z of me.body) { const d = Math.hypot(l.x - z.x, l.y - z.y), a = Math.atan2(l.y - z.y, l.x - z.x); if (d > GAP) { z.x = l.x - Math.cos(a) * GAP; z.y = l.y - Math.sin(a) * GAP; } z.a = a; const m = Math.hypot(z.x, z.y), lim2 = f.R - 3; if (m > lim2) { z.x *= lim2 / m; z.y *= lim2 / m; } l = z; }
  }
  const letgo = (f, s, v) => { const me = s.me, a = me.a + Math.PI + f.spin * 0.7; me.kx = Math.cos(a) * v; me.ky = Math.sin(a) * v; me.charge = 0; s.grab = null; go(s, 'recoil'); f.floor = null; if (roll(f) < 0.3) f.spin *= -1; };

  // Teeth in. Everything after this line is the game's own chain.
  function bite(f, s) {
    const me = s.me, foe = s.foe, x = me.x + Math.cos(me.a) * 5, y = me.y + Math.sin(me.a) * 5; s.bites++;
    const ow = (blocked) => { for (const g of (P.tool || {}).struck || []) g(foe.w, me, 'bite', s.shape, blocked); for (const p of foe.w.pulses) if (p.what === 'hurt' && !p.tame) { p.tame = true; p.share *= T.nerve; } }; // up there a nerve answers one blow in ten seconds, down here ten // nerves and bristles want to know
    const par = foe.me.parry, parried = !!(par && par.until > foe.w.t && par.f(foe.w, me, 'bite', s.shape)), held = parried || foe.me.guard > 0; if (held) { if (!parried) foe.me.guard--; s.blocked++; ow(true); f.ev.push({ t: 'shield', s: foe.n, x, y, left: foe.me.guard }); if (s.gulp) { s.gulp = false; letgo(f, s, 230); return; } }
    if (foe.me.quick > 0 && roll(f) < T.slip) { s.slipped++; f.ev.push({ t: 'slip', s: foe.n, x, y }); s.gulp = false; letgo(f, s, -120); return; }
    if (s.gulp) { swallow(f, s); return; }
    go(s, 'latch'); s.hold = 0.3; s.grab = tailOf(foe); const b = foe.shape; follow(b); B.strike(s.w, b, { seg: foe.me.body.length }, held ? 1 : T.teeth * (1 + F.teeth * (s.kin.teeth || 0)), 'bite', x, y); if (f.over) return; if (foe.kin.slime) s.venom += F.slime * foe.kin.slime;
    if (s.kin.blood) { const o = me.spine.slice().sort((p, q) => q.cap - q.hp - (p.cap - p.hp))[0]; if (o && o.hp < o.cap) o.hp = Math.min(o.cap, o.hp + F.blood * s.kin.blood); } if (s.kin.brood && s.turn >= skills(me.spine).length) hatch(f, s, me, 1);
    if (!held) ow(false); const thru = held ? T.through : 1, l = skills(me.spine), whole = s.turn >= l.length, q = l[s.turn], part = whole ? me.spine : [q].concat(q.more).flatMap((m) => me.spine.slice(m.from, m.to + 1)); s.pause = whole ? T.rest + T.after : pause(me.spine, q); s.turn = whole ? 0 : s.turn + 1; for (const o of part) o.turns = (o.turns || 0) + 1; me.bitAt = s.w.t; if (part.some((o) => o.k === 'horn') && s.horns++ % 2 === 0) me.bitAt = -9;
    if (whole) { P.pulse(s.w, { x, y, b, what: 'burst', share: T.whole * thru * (1 + F.nerves * (s.kin.nerves || 0)), total: T.teeth }); f.ev.push({ t: 'whole', s: s.n, x, y }); } else { P.pulse(s.w, { x, y, b, what: 'skill', i: q.from - 1, from: q.from, to: q.to, share: T.skill * thru, total: T.teeth }); q.more.forEach((m, j) => P.pulse(s.w, { x, y, b, what: 'skill', along: true, t: 0.13 * (j + 1), i: m.from - 1, from: m.from, to: m.to, share: T.skill * T.along * thru, total: T.teeth })); f.ev.push({ t: 'skill', s: s.n, x, y, from: q.from, to: q.to, k: me.spine[q.i].k, size: me.spine[q.i].size, n: 1 + q.more.length }); }
  }
  // What the next bite of this body will set off: { from, to, whole }.
  const coming = (s) => { const l = skills(s.me.spine); return s.turn >= l.length ? { from: 0, to: s.me.spine.length - 1, more: [], whole: true } : { from: l[s.turn].from, to: l[s.turn].to, more: l[s.turn].more, whole: false }; };
  const follow = (b) => B.PLANS.rival.follow(b);

  // ------------------------------------------------------------ one eats the other
  const best = (s) => s.all.slice().sort((a, b) => (b.did || 0) - (a.did || 0) || b.size - a.size || a.id - b.id)[0] || null;
  function swallow(f, s) {
    const x = s.foe, prize = best(x); f.over = { win: s.n, t: f.t, prize: prize ? { k: prize.k, size: prize.size } : null, left: s.me.spine.length, of: s.all.length, went: x.me.spine.length }; f.floor = s; go(s, 'feast'); go(x, 'eaten'); s.gulp = false; s.w.pulses = []; x.w.pulses = []; s.w.shots = []; x.w.shots = []; f.next = 0.1; f.ev.push({ t: 'gulp', s: s.n, x: x.me.x, y: x.me.y, n: x.me.spine.length });
  }
  function dine(f, dt) { // in it goes, tail first, and something of it comes out again at the other end
    const o = f.over, s = f.sides[o.win], x = s.foe, me = s.me; o.at = (o.at || 0) + dt; const mx = me.x + Math.cos(me.a) * 6, my = me.y + Math.sin(me.a) * 6;
    if (!o.done) {
      const l = [x.me].concat(x.me.body); let to = { x: mx, y: my }; for (let i = l.length - 1; i >= 0; i--) { const q = l[i], d = Math.hypot(to.x - q.x, to.y - q.y), a = Math.atan2(to.y - q.y, to.x - q.x), gap = i === l.length - 1 ? 0 : GAP; if (d > gap) { const v = Math.min(d - gap, 190 * dt); q.x += Math.cos(a) * v; q.y += Math.sin(a) * v; } q.a = i ? a + Math.PI : a + Math.PI; to = q; }
      if (o.at > f.next) { f.next = o.at + 0.13; const n = l.length - 1; if (n > 0) { const g = x.me.spine.pop(); x.me.body.pop(); o.ate = (o.ate || 0) + 1; f.ev.push({ t: 'slurp', s: s.n, k: g.k, size: g.size, x: mx, y: my, step: o.ate }); } else { o.done = o.at; x.gone = true; o.ate = (o.ate || 0) + 1; f.ev.push({ t: 'slurp', s: s.n, k: '', size: 2, x: mx, y: my, step: o.ate, whole: true }); go(s, 'proud'); } }
    } else if (!o.grew && o.at > o.done + 0.16 * (me.spine.length + 1) + 0.25) {
      o.grew = o.at; if (o.prize) { const e = tailOf(s); me.spine.push({ id: ++f.ids, k: o.prize.k, size: o.prize.size, n: 0, swing: 0.3, t: 0, wob: 0, hp: 1, cap: 1, did: 0, fresh: true }); me.body.push({ x: e.x, y: e.y, a: e.a || 0 }); f.ev.push({ t: 'grew', s: s.n, k: o.prize.k, size: o.prize.size, x: e.x, y: e.y }); }
    } else if (o.grew && o.at > o.grew + 1.6) f.done = true;
  }

  // ------------------------------------------------------------------------ one step
  function fight(a, b, seed, o = {}) { // o.short: less meat, so it is over in about twelve seconds
    const f = { seed: seed | 0, rng: (seed | 0) * 31 + 17, ids: 0, t: 0, R: HOLE, ev: [], meat: [], floor: null, over: null, done: false, fury: 1, sides: [], thick: o.short ? 0.6 : 1, late: o.short ? 9 : T.late }; f.a0 = roll(f) * TAU; f.spin = roll(f) < 0.5 ? 1 : -1; f.first = roll(f) < 0.5 ? 0 : 1;
    f.sides = [side(f, a, 0), side(f, b, 1)]; for (const s of f.sides) { s.foe = f.sides[1 - s.n]; s.shape = shape(s); } for (const s of f.sides) { s.w.beasts = [s.foe.shape]; follow(s.shape); } return f;
  }
  const COOL = P.COOL || {}, slowed = (l) => l.reduce((n, o) => n * ((ORGANS[o.k] || {}).slow || 1), 1), pause = (l, q) => T.rest + T.cool * Math.sqrt(((ORGANS[l[q.i].k] || {}).cool || COOL[l[q.i].k] || 3) * (1 + 0.12 * (q.to - q.from)) * slowed(l.slice(q.from, q.to + 1))); // the game's cooldown of that skill, helpers included
  const every = (s) => (s.pause || T.rest + 1.1) * (1 - F.limbs * (s.kin.limbs || 0));
  function step(f) {
    const dt = DT; f.t += dt; f.ev.length = 0; for (const q of f.meat) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; const k = Math.exp(-dt * 5), e = Math.hypot(q.x, q.y); q.vx *= k; q.vy *= k; if (e > f.R - 6) { q.x *= (f.R - 6) / e; q.y *= (f.R - 6) / e; } }
    if (f.over) { for (const s of f.sides) if (!s.gone) { move(f, s, dt); for (const o of s.me.spine) o.swing = Math.max(0, (o.swing || 0) - dt); } dine(f, dt); return f; }
    f.fury = 1 + Math.max(0, f.t - f.late) * T.fury; f.R = HOLE - clamp((f.t - f.late) * 0.9, 0, 16);
    for (const s of f.sides) { if (s.stun > 0) s.stun -= dt; else s.hunger += (dt / every(s)) * (s.me.quick > 0 ? 2.2 : 1); }
    if (!f.floor) { const l = f.sides.filter((s) => s.hunger >= 1 && s.state === 'circle' && !(s.stun > 0)).sort((x, y) => y.hunger - x.hunger || (x.n === f.first ? -1 : 1)), s = l[0]; if (s) { f.floor = s; s.hunger = 0; s.gulp = flesh(s.foe) <= flesh(s) * T.fits || !s.foe.me.spine.length; go(s, 'stalk'); if (s.gulp) f.ev.push({ t: 'fits', s: s.n, x: s.me.x, y: s.me.y }); } }
    for (const s of f.sides) move(f, s, dt); if (f.over) return f;
    const keep = B.tickers.splice(0); B.tickers.push(...keep.filter((t) => t.lab)); // what organs need to go on ticking; limbs from other files have no business down here
    for (const s of f.sides) if (!f.over) chain(f, s, dt); B.tickers.splice(0); B.tickers.push(...keep);
    for (const s of f.sides) { // poison eats from the front
      if (s.venom > 0.05 && !f.over) { const v = s.venom * 0.3 * dt, o = front(s); /* the game drains the pool by as much */ if (o) { const d = Math.min(o.hp, v * f.fury); if (d >= o.hp) gash(f, s, o, 1e6, 'gland', s.foe.toxic); else { o.hp -= d; s.foe.dealt = (s.foe.dealt || 0) + d; if (s.foe.toxic) s.foe.toxic.did = (s.foe.toxic.did || 0) + d; } } }
      for (const o of s.me.spine) o.ouch = Math.max(0, (o.ouch || 0) - dt);
    }
    if (f.t > T.end && !f.over) { const [x, y] = f.sides, s = flesh(x) > flesh(y) || (flesh(x) === flesh(y) && f.first === 0) ? x : y; swallow(f, s); } // nobody waits forever
    return f;
  }
  // One body's organs, for one step. This is where the game's own rules run.
  function chain(f, s, dt) {
    const w = s.w, foe = s.foe, b = foe.shape, me = s.me, busy = foe.state === 'circle' && foe.hunger > 0.45; if (busy && !(b.hushed > w.t)) b.act = { stage: 'wind', t: -1e9, wind: 1, rest: 1, def: {}, zone: { shape: 'none' } }; else b.act = null; // about to bite: that is what a lung can stop
    me.hearts = clamp(Math.ceil((5 * flesh(s)) / s.start), 1, 5); for (const n in me.is) if (n === 'nest' && P.BUILDS[n].step) P.BUILDS[n].step(w, dt * 0.18, (s.nest = s.nest || { t: 1.5 })); b.gape = foe.hunger < 0.4 ? 0.2 : 0; /* it has just bitten: that is when it is open */ const act = b.act, hearts = me.hearts, fired = [], push = w.ev.push; w.ev.push = function (...l) { for (const e of l) if (e.t === 'num' && e.v && s.pending) { const o = me.spine[e.i]; if (o) { o.did = (o.did || 0) + s.pending; o.hits = (o.hits || 0) + 1; s.last = o.k; } s.pending = 0; } else if (e.t === 'fire') { const o = me.spine[e.i]; if (o) { o.tries++; fired.push(o); for (const p of w.pulses) if (p.i === e.i) { const g = GAIN[AFTER.has(o.k) && p.last ? p.last.k : o.k] || 1; p.share *= g / (p.gain || 1); p.gain = g; } /* what the pit thinks of this organ goes into its pulse, before it does anything */ if (o.k === 'tumor') o.n += T.tumor; if (o.k === 'shell') o.c = w.pulses.some((p) => p.what === 'hurt') ? (o.c || 0) - 1 : (o.c || 0) + T.shell; /* only your own bites count for a shield */ if (o.k === 'gland') s.toxic = o; if (o.k === 'sac') s.nurse = o; } } return push.apply(w.ev, l); };
    b.sick = foe.venom / T.venom; const at = [me.x, me.y, me.a, me.vx, me.vy, me.kx, me.ky, me.charge], seats = me.body.map((q) => [q, q.x, q.y, q.a]); me.charge = 0; me.kx = me.ky = 0; me.mx = me.my = 0; me.inv = 9; me.dash = null; me.fury = 0;
    P.step(w, dt); const px = me.kx, py = me.ky; [me.x, me.y, me.a, me.vx, me.vy, me.kx, me.ky, me.charge] = at; for (const [q, x, y, a] of seats) { q.x = x; q.y = y; q.a = a; } if (s.state === 'circle' || s.state === 'recoil') { me.kx += px * 0.3; me.ky += py * 0.3; } /* a skill may throw you a little */ delete w.ev.push; for (const o of me.spine) if (!(o.hp >= 0)) { o.id = o.id || ++f.ids; o.cap = o.hp = T.flesh[o.size] * (MEAT[o.k] || 1) * f.thick; o.did = o.tries = o.hits = 0; if (!s.all.includes(o)) s.all.push(o); } /* some organs turn into something else */ const by = fired[fired.length - 1];
    if (by) { for (const o of w.shots) if (!o.own) o.own = by; for (const o of w.slime) if (!o.own) o.own = by; } if (w.pals.length > T.young) w.pals.splice(0, w.pals.length - T.young); /* a nest has room for so many */ for (const q of w.pals) if (q.dmg > T.helper) q.dmg = T.helper + (q.dmg - T.helper) * 0.2;
    if (act && !b.act) { foe.hunger = Math.max(0, foe.hunger - T.hush); foe.stun = Math.max(foe.stun, Math.min(0.9, b.dazed)); }
    foe.venom = b.sick * T.venom; b.hp = 1e9;
    if (me.hearts > hearts) { const o = me.spine.slice().sort((x, y) => y.cap - y.hp - (x.cap - x.hp))[0], g = fired.find((z) => z.k === 'gut'); if (o) o.hp = Math.min(o.cap, o.hp + T.heal * up(g || { size: 1 })); }
    for (const e of w.ev.slice()) { e.s = s.n; f.ev.push(e); if (e.t === 'sweep' || e.t === 'shout' || e.t === 'quills' || e.t === 'throb') { const r = (e.r || 14) + 3, l = foe.w; l.shots = l.shots.filter((o) => Math.hypot(o.x - e.x, o.y - e.y) > r); l.pals = l.pals.filter((o) => { const on = Math.hypot(o.x - e.x, o.y - e.y) > r; if (!on) f.ev.push({ t: 'poof', s: foe.n, x: o.x, y: o.y }); return on; }); } } // what sweeps the floor sweeps helpers and shots too
    w.ev.length = 0;
  }

  // The whole fight at once, without looking.
  function result(a, b, seed, whole, how) {
    const f = fight(a, b, seed, how); let n = 0; while (!f.over && n++ < 3000) step(f); if (whole) while (!f.done && n++ < 3000) step(f);
    const o = f.over || { win: 0, t: f.t }, s = f.sides[o.win]; return { win: o.win, t: o.t, prize: o.prize, left: o.left, of: o.of, flesh: flesh(s) / s.start, margin: flesh(s) / s.start - flesh(s.foe) / s.foe.start, f };
  }
  const swapped = (l, i, j) => { const o = l.slice(); [o[i], o[j]] = [o[j], o[i]]; return o; };
  // Every single swap, tried out. `me` says which of the two may change something.
  function* swaps(a, b, seed, me, how) { const mine = me ? b : a, l = clean(mine.organs); for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { if (l[i].k === l[j].k && l[i].size === l[j].size) continue; const q = Object.assign({}, mine, { organs: swapped(l, i, j) }); yield { i, j, win: result(me ? a : q, me ? q : b, seed, false, how).win === me }; } }

  return { B, P, HUES, hueOf, named, wants, kin, kinOf, KIN, F, skills, coming, ODD, RULES, T, MEAT, GAIN, NASTY, reach, MASS, HOLE, DT, MOST, GAP, fight, step, result, swaps, swapped, clean, mass, flesh, best, does, nasty, up };
});

}).call(self, self.DMath.mixed(self.Math));

// ---- link.js
(function (Math) {
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make;
  else root.PitLink = make(root.Pit, root.Album, root.Speck, root.Brood);
})(typeof self === 'undefined' ? this : self, function (Pit, Album, P, B) {
  'use strict';
  const TAG = '3', { roll, int, clamp } = B, { ORGANS } = P;
  const IDS = ['claw', 'spit', 'spines', 'tail', 'tentacle', 'bladder', 'sac', 'lung', 'eye', 'skitter', 'shell', 'horn', 'jaw', 'hand', 'wings', 'heart', 'brain', 'twin', 'gland', 'gut', 'tumor', 'worm']; // only ever add to the end
  const HEAVIEST = 48; // six picks can be made this heavy and no heavier, so nobody has to fight more
  const has = (k) => Object.prototype.hasOwnProperty.call(ORGANS, k) && !ORGANS[k].hidden;

  // Too big for the hole? What is too much stays up there, from the end.
  function fit(l) { const o = Pit.clean(l); let cut = 0; while (Pit.mass(o) > HEAVIEST) { const q = o[o.length - 1 - (cut % o.length)]; if (q.size > 1) q.size--; cut++; if (cut > 60) o.pop(); } return { organs: o, cut }; }

  // q: { by, organs, ate, of, wins, losses, round, seed, tries, last: { a, b, seed, win } }
  function pack(q) {
    const w = Album.writer(TAG), row = (l) => { l = Pit.clean(l); w.put(l.length, 11); for (const o of l) { w.kind(o.k, IDS); w.put(o.size - 1, 3); } };
    w.put(Pit.RULES, 64); w.text(q.by); w.text(q.of); row(q.organs); w.put(q.ate || 0, 1000); w.put(q.wins || 0, 100); w.put(q.losses || 0, 100); w.put(q.round || 1, 100); w.put(q.seed >>> 0, Math.pow(2, 31)); w.put(q.tries || 0, 100);
    w.put(q.last ? 1 : 0, 2); if (q.last) { row(q.last.a); row(q.last.b); w.put(q.last.seed >>> 0, Math.pow(2, 31)); w.put(q.last.win, 2); }
    w.put(q.world || 0, 100); w.put(q.place || 0, 9); w.put(Math.min(q.best || 0, 1e12), 1e12 + 1); return w.done(); // how far it got. New things only ever at the end: a code without them reads as zeros
  }
  const SORRY = { none: '', broken: 'That link is damaged. Whatever was in it didn\u2019t survive.', newer: 'That body comes from a newer pit. Reload the page.', other: 'That link holds something else.', empty: 'Nothing in that body is known down here.' };
  // Opens anything and never throws. Whatever comes out has been cut down to what the game could have made.
  function unpack(raw) {
    const fail = (why) => ({ ok: false, why, say: SORRY[why] || SORRY.broken });
    try {
      const env = Album.envelope(raw, TAG, 14); if (!env.ok) return fail(env.why); const r = env.read, known = {}; for (const k of Object.keys(ORGANS)) if (has(k)) known[k] = 1; let lost = 0;
      const row = () => { const l = []; for (let n = r.take(11); n > 0; n--) { const k = r.kind(IDS, known), size = r.take(3) + 1; if (k) l.push({ k, size }); else lost++; } return l; };
      const rules = r.take(64), by = r.text(), of = r.text(), f = fit(row()), out = { ok: true, rules, old: rules !== Pit.RULES, by, of, organs: f.organs, cut: f.cut, ate: r.take(1000), wins: r.take(100), losses: r.take(100), round: Math.max(1, r.take(100)), seed: r.take(Math.pow(2, 31)), tries: r.take(100), last: null };
      const mine = lost; if (r.take(2)) { const a = fit(row()).organs, b = fit(row()).organs, seed = r.take(Math.pow(2, 31)), win = r.take(2); if (a.length && b.length) out.last = { a, b, seed, win }; } out.lost = mine; out.world = r.take(100); out.place = r.take(9); out.best = r.take(1e12 + 1);
      if (!out.organs.length) return fail('empty'); if (out.last) { const z = Pit.result({ organs: out.last.a }, { organs: out.last.b }, out.last.seed); if (z.win !== out.last.win) out.last = null; } // it says who won, and we look for ourselves
      Pit.result(out, { organs: [{ k: 'claw', size: 1 }] }, 1); return out;
    } catch (e) { return fail('broken'); }
  }
  // A body straight from the game's own card, 39 letters.
  function fromChain(raw) { try { const q = Album.unpackChain(raw, ORGANS); if (!q.ok) return null; const f = fit(q.organs); return f.organs.length ? { by: q.by, organs: f.organs, best: q.best, world: q.world, cut: f.cut } : null; } catch (e) { return null; } }

  // ------------------------------------------------------------------------ six picks
  const keys = () => Object.keys(ORGANS).filter((k) => has(k) && !Pit.ODD.has(k)), DEAL = 9; // a draft deals from nine kinds, so that three alike can happen
  function draft(seed, weight = 6, picks = 6) { // the same seed deals the same cards to everybody
    const o = { rng: (seed | 0) * 13 + 7 }, pool = keys(), kinds = [], goal = Object.values(P.BUILDS || {}).filter((D) => D.parts.every((p) => { const l = Array.isArray(p) ? p : p.need || []; return l.length && l.some((k) => pool.includes(k)); })); // everything one name needs is always among them, so there is something to chase
    let aim = null; if (goal.length) { aim = goal[int(o, goal.length)]; for (const k of Pit.wants(aim)) if (kinds.length < 6 && pool.includes(k)) { kinds.push(k); pool.splice(pool.indexOf(k), 1); } } while (kinds.length < DEAL && pool.length) kinds.push(pool.splice(int(o, pool.length), 1)[0]);
    const deals = []; let left = clamp(weight, picks, HEAVIEST); for (let i = 0; i < picks; i++) { const each = left / (picks - i), size = each >= 5.4 ? 3 : each >= 1.99 ? 2 : 1, l = kinds.slice(), three = []; while (three.length < 3) three.push({ k: l.splice(int(o, l.length), 1)[0], size }); left -= Pit.MASS[size]; deals.push(three); } deals.goal = aim ? { name: aim.name, tip: aim.tip || '' } : null; return deals;
  }
  // What a body is called, and what one more organ would make of it.
  const title = (l) => (Pit.named(l)[0] || {}).name || '', makes = (l, k) => { const had = new Set(Pit.named(l).map((D) => D.k)); return Pit.named(l.concat({ k, size: 1 })).find((D) => !had.has(D.k)) || null; };
  // Eating something down here is the game's own `grow`: three alike fuse, and a full body loses its last one.
  function eat(organs, o, slots = Pit.MOST) {
    const w = { rng: 1, ids: 0, ev: [], loot: [], me: { x: 0, y: 0, spine: organs.map((q) => Object.assign({}, q)), body: [], slots } }; for (let i = 0; i < organs.length; i++) w.me.body.push({ x: 0, y: 0, a: 0 }); P.grow(w, o.k, o.size);
    return { organs: w.me.spine.map((q) => ({ k: q.k, size: q.size })), fused: w.ev.filter((e) => e.t === 'fuse').map((e) => ({ k: e.k, size: e.size })).pop() || null, off: w.ev.filter((e) => e.t === 'spat').map((e) => e.k)[0] || '' };
  }

  // ------------------------------------------------------------------------ the climb
  const DAY = 86400000, week = (now = Date.now()) => Math.floor((now / DAY + 3) / 7), ends = (n) => ((n + 1) * 7 - 3) * DAY; // Monday, midnight, everywhere the same
  const HEADS = ['Vex', 'Mor', 'Quib', 'Skri', 'Glo', 'Thra', 'Pli', 'Zun', 'Kra', 'Obb', 'Yel', 'Fen', 'Dro', 'Wis', 'Chi', 'Gnu', 'Bral', 'Hork'], TAILS = ['gor', 'dle', 'tch', 'mote', 'zaz', 'pod', 'nax', 'gob', 'wug', 'lash', 'mir', 'tusk', 'bix', 'fang', 'mund', 'thrax'];
  // Sixteen of them, lightest at the bottom. `dead` is a list of bodies that really died: { organs, best, world, from }.
  function ledges(dead, n, champion) {
    const o = { rng: n * 7919 + 3 }, l = dead.map((q) => Object.assign({}, q, fit(q.organs))).filter((q) => q.organs.length >= 4).map((q) => Object.assign(q, { weight: Pit.mass(q.organs) })), out = [], names = new Set();
    for (let i = 0; i < 16; i++) { const want = 5 + i * 1.05 + (i * i) / 14, near = l.filter((q) => !q.used).sort((a, b) => Math.abs(a.weight - want) - Math.abs(b.weight - want)).slice(0, 5), q = near[int(o, near.length)]; q.used = true; let by; do by = HEADS[int(o, HEADS.length)] + TAILS[int(o, TAILS.length)]; while (names.has(by)); names.add(by); out.push({ by, organs: q.organs, weight: q.weight, best: q.best, world: q.world, from: q.from, seed: int(o, 1e9) }); }
    out.sort((a, b) => a.weight - b.weight); if (champion && champion.organs && fit(champion.organs).organs.length) out[15] = Object.assign({ seed: int(o, 1e9), from: 'you' }, champion, fit(champion.organs)); return out;
  }
  // What you may take from the one you ate: its best organ and two more.
  function spoils(r, seed) { const o = { rng: seed | 0 }, x = r.f.sides[1 - r.win], l = x.all.map((q) => ({ k: q.k, size: q.size, did: q.did || 0 })), first = r.prize || l[0], out = [{ k: first.k, size: first.size, best: true }], rest = l.slice(); while (out.length < 3 && rest.length) { const q = rest.splice(int(o, rest.length), 1)[0]; if (!out.some((z) => z.k === q.k)) out.push({ k: q.k, size: q.size }); } return out; }

  // ------------------------------------------------------------------ what there is to say
  const NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'], num = (n) => NUM[n] || String(n), own = (s) => (/s$/i.test(s) ? `${s}\u2019` : `${s}\u2019s`), low = (k) => (ORGANS[k] ? ORGANS[k].name.toLowerCase() : k), a = (k) => (/s$/.test(low(k)) ? low(k) : `${/^[aeiou]/.test(low(k)) ? 'an' : 'a'} ${low(k)}`);
  // Lines about one fight, all of them true. r: from Pit.result, me: which side is talking.
  function remarks(r, me) {
    const f = r.f, s = f.sides[me], x = f.sides[1 - me], won = r.win === me, l = [], idle = s.all.filter((o) => o.tries > 2 && !o.did && Pit.reach[o.k]), idle2 = x.all.filter((o) => o.tries > 2 && !o.did && Pit.reach[o.k]), early = s.lost.filter((o) => o.lostAt < r.t * 0.35), top = s.all.slice().sort((p, q) => q.did - p.did)[0], top2 = x.all.slice().sort((p, q) => q.did - p.did)[0];
    if (won) { if (r.left === r.of) l.push('Didn\u2019t lose a single organ.'); if (r.t < 12) l.push(`It took ${Math.round(r.t)} seconds.`); if (r.flesh < 0.2) l.push('One more bite and it would have been me.'); if (idle2.length) l.push(`Your ${low(idle2[0].k)} never reached me.`); if (top && top.did > 40) l.push(`My ${low(top.k)} did most of it.`); if (r.prize) l.push(`I have your ${low(r.prize.k)} now.`); }
    else { if (idle.length) l.push(`Your ${low(idle[0].k)} never reached it. Too far back.`); if (early.length) l.push(`You lost your ${low(early[0].k)} after ${Math.max(1, Math.round(early[0].lostAt))} seconds.`); if (x.blocked > 1) l.push(`It bit your shield ${num(x.blocked)} times. Still.`); if (r.flesh < 0.25) l.push('One more bite and you had it.'); if (s.blocked > 1) l.push(`Its shell ate ${num(s.blocked)} of your bites.`); if (top2 && top2.did > 40) l.push(`Its ${low(top2.k)} did most of it.`); }
    return l;
  }
  // Why it ended the way it did, for the one who watched: the one thing that mattered most, and what to learn from it. Always true.
  function why(r, me) {
    const f = r.f, s = f.sides[me], x = f.sides[1 - me], won = r.win === me, big = (o) => ['', '', 'big ', 'huge '][o.size] + low(o.k), sum = (q) => q.all.reduce((n, o) => n + (o.did || 0), 0), first = (q) => q.all.slice().sort((a1, b1) => (b1.did || 0) - (a1.did || 0))[0], w = won ? s : x, top = first(w), share = top ? (top.did || 0) / Math.max(1, sum(w)) : 0;
    const team = (() => { if (!top) return null; const q = Pit.skills(w.all).flatMap((z) => [z].concat(z.more)).find((z) => w.all[z.i] === top); if (!q || q.to === q.from) return null; return w.all.slice(q.from, q.to + 1).filter((o) => o !== top).sort((a1, b1) => b1.size - a1.size)[0]; })(); // who stood in front of it
    if (won) {
      if (r.left === r.of) return 'You didn\u2019t lose a single organ.'; if (r.flesh < 0.2) return 'One more bite and it would have been you.';
      if (share > 0.42 && team) return `Your ${big(top)} did it, with your ${big(team)} beside it.`; if (share > 0.42) return `Your ${big(top)} did most of it.`; return top && top.did ? `Your ${big(top)} hit hardest, and the rest helped.` : 'It was over before it began.';
    }
    const mine = s.all.filter((o) => ORGANS[o.k] && !ORGANS[o.k].plain).sort((a1, b1) => b1.size - a1.size || (b1.did || 0) - (a1.did || 0)), key = mine[0], early = s.lost.find((o) => o === key && o.lostAt < r.t * 0.55), idle = s.all.find((o) => o.tries > 1 && !o.did && Pit.reach[o.k]);
    if (r.flesh < 0.2) return 'One more bite and you had it.'; if (early && early.by === 'teeth' && early.stood) return `Your ${big(early)} stood last. Teeth take the last one.`; if (early && early.by === 'gland') return `Poison ate your ${big(early)}. It starts in front.`; if (early) return early.lostAt < 1.6 ? `You lost your ${big(early)} with the first bite.` : `You lost your ${big(early)} after ${num(Math.round(early.lostAt))} seconds.`;
    const late = key ? Pit.skills(s.all).findIndex((q) => s.all[q.i] === key || q.more.some((z) => s.all[z.i] === key)) : 0; if (key && late > 1 && (key.turns || 0) < 2 && key.size > 1) return `Your ${big(key)} got ${key.turns ? 'one turn' : 'no turn'}. It stood too far back.`;
    if (idle) return `Your ${big(idle)} never hit anything.`; if (share > 0.42 && team) return `Its ${big(top)} did it, with its ${big(team)} beside it.`; if (share > 0.42) return `Its ${big(top)} did most of it.`; if (x.start > s.start * 1.25) return 'There was simply more of it.'; return top && top.did ? `Its ${big(top)} hit hardest.` : 'It was over before it began.';
  }
  return { why, title, makes, TAG, HEAVIEST, pack, unpack, fromChain, fit, draft, eat, week, ends, ledges, spoils, remarks, num, own, low, a, SORRY, keys };
});

}).call(self, self.DMath.mixed(self.Math));

// ---- lobby.js
(function (Math) {
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make;
  else root.PitLobby = make(root.Pit, root.PitLink, root.Brood);
})(typeof self === 'undefined' ? this : self, function (Pit, L, B) {
  'use strict';
  const { int } = B;
  // From nothing at all to the thing everybody crawled out of. `need`: points up to the next one.
  const RANKS = [
    { name: 'Crumb', need: 40, say: 'Something could step on you.' },
    { name: 'Scab', need: 60, say: 'Somebody has started picking at you.' },
    { name: 'Proud wart', need: 80, say: 'You\u2019re not going away, and they know it.' },
    { name: 'Weeping boil', need: 100, say: 'Under pressure. Warm to the touch.' },
    { name: 'Fat maggot', need: 100, say: 'You eat first now.' },
    { name: 'Glorious tumor', need: 110, say: 'You grow whether they like it or not.' },
    { name: 'Royal tapeworm', need: 120, say: 'Everybody down here feeds you.' },
    { name: 'Crowned maw', need: 140, say: 'They bow. It\u2019s easier to swallow them that way.' },
    { name: 'Mother of everything', need: 0, say: 'They all crawled out of you.' },
  ];
  const POINTS = [36, 26, 17, 9, -8, -15, -23, -32], points = (place, rank) => POINTS[place - 1] - (rank > 4 ? 3 : 0);
  // Falling out of a rank takes two bad lobbies: the first one only empties it.
  function award(at, gain) { let { rank, pts } = at, up = 0, down = 0; const was = pts; pts += gain; while (rank < RANKS.length - 1 && pts >= RANKS[rank].need) { pts -= RANKS[rank].need; rank++; up++; } if (pts < 0) { if (rank > 0 && was === 0) { rank--; down = 1; pts = Math.max(0, RANKS[rank].need + gain); } else pts = 0; } return { rank, pts, up, down }; }

  // A set lasts until the game brings new organs, and not a day less: nobody's rank is cut because a date came.
  // To begin a new one: raise n, give it a name, say in a few words what is new, and add the old name to `was`.
  const SET = { n: 0, name: 'The first itch', since: Date.UTC(2026, 11, 24), news: '', was: [] };
  const setOf = (now) => ({ n: SET.n, name: SET.name, news: SET.news, since: SET.since, days: Math.max(0, Math.floor((now - SET.since) / 86400000)) || 0 }), setName = (n) => (n === SET.n ? SET.name : SET.was[n] || '');
  // q: { rank, pts, set, best, shelf }, as it was stored. Comes back whole, whatever was in there, and in the set of today.
  // In a new set everybody starts at half the rank, once, however many sets somebody missed. The best rank of the old one stays on the shelf.
  function standing(q) {
    q = q && typeof q === 'object' ? q : {}; const num = (v, hi) => { v = Math.round(+v); return v > 0 ? Math.min(v, hi) : 0; }, top = RANKS.length - 1, n = SET.n, o = { rank: num(q.rank, top), pts: num(q.pts, 999), set: Number.isInteger(q.set) ? q.set : n, best: 0, shelf: (Array.isArray(q.shelf) ? q.shelf : []).filter((z) => z && Number.isInteger(z.set)).map((z) => ({ set: z.set, rank: num(z.rank, top) })).slice(-40), over: null };
    o.best = Math.max(o.rank, num(q.best, top)); if (RANKS[o.rank].need) o.pts = Math.min(o.pts, RANKS[o.rank].need - 1); if (o.set > n) o.set = n; /* from a newer game */
    if (o.set < n) { o.over = { set: o.set, name: setName(o.set), rank: o.best, was: o.rank }; if (o.best) o.shelf.push({ set: o.set, rank: o.best }); o.rank = Math.floor(o.rank / 2); o.pts = 0; o.best = o.rank; o.set = n; } return o;
  }
  // Everything somebody has gathered, as one number: so that only what really changed is ever shown.
  const total = (q) => RANKS.slice(0, q.rank).reduce((a, r) => a + r.need, 0) + q.pts;

  const HEADS = ['Vex', 'Mor', 'Quib', 'Skri', 'Glo', 'Thra', 'Pli', 'Zun', 'Kra', 'Obb', 'Yel', 'Fen', 'Dro', 'Wis', 'Chi', 'Gnu', 'Bral', 'Hork'], TAILS = ['gor', 'dle', 'tch', 'mote', 'zaz', 'pod', 'nax', 'gob', 'wug', 'lash', 'mir', 'tusk', 'bix', 'fang', 'mund', 'thrax'];
  const names = (o, n) => { const l = new Set(); while (l.size < n) l.add(HEADS[int(o, HEADS.length)] + TAILS[int(o, TAILS.length)]); return [...l]; };
  const shuffle = (o, l) => { for (let i = l.length - 1; i > 0; i--) { const j = int(o, i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  // Seven who got about as far. People before bots, always. `dead`: bodies that really died, each with how good it is
  // among its own size (might, 0 to 1). The higher you stand, the better the company.
  function company(organs, dead, seed, rank = 0, n = 7) {
    const o = { rng: seed | 0 }, w = Pit.mass(Pit.clean(organs)), want = Math.min(0.95, 0.3 + 0.085 * rank), l = dead.map((q) => ({ q, off: Math.abs(Pit.mass(q.organs) - w) / Math.max(4, w * 0.35) + Math.abs((q.might === undefined ? 0.5 : q.might) - want) * 1.3 + int(o, 100) / 160 - (q.from === 'player' ? 50 : 0) })).sort((a, b) => a.off - b.off).slice(0, n), by = names(o, n);
    return l.map(({ q }, i) => ({ by: q.by || by[i], organs: q.organs.map((z) => ({ k: z.k, size: z.size })), from: q.from || 'bot', best: q.best, world: q.world, rank: q.rank, id: q.id })); // people bring their own name, bots get one
  }
  function open(mine, dead, seed, rank) { const o = { rng: (seed | 0) + 99 }, seats = [Object.assign({ me: true, from: 'you' }, mine, { organs: L.fit(mine.organs).organs })].concat(company(mine.organs, dead, seed, rank)); for (const s of seats) { s.path = ''; s.got = []; s.gone = []; } return { seed: seed | 0, round: 0, seats, order: shuffle(o, seats.map((s, i) => i)), log: [] }; }
  // Who meets whom now. Places in `order` are places in the pit: the upper half of every group has won.
  const pairs = (p) => { const l = []; for (let i = 0; i < 8; i += 2) l.push([p.order[i], p.order[i + 1]]); return l; };
  const seedFor = (p, i) => (p.seed + p.round * 7919 + i * 104729) & 0x3fffffff;
  const mineIs = (p) => pairs(p).findIndex((q) => q.some((i) => p.seats[i].me));
  // One fight, settled. The one that lost goes on without the organ the other one took.
  function settle(p, i, r) {
    const [a, b] = pairs(p)[i], win = p.seats[r.win ? b : a], lose = p.seats[r.win ? a : b], x = r.f.sides[1 - r.win], prize = r.prize, at = prize ? x.all.findIndex((o) => o.k === prize.k && o.size === prize.size && o.did === Math.max(...x.all.map((z) => z.did || 0))) : -1; let fused = null;
    win.path += 'W'; lose.path += 'L'; if (prize) { const e = L.eat(win.organs, prize); win.organs = e.organs; fused = e.fused; win.got.push(prize); if (lose.organs.length > 3) { lose.organs = lose.organs.filter((o, n) => n !== (at < 0 ? lose.organs.findIndex((z) => z.k === prize.k) : at)); lose.gone.push(prize); } }
    const e = { round: p.round, i, win: r.win ? b : a, lose: r.win ? a : b, prize, fused, t: r.t, left: r.left }; p.log.push(e); return e;
  }
  const fightOf = (p, i) => { const [a, b] = pairs(p)[i]; return Pit.result(p.seats[a], p.seats[b], seedFor(p, i)); };
  // The place at the end. More wins first, and among equals the later ones: whoever saves up and loses early can still come second.
  const TABLE = ['WWW', 'LWW', 'WLW', 'WWL', 'LLW', 'LWL', 'WLL', 'LLL'];
  function next(p) { // everybody has fought: sort the groups, or call it a day
    const g = 8 >> p.round, o = []; for (let i = 0; i < 8; i += g) { const l = p.order.slice(i, i + g); o.push(...l.filter((s) => p.seats[s].path.endsWith('W')), ...l.filter((s) => p.seats[s].path.endsWith('L'))); } p.order = o; p.round++; if (p.round > 2) p.order.sort((a, b) => TABLE.indexOf(p.seats[a].path) - TABLE.indexOf(p.seats[b].path)); return p.round < 3;
  }
  const place = (p) => p.order.findIndex((i) => p.seats[i].me) + 1;
  // ------------------------------------------------------------------------- a whole run
  // The same eight over one run of the game: three duels, after worlds 2, 4 and 6. The seven
  // others are rows of organs that grow with the worlds. What stands in a row, and in which
  // order, is fixed from the start; only the sizes follow you. So whoever has seen the next
  // one can build against it. Plain data all the way, so it can be stored with the run.
  const AFTER = [2, 4, 6], WEIGH = [13, 23, 32], LONG = [6, 8, 10], EASY = 0.8; // the very first one is weaker
  const typical = [['claw', 3], ['heart', 2], ['spit', 3], ['brain', 2], ['tail', 2], ['gut', 1], ['horn', 1]].map(([k, size]) => ({ k, size }));
  function sized(line, m) { const l = line.map((o) => ({ k: o.k, size: 1 })), by = line.map((o, i) => i).sort((a, b) => line[b].size - line[a].size || a - b); let w = l.length; for (const top of [2, 3]) for (const i of by) { const more = Pit.MASS[top] - Pit.MASS[top - 1]; if (l[i].size === top - 1 && w + more <= m + more / 2) { l[i].size = top; w += more; } } return l; }
  function start(people, seed, rank, o = {}) {
    const g = { rng: (seed | 0) + 5 }, long = people.filter((q) => Pit.clean(q.organs).length >= 7), seven = o.seven && o.seven.length === 7 ? o.seven : company(typical, long, seed, rank), seats = [{ me: true, by: o.by || '', from: 'you', fat: 1 }];
    for (const q of seven) seats.push({ by: q.by, from: q.from === 'player' ? 'player' : 'bot', id: q.id || '', line: Pit.clean(q.organs), fat: 0.87 + 0.04 * rank + int(g, 100) / 600 }); for (const s of seats) { s.path = ''; s.organs = []; s.got = []; s.gone = []; }
    const order = shuffle(g, seats.map((s, i) => i)), me = order.indexOf(0), next = me ^ 1, real = order.findIndex((i) => seats[i].from === 'player'); if (real >= 0 && seats[order[next]].from !== 'player') [order[next], order[real]] = [order[real], order[next]]; // if anybody real is down there, that's who you meet first
    return { v: 1, seed: seed | 0, rank, easy: !!o.easy, round: 0, seats, order, log: [] };
  }
  const foeAt = (p) => { const q = p.round < 3 ? pairs(p)[mineIs(p)] : null; return q ? q.find((i) => !p.seats[i].me) : -1; };
  function weigh(p, i, m) { const s = p.seats[i], last = s.path.slice(-1); return sized(s.line.slice(0, LONG[p.round]), m * s.fat * (last === 'W' ? 1.06 : last === 'L' ? 0.95 : 1) * (p.easy && !p.round && i === foeAt(p) ? EASY : 1)); }
  // The next one, as it stands there now.
  function coming(p) { const i = foeAt(p); if (i < 0) return null; const s = p.seats[i]; return { by: s.by, from: s.from, organs: weigh(p, i, WEIGH[p.round]) }; }
  // Everybody comes to the hole. `organs` is your body; the others weigh something between yours and what is usual by now.
  function meet(p, organs) { const mine = L.fit(organs).organs, w = Math.max(5, Pit.mass(mine)), m = p.easy && !p.round ? w : Math.pow(WEIGH[p.round], 0.35) * Math.pow(w, 0.65); p.seats.forEach((s, i) => { s.organs = s.me ? mine : weigh(p, i, m); }); const i = foeAt(p), s = p.seats[i]; return { foe: { by: s.by, from: s.from, organs: s.organs }, organs: mine, seed: seedFor(p, mineIs(p)) }; }
  // Fight number i of this round. In yours you are always the second body.
  function fighters(p, i) { const [a, b] = pairs(p)[i]; return p.seats[a].me ? [b, a] : [a, b]; }
  const decide = (p, i, short) => { const [a, b] = fighters(p, i); return Pit.result(p.seats[a], p.seats[b], seedFor(p, i), false, { short }); };
  function record(p, i, r) { // the one that won has the other one's best organ in its row from now on
    const [a, b] = fighters(p, i), win = p.seats[r.win ? b : a], lose = p.seats[r.win ? a : b], z = r.prize ? { k: r.prize.k, size: r.prize.size } : null, e = { round: p.round, win: r.win ? b : a, lose: r.win ? a : b, prize: z, t: Math.round(r.t * 10) / 10, left: r.left }; win.path += 'W'; lose.path += 'L'; p.log.push(e);
    if (z) { win.got.push(z); lose.gone.push(z); if (!win.me) { win.line.splice(LONG[p.round], 0, z); win.line = win.line.slice(0, Pit.MOST); } if (!lose.me && lose.line.length > 6) { const j = lose.line.findIndex((o) => o.k === z.k); if (j >= 0) lose.line.splice(j, 1); } } return e;
  }
  // The other three fights of this round, one at a time, so that nobody has to wait for them.
  function* others(p) { const m = mineIs(p); for (let i = 0; i < 4; i++) if (i !== m) { record(p, i, decide(p, i, true)); yield i; } }
  // Everything that is still open, with the body you ended with. Yields your own results.
  function* rest(p, organs) { while (p.round < 3) { const { foe } = meet(p, organs), i = mineIs(p), r = decide(p, i, true), e = record(p, i, r); for (const q of others(p)) yield null; const round = p.round; next(p); yield { round, won: r.win === 1, foe: foe.by, prize: e.prize, t: e.t }; } }
  const TH = ['', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'];
  // It was in somebody's storage in between.
  function whole(p) { try { if (!p || p.v !== 1 || !Array.isArray(p.seats) || p.seats.length !== 8 || p.seats.filter((s) => s.me).length !== 1 || [...p.order].sort().join() !== '0,1,2,3,4,5,6,7' || !(p.round >= 0 && p.round <= 3) || !Number.isInteger(p.seed)) return null; for (const s of p.seats) { if (!/^[WL]*$/.test(s.path) || s.path.length !== p.round || !Array.isArray(s.got) || !Array.isArray(s.gone)) return null; if (!s.me) { s.line = Pit.clean(s.line); if (s.line.length < 3 || !(s.fat > 0.2 && s.fat < 3)) return null; } } return p; } catch (e) { return null; } }

  // What is at stake for you right now.
  const stake = (p) => { const s = p.seats.find((q) => q.me).path; return { '': 'Three fights. The late ones count more.', W: 'Win both that are left and you\u2019re first.', L: 'Win both that are left and you\u2019re second.', WW: 'Win and you\u2019re first. Lose and you\u2019re fourth.', WL: 'Win and you\u2019re third. Lose and you\u2019re seventh.', LW: 'Win and you\u2019re second. Lose and you\u2019re sixth.', LL: 'Win and you\u2019re fifth. Lose and you\u2019re last.' }[s]; };
  const PLACES = [['First', 'Everything else down here is inside you.'], ['Second', 'One of them was hungrier.'], ['Third', 'You ate well.'], ['Fourth', 'The better half. It counts.'], ['Fifth', 'You almost ate well.'], ['Sixth', 'Somebody had to be sixth.'], ['Seventh', 'You fed a lot of mouths today.'], ['Eighth', 'You were delicious.']];
  return { total, setName, TABLE, run: { AFTER, WEIGH, start, coming, meet, decide, record, others, rest, whole, sized, foeAt }, TH, RANKS, PLACES, SET, setOf, standing, points, award, company, open, pairs, seedFor, mineIs, settle, fightOf, next, place, stake, names };
});

}).call(self, self.DMath.mixed(self.Math));

(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.DEAD = make(); })(typeof self === 'undefined' ? this : self, () => [
  ["heart spit spines claw",66,1],
  ["heart spit spit claw",61,1],
  ["spines claw spit twin",55,1],
  ["claw claw spit gland",60,1],
  ["claw brain heart spines",178,1],
  ["spit heart heart claw",56,1],
  ["claw heart spit heart",0,1],
  ["claw spines spit heart",289,1],
  ["spit spines spit heart",48,1],
  ["spit spines claw spit",130,1],
  ["spit heart claw spines",241,1],
  ["heart tail heart claw",443,1],
  ["spines heart heart spit",18,1],
  ["spines spines heart claw",156,1],
  ["spit claw spines heart",75,1],
  ["claw spines spit spines",169,1],
  ["spines fat fat tentacle",1105,1],
  ["spines claw spit claw brain",428,1],
  ["claw spines claw heart spines",454,1],
  ["claw spines claw spit sac",41,1],
  ["spit spines heart spines heart",63,1],
  ["heart claw spit tentacle spines",169,1],
  ["spit claw tentacle claw tentacle",71,1],
  ["spit spines heart brain claw",275,1],
  ["spit heart claw gland claw",248,1],
  ["spit heart claw spit claw",222,1],
  ["heart spit claw spines spines",8,1],
  ["tentacle spines2 claw claw",513,1],
  ["spit spit heart spines lung tentacle",112,1],
  ["heart spines spit2 gland",112,1],
  ["spines sac lung claw heart claw",116,1],
  ["claw2 spit heart spit",326,1],
  ["spines tail2 heart nerve",599,1],
  ["heart claw spines2 spit spit",178,1],
  ["claw spit spines skitter2 heart",86,1],
  ["claw spit2 spines heart spines",229,1],
  ["claw2 spit spit spines heart",0,1],
  ["spit spines claw2 heart gland",683,1],
  ["spit spines claw2 heart twin",509,1],
  ["spit heart2 claw heart spines",140,1],
  ["claw heart spit2 spines lung",602,1],
  ["claw2 spines spines heart claw",137,1],
  ["heart spines2 spit heart claw",519,1],
  ["spit heart spit claw2 eye",250,1],
  ["claw2 spines spit2 spines",184,1],
  ["heart spit claw2 spines spines claw",99,1],
  ["spit heart2 claw gland twin spit",294,1],
  ["claw2 spines heart sac claw sac",103,1],
  ["spit claw heart2 sac sac tentacle",136,1],
  ["spines2 spit spines twin heart claw",951,1],
  ["spit2 heart claw2 claw lung",373,1],
  ["spit2 claw2 spines heart spines",256,1],
  ["claw2 claw spit2 heart heart",116,1],
  ["heart spines claw2 spit2 spit",494,1],
  ["heart claw2 spines sac gland spit bladder",477,2],
  ["claw2 heart2 spit spines twin",133,1],
  ["claw spines2 heart2 spit tail spit",247,1],
  ["claw2 twin spines spit2 heart claw",400,1],
  ["spines claw2 spines2 heart tail spines",229,1],
  ["claw spines2 spit gland heart2 heart",181,1],
  ["spines2 claw2 heart spines spit claw",302,2],
  ["spines claw2 heart2 spines heart claw",649,1],
  ["heart spines claw2 spit2 tentacle heart",732,2],
  ["spines claw2 heart spit horn2 gland",264,2],
  ["spit gut spines spines horn tentacle sac2 claw",712,2],
  ["tentacle claw horn claw2 spit2 spines spines",736,2],
  ["heart2 claw brain2 spit spines lung heart",112,1],
  ["spines heart2 brain spines2 sac heart horn",1879,2],
  ["spit2 heart2 twin spit claw2",407,1],
  ["spines heart skitter2 spit claw worm2 skitter",427,2],
  ["claw2 twin heart2 spines twin spines claw",549,2],
  ["claw spit heart spines2 brain sac worm2 claw",263,2],
  ["heart claw worm2 spit skitter2 heart skitter skitter",413,2],
  ["heart2 claw2 spit spines2 claw sac",409,1],
  ["spit claw3 tail lung spines",213,1],
  ["claw2 heart2 spit spines2 claw spit lung",108,1],
  ["heart spit2 claw2 spines2 brain sac spit",273,2],
  ["claw spines2 heart spit2 claw2 heart skitter",289,2],
  ["spit claw3 claw heart sac heart claw",357,2],
  ["spit2 claw2 spines2 twin gland gland worm claw",326,2],
  ["heart2 tail2 spines2 spit spit tail eye brain",1083,2],
  ["bristle2 claw2 heart2 twin spines2 spit",775,1],
  ["tentacle2 claw sac claw3 spit heart",711,2],
  ["claw2 spit heart2 spines2 twin skitter2 spines heart",1052,2],
  ["claw2 muscle2 heart3 heart skitter tail tail",2921,2],
  ["spines2 leech2 worm3 valve spines spines gland gland",5979,5],
  ["claw2 spines2 spit claw3 twin2 tail claw",1543,3],
  ["spines2 claw3 heart lung2 horn claw2 claw",1638,3],
  ["spit3 gut horn2 heart spines claw2 tentacle shell lung",814,2],
  ["claw2 spit2 spines3 worm2 sac2 gland jaw",4252,5],
  ["spines3 eye3 fat brain2 ear brain heart fat brain",12275,6],
  ["heart2 spines spit claw3 claw3 skitter sac2 claw",3398,3],
  ["spit3 heart3 spines skitter2 spit heart gut eye2 brain",2294,4],
  ["spit2 claw2 horn3 heart2 shell2 eye spines brain2 tentacle spit",2199,5],
  ["spit2 claw2 claw3 spines tentacle tentacle heart3 eye lung tumor",2447,3],
  ["muscle2 sac3 appendix3 hand2 muscle muscle sac claw2 sac",20018,7],
  ["spit3 spines gut3 horn2 heart claw eye twin2 wings2 spit",864,2],
  ["spit2 spines2 shell2 eye2 horn2 heart2 tentacle3 sac tentacle2 spines",3097,4],
  ["spit tentacle2 eye3 shell2 claw2 gut3 wings2 shell tumor skitter",442,2],
  ["claw3 claw3 jaw2 gut2 lung2 claw2 gland2 claw",10633,5],
  ["claw3 spines3 spines3 fever2 lung2 spines claw spit",4669,4],
  ["claw2 spit3 heart3 skitter3 sac tentacle skitter2 claw skitter skitter",852,3],
  ["spit2 shell2 gut3 heart2 claw3 tumor2 eye2 tumor jaw2 gut",1360,3],
  ["claw3 sac3 eye2 claw3 sac3 sac claw muscle muscle",20099,9],
  ["spit2 horn gut3 claw3 sac3 shell claw3 tentacle heart claw",2057,5],
  ["spit3 spines2 claw3 tentacle2 shell3 spit2 gut3 twin eye spit",1927,4],
].map(([s, best, world]) => ({ organs: s.split(' ').map((o) => (/[23]$/.test(o) ? { k: o.slice(0, -1), size: +o.slice(-1) } : { k: o, size: 1 })), best, world, from: 'bot' })));

// ---- away.js
(function (Math) {
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make;
  else make(root.Pit, root.PitLobby, root.PitLink, root.Brood, root.DEAD);
})(typeof self === 'undefined' ? this : self, function (Pit, Lob, L, B, DEAD) {
  'use strict';
  const { int } = B;
  const HOUR = 3600000, MOST = 16, WIN = 2, LOSS = 1, WARM = 6, KIND = 2, /* raise KIND when it changes who comes by: nights that are already told are then reckoned again */ clock = () => (typeof performance === 'undefined' ? Date.now() : performance.now());
  const hash = (s) => { let h = 7; for (let i = 0; i < s.length; i++) h = (Math.imul(h, 31) + s.charCodeAt(i)) | 0; return h & 0x3fffffff; };
  const num = (v, hi) => { v = Math.round(+v); return v > 0 ? Math.min(v, hi) : 0; }, word = (s) => (typeof s === 'string' ? s.replace(/[^\p{L}\p{N} .'_-]/gu, '').trim().slice(0, 14) : ''), body = (l) => L.fit(l).organs;
  function send(organs, o = {}) { const l = body(organs); if (!l.length) return null; const at = num(o.now, 1e14); return { v: 1, rules: Pit.RULES, kind: KIND, at, by: word(o.by), body: l, best: num(o.best, 1e12), world: num(o.world, 999), rank: num(o.rank === undefined && Pit.rank ? Pit.rank.get().rank : o.rank, Lob.RANKS.length - 1), seed: hash(l.map((q) => q.k + q.size).join() + at), foes: [], felt: '', done: [], paid: 0 }; }
  // It was in somebody's storage in between, so nothing about it is certain.
  function check(s) {
    if (!s || typeof s !== 'object' || s.v !== 1) return null; const l = body(s.body); if (!l.length || !num(s.at, 1e14)) return null; const same = s.rules === Pit.RULES && s.kind === KIND;
    return { v: 1, rules: Pit.RULES, kind: KIND, felt: same && /^[WL]{0,40}$/.test(s.felt) ? s.felt : '', at: num(s.at, 1e14), by: word(s.by), body: l, best: num(s.best, 1e12), world: num(s.world, 999), rank: num(s.rank, Lob.RANKS.length - 1), seed: num(s.seed, 0x3fffffff), paid: num(s.paid, 999), foes: (Array.isArray(s.foes) ? s.foes : []).map(foe).filter(Boolean).slice(0, MOST), done: same ? good(s.done) : [] };
  }
  const good = (l) => { l = (Array.isArray(l) ? l : []).slice(0, MOST); const i = l.findIndex((q) => !Array.isArray(q) || q.length !== 5); return i < 0 ? l : l.slice(0, i); };
  function foe(q) { if (!q || typeof q !== 'object') return null; const organs = body(q.organs), h = Math.round(+q.h); return organs.length && h >= 0 && h < MOST ? { h, side: q.side ? 1 : 0, seed: (+q.seed || 0) & 0x3fffffff, by: word(q.by), organs, from: q.from === 'player' ? 'player' : 'bot', best: num(q.best, 1e12), world: num(q.world, 999), rank: num(q.rank, 99), id: typeof q.id === 'string' ? q.id.slice(0, 40) : '' } : null; }
  // What pitnet.js brings: { at, a, b, seed, mine, other, from, id }. An hour somebody has already been told about stays as it was.
  function use(state, fights) { const s = check(state); if (!s) return null; const l = []; for (const q of Array.isArray(fights) ? fights : []) { try { const mine = q.mine ? 1 : 0, o = q.other || {}, z = foe(Object.assign({}, o, { h: Math.round((q.at - s.at) / HOUR) - 1, side: mine, seed: q.seed, organs: (mine ? q.a : q.b).organs, from: q.from, id: q.id === undefined ? '' : String(q.id) })); if (z && !l.some((y) => y.h === z.h)) l.push(z); } catch (e) { /* not a fight */ } } s.foes = l; return s; }

  const hours = (s, now) => Math.max(0, Math.floor((now - s.at) / HOUR)) || 0;
  // Who comes by. Not simply somebody of the same weight: a body that died early is weak for what it weighs, and "eaten sixteen
  // times" is no reason to come back. So the pit feels its way. It tries this body out against somebody; after a win the next
  // one is heavier, after a loss lighter, and a few of those later everybody who comes by is about even with it, whatever it
  // is. The try-outs decide nothing: the real fight is another one. `felt` remembers how they went, so they cost only once.
  function walk(s) {
    const g = { rng: (s.seed * 3 + 77) | 0 }, pool = DEAD.filter((q) => q.organs.length >= 4), n = s.body.length, m = Pit.mass(s.body), named = Lob.names({ rng: s.seed + 5 }, MOST), l = []; let f = 1, next = null, t = null;
    return { list: l, upTo(i, end) { // false: no time left for now
      while (l.length <= i) {
        const c = l.length; if (!next) { const q = pool[int(g, pool.length)], k = Math.max(1, Math.min(10, Math.round(n * Math.sqrt(f)) + int(g, 3) - 1)), all = Pit.clean(q.organs), armed = (o) => !(Pit.P.ORGANS[o.k] || {}).plain, line = (f < 0.6 ? all.filter((o) => !armed(o)).concat(all.filter(armed)) : all).slice(0, k); /* for somebody who is nothing but a heart: another heart */ next = { by: named[Math.max(0, c - WARM) % MOST], organs: Lob.run.sized(line, Math.max(line.length, m * f)), from: 'bot', world: q.world }; }
        let w = s.felt[c]; if (w === undefined) { if (!t) t = Pit.fight({ organs: next.organs }, { organs: s.body }, (s.seed + 31 * c + 9001) & 0x3fffffff); for (let k = 1; !t.over; k++) { Pit.step(t); if (k % 6 === 0 && clock() > end) return false; } w = t.over.win ? 'W' : 'L'; s.felt += w; t = null; }
        f = Math.max(0.15, Math.min(3.2, f * (w === 'W' ? 1.17 : 0.85))); l.push(next); next = null;
      } return true;
    } };
  }
  // Who came by in hour i, and which of the two is you.
  function pair(s, i, bots, people) { const p = people ? s.foes.find((q) => q.h === i) : null, x = p || bots[i % bots.length], side = p ? p.side : 1, me = { by: s.by, organs: s.body }, it = { by: x.by, organs: x.organs }; return { a: side ? it : me, b: side ? me : it, side, seed: p ? p.seed : (s.seed + i * 104729) & 0x3fffffff, foe: { by: x.by, hue: Pit.hueOf(x.by, x.organs), organs: x.organs, from: x.from === 'player' ? 'player' : 'bot', world: x.world || 0, rank: x.rank || 0, id: x.id || '' } }; }
  function job(state, now) {
    const s = check(state), n = s ? Math.min(MOST, hours(s, now)) : 0, way = n ? walk(s) : null, fights = []; let q = null, f = null;
    const J = { state: s, done: false, get out() { return told(s, now, n, fights); }, work(ms = 6) {
      const end = clock() + ms; while (fights.length < n) {
        const i = fights.length; if (!way.upTo(WARM + i, end)) return false; q = q || pair(s, i, way.list.slice(WARM), !(s.done[i] && !s.done[i][4])); let d = s.done[i];
        if (!d) { if (!f) f = Pit.fight(q.a, q.b, q.seed); for (let c = 1; !f.over; c++) { Pit.step(f); if (c % 6 === 0 && clock() > end) return false; } const o = f.over; d = s.done[i] = [o.win === q.side ? 1 : 0, Math.round(o.t * 10) / 10, o.prize ? o.prize.k : '', o.prize ? o.prize.size : 0, s.foes.some((z) => z.h === i) ? 1 : 0]; f = null; }
        const prize = (d[2] && Pit.clean([{ k: d[2], size: d[3] }])[0]) || null; fights.push({ at: s.at + (i + 1) * HOUR, win: !!d[0], t: d[1], seed: q.seed, side: q.side, mine: s.body.map((o) => ({ k: o.k, size: o.size })), foe: q.foe, took: d[0] ? prize : null, gave: d[0] ? null : prize }); q = null;
      } J.done = true; return true;
    } }; if (!n) J.done = true; return J;
  }
  function told(s, now, n, fights) { const won = fights.filter((f) => f.win).length, lost = fights.length - won; let eater = -1; fights.forEach((f, i) => { if (!f.win) eater = i; }); return { by: s ? s.by : '', hours: s ? hours(s, now) : 0, of: n, full: fights.length >= MOST, won, lost, body: s ? s.body : [], eater, points: Math.max(0, won * WIN - lost * LOSS), fights: fights.slice() }; } // a night can't cost you anything
  function away(state, now) { const j = job(state, now); j.work(1e9); return j.out; }
  function said(state, now) { const s = check(state); if (!s) return []; const n = Math.min(MOST, hours(s, now)); return s.foes.map((q) => { if (q.h >= n) return null; const d = s.done[q.h]; if (d && d[4]) return !!d[0]; const p = pair(s, q.h, [q], true); return Pit.result(p.a, p.b, p.seed).win === p.side; }); }
  // What this night still owes you, and the state in which it doesn't any more.
  function due(state, now) { const j = job(state, now); j.work(1e9); if (!j.state) return { state: null, points: 0 }; const all = j.out.points, points = Math.max(0, all - j.state.paid); j.state.paid += points; return { state: j.state, points }; } // what you have been given stays yours
  Pit.away = Object.assign(away, { send, job, use, said, due, check, HOUR, MOST, WIN, LOSS });
});

}).call(self, self.DMath.mixed(self.Math));

}).call(host, host, host);
  const album = host.Album; Object.defineProperty(host, 'Album', { get: () => real.Album || album }); // the game's own one if it is there: the same letters
  if (host.Look) for (const k in host.Look.ART) if (!real.Look.ART[k]) real.Look.ART[k] = host.Look.ART[k]; // a picture the game doesn't have yet
  const out = { Pit: host.Pit, PitLink: host.PitLink, PitLobby: host.PitLobby, DEAD: host.DEAD }; if (!real.Album) out.Album = album; if (node) node.exports = out; else Object.assign(real, out);
})(typeof self === 'undefined' ? globalThis : self);

/* Made by tools/build.js from shared/ and client/net.src.js. Edit those. */
/*
 * Self Mutate, THE PIT: who meets whom. The server and every phone run this same file.
 *
 * A pen is a hole with up to 32 bodies in it, in the order they came. Once an hour, on
 * the hour, everybody awake in there gets somebody: the closest in weight that it hasn't
 * met yet. A body fights in the sixteen hours after it came, then it sleeps. Two bodies
 * meet once at most.
 *
 * Nobody writes down who met whom. The list of a pen is enough to work it out, and
 * nothing that has happened in it can change any more. So both sides of a fight see the
 * same fight without ever talking to each other. Only whole numbers in here.
 */
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make(); else root.PitMeet = make();
})(typeof self === 'undefined' ? this : self, function () {
  'use strict';
  const HOUR = 3600000, FIGHTS = 16, SEATS = 32;
  // One seat in a pen: name, organs as text, place on the ladder, the hour it came,
  // the hour from which on it's gone (0: nobody has fetched it), weight, and whether the
  // time its run took is proven.
  const NAME = 0, ORGANS = 1, PLACE = 2, CAME = 3, GONE = 4, WEIGHT = 5, PROVEN = 6;
  const mix = (...l) => { let h = 2166136261; for (const v of l) { h = Math.imul(h ^ (v | 0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; } return h >>> 0; };
  const awake = (q, hour) => q[CAME] < hour && hour <= q[CAME] + FIGHTS && (!q[GONE] || hour < q[GONE]);
  const firstHour = (rows) => rows.reduce((m, q) => Math.min(m, q[CAME]), 1e9) + 1, lastHour = (rows) => rows.reduce((m, q) => Math.max(m, Math.min(q[CAME] + FIGHTS, q[GONE] ? q[GONE] - 1 : 1e9)), 0);

  // Every fight in a pen, hour by hour. `seeds`: one number for each hour, beginning with
  // `first`. The server hands out an hour's number only when that hour has begun, so
  // nobody can work out tonight's fights this afternoon.
  function plan(rows, first, seeds) {
    const met = new Set(), out = [], key = (a, b) => Math.min(a, b) * 64 + Math.max(a, b);
    seeds.forEach((seed, i) => {
      const hour = first + i, l = []; rows.forEach((q, n) => { if (awake(q, hour)) l.push(n); });
      l.sort((a, b) => rows[a][WEIGHT] - rows[b][WEIGHT] || mix(seed, a) - mix(seed, b) || a - b); if (hour % 2) l.reverse(); // the light ones choose first, an hour later the heavy ones
      while (l.length > 1) {
        const x = l.shift(); let at = -1, least = 1e9;
        for (let j = 0; j < l.length; j++) { if (met.has(key(x, l[j]))) continue; const c = Math.abs(rows[x][WEIGHT] - rows[l[j]][WEIGHT]) * 8 + (mix(seed, x, l[j]) % 24); if (c < least) { least = c; at = j; } }
        if (at < 0) continue; const y = l.splice(at, 1)[0], a = Math.min(x, y), b = Math.max(x, y); met.add(key(a, b)); out.push({ hour, a, b, seed: mix(seed, a, b) & 0x3fffffff });
      }
    });
    return out;
  }
  // One body's own sixteen hours, up to now. `other` is -1 when nobody real was free.
  function hours(rows, seat, first, seeds) {
    const me = rows[seat], all = plan(rows, first, seeds).filter((f) => f.a === seat || f.b === seat), out = [];
    for (let k = 1; k <= FIGHTS; k++) { const hour = me[CAME] + k, i = hour - first; if (i < 0 || i >= seeds.length || !awake(me, hour)) continue; const f = all.find((q) => q.hour === hour); out.push(f ? { n: k, hour, a: f.a, b: f.b, seed: f.seed, mine: f.a === seat ? 0 : 1, other: f.a === seat ? f.b : f.a } : { n: k, hour, seed: mix(seeds[i], seat, 99) & 0x3fffffff, mine: 0, other: -1 }); }
    return out;
  }

  // Two pages may only meet when they fight by the same rules. This is their
  // fingerprint: a few fixed fights with every organ there is. One changed number, or a
  // phone that calculates differently, and it is another one. `fight`: Pit.result.
  function* slowly(fight, names) { // one fight at a time, for a page that wants to stay smooth
    const l = names.slice().sort(), sides = []; for (let i = 0; i < l.length; i += 7) sides.push(l.slice(i, i + 7).map((k, n) => ({ k, size: 1 + ((i + n) % 3) }))); let h = 1; const add = (s) => { for (let i = 0; i < s.length; i++) h = mix(h, s.charCodeAt(i)); };
    for (let i = 0; i < sides.length; i++) { const r = fight({ organs: sides[i] }, { organs: sides[(i + 1) % sides.length] }, 1000 + i); add([r.win, r.t, r.left, r.of, r.flesh].join()); yield null; } return h.toString(36).padStart(7, '0');
  }
  const stamp = (fight, names) => { const g = slowly(fight, names); for (;;) { const s = g.next(); if (s.done) return s.value; } };

  return { HOUR, FIGHTS, SEATS, NAME, ORGANS, PLACE, CAME, GONE, WEIGHT, PROVEN, mix, awake, firstHour, lastHour, plan, hours, slowly, stamp };
});

/*
 * Self Mutate, THE PIT: reading a body. A body arrives as the short code that is also on
 * the share cards (Album.packChain in album.js, first character 2) and is kept as plain
 * words, "claw3 spit2 heart", so that anybody can read the database.
 */
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make(); else root.PitCode = make();
})(typeof self === 'undefined' ? this : self, function () {
  'use strict';
  const ABC = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  const IDS = ['claw', 'spit', 'spines', 'tail', 'tentacle', 'bladder', 'sac', 'lung', 'eye', 'skitter', 'shell', 'horn', 'jaw', 'hand', 'wings', 'heart', 'brain', 'twin', 'gland', 'gut', 'tumor', 'worm']; // the order in album.js. Only ever add to the end
  const MOST = 10, HEAVIEST = 48, MASS = [0, 1, 3, 8], UNITS = [0, 1, 3, 6]; // most organs, most weight (link.js), what each size weighs (pit.js), and how many it takes to grow one (three alike, then two)
  const mark = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822519); return (h ^ (h >>> 13)) >>> 0; };
  const print15 = (k) => mark('limb:' + k) >>> 17, check = (s) => { let n = mark(s) % 238328, out = ''; for (let i = 0; i < 3; i++) { out += ABC[n % 62]; n = Math.floor(n / 62); } return out; };

  // -> { ok, organs, best, world } or { ok: false, why }. Never throws. The name inside a
  // code is ignored: names come separately, through the filter. `names`: all organs this
  // server has heard of. A newer one is kept as its number, x12345x, and the page
  // that knows it will know it.
  function open(raw, names) {
    const no = (why) => ({ ok: false, why });
    try {
      if (typeof raw !== 'string' || raw.length < 12 || raw.length > 160 || !/^2[0-9A-Za-z]+$/.test(raw)) return no('not a body'); if (check('2' + raw.slice(4)) !== raw.slice(1, 4)) return no('damaged');
      let n = 0n; for (let i = raw.length - 1; i >= 4; i--) n = n * 62n + BigInt(ABC.indexOf(raw[i])); const take = (k) => { const m = BigInt(k), v = Number(n % m); n /= m; return v; };
      const how = take(4); if (how === 1) { take(32); take(32); } else if (how) for (let i = take(12) + 1; i > 0; i--) take(how === 2 ? 64 : 65536);
      const world = take(64); take(360); const best = take(2 ** 44), count = take(41), organs = []; if (count > MOST) return no('too many organs'); if (!count) return no('empty');
      for (let i = 0; i < count; i++) { const at = take(32); let k; if (at < 31) { if (at >= IDS.length) return no('unknown organ'); k = IDS[at]; } else { const p = take(32768); k = names.find((q) => !IDS.includes(q) && print15(q) === p) || `x${p}x`; } const size = take(5) + 1; if (size > 3) return no('too big an organ'); organs.push({ k, size }); }
      if (n !== 0n) return no('damaged'); if (weight(organs) > HEAVIEST) return no('too heavy'); return { ok: true, organs, best, world };
    } catch (e) { return no('damaged'); }
  }
  const weight = (l) => l.reduce((a, o) => a + (MASS[o.size] || 0), 0), eaten = (l) => l.reduce((a, o) => a + (UNITS[o.size] || 0), 0), text = (l) => l.map((o) => o.k + (o.size > 1 ? o.size : '')).join(' ');
  const parse = (s, names) => String(s).split(' ').slice(0, MOST).map((q) => { const m = /^(?:x(\d+)x|([a-z]+))([23])?$/.exec(q); if (!m) return null; const k = m[2] || (names || []).find((z) => print15(z) === +m[1]); return k ? { k, size: +(m[3] || 1) } : null; }).filter(Boolean);

  // ------------------------------------------------------------------ could that be true?
  // Measured on 36 runs of the game's own bot (24 December 2026): the hungriest grew by
  // 19 organs a minute in a short run and by 8 to 12 in a long one, and needed 37 seconds
  // for a world. The limits below leave at least twice as much room, because an honest
  // body refused is worse than a cheat let in. If the game gets faster, raise them here.
  const FAIR = { organs: 10, perSecond: 0.35, world: 12, row: 5, rowSeconds: 5 };
  // organs, world, run: { secs, marks: [[secs, world, how many organs went into the body so far], ...] },
  // had: seconds that have really passed since this device last asked for something, by the
  // server's own clock (null: nobody knows). -> { ok, why }, or { ok: true, proven }.
  // secs: null means the page doesn't know, for a run that was saved and gone on with.
  // Such a body fights, but can't be among the best.
  function fair(organs, world, run, had) {
    const no = (why) => ({ ok: false, why }), r = run && typeof run === 'object' ? run : {}, secs = r.secs, units = eaten(organs); if (secs === null) return { ok: true, proven: false }; if (!(secs >= 0 && secs < 86400)) return no('no time');
    if (had !== null && secs > had + 20) return no('longer than it took'); if (units > FAIR.organs + secs * FAIR.perSecond) return no('grown too fast'); if (organs.length > FAIR.row + secs / FAIR.rowSeconds) return no('too long too soon'); if (world > 1 + secs / FAIR.world) return no('too deep too soon');
    const l = r.marks === undefined ? [] : r.marks; if (!Array.isArray(l) || l.length > 64) return no('bad marks'); let t = 0, w = 1, u = 0;
    for (const m of l.concat([[secs, world, units]])) { // from one mark to the next it can't have grown faster either
      if (!Array.isArray(m) || m.length !== 3 || !m.every((v) => Number.isFinite(v) && v >= 0) || m[0] < t || m[1] < w) return no('marks out of order'); if (m[2] > u + FAIR.organs + (m[0] - t) * FAIR.perSecond) return no('grown too fast'); if (m[1] > 1 + m[0] / FAIR.world) return no('too deep too soon'); [t, w, u] = m;
    }
    return { ok: true, proven: had !== null && l.length > 0 };
  }
  return { IDS, MOST, HEAVIEST, open, weight, eaten, text, parse, print15, fair, FAIR };
});

/*
 * Self Mutate, THE PIT: the wire between the game and the server. A plain script, load it
 * after the pit's rules. Everything in here may fail, and the game never notices: then the
 * others are bots, and PitNet.words() says so. Nothing throws, nothing makes anybody wait.
 *
 *   PitNet.start({ url })            once, when the page loads. No address: bots only
 *   PitNet.here()                    at the first touch and whenever a run starts: at most one question to the server
 *   PitNet.mark(w)                   in the game's loop: remembers how the body grew
 *   PitNet.done({ organs, name, rank, pts, best, world, w })      a run ended (w: its world, or secs: how long it took)
 *   PitNet.seven(organs, seed, rank) seven others for the lobby, at once
 *   PitNet.away()                    promise: who your body met since. For Pit.away.use()
 *   PitNet.words(), .line()          "These are bots", "4,112 bodies fought last night"
 *   PitNet.tonight()                 { n: 3, more: false, say: "3 real bodies are down there tonight." }, or null
 *   PitNet.place(won, of)            { better: 83, of: 4112 }: better than 83% of last night's bodies
 *   PitNet.numbers()                 all of last night: numbers, the sixteen best, the most common body
 *   PitNet.hide(id)                  that name is not all right
 *   PitNet.carry(), .take(code)      the same body on another device
 */
(function (root) {
  'use strict';
  const M = root.PitMeet, C = root.PitCode, HOUR = M.HOUR, DAY = 86400000, ABC = '23456789ABCDEFGHJKMNPQRSTVWXYZ', TURNS = [1, 7, 11, 13, 17, 19, 23, 29], BOX = 'selfmutate.pit', FIRST = 'selfmutate.first';
  const safe = (f, or) => { try { return f(); } catch (e) { return or; } }, now = () => Date.now(), names = () => Object.keys(root.Pit.MEAT);
  let url = '', me = {}, stamp = null, stamping = null, people = [], numbers = null, heard = null, tickets = [], run = null, down = null, state = 'off', shownList = [], met = new Set(), asking = null, fresh = -1e15;

  // ------------------------------------------------------------- what the device keeps
  // One random key owns the body. The last letter checks the others, so that a typing
  // mistake is noticed right away. No 0, 1, I, L, O or U, because people mix those up.
  const last = (s) => ABC[[...s].reduce((a, c, i) => a + (ABC.indexOf(c) + 1) * TURNS[i % 8], 0) % 30], good = (k) => typeof k === 'string' && k.length === 16 && [...k].every((c) => ABC.includes(c)) && last(k.slice(0, 15)) === k[15];
  function newKey() { let s = ''; while (s.length < 15) for (const b of root.crypto.getRandomValues(new Uint8Array(24))) if (b < 240 && s.length < 15) s += ABC[b % 30]; return s + last(s); }
  const keep = () => safe(() => root.localStorage.setItem(BOX, JSON.stringify(me)));
  const load = () => { me = safe(() => JSON.parse(root.localStorage.getItem(BOX)), null) || {}; if (typeof me !== 'object') me = {}; if (!Array.isArray(me.hidden)) me.hidden = []; };
  const key = () => { if (!good(me.key)) { me.key = newKey(); keep(); } return me.key; };

  // ------------------------------------------------------------------------- the wire
  async function ask(path, body, patience = 4000) { // text/plain, so that the browser doesn't ask for permission first: that would be two requests instead of one
    if (!url) return null; const stop = typeof AbortController === 'undefined' ? null : new AbortController(), timer = stop && setTimeout(() => stop.abort(), patience);
    try { const r = await root.fetch(url + path, { method: 'POST', body: JSON.stringify(body), headers: { 'content-type': 'text/plain' }, credentials: 'omit', keepalive: true, signal: stop ? stop.signal : undefined }), q = await r.json(); state = q && (q.ok || r.status < 500) ? 'on' : 'down'; return q; } catch (e) { state = 'down'; return null; } finally { clearTimeout(timer); }
  }
  // Which rules this page fights by. Worked out in small pieces while nothing else happens.
  function rules() { return stamping || (stamping = new Promise((done) => { const g = M.slowly(root.Pit.result, names()), idle = root.requestIdleCallback ? (f) => root.requestIdleCallback(f, { timeout: 1500 }) : (f) => setTimeout(f, 60), go = () => { try { const s = g.next(); if (s.done) { stamp = s.value; done(stamp); } else idle(go); } catch (e) { done(null); } }; idle(go); })); }
  const body = (s) => C.parse(s, names()), plain = (s) => String(s).toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''), nameOf = (s) => (typeof s === 'string' && !me.hidden.includes(plain(s)) ? s : '');
  function learn(q) { // what every answer may bring along
    if (!q || !q.ok) return; fresh = now(); const own = me.own || []; if (q.ticket) tickets = tickets.concat({ t: q.ticket, at: fresh }).slice(-6); if (q.numbers) numbers = q.numbers; if (q.down) down = { n: q.down.n | 0, all: !!q.down.all, at: fresh };
    if (Array.isArray(q.near)) people = q.near.map((p) => safe(() => ({ by: nameOf(p[2]), organs: body(p[3]), from: 'player', rank: p[4], best: p[5], world: p[6], id: `${p[0]}.${p[1]}` }), null)).filter((p) => p && p.organs.length && !own.includes(p.id) && !(p.by && me.sent && plain(p.by) === plain(me.sent.name))); // your own old bodies are nobody else
  }

  function start(o = {}) { load(); url = String(o.url || '').replace(/\/+$/, ''); state = url ? 'asking' : 'off'; if (url) rules(); safe(() => { root.document.addEventListener('visibilitychange', () => { if (root.document.visibilityState === 'hidden') told(false); }); root.addEventListener('pagehide', () => told(false)); }); return api; }
  function back() { // one question at a time, whoever needs the answer
    if (!url) return Promise.resolve(null); if (heard && now() - heard.at < 60000) return Promise.resolve(heard); if (asking) return asking;
    asking = rules().then((s) => (s ? ask('/back', { key: key(), stamp: s }) : null)).then((q) => { learn(q); if (q && q.ok && q.you && q.you.keep) safe(() => root.Pit.keep.in(q.you.keep)); /* the rank, for a device that has none */ if (q && q.ok) heard = Object.assign(q, { at: now() }); return q && q.ok ? heard : null; }).catch(() => null).then((q) => { asking = null; return q; }); return asking;
  }
  function here() { run = null; came(); if (me.wait) send(me.wait, true); else if (now() - fresh > 600000 || !tickets.length) back(); } // a body that couldn't be sent last time goes first. Between two runs there is nothing new to ask

  // -------------------------------------------------------------------- a run and its end
  // Every ten seconds, and whenever a world begins: how long, how deep, how much was eaten
  // to get here. Enough to say whether a body is possible, not enough to say who played.
  function mark(w) {
    safe(() => {
      const n = (w.skin && w.skin.n) || w.gen || 1, t = w.t || 0; if (!run || n < run.n || (n === run.n && t < run.t - 1)) run = { n, t: 0, past: 0, marks: [], every: 10, next: 10, whole: n === 1 && t < 15 }; // whole: seen from its beginning
      if (n > run.n) { run.past += run.t; run.n = n; run.next = 0; } run.t = t; const at = run.past + t; if (at < run.next) return; run.next = at + run.every;
      run.marks.push([Math.round(at * 10) / 10, n, C.eaten(w.me.spine)]); if (run.marks.length > 60) { run.marks = run.marks.filter((m, i, l) => i % 2 || (l[i - 1] && l[i - 1][1] !== m[1])); run.every *= 2; }
    });
  }
  function done(q) { // sends the body. There is nothing to wait for
    safe(() => {
      if (q && q.w) mark(q.w); told(true); const r = run, t = now(), deep = (q && q.world) || (r && r.n) || 1; run = null; if (!url || !q || !q.organs || !q.organs.length) return; const l = root.PitLink ? root.PitLink.fit(q.organs).organs : q.organs; if (!l.length) return;
      const secs = r && r.whole ? r.past + r.t : q.secs > 0 ? q.secs : null, from = secs === null ? 0 : t - secs * 1000, old = tickets.filter((k) => k.at <= from + 15000).pop(); // the newest ticket from before this run. A run that wasn't seen from its beginning (a saved game) has no time: its body fights, but can't be among the best
      send({ body: root.Album.packChain({ by: '', organs: l, best: q.best || 0, world: deep }), name: q.name || '', keep: safe(() => root.Pit.keep.out(), undefined), rank: q.rank | 0, pts: Math.max(0, Math.round(q.pts || 0)), ticket: old ? old.t : null, run: { secs: secs === null ? null : Math.round(secs * 10) / 10, marks: r && r.whole ? r.marks : [] }, at: t });
    });
  }
  function send(m, first) {
    me.wait = m; keep(); const said = me.said;
    return rules().then((s) => (s ? ask('/in', Object.assign({ key: key(), stamp: s, said }, m, { at: undefined }), 8000) : null)).then((q) => {
      if (q) { if (me.wait === m) me.wait = null; if (q.ok) { me.own = (me.own || []).concat(`${q.pen}.${q.seat}`).slice(-60); me.sent = { pen: q.pen, seat: q.seat, at: m.at, name: q.name, why: q.why || '' }; me.said = null; heard = null; } keep(); } // taken, or refused for good: either way it isn't sent again
      learn(q); if (first && q) heard = null; return q;
    }).catch(() => null);
  }

  // --------------------------------------------------------------------- the others
  function seven(organs, seed, rank = 0) { // people first, bots for the rest, and always at once
    return safe(() => { const fresh = people.filter((p) => !met.has(p.id)), l = root.PitLobby.company(organs, (fresh.length > 6 ? fresh : people).concat(root.DEAD), seed, rank); for (const p of l) if (p.from === 'player' && p.id) met.add(p.id); shownList = l; return l; }, []);
  }
  async function away() {
    const none = { hours: 0, people: 0, fights: [], say: words() }; try {
      const q = await back(), p = q && q.pen; if (!p) return Object.assign(none, { say: words() }); const at = me.sent && me.sent.pen === p.id && me.sent.seat === p.seat ? me.sent.at : p.went, hours = Math.max(0, Math.min(M.FIGHTS, Math.floor((q.now - p.went) / HOUR))); if (p.stamp !== stamp) return Object.assign(none, { hours, say: 'The rules down there have changed since. Nobody remembers that night.' });
      const l = M.hours(p.rows, p.seat, p.first, p.seeds).filter((f) => f.other >= 0 && f.n <= hours).map((f) => { const side = (i) => ({ by: nameOf(p.rows[i][0]), organs: body(p.rows[i][1]) }), o = p.rows[f.other]; return { at: at + f.n * HOUR, a: side(f.a), b: side(f.b), seed: f.seed, mine: f.mine, other: Object.assign(side(f.other), { rank: o[2], best: o[9], world: o[10] }), from: 'player', id: `${p.id}.${f.other}`, hour: f.hour, seat: f.other }; });
      if (!heard.list) { heard.list = l; watch(l, { pen: p.id, seat: p.seat }); } return { hours, people: l.length, fights: l, say: l.length ? '' : hours ? 'Nobody else was down there. Your body fought bots.' : '' };
    } catch (e) { return none; }
  }
  // What this phone saw. It fights its fights once more by itself, one at a time while
  // nothing else happens, so that no mistake anywhere else can make an honest player look
  // like a liar. It goes along with the next body.
  function watch(l, where) { const list = [], idle = root.requestIdleCallback ? (f) => root.requestIdleCallback(f, { timeout: 4000 }) : (f) => setTimeout(f, 120), go = () => safe(() => { const f = l[list.length]; if (!f || !heard || heard.list !== l) return; list.push([f.hour, f.seat, root.Pit.result(f.a, f.b, f.seed).win === f.mine ? 1 : 0]); me.said = Object.assign({ list }, where); keep(); idle(go); }); idle(go); }
  function words() { const n = shownList.filter((p) => p.from === 'player').length; if (n) return n === shownList.length ? '' : n === 1 ? 'One of them is somebody\u2019s body. The others are bots.' : `${n} of them are people\u2019s bodies. The others are bots.`; return state === 'on' ? 'Nobody else is down here yet. These are bots.' : 'Nobody answers from down there. These are bots.'; }
  const line = () => (numbers && numbers.bodies > 1 && numbers.day >= Math.floor(now() / DAY) - 1 ? `${numbers.bodies.toLocaleString('en-US')} bodies fought last night.` : '');
  // How many other people's bodies are down there right now, by the server's last answer.
  // Null when nobody has answered within the last hour. `more`: there may be others we
  // haven't been told about, so say "at least". `say` is always true as it stands.
  function tonight() { return safe(() => { if (!down || now() - down.at > HOUR) return null; const { n, all } = down, one = n === 1; return { n, more: !all, say: !n ? (all ? 'Nobody else is down there tonight.' : '') : all ? `${one ? 'One real body is' : `${n} real bodies are`} down there tonight.` : `At least ${one ? 'one real body is' : `${n} real bodies are`} down there tonight.` }; }, null); }
  // Last night's places: how many of the bodies that came home did worse. Null when that would mean nothing.
  function place(won, of) { return safe(() => { const l = numbers.places, all = l.reduce((a, n) => a + n, 0); if (of < 4 || all < 20) return null; return { better: Math.round((l.slice(0, Math.min(10, Math.floor((won * 10) / of))).reduce((a, n) => a + n, 0) / all) * 100), of: all }; }, null); }
  function hide(id) { safe(() => { const p = people.concat(shownList, ((heard && heard.list) || []).map((f) => Object.assign({ id: f.id }, f.other))).find((q) => q.id === id), m = /^(\d+)\.(\d+)$/.exec(id); if (p && p.by) { me.hidden = [...new Set(me.hidden.concat(plain(p.by)))].slice(-50); for (const q of people) q.by = nameOf(q.by); keep(); } if (m) ask('/hide', { key: key(), pen: +m[1], seat: +m[2] }); }); }

  // ------------------------------------------------------------------- another device
  const carry = () => safe(() => key().match(/.{4}/g).join(' '), '');
  async function take(code) { const k = String(code).toUpperCase().replace(/[^0-9A-Z]/g, ''); if (!good(k)) return { ok: false, say: 'That isn\u2019t the whole code, or one letter is wrong.' }; const was = JSON.stringify(me); me.key = k; me.sent = me.said = me.wait = null; heard = null; const q = await back(); if (q && q.you) { keep(); return { ok: true, name: q.you.name, say: `There you are${q.you.name ? ', ' + q.you.name : ''}.` }; } me = JSON.parse(was); heard = null; return { ok: false, say: q ? 'Nobody down there knows that code.' : 'Nobody answers from down there. Try again later.' }; }

  // ------------------------------------------------------------------ who comes back
  // Once a day, one small message: today's date, how long ago the first visit was, and
  // whether a run was finished. No key, no name. Off when the browser says it doesn't want
  // to be tracked. A visit counts when somebody touches the start screen or presses Play, so
  // that machines that only look at the page aren't people.
  const quiet = () => safe(() => root.navigator.doNotTrack === '1' || root.doNotTrack === '1' || root.navigator.globalPrivacyControl === true, false), today = () => Math.floor((now() - new Date().getTimezoneOffset() * 60000) / DAY); let visit = null;
  function came() { safe(() => { if (!url || quiet()) return; const d = today(); if (visit && visit.day === d) return; let first = Number(root.localStorage.getItem(FIRST)); if (!(first > 0 && first <= d)) { first = d; root.localStorage.setItem(FIRST, d); } const n = d - first; visit = { day: d, since: n > 30 ? 31 : n > 7 && n < 30 ? 8 : n > 1 && n < 7 ? 2 : n }; }); }
  function told(ran) { safe(() => { // at the end of the first run, or when the page is left without one
    if (!url || quiet()) return; if (ran) came(); if (!visit) return; const before = String(root.localStorage.getItem(FIRST + '.told') || '').split('.'), sent = Number(before[0]) === visit.day; if (sent && (!ran || before[1] === '1')) return;
    root.localStorage.setItem(FIRST + '.told', `${visit.day}.${ran ? 1 : 0}`); const m = JSON.stringify(Object.assign({ day: visit.day, since: visit.since, ran: ran ? 1 : 0 }, sent ? { late: 1 } : {})); if (!(root.navigator.sendBeacon && root.navigator.sendBeacon(url + '/visit', m))) root.fetch(url + '/visit', { method: 'POST', body: m, headers: { 'content-type': 'text/plain' }, credentials: 'omit', keepalive: true }).catch(() => {});
  }); }

  const api = { start, here, mark, done, seven, away, said() {}, words, line, tonight, place, hide, carry, take, numbers: () => numbers, mine: () => me.sent || null, state: () => state, stamp: () => stamp, ready: rules };
  root.PitNet = api;
})(typeof self === 'undefined' ? globalThis : self);

/*
 * THE PIT, how it looks: the hole, the ones who watch from the dark, and two long bodies
 * that can be told apart. Painted with draw.js and the organ pictures of look.js.
 */
(function () {
  'use strict';
  const D = window.Draw, B = window.Brood, Look = window.Look, { dot, line, ball, INK, GOLD, ME, tint, GEAR, jaw } = D, TAU = Math.PI * 2, clamp = B.clamp;
  const box = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const hash = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const cloud = (x, y, z) => { const i = Math.floor(x / z), j = Math.floor(y / z), s = (t) => t * t * (3 - 2 * t), a = s(x / z - i), b = s(y / z - j), l = (p, q, t) => p + (q - p) * t; return l(l(hash(i, j), hash(i + 1, j), a), l(hash(i, j + 1), hash(i + 1, j + 1), a), b); };

  // The game has no picture of a lone eye yet.
  if (!Look.ART.eye) Look.ART.eye = (g, x, y, z, now, up) => { const p = z * (1.2 + up * 0.3), a = now / 700; dot(g, x, y, p + 1, INK); dot(g, x, y, p, '#fff6ea'); box(g, x - p * 0.8, y + p * 0.3, 1, 1, '#ff8a9e'); box(g, x + p * 0.5, y - p * 0.7, 1, 1, '#ff8a9e'); const u = x + Math.cos(a) * p * 0.24, v = y + Math.sin(a * 1.3) * p * 0.2; dot(g, u, v, p * 0.62, up > 0.2 ? '#ff2347' : '#2fb6c9'); dot(g, u, v, p * 0.34, INK); box(g, u - p * 0.3, v - p * 0.35, 1, 1, '#fff'); };

  // Gold is always you. The other one gets a color of its own, from its name and organs.
  const HUES = [[352, 20], [276, 40], [176, 24], [14, 30], [208, 36], [318, 30], [104, 34]];
  const YOU = { t: ME, rim: GOLD, css: '#ffd23f' };
  const paints = new Map();
  function colors(hue) { const [h, w] = HUES.find((q) => q[0] === hue) || HUES[Math.abs(hue) % HUES.length], key = h; if (!paints.has(key)) { const t = tint(h, w); paints.set(key, { t: { skin: t.skin, dark: t.dark, light: t.light, mark: t.mark, markd: t.markd, glow: t.glow }, rim: t.light, css: `hsl(${h} 90% 74%)`, h, w }); } return paints.get(key); }

  // ------------------------------------------------------------------------- the hole
  const FLOOR = ['#140a18', '#1b0e20', '#241229', '#2e1731', '#3a1d38', '#48253f'], WALL = ['#241019', '#3b1a25', '#532834', '#6e3a42'], DARK = ['#07040b', '#0b0611', '#100818'];
  const shadeOf = (l) => l.map((c) => D.shade(c).v);
  function hole(W, H, cx, cy, R, seed) { // one still picture; blood is painted into it later
    const g = new D.Paint(W, H), F = shadeOf(FLOOR), K = shadeOf(WALL), N = shadeOf(DARK), lip = D.shade('#050208').v, rim = D.shade('#8c4f4c').v;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy), an = Math.atan2(dy, dx), jag = (cloud(an * 9 + 40, seed % 97, 1) - 0.5) * 5 + (cloud(an * 26 + 90, seed % 89, 1) - 0.5) * 2.5, e = R + 5 + jag, i = y * W + x; let c;
      if (d < e) { const v = (1 - d / e) * 0.95 + (cloud(x + seed % 300, y, 13) - 0.5) * 0.55 + (cloud(x, y + seed % 200, 4) - 0.5) * 0.22 + ((x + y) % 2) * 0.04; c = d > e - 1.6 ? lip : F[clamp(Math.floor(v * 6 + 0.6), 0, 5)]; }
      else if (d < e + 13) { const u = (d - e) / 13, v = 1 - u * 0.9 + (cloud(an * 34, 7, 1) - 0.5) * 0.9 + (dy < 0 ? -0.18 : 0.12); c = d < e + 1.2 ? rim : K[clamp(Math.floor(v * 4), 0, 3)]; }
      else c = N[clamp(Math.floor((cloud(x, y, 17) + ((x + y) % 2) * 0.1) * 3 - (d - e - 13) * 0.02), 0, 2)];
      g.px[i] = c;
    }
    const o = { rng: seed | 0 }, r = () => B.roll(o); // what is left of the ones before
    for (let n = 0; n < 9; n++) { const a = r() * TAU, d = R * (0.35 + r() * 0.6), x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d, b = r() * TAU, c = '#5d434d', k = '#1a0d1c'; if (n < 3) { dot(g, x, y, 4.4, k); dot(g, x, y - 0.5, 3.4, c); dot(g, x - 1.3, y - 0.3, 1, k); dot(g, x + 1.5, y - 0.3, 1, k); box(g, x - 1, y + 2, 1, 2, k); box(g, x + 1, y + 2, 1, 2, k); } else if (n < 6) { const u = Math.cos(b), v = Math.sin(b); line(g, x - u * 5, y - v * 5, x + u * 5, y + v * 5, 1.2, c); for (const s of [-1, 1]) { dot(g, x + u * 5 * s - v, y + v * 5 * s + u, 1.2, c); dot(g, x + u * 5 * s + v, y + v * 5 * s - u, 1.2, c); } } else for (let i = 0; i < 4; i++) { const z = b + i * 0.28; line(g, x + Math.cos(z) * 3, y + Math.sin(z) * 3, x + Math.cos(z) * 8, y + Math.sin(z) * 8, 1, '#4d3642'); } }
    return g;
  }

  // The ones who died here before. They look at whatever is happening, and they love blood.
  function crowd(W, H, cx, cy, R, seed) { const o = { rng: (seed | 0) + 5 }, l = []; for (let i = 0; i < 260 && l.length < Math.min(26, Math.round((W * H) / 1500)); i++) { const x = 5 + B.roll(o) * (W - 10), y = 5 + B.roll(o) * (H - 10), d = Math.hypot(x - cx, y - cy); if (d < R + 23 || l.some((q) => Math.hypot(q.x - x, q.y - y) < 13)) continue; l.push({ x, y, z: 1.5 + B.roll(o) * 1.6, gap: 2.6 + B.roll(o) * 2.4, blink: B.roll(o) * 9, hue: B.roll(o) < 0.3 ? '#ffb0a0' : '#ffe9c0', n: B.roll(o) < 0.16 ? 3 : 2 }); } return l; }
  function watch(g, l, ax, ay, now, wild) { for (const q of l) { const shut = (now / 1000 + q.blink) % 5.3 < 0.14, a = Math.atan2(ay - q.y, ax - q.x), z = q.z * (1 + wild * 0.55), hop = wild > 0.1 ? Math.abs(Math.sin(now / 70 + q.blink * 9)) * wild * 2.4 : 0; for (let i = 0; i < q.n; i++) { const x = q.x + (i - (q.n - 1) / 2) * (q.gap + z), y = q.y - hop - (i === 1 && q.n === 3 ? 2.4 : 0); if (shut) { box(g, x - z, y, Math.max(2, Math.round(z * 2)), 1, '#3b2436'); continue; } dot(g, x, y, z, q.hue); dot(g, x + Math.cos(a) * z * 0.45, y + Math.sin(a) * z * 0.45, Math.max(0.5, z * 0.5), '#12060f'); } } }

  // ------------------------------------------------------------------------ a body
  // s: one side of a fight. o: { c: colors, k: how far we are between two steps, bulge: [index] }
  const R0 = 6.4;
  function pos(q, k) { return q.px === undefined ? q : { x: q.px + (q.x - q.px) * k, y: q.py + (q.y - q.py) * k }; }
  function body(g, s, cx, cy, now, o) {
    const me = s.me, L = me.body, sp = me.spine, t = o.c.t, rim = o.hot && Math.sin(now / 45) > 0.1 ? '#fff' : o.c.rim, h = pos(me, o.k), hx = h.x + cx, hy = h.y + cy, a = me.a, fast = Math.hypot(me.vx, me.vy) > 14, P = L.map((q) => { const z = pos(q, o.k); return [z.x + cx, z.y + cy, q.a || 0]; }), up = (q) => (q.swing > 0 ? q.swing / 0.22 : 0);
    const big = (i) => { const q = sp[i]; if (!q) return 5; let z = (5 + q.size * 0.75) * (0.76 + 0.24 * clamp((q.hp || 1) / (q.cap || 1), 0, 1)) * (1 + up(q) * 0.26); for (const b of o.bulge || []) z *= 1 + 0.6 * Math.max(0, 1 - Math.abs(b - i - 1) * 0.8); return q.fresh && q.t < 0.4 ? z * (0.3 + q.t * 1.75) : z; };
    g.globalAlpha = 0.45; dot(g, hx + 1, hy + R0 * 0.8, R0, '#050208'); P.forEach((q, i) => dot(g, q[0] + 1, q[1] + 5, big(i), '#050208')); g.globalAlpha = 1;
    const leg = (x, y, b, z, i) => { for (const e of [1, -1]) { const w = Math.sin(now / 62 - i * 1.1 + (e > 0 ? 0 : 1.6)) * (fast ? 0.55 : 0.16), c = b + e * 1.57 + w, u = x + Math.cos(c) * (z + 3.6), v = y + Math.sin(c) * (z + 3.6); line(g, x, y, u, v, 2.6, INK); line(g, x, y, u, v, 1, t.dark); box(g, u, v, 1, 1, t.light); } };
    const wave = (i) => Math.sin(now / 90 - i * 0.9) * (fast ? 0.7 : 0.35);
    const gear = (i, under) => { const q = sp[i], G = q && GEAR[q.k]; if (!G || !G.worn || Look.ART[q.k] || !!G.under !== under) return; const hp = q.hp; q.hp = 3; const [x, y, b] = P[i]; for (const e of q.k === 'claw' ? [1, -1] : [i % 2 ? -1 : 1]) G.worn(g, q, { x, y: y - wave(i), r: big(i), a: b, co: Math.cos(b), si: Math.sin(b), now, moving: fast, me, at: i % 2 ? 'left' : 'right', s: e, t }); q.hp = hp; };
    for (let i = P.length - 1; i >= 0; i--) {
      const q = sp[i]; if (!q) continue; const [x, y0, b] = P[i], y = y0 - wave(i), z = big(i), hot = up(q) > 0.45, white = q.ouch > 0.07, life = (q.hp || 1) / (q.cap || 1); leg(x, y0, b, z, i + 1); gear(i, true);
      dot(g, x, y, z + (hot ? 3 : 1.9), hot ? '#fff' : rim); dot(g, x, y, z + 0.9, INK); ball(g, x, y, z, t, white);
      if (!white && life < 0.72) for (let n = 0; n < (life < 0.4 ? 3 : 1); n++) { const c = b + 1.9 + n * 2.1 + i, u = x + Math.cos(c) * z * 0.66, v = y + Math.sin(c) * z * 0.66, m = z * (0.46 - life * 0.22); dot(g, u, v, m + 0.8, INK); dot(g, u, v, m, '#8c1230'); dot(g, u - 0.4, v - 0.4, m * 0.6, '#e0284a'); if (life < 0.4) box(g, u, v, 1, 1, '#fff1d0'); } // bitten, and it shows
      if (Look.ART[q.k] || !GEAR[q.k]) Look.organ(g, q.k, x, y - z * 0.12, b, q.size, now + i * 130, up(q), q.n); else gear(i, false);
      if (q.size > 1) for (let n = 0; n < q.size; n++) box(g, x - q.size + n * 2, y + z + 1.6, 1, 1, '#fff');
    }
    leg(hx, hy, a, R0, 0); const open = o.gape || 0, R = R0 * (1.16 + open * 1.25), push = (R - R0) * 0.55, sh = s.state === 'wind' ? Math.random() * 1.4 - 0.7 : 0, bl = (o.bulge || []).reduce((m, b) => Math.max(m, 1 - Math.abs(b) * 0.8), 0), r1 = R0 * (1 + 0.4 * Math.max(0, bl));
    dot(g, hx, hy, r1 + 1.9, rim); dot(g, hx, hy, r1 + 0.9, INK); ball(g, hx, hy, r1, t); jaw(g, hx + Math.cos(a) * push + sh, hy + Math.sin(a) * push + sh, a, R, open, t, now, rim, false);
    for (let n = 0; n < me.guard; n++) { const b = now / 420 + (n / me.guard) * TAU, u = hx + Math.cos(b) * (R0 + 6), v = hy + Math.sin(b) * (R0 + 6); dot(g, u, v, 3, INK); dot(g, u, v, 2.1, '#d3dcec'); box(g, u - 1, v - 1, 1, 1, '#fff'); }
    if (s.stun > 0.05) for (let n = 0; n < 3; n++) { const b = now / 130 + (n / 3) * TAU; box(g, hx + Math.cos(b) * 8, hy - 8 + Math.sin(b) * 2.4, 2, 2, GOLD); }
    if (me.quick > 0.05) { g.globalAlpha = 0.5; for (let i = 0; i < P.length; i += 2) { const [x, y, b] = P[i]; line(g, x - Math.cos(b) * 8, y - Math.sin(b) * 8, x - Math.cos(b) * 13, y - Math.sin(b) * 13, 1, t.light); } g.globalAlpha = 1; }
    if (s.venom > 3) for (let i = 0; i < 3; i++) { const u = (now / 900 + i / 3) % 1, q = P[0] || [hx, hy]; g.globalAlpha = 1 - u; dot(g, q[0] + Math.sin(i * 9 + now / 300) * 5, q[1] - 4 - u * 12, 1.4 + u, '#9be04a'); g.globalAlpha = 1; }
  }
  // A torn-off organ, still twitching.
  function scrap(g, q, cx, cy, now, k) { const p = pos(q, k), x = p.x + cx, y = p.y + cy, hop = Math.max(0, Math.sin(Math.min(1, q.t * 2.6) * Math.PI)) * 12 + Math.abs(Math.sin(now / 190 + q.spin)) * 1.2, late = clamp(1 - (q.t - 9) / 2, 0.35, 1); g.globalAlpha = 0.4; dot(g, x, y + 3, 4, '#050208'); g.globalAlpha = late; dot(g, x, y - hop, 5.4, INK); dot(g, x, y - hop, 4.5, '#6e1230'); if (Look.icon) Look.icon(g, q.k, x, y - hop, 12 + q.size * 2, now, 0, q.n || 0); else Look.organ(g, q.k, x, y - hop - 0.6, q.spin, Math.min(2, q.size), now, 0, q.n || 0); g.globalAlpha = 1; }

  // One cell of a row of organs, as a small picture.
  const STAR = ['..#..', '#####', '.###.', '.#.#.'];
  function star(p, x, y, c) { for (const [u, v, k] of [[-1, 0, INK], [1, 0, INK], [0, -1, INK], [0, 1, INK], [0, 0, c]]) { p.fillStyle = k; STAR.forEach((r, j) => [...r].forEach((q, i) => { if (q === '#') p.fillRect(x + i + u, y + j + v, 1, 1); })); } }
  function cell(q, c) { const p = new D.Paint(24, 24); if (Look.icon) Look.icon(p, q.k, 12, q.size > 1 ? 13 : 12, [0, 18, 20, 23][q.size], 600, 0, q.n || 0); else Look.organ(p, q.k, 12, 12, -0.5, Math.min(2, q.size), 600, 0, q.n || 0); if (q.size > 1) for (let n = 0; n < q.size; n++) star(p, 12 - q.size * 3 + n * 6, 1, q.size > 2 ? GOLD : '#dfe9ff'); c.width = c.height = 24; const x = c.getContext('2d'); try { if (window.Icons && Icons.has(q.k)) { x.imageSmoothingEnabled = false; Icons.draw(x, q.k, q.size, 0, 0, 24); return c; } } catch (e) { /* then the old picture */ } x.putImageData(p.image, 0, 0); return c; }

  // The badge of a rank, 40 by 40: from a crumb to the thing everybody crawled out of.
  function badge(n, c, now = 700) {
    const g = new D.Paint(40, 40), x = 20, y = 21, crown = (u, v, w) => { box(g, u - w - 1, v - 1, w * 2 + 3, 5, INK); box(g, u - w, v, w * 2 + 1, 3, GOLD); for (const i of [-1, 0, 1]) { line(g, u + i * w, v, u + i * w, v - 5, 3, INK); line(g, u + i * w, v, u + i * w, v - 4, 1, GOLD); dot(g, u + i * w, v - 5, 1.2, i ? '#ff3d5e' : '#fff'); } };
    if (n > 3) for (let i = 0; i < 12 + n; i++) { const a = (i / (12 + n)) * TAU, r = 14 + n * 0.55 + (i % 2) * 2; line(g, x + Math.cos(a) * 9, y + Math.sin(a) * 9, x + Math.cos(a) * r, y + Math.sin(a) * r, 1.4, n > 6 ? GOLD : '#7a4a1c'); }
    if (n === 0) { dot(g, x, y + 2, 8, INK); ball(g, x, y + 2, 7, { skin: '#c9a878', dark: '#8a6a45', light: '#fff1d0' }); D.eye(g, x + 2, y + 1, 2.4, 0.6, '', now); }
    else if (n === 1) { for (const e of [1, 0]) for (const [u, v, z] of [[-4, 1, 7], [4, 0, 6.5], [0, 5, 6], [1, -4, 5]]) dot(g, x + u, y + v, z + e * 1.4, e ? INK : '#6e2a22'); for (const [u, v, z] of [[-4, -1, 4], [4, -2, 3.4], [0, 4, 3]]) dot(g, x + u, y + v, z, '#96402f'); line(g, x - 6, y - 2, x + 1, y + 5, 1, '#3a120f'); line(g, x + 1, y + 5, x + 7, y - 1, 1, '#3a120f'); D.eye(g, x + 3, y - 3, 2, 2.2, '', now); }
    else if (n === 2) { dot(g, x, y + 5, 12.4, INK); ball(g, x, y + 5, 11, { skin: '#e0a07a', dark: '#a8603f', light: '#ffd9b8' }); for (const [u, v, z] of [[-4, -3, 4.4], [4, -4, 5], [0, 1, 4.6], [-1, -8, 3.6]]) { dot(g, x + u, y + v, z + 1, '#8a4a30'); dot(g, x + u, y + v, z, '#f0b890'); dot(g, x + u - 1, y + v - 1, z * 0.35, '#fff1e0'); } line(g, x + 8, y - 4, x + 8, y - 15, 1, '#fff1d0'); box(g, x + 9, y - 15, 5, 4, '#ff3d5e'); }
    else if (n === 3) { dot(g, x, y + 5, 12.6, INK); ball(g, x, y + 5, 11.4, { skin: '#e0506a', dark: '#9a2440', light: '#ff9fb0' }); dot(g, x, y - 3, 8, '#c2305a'); dot(g, x, y - 4, 6, '#ffd98a'); dot(g, x, y - 5, 4.4, '#fff6b8'); box(g, x - 2, y - 8, 2, 1, '#fff'); D.eye(g, x - 5, y + 7, 2.4, 1.2, '', now); D.eye(g, x + 5, y + 7, 2.4, 1.9, '', now); line(g, x + 7, y + 10, x + 7, y + 13, 2, '#bfe8ff'); dot(g, x + 7, y + 14, 1.6, '#bfe8ff'); }
    else if (n === 4) { for (const e of [1, 0]) for (let i = 4; i >= 0; i--) { const u = x - 11 + i * 5.6, v = y + 5 - Math.sin(i * 0.8) * 8; if (e) dot(g, u, v, 6.8, INK); else { ball(g, u, v, 5.6, { skin: '#f4e6b8', dark: '#c4a86a', light: '#fffbe4' }); } } D.eye(g, x + 11, y + 1, 2.4, 0.2, '', now); D.eye(g, x + 6, y + 1, 2.4, 0.2, '', now); line(g, x + 6, y + 6, x + 11, y + 6, 1, '#8a4a30'); }
    else if (n === 5) { Look.ART.tumor(g, x, y, 10, now, 0, 160); D.eye(g, x - 3, y - 2, 3, 0.8, '', now); D.eye(g, x + 6, y + 3, 2.2, 2.4, '', now); D.eye(g, x + 1, y + 7, 1.7, 4, '', now); }
    else if (n === 6) { for (const e of [1, 0]) for (let i = 0; i < 26; i++) { const a = i * 0.42, r = 12 - i * 0.36; dot(g, x + Math.cos(a) * r, y + 2 + Math.sin(a) * r * 0.92, 2.6 + e * 1.3, e ? INK : i % 2 ? '#fff1d0' : '#e8b8a0'); } D.eye(g, x + 12, y + 1, 2.4, 0, '', now); crown(x + 11, y - 6, 4); }
    else if (n === 7) { dot(g, x, y + 2, 15, INK); ball(g, x, y + 2, 13.6, { skin: '#c22a4a', dark: '#7a1230', light: '#ff7a8e' }); jaw(g, x, y + 3, Math.PI / 2, 12.5, 0.95, { skin: '#c22a4a', dark: '#7a1230', light: '#ff7a8e' }, now, GOLD, false); crown(x, y - 11, 7); }
    else { dot(g, x, y + 1, 16.4, GOLD); dot(g, x, y + 1, 15.2, INK); ball(g, x, y + 1, 14.2, ME); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.3; D.eye(g, x + Math.cos(a) * 9.5, y + 1 + Math.sin(a) * 9.5, 2.2, a + 1, '', now + i * 300); } jaw(g, x, y + 1, Math.PI / 2, 6.6, 0.8, ME, now, '#fff', false); crown(x, y - 12, 7); }
    c.width = c.height = 40; c.getContext('2d').putImageData(g.image, 0, 0); return c;
  }

  window.PitLook = { hole, badge, crowd, watch, body, scrap, cell, colors, YOU, pos, cloud, hash, R0 };
})();

/*
 * THE PIT, what stays between runs, on this device only: your rank and the set it belongs
 * to, and the eight of the run you are in. Points come from exactly two things
 * that happened: the place a run ended on, and the fights of a night.
 *
 *   Pit.rank.get()              { rank, pts, need, name, say, set, setName, days, news, best, shelf, over }
 *   Pit.rank.add(points)        { before, after, up, down, points }
 *   Pit.away.pay(state, now)    { state, points, before, after, up, down }: pays a night once
 *   Pit.run.of(w)               the eight of this run: { p, w, paid }
 *   Pit.keep.out() / .in(data)  the rank as a small versioned lump, for a server or another phone to
 *                               hold: Safari forgets a page it hasn't seen for a week
 */
(function () {
  'use strict';
  const { Pit, PitLobby: Lob } = window, RANK = 'selfmutate.pit.rank.v1', RUN = 'selfmutate.pit.run.v1', mem = {};
  const read = (k) => { try { return JSON.parse(localStorage.getItem(k)) || mem[k] || null; } catch (e) { return mem[k] || null; } }, write = (k, v) => { mem[k] = v; try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* then it lasts as long as the page */ } };

  // ------------------------------------------------------------------------- the rank
  const stand = () => { const was = read(RANK), q = Lob.standing(was); q.v = 1; q.runs = Math.max(0, Math.round(+(was || {}).runs) || 0); q.top = Math.max(0, Math.round(+(was || {}).top) || 0); if (!q.over && was && was.over && Number.isInteger(was.over.set)) q.over = was.over; return q; };
  const face = (q) => { const R = Lob.RANKS[q.rank], S = Lob.setOf(Date.now()); return { rank: q.rank, pts: q.pts, need: R.need, name: R.name, say: R.say, set: S.n, setName: S.name, news: S.news, days: S.days, best: q.best, shelf: q.shelf.map((z) => ({ set: z.set, setName: Lob.setName(z.set), rank: z.rank, name: Lob.RANKS[z.rank].name })), over: q.over, runs: q.runs, top: q.top }; };
  // `points` in the answer is what really changed: whoever stands at zero has lost nothing. And in the first three runs nobody loses any.
  const KIND = 3;
  function add(points, place) { const q = stand(), before = face(q), from = Lob.total(q); points = Math.round(+points) || 0; if (points < 0 && q.runs < KIND) points = 0; const a = Lob.award({ rank: q.rank, pts: q.pts }, points); q.rank = a.rank; q.pts = a.pts; q.best = Math.max(q.best, a.rank); if (place) { q.runs++; q.top = q.top ? Math.min(q.top, place) : place; } write(RANK, q); return { before, after: face(q), up: a.up, down: a.down, points: Lob.total(q) - from }; }
  Pit.keep = { out() { const q = stand(); return { v: 1, rank: q.rank, pts: q.pts, set: q.set, best: q.best, shelf: q.shelf, runs: q.runs, top: q.top }; }, in(d) { const had = read(RANK); if (!d || d.v !== 1 || (had && had.runs)) return false; const q = Lob.standing(d); q.v = 1; q.runs = Math.max(0, Math.round(+d.runs) || 0); q.top = Math.max(0, Math.min(8, Math.round(+d.top) || 0)); write(RANK, q); return true; } }; // never over something that is still here
  Pit.rank = { get: () => { const q = stand(); if (q.over) write(RANK, q); return face(q); }, add, seen() { const q = stand(); q.over = null; write(RANK, q); }, names: Lob.RANKS.map((r) => r.name) };
  Pit.away.pay = (state, now) => { const d = Pit.away.due(state, now), r = add(d.points); return Object.assign(r, { state: d.state }); };

  // The night with a server behind it: it knows who your body really met, and answers within a moment, on a slow phone within
  // a few seconds. Until then a job simply isn't finished: better a line that comes late than a night without the people in it. The clock only runs while the server is being asked, not while a slow phone still works out its rules. The people are written into the state itself, because paying looks at the same night again.
  const job = Pit.away.job; Pit.away.job = (state, now) => {
    if (!window.PitNet || PitNet.state() === 'off' || !state) return job(state, now); let j = null, over = false, t0 = 0; const mark = () => { over = true; };
    const ask = (left) => PitNet.away().then((q) => { if (over) return null; if (q && q.fights && q.fights.length) { const s = Pit.away.use(state, q.fights); if (s) state.foes = s.foes; return null; } return left && PitNet.state() === 'down' ? new Promise((d) => setTimeout(d, 500)).then(() => ask(left - 1)) : null; }); /* no answer in time is no reason to give up at once */ Promise.resolve().then(() => PitNet.ready()).then(() => { t0 = performance.now(); return ask(3); }).then(mark, mark);
    const first = job(state, now); return { get out() { return (j || first).out; }, get state() { return j ? j.state : first.state; }, get done() { return !!j && j.done; }, work(ms) { if (!j) { if (!over && (!t0 || performance.now() - t0 < 20000)) return false; over = true; j = job(state, now); } return j.work(ms); } };
  };

  // The name somebody gave their body. Asked for once, when it first matters, and it may stay empty.
  const NAME = 'selfmutate.pit.name.v1', tidy = (s) => (window.Album ? Album.tidy(s) : String(s || '').slice(0, 12)); Pit.name = { get() { const q = read(NAME); return q && typeof q.name === 'string' ? tidy(q.name) : ''; }, set(s) { write(NAME, { v: 1, name: tidy(s), asked: true }); }, get asked() { return !!(read(NAME) || {}).asked; }, skip() { write(NAME, { v: 1, name: Pit.name.get(), asked: true }); } };

  // Where a link to a friend leads: to this very page, also when it sits in a frame of our own. In somebody else's frame
  // (a viewer, a game portal) or in a file nobody could open that address, so there the page has to say where the game
  // lives, <meta name="home" content="https://selfmutate.com/play/">. Without it nothing offers to send anything: a dead link is worse than none.
  Pit.home = () => { const said = ((document.querySelector('meta[name="home"]') || {}).content || '').trim(); try { if (/^https?:$/.test(location.protocol) && (window.top === window || window.top.location.origin === location.origin)) return location.href.split('#')[0].split('?')[0]; } catch (e) { /* somebody else's frame */ } return /^https:\/\//.test(said) ? said.replace(/#.*$/, '') : ''; };

  // A friend's body from a link, that waits until your run is over. Then the two of you fight.
  const DARE = 'selfmutate.pit.dare.v1'; Pit.dare = {
    get() { const q = read(DARE), l = q && q.v === 1 ? window.PitLink.fit(q.organs).organs : []; if (!l.length) return null; const n = (v, hi) => Math.max(0, Math.min(hi, Math.round(+v) || 0)); return { by: tidy(q.by), of: tidy(q.of), organs: l, seed: n(q.seed, 2 ** 31 - 1), ate: n(q.ate, 999), wins: n(q.wins, 99), losses: n(q.losses, 99), round: Math.max(1, n(q.round, 99)), tries: 0, world: n(q.world, 99), place: n(q.place, 8), best: n(q.best, 1e12), last: null }; },
    set(q) { write(DARE, Object.assign({}, q, { v: 1, last: null })); }, clear() { write(DARE, null); },
  };

  // --------------------------------------------------------------- the eight of this run
  let cur = null; // { p, n, born, dead, paid, w }
  const typical = [{ k: 'claw', size: 3 }, { k: 'spit', size: 3 }, { k: 'heart', size: 2 }, { k: 'brain', size: 2 }, { k: 'tail', size: 2 }];
  const store = () => { if (cur) write(RUN, { p: cur.p, n: cur.n, born: cur.born, dead: cur.dead || null, paid: !!cur.paid }); };
  // The people the server knows of, and bots with enough organs for the rest. A body of one or two organs is no opponent for a whole evening.
  const people = (seed, rank) => { try { const l = window.PitNet && PitNet.state() === 'on' ? PitNet.seven(typical, seed, rank).filter((q) => q.from === 'player' && Pit.clean(q.organs).length >= 3) : []; if (!l.length) return null; const bots = Lob.company(typical, window.DEAD.filter((q) => Pit.clean(q.organs).length >= 7), seed, rank).filter((q) => !l.some((p) => p.by === q.by)); return l.concat(bots).slice(0, 7); } catch (e) { return null; } };
  function fresh(w) { const q = stand(), seed = (Math.random() * 2 ** 30) | 0; return { p: Lob.run.start(window.DEAD, seed, q.rank, { easy: !q.runs, seven: people(seed, q.rank) }), n: w.skin.n, born: w.born, dead: null, paid: false, w }; }
  function of(w) {
    const n = w.skin.n, born = w.born; if (cur && (cur.w === w || (n > 1 && cur.born === born && !cur.dead))) { cur.w = w; return cur; } // the same first world twice (today's world) is a new run
    if (cur && !cur.dead && n > 1 && n === cur.n + 1) { cur.w = w; cur.n = n; cur.born = born; store(); return cur; } // the world fell away, it is the same run
    const old = cur || read(RUN); if (old && old.dead && !old.paid) finish(old);
    const p = n > 1 && old && old.born === born && !old.dead ? Lob.run.whole(old.p) : null; cur = p ? { p, n, born, dead: null, paid: false, w } : fresh(w); store(); return cur;
  }
  // The duels that are still open, with the body you ended with. A run left on its last page is finished later, so that no point is lost or paid twice.
  function finish(q) { const p = Lob.run.whole(q.p); if (!p) { q.paid = true; return null; } for (const z of Lob.run.rest(p, q.dead)) if (z && q.told) q.told(z); q.p = p; return settle(q); }
  function settle(q) { if (q.paid) return q.end; const place = Lob.place(q.p); q.paid = true; q.end = Object.assign({ place }, add(Lob.points(place, stand().rank), place)); write(RUN, { p: q.p, n: q.n, born: q.born, dead: q.dead, paid: true }); try { if (window.Den && Den.place) Den.place(place); } catch (e) { console.error(e); } return q.end; }
  // What can be said about other people. Only what the server has counted; without one, nothing.
  Pit.net = { get on() { return !!window.PitNet && PitNet.state() === 'on'; }, tonight() { try { const q = Pit.net.on && PitNet.tonight ? PitNet.tonight() : null; return (q && q.say) || (Pit.net.on && PitNet.line ? PitNet.line() : '') || ''; } catch (e) { return ''; } } };
  Pit.run = { of, store, finish, settle, last() { const q = read(RUN); return (q && q.dead) || []; }, /* the body the last run ended with */ AFTER: Lob.run.AFTER, get now() { return cur; } };
  try { const old = read(RUN); if (old && old.dead && !old.paid) finish(old); } catch (e) { /* then not */ }
})();

/*
 * THE PIT in the game, the big half: what ingame-small.js calls. It lives in its own shadow
 * tree over the page, so neither side can touch the other's styles or ids.
 *   Pit.film(box, fight, { secs, done, sound }) -> { stop }   one fight of Pit.away as a film
 */
(function () {
  'use strict';
  const MARKUP = "<style>\n/* Fonts: Jersey 15 and Climate Crisis, both SIL Open Font License 1.1, trimmed to the letters used here. */\n:host{color-scheme:dark;--ink:#170d1f;--pap:#fff4d6;--hot:#ff3d5e;--go:#ffd23f;--b:env(safe-area-inset-bottom)}\n*{box-sizing:border-box;min-width:0;-webkit-tap-highlight-color:transparent}\nhtml,body{height:100%;margin:0;overflow:hidden;overscroll-behavior:none;background:#07040b}\n#pit{color:var(--pap);font:400 21px/1.15 Pix,\"Courier New\",monospace;user-select:none;-webkit-user-select:none;touch-action:none}\nbutton{font:inherit;color:inherit;border:0;border-radius:0;cursor:pointer;touch-action:manipulation}\nbutton:focus-visible{outline:4px solid var(--pap);outline-offset:2px}\n[hidden]{display:none!important}\ncanvas{image-rendering:pixelated}\np,h1,h2,h3{margin:0}\n#view{position:fixed;inset:0;overflow:hidden;will-change:transform}\n#c,#t{position:absolute;left:0;top:0;display:block}\n#t{width:100%;height:100%;pointer-events:none;image-rendering:auto}\n#hud{position:fixed;inset:0;pointer-events:none;text-shadow:2px 2px var(--ink),-2px 2px var(--ink),2px -2px var(--ink),-2px -2px var(--ink),0 3px var(--ink)}\n.side{position:absolute;left:8px;right:8px;--c:#ffd23f}.nm{font-size:23px;line-height:1;color:var(--c);display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:0 2px 5px}\n#top{top:calc(8px + env(safe-area-inset-top))}#foot{position:absolute;left:0;right:0;bottom:0;display:flex;flex-direction:column;background:linear-gradient(#07040b00,#07040bd8 45%)}#low{position:static;padding:0 8px;margin-bottom:26px}\n.row{display:flex;gap:3px;height:58px;align-items:flex-start}\n.row button{position:relative;flex:0 1 46px;padding:0;background:#241229;box-shadow:inset 0 0 0 2px var(--c),0 0 0 2px var(--ink);pointer-events:auto}\n.row canvas{display:block;width:100%;aspect-ratio:1}\n.row i{position:absolute;left:3px;bottom:3px;height:5px;max-width:calc(100% - 6px);width:100%;background:var(--c);box-shadow:0 0 0 1px var(--ink)}\n.row b{position:absolute;left:-4px;right:-4px;top:100%;margin-top:3px;text-align:center;font-weight:400;font-size:18px;line-height:1}.row b.zero{color:#ff8a9e}.row b.mul{color:#ff8a9e}.row b.odd{color:#9be04a}@keyframes fade{0%{transform:translateY(-6px) scale(1.5)}18%{transform:none}70%{opacity:1}100%{opacity:0}}\n.row .off{background:#120a16;box-shadow:inset 0 0 0 2px #4a2f45,0 0 0 2px var(--ink)}.row .off canvas{opacity:.28;filter:grayscale(1)}.row .off i{display:none}.row .off:after{content:\"\";position:absolute;left:12%;right:12%;top:46%;height:4px;background:#ff3d5e;transform:rotate(-38deg)}\n.row .pick{box-shadow:inset 0 0 0 3px #fff,0 0 0 2px var(--ink);transform:translateY(-7px)}.row .new{box-shadow:inset 0 0 0 3px #9be04a,0 0 0 2px var(--ink)}\n.row .g{margin-left:8px}.row .next{box-shadow:inset 0 0 0 2px #fff,0 0 0 2px var(--ink),0 -5px 0 -1px var(--c)}.row .all{box-shadow:inset 0 0 0 3px #fff,0 0 0 2px var(--ink);background:#7a3a18}.row .hot{animation:hot .26s}@keyframes hot{0%{background:#fff;transform:scale(1.32)}100%{transform:scale(1)}}\n#info{padding:0 12px 9px;font-size:21px;line-height:1.08;text-align:center}\n#say{position:absolute;left:50%;top:26%;transform:translateX(-50%);width:94vw;text-align:center;font-size:clamp(34px,10.5vw,64px);line-height:.95;opacity:0;transition:opacity .2s}#say small{display:block;font-size:23px;line-height:1.12;margin-top:8px}\n#dock{min-height:calc(112px + var(--b));padding:0 14px calc(12px + var(--b));display:flex;flex-direction:column;justify-content:flex-end;gap:7px;text-align:center;pointer-events:auto}\n#dock h2{font-size:36px}#dock p{line-height:1.05}\n.hook{color:var(--pap);font-size:23px}.hook.on{color:#9be04a}\n.dim{opacity:.75}\n#over{position:fixed;inset:0;overflow-y:auto;touch-action:pan-y;background:linear-gradient(#07040b00,#07040b30 40%,#07040be0 74%)}\n#over.dark{background:#0b0611e8}\n#over>div{min-height:100%;max-width:470px;margin:0 auto;padding:calc(14px + env(safe-area-inset-top)) 18px calc(14px + var(--b));display:flex;flex-direction:column;justify-content:flex-end;gap:10px;text-shadow:2px 2px var(--ink),-1px -1px var(--ink)}\nh1{margin:0 0 auto;font:400 min(17vw,86px)/.95 Erode,Pix,sans-serif;text-shadow:0 5px var(--ink),3px 3px var(--ink),-3px 3px var(--ink),3px -3px var(--ink),-3px -3px var(--ink);overflow-wrap:anywhere}h1 span{display:block}\nh2{font-weight:400;font-size:40px;line-height:.95}h3{font-weight:400;font-size:34px;line-height:1;margin-bottom:auto}\n#over.meet h1{font-size:min(11vw,58px);line-height:1}\n.lead{font-size:26px;line-height:1.08}\n.b{background:var(--go);color:var(--ink);font-size:29px;min-height:56px;padding:3px 14px 8px;box-shadow:inset 0 -7px #c9821c,inset 0 5px #ffe98f,0 0 0 4px var(--ink);text-shadow:none;width:100%}\n.b:disabled{filter:saturate(.2) brightness(.6)}.b:active{box-shadow:inset 0 5px #c9821c,0 0 0 4px var(--ink)}\n.q{background:#4a2440;font-size:22px;min-height:50px;padding:2px 10px 6px;box-shadow:inset 0 -5px #2c1428,0 0 0 4px var(--ink);width:100%}\n.t{background:none;text-decoration:underline;text-underline-offset:4px;min-height:44px;font-size:21px}\n.two{display:flex;justify-content:space-between;gap:12px;align-items:stretch}#dock .two{flex-direction:row}\n.card{display:flex;gap:12px;align-items:center;text-align:left;width:100%;min-height:86px;padding:8px 12px;background:#2e1731;box-shadow:inset 0 0 0 3px #6e3a42,0 0 0 3px var(--ink);font-size:27px;line-height:1}\n.card canvas{flex:none;width:66px;height:66px;background:#140a18}.card small{display:block;font-size:19px;line-height:1.08;margin-top:4px;color:#e8d3c0}.card em{display:block;font-style:normal;color:var(--go);font-size:19px;margin-top:3px}\n.card.three{box-shadow:inset 0 0 0 3px var(--go),0 0 0 3px var(--ink)}.card:active{background:#48253f}.card.slim{min-height:58px;padding:5px 10px;font-size:24px}.card.slim canvas{width:46px;height:46px}.card.slim small{font-size:18px;margin-top:2px}\n.mini{display:flex;gap:2px}.mini canvas,.mini u{flex:0 1 44px;width:44px;aspect-ratio:1;background:#241229;box-shadow:inset 0 0 0 1px #6e3a42;display:block;height:auto}.mini u{background:#0b061180;box-shadow:inset 0 0 0 2px #4a2f45}\n#over.draft>div{justify-content:flex-end}#over.draft{background:linear-gradient(#07040b00 38%,#07040be8 58%)}\n.wall{list-style:none;margin:0;padding:3px;display:flex;flex-direction:column;gap:5px;overflow-y:auto;flex:1 1 200px;touch-action:pan-y;background:linear-gradient(#ffe9b03a,#0000 24%)}\n.wall li{display:grid;grid-template-columns:28px 1fr 170px;gap:8px;align-items:center;background:#1b0e20cc;padding:4px 8px;font-size:21px;line-height:1}.wall li b{font-weight:400;font-size:24px;color:#b98a8a;text-align:right}.wall small{display:block;font-size:16px;opacity:.75;margin-top:2px}.wall .mini canvas{flex:0 1 26px;box-shadow:none;background:none}.wall .done{opacity:.4}.wall .now{background:#4a2440;box-shadow:0 0 0 3px var(--go)}.wall .now b{color:var(--go)}\n#over:has(.wall)>div{height:100%;min-height:0}\nlabel{display:flex;gap:10px;align-items:center}input{flex:1;font:inherit;width:100%;color:var(--ink);background:var(--pap);border:0;border-radius:0;min-height:46px;padding:2px 10px 5px;box-shadow:0 0 0 3px var(--ink);user-select:text;-webkit-user-select:text;text-shadow:none}#over>div>input{flex:none}\n#over.share>div{justify-content:flex-start}.albshare .pic{max-height:46vh!important;width:auto}.albshare .b,.albshare button{width:100%}\n.wide #foot{left:auto;right:18px;bottom:14px;width:380px;background:none}.wide #dock{min-height:0}.wide #top{width:380px;left:18px}.wide .row{height:70px}\n.wide #over{background:linear-gradient(90deg,#07040be6,#07040b90 38%,#07040b00 60%)}.wide #over.dark{background:#0b0611e8}.wide #over:not(.dark)>div{margin:0 0 0 5vw}\n#hail{position:absolute;left:0;right:0;top:20%;text-align:center;font:400 min(13vw,66px)/1 Erode,Pix,sans-serif;color:var(--go);text-shadow:0 5px var(--ink),4px 4px var(--ink),-4px 4px var(--ink),4px -4px var(--ink),-4px -4px var(--ink);pointer-events:none;opacity:0}#hail small{display:block;font:400 25px/1.1 Pix,monospace;color:var(--pap);margin-top:12px}#hail.on{animation:hail 2.3s}@keyframes hail{0%{opacity:0;transform:scale(2.2)}9%{opacity:1;transform:scale(1)}82%{opacity:1}100%{opacity:0}}\n.eight em{display:block;font-style:normal;font-size:16px;color:#ffb35c;line-height:1}.card em.near{color:#ffb35c}.card.named{background:#5a3a10}\n.goal{color:#ffb35c;font-size:19px}.gold{color:var(--go)}.pink{color:#ff8a9e}.small{font-size:17px}\n.eight{list-style:none;margin:0;padding:3px;display:flex;flex-direction:column;gap:4px}.eight span{white-space:nowrap}.eight li{display:grid;grid-template-columns:16px minmax(120px,1fr) minmax(0,180px);gap:7px;align-items:center;background:#1b0e20d8;padding:3px 7px;font-size:22px;line-height:1;min-height:40px}.eight .cut{margin-top:9px}.eight b{font-weight:400;color:#b98a8a;text-align:right}.eight .mini{justify-content:flex-end}.eight .mini canvas{flex:0 1 27px;box-shadow:none;background:none}\n.eight .me{background:#5a3a10;box-shadow:0 0 0 3px var(--go)}.eight .me b,.eight .me span{color:var(--go)}.eight .foe{background:#4a1426;box-shadow:0 0 0 3px var(--hot)}.eight small{display:inline-flex;gap:3px;margin-left:7px;vertical-align:2px}.eight u{width:9px;height:9px;border-radius:50%;background:var(--go);box-shadow:0 0 0 1px var(--ink)}.eight u.l{background:#8c1230}.eight i{font-style:normal;font-size:15px;color:#b98a8a;margin-left:7px}\n.flashes{display:flex;flex-direction:column;gap:10px;flex:1;justify-content:center}.flashes div:not(.mini){animation:slam .22s;background:#2e1731;padding:9px 11px;box-shadow:inset 0 0 0 3px #6e3a42}.flashes p{font-size:26px;margin-top:4px}.flashes small{display:block;font-size:19px;color:#e8d3c0}@keyframes slam{0%{transform:scale(1.5);opacity:0}}\n.rank{display:flex;gap:14px;align-items:center}.rank>canvas{flex:none;width:84px;height:84px}.rank>div{flex:1}.rank strong{font-weight:400;font-size:31px;line-height:1;display:block}.pts{position:relative;height:22px;background:var(--ink);box-shadow:0 0 0 3px var(--ink);margin-top:5px;overflow:hidden}.pts i{position:absolute;left:0;top:0;bottom:0;background:var(--go);box-shadow:inset 0 -6px #c9821c;transition:width .7s}.pts span{position:relative;display:block;text-align:center;font-size:18px;line-height:20px}\n.burst{animation:burst .6s}@keyframes burst{0%{transform:scale(.2) rotate(-30deg)}45%{transform:scale(1.5) rotate(8deg)}100%{transform:none}}\n#over.place h1{margin:0;font-size:min(15vw,64px)}#over.place>div{gap:7px}#over.place .eight{gap:3px}#over.place .eight li{min-height:33px;padding:1px 7px}#over.place .rank>canvas{width:72px;height:72px}#over.place .top4{color:var(--go)}#over.place.dark{background:linear-gradient(#0b061180,#0b0611f0 40%)}#over.lobby>div{justify-content:flex-start}#over.place>div{justify-content:flex-end}\n.coming{display:flex;gap:10px;align-items:center;text-align:left;background:#0b0611c0;padding:6px 9px;box-shadow:inset 0 0 0 2px #6e3a42}.coming p{flex:none;font-size:19px;line-height:1.05;max-width:112px}.coming span{display:block;color:#ff8a9e;font-size:23px}.coming .mini{flex:1;justify-content:flex-end}.coming .mini canvas{flex:0 1 38px}\n.film #view{position:absolute}.hd{display:flex;align-items:center;gap:14px;padding:0 4px 5px 0}.hd .nm{flex:0 1 auto;padding:0 2px}.hpb{position:relative;flex:1 1 96px;min-width:96px;height:15px}.hpb s,.hpb i{position:absolute;left:0;top:0;bottom:0;width:100%;background:var(--ink);box-shadow:0 0 0 3px var(--ink)}.hpb i{background:var(--c);box-shadow:inset 0 -5px #0003,inset 0 3px #fff5}.hpb u{position:absolute;top:-6px;width:0;height:0;border:7px solid transparent;border-top:14px solid #fff;border-bottom:0;transform:translateX(-7px);filter:drop-shadow(0 0 0 var(--ink)) drop-shadow(1px 1px 0 var(--ink)) drop-shadow(-1px 1px 0 var(--ink))}.hpb.fits u{animation:chew .24s infinite alternate}@keyframes chew{to{transform:translate(-7px,5px)}}.row .mvp{box-shadow:inset 0 0 0 3px #fff,0 0 0 2px var(--ink),0 0 0 5px var(--c)}.row .mvp b{font-size:23px;color:#fff;margin-top:6px}.why{font-size:23px}#dock .stake{font-size:26px}kbd{font:inherit;font-size:.62em;background:#fff4d6;color:#170d1f;text-shadow:none;padding:1px 7px 3px;margin-left:12px;box-shadow:0 0 0 2px #170d1f;vertical-align:3px;display:inline-block;line-height:1.1}\n.row .look{box-shadow:inset 0 0 0 3px #fff,0 0 0 2px var(--ink);transform:translateY(5px) scale(1.12);z-index:1}\n@media (max-height:640px) and (max-aspect-ratio:1/1){.card{min-height:70px}.card canvas{width:52px;height:52px}h1{font-size:64px}}\n@media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}\n</style><div id=\"pit\">\n<div id=\"view\"><canvas id=\"c\" role=\"img\" aria-label=\"A dark hole, seen from above\"></canvas><canvas id=\"t\" aria-hidden=\"true\"></canvas></div>\n<div id=\"hud\" hidden>\n  <div id=\"top\" class=\"side\"><div class=\"hd\"><span class=\"nm\"></span><span class=\"hpb\"><s></s><i></i><u></u></span></div><div class=\"row\"></div></div>\n  <div id=\"say\" aria-live=\"polite\"></div>\n  <div id=\"foot\">\n    <div id=\"info\" aria-live=\"polite\"></div>\n    <div id=\"low\" class=\"side\"><div class=\"hd\"><span class=\"nm\"></span><span class=\"hpb\"><s></s><i></i><u></u></span></div><div class=\"row\"></div></div>\n    <div id=\"dock\"></div>\n  </div>\n</div>\n<section id=\"over\"></section>\n<div id=\"hail\" aria-live=\"polite\"></div>\n</div>\n";
  const PAGE = function () {
/* THE PIT, the page: the stage, the noise, the numbers, and the few screens around a fight. */
{
const Pit = window.Pit, B = Pit.B, D = window.Draw, P = Pit.P, L = window.PitLink, K = window.PitLook, Lob = window.PitLobby, Look = window.Look, root = window.PIT_ROOT || document, inside = !!window.PIT_ROOT, $ = (id) => root.getElementById(id), skin = $('pit'), host = window.PIT_HOST || null, cv = $('c'), screen = cv.getContext('2d', { alpha: false }), tc = $('t'), tg = tc.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion: reduce)'), TAU = Math.PI * 2, { INK, GOLD } = D, rnd = (a = 1) => Math.random() * a, any = (l) => l[(rnd(l.length)) | 0], name = (k) => P.ORGANS[k].name, big = (o) => ['', '', 'big ', 'huge '][o.size] + name(o.k).toLowerCase(), Big = (o) => big(o).replace(/^./, (c) => c.toUpperCase());

const KEY = 'selfmutate.pit.v1'; let store = { name: '', quiet: false, last: null, climb: null, champ: null, out: 0, fights: 0 };
try { const q = JSON.parse(localStorage.getItem(KEY)); if (q && typeof q === 'object') store = Object.assign(store, q); } catch (e) { /* first visit */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* play on */ } };
if (typeof store.name !== 'string') store.name = ''; if (store.name && !Pit.name.get()) Pit.name.set(store.name); Object.defineProperty(store, 'name', { enumerable: true, configurable: true, get: () => Pit.name.get(), set: (v) => Pit.name.set(v) }); // one name for the whole game, kept in keep.js for (const k of ['last', 'champ']) if (store[k]) { const q = L.fit(store[k].organs); store[k] = q.organs.length ? { by: Album.tidy(store[k].by), organs: q.organs, week: +store[k].week || 0 } : null; }
// The body the last run ended with. The pit keeps that itself, the game doesn't.
function fromGame() { try { const q = L.fit(Pit.run.last()); return q.organs.length > 2 ? q.organs : null; } catch (e) { return null; } }

let reel = null; // a film is running in somebody else's box: { box, speed, quiet, done }
let g = null, base = null, eyes = [], VW = 0, VH = 0, Z = 3, LW = 130, LH = 240, TS = 1, CX = 65, CY = 112, CY0 = 112, painted = -1, seedOf = 7;
function fit() {
  VW = reel ? reel.box.clientWidth || 340 : innerWidth; VH = reel ? reel.box.clientHeight || 300 : innerHeight; const wide = !!reel || VW > VH * 1.05; Z = reel ? Math.max(1.5, Math.floor(Math.min(VW / 124, VH / 122) * 4) / 4) : Math.max(2, Math.floor(Math.min(VW / 130, (VH - (wide ? 24 : 250)) / (wide ? 124 : 122)) * 2) / 2); LW = Math.ceil(VW / Z); LH = Math.ceil(VH / Z); CX = Math.round(LW / 2); CY = CY0 = Math.round(wide ? LH / 2 : LH * 0.5 - 10);
  cv.width = LW; cv.height = LH; cv.style.width = `${LW * Z}px`; cv.style.height = `${LH * Z}px`; g = new D.Paint(LW, LH); TS = Math.min(2, devicePixelRatio || 1); tc.width = VW * TS; tc.height = VH * TS; painted = -1; skin.classList.toggle('wide', wide);
}
addEventListener('resize', fit);
function dig(R) { const r = Math.round(R); if (painted === r) return; const old = painted > 0 && stains.length ? stains : []; painted = r; base = K.hole(LW, LH, CX, CY, r, seedOf); eyes = K.crowd(LW, LH, CX, CY, r, seedOf); for (const q of old) stain(q, true); }

// ------------------------------------------------------------------------- noise
const play = (n, p = 1, x = 0) => { try { if (window.Sound && !demo && !(reel && reel.quiet)) Sound.play(n, Math.max(0, Math.min(1, p)), Math.max(-1, Math.min(1, x / 70))); } catch (e) { /* silence is fine */ } };
const music = (mood, danger = 0.4) => { try { if (window.Sound && !reel) Sound.music({ mood, danger, seed: 'pit' }); } catch (e) { /* fine */ } };
let ac = null; const NOTES = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31, 33, 36];
function ping(step, kind = 0, power = 1, deep = false) { if (store.quiet || demo || (reel && reel.quiet)) return; try { if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); const t = ac.currentTime, o = ac.createOscillator(), o2 = ac.createOscillator(), v = ac.createGain(), f = (deep ? 147 : 196) * 2 ** (NOTES[Math.max(0, Math.min(NOTES.length - 1, step))] / 12); o.type = kind ? 'triangle' : deep ? 'sawtooth' : 'square'; o2.type = 'sine'; o.frequency.setValueAtTime(f, t); o2.frequency.setValueAtTime(f * (kind ? 3 : 2), t); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime((kind ? 0.1 : deep ? 0.03 : 0.045) * power, t + 0.004); v.gain.exponentialRampToValueAtTime(0.0006, t + (kind ? 0.32 : 0.15)); o.connect(v); o2.connect(v); v.connect(ac.destination); o.start(t); o2.start(t); o.stop(t + 0.35); o2.stop(t + 0.35); } catch (e) { /* silence is fine */ } }

// -------------------------------------------------------------------------- mess
let bits = [], rings = [], words = [], cuts = [], fxs = [], pops = [], stains = [], shake = 0, kick = [0, 0], freeze = 0, flash = 0, flashC = '#fff', wild = 0, zoom = 1, zx = 0, zy = 0, look = { x: 0, y: 0 };
const gore = (x, y, n, colors, v, a = null, spread = TAU) => { for (let i = 0; i < n; i++) { const b = a === null ? rnd(TAU) : a + rnd(spread) - spread / 2, q = v * (0.3 + rnd(0.9)); bits.push({ x, y, z: 2, vx: Math.cos(b) * q, vy: Math.sin(b) * q, vz: 20 + rnd(55), c: any(colors), s: 1 + (rnd(1) < 0.4 ? 1 : 0) + (rnd(1) < 0.12 ? 1 : 0), left: 0.5 + rnd(0.7) }); } if (bits.length > 420) bits.splice(0, bits.length - 420); };
const ring = (x, y, c, to, dur = 0.35, wd = 3) => rings.push({ x, y, c, to, dur, t: 0, wd });
const word = (x, y, text, c = '#fff', size = 24, hold = 0.8) => { words.push({ x, y, text, c, size, t: 0, hold }); if (words.length > 9) words.shift(); };
const jolt = (n, a = null) => { if (calm.matches) return; shake = Math.min(9, Math.max(shake, n)); if (a !== null) kick = [Math.cos(a) * n, Math.sin(a) * n]; };
const stop = (s) => { freeze = Math.max(freeze, s); };
function stain(q, again) { if (!base) return; base.globalAlpha = 0.5; for (const [x, y, w] of q.l) { const u = Math.round(x + CX), v = Math.round(y + CY); if (Math.hypot(x, y) < painted + 1) { base.fillStyle = q.c; base.fillRect(u, v, w, 1); } } base.globalAlpha = 1; if (!again) { stains.push(q); if (stains.length > 60) stains.shift(); } }
const splat = (x, y, c, r) => { const l = []; for (let i = 0; i < 6 + r * 1.8; i++) { const a = rnd(TAU), d = rnd(1) ** 0.6 * r; l.push([x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, 1 + (rnd(1) < 0.4 ? 1 : 0)]); } stain({ l, c }); };
let sayLeft = 0; function say(text, small, secs = 1.8) { const b = $('say'); b.textContent = text; if (small) { const s = document.createElement('small'); s.textContent = small; b.append(s); } b.style.opacity = 1; sayLeft = secs; }

// ------------------------------------------------------------------------- the stage
// f is always a fight. `quiet` means nobody bites: they only circle, while you choose.
let f = null, demo = true, resting = true, only = -1, debt = 0, hurry = false, slowTo = 0, slowV = 1, plan = null, gapes = [0, 0], bulges = [[], []], sums = [null, null], C = [K.YOU, K.YOU], mine = 1, ended = 0, onEnd = null;
const you = (s) => s.n === mine;
function stage(a, b, seed, o = {}) { // a and b: { by, organs, hue }
  f = Pit.fight(a, b, seed, { short: !!o.short }); demo = !!o.demo; resting = !!o.resting; only = o.only === undefined ? -1 : o.only; mine = o.mine === undefined ? 1 : o.mine; debt = 0; ended = 0; onEnd = o.end || null; plan = o.plan || null; slowTo = 0; gapes = [0, 0]; bulges = [[], []]; sums = [fresh(), fresh()]; lens = 1; eyeAt = { x: 0, y: 0 }; bits = []; rings = []; words = []; cuts = []; fxs = []; pops = []; freeze = 0; flash = 0; wild = 0; hurry = false; const q = f.sides[1 - mine];
  C = []; C[mine] = o.both ? K.colors(tone(f.sides[mine])) : K.YOU; C[1 - mine] = K.colors(tone(q)); if (o.both && C[0] === C[1]) C[mine] = K.colors(Pit.HUES[(Pit.HUES.indexOf(tone(q)) + 2) % Pit.HUES.length]); if (!o.keep) { stains = []; painted = -1; seedOf = (seed >>> 0) % 100000; CY = CY0 - (skin.classList.contains('wide') ? 0 : o.lift || 0); /* on a phone the hole moves up when a lot of words stand below it */ }
}
const fresh = () => ({ shown: 0, end: 0, t: 9 }), tone = (s) => Pit.hueOf(s.by, s.all);
function remember() { for (const s of f.sides) { for (const q of [s.me].concat(s.me.body, s.w.shots, s.w.pals)) { q.px = q.x; q.py = q.y; } } for (const q of f.meat) { q.px = q.x; q.py = q.y; } }
function pace() { if (reel && !f.over && f.t >= slowTo) return reel.speed; if (hurry) return 3.4; if (resting) return 0.8; if (f.over) return 0.95; if (f.t < slowTo) return slowV; return 1.12; }
const slow = (v, secs) => { if (calm.matches) return; if (f.t < slowTo && slowV <= v) { slowTo = Math.max(slowTo, f.t + secs); return; } slowV = v; slowTo = f.t + secs; };

const bloodOf = (s) => { const t = C[s.n].t; return [t.skin, t.dark, '#8c1230', '#e0284a', t.light, '#b81f3f']; }, css = (s) => C[s.n].css;
const short = (v) => (v >= 1e6 ? `${(v / 1e6).toFixed(1)}M` : v >= 1e4 ? `${(v / 1e3).toFixed(1)}k` : String(Math.round(v)));
function react(e) {
  const s = f.sides[e.s === undefined ? 0 : e.s], x = s.foe, loud = !demo, own = you(s), red = bloodOf(x);
  if (e.t === 'lunge') { play('lunge', e.big ? 1 : 0.6, e.x); if (e.big) { slow(0.3, 0.3); play('roar', 0.8, e.x); } }
  if (e.t === 'chomp') { const a = s.me.a + Math.PI; look = { x: e.x, y: e.y }; gore(e.x, e.y, 14, red, 90, a, 2.4); splat(e.x, e.y, red[2], 6); play('chomp', 0.9, e.x); stop(0.045); jolt(3.2, s.me.a); const top = plan && Math.abs(plan.top - f.t) < 0.05; slow(top ? 0.32 : 0.6, top ? 0.6 : 0.3); if (top && loud) { wild = 1; zoomed = 1.16; } }
  if (e.t === 'skill' || e.t === 'whole') Object.assign(sums[s.n], { name: blow(e), fresh: true, shown: 0, was: 0, dy: 0 }); if (e.t === 'chomp') sums[s.n].base = s.dealt || 0;
  if (e.t === 'whole') { slow(0.34, 0.75); stop(0.12); wild = 1.3; zoomed = 1.18; ring(e.x, e.y, C[s.n].rim, 60, 0.5, 6); jolt(7, s.me.a); play('roar', 0.8, e.x); play('boom', 0.6, e.x); if (own) { flash = 0.25; flashC = GOLD; } }
  if (e.t === 'hit') { gore(e.x, e.y, 2, red, 45); if (rnd(1) < 0.5) play('hit', 0.3, e.x); }
  if (e.t === 'fire') { ping(e.step - 1, 0, own ? 1 : 0.8, !own); heat(s, s.me.spine[e.i]); }
  if (e.t === 'num') { const m = e.m, o = s.me.spine[e.i]; if (m || e.say) ping(e.step + 1, 1, 0.7, !own); if (o && loud) under(o, m ? `x${+m.toFixed(1)}` : e.say === 'poison' ? 'sick' : e.say ? e.say.replace('again', 'x2').replace(' x2', '') : flesh9(o), m ? 'mul' : e.say ? 'odd' : ''); }
  if (e.t === 'swipe') { cuts.push({ z: { shape: 'wedge', x: e.x, y: e.y, a: e.a, w: 1.7, r: e.r + 6 }, t: 0, c: C[s.n].rim }); play('shoot', 0.4, e.x); }
  if (e.t === 'sweep') { ring(e.x, e.y, C[s.n].rim, e.r + 2, 0.28, 3); play('tail', 0.5, e.x); } if (e.t === 'quills' || e.t === 'shoot') play('shoot', 0.35, e.x);
  if (e.t === 'lash') fxs.push({ k: 'lash', x: e.x, y: e.y, tx: e.tx, ty: e.ty, t: 0, d: 0.2, c: C[s.n].rim }); if (e.t === 'beam') { const b = e.x * Math.cos(e.a) + e.y * Math.sin(e.a), wall = -b + Math.sqrt(Math.max(0, b * b - e.x * e.x - e.y * e.y + (f.R + 5) ** 2)); fxs.push({ k: 'beam', x: e.x, y: e.y, a: e.a, l: Math.min(e.l, wall), w: e.w, t: 0, d: 0.24, c: own ? '#ff2f55' : C[s.n].t.mark }); play('charge', 0.5, e.x); }
  if (e.t === 'shout') { ring(e.x, e.y, '#cfd8ff', e.r, 0.3, 4); play('growl', 0.7, e.x); } if (e.t === 'throb') ring(e.x, e.y, '#a86ad0', e.r, 0.25, 3); if (e.t === 'acid') { gore(e.x, e.y, 8, ['#a6e34a', '#5fae2c', '#d8ff8a'], 50); play('spit', 0.4, e.x); }
  if (e.t === 'pal' || e.t === 'hatch') { play('birth', 0.6, e.x); gore(e.x, e.y, 9, ['#ff9fb6', '#ffe3ea', '#b9486c'], 60); } if (e.t === 'poof') gore(e.x, e.y, 6, ['#ffd23f', '#e0284a'], 50);
  if (e.t === 'guard') { ring(s.me.x, s.me.y, '#d3dcec', 18, 0.3, 3); play('wear', 0.5, s.me.x); }
  if (e.t === 'hushed') { word(e.x, e.y - 14, 'Stunned', '#cfd8ff', 24, 0.8); stop(0.04); }
  if (e.t === 'heal') { ring(e.x, e.y, '#ff8fa5', 18, 0.35, 3); word(e.x, e.y - 12, 'healed', '#ffb3c0', 20, 0.7); play('heal', 0.7); }
  if (e.t === 'shield') { ring(e.x, e.y, '#d3dcec', 20, 0.3, 4); gore(e.x, e.y, 10, ['#d3dcec', '#7f8db0', '#fff'], 80); play('crack', 0.9, e.x); jolt(5); stop(0.08); word(e.x, e.y - 14, 'Blocked', '#d3dcec', 28, 0.9); }
  if (e.t === 'parried') { ring(s.me.x, s.me.y, '#fff', 30, 0.3, 5); play('crack', 1, s.me.x); word(s.me.x, s.me.y - 16, 'Parried', '#d3dcec', 28, 0.9); }
  if (e.t === 'blast') { ring(e.x, e.y, '#ff8a3d', e.r, 0.35, 6); gore(e.x, e.y, 26, ['#ff8a3d', '#ffd23f', '#e0284a'], 140); play('boom', 0.8, e.x); jolt(5); }
  if (e.t === 'slip') { word(e.x, e.y - 14, 'Missed', '#fff', 28, 0.8); play('lunge', 0.6, e.x); }
  if (e.t === 'burst') { gore(e.x, e.y, 34, ['#a6e34a', '#5fae2c', '#d8ff8a', '#e0284a'], 130); ring(e.x, e.y, '#a6e34a', 30, 0.35, 5); splat(e.x, e.y, '#5fae2c', 13); play('squish', 1, e.x); word(e.x, e.y - 14, 'It bursts', '#c8ff6a', 24, 0.9); }
  if (e.t === 'torn') { // s has lost something
    const c = bloodOf(s); gore(e.x, e.y, 34, c, 130); splat(e.x, e.y, '#8c1230', 11); splat(e.x, e.y, c[1], 7); ring(e.x, e.y, '#fff', 24, 0.3, 4); play('rip', 0.9, e.x); play('squish', 0.7, e.x); jolt(5.5); stop(0.075); wild = Math.max(wild, 0.9); look = { x: e.x, y: e.y }; if (own && navigator.vibrate && loud) navigator.vibrate(18); row(s); }
  if (e.t === 'torn' && loud) word(e.x, e.y - 18, `${Big(e)} off`, own ? '#ff8a9e' : '#ffe98f', 23, 1);
  if (e.t === 'offline' || e.t === 'unnamed') { word(e.x, e.y - 26, `No longer ${e.name}`, own ? '#ff8a9e' : '#fff', 22, 1.3); }
  if (e.t === 'fits') { if (loud) say(own ? 'It fits' : 'You fit', own ? 'In one piece, probably.' : 'That\u2019s bad.', 1.5); play('growl', 1, e.x); wild = 1; zoomed = 1.12; }
  if (e.t === 'gulp') { gore(e.x, e.y, 46, bloodOf(x), 150); ring(e.x, e.y, '#fff', 46, 0.45, 6); play('eat', 1, e.x); play('boom', 0.9, e.x); jolt(9); stop(0.22); flash = 0.5; flashC = own ? GOLD : '#ff2347'; wild = 1.4; zoomed = 1.25; look = { x: s.me.x, y: s.me.y }; row(x); }
  if (e.t === 'slurp') { ping(2 + e.step, 0, 1, !own); play('squish', 0.7, e.x); gore(e.x, e.y, 9, bloodOf(x), 70); bulges[s.n].push({ t: 0 }); jolt(2); if (e.whole) play('chomp', 1, e.x); }
  if (e.t === 'grew') { play('grow', 1, e.x); play('wear', 1, e.x); for (let i = 0; i < 3; i++) ring(e.x, e.y, i % 2 ? '#fff' : C[s.n].rim, 20 + i * 12, 0.4 + i * 0.1, 4); gore(e.x, e.y, 26, ['#ffd23f', '#e0284a', '#fff3ad'], 100); jolt(5); wild = 1.2; if (loud && !reel && !(match && match.quick)) say(own ? `You have its ${name(e.k).toLowerCase()} now` : `It has your ${name(e.k).toLowerCase()} now`, '', 1.7); for (let i = 0; i < 5; i++) setTimeout(() => ping(4 + i * 2, 1, 1, !own), i * 60); row(s); }
  if (e.t === 'bank') { const q = sums[s.n]; q.end = e.n; q.t = 0; if (e.n > 100) play('boom', Math.min(1, 0.2 + e.n / 2500), e.x); }
}
let zoomed = 1, lens = 1, eyeAt = { x: 0, y: 0 };
function forward(real) {
  if (!f) return; if (freeze > 0) { freeze -= real; return; } debt += real * pace(); let n = 0;
  while (debt >= Pit.DT && n++ < 8) { debt -= Pit.DT; remember(); if (resting) for (const s of f.sides) s.hunger = 0; if (f.done) { ended += Pit.DT; for (const s of f.sides) if (!s.gone) { s.me.x = s.me.px; } if (ended > 0.1 && onEnd) { const go = onEnd; onEnd = null; go(); } continue; } Pit.step(f); for (const e of f.ev.slice()) react(e); if (f.done && !onEnd && demo && !resting) { f.done = false; showOff(); return; } }
  if (n > 7) debt = 0;
}

// ------------------------------------------------------------------------- drawing
const SX = (x) => (x + CX) * Z, SY = (y) => (y + CY) * Z;
function label(text, x, y, c, size) { tg.font = `${Math.round(size)}px Pix, monospace`; tg.textAlign = 'center'; tg.lineJoin = 'round'; tg.lineWidth = 6; tg.strokeStyle = INK; tg.strokeText(text, x, y); tg.fillStyle = c; tg.fillText(text, x, y); }
function paint(now, real) {
  dig(f.R); const k = freeze > 0 || f.done ? 1 : Math.min(1, debt / Pit.DT), dt = freeze > 0 ? 0 : real * (f.t < slowTo ? 0.6 : 1); shake *= 0.86 ** (real * 60); if (shake < 0.2) shake = 0; kick = kick.map((v) => v * 0.8 ** (real * 60)); const jx = Math.round((rnd(2) - 1) * shake + kick[0] * 0.5), jy = Math.round((rnd(2) - 1) * shake + kick[1] * 0.5), cx = CX + jx, cy = CY + jy;
  if (!jx && !jy) g.px.set(base.px); else for (let y = 0; y < LH; y++) { const v = B.clamp(y - jy, 0, LH - 1) * LW, from = Math.max(0, -jx), a = Math.max(0, jx); g.px.fill(base.px[v], y * LW, y * LW + LW); g.px.set(base.px.subarray(v + from, v + LW - a), y * LW + a); }
  wild = Math.max(0, wild - real * 0.9); K.watch(g, eyes, look.x + CX, look.y + CY, now, calm.matches ? 0 : Math.min(1, wild));
  for (const c of cuts) { c.t += dt; const u = c.t / 0.16; if (u < 1) D.slash(g, c.z, u, -cx, -cy, c.c); } cuts = cuts.filter((c) => c.t < 0.16);
  for (const s of f.sides) for (const q of s.w.slime) { const a = Math.min(1, (q.life - q.t) * 2), rr = q.r * Math.min(1, q.t * 8 + 0.3), u = q.x + cx, v = q.y + cy; g.where(u - rr, v - rr, u + rr, v + rr, '#7ec832', 0.5 * a, (x, y) => { const d = Math.hypot(x - u, y - v) + Math.sin(x * 0.9 + now / 200) + Math.cos(y * 0.8 - now / 260); return d < rr - 1.5 ? (d > rr - 3.2 ? 1.6 : 0.8) : 0; }); }
  for (const q of f.meat) if (!q.eaten) K.scrap(g, q, cx, cy, now, k);
  const order = f.sides.filter((s) => !s.gone && (only < 0 || s.n === only)).sort((a, b) => (f.over ? (a.n === f.over.win ? 1 : -1) : f.floor === a ? 1 : -1));
  for (const s of order) {
    const me = s.me, want = s.state === 'latch' ? 0.1 + 0.45 * Math.abs(Math.sin(now / 60)) : s.state === 'wind' ? 0.3 + 0.7 * (me.charge || 0) * (s.gulp ? 1.25 : 0.85) : s.state === 'lunge' ? (s.gulp ? 1.2 : 0.9) : s.state === 'feast' ? 0.5 + 0.6 * Math.abs(Math.sin(now / 75)) : s.state === 'eaten' ? 0.9 : s.state === 'stalk' ? 0.35 : 0.04 + Math.max(0, Math.sin(now / 500 + s.n * 2)) * 0.1; gapes[s.n] += (want - gapes[s.n]) * (1 - Math.exp(-real * 30));
    for (const b of bulges[s.n]) b.t += dt; bulges[s.n] = bulges[s.n].filter((b) => b.t < 0.16 * (me.body.length + 2)); K.body(g, s, cx, cy, now, { hot: !resting && !f.over && s.state !== 'latch' && Pit.coming(s).whole, c: C[s.n], k, gape: gapes[s.n], bulge: bulges[s.n].map((b) => b.t / 0.16) });
  }
  for (const s of f.sides) { if (only >= 0 && s.n !== only) continue; for (const q of s.w.pals) { const p = K.pos(q, k), x = p.x + cx, y = p.y + cy - Math.abs(Math.sin(now / 70 + q.wob)) * 2, t = C[s.n].t; D.dot(g, x, p.y + cy + 3, 3, '#05020866'); D.dot(g, x, y, 5, C[s.n].rim); D.dot(g, x, y, 4.1, INK); D.ball(g, x, y, 3.2, t); D.dot(g, x + Math.cos(q.a) * 1.6, y + Math.sin(q.a) * 1.6, 1.5, '#fff'); g.fillStyle = INK; g.fillRect(Math.round(x + Math.cos(q.a) * 2.2 - 0.5), Math.round(y + Math.sin(q.a) * 2.2 - 0.5), 1, 1); }
    for (const q of s.w.shots) { const p = K.pos(q, k), x = p.x + cx, y = p.y + cy, c = Math.cos(q.a) * 3, d = Math.sin(q.a) * 3; if (q.quill) { D.line(g, x - c, y - d, x + c, y + d, 3, INK); D.line(g, x - c, y - d, x + c, y + d, 1, C[s.n].rim); } else { D.dot(g, x, y, q.r + 1.4, C[s.n].rim); D.dot(g, x, y, q.r + 0.4, C[s.n].t.dark); D.dot(g, x, y, q.r * 0.55, '#fff'); } } }
  const paints = P.tool && P.tool.paint; if (paints) for (const s of f.sides) for (const e of s.w.fx || []) { if (!paints[e.k] || s.gone) continue; const o = e.on ? K.pos(e.on, k) : e, X = o.x + (e.on ? e.dx || 0 : 0) + cx, Y = o.y + (e.on ? e.dy || 0 : 0) + cy, t = C[s.n].t, c = e.sick ? { a: '#8fdc3a', b: '#efffb8', c: '#4f9a1e' } : you(s) ? { a: '#ffd23f', b: '#fff7d6', c: '#ff8a3d' } : { a: C[s.n].rim, b: '#ffffff', c: t.mark }, z = e.tx === undefined || e.on ? (e.k === 'hook' ? Object.assign({}, e, { x: X, y: Y }) : e) : Object.assign({}, e, { tx: e.tx + cx, ty: e.ty + cy, x: X, y: Y }); try { paints[e.k](g, z, X, Y, Math.min(1, e.t / e.life), c, -cx, -cy, now); } catch (x) { /* a shape this page can't draw */ } }
  for (const q of fxs) { q.t += dt; const u0 = Math.min(1, q.t / q.d), x = q.x + cx, y = q.y + cy; if (q.k === 'lash') { const u = Math.min(1, u0 * 2.5), X = q.tx + cx, Y = q.ty + cy, n = Math.sin(u0 * 9) * 7 * (1 - u0), px = -(Y - y), py = X - x, m = Math.hypot(px, py) || 1; for (const [wd, c] of [[5 - u0 * 3, INK], [3 - u0 * 2, q.c]]) { let lx = x, ly = y; for (let i = 1; i <= 8; i++) { const v = (i / 8) * u, s = Math.sin(v * Math.PI) * n, a = x + (X - x) * v + (px / m) * s, b = y + (Y - y) * v + (py / m) * s; D.line(g, lx, ly, a, b, wd, c); lx = a; ly = b; } } } else { const wd = q.w * (1 - u0) + 1, X = x + Math.cos(q.a) * q.l, Y = y + Math.sin(q.a) * q.l; D.line(g, x, y, X, Y, wd + 3, q.c); D.line(g, x, y, X, Y, wd, '#fff'); } } fxs = fxs.filter((q) => q.t < q.d);
  for (const b of bits) { b.left -= dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.vz -= 190 * dt; if (b.z < 0) { if (rnd(1) < 0.3 && b.s > 1) stain({ l: [[b.x, b.y, b.s]], c: b.c }, true); b.z = 0; b.vz = 0; b.vx *= 0.6; b.vy *= 0.6; b.left -= dt * 2; } g.fillStyle = b.c; g.fillRect(Math.round(b.x + cx), Math.round(b.y + cy - b.z), b.s, b.s); } bits = bits.filter((b) => b.left > 0);
  for (const r of rings) { r.t += dt; const u = Math.min(1, r.t / r.dur); if (u < 1) D.hoop(g, r.x + cx, r.y + cy, Math.max(0.5, r.to * (1 - (1 - u) ** 3)), r.wd * (1 - u), r.c, 1 - u); } rings = rings.filter((r) => r.t < r.dur);
  screen.putImageData(g.image, 0, 0);
  if (flash > 0) { screen.globalAlpha = Math.min(0.5, flash) * (calm.matches ? 0.3 : 1); screen.fillStyle = flashC; screen.fillRect(0, 0, LW, LH); screen.globalAlpha = 1; flash -= real * 3; }
  { const want = calm.matches || resting ? 1 : zoomed; if (freeze <= 0 && f.t >= slowTo && !f.over) zoomed += (1 - zoomed) * Math.min(1, real * 3); if (f.over && f.over.done) zoomed += (1.1 - zoomed) * Math.min(1, real * 2); { let x0 = 99, x1 = -99, y0 = 99, y1 = -99; for (const s of f.sides) if (!s.gone && (only < 0 || only === s.n)) for (const q of [s.me].concat(s.me.body)) { x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); } const fits = B.clamp(Math.min((LW * 0.94) / (x1 - x0 + 26), (LH * (skin.classList.contains('wide') ? 0.95 : 0.52)) / (y1 - y0 + 26)), 1, calm.matches ? 1 : 1.42), u = 1 - Math.exp(-real * 1.8); lens += (fits - lens) * u; eyeAt.x += ((x0 + x1) / 2 - eyeAt.x) * u; eyeAt.y += ((y0 + y1) / 2 - eyeAt.y) * u; } // the camera keeps both in the picture and comes as close as it can
    zoom += (want - zoom) * (1 - Math.exp(-real * 9)); const near = zoomed > 1.03 ? look : eyeAt; zx += (SX(near.x) - zx) * 0.12; zy += (SY(near.y) - zy) * 0.12; $('view').style.transformOrigin = `${zx.toFixed(1)}px ${zy.toFixed(1)}px`; $('view').style.transform = zoom * lens > 1.004 ? `scale(${(zoom * lens).toFixed(3)})` : ''; }
  tg.setTransform(TS, 0, 0, TS, 0, 0); tg.clearRect(0, 0, VW, VH); if (demo) { words = []; pops = []; return; }
  for (const n of pops) { n.t += real; const u = n.t / 0.75, s = u < 0.12 ? 0.6 + u * 5 : 1.2 - Math.min(0.2, u - 0.12); tg.globalAlpha = Math.min(1, (1 - u) * 3); label(n.text, SX(n.x), SY(n.y) - u * 22, n.c, n.size * s); } tg.globalAlpha = 1; pops = pops.filter((n) => n.t < 0.75);
  for (const n of words) { n.t += real; const u = Math.min(1, n.t / 0.07); if (n.t < n.hold) { tg.globalAlpha = Math.min(1, (n.hold - n.t) * 5); label(n.text, Math.max(64, Math.min(VW - 64, SX(n.x))), SY(n.y) - Math.min(1, n.t * 3) * 20, n.c, n.size * (1.5 - 0.5 * u)); tg.globalAlpha = 1; } } words = words.filter((n) => n.t < n.hold);
  if (!resting) for (const s of f.sides) total(s, real);
}
const flesh9 = (o) => { const d = (o.did || 0) - (o.told || 0); o.told = o.did || 0; return d >= 1 ? short(d) : ''; }; // what it took just now
const blow = (e) => (e.t === 'whole' ? 'All at once' : `${Big(e)}${e.n > 1 ? ` x${e.n}` : ''}`);
// Climbs while the chain runs, above the one it belongs to. It counts flesh, the same flesh as the bars and the numbers under the organs, so that everything on the screen adds up.
let at8 = [null, null];
function total(s, real) {
  const q = sums[s.n], n = f.over || !q.name ? 0 : (s.dealt || 0) - (q.base || 0), on = n >= 1 && (s.w.sum.n >= 1 || s.state === 'latch'); if (on) { q.shown += (n - q.shown) * Math.min(1, real * 20); q.beat = n > (q.was || 0) + 0.5 ? 1 : Math.max(0, (q.beat || 0) - real * 7); q.was = n; q.end = n; q.t = 0; } else { q.was = 0; q.shown = 0; q.t += real; } const v = on ? q.shown : q.end, u = on ? 0 : q.t / 0.8; at8[s.n] = null; if (!on && (u >= 1 || !(q.end >= 1))) return;
  if (on && q.fresh) { q.fresh = false; const e = s.foe.me.body[s.foe.me.body.length - 1] || s.foe.me, d = Math.hypot(e.x, e.y) || 1; q.x = e.x + (e.x / d) * 17; q.y = e.y + (e.y / d) * 13 + (you(s) ? -7 : 7); } const size = Math.min(76, 24 + Math.log10(1 + v) * 21) * (1 + (on ? (q.beat || 0) * 0.13 : 0.3 * Math.max(0, 1 - u * 6))), x = B.clamp(SX(q.x || 0), 84, VW - 84); let y = SY(q.y || 0) - (on ? 0 : u * 26);
  const o = at8[1 - s.n]; if (o && Math.abs(o.x - x) < 150) q.dy = you(s) ? Math.min(q.dy || 0, o.y - 84 - y) : Math.max(q.dy || 0, o.y + 84 - y); y += q.dy || 0; { const w8 = skin.classList.contains('wide'); y = B.clamp(y, (w8 ? 8 : 112) + size * 0.86 + 20, VH - (w8 ? 24 : 236)); } at8[s.n] = { x, y }; // never on top of the other one's, and once moved it stays there
  tg.globalAlpha = on ? 1 : Math.min(1, (1 - u) * 3); label(q.name, x, y - size * 0.86, you(s) ? '#ffe98f' : css(s), 22); label(short(v), x, y, on ? (you(s) ? '#fff' : css(s)) : you(s) ? GOLD : css(s), size); tg.globalAlpha = 1;
}

// ------------------------------------------------------------------- the two rows of organs
let picked = null, onSwap = null; // picked: an index in your row
const el = (tag, str, cls) => { const e = document.createElement(tag); if (str) e.textContent = str; if (cls) e.className = cls; return e; };
const mini = (l) => { const d = el('div', '', 'mini'); for (const o of l) d.append(cellOf(o)); return d; };
const cellOf = (o) => K.cell(o, document.createElement('canvas'));
function row(s, numbers) { // builds it once per body, afterwards only what changed
  const box = $(you(s) ? 'low' : 'top'), list = box.querySelector('.row'), key = s.all.map((o) => o.k + o.size).join() + mine; { const nm = L.title(s.all), who8 = s.by ? L.own(s.by) + ' body' : you(s) ? 'Yours' : 'Nobody\u2019s'; box.querySelector('.nm').textContent = nm ? `${s.by || (you(s) ? 'You' : 'Somebody')}: ${nm}` : who8; } box.style.setProperty('--c', css(s));
  if (list.dataset.key !== key) { list.dataset.key = key; const all = Pit.skills(s.all).flatMap((q) => [q].concat(q.more)), first = new Set(all.map((q) => q.from)), end = Math.max(-1, ...all.map((q) => q.to)); if (all.length && end < s.all.length - 1) first.add(end + 1); first.delete(0); list.replaceChildren(...s.all.map((o, i) => { const b = el('button', '', first.has(i) ? 'g' : ''); b.type = 'button'; b.append(cellOf(o), el('i')); b.addEventListener('click', () => tap(s, i)); b.setAttribute('aria-label', `${Big(o)}. ${Pit.does(o.k)}`); return b; })); }
  [...list.children].forEach((b, i) => { const o = s.all[i]; o.cell = b; b.classList.toggle('off', !!o.lostAt || !s.me.spine.includes(o)); b.classList.toggle('pick', you(s) && picked === i); b.classList.toggle('new', !!(you(s) && onSwap && swap && (i === swap[0] || i === swap[1]))); if (numbers) { let n = b.querySelector('b'); if (!n) { n = el('b'); b.append(n); } n.textContent = o.did >= 1 ? short(o.did) : o.tries > 2 && Pit.reach[o.k] ? '0' : ''; n.style.animation = 'none'; n.className = o.did >= 1 ? '' : 'zero'; } b.classList.toggle('mvp', !!numbers && o.did >= 1 && o.did === Math.max(...s.all.map((q) => q.did || 0))); });
}
// All the flesh somebody has left, on one scale for both. The tooth stands where it fits into the other one's mouth: when the bar gets there, it's over.
function flesh8() { const most = Math.max(f.sides[0].start, f.sides[1].start); for (const s of f.sides) { const h = $(you(s) ? 'low' : 'top').querySelector('.hpb'); if (!h) continue; const v = [s.start, f.over && f.over.win !== s.n ? 0 : Pit.flesh(s), Math.min(s.start, Pit.T.fits * Pit.flesh(s.foe))].map((q) => Math.round((1000 * q) / most) / 10), key = v.join(); if (h.dataset.v === key) continue; h.dataset.v = key; h.children[0].style.width = `${v[0]}%`; h.children[1].style.width = `${v[1]}%`; h.children[2].style.left = `${v[2]}%`; h.children[2].style.display = f.over ? 'none' : ''; h.classList.toggle('fits', !f.over && !resting && v[1] < v[2] * 1.5); } }
function bars() { flesh8(); for (const s of f.sides) for (const o of s.all) if (o.cell) { const v = Math.max(0, Math.round((100 * o.hp) / o.cap)); if (o.bar !== v) { o.bar = v; o.cell.querySelector('i').style.width = `${v}%`; } } }
function under(o, text, cls) { if (!o.cell) return; let n = o.cell.querySelector('b'); if (!n) { n = el('b'); o.cell.append(n); } n.textContent = text; n.className = cls; n.style.animation = 'none'; void n.offsetWidth; n.style.animation = 'fade 1.1s forwards'; }
function turns() { // whose turn it is inside each body: the skill that goes off with the next bite
  for (const s of f.sides) { if (s.state === 'latch' || f.over || resting) { if (s.lit) { s.lit = ''; for (const o of s.all) if (o.cell) o.cell.classList.remove('next', 'all'); } continue; } const q = Pit.coming(s), key = `${q.from},${q.to},${q.whole},${s.me.spine.length}`; if (s.lit === key) continue; s.lit = key; const on = new Set([q].concat(q.more).flatMap((m) => s.me.spine.slice(m.from, m.to + 1))); for (const o of s.all) if (o.cell) { o.cell.classList.toggle('next', on.has(o) && !q.whole); o.cell.classList.toggle('all', on.has(o) && q.whole); } }
}
function heat(s, o) { if (!o || !o.cell || demo) return; const b = o.cell; b.classList.remove('hot'); void b.offsetWidth; b.classList.add('hot'); }
const tell = (o) => `${Big(o)}: ${Pit.does(o.k)}.${Pit.nasty(o.k) ? ' ' + Pit.nasty(o.k) : ''}`;
function tap(s, i) {
  const o = s.all[i]; play('click', 0.6); if (!you(s) || !onSwap) { note(tell(o)); return; }
  if (picked === null) { picked = i; note(tell(o)); } else if (picked === i) { picked = null; note(''); } else { const a = picked; picked = null; note(''); onSwap(a, i); } row(s);
}
const note = (t) => { $('info').textContent = t || ''; };
function dock(...kids) { $('dock').replaceChildren(...kids.filter(Boolean)); }
const button = (str, go, cls = 'b') => { const b = el('button', str, cls); b.type = 'button'; b.onclick = go; return b; };
const link = (str, go) => button(str, go, 't');
// A long name makes the headline smaller. It never breaks in the middle
const ruler = document.createElement('canvas').getContext('2d');
function shrink(h) { try { h.style.fontSize = ''; const s = getComputedStyle(h), px = parseFloat(s.fontSize), room = h.clientWidth; if (!room || !px) return; ruler.font = `${s.fontWeight} ${px}px ${s.fontFamily}`; const most = Math.max(...h.textContent.split(/\s+/).map((t) => ruler.measureText(t).width)); if (most > room) h.style.fontSize = `${Math.floor(px * room / most * 0.97)}px`; } catch (e) { /* then it stays big */ } }
function panel(dark, ...kids) { const d = el('div'); d.append(...kids.filter(Boolean)); $('over').className = dark ? 'dark' : ''; $('over').replaceChildren(d); $('over').hidden = false; $('over').scrollTop = 0; $('hud').hidden = true; }
const hud = () => { $('over').hidden = true; $('over').replaceChildren(); $('hud').hidden = false; };
const muteLink = () => link(store.quiet ? 'Sound on' : 'Sound off', (e) => { store.quiet = !store.quiet; save(); try { Sound.mute(store.quiet); } catch (x) { /* fine */ } e.currentTarget.textContent = store.quiet ? 'Sound on' : 'Sound off'; });
const wake = () => { try { if (window.Sound) { Sound.wake(); Sound.mute(store.quiet); } } catch (e) { /* fine */ } };

// ----------------------------------------------------------------------- before a fight
// match: { foe: { by, organs, seed }, organs (yours), tries, won(r), lost(r), title, back }
let match = null, swap = null, result = null;
const ME = () => ({ by: store.name, organs: match.organs });
function face(m) { // the two look at each other, and you may change one thing
  match = m; swap = null; picked = null; result = null; hurry = false; const now = () => (swap ? Pit.swapped(match.organs, swap[0], swap[1]) : match.organs), show = (keep) => { stage(m.foe, { by: store.name, organs: now() }, m.foe.seed, { resting: true, keep }); row(f.sides[0]); row(f.sides[1]); bars(); };
  onSwap = (i, j) => { const same = swap && ((swap[0] === i && swap[1] === j) || (swap[0] === j && swap[1] === i)); if (same) swap = null; else swap = [i, j]; show(true); play('wear', 0.5); text(); };
  const line = el('p'), go = button('Fight', () => { match.organs = now(); onSwap = null; note(''); fight(); }), text = () => { go.disabled = !!(m.tries && !swap); line.textContent = swap ? 'Changed. Tap the same two to undo it.' : m.tries ? 'Swap two. The same again ends the same.' : 'You may swap two of yours. Once.'; }; text();
  hud(); show(); music('roam', 0.3); if (m.title) say(m.title, m.sub || '', m.scout ? 1.5 : 2.2); const ready = () => { dock(line, go); note(['One skill per bite, front to back. Then everything at once.', 'Teeth take the last one. The rest hits what is closest.', 'Helpers stand in front of their weapon.'][store.fights] || ''); };
  if (m.scout) scout(m, ready); else ready();
}
function scout(m, then) { // three seconds to look at it, organ by organ. A tap ends it.
  const hold2 = onSwap, s0 = f.sides[0], n = s0.all.length, each = Math.min(650, 3000 / n); let i = -1, over2 = false; onSwap = null; const end = () => { if (over2) return; over2 = true; if (match !== m) return; for (const o of f.sides[0].all) if (o.cell) o.cell.classList.remove('look'); onSwap = hold2; then(); };
  const tick = () => { if (over2 || match !== m) return; i++; const l = f.sides[0].all; if (i) l[i - 1].cell.classList.remove('look'); if (i >= n) { end(); return; } const o = l[i], q = f.sides[0].me.body[i]; o.swing = 0.22; o.cell.classList.add('look'); note(`${Big(o)}: ${Pit.does(o.k)}`); if (q) { ring(q.x, q.y, '#fff', 13, 0.3, 2); look = { x: q.x, y: q.y }; } ping(i, 0, 0.7, true); setTimeout(tick, each); };
  dock(el('p', `Have a look at ${m.foe.by || 'it'}.`), button('Seen enough', end, 'q')); setTimeout(tick, 700);
}
function fight() {
  const m = match, a = m.foe, b = ME(); wake(); store.fights++; save(); result = Pit.result(a, b, m.foe.seed, true, m); result.top = 0; // it is worked out before you see it, so the page knows when to hold its breath
  { const q = Pit.fight(a, b, m.foe.seed, m); let best = -1, n = 0, at = 0, sumN = 0; while (!q.over && n++ < 3000) { Pit.step(q); for (const e of q.ev) { if (e.t === 'chomp') { at = q.t; sumN = 0; } if (e.t === 'torn' && at) { sumN += 1; } if (e.t === 'bank') { const v = e.n * (1 + sumN); if (v > best) { best = v; result.top = at; result.bank = e.n; result.topOf = e.s; } } } } }
  stage(a, b, m.foe.seed, { short: m.short, plan: { top: result.top }, end: () => after() }); row(f.sides[0]); row(f.sides[1]); bars(); dock(el('p', 'Hold anywhere to hurry it up.', 'dim'), store.fights > 1 ? link('Skip it', jump) : null); hud(); music('fight', 0.7); play('roar', 0.6); look = { x: 0, y: 0 };
}
function jump() { let n = 0; while (!f.done && n++ < 4000) Pit.step(f); bits = []; pops = []; words = []; freeze = 0; for (const s of f.sides) row(s); if (onEnd) { const go = onEnd; onEnd = null; go(); } }
function after() { // who ate whom, and what would have changed it
  const m = match, r = result, won = r.win === 1; if (!m) return; m.tries = (m.tries || 0) + 1; music('off'); resting = false; $('say').style.opacity = 0; sayLeft = 0; row(f.sides[0], true); row(f.sides[1], true); play(won ? 'win' : 'dead', 0.8);
  if (m.quick) { m.over(r); return; }
  const lines = L.remarks(r, 1), head = el('h2', won ? `Yours ate ${m.foe.by ? L.own(m.foe.by) : 'it'}` : `${m.foe.by ? L.own(m.foe.by) : 'It'} ate yours`), fact = el('p', lines[0] || ''); m.log = { a: m.foe.organs, b: m.organs, seed: m.foe.seed, win: r.win, line: lines[0] || '' };
  if (won) { m.won(r, head, fact); return; }
  const hook = el('p', 'Looking for the swap\u2026', 'hook'), box = el('div', '', 'two'); m.lost(r, box); dock(head, fact, hook, box); search(m, hook);
}
function search(m, hook) { // tries every swap there is, a few at a time
  const it = Pit.swaps(m.foe, { organs: m.organs }, m.foe.seed, 1, m), good = []; let n = 0; const mine2 = m; const go = () => { if (match !== mine2 || !hook.isConnected) return; const t0 = performance.now(); for (;;) { const q = it.next(); if (q.done) { m.good = good; if (m.once) { const g2 = good[0], x = m.organs; hook.textContent = g2 ? `Your ${name(x[g2[0]].k).toLowerCase()} and your ${name(x[g2[1]].k).toLowerCase()} the other way round, and you\u2019d have won.` : 'No swap would have saved you.'; } else hook.textContent = good.length ? (good.length > 1 ? `${L.num(good.length).replace(/^./, (c) => c.toUpperCase())} swaps would have won that. Find one.` : 'One swap would have won that. Only one.') : 'No single swap wins that. Two might.'; hook.classList.toggle('on', good.length > 0); return; } n++; if (q.value.win) good.push([q.value.i, q.value.j]); if (performance.now() - t0 > 14) break; } setTimeout(go, 16); }; setTimeout(go, 60);
}
const again = (m) => face(Object.assign({}, m, { title: '' }));

const hail = (D) => { const b = $('hail'); b.textContent = D.name; b.append(el('small', D.line)); b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); play('win', 1); play('roar', 0.7); flash = 0.5; flashC = GOLD; jolt(7); wild = 1.4; for (let i = 0; i < 7; i++) setTimeout(() => ping(3 + i * 2, 1, 1), i * 70); };
// ------------------------------------------------------------------------- six picks
function draft(o) { // o: { seed, weight, done(organs), title }
  const deals = L.draft(o.seed, o.weight, o.picks || 6); let mineNow = o.have || [], i = 0; onSwap = null; stage({ organs: [] }, { by: store.name, organs: mineNow }, o.seed, { resting: true, only: 1 }); look = { x: 0, y: 0 };
  const show = () => {
    const cards = deals[i].map((q) => { const same = mineNow.filter((z) => z.k === q.k && z.size === q.size).length, need = q.size === 1 ? 2 : 1, b = button('', () => { wake(); demo = false; const new8 = L.makes(mineNow, q.k), r = L.eat(mineNow, q); mineNow = r.organs; grow(r, q, new8); i++; if (i < deals.length) show(); else setTimeout(() => o.done(mineNow), 750); if (i >= deals.length) for (const z of $('over').querySelectorAll('.card')) z.disabled = true; }, 'card'), t = el('span', Big(q)); t.append(el('small', Pit.does(q.k) + (Pit.nasty(q.k) ? `. ${Pit.nasty(q.k)}` : ''))); b.append(cellOf(q), t); const D8 = L.makes(mineNow, q.k), near8 = null; if (D8) { b.classList.add('three', 'named'); t.append(el('em', `Makes it ${D8.name}`)); } else if (near8) t.append(el('em', `Two of three for ${near8.name}`, 'near')); if (q.size < 3 && same >= need) { b.classList.add('three'); t.append(el('em', q.size === 1 ? 'Third one. They fuse' : 'Second big one. They fuse')); } return b; });
    const bar = el('div', '', 'mini'); for (const q of mineNow) bar.append(cellOf(q)); for (let n = 0; n < deals.length - i && mineNow.length + n < 10; n++) bar.append(el('u')); panel(false, el('h3', i ? `${deals.length - i} to go` : o.title || 'Make a body'), bar, el('p', i ? 'It goes on the end.' : 'Eat one of three, six times. In that order.', 'dim'), deals.goal && deals.goal.tip ? el('p', `${deals.goal.name}: ${deals.goal.tip.replace(/^./, (c) => c.toLowerCase())}.`, 'goal') : null, ...cards); $('over').classList.add('draft');
  };
  const grow = (r, q, D8) => { if (D8) setTimeout(() => { hail(D8); }, 260); const s = f.sides[1], end = s.me.body[s.me.body.length - 1] || s.me; stage({ organs: [] }, { by: store.name, organs: mineNow }, o.seed, { resting: true, only: 1, keep: true }); const z = f.sides[1]; z.me.x = s.me.x; z.me.y = s.me.y; z.me.a = s.me.a; z.me.body.forEach((p, n) => { const from = s.me.body[n] || end; p.x = from.x; p.y = from.y; p.a = from.a || 0; }); const at = z.me.body[z.me.body.length - 1] || z.me; play('eat', 1); ping(3 + i * 2, 1, 1); if (r.fused) { play('grow', 1); say(Big(r.fused), 'Three of a kind', 1.4); jolt(5); } gore(at.x, at.y, 22, ['#ffd23f', '#e0284a', '#fff3ad'], 90); ring(at.x, at.y, GOLD, 22, 0.35, 4); wild = 1; for (const s2 of z.me.spine) s2.swing = 0.22; };
  music('roam', 0.2); show();
}

// ------------------------------------------------------------------------ the lobby
let pit = null; // eight bodies, while they are at it
const seatOf = (i) => pit.seats[i], meIn = () => pit.seats.find((q) => q.me), who = (s) => (s.me ? 'You' : s.by);
function lobby(organs, o = {}) { keepBody(organs); save(); pit = Lob.open({ by: store.name, organs }, window.DEAD, (rnd(2 ** 30)) | 0, Pit.rank.get().rank); pit.first = organs; pit.done = o.done || null; pit.world = o.world || 0; table(); }
function rows8(cls) { // the eight, in the order they stand in
  const p = pit, g = 8 >> p.round, foe = p.round < 3 ? Lob.pairs(p)[Lob.mineIs(p)].find((i) => !seatOf(i).me) : -1, l = el('ol', '', `eight ${cls || ''}`); p.order.forEach((i, n) => { const s = seatOf(i), nm = L.title(s.organs), li = el('li', '', `${s.me ? 'me' : i === foe ? 'foe' : ''}${n && n % (p.round > 2 ? 4 : g) === 0 ? ' cut' : ''}`), t = el('span', who(s)), pip = el('small'); for (const c of s.path) pip.append(el('u', '', c === 'W' ? 'w' : 'l')); t.append(pip); if (s.from === 'bot' && cls === 'end') t.append(el('i', 'bot')); if (nm) t.append(el('em', nm)); li.append(el('b', p.round > 2 ? String(n + 1) : ''), t, mini(s.organs)); l.append(li); }); return l;
}
function table() {
  const p = pit, pair = Lob.pairs(p)[Lob.mineIs(p)], foe = seatOf(pair.find((i) => !seatOf(i).me)), me8 = meIn(); demo = true; onSwap = null; stage({ organs: [] }, { by: store.name, organs: me8.organs }, p.seed + p.round, { resting: true, only: 1, keep: p.round > 0 }); music('roam', 0.3);
  panel(true, el('h2', ['Eight go down', 'Round two', 'Last round'][p.round]), el('p', p.round ? Lob.stake(p) : `${Lob.stake(p)} Whoever loses pays with an organ.`), rows8(), el('p', 'The other seven died in test runs, played by a bot. Real ones will come.', 'dim small'), button(`Look at ${foe.by}`, () => { wake(); meetSeat(foe); })); $('over').classList.add('lobby');
}
function meetSeat(foe) {
  const p = pit, i = Lob.mineIs(p), first = seatOf(Lob.pairs(p)[i][0]).me, me8 = meIn(); demo = false;
  const over8 = (r) => { me8.organs = match.organs.slice(); const e = Lob.settle(p, i, first ? Object.assign({}, r, { win: 1 - r.win, f: { sides: [r.f.sides[1], r.f.sides[0]] } }) : r); return e; };
  face({ foe: { by: foe.by, organs: foe.organs, seed: Lob.seedFor(p, i) }, organs: me8.organs, tries: 0, once: true, scout: true, title: foe.by, sub: Lob.stake(p),
    won: (r, head, fact) => { const e = over8(r); dock(head, fact, e.prize ? el('p', `You have its ${big(e.prize)} now.${e.fused ? ` And it fused: ${big(e.fused)}.` : ''}`, 'gold') : null, button('And the others?', meanwhile)); },
    lost: (r, box) => { const e = over8(r), q = e.prize && me8.gone.includes(e.prize); box.append(button('And the others?', meanwhile)); setTimeout(() => { const h = $('dock').querySelector('.hook'); if (h && q) h.after(el('p', `It kept your ${big(e.prize)}.`, 'pink')); }, 0); } });
}
function meanwhile() { // three fights at once, in a flash
  const p = pit, mine8 = Lob.mineIs(p), l = []; for (let i = 0; i < 4; i++) if (i !== mine8) l.push(Lob.settle(p, i, Lob.fightOf(p, i))); match = null; const more = Lob.next(p), box = el('div', '', 'flashes'), go = button(more ? 'Next round' : 'So who is where?', () => (more ? table() : placed())); go.style.visibility = 'hidden'; panel(true, el('h2', 'Meanwhile'), box, go); $('over').classList.add('lobby');
  l.forEach((e, n) => setTimeout(() => { const x = seatOf(e.win), y = seatOf(e.lose), d = el('div'), t = el('p', `${x.by} ate ${y.by}`); if (e.prize) t.append(el('small', `and has ${L.own(y.by)} ${big(e.prize)} now`)); d.append(mini(x.organs), t); box.append(d); const quiet2 = demo; demo = false; play('chomp', 0.8, (n - 1) * 30); play('squish', 0.6); ping(n * 2, 0, 1, true); demo = quiet2; if (n === l.length - 1) go.style.visibility = ''; }, 260 + n * 520));
}
function placed() { // first to eighth, and what it does to your name
  const p = pit, n = Lob.place(p), paid = Pit.rank.add(Lob.points(n, Pit.rank.get().rank), n), was = paid.before, gain = paid.points, now = { rank: paid.after.rank, pts: paid.after.pts, up: paid.up, down: paid.down }, R = Lob.RANKS, [title, text] = Lob.PLACES[n - 1], top = n < 5, me8 = meIn(); keepBody(me8.organs); save(); demo = false; music('off');
  stage({ organs: [] }, { by: store.name, organs: me8.organs }, p.seed, { resting: true, only: 1, keep: true }); demo = false; play(top ? 'win' : 'dead', 1); if (top) for (let i = 0; i < 9 - n * 2; i++) setTimeout(() => { const a = rnd(TAU); gore(Math.cos(a) * 30, Math.sin(a) * 30, 30, ['#ffd23f', '#fff3ad', '#e0284a'], 150); ping(4 + i * 2, 1, 1); }, i * 130);
  const face8 = K.badge(was.rank, el('canvas')), bar = el('div', '', 'pts'), fill = el('i'), num8 = el('span'), name8 = el('strong', R[was.rank].name), line = el('p', '', 'dim'), h = el('h1', title, top ? 'top4' : ''), sign = (v) => (v > 0 ? `+${v}` : String(v)), show = (rank, pts) => { const need = R[rank].need || 100; fill.style.width = `${Math.min(100, (100 * pts) / need)}%`; num8.textContent = `${pts}${R[rank].need ? ` / ${R[rank].need}` : ''}`; name8.textContent = R[rank].name; }; bar.append(fill, num8); show(was.rank, was.pts);
  const box = el('div', '', 'rank'), side8 = el('div'); side8.append(name8, bar, line); box.append(face8, side8); line.textContent = gain ? `${sign(gain)} points` : ''; line.className = gain > 0 ? 'gold' : 'pink';
  panel(true, h, el('p', text, 'lead'), box, rows8('end'), button(pit.done ? 'Done' : 'New body', () => { const d = pit.done; pit = null; if (d) d({ place: n, rank: paid.after }); else begin(); }), (() => { const two = el('div', '', 'two'); two.append(link('Same body again', () => lobby(p.first, { done: p.done })), window.Album ? link('Send it', () => send({ organs: me8.organs, by: store.name })) : el('span'), pit.done ? el('span') : link('Back up', home)); return two; })()); $('over').classList.add('lobby', 'place');
  setTimeout(() => { if (now.up || now.down) { fill.style.width = now.up ? '100%' : '0%'; setTimeout(() => { K.badge(now.rank, face8); face8.classList.add('burst'); show(now.rank, now.pts); play(now.up ? 'grow' : 'lose', 1); if (now.up) { play('roar', 0.8); flash = 0.6; flashC = GOLD; jolt(8); for (let i = 0; i < 6; i++) setTimeout(() => ping(4 + i * 2, 1, 1), i * 60); } line.textContent = `${now.up ? 'You are now a' : 'Back to being a'} ${R[now.rank].name.toLowerCase()}. ${R[now.rank].say}`.replace('a mother', 'the mother').replace('a glorious', 'a glorious'); }, 750); } else show(now.rank, now.pts); ping(top ? 8 : 0, 1, 1); }, 650);
}
const begin = () => draft({ seed: (rnd(2 ** 31)) | 0, weight: 6, title: 'Make a body', done: (organs) => lobby(organs) });

// ------------------------------------------------------------------------ the climb
const LIVES = 3; let sixteen = null; const thisWeek = () => L.week();
function climbNow() { const w = thisWeek(); if (!store.climb || store.climb.week !== w) { store.climb = null; } const c = store.champ && store.champ.week < w ? { by: store.champ.by, organs: store.champ.organs } : null; if (!sixteen || sixteen.week !== w) { sixteen = L.ledges(window.DEAD, w, c); sixteen.week = w; } const s = store.climb; if (s && !(L.fit(s.organs).organs.length && s.at >= 0 && s.at <= 16 && s.lives > 0)) store.climb = null; return store.climb; }
function days() { const h = (L.ends(thisWeek()) - Date.now()) / 36e5; return h > 48 ? `${Math.floor(h / 24)} days` : h > 1.5 ? `${Math.round(h)} hours` : 'one hour'; }
function ladder() { // the wall, from the light down to the floor
  const c = climbNow(), at = c ? c.at : 0, list = el('ol', '', 'wall'); demo = true; for (let i = 15; i >= 0; i--) { const q = sixteen[i], li = el('li', '', i < at ? 'done' : i === at ? 'now' : ''), t = el('span', `${q.by || 'Yours'}`); t.append(el('small', i < at ? 'eaten' : q.from === 'you' ? 'You, last week' : `Best bite ${short(q.best)}`)); const m = el('div', '', 'mini'); for (const o of q.organs) m.append(cellOf(o)); li.append(el('b', String(i + 1)), t, m); list.append(li); }
  const go = button(c ? `Ledge ${at + 1}` : 'Make a body', () => (c ? ledge() : startClimb())), hearts = c ? el('p', `${L.num(c.lives).replace(/^./, (z) => z.toUpperCase())} ${c.lives === 1 ? 'life' : 'lives'} left.`) : el('p', 'Sixteen bodies between you and the light. Eat one, take an organ, go up. Three deaths and you start over.');
  panel(true, el('h2', 'The way out'), list, el('p', `These died in test runs, played by a bot. New ones in ${days()}.`, 'dim'), hearts, go, link('Back', home)); const li = list.querySelector('.now'); if (li && li.scrollIntoView) li.scrollIntoView({ block: 'center' });
}
function startClimb() { draft({ seed: (rnd(2 ** 31)) | 0, weight: 6, title: 'Make a body', done: (organs) => { store.climb = { week: thisWeek(), at: 0, lives: LIVES, organs }; keepBody(organs); save(); ledge(); } }); }
const keepBody = (organs) => { store.last = { by: store.name, organs: organs.map((q) => ({ k: q.k, size: q.size })) }; };
function ledge() {
  const c = climbNow(); if (!c) { ladder(); return; } const q = sixteen[c.at]; face({ foe: q, organs: c.organs, tries: c.tries || 0, title: q.from === 'you' ? 'You' : q.by, sub: c.at === 15 ? 'The last one before the light' : `Ledge ${c.at + 1}`,
    lost: (r, box) => { c.lives--; c.organs = match.organs; c.tries = match.tries; if (c.lives <= 0) { store.climb = null; save(); box.append(button('Start over', startClimb), button('Send it to a friend', () => send({ organs: match.organs, by: store.name, last: match.log }), 'q')); const p = el('p', `That was your last life. You got to ledge ${c.at + 1}.`); setTimeout(() => { const h = $('dock').querySelector('.hook'); if (h) h.after(p); }, 0); } else { save(); box.append(button(`Again (${c.lives})`, () => again(Object.assign(match, { tries: match.tries }))), button('Send it to a friend', () => send({ organs: match.organs, by: store.name, last: match.log }), 'q')); } },
    won: (r, head, fact) => { c.organs = match.organs; const l = L.spoils(r, q.seed + c.at); if (c.at >= 15) { store.champ = { week: thisWeek(), by: store.name, organs: L.eat(c.organs, l[0]).organs }; store.out++; keepBody(store.champ.organs); store.climb = null; save(); say('Light', '', 3); dock(el('h2', 'You\u2019re out'), el('p', 'Next week your body sits on the top ledge, and whoever wants out has to get past it.'), button('Send it to a friend', () => send({ organs: store.champ.organs, by: store.name, last: match.log })), link('Back', home)); return; } spoils(l, c, head, fact); } });
}
function spoils(l, c, head, fact) {
  const full = c.organs.length >= Pit.MOST, take = (q) => { if (q) { const r = L.eat(c.organs, q); c.organs = r.organs; play('eat', 1); if (r.fused) { play('grow', 1); } } c.at++; c.tries = 0; keepBody(c.organs); save(); ledge(); };
  const cards = l.map((q) => { const same = c.organs.filter((z) => z.k === q.k && z.size === q.size).length, b = button('', () => take(q), 'card slim'), t = el('span', Big(q)); t.append(el('small', Pit.does(q.k))); if (q.size < 3 && same >= (q.size === 1 ? 2 : 1)) { b.classList.add('three'); t.append(el('em', 'They fuse')); } b.append(cellOf(q), t); return b; });
  dock(head, el('p', full ? 'Take one. It pushes off your last.' : 'Take one of its organs. It goes on the end.'), ...cards, link('Take nothing', () => take(null)));
}

// -------------------------------------------------------------------- to and from a friend
let link8 = ''; const address = (q) => (link8 = `${Pit.home() || 'https://selfmutate.com/play/'}#${`${L.own(q.by || 'somebody').replace(/\u2019/g, '')} body`.normalize('NFD').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '')}-${L.pack(q)}`);
function sentence(q, reading) { // what goes along with a link. Whoever opens it reads the same thing from their own side
  const me = reading && store.name, own = me && q.by === me, it = own ? 'It' : `${q.by ? L.own(q.by) : 'My'} body`, n = q.ate || 0; return n ? `${it} ate ${L.num(n)} of ${me && q.of === me ? 'yours' : q.of ? L.own(q.of) : own ? 'theirs' : 'mine'}.` : q.world ? `${it} got to world ${q.world}${q.place ? `, ${Lob.TH[q.place]} of 8` : ''}.` : `${it} is hungry.`;
}
function send(q) { // q: { organs, by, ate, of, wins, losses, round, last }
  const full = Object.assign({ seed: (rnd(2 ** 31)) | 0, round: 1 }, q), input = el('input'), hold = el('div'), back = () => { hold.replaceChildren(); $('over').hidden = true; home(); }; input.maxLength = 12; input.value = store.name; input.placeholder = 'Your name'; input.setAttribute('aria-label', 'Your name'); input.autocomplete = 'off'; input.spellcheck = false;
  const mineIs = full.by === store.name || !full.by, show = async () => { await Album.ready(); if (mineIs) full.by = store.name; else full.of = store.name; const words2 = sentence(full), c = picture(full, words2); hold.replaceChildren(Album.share({ canvas: c, name: words2, alt: words2, link: address(full), text: `${words2} ${full.ate ? 'Send yours.' : 'Yours?'}`, words: 'Send the link' })); };
  let wait = 0; input.addEventListener('input', () => { store.name = Album.tidy(input.value); save(); clearTimeout(wait); wait = setTimeout(show, 500); }); const sign = el('label', 'Signed'); sign.append(input); panel(true, el('h2', 'Throw it to a friend'), el('p', full.ate ? 'Whoever opens the link has to feed it.' : 'Whoever opens the link plays a run, and then the two fight.', 'dim'), sign, hold, link('Back', back)); $('over').classList.add('share'); show();
}
// The best moment of the fight, painted again from its two codes: the winner's biggest bite,
// teeth in, both of them still whole enough to recognize. 90 fat pixels across, blown up twelve times.
function picture(q, words2) {
  const t = q.last, N = 90, UP = 12, a = t ? { organs: t.a } : { organs: [] }, b = t ? { organs: t.b } : { organs: q.organs }, seed = t ? t.seed : 5; let at = 1, top = 0, w = 1;
  if (t) { const r = Pit.result(a, b, seed), z = Pit.fight(a, b, seed); let bit = 0, n = 0; w = r.win; while (!z.over && n++ < 3000) { Pit.step(z); for (const e of z.ev) { if (e.s !== w) continue; if (e.t === 'chomp') bit = z.t; if (e.t === 'bank' && e.n >= top && z.sides[1 - w].me.spine.length) { top = e.n; at = bit + 0.22; } } } }
  const z = Pit.fight(a, b, seed); let n = 0; while (z.t < at && !z.over && n++ < 3000) { Pit.step(z); if (!t) for (const s of z.sides) s.hunger = 0; }
  const A = z.sides[w], X = z.sides[1 - w], col = []; col[w] = K.YOU; col[1 - w] = K.colors(tone(X)); const show = t ? [X, A] : [A], all = show.flatMap((s) => [s.me].concat(s.me.body)), mid = (k) => (Math.min(...all.map((p) => p[k])) + Math.max(...all.map((p) => p[k]))) / 2, cx = Math.round(N / 2 - mid('x')), cy = Math.round(N * 0.6 - mid('y')), Q = K.hole(N, N, cx, cy, 50, seed % 1000);
  for (const m of z.meat) K.scrap(Q, Object.assign({}, m, { px: undefined, t: 2 }), cx, cy, 900, 1); const o = { rng: seed }, e = X.me.body[X.me.body.length - 1] || X.me; if (t) for (let i = 0; i < 90; i++) { const u = B.roll(o) * TAU, d = 4 + B.roll(o) ** 0.6 * 24; Q.fillStyle = ['#8c1230', '#e0284a', '#b81f3f', '#ffd23f'][B.int(o, 4)]; Q.fillRect(cx + e.x + Math.cos(u) * d, cy + e.y + Math.sin(u) * d * 0.8, 1 + B.int(o, 2), 1 + B.int(o, 2)); }
  for (const s of show) { for (const p of all) p.px = undefined; for (const g2 of s.me.spine) { g2.swing = 0; g2.ouch = 0; } K.body(Q, s, cx, cy, 900, { c: col[s.n], k: 1, gape: s === A ? 0.75 : 0.25 }); }
  const small = document.createElement('canvas'), c = document.createElement('canvas'), x = c.getContext('2d'); small.width = small.height = N; small.getContext('2d').putImageData(Q.image, 0, 0); c.width = c.height = N * UP; x.imageSmoothingEnabled = false; x.drawImage(small, 0, 0, N * UP, N * UP);
  const f2 = Album.fold(x, words2, N * UP - 90, 2, [8, 7, 6, 5]); f2.l.forEach((l, i) => Album.print(x, l, 44, 24 + (i + 0.86) * 27 * f2.k * 0.72, f2.k, '#fff4d6'));
  const tag2 = (s, text, c2) => { const h = s.me, up = h.y < mid('y'), px = B.clamp((cx + h.x) * UP, 150, N * UP - 150), py = (cy + h.y + (up ? -13 : 17)) * UP; if (text) Album.print(x, text, px, B.clamp(py, 330, N * UP - 60), 5, c2, { align: 'center' }); }; if (t) { tag2(A, q.by || 'winner', GOLD); tag2(X, q.of || '', col[X.n].t.light); if (top > 9) Album.print(x, short(top), (cx + e.x) * UP, B.clamp((cy + e.y + 5) * UP, 400, N * UP - 120), 9, '#fff', { align: 'center' }); } else tag2(A, '', GOLD);
  Album.print(x, 'selfmutate.com', N * UP - 26, N * UP - 24, 2, '#fff4d6', { align: 'right', edge: 2 }); return c;
}
let guest = null;
function arrive() { // somebody sent you something
  const raw = location.hash; if (raw.length < 2) return false; let q = L.unpack(raw); if (!q.ok && q.why === 'other') { const c = L.fromChain(raw); if (c) q = { ok: true, by: c.by, organs: c.organs, ate: 0, of: '', wins: 0, losses: 0, round: 1, seed: 11, tries: 0, last: null, lost: 0 }; }
  if (!q.ok) { if (q.why === 'none') return false; showOff(); panel(false, el('h1', 'Oh'), el('p', q.say, 'lead'), button('Go down anyway', () => { clean(); home(); })); return true; } guest = q; meet(); return true;
}
const clean = () => { guest = null; try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* a frame may forbid it */ } };
function meet() { // the challenger, on its own, and what it has done
  const q = guest, own = store.name && q.by === store.name, by = q.by || 'Somebody'; const had = fromGame(), old = store.last; stage({ by: q.by, organs: q.organs }, { organs: [] }, q.seed, { resting: true, only: 0, lift: had || (old && old.organs.length > 3) ? 22 : 0 }); row(f.sides[0]); look = { x: 0, y: 0 }; onSwap = null;
  const lines = [], plays = inside && !own; lines.push(own || q.ate ? sentence(q, true) : q.world ? `It got to world ${q.world}${q.place ? ` and came ${Lob.PLACES[q.place - 1][0].toLowerCase()} of eight` : ''}.` : `This is ${L.own(by)} body.`); if (q.world && q.ate) lines.push(`It got to world ${q.world}.`); if (q.best > 0) lines.push(`Its biggest bite: ${short(q.best)}.`); if (q.wins + q.losses > 0 && !own) lines.push(`${by} ${q.wins}, you ${q.losses}.`); if (q.tries > 1 && !own) lines.push(`It took ${by} ${L.num(q.tries)} tries.`); if (q.lost) lines.push(q.lost > 1 ? `${L.num(q.lost)} of its organs fell off on the way.` : 'One of its organs fell off on the way.'); if (q.cut) lines.push('It was too big for the hole. Some of it stayed up there.'); if (q.old) lines.push('It comes from an older pit, so it may fight a little differently now.');
  const make = button(own ? 'Feed it something' : plays ? 'Make one right now' : 'Make one that eats it', () => draft({ seed: q.seed, weight: Pit.mass(q.organs), title: 'Make a body', done: answer }), plays ? 'q' : 'b'), run8 = plays ? button('Play a run against it', dare) : null, bar = el('div', '', 'mini'); for (const o of q.organs) bar.append(cellOf(o)); bar.style.setProperty('--c', css(f.sides[0]));
  panel(false, el('h1', own ? 'It came back' : `${L.own(by)} body`), el('p', lines[0], 'lead'), ...lines.slice(1).map((t) => el('p', t)), bar, plays ? el('p', 'Whatever you are at the end of your run goes down there with it.', 'dim') : null, run8, make, had ? button('Send in the one I died with', () => answer(had), 'q') : old && old.organs.length > 3 ? button('Send in my last one', () => answer(old.organs), 'q') : null, (() => { const two = el('div', '', 'two'); two.append(q.last ? link('Watch its last fight', watchLast) : el('span'), link('Not now', () => { clean(); home(); })); return two; })()); $('over').classList.add('meet'); music('roam', 0.35); const h8 = $('over').querySelector('h1'); shrink(h8); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (h8.isConnected) shrink(h8); });
}
// First a run, then the fight: the friend's body waits until you are whatever you become.
function dare() {
  const q = guest, saved = window.Page && Page.store && Page.store.saved, off = () => { Pit.dare.set(q); clean(); const f8 = away8; away8 = null; if (f8) f8(); }, fresh8 = () => { off(); setTimeout(() => { if (window.DenPage && DenPage.go) { DenPage.go('', true); return; } if (window.Page && Page.store) Page.store.saved = null; const b = document.getElementById('yes'); if (b) b.click(); }, 60); }; // the big button of the start screen begins a new run when none is saved
  if (!saved) { fresh8(); return; } panel(false, el('h1', 'Two runs'), el('p', `You still have one in world ${saved.n}.`, 'lead'), button('Finish that one first', () => { off(); setTimeout(() => { const b = document.getElementById('yes'); if (b) b.click(); }, 60); }), button('Throw it away, start a new one', fresh8, 'q'), link('Back', meet)); $('over').classList.add('meet');
}
// The end of that run.
function dareWith(q, done) { away8 = done; wake(); send(q); }
function duelWith(q, organs, done) { guest = q; away8 = done; wake(); answer(organs); }
function watchLast() { const t = guest.last, w = t.win, of = guest.of || ''; const a = { by: w === 0 ? guest.by : of, organs: t.a }, b = { by: w === 1 ? guest.by : of, organs: t.b }; demo = false; stage(a, b, t.seed, { both: true, mine: store.name && a.by === store.name ? 0 : 1, end: () => { dock(el('h2', `${guest.by ? L.own(guest.by) : 'This'} body ate ${of ? L.own(of) : 'it'}`), button('Now you', meet)); } }); wake(); row(f.sides[0]); row(f.sides[1]); bars(); hud(); dock(el('p', 'Hold anywhere to hurry it up.', 'dim')); music('fight', 0.6); }
function answer(organs) {
  const q = guest; keepBody(organs); save(); const m = { foe: { by: q.by, organs: q.organs, seed: q.seed }, organs, tries: 0, title: `${q.by ? L.own(q.by) : 'This'} body`, sub: 'against yours',
    lost: (r, box) => { const n = (match.lostNow = (match.lostNow || 0) + 1); box.append(button('Again', () => again(match)), button(`Tell ${q.by || 'them'}`, () => send({ organs: q.organs, by: q.by, ate: q.ate + n, of: store.name, wins: q.wins + 1, losses: q.losses, round: q.round, seed: q.seed, last: match.log }), 'q')); },
    won: (r, head, fact) => { const p = r.prize, body = p ? L.eat(match.organs, p).organs : match.organs; keepBody(body); save(); if (inside) Pit.dare.clear(); dock(head, fact, el('p', match.tries > 1 ? `It took ${L.num(match.tries)} tries.${p ? ` Yours grew its ${big(p)}.` : ''}` : p ? `First try. Yours grew its ${big(p)}.` : ''), button(q.by ? `Send it to ${q.by}` : 'Send it back', () => send({ organs: body, by: store.name, ate: match.lostNow ? 1 : 1, of: q.by, wins: q.losses + 1, losses: q.wins + (match.lostNow || 0), round: q.round + 1, tries: match.tries, last: match.log })), inside ? null : link('Climb with it', () => { clean(); store.climb = { week: thisWeek(), at: 0, lives: LIVES, organs: L.fit(body).organs }; save(); ledge(); })); } }; demo = false; face(m);
}

// --------------------------------------------------------------------------- the start
function showOff() { const l = window.DEAD, a = any(l), b = any(l.filter((q) => Math.abs(q.organs.length - a.organs.length) < 2 && q !== a)) || any(l); onSwap = null; stage({ by: 'a', organs: a.organs }, { by: 'b', organs: b.organs }, (rnd(1e9)) | 0, { demo: true, both: true }); }
let away8 = null; // inside the game: where to go instead of the pit's own start screen
function home() {
  if (inside) { const go = away8; away8 = null; clean(); if (go) go(); return; }
  match = null; note(''); if (!demo || !f || resting) showOff(); music('off'); const c = climbNow(), had = fromGame(), two = el('div', '', 'two'), paste = el('input'); paste.placeholder = 'Paste a link from a friend'; paste.setAttribute('aria-label', paste.placeholder); paste.addEventListener('input', () => { const q = L.unpack(paste.value); if (q.ok) { guest = q; meet(); } }); two.append(muteLink(), store.last ? link('Send my body', () => send({ organs: store.last.organs, by: store.name })) : el('span'));
  const h = el('h1'); h.append(el('span', 'The'), el('span', 'Pit')); const mine9 = Pit.rank.get(), R = Lob.RANKS[mine9.rank], box = el('div', '', 'rank'), side8 = el('div'), bar = el('div', '', 'pts'), fill = el('i'), n8 = el('span', `${mine9.pts}${R.need ? ` / ${R.need}` : ''}`); fill.style.width = `${Math.min(100, (100 * mine9.pts) / (R.need || 100))}%`; bar.append(fill, n8); side8.append(el('strong', R.name), bar); box.append(K.badge(mine9.rank, el('canvas')), side8);
  panel(false, h, el('p', 'Nothing stays dead down here.', 'lead'), box, button(had ? 'Send in the one I died with' : 'Into the pit', () => { wake(); if (had) lobby(had); else begin(); }), had ? button('Make a new body', () => { wake(); begin(); }, 'q') : null, button(c ? `The way out: ledge ${c.at + 1}` : 'The way out', () => { wake(); ladder(); }, 'q'), two, paste);
}

// ---------------------------------------------------------------- inside the game itself
// The game calls these two and gets the screen back when they are done. See NOTES.md.
let running = !inside; const curtain = (on) => { if (host) host.style.display = on ? '' : 'none'; running = on; skip = null; if (on) { fit(); last = performance.now(); } else { music('off'); f = null; match = null; pit = null; } };
// One duel of a run. Nothing to decide and nothing to read: who it is, the fight, one line.
// o: { foe: { by, organs, from }, organs, seed, round, stake, told(won, prize) -> { line, good, next }, done() }
let skip = null; // what any key does right now
function quick(o) {
  const m = { foe: { by: o.foe.by, organs: o.foe.organs, seed: o.seed }, organs: o.organs, tries: 0, once: true, short: true, quick: true }; match = m; demo = false; onSwap = null; picked = null; swap = null; let begun = false; wake();
  stage(m.foe, ME(), o.seed, { resting: true }); row(f.sides[0]); row(f.sides[1]); bars(); hud(); note(''); dock(el('p', o.stake, 'stake')); say(o.foe.by, o.foe.from === 'player' ? 'another player' : Pit.net.on ? 'a bot' : 'a bot, for now', 9); music('roam', 0.4); play('growl', 0.8); wild = 1;
  const go = () => { if (begun || match !== m) return; begun = true; skip = jump; $('say').style.opacity = 0; sayLeft = 0; fight(); dock(keyed(link('Skip', jump))); }; setTimeout(go, 2300);
  skip = () => { go(); jump(); };
  m.over = (r) => {
    const won = r.win === 1, t = o.told(won, r.prize), head = el('h2', won ? `You ate ${o.foe.by}` : `${o.foe.by} ate you`), hook = won ? null : el('p', '', 'hook'), end = () => { if (match !== m) return; match = null; skip = null; o.done(); };
    dock(head, el('p', L.why(r, 1), 'why'), el('p', t.line, t.good ? 'gold' : 'pink'), hook, t.next ? coming8(t.next) : null, keyed(button('Go on', end))); if (hook) { hook.textContent = '\u2026'; search(m, hook); } skip = null; setTimeout(() => { if (match === m) skip = end; }, 700); // a key that was meant for the fight doesn't close the result as well
  };
}
const keyed = (b) => { if (matchMedia('(pointer: fine)').matches) b.append(el('kbd', 'any key')); return b; };
// Who is next, as a row of organs.
function coming8(q) { const d = el('div', '', 'coming'), t = el('p', 'Next in the pit: '); t.append(el('span', q.by)); d.append(t, mini(q.organs)); return d; }
// Phones forget a page they haven't seen for a week. With a server behind it, a code in the settings (desk.js) brings everything back.
const code8 = () => { try { return window.PitNet && PitNet.state && PitNet.state() !== 'off' ? el('p', 'A code in the settings brings this body back, on any device.', 'dim small') : null; } catch (e) { return null; } };
// Somebody opened a friend's link in the game. True if it is one.
function visit(done) { away8 = done; wake(); return arrive(); }
// Who the others are, and how many real ones there were last night. Only what has been counted.
const crowd8 = (p) => { const n = p.seats.filter((q) => q.from === 'player').length, last8 = Pit.net.tonight(); return `${n === 7 ? 'The other seven are other players.' : n ? `${L.num(n).replace(/^./, (c) => c.toUpperCase())} of the others ${n > 1 ? 'are other players' : 'is another player'}, the rest are bots.` : Pit.net.on ? 'The other seven are bots tonight.' : 'The other seven are bots, for now.'}${last8 ? ` ${last8}` : ''}`; };
// The eight of a run, as they ended up.
function board(p, done) { pit = p; demo = false; match = null; const n = Lob.place(p); stage({ organs: [] }, { by: store.name, organs: meIn().organs }, p.seed, { resting: true, only: 1 }); panel(true, el('h1', Lob.PLACES[n - 1][0], n < 5 ? 'top4' : ''), el('p', Lob.PLACES[n - 1][1], 'lead'), rows8('end'), el('p', crowd8(p), 'dim small'), keyed(button('Back', done)), code8(), !Pit.home() ? null : link('Send my body', () => { skip = null; away8 = () => board(p, done); send({ organs: meIn().organs, by: store.name }); })); $('over').classList.add('lobby', 'place'); skip = () => { skip = null; done(); }; }

// A fight as a film in somebody else's box: the pit's own stage, no rows, no menus. The box needs a size and a position.
// q: { seed, side, mine, foe: { by, organs } }, as Pit.away gives it. o: { secs, done, calm, sound }
const HOME = host ? host.style.cssText : '';
function film(box, q, o = {}) {
  if (reel) reel.stop(true); const it = { by: q.foe.by, organs: q.foe.organs, hue: q.foe.hue }, me8 = { by: q.by || store.name, organs: q.mine }, side = q.side === 0 ? 0 : 1, a = side ? it : me8, b = side ? me8 : it; let over = false;
  const plan8 = Pit.result(a, b, q.seed, true), secs = Math.max(6, +o.secs || 20), R = { box, quiet: !o.sound, speed: B.clamp((plan8.t + 1) / Math.max(4, secs - 5.5), 0.85, 2.4), stop(silent) { if (over) return; over = true; reel = null; skin.classList.remove('film'); host.style.cssText = HOME; document.body.append(host); curtain(false); box.removeEventListener('click', tap8); if (!silent && o.done) o.done(); } }, tap8 = () => R.stop();
  reel = R; host.style.cssText = 'position:absolute;inset:0;display:block;pointer-events:none;overflow:hidden'; box.append(host); skin.classList.add('film'); $('hud').hidden = true; $('over').hidden = true; $('hail').classList.remove('on'); curtain(true); demo = false; match = null; onSwap = null; if (o.sound) wake();
  stage(a, b, q.seed, { mine: side, end: () => setTimeout(() => R.stop(), 500) }); look = { x: 0, y: 0 }; box.addEventListener('click', tap8); return { stop: () => R.stop(true) };
}

// A controller has no keydown. Any of its buttons counts as any key.
let held9 = true; function pads() { if (!inside || !skip || !navigator.getGamepads) { held9 = true; return; } let on = false; try { for (const q of navigator.getGamepads()) if (q && q.buttons.some((b) => b.pressed)) on = true; } catch (e) { return; } if (on && !held9) skip(); held9 = on; }
let last = 0;
function frame(now) { requestAnimationFrame(frame); const real = Math.max(0, Math.min(0.12, (now - last) / 1000 || 0)); last = now; if (!f || !running) return; pads(); forward(real); if (!window.BLIND) paint(now, real); if (!$('hud').hidden) { bars(); turns(); } if (sayLeft > 0 && (sayLeft -= real) <= 0) $('say').style.opacity = 0; }
for (const n of ['pointerdown', 'pointerup', 'pointercancel']) (host || window).addEventListener(n, (e) => { hurry = n === 'pointerdown' && !resting && !demo && !!f && !f.done && !((e.composedPath ? e.composedPath()[0] : e.target).closest || (() => null)).call(e.composedPath ? e.composedPath()[0] : e.target, 'button'); });
addEventListener('keydown', (e) => { if (inside) { if (!running || reel || e.metaKey || e.ctrlKey || e.altKey) return; e.stopImmediatePropagation(); if (skip && !e.repeat && !/^(Shift|Control|Alt|AltGraph|Meta|CapsLock|F\d+|PrintScreen|ContextMenu)$/.test(e.key)) { e.preventDefault(); skip(); } return; } if (e.key === ' ' && !resting && !demo && f && !f.done) { hurry = true; e.preventDefault(); } }, true); addEventListener('keyup', (e) => { if (e.key === ' ') hurry = false; }); addEventListener('blur', () => { hurry = false; });
document.addEventListener('contextmenu', (e) => { if (!e.target.closest || !e.target.closest('.albshare')) e.preventDefault(); }); if (!inside) addEventListener('hashchange', () => { if (location.hash.length > 1) arrive(); });
fit(); Album.ready(); if (!inside && !arrive()) home(); requestAnimationFrame(frame);
window.PitPage = { curtain, quick, film, board, visit, duelWith, dareWith, lastLink: () => link8, coming8, mini, lobby, table, meanwhile, placed, begin, get: () => ({ pit, f, match, result, swap, store, demo, resting, mine, CX, CY, LW, LH }), face, fight, home, ladder, draft, picture, send, meet, stage };
}

  };
  let page = null; const { Pit, PitLobby: Lob, PitLook: K } = window, net = window.PitNet || null;
  // Other people. The server's address stands in one place, <meta name="pit" content="https://..."> in index.html.
  // Empty or missing: nobody is asked anything, all others are bots, and everything says so.
  const URL8 = ((document.querySelector('meta[name="pit"]') || {}).content || '').trim(); if (net) net.start({ url: URL8 });
  if (net && URL8) {
    let seen = null; const here = () => { for (const n of ['pointerdown', 'keydown']) removeEventListener(n, here, true); net.here(); }; if (PitGame.touched) net.here(); else for (const n of ['pointerdown', 'keydown']) addEventListener(n, here, true); // the first touch: early enough for the first lobby to have people in it
    setInterval(() => { const w = window.Page && Page.live && Page.live() ? Page.w : null; if (!w || !w.skin) return; if (w !== seen) { if (seen && w.skin.n === 1) net.here(); seen = w; } net.mark(w); }, 1000); // how the body grew. That is what makes it believable
  }
  function mount() {
    if (page) return page; const host = document.createElement('section'), tree = host.attachShadow({ mode: 'open' }); host.style.cssText = 'position:fixed;inset:0;z-index:30;display:none'; tree.innerHTML = MARKUP; document.body.append(host);
    for (const n of ['pointerdown', 'pointerup', 'pointermove', 'pointercancel', 'click', 'contextmenu']) host.addEventListener(n, (e) => { if (host.style.position === 'fixed') e.stopPropagation(); }); // the game listens on the window
    window.PIT_HOST = host; window.PIT_ROOT = tree; PAGE(); page = window.PitPage; return page;
  }
  Pit.film = (box, fight, o) => mount().film(box, fight, o);

  const el = (tag, str, cls) => { const e = document.createElement(tag); if (str) e.textContent = str; if (cls) e.className = cls; return e; }, low = (o) => ['', '', 'big ', 'huge '][o.size] + Pit.P.ORGANS[o.k].name.toLowerCase(), sound = (n, p) => { try { if (window.Sound) Sound.play(n, p, 0); } catch (e) { /* silence is fine */ } };
  const CSS = `.pit8{display:grid;grid-template-columns:62px 1fr;gap:3px 12px;align-items:center;text-align:left;background:#0b0611cc;padding:8px 11px;box-shadow:inset 0 0 0 3px #6e3a42;width:100%;font-size:21px;line-height:1.05;color:var(--pap,#fff4d6)}button.pit8{font:inherit;cursor:pointer}
.pit8>canvas{width:62px;height:62px;grid-row:1/3;image-rendering:pixelated}.pit8 .say{min-height:36px;display:flex;align-items:center;gap:9px;flex-wrap:wrap}.pit8 .say b{font-weight:400;font-size:33px;line-height:1;color:#ffd23f}.pit8 .say b.low{color:#ff8a9e}.pit8 .say small{font-size:17px;opacity:.8}.pit8 .say b.hit{animation:pit8 .32s}@keyframes pit8{0%{transform:scale(2);opacity:0}60%{transform:scale(.94)}100%{transform:none}}
.pit8 .pips{display:inline-flex;gap:5px}.pit8 .pips i{width:14px;height:14px;border-radius:50%;background:#170d1f;box-shadow:inset 0 0 0 2px #6e3a42}.pit8 .pips i.w{background:#ffd23f;box-shadow:none}.pit8 .pips i.l{background:#a3163a;box-shadow:none}.pit8 .pips i.now{box-shadow:inset 0 0 0 2px #fff4d6}
.pit8 .pts{position:relative;height:21px;background:#170d1f;overflow:hidden}.pit8 .pts u{position:absolute;left:0;top:0;bottom:0;width:0;background:#c9821c;transition:width .7s}.pit8 .pts span{position:relative;display:flex;justify-content:space-between;padding:0 7px;font-size:18px;line-height:19px;text-shadow:1px 1px #170d1f,-1px -1px #170d1f}
.pitname{background:#0b0611cc;padding:9px 11px 6px;box-shadow:inset 0 0 0 3px #ffd23f;width:100%;font-size:20px;line-height:1.1;display:flex;flex-direction:column;gap:7px;text-align:left}.pitname2{display:flex;gap:10px}.pitname input{flex:1;min-width:0;font:inherit;font-size:22px;color:#170d1f;background:#fff4d6;border:0;border-radius:0;padding:2px 10px 4px;min-height:44px;user-select:text;-webkit-user-select:text;touch-action:auto}.pitname .b{width:auto;min-height:44px;font-size:23px;padding:2px 16px 6px}.pitdare .pitname2{align-items:center;justify-content:space-between}.pitdare .b{flex:1}.pitfoot{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:0 14px;width:100%;margin:-4px 0}.pitfoot small{font-size:18px;opacity:.85}button.pitsend{font:inherit;font-size:20px;color:inherit;min-height:36px;margin:0;background:none;border:0;cursor:pointer;text-decoration:underline;text-underline-offset:4px}.pitname .t{align-self:flex-end;min-height:30px;font-size:18px}
.pitnext{display:flex;gap:9px;align-items:center;text-align:left;font-size:19px;line-height:1.05}.pitnext p{flex:none;max-width:118px}.pitnext p span{display:block;color:#ff8a9e;font-size:22px}.pitnext p em{display:block;font-style:normal;font-size:16px;color:#7af3ff}.pitnext div{display:flex;flex:1;gap:2px;min-width:0}.pitnext canvas{flex:0 1 38px;min-width:0;width:38px;aspect-ratio:1;background:#241229;image-rendering:pixelated}
.pitnext{flex-wrap:wrap}.pitnext b,.pitnext small{flex:0 0 100%;font-weight:400}.pitnext b{font-size:23px;text-align:center}.pitnext.air{position:absolute;left:50%;top:29%;transform:translateX(-50%);pointer-events:none;background:#0b0611b8;padding:4px 11px 5px;display:grid;grid-template-columns:auto auto;gap:2px 10px;justify-content:center;width:max-content;max-width:94vw;opacity:0;transition:opacity .35s}.pitnext.air b{grid-column:1/3}.pitnext.air div{flex:none}@media (min-aspect-ratio:1/1){.pitnext.air{top:66px}}.pitnext small{font-size:18px;opacity:.85}.pitnext.air canvas{flex:none;width:clamp(22px,6.4vw,38px);background:none}
@media (prefers-reduced-motion:reduce){.pit8 *,.pitnext{animation:none!important;transition:none!important}}`;
  function dress() { if (document.getElementById('pit8css')) return; const s = el('style', CSS); s.id = 'pit8css'; document.head.append(s); }
  function row(q, cls) { dress(); const d = el('div', '', `pitnext ${cls || ''}`), t = el('p', 'Next in the pit:'), l = el('div'); t.append(el('span', q.by)); if (q.from === 'player') t.append(el('em', 'another player')); for (const o of q.organs) l.append(K.cell(o, document.createElement('canvas'))); d.append(t, l); return d; }
  // The body leaves for the pit, where other people will meet it. That is the first moment a name matters, so that is when
  // it is asked for, once. Whoever doesn't answer goes down without one.
  function goodbye(after, q) {
    if (!net || !URL8) return; let gone = false; const go = (name) => { if (gone) return; gone = true; removeEventListener('pagehide', leave); try { net.done(Object.assign(q, { name })); } catch (e) { /* bots, then */ } }, leave = () => go(Pit.name.get()); if (Pit.name.asked || net.state() !== 'on') { go(Pit.name.get()); return; }
    addEventListener('pagehide', leave); const d = el('div', '', 'pitname'), l = el('label', 'Other players meet this body now. What do they call it?'), i = el('input'), ok = el('button', 'That\u2019s it', 'b'), no = el('button', 'No name', 't'), shut = () => d.remove(); i.maxLength = 12; i.placeholder = 'Your name'; i.autocomplete = 'nickname'; i.spellcheck = false; i.setAttribute('aria-label', 'Your name'); ok.type = no.type = 'button'; const two = el('div', '', 'pitname2'); two.append(i, ok); d.append(l, two, no);
    ok.onclick = () => { const s = i.value.trim(); if (!s) { i.focus(); return; } Pit.name.set(s); go(Pit.name.get()); shut(); }; no.onclick = () => { Pit.name.skip(); go(''); shut(); }; for (const n of ['keydown', 'keyup', 'keypress']) d.addEventListener(n, (e) => { e.stopPropagation(); if (n === 'keydown' && e.key === 'Enter' && e.target === i) ok.click(); });
    setTimeout(() => { if (after.isConnected) after.after(d); else go(''); }, 0); const t = setInterval(() => { if (!d.isConnected) { clearInterval(t); go(Pit.name.get()); } }, 700); // pressed Again without an answer
  }
  // A friend's body from a link has been waiting for whatever came out of this run.
  const down = (f) => { const P8 = mount(); PitGame.open = true; P8.curtain(true); f(P8, () => { P8.curtain(false); PitGame.open = false; }); };
  function dareBox(q, body) {
    const d = el('div', '', 'pitname pitdare'), r = row(q), go = el('button', `Down to ${q.by || 'it'}`, 'b'), no = el('button', 'Let it go', 't'), two = el('div', '', 'pitname2'); r.firstChild.firstChild.textContent = 'Still waiting:'; go.type = no.type = 'button'; two.append(go, no); d.append(r, two);
    go.onclick = () => down((P8, back) => P8.duelWith(q, body, () => { back(); if (!Pit.dare.get()) d.remove(); })); no.onclick = () => { Pit.dare.clear(); d.remove(); }; return d;
  }
  // Under the place: that friend, or a way to send this body to one, and how many real bodies are down there.
  function friends(after, body, w, place) {
    if (after.pitDone) return; after.pitDone = true; const q = Pit.dare.get(); if (q) after.before(dareBox(q, body));
    const foot = el('div', '', 'pitfoot'), many = Pit.net.tonight(); if (many) foot.append(el('small', many));
    if (!q && Pit.home()) { const s = el('button', 'Dare a friend with this body', 't pitsend'); s.type = 'button'; s.onclick = () => down((P8, back) => P8.dareWith({ organs: body, by: Pit.name.get(), world: w.skin.n, place, best: Math.round(w.me.best || 0) }, back)); foot.prepend(s); } if (foot.childNodes.length) after.after(foot);
  }
  let air = null, airT = 0;

  const I = (window.PitIn = {
    away() { if (page) page.curtain(false); }, get page() { return mount(); },
    // A new world without a duel. Before the ones that end in one, a glance at who is waiting.
    arrived(w) {
      const n = w.skin.n, q = Pit.run.of(w); if (air) { air.remove(); air = null; } clearTimeout(airT); if (!Pit.run.AFTER.includes(n) || !PitGame.may(n)) return; const c = Lob.run.coming(q.p); if (!c) return;
      const hud = document.getElementById('hud'), say = document.getElementById('say'); if (!hud) return; let left = 40; // in the hud, so it goes when the hud goes; and never while the game itself is saying something
      const look = () => { if (air || PitGame.open || left-- < 0 || (window.Page && Page.w !== w)) return; if (hud.hidden || (say && +getComputedStyle(say).opacity > 0.05)) { airT = setTimeout(look, 300); return; } const d = (air = row(c, 'air')); if (!q.p.round && !Pit.rank.get().runs) d.prepend(el('b', Lob.stake(q.p))); /* the first thing anybody ever reads about it */ hud.append(d); setTimeout(() => { d.style.opacity = 1; }, 30); setTimeout(() => { d.style.opacity = 0; }, 5200); setTimeout(() => d.remove(), 5700); }; airT = setTimeout(look, 3600);
    },
    duel(w, body, go) {
      const S = window.Speck, me = w.me, q = Pit.run.of(w), p = q.p, r = Pit.run.AFTER.indexOf(w.skin.n - 1); if (p.round > r) { go(); return; }
      while (p.round < r) { const i = Lob.mineIs(p); Lob.run.meet(p, body); Lob.run.record(p, i, Lob.run.decide(p, i, true)); for (const z of Lob.run.others(p)); Lob.next(p); } // one that was never fought, because the game was closed or it was too early
      const m = Lob.run.meet(p, body), P8 = mount(), i = Lob.mineIs(p); P8.curtain(true);
      P8.quick({ foe: m.foe, organs: m.organs, seed: m.seed, round: p.round, stake: Lob.stake(p), told: (won, prize) => {
        Lob.run.record(p, i, { win: won ? 1 : 0, prize, t: 0, left: 0 }); for (const z of Lob.run.others(p)); Lob.next(p); Pit.run.store(); let line;
        if (won) { if (prize && S.ORGANS[prize.k]) S.grow(w, prize.k, prize.size); line = prize ? `Its ${low(prize)} ${/s$/.test(low(prize)) ? 'are' : 'is'} yours now.` : 'Nothing in it was worth keeping.'; } else if (me.hearts > 1) { me.hearts--; line = 'It bit out one of your hearts.'; } else line = 'It left you your last heart.';
        const c = Lob.run.coming(p); return { line, good: won, next: c }; }, done: () => { P8.curtain(false); go(); } });
    },
    next(w) { const q = Pit.run.of(w), c = w.skin.n <= 6 && PitGame.may(Math.max(w.skin.n, 2)) ? Lob.run.coming(q.p) : null; const x = Pit.dare.get(), e = x ? row(x) : null; if (e) { e.firstChild.firstChild.textContent = 'At the end:'; e.append(el('small', x.by ? `${window.PitLink.own(x.by)} body waits for you.` : 'Somebody waits for you.')); } if (!c) return e ? [e] : []; const d = row(c); d.append(el('small', Lob.stake(q.p))); return e ? [d, e] : [d]; },
    // The last page: whatever is still open is fought now, with the body you ended with.
    last(w, body, box) {
      const q = Pit.run.of(w); if (!PitGame.may(w.skin.n) && !q.p.round) { const x = Pit.dare.get(); if (x) { dress(); box.append(dareBox(x, body)); box.hidden = false; } return; } /* too early for places and ranks, but somebody who came through a friend's link gets what the link promised */ dress(); const before = q.end ? q.end.before : Pit.rank.get(), R = Lob.RANKS, first = !q.dead; q.dead = q.dead || body;
      const b = el('button', '', 'pit8'), face = K.badge(before.rank, document.createElement('canvas')), say = el('span', '', 'say'), pips = el('span', '', 'pips'), pts = el('span', '', 'pts'), fill = el('u'), num = el('span'), name = el('span', before.name), count = el('span'); b.type = 'button'; num.append(name, count); pts.append(fill, num); b.append(face, say, pts); box.append(b); box.hidden = false; b.title = 'Everybody who was there';
      const path = () => q.p.seats.find((s) => s.me).path, dots = (l, at) => { pips.replaceChildren(...[0, 1, 2].map((i) => el('i', '', l[i] === 'W' ? 'w' : l[i] === 'L' ? 'l' : i === at ? 'now' : ''))); }, show = (rank, v) => { const need = R[rank].need; fill.style.width = `${need ? Math.min(100, (100 * v) / need) : 100}%`; name.textContent = R[rank].name; count.textContent = need ? `${v} / ${need}` : String(v); }; show(before.rank, before.pts);
      const tell = (t, cls) => { const e = el('b', t, `${cls || ''} hit`); say.replaceChildren(pips, e); }, seen = [], wait = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches ? 250 : 900; let had = path(), end = null; dots(had, had.length);
      if (had.length < 3) say.replaceChildren(pips, el('span', w.won ? 'The pit isn\u2019t over yet.' : 'Your body goes down again.')); else say.replaceChildren(pips);
      if (first) { Pit.run.store(); goodbye(b, { organs: body, rank: before.rank, pts: before.pts, best: w.me.best, world: w.skin.n, w }); }
      const copy = JSON.parse(JSON.stringify(q.p)), it = Lob.run.rest(copy, q.dead), work = () => { if (q.paid) { end = q.end; return; } const z = it.next(); if (z.done) { q.p = copy; end = Pit.run.settle(q); return; } if (z.value) seen.push(z.value); setTimeout(work, 12); }; work(); // a copy: should a new run begin before this is through, keep.js does it again from the start
      const step = () => { if (!b.isConnected) return; if (seen.length) { const z = seen.shift(); had += z.won ? 'W' : 'L'; dots(had, had.length); tell(w.won ? (z.won ? `Pit: you ate ${z.foe}` : `Pit: ${z.foe} won`) : z.won ? `You ate ${z.foe}` : `${z.foe} ate you`, z.won || w.won ? '' : 'low'); /* under a heading that says you won, nothing may read as if you had lost */ sound(z.won ? 'chomp' : 'squish', 0.8); setTimeout(step, wait); return; } if (!end) { setTimeout(step, 80); return; } finale(); };
      function finale() {
        const n = end.place, a = end.after, real = q.p.seats.filter((s) => s.from === 'player').length, sign = end.points > 0 ? `  (+${end.points})` : end.points < 0 ? `  (${end.points})` : ''; dots(had, -1); tell(`${w.won ? 'Pit: ' : ''}${Lob.TH[n]} of 8`, n < 5 || w.won ? '' : 'low'); say.append(el('small', real > 6 ? '' : real ? `${real} real, ${7 - real} bots` : 'against bots')); sound(n < 5 ? 'win' : 'squish', 0.8);
        setTimeout(() => { const put = () => { show(a.rank, a.pts); count.textContent += sign; }; if (end.up || end.down) { fill.style.width = end.up ? '100%' : '0%'; setTimeout(() => { K.badge(a.rank, face); put(); sound(end.up ? 'grow' : 'lose', 1); }, 750); } else put(); }, 350);
        friends(b, body, w, n); b.onclick = () => { const P8 = mount(); PitGame.open = true; P8.curtain(true); P8.board(q.p, () => { P8.curtain(false); PitGame.open = false; }); };
      } setTimeout(step, had.length < 3 ? 1000 : 300);
    },
  });
  // A friend's link, opened in the game: selfmutate.com/#Max-body-3... Never in the middle of a run.
  function guest() {
    const h = location.hash, L = window.PitLink; if (h.length < 12 || PitGame.open || (window.Page && Page.live && Page.live() && !Page.demo)) return; const q = L.unpack(h); if (!q.ok && !L.fromChain(h) && !/-body-/.test(h)) return;
    const P8 = mount(); PitGame.open = true; P8.curtain(true); const shut = () => { P8.curtain(false); PitGame.open = false; }; try { if (!P8.visit(shut)) shut(); } catch (e) { console.error(e); shut(); }
  }
  addEventListener('hashchange', guest); setTimeout(guest, 0);
  if (net && URL8) Pit.away.people = true; // there may be real ones in a night
  try { window.dispatchEvent(new Event('pit')); } catch (e) { /* nobody is waiting */ }
})();

})();
