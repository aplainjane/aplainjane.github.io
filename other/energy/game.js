// 能量远征 · 美术与随机生成
// 所有画面都是代码生成的 SVG：场景、勇者纸娃娃、怪物、宝箱、装备图标。
// 随机全部走「种子」，同一天在任何设备上看到的地区和怪物都一样。
(function () {
'use strict';

var OL = '#2b2135'; // 描边色（二次元线稿感）

// ---------- 种子随机 ----------
function hash(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed) {
  var a = hash(seed);
  return function () { a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
function rp(r, a) { return a[Math.floor(r() * a.length)]; }
function keys(o) { return Object.keys(o); }
var uidN = 0;
function uid() { return 'g' + (++uidN) + 'x'; }
function defs(u) {
  return '<defs>' +
    '<filter id="' + u + 'glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
    '<filter id="' + u + 'soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>' +
    '</defs>';
}
function line(d, col, w, extra) {
  return '<path d="' + d + '" stroke="' + OL + '" stroke-width="' + (w + 2.6) + '" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
         '<path d="' + d + '" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round" fill="none"' + (extra || '') + '/>';
}
function P(d, fill, extra) { return '<path d="' + d + '" fill="' + fill + '" stroke="' + OL + '" stroke-width="1.6" stroke-linejoin="round"' + (extra || '') + '/>'; }
function F(d, fill, extra) { return '<path d="' + d + '" fill="' + fill + '"' + (extra || '') + '/>'; }

// ---------- 配色 ----------
var METALS = {
  iron:     { n: '精铁', a: '#d3d9e0', b: '#8d97a4', c: '#535c69' },
  bronze:   { n: '青铜', a: '#f3c995', b: '#c4834a', c: '#7a4b22' },
  mithril:  { n: '秘银', a: '#f2faff', b: '#a3cdea', c: '#4f7ea6' },
  gold:     { n: '金辉', a: '#fff3be', b: '#f0bd45', c: '#a8701a' },
  obsidian: { n: '黑曜', a: '#a796d4', b: '#5b4a8a', c: '#2a1f48' },
  bone:     { n: '龙骨', a: '#fffaf0', b: '#e3d5b0', c: '#a28d62' },
  jade:     { n: '翠玉', a: '#dcffec', b: '#74d3a4', c: '#2b7d5c' },
  rose:     { n: '绯樱', a: '#ffe6ee', b: '#f3a2bc', c: '#b4507a' }
};
var CLOTHS = {
  crimson: { n: '绯红', a: '#ff9c9c', b: '#d9485a', c: '#86233a' },
  azure:   { n: '苍蓝', a: '#9ad6ff', b: '#4a8ede', c: '#23488a' },
  forest:  { n: '森绿', a: '#b5e8a4', b: '#56a052', c: '#2a5a2c' },
  violet:  { n: '暮紫', a: '#dcc4ff', b: '#9064dc', c: '#4a2c80' },
  sand:    { n: '沙金', a: '#fff1c8', b: '#e2bb6a', c: '#8c6a2c' },
  snow:    { n: '雪白', a: '#ffffff', b: '#e4ebf4', c: '#8d9ab0' },
  night:   { n: '夜幕', a: '#8a94c6', b: '#3c4678', c: '#1b2142' },
  ember:   { n: '余烬', a: '#ffcb98', b: '#f07e38', c: '#8a3612' },
  sakura:  { n: '樱粉', a: '#ffe0ec', b: '#f59ec0', c: '#a84a74' }
};
var ELEMENTS = {
  fire:   { n: '炎', w: '烈焰', c: '#ff7a3d' },
  frost:  { n: '霜', w: '霜语', c: '#7fd8ff' },
  storm:  { n: '雷', w: '雷鸣', c: '#ffe14d' },
  wind:   { n: '风', w: '风歌', c: '#7eedaa' },
  star:   { n: '星', w: '星辉', c: '#c49bff' },
  holy:   { n: '光', w: '圣辉', c: '#fff0a0' },
  shadow: { n: '影', w: '暗影', c: '#b26cff' }
};
var RARITY = [
  { n: '普通', c: '#d6d0c2', g: '#7d776b', subs: 1, mul: 1,   w: 34 },
  { n: '精良', c: '#86e48e', g: '#2c8a45', subs: 2, mul: 1.3, w: 30 },
  { n: '稀有', c: '#6cc6ff', g: '#2563b8', subs: 2, mul: 1.7, w: 21 },
  { n: '史诗', c: '#c990ff', g: '#6a30b8', subs: 3, mul: 2.2, w: 11 },
  { n: '传说', c: '#ffcf4a', g: '#b06400', subs: 4, mul: 3,   w: 4 }
];
var STATS = {
  atk:   { n: '攻击', base: 14, sub: 4,   pw: 3 },
  hp:    { n: '生命', base: 30, sub: 8,   pw: 1.3 },
  def:   { n: '防御', base: 11, sub: 4,   pw: 2.6 },
  crit:  { n: '暴击', base: 5,  sub: 2,   pw: 7, pct: 1 },
  critd: { n: '暴伤', base: 11, sub: 4,   pw: 3.2, pct: 1 },
  spd:   { n: '速度', base: 7,  sub: 2.2, pw: 4 },
  luck:  { n: '幸运', base: 4,  sub: 1.5, pw: 9 }
};
var SLOTS = {
  weapon: { n: '武器', main: ['atk'], bases: { sword: '长剑', staff: '法杖', bow: '长弓', axe: '战斧', dagger: '短刃', spear: '长枪' } },
  helm:   { n: '头饰', main: ['hp', 'crit', 'def'], bases: { great: '战盔', hood: '兜帽', circlet: '头环', witch: '尖帽', horned: '角盔', feather: '羽帽' } },
  armor:  { n: '护甲', main: ['def', 'hp'], bases: { plate: '重甲', leather: '轻甲', robe: '法袍' } },
  cape:   { n: '披风', main: ['spd', 'def', 'hp'], bases: { cloak: '斗篷', mantle: '披肩', wing: '羽翼披风' } },
  charm:  { n: '饰品', main: ['luck', 'crit', 'critd'], bases: { amulet: '护符', ring: '指环', orb: '宝珠', rune: '符石' } }
};
var SLOT_KEYS = ['weapon', 'helm', 'armor', 'cape', 'charm'];
var ARMOR_CLASS = { plate: '重甲', leather: '轻甲', robe: '布甲' };
var EPITHETS = ['破晓', '星陨', '永夜', '苍穹', '龙吟', '月咏', '誓约', '天狼', '初雪', '余晖', '风之旅人', '远方之歌', '黎明'];
var FLAVOR = {
  weapon: ['挥下去的时候，好像能听见风的声音。', '刃上刻着一行小字：「今天也要出发」。', '握柄被前任主人磨得很光滑。', '只要有一点点勇气，它就会发光。', '据说铁匠是一边哼歌一边锻造它的。'],
  helm:   ['戴上它，脑袋里的杂音就安静下来了。', '内衬有阳光晒过的味道。', '帽檐挡住了雨，也挡住了焦虑。', '有一只小鸟曾在上面筑巢。'],
  armor:  ['比看起来轻，比想象中暖。', '每一道划痕都是一次没有放弃的证明。', '缝线里藏着故乡的花瓣。', '穿上它，连深呼吸都更踏实了。'],
  cape:   ['风吹起来的时候，像要飞去很远的地方。', '在山顶展开时最好看。', '裹着它睡觉，会梦见草原。', '边角绣着旅途走过的地名。'],
  charm:  ['在掌心微微发热，像小小的心跳。', '对着它许愿，好运会悄悄靠近。', '星星落下来时，被谁捡起来做成了这个。', '只要还在前进，它就不会熄灭。']
};
var METAL_LIKE = { weapon: 1, charm: 1 };
var METAL_BASE = { great: 1, horned: 1, circlet: 1, plate: 1 };

function roundStat(v, k) { return STATS[k].pct ? Math.round(v * 10) / 10 : Math.max(1, Math.round(v)); }
function statText(k, v) { return STATS[k].pct ? v.toFixed(1) + '%' : '' + v; }

function genItem(seed, o) {
  o = o || {};
  var r = rng(seed + '|loot|' + (o.salt || '')), luck = Math.max(0, o.luck || 0);
  var ws = RARITY.map(function (x, i) { return x.w * (1 + luck * .035 * i); });
  var tot = ws.reduce(function (a, b) { return a + b; }, 0), x = r() * tot, rar = 0;
  for (var i = 0; i < ws.length; i++) { if ((x -= ws[i]) < 0) { rar = i; break; } }
  if (o.minR && rar < o.minR) rar = o.minR;
  var slot = rp(r, SLOT_KEYS), S = SLOTS[slot], base = rp(r, keys(S.bases));
  var m = rp(r, rar >= 3 ? ['mithril', 'gold', 'obsidian', 'bone', 'jade', 'rose'] : rar >= 1 ? ['iron', 'bronze', 'mithril', 'jade', 'obsidian', 'rose'] : ['iron', 'bronze', 'bone', 'iron']);
  var cl = rp(r, keys(CLOTHS)), e = rp(r, keys(ELEMENTS)), v = Math.floor(r() * 3);
  var lv = o.lv || 1, lvF = 1 + (lv - 1) * .06, R = RARITY[rar];
  var mk = rp(r, S.main);
  var main = { k: mk, v: roundStat(STATS[mk].base * R.mul * lvF * (.9 + r() * .2), mk) };
  var pool = keys(STATS).filter(function (k) { return k !== mk; }), subs = [];
  for (i = 0; i < R.subs; i++) {
    var k = pool.splice(Math.floor(r() * pool.length), 1)[0];
    subs.push({ k: k, v: roundStat(STATS[k].sub * (1 + rar * .25) * lvF * (.7 + r() * .6), k) });
  }
  var mat = (METAL_LIKE[slot] || METAL_BASE[base]) ? METALS[m].n : CLOTHS[cl].n;
  var bn = S.bases[base], name;
  if (rar <= 1) name = mat + bn;
  else if (rar <= 3) name = ELEMENTS[e].w + '·' + mat + bn;
  else name = '「' + rp(r, EPITHETS) + '」' + ELEMENTS[e].w + bn;
  return { id: o.id || seed, s: slot, b: base, r: rar, m: m, cl: cl, e: e, v: v, lv: lv, main: main, subs: subs, name: name, from: o.from || '', fl: rp(r, FLAVOR[slot]) };
}
function itemPower(it) {
  if (!it) return 0;
  var p = it.main.v * STATS[it.main.k].pw;
  it.subs.forEach(function (s) { p += s.v * STATS[s.k].pw; });
  return Math.round(p);
}
function itemType(it) {
  var t = SLOTS[it.s].n + ' · ' + SLOTS[it.s].bases[it.b];
  if (it.s === 'armor') t = '护甲 · ' + ARMOR_CLASS[it.b];
  return t;
}

// ---------- 勇者纸娃娃 ----------
function pal(it) { return { m: METALS[it.m] || METALS.iron, c: CLOTHS[it.cl] || CLOTHS.azure, e: (ELEMENTS[it.e] || ELEMENTS.star).c }; }
function gemAt(it, u, x, y, r) {
  if (it.r < 2) return '';
  var e = pal(it).e, gl = it.r >= 3 ? ' filter="url(#' + u + 'glow)"' : '';
  return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + e + '" stroke="' + OL + '" stroke-width="1"' + gl + '/>' +
         '<circle cx="' + (x - r * .35) + '" cy="' + (y - r * .35) + '" r="' + (r * .35) + '" fill="#fff" opacity=".85"/>';
}

var WPN_ROT = { sword: 32, staff: 6, bow: -6, axe: 26, dagger: 44, spear: 12 };
function weapon(it, u) {
  if (!it) return '';
  var p = pal(it), m = p.m, c = p.c, e = p.e, v = it.v, r = it.r, s = '';
  var wood = '#9a6438', glow = r >= 3 ? ' filter="url(#' + u + 'glow)"' : '';
  var trim = r >= 3 ? '#f2c14e' : m.b;
  switch (it.b) {
    case 'sword': {
      var w = v === 1 ? 5.2 : 3.6;
      var blade = v === 2 ? 'M-3.4 -12 Q-7 -42 1 -70 Q6.5 -42 3.4 -12Z' : 'M' + (-w) + ' -12 L' + (-w) + ' -56 L0 -' + (v === 1 ? 64 : 70) + ' L' + w + ' -56 L' + w + ' -12Z';
      if (r >= 3) s += '<path d="' + blade + '" fill="' + e + '" opacity=".7" filter="url(#' + u + 'soft)"/>';
      s += P(blade, m.a) + F('M0 -15 L0 -58', 'none', ' stroke="' + m.b + '" stroke-width="1.5"');
      s += F('M' + (-w + 1.3) + ' -20 L' + (-w + 1.3) + ' -50', 'none', ' stroke="#fff" stroke-width="1.2" opacity=".8"');
      s += v === 1 ? P('M-13 -17 Q0 -10 13 -17 L13 -12 Q0 -5 -13 -12Z', trim) : P('M-11 -16.5 L11 -16.5 L11 -11.5 L-11 -11.5Z', trim);
      s += P('M-2.2 -11.5 L2.2 -11.5 L2.2 1 L-2.2 1Z', '#5a3a22') + '<circle cx="0" cy="3.5" r="3.4" fill="' + trim + '" stroke="' + OL + '" stroke-width="1.4"/>';
      s += gemAt(it, u, 0, -14, 2.6);
      break;
    }
    case 'staff': {
      s += line('M0 44 L0 -46', v === 2 ? m.b : wood, 3.6);
      s += P('M-3 -38 L3 -38 L3 -32 L-3 -32Z', c.b);
      if (v === 0) {
        s += line('M-8 -48 Q-11 -66 0 -69 Q11 -66 8 -48', trim, 2.6);
        s += '<circle cx="0" cy="-57" r="6.5" fill="' + e + '" stroke="' + OL + '" stroke-width="1.4"' + glow + '/><circle cx="-2" cy="-59" r="2" fill="#fff" opacity=".9"/>';
      } else if (v === 1) {
        s += P('M-1 -44 Q-18 -58 -5 -78 Q-9 -60 5 -50Z', m.a) + '<circle cx="5" cy="-64" r="4.6" fill="' + e + '" stroke="' + OL + '" stroke-width="1.3"' + glow + '/>';
      } else {
        s += P('M0 -80 L8 -61 L0 -46 L-8 -61Z', e, glow) + F('M0 -76 L-4 -61 L0 -52Z', '#fff', ' opacity=".55"');
        s += line('M-8 -50 L-4 -44 M8 -50 L4 -44', trim, 1.8);
      }
      if (r >= 4) s += '<circle cx="0" cy="-60" r="16" fill="' + e + '" opacity=".25" filter="url(#' + u + 'soft)"/>';
      break;
    }
    case 'bow': {
      var arc = v === 1 ? 'M0 -42 Q-7 -37 2 -31 Q27 0 2 31 Q-7 37 0 42' : 'M0 -42 Q26 0 0 42';
      s += F('M0 -42 L0 42', 'none', ' stroke="#f6eed8" stroke-width="1.1"');
      s += line(arc, v === 2 ? m.b : wood, 3.8);
      s += P('M-1 -8 L5 -8 L5 8 L-1 8Z', c.b);
      s += '<circle cx="0" cy="-42" r="2.6" fill="' + trim + '" stroke="' + OL + '"/><circle cx="0" cy="42" r="2.6" fill="' + trim + '" stroke="' + OL + '"/>';
      s += gemAt(it, u, 3, 0, 3);
      if (r >= 3) s += '<path d="' + arc + '" stroke="' + e + '" stroke-width="2" fill="none" opacity=".7"' + glow + '/>';
      break;
    }
    case 'axe': {
      s += line('M0 18 L0 -52', wood, 3.8);
      var head = 'M1 -50 Q23 -58 25 -37 Q23 -17 1 -26Z';
      s += P(head, m.a) + F('M21 -51 Q27 -37 21 -22', 'none', ' stroke="#fff" stroke-width="1.6" opacity=".75"');
      if (v === 1) s += P('M-1 -50 Q-19 -55 -20 -38 Q-19 -22 -1 -28Z', m.b);
      if (v === 2) s += P('M-3 -52 L0 -66 L3 -52Z', m.a);
      s += P('M-3 -40 L3 -40 L3 -34 L-3 -34Z', trim) + gemAt(it, u, 13, -38, 2.8);
      break;
    }
    case 'dagger': {
      var db = v === 1 ? 'M-2.6 -8 Q-4.5 -26 6 -40 Q4 -24 2.6 -8Z' : 'M-2.8 -8 L-2.8 -31 L0 -40 L2.8 -31 L2.8 -8Z';
      if (r >= 3) s += '<path d="' + db + '" fill="' + e + '" opacity=".7" filter="url(#' + u + 'soft)"/>';
      s += P(db, m.a) + P('M-8 -11 L8 -11 L8 -7 L-8 -7Z', trim) + P('M-1.8 -7 L1.8 -7 L1.8 3 L-1.8 3Z', '#5a3a22');
      s += '<circle cx="0" cy="5" r="2.6" fill="' + trim + '" stroke="' + OL + '" stroke-width="1.3"/>' + gemAt(it, u, 0, -9, 2.2);
      if (v === 2) s += P('M8 -11 Q14 -14 13 -6Z', trim);
      break;
    }
    case 'spear': {
      s += line('M0 36 L0 -64', wood, 3.4);
      s += P('M0 -90 L6.5 -72 L2.4 -65 L-2.4 -65 L-6.5 -72Z', m.a) + F('M0 -86 L-3 -72 L0 -68Z', '#fff', ' opacity=".7"');
      if (v === 1) s += P('M-3 -68 L-11 -74 L-5 -64Z', m.b) + P('M3 -68 L11 -74 L5 -64Z', m.b);
      if (v === 2) s += P('M2 -70 Q16 -64 14 -52 Q8 -58 2 -58Z', m.b);
      s += F('M-1 -63 Q-9 -54 -6 -44 M1 -63 Q6 -52 3 -42', 'none', ' stroke="' + c.b + '" stroke-width="2.6" stroke-linecap="round" class="tassel"');
      s += gemAt(it, u, 0, -64, 2.6);
      break;
    }
  }
  return s;
}

function armorCols(A) {
  if (!A) return { sleeve: '#f1e6cb', pants: '#5d4c72', boot: '#6b4428' };
  var p = pal(A);
  if (A.b === 'plate') return { sleeve: p.m.b, pants: p.m.c, boot: p.m.c };
  if (A.b === 'leather') return { sleeve: p.c.b, pants: '#4d3d58', boot: '#5a3820' };
  return { sleeve: p.c.b, pants: p.c.c, boot: '#4a3040' };
}

function torso(A, u) {
  var s = '';
  if (!A) {
    s += P('M46 80 Q60 75 74 80 L77 121 Q60 125 43 121Z', '#f1e6cb');
    s += F('M62 78 L74 80 L77 121 Q70 123 64 123Z', '#d8c9a6', ' opacity=".6"');
    s += F('M53 79 L60 86 L67 79', 'none', ' stroke="' + OL + '" stroke-width="1.4"');
    s += P('M44 107 L76 107 L76.6 113 L43.4 113Z', '#8a5a34') + P('M57 106 L63 106 L63 114 L57 114Z', '#e8c36a');
    return s;
  }
  var p = pal(A), m = p.m, c = p.c, e = p.e;
  if (A.b === 'plate') {
    s += P('M42 108 L78 108 L81 126 Q60 131 39 126Z', m.b);
    s += F('M51 110 L49 127 M60 110 L60 129 M69 110 L71 127', 'none', ' stroke="' + m.c + '" stroke-width="1.3"');
    s += P('M45 80 Q60 73 75 80 L77 112 Q60 117 43 112Z', m.a);
    s += F('M60 76 L60 115 Q70 114 77 112 L75 80 Q68 77 60 76Z', m.b, ' opacity=".55"');
    s += F('M60 78 L60 113', 'none', ' stroke="' + m.c + '" stroke-width="1.2"');
    s += F('M49 85 Q50.5 95 48.5 104', 'none', ' stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".75"');
    if (A.v === 2) s += P('M54 88 L66 88 L66 127 L60 132 L54 127Z', c.b) + '<circle cx="60" cy="100" r="3" fill="' + (A.r >= 2 ? e : c.a) + '"/>';
    s += gemAt(A, u, 60, 90, 3);
    s += P('M38 84 Q40 74 50 76 Q56 80 54 88 Q46 92 38 84Z', m.b); // 后肩甲
  } else if (A.b === 'leather') {
    s += P('M46 80 Q60 75 74 80 L77 120 Q60 124 43 120Z', '#a8714a');
    s += F('M62 78 L74 80 L77 120 Q70 122 64 122Z', '#7d4f30', ' opacity=".6"');
    s += P('M56.5 78.5 L60 100 L63.5 78.5Z', c.a);
    s += F('M47 83 L73 112', 'none', ' stroke="#5a3520" stroke-width="3.6"');
    s += '<circle cx="60" cy="97.5" r="2.3" fill="none" stroke="' + m.b + '" stroke-width="1.6"/>';
    s += P('M44 107 L76 107 L76.5 113 L43.5 113Z', '#5a3520') + P('M56.5 106 L63.5 106 L63.5 114 L56.5 114Z', m.b);
    s += P('M44 113 L47 127 L54 127 L52 113Z', '#8a5634') + P('M57 113 L57 129 L64 129 L64 113Z', '#8a5634') + P('M68 113 L70 127 L77 127 L76 113Z', '#8a5634');
    if (A.v === 2) s += P('M47 77 Q60 86 73 77 L73 83 Q60 92 47 83Z', c.b) + P('M48 82 Q40 88 36 98 Q44 94 50 86Z', c.b, ' class="scarf"');
    s += gemAt(A, u, 60, 110, 2.4);
  } else { // robe
    s += P('M45 80 Q60 74 75 80 L84 143 Q60 149 36 143Z', c.b);
    s += F('M62 77 L75 80 L84 143 Q74 147 64 147Z', c.c, ' opacity=".45"');
    s += F('M60 81 L60 146', 'none', ' stroke="' + (A.r >= 2 ? '#f2c14e' : c.a) + '" stroke-width="3"');
    s += F('M37.5 138 Q60 144 82.5 138', 'none', ' stroke="' + c.a + '" stroke-width="3"');
    if (A.v >= 1) for (var i = 0; i < 5; i++) s += '<circle cx="' + (44 + i * 8) + '" cy="' + (141 + (i === 2 ? 1.5 : i % 2)) + '" r="1.4" fill="' + e + '"/>';
    s += P('M44 103 L76 103 L77 110 L43 110Z', A.r >= 3 ? e : c.c) + P('M66 110 L71 128 L63 125Z', A.r >= 3 ? e : c.c);
    s += F('M51 79 Q60 89 69 79', 'none', ' stroke="' + m.b + '" stroke-width="2.6" stroke-linecap="round"');
    s += gemAt(A, u, 60, 106.5, 2.6);
  }
  return s;
}
function frontShoulder(A) {
  if (!A) return '';
  var p = pal(A);
  if (A.b === 'plate') return P('M63 79 Q75 71 85 82 Q81 91 70 91 Q63 87 63 79Z', p.m.a) + (A.v === 1 ? P('M73 75 L78 64 L81 77Z', p.m.b) : '') + F('M68 80 Q75 76 81 82', 'none', ' stroke="#fff" stroke-width="1.6" opacity=".7"');
  if (A.b === 'leather' && A.v === 1) return P('M66 80 Q76 74 82 84 Q76 90 68 88Z', '#8a5634');
  return '';
}

function cape(K, u) {
  if (!K) return '';
  var p = pal(K), c = p.c, m = p.m, s = '';
  if (K.b === 'cloak') {
    s += P('M47 76 Q60 71 73 76 L87 143 Q60 151 33 143Z', c.b);
    s += F('M47 77 L33 143 Q41 146 50 147 Q45 110 52 79Z', c.c);
    if (K.r >= 2) s += F('M34 143 Q60 151 86 143', 'none', ' stroke="' + (K.r >= 3 ? '#f2c14e' : c.a) + '" stroke-width="2.4"');
  } else if (K.b === 'mantle') {
    s += P('M44 76 Q60 70 76 76 L83 114 Q75 107 68 116 Q60 107 52 116 Q45 107 37 114Z', c.b);
    s += F('M44 77 L37 114 Q41 111 45 110 Q44 92 50 78Z', c.c, ' opacity=".7"');
  } else { // 羽翼
    for (var i = 5; i >= 0; i--) {
      var x = 44 - i * 2.5, y = 86 + i * 9;
      s += '<ellipse cx="' + x + '" cy="' + y + '" rx="' + (19 - i) + '" ry="6.2" transform="rotate(' + (-38 + i * 9) + ' ' + x + ' ' + y + ')" fill="' + (i % 2 ? c.a : c.b) + '" stroke="' + OL + '" stroke-width="1.4"/>';
    }
    if (K.r >= 3) s += '<ellipse cx="34" cy="104" rx="16" ry="30" fill="' + p.e + '" opacity=".22" filter="url(#' + u + 'soft)"/>';
  }
  return s;
}

function helm(H, u) {
  if (!H) return '';
  var p = pal(H), m = p.m, c = p.c, e = p.e, s = '';
  switch (H.b) {
    case 'great':
      if (H.v === 0) s += P('M60 23 Q46 3 27 9 Q43 12 51 25Z', c.b, ' class="plume"');
      if (H.v === 1) s += P('M46 24 Q60 4 76 24Z', c.b);
      s += P('M33 57 Q31 22 60 21 Q89 22 87 57 L87 64 L80 64 L80 46 Q60 38 40 46 L40 65 L33 65Z', m.a);
      s += F('M60 21 Q89 22 87 57 L87 64 L80 64 L80 46 Q72 42 64 41Z', m.b, ' opacity=".5"');
      s += F('M37 46 Q60 36 83 46', 'none', ' stroke="' + m.c + '" stroke-width="2.4"');
      s += F('M42 30 Q50 24 58 24', 'none', ' stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"');
      s += gemAt(H, u, 60, 37, 3);
      break;
    case 'hood':
      s += P('M31 60 Q28 20 60 18 Q92 20 89 58 Q88 74 80 82 L78 62 Q78 40 60 38 Q44 40 43 60 L43 84 Q32 76 31 60Z', c.b);
      s += F('M43 60 Q44 40 60 38 Q78 40 78 62 L75 52 Q62 43 47 52Z', c.c, ' opacity=".6"');
      s += F('M34 36 Q46 20 62 20', 'none', ' stroke="#fff" stroke-width="2" opacity=".35" stroke-linecap="round"');
      if (H.r >= 2) s += F('M43 84 L43 60 Q44 40 60 38 Q78 40 78 62 L80 82', 'none', ' stroke="' + (H.r >= 3 ? '#f2c14e' : c.a) + '" stroke-width="1.6"');
      if (H.v === 2) s += P('M32 50 Q18 44 12 30 Q24 36 34 40Z', c.b);
      break;
    case 'circlet':
      if (H.v === 1) s += P('M40 39 Q30 30 30 20 Q38 30 44 34Z', m.a);
      s += F('M36 43 Q60 31 84 42', 'none', ' stroke="' + OL + '" stroke-width="5" stroke-linecap="round"') + F('M36 43 Q60 31 84 42', 'none', ' stroke="' + m.b + '" stroke-width="3" stroke-linecap="round"');
      if (H.v === 2) s += P('M68 36 L71 26 L74 35 L78 27 L79 37Z', m.a);
      s += '<path d="M76 33 L80 37.5 L76 42 L72 37.5Z" fill="' + e + '" stroke="' + OL + '" stroke-width="1.2"' + (H.r >= 2 ? ' filter="url(#' + u + 'glow)"' : '') + '/>';
      break;
    case 'witch':
      s += '<ellipse cx="60" cy="31" rx="37" ry="7.8" fill="' + c.c + '" stroke="' + OL + '" stroke-width="1.6"/>';
      s += P('M40 29 Q46 2 75 -12 Q70 -2 66 4 Q78 14 80 29Z', c.b);
      s += F('M48 22 Q52 6 64 -2', 'none', ' stroke="#fff" stroke-width="1.8" opacity=".3" stroke-linecap="round"');
      s += P('M41 27 Q60 32 79 27 L79 21.5 Q60 26.5 41 21.5Z', m.b);
      s += H.r >= 2 ? '<path d="M60 18.6 L61.6 22.4 L65.6 22.6 L62.4 25 L63.6 29 L60 26.6 L56.4 29 L57.6 25 L54.4 22.6 L58.4 22.4Z" fill="' + e + '" stroke="' + OL + '" stroke-width=".8"' + (H.r >= 3 ? ' filter="url(#' + u + 'glow)"' : '') + '/>' : P('M57 22 L63 22 L63 28 L57 28Z', m.a);
      break;
    case 'horned':
      if (H.v === 1) s += P('M40 34 Q20 36 22 18 Q30 10 36 18 Q30 22 34 26 Q38 28 44 26Z', '#f3ead2') + P('M80 34 Q100 36 98 18 Q90 10 84 18 Q90 22 86 26 Q82 28 76 26Z', '#f3ead2');
      else s += P('M40 32 Q22 28 18 9 Q28 22 44 26Z', '#f3ead2') + P('M80 32 Q98 28 102 9 Q92 22 76 26Z', '#f3ead2');
      s += P('M34 49 Q34 21 60 20 Q86 21 86 49 Q60 41 34 49Z', m.a);
      s += F('M60 20 Q86 21 86 49 Q76 45 66 44Z', m.b, ' opacity=".5"');
      s += P('M34 49 Q60 41 86 49 L86 53.5 Q60 45.5 34 53.5Z', m.b);
      s += '<circle cx="46" cy="48" r="1.3" fill="' + m.c + '"/><circle cx="60" cy="45.5" r="1.3" fill="' + m.c + '"/><circle cx="74" cy="48" r="1.3" fill="' + m.c + '"/>';
      if (H.v === 2) s += P('M57 21 L60 8 L63 21Z', m.b);
      s += gemAt(H, u, 60, 31, 2.8);
      break;
    case 'feather':
      s += P('M66 25 Q86 -6 105 -4 Q93 6 85 18 Q79 27 70 31Z', H.r >= 2 ? e : c.a, ' class="plume"') + F('M70 28 Q86 8 100 -2', 'none', ' stroke="' + OL + '" stroke-width="1"');
      s += P('M33 45 Q34 22 62 21 Q88 22 87 43 Q60 35 33 45Z', c.b);
      s += F('M62 21 Q88 22 87 43 Q78 39 68 38Z', c.c, ' opacity=".45"');
      s += P('M33 45 Q60 35 87 43 L87 47 Q60 39 33 49Z', H.r >= 3 ? '#f2c14e' : c.c);
      break;
  }
  return s;
}

function charmFront(Ch, u) {
  if (!Ch) return '';
  var p = pal(Ch), e = p.e, m = p.m, gl = ' filter="url(#' + u + 'glow)"';
  if (Ch.b === 'amulet') return F('M51 79 Q60 93 69 79', 'none', ' stroke="' + m.b + '" stroke-width="1.4"') + '<path d="M60 86 L64.5 91.5 L60 97 L55.5 91.5Z" fill="' + e + '" stroke="' + OL + '" stroke-width="1.2"' + gl + '/>';
  if (Ch.b === 'ring') return '<circle cx="83" cy="107" r="5.6" fill="none" stroke="' + m.b + '" stroke-width="1.8"/><circle cx="83" cy="101.6" r="2" fill="' + e + '"' + gl + '/>';
  if (Ch.b === 'orb') return '<g class="h-orb"><circle cx="101" cy="70" r="9" fill="' + e + '" opacity=".3" filter="url(#' + u + 'soft)"/><circle cx="101" cy="70" r="5.6" fill="' + e + '" stroke="' + OL + '" stroke-width="1.2"' + gl + '/><circle cx="99.2" cy="68.2" r="1.8" fill="#fff"/><ellipse cx="101" cy="70" rx="9" ry="2.6" fill="none" stroke="' + m.b + '" stroke-width="1.1" transform="rotate(-20 101 70)"/></g>';
  return '<g class="h-orb"><path d="M94 63 L105 61 L107 74 L96 78Z" fill="#8e8aa6" stroke="' + OL + '" stroke-width="1.4"/><path d="M100 64 L100 74 M97 67 L103 70" stroke="' + e + '" stroke-width="1.6" stroke-linecap="round"' + gl + '/></g>';
}

var HAIRS = ['#6b4a3a', '#2e2a3a', '#e8c27a', '#c4563c', '#f2eee6', '#7d86c8', '#e79ab6', '#4f8a6a'];
function heroSVG(eq, opt) {
  opt = opt || {};
  var u = uid(), hair = opt.hair || HAIRS[0], skin = '#ffe4d0', s = '';
  var W = eq.weapon, H = eq.helm, A = eq.armor, K = eq.cape, Ch = eq.charm, ac = armorCols(A);
  var hideTail = H && (H.b === 'hood' || H.b === 'great');
  s += '<ellipse cx="60" cy="150" rx="30" ry="5.5" fill="#000" opacity=".22"/>';
  s += '<g class="h-body">';
  s += '<g class="h-cape">' + cape(K, u) + '</g>';
  if (!hideTail) s += P('M40 44 Q16 50 20 80 Q26 70 34 72 Q30 62 42 56Z', hair, ' class="h-tail"');
  s += P('M35 52 Q32 76 42 83 Q52 85 58 77 L58 60Z', hair);
  // 腿
  if (!A || A.b !== 'robe') {
    s += line('M53.5 117 L53.5 137', ac.pants, 7) + line('M66.5 117 L66.5 137', ac.pants, 7);
  }
  s += P('M47.5 135 L58.5 135 L59 144 L47 144Z', ac.boot) + P('M61 135 L72 135 Q77 138 76.5 144 L61 144Z', ac.boot);
  // 后手臂
  s += line('M48 85 Q41 97 44 108', ac.sleeve, 7.6) + '<circle cx="44.5" cy="110" r="4.4" fill="' + skin + '" stroke="' + OL + '" stroke-width="1.4"/>';
  s += torso(A, u);
  if (Ch && Ch.b === 'amulet') s += charmFront(Ch, u);
  // 头
  s += '<circle cx="60" cy="52" r="24" fill="' + skin + '" stroke="' + OL + '" stroke-width="1.6"/>';
  s += '<ellipse cx="43.5" cy="56" rx="4" ry="5.4" fill="' + skin + '" stroke="' + OL + '" stroke-width="1.4"/>';
  s += '<g class="h-eyes"><ellipse cx="65" cy="56" rx="3.1" ry="4.5" fill="#3b2a52"/><ellipse cx="77.4" cy="55.5" rx="2.7" ry="4.1" fill="#3b2a52"/><circle cx="66.1" cy="54.2" r="1.35" fill="#fff"/><circle cx="78.3" cy="53.8" r="1.15" fill="#fff"/></g>';
  s += '<ellipse cx="62.5" cy="63.5" rx="4.2" ry="2.1" fill="#ff8fa3" opacity=".45"/><ellipse cx="80" cy="62.5" rx="3" ry="1.9" fill="#ff8fa3" opacity=".45"/>';
  s += F('M71.5 65.5 Q73.5 67.6 75.5 65.5', 'none', ' stroke="' + OL + '" stroke-width="1.3" stroke-linecap="round"');
  s += P('M35 55 Q33 27 60 26 Q86 26 85 47 Q80 40 73 44 Q70 35 62 41 Q55 34 48 44 Q44 42 41 50 Q38 50 35 55Z', hair);
  s += F('M47 33 Q57 28.5 68 31', 'none', ' stroke="#fff" stroke-opacity=".38" stroke-width="2.2" stroke-linecap="round"');
  if (!H || H.b === 'circlet') s += F('M58 27 Q55 15 65 13', 'none', ' stroke="' + OL + '" stroke-width="4.2" stroke-linecap="round"') + F('M58 27 Q55 15 65 13', 'none', ' stroke="' + hair + '" stroke-width="2.2" stroke-linecap="round"');
  s += helm(H, u);
  // 前手臂 + 武器
  s += line('M72 85 Q80 95 82 104', ac.sleeve, 7.8);
  s += '<g transform="translate(83 107)"><g class="h-wpn"><g transform="rotate(' + (W ? WPN_ROT[W.b] : 0) + ')">' + weapon(W, u) + '</g></g></g>';
  s += '<circle cx="83" cy="107" r="4.7" fill="' + skin + '" stroke="' + OL + '" stroke-width="1.4"/>';
  s += frontShoulder(A);
  if (Ch && Ch.b !== 'amulet') s += charmFront(Ch, u);
  s += '</g>';
  var vb = opt.crop || '0 -16 120 176';
  return '<svg viewBox="' + vb + '" class="hero-svg" aria-hidden="true">' + defs(u) + s + '</svg>';
}

// ---------- 装备图标 ----------
var ICON_VB = { helm: '12 -18 96 96', armor: '22 66 76 84', cape: '18 66 84 86', charm: '0 0 100 100' };
var WPN_FIT = { sword: [-32, 1.05], staff: [-18, .72], bow: [0, 1], axe: [-22, 1.1], dagger: [-17, 1.55], spear: [-27, .78] };
function iconSVG(it) {
  var u = uid(), s = '', vb = ICON_VB[it.s] || '0 0 100 100';
  if (it.s === 'weapon') {
    var f = WPN_FIT[it.b];
    vb = '0 0 100 100';
    s = '<g transform="translate(50 50) rotate(' + (it.b === 'bow' ? 0 : 45) + ') scale(' + f[1] + ') translate(0 ' + (-f[0]) + ')">' + weapon(it, u) + '</g>';
  } else if (it.s === 'helm') {
    s = '<circle cx="60" cy="52" r="24" fill="#000" opacity=".16"/>' + helm(it, u);
  } else if (it.s === 'armor') {
    s = torso(it, u) + frontShoulder(it);
  } else if (it.s === 'cape') {
    s = cape(it, u);
  } else {
    var p = pal(it), e = p.e, m = p.m, gl = ' filter="url(#' + u + 'glow)"';
    s += '<circle cx="50" cy="52" r="26" fill="' + e + '" opacity=".25" filter="url(#' + u + 'soft)"/>';
    if (it.b === 'amulet') s += F('M28 18 Q50 60 72 18', 'none', ' stroke="' + m.b + '" stroke-width="3"') + '<path d="M50 44 L64 60 L50 78 L36 60Z" fill="' + e + '" stroke="' + OL + '" stroke-width="2"' + gl + '/><path d="M50 48 L44 60 L50 60Z" fill="#fff" opacity=".7"/><circle cx="50" cy="42" r="4" fill="' + m.b + '" stroke="' + OL + '" stroke-width="1.6"/>';
    else if (it.b === 'ring') s += '<ellipse cx="50" cy="60" rx="22" ry="20" fill="none" stroke="' + OL + '" stroke-width="10"/><ellipse cx="50" cy="60" rx="22" ry="20" fill="none" stroke="' + m.b + '" stroke-width="7"/><path d="M36 52 Q40 44 48 42" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/><path d="M50 26 L60 38 L50 46 L40 38Z" fill="' + e + '" stroke="' + OL + '" stroke-width="2"' + gl + '/>';
    else if (it.b === 'orb') s += '<circle cx="50" cy="48" r="20" fill="' + e + '" stroke="' + OL + '" stroke-width="2"' + gl + '/><circle cx="43" cy="41" r="6" fill="#fff" opacity=".8"/><path d="M30 76 Q50 64 70 76 L66 84 L34 84Z" fill="' + m.b + '" stroke="' + OL + '" stroke-width="2"/>';
    else s += '<path d="M30 26 L66 20 L74 70 L38 82Z" fill="#8e8aa6" stroke="' + OL + '" stroke-width="2.2"/><path d="M36 30 L64 25 L60 40Z" fill="#fff" opacity=".2"/><path d="M52 32 L54 70 M42 46 L64 54 M46 62 L60 40" stroke="' + e + '" stroke-width="3.2" stroke-linecap="round"' + gl + '/>';
  }
  return '<svg viewBox="' + vb + '" class="icon-svg" aria-hidden="true">' + defs(u) + s + '</svg>';
}

// ---------- 怪物 ----------
var MON_COL = {
  fire: ['#ff9a6b', '#d9553a', '#ffd6c0'], frost: ['#a6e6ff', '#4fa3d6', '#ecfaff'], wind: ['#a8ea9c', '#4fae62', '#e6ffe0'],
  star: ['#cfb0ff', '#7d58d6', '#f2e8ff'], shadow: ['#8a76b8', '#46396e', '#c4b6ea'], holy: ['#ffe79a', '#deb03a', '#fff9dc'], storm: ['#ffe27a', '#d6a520', '#fff6cc']
};
var FAM = { slime: '史莱姆', mushroom: '蘑菇怪', wisp: '幽火灵', bat: '夜蝠', golem: '石魔像', drake: '龙' };
var POOLS = { low: ['slime', 'mushroom', 'wisp', 'slime'], mid: ['bat', 'golem', 'mushroom', 'slime', 'wisp'], high: ['drake', 'golem', 'drake', 'bat'] };
var HABITS = ['拖延', '倦怠', '分心', '内耗', '懒散', '焦虑', '迷茫', '熬夜', '摸鱼'];
function genMonster(seed, tier) {
  var r = rng(seed + '|mon|' + tier), f = rp(r, POOLS[tier]), e = rp(r, keys(MON_COL));
  var acc = tier === 'high' ? rp(r, ['crown', 'horns', 'crown']) : tier === 'mid' ? rp(r, ['none', 'horns', 'leaf', 'none']) : rp(r, ['none', 'leaf', 'none', 'bow']);
  var fam = f === 'drake' ? (tier === 'high' ? '巨龙' : '幼龙') : FAM[f];
  return {
    f: f, e: e, col: MON_COL[e], acc: acc, tier: tier,
    eyes: rp(r, ['cute', 'angry', 'sleepy', 'cute']), mouth: rp(r, ['fang', 'grin', 'o', 'smile']),
    sc: { low: .84, mid: .96, high: 1.08 }[tier],
    name: ELEMENTS[e].n + '·' + rp(r, HABITS) + fam + (tier === 'high' ? rp(r, ['王', '领主', '', '']) : '')
  };
}
function mEyes(mon, x1, y1, x2, y2, sz, u) {
  var s = '', t = mon.eyes, d = '#2b1d3a';
  if (mon.f === 'golem' || (mon.f === 'wisp' && t === 'angry')) {
    return '<path d="M' + (x1 - sz) + ' ' + y1 + ' L' + (x1 + sz) + ' ' + (y1 + 2) + ' M' + (x2 - sz) + ' ' + (y2 + 2) + ' L' + (x2 + sz) + ' ' + y2 + '" stroke="' + mon.col[0] + '" stroke-width="' + (sz * .9) + '" stroke-linecap="round" filter="url(#' + u + 'glow)"/>';
  }
  [[x1, y1], [x2, y2]].forEach(function (p, i) {
    if (!p[0]) return;
    if (t === 'sleepy') s += '<path d="M' + (p[0] - sz) + ' ' + p[1] + ' Q' + p[0] + ' ' + (p[1] + sz * .9) + ' ' + (p[0] + sz) + ' ' + p[1] + '" stroke="' + d + '" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
    else {
      s += '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="' + (sz * .78) + '" ry="' + sz + '" fill="' + d + '"/><circle cx="' + (p[0] - sz * .3) + '" cy="' + (p[1] - sz * .35) + '" r="' + (sz * .32) + '" fill="#fff"/>';
      if (t === 'angry') s += '<path d="M' + (p[0] - sz * 1.1) + ' ' + (p[1] - sz * (i ? 1.7 : 1.2)) + ' L' + (p[0] + sz * 1.1) + ' ' + (p[1] - sz * (i ? 1.2 : 1.7)) + '" stroke="' + d + '" stroke-width="2.6" stroke-linecap="round"/>';
    }
  });
  return s;
}
function mMouth(mon, x, y) {
  var d = '#2b1d3a';
  switch (mon.mouth) {
    case 'fang': return '<path d="M' + (x - 6) + ' ' + y + ' Q' + x + ' ' + (y + 5) + ' ' + (x + 6) + ' ' + y + '" stroke="' + d + '" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M' + (x - 3) + ' ' + (y + 1.6) + ' L' + (x - 1.5) + ' ' + (y + 5) + ' L' + x + ' ' + (y + 2.4) + 'Z" fill="#fff" stroke="' + d + '" stroke-width=".8"/>';
    case 'grin': return '<path d="M' + (x - 7) + ' ' + y + ' L' + (x - 3.5) + ' ' + (y + 3) + ' L' + x + ' ' + y + ' L' + (x + 3.5) + ' ' + (y + 3) + ' L' + (x + 7) + ' ' + y + '" stroke="' + d + '" stroke-width="2" fill="none" stroke-linejoin="round"/>';
    case 'o': return '<ellipse cx="' + x + '" cy="' + (y + 1) + '" rx="3" ry="3.8" fill="' + d + '"/>';
    default: return '<path d="M' + (x - 5) + ' ' + y + ' Q' + x + ' ' + (y + 6) + ' ' + (x + 5) + ' ' + y + 'Z" fill="' + d + '"/><path d="M' + (x - 2.5) + ' ' + (y + 2.6) + ' Q' + x + ' ' + (y + 4) + ' ' + (x + 2.5) + ' ' + (y + 2.6) + '" stroke="#ff8fa3" stroke-width="1.6" fill="none"/>';
  }
}
function mAcc(mon, x, y, u) {
  switch (mon.acc) {
    case 'crown': return P('M' + (x - 16) + ' ' + y + ' L' + (x - 14) + ' ' + (y - 16) + ' L' + (x - 7) + ' ' + (y - 8) + ' L' + x + ' ' + (y - 20) + ' L' + (x + 7) + ' ' + (y - 8) + ' L' + (x + 14) + ' ' + (y - 16) + ' L' + (x + 16) + ' ' + y + 'Z', '#ffd24a') + '<circle cx="' + x + '" cy="' + (y - 6) + '" r="2.6" fill="#ff5d7a" filter="url(#' + u + 'glow)"/>';
    case 'horns': return P('M' + (x - 12) + ' ' + (y + 2) + ' Q' + (x - 20) + ' ' + (y - 12) + ' ' + (x - 14) + ' ' + (y - 20) + ' Q' + (x - 10) + ' ' + (y - 8) + ' ' + (x - 4) + ' ' + y + 'Z', '#f3ead2') + P('M' + (x + 12) + ' ' + (y + 2) + ' Q' + (x + 20) + ' ' + (y - 12) + ' ' + (x + 14) + ' ' + (y - 20) + ' Q' + (x + 10) + ' ' + (y - 8) + ' ' + (x + 4) + ' ' + y + 'Z', '#f3ead2');
    case 'leaf': return F('M' + x + ' ' + (y + 2) + ' Q' + (x + 1) + ' ' + (y - 6) + ' ' + (x - 2) + ' ' + (y - 10), 'none', ' stroke="#3d7a3a" stroke-width="2"') + P('M' + (x - 2) + ' ' + (y - 8) + ' Q' + (x + 4) + ' ' + (y - 24) + ' ' + (x + 18) + ' ' + (y - 22) + ' Q' + (x + 12) + ' ' + (y - 8) + ' ' + (x - 2) + ' ' + (y - 8) + 'Z', '#7fd36e');
    case 'bow': return P('M' + x + ' ' + y + ' L' + (x - 12) + ' ' + (y - 8) + ' L' + (x - 12) + ' ' + (y + 6) + 'Z', '#ff8fb4') + P('M' + x + ' ' + y + ' L' + (x + 12) + ' ' + (y - 8) + ' L' + (x + 12) + ' ' + (y + 6) + 'Z', '#ff8fb4') + '<circle cx="' + x + '" cy="' + y + '" r="3" fill="#ff6f9c" stroke="' + OL + '" stroke-width="1.2"/>';
  }
  return '';
}
function monsterSVG(mon) {
  var u = uid(), c = mon.col, s = '';
  switch (mon.f) {
    case 'slime':
      s += P('M18 128 Q10 100 34 78 Q55 56 74 58 Q100 60 116 86 Q130 108 122 128Z', c[0]);
      s += F('M92 66 Q121 90 121.5 127 L98 127 Q113 100 92 66Z', c[1], ' opacity=".45"');
      s += F('M36 86 Q44 72 58 67', 'none', ' stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"') + '<circle cx="31" cy="98" r="3" fill="#fff" opacity=".7"/>';
      s += mEyes(mon, 48, 97, 71, 95, 6.5, u) + mMouth(mon, 58, 111) + '<ellipse cx="40" cy="108" rx="5" ry="2.6" fill="#ff8fa3" opacity=".5"/><ellipse cx="80" cy="106" rx="5" ry="2.6" fill="#ff8fa3" opacity=".5"/>';
      s += mAcc(mon, 72, 60, u);
      break;
    case 'mushroom':
      s += '<ellipse cx="56" cy="128" rx="9" ry="4.5" fill="#a77d5c" stroke="' + OL + '" stroke-width="1.4"/><ellipse cx="86" cy="128" rx="9" ry="4.5" fill="#a77d5c" stroke="' + OL + '" stroke-width="1.4"/>';
      s += P('M46 127 Q42 100 50 84 L90 84 Q98 100 94 127Z', '#fff1dc') + F('M80 85 L90 84 Q98 100 94 127 L84 127 Q90 104 80 85Z', '#e8d2b0');
      s += mEyes(mon, 60, 103, 79, 103, 4.8, u) + mMouth(mon, 69, 115);
      s += P('M12 90 Q16 34 70 30 Q124 34 128 90 Q100 98 70 96 Q40 98 12 90Z', c[0]);
      s += F('M14 88 Q40 96 70 94 Q100 96 126 88 Q123 80 118 78 Q70 92 20 80Z', c[1], ' opacity=".55"');
      s += '<circle cx="44" cy="55" r="8" fill="' + c[2] + '"/><circle cx="78" cy="43" r="10" fill="' + c[2] + '"/><circle cx="104" cy="62" r="7" fill="' + c[2] + '"/><circle cx="64" cy="71" r="5" fill="' + c[2] + '"/>';
      s += F('M30 58 Q38 42 54 36', 'none', ' stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".55"');
      s += mAcc(mon, 74, 31, u);
      break;
    case 'wisp':
      s += '<ellipse cx="70" cy="70" rx="40" ry="44" fill="' + c[0] + '" opacity=".35" filter="url(#' + u + 'soft)"/>';
      s += P('M60 30 Q57 10 72 0 Q70 14 84 18 Q88 28 80 32Z', c[0], ' class="m-flame" filter="url(#' + u + 'glow)"');
      s += P('M28 66 Q28 28 70 28 Q112 28 112 66 L112 116 Q102 104 93 116 Q83 104 72 116 Q61 104 51 116 Q40 104 28 116Z', c[2]);
      s += F('M88 32 Q112 40 112 66 L112 116 Q104 108 98 112 Q104 80 88 32Z', c[0], ' opacity=".4"');
      s += P('M30 84 Q16 86 14 96 Q24 96 30 92Z', c[2]);
      s += mEyes(mon, 52, 70, 76, 70, 6, u) + mMouth(mon, 64, 86);
      s += mAcc(mon, 70, 30, u);
      break;
    case 'bat':
      s += '<g class="m-wing-l">' + P('M52 74 Q22 46 4 62 Q13 70 10 82 Q21 79 25 90 Q33 83 45 92Z', c[1]) + F('M45 80 Q28 70 14 70 M42 86 Q32 82 25 88', 'none', ' stroke="' + OL + '" stroke-width="1" opacity=".5"') + '</g>';
      s += '<g class="m-wing-r">' + P('M88 74 Q118 46 136 62 Q127 70 130 82 Q119 79 115 90 Q107 83 95 92Z', c[1]) + '</g>';
      s += P('M52 64 L47 38 L63 57Z', c[0]) + P('M80 58 L93 38 L90 66Z', c[0]);
      s += '<circle cx="70" cy="82" r="27" fill="' + c[0] + '" stroke="' + OL + '" stroke-width="1.6"/>';
      s += '<ellipse cx="66" cy="92" rx="14" ry="12" fill="' + c[2] + '" opacity=".85"/>';
      s += mEyes(mon, 60, 78, 79, 78, 5.4, u) + mMouth(mon, 69, 93);
      s += '<path d="M60 108 L58 116 M80 108 L82 116" stroke="' + OL + '" stroke-width="2.4" stroke-linecap="round"/>';
      s += mAcc(mon, 70, 58, u);
      break;
    case 'golem': {
      var st = ['#b5b0c6', '#7f7996', '#d8d4e6'];
      s += P('M84 66 L112 70 Q122 92 112 112 Q102 116 98 106 L96 74Z', st[1]);
      s += P('M46 106 L64 106 L64 128 L44 128Z', st[1]) + P('M78 106 L96 106 L98 128 L78 128Z', st[1]);
      s += P('M30 64 Q30 52 44 50 L96 50 Q110 52 110 64 L106 110 Q70 118 34 110Z', st[0]);
      s += F('M86 50 L96 50 Q110 52 110 64 L106 110 Q96 112 88 113Z', st[1], ' opacity=".5"');
      s += F('M48 60 L56 72 L52 84 M92 92 L84 100', 'none', ' stroke="' + st[1] + '" stroke-width="1.8"');
      s += '<path d="M66 70 L74 70 L78 82 L70 94 L62 82Z" fill="none" stroke="' + c[0] + '" stroke-width="2.6" filter="url(#' + u + 'glow)"/>';
      s += P('M46 24 Q46 16 54 16 L86 16 Q94 16 94 24 L94 46 Q70 52 46 46Z', st[0]) + F('M80 16 L86 16 Q94 16 94 24 L94 46 Q88 48 82 48Z', st[1], ' opacity=".5"');
      s += P('M44 20 Q52 10 62 16 Q70 8 80 14 Q90 10 96 20 Q86 22 80 20 Q70 24 60 20 Q52 24 44 20Z', '#7fc26a');
      s += mEyes(mon, 58, 32, 78, 32, 5, u);
      s += P('M14 66 Q6 90 16 114 Q30 120 36 106 L38 68 Q26 60 14 66Z', st[0]);
      s += P('M96 50 L104 36 L110 52Z', c[0], ' opacity=".9"') + P('M104 54 L116 46 L114 60Z', c[1]);
      s += mAcc(mon, 70, 16, u);
      break;
    }
    case 'drake':
      s += P('M100 112 Q132 110 134 82 Q140 92 136 78 L126 84 Q124 98 104 98Z', c[0]);
      s += '<g class="m-wing-r">' + P('M86 74 Q108 28 134 38 Q124 48 128 58 Q116 56 114 68 Q104 64 98 80Z', c[1]) + F('M92 70 Q110 44 128 42 M100 74 Q112 58 120 58', 'none', ' stroke="' + OL + '" stroke-width="1" opacity=".5"') + '</g>';
      s += '<ellipse cx="66" cy="128" rx="10" ry="5" fill="' + c[1] + '" stroke="' + OL + '" stroke-width="1.4"/><ellipse cx="98" cy="128" rx="10" ry="5" fill="' + c[1] + '" stroke="' + OL + '" stroke-width="1.4"/>';
      s += '<ellipse cx="84" cy="100" rx="31" ry="27" fill="' + c[0] + '" stroke="' + OL + '" stroke-width="1.6"/>';
      s += P('M60 106 Q62 82 80 79 Q72 100 78 124 Q64 122 60 106Z', c[2]) + F('M63 94 L75 92 M62 104 L74 104 M64 114 L76 116', 'none', ' stroke="' + c[1] + '" stroke-width="1.4"');
      s += P('M88 74 L92 64 L96 74 M100 78 L106 70 L107 81', c[1]);
      s += '<g class="m-head">';
      s += P('M56 38 Q64 18 80 16 Q70 26 68 42Z', '#f3ead2') + P('M46 36 Q46 20 56 12 Q53 26 56 38Z', '#f3ead2');
      s += '<circle cx="52" cy="58" r="23" fill="' + c[0] + '" stroke="' + OL + '" stroke-width="1.6"/>';
      s += '<ellipse cx="30" cy="66" rx="17" ry="12" fill="' + c[0] + '" stroke="' + OL + '" stroke-width="1.6"/>';
      s += '<circle cx="20" cy="62" r="1.8" fill="' + OL + '"/><circle cx="26" cy="61" r="1.8" fill="' + OL + '"/>';
      s += F('M16 72 Q30 78 44 72', 'none', ' stroke="' + OL + '" stroke-width="1.8" stroke-linecap="round"') + '<path d="M22 74 L24 79 L26 75Z" fill="#fff" stroke="' + OL + '" stroke-width=".8"/>';
      s += mEyes(mon, 46, 53, 0, 0, 6.2, u);
      s += '<g class="m-smoke"><circle cx="14" cy="56" r="3" fill="#fff" opacity=".6"/><circle cx="9" cy="50" r="2.2" fill="#fff" opacity=".4"/></g>';
      s += mAcc(mon, 56, 36, u);
      s += '</g>';
      break;
  }
  var lift = mon.f === 'bat' ? -10 : 0;
  return '<svg viewBox="0 0 140 140" class="mon-svg" aria-hidden="true">' + defs(u) +
    '<ellipse cx="70" cy="131" rx="' + (mon.f === 'bat' || mon.f === 'wisp' ? 26 : 40) + '" ry="5.5" fill="#000" opacity=".22" class="m-shadow"/>' +
    '<g transform="translate(70 130) scale(' + mon.sc + ') translate(-70 ' + (-130 + lift) + ')"><g class="m-anim m-' + mon.f + '">' + s + '</g></g></svg>';
}

// ---------- 场景 ----------
var BIOMES = {
  meadow: { n: '风语草原', far: '#9cc3d6', mid: '#93cc72', near: '#70b156', ground: '#88c866', groundD: '#5f9e4a', fx: 'petal' },
  forest: { n: '苔光森林', far: '#86ad9b', mid: '#4f8c60', near: '#376d48', ground: '#64a052', groundD: '#41783a', fx: 'firefly' },
  snow:   { n: '霜鸣雪原', far: '#bccfe8', mid: '#e2ebf7', near: '#cbdaee', ground: '#f4f8ff', groundD: '#c7d6ea', fx: 'snow' },
  ruins:  { n: '浮空遗迹', far: '#aecae2', mid: '#a8d49c', near: '#88be7c', ground: '#a4d286', groundD: '#70a55e', fx: 'mote' },
  shore:  { n: '碧波海岸', far: '#93bfd6', mid: '#d9c08a', near: '#c7a46e', ground: '#f1ddab', groundD: '#d4b980', fx: 'sparkle' }
};
var SKY = {
  dawn:  ['#f0b4cf', '#fcd7c4', '#fff1da'],
  day:   ['#6db6e6', '#a8d9f2', '#eaf7f0'],
  dusk:  ['#4b4088', '#d97f9b', '#ffc48a'],
  night: ['#0d1636', '#1f2d60', '#3b4b80']
};
var TOD_NAME = { dawn: '黎明', day: '白昼', dusk: '黄昏', night: '星夜' };
function timeOfDay(h) { if (h === undefined) h = new Date().getHours(); return h >= 5 && h < 8 ? 'dawn' : h >= 8 && h < 17 ? 'day' : h >= 17 && h < 19 ? 'dusk' : 'night'; }
function biomeOf(seed) { return rp(rng(seed + '|biome'), keys(BIOMES)); }

function ridge(r, y, amp, n, bottom) {
  var pts = [], step = 420 / n, i;
  for (i = 0; i <= n; i++) pts.push([i * step - 10, y + (r() - .5) * 2 * amp]);
  var d = 'M-10 ' + bottom + ' L' + pts[0][0] + ' ' + pts[0][1];
  for (i = 0; i < n; i++) { var p = pts[i], q = pts[i + 1]; d += ' Q' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ' ' + ((p[0] + q[0]) / 2).toFixed(1) + ' ' + ((p[1] + q[1]) / 2).toFixed(1); }
  return d + ' L410 ' + pts[n][1].toFixed(1) + ' L410 ' + bottom + 'Z';
}
function peaks(r, y, amp, n, bottom) {
  var d = 'M-10 ' + bottom, step = 420 / n;
  for (var i = 0; i <= n; i++) { var x = i * step - 10; d += ' L' + x.toFixed(1) + ' ' + (y + (i % 2 ? -amp * (.6 + r() * .6) : amp * r() * .4)).toFixed(1); }
  return d + ' L410 ' + bottom + 'Z';
}
function cloud(x, y, s, col, shade, dur, delay) {
  return '<g class="cloud" style="animation-duration:' + dur + 's;animation-delay:-' + delay + 's"><g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
    '<ellipse cx="0" cy="8" rx="34" ry="8" fill="' + shade + '"/><circle cx="-16" cy="2" r="12" fill="' + col + '"/><circle cx="2" cy="-6" r="17" fill="' + col + '"/><circle cx="20" cy="2" r="12" fill="' + col + '"/><ellipse cx="0" cy="6" rx="32" ry="7" fill="' + col + '"/>' +
    '<ellipse cx="2" cy="11" rx="30" ry="3.4" fill="' + shade + '" opacity=".8"/></g></g>';
}
function roundTree(x, y, s, leaf, leafD) {
  return '<g transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + s.toFixed(2) + ')"><rect x="-2.5" y="-14" width="5" height="16" rx="2" fill="#7a5236"/>' +
    '<circle cx="0" cy="-22" r="11" fill="' + leafD + '"/><circle cx="-8" cy="-17" r="8" fill="' + leafD + '"/><circle cx="8" cy="-17" r="7.5" fill="' + leafD + '"/>' +
    '<circle cx="5" cy="-26" r="9" fill="' + leaf + '"/><circle cx="-5" cy="-27" r="8.5" fill="' + leaf + '"/><circle cx="-7" cy="-30" r="3" fill="#fff" opacity=".22"/></g>';
}
function pine(x, y, s, col, snow) {
  return '<g transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + s.toFixed(2) + ')"><rect x="-2" y="-6" width="4" height="8" fill="#6a4a32"/>' +
    '<path d="M0 -42 L12 -20 L-12 -20Z M0 -32 L15 -6 L-15 -6Z" fill="' + col + '"/>' +
    (snow ? '<path d="M0 -42 L5.5 -32 L2 -30 L0 -33 L-3 -29.5 L-5.5 -32Z M0 -32 L4 -25 L0 -26 L-4 -24.5 L-6 -27Z M-15 -6 L-10 -14 L-6 -10 L-2 -14 L2 -9 L6 -13 L10 -10 L15 -6Z" fill="#fff" opacity=".95"/>' : '') + '</g>';
}
function tallTree(x, y, s, leaf, leafD) {
  return '<g transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + s.toFixed(2) + ')"><path d="M-5 0 L-3 -60 L3 -60 L5 0Z" fill="#5a3d2a"/>' +
    '<ellipse cx="0" cy="-66" rx="22" ry="20" fill="' + leafD + '"/><ellipse cx="-12" cy="-56" rx="14" ry="11" fill="' + leafD + '"/><ellipse cx="12" cy="-58" rx="13" ry="11" fill="' + leafD + '"/>' +
    '<ellipse cx="4" cy="-74" rx="15" ry="13" fill="' + leaf + '"/><ellipse cx="-8" cy="-72" rx="11" ry="10" fill="' + leaf + '"/></g>';
}
function pillar(x, y, h, broken) {
  var top = y - h;
  return '<g><rect x="' + (x - 7) + '" y="' + top + '" width="14" height="' + h + '" fill="#ece4d0"/><rect x="' + (x + 2) + '" y="' + top + '" width="5" height="' + h + '" fill="#c9bea4"/>' +
    '<path d="M' + (x - 4) + ' ' + top + ' L' + (x - 4) + ' ' + y + ' M' + x + ' ' + top + ' L' + x + ' ' + y + '" stroke="#d6ccb4" stroke-width="1"/>' +
    '<rect x="' + (x - 10) + '" y="' + (y - 4) + '" width="20" height="5" fill="#d6ccb4"/>' +
    (broken ? '<path d="M' + (x - 7) + ' ' + top + ' L' + (x - 3) + ' ' + (top - 5) + ' L' + (x + 1) + ' ' + (top - 1) + ' L' + (x + 4) + ' ' + (top - 7) + ' L' + (x + 7) + ' ' + top + 'Z" fill="#ece4d0"/>' : '<rect x="' + (x - 10) + '" y="' + (top - 5) + '" width="20" height="6" fill="#d6ccb4"/>') +
    '<path d="M' + (x - 7) + ' ' + (top + 6) + ' Q' + (x - 2) + ' ' + (top + 20) + ' ' + (x - 6) + ' ' + (top + 34) + '" stroke="#6fae5a" stroke-width="2.4" fill="none"/></g>';
}
function island(x, y, w, delay, leaf, leafD) {
  return '<g class="island" style="animation-delay:-' + delay + 's"><g transform="translate(' + x + ' ' + y + ')">' +
    '<path d="M' + (-w) + ' 0 Q0 -5 ' + w + ' 0 Q' + (w * .6) + ' 12 ' + (w * .15) + ' ' + (w * .9) + ' Q0 ' + (w * 1.05) + ' ' + (-w * .2) + ' ' + (w * .8) + ' Q' + (-w * .6) + ' 12 ' + (-w) + ' 0Z" fill="#a48a74"/>' +
    '<path d="M' + (-w * .4) + ' 4 Q' + (-w * .1) + ' ' + (w * .5) + ' 0 ' + (w * .8) + '" stroke="#86705c" stroke-width="2" fill="none"/>' +
    '<ellipse cx="0" cy="0" rx="' + w + '" ry="4" fill="' + leaf + '"/>' + roundTree(w * .3, 0, w / 34, leaf, leafD) + '</g></g>';
}

function sceneSVG(biomeKey, tod, seed) {
  var B = BIOMES[biomeKey] || BIOMES.meadow, r = rng(seed + '|scene'), u = uid(), i, x;
  var sky = SKY[tod], night = tod === 'night';
  if (biomeKey === 'snow' && tod === 'day') sky = ['#86c3ee', '#cfe8f7', '#f6fbff'];
  var s = '<defs><linearGradient id="' + u + 'sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + sky[0] + '"/><stop offset=".55" stop-color="' + sky[1] + '"/><stop offset="1" stop-color="' + sky[2] + '"/></linearGradient>' +
    '<radialGradient id="' + u + 'sun"><stop offset="0" stop-color="#fffbe8"/><stop offset=".35" stop-color="#fff2c4" stop-opacity=".9"/><stop offset="1" stop-color="#fff2c4" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="' + u + 'vig" cx=".5" cy=".45" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#1a1030" stop-opacity=".35"/></radialGradient>' +
    '<filter id="' + u + 'blur"><feGaussianBlur stdDeviation="6"/></filter></defs>';
  s += '<rect x="-10" y="-10" width="420" height="300" fill="url(#' + u + 'sky)"/>';
  // 星星 / 日月
  if (night || tod === 'dusk') {
    for (i = 0; i < (night ? 46 : 14); i++) s += '<circle class="star" style="animation-delay:-' + (r() * 4).toFixed(2) + 's" cx="' + (r() * 400).toFixed(1) + '" cy="' + (r() * 120).toFixed(1) + '" r="' + (.5 + r() * 1.1).toFixed(2) + '" fill="#fff"/>';
  }
  if (night) s += '<circle cx="318" cy="52" r="30" fill="#fff6d8" opacity=".18" filter="url(#' + u + 'blur)"/><circle cx="318" cy="52" r="15" fill="#fff6dc"/><circle cx="325" cy="47" r="13" fill="' + sky[0] + '"/>';
  else if (tod === 'day') s += '<circle cx="322" cy="46" r="56" fill="url(#' + u + 'sun)"/><circle cx="322" cy="46" r="15" fill="#fffdf2"/>';
  else s += '<circle cx="' + (tod === 'dusk' ? 300 : 90) + '" cy="150" r="70" fill="url(#' + u + 'sun)"/><circle cx="' + (tod === 'dusk' ? 300 : 90) + '" cy="150" r="24" fill="' + (tod === 'dusk' ? '#ffd9a0' : '#fff0e0') + '"/>';
  // 云
  var cc = night ? '#4b5b8e' : tod === 'dusk' ? '#f7c3b6' : tod === 'dawn' ? '#fff3f0' : '#ffffff';
  var cs = night ? '#33406e' : tod === 'dusk' ? '#c98aa6' : tod === 'dawn' ? '#f2c9d8' : '#d6e6f5';
  for (i = 0; i < 5; i++) s += cloud(0, 22 + r() * 70, .7 + r() * .9, cc, cs, 70 + r() * 80, r() * 150);
  if (biomeKey === 'forest' && !night) {
    for (i = 0; i < 4; i++) { x = 40 + i * 90 + r() * 30; s += '<path class="ray" style="animation-delay:-' + (i * 1.3) + 's" d="M' + x + ' -10 L' + (x + 26) + ' -10 L' + (x + 90) + ' 240 L' + (x + 40) + ' 240Z" fill="#fffbe0" opacity=".12"/>'; }
  }
  // 远景
  var land = '';
  if (biomeKey === 'snow') {
    land += '<path d="' + peaks(r, 120, 46, 9, 280) + '" fill="' + B.far + '"/>';
    land += '<path d="' + peaks(r, 112, 40, 9, 280).replace(/L/g, 'L') + '" fill="#fff" opacity=".35"/>';
  } else {
    land += '<path d="' + ridge(r, 130, 20, 6, 280) + '" fill="' + B.far + '"/>';
  }
  if (biomeKey === 'ruins') {
    land += island(70, 70, 26, 0, B.mid, B.near) + island(300, 96, 18, 2, B.mid, B.near) + island(214, 50, 12, 4, B.mid, B.near);
  }
  if (biomeKey === 'shore') {
    land += '<rect x="-10" y="150" width="420" height="80" fill="#4ea6cf"/><rect x="-10" y="150" width="420" height="10" fill="#8fd0ec" opacity=".6"/>';
    for (i = 0; i < 14; i++) land += '<path class="wave" style="animation-delay:-' + (r() * 3).toFixed(2) + 's" d="M' + (r() * 400).toFixed(0) + ' ' + (160 + r() * 30).toFixed(0) + ' q6 -3 12 0" stroke="#e6f8ff" stroke-width="1.4" fill="none" opacity=".8"/>';
    land += '<g class="boat"><path d="M120 162 L146 162 L142 168 L124 168Z" fill="#8a5a3a"/><path d="M133 160 L133 136 L146 158Z" fill="#fff8ec"/><path d="M131 160 L131 142 L122 158Z" fill="#f7d9b0"/></g>';
    land += '<path d="M330 186 Q336 150 360 140 L410 136 L410 200Z" fill="' + B.near + '"/><rect x="368" y="104" width="12" height="38" fill="#fff4e8"/><rect x="368" y="114" width="12" height="6" fill="#d9485a"/><rect x="368" y="128" width="12" height="6" fill="#d9485a"/><path d="M365 104 L383 104 L374 94Z" fill="#d9485a"/>' + (night || tod === 'dusk' ? '<circle cx="374" cy="100" r="16" fill="#ffe9a0" opacity=".5" filter="url(#' + u + 'blur)"/>' : '');
  } else {
    land += '<path d="' + ridge(r, 170, 14, 5, 280) + '" fill="' + B.mid + '"/>';
  }
  // 中景道具
  for (i = 0; i < 9; i++) {
    x = r() * 400; var y = biomeKey === 'shore' ? 0 : 170 + r() * 16;
    if (biomeKey === 'meadow') land += roundTree(x, y, .55 + r() * .4, '#7fc46a', '#5c9e4c');
    else if (biomeKey === 'forest') land += tallTree(x, y + 6, .55 + r() * .35, '#4c9460', '#2f6a44');
    else if (biomeKey === 'snow') land += pine(x, y, .6 + r() * .4, '#5f8f86', true);
    else if (biomeKey === 'ruins' && i < 4) land += pillar(60 + i * 90 + r() * 30, 186, 30 + r() * 30, r() < .6);
  }
  if (biomeKey === 'meadow') {
    x = r() < .5 ? 60 + r() * 50 : 280 + r() * 60;
    land += '<g transform="translate(' + x.toFixed(0) + ' 170)"><path d="M-6 0 L-3 -30 L3 -30 L6 0Z" fill="#f3e7d0"/><path d="M-6 -30 L0 -38 L6 -30Z" fill="#c4563c"/><g class="spin" style="transform-origin:0px -30px"><path d="M0 -30 L-2 -52 L2 -52Z M0 -30 L22 -32 L22 -28Z M0 -30 L2 -8 L-2 -8Z M0 -30 L-22 -28 L-22 -32Z" fill="#fff8ec" stroke="#b8a88a" stroke-width=".6"/></g></g>';
  }
  if (biomeKey !== 'shore') land += '<path d="' + ridge(r, 200, 8, 4, 280) + '" fill="' + B.near + '"/>';
  // 地面
  land += '<path d="M-10 280 L-10 224 Q100 214 200 220 Q300 226 410 214 L410 280Z" fill="' + B.ground + '"/>';
  land += '<path d="M-10 280 L-10 252 Q120 244 210 250 Q310 256 410 246 L410 280Z" fill="' + B.groundD + '" opacity=".55"/>';
  land += '<ellipse cx="200" cy="236" rx="150" ry="10" fill="#fff" opacity=".12"/>';
  for (i = 0; i < 26; i++) {
    x = r() * 400; y = 222 + r() * 52;
    if (biomeKey === 'snow') land += '<ellipse cx="' + x.toFixed(0) + '" cy="' + y.toFixed(0) + '" rx="' + (3 + r() * 6).toFixed(1) + '" ry="1.4" fill="#d5e2f2"/>';
    else if (biomeKey === 'shore') land += '<circle cx="' + x.toFixed(0) + '" cy="' + y.toFixed(0) + '" r="' + (.8 + r()).toFixed(1) + '" fill="#c7a46e"/>';
    else land += '<path d="M' + x.toFixed(0) + ' ' + y.toFixed(0) + ' l-2 -6 M' + x.toFixed(0) + ' ' + y.toFixed(0) + ' l1 -7 M' + x.toFixed(0) + ' ' + y.toFixed(0) + ' l3 -5" stroke="' + B.groundD + '" stroke-width="1.3" stroke-linecap="round"/>';
    if (biomeKey === 'meadow' && i % 3 === 0) land += '<circle cx="' + (x + 3).toFixed(0) + '" cy="' + (y - 6).toFixed(0) + '" r="2" fill="' + rp(r, ['#fff', '#ffd2e0', '#ffe27a', '#c9b6ff']) + '"/>';
  }
  // 两侧前景装饰（框住画面）
  if (biomeKey === 'forest') land += tallTree(-6, 286, 1.5, '#3f8455', '#24563a') + tallTree(408, 290, 1.6, '#3f8455', '#24563a');
  else if (biomeKey === 'snow') land += pine(8, 284, 1.5, '#4f7f78', true) + pine(396, 288, 1.7, '#4f7f78', true);
  else if (biomeKey === 'meadow') land += roundTree(-2, 284, 1.7, '#6fb85e', '#4d8f42') + roundTree(404, 290, 1.5, '#6fb85e', '#4d8f42');
  else if (biomeKey === 'ruins') land += pillar(12, 286, 90, true) + pillar(392, 290, 70, true);
  else land += '<path d="M-10 280 L-10 200 Q14 196 24 220 Q30 250 40 280Z" fill="#b89462"/><path d="M410 280 L410 210 Q388 206 380 230 Q376 260 366 280Z" fill="#b89462"/>';
  s += land;
  if (night) s += '<rect x="-10" y="100" width="420" height="190" fill="#141c48" opacity=".42"/>';
  else if (tod === 'dusk') s += '<rect x="-10" y="100" width="420" height="190" fill="#7a3a6a" opacity=".18"/>';
  else if (tod === 'dawn') s += '<rect x="-10" y="100" width="420" height="190" fill="#ff9fb0" opacity=".1"/>';
  s += '<rect x="-10" y="-10" width="420" height="300" fill="url(#' + u + 'vig)"/>';
  return '<svg viewBox="0 0 400 280" preserveAspectRatio="xMidYMid slice" class="scene-svg" aria-hidden="true">' + s + '</svg>';
}

// 飘落粒子（HTML 层）
function fxHTML(kind, tod, seed, n) {
  var r = rng(seed + '|fx'), out = '';
  if (tod === 'night' && kind !== 'snow') kind = 'firefly';
  n = n || 16;
  for (var i = 0; i < n; i++) {
    out += '<i class="pt pt-' + kind + '" style="left:' + (r() * 100).toFixed(1) + '%;top:' + (kind === 'firefly' || kind === 'mote' || kind === 'sparkle' ? (35 + r() * 55).toFixed(1) + '%' : '-6%') +
      ';animation-duration:' + (5 + r() * 7).toFixed(1) + 's;animation-delay:-' + (r() * 10).toFixed(1) + 's;--s:' + (.6 + r() * .8).toFixed(2) + ';--dx:' + ((r() - .5) * 120).toFixed(0) + 'px"></i>';
  }
  return out;
}

// ---------- 宝箱 ----------
var CHEST = [
  { a: '#c48d55', b: '#8a5a30', m: '#8d8a86', ml: '#cfcac2' },
  { a: '#b98654', b: '#7f5230', m: '#5f9a6a', ml: '#aee6b6' },
  { a: '#5f84bf', b: '#3a5288', m: '#d0dcee', ml: '#ffffff' },
  { a: '#7d52bc', b: '#4c2a80', m: '#f0c45a', ml: '#fff0b0' },
  { a: '#e9b644', b: '#a8701a', m: '#fff3c4', ml: '#ffffff' }
];
function chestSVG(rar) {
  var C = CHEST[rar] || CHEST[0], u = uid(), R = RARITY[rar] || RARITY[0], s = '';
  s += '<ellipse cx="60" cy="102" rx="46" ry="6" fill="#000" opacity=".25"/>';
  s += '<g class="c-beam"><path d="M30 58 L8 -60 L112 -60 L90 58Z" fill="' + R.c + '" opacity=".35" filter="url(#' + u + 'soft)"/><ellipse cx="60" cy="58" rx="40" ry="9" fill="' + R.c + '" filter="url(#' + u + 'glow)"/></g>';
  s += '<path d="M14 58 L106 58 L103 99 Q60 104 17 99Z" fill="' + C.a + '" stroke="' + OL + '" stroke-width="2" stroke-linejoin="round"/>';
  s += '<path d="M15 72 L105 72 M16 86 L104 86" stroke="' + C.b + '" stroke-width="1.6"/>';
  s += '<path d="M28 58 L28 101 M92 58 L92 101" stroke="' + OL + '" stroke-width="9.5"/><path d="M28 58 L28 101 M92 58 L92 101" stroke="' + C.m + '" stroke-width="7"/>';
  s += '<path d="M26 64 L26 98" stroke="' + C.ml + '" stroke-width="1.6" opacity=".8"/>';
  s += '<g class="c-lid"><path d="M12 58 Q12 24 60 22 Q108 24 108 58Z" fill="' + C.a + '" stroke="' + OL + '" stroke-width="2" stroke-linejoin="round"/>';
  s += '<path d="M22 50 Q24 32 60 30 Q96 32 98 50" stroke="' + C.b + '" stroke-width="1.6" fill="none"/>';
  s += '<path d="M28 58 Q27 32 34 27 M92 58 Q93 32 86 27" stroke="' + OL + '" stroke-width="9.5" fill="none"/><path d="M28 58 Q27 32 34 27 M92 58 Q93 32 86 27" stroke="' + C.m + '" stroke-width="7" fill="none"/>';
  s += '<path d="M10 54 L110 54 L110 62 L10 62Z" fill="' + C.m + '" stroke="' + OL + '" stroke-width="2"/>';
  s += '<path d="M24 34 Q40 26 56 26" stroke="#fff" stroke-width="2.6" fill="none" opacity=".45" stroke-linecap="round"/>';
  if (rar >= 3) s += '<path d="M60 30 L65 38 L60 46 L55 38Z" fill="' + R.c + '" stroke="' + OL + '" stroke-width="1.4" filter="url(#' + u + 'glow)"/>';
  s += '</g>';
  s += '<path d="M51 54 L69 54 L69 74 Q60 79 51 74Z" fill="' + C.m + '" stroke="' + OL + '" stroke-width="2"/><circle cx="60" cy="63" r="3" fill="' + OL + '"/><path d="M60 64 L60 70" stroke="' + OL + '" stroke-width="2.4"/>';
  return '<svg viewBox="0 -60 120 166" class="chest-svg" aria-hidden="true">' + defs(u) + s + '</svg>';
}

// 页面远景（固定在背后的晚霞山谷）
function backdropSVG() {
  var r = rng('backdrop'), s = '', i;
  s += '<defs><linearGradient id="bdsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#151236"/><stop offset=".45" stop-color="#2c2457"/><stop offset=".75" stop-color="#6a4a7e"/><stop offset="1" stop-color="#c98a7e"/></linearGradient>' +
    '<radialGradient id="bdglow" cx=".5" cy="1" r=".7"><stop offset="0" stop-color="#ffcf8a" stop-opacity=".55"/><stop offset="1" stop-color="#ffcf8a" stop-opacity="0"/></radialGradient></defs>';
  s += '<rect width="1200" height="800" fill="url(#bdsky)"/><rect width="1200" height="800" fill="url(#bdglow)"/>';
  for (i = 0; i < 90; i++) s += '<circle class="star" style="animation-delay:-' + (r() * 5).toFixed(1) + 's" cx="' + (r() * 1200).toFixed(0) + '" cy="' + (r() * 420).toFixed(0) + '" r="' + (.5 + r() * 1.3).toFixed(1) + '" fill="#fff"/>';
  s += '<path d="' + ridge(r, 600, 50, 8, 800) + '" fill="#3a2e5e" transform="scale(3 1)"/>';
  // 城堡剪影
  s += '<g fill="#2a2148" transform="translate(860 560)"><rect x="0" y="-40" width="18" height="60"/><rect x="24" y="-70" width="16" height="90"/><path d="M22 -70 L32 -92 L42 -70Z"/><rect x="46" y="-30" width="40" height="50"/><rect x="90" y="-56" width="14" height="76"/><path d="M88 -56 L97 -74 L106 -56Z"/><rect x="30" y="-58" width="4" height="6" fill="#ffd98a"/><rect x="94" y="-44" width="4" height="6" fill="#ffd98a"/><rect x="60" y="-18" width="5" height="7" fill="#ffd98a"/></g>';
  s += '<path d="' + ridge(r, 690, 40, 7, 800) + '" fill="#241c42" transform="scale(3 1)"/>';
  return '<svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' + s + '</svg>';
}

function portalSVG() {
  return '<svg viewBox="0 0 140 60" class="portal-svg" aria-hidden="true"><g class="p-ring"><ellipse cx="70" cy="30" rx="58" ry="20" fill="none" stroke="#c9a8ff" stroke-width="2" opacity=".9"/><ellipse cx="70" cy="30" rx="46" ry="15" fill="none" stroke="#ffe7a0" stroke-width="1.2" stroke-dasharray="4 5"/><ellipse cx="70" cy="30" rx="30" ry="10" fill="#c9a8ff" opacity=".25"/></g></svg>';
}

window.GAME = {
  rng: rng, rp: rp, OL: OL, METALS: METALS, CLOTHS: CLOTHS, ELEMENTS: ELEMENTS, RARITY: RARITY, STATS: STATS, SLOTS: SLOTS, SLOT_KEYS: SLOT_KEYS, HAIRS: HAIRS,
  BIOMES: BIOMES, TOD_NAME: TOD_NAME, timeOfDay: timeOfDay, biomeOf: biomeOf,
  genItem: genItem, itemPower: itemPower, itemType: itemType, statText: statText, genMonster: genMonster,
  heroSVG: heroSVG, iconSVG: iconSVG, monsterSVG: monsterSVG, sceneSVG: sceneSVG, fxHTML: fxHTML, chestSVG: chestSVG, backdropSVG: backdropSVG, portalSVG: portalSVG
};
})();
