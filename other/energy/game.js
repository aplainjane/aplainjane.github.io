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
  weapon: { n: '武器', main: ['atk'], bases: { sword: '长剑', greatsword: '巨剑', dagger: '短刃', staff: '法杖', bow: '长弓', book: '魔导书', axe: '战斧', hammer: '战锤', spear: '长枪', scythe: '镰刀' } },
  helm:   { n: '头饰', main: ['hp', 'crit', 'def'], bases: { great: '战盔', hood: '兜帽', circlet: '头环', witch: '尖帽', cap: '圆盔', beret: '贝雷帽', crown: '王冠', wreath: '花冠', cathood: '猫耳兜帽', band: '发带' }, legacy: { horned: '角盔', feather: '羽帽' } },
  armor:  { n: '护甲', main: ['def', 'hp'], bases: { plate: '板甲', chain: '锁子甲', leather: '皮甲', coat: '旅人风衣', robe: '法袍', miko: '巫女服' } },
  cape:   { n: '披风', main: ['spd', 'def', 'hp'], bases: { cloak: '斗篷', mantle: '披肩', wing: '羽翼披风', tattered: '旅人斗篷', butterfly: '蝶翼', dragon: '龙翼' } },
  charm:  { n: '饰品', main: ['luck', 'crit', 'critd'], bases: { amulet: '护符', ring: '指环', orb: '宝珠', rune: '符石', fairy: '小精灵', clover: '四叶草', bell: '铃铛', feather: '羽饰', crystal: '浮游水晶' } }
};
var SLOT_KEYS = ['weapon', 'helm', 'armor', 'cape', 'charm'];
var ARMOR_CLASS = { plate: '重甲', chain: '重甲', leather: '轻甲', coat: '轻甲', robe: '布甲', miko: '布甲' };
var EPITHETS = ['破晓', '星陨', '永夜', '苍穹', '龙吟', '月咏', '誓约', '天狼', '初雪', '余晖', '风之旅人', '远方之歌', '黎明'];
var FLAVOR = {
  weapon: ['挥下去的时候，好像能听见风的声音。', '刃上刻着一行小字：「今天也要出发」。', '握柄被前任主人磨得很光滑。', '只要有一点点勇气，它就会发光。', '据说铁匠是一边哼歌一边锻造它的。'],
  helm:   ['戴上它，脑袋里的杂音就安静下来了。', '内衬有阳光晒过的味道。', '帽檐挡住了雨，也挡住了焦虑。', '有一只小鸟曾在上面筑巢。'],
  armor:  ['比看起来轻，比想象中暖。', '每一道划痕都是一次没有放弃的证明。', '缝线里藏着故乡的花瓣。', '穿上它，连深呼吸都更踏实了。'],
  cape:   ['风吹起来的时候，像要飞去很远的地方。', '在山顶展开时最好看。', '裹着它睡觉，会梦见草原。', '边角绣着旅途走过的地名。'],
  charm:  ['在掌心微微发热，像小小的心跳。', '对着它许愿，好运会悄悄靠近。', '星星落下来时，被谁捡起来做成了这个。', '只要还在前进，它就不会熄灭。']
};
var METAL_LIKE = { weapon: 1, charm: 1 };
var METAL_BASE = { great: 1, horned: 1, circlet: 1, plate: 1, chain: 1, crown: 1, cap: 1 };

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
  var parts = partsFor(slot, base).map(function (n) { return Math.floor(r() * n); }); // 每个部件各自随机 → 自由组合
  var lv = o.lv || 1, lvF = 1 + (lv - 1) * .06, R = RARITY[rar];
  var mk = rp(r, S.main);
  var main = { k: mk, v: roundStat(STATS[mk].base * R.mul * lvF * (.9 + r() * .2), mk) };
  var pool = keys(STATS).filter(function (k) { return k !== mk; }), subs = [];
  for (i = 0; i < R.subs; i++) {
    var k = pool.splice(Math.floor(r() * pool.length), 1)[0];
    subs.push({ k: k, v: roundStat(STATS[k].sub * (1 + rar * .25) * lvF * (.7 + r() * .6), k) });
  }
  var mat = (METAL_LIKE[slot] || METAL_BASE[base]) ? METALS[m].n : CLOTHS[cl].n;
  var bn = modAdj({ s: slot, b: base, p: parts }) + S.bases[base], name;
  if (rar <= 1) name = mat + bn;
  else if (rar <= 3) name = ELEMENTS[e].w + '·' + mat + bn;
  else name = '「' + rp(r, EPITHETS) + '」' + ELEMENTS[e].w + bn;
  return { id: o.id || seed, s: slot, b: base, p: parts, r: rar, m: m, cl: cl, e: e, v: v, lv: lv, main: main, subs: subs, name: name, from: o.from || '', fl: rp(r, FLAVOR[slot]) };
}
function itemPower(it) {
  if (!it) return 0;
  var p = it.main.v * STATS[it.main.k].pw;
  it.subs.forEach(function (s) { p += s.v * STATS[s.k].pw; });
  return Math.round(p);
}
function itemType(it) {
  var S = SLOTS[it.s], bn = S.bases[it.b] || (S.legacy || {})[it.b] || '';
  if (it.s === 'armor') return '护甲 · ' + ARMOR_CLASS[it.b] + ' · ' + bn;
  return S.n + ' · ' + bn;
}

// ---------- 勇者纸娃娃 ----------
function pal(it) { return { m: METALS[it.m] || METALS.iron, c: CLOTHS[it.cl] || CLOTHS.azure, e: (ELEMENTS[it.e] || ELEMENTS.star).c }; }
function gemAt(it, u, x, y, r) {
  if (it.r < 2) return '';
  var e = pal(it).e, gl = it.r >= 3 ? ' filter="url(#' + u + 'glow)"' : '';
  return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + e + '" stroke="' + OL + '" stroke-width="1"' + gl + '/>' +
         '<circle cx="' + (x - r * .35) + '" cy="' + (y - r * .35) + '" r="' + (r * .35) + '" fill="#fff" opacity=".85"/>';
}

var WPN_ROT = { sword: 32, greatsword: 26, staff: 6, bow: -6, book: 0, axe: 26, hammer: 22, dagger: 44, spear: 12, scythe: 10 };
function weaponOld(it, u) {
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

function armorColsOld(A) {
  if (!A) return { sleeve: '#f1e6cb', pants: '#5d4c72', boot: '#6b4428' };
  var p = pal(A);
  if (A.b === 'plate') return { sleeve: p.m.b, pants: p.m.c, boot: p.m.c };
  if (A.b === 'leather') return { sleeve: p.c.b, pants: '#4d3d58', boot: '#5a3820' };
  return { sleeve: p.c.b, pants: p.c.c, boot: '#4a3040' };
}

function torsoOld(A, u) {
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
function frontShoulderOld(A) {
  if (!A) return '';
  var p = pal(A);
  if (A.b === 'plate') return P('M63 79 Q75 71 85 82 Q81 91 70 91 Q63 87 63 79Z', p.m.a) + (A.v === 1 ? P('M73 75 L78 64 L81 77Z', p.m.b) : '') + F('M68 80 Q75 76 81 82', 'none', ' stroke="#fff" stroke-width="1.6" opacity=".7"');
  if (A.b === 'leather' && A.v === 1) return P('M66 80 Q76 74 82 84 Q76 90 68 88Z', '#8a5634');
  return '';
}

function capeOld(K, u) {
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

function helmOld(H, u) {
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

function charmFrontOld(Ch, u) {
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
  var hideTail = hidesTail(H);
  s += '<ellipse cx="60" cy="150" rx="30" ry="5.5" fill="#000" opacity=".22"/>';
  s += '<g class="h-body">';
  s += '<g class="h-cape">' + cape(K, u) + '</g>';
  if (!hideTail) s += P('M40 44 Q16 50 20 80 Q26 70 34 72 Q30 62 42 56Z', hair, ' class="h-tail"');
  s += P('M35 52 Q32 76 42 83 Q52 85 58 77 L58 60Z', hair);
  // 腿
  if (!isLong(A)) {
    s += line('M53.5 117 L53.5 137', ac.pants, 7) + line('M66.5 117 L66.5 137', ac.pants, 7);
  }
  s += P('M47.5 135 L58.5 135 L59 144 L47 144Z', ac.boot) + P('M61 135 L72 135 Q77 138 76.5 144 L61 144Z', ac.boot);
  // 后手臂
  s += line('M48 85 Q41 97 44 108', ac.sleeve, 7.6) + '<circle cx="44.5" cy="110" r="4.4" fill="' + skin + '" stroke="' + OL + '" stroke-width="1.4"/>';
  s += torso(A, u) + capeFront(K, u);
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

// ---------- 模块化部件（新装备 it.p = 各部件编号，自由组合） ----------
// 旧装备没有 it.p，继续用上面的 *Old 画法，外观不变。
var WFAM = {
  sword: { kind: 'blade', L: 56, W: 3.6 }, greatsword: { kind: 'blade', L: 74, W: 5.6 }, dagger: { kind: 'blade', L: 28, W: 2.8 },
  staff: { kind: 'staff' }, bow: { kind: 'bow' }, book: { kind: 'book' },
  axe: { kind: 'pole', head: 4, top: -52, bot: 18 }, hammer: { kind: 'pole', head: 3, top: -50, bot: 18 },
  spear: { kind: 'pole', head: 4, top: -64, bot: 36 }, scythe: { kind: 'pole', head: 2, top: -62, bot: 40 }
};
var WKIND_PARTS = { blade: [8, 6, 5, 5], staff: [4, 7, 4], bow: [4, 3, 3], book: [4, 3, 3], pole: [4, 0, 5] };
var HSHELL = {
  great:   { top: [60, 21], front: [60, 37], side: [36, 46], hideTail: 1 },
  hood:    { top: [60, 19], front: [60, 39], side: [33, 54], hideTail: 1 },
  circlet: { top: [60, 27], front: [76, 37], side: [38, 42] },
  witch:   { top: [73, -10], front: [60, 24], side: [32, 31] },
  cap:     { top: [60, 20], front: [60, 31], side: [36, 46] },
  beret:   { top: [64, 22], front: [60, 41], side: [36, 44] },
  crown:   { top: [60, 15], front: [60, 33], side: [40, 41] },
  wreath:  { top: [60, 27], front: [73, 36], side: [38, 42] },
  cathood: { top: [60, 19], front: [60, 39], side: [33, 54], hideTail: 1 },
  band:    { top: [60, 27], front: [74, 38], side: [37, 45] }
};
var PARTS = { helm: [6, 5, 5], armor: [5, 5, 5, 4], cape: [4, 4, 3], charm: [4, 4] };
var LONG_ARMOR = { robe: 1, miko: 1 };
var BLADE_ADJ = ['', '叶刃', '弯月', '波纹', '断钢', '细身', '晶刃', '锯齿'];
var STAFF_ADJ = ['宝珠', '新月', '晶石', '星辰', '花苞', '日轮', '羽翼'];
var POLE_ADJ = { axe: ['', '双刃', '钩镰', '刺背'], hammer: ['', '圆头', '星棱'], spear: ['', '翼刃', '三叉', '戟刃'], scythe: ['', '双刃'] };
function partsFor(slot, base) {
  if (slot !== 'weapon') return PARTS[slot];
  var f = WFAM[base], c = WKIND_PARTS[f.kind].slice();
  if (f.kind === 'pole') c[1] = f.head;
  return c;
}
function modAdj(it) {
  if (!it.p || it.s !== 'weapon') return '';
  var f = WFAM[it.b];
  if (f.kind === 'blade') return BLADE_ADJ[it.p[0]] || '';
  if (f.kind === 'staff') return STAFF_ADJ[it.p[1]] || '';
  if (f.kind === 'pole') return (POLE_ADJ[it.b] || [])[it.p[1]] || '';
  return '';
}
function gemShape(cut, r, fill, extra) {
  switch (cut) {
    case 1: return '<path d="M0 ' + (-r) + ' L' + r * .8 + ' 0 L0 ' + r + ' L' + (-r * .8) + ' 0Z" fill="' + fill + '" stroke="' + OL + '" stroke-width="1"' + (extra || '') + '/>';
    case 2: return '<path d="M0 ' + r * .9 + ' C' + (-r * 1.4) + ' ' + (-r * .1) + ' ' + (-r * .6) + ' ' + (-r * 1.1) + ' 0 ' + (-r * .35) + ' C' + r * .6 + ' ' + (-r * 1.1) + ' ' + r * 1.4 + ' ' + (-r * .1) + ' 0 ' + r * .9 + 'Z" fill="' + fill + '" stroke="' + OL + '" stroke-width="1"' + (extra || '') + '/>';
    case 3: { var d = ''; for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; d += (i ? 'L' : 'M') + (Math.cos(a) * rr).toFixed(2) + ' ' + (Math.sin(a) * rr).toFixed(2); } return '<path d="' + d + 'Z" fill="' + fill + '" stroke="' + OL + '" stroke-width="1"' + (extra || '') + '/>'; }
    default: return '<circle r="' + r + '" fill="' + fill + '" stroke="' + OL + '" stroke-width="1"' + (extra || '') + '/>';
  }
}
function at(x, y, inner, sc) { return '<g transform="translate(' + x + ' ' + y + ')' + (sc ? ' scale(' + sc + ')' : '') + '">' + inner + '</g>'; }

// ===== 武器 =====
function bladePath(s, L, W) {
  var y0 = -12, y1 = -(12 + L), i, d;
  switch (s) {
    case 1: return 'M' + (-W * .7) + ' ' + y0 + ' Q' + (-W * 1.8) + ' ' + (y0 - L * .55) + ' 0 ' + y1 + ' Q' + W * 1.8 + ' ' + (y0 - L * .55) + ' ' + W * .7 + ' ' + y0 + 'Z';
    case 2: return 'M' + (-W) + ' ' + y0 + ' Q' + (-W * 1.6) + ' ' + (y0 - L * .6) + ' ' + W * .9 + ' ' + y1 + ' Q' + W * .4 + ' ' + (y0 - L * .45) + ' ' + W + ' ' + y0 + 'Z';
    case 3:
      d = 'M' + (-W) + ' ' + y0;
      for (i = 1; i <= 6; i++) d += ' Q' + (-W - (i % 2 ? W * .9 : -W * .3)) + ' ' + (y0 - L * .8 * (i - .5) / 6) + ' ' + (-W) + ' ' + (y0 - L * .8 * i / 6);
      d += ' L0 ' + y1 + ' L' + W + ' ' + (y0 - L * .8);
      for (i = 5; i >= 0; i--) d += ' Q' + (W + (i % 2 ? -W * .3 : W * .9)) + ' ' + (y0 - L * .8 * (i + .5) / 6) + ' ' + W + ' ' + (y0 - L * .8 * i / 6);
      return d + 'Z';
    case 4: return 'M' + (-W) + ' ' + y0 + ' L' + (-W) + ' ' + y1 + ' L' + W * 1.8 + ' ' + (y1 + L * .22) + ' L' + W * 1.2 + ' ' + y0 + 'Z';
    case 5: { var w = W * .45; return 'M' + (-w) + ' ' + y0 + ' L' + (-w) + ' ' + (y1 + 7) + ' L0 ' + y1 + ' L' + w + ' ' + (y1 + 7) + ' L' + w + ' ' + y0 + 'Z'; }
    case 6: return 'M' + (-W * .8) + ' ' + y0 + ' L' + (-W * 1.6) + ' ' + (y0 - L * .4) + ' L' + (-W * .6) + ' ' + (y0 - L * .72) + ' L0 ' + y1 + ' L' + W * .6 + ' ' + (y0 - L * .72) + ' L' + W * 1.6 + ' ' + (y0 - L * .4) + ' L' + W * .8 + ' ' + y0 + 'Z';
    case 7:
      d = 'M' + (-W) + ' ' + y0 + ' L' + (-W) + ' ' + (y1 + L * .14) + ' L0 ' + y1 + ' L' + W + ' ' + (y1 + L * .14);
      for (i = 1; i <= 6; i++) d += ' L' + (W + (i % 2 ? W * .9 : 0)) + ' ' + (y1 + L * .14 + (L * .86) * i / 6);
      return d + ' L' + W + ' ' + y0 + 'Z';
    default: return 'M' + (-W) + ' ' + y0 + ' L' + (-W) + ' ' + (y1 + L * .14) + ' L0 ' + y1 + ' L' + W + ' ' + (y1 + L * .14) + ' L' + W + ' ' + y0 + 'Z';
  }
}
function weaponMod(it, u) {
  var pl = pal(it), m = pl.m, c = pl.c, e = pl.e, r = it.r, p = it.p, F0 = WFAM[it.b], s = '';
  var wood = '#9a6438', glow = r >= 3 ? ' filter="url(#' + u + 'glow)"' : '', trim = r >= 3 ? '#f2c14e' : m.b;
  if (F0.kind === 'blade') {
    var L = F0.L, W = F0.W, bp = bladePath(p[0], L, W), crystal = p[0] === 6;
    if (r >= 3) s += '<path d="' + bp + '" fill="' + e + '" opacity=".7" filter="url(#' + u + 'soft)"/>';
    if (p[3] === 1) s += F('M0 4 Q-7 12 -4 21 M0 4 Q4 13 2 20', 'none', ' stroke="' + c.b + '" stroke-width="2.6" stroke-linecap="round" class="tassel"');
    s += P(bp, crystal ? e : m.a, crystal ? ' opacity=".9"' : '');
    if (p[0] !== 6 && p[0] !== 5) s += F('M0 -15 L0 ' + (-(12 + L * .82)), 'none', ' stroke="' + m.b + '" stroke-width="1.4"');
    s += F('M' + (-W + 1.2) + ' -20 L' + (-W + 1.2) + ' ' + (-(12 + L * .7)), 'none', ' stroke="#fff" stroke-width="1.1" opacity=".75"');
    if (p[3] === 2) s += '<path d="M0 -18 L0 ' + (-(12 + L * .75)) + '" stroke="' + e + '" stroke-width="1.8" stroke-dasharray="3 3" filter="url(#' + u + 'glow)"/>';
    switch (p[1]) {
      case 1: s += P('M-13 -11 Q-14 -20 -9 -23 Q-7 -15 0 -14 Q7 -15 9 -23 Q14 -20 13 -11 Q0 -8 -13 -11Z', trim); break;
      case 2: s += P('M-13 -17 Q0 -11 13 -17 L12 -11 Q0 -5 -12 -11Z', trim); break;
      case 3: s += P('M-2 -16 Q-12 -24 -19 -17 Q-13 -17 -15 -12 Q-8 -13 -2 -11Z', m.a) + P('M2 -16 Q12 -24 19 -17 Q13 -17 15 -12 Q8 -13 2 -11Z', m.a) + '<circle cx="0" cy="-13.5" r="3" fill="' + trim + '" stroke="' + OL + '"/>'; break;
      case 4: s += '<ellipse cx="0" cy="-14" rx="9" ry="4.2" fill="' + trim + '" stroke="' + OL + '" stroke-width="1.4"/>'; break;
      case 5: s += P('M-11 -16.5 L11 -16.5 L11 -11.5 L-11 -11.5Z', trim) + '<circle cx="-12.5" cy="-14" r="2.6" fill="' + e + '" stroke="' + OL + '"/><circle cx="12.5" cy="-14" r="2.6" fill="' + e + '" stroke="' + OL + '"/>'; break;
      default: s += P('M-11 -16.5 L11 -16.5 L11 -11.5 L-11 -11.5Z', trim);
    }
    var gl = it.b === 'greatsword' ? 17 : 13;
    s += P('M-2.3 -11.5 L2.3 -11.5 L2.3 ' + (gl - 12) + ' L-2.3 ' + (gl - 12) + 'Z', '#5a3a22') + F('M-2.3 -7 L2.3 -5 M-2.3 -3 L2.3 -1', 'none', ' stroke="' + c.b + '" stroke-width="1.2"');
    var py = gl - 8.5;
    switch (p[2]) {
      case 1: s += '<circle cx="0" cy="' + py + '" r="3.6" fill="none" stroke="' + OL + '" stroke-width="3.6"/><circle cx="0" cy="' + py + '" r="3.6" fill="none" stroke="' + trim + '" stroke-width="2"/>'; break;
      case 2: s += at(0, py, '<path d="M0 -4 L3.4 0 L0 4.5 L-3.4 0Z" fill="' + trim + '" stroke="' + OL + '" stroke-width="1.3"/>'); break;
      case 3: s += P('M-3 ' + (py - 3) + ' L0 ' + (py + 6) + ' L3 ' + (py - 3) + 'Z', trim); break;
      case 4: s += at(0, py, gemShape(it.v % 4, 3.4, e, glow)); break;
      default: s += '<circle cx="0" cy="' + py + '" r="3.4" fill="' + trim + '" stroke="' + OL + '" stroke-width="1.4"/>';
    }
    if (p[3] === 3 || r >= 2) s += gemAt(it, u, 0, -14, 2.4);
    if (p[3] === 4) s += F('M8 -12 Q10 -4 8 2', 'none', ' stroke="' + m.b + '" stroke-width="1"') + at(8, 4, gemShape(1, 2.6, e, glow));
  } else if (F0.kind === 'staff') {
    switch (p[0]) {
      case 1: s += line('M0 44 L0 -46', wood, 3.6) + F('M-2 40 Q4 30 -2 20 Q4 10 -2 0 Q4 -10 -2 -20 Q4 -30 -2 -40', 'none', ' stroke="' + c.b + '" stroke-width="1.6"'); break;
      case 2: s += line('M0 44 L0 -46', m.b, 3.4) + P('M-3 10 L3 10 L3 14 L-3 14Z', trim) + P('M-3 -20 L3 -20 L3 -16 L-3 -16Z', trim); break;
      case 3: s += line('M0 44 Q-4 12 1 -18 Q4 -34 0 -46', wood, 3.6) + '<ellipse cx="-6" cy="-26" rx="4" ry="2" fill="#7fd36e" stroke="' + OL + '" transform="rotate(-30 -6 -26)"/><ellipse cx="6" cy="2" rx="4" ry="2" fill="#7fd36e" stroke="' + OL + '" transform="rotate(30 6 2)"/>'; break;
      default: s += line('M0 44 L0 -46', wood, 3.6);
    }
    s += P('M-3 -38 L3 -38 L3 -32 L-3 -32Z', c.b);
    var orb = function (y, rr) { return '<circle cx="0" cy="' + y + '" r="' + rr + '" fill="' + e + '" stroke="' + OL + '" stroke-width="1.4"' + glow + '/><circle cx="' + (-rr * .3) + '" cy="' + (y - rr * .3) + '" r="' + rr * .3 + '" fill="#fff" opacity=".9"/>'; };
    switch (p[1]) {
      case 1: s += P('M-1 -44 Q-18 -58 -5 -78 Q-9 -60 5 -50Z', m.a) + orb(-64, 4.6); break;
      case 2: s += P('M0 -80 L8 -61 L0 -46 L-8 -61Z', e, glow) + F('M0 -76 L-4 -61 L0 -52Z', '#fff', ' opacity=".55"') + line('M-8 -50 L-4 -44 M8 -50 L4 -44', trim, 1.8); break;
      case 3: s += line('M0 -46 L0 -52', trim, 2) + at(0, -62, gemShape(3, 11, e, glow)) + '<circle cx="0" cy="-62" r="3" fill="#fff"/>'; break;
      case 4: for (var k = 0; k < 5; k++) s += '<ellipse cx="0" cy="-8" rx="4.5" ry="8" fill="' + (k % 2 ? c.a : c.b) + '" stroke="' + OL + '" stroke-width="1.1" transform="translate(0 -52) rotate(' + k * 72 + ')"/>'; s += orb(-52, 4); break;
      case 5: s += '<circle cx="0" cy="-60" r="11" fill="none" stroke="' + OL + '" stroke-width="4.4"/><circle cx="0" cy="-60" r="11" fill="none" stroke="' + trim + '" stroke-width="2.6"/>' + F('M0 -75 L0 -71 M15 -60 L11 -60 M-15 -60 L-11 -60 M10 -71 L8 -68 M-10 -71 L-8 -68', 'none', ' stroke="' + trim + '" stroke-width="2" stroke-linecap="round"') + orb(-60, 5); break;
      case 6: s += P('M-2 -56 Q-16 -70 -20 -60 Q-14 -60 -16 -54 Q-10 -56 -4 -50Z', c.a) + P('M2 -56 Q16 -70 20 -60 Q14 -60 16 -54 Q10 -56 4 -50Z', c.a) + orb(-57, 6); break;
      default: s += line('M-8 -48 Q-11 -66 0 -69 Q11 -66 8 -48', trim, 2.6) + orb(-57, 6.5);
    }
    if (p[2] === 1) s += F('M2 -38 Q10 -30 6 -18 M-2 -38 Q-8 -28 -4 -20', 'none', ' stroke="' + c.a + '" stroke-width="2.2" stroke-linecap="round" class="tassel"');
    if (p[2] === 2) s += F('M-6 -42 L-7 -34 M6 -42 L7 -32', 'none', ' stroke="' + m.b + '" stroke-width=".8"') + '<circle cx="-7" cy="-32" r="2" fill="' + e + '"/><circle cx="7" cy="-30" r="2" fill="' + trim + '"/>';
    if (p[2] === 3) s += '<g class="h-orb"><circle cx="-12" cy="-66" r="1.8" fill="' + e + '"' + glow + '/><circle cx="12" cy="-56" r="1.5" fill="' + e + '"/><circle cx="8" cy="-78" r="1.2" fill="#fff"/></g>';
    if (r >= 4) s += '<circle cx="0" cy="-60" r="16" fill="' + e + '" opacity=".25" filter="url(#' + u + 'soft)"/>';
  } else if (F0.kind === 'bow') {
    var arc = ['M0 -42 Q26 0 0 42', 'M0 -42 Q-7 -37 2 -31 Q27 0 2 31 Q-7 37 0 42', 'M0 -42 Q24 0 0 42', 'M0 -44 Q30 0 0 44'][p[0]];
    s += F('M0 -42 L0 42', 'none', ' stroke="#f6eed8" stroke-width="1.1"');
    if (p[0] === 3) s += P('M0 -44 Q30 0 0 44 Q20 0 0 -44Z', m.a);
    else s += line(arc, p[0] === 2 ? m.b : wood, 3.8);
    if (p[0] === 2) s += P('M10 -10 Q24 -20 26 -8 Q20 -6 12 -2Z', c.a) + P('M10 10 Q24 20 26 8 Q20 6 12 2Z', c.a);
    [-42, 42].forEach(function (y) {
      if (p[1] === 1) s += '<ellipse cx="0" cy="' + y + '" rx="2.4" ry="5" fill="#7fd36e" stroke="' + OL + '"/>';
      else if (p[1] === 2) s += at(0, y, gemShape(1, 3.2, e, glow));
      else s += '<circle cx="0" cy="' + y + '" r="2.6" fill="' + trim + '" stroke="' + OL + '"/>';
    });
    s += p[2] === 1 ? P('M-1 -9 L6 -9 L6 9 L-1 9Z', trim) : P('M-1 -8 L5 -8 L5 8 L-1 8Z', c.b);
    if (p[2] === 2 || r >= 2) s += gemAt(it, u, 3, 0, 3);
    if (r >= 3) s += '<path d="' + arc + '" stroke="' + e + '" stroke-width="2" fill="none" opacity=".7"' + glow + '/>';
  } else if (F0.kind === 'book') {
    var bk = '';
    bk += P('M-15 -20 L0 -16 L15 -20 L15 -1 L0 3 L-15 -1Z', c.b);
    bk += P('M-13 -19 L0 -15 L13 -19 L13 -4 L0 0 L-13 -4Z', '#fff8e6') + F('M0 -15 L0 0', 'none', ' stroke="' + OL + '" stroke-width="1"');
    bk += F('M-10 -14 L-3 -12 M-10 -10 L-3 -8 M3 -12 L10 -14 M3 -8 L10 -10', 'none', ' stroke="#b8a07a" stroke-width="1"');
    if (p[0] === 1) bk += P('M-15 -20 L-11 -19 L-15 -16Z M15 -20 L11 -19 L15 -16Z', trim);
    if (p[0] === 2) bk += '<circle cx="6.5" cy="-9" r="4" fill="none" stroke="' + e + '" stroke-width="1.4"' + glow + '/>';
    if (p[0] === 3) bk += at(-6.5, -9, gemShape(3, 4.5, e, glow));
    if (p[1] === 1) bk += P('M-2 -2 L2 -2 L2 5 L-2 5Z', trim);
    if (p[1] === 2) bk += at(0, 3, gemShape(it.v % 4, 2.6, e, glow));
    var fl = '';
    if (p[2] === 1) fl = '<g class="h-orb"><path d="M-22 -30 L-14 -32 L-13 -24 L-21 -22Z" fill="#fff8e6" stroke="' + OL + '" stroke-width=".8"/><path d="M16 -36 L23 -33 L20 -27 L14 -30Z" fill="#fff8e6" stroke="' + OL + '" stroke-width=".8"/></g>';
    if (p[2] === 2) fl = '<g class="h-orb"><circle cx="0" cy="-30" r="9" fill="none" stroke="' + e + '" stroke-width="1.2" stroke-dasharray="2 3"' + glow + '/></g>';
    s += at(4, -22, '<g class="h-orb">' + bk + '</g>' + fl);
    if (r >= 3) s += '<ellipse cx="4" cy="-28" rx="18" ry="12" fill="' + e + '" opacity=".25" filter="url(#' + u + 'soft)"/>';
  } else { // 长柄：斧 / 锤 / 枪 / 镰
    var top = F0.top, bot = F0.bot, sd = 'M0 ' + bot + ' L0 ' + top;
    switch (p[0]) {
      case 1: s += line(sd, wood, 3.6) + P('M-2.6 ' + (bot - 8) + ' L2.6 ' + (bot - 8) + ' L2.6 ' + (bot - 4) + ' L-2.6 ' + (bot - 4) + 'Z', m.b) + P('M-2.6 -20 L2.6 -20 L2.6 -16 L-2.6 -16Z', m.b); break;
      case 2: s += line(sd, m.b, 3.2) + '<circle cx="0" cy="' + bot + '" r="3" fill="' + trim + '" stroke="' + OL + '"/>'; break;
      case 3: s += line(sd, wood, 3.6) + F('M-2 ' + bot + ' Q3 ' + (bot - 12) + ' -2 ' + (bot - 24) + ' Q3 ' + (bot - 36) + ' -2 ' + (bot - 48), 'none', ' stroke="' + c.b + '" stroke-width="1.5"'); break;
      default: s += line(sd, wood, 3.6);
    }
    var h = p[1];
    if (it.b === 'axe') {
      s += P('M1 -50 Q23 -58 25 -37 Q23 -17 1 -26Z'.replace(/^/, ''), m.a);
      if (h === 1) s += P('M-1 -50 Q-21 -56 -22 -38 Q-21 -20 -1 -28Z', m.b);
      if (h === 2) s = s.replace(/<path d="M1 -50 Q23 -58 25 -37 Q23 -17 1 -26Z"[^>]*\/>/, P('M1 -50 L20 -52 Q25 -34 13 -20 L1 -30Z', m.a));
      if (h === 3) s += P('M-1 -44 L-14 -40 L-1 -36Z', m.b);
      s += F('M21 -51 Q27 -37 21 -22', 'none', ' stroke="#fff" stroke-width="1.6" opacity=".7"');
    } else if (it.b === 'hammer') {
      if (h === 1) s += '<ellipse cx="0" cy="-50" rx="14" ry="9" fill="' + m.a + '" stroke="' + OL + '" stroke-width="1.6"/>' + F('M-9 -54 Q-4 -58 2 -57', 'none', ' stroke="#fff" stroke-width="1.6" opacity=".8"');
      else if (h === 2) s += P('M-13 -58 L13 -58 L13 -42 L-13 -42Z', m.a) + P('M-13 -58 L-18 -50 L-13 -42Z M13 -58 L18 -50 L13 -42Z M-6 -58 L0 -64 L6 -58Z', m.b);
      else s += P('M-13 -58 L13 -58 L13 -42 L-13 -42Z', m.a) + F('M-13 -53 L13 -53', 'none', ' stroke="' + m.b + '" stroke-width="1.4"');
      s += gemAt(it, u, 0, -50, 3);
    } else if (it.b === 'spear') {
      s += P('M0 -90 L6.5 -72 L2.4 -65 L-2.4 -65 L-6.5 -72Z', m.a) + F('M0 -86 L-3 -72 L0 -68Z', '#fff', ' opacity=".7"');
      if (h === 1) s += P('M-3 -68 L-12 -75 L-5 -64Z', m.b) + P('M3 -68 L12 -75 L5 -64Z', m.b);
      if (h === 2) s += P('M-3 -66 L-9 -66 L-10 -82 L-6 -70Z', m.a) + P('M3 -66 L9 -66 L10 -82 L6 -70Z', m.a);
      if (h === 3) s += P('M2 -72 Q18 -66 16 -52 Q9 -58 2 -58Z', m.b);
      s += gemAt(it, u, 0, -64, 2.6);
    } else { // scythe
      s += P('M0 -60 Q32 -70 46 -42 Q30 -56 0 -52Z', m.a) + F('M6 -61 Q30 -66 42 -46', 'none', ' stroke="#fff" stroke-width="1.4" opacity=".75"');
      if (h === 1) s += P('M0 -60 Q-26 -68 -36 -46 Q-24 -56 0 -52Z', m.b);
      if (r >= 3) s += '<path d="M0 -60 Q32 -70 46 -42" stroke="' + e + '" stroke-width="2" fill="none"' + glow + '/>';
    }
    var oy = top + 12;
    if (p[2] === 1) s += F('M-1 ' + oy + ' Q-9 ' + (oy + 8) + ' -6 ' + (oy + 18) + ' M1 ' + oy + ' Q6 ' + (oy + 10) + ' 3 ' + (oy + 20), 'none', ' stroke="' + c.b + '" stroke-width="2.6" stroke-linecap="round" class="tassel"');
    if (p[2] === 2) s += P('M-1 ' + (oy + 6) + ' L-18 ' + (oy + 9) + ' L-14 ' + (oy + 14) + ' L-18 ' + (oy + 19) + ' L-1 ' + (oy + 17) + 'Z', c.b, ' class="tassel"');
    if (p[2] === 3) s += '<ellipse cx="0" cy="' + (top - 2) + '" rx="12" ry="3.4" fill="none" stroke="' + e + '" stroke-width="1.4"' + glow + ' class="h-orb"/>';
    if (p[2] === 4) s += F('M-2.4 ' + (oy + 4) + ' L2.4 ' + (oy + 8) + ' M-2.4 ' + (oy + 9) + ' L2.4 ' + (oy + 13), 'none', ' stroke="' + c.a + '" stroke-width="2"');
  }
  return s;
}

// ===== 头饰 =====
function helmMod(H, u) {
  var pl = pal(H), m = pl.m, c = pl.c, e = pl.e, p = H.p, A = HSHELL[H.b], s = '', back = '', glow = H.r >= 3 ? ' filter="url(#' + u + 'glow)"' : '';
  var trim = H.r >= 3 ? '#f2c14e' : m.b;
  switch (H.b) {
    case 'great':
      s += P('M33 57 Q31 22 60 21 Q89 22 87 57 L87 64 L80 64 L80 46 Q60 38 40 46 L40 65 L33 65Z', m.a) + F('M60 21 Q89 22 87 57 L87 64 L80 64 L80 46 Q72 42 64 41Z', m.b, ' opacity=".5"');
      s += F('M37 46 Q60 36 83 46', 'none', ' stroke="' + m.c + '" stroke-width="2.4"') + F('M42 30 Q50 24 58 24', 'none', ' stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"'); break;
    case 'hood': case 'cathood':
      s += P('M31 60 Q28 20 60 18 Q92 20 89 58 Q88 74 80 82 L78 62 Q78 40 60 38 Q44 40 43 60 L43 84 Q32 76 31 60Z', c.b) + F('M43 60 Q44 40 60 38 Q78 40 78 62 L75 52 Q62 43 47 52Z', c.c, ' opacity=".6"');
      if (H.b === 'cathood') s += P('M38 30 L36 8 L52 22Z', c.b) + P('M82 30 L86 8 L68 22Z', c.b) + F('M40 26 L39 14 L48 22Z M80 26 L83 14 L72 22Z', c.a);
      if (H.r >= 2) s += F('M43 84 L43 60 Q44 40 60 38 Q78 40 78 62 L80 82', 'none', ' stroke="' + trim + '" stroke-width="1.6"'); break;
    case 'circlet':
      s += F('M36 43 Q60 31 84 42', 'none', ' stroke="' + OL + '" stroke-width="5" stroke-linecap="round"') + F('M36 43 Q60 31 84 42', 'none', ' stroke="' + m.b + '" stroke-width="3" stroke-linecap="round"'); break;
    case 'witch':
      s += '<ellipse cx="60" cy="31" rx="37" ry="7.8" fill="' + c.c + '" stroke="' + OL + '" stroke-width="1.6"/>' + P('M40 29 Q46 2 75 -12 Q70 -2 66 4 Q78 14 80 29Z', c.b);
      s += P('M41 27 Q60 32 79 27 L79 21.5 Q60 26.5 41 21.5Z', m.b); break;
    case 'cap':
      s += P('M34 49 Q34 21 60 20 Q86 21 86 49 Q60 41 34 49Z', m.a) + F('M60 20 Q86 21 86 49 Q76 45 66 44Z', m.b, ' opacity=".5"') + P('M34 49 Q60 41 86 49 L86 53.5 Q60 45.5 34 53.5Z', m.b);
      s += '<circle cx="46" cy="48" r="1.3" fill="' + m.c + '"/><circle cx="60" cy="45.5" r="1.3" fill="' + m.c + '"/><circle cx="74" cy="48" r="1.3" fill="' + m.c + '"/>'; break;
    case 'beret':
      s += P('M33 45 Q34 22 62 21 Q88 22 87 43 Q60 35 33 45Z', c.b) + F('M62 21 Q88 22 87 43 Q78 39 68 38Z', c.c, ' opacity=".45"') + P('M33 45 Q60 35 87 43 L87 47 Q60 39 33 49Z', H.r >= 3 ? '#f2c14e' : c.c); break;
    case 'crown':
      s += P('M38 42 L35 20 L46 30 L52 13 L60 28 L68 13 L74 30 L85 20 L82 42 Q60 36 38 42Z', m.a) + F('M60 28 L68 13 L74 30 L85 20 L82 42 Q72 39 64 38Z', m.b, ' opacity=".45"');
      s += P('M38 42 Q60 36 82 42 L82 46 Q60 40 38 46Z', trim) + '<circle cx="52" cy="13" r="2" fill="' + e + '"/><circle cx="68" cy="13" r="2" fill="' + e + '"/>'; break;
    case 'wreath':
      for (var i = 0; i < 9; i++) { var t = i / 8, x = 36 + t * 48, y = 43 - Math.sin(t * Math.PI) * 11; s += '<ellipse cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" rx="5" ry="2.6" fill="' + (i % 2 ? '#7fd36e' : '#5fae58') + '" stroke="' + OL + '" stroke-width="1" transform="rotate(' + (-30 + t * 60).toFixed(0) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')"/>'; }
      [[44, 37], [60, 32], [76, 37]].forEach(function (q) { s += at(q[0], q[1], gemShape(0, 3, c.a) + '<circle r="1.3" fill="' + e + '"/>'); }); break;
    case 'band':
      back += P('M38 44 Q26 48 22 60 Q30 54 38 50Z', c.b, ' class="plume"') + P('M38 46 Q30 56 32 66 Q36 56 40 50Z', c.b, ' class="plume"');
      s += F('M36 44 Q60 32 84 42', 'none', ' stroke="' + OL + '" stroke-width="6.4" stroke-linecap="round"') + F('M36 44 Q60 32 84 42', 'none', ' stroke="' + c.b + '" stroke-width="4.4" stroke-linecap="round"');
      s += '<circle cx="38" cy="45" r="3.4" fill="' + c.b + '" stroke="' + OL + '" stroke-width="1.2"/>'; break;
  }
  var T = A.top, Fr = A.front, Sd = A.side;
  switch (p[0]) { // 顶饰
    case 1: back += at(T[0], T[1], P('M0 2 Q-14 -18 -32 -12 Q-16 -9 -8 4Z', c.b, ' class="plume"')); break;
    case 2: s += at(T[0], T[1], P('M0 2 Q4 -20 14 -28 Q12 -12 3 3Z', H.r >= 2 ? e : c.a, ' class="plume"') + F('M1 1 Q6 -14 13 -26', 'none', ' stroke="' + OL + '" stroke-width=".8"')); break;
    case 3: s += at(T[0], T[1] + 6, P('M-14 0 Q-26 -6 -26 -20 Q-18 -10 -8 -4Z', '#f3ead2') + P('M14 0 Q26 -6 26 -20 Q18 -10 8 -4Z', '#f3ead2')); break;
    case 4: back += at(T[0], T[1], P('M-12 3 Q0 -16 12 3Z', c.b)); break;
    case 5: s += at(T[0], T[1], F('M0 0 Q3 -8 0 -14', 'none', ' stroke="' + OL + '" stroke-width="1.6"') + at(0, -17, gemShape(3, 4.6, e, glow))); break;
  }
  switch (p[1]) { // 额饰
    case 1: s += at(Fr[0], Fr[1], gemShape(1, 3.6, e, glow)); break;
    case 2: s += at(Fr[0], Fr[1], '<circle r="4.4" fill="' + trim + '" stroke="' + OL + '" stroke-width="1.2"/>' + gemShape(3, 2.6, e)); break;
    case 3: s += at(Fr[0], Fr[1], [0, 72, 144, 216, 288].map(function (a) { return '<ellipse cx="0" cy="-3" rx="2" ry="3.2" fill="' + c.a + '" stroke="' + OL + '" stroke-width=".7" transform="rotate(' + a + ')"/>'; }).join('') + '<circle r="1.6" fill="' + e + '"/>'); break;
    case 4: s += at(Fr[0], Fr[1], '<circle cx="-5.5" r="4" fill="' + e + '" opacity=".55" stroke="' + m.b + '" stroke-width="1.6"/><circle cx="5.5" r="4" fill="' + e + '" opacity=".55" stroke="' + m.b + '" stroke-width="1.6"/><path d="M-1.5 0 L1.5 0" stroke="' + m.b + '" stroke-width="1.6"/>'); break;
  }
  switch (p[2]) { // 侧饰
    case 1: s += at(Sd[0], Sd[1], P('M0 0 Q-12 -12 -16 -4 Q-10 -4 -12 2 Q-6 0 0 4Z', m.a)); break;
    case 2: back += at(Sd[0], Sd[1], P('M0 0 Q-6 10 -4 22 L0 20 Q-1 10 3 2Z', c.b, ' class="plume"')); break;
    case 3: s += at(Sd[0], Sd[1], P('M0 0 Q-8 -4 -8 -12 Q-3 -6 3 -3Z', '#f3ead2')); break;
    case 4: s += at(Sd[0], Sd[1], '<ellipse cx="-5" cy="-2" rx="5" ry="2.4" fill="#7fd36e" stroke="' + OL + '" transform="rotate(-30 -5 -2)"/><ellipse cx="-4" cy="4" rx="4.4" ry="2.2" fill="#5fae58" stroke="' + OL + '" transform="rotate(20 -4 4)"/>'); break;
  }
  return back + s + (H.r >= 2 && !p[1] ? gemAt(H, u, Fr[0], Fr[1], 2.6) : '');
}

// ===== 护甲 =====
function armorColsMod(A) {
  var pl = pal(A);
  switch (A.b) {
    case 'plate': case 'chain': return { sleeve: pl.m.b, pants: pl.m.c, boot: pl.m.c };
    case 'miko': return { sleeve: '#fff8f0', pants: pl.c.c, boot: '#4a3040' };
    case 'leather': return { sleeve: pl.c.b, pants: '#4d3d58', boot: '#5a3820' };
    default: return { sleeve: pl.c.b, pants: A.b === 'coat' ? '#4d3d58' : pl.c.c, boot: A.b === 'coat' ? '#5a3820' : '#4a3040' };
  }
}
function torsoMod(A, u) {
  var pl = pal(A), m = pl.m, c = pl.c, e = pl.e, p = A.p, s = '', long = LONG_ARMOR[A.b];
  var lower = p[2] || 0;
  // 下摆（先画，被上身盖住）
  if (!long) {
    var dl = lower || { plate: 1, chain: 1, leather: 2, coat: 0 }[A.b];
    if (dl === 1) s += P('M42 108 L78 108 L81 126 Q60 131 39 126Z', A.b === 'chain' ? m.b : m.b) + F('M51 110 L49 127 M60 110 L60 129 M69 110 L71 127', 'none', ' stroke="' + m.c + '" stroke-width="1.3"');
    if (dl === 2) s += P('M44 112 L47 127 L54 127 L52 112Z', '#8a5634') + P('M57 112 L57 129 L64 129 L64 112Z', '#8a5634') + P('M68 112 L70 127 L77 127 L76 112Z', '#8a5634');
    if (dl === 3) s += P('M43 108 L77 108 L82 126 Q60 130 38 126Z', c.b) + F('M39 124 Q60 128 81 124', 'none', ' stroke="' + c.a + '" stroke-width="2"');
  }
  switch (A.b) {
    case 'plate':
      s += P('M45 80 Q60 73 75 80 L77 112 Q60 117 43 112Z', m.a) + F('M60 76 L60 115 Q70 114 77 112 L75 80 Q68 77 60 76Z', m.b, ' opacity=".55"');
      s += F('M60 78 L60 113', 'none', ' stroke="' + m.c + '" stroke-width="1.2"') + F('M49 85 Q50.5 95 48.5 104', 'none', ' stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".75"'); break;
    case 'chain':
      s += P('M45 80 Q60 74 75 80 L77 114 Q60 118 43 114Z', m.b);
      for (var yy = 84; yy < 114; yy += 5) s += F('M45 ' + yy + ' Q48 ' + (yy + 2.5) + ' 51 ' + yy + ' Q54 ' + (yy + 2.5) + ' 57 ' + yy + ' Q60 ' + (yy + 2.5) + ' 63 ' + yy + ' Q66 ' + (yy + 2.5) + ' 69 ' + yy + ' Q72 ' + (yy + 2.5) + ' 75 ' + yy, 'none', ' stroke="' + m.c + '" stroke-width=".9" opacity=".8"');
      s += P('M50 78 Q60 84 70 78 L70 82 Q60 88 50 82Z', c.b); break;
    case 'leather':
      s += P('M46 80 Q60 75 74 80 L77 120 Q60 124 43 120Z', '#a8714a') + F('M62 78 L74 80 L77 120 Q70 122 64 122Z', '#7d4f30', ' opacity=".6"') + P('M56.5 78.5 L60 100 L63.5 78.5Z', c.a); break;
    case 'coat':
      s += P('M45 80 Q60 74 75 80 L81 134 L64 129 L60 98 L56 129 L39 134Z', c.b) + F('M62 78 L75 80 L81 134 L70 131Z', c.c, ' opacity=".45"');
      s += P('M54 79 L60 98 L66 79Z', c.a) + F('M54 79 L50 92 L56 100 M66 79 L70 92 L64 100', 'none', ' stroke="' + c.c + '" stroke-width="1.6"');
      s += '<circle cx="57" cy="104" r="1.4" fill="' + m.b + '"/><circle cx="57" cy="112" r="1.4" fill="' + m.b + '"/>'; break;
    case 'miko':
      s += P('M43 104 L77 104 L84 142 Q60 147 36 142Z', c.b) + F('M60 106 L60 144 M50 106 L46 142 M70 106 L74 142', 'none', ' stroke="' + c.c + '" stroke-width="1.2"');
      s += P('M46 80 Q60 75 74 80 L77 108 L43 108Z', '#fff8f0') + P('M53 79 L60 92 L67 79', '#fff8f0') + F('M53 79 L60 92 L67 79', 'none', ' stroke="' + c.b + '" stroke-width="1.6"'); break;
    default: // robe
      s += P('M45 80 Q60 74 75 80 L84 143 Q60 149 36 143Z', c.b) + F('M62 77 L75 80 L84 143 Q74 147 64 147Z', c.c, ' opacity=".45"');
      s += F('M60 81 L60 146', 'none', ' stroke="' + (A.r >= 2 ? '#f2c14e' : c.a) + '" stroke-width="3"') + F('M37.5 138 Q60 144 82.5 138', 'none', ' stroke="' + c.a + '" stroke-width="3"');
      s += F('M51 79 Q60 89 69 79', 'none', ' stroke="' + m.b + '" stroke-width="2.6" stroke-linecap="round"');
  }
  if (lower === 4) s += P('M54 90 L66 90 L66 ' + (long ? 140 : 127) + ' L60 ' + (long ? 145 : 132) + ' L54 ' + (long ? 140 : 127) + 'Z', c.a) + '<circle cx="60" cy="104" r="3" fill="' + e + '" stroke="' + OL + '"/>';
  switch (p[3]) { // 腰带
    case 1: s += P('M44 106 L76 106 L76.5 112 L43.5 112Z', '#5a3520') + P('M56.5 105 L63.5 105 L63.5 113 L56.5 113Z', m.b); break;
    case 2: s += P('M44 106 L76 106 L76.5 112 L43.5 112Z', '#5a3520') + P('M66 108 L74 108 L74 117 Q70 119 66 117Z', '#8a5634'); break;
    case 3: s += P('M44 105 L76 105 L76.5 111 L43.5 111Z', c.c) + P('M48 111 L45 124 L50 122Z', c.c) + '<circle cx="49" cy="108" r="2.6" fill="' + c.c + '" stroke="' + OL + '"/>'; break;
  }
  switch (p[1]) { // 胸饰
    case 1: s += at(60, 92, gemShape(A.v % 4, 3.4, e, ' filter="url(#' + u + 'glow)"')); break;
    case 2: s += '<circle cx="60" cy="94" r="5" fill="' + (A.r >= 3 ? '#f2c14e' : m.b) + '" stroke="' + OL + '" stroke-width="1.2"/>' + at(60, 94, gemShape(3, 3.2, e)); break;
    case 3: s += F('M47 82 L73 110 M73 82 L47 110', 'none', ' stroke="#5a3520" stroke-width="3"') + '<circle cx="60" cy="96" r="2.4" fill="' + m.b + '" stroke="' + OL + '"/>'; break;
    case 4: s += P('M46 82 L52 80 L76 108 L70 112Z', c.a); break;
  }
  if (!p[1]) s += gemAt(A, u, 60, 90, 2.8);
  switch (p[0]) { // 后肩
    case 1: case 2: case 4: s += P('M38 84 Q40 74 50 76 Q56 80 54 88 Q46 92 38 84Z', m.b); break;
    case 3: s += '<g fill="#f3ead2" stroke="' + OL + '" stroke-width="1.1"><circle cx="44" cy="80" r="5"/><circle cx="50" cy="77" r="5"/><circle cx="40" cy="85" r="4.4"/></g>'; break;
  }
  return s;
}
function frontShoulderMod(A) {
  var pl = pal(A), m = pl.m, s = '';
  switch (A.p[0]) {
    case 1: s += P('M63 79 Q75 71 85 82 Q81 91 70 91 Q63 87 63 79Z', m.a) + F('M68 80 Q75 76 81 82', 'none', ' stroke="#fff" stroke-width="1.6" opacity=".7"'); break;
    case 2: s += P('M63 79 Q75 71 85 82 Q81 91 70 91 Q63 87 63 79Z', m.a) + P('M70 75 L73 63 L77 75Z M78 78 L85 68 L83 81Z', m.b); break;
    case 3: s += '<g fill="#f3ead2" stroke="' + OL + '" stroke-width="1.1"><circle cx="70" cy="78" r="5.4"/><circle cx="77" cy="81" r="5"/><circle cx="66" cy="82" r="4.4"/></g>'; break;
    case 4: s += P('M63 77 Q75 69 86 79 Q82 86 70 86 Q63 83 63 77Z', m.a) + P('M64 84 Q75 78 85 87 Q81 93 70 93 Q64 90 64 84Z', m.b); break;
  }
  if (A.b === 'miko') s += P('M68 84 Q84 86 88 104 Q80 108 72 100Z', '#fff8f0') + F('M72 100 Q80 108 88 104', 'none', ' stroke="' + pl.c.b + '" stroke-width="1.6"');
  return s;
}

// ===== 披风 =====
function capeMod(K, u) {
  var pl = pal(K), c = pl.c, m = pl.m, e = pl.e, p = K.p, s = '', outline = '', i;
  switch (K.b) {
    case 'mantle': outline = 'M44 76 Q60 70 76 76 L83 114 Q75 107 68 116 Q60 107 52 116 Q45 107 37 114Z'; break;
    case 'tattered': outline = 'M47 76 Q60 71 73 76 L86 136 L80 144 L74 136 L66 147 L58 137 L50 146 L42 136 L33 143Z'; break;
    case 'cloak': outline = 'M47 76 Q60 71 73 76 L87 143 Q60 151 33 143Z'; break;
  }
  if (outline) {
    s += P(outline, c.b) + F('M47 77 L33 143 Q41 146 50 147 Q45 110 52 79Z', c.c, K.b === 'mantle' ? ' opacity="0"' : ' opacity=".9"');
    if (p[1] === 1) s += F('M42 96 L38 140 M50 92 L48 146', 'none', ' stroke="' + c.a + '" stroke-width="2.4" opacity=".8"');
    if (p[1] === 2) for (i = 0; i < 6; i++) s += at(38 + (i * 7) % 40, 100 + (i * 13) % 38, gemShape(3, 2.2, '#fff6c0'));
    if (p[1] === 3) s += '<circle cx="48" cy="120" r="6" fill="' + m.b + '" stroke="' + OL + '"/>' + at(48, 120, gemShape(3, 3.6, e));
  } else if (K.b === 'wing') {
    for (i = 5; i >= 0; i--) { var x = 44 - i * 2.5, y = 86 + i * 9; s += '<ellipse cx="' + x + '" cy="' + y + '" rx="' + (19 - i) + '" ry="6.2" transform="rotate(' + (-38 + i * 9) + ' ' + x + ' ' + y + ')" fill="' + (i % 2 ? c.a : c.b) + '" stroke="' + OL + '" stroke-width="1.4"/>'; }
  } else if (K.b === 'butterfly') {
    s += P('M50 82 Q18 46 6 68 Q8 92 46 96Z', c.a) + P('M50 96 Q20 102 22 124 Q38 130 52 104Z', c.b);
    s += '<circle cx="22" cy="72" r="4" fill="' + e + '" opacity=".8"/><circle cx="30" cy="114" r="3.4" fill="' + e + '" opacity=".8"/>' + F('M48 84 Q28 70 14 70', 'none', ' stroke="' + OL + '" stroke-width=".8" opacity=".5"');
  } else { // dragon
    s += P('M50 80 Q30 46 4 54 L13 70 L2 82 L17 90 L8 104 L36 100 Q44 96 50 92Z', c.c);
    s += F('M50 82 L13 70 M48 86 L17 90 M46 90 L8 104', 'none', ' stroke="' + c.a + '" stroke-width="1.3" opacity=".7"');
  }
  switch (p[0]) { // 镶边
    case 1: if (outline) s += '<path d="' + outline + '" fill="none" stroke="#f2c14e" stroke-width="1.8" stroke-dasharray="0" opacity=".9"/>'; break;
    case 2: s += '<g fill="#f3ead2" stroke="' + OL + '" stroke-width="1"><circle cx="48" cy="77" r="5"/><circle cx="56" cy="75" r="5.4"/><circle cx="64" cy="75" r="5.4"/><circle cx="72" cy="77" r="5"/></g>'; break;
    case 3: s += (outline ? '<path d="' + outline + '"' : '<path d="M50 82 Q18 46 6 68"') + ' fill="none" stroke="' + e + '" stroke-width="1.6" filter="url(#' + u + 'glow)"/>'; break;
  }
  if (K.r >= 3) s += '<ellipse cx="36" cy="104" rx="16" ry="30" fill="' + e + '" opacity=".2" filter="url(#' + u + 'soft)"/>';
  return s;
}
function capeFront(K, u) {
  if (!K || !K.p || K.b === 'butterfly' || K.b === 'dragon' || K.b === 'wing') return '';
  var pl = pal(K);
  switch (K.p[2]) {
    case 1: return at(52, 80, gemShape(1, 3.2, pl.e, K.r >= 3 ? ' filter="url(#' + u + 'glow)"' : ''));
    case 2: return at(52, 80, [0, 72, 144, 216, 288].map(function (a) { return '<ellipse cx="0" cy="-2.6" rx="1.8" ry="2.8" fill="' + pl.c.a + '" stroke="' + OL + '" stroke-width=".6" transform="rotate(' + a + ')"/>'; }).join('') + '<circle r="1.4" fill="' + pl.e + '"/>');
    default: return '<circle cx="52" cy="80" r="2.8" fill="' + pl.m.b + '" stroke="' + OL + '" stroke-width="1.2"/>';
  }
}

// ===== 饰品 =====
function charmKind(it, u, big) {
  var pl = pal(it), e = pl.e, m = pl.m, c = pl.c, gl = ' filter="url(#' + u + 'glow)"', cut = it.p[1], s = '';
  switch (it.b) {
    case 'amulet': s += F('M-9 -12 Q0 4 9 -12', 'none', ' stroke="' + m.b + '" stroke-width="1.4"') + at(0, 4, gemShape(cut, 5.4, e, gl)); break;
    case 'ring': s += '<ellipse cx="0" cy="3" rx="7" ry="6.4" fill="none" stroke="' + OL + '" stroke-width="3.8"/><ellipse cx="0" cy="3" rx="7" ry="6.4" fill="none" stroke="' + m.b + '" stroke-width="2.4"/>' + at(0, -4.5, gemShape(cut, 3.2, e, gl)); break;
    case 'orb': s += '<circle r="6.6" fill="' + e + '" stroke="' + OL + '" stroke-width="1.2"' + gl + '/><circle cx="-2" cy="-2" r="2" fill="#fff"/><ellipse rx="10" ry="2.8" fill="none" stroke="' + m.b + '" stroke-width="1.1" transform="rotate(-20)"/>'; break;
    case 'rune': s += '<path d="M-6 -7 L6 -9 L8 6 L-4 10Z" fill="#8e8aa6" stroke="' + OL + '" stroke-width="1.4"/>' + at(1, 0, gemShape(cut, 3.4, 'none', ' stroke="' + e + '"' + gl)); break;
    case 'fairy': s += '<ellipse cx="-5" cy="-3" rx="5" ry="3" fill="#fff" opacity=".8" stroke="' + OL + '" stroke-width=".8" transform="rotate(-30 -5 -3)"/><ellipse cx="5" cy="-3" rx="5" ry="3" fill="#fff" opacity=".8" stroke="' + OL + '" stroke-width=".8" transform="rotate(30 5 -3)"/><circle r="3.6" fill="' + e + '"' + gl + '/><circle cx="0" cy="-5" r="2.6" fill="#ffe4d0" stroke="' + OL + '" stroke-width=".7"/>'; break;
    case 'clover': [0, 90, 180, 270].forEach(function (a) { s += '<g transform="rotate(' + a + ')">' + at(0, -4, gemShape(2, 3.8, '#7fd36e')) + '</g>'; }); s += F('M0 0 Q2 6 5 9', 'none', ' stroke="#3d7a3a" stroke-width="1.4"'); break;
    case 'bell': s += P('M-6 4 Q-6 -8 0 -8 Q6 -8 6 4 L8 6 L-8 6Z', m.a) + '<circle cx="0" cy="7.5" r="1.8" fill="' + m.c + '"/>' + F('M0 -8 L0 -11', 'none', ' stroke="' + c.b + '" stroke-width="2"') + at(0, -1, gemShape(cut, 2, e)); break;
    case 'feather': s += P('M-6 9 Q-4 -6 8 -10 Q6 2 -5 9Z', c.a) + F('M-6 10 Q0 -2 7 -9', 'none', ' stroke="' + OL + '" stroke-width=".8"') + at(-5, 9, gemShape(cut, 1.8, e)); break;
    default: s += '<path d="M0 -10 L5 -2 L2 9 L-3 9 L-5 -2Z" fill="' + e + '" opacity=".9" stroke="' + OL + '" stroke-width="1.2"' + gl + '/><path d="M0 -8 L-3 -2 L0 6Z" fill="#fff" opacity=".6"/>';
  }
  var set = it.p[0];
  if (set === 1) s = P('M-6 -2 Q-16 -10 -18 -2 Q-13 -2 -14 2 Q-10 0 -6 2Z', '#fff') + P('M6 -2 Q16 -10 18 -2 Q13 -2 14 2 Q10 0 6 2Z', '#fff') + s;
  if (set === 2) s = '<ellipse cx="0" cy="-12" rx="6" ry="1.8" fill="none" stroke="#ffe27a" stroke-width="1.4"' + gl + '/>' + s;
  if (set === 3) s += F('M-3 8 Q-6 14 -3 18 M3 8 Q6 14 4 18', 'none', ' stroke="' + c.b + '" stroke-width="1.6" stroke-linecap="round"');
  if (big) s = '<circle r="12" fill="' + e + '" opacity=".25" filter="url(#' + u + 'soft)"/>' + s;
  return s;
}
function charmFrontMod(Ch, u) {
  var pl = pal(Ch);
  if (Ch.b === 'amulet') return F('M51 79 Q60 93 69 79', 'none', ' stroke="' + pl.m.b + '" stroke-width="1.4"') + at(60, 92, charmKind(Ch, u).replace(/<path d="M-9 -12[^>]*\/>/, ''), .75);
  if (Ch.b === 'ring') return at(83, 104, charmKind(Ch, u), .55);
  return '<g class="h-orb">' + at(101, 70, charmKind(Ch, u, true), .95) + '</g>';
}

// ===== 分派：新装备走模块，旧装备走原画法 =====
function weapon(it, u) { return !it ? '' : it.p ? weaponMod(it, u) : weaponOld(it, u); }
function helm(H, u) { return !H ? '' : H.p ? helmMod(H, u) : helmOld(H, u); }
function torso(A, u) { return A && A.p ? torsoMod(A, u) : torsoOld(A, u); }
function frontShoulder(A) { return !A ? '' : A.p ? frontShoulderMod(A) : frontShoulderOld(A); }
function cape(K, u) { return !K ? '' : K.p ? capeMod(K, u) : capeOld(K, u); }
function charmFront(Ch, u) { return !Ch ? '' : Ch.p ? charmFrontMod(Ch, u) : charmFrontOld(Ch, u); }
function armorCols(A) { return A && A.p ? armorColsMod(A) : armorColsOld(A); }
function isLong(A) { return !!A && (A.p ? !!LONG_ARMOR[A.b] : A.b === 'robe'); }
function hidesTail(H) { return !!H && (H.p ? !!(HSHELL[H.b] || {}).hideTail : (H.b === 'hood' || H.b === 'great')); }

// ---------- 装备图标 ----------
var ICON_VB = { helm: '12 -18 96 96', armor: '22 66 76 84', cape: '18 66 84 86', charm: '0 0 100 100' };
var WPN_FIT = { sword: [-32, 1.05], greatsword: [-40, .82], staff: [-18, .72], bow: [0, 1], book: [-26, 1.7], axe: [-22, 1.1], hammer: [-20, 1.1], dagger: [-17, 1.55], spear: [-27, .78], scythe: [-12, .85] };
function iconSVG(it) {
  var u = uid(), s = '', vb = ICON_VB[it.s] || '0 0 100 100';
  if (it.s === 'weapon') {
    var f = WPN_FIT[it.b];
    vb = '0 0 100 100';
    s = '<g transform="translate(50 50) rotate(' + (it.b === 'bow' || it.b === 'book' ? 0 : 45) + ') scale(' + f[1] + ') translate(0 ' + (-f[0]) + ')">' + weapon(it, u) + '</g>';
  } else if (it.s === 'helm') {
    s = '<circle cx="60" cy="52" r="24" fill="#000" opacity=".16"/>' + helm(it, u);
  } else if (it.s === 'armor') {
    s = torso(it, u) + frontShoulder(it);
    if (it.p) vb = isLong(it) ? '22 66 76 84' : '24 66 72 72';
  } else if (it.s === 'cape') {
    s = cape(it, u) + capeFront(it, u);
    if (it.p && (it.b === 'butterfly' || it.b === 'dragon')) vb = '0 40 70 90';
  } else if (it.p) {
    s = at(50, 50, charmKind(it, u, true), 3.2);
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
  var acc = tier === 'high' ? rp(r, ['crown', 'horns', 'crown', 'helmet', 'witch']) : tier === 'mid' ? rp(r, ['none', 'horns', 'leaf', 'helmet', 'witch', 'flower']) : rp(r, ['none', 'leaf', 'bow', 'flower', 'halo', 'none']);
  var back = rp(r, tier === 'high' ? ['spikes', 'flame', 'wings', 'none'] : ['none', 'none', 'wings', 'spikes', 'flame']);
  var pat = rp(r, ['none', 'spots', 'stripes', 'sparkle']);
  var held = rp(r, tier === 'low' ? ['none', 'none', 'lantern', 'flower'] : ['none', 'sword', 'shield', 'lantern', 'staff']);
  var fam = f === 'drake' ? (tier === 'high' ? '巨龙' : '幼龙') : FAM[f];
  return {
    f: f, e: e, col: MON_COL[e], acc: acc, back: back, pat: pat, held: held, tier: tier,
    eyes: rp(r, ['cute', 'angry', 'sleepy', 'cute', 'star', 'one']), mouth: rp(r, ['fang', 'grin', 'o', 'smile', 'tongue']),
    sc: { low: .84, mid: .96, high: 1.08 }[tier],
    name: ELEMENTS[e].n + '·' + rp(r, HABITS) + fam + (tier === 'high' ? rp(r, ['王', '领主', '', '']) : '')
  };
}
function mEyes(mon, x1, y1, x2, y2, sz, u) {
  var s = '', t = mon.eyes, d = '#2b1d3a';
  if (mon.f === 'golem' || (mon.f === 'wisp' && t === 'angry')) {
    return '<path d="M' + (x1 - sz) + ' ' + y1 + ' L' + (x1 + sz) + ' ' + (y1 + 2) + ' M' + (x2 - sz) + ' ' + (y2 + 2) + ' L' + (x2 + sz) + ' ' + y2 + '" stroke="' + mon.col[0] + '" stroke-width="' + (sz * .9) + '" stroke-linecap="round" filter="url(#' + u + 'glow)"/>';
  }
  if (t === 'one' && x2) { var cx = (x1 + x2) / 2, cy = (y1 + y2) / 2 - 2, R = sz * 1.5; return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + R + '" ry="' + R * 1.1 + '" fill="#fff" stroke="' + d + '" stroke-width="1.4"/><circle cx="' + (cx - R * .2) + '" cy="' + cy + '" r="' + R * .55 + '" fill="' + d + '"/><circle cx="' + (cx - R * .4) + '" cy="' + (cy - R * .3) + '" r="' + R * .2 + '" fill="#fff"/>'; }
  [[x1, y1], [x2, y2]].forEach(function (p, i) {
    if (!p[0]) return;
    if (t === 'star') { s += at(p[0], p[1], gemShape(3, sz * 1.1, '#ffe27a', ' stroke="' + d + '"')); return; }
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
    case 'tongue': return '<path d="M' + (x - 5) + ' ' + y + ' Q' + x + ' ' + (y + 4) + ' ' + (x + 5) + ' ' + y + '" stroke="' + d + '" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M' + (x - 1) + ' ' + (y + 2) + ' Q' + (x + 1) + ' ' + (y + 8) + ' ' + (x + 4) + ' ' + (y + 2) + 'Z" fill="#ff8fa3" stroke="' + d + '" stroke-width=".9"/>';
    default: return '<path d="M' + (x - 5) + ' ' + y + ' Q' + x + ' ' + (y + 6) + ' ' + (x + 5) + ' ' + y + 'Z" fill="' + d + '"/><path d="M' + (x - 2.5) + ' ' + (y + 2.6) + ' Q' + x + ' ' + (y + 4) + ' ' + (x + 2.5) + ' ' + (y + 2.6) + '" stroke="#ff8fa3" stroke-width="1.6" fill="none"/>';
  }
}
function mAcc(mon, x, y, u) {
  switch (mon.acc) {
    case 'crown': return P('M' + (x - 16) + ' ' + y + ' L' + (x - 14) + ' ' + (y - 16) + ' L' + (x - 7) + ' ' + (y - 8) + ' L' + x + ' ' + (y - 20) + ' L' + (x + 7) + ' ' + (y - 8) + ' L' + (x + 14) + ' ' + (y - 16) + ' L' + (x + 16) + ' ' + y + 'Z', '#ffd24a') + '<circle cx="' + x + '" cy="' + (y - 6) + '" r="2.6" fill="#ff5d7a" filter="url(#' + u + 'glow)"/>';
    case 'horns': return P('M' + (x - 12) + ' ' + (y + 2) + ' Q' + (x - 20) + ' ' + (y - 12) + ' ' + (x - 14) + ' ' + (y - 20) + ' Q' + (x - 10) + ' ' + (y - 8) + ' ' + (x - 4) + ' ' + y + 'Z', '#f3ead2') + P('M' + (x + 12) + ' ' + (y + 2) + ' Q' + (x + 20) + ' ' + (y - 12) + ' ' + (x + 14) + ' ' + (y - 20) + ' Q' + (x + 10) + ' ' + (y - 8) + ' ' + (x + 4) + ' ' + y + 'Z', '#f3ead2');
    case 'leaf': return F('M' + x + ' ' + (y + 2) + ' Q' + (x + 1) + ' ' + (y - 6) + ' ' + (x - 2) + ' ' + (y - 10), 'none', ' stroke="#3d7a3a" stroke-width="2"') + P('M' + (x - 2) + ' ' + (y - 8) + ' Q' + (x + 4) + ' ' + (y - 24) + ' ' + (x + 18) + ' ' + (y - 22) + ' Q' + (x + 12) + ' ' + (y - 8) + ' ' + (x - 2) + ' ' + (y - 8) + 'Z', '#7fd36e');
    case 'witch': return '<ellipse cx="' + x + '" cy="' + y + '" rx="18" ry="4.5" fill="#3c4678" stroke="' + OL + '" stroke-width="1.4"/>' + P('M' + (x - 10) + ' ' + (y - 1) + ' Q' + (x - 4) + ' ' + (y - 24) + ' ' + (x + 12) + ' ' + (y - 30) + ' Q' + (x + 4) + ' ' + (y - 18) + ' ' + (x + 10) + ' ' + (y - 1) + 'Z', '#4a3f86') + '<rect x="' + (x - 10) + '" y="' + (y - 4) + '" width="20" height="3" fill="#f0c45a"/>';
    case 'helmet': return P('M' + (x - 15) + ' ' + (y + 2) + ' Q' + (x - 15) + ' ' + (y - 16) + ' ' + x + ' ' + (y - 16) + ' Q' + (x + 15) + ' ' + (y - 16) + ' ' + (x + 15) + ' ' + (y + 2) + 'Z', '#cfd6df') + P('M' + (x - 14) + ' ' + (y - 4) + ' Q' + (x - 26) + ' ' + (y - 10) + ' ' + (x - 24) + ' ' + (y - 22) + ' Q' + (x - 18) + ' ' + (y - 12) + ' ' + (x - 10) + ' ' + (y - 10) + 'Z', '#f3ead2') + P('M' + (x + 14) + ' ' + (y - 4) + ' Q' + (x + 26) + ' ' + (y - 10) + ' ' + (x + 24) + ' ' + (y - 22) + ' Q' + (x + 18) + ' ' + (y - 12) + ' ' + (x + 10) + ' ' + (y - 10) + 'Z', '#f3ead2');
    case 'flower': return at(x + 4, y - 4, [0, 72, 144, 216, 288].map(function (a) { return '<ellipse cx="0" cy="-5" rx="3.4" ry="5" fill="#ffd2e0" stroke="' + OL + '" stroke-width=".9" transform="rotate(' + a + ')"/>'; }).join('') + '<circle r="3" fill="#ffe27a" stroke="' + OL + '" stroke-width=".9"/>');
    case 'halo': return '<ellipse cx="' + x + '" cy="' + (y - 12) + '" rx="13" ry="3.6" fill="none" stroke="#ffe27a" stroke-width="2.6" filter="url(#' + u + 'glow)"/>';
    case 'bow': return P('M' + x + ' ' + y + ' L' + (x - 12) + ' ' + (y - 8) + ' L' + (x - 12) + ' ' + (y + 6) + 'Z', '#ff8fb4') + P('M' + x + ' ' + y + ' L' + (x + 12) + ' ' + (y - 8) + ' L' + (x + 12) + ' ' + (y + 6) + 'Z', '#ff8fb4') + '<circle cx="' + x + '" cy="' + y + '" r="3" fill="#ff6f9c" stroke="' + OL + '" stroke-width="1.2"/>';
  }
  return '';
}
// 怪物模块锚点：头顶 / 背后 / 手 / 花纹中心
var MON_ANCHOR = {
  slime:    { back: [106, 86], hand: [24, 112], pat: [72, 104, 24] },
  mushroom: { back: [118, 74], hand: [40, 112], pat: [70, 62, 28] },
  wisp:     { back: [110, 64], hand: [14, 96],  pat: [74, 92, 18] },
  bat:      { back: null,      hand: [50, 106], pat: [66, 93, 10] },
  golem:    { back: [104, 52], hand: [14, 108], pat: [72, 96, 20] },
  drake:    { back: null,      hand: null,      pat: [86, 100, 18] }
};
function monBack(mon, u) {
  var A = MON_ANCHOR[mon.f], c = mon.col; if (!A.back || !mon.back || mon.back === 'none') return '';
  var x = A.back[0], y = A.back[1];
  if (mon.back === 'wings') return '<g class="m-wing-r" style="transform-origin:' + x + 'px ' + y + 'px">' + P('M' + x + ' ' + y + ' Q' + (x + 18) + ' ' + (y - 30) + ' ' + (x + 26) + ' ' + (y - 16) + ' Q' + (x + 18) + ' ' + (y - 14) + ' ' + (x + 20) + ' ' + (y - 6) + ' Q' + (x + 12) + ' ' + (y - 6) + ' ' + (x + 4) + ' ' + (y + 6) + 'Z', '#fff') + '</g>';
  if (mon.back === 'spikes') return P('M' + (x - 8) + ' ' + (y - 14) + ' L' + (x + 6) + ' ' + (y - 26) + ' L' + (x + 2) + ' ' + (y - 8) + ' L' + (x + 16) + ' ' + (y - 14) + ' L' + (x + 6) + ' ' + y + ' L' + (x + 18) + ' ' + (y + 2) + ' L' + x + ' ' + (y + 10) + 'Z', c[1]);
  return '<path class="m-flame" style="transform-origin:' + x + 'px ' + y + 'px" d="M' + (x - 10) + ' ' + (y + 10) + ' Q' + (x - 6) + ' ' + (y - 20) + ' ' + (x + 8) + ' ' + (y - 34) + ' Q' + (x + 6) + ' ' + (y - 16) + ' ' + (x + 18) + ' ' + (y - 14) + ' Q' + (x + 20) + ' ' + y + ' ' + (x + 6) + ' ' + (y + 12) + 'Z" fill="' + c[0] + '" opacity=".75" filter="url(#' + u + 'glow)"/>';
}
function monPattern(mon) {
  var A = MON_ANCHOR[mon.f].pat, c = mon.col, s = '', i; if (!A || !mon.pat || mon.pat === 'none') return '';
  var x = A[0], y = A[1], R = A[2];
  if (mon.pat === 'spots') for (i = 0; i < 4; i++) s += '<circle cx="' + (x + Math.cos(i * 1.9) * R * .6).toFixed(1) + '" cy="' + (y + Math.sin(i * 1.9) * R * .45).toFixed(1) + '" r="' + (R * .14 + i % 2 * 1.5).toFixed(1) + '" fill="' + c[1] + '" opacity=".45"/>';
  if (mon.pat === 'stripes') for (i = -1; i <= 1; i++) s += '<path d="M' + (x - R * .5) + ' ' + (y + i * R * .32) + ' Q' + x + ' ' + (y + i * R * .32 + 4) + ' ' + (x + R * .5) + ' ' + (y + i * R * .32) + '" stroke="' + c[1] + '" stroke-width="2.6" fill="none" opacity=".5" stroke-linecap="round"/>';
  if (mon.pat === 'sparkle') for (i = 0; i < 4; i++) s += at(x + Math.cos(i * 2.3) * R * .6, y + Math.sin(i * 2.3) * R * .5, gemShape(3, 2.6, '#fff', ' opacity=".85" stroke-width=".6"'));
  return s;
}
function monHeld(mon, u) {
  var A = MON_ANCHOR[mon.f].hand, c = mon.col; if (!A || !mon.held || mon.held === 'none') return '';
  var x = A[0], y = A[1];
  switch (mon.held) {
    case 'sword': return '<g transform="translate(' + x + ' ' + y + ') rotate(-30)">' + P('M-2.4 -4 L-2.4 -28 L0 -33 L2.4 -28 L2.4 -4Z', '#e3e8ef') + P('M-7 -5 L7 -5 L7 -2 L-7 -2Z', '#8a5634') + '</g>' + '<circle cx="' + x + '" cy="' + y + '" r="4" fill="' + c[0] + '" stroke="' + OL + '" stroke-width="1.3"/>';
    case 'shield': return P('M' + (x - 11) + ' ' + (y - 14) + ' L' + (x + 11) + ' ' + (y - 14) + ' L' + (x + 10) + ' ' + (y + 2) + ' Q' + x + ' ' + (y + 12) + ' ' + (x - 10) + ' ' + (y + 2) + 'Z', '#a8714a') + '<circle cx="' + x + '" cy="' + (y - 3) + '" r="4" fill="#f0c45a" stroke="' + OL + '" stroke-width="1.2"/>';
    case 'lantern': return F('M' + x + ' ' + y + ' L' + x + ' ' + (y + 6), 'none', ' stroke="' + OL + '" stroke-width="1.4"') + P('M' + (x - 5) + ' ' + (y + 6) + ' L' + (x + 5) + ' ' + (y + 6) + ' L' + (x + 6) + ' ' + (y + 18) + ' L' + (x - 6) + ' ' + (y + 18) + 'Z', '#5a3a22') + '<circle cx="' + x + '" cy="' + (y + 12) + '" r="3.6" fill="#ffe27a" filter="url(#' + u + 'glow)"/>';
    case 'staff': return F('M' + x + ' ' + (y + 14) + ' L' + (x - 4) + ' ' + (y - 30), 'none', ' stroke="' + OL + '" stroke-width="4.4" stroke-linecap="round"') + F('M' + x + ' ' + (y + 14) + ' L' + (x - 4) + ' ' + (y - 30), 'none', ' stroke="#9a6438" stroke-width="2.6" stroke-linecap="round"') + '<circle cx="' + (x - 4) + '" cy="' + (y - 34) + '" r="5" fill="' + c[0] + '" stroke="' + OL + '" stroke-width="1.2" filter="url(#' + u + 'glow)"/>';
    default: return F('M' + x + ' ' + (y + 6) + ' Q' + (x - 2) + ' ' + (y - 8) + ' ' + (x + 2) + ' ' + (y - 16), 'none', ' stroke="#3d7a3a" stroke-width="2"') + at(x + 2, y - 19, [0, 72, 144, 216, 288].map(function (a) { return '<ellipse cx="0" cy="-3.4" rx="2.4" ry="3.4" fill="#ffd2e0" stroke="' + OL + '" stroke-width=".7" transform="rotate(' + a + ')"/>'; }).join('') + '<circle r="2" fill="#ffe27a"/>');
  }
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
  s = monBack(mon, u) + s + monPattern(mon) + monHeld(mon, u);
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
