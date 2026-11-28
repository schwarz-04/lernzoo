// Lernzoo – die App: Ansichten, Spielablauf, Belohnungen, Fortschritt, Elternbereich.
'use strict';

// ---------- Speicher ----------
const KEY = 'lernzoo-v1', PICS = 'lernzoo-bilder';
const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dayOffset = n => { const d = new Date(); d.setDate(d.getDate() + n); return today(d); };
const fresh = () => ({
  v: 1, name: '', buddy: 'fuchs', coins: 0, crystals: 0, earned: 0, crystalsEarned: 0, zoo: [], trophies: {}, topics: {}, days: {},
  rounds: 0, perfect: 0, moves: 0, pics: 0, streak: { last: '', n: 0 }, goal: { day: '', rounds: 0, claimed: false }, last: null,
  settings: { autoSpeak: true, sound: true, rate: 0.95, roundLen: 8, unlockAll: false },
});
let S;
function load() {
  try { S = Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY) || 'null') || {}); } catch (e) { S = fresh(); }
  S.settings = Object.assign(fresh().settings, S.settings);
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
function loadPics() { try { return JSON.parse(localStorage.getItem(PICS) || '[]'); } catch (e) { return []; } }
function savePics(p) { try { localStorage.setItem(PICS, JSON.stringify(p)); return true; } catch (e) { return false; } }
const topicState = id => (S.topics[id] = S.topics[id] || { best: [0, 0, 0], plays: 0, right: 0, total: 0, lvl: 1 });
const dayState = (d = today()) => (S.days[d] = S.days[d] || { t: 0, r: 0, rounds: 0, sub: {} });
const buddy = () => BUDDIES.find(b => b.id === S.buddy) || BUDDIES[0];

// ---------- Sprache und Töne ----------
const Speech = {
  voice: null, ok: 'speechSynthesis' in window,
  pickVoice() {
    if (!this.ok) return;
    const vs = speechSynthesis.getVoices().filter(v => /^de/i.test(v.lang));
    const pref = ['Anna', 'Petra', 'Helena', 'Katja', 'Google Deutsch', 'Marlene', 'Vicki', 'Hedda'];
    this.voice = vs.find(v => pref.some(p => v.name.includes(p))) || vs.find(v => v.localService) || vs[0] || null;
  },
  say(text, cb) {
    let done = false; const fin = () => { if (!done) { done = true; cb && cb(); } };
    if (!this.ok || !text) { setTimeout(fin, 50); return; }
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text.replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}\u{20E3}]/gu, ''));
      u.lang = 'de-DE'; if (this.voice) u.voice = this.voice; u.rate = S.settings.rate; u.pitch = 1.05;
      u.onend = fin; u.onerror = fin;
      speechSynthesis.speak(u);
      setTimeout(fin, 1200 + text.length * 85 / S.settings.rate);
    } catch (e) { fin(); }
  },
  stop() { if (this.ok) try { speechSynthesis.cancel(); } catch (e) { } },
};
if (Speech.ok) { Speech.pickVoice(); speechSynthesis.onvoiceschanged = () => Speech.pickVoice(); }

let AC = null;
const ac = () => { if (!AC) { const C = window.AudioContext || window.webkitAudioContext; if (C) AC = new C(); } if (AC && AC.state === 'suspended') AC.resume(); return AC; };
function tone(freq, start, dur, vol = 0.25, type = 'sine') {
  const c = ac(); if (!c || !freq) return;
  const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = freq;
  const t = c.currentTime + start; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.02);
  g.gain.setValueAtTime(vol, t + Math.max(0.03, dur - 0.06)); g.gain.linearRampToValueAtTime(0, t + dur);
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.05);
}
function drumHit(start) {
  const c = ac(); if (!c) return; const t = c.currentTime + start;
  const o = c.createOscillator(), g = c.createGain(); o.type = 'sine';
  o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(50, t + 0.25);
  g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + 0.35);
}
// Spielt eine Musik-Aufgabe ab und gibt die Dauer in Sekunden zurück
function playSound(snd) {
  if (!snd) return 0; let t = 0.05;
  if (snd.type === 'tone') { snd.seq.forEach(([f, d, v]) => { tone(f, t, d, v == null ? 0.3 : v, 'triangle'); t += d; }); }
  if (snd.type === 'drum') { for (let i = 0; i < snd.n; i++) { drumHit(t); t += snd.speed; } }
  return t;
}
const sfx = {
  right() { if (S.settings.sound) { tone(660, 0, 0.12, 0.18); tone(880, 0.1, 0.18, 0.18); } },
  wrong() { if (S.settings.sound) { tone(220, 0, 0.18, 0.15, 'square'); tone(180, 0.15, 0.22, 0.12, 'square'); } },
  coin() { if (S.settings.sound) { tone(1320, 0, 0.07, 0.12); tone(1760, 0.06, 0.12, 0.12); } },
  tap() { if (S.settings.sound) tone(520, 0, 0.05, 0.08); },
  fanfare() { if (S.settings.sound) [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.13, i === 3 ? 0.5 : 0.14, 0.2, 'triangle')); },
};

// ---------- Hilfen ----------
const $ = s => document.querySelector(s);
const main = () => $('#main');
const stars = (n, max = 3) => '<span class="stars">' + Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('') + '</span>';
const subjOf = id => SUBJECTS.find(s => s.id === id);
const levelUnlocked = (tid, lvl) => S.settings.unlockAll || lvl === 1 || topicState(tid).best[lvl - 2] >= 2;
function toast(html, ms = 2200) {
  const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = html; document.body.appendChild(t);
  setTimeout(() => t.classList.add('out'), ms); setTimeout(() => t.remove(), ms + 400);
}
function confetti() {
  const box = document.createElement('div'); box.className = 'confetti';
  const em = ['⭐', '🪙', '💎', '🎉', '✨', '🌟'];
  for (let i = 0; i < 28; i++) { const s = document.createElement('span'); s.textContent = pick(em); s.style.left = Math.random() * 100 + '%'; s.style.animationDelay = Math.random() * 0.6 + 's'; s.style.fontSize = 18 + Math.random() * 20 + 'px'; box.appendChild(s); }
  document.body.appendChild(box); setTimeout(() => box.remove(), 3200);
}
function addCoins(n) { if (n <= 0) return; S.coins += n; S.earned += n; }
function addCrystals(n) { S.crystals += n; S.crystalsEarned += n; }
const header = () => `<div class="wallet"><span class="pill coin">🪙 <b>${S.coins}</b></span><span class="pill crys">💎 <b>${S.crystals}</b></span><span class="pill cup">🏆 <b>${Object.keys(S.trophies).length}</b></span></div>`;

// ---------- Navigation ----------
let view = 'home', R = null, ctx = {};
function tabbar(on) {
  const tb = $('#tabbar');
  if (!on) { tb.hidden = true; return; }
  tb.hidden = false;
  const tabs = [['home', '📚', 'Lernen'], ['zoo', '🦁', 'Mein Zoo'], ['trophies', '🏆', 'Pokale'], ['progress', '📊', 'Fortschritt']];
  tb.innerHTML = tabs.map(([id, i, l]) => `<button class="tab ${view === id || (id === 'home' && view === 'subject') ? 'on' : ''}" data-a="go" data-v="${id}"><span class="ti">${i}</span>${l}</button>`).join('');
}
function go(v, opt = {}) {
  Speech.stop(); clearTimers(); view = v; ctx = opt; main().scrollTop = 0;
  ({ home: renderHome, subject: renderSubject, zoo: renderZoo, trophies: renderTrophies, progress: renderProgress, parents: renderParentsGate, settings: renderSettings, onboard: renderOnboard, paint: renderPaint, move: renderMove }[v])();
}
let timers = [];
const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
function clearTimers() { timers.forEach(clearTimeout); timers = []; }

// ---------- Start ----------
function renderOnboard() {
  tabbar(false);
  const step = ctx.step || 1;
  if (step === 1) {
    main().innerHTML = `<div class="wrap onboard"><div class="hero">🦁🐘🦒</div><h1>Willkommen im Lernzoo!</h1>
      <p class="lead">Hier lernst du Mathe, Deutsch, Sachunterricht, Musik und Kunst. Für jede richtige Aufgabe bekommst du Goldmünzen und kannst Tiere für deinen eigenen Zoo sammeln.</p>
      <label class="field-l">Wie heißt du?<input id="nm" maxlength="20" autocomplete="off" placeholder="Dein Name" value="${S.name || ''}"></label>
      <button class="btn big primary" data-a="ob2">Weiter ▶</button></div>`;
    Speech.say('Willkommen im Lernzoo! Wie heißt du? Ein Erwachsener kann deinen Namen eintippen.');
  } else {
    main().innerHTML = `<div class="wrap onboard"><h1>Wer soll dich begleiten?</h1><p class="lead">Dein Tier-Freund hilft dir beim Lernen.</p>
      <div class="buddies">${BUDDIES.map(b => `<button class="buddy-pick ${S.buddy === b.id ? 'on' : ''}" data-a="pickbuddy" data-id="${b.id}"><span>${b.e}</span>${b.n}</button>`).join('')}</div>
      <button class="btn big primary" data-a="obdone">Los geht's! 🚀</button></div>`;
    Speech.say('Wer soll dich begleiten? Tippe auf ein Tier.');
  }
}

// ---------- Startseite ----------
function renderHome() {
  tabbar(true);
  const b = buddy(), g = S.goal.day === today() ? S.goal : { rounds: 0, claimed: false }, goalN = 3;
  const pct = Math.min(1, g.rounds / goalN);
  const lastT = S.last && TOPICS[S.last.t];
  main().innerHTML = `<div class="wrap">
    <div class="top"><div class="hello"><span class="hb">${b.e}</span><div><h1>Hallo${S.name ? ' ' + S.name : ''}!</h1><p class="muted">Was möchtest du heute lernen?</p></div></div>
      <button class="iconbtn" data-a="go" data-v="parents" aria-label="Eltern-Bereich">⚙️</button></div>
    ${header()}
    <div class="goal card"><div class="ring" style="--p:${pct}"><span>${Math.min(g.rounds, goalN)}/${goalN}</span></div>
      <div><b>Tagesziel: ${goalN} Runden</b><p class="muted small">${g.claimed ? 'Geschafft! Du hast heute einen Kristall 💎 bekommen.' : 'Schaffe 3 Runden und bekomme einen Kristall 💎.'}</p></div>
      ${S.streak.n > 1 && S.streak.last >= dayOffset(-1) ? `<span class="flame">🔥 ${S.streak.n}</span>` : ''}</div>
    ${lastT ? `<button class="card cont" data-a="topic" data-id="${lastT.id}"><span class="ci">${lastT.icon}</span><div><small class="muted">Weiter üben</small><b>${lastT.name}</b></div><span class="go">▶</span></button>` : ''}
    <div class="subjects">${SUBJECTS.map(s => {
      const p = subjProgress(s);
      return `<button class="subj" style="--c:${s.color};--cs:${s.soft}" data-a="subject" data-id="${s.id}"><span class="si">${s.icon}</span><b>${s.name}</b><span class="sbar"><i style="width:${Math.round(p * 100)}%"></i></span></button>`;
    }).join('')}</div>
  </div>`;
}
function subjProgress(s) {
  let got = 0, max = 0;
  s.topics.forEach(t => { if (t.special) return; max += 9; got += topicState(t.id).best.reduce((a, b) => a + b, 0); });
  return max ? got / max : 0;
}

// ---------- Fach ----------
function renderSubject() {
  tabbar(true);
  const s = subjOf(ctx.id);
  main().innerHTML = `<div class="wrap" style="--c:${s.color};--cs:${s.soft}">
    <div class="top"><button class="iconbtn" data-a="go" data-v="home" aria-label="Zurück">◀</button><h1 class="stitle"><span>${s.icon}</span> ${s.name}</h1><span></span></div>
    <div class="topics">${s.topics.map(t => {
      const st = topicState(t.id);
      const lv = t.special ? '<span class="muted small">Freies Spiel</span>' : t.levels.map((l, i) => `<span class="lv ${levelUnlocked(t.id, i + 1) ? '' : 'lock'}">${levelUnlocked(t.id, i + 1) ? stars(st.best[i]) : '🔒'}</span>`).join('');
      return `<button class="topic" data-a="topic" data-id="${t.id}"><span class="ti">${t.icon}</span><span class="tn"><b>${t.name}</b><span class="lvs">${lv}</span></span><span class="go">▶</span></button>`;
    }).join('')}</div></div>`;
  Speech.say(s.name + '. Was möchtest du üben?');
}
function openTopic(id) {
  const t = TOPICS[id];
  if (t.special === 'paint') return go('paint');
  if (t.special === 'move') return go('move');
  const st = topicState(id), s = subjOf(t.subject);
  let rec = 1; for (let l = 1; l <= 3; l++) if (levelUnlocked(id, l)) rec = l;
  for (let l = 1; l <= 3; l++) if (levelUnlocked(id, l) && st.best[l - 1] < 3) { rec = l; break; }
  sheet(`<div class="sheet-h" style="--c:${s.color}"><span class="ti big">${t.icon}</span><h2>${t.name}</h2></div>
    <div class="levels">${t.levels.map((l, i) => {
      const un = levelUnlocked(id, i + 1);
      return `<button class="level ${un ? '' : 'lock'} ${rec === i + 1 ? 'rec' : ''}" ${un ? `data-a="start" data-id="${id}" data-l="${i + 1}"` : 'data-a="locked"'}><b>Stufe ${i + 1}</b><span>${l}</span>${un ? stars(st.best[i]) : '<span class="lk">🔒 2 Sterne in Stufe ' + i + '</span>'}</button>`;
    }).join('')}</div>`);
  Speech.say(t.name + '. Wähle eine Stufe.');
}
function sheet(html) {
  closeSheet();
  const d = document.createElement('div'); d.className = 'sheet-bg'; d.id = 'sheet';
  d.innerHTML = `<div class="sheet"><button class="iconbtn close" data-a="closesheet" aria-label="Schließen">✕</button>${html}</div>`;
  d.addEventListener('click', e => { if (e.target === d) closeSheet(); });
  document.body.appendChild(d);
}
function closeSheet() { const s = $('#sheet'); if (s) s.remove(); }

// ---------- Spielrunde ----------
function startRound(id, lvl) {
  closeSheet(); Speech.stop(); clearTimers();
  const t = TOPICS[id];
  R = { t, lvl, i: 0, n: S.settings.roundLen, first: 0, coins: 0, seen: new Set(), task: null, tries: 0, busy: false };
  S.last = { t: id, l: lvl }; save();
  view = 'game'; tabbar(false); nextTask();
}
function nextTask() {
  clearTimers();
  if (R.i >= R.n) return endRound();
  let task, k = 0;
  do { task = R.t.gen(R.lvl); k++; } while (R.seen.has(task.key) && k < 25);
  R.seen.add(task.key); R.task = task; R.tries = 0; R.busy = false; R.err = 0; R.cellTries = 0; input = '';
  renderTask();
}
function taskSpeech(t) {
  let s = t.say || t.q;
  if (t.sayOpts && t.opts) s += ' ' + sayList(t.opts.map(o => o.s).filter(Boolean)) + '?';
  return s;
}
function speakTask(auto) {
  const t = R.task;
  if (auto && !S.settings.autoSpeak) { if (t.sound) later(() => playSound(t.sound), 300); return; }
  Speech.say(taskSpeech(t), () => { if (t.sound && R && R.task === t) later(() => playSound(t.sound), 250); });
}
function renderTask() {
  const t = R.task, s = subjOf(R.t.subject), b = buddy();
  const qText = t.hideQ ? t.say : t.q;
  let body = '';
  if (t.kind === 'choice') body = `<div class="opts ${t.layout || ''} n${t.opts.length}">${t.opts.map((o, i) => `<button class="opt" data-a="ans" data-i="${i}">${o.h}</button>`).join('')}</div>`;
  if (t.kind === 'numpad') body = `<div class="eqline"><span>${t.eq}</span><span class="inp" id="inp"></span></div>${numpad()}`;
  if (t.kind === 'house') body = houseHtml(t) + numpad();
  if (t.kind === 'build') body = `<div class="slots" id="slots">${t.word.split('').map(() => '<span class="slot"></span>').join('')}</div><div class="tiles">${t.tiles.map((c, i) => `<button class="tile" data-a="tile" data-i="${i}">${c}</button>`).join('')}</div>`;
  if (t.kind === 'order') { R.order = shuffle(t.items.map((x, i) => ({ ...x, i }))); R.next = 0; body = `<div class="ordered" id="ordered">${t.items.map(() => '<span class="slot"></span>').join('')}</div><div class="opts order">${R.order.map((o, j) => `<button class="opt" data-a="ord" data-j="${j}">${o.h}</button>`).join('')}</div>`; }
  if (t.kind === 'trace') body = `<div class="trace" id="trace"><canvas id="tg"></canvas><canvas id="td"></canvas></div><div class="row center gap"><button class="btn" data-a="tclear">🧽 Löschen</button><button class="btn primary" data-a="tcheck">✔️ Fertig</button></div>`;
  main().innerHTML = `<div class="game" style="--c:${s.color};--cs:${s.soft}">
    <div class="gtop"><button class="iconbtn" data-a="quit" aria-label="Runde beenden">✕</button>
      <div class="gprog">${Array.from({ length: R.n }, (_, i) => `<i class="${i < R.i ? 'done' : i === R.i ? 'now' : ''}"></i>`).join('')}</div>
      <span class="pill coin">🪙 <b id="rc">${S.coins}</b></span></div>
    <div class="gcard"><div class="qrow"><button class="speak" data-a="speak" aria-label="Vorlesen">🔊</button><div class="q">${qText}</div></div>
      ${t.vis ? `<div class="vis ${t.flash ? 'flash' : ''}" id="vis" ${t.flash ? 'data-a="reflash"' : ''}>${t.vis}${t.flash ? '<div class="cover">🙈<small>Tippe, um nochmal zu schauen</small></div>' : ''}</div>` : ''}
      ${t.sound ? '<button class="btn listen" data-a="replay">▶️ Anhören</button>' : ''}
      ${t.kind === 'build' ? '<button class="btn listen" data-a="sayword">🔊 Wort anhören</button>' : ''}
      <div class="after" id="after"></div></div>
    ${body}
    <div class="buddyline"><span class="be" id="be">${b.e}</span><span class="bubble" id="bubble">Du schaffst das!</span></div>
  </div>`;
  if (t.flash) later(() => { const v = $('#vis'); v && v.classList.add('hidden'); }, 2200);
  if (t.kind === 'trace') setupTrace(t);
  speakTask(true);
}
function bubble(text, mood) {
  const bb = $('#bubble'), be = $('#be'); if (bb) bb.textContent = text;
  if (be) { be.classList.remove('jump', 'shake'); void be.offsetWidth; be.classList.add(mood === 'ok' ? 'jump' : 'shake'); }
}
// Bewertung einer Aufgabe; tries = Fehlversuche
function solved(revealed) {
  R.busy = true; const t = R.task;
  const gain = revealed ? 0 : R.tries === 0 ? 2 : 1;
  if (!revealed && R.tries === 0) R.first++;
  const ts = topicState(R.t.id), ds = dayState();
  ts.total++; ds.t++; ds.sub[R.t.subject] = (ds.sub[R.t.subject] || 0) + 1;
  if (!revealed && R.tries === 0) { ts.right++; ds.r++; }
  if (gain) { addCoins(gain); R.coins += gain; later(sfx.coin, 250); flyCoin(gain); }
  save();
  const rc = $('#rc'); if (rc) rc.textContent = S.coins;
  if (t.after) { const a = $('#after'); if (a) { a.innerHTML = t.after; a.classList.add('show'); } }
  const praise = revealed ? 'Jetzt weißt du es!' : pick(PRAISE);
  bubble(praise, 'ok');
  const sayText = revealed ? (t.afterSay || '') : praise + (t.afterSay ? ' ' + t.afterSay : '');
  let advanced = false;
  const adv = () => { if (advanced || !R || R.task !== t) return; advanced = true; R.i++; nextTask(); };
  const minWait = later(() => { }, 0);
  const startT = Date.now();
  Speech.say(sayText, () => later(adv, Math.max(500, 1300 - (Date.now() - startT))));
  later(adv, 6500);
  const card = document.querySelector('.game'); if (card) card.addEventListener('click', function skip(e) { if (R && R.busy && !e.target.closest('[data-a="quit"]') && Date.now() - startT > 900) { card.removeEventListener('click', skip); adv(); } });
  clearTimeout(minWait);
}
function flyCoin(n) {
  const f = document.createElement('div'); f.className = 'flycoin'; f.textContent = '+' + n + ' 🪙'; document.body.appendChild(f);
  setTimeout(() => f.remove(), 1200);
}
function wrongTry(el, maxTries, revealFn) {
  R.tries++; sfx.wrong();
  if (el) { el.classList.add('wrong'); setTimeout(() => el.classList.remove('wrong'), 500); }
  if (R.tries >= maxTries) { revealFn(); return true; }
  const m = pick(RETRY); bubble(m, 'bad'); Speech.say(m);
  return false;
}
function answer(i, el) {
  if (R.busy) return;
  const t = R.task, o = t.opts[i];
  if (o.v === t.ans) { el.classList.add('right'); sfx.right(); document.querySelectorAll('.opt').forEach(x => x !== el && x.classList.add('dim')); return solved(false); }
  el.classList.add('off'); el.disabled = true;
  const maxTries = t.opts.length <= 2 ? 1 : 2;
  wrongTry(el, maxTries, () => {
    const ci = t.opts.findIndex(x => x.v === t.ans), ce = document.querySelectorAll('.opt')[ci];
    ce && ce.classList.add('right', 'reveal');
    document.querySelectorAll('.opt').forEach(x => x !== ce && x.classList.add('dim'));
    const c = t.opts[ci];
    t.afterSay = 'Schau, das ist richtig' + (c.s ? ': ' + c.s : '') + '. ' + (t.afterSay || '');
    bubble('Schau, das ist richtig!', 'bad');
    solved(true);
  });
}

// Zahlenfeld zur Eingabe
const numpad = () => `<div class="numpad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button class="nk" data-a="nk" data-n="${n}">${n}</button>`).join('')}<button class="nk del" data-a="nk" data-n="del" aria-label="Löschen">⌫</button><button class="nk" data-a="nk" data-n="0">0</button><button class="nk ok" data-a="nk" data-n="ok" aria-label="Prüfen">✔</button></div>`;
let input = '';
function numKey(n) {
  if (R.busy) return; const t = R.task;
  const target = t.kind === 'house' ? document.querySelector('.hc.active') : $('#inp');
  if (!target) return;
  if (n === 'del') input = input.slice(0, -1);
  else if (n === 'ok') return checkNum(target);
  else if (input.length < 2) input += n;
  sfx.tap(); target.textContent = input;
}
function checkNum(target) {
  const t = R.task; if (input === '') return;
  const v = +input;
  if (t.kind === 'numpad') {
    if (v === t.ans) { target.classList.add('ok'); sfx.right(); input = ''; return solved(false); }
    input = '';
    wrongTry(target, 2, () => { target.textContent = t.ans; target.classList.add('ok', 'reveal'); t.afterSay = `Das Ergebnis ist ${t.ans}. ` + (t.afterSay || ''); solved(true); });
    if (!R.busy) target.textContent = '';
    return;
  }
  // Zahlenhaus
  const need = +target.dataset.v;
  if (v === need) {
    target.classList.remove('active'); target.classList.add('ok'); sfx.right(); input = '';
    R.cellTries = 0; const nx = document.querySelector('.hc.blank:not(.ok)');
    if (nx) { nx.classList.add('active'); bubble(pick(PRAISE), 'ok'); if (target.classList.contains('roof')) Speech.say(`Genau, ${need}! Jetzt fülle die Stockwerke.`); }
    else { R.tries = R.err > 2 ? 2 : R.err > 0 ? 1 : 0; t.afterSay = `Das Zahlenhaus von ${t.roof} ist fertig.`; solved(false); }
    return;
  }
  input = ''; target.textContent = ''; R.err++; R.cellTries = (R.cellTries || 0) + 1; sfx.wrong();
  target.classList.add('wrong'); setTimeout(() => target.classList.remove('wrong'), 500);
  if (R.cellTries >= 2) {
    target.textContent = need; target.classList.remove('active'); target.classList.add('ok', 'reveal'); R.cellTries = 0;
    const nx = document.querySelector('.hc.blank:not(.ok)');
    Speech.say(`Hier gehört die ${need} hin.`);
    if (nx) nx.classList.add('active'); else { R.tries = 2; solved(false); }
  } else { const m = target.classList.contains('roof') ? 'Zähle die beiden Zahlen im Stockwerk zusammen.' : `Beide Zahlen zusammen ergeben ${t.roof}.`; bubble(m, 'bad'); Speech.say(m); }
}
function houseHtml(t) {
  let first = true;
  const cell = (v, blank, cls = '') => { const act = blank && first; if (act) first = false; return `<span class="hc ${cls} ${blank ? 'blank' : ''} ${act ? 'active' : ''}" data-v="${v}">${blank ? '' : v}</span>`; };
  const roof = `<div class="hroof">${cell(t.roof, t.roofHidden, 'roof')}</div>`;
  const rows = t.rows.map((r, i) => `<div class="hrow">${cell(r[0], i > 0 || !t.roofHidden ? t.blanks[i] === 0 : false)}${cell(r[1], i > 0 || !t.roofHidden ? t.blanks[i] === 1 : false)}</div>`).join('');
  return `<div class="house"><div class="hroofshape"></div>${roof}<div class="hbody">${rows}</div><div class="hdoor">🐭</div></div>`;
}

// Wörter bauen
function tileTap(i, el) {
  if (R.busy || el.classList.contains('used')) return;
  const t = R.task, slots = document.querySelectorAll('#slots .slot'), pos = [...slots].findIndex(s => !s.textContent);
  if (t.tiles[i] === t.word[pos]) {
    slots[pos].textContent = t.tiles[i]; slots[pos].classList.add('ok'); el.classList.add('used'); sfx.tap();
    if (pos === t.word.length - 1) { sfx.right(); R.tries = R.err > 2 ? 2 : R.err ? 1 : 0; t.afterSay = t.word; solved(false); }
  } else {
    R.err++; sfx.wrong(); el.classList.add('wrong'); setTimeout(() => el.classList.remove('wrong'), 500);
    if (R.err === 2) { const m = `Hör genau hin: ${t.word}. Welcher Buchstabe kommt jetzt?`; bubble('Hör genau hin!', 'bad'); Speech.say(m); }
    if (R.err >= 4) { slots[pos].textContent = t.word[pos]; slots[pos].classList.add('ok', 'reveal'); const ti = t.tiles.findIndex((c, k) => c === t.word[pos] && !document.querySelectorAll('.tile')[k].classList.contains('used')); if (ti >= 0) document.querySelectorAll('.tile')[ti].classList.add('used'); if (pos === t.word.length - 1) { R.tries = 2; solved(false); } }
  }
}
// Reihenfolge
function orderTap(j, el) {
  if (R.busy || el.classList.contains('used')) return;
  const o = R.order[j], t = R.task;
  if (o.i === R.next) {
    const s = document.querySelectorAll('#ordered .slot')[R.next]; s.innerHTML = o.h; s.classList.add('ok'); el.classList.add('used'); sfx.tap(); R.next++;
    if (o.s) Speech.say(o.s);
    if (R.next === t.items.length) { sfx.right(); R.tries = R.err > 2 ? 2 : R.err ? 1 : 0; solved(false); }
  } else {
    R.err++; sfx.wrong(); el.classList.add('wrong'); setTimeout(() => el.classList.remove('wrong'), 500);
    bubble('Was kommt davor?', 'bad');
  }
}

// Nachspuren
let tr = null;
async function setupTrace(t) {
  const box = $('#trace'), size = Math.min(box.clientWidth || 320, 360);
  box.style.height = size + 'px';
  const dpr = window.devicePixelRatio || 1, g = $('#tg'), d = $('#td');
  [g, d].forEach(c => { c.width = size * dpr; c.height = size * dpr; c.style.width = c.style.height = size + 'px'; c.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0); });
  const font = `${Math.round(size * 0.78)}px Andika, sans-serif`;
  try { await document.fonts.load(font, t.ch); } catch (e) { }
  tr = { size, font, strokes: [], cur: null, lw: size * 0.085, ch: t.ch };
  const gc = g.getContext('2d');
  gc.font = font; gc.textAlign = 'center'; gc.textBaseline = 'alphabetic';
  const m = gc.measureText(t.ch), asc = m.actualBoundingBoxAscent || size * 0.55, desc = m.actualBoundingBoxDescent || 0;
  tr.y = size / 2 + (asc - desc) / 2;
  gc.fillStyle = '#ece7f6'; gc.fillText(t.ch, size / 2, tr.y);
  gc.setLineDash([6, 7]); gc.lineWidth = 2; gc.strokeStyle = '#a99cc9'; gc.strokeText(t.ch, size / 2, tr.y);
  gc.setLineDash([]); gc.strokeStyle = '#e0dbe9'; gc.lineWidth = 1;
  [0.18, 0.5, 0.82].forEach(f => { gc.beginPath(); gc.moveTo(8, size * f); gc.lineTo(size - 8, size * f); gc.stroke(); });
  const dc = d.getContext('2d'); dc.lineCap = dc.lineJoin = 'round'; dc.lineWidth = tr.lw; dc.strokeStyle = getComputedStyle(document.querySelector('.game')).getPropertyValue('--c') || '#6c4ee3';
  const pos = e => { const r = d.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  d.onpointerdown = e => { if (R.busy) return; d.setPointerCapture(e.pointerId); tr.cur = [pos(e)]; tr.strokes.push(tr.cur); dc.beginPath(); dc.moveTo(...tr.cur[0]); dc.lineTo(...tr.cur[0]); dc.stroke(); };
  d.onpointermove = e => { if (!tr.cur) return; const p = pos(e); tr.cur.push(p); dc.lineTo(...p); dc.stroke(); dc.beginPath(); dc.moveTo(...p); };
  d.onpointerup = d.onpointercancel = () => { tr.cur = null; };
}
function traceClear() { if (!tr) return; const d = $('#td'); d.getContext('2d').clearRect(0, 0, tr.size, tr.size); tr.strokes = []; }
function traceScore() {
  const n = tr.size, mk = () => { const c = document.createElement('canvas'); c.width = c.height = n; return c.getContext('2d'); };
  const L = mk(), Ld = mk(), U = mk();
  [L, Ld].forEach(c => { c.font = tr.font; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(tr.ch, n / 2, tr.y); });
  Ld.lineWidth = n * 0.11; Ld.lineJoin = 'round'; Ld.strokeText(tr.ch, n / 2, tr.y);
  U.lineCap = U.lineJoin = 'round'; U.lineWidth = tr.lw * 1.15;
  tr.strokes.forEach(s => { U.beginPath(); U.moveTo(...s[0]); s.forEach(p => U.lineTo(...p)); if (s.length === 1) U.lineTo(s[0][0] + 0.1, s[0][1]); U.stroke(); });
  const a = L.getImageData(0, 0, n, n).data, b = Ld.getImageData(0, 0, n, n).data, u = U.getImageData(0, 0, n, n).data;
  let lt = 0, cov = 0, ut = 0, ins = 0;
  for (let i = 3; i < a.length; i += 16) { const la = a[i] > 100, ua = u[i] > 100; if (la) { lt++; if (ua) cov++; } if (ua) { ut++; if (b[i] > 100) ins++; } }
  return { cov: lt ? cov / lt : 0, prec: ut ? ins / ut : 0 };
}
function traceCheck() {
  if (R.busy || !tr) return;
  if (!tr.strokes.length) { Speech.say('Fahre den Buchstaben mit dem Finger nach.'); return; }
  const { cov, prec } = traceScore();
  if (cov >= 0.55 && prec >= 0.62) { sfx.right(); return solved(false); }
  R.tries++; sfx.wrong();
  const m = cov < 0.55 ? 'Fahre die ganze Form nach, bis alles bunt ist.' : 'Bleib noch genauer auf der Linie.';
  if (R.tries >= 3) { bubble('Gut geübt!', 'ok'); R.tries = 2; return solved(false); }
  bubble(m, 'bad'); Speech.say(m); later(traceClear, 700);
}

// Rundenende
function endRound() {
  const n = R.n, f = R.first, t = R.t;
  const st = f >= n - 1 ? 3 : f >= Math.ceil(n * 0.6) ? 2 : 1;
  const ts = topicState(t.id), before = ts.best[R.lvl - 1];
  ts.best[R.lvl - 1] = Math.max(before, st); ts.plays++;
  const unlockedNow = R.lvl < 3 && before < 2 && st >= 2 && !S.settings.unlockAll;
  S.rounds++; const ds = dayState(); ds.rounds++;
  let crystals = 0;
  if (f === n) { S.perfect++; crystals++; }
  // Serie und Tagesziel
  if (S.streak.last !== today()) { S.streak.n = S.streak.last === dayOffset(-1) ? S.streak.n + 1 : 1; S.streak.last = today(); }
  if (S.goal.day !== today()) S.goal = { day: today(), rounds: 0, claimed: false };
  S.goal.rounds++;
  let goalNow = false; if (S.goal.rounds >= 3 && !S.goal.claimed) { S.goal.claimed = true; crystals++; goalNow = true; }
  if (crystals) addCrystals(crystals);
  const newT = checkTrophies();
  save();
  const s = subjOf(t.subject);
  main().innerHTML = `<div class="wrap result" style="--c:${s.color};--cs:${s.soft}">
    <div class="rbuddy">${buddy().e}</div>
    <h1>${st === 3 ? 'Super gemacht!' : st === 2 ? 'Gut gemacht!' : 'Geschafft!'}</h1>
    <div class="bigstars">${[0, 1, 2].map(i => `<i class="${i < st ? 'on' : ''}" style="animation-delay:${0.2 + i * 0.25}s">★</i>`).join('')}</div>
    <p class="lead">${f} von ${n} Aufgaben auf Anhieb richtig.</p>
    <div class="gains"><span class="pill coin big">+${R.coins} 🪙</span>${crystals ? `<span class="pill crys big">+${crystals} 💎</span>` : ''}</div>
    ${f === n ? '<p class="rnote">💎 Alles auf Anhieb richtig: ein Kristall für dich!</p>' : ''}
    ${goalNow ? '<p class="rnote">🎯 Tagesziel geschafft: ein Kristall für dich!</p>' : ''}
    ${unlockedNow ? `<p class="rnote">🔓 Stufe ${R.lvl + 1} ist jetzt frei!</p>` : ''}
    ${newT.map(tr => `<p class="rnote trophy">${tr.i} Neuer Pokal: <b>${tr.n}</b></p>`).join('')}
    <div class="rbtns">
      ${R.lvl < 3 && levelUnlocked(t.id, R.lvl + 1) ? `<button class="btn big primary" data-a="start" data-id="${t.id}" data-l="${R.lvl + 1}">Stufe ${R.lvl + 1} ▶</button>` : ''}
      <button class="btn big ${R.lvl < 3 && levelUnlocked(t.id, R.lvl + 1) ? '' : 'primary'}" data-a="start" data-id="${t.id}" data-l="${R.lvl}">🔁 Nochmal</button>
      <button class="btn big" data-a="subject" data-id="${t.subject}">◀ Andere Themen</button>
      <button class="btn big" data-a="go" data-v="zoo">🦁 Zum Zoo</button>
    </div></div>`;
  sfx.fanfare(); if (st >= 2) confetti();
  Speech.say(`${st === 3 ? 'Super gemacht' : st === 2 ? 'Gut gemacht' : 'Geschafft'}! Du hast ${R.coins} Goldmünzen gesammelt.${crystals ? ' Und ' + (crystals === 1 ? 'einen Kristall' : crystals + ' Kristalle') + '!' : ''}${unlockedNow ? ' Die nächste Stufe ist jetzt frei.' : ''}${newT.length ? ' Du hast einen neuen Pokal!' : ''}`);
  R = null; view = 'result';
}

// ---------- Pokale ----------
const played = sid => subjOf(sid).topics.filter(t => !t.special).every(t => topicState(t.id).plays > 0);
const TROPHIES = [
  { id: 'r1', i: '🥉', n: 'Erste Runde', d: 'Spiele deine erste Runde.', c: () => S.rounds >= 1 },
  { id: 'r10', i: '🥈', n: '10 Runden', d: 'Spiele 10 Runden.', c: () => S.rounds >= 10 },
  { id: 'r50', i: '🥇', n: '50 Runden', d: 'Spiele 50 Runden.', c: () => S.rounds >= 50 },
  { id: 'r100', i: '🏆', n: 'Lern-Champion', d: 'Spiele 100 Runden.', c: () => S.rounds >= 100 },
  { id: 'p1', i: '💯', n: 'Alles richtig', d: 'Eine Runde ganz ohne Fehler.', c: () => S.perfect >= 1 },
  { id: 'p10', i: '🌟', n: 'Fehlerfrei-Profi', d: '10 Runden ohne Fehler.', c: () => S.perfect >= 10 },
  { id: 'c100', i: '🪙', n: 'Münzsammler', d: 'Sammle 100 Goldmünzen.', c: () => S.earned >= 100 },
  { id: 'c500', i: '💰', n: 'Schatzsucher', d: 'Sammle 500 Goldmünzen.', c: () => S.earned >= 500 },
  { id: 'c1000', i: '👑', n: 'Goldkönig', d: 'Sammle 1000 Goldmünzen.', c: () => S.earned >= 1000 },
  { id: 'k5', i: '💎', n: 'Kristall-Jäger', d: 'Sammle 5 Kristalle.', c: () => S.crystalsEarned >= 5 },
  { id: 's3', i: '🔥', n: '3 Tage dabei', d: 'Lerne an 3 Tagen hintereinander.', c: () => S.streak.n >= 3 },
  { id: 's7', i: '☄️', n: 'Eine ganze Woche', d: 'Lerne an 7 Tagen hintereinander.', c: () => S.streak.n >= 7 },
  { id: 'z1', i: '🐣', n: 'Zoo eröffnet', d: 'Kaufe dein erstes Zootier.', c: () => S.zoo.length >= 1 },
  { id: 'z10', i: '🦒', n: 'Zoodirektor', d: 'Habe 10 Tiere im Zoo.', c: () => S.zoo.length >= 10 },
  { id: 'zall', i: '🦄', n: 'Alle Tiere', d: 'Sammle alle Tiere für deinen Zoo.', c: () => S.zoo.length >= ZOO.length },
  { id: 'all', i: '🌈', n: 'Entdecker', d: 'Spiele in jedem Fach mindestens ein Thema.', c: () => SUBJECTS.every(s => s.topics.some(t => topicState(t.id).plays > 0)) },
  { id: 'ma', i: '🔢', n: 'Mathe-Entdecker', d: 'Spiele jedes Mathe-Thema.', c: () => played('mathe') },
  { id: 'de', i: '📖', n: 'Lese-Entdecker', d: 'Spiele jedes Deutsch-Thema.', c: () => played('deutsch') },
  { id: 'hs', i: '🌍', n: 'Sach-Entdecker', d: 'Spiele jedes Thema im Sachunterricht.', c: () => played('hsu') },
  { id: 'mu', i: '🎵', n: 'Musik-Entdecker', d: 'Spiele jedes Musik-Thema.', c: () => played('musik') },
  { id: 'zh', i: '🏠', n: 'Zahlenhaus-Meister', d: '3 Sterne in Zahlenhäuser, Stufe 3.', c: () => topicState('haus').best[2] >= 3 },
  { id: 'pm', i: '🧮', n: 'Rechenkönig', d: '3 Sterne in Plus und Minus, Stufe 3.', c: () => topicState('plus').best[2] >= 3 && topicState('minus').best[2] >= 3 },
  { id: 'ab', i: '🔠', n: 'ABC-Profi', d: '3 Sterne im ABC, Stufe 3.', c: () => topicState('abc').best[2] >= 3 },
  { id: 'le', i: '🦉', n: 'Lese-Eule', d: '3 Sterne in Wörter lesen, Stufe 3.', c: () => topicState('lesen').best[2] >= 3 },
  { id: 'ku', i: '🖼️', n: 'Künstler', d: 'Male und speichere 3 Bilder.', c: () => S.pics >= 3 },
  { id: 'sp', i: '🤸', n: 'Sportskanone', d: 'Mache 5 Bewegungspausen.', c: () => S.moves >= 5 },
];
function checkTrophies() {
  const got = [];
  TROPHIES.forEach(t => { if (!S.trophies[t.id] && t.c()) { S.trophies[t.id] = today(); addCoins(5); got.push(t); } });
  return got;
}
function renderTrophies() {
  tabbar(true);
  const n = Object.keys(S.trophies).length;
  main().innerHTML = `<div class="wrap"><div class="top"><h1>🏆 Deine Pokale</h1></div>${header()}
    <p class="muted">${n} von ${TROPHIES.length} Pokalen gesammelt. Für jeden neuen Pokal gibt es 5 Goldmünzen.</p>
    <div class="trophies">${TROPHIES.map(t => { const has = S.trophies[t.id]; return `<div class="trophy ${has ? 'has' : ''}"><span class="tri">${has ? t.i : '🔒'}</span><b>${t.n}</b><small>${t.d}</small></div>`; }).join('')}</div></div>`;
  Speech.say(`Du hast ${n} Pokale gesammelt.`);
}

// ---------- Zoo ----------
function renderZoo() {
  tabbar(true);
  const own = ZOO.filter(z => S.zoo.includes(z.id));
  const spots = own.map((z, i) => { const x = (i * 37 + 11) % 86 + 2, y = Math.floor(i / 5) * 54 + ((i * 23) % 22) + 18; return `<button class="zanimal" style="left:${x}%;top:${y}px;animation-delay:${(i % 5) * 0.3}s" data-a="zooanimal" data-id="${z.id}">${z.e}</button>`; }).join('');
  const h = Math.max(200, Math.ceil(own.length / 5) * 54 + 90);
  main().innerHTML = `<div class="wrap"><div class="top"><h1>🦁 Mein Zoo</h1></div>${header()}
    <div class="zoo" style="height:${h}px"><div class="zsky">☁️ <span>☀️</span></div><span class="zdeco d1">🌳</span><span class="zdeco d2">🌷</span><span class="zdeco d3">🌲</span><span class="zdeco d4">🪨</span>
      ${own.length ? spots : '<p class="zempty">Dein Zoo ist noch leer.<br>Kaufe dein erstes Tier mit Goldmünzen!</p>'}</div>
    <h2>Tiere kaufen</h2>
    <div class="shop">${ZOO.map(z => {
      const has = S.zoo.includes(z.id), price = z.k ? `${z.k} 💎` : `${z.c} 🪙`, can = z.k ? S.crystals >= z.k : S.coins >= z.c;
      return `<button class="sitem ${has ? 'own' : can ? '' : 'poor'}" data-a="${has ? 'zooanimal' : 'buy'}" data-id="${z.id}"><span class="se">${z.e}</span><b>${z.n}</b><span class="price">${has ? '✓ Im Zoo' : price}</span></button>`;
    }).join('')}</div></div>`;
  Speech.say(own.length ? `In deinem Zoo leben ${own.length} ${own.length === 1 ? 'Tier' : 'Tiere'}.` : 'Dein Zoo ist noch leer. Kaufe ein Tier mit deinen Goldmünzen!');
}
function buy(id) {
  const z = ZOO.find(x => x.id === id), can = z.k ? S.crystals >= z.k : S.coins >= z.c;
  if (!can) {
    const miss = z.k ? z.k - S.crystals : z.c - S.coins;
    Speech.say(`Für ${z.n === 'Einhorn' ? 'das' : ''} ${z.n} brauchst du noch ${miss} ${z.k ? (miss === 1 ? 'Kristall' : 'Kristalle') : 'Goldmünzen'}. Löse weiter Aufgaben!`);
    toast(`Dir fehlen noch ${miss} ${z.k ? '💎' : '🪙'}`); return;
  }
  sheet(`<div class="buy"><span class="se huge">${z.e}</span><h2>${z.n} kaufen?</h2><p class="lead">Das kostet ${z.k ? z.k + ' 💎' : z.c + ' 🪙'}.</p>
    <div class="row center gap"><button class="btn big" data-a="closesheet">Nein</button><button class="btn big primary" data-a="buyok" data-id="${z.id}">Ja, kaufen!</button></div></div>`);
  Speech.say(`Möchtest du ${z.n} kaufen?`);
}
function buyOk(id) {
  const z = ZOO.find(x => x.id === id);
  if (z.k) S.crystals -= z.k; else S.coins -= z.c;
  S.zoo.push(z.id); const nt = checkTrophies(); save(); closeSheet();
  sfx.fanfare(); confetti(); renderZoo();
  Speech.say(`Juhu! ${z.n} wohnt jetzt in deinem Zoo.${nt.length ? ' Und du hast einen neuen Pokal!' : ''}`);
  nt.forEach(t => toast(`${t.i} Neuer Pokal: <b>${t.n}</b>`, 3000));
}

// ---------- Fortschritt ----------
function renderProgress() {
  tabbar(true);
  const allT = Object.values(S.topics), right = allT.reduce((a, t) => a + t.right, 0), total = allT.reduce((a, t) => a + t.total, 0);
  const days = Array.from({ length: 7 }, (_, i) => dayOffset(i - 6));
  const vals = days.map(d => (S.days[d] || {}).t || 0), max = Math.max(10, ...vals);
  const wd = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
  const chart = `<div class="chart">${days.map((d, i) => { const v = vals[i], r = (S.days[d] || {}).r || 0; return `<div class="bar"><span class="bv">${v || ''}</span><div class="bcol"><i class="all" style="height:${v / max * 100}%"></i><i class="ok" style="height:${r / max * 100}%"></i></div><span class="bl ${i === 6 ? 'now' : ''}">${wd[new Date(d + 'T12:00').getDay()]}</span></div>`; }).join('')}</div>`;
  const weak = Object.entries(S.topics).filter(([id, t]) => TOPICS[id] && t.total >= 6 && t.right / t.total < 0.7).map(([id]) => TOPICS[id]);
  main().innerHTML = `<div class="wrap"><div class="top"><h1>📊 Dein Fortschritt</h1></div>
    <div class="stats"><div class="stat"><b>${S.rounds}</b><span>Runden</span></div><div class="stat"><b>${right}</b><span>auf Anhieb richtig</span></div>
      <div class="stat"><b>${total ? Math.round(right / total * 100) : 0}%</b><span>Trefferquote</span></div><div class="stat"><b>🔥 ${S.streak.last >= dayOffset(-1) ? S.streak.n : 0}</b><span>Tage in Folge</span></div></div>
    <div class="card"><h3>Gelöste Aufgaben in den letzten 7 Tagen</h3>${chart}<p class="legend"><span class="lg all"></span> gelöst <span class="lg ok"></span> auf Anhieb richtig</p></div>
    ${weak.length ? `<div class="card tip"><h3>💪 Hier lohnt sich Üben</h3><div class="chips">${weak.map(t => `<button class="chip" data-a="topic" data-id="${t.id}">${t.icon} ${t.name}</button>`).join('')}</div></div>` : ''}
    ${SUBJECTS.map(s => {
      const p = subjProgress(s), gotStars = s.topics.reduce((a, t) => a + (t.special ? 0 : topicState(t.id).best.reduce((x, y) => x + y, 0)), 0), maxStars = s.topics.filter(t => !t.special).length * 9;
      return `<details class="card subjp" style="--c:${s.color};--cs:${s.soft}"><summary><span class="si">${s.icon}</span><span class="sn"><b>${s.name}</b><span class="sbar"><i style="width:${Math.round(p * 100)}%"></i></span></span><span class="sv">${maxStars ? `★ ${gotStars}/${maxStars}` : ''}</span></summary>
        <div class="tlist">${s.topics.map(t => {
          const st = topicState(t.id);
          if (t.special) return `<div class="trow"><span>${t.icon} ${t.name}</span><span class="muted small">${t.special === 'paint' ? S.pics + ' Bilder' : S.moves + '-mal'}</span></div>`;
          return `<div class="trow"><span>${t.icon} ${t.name}</span><span class="tl">${st.best.map(stars).join('')}</span><span class="muted small acc">${st.total ? Math.round(st.right / st.total * 100) + ' %' : '–'}</span></div>`;
        }).join('')}</div></details>`;
    }).join('')}
  </div>`;
}

// ---------- Malatelier ----------
let paint = null;
function renderPaint() {
  tabbar(false);
  const cols = ['#222222', '#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5', '#8e24aa', '#f48fb1', '#8d5524', '#ffffff'];
  const stamps = ['🐶', '🐱', '🐰', '🦊', '🐻', '🦁', '🐸', '🐟', '🦋', '🌸', '🌳', '☀️', '⭐', '❤️', '🏠', '🚗'];
  const pics = loadPics();
  main().innerHTML = `<div class="wrap paint"><div class="top"><button class="iconbtn" data-a="subject" data-id="kunst" aria-label="Zurück">◀</button><h1>🖌️ Malatelier</h1><span></span></div>
    <div class="pbox"><canvas id="pc"></canvas></div>
    <div class="ptools">${cols.map((c, i) => `<button class="pcol ${i === 1 ? 'on' : ''}" style="background:${c}" data-a="pcol" data-c="${c}" aria-label="Farbe"></button>`).join('')}</div>
    <div class="ptools">${[6, 14, 28].map((w, i) => `<button class="psize ${i === 1 ? 'on' : ''}" data-a="psize" data-w="${w}" aria-label="Pinsel"><i style="width:${w}px;height:${w}px"></i></button>`).join('')}
      <button class="ptool" data-a="perase">🧽</button><button class="ptool" data-a="pundo">↩️</button><button class="ptool" data-a="pclear">🗑️</button></div>
    <div class="ptools stamps">${stamps.map(s => `<button class="pstamp" data-a="pstamp" data-s="${s}">${s}</button>`).join('')}</div>
    <button class="btn big primary" data-a="psave">💾 Bild speichern</button>
    ${pics.length ? `<h2>Deine Bilder</h2><div class="gallery">${pics.map((p, i) => `<div class="gpic"><img src="${p}" alt="Bild ${i + 1}"><button class="iconbtn sm" data-a="pdel" data-i="${i}" aria-label="Löschen">✕</button></div>`).join('')}</div>` : ''}
  </div>`;
  const c = $('#pc'), w = Math.min($('.pbox').clientWidth, 720), h = Math.round(w * 0.72), dpr = window.devicePixelRatio || 1;
  c.width = w * dpr; c.height = h * dpr; c.style.width = w + 'px'; c.style.height = h + 'px';
  const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
  paint = { c, g, w, h, color: cols[1], size: 14, stamp: null, hist: [], drawing: false };
  const pos = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const snap = () => { try { paint.hist.push(g.getImageData(0, 0, c.width, c.height)); if (paint.hist.length > 15) paint.hist.shift(); } catch (e) { } };
  c.onpointerdown = e => {
    c.setPointerCapture(e.pointerId); snap(); const [x, y] = pos(e);
    if (paint.stamp) { g.font = `${paint.size * 3 + 20}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(paint.stamp, x, y); sfx.tap(); return; }
    paint.drawing = true; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = paint.color; g.lineWidth = paint.size; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 0.1, y); g.stroke();
  };
  c.onpointermove = e => { if (!paint.drawing) return; const [x, y] = pos(e); g.lineTo(x, y); g.stroke(); };
  c.onpointerup = c.onpointercancel = () => { paint.drawing = false; };
  Speech.say('Male ein Bild! Du kannst Farben und Tier-Stempel auswählen.');
}
function setOn(sel, el) { document.querySelectorAll(sel).forEach(x => x.classList.remove('on')); el && el.classList.add('on'); }
function paintSave() {
  const small = document.createElement('canvas'); small.width = 360; small.height = Math.round(360 * paint.h / paint.w);
  const sg = small.getContext('2d'); sg.drawImage(paint.c, 0, 0, small.width, small.height);
  const pics = loadPics(); pics.unshift(small.toDataURL('image/jpeg', 0.7)); while (pics.length > 12) pics.pop();
  if (!savePics(pics)) { toast('Der Speicher ist voll. Lösche ein altes Bild.'); return; }
  S.pics++; const ds = dayState(); ds.pics = (ds.pics || 0) + 1;
  let msg = 'Dein Bild ist gespeichert!';
  if (ds.pics <= 3) { addCoins(3); msg += ' Du bekommst 3 Goldmünzen.'; sfx.coin(); }
  const nt = checkTrophies(); save(); sfx.fanfare(); toast('🖼️ ' + msg); nt.forEach(t => toast(`${t.i} Neuer Pokal: <b>${t.n}</b>`, 3000));
  Speech.say(msg); renderPaint();
}

// ---------- Bewegungspause ----------
let mv = null;
function renderMove() {
  tabbar(false);
  if (!ctx.step) { mv = { list: sample(MOVES, 5), i: 0, coins: 0 }; ctx.step = 1; }
  if (mv.i >= mv.list.length) {
    S.moves++; const nt = checkTrophies(); save(); sfx.fanfare(); confetti();
    main().innerHTML = `<div class="wrap result"><div class="rbuddy">🤸</div><h1>Super bewegt!</h1><p class="lead">Jetzt kann dein Kopf wieder gut lernen.</p>
      <div class="gains"><span class="pill coin big">+${mv.coins} 🪙</span></div>${nt.map(t => `<p class="rnote trophy">${t.i} Neuer Pokal: <b>${t.n}</b></p>`).join('')}
      <div class="rbtns"><button class="btn big primary" data-a="go" data-v="home">📚 Weiter lernen</button><button class="btn big" data-a="moveagain">🔁 Nochmal</button></div></div>`;
    Speech.say('Super bewegt! Jetzt kann dein Kopf wieder gut lernen.'); return;
  }
  const [e, txt] = mv.list[mv.i], secs = 15;
  main().innerHTML = `<div class="wrap move"><div class="top"><button class="iconbtn" data-a="subject" data-id="sport" aria-label="Zurück">✕</button><span class="muted">Übung ${mv.i + 1} von ${mv.list.length}</span><span class="pill coin">🪙 ${S.coins}</span></div>
    <div class="mvpic">${e}</div><h1 class="center">${txt}</h1>
    <div class="timer" id="timer" style="--p:0"><span id="tsec">${secs}</span></div>
    <button class="btn big primary" id="mvdone" data-a="movedone" disabled>Geschafft! ✔</button></div>`;
  Speech.say(txt);
  let left = secs;
  const tick = () => { left--; const t = $('#timer'); if (!t) return; t.style.setProperty('--p', (secs - left) / secs); $('#tsec').textContent = Math.max(0, left); if (left <= 0) { $('#mvdone').disabled = false; sfx.right(); } else later(tick, 1000); };
  later(tick, 1000);
  later(() => { const b = $('#mvdone'); if (b) b.disabled = false; }, 5000);
}

// ---------- Eltern ----------
function renderParentsGate() {
  tabbar(false);
  const a = rnd(6, 9), b = rnd(6, 9); ctx.gate = a * b;
  main().innerHTML = `<div class="wrap"><div class="top"><button class="iconbtn" data-a="go" data-v="home" aria-label="Zurück">◀</button><h1>Für Erwachsene</h1><span></span></div>
    <div class="card center"><p class="lead">Bitte löse die Aufgabe, um die Einstellungen zu öffnen.</p><p class="gateq">${a} × ${b} = ?</p>
    <input id="gate" inputmode="numeric" class="gatein" autocomplete="off"><br><button class="btn big primary" data-a="gateok">Öffnen</button></div></div>`;
}
function renderSettings() {
  tabbar(false);
  const st = S.settings;
  main().innerHTML = `<div class="wrap"><div class="top"><button class="iconbtn" data-a="go" data-v="home" aria-label="Zurück">◀</button><h1>Einstellungen</h1><span></span></div>
    <div class="card stack">
      <label class="field-l">Name des Kindes<input id="sname" maxlength="20" value="${S.name || ''}"></label>
      <div><b>Begleiter</b><div class="buddies sm">${BUDDIES.map(b => `<button class="buddy-pick ${S.buddy === b.id ? 'on' : ''}" data-a="setbuddy" data-id="${b.id}"><span>${b.e}</span>${b.n}</button>`).join('')}</div></div>
      <label class="sw"><input type="checkbox" id="sauto" ${st.autoSpeak ? 'checked' : ''}> Aufgaben automatisch vorlesen</label>
      <label class="sw"><input type="checkbox" id="ssound" ${st.sound ? 'checked' : ''}> Töne und Effekte</label>
      <label class="field-l">Sprechtempo<input type="range" id="srate" min="0.7" max="1.2" step="0.05" value="${st.rate}"></label>
      <button class="btn" data-a="testvoice">🔊 Stimme testen</button>
      <label class="field-l">Aufgaben pro Runde<select id="slen">${[5, 8, 10, 12].map(n => `<option ${st.roundLen === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      <label class="sw"><input type="checkbox" id="sunlock" ${st.unlockAll ? 'checked' : ''}> Alle Stufen freischalten</label>
      <button class="btn primary" data-a="savesettings">Speichern</button>
    </div>
    <div class="card stack"><h3>Daten</h3><p class="small muted">Alle Daten bleiben nur auf diesem Gerät im Browser gespeichert. Es gibt kein Konto und keinen Server.</p>
      <button class="btn" data-a="export">⬇️ Sicherung herunterladen</button>
      <label class="btn filebtn">⬆️ Sicherung laden<input type="file" id="imp" accept=".json,application/json" hidden></label>
      <button class="btn danger" data-a="reset">🗑️ Alles zurücksetzen</button></div>
    <div class="card"><h3>Über den Lernzoo</h3><p class="small">Die Inhalte orientieren sich am LehrplanPLUS Grundschule Bayern für die Jahrgangsstufen 1/2, mit Schwerpunkt auf der 1. Klasse: Zahlen bis 20, Zahlzerlegung im Zahlenhaus, Plus und Minus, Formen, Lagebeziehungen, Muster und Geld; Anlaute, Buchstaben, Silben, Reime und erstes Lesen; Verkehr, Körper, Ernährung, Tiere, Pflanzen, Jahreszeiten, Zeit, Umwelt und Miteinander; dazu Musik, Kunst und Bewegung.</p>
      <p class="small muted">Tipp: Über „Teilen → Zum Home-Bildschirm“ (Safari) oder „App installieren“ (Chrome) wird der Lernzoo zur App, die auch offline funktioniert.</p></div></div>`;
}

// ---------- Ereignisse ----------
const actions = {
  go: d => go(d.v),
  subject: d => go('subject', { id: d.id }),
  topic: d => openTopic(d.id),
  start: d => startRound(d.id, +d.l),
  locked: () => { Speech.say('Diese Stufe ist noch zu. Hol dir zuerst zwei Sterne in der Stufe davor.'); toast('🔒 Erst 2 Sterne in der Stufe davor'); },
  closesheet: () => closeSheet(),
  ans: (d, el) => answer(+d.i, el),
  speak: () => speakTask(false),
  replay: () => playSound(R.task.sound),
  sayword: () => Speech.say(R.task.word),
  reflash: (d, el) => { if (!el.classList.contains('hidden')) return; el.classList.remove('hidden'); later(() => el.classList.add('hidden'), 1500); },
  nk: d => numKey(d.n),
  tile: (d, el) => tileTap(+d.i, el),
  ord: (d, el) => orderTap(+d.j, el),
  tclear: () => traceClear(),
  tcheck: () => traceCheck(),
  quit: () => { if (confirmQuit()) { const sid = R.t.subject; R = null; go('subject', { id: sid }); } },
  ob2: () => { S.name = ($('#nm').value || '').trim(); save(); ctx.step = 2; renderOnboard(); },
  pickbuddy: (d, el) => { S.buddy = d.id; save(); setOn('.buddy-pick', el); const b = buddy(); Speech.say(`Hallo, ich bin ${b.n}!`); },
  obdone: () => { S.onboarded = true; save(); go('home'); },
  buy: d => buy(d.id),
  buyok: d => buyOk(d.id),
  zooanimal: (d, el) => { const z = ZOO.find(x => x.id === d.id); el.classList.remove('jump'); void el.offsetWidth; el.classList.add('jump'); sfx.tap(); Speech.say(z.n); },
  pcol: (d, el) => { paint.color = d.c; paint.stamp = null; setOn('.pcol', el); setOn('.pstamp', null); },
  psize: (d, el) => { paint.size = +d.w; setOn('.psize', el); },
  perase: () => { paint.color = '#ffffff'; paint.stamp = null; setOn('.pcol', null); setOn('.pstamp', null); },
  pstamp: (d, el) => { paint.stamp = d.s; setOn('.pstamp', el); },
  pundo: () => { const h = paint.hist.pop(); if (h) paint.g.putImageData(h, 0, 0); },
  pclear: () => { paint.hist.push(paint.g.getImageData(0, 0, paint.c.width, paint.c.height)); paint.g.fillStyle = '#fff'; paint.g.fillRect(0, 0, paint.w, paint.h); },
  psave: () => paintSave(),
  pdel: d => { const p = loadPics(); p.splice(+d.i, 1); savePics(p); renderPaint(); },
  movedone: () => { addCoins(1); mv.coins++; sfx.coin(); save(); mv.i++; renderMove(); },
  moveagain: () => { ctx.step = 0; renderMove(); },
  gateok: () => { if (+$('#gate').value === ctx.gate) go('settings'); else { toast('Leider falsch.'); renderParentsGate(); } },
  setbuddy: (d, el) => { S.buddy = d.id; setOn('.buddy-pick', el); save(); },
  testvoice: () => { S.settings.rate = +$('#srate').value; Speech.say('Hallo! So klinge ich im Lernzoo.'); },
  savesettings: () => {
    S.name = $('#sname').value.trim(); Object.assign(S.settings, { autoSpeak: $('#sauto').checked, sound: $('#ssound').checked, rate: +$('#srate').value, roundLen: +$('#slen').value, unlockAll: $('#sunlock').checked });
    save(); toast('✔️ Gespeichert'); go('home');
  },
  export: () => {
    const blob = new Blob([JSON.stringify({ app: 'lernzoo', data: S, pics: loadPics() })], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `lernzoo-sicherung-${today()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  },
  reset: () => { if (confirm('Wirklich alle Münzen, Tiere, Pokale und den Fortschritt löschen?')) { localStorage.removeItem(KEY); localStorage.removeItem(PICS); load(); go('onboard'); } },
};
function confirmQuit() {
  if (R.i === 0) return true;
  return confirm('Runde wirklich beenden? Deine Münzen behältst du.');
}
document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]'); if (!el || el.disabled) return;
  ac(); const f = actions[el.dataset.a]; if (f) f(el.dataset, el);
});
document.addEventListener('change', e => {
  if (e.target.id !== 'imp') return;
  const f = e.target.files[0]; if (!f) return;
  const rd = new FileReader();
  rd.onload = () => { try { const j = JSON.parse(rd.result); if (j.app !== 'lernzoo') throw 0; S = Object.assign(fresh(), j.data); save(); if (j.pics) savePics(j.pics); toast('✔️ Sicherung geladen'); go('home'); } catch (err) { toast('Diese Datei ist keine Lernzoo-Sicherung.'); } };
  rd.readAsText(f);
});

load();
if (!S.onboarded) go('onboard'); else go('home');
