/* Glow – osobný wellness denník.
   Vanilla JS, žiadne závislosti. Dáta zostávajú len v prehliadači. */
(() => {
'use strict';

const D = window.GLOW_DATA || {};
const NS = 'glow.v1';
const DB_NAME = 'glow-photos';

/* ============================================================
   Pomocné funkcie
   ============================================================ */
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const pad2 = n => String(n).padStart(2, '0');
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const uid = () => Math.random().toString(36).slice(2, 8) + Math.random().toString(36).slice(2, 6);
const num = v => { const n = parseFloat(String(v == null ? '' : v).replace(',', '.')); return Number.isFinite(n) ? n : null; };
const isNum = v => typeof v === 'number' && Number.isFinite(v);
const fmt1 = n => (Math.round(n * 10) / 10).toLocaleString('sk-SK', { minimumFractionDigits: 0, maximumFractionDigits: 1 });
const fmtInt = n => Math.round(n).toLocaleString('sk-SK');
const fmtL = ml => (Math.round(ml / 10) / 100).toLocaleString('sk-SK', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
const skPlural = (n, one, few, many) => n === 1 ? one : (n >= 2 && n <= 4 ? few : many);
const numAttr = v => (v == null || !Number.isFinite(Number(v))) ? '' : String(Number(v));

const WEEKDAYS = ['Nedeľa', 'Pondelok', 'Utorok', 'Streda', 'Štvrtok', 'Piatok', 'Sobota'];
const WEEKDAYS_SHORT = ['Ne', 'Po', 'Ut', 'St', 'Št', 'Pi', 'So'];
const MONTHS_GEN = ['januára', 'februára', 'marca', 'apríla', 'mája', 'júna', 'júla', 'augusta', 'septembra', 'októbra', 'novembra', 'decembra'];

function keyOf(d) { return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; }
function parseKey(k) { const [y, m, d] = String(k).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1, 12); }
function todayKey() { return keyOf(new Date()); }
function addDaysKey(k, n) { const d = parseKey(k); d.setDate(d.getDate() + n); return keyOf(d); }
function weekStartKey(k) { const d = parseKey(k); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return keyOf(d); }
function weekKeys(k) { const s = weekStartKey(k); return Array.from({ length: 7 }, (_, i) => addDaysKey(s, i)); }
function weekdayOf(k) { return parseKey(k).getDay(); }
function diffDays(a, b) { return Math.round((parseKey(b) - parseKey(a)) / 86400000); }
function fmtDateLong(k) { const d = parseKey(k); return `${WEEKDAYS[d.getDay()]} ${d.getDate()}. ${MONTHS_GEN[d.getMonth()]} ${d.getFullYear()}`; }
function fmtDateNum(k) { const d = parseKey(k); return `${d.getDate()}. ${d.getMonth() + 1}. ${d.getFullYear()}`; }
function fmtDayMonth(k) { const d = parseKey(k); return `${d.getDate()}. ${d.getMonth() + 1}.`; }
function isDayKey(s) { return /^\d{4}-\d{2}-\d{2}$/.test(String(s || '')); }

function icon(name, cls = '') { return `<svg class="ic ${cls}" aria-hidden="true" focusable="false"><use href="#i-${name}"></use></svg>`; }
function debounce(fn, ms) { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; }

const MOODS = [
  { v: 1, e: '😮‍💨', l: 'Vyčerpaná' },
  { v: 2, e: '🥺', l: 'Unavená' },
  { v: 3, e: '🙂', l: 'Tak akurát' },
  { v: 4, e: '😊', l: 'Dobrá' },
  { v: 5, e: '✨', l: 'Žiarivá' }
];

const MEASURES = [
  { id: 'waist', label: 'Pás' },
  { id: 'hips', label: 'Boky' },
  { id: 'thigh', label: 'Stehno' },
  { id: 'arm', label: 'Paža' },
  { id: 'chest', label: 'Hrudník' }
];

const BENCH = [
  { id: 'plank', name: 'Plank – výdrž', unit: 's', step: 1, ph: 'napr. 45', tip: 'Vydrž v planku (na kolenách alebo na špičkách) – koľko sekúnd zvládneš?' },
  { id: 'pushups', name: 'Kľuky na kolenách', unit: 'opakovaní', step: 1, ph: 'napr. 8', tip: 'Maximálny počet čistých kľukov na kolenách.' },
  { id: 'wallsit', name: 'Sed pri stene', unit: 's', step: 1, ph: 'napr. 40', tip: 'Chrbtom o stenu, kolená v pravom uhle – koľko sekúnd vydržíš?' },
  { id: 'walk', name: '12-min chôdza', unit: 'km', step: 0.01, ph: 'napr. 1,15', tip: 'Za 12 minút svižnej chôdze prejdi čo najväčšiu vzdialenosť (v km).' }
];

/* ============================================================
   Stav a ukladanie
   ============================================================ */
function defaultHabits(start) {
  return [
    { id: 'pohyb', name: 'Pohyb 30 min', emoji: '🤸🏼‍♀️', target: 4, created: start },
    { id: 'voda', name: 'Voda 2 l', emoji: '💧', target: 5, created: start },
    { id: 'bielkoviny', name: 'Bielkoviny 90+ g', emoji: '🥚', target: 5, created: start },
    { id: 'spanok', name: 'Spánok 7+ h', emoji: '🌙', target: 5, created: start },
    { id: 'seba', name: '10 min pre seba', emoji: '🌸', target: 3, created: start }
  ];
}

function defaults() {
  const start = '2027-01-01';
  const visionSeed = (D.vision && D.vision.goals ? D.vision : { goals: [], rules: [] });
  return {
    v: 1,
    profile: {
      name: '', age: 33, height: 156, startWeight: 54.5, goalWeight: 49.5, startDate: start,
      kcalGoal: 1450, proteinGoal: 95, waterGoal: 2000, stepsGoal: 7000, sleepGoal: 7.5, trackWeight: true
    },
    plan: { gymDays: (D.defaultGymDays || [1, 4]).slice() },
    days: {},
    weights: [],
    measures: [],
    photos: [],
    compare: { before: null, after: null },
    vphoto: [],
    benchmarks: { plank: [], pushups: [], wallsit: [], walk: [] },
    wins: [],
    habits: defaultHabits(start),
    rewards: [
      { id: 'r2', weeks: 2, text: 'Káva alebo matcha s kamarátkou bez pocitu viny', claimed: false },
      { id: 'r4', weeks: 4, text: 'Nové ponožky na pilates (alebo iná drobnosť, ktorá ťa poteší)', claimed: false },
      { id: 'r8', weeks: 8, text: 'Masáž alebo sauna', claimed: false },
      { id: 'r12', weeks: 12, text: 'Nové legíny alebo športová podprsenka', claimed: false },
      { id: 'r16', weeks: 16, text: 'Výlet, kniha alebo kurz', claimed: false },
      { id: 'r24', weeks: 24, text: 'Nové tenisky alebo wellness víkend', claimed: false }
    ],
    vision: {
      goals: visionSeed.goals.map(g => Object.assign({ id: uid() }, g)),
      rules: visionSeed.rules.slice(),
      letter: ''
    },
    shopping: { checked: {}, custom: [] },
    achieved: {},
    settings: { lastBackup: null },
    flags: { welcomed: false }
  };
}

function normalize(raw) {
  const def = defaults();
  const src = (raw && typeof raw === 'object') ? raw : {};
  const P = Object.assign({}, def, src);

  P.profile = Object.assign({}, def.profile, src.profile || {});
  ['age', 'height', 'startWeight', 'goalWeight', 'kcalGoal', 'proteinGoal', 'waterGoal', 'stepsGoal', 'sleepGoal'].forEach(f => {
    const n = num(P.profile[f]);
    P.profile[f] = n == null ? def.profile[f] : n;
  });
  P.profile.name = String(P.profile.name || '');
  P.profile.startDate = isDayKey(P.profile.startDate) ? P.profile.startDate : def.profile.startDate;
  P.profile.trackWeight = P.profile.trackWeight !== false;

  P.plan = Object.assign({}, def.plan, src.plan || {});
  P.plan.gymDays = Array.isArray(P.plan.gymDays) && P.plan.gymDays.length ? P.plan.gymDays.map(Number).filter(n => n >= 0 && n <= 6) : def.plan.gymDays.slice();

  P.days = (src.days && typeof src.days === 'object') ? src.days : {};
  Object.values(P.days).forEach(d => { if (d && typeof d === 'object') { if (!d.habits || typeof d.habits !== 'object') d.habits = {}; if (!Array.isArray(d.done)) d.done = []; } });

  P.weights = (Array.isArray(src.weights) ? src.weights : []).filter(w => w && isDayKey(w.d) && isNum(num(w.kg))).map(w => ({ id: w.id || uid(), d: w.d, kg: num(w.kg), t: Number.isFinite(w.t) ? w.t : 0 }));

  P.measures = (Array.isArray(src.measures) ? src.measures : []).filter(e => e && isDayKey(e.d)).map(e => {
    const o = { id: e.id || uid(), d: e.d, t: Number.isFinite(e.t) ? e.t : 0 };
    MEASURES.forEach(m => { const v = num(e[m.id]); if (v != null) o[m.id] = v; });
    return o;
  });

  P.photos = (Array.isArray(src.photos) ? src.photos : []).filter(p => p && p.id).map(p => ({ id: p.id, d: isDayKey(p.d) ? p.d : todayKey(), caption: String(p.caption || '') }));
  P.vphoto = (Array.isArray(src.vphoto) ? src.vphoto : []).filter(p => p && p.id).map(p => ({ id: p.id, d: isDayKey(p.d) ? p.d : todayKey(), caption: String(p.caption || '') }));
  P.compare = Object.assign({ before: null, after: null }, src.compare || {});
  if (!P.photos.some(p => p.id === P.compare.before)) P.compare.before = null;
  if (!P.photos.some(p => p.id === P.compare.after)) P.compare.after = null;

  P.benchmarks = { plank: [], pushups: [], wallsit: [], walk: [] };
  BENCH.forEach(b => {
    const arr = src.benchmarks && Array.isArray(src.benchmarks[b.id]) ? src.benchmarks[b.id] : [];
    P.benchmarks[b.id] = arr.filter(e => e && isDayKey(e.d) && isNum(num(e.v))).map(e => ({ id: e.id || uid(), d: e.d, v: num(e.v), t: Number.isFinite(e.t) ? e.t : 0 }));
  });

  P.wins = (Array.isArray(src.wins) ? src.wins : []).filter(w => w && w.text).map(w => ({ id: w.id || uid(), text: String(w.text), d: isDayKey(w.d) ? w.d : todayKey() }));

  P.habits = Array.isArray(src.habits) ? src.habits.filter(h => h && h.id && h.name).map(h => {
    const target = clamp(Math.round(num(h.target) || 3), 1, 7);
    return { id: String(h.id), name: String(h.name), emoji: String(h.emoji || '🌸').slice(0, 4), target, created: isDayKey(h.created) ? h.created : P.profile.startDate };
  }) : def.habits;

  P.rewards = Array.isArray(src.rewards) ? src.rewards.filter(r => r && r.text).map(r => ({ id: r.id || uid(), weeks: clamp(Math.round(num(r.weeks) || 2), 1, 200), text: String(r.text), claimed: !!r.claimed })) : def.rewards;

  P.vision = Object.assign({}, def.vision, src.vision || {});
  if (!Array.isArray(P.vision.goals)) P.vision.goals = def.vision.goals;
  P.vision.goals = P.vision.goals.filter(g => g && g.title).map(g => ({ id: g.id || uid(), title: String(g.title), why: String(g.why || ''), date: isDayKey(g.date) ? g.date : '' }));
  if (!Array.isArray(P.vision.rules)) P.vision.rules = def.vision.rules;
  P.vision.rules = P.vision.rules.map(String).filter(Boolean).slice(0, 12);
  P.vision.letter = typeof P.vision.letter === 'string' ? P.vision.letter : '';

  P.shopping = Object.assign({ checked: {}, custom: [] }, src.shopping || {});
  if (!P.shopping.checked || typeof P.shopping.checked !== 'object') P.shopping.checked = {};
  P.shopping.custom = (Array.isArray(P.shopping.custom) ? P.shopping.custom : []).filter(i => i && i.id && i.name).map(i => ({ id: i.id, cat: (D.shoppingCats || []).some(c => c.id === i.cat) ? i.cat : 'ostatne', name: String(i.name) }));

  P.achieved = Object.assign({}, src.achieved || {});
  P.settings = Object.assign({}, def.settings, src.settings || {});
  if (P.settings.lastBackup && !isDayKey(P.settings.lastBackup)) P.settings.lastBackup = null;
  P.flags = Object.assign({}, def.flags, src.flags || {});
  return P;
}

let P = (() => { try { return normalize(JSON.parse(localStorage.getItem(NS) || 'null')); } catch (e) { return normalize(null); } })();

function save() {
  try { localStorage.setItem(NS, JSON.stringify(P)); }
  catch (e) { toast('Dáta sa nepodarilo uložiť – pamäť prehliadača je plná.'); }
}

function day(k, create = false) {
  let d = P.days[k];
  if (!d && create) { d = { water: 0, steps: null, sleepH: null, mood: null, habits: {}, kcal: null, protein: null, done: [] }; P.days[k] = d; }
  if (d) { if (!d.habits) d.habits = {}; if (!Array.isArray(d.done)) d.done = []; }
  return d;
}

/* ============================================================
   Odvodené výpočty
   ============================================================ */
function ordDay(d) { return (Number(d) + 6) % 7; } /* Po=0 … Ne=6 */

function schedule() {
  const gym = Array.from(new Set((P.plan.gymDays || [1, 4]).map(Number))).sort((a, b) => ordDay(a) - ordDay(b));
  const map = {};
  if (gym[0] != null) map[gym[0]] = 'silaA';
  if (gym[1] != null) map[gym[1]] = 'silaB';
  const others = [1, 2, 3, 4, 5, 6, 0].filter(d => !gym.includes(d));
  (D.scheduleSlots || ['walk', 'pilates', 'stretch', 'walkLong', 'rest']).forEach((wid, i) => { if (others[i] != null) map[others[i]] = wid; });
  return map;
}

const PLAN_SHORT = { silaA: 'Sila A', silaB: 'Sila B', pilates: 'Pilates', walk: 'Pás', walkLong: 'Chôdza', stretch: 'Strečing', rest: 'Oddych' };
function planShort(wid) {
  if (PLAN_SHORT[wid]) return PLAN_SHORT[wid];
  const w = D.planWorkouts && D.planWorkouts[wid];
  return w ? w.name.split('–')[0].trim() : '';
}

function habitsHas(id) { return (P.habits || []).some(h => h.id === id); }

function habitDone(hid, k) { const d = P.days[k]; return !!(d && d.habits && d.habits[hid]); }
function habitWeekCount(hid, wk) { return wk.reduce((n, k) => n + (habitDone(hid, k) ? 1 : 0), 0); }

function firstCountedWeek(h) {
  const created = h.created || P.profile.startDate || '2027-01-01';
  const ws = weekStartKey(created);
  return ordDay(parseKey(created).getDay()) === 0 ? ws : addDaysKey(ws, 7);
}
function habitWeekMet(h, ws) { return habitWeekCount(h.id, weekKeys(ws)) >= h.target; }

function habitStats(h) {
  const curStart = weekStartKey(todayKey());
  const first = firstCountedWeek(h);
  if (curStart < first) return { streak: 0, best: 0 };
  let streak = 0; let w = curStart;
  if (habitWeekMet(h, w)) { streak = 1; w = addDaysKey(w, -7); } else { w = addDaysKey(w, -7); }
  while (w >= first && habitWeekMet(h, w)) { streak++; w = addDaysKey(w, -7); }
  let best = 0; let run = 0; let guard = 0;
  for (let x = first; x <= curStart && guard < 600; x = addDaysKey(x, 7), guard++) {
    if (x === curStart && !habitWeekMet(h, x)) continue;
    if (habitWeekMet(h, x)) { run++; if (run > best) best = run; } else run = 0;
  }
  return { streak, best: Math.max(best, streak) };
}

function activeWeekMet(ws) {
  const hs = P.habits || [];
  if (!hs.length) return false;
  const need = Math.max(1, Math.min(3, hs.length));
  let met = 0;
  for (const h of hs) { if (ws >= firstCountedWeek(h) && habitWeekMet(h, ws)) met++; }
  return met >= need;
}
function activeWeeksCount() {
  const hs = P.habits || [];
  if (!hs.length) return 0;
  const curStart = weekStartKey(todayKey());
  let first = null;
  hs.forEach(h => { const f = firstCountedWeek(h); if (!first || f < first) first = f; });
  if (!first) return 0;
  let count = 0; let guard = 0;
  for (let x = first; x < curStart && guard < 600; x = addDaysKey(x, 7), guard++) { if (activeWeekMet(x)) count++; }
  return count;
}

function weightSorted() {
  return P.weights.slice().sort((a, b) => a.d === b.d ? (a.t || 0) - (b.t || 0) : a.d.localeCompare(b.d));
}
function weightDayAvg() {
  const m = new Map();
  weightSorted().forEach(w => { if (!m.has(w.d)) m.set(w.d, []); m.get(w.d).push(w.kg); });
  return Array.from(m.entries()).map(([d, arr]) => ({ d, v: arr.reduce((a, b) => a + b, 0) / arr.length })).sort((a, b) => a.d.localeCompare(b.d));
}
function weightRolling7() {
  const sorted = weightSorted();
  if (!sorted.length) return [];
  const first = sorted[0].d; const last = sorted[sorted.length - 1].d;
  const out = [];
  let guard = 0;
  for (let d = first; d <= last && guard < 5000; d = addDaysKey(d, 1), guard++) {
    const lo = addDaysKey(d, -6);
    const vals = sorted.filter(w => w.d >= lo && w.d <= d).map(w => w.kg);
    if (vals.length) out.push({ d, v: vals.reduce((a, b) => a + b, 0) / vals.length });
  }
  return out;
}
function weightLatestAvg() { const r = weightRolling7(); return r.length ? r[r.length - 1].v : null; }

function measuresSorted() { return P.measures.slice().sort((a, b) => a.d === b.d ? (a.t || 0) - (b.t || 0) : a.d.localeCompare(b.d)); }
function measureSeries(mid) { return measuresSorted().filter(e => isNum(e[mid])).map(e => ({ d: e.d, v: e[mid] })); }

function benchSorted(id) { return ((P.benchmarks && P.benchmarks[id]) || []).slice().sort((a, b) => a.d === b.d ? (a.t || 0) - (b.t || 0) : a.d.localeCompare(b.d)); }
function benchSeries(id) { return benchSorted(id).map(e => ({ d: e.d, v: e.v })); }

function shopAll() { return [...(D.shopping || []), ...((P.shopping && P.shopping.custom) || [])]; }

function backupNeeded() {
  const lb = P.settings && P.settings.lastBackup;
  const hasData = Object.keys(P.days || {}).length > 0 || P.weights.length > 0 || P.measures.length > 0 || P.photos.length > 0 || P.wins.length > 0 || P.vphoto.length > 0;
  if (!lb) return hasData;
  return diffDays(lb, todayKey()) >= 14;
}

function tdee() {
  const w = num(P.profile.startWeight), h = num(P.profile.height), a = num(P.profile.age);
  if (!w || !h || !a) return null;
  const bmr = 10 * w + 6.25 * h - 5 * a - 161;
  return { bmr: Math.round(bmr), lo: Math.round(bmr * 1.35 / 10) * 10, hi: Math.round(bmr * 1.55 / 10) * 10 };
}

/* ============================================================
   IndexedDB (fotky) + práca s obrázkami
   ============================================================ */
let _dbp = null;
function idb() {
  if (!('indexedDB' in window)) return Promise.reject(new Error('no-idb'));
  if (!_dbp) {
    _dbp = new Promise((res, rej) => {
      const r = indexedDB.open(DB_NAME, 1);
      r.onupgradeneeded = () => { const db = r.result; if (!db.objectStoreNames.contains('photos')) db.createObjectStore('photos'); };
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error || new Error('idb'));
    });
  }
  return _dbp;
}
function idbOp(mode, fn) {
  return idb().then(db => new Promise((res, rej) => {
    const t = db.transaction('photos', mode);
    const s = t.objectStore('photos');
    let q;
    try { q = fn(s); } catch (e) { rej(e); return; }
    t.oncomplete = () => res(q && ('result' in q) ? q.result : undefined);
    t.onerror = () => rej(t.error || new Error('tx'));
    t.onabort = () => rej(t.error || new Error('abort'));
  }));
}
const idbPut = (key, blob) => idbOp('readwrite', s => s.put(blob, key));
const idbGet = key => idbOp('readonly', s => s.get(key));
const idbDel = key => idbOp('readwrite', s => s.delete(key));
const idbClear = () => idbOp('readwrite', s => s.clear());

const urlCache = new Map();
function revokePhoto(key) { const u = urlCache.get(key); if (u) { try { URL.revokeObjectURL(u); } catch (e) {} urlCache.delete(key); } }
function revokeAll() { urlCache.forEach(u => { try { URL.revokeObjectURL(u); } catch (e) {} }); urlCache.clear(); }

async function hydratePhotos() {
  const imgs = $$('img[data-photo]');
  for (const img of imgs) {
    const key = img.dataset.photo;
    if (!key) continue;
    if (urlCache.has(key)) { img.src = urlCache.get(key); continue; }
    try {
      const blob = await idbGet(key);
      if (!blob) { img.classList.add('missing'); img.alt = 'Fotka sa nenašla'; continue; }
      const u = URL.createObjectURL(blob);
      urlCache.set(key, u);
      img.src = u;
    } catch (e) { img.classList.add('missing'); }
  }
}

function compressImage(file, maxDim, quality) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const sw = img.naturalWidth || img.width, sh = img.naturalHeight || img.height;
        const scale = Math.min(1, maxDim / Math.max(sw, sh));
        const w = Math.max(1, Math.round(sw * scale)), h = Math.max(1, Math.round(sh * scale));
        const c = document.createElement('canvas'); c.width = w; c.height = h;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        c.toBlob(b => { URL.revokeObjectURL(url); b ? resolve(b) : reject(new Error('blob')); }, 'image/jpeg', quality);
      } catch (e) { URL.revokeObjectURL(url); reject(e); }
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('image')); };
    img.src = url;
  });
}

function blobToDataURL(blob) {
  return new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result)); fr.onerror = () => rej(fr.error); fr.readAsDataURL(blob); });
}
function dataURLtoBlob(dataUrl) { return fetch(dataUrl).then(r => r.blob()); }

function downloadBlob(filename, blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.rel = 'noopener';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => { try { URL.revokeObjectURL(url); } catch (e) {} }, 5000);
}

async function onPhotoInput(input, kind) {
  const files = Array.from(input.files || []);
  input.value = '';
  if (!files.length) return;
  const listKey = kind === 'p' ? 'photos' : 'vphoto';
  let added = 0;
  for (const f of files) {
    if (!f.type || !f.type.startsWith('image/')) continue;
    try {
      const blob = await compressImage(f, kind === 'p' ? 1200 : 1000, 0.78);
      const id = uid() + uid();
      await idbPut(kind + ':' + id, blob);
      P[listKey].push({ id, d: todayKey(), caption: '' });
      added++;
    } catch (e) { console.warn('photo', e); toast('Fotku sa nepodarilo pridať.'); }
  }
  if (added) {
    save();
    toast(added === 1 ? 'Fotka pridaná 🩷' : `Pridané fotky: ${added}`);
    render();
  }
}

async function deletePhotoRecord(kind, id) {
  const listKey = kind === 'p' ? 'photos' : 'vphoto';
  P[listKey] = (P[listKey] || []).filter(p => p.id !== id);
  if (kind === 'p') {
    if (P.compare.before === id) P.compare.before = null;
    if (P.compare.after === id) P.compare.after = null;
  }
  try { await idbDel(kind + ':' + id); } catch (e) {}
  revokePhoto(kind + ':' + id);
  save();
}

/* ============================================================
   Grafy (SVG, bez knižníc)
   ============================================================ */
let chartSeq = 0;

function niceTicks(min, max, count) {
  if (!(Number.isFinite(min) && Number.isFinite(max))) { min = 0; max = 1; }
  if (min === max) { min -= 1; max += 1; }
  const span = max - min;
  const rough = span / Math.max(1, count - 1);
  const mag = Math.pow(10, Math.floor(Math.log10(rough)));
  const n = rough / mag;
  const step = (n <= 1 ? 1 : n <= 2.2 ? 2 : n <= 3 ? 2.5 : n <= 6 ? 5 : 10) * mag;
  const lo = Math.floor(min / step) * step;
  const hi = Math.ceil(max / step) * step;
  const ticks = [];
  for (let v = lo, g = 0; v <= hi + step / 1000 && g < 40; v += step, g++) ticks.push(Math.round(v * 1000) / 1000);
  return { lo, hi, ticks, step };
}

function tickLabel(v, step) {
  const dec = Number.isInteger(step) ? 0 : (Math.abs(step * 10 - Math.round(step * 10)) < 1e-9 ? 1 : 2);
  return Number(v).toLocaleString('sk-SK', { minimumFractionDigits: 0, maximumFractionDigits: dec });
}

function drawLineChart(container, cfg) {
  if (!container) return;
  const W = Math.max(280, Math.round(container.clientWidth || 320));
  const H = cfg.height || 236;
  const pad = { l: 44, r: 16, t: 16, b: 30 };
  const series = (cfg.series || []).filter(s => s.points && s.points.length);
  if (!series.length) { container.innerHTML = cfg.emptyHtml || ''; return; }

  let dates = []; let vals = [];
  series.forEach(s => s.points.forEach(p => { dates.push(p.d); vals.push(p.v); }));
  if (isNum(cfg.goal)) vals.push(cfg.goal);

  const t0 = parseKey(dates.reduce((a, b) => a < b ? a : b)).getTime();
  const t1 = parseKey(dates.reduce((a, b) => a > b ? a : b)).getTime();
  const plotW = W - pad.l - pad.r, plotH = H - pad.t - pad.b;
  const X = t => t1 === t0 ? pad.l + plotW / 2 : pad.l + (t - t0) / (t1 - t0) * plotW;

  let vmin = Math.min.apply(null, vals), vmax = Math.max.apply(null, vals);
  const padV = Math.max((vmax - vmin) * 0.14, cfg.minPad != null ? cfg.minPad : 0.5);
  const nt = niceTicks(vmin - padV, vmax + padV, 4);
  const lo = nt.lo, hi = nt.hi, ticks = nt.ticks;
  const Y = v => pad.t + (hi - v) / (hi - lo) * plotH;

  const fmtV = cfg.fmtVal || (v => fmt1(v));
  const tickSp = nt.step;

  let svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}" role="img" aria-label="${esc(cfg.aria || 'Graf vývoja')}">`;
  svg += `<defs><linearGradient id="ag${++chartSeq}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${cfg.areaColor || '#E39AAD'}" stop-opacity=".28"/><stop offset="100%" stop-color="${cfg.areaColor || '#E39AAD'}" stop-opacity="0"/></linearGradient></defs>`;

  ticks.forEach(v => {
    const yy = Y(v);
    svg += `<line x1="${pad.l}" x2="${W - pad.r}" y1="${yy}" y2="${yy}" stroke="var(--line)" stroke-width="1"/>`;
    svg += `<text x="${pad.l - 8}" y="${yy + 4}" text-anchor="end" font-size="11" fill="var(--muted)">${esc(tickLabel(v, tickSp))}</text>`;
  });

  /* os x – 3–5 popiskov */
  const nX = W < 420 ? 3 : 5;
  for (let i = 0; i < nX; i++) {
    const t = t0 + (t1 - t0) * (nX === 1 ? 0.5 : i / (nX - 1));
    const d = new Date(t);
    const lab = `${d.getDate()}. ${d.getMonth() + 1}.`;
    const xx = X(t);
    const anchor = i === 0 ? 'start' : i === nX - 1 ? 'end' : 'middle';
    svg += `<text x="${clamp(xx, pad.l, W - pad.r)}" y="${H - 8}" text-anchor="${anchor}" font-size="10.5" fill="var(--muted)">${esc(lab)}</text>`;
  }

  if (isNum(cfg.goal)) {
    const gy = Y(cfg.goal);
    svg += `<line x1="${pad.l}" x2="${W - pad.r}" y1="${gy}" y2="${gy}" stroke="var(--lav-2)" stroke-width="1.4" stroke-dasharray="5 5" opacity=".8"/>`;
    svg += `<text x="${W - pad.r}" y="${gy - 6}" text-anchor="end" font-size="10.5" fill="var(--lav-2)">cieľ ${esc(cfg.goalLabel || fmtV(cfg.goal))}</text>`;
  }

  series.forEach(s => {
    const pts = s.points.map(p => ({ x: X(parseKey(p.d).getTime()), y: Y(p.v), p }));
    if (s.width > 0 && pts.length > 0) {
      const dpath = pts.map((q, i) => `${i ? 'L' : 'M'}${q.x.toFixed(1)},${q.y.toFixed(1)}`).join(' ');
      if (s.area) {
        const base = Y(lo);
        svg += `<path d="${dpath} L${pts[pts.length - 1].x.toFixed(1)},${base} L${pts[0].x.toFixed(1)},${base} Z" fill="url(#ag${chartSeq})" stroke="none"/>`;
      }
      svg += `<path d="${dpath}" fill="none" stroke="${s.color || 'var(--rose-2)'}" stroke-width="${s.width}" stroke-linecap="round" stroke-linejoin="round"/>`;
    }
    if (s.dots) {
      pts.forEach(q => {
        const r = s.dotR || (pts.length > 45 ? 2.2 : 3.2);
        svg += `<circle cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="${r}" fill="${s.dotColor || s.color || 'var(--rose-2)'}" stroke="var(--card)" stroke-width="1.2"><title>${esc(fmtDateNum(q.p.d))}: ${esc(fmtV(q.p.v))}</title></circle>`;
      });
    }
  });

  if (series.length) {
    const lastSeries = series[series.length - 1];
    const lastP = lastSeries.points[lastSeries.points.length - 1];
    svg += `<circle cx="${X(parseKey(lastP.d).getTime()).toFixed(1)}" cy="${Y(lastP.v).toFixed(1)}" r="5.2" fill="var(--card)" stroke="${lastSeries.color || 'var(--rose-2)'}" stroke-width="2.6"/>`;
  }

  svg += '</svg>';
  container.innerHTML = svg;
}

/* ============================================================
   UI pomôcky: toast, modal, confetti
   ============================================================ */
let toastT = null;
function toast(msg, ms = 2600) {
  let el = $('#toast');
  if (!el) { el = document.createElement('div'); el.id = 'toast'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite'); document.body.appendChild(el); }
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastT);
  toastT = setTimeout(() => el.classList.remove('show'), ms);
}

let pendingConfirm = null;
function openModal(html) {
  const old = $('#modal'); if (old) old.remove();
  const wrap = document.createElement('div');
  wrap.id = 'modal'; wrap.className = 'modal-overlay';
  wrap.innerHTML = `<div class="modal" role="dialog" aria-modal="true">${html}</div>`;
  document.body.appendChild(wrap);
  document.body.classList.add('modal-open');
  const f = wrap.querySelector('input:not([type=hidden]):not([type=file]), textarea, select, button.primary');
  if (f) setTimeout(() => { try { f.focus({ preventScroll: true }); } catch (e) {} }, 70);
  hydratePhotos();
  return wrap;
}
function closeModal() {
  const m = $('#modal'); if (m) m.remove();
  document.body.classList.remove('modal-open');
  pendingConfirm = null;
  ui.motivOpen = null;
}
function confirmDialog(o) {
  pendingConfirm = o.onOk || null;
  openModal(`<div class="modal-head"><h3 class="h3">${esc(o.title || 'Si si istá?')}</h3></div>
    <p class="modal-text">${o.text || ''}</p>
    <div class="modal-actions">
      <button type="button" class="btn ghost" data-act="modal-close">${esc(o.cancel || 'Zrušiť')}</button>
      <button type="button" class="btn ${o.danger ? 'danger' : 'primary'}" data-act="confirm-ok">${esc(o.ok || 'Potvrdiť')}</button>
    </div>`);
}

function confetti(n = 36) {
  try { if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return; } catch (e) {}
  const colors = ['#E8A2B4', '#B9A6E0', '#F3CDB0', '#E8C58E', '#BFD8C8', '#FFFFFF'];
  const wrap = document.createElement('div'); wrap.className = 'confetti'; wrap.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < n; i++) {
    const s = document.createElement('i');
    s.style.left = (Math.random() * 100) + 'vw';
    s.style.background = colors[i % colors.length];
    s.style.animationDelay = (Math.random() * 0.3) + 's';
    s.style.animationDuration = (1.7 + Math.random() * 1.3) + 's';
    s.style.width = (6 + Math.random() * 6) + 'px';
    s.style.height = (8 + Math.random() * 9) + 'px';
    s.style.borderRadius = Math.random() < 0.4 ? '50%' : '2px';
    wrap.appendChild(s);
  }
  document.body.appendChild(wrap);
  setTimeout(() => wrap.remove(), 3400);
}

/* ============================================================
   Malé HTML komponenty
   ============================================================ */
function pageHead(eyebrow, titleHtml, sub) {
  return `<header class="page-head"><p class="eyebrow">${eyebrow}</p><h1 class="h1">${titleHtml}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}</header>`;
}
function pillType(type) {
  const t = (D.planTypes && D.planTypes[type]) || { label: type, emoji: '✨', tone: 'cream' };
  return `<span class="pill type-pill tone-${t.tone}">${t.emoji} ${esc(t.label)}</span>`;
}
function dateGoalLabel(k) { return isDayKey(k) ? `do ${fmtDateNum(k)}` : ''; }

function quoteIndex() {
  const n = (D.quotes || []).length || 1;
  const k = todayKey();
  const days = Math.floor((Date.UTC(Number(k.slice(0, 4)), Number(k.slice(5, 7)) - 1, Number(k.slice(8, 10))) - Date.UTC(2027, 0, 1)) / 86400000);
  return (((days + (ui.quoteShift || 0)) % n) + n) % n;
}
function quoteCard() {
  return `<article class="card quote-card">
    <span class="qmark" aria-hidden="true">“</span>
    <p class="quote-text">${esc((D.quotes || [''])[quoteIndex()])}</p>
    <div class="row between">
      <span class="quote-sig">— pre teba, dnes</span>
      <button type="button" class="icon-btn sm" data-act="quote" aria-label="Iná motivačná veta">${icon('refresh', 'ic-sm')}</button>
    </div>
  </article>`;
}

/* ============================================================
   Motivácia (denná kartička + galéria + lightbox)
   ============================================================ */
function motivList() { return (D.motiv && D.motiv.length) ? D.motiv : []; }

function motivDailyIndex() {
  const n = motivList().length || 1;
  const k = todayKey();
  const days = Math.floor((Date.UTC(Number(k.slice(0, 4)), Number(k.slice(5, 7)) - 1, Number(k.slice(8, 10))) - Date.UTC(2027, 0, 1)) / 86400000);
  return (((days + 3 + (ui.motivShift || 0)) % n) + n) % n;
}

function motivDailyCard() {
  const list = motivList(); if (!list.length) return '';
  const idx = motivDailyIndex(); const m = list[idx];
  return `<article class="card motiv-daily">
    <button type="button" class="motiv-daily-img" data-act="motiv-open" data-i="${idx}" aria-label="Zobraziť motivačnú kartičku: ${esc(m.title)}"><img src="${esc(m.src)}" alt="${esc(m.alt || m.title)}"></button>
    <div class="motiv-daily-text">
      <p class="eyebrow">Denná motivácia</p>
      <h3 class="card-title">${esc(m.title)}</h3>
      <p class="hint">${esc(m.sub || '')}</p>
      <div class="btn-row">
        <button type="button" class="btn primary small" data-act="motiv-open" data-i="${idx}">Zobraziť</button>
        <button type="button" class="btn soft small" data-act="motiv-next">Ďalšia</button>
        <a class="link small" href="#/vision">Galéria ${icon('arrow', 'ic-xs')}</a>
      </div>
    </div>
  </article>`;
}

function motivGallery() {
  const list = motivList(); if (!list.length) return '';
  return `<div class="section-head"><h3 class="card-title">Motivačné obrázky</h3><span class="hint">${list.length} kartičiek · pre teba</span></div>
    <div class="motiv-gallery">${list.map((m, i) => `<figure class="motiv-item">
      <button type="button" class="motiv-open" data-act="motiv-open" data-i="${i}" aria-label="Zobraziť motivačnú kartičku: ${esc(m.title)}"><img src="${esc(m.src)}" alt="${esc(m.alt || m.title)}"></button>
      <figcaption>${esc(m.title)}</figcaption>
    </figure>`).join('')}</div>`;
}

function motivModal(i) {
  const list = motivList(); if (!list.length) return;
  const n = list.length;
  const idx = ((Number(i) % n) + n) % n;
  const m = list[idx];
  ui.motivOpen = idx;
  openModal(`<div class="modal-head"><p class="eyebrow" style="margin:0">Motivácia ${idx + 1} / ${n}</p><button type="button" class="icon-btn" data-act="modal-close" aria-label="Zavrieť">${icon('x')}</button></div>
    <div class="motiv-view"><img src="${esc(m.src)}" alt="${esc(m.alt || m.title)}"></div>
    <p class="motiv-cap">${esc(m.title)}</p>
    <p class="modal-text center">${esc(m.sub || '')}</p>
    <div class="modal-actions motiv-actions">
      <button type="button" class="btn soft small" data-act="motiv-step" data-i="${idx - 1}">← Predchádzajúca</button>
      <button type="button" class="btn primary small" data-act="motiv-step" data-i="${idx + 1}">Ďalšia →</button>
    </div>`);
}

/* ============================================================
   UI stav + smerovanie
   ============================================================ */
const ui = {
  quoteShift: 0,
  motivShift: 0,
  motivOpen: null,
  planIdx: null,
  meal: 'jedla',
  mealFilter: 'vsetky',
  pokrok: null,
  bench: 'plank',
  measure: 'waist',
  lastDone: null
};

function parseHash() {
  const raw = (location.hash || '#/').replace(/^#\/?/, '');
  const parts = raw.split('/').filter(Boolean).map(p => { try { return decodeURIComponent(p); } catch (e) { return p; } });
  return parts.length ? parts : ['dnes'];
}

/* ============================================================
   SEKCIACIA: DNES
   ============================================================ */
function prepCard(k, start) {
  const left = diffDays(k, start);
  const items = [
    { t: 'Vstupná váha', d: 'Zapíš východiskovú váhu – alebo váženie pokojne vynechaj.', href: '#/pokrok/vaha', ic: 'scale' },
    { t: 'Vstupné miery', d: 'Pás, boky, stehno, paža, hrudník – v cm.', href: '#/pokrok/miery', ic: 'chart' },
    { t: 'Prvá fotka', d: 'Rovnaké svetlo a póza. Bude sa hodiť na porovnanie.', href: '#/pokrok/fotky', ic: 'camera' },
    { t: 'Nákup a prvé jedlá', d: 'Prejdi zoznam a naplánuj, čo budeš jesť.', href: '#/jedlo/nakup', ic: 'bowl' }
  ];
  return `<article class="card prep-card">
    <div class="prep-head">
      <span class="prep-ico" aria-hidden="true">🌷</span>
      <div>
        <p class="eyebrow">Príprava pred štartom</p>
        <h2 class="h2">Začíname <em>${esc(fmtDateNum(start))}</em></h2>
        <p class="sub">${left === 1 ? 'Zostáva 1 deň.' : `Zostávajú ${left} ${skPlural(left, 'deň', 'dni', 'dní')}.`} Oddýchni si, priprav si veci a nastav sa na štart.</p>
      </div>
    </div>
    <div class="prep-grid">
      ${items.map(i => `<a class="prep-item" href="${i.href}"><span class="prep-item-ico">${icon(i.ic)}</span><span class="prep-item-t"><strong>${i.t}</strong><small>${i.d}</small></span>${icon('arrow', 'ic-sm')}</a>`).join('')}
    </div>
    <div class="prep-foot"><a class="link" href="#/plan">Nazrieť do tréningového plánu ${icon('arrow', 'ic-sm')}</a></div>
  </article>`;
}

function viewDnes() {
  const k = todayKey();
  const start = P.profile.startDate || '2027-01-01';
  const before = diffDays(k, start) > 0;
  const hour = new Date().getHours();
  const greet = hour < 5 ? 'Dobrú noc' : hour < 10 ? 'Dobré ráno' : hour < 18 ? 'Dobrý deň' : 'Dobrý večer';
  const rawName = String(P.profile.name || '').trim();
  const title = `${greet}${rawName ? `, <em>${esc(rawName)}</em>` : ''}`;
  const dayNo = diffDays(start, k) + 1;
  const head = `<header class="page-head">
    <p class="eyebrow">${esc(fmtDateLong(k))}</p>
    <h1 class="h1">${title}</h1>
    <p class="sub">${before ? 'Ešte chvíľu – pripravíme ťa na štart.' : `Deň ${dayNo} · malé kroky, ktoré sa počítajú.`}</p>
  </header>`;

  if (before) {
    return `<section class="view view-dnes">${head}${prepCard(k, start)}${quoteCard()}</section>`;
  }

  const d = day(k) || { water: 0, steps: null, sleepH: null, mood: null, habits: {}, kcal: null, protein: null, done: [] };
  const wid = schedule()[weekdayOf(k)] || 'rest';
  const w = D.planWorkouts[wid];
  const done = Array.isArray(d.done) && d.done.includes(wid);
  const isRest = w.type === 'oddych';

  let hero;
  if (isRest) {
    hero = `<article class="card workout-hero rest-hero tone-cream">
      <p class="eyebrow">Dnes ťa čaká</p>
      <h2 class="h2">Odpočinok <em>je súčasť plánu</em></h2>
      <p class="sub">${esc(w.desc)}</p>
      <ul class="tips-list">${(w.tips || []).map(t => `<li>${esc(t)}</li>`).join('')}</ul>
      <a class="link" href="#/plan">Pozrieť celý týždeň ${icon('arrow', 'ic-sm')}</a>
    </article>`;
  } else {
    hero = `<article class="card workout-hero ${done ? 'is-done' : ''}">
      <div class="row between wrap gap-m">
        <div class="workout-info">
          <p class="eyebrow">Dnes ťa čaká</p>
          <h2 class="h2">${esc(w.name)}</h2>
          <p class="meta">${pillType(w.type)} ${w.min ? `<span>⏱ ${w.min} min</span>` : ''} <span>· ${esc(w.place)}</span>${w.optional ? '<span class="pill ghost-pill">voliteľné</span>' : ''}</p>
          <p class="focus">${esc(w.focus)}</p>
        </div>
        <div class="hero-actions">
          ${done ? '<span class="done-badge">✓ Hotovo</span>' : `<button type="button" class="btn primary" data-act="workout-start" data-w="${wid}" data-k="${k}">${icon('play', 'ic-sm')} Spustiť tréning</button>`}
          <button type="button" class="btn soft" data-act="workout-done" data-w="${wid}" data-k="${k}">${done ? 'Zrušiť hotovo' : 'Označiť hotovo'}</button>
        </div>
      </div>
      <p class="hero-note">${done ? 'Dnešný pohyb máš za sebou. Si šikovná! 🩷' : 'Cvič podľa seba – ľahšia verzia je vždy rovnako dobrá.'}</p>
      <a class="link" href="#/plan">Pozrieť celý týždeň ${icon('arrow', 'ic-sm')}</a>
    </article>`;
  }

  /* pitný režim */
  const goalMl = num(P.profile.waterGoal) || 2000;
  const water = num(d.water) || 0;
  const nGlass = clamp(Math.round(goalMl / 250), 4, 10);
  const glassMl = Math.round(goalMl / nGlass);
  const filled = clamp(Math.floor((water + 1) / (goalMl / nGlass)), 0, nGlass);
  const drops = Array.from({ length: nGlass }, (_, i) => {
    const on = i < filled;
    return `<button type="button" class="drop ${on ? 'on' : ''}" data-act="water" data-i="${i}" aria-label="Kvapka ${i + 1} z ${nGlass}" aria-pressed="${on}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5c3.4 4.6 6.5 7.8 6.5 11.6a6.5 6.5 0 0 1-13 0C5.5 10.3 8.6 7.1 12 2.5Z"/></svg></button>`;
  }).join('');

  /* kroky */
  const stepsGoal = num(P.profile.stepsGoal) || 7000;
  const steps = isNum(d.steps) ? d.steps : null;
  const stepsPct = steps ? clamp(Math.round(steps / stepsGoal * 100), 0, 100) : 0;

  /* spánok */
  const sleepGoal = num(P.profile.sleepGoal) || 7.5;
  const sleepH = isNum(d.sleepH) ? d.sleepH : null;
  const sleepPct = sleepH ? clamp(Math.round(sleepH / sleepGoal * 100), 0, 100) : 0;

  /* nálada */
  const mood = isNum(d.mood) ? d.mood : null;
  const moodLabel = (MOODS.find(m => m.v === mood) || {}).l || 'Ako sa dnes cítiš?';

  /* checklist */
  const wk = weekKeys(k);
  const habits = P.habits || [];
  const habRows = habits.length ? habits.map(h => {
    const on = habitDone(h.id, k);
    const cnt = habitWeekCount(h.id, wk);
    return `<button type="button" class="habit-check ${on ? 'on' : ''}" data-act="habit-toggle" data-h="${esc(h.id)}" aria-pressed="${on}">
      <span class="check-dot">${on ? icon('check', 'ic-sm') : ''}</span>
      <span class="hc-name"><span class="hc-emoji" aria-hidden="true">${esc(h.emoji || '🌸')}</span>${esc(h.name)}</span>
      <span class="hc-count">${cnt}/${h.target}</span>
    </button>`;
  }).join('') : '<p class="empty small">Zatiaľ nemáš žiadne návyky. <a class="link" href="#/navyky">Pridaj si prvý</a>.</p>';

  return `<section class="view view-dnes">
    ${head}
    ${hero}
    <div class="stats-grid">
      <article class="card stat c-water">
        <div class="stat-head"><span class="stat-ico" aria-hidden="true">💧</span><h3 class="stat-title">Pitný režim</h3></div>
        <p class="big-num">${water > 0 ? fmtL(water) : '0'} <small>/ ${fmtL(goalMl)} l</small></p>
        <div class="drops" role="group" aria-label="Zapisovanie vody">${drops}</div>
        <p class="hint">Klikni na kvapku – zapíšeš ${glassMl} ml. Znovu klikni na plnú a odpočítaš.</p>
      </article>
      <article class="card stat c-steps">
        <div class="stat-head"><span class="stat-ico" aria-hidden="true">👟</span><h3 class="stat-title">Kroky</h3></div>
        <label class="num-field"><input type="number" inputmode="numeric" min="0" max="60000" step="100" value="${steps != null ? steps : ''}" placeholder="—" data-change="steps" aria-label="Počet krokov"><span>/ ${fmtInt(stepsGoal)}</span></label>
        <div class="progress"><i style="width:${stepsPct}%"></i></div>
        <p class="hint">${steps != null ? `≈ ${fmt1(steps * 0.00065)} km · ${stepsPct} % cieľa` : 'Zapíš kroky – napríklad z hodiniek.'}</p>
      </article>
      <article class="card stat c-sleep">
        <div class="stat-head"><span class="stat-ico" aria-hidden="true">🌙</span><h3 class="stat-title">Spánok</h3></div>
        <label class="num-field"><input type="number" inputmode="decimal" min="0" max="16" step="0.5" value="${sleepH != null ? sleepH : ''}" placeholder="—" data-change="sleep" aria-label="Hodiny spánku"><span>/ ${fmt1(sleepGoal)} h</span></label>
        <div class="progress lav"><i style="width:${sleepPct}%"></i></div>
        <p class="hint">${sleepH != null ? (sleepH >= sleepGoal ? 'Pekne vyspaná – to sa počíta.' : 'Cieľ 7–9 h. Dnes to vyšlo takto – zajtra zase.') : 'Koľko hodín si spala?'}</p>
      </article>
      <article class="card stat c-mood">
        <div class="stat-head"><span class="stat-ico" aria-hidden="true">🌷</span><h3 class="stat-title">Nálada</h3></div>
        <div class="moods" role="group" aria-label="Nálada">
          ${MOODS.map(m => `<button type="button" class="mood ${mood === m.v ? 'on' : ''}" data-act="mood" data-v="${m.v}" aria-pressed="${mood === m.v}" aria-label="${m.l}">${m.e}</button>`).join('')}
        </div>
        <p class="hint">${esc(moodLabel)}</p>
      </article>
    </div>
    <div class="today-cols">
      <article class="card checklist-card">
        <div class="card-head"><h3 class="card-title">Denný checklist</h3><a class="link small" href="#/navyky">Návyky ${icon('arrow', 'ic-xs')}</a></div>
        <p class="hint">Klikni, čo dnes vyšlo. Vynechaný deň nič nekazí.</p>
        <div class="habit-list">${habRows}</div>
      </article>
      ${quoteCard()}
    </div>
    ${motivDailyCard()}
  </section>`;
}

/* ============================================================
   SEKCIA: TRÉNINGOVÝ PLÁN
   ============================================================ */
/* ---------- Ukážky cvikov ---------- */
function exMedia(k) { return (k && D.exerciseMedia && D.exerciseMedia[k]) || null; }

function exDemo(k, big) {
  const m = exMedia(k); if (!m) return '';
  if (m.type === 'breath') {
    return `<div class="ex-demo breath-demo ${big ? 'big' : ''}" role="img" aria-label="${esc(m.alt || 'Dychové cvičenie')}">
      <span class="breath-circle" aria-hidden="true"></span>
      <span class="breath-caption">Nádych 4 s · výdych 6 s</span>
    </div>`;
  }
  const f = m.frames || []; if (!f.length) return '';
  return `<div class="ex-demo ${big ? 'big' : ''}">
    <img class="ex-f0" src="${esc(f[0])}" alt="${esc(m.alt || 'Ukážka cviku')}" width="720" height="480">
    ${f[1] ? `<img class="ex-f1" src="${esc(f[1])}" alt="" aria-hidden="true" width="720" height="480">` : ''}
    <span class="ex-demo-badge" aria-hidden="true">${icon('play', 'ic-xs')} ukážka</span>
  </div>`;
}

function exThumbHTML(ex) {
  const m = exMedia(ex.k);
  if (m && m.type === 'breath') return `<span class="ex-thumb ex-thumb-breath" aria-hidden="true">🌬️</span>`;
  const f = (m && m.frames) || [];
  if (!f.length) return `<span class="ex-thumb" aria-hidden="true">${icon('spark', 'ic-sm')}</span>`;
  return `<img src="${esc(f[0])}" alt="" width="72" height="48">`;
}

function exerciseModal(k, wid) {
  const occ = [];
  Object.keys(D.planWorkouts || {}).forEach(wk => {
    const w = D.planWorkouts[wk];
    (w.exercises || []).forEach(ex => { if (ex.k === k) occ.push({ wk, w, ex }); });
  });
  if (!occ.length) return;
  const main = occ.find(o => o.wk === wid) || occ[0];
  const m = exMedia(k) || {};
  const names = [...new Set(occ.map(o => o.w.name))];
  openModal(`<div class="modal-head"><p class="eyebrow" style="margin:0">Ukážka cviku</p><button type="button" class="icon-btn" data-act="modal-close" aria-label="Zavrieť">${icon('x')}</button></div>
    ${exDemo(k, true)}
    <div class="ex-modal-body">
      <h3 class="h3">${esc(main.ex.name)}</h3>
      <p class="meta"><span class="pill soft">${main.ex.sets} × ${esc(main.ex.reps)}</span>${m.credit ? `<span class="hint">${esc(m.credit)}</span>` : ''}</p>
      <div class="easy-box"><span class="easy-label">Ľahšia verzia</span><p>${esc(main.ex.easy)}</p></div>
      ${main.ex.tip ? `<p class="sess-tip">${esc(main.ex.tip)}</p>` : ''}
      <p class="hint">Nájdeš v: ${esc(names.join(' · '))}</p>
    </div>
    <div class="modal-actions"><button type="button" class="btn primary" data-act="modal-close">Rozumiem</button></div>`);
}

function viewPlan() {
  const wk = weekKeys(todayKey());
  const todayIdx = ordDay(weekdayOf(todayKey()));
  if (ui.planIdx == null) ui.planIdx = todayIdx;
  const selIdx = clamp(ui.planIdx, 0, 6);
  const map = schedule();

  const tiles = wk.map((dk, i) => {
    const wd = parseKey(dk).getDay();
    const wid = map[wd] || 'rest'; const w = D.planWorkouts[wid]; const t = D.planTypes[w.type];
    const isToday = dk === todayKey(); const selected = i === selIdx;
    const d = day(dk); const done = !!(d && Array.isArray(d.done) && d.done.includes(wid));
    return `<button type="button" class="day-tile tone-${t.tone} ${selected ? 'sel' : ''} ${isToday ? 'today' : ''}" data-act="plan-day" data-i="${i}" aria-pressed="${selected}" aria-label="${WEEKDAYS[wd]} ${parseKey(dk).getDate()}. – ${esc(w.name)}">
      <span class="dt-top"><span class="dt-day">${WEEKDAYS_SHORT[wd]}</span><span class="dt-date">${parseKey(dk).getDate()}.</span></span>
      <span class="dt-emoji" aria-hidden="true">${t.emoji}</span>
      <span class="dt-name">${esc(planShort(wid))}</span>
      <span class="dt-foot">${w.min ? `<span class="dt-min">${w.min} min</span>` : '<span class="dt-min">voľno</span>'}${done ? '<span class="dt-done" title="hotovo">✓</span>' : ''}</span>
    </button>`;
  }).join('');

  let planned = 0, doneCount = 0;
  const weekDots = wk.map(dk => {
    const wid = map[parseKey(dk).getDay()] || 'rest';
    const w = D.planWorkouts[wid];
    if (!w || w.optional || wid === 'rest') return '';
    planned++;
    const dd = day(dk); const done = !!(dd && dd.done.includes(wid));
    if (done) doneCount++;
    return `<span class="wk-dot ${done ? 'on' : ''}" title="${esc(WEEKDAYS[parseKey(dk).getDay()])} – ${esc(w.name)}">${done ? '✓' : ''}</span>`;
  }).join('');

  const selK = wk[selIdx]; const selWd = parseKey(selK).getDay();
  const selWid = map[selWd] || 'rest'; const selW = D.planWorkouts[selWid]; const selT = D.planTypes[selW.type];
  const isFuture = selK > todayKey();
  const selDone = !!(day(selK) && Array.isArray(day(selK).done) && day(selK).done.includes(selWid));
  const selIsRest = selW.type === 'oddych';
  const canStart = selK <= todayKey();
  const exList = (selW.exercises || []).map((ex, i) => `<li class="ex-item">
      <button type="button" class="ex-thumb-btn" data-act="ex-open" data-k="${esc(ex.k || '')}" data-w="${selWid}" aria-label="Ukážka cviku: ${esc(ex.name)}">
        ${exThumbHTML(ex)}
        <span class="ex-thumb-play" aria-hidden="true">${icon('play', 'ic-xs')}</span>
        <span class="ex-num" aria-hidden="true">${i + 1}</span>
      </button>
      <div class="ex-body">
        <div class="ex-top"><strong>${esc(ex.name)}</strong><span class="ex-sets">${ex.sets} × ${esc(ex.reps)}</span></div>
        <p class="ex-easy"><span>Ľahšie</span> ${esc(ex.easy)}</p>
        ${ex.tip ? `<p class="ex-tip">${esc(ex.tip)}</p>` : ''}
      </div>
    </li>`).join('');

  return `<section class="view view-plan">
    ${pageHead('Tréningový plán', 'Tvoj týždeň v <em>pohybe</em>', 'Sila, pilates, chôdza aj oddych. Každý cvik má ľahšiu verziu – a žiadny deň nie je povinný.')}
    <article class="card week-card">
      <div class="week-head">
        <div><h3 class="card-title">Tento týždeň</h3><p class="hint">${esc(fmtDayMonth(wk[0]))} – ${esc(fmtDateNum(wk[6]))}</p></div>
        <div class="week-progress"><span class="hint"><strong>${doneCount}</strong> z ${planned} hotových aktivít</span><div class="wk-dots">${weekDots}</div></div>
      </div>
      <div class="week-strip">${tiles}</div>
    </article>

    <article class="card plan-detail">
      <p class="eyebrow">${esc(WEEKDAYS[selWd])} ${esc(fmtDayMonth(selK))}${selK === todayKey() ? ' · dnes' : ''}</p>
      <h2 class="h2">${esc(selW.name)}</h2>
      <p class="meta">${pillType(selW.type)} ${selW.min ? `<span>⏱ ${selW.min} min</span>` : ''} <span>· ${esc(selW.place)}</span>${selW.optional ? '<span class="pill ghost-pill">voliteľné</span>' : ''}${selDone ? '<span class="pill done-pill">✓ hotovo</span>' : ''}</p>
      <p class="focus">${esc(selW.focus)}</p>
      <p class="detail-desc">${esc(selW.desc)}</p>
      ${exList ? `<p class="hint ex-hint">${icon('play', 'ic-xs')} Klikni na fotku cviku – ukážeme ti prvú a koncovú fázu.</p><ol class="ex-list">${exList}</ol>` : ''}
      ${selW.tips && selW.tips.length ? `<div class="tips-box"><h4 class="mini-title">Dobré vedieť</h4><ul>${selW.tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}
      ${selIsRest ? '' : (canStart
        ? `<div class="detail-actions">
             ${(selW.exercises || []).length ? `<button type="button" class="btn primary" data-act="workout-start" data-w="${selWid}" data-k="${selK}">${icon('play', 'ic-sm')} Spustiť tréning</button>` : ''}
             <button type="button" class="btn soft" data-act="workout-done" data-w="${selWid}" data-k="${selK}">${selDone ? 'Zrušiť hotovo' : 'Označiť ako hotové'}</button>
           </div>`
        : '<p class="hint future-note">Tento deň ešte len príde. Tréning si spustíš, keď bude dnešný.</p>')}
    </article>

    <article class="card note-card">
      <h3 class="card-title">Ako s plánom pracovať</h3>
      <ul class="tick-list">
        <li>${icon('check', 'ic-sm')}<span><strong>Série a opakovania ber ako vodítko.</strong> Technika a to, že sa nič neozýva, je dôležitejšie ako číslo.</span></li>
        <li>${icon('check', 'ic-sm')}<span><strong>Ľahšia verzia je rovnako platná.</strong> Nie je to „menej“ – je to verzia, ktorá ti dnes sedí.</span></li>
        <li>${icon('check', 'ic-sm')}<span><strong>Ostrá bolesť = stop.</strong> Vynechaný tréning nič nekazí; vráť sa k ďalšiemu.</span></li>
      </ul>
      <p class="hint">Dni s trénerom si môžeš zmeniť v <a class="link" href="#/zaloha">Záloha &amp; nastavenia</a>.</p>
    </article>
  </section>`;
}

/* ============================================================
   SEKCIA: JEDLO
   ============================================================ */
function viewJedlo(parts) {
  if (parts[1] && ['jedla', 'nakup', 'dennik'].includes(parts[1])) ui.meal = parts[1];
  const kcalG = num(P.profile.kcalGoal) || 1450;
  const protG = num(P.profile.proteinGoal) || 95;
  const waterG = num(P.profile.waterGoal) || 2000;
  const t = tdee() || { bmr: 1194, lo: 1610, hi: 1850 };
  const defLo = Math.max(0, t.lo - kcalG), defHi = Math.max(0, t.hi - kcalG);
  const tabs = [['jedla', 'Jedlá'], ['nakup', 'Nákup'], ['dennik', 'Denník']];
  let body = '';
  if (ui.meal === 'nakup') body = mealNakup();
  else if (ui.meal === 'dennik') body = mealDennik();
  else body = mealJedla();

  return `<section class="view view-jedlo">
    ${pageHead('Jedlo', 'Jedlo, ktoré ťa <em>drží</em>', 'Žiadne zákazy. Len jednoduché jedlá, ktoré sa dajú zvládnuť aj v bežný deň.')}
    <article class="card targets-card">
      <div class="target-grid">
        <div class="target"><span class="target-ico" aria-hidden="true">🍽️</span><strong>${fmtInt(kcalG)}</strong><small>kcal / deň</small></div>
        <div class="target"><span class="target-ico" aria-hidden="true">🥚</span><strong>${fmtInt(protG)} g</strong><small>bielkoviny / deň</small></div>
        <div class="target"><span class="target-ico" aria-hidden="true">💧</span><strong>${fmtL(waterG)} l</strong><small>vody / deň</small></div>
      </div>
      <p class="hint center">Mierny deficit, nie hladovka. Rozhoduje denný súčet – nie jedno jedlo.</p>
      <details class="note"><summary>Prečo tieto čísla?</summary><div class="note-body">
        <p>Pri výške ${fmt1(num(P.profile.height) || 0)} cm, váhe ${fmt1(num(P.profile.startWeight) || 0)} kg a veku ${fmtInt(num(P.profile.age) || 0)} je tvoj bazálny metabolizmus približne ${fmtInt(t.bmr)} kcal. S dvoma silovými tréningmi, pilates a chôdzou je celkový výdaj okolo <strong>${fmtInt(t.lo)}–${fmtInt(t.hi)} kcal/deň</strong>.</p>
        <p>Cieľ ${fmtInt(kcalG)} kcal znamená mierny deficit približne ${fmtInt(defLo)}–${fmtInt(defHi)} kcal – pohodlné tempo okolo 0,3–0,4 kg za týždeň. Bielkoviny ${fmtInt(protG)} g chránia svaly.</p>
        <p>Pod 1 300 kcal nechodi bez odborníka. Ak sa cítiš slabá alebo ti chýba energia, pridaj – nie uber.</p>
        <p>Tieto čísla sú orientačné a nie sú lekárskou ani výživovou radou. Ak máš zdravotné ťažkosti, poraď sa s lekárom alebo výživovým poradcom.</p>
      </div></details>
    </article>
    <div class="seg" role="tablist" aria-label="Sekcie jedla">
      ${tabs.map(([id, label]) => `<button type="button" role="tab" aria-selected="${ui.meal === id}" class="${ui.meal === id ? 'on' : ''}" data-act="tab" data-group="meal" data-tab="${id}">${label}</button>`).join('')}
    </div>
    ${body}
  </section>`;
}

function mealJedla() {
  const filter = ui.mealFilter || 'vsetky';
  const filters = (D.mealFilters || []).map(f => `<button type="button" class="chip ${filter === f.id ? 'on' : ''}" data-act="meal-filter" data-f="${f.id}">${esc(f.label)}</button>`).join('');
  let match = D.meals || [];
  if (filter === 'rychle') match = match.filter(m => m.min <= 15);
  else if (filter !== 'vsetky') match = match.filter(m => m.cat === filter);

  const mealCard = m => `<details class="meal-item">
      <summary>
        ${m.img ? `<img class="meal-thumb" src="${esc(m.thumb || m.img)}" alt="" width="78" height="58">` : ''}
        <span class="meal-main"><strong>${esc(m.name)}</strong>
          <span class="meal-meta"><span>${fmtInt(m.kcal)} kcal</span><span>${fmtInt(m.protein)} g B</span><span>${m.min} min</span></span>
        </span>
        <span class="chev" aria-hidden="true">${icon('down', 'ic-sm')}</span>
      </summary>
      <div class="meal-body">
        ${m.img ? `<figure class="meal-hero"><img class="meal-photo" src="${esc(m.img)}" alt="Ilustračná fotka: ${esc(m.name)}" width="800" height="600"></figure>` : ''}
        <div class="meal-copy">
          <p>${esc(m.desc)}</p>
          <p class="meal-swap"><strong>Namiesto toho:</strong> ${esc(m.swap)}</p>
          <div class="meal-actions">
            <button type="button" class="btn soft small" data-act="meal-add" data-id="${esc(m.id)}">${icon('plus', 'ic-sm')} Pripísať do denníka</button>
            <span class="hint">${fmtInt(m.kcal)} kcal · ${fmtInt(m.protein)} g B</span>
          </div>
          <p class="hint">Fotka je ilustračná · orientačné hodnoty na porciu.</p>
        </div>
      </div>
    </details>`;

  let list;
  if (filter === 'vsetky') {
    list = Object.keys(D.mealCats || {}).map(cat => {
      const items = match.filter(m => m.cat === cat);
      if (!items.length) return '';
      return `<section class="meal-group"><h3 class="group-title">${esc(D.mealCats[cat])} <span class="count">${items.length}</span></h3>${items.map(mealCard).join('')}</section>`;
    }).join('');
  } else {
    list = match.length ? `<section class="meal-group">${match.map(mealCard).join('')}</section>` : '<div class="card empty"><p>Pre tento filter tu zatiaľ nič nie je. Skús iný.</p></div>';
  }

  return `<div class="section-head"><h3 class="card-title">Jednoduché jedlá</h3><span class="hint">${(D.meals || []).length} nápadov · bez zákazov</span></div>
    <div class="chips" role="group" aria-label="Filter jedál">${filters}</div>
    ${list}
    <article class="card box-card">
      <div class="card-head"><h3 class="card-title">Krabičková strava – na čo sa pozrieť</h3><span class="pill soft">pomôcka</span></div>
      <ul class="tick-list">${(D.boxGuide || []).map(g => `<li>${icon('check', 'ic-sm')}<span>${esc(g)}</span></li>`).join('')}</ul>
    </article>
    <p class="fine">kcal a bielkoviny sú orientačné. Recepty ber ako inšpiráciu – uprav podľa chuti a toho, čo máš doma.</p>`;
}

function mealNakup() {
  const all = shopAll();
  const checked = P.shopping.checked || {};
  const done = all.filter(i => checked[i.id]).length;
  const customIds = new Set((P.shopping.custom || []).map(c => c.id));
  const groups = (D.shoppingCats || []).map(cat => {
    const items = all.filter(i => i.cat === cat.id);
    if (!items.length) return '';
    return `<section class="shop-group"><h3 class="group-title">${cat.emoji} ${esc(cat.name)}</h3>
      <div class="shop-list">${items.map(i => {
        const on = !!checked[i.id];
        return `<div class="shop-row ${on ? 'on' : ''}">
          <button type="button" class="shop-toggle" data-act="shop-toggle" data-id="${esc(i.id)}" aria-pressed="${on}"><span class="checkbox">${on ? icon('check', 'ic-sm') : ''}</span><span class="shop-name">${esc(i.name)}</span></button>
          ${customIds.has(i.id) ? `<button type="button" class="icon-btn xs" data-act="shop-custom-del" data-id="${esc(i.id)}" aria-label="Odstrániť ${esc(i.name)}">${icon('x', 'ic-sm')}</button>` : ''}
        </div>`;
      }).join('')}</div></section>`;
  }).join('');

  return `<article class="card shop-card">
      <div class="card-head wrap">
        <div><h3 class="card-title">Nákupný zoznam</h3><p class="hint">${done} z ${all.length} v košíku</p></div>
        <div class="row gap-s">
          <button type="button" class="btn soft small" data-act="shop-copy">Kopírovať</button>
          <button type="button" class="btn ghost small" data-act="shop-reset">Vyčistiť</button>
        </div>
      </div>
      <div class="progress"><i style="width:${all.length ? Math.round(done / all.length * 100) : 0}%"></i></div>
    </article>
    ${groups}
    <form class="card add-row" data-form="shop-add" autocomplete="off">
      <input class="input" name="name" placeholder="Pridať vlastnú položku…" maxlength="50" required aria-label="Názov položky">
      <select class="select" name="cat" aria-label="Kategória">${(D.shoppingCats || []).map(c => `<option value="${c.id}">${c.emoji} ${esc(c.name)}</option>`).join('')}</select>
      <button class="btn primary" type="submit">${icon('plus', 'ic-sm')} Pridať</button>
    </form>
    <p class="fine">Zoznam je na týždeň – preškrtni, čo už máš doma. Množstvá prispôsob počtu osôb.</p>`;
}

function mealDennik() {
  const k = todayKey(); const d = day(k) || {};
  const kcalG = num(P.profile.kcalGoal) || 1450;
  const protG = num(P.profile.proteinGoal) || 95;
  const kcalV = isNum(d.kcal) ? d.kcal : null;
  const protV = isNum(d.protein) ? d.protein : null;
  const last = Array.from({ length: 7 }, (_, i) => addDaysKey(k, -(6 - i)));
  const rows = last.slice().reverse().map(dk => {
    const dd = (dk === k ? d : null) || P.days[dk] || {};
    return `<div class="diary-row ${dk === k ? 'today' : ''}"><span class="dr-day">${WEEKDAYS_SHORT[parseKey(dk).getDay()]} ${fmtDayMonth(dk)}</span><span>${isNum(dd.kcal) ? fmtInt(dd.kcal) + ' kcal' : '—'}</span><span>${isNum(dd.protein) ? fmtInt(dd.protein) + ' g B' : '—'}</span></div>`;
  }).join('');
  return `<div class="two-col">
    <article class="card">
      <div class="card-head"><h3 class="card-title">Dnešný denník</h3><span class="pill soft">${esc(fmtDayMonth(k))}</span></div>
      <form data-form="diary-save" class="form-diag" autocomplete="off">
        <label class="field"><span>Kalórie</span><div class="input-unit"><input class="input" type="number" name="kcal" inputmode="numeric" min="0" max="9000" step="10" value="${kcalV != null ? Math.round(kcalV) : ''}" placeholder="napr. 1420"><span>kcal</span></div></label>
        <label class="field"><span>Bielkoviny</span><div class="input-unit"><input class="input" type="number" name="protein" inputmode="numeric" min="0" max="400" step="1" value="${protV != null ? Math.round(protV) : ''}" placeholder="napr. 92"><span>g</span></div></label>
        <button class="btn primary" type="submit">Uložiť dnešok</button>
      </form>
      <div class="diag-bars">
        <div><div class="row between"><span>Kalórie</span><strong>${kcalV != null ? fmtInt(kcalV) : '—'} / ${fmtInt(kcalG)}</strong></div><div class="progress"><i style="width:${kcalV != null ? clamp(Math.round(kcalV / kcalG * 100), 0, 100) : 0}%"></i></div></div>
        <div><div class="row between"><span>Bielkoviny</span><strong>${protV != null ? fmtInt(protV) : '—'} / ${fmtInt(protG)} g</strong></div><div class="progress lav"><i style="width:${protV != null ? clamp(Math.round(protV / protG * 100), 0, 100) : 0}%"></i></div></div>
      </div>
      <p class="hint">${kcalV != null && kcalV > kcalG + 150 ? 'Dnes niečo naviac? V pohode. Jeden deň nič neposerie – dôležitý je priemer.' : 'Nemusíš počítať každý deň. Denník pomáha hlavne vtedy, keď si nie si istá krabičkovou stravou.'}</p>
      ${(kcalV != null || protV != null) ? '<button type="button" class="link-btn" data-act="diary-clear">Vymazať dnešný zápis</button>' : ''}
    </article>
    <article class="card">
      <div class="card-head"><h3 class="card-title">Posledných 7 dní</h3></div>
      <div class="diary-table">
        <div class="diary-row head"><span>Deň</span><span>Kalórie</span><span>Bielkoviny</span></div>
        ${rows}
      </div>
      <p class="hint">Tvoje ciele: ${fmtInt(kcalG)} kcal a ${fmtInt(protG)} g bielkovín denne.</p>
    </article>
  </div>`;
}

/* ============================================================
   SEKCIA: POKROK
   ============================================================ */
function viewPokrok(parts) {
  const valid = ['vaha', 'miery', 'fotky', 'sila', 'vitazstva'];
  if (parts[1] && valid.includes(parts[1])) ui.pokrok = parts[1];
  if (!P.profile.trackWeight && ui.pokrok === 'vaha') ui.pokrok = 'miery';
  if (!ui.pokrok) ui.pokrok = P.profile.trackWeight ? 'vaha' : 'miery';
  if (ui.pokrok === 'vaha' && !P.profile.trackWeight) ui.pokrok = 'miery';

  const tabs = [];
  if (P.profile.trackWeight) tabs.push(['vaha', 'Váha']);
  tabs.push(['miery', 'Miery'], ['fotky', 'Fotky'], ['sila', 'Sila'], ['vitazstva', 'Víťazstvá']);

  let body = '';
  if (ui.pokrok === 'vaha') body = pokrokVaha();
  else if (ui.pokrok === 'miery') body = pokrokMiery();
  else if (ui.pokrok === 'fotky') body = pokrokFotky();
  else if (ui.pokrok === 'sila') body = pokrokSila();
  else body = pokrokVitazstva();

  return `<section class="view view-pokrok">
    ${pageHead('Pokrok', 'Tvoj <em>pokrok</em>', 'Čísla sú len sprievodca. Dôležité je, ako sa cítiš a čo zvládneš.')}
    <div class="seg" role="tablist" aria-label="Sekcie pokroku">
      ${tabs.map(([id, label]) => `<button type="button" role="tab" aria-selected="${ui.pokrok === id}" class="${ui.pokrok === id ? 'on' : ''}" data-act="tab" data-group="pokrok" data-tab="${id}">${label}</button>`).join('')}
    </div>
    ${body}
  </section>`;
}

function pokrokVaha() {
  const start = num(P.profile.startWeight);
  const goal = num(P.profile.goalWeight);
  const roll = weightRolling7();
  const latest = roll.length ? roll[roll.length - 1].v : null;
  const delta = (latest != null && start != null) ? latest - start : null;
  const pct = (latest != null && start !== goal) ? clamp((start - latest) / (start - goal), 0, 1) : 0;
  const entries = weightSorted().slice().reverse();
  const list = entries.slice(0, 10).map(w => `<div class="hist-row"><span>${esc(fmtDateNum(w.d))}</span><strong>${fmt1(w.kg)} kg</strong><button type="button" class="icon-btn xs" data-act="weight-del" data-id="${esc(w.id)}" aria-label="Zmazať váženie">${icon('trash', 'ic-sm')}</button></div>`).join('');
  const ms = (key, kg) => `<span class="milestone ${P.achieved[key] ? 'on' : ''}">${P.achieved[key] ? '🏅' : '🔒'} ${kg}</span>`;

  return `<div class="stat-cards">
    <article class="card summary-card">
      <p class="eyebrow">7-dňový priemer</p>
      <p class="big-num">${latest != null ? fmt1(latest) : '—'} <small>kg</small></p>
      <p class="delta ${delta != null && delta < 0 ? 'down' : ''}">${delta != null ? `${delta <= 0 ? '−' : '+'}${fmt1(Math.abs(delta))} kg od štartu (${fmt1(start)} kg)` : `Štart: ${fmt1(start)} kg · cieľ: ${fmt1(goal)} kg`}</p>
      <div class="progress"><i style="width:${Math.round(pct * 100)}%"></i></div>
      <div class="row between"><span class="hint">Štart ${fmt1(start)} kg</span><span class="hint">Cieľ ${fmt1(goal)} kg</span></div>
      <div class="milestones">${ms('m25', '−2,5 kg')}${ms('m5', '−5 kg')}</div>
    </article>
    <article class="card chart-card">
      <div class="card-head wrap"><h3 class="card-title">Vývoj váhy</h3><span class="legend"><i class="lg-dot"></i> denné <i class="lg-line"></i> 7-dňový priemer <i class="lg-dash"></i> cieľ</span></div>
      <div class="chart" id="chartWeight"></div>
      <p class="hint">Váha kolíše podľa cyklu, soli aj spánku – preto sa pozeraj na 7-dňový priemer, nie na jeden deň. Váhu môžeš kedykoľvek vypnúť v Záloha &amp; nastavenia.</p>
    </article>
  </div>
  <div class="two-col">
    <article class="card">
      <div class="card-head"><h3 class="card-title">Zapísať váhu</h3></div>
      <form data-form="weight-add" class="form-inline" autocomplete="off">
        <label class="field"><span>Dátum</span><input class="input" type="date" name="d" value="${todayKey()}" max="${todayKey()}" required></label>
        <label class="field grow"><span>Váha (kg)</span><input class="input" type="number" name="kg" inputmode="decimal" step="0.1" min="35" max="250" placeholder="napr. 54,3" required></label>
        <button class="btn primary" type="submit">${icon('plus', 'ic-sm')} Zapísať</button>
      </form>
      <p class="hint">Váž sa pokojne aj viackrát týždenne – najlepšie ráno, na lačno. Priemer si Glow počíta sám.</p>
    </article>
    <article class="card">
      <div class="card-head"><h3 class="card-title">História vážení</h3><span class="count">${entries.length}</span></div>
      ${entries.length ? `<div class="hist-list">${list}</div>${entries.length > 10 ? `<p class="hint">Zobrazených posledných 10 z ${entries.length}.</p>` : ''}` : '<p class="empty small">Zatiaľ žiadne váženie. Prvý zápis je najväčší krok.</p>'}
    </article>
  </div>`;
}

function pokrokMiery() {
  const ms = measuresSorted();
  const latest = {}; const firstV = {};
  MEASURES.forEach(m => {
    const s = ms.filter(e => isNum(e[m.id]));
    if (s.length) { firstV[m.id] = s[0][m.id]; latest[m.id] = s[s.length - 1][m.id]; }
  });
  const cards = MEASURES.map(m => {
    const lv = latest[m.id], fv = firstV[m.id];
    const dl = (isNum(lv) && isNum(fv)) ? lv - fv : null;
    return `<article class="card measure-card">
      <p class="eyebrow">${m.label}</p>
      <p class="big-num small">${isNum(lv) ? fmt1(lv) : '—'} <small>cm</small></p>
      <p class="delta">${dl == null ? 'prvé meranie' : dl === 0 ? 'rovnako ako na začiatku' : `${dl < 0 ? '−' : '+'}${fmt1(Math.abs(dl))} cm od štartu`}</p>
    </article>`;
  }).join('');

  const selM = MEASURES.some(x => x.id === ui.measure) ? ui.measure : 'waist';
  const rows = ms.slice().reverse().slice(0, 8).map(e => `<div class="hist-row mrow"><span>${esc(fmtDateNum(e.d))}</span>${MEASURES.map(m => `<span>${isNum(e[m.id]) ? fmt1(e[m.id]) : '·'}</span>`).join('')}<button type="button" class="icon-btn xs" data-act="measure-del" data-id="${esc(e.id)}" aria-label="Zmazať meranie">${icon('trash', 'ic-sm')}</button></div>`).join('');

  return `<div class="measure-grid">${cards}</div>
  <article class="card chart-card">
    <div class="card-head wrap"><h3 class="card-title">Vývoj miery</h3>
      <div class="chips small">${MEASURES.map(m => `<button type="button" class="chip ${selM === m.id ? 'on' : ''}" data-act="measure-pick" data-m="${m.id}">${m.label}</button>`).join('')}</div>
    </div>
    <div class="chart" id="chartMeasure"></div>
    <p class="hint">Meraj ráno, na lačno, v spodnej bielizni a pásku neťahaj. Stačí raz za 2–4 týždne – vždy za rovnakých podmienok.</p>
  </article>
  <div class="two-col">
    <article class="card">
      <div class="card-head"><h3 class="card-title">Zapísať miery</h3></div>
      <form data-form="measure-add" class="measure-form" autocomplete="off">
        <label class="field"><span>Dátum</span><input class="input" type="date" name="d" value="${todayKey()}" max="${todayKey()}" required></label>
        <div class="measure-inputs">${MEASURES.map(m => `<label class="field"><span>${m.label} (cm)</span><input class="input" type="number" inputmode="decimal" name="${m.id}" step="0.1" min="20" max="200" placeholder="—"></label>`).join('')}</div>
        <button class="btn primary" type="submit">${icon('plus', 'ic-sm')} Uložiť miery</button>
      </form>
      <p class="hint">Vyplň len to, čo odmeriaš – ostatné nechaj prázdne.</p>
    </article>
    <article class="card">
      <div class="card-head"><h3 class="card-title">História meraní</h3><span class="count">${ms.length}</span></div>
      ${ms.length ? `<div class="hist-table"><div class="hist-row mrow head"><span>Dátum</span>${MEASURES.map(m => `<span>${m.label.slice(0, 3)}</span>`).join('')}<span></span></div>${rows}</div>${ms.length > 8 ? `<p class="hint">Zobrazených posledných 8 z ${ms.length}.</p>` : ''}` : '<p class="empty small">Zatiaľ žiadne meranie. Odmeraj sa a zapíš prvé čísla.</p>'}
    </article>
  </div>
  <p class="fine">Pás meraj v najužšom mieste, boky v najširšom. Čísla sú orientačné – dôležité je, ako ti sedí oblečenie a ako sa cítiš.</p>`;
}

function pokrokFotky() {
  const photos = P.photos.slice().sort((a, b) => (b.d || '').localeCompare(a.d || ''));
  let cmp = '';
  if (photos.length >= 2) {
    const validId = id => photos.some(p => p.id === id);
    const before = validId(P.compare.before) ? P.compare.before : '';
    const after = validId(P.compare.after) ? P.compare.after : '';
    const opts = sel => '<option value="">Vyber fotku…</option>' + photos.map(p => `<option value="${p.id}" ${p.id === sel ? 'selected' : ''}>${esc(fmtDateNum(p.d))}${p.caption ? ' – ' + esc(p.caption) : ''}</option>`).join('');
    const b = photos.find(p => p.id === before);
    const a = photos.find(p => p.id === after);
    const dd = b && a ? diffDays(b.d, a.d) : 0;
    cmp = `<article class="card compare-card">
      <div class="card-head wrap"><h3 class="card-title">Pred a po</h3><span class="pill soft">${photos.length} fotiek</span></div>
      <div class="compare-selects">
        <label class="field"><span>Predtým</span><select class="select" data-change="compare-before">${opts(before)}</select></label>
        <label class="field"><span>Teraz</span><select class="select" data-change="compare-after">${opts(after)}</select></label>
      </div>
      ${b && a ? `<div class="compare-grid">
          <figure><div class="photo-frame"><img data-photo="p:${b.id}" alt="Fotka predtým – ${esc(fmtDateNum(b.d))}"></div><figcaption>Predtým · ${esc(fmtDateNum(b.d))}</figcaption></figure>
          <figure><div class="photo-frame"><img data-photo="p:${a.id}" alt="Fotka teraz – ${esc(fmtDateNum(a.d))}"></div><figcaption>Teraz · ${esc(fmtDateNum(a.d))}</figcaption></figure>
        </div>
        ${dd > 0 ? `<p class="hint center">Medzi fotkami je ${dd} ${skPlural(dd, 'deň', 'dni', 'dní')}. Porovnávaj v rovnakom svetle a póze.</p>` : ''}`
        : '<p class="hint">Vyber dve fotky a uvidíš ich vedľa seba.</p>'}
    </article>`;
  }
  const gallery = photos.length ? `<div class="photo-grid">${photos.map(p => `<figure class="polaroid">
      <button type="button" class="photo-open" data-act="photo-view" data-kind="p" data-id="${p.id}" aria-label="Otvoriť fotku z ${esc(fmtDateNum(p.d))}"><img data-photo="p:${p.id}" alt="Fotka z ${esc(fmtDateNum(p.d))}"></button>
      <figcaption><span class="ph-date">${esc(fmtDateNum(p.d))}</span>${p.caption ? `<span class="ph-cap">${esc(p.caption)}</span>` : ''}</figcaption>
      <div class="ph-actions">
        <button type="button" class="icon-btn xs" data-act="photo-caption" data-kind="p" data-id="${p.id}" aria-label="Upraviť popis">${icon('edit', 'ic-sm')}</button>
        <button type="button" class="icon-btn xs" data-act="photo-del" data-kind="p" data-id="${p.id}" aria-label="Zmazať fotku">${icon('trash', 'ic-sm')}</button>
      </div>
    </figure>`).join('')}</div>` : '<div class="card empty"><div class="empty-emoji">📷</div><p>Zatiaľ tu nie je žiadna fotka. Ofoť sa – rovnaké svetlo, rovnaká póza, raz za 2–4 týždne.</p></div>';

  return `<div class="row between wrap gap-s">
      <p class="hint grow">Fotky sa ukladajú len v tomto zariadení (a v tvojej zálohe). Nikam sa neposielajú.</p>
      <label class="btn primary file-btn">${icon('camera', 'ic-sm')} Pridať fotku<input type="file" accept="image/*" multiple data-change="photo-input" data-kind="p" hidden></label>
    </div>
    ${cmp}
    ${gallery}
    <p class="fine">Nefoť sa denne. Stačí raz za 2–4 týždne, v rovnakom svetle a približne rovnakej póze.</p>`;
}

function pokrokSila() {
  const sel = BENCH.find(b => b.id === ui.bench) || BENCH[0];
  const entries = benchSorted(sel.id);
  const latest = entries.length ? entries[entries.length - 1].v : null;
  const best = entries.length ? Math.max.apply(null, entries.map(e => e.v)) : null;
  const first = entries.length ? entries[0].v : null;
  const delta = (latest != null && first != null) ? latest - first : null;
  const fmtV = v => sel.id === 'walk' ? Number(v).toLocaleString('sk-SK', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : fmt1(v);
  const list = entries.slice().reverse().map(e => `<div class="hist-row"><span>${esc(fmtDateNum(e.d))}</span><strong>${fmtV(e.v)} ${esc(sel.unit)}</strong><button type="button" class="icon-btn xs" data-act="bench-del" data-id="${esc(e.id)}" aria-label="Zmazať záznam">${icon('trash', 'ic-sm')}</button></div>`).join('');

  return `<article class="card">
      <div class="card-head wrap"><h3 class="card-title">Sila a kondícia</h3><div class="chips small">${BENCH.map(b => `<button type="button" class="chip ${sel.id === b.id ? 'on' : ''}" data-act="bench-pick" data-b="${b.id}">${esc(b.name)}</button>`).join('')}</div></div>
      <div class="bench-stats">
        <div><span class="eyebrow">Teraz</span><strong>${latest != null ? fmtV(latest) : '—'}</strong><small>${esc(sel.unit)}</small></div>
        <div><span class="eyebrow">Rekord</span><strong>${best != null ? fmtV(best) : '—'}</strong><small>${esc(sel.unit)}</small></div>
        <div><span class="eyebrow">Od prvého testu</span><strong>${delta != null ? `${delta > 0 ? '+' : delta < 0 ? '−' : ''}${fmtV(Math.abs(delta))}` : '—'}</strong><small>${delta != null ? esc(sel.unit) : ''}</small></div>
      </div>
      <div class="chart" id="chartBench"></div>
      <p class="hint">${esc(sel.tip)}</p>
    </article>
    <div class="two-col">
      <article class="card">
        <div class="card-head"><h3 class="card-title">Zapísať test</h3></div>
        <form data-form="bench-add" class="form-inline wrap" autocomplete="off">
          <label class="field grow"><span>Test</span><select class="select" name="test">${BENCH.map(b => `<option value="${b.id}" ${b.id === sel.id ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}</select></label>
          <label class="field"><span>Hodnota (${esc(sel.unit)})</span><input class="input" type="number" name="v" inputmode="decimal" step="${sel.step}" min="0" placeholder="${esc(sel.ph)}" required></label>
          <label class="field"><span>Dátum</span><input class="input" type="date" name="d" value="${todayKey()}" max="${todayKey()}" required></label>
          <button class="btn primary" type="submit">${icon('plus', 'ic-sm')} Zapísať</button>
        </form>
        <p class="hint">Testuj každé 4–6 týždňov, vždy za rovnakých podmienok. Ak sa ti dnes nechce, pokojne vynechaj – nie je to skúška.</p>
      </article>
      <article class="card">
        <div class="card-head"><h3 class="card-title">História: ${esc(sel.name)}</h3><span class="count">${entries.length}</span></div>
        ${entries.length ? `<div class="hist-list">${list}</div>` : '<p class="empty small">Zatiaľ žiadny záznam pre tento test.</p>'}
      </article>
    </div>`;
}

function pokrokVitazstva() {
  const wins = (P.wins || []).slice().sort((a, b) => (b.d || '').localeCompare(a.d || ''));
  return `<div class="two-col">
    <article class="card">
      <div class="card-head"><h3 class="card-title">Pridať víťazstvo</h3></div>
      <form data-form="win-add" class="form-inline wrap" autocomplete="off">
        <label class="field grow"><span>Čo sa ti podarilo?</span><input class="input" name="text" maxlength="120" placeholder="Napr. vyšla som schody bez zadýchania" required></label>
        <label class="field"><span>Dátum</span><input class="input" type="date" name="d" value="${todayKey()}" max="${todayKey()}" required></label>
        <button class="btn primary" type="submit">${icon('plus', 'ic-sm')} Pridať</button>
      </form>
      <p class="hint">Víťazstvá, ktoré váha neukáže: lepšia nálada, viac energie, oblečenie, ktoré sedí, schody bez zadýchania, silnejší plank…</p>
    </article>
    <article class="card">
      <div class="card-head"><h3 class="card-title">Moje víťazstvá</h3><span class="count">${wins.length}</span></div>
      ${wins.length ? `<ul class="win-list">${wins.map(w => `<li><span class="win-ico" aria-hidden="true">✨</span><div><p>${esc(w.text)}</p><small>${esc(fmtDateNum(w.d))}</small></div><button type="button" class="icon-btn xs" data-act="win-del" data-id="${esc(w.id)}" aria-label="Zmazať víťazstvo">${icon('trash', 'ic-sm')}</button></li>`).join('')}</ul>` : '<p class="empty small">Zatiaľ tu nič nie je. Čakáme na prvé – a ono príde. 🩷</p>'}
    </article>
  </div>`;
}

/* ============================================================
   SEKCIA: NÁVYKY
   ============================================================ */
function viewNavyky() {
  const k = todayKey(); const wk = weekKeys(k); const curStart = wk[0];
  const habits = P.habits || [];
  const earliest = habits.length ? habits.map(firstCountedWeek).sort()[0] : null;
  const warmup = !!(earliest && curStart < earliest);

  const habitCards = habits.map(h => {
    const st = habitStats(h); const cnt = habitWeekCount(h.id, wk);
    const inWarm = curStart < firstCountedWeek(h);
    const dots = wk.map(dk => {
      const on = habitDone(h.id, dk); const future = dk > k; const wd = parseKey(dk).getDay();
      return `<div class="hd-cell"><span class="hd-day">${WEEKDAYS_SHORT[wd]}</span><button type="button" class="hd-dot ${on ? 'on' : ''} ${dk === k ? 'today' : ''}" data-act="habit-day" data-h="${esc(h.id)}" data-k="${dk}" ${future ? 'disabled' : ''} aria-pressed="${on}" aria-label="${esc(h.name)} – ${esc(fmtDateNum(dk))}" ${future ? 'tabindex="-1"' : ''}>${on ? icon('check', 'ic-xs') : ''}</button></div>`;
    }).join('');
    return `<article class="card habit-card">
      <div class="habit-head">
        <span class="habit-emoji" aria-hidden="true">${esc(h.emoji || '🌸')}</span>
        <div class="habit-title"><h3 class="card-title">${esc(h.name)}</h3><p class="hint">${cnt} z ${h.target} tento týždeň${inWarm ? ' · rozbiehame' : ''}</p></div>
        <span class="streak" title="Séria splnených týždňov">🔥 ${st.streak} ${skPlural(st.streak, 'týždeň', 'týždne', 'týždňov')}</span>
      </div>
      <div class="habit-dots">${dots}</div>
      <div class="habit-foot"><span class="hint">Rekord: ${st.best} ${skPlural(st.best, 'týždeň', 'týždne', 'týždňov')}</span><button type="button" class="link-btn" data-act="habit-edit" data-id="${esc(h.id)}">${icon('edit', 'ic-xs')} Upraviť</button></div>
    </article>`;
  }).join('');

  const active = activeWeeksCount();
  const rewards = P.rewards.slice().sort((a, b) => a.weeks - b.weeks);
  const nextR = rewards.find(r => !r.claimed && active < r.weeks);
  const rewardRows = rewards.map(r => {
    const unlocked = active >= r.weeks; const left = Math.max(0, r.weeks - active);
    return `<div class="reward-row ${unlocked ? 'unlocked' : ''} ${r.claimed ? 'claimed' : ''}">
      <span class="reward-ico" aria-hidden="true">${r.claimed ? '✓' : unlocked ? '🎁' : icon('lock', 'ic-sm')}</span>
      <div class="reward-body"><p>${esc(r.text)}</p><small>${r.weeks} ${skPlural(r.weeks, 'aktívny týždeň', 'aktívne týždne', 'aktívnych týždňov')}${r.claimed ? ' · využité' : unlocked ? ' · odomknuté' : ` · ešte ${left}`}</small></div>
      ${r.claimed ? '' : unlocked ? `<button type="button" class="btn soft small" data-act="reward-claim" data-id="${esc(r.id)}">Užiť si ju</button>` : ''}
      <button type="button" class="icon-btn xs" data-act="reward-del" data-id="${esc(r.id)}" aria-label="Odstrániť odmenu">${icon('x', 'ic-sm')}</button>
    </div>`;
  }).join('');

  return `<section class="view view-navyky">
    ${pageHead('Návyky', 'Malé návyky, <em>veľké zmeny</em>', 'Nejde o dokonalosť. Rozhoduje, čo urobíš po dni, keď ti to nevyšlo.')}
    ${warmup ? `<article class="banner soft"><span aria-hidden="true">🌱</span><div>Tento týždeň je rozbiehací – plné hodnotenie začína od <strong>${esc(fmtDateNum(earliest))}</strong>. Zatiaľ si len zvykaj, nič sa nepočíta.</div></article>` : ''}
    <div class="section-head"><h3 class="card-title">Moje návyky</h3><button type="button" class="btn soft small" data-act="habit-add">${icon('plus', 'ic-sm')} Pridať návyk</button></div>
    <div class="habit-cards">${habitCards || '<div class="card empty"><p>Zatiaľ žiadne návyky. Pridaj si napríklad „Pohyb 30 min“ 4× za týždeň.</p></div>'}</div>

    <article class="card rewards-card">
      <div class="card-head wrap">
        <div><h3 class="card-title">Malé odmeny</h3><p class="hint">Aktívny týždeň = aspoň 3 splnené návyky. Odmenu si vyber ty – a je len tvoja.</p></div>
        <button type="button" class="btn soft small" data-act="reward-add">${icon('plus', 'ic-sm')} Pridať odmenu</button>
      </div>
      <div class="reward-progress">
        <div class="row between wrap"><span class="hint">Máš <strong>${active}</strong> ${skPlural(active, 'aktívny týždeň', 'aktívne týždne', 'aktívnych týždňov')}</span>${nextR ? `<span class="hint">Do ďalšej odmeny: ${nextR.weeks - active} ${skPlural(nextR.weeks - active, 'týždeň', 'týždne', 'týždňov')}</span>` : '<span class="hint">Všetky odmeny sú odomknuté 🎉</span>'}</div>
        ${nextR ? `<div class="progress lav"><i style="width:${clamp(Math.round(active / nextR.weeks * 100), 0, 100)}%"></i></div>` : ''}
      </div>
      <div class="reward-list">${rewardRows}</div>
    </article>
    <p class="fine">Séria sa počíta na celé týždne (pondelok – nedeľa). Vynechaný deň ťa nevyhodí – dôležité je, čo urobíš do konca týždňa.</p>
  </section>`;
}

/* ============================================================
   SEKCIA: VISION BOARD
   ============================================================ */
function viewVision() {
  const v = P.vision || { goals: [], rules: [], letter: '' };
  const goals = v.goals || [];
  const rules = v.rules || [];
  const photos = (P.vphoto || []).slice().sort((a, b) => (b.d || '').localeCompare(a.d || ''));

  const goalCards = goals.map(g => `<article class="card goal-card">
      <div class="goal-top"><span class="goal-spark" aria-hidden="true">✦</span><div class="row gap-xs"><button type="button" class="icon-btn xs" data-act="goal-edit" data-id="${g.id}" aria-label="Upraviť cieľ">${icon('edit', 'ic-sm')}</button><button type="button" class="icon-btn xs" data-act="goal-del" data-id="${g.id}" aria-label="Zmazať cieľ">${icon('trash', 'ic-sm')}</button></div></div>
      <h3 class="goal-title">${esc(g.title)}</h3>
      ${g.why ? `<p class="goal-why">${esc(g.why)}</p>` : ''}
      ${g.date ? `<span class="pill soft">${esc(dateGoalLabel(g.date))}</span>` : ''}
    </article>`).join('');

  const gallery = photos.length ? `<div class="vision-masonry">${photos.map((p, i) => `<figure class="vp ${i % 3 === 1 ? 'tilt-r' : 'tilt-l'}">
      <button type="button" class="photo-open" data-act="photo-view" data-kind="v" data-id="${p.id}" aria-label="Otvoriť obrázok"><img data-photo="v:${p.id}" alt="${esc(p.caption || 'Inšpirácia')}"></button>
      ${p.caption ? `<figcaption>${esc(p.caption)}</figcaption>` : ''}
      <div class="ph-actions"><button type="button" class="icon-btn xs" data-act="photo-caption" data-kind="v" data-id="${p.id}" aria-label="Upraviť popis">${icon('edit', 'ic-sm')}</button><button type="button" class="icon-btn xs" data-act="photo-del" data-kind="v" data-id="${p.id}" aria-label="Zmazať obrázok">${icon('trash', 'ic-sm')}</button></div>
    </figure>`).join('')}</div>` : '<div class="card empty dream-empty"><div class="empty-emoji">🌙</div><p>Nahraj si sem obrázky, ktoré ťa ťahajú dopredu – miesto, outfit, jedlo, telo, v ktorom sa chceš cítiť. Nie je to márnosť; je to tvoj smer.</p></div>';

  return `<section class="view view-vision">
    ${pageHead('Vision board', 'Čo uvidíš, <em>tomu uveríš</em>', 'Tvoje ciele, pravidlá a obrázky na jednom mieste. Pokojne ich časom meň – aj ty sa meníš.')}
    <div class="section-head"><h3 class="card-title">Moje ciele</h3><button type="button" class="btn soft small" data-act="goal-add">${icon('plus', 'ic-sm')} Pridať cieľ</button></div>
    <div class="goal-grid">${goalCards || '<div class="card empty"><p>Zatiaľ žiadne ciele. Pridaj si ten najväčší – a potom ďalšie.</p></div>'}</div>

    <article class="card rules-card">
      <div class="card-head"><h3 class="card-title">Moje pravidlá</h3><button type="button" class="btn ghost small" data-act="rules-edit">${icon('edit', 'ic-sm')} Upraviť</button></div>
      <ul class="rules-list">${rules.map(r => `<li>${esc(r)}</li>`).join('')}</ul>
    </article>

    ${motivGallery()}

    <div class="section-head"><h3 class="card-title">Nástenná koláž</h3><label class="btn primary small file-btn">${icon('camera', 'ic-sm')} Pridať obrázok<input type="file" accept="image/*" multiple data-change="photo-input" data-kind="v" hidden></label></div>
    ${gallery}

    <article class="card letter-card">
      <div class="card-head"><h3 class="card-title">List pre budúcu seba</h3><span class="pill soft">nepovinné</span></div>
      <p class="hint">Napíš si, prečo si to začala a ako sa chceš cítiť. Keď bude ťažký deň, prečítaj si to.</p>
      <textarea class="textarea" data-change="letter" rows="5" maxlength="1200" placeholder="Milá ja, o pár mesiacov…">${esc(v.letter || '')}</textarea>
    </article>
  </section>`;
}

/* ============================================================
   SEKCIA: ZÁLOHA & NASTAVENIA
   ============================================================ */
function gymOptions(sel) {
  return [1, 2, 3, 4, 5, 6, 0].map(d => `<option value="${d}" ${Number(d) === Number(sel) ? 'selected' : ''}>${WEEKDAYS[d]}</option>`).join('');
}

function viewZaloha() {
  const p = P.profile; const lb = P.settings.lastBackup;
  let banner;
  if (!lb) banner = '<article class="banner warn"><span aria-hidden="true">🩷</span><div><strong>Ešte si nezálohovala.</strong> Dáta sú len v tomto prehliadači – ak ho vyčistíš, zmiznú. Stiahni si zálohu.</div></article>';
  else if (backupNeeded()) {
    const dd = diffDays(lb, todayKey());
    banner = `<article class="banner warn"><span aria-hidden="true">🩷</span><div>Posledná záloha bola ${esc(fmtDateNum(lb))} – to je ${dd} ${skPlural(dd, 'deň', 'dni', 'dní')}. Stiahni si novú.</div></article>`;
  } else banner = `<article class="banner soft"><span aria-hidden="true">✓</span><div>Záloha je aktuálna (naposledy ${esc(fmtDateNum(lb))}).</div></article>`;

  const gyms = Array.from(new Set((P.plan.gymDays || [1, 4]).map(Number))).sort((a, b) => ordDay(a) - ordDay(b));
  const g1 = gyms[0] != null ? gyms[0] : 1;
  const g2 = gyms[1] != null ? gyms[1] : 4;

  return `<section class="view view-zaloha">
    ${pageHead('Záloha', 'Záloha a <em>nastavenia</em>', 'Tvoje dáta sú len u teba. Tu si ich môžeš poistiť, preniesť aj upraviť si profil.')}
    ${banner}
    <div class="two-col">
      <article class="card backup-card">
        <h3 class="card-title">Záloha a export</h3>
        <p>Všetko, čo v Glow máš – váhu, miery, fotky, návyky, ciele aj nastavenia – si môžeš stiahnuť do jedného súboru. Záloha obsahuje aj fotky.</p>
        <div class="btn-row">
          <button type="button" class="btn primary" data-act="export-json">${icon('download', 'ic-sm')} Stiahnuť zálohu (.json)</button>
          <button type="button" class="btn soft" data-act="export-csv">Export váhy a mier (.csv)</button>
        </div>
        <hr class="sep">
        <h4 class="mini-title">Obnoviť zo zálohy</h4>
        <p class="hint">Import nahradí všetky aktuálne dáta v tomto prehliadači. Pred importom si radšej najprv stiahni aktuálnu zálohu.</p>
        <label class="btn soft file-btn">${icon('upload', 'ic-sm')} Vybrať súbor zálohy<input type="file" accept="application/json,.json" data-change="import-file" hidden></label>
      </article>
      <article class="card privacy-card">
        <h3 class="card-title">Súkromie</h3>
        <ul class="tick-list">
          <li>${icon('check', 'ic-sm')}<span>Všetky dáta sú len v tomto prehliadači (localStorage) a fotky v IndexedDB.</span></li>
          <li>${icon('check', 'ic-sm')}<span>Žiadny účet, cloud, analytika ani reklamy. Nič sa nikam neposiela.</span></li>
          <li>${icon('check', 'ic-sm')}<span>Funguje aj offline a dá sa nainštalovať na plochu iPhonu.</span></li>
          <li>${icon('check', 'ic-sm')}<span>Medzi telefónom a počítačom sa dáta neprenášajú samé – použi zálohu. Ak vymažeš dáta prehliadača, zmiznú aj tu.</span></li>
        </ul>
      </article>
    </div>

    <article class="card">
      <h3 class="card-title">Profil a nastavenia</h3>
      <form data-form="profile-save" class="settings-form" autocomplete="off">
        <div class="form-grid">
          <label class="field"><span>Meno / prezývka</span><input class="input" name="name" maxlength="24" value="${esc(p.name || '')}" placeholder="napr. Renátka"></label>
          <label class="field"><span>Vek</span><input class="input" type="number" name="age" min="14" max="99" value="${numAttr(p.age)}" required><em>rokov</em></label>
          <label class="field"><span>Výška</span><input class="input" type="number" name="height" min="120" max="220" value="${numAttr(p.height)}" required><em>cm</em></label>
          <label class="field"><span>Štartová váha</span><input class="input" type="number" name="startWeight" step="0.1" min="35" max="250" value="${numAttr(p.startWeight)}" required><em>kg</em></label>
          <label class="field"><span>Cieľová váha</span><input class="input" type="number" name="goalWeight" step="0.1" min="35" max="250" value="${numAttr(p.goalWeight)}" required><em>kg</em></label>
          <label class="field"><span>Dátum štartu</span><input class="input" type="date" name="startDate" value="${esc(p.startDate)}" required></label>
          <label class="field"><span>Denný cieľ kalórií</span><input class="input" type="number" name="kcalGoal" min="1000" max="4000" step="10" value="${numAttr(p.kcalGoal)}" required><em>kcal</em></label>
          <label class="field"><span>Denný cieľ bielkovín</span><input class="input" type="number" name="proteinGoal" min="40" max="250" step="1" value="${numAttr(p.proteinGoal)}" required><em>g</em></label>
          <label class="field"><span>Pitný režim</span><input class="input" type="number" name="waterL" min="1" max="5" step="0.1" value="${numAttr((num(p.waterGoal) || 2000) / 1000)}" required><em>l</em></label>
          <label class="field"><span>Cieľ krokov</span><input class="input" type="number" name="stepsGoal" min="1000" max="30000" step="500" value="${numAttr(p.stepsGoal)}" required><em>krokov</em></label>
          <label class="field"><span>Cieľ spánku</span><input class="input" type="number" name="sleepGoal" min="5" max="12" step="0.5" value="${numAttr(p.sleepGoal)}" required><em>h</em></label>
          <label class="field check-field"><input type="checkbox" name="trackWeight" ${p.trackWeight ? 'checked' : ''}><span>Sledovať váhu</span></label>
        </div>
        <div class="plan-days">
          <p class="mini-title">Dni s trénerom (fitko)</p>
          <div class="form-inline wrap">
            <label class="field"><span>Prvý deň</span><select class="select" name="gym1">${gymOptions(g1)}</select></label>
            <label class="field"><span>Druhý deň</span><select class="select" name="gym2">${gymOptions(g2)}</select></label>
            <p class="hint grow">Ostatné dni sa doplnia automaticky: chôdza, pilates, strečing, dlhšia chôdza a oddych.</p>
          </div>
        </div>
        <div class="btn-row"><button class="btn primary" type="submit">Uložiť nastavenia</button></div>
      </form>
    </article>

    <article class="card danger-card">
      <h3 class="card-title">Vymazať všetko</h3>
      <p class="hint">Zmaže všetky dáta v tomto prehliadači – váhu, miery, fotky, návyky, ciele aj nastavenia. Ak máš zálohu, dá sa to vrátiť.</p>
      <button type="button" class="btn danger" data-act="reset-all">${icon('trash', 'ic-sm')} Vymazať všetky dáta</button>
    </article>
    <p class="fine center">Glow · osobný wellness denník · všetko po slovensky · verzia 1.0</p>
  </section>`;
}

/* ============================================================
   TRÉNINGOVÝ REŽIM (session)
   ============================================================ */
let sess = null;
let restIv = null;

function clearRest() { if (restIv) { clearInterval(restIv); restIv = null; } }

function ensureRestTick() {
  const bar = $('#restBar');
  if (!bar || !sess || !sess.restEnd) { clearRest(); return; }
  clearRest();
  const tick = () => {
    const el = $('#restBar');
    if (!el || !sess) { clearRest(); return; }
    const leftMs = (sess.restEnd || 0) - Date.now();
    const left = Math.max(0, Math.ceil(leftMs / 1000));
    const time = $('#restTime'); const fill = $('#restFill'); const label = $('#restLabel');
    if (time) time.textContent = `${Math.floor(left / 60)}:${pad2(left % 60)}`;
    if (fill) fill.style.width = `${clamp(Math.round(left / Math.max(1, sess.restTotal || 60) * 100), 0, 100)}%`;
    if (label) label.textContent = left > 0 ? 'Oddych' : 'Môžeš pokračovať 💪';
  };
  restIv = setInterval(tick, 250);
  tick();
}

function startSession(wid, k) {
  const w = D.planWorkouts[wid];
  if (!w || !w.exercises || !w.exercises.length) return;
  sess = { wid, k, ei: 0, done: w.exercises.map(e => Array(e.sets).fill(false)), restEnd: 0, restTotal: 60 };
  const target = '#/trening/' + wid;
  if (location.hash === target) render(); else location.hash = target;
}

function finishSession() {
  if (!sess) return;
  const wid = sess.wid; const k = sess.k;
  const d = day(k, true);
  if (!d.done.includes(wid)) d.done.push(wid);
  if (habitsHas('pohyb')) d.habits.pohyb = true;
  save();
  const w = D.planWorkouts[wid];
  ui.lastDone = { wid, k, name: w.name };
  sess = null; clearRest();
  const target = '#/trening-hotovo';
  if (location.hash === target) render(); else location.hash = target;
}

function sessionDoneSets() {
  if (!sess) return 0;
  return sess.done.reduce((n, arr) => n + arr.filter(Boolean).length, 0);
}
function sessionTotalSets() {
  if (!sess) return 0;
  const w = D.planWorkouts[sess.wid];
  return w.exercises.reduce((n, e) => n + e.sets, 0);
}

function viewTrening() {
  if (!sess) {
    return `<section class="view view-session"><div class="card center session-lost">
      <div class="empty-emoji">🌸</div>
      <h2 class="h2">Tréning sa prerušil</h2>
      <p class="sub">Nevadí – spusti ho znova z plánu. Tentokrát ho dokončíš.</p>
      <a class="btn primary" href="#/plan">Späť na plán</a>
    </div></section>`;
  }
  const w = D.planWorkouts[sess.wid];
  const ex = w.exercises[sess.ei];
  const total = w.exercises.length;
  const isLast = sess.ei === total - 1;
  const arr = sess.done[sess.ei];
  const allDone = arr.every(Boolean);
  const doneSets = sessionDoneSets(); const totalSets = sessionTotalSets();
  const pct = totalSets ? Math.round(doneSets / totalSets * 100) : 0;
  const t = (D.planTypes && D.planTypes[w.type]) || { label: w.type, emoji: '✨', tone: 'cream' };

  const setBtns = Array.from({ length: ex.sets }, (_, i) => `<button type="button" class="set-btn ${arr[i] ? 'on' : ''}" data-act="session-set" data-s="${i}" aria-pressed="${arr[i]}"><span class="set-dot">${arr[i] ? icon('check', 'ic-sm') : i + 1}</span><span>${ex.sets > 1 ? `Séria ${i + 1}` : 'Hotovo'}</span></button>`).join('');

  const restBar = sess.restEnd ? `<div id="restBar" class="rest-bar">
      <div class="rest-info"><span class="eyebrow" id="restLabel">Oddych</span><strong id="restTime">1:00</strong></div>
      <div class="rest-progress"><i id="restFill"></i></div>
      <div class="rest-actions"><button type="button" class="btn soft small" data-act="rest-add" data-sec="15">+15 s</button><button type="button" class="btn ghost small" data-act="rest-skip">Preskočiť</button></div>
    </div>` : '';

  return `<section class="view view-session">
    <div class="sess-top">
      <button type="button" class="icon-btn" data-act="session-close" aria-label="Ukončiť tréning">${icon('x')}</button>
      <div class="sess-title"><span class="eyebrow">${t.emoji} ${esc(t.label)}</span><strong>${esc(w.name)}</strong></div>
      <span class="sess-count">${sess.ei + 1} / ${total}</span>
    </div>
    <div class="progress thin"><i style="width:${pct}%"></i></div>

    <article class="card sess-card">
      <p class="eyebrow">Cvik ${sess.ei + 1} z ${total}</p>
      <h2 class="h2">${esc(ex.name)}</h2>
      <p class="meta"><span class="pill soft">${ex.sets} ${skPlural(ex.sets, 'séria', 'série', 'sérií')}</span><span class="pill soft">${esc(ex.reps)}</span></p>
      ${exDemo(ex.k, true)}
      <div class="easy-box"><span class="easy-label">Ľahšia verzia</span><p>${esc(ex.easy)}</p></div>
      ${ex.tip ? `<p class="sess-tip">${esc(ex.tip)}</p>` : ''}
      <div class="set-grid">${setBtns}</div>
      ${allDone ? `<div class="sess-next"><p class="hint">${isLast ? 'Posledný cvik máš za sebou. Dokonči to?' : 'Tento cvik máš hotový. Ideš ďalej!'}</p><button type="button" class="btn primary big" data-act="session-next">${isLast ? 'Dokončiť tréning 🩷' : 'Ďalší cvik →'}</button></div>` : '<p class="hint center">Označ série, ktoré si dala. Oddych si môžeš predĺžiť alebo preskočiť.</p>'}
    </article>
    ${restBar}
    <p class="fine center">Keď sa ozve ostrá bolesť, prestaň. Ľahšia verzia je vždy v poriadku.</p>
  </section>`;
}

function viewHotovo() {
  const ld = ui.lastDone;
  return `<section class="view view-hotovo"><div class="card done-card">
    <div class="done-glow" aria-hidden="true">🩷</div>
    <p class="eyebrow">Hotovo</p>
    <h1 class="h1">Tréning máš <em>za sebou</em></h1>
    <p class="sub">${ld ? `${esc(ld.name)} · ${esc(fmtDateLong(ld.k))}` : ''}</p>
    <p class="done-text">Dnešný pohyb sa počíta. Si o krok bližšie k tomu, ako sa chceš cítiť. Daj si vodu, poriadne sa natiahni a dopraj si oddych.</p>
    <p class="quote-text center">„${esc((D.quotes || [''])[quoteIndex()])}“</p>
    <div class="btn-row center"><a class="btn primary" href="#/plan">Späť na plán</a><a class="btn soft" href="#/">Dnes</a></div>
  </div></section>`;
}

/* ============================================================
   MODÁLNE OKNÁ
   ============================================================ */
function openWelcome() {
  openModal(`<div class="welcome">
    <div class="welcome-logo">glow <span aria-hidden="true">✦</span></div>
    <p class="eyebrow">Tvoj osobný wellness denník</p>
    <h2 class="h2">Vitaj! <em>Poďme na to</em></h2>
    <p class="sub">Všetko, čo sem napíšeš, zostáva len v tomto prehliadači – žiadny účet, žiadny cloud. Ako ťa mám oslovovať?</p>
    <form data-form="welcome" class="modal-form" autocomplete="off">
      <label class="field"><span>Meno alebo prezývka (nepovinné)</span><input class="input" name="name" maxlength="24" value="${esc(P.profile.name || '')}" placeholder="napr. Renátka"></label>
      <div class="modal-actions"><button type="button" class="btn ghost" data-act="welcome-skip">Preskočiť</button><button type="submit" class="btn primary">Začíname 🩷</button></div>
    </form>
  </div>`);
}

function habitModal(h) {
  const editing = !!h;
  const target = editing ? h.target : 4;
  const emoji = editing ? (h.emoji || '🌸') : '🌸';
  openModal(`<div class="modal-head"><h3 class="h3">${editing ? 'Upraviť návyk' : 'Nový návyk'}</h3><button type="button" class="icon-btn" data-act="modal-close" aria-label="Zavrieť">${icon('x')}</button></div>
    <form data-form="${editing ? 'habit-edit' : 'habit-add'}" class="modal-form" autocomplete="off">
      ${editing ? `<input type="hidden" name="id" value="${esc(h.id)}">` : ''}
      <label class="field"><span>Názov</span><input class="input" name="name" maxlength="40" value="${editing ? esc(h.name) : ''}" placeholder="napr. 10 min pre seba" required></label>
      <div class="form-inline">
        <label class="field emoji-field"><span>Emoji</span><input class="input" name="emoji" maxlength="4" value="${esc(emoji)}"></label>
        <label class="field grow"><span>Koľkokrát za týždeň?</span><select class="select" name="target">${[1, 2, 3, 4, 5, 6, 7].map(n => `<option value="${n}" ${n === target ? 'selected' : ''}>${n}× za týždeň</option>`).join('')}</select></label>
      </div>
      <p class="hint">Cieľ je týždenný, nie denný – vynechaný deň ťa tak nevykoľají. Séria sa počíta z celých týždňov.</p>
      <div class="modal-actions">
        ${editing ? `<button type="button" class="btn ghost danger-text" data-act="habit-remove" data-id="${esc(h.id)}">Zmazať</button>` : ''}
        <span class="grow"></span>
        <button type="button" class="btn ghost" data-act="modal-close">Zrušiť</button>
        <button type="submit" class="btn primary">${editing ? 'Uložiť' : 'Pridať návyk'}</button>
      </div>
    </form>`);
}

function rewardModal() {
  openModal(`<div class="modal-head"><h3 class="h3">Nová odmena</h3><button type="button" class="icon-btn" data-act="modal-close" aria-label="Zavrieť">${icon('x')}</button></div>
    <form data-form="reward-add" class="modal-form" autocomplete="off">
      <label class="field"><span>Odmena</span><input class="input" name="text" maxlength="90" placeholder="napr. Nové ponožky na pilates" required></label>
      <label class="field"><span>Po koľkých aktívnych týždňoch?</span><input class="input" type="number" name="weeks" min="1" max="104" step="1" value="4" required></label>
      <p class="hint">Aktívny týždeň = aspoň 3 splnené návyky. Odmena sa odomkne, keď ich máš za sebou.</p>
      <div class="modal-actions"><button type="button" class="btn ghost" data-act="modal-close">Zrušiť</button><button type="submit" class="btn primary">Pridať odmenu</button></div>
    </form>`);
}

function goalModal(g) {
  openModal(`<div class="modal-head"><h3 class="h3">${g ? 'Upraviť cieľ' : 'Nový cieľ'}</h3><button type="button" class="icon-btn" data-act="modal-close" aria-label="Zavrieť">${icon('x')}</button></div>
    <form data-form="${g ? 'goal-edit' : 'goal-add'}" class="modal-form" autocomplete="off">
      ${g ? `<input type="hidden" name="id" value="${esc(g.id)}">` : ''}
      <label class="field"><span>Cieľ</span><input class="input" name="title" maxlength="80" value="${g ? esc(g.title) : ''}" placeholder="napr. Cítim sa vo svojej koži" required></label>
      <label class="field"><span>Prečo je pre mňa dôležitý?</span><textarea class="textarea" name="why" rows="3" maxlength="240" placeholder="Čo mi to prinesie?">${g ? esc(g.why || '') : ''}</textarea></label>
      <label class="field"><span>Do kedy (nepovinné)</span><input class="input" type="date" name="date" value="${g && g.date ? esc(g.date) : ''}"></label>
      <div class="modal-actions"><button type="button" class="btn ghost" data-act="modal-close">Zrušiť</button><button type="submit" class="btn primary">Uložiť</button></div>
    </form>`);
}

function rulesModal() {
  openModal(`<div class="modal-head"><h3 class="h3">Moje pravidlá</h3><button type="button" class="icon-btn" data-act="modal-close" aria-label="Zavrieť">${icon('x')}</button></div>
    <form data-form="rules-edit" class="modal-form">
      <p class="hint">Každé pravidlo na nový riadok. Napríklad: „Nikdy nevynechám dvakrát po sebe.“</p>
      <textarea class="textarea" name="rules" rows="8" maxlength="900">${esc((P.vision.rules || []).join('\n'))}</textarea>
      <div class="modal-actions"><button type="button" class="btn ghost" data-act="modal-close">Zrušiť</button><button type="submit" class="btn primary">Uložiť</button></div>
    </form>`);
}

function captionModal(kind, id) {
  const list = kind === 'p' ? P.photos : P.vphoto;
  const p = list.find(x => x.id === id); if (!p) return;
  openModal(`<div class="modal-head"><h3 class="h3">Popis fotky</h3><button type="button" class="icon-btn" data-act="modal-close" aria-label="Zavrieť">${icon('x')}</button></div>
    <form data-form="caption-edit" class="modal-form" autocomplete="off">
      <input type="hidden" name="kind" value="${kind}"><input type="hidden" name="id" value="${esc(id)}">
      <label class="field"><span>Popis (nepovinný)</span><input class="input" name="caption" maxlength="80" value="${esc(p.caption || '')}" placeholder="napr. prvý týždeň"></label>
      <div class="modal-actions"><button type="button" class="btn ghost" data-act="modal-close">Zrušiť</button><button type="submit" class="btn primary">Uložiť</button></div>
    </form>`);
}

function photoModal(kind, id) {
  const list = kind === 'p' ? P.photos : P.vphoto;
  const p = list.find(x => x.id === id); if (!p) return;
  openModal(`<div class="modal-head"><h3 class="h3">${esc(fmtDateNum(p.d))}</h3><button type="button" class="icon-btn" data-act="modal-close" aria-label="Zavrieť">${icon('x')}</button></div>
    <div class="photo-view"><img data-photo="${kind}:${esc(id)}" alt="${esc(p.caption || 'Fotka')}"></div>
    ${p.caption ? `<p class="modal-text center">${esc(p.caption)}</p>` : ''}
    <div class="modal-actions">
      <button type="button" class="btn ghost" data-act="photo-caption" data-kind="${kind}" data-id="${esc(id)}">${icon('edit', 'ic-sm')} Popis</button>
      <button type="button" class="btn ghost danger-text" data-act="photo-del" data-kind="${kind}" data-id="${esc(id)}">${icon('trash', 'ic-sm')} Zmazať</button>
      <span class="grow"></span>
      <button type="button" class="btn primary" data-act="modal-close">Zavrieť</button>
    </div>`);
}

/* ============================================================
   EXPORT / IMPORT
   ============================================================ */
async function exportJSON() {
  try {
    const photos = {};
    const keys = [...P.photos.map(p => 'p:' + p.id), ...P.vphoto.map(p => 'v:' + p.id)];
    for (const key of keys) {
      try { const b = await idbGet(key); if (b) photos[key] = await blobToDataURL(b); } catch (e) {}
    }
    P.settings.lastBackup = todayKey();
    save();
    const payload = { app: 'glow', version: 1, exportedAt: new Date().toISOString(), data: P, photos };
    downloadBlob(`glow-zaloha-${todayKey()}.json`, new Blob([JSON.stringify(payload)], { type: 'application/json' }));
    toast('Záloha stiahnutá 🩷');
    render();
  } catch (e) { console.warn(e); toast('Zálohu sa nepodarilo vytvoriť.'); }
}

function exportCSV() {
  const lines = [];
  lines.push('Váha'); lines.push('Dátum;Váha (kg)');
  weightSorted().forEach(w => lines.push(`${w.d};${String(w.kg).replace('.', ',')}`));
  lines.push(''); lines.push('Miery'); lines.push('Dátum;Pás (cm);Boky (cm);Stehno (cm);Paža (cm);Hrudník (cm)');
  measuresSorted().forEach(e => lines.push(`${e.d};${MEASURES.map(m => isNum(e[m.id]) ? String(e[m.id]).replace('.', ',') : '').join(';')}`));
  lines.push(''); lines.push('Sila a kondícia'); lines.push('Dátum;Test;Hodnota;Jednotka');
  BENCH.forEach(b => benchSorted(b.id).forEach(e => lines.push(`${e.d};${b.name};${String(e.v).replace('.', ',')};${b.unit}`)));
  lines.push(''); lines.push('Víťazstvá'); lines.push('Dátum;Víťazstvo');
  (P.wins || []).forEach(w => lines.push(`${w.d};${String(w.text).replace(/;/g, ',')}`));
  downloadBlob(`glow-export-${todayKey()}.csv`, new Blob(['\ufeff' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }));
  toast('CSV stiahnuté 🩷');
}

async function onImportFile(file) {
  if (!file) return;
  let parsed;
  try { parsed = JSON.parse(await file.text()); } catch (e) { toast('Tento súbor nie je platná záloha.'); return; }
  if (!parsed || parsed.app !== 'glow' || !parsed.data) { toast('Tento súbor nie je záloha z Glow.'); return; }
  confirmDialog({
    title: 'Nahradiť aktuálne dáta?',
    text: 'Import nahradí všetko, čo máš teraz v tomto prehliadači (váhu, miery, fotky, návyky, ciele aj nastavenia). Pokračovať?',
    ok: 'Áno, importovať', danger: true,
    onOk: async () => {
      try {
        try { await idbClear(); } catch (e) {}
        revokeAll();
        for (const [key, dataUrl] of Object.entries(parsed.photos || {})) {
          try { await idbPut(key, await dataURLtoBlob(dataUrl)); } catch (e) {}
        }
        P = normalize(parsed.data);
        P.flags = Object.assign({}, P.flags, { welcomed: true });
        save();
        closeModal();
        toast('Záloha obnovená 🩷');
        if (location.hash === '#/' || location.hash === '') render(); else location.hash = '#/';
      } catch (e) { console.warn(e); toast('Import sa nepodaril.'); }
    }
  });
}

/* ============================================================
   ROUTER + RENDER
   ============================================================ */
function updateChrome(nav) {
  $$('[data-nav]').forEach(a => a.classList.toggle('is-active', a.dataset.nav === nav));
  $$('[data-nav-icon]').forEach(a => a.classList.toggle('is-active', a.dataset.navIcon === nav));
  const titles = { dnes: 'Dnes', plan: 'Plán', jedlo: 'Jedlo', pokrok: 'Pokrok', navyky: 'Návyky', vision: 'Vision board', zaloha: 'Záloha a nastavenia' };
  document.title = 'Glow – ' + (titles[nav] || 'wellness denník');
  const tl = $('#todayLabel'); if (tl) tl.textContent = fmtDateLong(todayKey());
  const dot = $('#backupDot'); if (dot) dot.hidden = !backupNeeded();
}

function drawWeightChart() {
  const c = $('#chartWeight'); if (!c) return;
  const start = num(P.profile.startWeight); const goal = num(P.profile.goalWeight);
  drawLineChart(c, {
    height: 244, aria: 'Vývoj váhy v čase',
    series: [
      { points: weightDayAvg(), color: 'rgba(227,154,173,.6)', width: 0, dots: true, dotR: 3.2, dotColor: 'var(--rose)' },
      { points: weightRolling7(), color: 'var(--rose-2)', width: 2.6, dots: false, area: true, areaColor: '#E39AAD' }
    ],
    goal: goal, goalLabel: `${fmt1(goal)} kg`, fmtVal: v => `${fmt1(v)} kg`,
    emptyHtml: '<div class="chart-empty">Zapíš prvú váhu a graf sa tu objaví.</div>'
  });
}

function drawMeasureChart() {
  const c = $('#chartMeasure'); if (!c) return;
  const m = MEASURES.find(x => x.id === ui.measure) || MEASURES[0];
  const pts = measureSeries(m.id);
  drawLineChart(c, {
    height: 224, aria: `Vývoj miery – ${m.label}`,
    series: [{ points: pts, color: 'var(--rose-2)', width: 2.4, dots: true, area: true, areaColor: '#B7A3E0' }],
    fmtVal: v => `${fmt1(v)} cm`, minPad: 1,
    emptyHtml: `<div class="chart-empty">Zapíš prvé meranie (${m.label}) a uvidíš tu vývoj pekne v čase.</div>`
  });
}

function drawBenchChart() {
  const c = $('#chartBench'); if (!c) return;
  const b = BENCH.find(x => x.id === ui.bench) || BENCH[0];
  const pts = benchSeries(b.id);
  const fmtV = v => b.id === 'walk' ? `${Number(v).toLocaleString('sk-SK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} km` : `${fmt1(v)} ${b.unit}`;
  drawLineChart(c, {
    height: 210, aria: `Vývoj testu – ${b.name}`,
    series: [{ points: pts, color: 'var(--lav-2)', width: 2.4, dots: true, area: true, areaColor: '#B7A3E0' }],
    fmtVal: fmtV, minPad: b.id === 'walk' ? 0.05 : 1,
    emptyHtml: `<div class="chart-empty">Zatiaľ žiadny test. Prvý zápis ti ukáže východisko.</div>`
  });
}

function afterRender(route) {
  hydratePhotos();
  ensureRestTick();
  if (route === 'pokrok') {
    if (ui.pokrok === 'vaha') drawWeightChart();
    else if (ui.pokrok === 'miery') drawMeasureChart();
    else if (ui.pokrok === 'sila') drawBenchChart();
  }
}

function render() {
  const parts = parseHash();
  const route = parts[0];
  let html = ''; let nav = route;
  if (route === 'dnes') html = viewDnes();
  else if (route === 'plan') html = viewPlan();
  else if (route === 'jedlo') html = viewJedlo(parts);
  else if (route === 'pokrok') html = viewPokrok(parts);
  else if (route === 'navyky') html = viewNavyky();
  else if (route === 'vision') html = viewVision();
  else if (route === 'zaloha') html = viewZaloha();
  else if (route === 'trening') { html = viewTrening(); nav = 'plan'; }
  else if (route === 'trening-hotovo') {
    if (!ui.lastDone) { location.replace('#/plan'); return; }
    html = viewHotovo(); nav = 'plan';
  } else { location.replace('#/'); return; }

  const app = $('#app');
  app.innerHTML = html;
  document.body.classList.toggle('in-session', route === 'trening' && !!sess);
  updateChrome(nav);
  afterRender(route);
  if (route === 'trening-hotovo') confetti(44);
}

function onHash() {
  const parts = parseHash();
  if (parts[0] !== 'trening') { sess = null; clearRest(); }
  if (parts[0] === 'plan') ui.planIdx = ordDay(weekdayOf(todayKey()));
  window.scrollTo(0, 0);
  render();
}

/* ============================================================
   UDALOSTI: klik
   ============================================================ */
function onClick(e) {
  const t = e.target;
  if (t && t.classList && t.classList.contains('modal-overlay')) { closeModal(); return; }
  const el = t && t.closest ? t.closest('[data-act]') : null;
  if (!el) return;
  const act = el.dataset.act;
  const k = todayKey();

  switch (act) {
    case 'water': {
      const goalMl = num(P.profile.waterGoal) || 2000;
      const n = clamp(Math.round(goalMl / 250), 4, 10);
      const step = goalMl / n;
      const idx = Number(el.dataset.i);
      const d = day(k, true);
      const water = num(d.water) || 0;
      const target = (idx + 1) * step;
      const nw = clamp(Math.round(water >= target - 1 ? idx * step : target), 0, goalMl);
      d.water = nw;
      if (nw >= goalMl - 1 && habitsHas('voda')) d.habits.voda = true;
      save(); render(); break;
    }
    case 'mood': {
      const v = Number(el.dataset.v); const d = day(k, true);
      d.mood = d.mood === v ? null : v;
      save(); render(); break;
    }
    case 'habit-toggle': {
      const hid = el.dataset.h; const d = day(k, true);
      d.habits[hid] = !d.habits[hid];
      save(); render(); break;
    }
    case 'habit-day': {
      const hid = el.dataset.h; const dk = el.dataset.k;
      if (!isDayKey(dk) || dk > k) break;
      const d = day(dk, true);
      d.habits[hid] = !d.habits[hid];
      save(); render(); break;
    }
    case 'quote': ui.quoteShift = (ui.quoteShift || 0) + 1; render(); break;
    case 'plan-day': ui.planIdx = Number(el.dataset.i); render(); break;
    case 'workout-start': startSession(el.dataset.w, el.dataset.k || k); break;
    case 'workout-done': {
      const wid = el.dataset.w; const dk = el.dataset.k || k;
      const d = day(dk, true);
      const i = d.done.indexOf(wid);
      let added = false;
      if (i >= 0) d.done.splice(i, 1); else { d.done.push(wid); added = true; }
      save(); render();
      toast(added ? 'Hotovo – pekne! 🩷' : 'Označenie zrušené');
      break;
    }
    case 'tab': {
      const group = el.dataset.group; const tab = el.dataset.tab;
      if (group === 'meal') { ui.meal = tab; try { history.replaceState(null, '', '#/jedlo/' + tab); } catch (e) {} }
      else { ui.pokrok = tab; try { history.replaceState(null, '', '#/pokrok/' + tab); } catch (e) {} }
      render(); break;
    }
    case 'meal-filter': ui.mealFilter = el.dataset.f; render(); break;
    case 'shop-toggle': {
      const id = el.dataset.id; P.shopping.checked = P.shopping.checked || {};
      if (P.shopping.checked[id]) delete P.shopping.checked[id]; else P.shopping.checked[id] = true;
      save(); render(); break;
    }
    case 'shop-custom-del': {
      P.shopping.custom = (P.shopping.custom || []).filter(c => c.id !== el.dataset.id);
      if (P.shopping.checked) delete P.shopping.checked[el.dataset.id];
      save(); render(); break;
    }
    case 'shop-reset': P.shopping.checked = {}; save(); render(); toast('Zoznam vyčistený'); break;
    case 'shop-copy': shopCopy(); break;
    case 'diary-clear': { const d = day(k, true); d.kcal = null; d.protein = null; save(); render(); break; }
    case 'meal-add': {
      const m = (D.meals || []).find(x => x.id === el.dataset.id); if (!m) break;
      const dd = day(todayKey(), true);
      dd.kcal = (num(dd.kcal) || 0) + m.kcal;
      dd.protein = (num(dd.protein) || 0) + m.protein;
      save();
      toast(`Pripísané do denníka: ${m.kcal} kcal · ${m.protein} g B 🩷`);
      break;
    }
    case 'measure-pick': ui.measure = el.dataset.m; render(); break;
    case 'bench-pick': ui.bench = el.dataset.b; render(); break;
    case 'weight-del': {
      const id = el.dataset.id; const w = P.weights.find(x => x.id === id);
      confirmDialog({
        title: 'Zmazať váženie?', text: w ? `<strong>${esc(fmtDateNum(w.d))} – ${fmt1(w.kg)} kg</strong><br>Priemer a graf sa prepočítajú.` : '', ok: 'Zmazať', danger: true,
        onOk: () => { P.weights = P.weights.filter(x => x.id !== id); save(); render(); toast('Váženie zmazané'); }
      });
      break;
    }
    case 'measure-del': {
      const id = el.dataset.id;
      confirmDialog({
        title: 'Zmazať meranie?', text: 'Toto meranie sa odstráni z histórie aj z grafu.', ok: 'Zmazať', danger: true,
        onOk: () => { P.measures = P.measures.filter(x => x.id !== id); save(); render(); toast('Meranie zmazané'); }
      });
      break;
    }
    case 'bench-del': {
      const id = el.dataset.id; const b = BENCH.find(x => x.id === ui.bench) || BENCH[0];
      confirmDialog({
        title: 'Zmazať záznam?', text: 'Záznam testu sa odstráni z histórie aj z grafu.', ok: 'Zmazať', danger: true,
        onOk: () => { P.benchmarks[b.id] = (P.benchmarks[b.id] || []).filter(x => x.id !== id); save(); render(); toast('Záznam zmazaný'); }
      });
      break;
    }
    case 'win-del': {
      const id = el.dataset.id;
      confirmDialog({
        title: 'Zmazať víťazstvo?', text: 'Naozaj chceš odstrániť tento zápis?', ok: 'Zmazať', danger: true,
        onOk: () => { P.wins = P.wins.filter(x => x.id !== id); save(); render(); toast('Zmazané'); }
      });
      break;
    }
    case 'photo-view': photoModal(el.dataset.kind, el.dataset.id); break;
    case 'photo-caption': captionModal(el.dataset.kind, el.dataset.id); break;
    case 'photo-del': {
      const kind = el.dataset.kind; const id = el.dataset.id;
      confirmDialog({
        title: 'Zmazať fotku?', text: 'Fotka sa odstráni z tohto zariadenia aj zo zálohy, ktorú si stiahneš nabudúce.', ok: 'Zmazať', danger: true,
        onOk: async () => { await deletePhotoRecord(kind, id); render(); toast('Fotka odstránená'); }
      });
      break;
    }
    case 'habit-add': habitModal(null); break;
    case 'habit-edit': { const h = (P.habits || []).find(x => x.id === el.dataset.id); if (h) habitModal(h); break; }
    case 'habit-remove': {
      const id = el.dataset.id;
      confirmDialog({
        title: 'Zmazať návyk?', text: 'Zmizne aj jeho história v checklistoch. Ostatné dáta zostanú.', ok: 'Zmazať', danger: true,
        onOk: () => { P.habits = (P.habits || []).filter(h => h.id !== id); save(); closeModal(); render(); toast('Návyk zmazaný'); }
      });
      break;
    }
    case 'reward-add': rewardModal(); break;
    case 'reward-del': {
      const id = el.dataset.id;
      confirmDialog({
        title: 'Odstrániť odmenu?', text: 'Táto odmena zmizne zo zoznamu.', ok: 'Odstrániť', danger: true,
        onOk: () => { P.rewards = (P.rewards || []).filter(r => r.id !== id); save(); render(); toast('Odmena odstránená'); }
      });
      break;
    }
    case 'reward-claim': {
      const r = (P.rewards || []).find(x => x.id === el.dataset.id);
      if (r) { r.claimed = true; save(); render(); confetti(26); toast('Uži si ju – zaslúžila si si! 🎁'); }
      break;
    }
    case 'goal-add': goalModal(null); break;
    case 'goal-edit': { const g = (P.vision.goals || []).find(x => x.id === el.dataset.id); if (g) goalModal(g); break; }
    case 'goal-del': {
      const id = el.dataset.id;
      confirmDialog({
        title: 'Zmazať cieľ?', text: 'Cieľ zmizne z vision boardu.', ok: 'Zmazať', danger: true,
        onOk: () => { P.vision.goals = (P.vision.goals || []).filter(g => g.id !== id); save(); render(); toast('Cieľ zmazaný'); }
      });
      break;
    }
    case 'rules-edit': rulesModal(); break;
    case 'export-json': exportJSON(); break;
    case 'export-csv': exportCSV(); break;
    case 'reset-all': {
      confirmDialog({
        title: 'Vymazať všetky dáta?', text: 'Zmiznú všetky váženia, miery, fotky, návyky, ciele aj nastavenia v tomto prehliadači. Toto sa nedá vrátiť späť (iba zo zálohy).', ok: 'Áno, vymazať všetko', danger: true,
        onOk: async () => {
          try { localStorage.removeItem(NS); } catch (e) {}
          try { await idbClear(); } catch (e) {}
          revokeAll();
          P = normalize(null);
          location.hash = '#/';
          render();
          toast('Dáta vymazané. Začínaš odznova.');
        }
      });
      break;
    }
    case 'ex-open': exerciseModal(el.dataset.k, el.dataset.w); break;
    case 'motiv-open': motivModal(Number(el.dataset.i) || 0); break;
    case 'motiv-step': motivModal(Number(el.dataset.i) || 0); break;
    case 'motiv-next': ui.motivShift = (ui.motivShift || 0) + 1; render(); break;
    case 'session-close': {
      const any = sess && sess.done.some(arr => arr.some(Boolean));
      if (!any) { sess = null; clearRest(); location.hash = '#/plan'; break; }
      confirmDialog({
        title: 'Ukončiť tréning?', text: 'Rozpracované série sa neuložia. Nič sa nedeje – môžeš ho spustiť znova.', ok: 'Ukončiť', danger: true,
        onOk: () => { sess = null; clearRest(); location.hash = '#/plan'; }
      });
      break;
    }
    case 'session-set': {
      if (!sess) break;
      const s = Number(el.dataset.s); const arr = sess.done[sess.ei];
      if (!arr || s < 0 || s >= arr.length) break;
      arr[s] = !arr[s];
      if (arr[s]) { sess.restEnd = Date.now() + 60000; sess.restTotal = 60; }
      render(); break;
    }
    case 'session-next': {
      if (!sess) break;
      const w = D.planWorkouts[sess.wid];
      if (sess.ei >= w.exercises.length - 1) finishSession();
      else { sess.ei++; sess.restEnd = 0; clearRest(); render(); window.scrollTo(0, 0); }
      break;
    }
    case 'rest-add': {
      if (!sess) break;
      sess.restEnd = Math.max(Date.now(), sess.restEnd || 0) + 15000;
      sess.restTotal = Math.max(sess.restTotal || 60, Math.ceil((sess.restEnd - Date.now()) / 1000));
      ensureRestTick(); break;
    }
    case 'rest-skip': if (sess) { sess.restEnd = 0; clearRest(); render(); } break;
    case 'modal-close': closeModal(); break;
    case 'confirm-ok': {
      const fn = pendingConfirm; const m = $('#modal');
      if (m) m.remove(); document.body.classList.remove('modal-open'); pendingConfirm = null;
      if (fn) { try { const r = fn(); if (r && r.catch) r.catch(err => console.warn(err)); } catch (err) { console.warn(err); } }
      break;
    }
    case 'welcome-skip': P.flags.welcomed = true; save(); closeModal(); render(); break;
    default: break;
  }
}

/* ============================================================
   UDALOSTI: odoslanie formulárov
   ============================================================ */
function fd(form) { const out = {}; new FormData(form).forEach((v, k2) => { out[k2] = v; }); return out; }
function refreshAfterModal() { closeModal(); render(); }

function onSubmit(e) {
  const form = e.target && e.target.closest ? e.target.closest('form[data-form]') : null;
  if (!form) return;
  e.preventDefault();
  const kind = form.dataset.form; const v = fd(form); const k = todayKey();

  switch (kind) {
    case 'welcome': {
      P.profile.name = String(v.name || '').trim().slice(0, 24);
      P.flags.welcomed = true; save(); closeModal(); render();
      toast(P.profile.name ? `Vitaj, ${P.profile.name}! 🩷` : 'Vitaj v Glow 🩷');
      break;
    }
    case 'weight-add': {
      const d = v.d; const kg = num(v.kg);
      if (!isDayKey(d) || kg == null || kg < 35 || kg > 250) { toast('Skontroluj hmotnosť (35–250 kg).'); break; }
      if (d > k) { toast('Dátum nemôže byť v budúcnosti.'); break; }
      P.weights.push({ id: uid(), d, kg: Math.round(kg * 10) / 10, t: Date.now() });
      const start = num(P.profile.startWeight);
      const avg = weightLatestAvg();
      let msg = 'Váha zapísaná 🩷'; let hit = false;
      if (avg != null && start != null) {
        const lost = start - avg;
        if (lost >= 2.5 && !P.achieved.m25) { P.achieved.m25 = d; hit = true; msg = 'Míľnik −2,5 kg! 🎉'; }
        if (lost >= 5 && !P.achieved.m5) { P.achieved.m5 = d; hit = true; msg = 'Míľnik −5 kg! 🎉'; }
      }
      save(); render();
      if (hit) { confetti(40); toast(msg, 3600); } else toast(msg);
      break;
    }
    case 'measure-add': {
      const d = v.d;
      if (!isDayKey(d)) { toast('Vyber dátum.'); break; }
      if (d > k) { toast('Dátum nemôže byť v budúcnosti.'); break; }
      const entry = { id: uid(), d, t: Date.now() }; let any = false; let bad = false;
      MEASURES.forEach(m => {
        const x = num(v[m.id]);
        if (x == null) return;
        if (x < 20 || x > 200) { bad = true; return; }
        entry[m.id] = Math.round(x * 10) / 10; any = true;
      });
      if (bad) { toast('Miery musia byť medzi 20 a 200 cm.'); break; }
      if (!any) { toast('Vyplň aspoň jednu mieru (20–200 cm).'); break; }
      P.measures.push(entry); save(); render(); toast('Miery uložené 🩷'); break;
    }
    case 'bench-add': {
      const id = BENCH.some(b => b.id === v.test) ? v.test : 'plank';
      const val = num(v.v); const d = v.d;
      if (!isDayKey(d) || val == null || val <= 0) { toast('Skontroluj hodnotu a dátum.'); break; }
      if (d > k) { toast('Dátum nemôže byť v budúcnosti.'); break; }
      const prevList = benchSorted(id);
      const prevBest = prevList.length ? Math.max.apply(null, prevList.map(x => x.v)) : null;
      P.benchmarks[id].push({ id: uid(), d, v: val, t: Date.now() });
      ui.bench = id; save(); render();
      toast(prevBest != null && val > prevBest ? 'Nový rekord! 💪' : 'Test zapísaný 💪');
      break;
    }
    case 'win-add': {
      const text = String(v.text || '').trim().slice(0, 120); const d = v.d;
      if (!text) break;
      if (!isDayKey(d) || d > k) { toast('Skontroluj dátum.'); break; }
      P.wins.push({ id: uid(), text, d }); save(); render(); toast('Pridané ✨'); break;
    }
    case 'diary-save': {
      const d = day(k, true);
      const kc = num(v.kcal); const pr = num(v.protein);
      d.kcal = (kc != null && kc >= 0) ? Math.round(kc) : null;
      d.protein = (pr != null && pr >= 0) ? Math.round(pr) : null;
      save(); render(); toast('Denník uložený 🩷'); break;
    }
    case 'shop-add': {
      const name = String(v.name || '').trim().slice(0, 50);
      if (!name) break;
      const cat = (D.shoppingCats || []).some(c => c.id === v.cat) ? v.cat : 'ostatne';
      P.shopping.custom = P.shopping.custom || [];
      P.shopping.custom.push({ id: 'c' + uid(), cat, name });
      save(); render(); toast('Položka pridaná'); break;
    }
    case 'habit-add': {
      const name = String(v.name || '').trim().slice(0, 40); if (!name) break;
      const target = clamp(Math.round(num(v.target) || 3), 1, 7);
      const emoji = String(v.emoji || '🌸').trim().slice(0, 4) || '🌸';
      const created = k < P.profile.startDate ? P.profile.startDate : k;
      P.habits.push({ id: 'h' + uid(), name, emoji, target, created });
      save(); closeModal(); render(); toast('Návyk pridaný 🌱'); break;
    }
    case 'habit-edit': {
      const h = (P.habits || []).find(x => x.id === v.id); if (!h) break;
      const name = String(v.name || '').trim().slice(0, 40); if (!name) break;
      h.name = name; h.target = clamp(Math.round(num(v.target) || h.target), 1, 7);
      h.emoji = String(v.emoji || h.emoji || '🌸').trim().slice(0, 4) || '🌸';
      save(); closeModal(); render(); toast('Návyk upravený'); break;
    }
    case 'reward-add': {
      const text = String(v.text || '').trim().slice(0, 90); if (!text) break;
      const weeks = clamp(Math.round(num(v.weeks) || 4), 1, 104);
      P.rewards.push({ id: 'r' + uid(), weeks, text, claimed: false });
      save(); closeModal(); render(); toast('Odmena pridaná 🎁'); break;
    }
    case 'goal-add': {
      const title = String(v.title || '').trim().slice(0, 80); if (!title) break;
      P.vision.goals.push({ id: uid(), title, why: String(v.why || '').trim().slice(0, 240), date: isDayKey(v.date) ? v.date : '' });
      save(); closeModal(); render(); toast('Cieľ pridaný ✨'); break;
    }
    case 'goal-edit': {
      const g = (P.vision.goals || []).find(x => x.id === v.id); if (!g) break;
      const title = String(v.title || '').trim().slice(0, 80); if (!title) break;
      g.title = title; g.why = String(v.why || '').trim().slice(0, 240); g.date = isDayKey(v.date) ? v.date : '';
      save(); closeModal(); render(); toast('Cieľ upravený'); break;
    }
    case 'rules-edit': {
      P.vision.rules = String(v.rules || '').split('\n').map(s => s.trim()).filter(Boolean).slice(0, 12);
      save(); closeModal(); render(); toast('Pravidlá uložené'); break;
    }
    case 'caption-edit': {
      const list = v.kind === 'v' ? P.vphoto : P.photos;
      const p = (list || []).find(x => x.id === v.id); if (!p) break;
      p.caption = String(v.caption || '').trim().slice(0, 80);
      save(); closeModal(); render(); toast('Popis uložený'); break;
    }
    case 'profile-save': {
      const age = num(v.age), height = num(v.height), sw = num(v.startWeight), gw = num(v.goalWeight);
      const kcal = num(v.kcalGoal), prot = num(v.proteinGoal), waterL = num(v.waterL), steps = num(v.stepsGoal), sleep = num(v.sleepGoal);
      const g1 = Number(v.gym1), g2 = Number(v.gym2);
      if (!(age >= 14 && age <= 99) || !(height >= 120 && height <= 220) || !(sw >= 35 && sw <= 250) || !(gw >= 35 && gw <= 250)) { toast('Skontroluj vek, výšku a váhu.'); break; }
      if (!(kcal >= 1000 && kcal <= 4000) || !(prot >= 40 && prot <= 250) || !(waterL >= 1 && waterL <= 5) || !(steps >= 1000 && steps <= 30000) || !(sleep >= 5 && sleep <= 12)) { toast('Skontroluj čísla v nastaveniach.'); break; }
      if (!isDayKey(v.startDate)) { toast('Skontroluj dátum štartu.'); break; }
      if (g1 === g2 || !Number.isFinite(g1) || !Number.isFinite(g2)) { toast('Dni trénera musia byť dva rôzne dni.'); break; }
      P.profile.name = String(v.name || '').trim().slice(0, 24);
      P.profile.age = Math.round(age); P.profile.height = Math.round(height);
      P.profile.startWeight = Math.round(sw * 10) / 10; P.profile.goalWeight = Math.round(gw * 10) / 10;
      P.profile.startDate = v.startDate;
      P.profile.kcalGoal = Math.round(kcal); P.profile.proteinGoal = Math.round(prot);
      P.profile.waterGoal = Math.round(waterL * 1000); P.profile.stepsGoal = Math.round(steps); P.profile.sleepGoal = Math.round(sleep * 10) / 10;
      P.profile.trackWeight = !!form.querySelector('[name="trackWeight"]').checked;
      P.plan.gymDays = [g1, g2];
      save(); render(); toast('Nastavenia uložené 🩷');
      break;
    }
    default: break;
  }
}

/* ============================================================
   UDALOSTI: zmena inputov
   ============================================================ */
function onChange(e) {
  const el = e.target;
  if (!el || !el.dataset) return;
  const k = todayKey();

  if (el.tagName === 'INPUT' && el.type === 'file') {
    const ch = el.dataset.change;
    if (ch === 'photo-input') { onPhotoInput(el, el.dataset.kind || 'p'); return; }
    if (ch === 'import-file') { const f = (el.files || [])[0]; el.value = ''; onImportFile(f); return; }
  }

  const ch = el.dataset.change;
  if (!ch) return;

  switch (ch) {
    case 'steps': {
      const d = day(k, true); const n = num(el.value);
      d.steps = (n != null && n >= 0) ? Math.round(n) : null;
      save(); render(); break;
    }
    case 'sleep': {
      const d = day(k, true); const n = num(el.value);
      d.sleepH = (n != null && n >= 0 && n <= 16) ? Math.round(n * 10) / 10 : null;
      if (d.sleepH != null && d.sleepH >= (num(P.profile.sleepGoal) || 7.5) && habitsHas('spanok')) d.habits.spanok = true;
      save(); render(); break;
    }
    case 'letter': {
      P.vision.letter = String(el.value || '').slice(0, 1200); save(); toast('List uložený 🩷'); break;
    }
    case 'compare-before': P.compare.before = el.value || null; save(); render(); break;
    case 'compare-after': P.compare.after = el.value || null; save(); render(); break;
    default: break;
  }
}

/* ============================================================
   Pomocné akcie
   ============================================================ */
function fallbackCopy(text, done) {
  try {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); done();
  } catch (e) { toast('Kopírovanie sa nepodarilo.'); }
}
function shopCopy() {
  const all = shopAll(); const checked = P.shopping.checked || {};
  const lines = ['Nákup – Glow'];
  (D.shoppingCats || []).forEach(c => {
    const items = all.filter(i => i.cat === c.id && !checked[i.id]);
    if (items.length) { lines.push(''); lines.push(`${c.emoji} ${c.name}`); items.forEach(i => lines.push('• ' + i.name)); }
  });
  const text = lines.join('\n');
  const done = () => toast('Zoznam skopírovaný 🩷');
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
  else fallbackCopy(text, done);
}

/* ============================================================
   ŠTART
   ============================================================ */
function init() {
  window.addEventListener('hashchange', onHash);
  document.addEventListener('click', onClick);
  document.addEventListener('submit', onSubmit);
  document.addEventListener('change', onChange);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && $('#modal')) { closeModal(); return; }
    if ($('#modal') && ui.motivOpen != null && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      e.preventDefault();
      motivModal(ui.motivOpen + (e.key === 'ArrowRight' ? 1 : -1));
    }
  });
  window.addEventListener('resize', debounce(() => {
    const p = parseHash();
    if (p[0] === 'pokrok') afterRender('pokrok');
  }, 180));

  if (!location.hash) { try { history.replaceState(null, '', '#/'); } catch (e) { location.hash = '#/'; } }
  render();
  if (!P.flags.welcomed) setTimeout(openWelcome, 350);
  if ('serviceWorker' in navigator) window.addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(() => {}); });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();

})();
