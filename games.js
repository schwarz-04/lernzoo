// Lernzoo – Fächer, Themen und Aufgaben-Generatoren.
// Jeder Generator bekommt die Stufe (1–3) und liefert eine Aufgabe:
// { kind: 'choice' | 'numpad' | 'house' | 'build' | 'order' | 'trace', q, say, vis, opts, ans, layout, key, ... }

const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sample = (a, k) => shuffle(a).slice(0, k);
const ein = (g, cap) => (g === 'f' ? (cap ? 'Eine' : 'eine') : (cap ? 'Ein' : 'ein'));
const art = g => ({ m: 'der', f: 'die', n: 'das' }[g]);
const artA = g => ({ m: 'den', f: 'die', n: 'das' }[g]);
const strip = s => s.replace(/^[^\p{L}\p{N}]+/u, '').trim(); // Emoji am Anfang für die Sprachausgabe entfernen
const sayList = arr => arr.length < 2 ? arr.join('') : arr.slice(0, -1).join(', ') + ' oder ' + arr[arr.length - 1];

function numOpts(ans, min, max, k = 4) {
  const s = new Set([ans]); let t = 0;
  while (s.size < k && t++ < 200) { const v = ans + pick([-3, -2, -1, 1, 2, 3]); if (v >= min && v <= max) s.add(v); }
  for (let v = min; s.size < k && v <= max; v++) s.add(v);
  return shuffle([...s]).map(v => ({ v, h: `<span class="onum">${v}</span>`, s: String(v) }));
}
const textOpts = arr => arr.map(t => ({ v: t, h: `<span class="otext">${t}</span>`, s: strip(t) }));
const picOpts = arr => arr.map(x => ({ v: x.v, h: `<span class="opic">${x.e}</span>${x.l ? `<span class="olab">${x.l}</span>` : ''}`, s: x.s || x.l || '' }));

// Eine Frage aus einem Fragen-Pool [Stufe, Frage, richtig, falsch[], Bild]
function poolTask(pool, lvl) {
  let cand = pool.filter(q => q[0] === lvl);
  if (lvl > 1 && Math.random() < 0.3) cand = pool.filter(q => q[0] < lvl);
  if (!cand.length) cand = pool.filter(q => q[0] <= lvl);
  const [, q, right, wrong, e] = pick(cand);
  return { kind: 'choice', q, vis: e ? `<div class="bigpic">${e}</div>` : '', opts: shuffle(textOpts([right, ...wrong])), ans: right, layout: 'text', sayOpts: true, key: q + (e || '') + right };
}

// ---------- Bausteine für Bilder ----------
// Gegenstände in Fünferreihen (bis 10) bzw. Zehnerreihen mit Fünferlücke (bis 20)
function objs(e, n, opt = {}) {
  const per = n > 10 ? 10 : 5; let h = '';
  for (let r = 0; r * per < n; r++) {
    h += '<div class="orow">';
    for (let i = r * per; i < Math.min(n, (r + 1) * per); i++) {
      const cls = (opt.leave && i >= n - opt.leave) ? ' leave' : '';
      h += `${i % 5 === 0 && i % per ? '<span class="gap5"></span>' : ''}<span class="obj${cls}" style="animation-delay:${opt.leave ? '' : (i * 40) + 'ms'}">${e}</span>`;
    }
    h += '</div>';
  }
  return `<div class="objs${n > 10 ? ' small' : ''}">${h}</div>`;
}
const dice = n => {
  const P = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] }[n];
  return `<div class="dice">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => `<i class="${P.includes(i) ? 'on' : ''}"></i>`).join('')}</div>`;
};
// Zwanzigerfeld: zwei Zehnerreihen
function field(n, size = 10) {
  const rows = size === 20 ? 2 : 1; let h = '<div class="field">';
  for (let r = 0; r < rows; r++) {
    h += '<div class="frow">';
    for (let i = 0; i < 10; i++) { const k = r * 10 + i; h += `<i class="${k < n ? (i < 5 ? 'red' : 'blue') : ''}${i === 5 ? ' sep' : ''}"></i>`; }
    h += '</div>';
  }
  return h + '</div>';
}
function shapeSvg(type, color, rot = 0, size = 90) {
  const c = color, s = size;
  const body = {
    kreis: `<circle cx="50" cy="50" r="40" fill="${c}"/>`,
    dreieck: `<polygon points="50,10 92,85 8,85" fill="${c}"/>`,
    rechteck: `<rect x="6" y="28" width="88" height="46" rx="3" fill="${c}"/>`,
    quadrat: `<rect x="14" y="14" width="72" height="72" rx="3" fill="${c}"/>`,
    fuenfeck: `<polygon points="50,8 92,40 76,90 24,90 8,40" fill="${c}"/>`,
    sechseck: `<polygon points="28,10 72,10 94,50 72,90 28,90 6,50" fill="${c}"/>`,
  }[type];
  return `<svg viewBox="0 0 100 100" width="${s}" height="${s}" style="transform:rotate(${rot}deg)" aria-hidden="true">${body}</svg>`;
}
const SHAPE_NAMES = { kreis: 'Kreis', dreieck: 'Dreieck', rechteck: 'Rechteck', quadrat: 'Quadrat' };
const SHAPE_COLORS = ['#ef5350', '#42a5f5', '#66bb6a', '#ffca28', '#ab47bc', '#ff7043'];
function money(v) {
  if (v >= 5) return `<span class="note n${v}"><b>${v}</b><small>EURO</small></span>`;
  return `<span class="mcoin c${v}"><b>${v}</b><small>EURO</small></span>`;
}

// ---------- Mathematik ----------
const M = {};
M.zaehlen = lvl => {
  const max = [5, 10, 20][lvl - 1], n = rnd(lvl === 3 ? 8 : 1, max), a = pick(ANIMALS);
  return { kind: 'choice', q: `Wie viele ${a.p} siehst du?`, vis: objs(a.e, n), opts: numOpts(n, lvl === 3 ? 5 : 1, max, lvl === 1 ? 3 : 4), ans: n, layout: 'num', key: 'z' + n };
};
M.obst = lvl => {
  const max = [5, 10, 20][lvl - 1], f = pick(FRUITS);
  if (Math.random() < 0.5) {
    const n = rnd(lvl === 3 ? 6 : 1, max);
    const nums = numOpts(n, 1, max, 3).map(o => o.v);
    return { kind: 'choice', q: `In welchem Korb ${n === 1 ? 'ist' : 'sind'} ${n} ${n === 1 ? f.s : f.p}?`, say: `In welchem Korb ${n === 1 ? 'ist ' + ein(f.g) + ' ' + f.s : 'sind ' + n + ' ' + f.p}?`, opts: nums.map(v => ({ v, h: `<span class="basket">${objs(f.e, v)}</span>`, s: '' })), ans: n, layout: 'basket', key: 'ok' + n };
  }
  const n = rnd(lvl === 3 ? 6 : 1, max);
  return { kind: 'choice', q: `Wie viele ${f.p} liegen im Korb?`, vis: `<div class="basket big">${objs(f.e, n)}</div>`, opts: numOpts(n, 1, max, lvl === 1 ? 3 : 4), ans: n, layout: 'num', key: 'o' + n };
};
M.zahlen = lvl => {
  const max = [10, 20, 20][lvl - 1];
  if (lvl === 3 && Math.random() < 0.5) {
    const n = rnd(1, 10);
    const vals = numOpts(n, 1, 10, 3).map(o => o.v);
    return { kind: 'choice', q: `Wo sind genau ${n} Punkte?`, vis: `<div class="bignum">${n}</div>`, opts: vals.map(v => ({ v, h: field(v), s: '' })), ans: n, layout: 'basket', key: 'zf' + n };
  }
  const n = rnd(0, max);
  return { kind: 'choice', q: `Tippe auf die Zahl ${n}.`, opts: numOpts(n, 0, max, lvl === 1 ? 3 : 4), ans: n, layout: 'num', key: 'zn' + n };
};
M.blitz = lvl => {
  let n, vis;
  if (lvl === 1) { n = rnd(1, 6); vis = dice(n); }
  else if (lvl === 2) { n = rnd(1, 10); vis = field(n, 10); }
  else { n = rnd(6, 20); vis = field(n, 20); }
  return { kind: 'choice', q: 'Blitzblick! Wie viele Punkte waren es?', say: 'Blitzblick! Schau genau hin. Wie viele Punkte sind es?', vis, flash: true, opts: numOpts(n, 1, lvl === 3 ? 20 : lvl === 2 ? 10 : 6, lvl === 1 ? 3 : 4), ans: n, layout: 'num', key: 'b' + n };
};
M.haus = lvl => {
  const roof = lvl === 1 ? rnd(3, 6) : rnd(5, 10);
  const all = []; for (let a = 0; a <= roof; a++) all.push([a, roof - a]);
  const rows = (lvl === 1 ? all : sample(all, Math.min(all.length, 5)).sort((x, y) => x[0] - y[0]));
  const blanks = rows.map(() => Math.random() < 0.5 ? 0 : 1);
  return { kind: 'house', q: lvl === 3 ? 'Welche Zahl gehört aufs Dach? Fülle dann das Zahlenhaus.' : `Fülle das Zahlenhaus mit der ${roof}.`, say: lvl === 3 ? 'Schau dir das unterste Stockwerk an. Welche Zahl gehört aufs Dach? Dann fülle alle Stockwerke.' : `Im Dach wohnt die ${roof}. Welche Zahlen fehlen in den Stockwerken? Zusammen ergeben sie immer ${roof}.`, roof, rows, blanks, roofHidden: lvl === 3, key: 'h' + roof };
};
M.zahlenstrahl = lvl => {
  const max = lvl === 1 ? 10 : 20, len = 6, start = rnd(0, max - len + 1);
  const seq = Array.from({ length: len }, (_, i) => start + i);
  const hole = lvl === 3 ? rnd(1, len - 2) : rnd(0, len - 1);
  let q = 'Welche Zahl fehlt? Der Frosch sitzt drauf.';
  if (lvl === 3) {
    const n = seq[hole], t = pick(['vor', 'nach']);
    const ans = t === 'vor' ? n - 1 : n + 1;
    return { kind: 'choice', q: `Welche Zahl kommt ${t === 'vor' ? 'direkt vor' : 'direkt nach'} der ${n}?`, vis: `<div class="nline">${seq.map(v => `<span class="${v === n ? 'mark' : ''}">${v === ans ? '?' : v}</span>`).join('')}</div>`, opts: numOpts(ans, 0, 20), ans, layout: 'num', key: 'nl' + t + n };
  }
  const ans = seq[hole];
  return { kind: 'choice', q, vis: `<div class="nline">${seq.map((v, i) => `<span class="${i === hole ? 'hole' : ''}">${i === hole ? '🐸' : v}</span>`).join('')}</div>`, opts: numOpts(ans, 0, max, lvl === 1 ? 3 : 4), ans, layout: 'num', key: 'n' + ans };
};
M.vergleich = lvl => {
  if (lvl === 1) {
    const a = rnd(1, 9); let b = rnd(1, 9); while (b === a) b = rnd(1, 9);
    const an1 = pick(ANIMALS), an2 = pick(ANIMALS.filter(x => x !== an1));
    return { kind: 'choice', q: 'Wo sind mehr Tiere?', opts: [{ v: a, h: `<span class="basket">${objs(an1.e, a)}</span>`, s: '' }, { v: b, h: `<span class="basket">${objs(an2.e, b)}</span>`, s: '' }], ans: Math.max(a, b), layout: 'basket two', key: 'v' + a + b };
  }
  const max = lvl === 2 ? 10 : 20, a = rnd(0, max), b = Math.random() < 0.2 ? a : rnd(0, max);
  const ans = a < b ? '<' : a > b ? '>' : '=';
  const words = { '<': 'kleiner als', '>': 'größer als', '=': 'gleich' };
  return { kind: 'choice', q: 'Welches Zeichen passt? Das Krokodil frisst immer die größere Zahl.', say: `Welches Zeichen passt zwischen ${a} und ${b}? Das Krokodil frisst immer die größere Zahl.`, vis: `<div class="cmp"><b>${a}</b><span class="cmpq">?</span><b>${b}</b></div>`, opts: ['<', '=', '>'].map(v => ({ v, h: `<span class="onum">${v === '<' ? '&lt;' : v === '>' ? '&gt;' : '='}</span>`, s: words[v] })), ans, layout: 'num', after: `${a} ${ans === '<' ? '&lt;' : ans === '>' ? '&gt;' : '='} ${b}`, afterSay: `${a} ist ${words[ans]} ${b}.`, key: 'c' + a + '_' + b };
};
function storyTask(lvl, op) {
  const st = pick(STORIES); let a, b, tries = 0;
  do {
  if (lvl === 1) { if (op === '+') { a = rnd(1, 6); b = rnd(1, 10 - a); } else { a = rnd(3, 10); b = rnd(1, a - 1); } }
  else if (lvl === 2) { // bis 20 ohne Zehnerübergang
    if (op === '+') { a = rnd(11, 17); b = rnd(1, 9 - a % 10); } else { a = rnd(12, 19); b = rnd(1, a % 10); }
  } else { // mit Zehnerübergang
    if (op === '+') { a = rnd(5, 9); b = rnd(11 - a, 9); } else { a = rnd(11, 18); b = rnd(a % 10 + 1, 9); }
  }
  } while ((a < 2 || b < 2) && tries++ < 30); // in Geschichten keine „1 Hasen“
  const res = op === '+' ? a + b : a - b;
  const q = op === '+' ? `${st.ort} ${a} ${st.p}. ${b} ${st.p} ${st.dazu}. Wie viele sind es jetzt?` : `${st.ort} ${a} ${st.p}. ${b} ${st.p} ${st.weg}. Wie viele bleiben da?`;
  const say = q;
  const vis = op === '+'
    ? `<div class="story">${objs(st.e, a)}<span class="op">+</span>${objs(st.e, b)}</div>`
    : `<div class="story">${objs(st.e, a, { leave: b })}</div>`;
  const t = { q, say, vis, ans: res, after: `${a} ${op === '+' ? '+' : '−'} ${b} = ${res}`, afterSay: `${a} ${op === '+' ? 'plus' : 'minus'} ${b} ist ${res}.`, key: op + a + '_' + b };
  if (lvl === 1) return { ...t, kind: 'choice', opts: numOpts(res, 0, 10), layout: 'num' };
  return { ...t, kind: 'numpad', eq: `${a} ${op === '+' ? '+' : '−'} ${b} = ` };
}
M.plus = lvl => storyTask(lvl, '+');
M.minus = lvl => storyTask(lvl, '-');
M.rechnen = lvl => { // Päckchen ohne Geschichte
  const op = Math.random() < 0.5 ? '+' : '-', t = storyTask(lvl, op);
  return { kind: 'numpad', q: 'Rechne aus!', say: t.afterSay.replace(/ ist \d+\.$/, ' ist?'), vis: '', eq: t.eq, ans: t.ans, key: 'r' + t.key, after: t.after };
};
M.doppel = lvl => {
  if (lvl < 3) {
    const n = lvl === 1 ? rnd(1, 5) : rnd(3, 10);
    return { kind: 'choice', q: `Der Schmetterling hat auf jedem Flügel ${n} Punkte. Wie viele Punkte sind es zusammen?`, vis: `<div class="butterfly"><div class="wing l">${'●'.repeat(n)}</div><div class="bbody">🐛</div><div class="wing r">${'●'.repeat(n)}</div></div>`, opts: numOpts(2 * n, 2, 20), ans: 2 * n, layout: 'num', after: `${n} + ${n} = ${2 * n}`, afterSay: `Das Doppelte von ${n} ist ${2 * n}.`, key: 'd' + n };
  }
  const n = rnd(1, 10);
  return { kind: 'choice', q: `Zwei Eichhörnchen teilen ${2 * n} Nüsse gerecht. Wie viele bekommt jedes?`, vis: `<div class="story"><span class="bigpic sm">🐿️</span>${objs('🌰', 2 * n)}<span class="bigpic sm">🐿️</span></div>`, opts: numOpts(n, 1, 20), ans: n, layout: 'num', after: `Die Hälfte von ${2 * n} ist ${n}.`, afterSay: `Die Hälfte von ${2 * n} ist ${n}.`, key: 'hb' + n };
};
M.formen = lvl => {
  const types = ['kreis', 'dreieck', 'rechteck', 'quadrat'];
  if (lvl === 1) {
    const t = pick(types);
    let others = types.filter(x => x !== t); if (t === 'rechteck') others = others.filter(x => x !== 'quadrat');
    const opts = shuffle([t, ...sample(others, 2)]).map(x => ({ v: x, h: shapeSvg(x, pick(SHAPE_COLORS), x === 'kreis' ? 0 : rnd(-25, 25)), s: '' }));
    return { kind: 'choice', q: `Tippe auf ${t === 'kreis' ? 'den' : 'das'} ${SHAPE_NAMES[t]}.`, opts, ans: t, layout: 'pic', key: 'f' + t };
  }
  if (lvl === 2) {
    const t = pick(types);
    return { kind: 'choice', q: 'Wie heißt diese Form?', vis: `<div class="bigpic">${shapeSvg(t, pick(SHAPE_COLORS), t === 'kreis' ? 0 : rnd(-20, 20), 150)}</div>`, opts: shuffle(textOpts(types.map(x => SHAPE_NAMES[x]))), ans: SHAPE_NAMES[t], layout: 'text', sayOpts: true, key: 'fn' + t };
  }
  if (Math.random() < 0.5) {
    const t = pick(['kreis', 'dreieck', 'rechteck', 'quadrat', 'fuenfeck', 'sechseck']);
    const n = { kreis: 0, dreieck: 3, rechteck: 4, quadrat: 4, fuenfeck: 5, sechseck: 6 }[t];
    return { kind: 'choice', q: 'Wie viele Ecken hat diese Form?', vis: `<div class="bigpic">${shapeSvg(t, pick(SHAPE_COLORS), 0, 150)}</div>`, opts: numOpts(n, 0, 7), ans: n, layout: 'num', key: 'fe' + t };
  }
  const target = pick(['dreieck', 'kreis', 'quadrat']), n = rnd(2, 5);
  const list = shuffle([...Array(n).fill(target), ...Array(rnd(3, 5)).fill(0).map(() => pick(types.filter(x => x !== target)))]);
  return { kind: 'choice', q: `Wie viele ${target === 'kreis' ? 'Kreise' : target === 'dreieck' ? 'Dreiecke' : 'Quadrate'} siehst du?`, vis: `<div class="shapes">${list.map(x => shapeSvg(x, pick(SHAPE_COLORS), x === 'kreis' ? 0 : rnd(-30, 30), 62)).join('')}</div>`, opts: numOpts(n, 1, 8), ans: n, layout: 'num', key: 'fc' + target + n };
};
M.lage = lvl => {
  const pool = ['🐶', '🐱', '🐭', '🐰', '🦊', '🐻', '🐼', '🐸', '🐷', '🐮', '🦁', '🐯', '🐵', '🐔', '🐧'];
  const names = { '🐶': ['der Hund', 'dem Hund'], '🐱': ['die Katze', 'der Katze'], '🐭': ['die Maus', 'der Maus'], '🐰': ['der Hase', 'dem Hasen'], '🦊': ['der Fuchs', 'dem Fuchs'], '🐻': ['der Bär', 'dem Bären'], '🐼': ['der Panda', 'dem Panda'], '🐸': ['der Frosch', 'dem Frosch'], '🐷': ['das Schwein', 'dem Schwein'], '🐮': ['die Kuh', 'der Kuh'], '🦁': ['der Löwe', 'dem Löwen'], '🐯': ['der Tiger', 'dem Tiger'], '🐵': ['der Affe', 'dem Affen'], '🐔': ['das Huhn', 'dem Huhn'], '🐧': ['der Pinguin', 'dem Pinguin'] };
  const cap = s => s[0].toUpperCase() + s.slice(1);
  if (lvl === 1) {
    const row = sample(pool, 4), i = rnd(0, 3);
    const dir = i === 0 ? 'rechts' : i === 3 ? 'links' : pick(['links', 'rechts']);
    const ans = row[dir === 'links' ? i - 1 : i + 1];
    return { kind: 'choice', q: `Wer sitzt ${dir} neben ${names[row[i]][1]}?`, vis: `<div class="shelf c4">${row.map(e => `<span>${e}</span>`).join('')}</div>`, opts: shuffle(row.filter(e => e !== row[i])).map(e => ({ v: e, h: `<span class="opic">${e}</span>`, s: '' })), ans, layout: 'pic', key: 'l' + row.join('') + dir };
  }
  const g = sample(pool, 9), at = (r, c) => g[r * 3 + c];
  if (lvl === 3 && Math.random() < 0.6) {
    const spots = [[0, 0, 'oben links'], [0, 2, 'oben rechts'], [2, 0, 'unten links'], [2, 2, 'unten rechts'], [1, 1, 'in der Mitte'], [0, 1, 'oben in der Mitte'], [2, 1, 'unten in der Mitte']];
    const [r, c, w] = pick(spots), ans = at(r, c);
    return { kind: 'choice', q: `Wer sitzt ${w}?`, vis: `<div class="shelf c3">${g.map(e => `<span>${e}</span>`).join('')}</div>`, opts: shuffle([ans, ...sample(g.filter(e => e !== ans), 3)]).map(e => ({ v: e, h: `<span class="opic">${e}</span>`, s: '' })), ans, layout: 'pic', key: 'lg' + w + ans };
  }
  const dirs = [['über', -1, 0], ['unter', 1, 0], ['links neben', 0, -1], ['rechts neben', 0, 1]];
  let r, c, d; do { r = rnd(0, 2); c = rnd(0, 2); d = pick(dirs); } while (r + d[1] < 0 || r + d[1] > 2 || c + d[2] < 0 || c + d[2] > 2);
  const ans = at(r + d[1], c + d[2]);
  const opp = [[r - d[1], c - d[2]]].filter(([a, b]) => a >= 0 && a <= 2 && b >= 0 && b <= 2).map(([a, b]) => at(a, b));
  const wrong = [...opp, ...shuffle(g.filter(e => e !== ans && e !== at(r, c) && !opp.includes(e)))].slice(0, 3);
  return { kind: 'choice', q: `Wer sitzt ${d[0]} ${names[at(r, c)][1]}?`, vis: `<div class="shelf c3">${g.map(e => `<span class="${e === at(r, c) ? 'hl' : ''}">${e}</span>`).join('')}</div>`, opts: shuffle([ans, ...wrong]).map(e => ({ v: e, h: `<span class="opic">${e}</span>`, s: '' })), ans, layout: 'pic', key: 'lg' + d[0] + at(r, c) };
};
M.muster = lvl => {
  const sets = [['🔴', '🔵', '🟡', '🟢'], ['🍎', '🍌', '🍇', '🍓'], ['🐶', '🐱', '🐭', '🐰'], ['⭐', '🌙', '☀️', '☁️'], ['🟥', '🟦', '🟨', '🟩']];
  if (lvl === 3 && Math.random() < 0.6) {
    const step = pick([1, 2, 2, 3, -1, -2, 5]), start = step < 0 ? rnd(10, 20) : rnd(0, 6);
    const seq = Array.from({ length: 5 }, (_, i) => start + i * step), ans = seq[4];
    return { kind: 'choice', q: 'Welche Zahl kommt als Nächstes?', vis: `<div class="pattern">${seq.slice(0, 4).map(v => `<span class="pn">${v}</span>`).join('')}<span class="pn q">?</span></div>`, opts: numOpts(ans, 0, 30), ans, layout: 'num', key: 'mz' + start + step };
  }
  const set = shuffle(pick(sets));
  const kinds = lvl === 1 ? ['AB'] : ['ABC', 'AAB', 'ABB', 'AB'];
  const k = pick(kinds), unit = k.split('').map(ch => set['ABC'.indexOf(ch)]);
  const seq = []; while (seq.length < 7 + rnd(0, 2)) seq.push(unit[seq.length % unit.length]);
  const ans = unit[seq.length % unit.length];
  const opts = [...new Set([ans, ...set])].slice(0, lvl === 1 ? 3 : 4);
  return { kind: 'choice', q: 'Was kommt als Nächstes?', vis: `<div class="pattern">${seq.map(e => `<span>${e}</span>`).join('')}<span class="q">?</span></div>`, opts: shuffle(opts).map(e => ({ v: e, h: `<span class="opic">${e}</span>`, s: '' })), ans, layout: 'pic', key: 'm' + seq.join('') };
};
M.geld = lvl => {
  const vals = [1, 2, 5, 10, 20];
  if (lvl === 1) {
    const v = pick(vals);
    return { kind: 'choice', q: `Tippe auf ${v} Euro.`, opts: shuffle([v, ...sample(vals.filter(x => x !== v), 2)]).map(x => ({ v: x, h: money(x), s: '' })), ans: v, layout: 'pic money', key: 'g' + v };
  }
  const max = lvl === 2 ? 10 : 20, items = []; let sum = 0;
  const avail = lvl === 2 ? [1, 2, 5] : [1, 2, 5, 10];
  const cnt = rnd(2, lvl === 2 ? 3 : 4);
  for (let i = 0; i < cnt; i++) { const c = avail.filter(x => sum + x <= max); if (!c.length) break; const x = pick(c); items.push(x); sum += x; }
  items.sort((a, b) => b - a);
  return { kind: 'choice', q: 'Wie viel Geld ist das?', vis: `<div class="purse">${items.map(money).join('')}</div>`, opts: numOpts(sum, 1, max).map(o => ({ ...o, h: `<span class="onum">${o.v} €</span>`, s: o.v + ' Euro' })), ans: sum, layout: 'num', key: 'gs' + items.join('+') };
};
M.ziffern = lvl => {
  const d = String(lvl === 1 ? rnd(0, 5) : lvl === 2 ? rnd(5, 9) : rnd(0, 9));
  return { kind: 'trace', ch: d, q: `Spure die Zahl ${d} mit dem Finger nach.`, say: `Spure die Zahl ${d} nach. Fang oben an.`, key: 't' + d };
};

// ---------- Deutsch ----------
const D = {};
const anlautWords = () => WORDS.filter(w => w.a !== 0 && !/^(Sch|St|Sp|Ei|Eu|Au|Ch|Pf|Qu)/.test(w.w));
D.anlaut = lvl => {
  const pool = anlautWords();
  if (lvl === 3) {
    const L = pick([...new Set(pool.map(w => w.w[0]))]);
    const right = pick(pool.filter(w => w.w[0] === L));
    const wrong = sample(WORDS.filter(w => w.w[0] !== L), 3);
    return { kind: 'choice', q: `Welches Bild fängt mit ${L} an?`, say: `Welches Bild fängt mit ${L} an, wie ${LETTER_KEYS[L]}?`, opts: shuffle([right, ...wrong]).map(w => ({ v: w.w[0] === L ? L : w.w, h: `<span class="opic">${w.e}</span>`, s: w.w })), ans: L, layout: 'pic', key: 'a3' + right.w, sayOptsTap: true };
  }
  const w = pick(pool), L = w.w[0];
  const similar = { M: 'NW', N: 'MH', B: 'DP', D: 'BT', P: 'BT', T: 'DP', G: 'KD', K: 'GT', F: 'VW', V: 'FW', W: 'VF', E: 'AI', I: 'EÜ', A: 'EO', O: 'UA', U: 'OA', L: 'RN', R: 'LN', S: 'ZF', Z: 'ST', H: 'NK', J: 'IG' };
  let wrong = (similar[L] || 'MSA').split('').filter(x => x !== L);
  if (lvl === 1) wrong = sample(ABC.filter(x => x !== L && !(similar[L] || '').includes(x)), 2);
  else wrong = [...new Set([...wrong, ...sample(ABC.filter(x => x !== L), 3)])].filter(x => x !== L).slice(0, 3);
  return { kind: 'choice', q: `Womit fängt ${w.w} an?`, vis: `<div class="bigpic">${w.e}</div>`, opts: shuffle([L, ...wrong]).map(x => ({ v: x, h: `<span class="oletter">${x}${x.toLowerCase()}</span>`, s: x })), ans: L, layout: 'num', after: `<b class="hlx">${L}</b>${w.w.slice(1)}`, afterSay: `${w.w} fängt mit ${L} an.`, key: 'a' + w.w };
};
D.buchstaben = lvl => {
  const L = pick(ABC);
  if (lvl === 1) return { kind: 'choice', q: `Tippe auf das ${L}.`, say: `Tippe auf das ${L}, wie ${LETTER_KEYS[L]}.`, opts: shuffle([L, ...sample(ABC.filter(x => x !== L), 3)]).map(x => ({ v: x, h: `<span class="oletter">${x}</span>`, s: x })), ans: L, layout: 'num', key: 'b' + L };
  if (lvl === 2) { const l = L.toLowerCase(); return { kind: 'choice', q: `Tippe auf das kleine ${l}.`, say: `Tippe auf das kleine ${L}, wie ${LETTER_KEYS[L]}.`, opts: shuffle([l, ...sample(ABC.filter(x => x !== L && !(L === 'B' && x === 'D') && !(L === 'D' && x === 'B')), 3).map(x => x.toLowerCase())]).map(x => ({ v: x, h: `<span class="oletter">${x}</span>`, s: x })), ans: l, layout: 'num', key: 'bl' + L }; }
  return { kind: 'choice', q: `Welcher kleine Buchstabe gehört zum großen ${L}?`, vis: `<div class="bigletter">${L}</div>`, opts: shuffle([L, ...sample(ABC.filter(x => x !== L), 3)]).map(x => ({ v: x, h: `<span class="oletter">${x.toLowerCase()}</span>`, s: x })), ans: L, layout: 'num', key: 'bp' + L };
};
D.schreiben = lvl => {
  const L = pick(ABC.filter(x => !'QXYC'.includes(x)));
  const ch = lvl === 1 ? L : lvl === 2 ? L.toLowerCase() : pick([L, L.toLowerCase()]);
  return { kind: 'trace', ch, q: `Spure ${ch === L ? 'das große' : 'das kleine'} ${ch} nach.`, say: `Spure ${ch === L ? 'das große' : 'das kleine'} ${L} nach, wie ${LETTER_KEYS[L]}.`, key: 't' + ch };
};
D.silben = lvl => {
  const maxS = [2, 3, 5][lvl - 1];
  const pool = WORDS.filter(w => { const n = w.s.split('-').length; return n <= maxS && (lvl === 1 || n >= 2 || Math.random() < 0.3); });
  const w = pick(pool), n = w.s.split('-').length;
  const opts = [1, 2, 3, 4, 5].slice(0, lvl === 1 ? 2 : lvl === 2 ? 3 : 5).map(v => ({ v, h: `<span class="onum">${v}</span><span class="claps">${'👏'.repeat(v)}</span>`, s: String(v) }));
  return { kind: 'choice', q: `Wie viele Silben hat ${w.w}? Klatsche mit!`, say: `Wie viele Silben hat ${w.s.split('-').join(' – ')}? Klatsche mit!`, vis: `<div class="bigpic">${w.e}</div><div class="word">${w.w}</div>`, opts, ans: n, layout: 'num', after: w.s.split('-').map((s, i) => `<span class="syl s${i % 2}">${s}</span>`).join(''), afterSay: w.s.split('-').join(' – '), key: 's' + w.w };
};
D.reime = lvl => {
  const grp = pick(RHYMES), [a, b] = sample(grp, 2);
  const banned = new Set(RHYMES.filter(g => g.includes(a)).flat());
  const wrong = sample(WORDS.filter(w => !banned.has(w.w) && w.w.length <= 6), lvl === 1 ? 2 : 3);
  const opts = shuffle([W[b], ...wrong]);
  return { kind: 'choice', q: `Was reimt sich auf ${a}?`, say: `Was reimt sich auf ${a}? ${sayList(opts.map(w => w.w))}?`, vis: `<div class="bigpic">${W[a].e}</div>`, opts: opts.map(w => ({ v: w.w, h: `<span class="opic">${w.e}</span><span class="olab">${w.w}</span>`, s: w.w })), ans: b, layout: 'pic', after: `${a} – ${b}`, afterSay: `${a} reimt sich auf ${b}.`, key: 'r' + a + b };
};
D.lesen = lvl => {
  let word, wrong;
  if (lvl === 3) { const g = pick(LOOKALIKE); word = pick(g); wrong = g.filter(x => x !== word).slice(0, 3); }
  else { word = pick(READ_WORDS[lvl]); wrong = sample(READ_WORDS[lvl].filter(x => x !== word), 3); }
  return { kind: 'choice', q: 'Lies das Wort. Welches Bild passt?', vis: `<div class="readword">${word}</div>`, opts: shuffle([word, ...wrong]).map(x => ({ v: x, h: `<span class="opic">${W[x].e}</span>`, s: '' })), ans: word, layout: 'pic', afterSay: word, noSpeakVis: true, key: 'w' + word };
};
D.bauen = lvl => {
  const word = pick(BUILD_WORDS[lvl]), w = W[word];
  const letters = word.split('');
  const extra = sample('aeiomnrstl'.split('').filter(x => !word.toLowerCase().includes(x)), lvl === 1 ? 1 : 2);
  return { kind: 'build', q: `Baue das Wort ${word}.`, say: `Baue das Wort: ${word}.`, vis: `<div class="bigpic">${w.e}</div>`, word, tiles: shuffle([...letters, ...extra]), key: 'bw' + word };
};
D.saetze = lvl => {
  if (lvl === 1) {
    const w = pick(WORDS.filter(x => x.w.length <= 7 && !['Herz', 'Bein', 'Mund', 'Ohr', 'Nase', 'Schnee', 'Klee'].includes(x.w)));
    const truth = Math.random() < 0.5; const shown = truth ? w : pick(WORDS.filter(x => x !== w));
    return { kind: 'choice', q: `Das ist ${ein(w.g)} ${w.w}.`, say: 'Lies den Satz. Stimmt das?', vis: `<div class="bigpic">${shown.e}</div><div class="sentence">Das ist ${ein(w.g)} ${w.w}.</div>`, hideQ: true, opts: [{ v: 1, h: '<span class="opic">✅</span><span class="olab">Stimmt</span>', s: 'Stimmt' }, { v: 0, h: '<span class="opic">❌</span><span class="olab">Stimmt nicht</span>', s: 'Stimmt nicht' }], ans: truth ? 1 : 0, layout: 'pic two', key: 's1' + w.w + truth };
  }
  if (lvl === 2) {
    const [s, t, e] = pick(FACTS);
    return { kind: 'choice', q: s, say: 'Lies den Satz. Stimmt das?', vis: `<div class="bigpic">${e}</div><div class="sentence">${s}</div>`, hideQ: true, opts: [{ v: 1, h: '<span class="opic">✅</span><span class="olab">Stimmt</span>', s: 'Stimmt' }, { v: 0, h: '<span class="opic">❌</span><span class="olab">Stimmt nicht</span>', s: 'Stimmt nicht' }], ans: t, layout: 'pic two', afterSay: s, key: 's2' + s };
  }
  const [s, r, wr] = pick(GAPS);
  return { kind: 'choice', q: s, say: 'Lies den Satz. Welches Wort passt in die Lücke?', vis: `<div class="sentence">${s.replace('___', '<span class="gap">_____</span>')}</div>`, hideQ: true, opts: shuffle([r, ...wr]).map(x => ({ v: x, h: `<span class="otext">${x}</span>`, s: '' })), ans: r, layout: 'text', afterSay: s.replace('___', r), key: 's3' + s };
};
D.abc = lvl => {
  if (lvl === 1) {
    const i = rnd(0, 24), L = ABC[i], ans = ABC[i + 1];
    return { kind: 'choice', q: `Welcher Buchstabe kommt im ABC nach dem ${L}?`, vis: `<div class="nline">${ABC.slice(Math.max(0, i - 2), i + 1).map(x => `<span>${x}</span>`).join('')}<span class="hole">?</span></div>`, opts: shuffle([ans, ...sample(ABC.filter(x => x !== ans && x !== L), 2)]).map(x => ({ v: x, h: `<span class="oletter">${x}</span>`, s: x })), ans, layout: 'num', key: 'abc' + L };
  }
  if (lvl === 2) {
    const s = rnd(0, 21), part = ABC.slice(s, s + 5);
    return { kind: 'order', q: 'Tippe die Buchstaben in der richtigen ABC-Reihenfolge an.', items: part.map(x => ({ v: x, h: `<span class="oletter">${x}</span>`, s: x })), key: 'ao' + s };
  }
  const s = rnd(0, 21), part = ABC.slice(s, s + 5), hole = rnd(1, 3), ans = part[hole];
  return { kind: 'choice', q: 'Welcher Buchstabe fehlt?', vis: `<div class="nline">${part.map((x, i) => `<span class="${i === hole ? 'hole' : ''}">${i === hole ? '?' : x}</span>`).join('')}</div>`, opts: shuffle([ans, ...sample(ABC.filter(x => !part.includes(x)), 3)]).map(x => ({ v: x, h: `<span class="oletter">${x}</span>`, s: x })), ans, layout: 'num', key: 'af' + s + hole };
};
D.selbstlaute = lvl => {
  const V = ['A', 'E', 'I', 'O', 'U'];
  if (lvl === 1) {
    const v = pick(V), cons = sample(ABC.filter(x => !V.includes(x)), 3);
    return { kind: 'choice', q: 'Tippe auf den Selbstlaut.', say: 'Tippe auf den Selbstlaut. Selbstlaute sind A, E, I, O und U.', opts: shuffle([v, ...cons]).map(x => ({ v: x, h: `<span class="oletter">${x}</span>`, s: x })), ans: v, layout: 'num', key: 'v' + v + cons.join('') };
  }
  const [word, pos] = pick(VOWEL_GAPS), w = W[word], ans = word[pos];
  return { kind: 'choice', q: 'Welcher Selbstlaut fehlt?', say: `Welcher Selbstlaut fehlt bei ${word}?`, vis: `<div class="bigpic">${w.e}</div><div class="readword">${word.slice(0, pos)}<span class="gap">_</span>${word.slice(pos + 1)}</div>`, opts: (lvl === 2 ? shuffle([ans, ...sample(['a', 'e', 'i', 'o', 'u'].filter(x => x !== ans), 2)]) : ['a', 'e', 'i', 'o', 'u']).map(x => ({ v: x, h: `<span class="oletter">${x}</span>`, s: x })), ans, layout: 'num', after: word, afterSay: word, key: 'vg' + word };
};

// ---------- Heimat- und Sachunterricht ----------
const H = {};
H.verkehr = lvl => poolTask(HSU.verkehr, lvl);
H.koerper = lvl => poolTask(HSU.koerper, lvl);
H.essen = lvl => poolTask(HSU.essen, lvl);
H.gefuehle = lvl => poolTask(HSU.gefuehle, lvl);
H.heimat = lvl => poolTask(HSU.heimat, lvl);
const BABY_G = { Kuh: 'f', Huhn: 'n', Hund: 'm', Katze: 'f', Schaf: 'n', Pferd: 'n', Schwein: 'n', Ziege: 'f', Reh: 'n', Frosch: 'm', Schmetterling: 'm' };
H.tierkinder = lvl => {
  const pool = BABIES.filter(b => b[4] <= lvl);
  const b = pick(lvl === 1 ? pool : pool.filter(x => x[4] >= lvl - 1));
  if (lvl === 3 && b[3] && Math.random() < 0.4) {
    const wrong = sample(BABIES.filter(x => x[3] && x !== b).map(x => x[3]), 2);
    return { kind: 'choice', q: `Das ist ${art(BABY_G[b[0]])} ${b[0]}. Wie heißt der Papa?`, vis: `<div class="bigpic">${b[1]}</div>`, opts: shuffle(textOpts([b[3], ...wrong])), ans: b[3], layout: 'text', sayOpts: true, key: 'tp' + b[0] };
  }
  const wrong = sample(BABIES.filter(x => x !== b && x[4] <= Math.max(2, lvl)).map(x => x[2]), 2);
  const von = { m: 'vom', f: 'von der', n: 'vom' }[BABY_G[b[0]]];
  return { kind: 'choice', q: `Wie heißt das Kind ${von} ${b[0]}?`, vis: `<div class="bigpic">${b[1]}</div>`, opts: shuffle(textOpts([b[2], ...wrong])), ans: b[2], layout: 'text', sayOpts: true, key: 'tk' + b[0] };
};
H.lebensraum = lvl => {
  if (lvl === 3 && Math.random() < 0.6) return poolTask(HABITAT_EXTRA, 3);
  const places = Object.keys(HABITATS), p = pick(places), [name, e] = pick(HABITATS[p].a);
  const shown = lvl === 1 ? [p, ...sample(places.filter(x => x !== p), 1)] : places;
  const label = x => `${HABITATS[x].e} ${x === 'Zuhause' ? 'Bei uns zu Hause' : x === 'Wasser' ? 'Im Wasser' : x === 'Wald' ? 'Im Wald' : 'Auf dem Bauernhof'}`;
  return { kind: 'choice', q: `Wo lebt ${name === 'Krake' || name === 'Ziege' || name === 'Kuh' || name === 'Katze' || name === 'Eule' ? 'die' : ['Schwein', 'Huhn', 'Pferd', 'Schaf', 'Reh', 'Eichhörnchen', 'Wildschwein', 'Seepferdchen'].includes(name) ? 'das' : 'der'} ${name}?`, vis: `<div class="bigpic">${e}</div>`, opts: shuffle(textOpts(shown.map(label))), ans: label(p), layout: 'text', sayOpts: true, key: 'lr' + name };
};
H.obstgemuese = lvl => {
  const isO = Math.random() < 0.5, item = pick(isO ? OBST : GEMUESE);
  if (lvl === 1) return { kind: 'choice', q: `Ist ${item[0] === 'Apfel' || item[0] === 'Pfirsich' || item[0] === 'Mais' || item[0] === 'Brokkoli' || item[0] === 'Salat' || item[0] === 'Knoblauch' || item[0] === 'Paprika' ? 'der' : 'die'} ${item[0]} Obst oder Gemüse?`, vis: `<div class="bigpic">${item[1]}</div>`, opts: textOpts(['🍎 Obst', '🥕 Gemüse']), ans: isO ? '🍎 Obst' : '🥕 Gemüse', layout: 'text two', key: 'og' + item[0] };
  if (lvl === 2) {
    const want = isO ? 'Obst' : 'Gemüse', right = item, wrong = sample(isO ? GEMUESE : OBST, 3);
    return { kind: 'choice', q: `Was ist ${want}?`, opts: shuffle([right, ...wrong]).map(x => ({ v: x[0], h: `<span class="opic">${x[1]}</span><span class="olab">${x[0]}</span>`, s: x[0] })), ans: right[0], layout: 'pic', key: 'og2' + right[0] };
  }
  const under = Math.random() < 0.5, all = [...OBST, ...GEMUESE];
  const good = all.filter(x => (under ? UNTER_ERDE : AM_BAUM).includes(x[0])), bad = all.filter(x => !UNTER_ERDE.includes(x[0]) && !AM_BAUM.includes(x[0]) && x[0] !== 'Traube');
  const right = pick(good);
  return { kind: 'choice', q: under ? 'Was wächst unter der Erde?' : 'Was wächst an einem Baum?', opts: shuffle([right, ...sample(bad, 3)]).map(x => ({ v: x[0], h: `<span class="opic">${x[1]}</span><span class="olab">${x[0]}</span>`, s: x[0] })), ans: right[0], layout: 'pic', key: 'og3' + right[0] };
};
H.jahreszeiten = lvl => {
  if (lvl === 3 && Math.random() < 0.3) return { kind: 'order', q: 'Bringe die Jahreszeiten in die richtige Reihenfolge. Fang mit dem Frühling an.', items: SEASONS.map(([e, n]) => ({ v: n, h: `<span class="opic">${e}</span><span class="olab">${n}</span>`, s: n })), key: 'jo' };
  return poolTask(HSU.jahreszeiten, lvl);
};
H.zeit = lvl => {
  if (lvl === 1 && Math.random() < 0.4) {
    const s = rnd(0, DAYTIMES.length - 4), part = DAYTIMES.slice(s, s + 4);
    return { kind: 'order', q: 'Was machst du zuerst? Tippe in der richtigen Reihenfolge.', items: part.map(([e, n]) => ({ v: n, h: `<span class="opic">${e}</span><span class="olab">${n}</span>`, s: n })), key: 'zo' + s };
  }
  if (lvl >= 2 && Math.random() < 0.5) {
    if (lvl === 3 && Math.random() < 0.5) return { kind: 'order', q: 'Tippe die Wochentage der Reihe nach an. Fang mit Montag an.', items: WEEKDAYS.map(d => ({ v: d, h: `<span class="otext">${d}</span>`, s: d })), key: 'wo' };
    const i = rnd(0, 5), ans = WEEKDAYS[i + 1];
    return { kind: 'choice', q: `Welcher Tag kommt nach ${WEEKDAYS[i]}?`, opts: shuffle(textOpts([ans, ...sample(WEEKDAYS.filter(x => x !== ans && x !== WEEKDAYS[i]), 2)])), ans, layout: 'text', sayOpts: true, key: 'wd' + i };
  }
  return poolTask(HSU.zeit, lvl);
};
H.muell = lvl => {
  const binsFor = { 1: ['bio', 'papier', 'glas'], 2: ['bio', 'papier', 'gelb', 'glas'], 3: ['bio', 'papier', 'gelb', 'glas', 'rest'] }[lvl];
  const t = pick(TRASH.filter(x => x[3] <= lvl && binsFor.includes(x[2])));
  return { kind: 'choice', q: `Wohin gehört ${t[0]}?`, vis: `<div class="bigpic">${t[1]}</div>`, opts: binsFor.map(b => ({ v: b, h: `<span class="otext">${BINS[b]}</span>`, s: strip(BINS[b]) })), ans: t[2], layout: 'text', sayOpts: true, key: 'mu' + t[0] };
};

// ---------- Musik ----------
const MU = {};
MU.hochtief = lvl => {
  if (lvl === 1) {
    const hi = Math.random() < 0.5, f = hi ? rnd(900, 1300) : rnd(110, 180);
    return { kind: 'choice', q: 'Ist der Ton hoch oder tief?', sound: { type: 'tone', seq: [[f, 0.9]] }, opts: [{ v: 1, h: '<span class="opic">🐭</span><span class="olab">hoch</span>', s: 'hoch' }, { v: 0, h: '<span class="opic">🐻</span><span class="olab">tief</span>', s: 'tief' }], ans: hi ? 1 : 0, layout: 'pic two', key: 'ht' + f };
  }
  if (lvl === 2) {
    const a = rnd(200, 700), b = a * pick([0.6, 0.7, 1.4, 1.6]);
    return { kind: 'choice', q: 'Welcher Ton war höher?', sound: { type: 'tone', seq: [[a, 0.7], [0, 0.35], [b, 0.7]] }, opts: [{ v: 1, h: '<span class="onum">1</span><span class="olab">der erste</span>', s: 'der erste' }, { v: 2, h: '<span class="onum">2</span><span class="olab">der zweite</span>', s: 'der zweite' }], ans: a > b ? 1 : 2, layout: 'pic two', key: 'h2' + a };
  }
  const up = Math.random() < 0.5, base = [262, 294, 330, 392, 440, 523];
  const seq = (up ? base.slice(0, 5) : base.slice(1).reverse()).map(f => [f, 0.32]);
  return { kind: 'choice', q: 'Geht die Melodie nach oben oder nach unten?', sound: { type: 'tone', seq }, opts: [{ v: 1, h: '<span class="opic">⬆️</span><span class="olab">nach oben</span>', s: 'nach oben' }, { v: 0, h: '<span class="opic">⬇️</span><span class="olab">nach unten</span>', s: 'nach unten' }], ans: up ? 1 : 0, layout: 'pic two', key: 'h3' + up + Math.random() };
};
MU.laut = lvl => {
  if (lvl === 1) {
    const first = Math.random() < 0.5;
    return { kind: 'choice', q: 'Welcher Ton war lauter?', sound: { type: 'tone', seq: [[440, 0.7, first ? 0.6 : 0.06], [0, 0.35], [440, 0.7, first ? 0.06 : 0.6]] }, opts: [{ v: 1, h: '<span class="onum">1</span><span class="olab">der erste</span>', s: 'der erste' }, { v: 2, h: '<span class="onum">2</span><span class="olab">der zweite</span>', s: 'der zweite' }], ans: first ? 1 : 2, layout: 'pic two', key: 'la' + Math.random() };
  }
  if (lvl === 2) {
    const fast = Math.random() < 0.5, gap = fast ? 0.12 : 0.6;
    const seq = []; for (let i = 0; i < 6; i++) { seq.push([330, 0.12]); seq.push([0, gap]); }
    return { kind: 'choice', q: 'Ist das schnell oder langsam?', sound: { type: 'tone', seq }, opts: [{ v: 1, h: '<span class="opic">🐇</span><span class="olab">schnell</span>', s: 'schnell' }, { v: 0, h: '<span class="opic">🐢</span><span class="olab">langsam</span>', s: 'langsam' }], ans: fast ? 1 : 0, layout: 'pic two', key: 'sl' + Math.random() };
  }
  const long = Math.random() < 0.5;
  return { kind: 'choice', q: 'Ist der Ton lang oder kurz?', sound: { type: 'tone', seq: [[392, long ? 1.8 : 0.15]] }, opts: [{ v: 1, h: '<span class="opic">🐍</span><span class="olab">lang</span>', s: 'lang' }, { v: 0, h: '<span class="opic">🐜</span><span class="olab">kurz</span>', s: 'kurz' }], ans: long ? 1 : 0, layout: 'pic two', key: 'lk' + Math.random() };
};
MU.klopfen = lvl => {
  const n = lvl === 1 ? rnd(1, 4) : lvl === 2 ? rnd(2, 6) : rnd(4, 8), speed = lvl === 3 ? 0.28 : 0.45;
  return { kind: 'choice', q: 'Wie oft schlägt die Trommel? Zähle mit!', vis: '<div class="bigpic">🥁</div>', sound: { type: 'drum', n, speed }, opts: numOpts(n, 1, 9, lvl === 1 ? 3 : 4), ans: n, layout: 'num', key: 'k' + n };
};
MU.instrumente = lvl => {
  if (lvl === 3) return poolTask(INSTR_Q, 3);
  const [n, e] = pick(INSTRUMENTS);
  if (lvl === 1) return { kind: 'choice', q: `Tippe auf ${n === 'Klavier' || n === 'Saxofon' || n === 'Akkordeon' ? 'das' : 'die'} ${n}.`, opts: shuffle([[n, e], ...sample(INSTRUMENTS.filter(x => x[0] !== n), 2)]).map(([a, b]) => ({ v: a, h: `<span class="opic">${b}</span>`, s: '' })), ans: n, layout: 'pic', key: 'i' + n };
  return { kind: 'choice', q: 'Wie heißt dieses Instrument?', vis: `<div class="bigpic">${e}</div>`, opts: shuffle(textOpts([n, ...sample(INSTRUMENTS.filter(x => x[0] !== n).map(x => x[0]), 2)])), ans: n, layout: 'text', sayOpts: true, key: 'in' + n };
};

// ---------- Kunst ----------
const K = {};
const swatch = c => `<span class="swatch" style="background:${COLORS[c]}"></span>`;
K.farben = lvl => {
  const names = Object.keys(COLORS);
  if (lvl === 1) {
    const c = pick(names.filter(x => x !== 'Grau'));
    return { kind: 'choice', q: `Tippe auf ${c}.`, opts: shuffle([c, ...sample(names.filter(x => x !== c), 3)]).map(x => ({ v: x, h: swatch(x), s: '' })), ans: c, layout: 'pic', key: 'fa' + c };
  }
  if (lvl === 2) {
    const [thing, e, c] = pick(COLOR_OF);
    return { kind: 'choice', q: `Welche Farbe hat ${thing}?`, vis: `<div class="bigpic">${e}</div>`, opts: shuffle([c, ...sample(names.filter(x => x !== c && !(c === 'Grau' && x === 'Weiß')), 3)]).map(x => ({ v: x, h: swatch(x), s: x })), ans: c, layout: 'pic', after: c, afterSay: `${thing[0].toUpperCase() + thing.slice(1)} ist ${c.toLowerCase()}.`, key: 'fo' + thing };
  }
  if (Math.random() < 0.2) return { kind: 'choice', q: 'Welche drei Farben sind die Grundfarben?', opts: shuffle([['Rot', 'Gelb', 'Blau'], ['Grün', 'Lila', 'Orange'], ['Schwarz', 'Weiß', 'Grau']]).map(t => ({ v: t.join(), h: `<span class="sw3">${t.map(swatch).join('')}</span>`, s: t.join(', ') })), ans: 'Rot,Gelb,Blau', layout: 'text', sayOpts: true, key: 'gf' };
  const [a, b, r] = pick(MIX);
  return { kind: 'choice', q: `Was entsteht, wenn du ${a} und ${b} mischst?`, vis: `<div class="mix">${swatch(a)}<span class="op">+</span>${swatch(b)}<span class="op">=</span><span class="swatch qm">?</span></div>`, opts: shuffle([r, ...sample(names.filter(x => x !== r && x !== a && x !== b), 2)]).map(x => ({ v: x, h: swatch(x), s: x })), ans: r, layout: 'pic', after: r, afterSay: `${a} und ${b} ergibt ${r}.`, key: 'mx' + r };
};

// ---------- Fächer ----------
const L3 = ['Stufe 1', 'Stufe 2', 'Stufe 3'];
const SUBJECTS = [
  { id: 'mathe', name: 'Mathe', icon: '🔢', color: '#2f7bf5', soft: '#e3eeff', topics: [
    { id: 'zaehlen', name: 'Tiere zählen', icon: '🐞', gen: M.zaehlen, levels: ['bis 5', 'bis 10', 'bis 20'] },
    { id: 'obst', name: 'Obst raten', icon: '🍎', gen: M.obst, levels: ['bis 5', 'bis 10', 'bis 20'] },
    { id: 'zahlen', name: 'Zahlen erkennen', icon: '🔢', gen: M.zahlen, levels: ['bis 10', 'bis 20', 'Zahl und Menge'] },
    { id: 'ziffern', name: 'Zahlen schreiben', icon: '✏️', gen: M.ziffern, levels: ['0 bis 5', '5 bis 9', 'alle'] },
    { id: 'blitz', name: 'Blitzblick', icon: '⚡', gen: M.blitz, levels: ['Würfel', 'Zehnerfeld', 'Zwanzigerfeld'] },
    { id: 'haus', name: 'Zahlenhäuser', icon: '🏠', gen: M.haus, levels: ['Dach bis 6', 'Dach bis 10', 'Dach fehlt'] },
    { id: 'zahlenstrahl', name: 'Zahlenstrahl', icon: '🐸', gen: M.zahlenstrahl, levels: ['bis 10', 'bis 20', 'Nachbarzahlen'] },
    { id: 'vergleich', name: 'Größer oder kleiner', icon: '🐊', gen: M.vergleich, levels: ['Mengen', 'bis 10', 'bis 20'] },
    { id: 'plus', name: 'Plus mit Tieren', icon: '➕', gen: M.plus, levels: ['bis 10', 'bis 20', 'über die 10'] },
    { id: 'minus', name: 'Minus mit Tieren', icon: '➖', gen: M.minus, levels: ['bis 10', 'bis 20', 'über die 10'] },
    { id: 'rechnen', name: 'Rechenpäckchen', icon: '🧮', gen: M.rechnen, levels: ['bis 10', 'bis 20', 'über die 10'] },
    { id: 'doppel', name: 'Verdoppeln & Halbieren', icon: '🦋', gen: M.doppel, levels: ['bis 10', 'bis 20', 'Halbieren'] },
    { id: 'formen', name: 'Formen', icon: '🔺', gen: M.formen, levels: ['Formen finden', 'Formen benennen', 'Ecken zählen'] },
    { id: 'lage', name: 'Links, rechts, oben, unten', icon: '🧭', gen: M.lage, levels: ['links und rechts', 'über und unter', 'im Regal'] },
    { id: 'muster', name: 'Muster', icon: '🔁', gen: M.muster, levels: ['leicht', 'mittel', 'mit Zahlen'] },
    { id: 'geld', name: 'Geld', icon: '💶', gen: M.geld, levels: ['Geld erkennen', 'bis 10 €', 'bis 20 €'] },
  ] },
  { id: 'deutsch', name: 'Deutsch', icon: '📖', color: '#e8533f', soft: '#ffe7e2', topics: [
    { id: 'anlaut', name: 'Anlaute', icon: '🔤', gen: D.anlaut, levels: ['leicht', 'genau hören', 'Bilder finden'] },
    { id: 'buchstaben', name: 'Buchstaben finden', icon: '🔎', gen: D.buchstaben, levels: ['groß', 'klein', 'groß und klein'] },
    { id: 'schreiben', name: 'Buchstaben schreiben', icon: '✍️', gen: D.schreiben, levels: ['groß', 'klein', 'gemischt'] },
    { id: 'silben', name: 'Silben klatschen', icon: '👏', gen: D.silben, levels: ['1–2 Silben', 'bis 3 Silben', 'lange Wörter'] },
    { id: 'reime', name: 'Reime', icon: '🎶', gen: D.reime, levels: L3 },
    { id: 'lesen', name: 'Wörter lesen', icon: '📖', gen: D.lesen, levels: ['kurze Wörter', 'längere Wörter', 'genau lesen'] },
    { id: 'bauen', name: 'Wörter bauen', icon: '🧩', gen: D.bauen, levels: ['2–3 Buchstaben', '4 Buchstaben', 'lange Wörter'] },
    { id: 'saetze', name: 'Sätze lesen', icon: '📝', gen: D.saetze, levels: ['Das ist …', 'Stimmt das?', 'Lückensätze'] },
    { id: 'selbstlaute', name: 'Selbstlaute', icon: '🅰️', gen: D.selbstlaute, levels: ['finden', 'Lücke füllen', 'a e i o u'] },
    { id: 'abc', name: 'Das ABC', icon: '🔠', gen: D.abc, levels: ['Was kommt danach?', 'Reihenfolge', 'Was fehlt?'] },
  ] },
  { id: 'hsu', name: 'Sachunterricht', icon: '🌍', color: '#1f9d55', soft: '#dcf5e6', topics: [
    { id: 'verkehr', name: 'Sicher unterwegs', icon: '🚦', gen: H.verkehr, levels: L3 },
    { id: 'koerper', name: 'Körper & Sinne', icon: '👃', gen: H.koerper, levels: L3 },
    { id: 'essen', name: 'Gesund essen', icon: '🥦', gen: H.essen, levels: L3 },
    { id: 'obstgemuese', name: 'Obst oder Gemüse?', icon: '🥕', gen: H.obstgemuese, levels: ['Obst oder Gemüse', 'Finde es', 'Wo wächst es?'] },
    { id: 'tierkinder', name: 'Tierkinder', icon: '🐣', gen: H.tierkinder, levels: L3 },
    { id: 'lebensraum', name: 'Wo leben die Tiere?', icon: '🌲', gen: H.lebensraum, levels: ['leicht', 'mittel', 'Igel & Co.'] },
    { id: 'jahreszeiten', name: 'Jahreszeiten & Wetter', icon: '🍂', gen: H.jahreszeiten, levels: L3 },
    { id: 'zeit', name: 'Tag & Woche', icon: '📅', gen: H.zeit, levels: ['Tagesablauf', 'Wochentage', 'Woche & Jahr'] },
    { id: 'muell', name: 'Müll trennen', icon: '♻️', gen: H.muell, levels: ['3 Tonnen', '4 Tonnen', '5 Tonnen'] },
    { id: 'gefuehle', name: 'Gefühle & Miteinander', icon: '🤗', gen: H.gefuehle, levels: L3 },
    { id: 'heimat', name: 'Meine Heimat Bayern', icon: '🦁', gen: H.heimat, levels: L3 },
  ] },
  { id: 'musik', name: 'Musik', icon: '🎵', color: '#8b5cf6', soft: '#efe7ff', topics: [
    { id: 'hochtief', name: 'Hoch oder tief?', icon: '🎵', gen: MU.hochtief, levels: ['ein Ton', 'zwei Töne', 'Melodie'] },
    { id: 'laut', name: 'Laut, schnell, lang', icon: '🔊', gen: MU.laut, levels: ['laut oder leise', 'schnell oder langsam', 'lang oder kurz'] },
    { id: 'klopfen', name: 'Trommel zählen', icon: '🥁', gen: MU.klopfen, levels: L3 },
    { id: 'instrumente', name: 'Instrumente', icon: '🎻', gen: MU.instrumente, levels: ['finden', 'benennen', 'Wie spielt man es?'] },
  ] },
  { id: 'kunst', name: 'Kunst', icon: '🎨', color: '#f08c00', soft: '#fff0d9', topics: [
    { id: 'farben', name: 'Farben', icon: '🎨', gen: K.farben, levels: ['Farben finden', 'Welche Farbe?', 'Farben mischen'] },
    { id: 'malen', name: 'Malatelier', icon: '🖌️', special: 'paint' },
  ] },
  { id: 'sport', name: 'Bewegung', icon: '🤸', color: '#0ea5a4', soft: '#d8f6f5', topics: [
    { id: 'bewegung', name: 'Tier-Bewegungspause', icon: '🐸', special: 'move' },
  ] },
];
const TOPICS = {}; SUBJECTS.forEach(s => s.topics.forEach(t => { t.subject = s.id; TOPICS[t.id] = t; }));
