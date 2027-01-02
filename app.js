{
const $ = i => document.getElementById(i), E = ENG, KEY = 'fahrwerk-setup-v1'; // Schlüssel bleibt, damit angelegte Räder weiter laden
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const num = (v, d = 0) => Number(v).toLocaleString('de-DE', { minimumFractionDigits: d, maximumFractionDigits: d });
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7), copyOf = o => JSON.parse(JSON.stringify(o));
const same = (a, b) => { const k = o => Array.isArray(o) ? o.map(k) : o && typeof o === 'object' ? Object.keys(o).sort().map(x => [x, k(o[x])]) : o; return JSON.stringify(k(a)) === JSON.stringify(k(b)); };
const cond0 = () => ({ grip: 'mittel', wetter: 'trocken', tempo: 'zuegig', terr: [], bal: 0, sym: [], temp: 15, fill: 20, sf: null, sr: null, df: 0, dr: 0 });
const mk = (type, name, fork, shock, o) => { const t = E.TYPES[type]; return { v: 2, id: uid(), name, type, kg: t.kg, f: t.f, r: t.r, stroke: t.st, prog: t.prog, rider: 80, fork, shock, cal: {}, cond: cond0(), ov: {}, saves: [], parts: [], plans: [], tests: [], geo: geo0(), ...o }; };
const samples = () => [mk('dh', 'Beispiel Downhill', 'fox40', 'dhx2', { id: 'bsp-dh', f: 203, sample: 1 }), mk('enduro', 'Beispiel Enduro', 'fox36', 'floatx', { id: 'bsp-en', sample: 1 }), mk('eenduro', 'Beispiel E-Enduro', 'zeb', 'sdu23', { id: 'bsp-ee', sample: 1 }), mk('trail', 'Beispiel Trail', 'fox36', 'floatx', { id: 'bsp-tr', sample: 1 })];
const ui0 = { sel: 'bsp-dh', cmp: 'last', tab: 'set', end: 'f' };
const geo0 = () => ({ m: '', s: '', v: 0, rs: 0, val: {} });
const ok = b => b && typeof b.id === 'string' && E.FORKS[b.fork] && E.SHOCKS[b.shock] && E.TYPES[b.type] && ['kg', 'f', 'r', 'stroke', 'prog', 'rider'].every(k => Number.isFinite(b[k]));
// ov = Werte, die gerade am Rad eingestellt sind. In der ersten Fassung standen dort nur Abweichungen von der Empfehlung: einmal umrechnen.
function norm(b) {
  b = { ...b, parts: Array.isArray(b.parts) ? b.parts : [], cal: b.cal || {}, ov: b.ov || {}, saves: Array.isArray(b.saves) ? b.saves : [], plans: Array.isArray(b.plans) ? b.plans : [], tests: Array.isArray(b.tests) ? b.tests : [], geo: { ...geo0(), ...b.geo, val: { ...b.geo?.val } }, cond: { ...cond0(), ...b.cond } };
  for (const e of ['f', 'r']) if (b.cond.sym.includes(e + '_durch')) { b.cond.sym = b.cond.sym.filter(x => x !== e + '_durch'); b.cond['d' + e] = b.cond['d' + e] || 2; }
  if (b.v !== 2) { const s = E.recommend(b, b.cond, E.base(b).s).s, o = {}; for (const p of E.params(b)) o[p.id] = Number.isFinite(b.ov[p.id]) ? b.ov[p.id] : s[p.id]; b.ov = b.sample ? {} : o; b.v = 2; if (b.sample) b.cond = cond0(); }
  return b;
}
let S = { bikes: samples(), ui: { ...ui0 }, dirty: [], gone: [] };
try { const j = JSON.parse(localStorage.getItem(KEY)); if (j && Array.isArray(j.bikes)) { const l = j.bikes.filter(ok).map(norm); S = { bikes: l.length ? l : samples(), ui: { ...ui0, ...j.ui }, dirty: j.dirty || [], gone: j.gone || [] }; } } catch (e) {}
if (!['set', 'heu', 'tst', 'wir', 'tei', 'log'].includes(S.ui.tab)) S.ui.tab = 'set';
if (!S.ui.ord) { S.bikes = [...S.bikes.filter(b => !b.sample), ...S.bikes.filter(b => b.sample)]; S.ui.ord = 1; } // eigene Räder vor die Beispiele
S.ui.sel = (S.bikes.find(b => b.tests.some(t => !t.end)) || S.bikes[0]).id; // Start immer mit dem obersten Rad, außer ein Test läuft noch
const exs = () => S.bikes.filter(b => b.sample || (b.id.startsWith('bsp-') && b.name.startsWith('Beispiel ')));
const addBike = b => { const i = S.bikes.findIndex(x => x.sample); S.bikes.splice(i < 0 ? S.bikes.length : i, 0, b); };
const bike = () => S.bikes.find(b => b.id === S.ui.sel) || S.bikes[0];
const local = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

// ---------- Speichern im Konto ----------
let col = null, busy = false, timer = 0;
const sync = t => $('sync').textContent = t;
async function push() {
  if (!col || busy) return; busy = true;
  try {
    while (S.gone.length) { const id = S.gone[0]; await col.doc(id).delete(); S.gone = S.gone.filter(x => x !== id); local(); }
    while (S.dirty.length) { const id = S.dirty[0], b = S.bikes.find(x => x.id === id), was = JSON.stringify(b); if (b) await col.doc(id).set(copyOf(b)); if (JSON.stringify(S.bikes.find(x => x.id === id)) === was) S.dirty = S.dirty.filter(x => x !== id); local(); }
    sync('Räder und Setups sind in deinem Konto gespeichert und auf allen Geräten da.');
  } catch (e) { sync('Speichern im Konto hat nicht geklappt. Alles liegt weiter auf diesem Gerät, der nächste Versuch folgt bei der nächsten Änderung.'); }
  busy = false;
}
function touch() { const b = bike(); delete b.sample; auto(b); b.upd = Date.now(); if (!S.dirty.includes(b.id)) S.dirty.push(b.id); local(); clearTimeout(timer); timer = setTimeout(push, 900); }
sync('Räder und Setups liegen nur auf diesem Gerät, im Speicher des Browsers.');
(async () => {
  try {
    if (!window.claude?.use) return;
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !user) return;
    const id = await user.id(); if (!id) return; col = db.collection('data/users/' + id);
    col.onSnapshot(sn => {
      if (sn.metadata?.fromCache) return;
      const far = sn.docs.map(d => copyOf(d.data())).filter(ok).map(norm).filter(b => !S.gone.includes(b.id));
      const keep = S.bikes.filter(b => S.dirty.includes(b.id)), ids = keep.map(b => b.id);
      const all = [...keep, ...far.filter(b => !ids.includes(b.id))];
      if (all.length) { const order = S.bikes.map(b => b.id), pos = b => { const i = order.indexOf(b.id); return i < 0 ? 99 : i; }; const next = all.sort((a, b) => pos(a) - pos(b));
        if (!same(next, S.bikes)) { S.bikes = next; if (!next.some(b => b.id === S.ui.sel)) S.ui.sel = next[0].id; local(); if (!busyUI()) all_(); else late = true; } }
      sync('Räder und Setups sind in deinem Konto gespeichert und auf allen Geräten da.'); push();
    }, () => sync('Dein Konto ist gerade nicht erreichbar. Alles liegt auf diesem Gerät.'));
  } catch (e) {}
})();

// ---------- Rückgängig ----------
const hist = {}; let hold = null, late = false;
const busyUI = () => hold || $('dlg').open || $('mb').open || $('cd').open || $('xd').open || $('ni').open || $('kd').open || $('le').open || $('pd').open || $('hi').open || document.activeElement?.matches('input,textarea');
const mark = () => { const b = bike(), h = hist[b.id] = hist[b.id] || [], j = JSON.stringify(b); if (h[h.length - 1] !== j) h.push(j); if (h.length > 60) h.shift(); };
let mt = 0; const msg = t => { $('msg').textContent = t; $('msg').classList.add('on'); clearTimeout(mt); mt = setTimeout(() => $('msg').classList.remove('on'), 2200); };

// ---------- Rechnen ----------
let C = {};
const nm = v => String(v ?? '').toLowerCase().replace(/\W+/g, ''), okn = (a, c) => !a || !c || nm(a) === nm(c);
const fits = (b, x) => x.fork === b.fork && x.shock === b.shock && okn(x.fn, b.fn) && okn(x.rn, b.rn); // eigener Name zählt nur, wenn er auf beiden Seiten steht
const full = (o, P, B) => { const s = { ...B.s }; for (const p of P) if (Number.isFinite(o[p.id])) s[p.id] = Math.min(p.max, Math.max(p.min, o[p.id])); return s; };
const PSI = 14.50377; // 1 bar in psi. Gespeichert wird der Reifendruck immer in bar
const diff = (P, a, b) => P.filter(p => p.psi ? Math.round(a[p.id] * PSI) !== Math.round(b[p.id] * PSI) : Math.abs(a[p.id] - b[p.id]) > 1e-6);
function calc() {
  const b = bike(), P = E.params(b), B = E.base(b); if (S.ui.ty === 'psi') for (const p of P) if (p.u === 'bar') { p.u = 'psi'; p.psi = 1; p.st = 1; }
  const [last, prev] = b.saves.filter(x => fits(b, x)), ref = last && last.auto !== 1;
  C = { b, P, B, last, prev, s: full(b.ov, P, B) }; C.ls = prev ? full(prev.s, P, B) : B.s; C.rf = ref ? full(last.s, P, B) : C.ls; // ls = Stand vor der letzten Änderung, rf = Ausgangspunkt für den Vorschlag
  C.sg = {}; for (const e of ['f', 'r']) C.sg[e] = b.cond['s' + e] || b.saves.find(x => fits(b, x) && x.cond?.['s' + e])?.cond['s' + e];
  C.d = diff(P, C.ls, C.s);
  C.rec = E.recommend(b, b.cond, C.rf, last ? last.cond : cond0()); const eff = { ...b.cal }; for (const e of ['f', 'r']) { const m = C.sg[e]; if (m?.mm > 0 && m.v > 0) { eff[e + 'v'] = m.v; eff[e + 'mm'] = m.mm; } }
  C.B = { ...E.base({ ...b, cal: eff }), s: B.s }; C.sag = E.sag(b, C.B, C.s); // gemessener Sag eicht Kurven und Anzeige
}

// ---------- Übersicht ----------
const SH = { l: 'LSC', h: 'HSC', r: 'LSR', R: 'HSR' }, val = (p, v) => p.opts ? p.opts[v] : p.psi ? num(Math.round(v * PSI)) : num(v, p.d && p.st < 1 ? p.d : 0), TN = b => E.TYPES[b.type].n;
const short = p => p.click ? p.one ? p.id[1] === 'r' ? 'Rebound' : 'Compr.' : SH[p.id[1]] : { fp: p.u === 'psi' ? 'psi' : 'Feder ' + p.u, rp: p.u === 'psi' ? 'psi' : 'Feder ' + p.u, fr2: p.sn, ft: 'Spacer', rt: p.n === 'Tokens' ? 'Tokens' : 'Spacer', tf: 'Reifen vorn', tr: 'Reifen hint.', bf: 'Belag vorn', br: 'Belag hint.' }[p.id];
const long = p => (p.w ? '' : p.e === 'f' ? 'Gabel ' : 'Dämpfer ') + short(p);
const PS = ['–', 'Organ.', 'Semi', 'Metall', 'Sinter'], ORD = ['h', 'l', 'R', 'r'];
const IC = p => p.click ? 'lh'.includes(p.id[1]) ? 'comp' : 'reb' : p.w ? p.opts ? 'pad' : 'tyre' : p.id[1] === 'p' ? p.u === 'psi' ? 'gauge' : 'spring' : p.id === 'fr2' ? 'curve' : 'token';
const cell = (p, c = '', st = '') => `<button type="button" data-go="${p.id}" class="${c} ${p.click ? 'lh'.includes(p.id[1]) ? 'co' : 're' : ''} ${C.d.includes(p) ? 'ch' : ''} ${sel === p.id ? 'sel' : ''}" style="--c:var(--${p.e});${st}" aria-label="${esc(long(p))} ${val(p, C.s[p.id])}, einstellen">${ICON(IC(p))}<b${p.opts ? ' class="t"' : ''}>${p.opts ? PS[C.s[p.id]] : val(p, C.s[p.id])}</b><i>${p.w ? p.opts ? 'Belag' : p.u : short(p)}</i></button>`;
let sel = '';
function summary() {
  const { b, P, s, sag } = C, by = id => P.find(p => p.id === id);
  $('blk').innerHTML = ['r', 'f'].map(e => { const u = E.units(b)[e], x = e === 'f' ? sag.f : sag.r, cl = ORD.map(k => by(e + k)).filter(Boolean), sp = [by(e + 'p'), by('fr2') && e === 'f' && by('fr2'), by(e + 't')].filter(Boolean); return `<div class="bx"><h2>${ICON(e === 'f' ? 'fork' : 'shock')}${e === 'f' ? 'Gabel' : 'Dämpfer'}<span title="gerechneter Sag">Sag ${num(x * 100)} %</span></h2><div class="cells">${cl.map(p => { const g = cl.filter(q => 'lh'.includes(q.id[1]) === 'lh'.includes(p.id[1])).length, n = (g === cl.length ? 4 : 2) / g; return cell(p, n > 1 ? 'w' : '', n > 1 ? 'grid-column:span ' + n : ''); }).join('')}${sp.map((p, i) => cell(p, 'w', sp.length === 1 ? 'grid-column:1/-1' : '')).join('')}</div></div>`; }).join('');
  $('tyr').innerHTML = ['r', 'f'].map(e => `<div class="bx"><h2>${ICON('tyre')}${e === 'f' ? 'Vorderrad' : 'Hinterrad'}</h2><div class="cells">${cell(by('t' + e), 'w') + cell(by('b' + e), 'w')}</div></div>`).join('');
  const pt = S.ui.tab === 'tei', lk = b.parts.filter(short_).length; 
  $('diff').textContent = pt ? S.ui.sub === 'geo' ? 'Jeder Wert lässt sich ändern' : b.parts.length ? lk ? `${lk} ${lk === 1 ? 'Teil ist' : 'Teile sind'} zu knapp` : 'Bestand reicht' : 'Noch keine Teile eingetragen' : C.last ? `Gespeichert: ${C.last.date}` : 'Änderungen speichern sich von selbst';
  $('undo').hidden = $('undo2').hidden = !(hist[b.id] || []).length; $('drop').hidden = !C.last || !C.d.length;
  $('df2').textContent = C.last ? `Gespeichert: ${C.last.date}` : 'Noch nichts geändert. Die Werte kommen aus der Tabelle. Stell ein, was an deinem Rad gerade drin ist. Jede Änderung speichert sich von selbst.';
  $('dfl').innerHTML = C.last ? C.d.map(p => `<span>${long(p)} ${val(p, C.ls[p.id])} → <b>${val(p, s[p.id])}</b></span>`).join('') : ''; draft();
}
// Notiz und Strecke: ein Entwurf je Rad, in „Einstellen“ und „Heute“ derselbe
const draft = () => { const d = S.ui.dr?.[C.b.id] || {}; for (const e of document.querySelectorAll('[data-dr]')) if (e !== document.activeElement && e.value !== (d[e.dataset.dr] || '')) e.value = d[e.dataset.dr] || ''; };
function drawBike() {
  const [fd, sd] = E.look(C.b), bt = BIKE.of(C.b.geo?.m, C.b.type), k = [bt, fd, sd].join(), v = $('bike'); if (v.dataset.k === k) return; v.dataset.k = k;
  const g = BIKE.geo[bt], B = g.box, lead = (p, [x, y], e = B[1] - 20) => `<path d="M${p[0]} ${p[1]}L${x} ${y}V${e}" stroke="#fff" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round" opacity=".85" fill="none"/><circle cx="${p[0]}" cy="${p[1]}" r="13" fill="#fff" stroke="#2a3336" stroke-width="5"/>`;
  // Linien von den Rädern zu den Boxen darunter
  const wl = (w, q, d) => { const t = d * Math.PI / 180, x = B[0] + B[2] * q, p = [w[0] + Math.cos(t) * (w[2] + w[3]) / 2, w[1] + Math.sin(t) * (w[2] + w[3]) / 2].map(Math.round); return lead(p, [Math.round(x + (q < .5 ? 1 : -1) * Math.max(0, 150)), Math.min(g.gy - 40, p[1] + 90)], B[1] + B[3] + 24); };
  v.setAttribute('viewBox', B.join(' ')); v.innerHTML = BIKE.svg(bt, fd, sd) + lead(g.lead[0], g.lead[1]) + lead(g.lead[2], g.lead[3]) + wl(g.rw, .25, 34) + wl(g.fw, .75, 180 - 34);
  v.setAttribute('aria-label', `${TN(C.b)}: ${E.units(C.b).f.n}, ${E.units(C.b).r.n}`);
}

// ---------- Knöpfe ----------
// Farben je Hersteller: Fox blau/rot, RockShox schwarz/rot, Öhlins schwarz (HSC), blau (LSC), gold (Zugstufe)
const COLX = { h: ['#2f6fd0', '#153f86'], l: ['#4b8ff0', '#1d55a6'], r: ['#d92b2b', '#8f1414'], R: ['#d92b2b', '#8f1414'] };
const COL = { fox: { h: ['#1f6fd0', '#0f4a94'], l: ['#3c8cf0', '#17589f'], r: ['#d92b2b', '#8f1414'], R: ['#d92b2b', '#8f1414'] }, rockshox: { h: ['#3a4144', '#14181a'], l: ['#555e62', '#23292b'], r: ['#d8232a', '#8a1015'], R: ['#d8232a', '#8a1015'] }, ohlins: { h: ['#3a4043', '#121516'], l: ['#2b6fd6', '#154387'], r: ['#e0b13a', '#94701a'], R: ['#e0b13a', '#94701a'] } };
const edge = (R, a, n) => { let d = ''; for (let i = 0; i <= 120; i++) { const t = i / 120 * 2 * Math.PI, r = R - a * Math.pow(Math.abs(Math.sin(t * n / 2)), 3); d += (i ? 'L' : 'M') + (Math.sin(t) * r).toFixed(1) + ' ' + (-Math.cos(t) * r).toFixed(1); } return d + 'Z'; };
const hex = r => 'M' + [0, 1, 2, 3, 4, 5].map(i => (Math.sin(i * Math.PI / 3) * r).toFixed(1) + ' ' + (-Math.cos(i * Math.PI / 3) * r).toFixed(1)).join('L') + 'Z';
const ang = (p, v) => 130 - 260 * (v - p.min) / (p.max - p.min); // zu = rechts herum bis Anschlag
function tool(p, u) { // Werkzeug laut Fox-Handbuch zum Float X2
  const k = p.id[1]; return p.e === 'r' && u.b === 'fox' && /X2/.test(u.n) ? { l: '3-mm-Inbus', h: '6-mm-Inbus', r: '3-mm-Inbus', R: 'Drehring' }[k] : ''; }
function knob(p, u) {
  const k = p.id[1], c = (COL[u.b] || COLX)[k], id = 'kg' + p.id, big = k === 'h' || k === 'R', R = big ? 37 : 31, t = tool(p, u), sock = t.includes('Inbus');
  const shape = { fox: edge(R, big ? 5 : 4, big ? 12 : 9), rockshox: edge(R, 2, big ? 30 : 24), ohlins: edge(R, 6, 6) }[u.b] || edge(R, 3, big ? 18 : 14);
  let ticks = ''; for (let i = p.min; i <= p.max; i++) { const a = ang(p, i) * Math.PI / 180, x = Math.sin(a), y = -Math.cos(a); ticks += `<path data-i="${i}" d="M${(x * 45).toFixed(1)} ${(y * 45).toFixed(1)}L${(x * 52).toFixed(1)} ${(y * 52).toFixed(1)}"/>`; }
  return `<svg viewBox="-66 -58 132 104" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient></defs>
<g id="t-${p.id}" stroke="var(--cmp)" stroke-width="2" stroke-linecap="round">${ticks}</g>
<circle r="${R + 3}" fill="#0b0e0f" opacity=".22" cy="3"/><g class="rot" id="k-${p.id}"><path d="${shape}" fill="url(#${id})" stroke="#0b0e0f" stroke-width="1.5"/>${sock ? `<circle r="${R * .62}" fill="#0b0e0f" opacity=".28"/><path d="${hex(p.id[1] === 'h' ? 14 : 9)}" fill="#0b0e0f"/>` : u.b === 'rockshox' && !big ? `<rect x="-6" y="${-R + 3}" width="12" height="${2 * R - 6}" rx="5" fill="#fff" opacity=".17"/>` : `<circle r="${R * .58}" fill="#fff" opacity=".13"/><circle r="${R * .58}" fill="none" stroke="#0b0e0f" stroke-opacity=".4"/>`}<path d="M0 ${-R + 3}V${-R + (sock ? 11 : 17)}" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g><circle class="grab" data-turn="${p.id}" r="55"/></svg>`;
}
const NM = { h: ['High-Speed', 'Druckstufe'], l: ['Low-Speed', 'Druckstufe'], R: ['High-Speed', 'Zugstufe'], r: ['Low-Speed', 'Zugstufe'] };
// Am Knopf steht links „auf“, rechts „zu“: Plus (auf) sitzt deshalb links, Minus (zu) rechts
const step = (p, lab) => { const bt = (d, z) => `<button type="button" data-s="${p.id}" data-d="${d}" aria-label="${esc(lab)} ${p.click ? d > 0 ? 'auf' : 'zu' : d > 0 ? 'plus' : 'minus'}">${z}</button>`, m = bt(-1, '−'), q = bt(1, '+'); return `<div class="st">${p.click ? q : m}<input id="i-${p.id}" data-p="${p.id}" inputmode="${p.st < 1 ? 'decimal' : 'numeric'}" autocomplete="off" aria-label="${esc(lab)}">${p.click ? m : q}</div>`; };
function panels() {
  const { b, P } = C, U = E.units(b);
  for (const e of ['f', 'r']) {
    const u = U[e], ks = ORD.map(k => P.find(p => p.id === e + k)).filter(Boolean);
    $('p' + e).innerHTML = `<div class="ph">${ICON(e === 'f' ? 'fork' : 'shock')}<div><h3>${e === 'f' ? 'Gabel' : 'Dämpfer'}</h3><p class="s">${esc(u.n)}</p></div><button type="button" data-chg>Wechseln</button></div><div class="kn">` + ks.map(p => { const n = NM[p.id[1]], a = p.one ? p.id[1] === 'r' ? ['Zugstufe', 'Rebound'] : ['Druckstufe', 'Compression'] : n, t = tool(p, u); return `<div class="k ${'lh'.includes(p.id[1]) ? 'co' : 're'}" id="c-${p.id}"${p.one ? ' style="grid-column:1/-1"' : ''}><strong>${ICON(IC(p))}${a[0]}</strong><span class="s">${a[1]}${t ? ', ' + t : ''}</span>${knob(p, u)}<p class="hint"><span>auf <small>(${/[rR]/.test(p.id[1]) ? 'schnell' : 'weich'})</small></span><span>zu <small>(${/[rR]/.test(p.id[1]) ? 'langsam' : 'hart'})</small></span></p>${step(p, long(p))}<p class="un" id="h-${p.id}"></p></div>`; }).join('') + '</div><div class="lns">' + P.filter(p => p.e === e && !p.click && !p.w).map(p => `<div class="ln" id="c-${p.id}"><div><strong>${ICON(IC(p))}${p.n}</strong><span class="s">${p.u === 'Stück' ? 'höchstens ' + p.max : p.u}<span id="h-${p.id}"></span></span></div>${step(p, long(p))}</div>`).join('') + (e === 'r' && u.coil ? '<div class="chips" id="spr"></div>' : '') + '</div>';
  }
  const one = e => { const t = P.find(p => p.id === 't' + e), k = P.find(p => p.id === 'b' + e); return `<div class="wb"><h3>${ICON('tyre')}${e === 'f' ? 'Vorderrad' : 'Hinterrad'}</h3><div class="ln" id="c-${t.id}"><div><strong>${ICON('gauge')}Reifendruck</strong><span class="s">${t.u}<span id="h-${t.id}"></span></span></div>${step(t, long(t))}</div><div id="c-${k.id}" style="padding-top:12px"><strong>${ICON('pad')} Bremsbelag</strong><span class="s" id="h-${k.id}"></span><div class="pads">${seg(k.opts.map((n, i) => [i, n]).slice(1), () => false, `data-pad="${k.id}" data-v`)}</div></div></div>`; };
  $('pw').innerHTML = `<div class="head" style="margin:0 0 10px"><span class="s">Reifendruck in</span><div class="seg un2">${seg([['bar', 'bar'], ['psi', 'psi']], v => v === (S.ui.ty || 'bar'), 'data-ty2')}</div></div><div class="wh">` + one('r') + one('f') + '</div>';
}
function values() {
  const { b, P, B, s, ls } = C, U = E.units(b), c = b.cond; if ($('spr')) { const l = b.parts.filter(x => x.cat === 'feder' && x.rate); $('spr').innerHTML = `<span class="s" style="width:100%">${l.length ? 'Deine Federn, tippen zum Einbauen' : 'Welche Federn hast du da? Trag sie mit Härte und Bestand ein.'}</span>` + [...l].sort((x, y) => x.rate - y.rate).map(x => `<button type="button" data-spr="${+x.rate}" class="${+x.rate === s.rp ? 'on' : ''}" aria-pressed="${+x.rate === s.rp}">${num(x.rate)}</button>`).join('') + `<button type="button" class="ib" data-pnew="feder">${ICON('plus')}Feder</button>`; }
  for (const p of P) {
    const i = $('i-' + p.id), v = s[p.id];
    if (p.opts) { document.querySelectorAll(`[data-pad=${p.id}]`).forEach(x => { const y = +x.dataset.v === v; x.classList.toggle('on', y); x.setAttribute('aria-pressed', y); }); $('h-' + p.id).innerHTML = C.d.includes(p) ? `, <span class="ho">vorher ${val(p, ls[p.id])}</span>` : ''; continue; }
    if (!i) continue; if (document.activeElement !== i) i.value = val(p, v);
    const ch = C.d.includes(p); i.style.color = ch ? `var(--${p.e})` : '';
    if (p.click) {
      $('k-' + p.id).style.transform = `rotate(${ang(p, v)}deg)`;
      for (const t of $('t-' + p.id).children) { const n = +t.dataset.i; t.setAttribute('stroke', n === v ? `var(--${p.e})` : n === ls[p.id] && ch ? 'var(--ink)' : 'var(--cmp)'); t.setAttribute('stroke-width', n === v ? 5 : n === ls[p.id] && ch ? 3.5 : 1.6); }
      const mk_ = U[p.e].mark && p.e === 'f' && 'lh'.includes(p.id[1]), m = p.max / 2 - v;
      $('h-' + p.id).innerHTML = ch ? `<span class="ho">vorher ${ls[p.id]}</span>` : mk_ ? `Skala ${m > 0 ? '+' : m < 0 ? '−' : ''}${Math.abs(m)}` : p.pos ? `Stellung ${p.pos[v]}` : `von ${p.max}`;
    } else {
      const air = (p.id === 'fp' || p.id === 'rp') && p.u === 'psi', q = air ? E.fill(v, +c.fill, +c.temp) : 0;
      $('h-' + p.id).innerHTML = (ch ? `, <span class="ho">vorher ${val(p, ls[p.id])}</span>` : '') + (air && Math.abs(q - v) >= 1.5 ? `<br>bei ${num(c.fill)} °C ${num(q)} psi aufpumpen` : '');
    }
  }
}

// ---------- Heute ----------
const seg = (o, on, attr) => o.map(([v, n]) => `<button type="button" ${attr}="${v}" class="${on(v) ? 'on' : ''}" aria-pressed="${on(v)}">${esc(n)}</button>`).join('');
function conds() {
  const c = bike().cond, fs = (l, h) => `<fieldset><legend>${l}</legend><div class="row">${h}</div></fieldset>`;
  const sy = e => seg(Object.entries(E.SYM).filter(([k]) => k[0] === e && !k.endsWith('_durch')).map(([k, v]) => [k, v[0]]), v => c.sym.includes(v), 'data-sym');
  $('c1').innerHTML = Object.entries(E.COND).map(([g, d]) => fs(d.n, seg(d.o, v => v === c[g], `data-g="${g}" data-v`))).join('') + fs('Strecke', seg(Object.entries(E.TERR).map(([k, v]) => [k, v[0]]), v => c.terr.includes(v), 'data-ter'))
    + `<div class="g" style="margin-bottom:16px"><label>Temperatur Strecke, °C<input class="f" id="tp" type="number" min="-15" max="40" value="${+c.temp}"></label><label>Beim Aufpumpen, °C<input class="f" id="tfi" type="number" min="-15" max="40" value="${+c.fill}"></label></div>`;
  $('c2').innerHTML = `<fieldset><legend>Balance: <span id="baln"></span></legend><input type="range" id="bal" min="-2" max="2" step="1" value="${+c.bal}" aria-label="Balance"><div class="ends"><span>Front zu tief</span><span>passt</span><span>Heck zu tief</span></div></fieldset>` + fs('Was stört dich vorn?', sy('f')) + fs('Was stört dich hinten?', sy('r'));
  sagUI(); baln();
}
const SE = { f: 'Gabel', r: 'Dämpfer' }, smax = e => e === 'f' ? bike().f : bike().stroke, sagT = (e, m) => `${num(m.mm / smax(e) * 100)} % (${num(m.mm, m.mm % 1 ? 1 : 0)} mm)`, DN = ['keine', 'einmal', 'mehrmals'];
function sagUI() {
  const c = bike().cond, pc = S.ui.su === 'pc', U = E.units(bike());
  $('c0').innerHTML = `<fieldset><legend>Sag gemessen</legend><div class="head" style="margin:0 0 8px"><span class="s">Eingabe in</span><div class="seg un2">${seg([['mm', 'mm'], ['pc', '%']], v => v === (pc ? 'pc' : 'mm'), 'data-su')}</div></div><div class="g">` + ['f', 'r'].map(e => { const m = c['s' + e]; return `<label>${SE[e]}, ${pc ? '%' : e === 'f' ? 'mm' : 'mm Hub'}<input class="f" data-sag="${e}" inputmode="decimal" autocomplete="off" value="${m ? num(pc ? m.mm / smax(e) * 100 : m.mm, (pc ? m.mm / smax(e) * 100 : m.mm) % 1 ? 1 : 0) : ''}"><span class="s" id="sg-${e}"></span></label>`; }).join('') + `</div></fieldset><div class="g">` + ['f', 'r'].map(e => `<fieldset><legend>Durchschlag ${e === 'f' ? 'vorn' : 'hinten'}</legend><div class="row">${seg(DN.map((n, i) => [i, n]), v => v === (c['d' + e] || 0), `data-dur="${e}" data-v`)}</div></fieldset>`).join('') + '</div>';
  sagN();
}
function sagN() { const c = bike().cond, U = E.units(bike()); for (const e of ['f', 'r']) { const m = c['s' + e], t = U[e].sag; $('sg-' + e).textContent = (m ? sagT(e, m) + (m.mm / smax(e) * 100 < t[0] - .5 ? ', zu wenig' : m.mm / smax(e) * 100 > t[1] + .5 ? ', zu viel' : ', passt') + '. ' : '') + `Ziel ${t[0]} bis ${t[1]} %`; } }
const baln = () => $('baln').textContent = E.BAL[bike().cond.bal]?.[0] || 'ausgewogen';
function proposal() {
  const d = diff(C.P, C.rf, C.rec.s), open = diff(C.P, C.s, C.rec.s);
  $('ref').textContent = C.last ? 'Ausgehend von den Werten, die du zuletzt eingestellt hast.' : 'Ausgehend von den Startwerten der Tabelle. Sobald du etwas änderst, geht der Vorschlag von deinem Setup aus.';
  $('prop').innerHTML = d.length ? d.map(p => `<div class="pr"><strong>${long(p)}</strong><span class="n">${val(p, C.rf[p.id])} → ${val(p, C.rec.s[p.id])}</span><span class="s">${esc([...new Set(C.rec.reasons[p.id])].join(', '))}</span></div>`).join('') : '<p>Lass alles, wie es ist. Wähl oben aus, was heute anders ist oder dich stört.</p>';
  $('take').disabled = !d.length || !open.length; $('take').textContent = d.length && !open.length ? 'Ist übernommen' : 'Vorschlag übernehmen';
}

// ---------- Wirkung ----------
function cmpSel() {
  const b = C.b, o = [['last', C.prev ? 'Stand davor' : 'Startwerte'], ...(C.prev ? [['base', 'Startwerte']] : []), ['rec', 'Vorschlag'], ...b.saves.filter(x => fits(b, x) && x !== C.last && x !== C.prev).map(x => [x.id, x.name + ', ' + x.date.split(',')[0]])];
  if (!o.some(x => x[0] === S.ui.cmp)) S.ui.cmp = 'last';
  $('cmp').innerHTML = o.map(([v, n]) => `<option value="${esc(v)}">${esc(n)}</option>`).join(''); $('cmp').value = S.ui.cmp; $('cmpn').textContent = o.find(x => x[0] === S.ui.cmp)[1];
  const sv = b.saves.find(x => x.id === S.ui.cmp); C.cs = S.ui.cmp === 'rec' ? C.rec.s : S.ui.cmp === 'base' ? C.B.s : sv ? full(sv.s, C.P, C.B) : C.ls;
}
const G_ = {};
function chart(e, kind) {
  const key = 'g-' + e + '-' + kind, v = $(key), W = v.clientWidth, H = v.clientHeight; if (!W) return; const L = 44, R = 12, T = 12, Bm = 38, b = C.b;
  let xs, xt, yt, xl, y0 = 0, y1, x0, x1, A, K, fx, fy;
  if (kind === 's') { const k = e === 'f' ? 'F' : 'R', a = E.springs(b, C.B, C.s)[k], c = E.springs(b, C.B, C.cs)[k], D = b[e]; xs = Array.from({ length: 81 }, (_, i) => i / 80 * D); A = xs.map(x => a(x / D)); K = xs.map(x => c(x / D)); x0 = 0; x1 = D; y1 = Math.ceil(Math.max(...A, ...K) / 500) * 500; const st = y1 > 4000 ? 2000 : y1 > 2000 ? 1000 : 500; yt = []; for (let y = 0; y <= y1; y += st) yt.push(y); xt = [0, .25, .5, .75, 1].map(q => Math.round(D * q)); xl = 'Federweg am Rad in mm'; fx = x => num(x) + ' mm'; fy = y => num(y) + ' N'; }
  else { const a = E.damper(b, C.B, C.s, e), c = E.damper(b, C.B, C.cs, e); xs = Array.from({ length: 121 }, (_, i) => -2 + i / 30); A = xs.map(a); K = xs.map(c); x0 = -2; x1 = 2; const m = Math.ceil(Math.max(...[...A, ...K].map(Math.abs)) / 250) * 250; y0 = -m; y1 = m; yt = [-m, 0, m]; xt = [-2, -1, 0, 1, 2]; xl = 'Zugstufe ← m/s → Druckstufe'; fx = x => (x < 0 ? 'Ausfedern ' : 'Einfedern ') + num(Math.abs(x), 1) + ' m/s'; fy = y => num(Math.abs(y)) + ' N'; }
  const X = x => L + (x - x0) / (x1 - x0) * (W - L - R), Y = y => H - Bm - (y - y0) / (y1 - y0) * (H - T - Bm), Pt = q => q.map((y, i) => (i ? 'L' : 'M') + X(xs[i]).toFixed(1) + ' ' + Y(y).toFixed(1)).join('');
  let h = yt.map(y => `<path d="M${L} ${Y(y)}H${W - R}" stroke="var(--line)"/><text x="${L - 6}" y="${Y(y) + 4}" text-anchor="end">${num(Math.abs(y))}</text>`).join('') + xt.map(x => `<text x="${X(x)}" y="${H - Bm + 17}" text-anchor="middle">${num(Math.abs(x))}</text>`).join('') + `<text x="${(L + W - R) / 2}" y="${H - 4}" text-anchor="middle">${xl}</text><text x="${L + 5}" y="${T + 11}">N</text>`;
  h += `<path d="${Pt(A)}" fill="none" stroke="var(--${e})" stroke-width="2.6" stroke-linejoin="round"/><path d="${Pt(K)}" fill="none" stroke="var(--cmp)" stroke-width="1.8" stroke-dasharray="5 4"/>`;
  if (kind === 's') { const x = (e === 'f' ? C.sag.f : C.sag.xr) * b[e], y = e === 'f' ? C.B.loadF : C.B.loadR; h += `<circle cx="${X(x)}" cy="${Y(y)}" r="6" fill="var(--${e})" stroke="var(--bg)" stroke-width="2"/><text x="${X(x) + 10}" y="${Y(y) + 17}">Sag ${num((e === 'f' ? C.sag.f : C.sag.r) * 100)} %</text>`; }
  v.innerHTML = h; G_[key] = { xs, A, K, fx, fy, L, R, W };
}
for (const key of ['g-f-s', 'g-r-s', 'g-f-d', 'g-r-d']) {
  const v = $(key), tip = v.nextElementSibling;
  const mv = ev => { const g = G_[key]; if (!g) return; const px = ev.clientX - v.getBoundingClientRect().left, q = Math.min(1, Math.max(0, (px - g.L) / (g.W - g.L - g.R))), i = Math.round(q * (g.xs.length - 1)); tip.innerHTML = `${g.fx(g.xs[i])}<br>aktuell ${g.fy(g.A[i])}<br>Vergleich ${g.fy(g.K[i])}`; tip.style.display = 'block'; tip.style.left = Math.min(g.W - tip.offsetWidth - 4, Math.max(0, px + 12)) + 'px'; };
  v.addEventListener('pointermove', mv); v.addEventListener('pointerdown', mv); v.addEventListener('pointerleave', () => tip.style.display = 'none');
}
const charts = () => { cmpSel(); for (const e of ['f', 'r']) for (const k of ['s', 'd']) chart(e, k); };

// ---------- Verlauf ----------
const dayT = x => { if (!x.day || !x.cond) return []; const c = x.cond; return [...Object.entries(E.COND).map(([g, d]) => { const o = d.o.find(q => q[0] === c[g]); return o && `${d.n}: ${o[1]}`; }), ...(c.terr || []).map(k => E.TERR[k]?.[0]), `${num(+c.temp)} °C`, +x.day.bal ? E.BAL[x.day.bal]?.[0] : '', ...x.day.sym.map(k => E.SYM[k] && `${E.SYM[k][0]} (${k[0] === 'f' ? 'vorn' : 'hinten'})`)].filter(Boolean).map(esc); };
function logs() {
  const { b, P, B } = C, { f, r } = E.units(b);
  const ev_ = b.tests.filter(t => t.end).map(t => [t.t0, testCard(t)]), sv_ = b.saves.map((x, i) => {
    const ft = fits(b, x), prev = ft && b.saves.slice(i + 1).find(y => fits(b, y)), a = ft && full(x.s, P, B), q = prev && full(prev.s, P, B), d = prev ? diff(P, q, a) : [];
    const tags = !ft ? '<span>andere Gabel oder anderer Dämpfer</span>' : prev ? d.map(p => `<span>${long(p)} ${val(p, q[p.id])} → <b>${val(p, a[p.id])}</b></span>`).join('') || '<span>unverändert</span>' : P.filter(p => !p.opts || a[p.id]).map(p => `<span>${long(p)} <b>${val(p, a[p.id])}</b></span>`).join('');
    const nt = [...dayT(x), ...['f', 'r'].flatMap(e => [x.cond?.['s' + e] && `Sag ${SE[e]} ${sagT(e, x.cond['s' + e])}${Math.abs(x.cond['s' + e].v - x.s[e + 'p']) > .05 ? ' bei ' + num(x.cond['s' + e].v) : ''}`, x.cond?.['d' + e] && `Durchschlag ${e === 'f' ? 'vorn' : 'hinten'} ${DN[x.cond['d' + e]]}`])].filter(Boolean), XU = E.FORKS[x.fork] && E.SHOCKS[x.shock] && E.units({ ...x, adj: {} });
    return `<div class="sv"><h3>${esc(x.name)}<span>${esc(x.date)}</span></h3>${XU ? `<p class="s">${esc(XU.f.n)}, ${esc(XU.r.n)}</p>` : ''}${nt.length ? `<div class="tags" style="margin-bottom:4px">${nt.map(q => `<span><b>${q}</b></span>`).join('')}</div>` : ''}${x.note ? `<p class="nz">${esc(x.note)}</p>` : ''}<div class="tags">${tags}</div><div class="row"><button data-load="${esc(x.id)}" ${ft ? '' : 'disabled'}>Einstellen</button><button data-cmp="${esc(x.id)}" ${ft ? '' : 'disabled'}>Vergleichen</button><button data-rm="${esc(x.id)}">Löschen</button></div></div>`; }).map((h, i) => [ts(b.saves[i]), h]);
  $('saves').innerHTML = sv_.length + ev_.length ? [...sv_, ...ev_].sort((x, y) => y[0] - x[0]).map(x => x[1]).join('') : '<p>Noch kein Eintrag. Sobald du etwas änderst, steht es hier mit Datum.</p>';
  $('unitnote').innerHTML = [f, r].map(u => `<b>${esc(u.n)}:</b> ${{ h: 'Tabelle des Herstellers.', r: 'Tabelle eines Radherstellers.', m: 'Kein Tabellenwert des Herstellers.' }[u.q]} ${esc(u.note || '')} Klickzahlen: ${{ h: 'vom Hersteller', r: 'aus der Tabelle eines Radherstellers', t: 'aus einem Test oder nachgezählt', m: 'ungeprüft, zähl bitte nach' }[u.cq || 'm']}.`).join('<br>') + (r.coil ? '<br>Die Federhärte hinten ist aus Gewicht, Federweg, Hub und Ziel-Sag gerechnet.' : '');
  $('src').innerHTML = [...new Set([...f.src, ...r.src, 'com'])].map(k => `<li><a href="${E.SRC[k][1]}">${esc(E.SRC[k][0])}</a></li>`).join('');
}

function tabs() {
  const t = S.ui.tab, miss = bike().parts.some(short_); $('tabs').innerHTML = [['set', 'Einstellen', 'dial'], ['heu', 'Heute', 'day'], ['tst', 'Test, Race', 'watch'], ['wir', 'Vergleich', 'curve'], ['tei', 'Rad-Daten', 'box'], ['log', 'Verlauf', 'log']].map(([v, n, i]) => `<button type="button" data-tab="${v}" class="${v === t ? 'on' : ''}" aria-pressed="${v === t}">${ICON(i)}${n}${v === 'tei' && miss ? '<span class="dot" title="Bestand zu klein"></span>' : ''}</button>`).join('');
  $('dl').hidden = t === 'tst' || t === 'set'; for (const k of ['set', 'heu', 'tst', 'wir', 'tei', 'log']) $('v-' + k).hidden = k !== t;
  $('seg').innerHTML = ['r', 'f', 'w'].map(e => `<button type="button" data-end="${e}" style="--c:var(--${e === 'w' ? 'act' : e})" class="${S.ui.end === e ? 'on' : ''}" aria-pressed="${S.ui.end === e}">${{ f: 'Gabel', r: 'Dämpfer', w: 'Bremse, Reifen' }[e]}</button>`).join(''); $('pw').hidden = S.ui.end !== 'w'; $('pf').hidden = S.ui.end !== 'f'; $('pr').hidden = S.ui.end !== 'r';
}
function light() { calc(); summary(); values(); if (S.ui.tab === 'heu') proposal(); if (S.ui.tab === 'wir') wview(); if (S.ui.tab === 'log') logs(); if (S.ui.tab === 'tei') { const q = S.ui.sub === 'geo'; $('subs').innerHTML = [['teile', 'Anbauteile', 'tool'], ['geo', 'Geo-Daten', 'ruler']].map(([v, n, i]) => `<button type="button" data-sub="${v}" class="${q === (v === 'geo') ? 'on' : ''}" aria-pressed="${q === (v === 'geo')}">${ICON(i)}${n}</button>`).join(''); $('plist').hidden = q; $('padd').hidden = q; $('glist').hidden = !q; q ? geoView() : stock(); } if (typeof testView === 'function') testView(); }
function all_() { late = false; calc(); S.ui.sel = C.b.id; $('bikes').innerHTML = S.bikes.map(x => `<option value="${esc(x.id)}">${esc(x.name)}</option>`).join('') + '<option value="+">Neues Rad anlegen</option>' + (S.bikes.length > 1 && exs().length ? '<option value="-">Beispiele löschen</option>' : ''); $('bikes').value = C.b.id; drawBike(); tabs(); panels(); conds(); light(); }
let raf = 0; const soon = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; light(); }); };
function show(tab) { S.ui.tab = tab; local(); tabs(); light(); const y = $('tabs').parentNode.getBoundingClientRect().top; if (y < 0) scrollTo({ top: scrollY + y }); }

// ---------- Sichern und Laden ----------
const bkInfo = () => { const t = S.ui.bk; $('bkd').textContent = t ? 'Zuletzt gesichert: ' + new Date(t).toLocaleString('de-DE', { dateStyle: 'medium', timeStyle: 'short' }) + ' Uhr' : 'Noch nicht als Datei gesichert.'; };
$('exp').addEventListener('click', async () => {
  const bikes = S.bikes.filter(b => !b.sample); if (!bikes.length) { msg('Noch nichts zu sichern. Leg erst ein Rad an oder trag etwas ein.'); return; }
  const d = new Date(), z = n => String(n).padStart(2, '0'), names = bikes.map(b => b.name), nice = s => s.replace(/[äöüÄÖÜß]/g, c => ({ ä: 'ae', ö: 'oe', ü: 'ue', Ä: 'Ae', Ö: 'Oe', Ü: 'Ue', ß: 'ss' })[c]).normalize('NFD').replace(/[^a-zA-Z0-9\u0300-\u036f]+/g, '-').replace(/[\u0300-\u036f]/g, '').replace(/^-+|-+$/g, '').slice(0, 30) || 'Rad', name = `koubana-klicks_${S.ui.nick ? nice(S.ui.nick) + '_' : ''}${names.slice(0, 3).map(nice).join('_')}${names.length > 3 ? '_und-' + (names.length - 3) + '-weitere' : ''}_${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}_${z(d.getHours())}${z(d.getMinutes())}.${window.claude ? 'json' : 'klicks'}`, blob = new Blob([JSON.stringify({ app: 'fahrwerk-setup', v: 1, date: d.toISOString(), ...(S.ui.nick && { nick: S.ui.nick }), raeder: names, bikes }, null, 1)], { type: window.claude ? 'application/json' : 'application/octet-stream' });
  try {
    if (window.claude?.use) { const dl = await claude.use('downloads'); if (!dl) throw 0; await dl.save({ filename: name, data: blob }); }
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
    S.ui.bk = +d; local(); bkInfo(); $('leb').textContent = 'Gesichert, nochmal sichern'; msg('Datei gesichert');
  } catch (e) { msg('Sichern hat nicht geklappt'); }
});
$('imp').addEventListener('click', () => $('impf').click());
// Zusammenführen: Einträge beider Seiten nach Zeit, gleiche nur einmal. Stammdaten vom zuletzt geänderten Rad.
const ts = x => { if (x.t) return x.t; const m = String(x.date).match(/(\d+)\.(\d+)\.(\d+), (\d+):(\d+)/); return m ? +new Date(m[3], m[2] - 1, m[1], m[4], m[5]) : 0; };
const low = v => String(v ?? '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ''), ids = b => [b.id, ...(b.alias || [])];
const pkey = x => [x.cat, low(x.name), x.rate || '', x.hub || '', x.di || '', x.da || '', x.w || ''].join('|');
function merge(a, b) { // a = hier, b = aus der Datei
  if (a.sample) return { ...copyOf(b), id: a.id, alias: [...new Set([...ids(a), ...ids(b)])].filter(x => x !== a.id) };
  const nb = (b.upd || 0) > (a.upd || 0), M = nb ? b : a, o = { ...copyOf(M), id: a.id, upd: Math.max(a.upd || 0, b.upd || 0) }, al = [...new Set([...ids(a), ...ids(b)])].filter(x => x !== a.id); if (al.length) o.alias = al;
  const sv = new Map(); for (const x of [...a.saves, ...b.saves]) if (!sv.has(x.id) || ts(x) > ts(sv.get(x.id))) sv.set(x.id, x); o.saves = copyOf([...sv.values()]).sort((x, y) => ts(y) - ts(x));
  const top = o.saves.find(x => fits(o, x)), mine = M.saves.find(x => fits(o, x)); if (top && (!mine || mine.id !== top.id || ts(mine) !== ts(top))) o.ov = { ...top.s }; // neuester Eintrag gilt; noch nicht Eingetragenes bleibt nur, wenn es darauf aufbaut
  const P = a.parts.map(x => ({ ...x })); for (const y of b.parts) { const k = P.findIndex(x => x.id === y.id || pkey(x) === pkey(y)); if (k < 0) P.push({ ...y }); else if ((y.upd || b.upd || 0) > (P[k].upd || a.upd || 0)) P[k] = { ...y, id: P[k].id }; } o.parts = P;
  o.geo = copyOf((b.geo.upd || 0) > (a.geo.upd || 0) ? b.geo : a.geo); // Geo-Daten: zuletzt geändert gilt, unabhängig von den Klicks
  for (const k of ['plans', 'tests']) { const m = new Map(); for (const x of [...a[k], ...b[k]]) if (!m.has(x.id) || (x.upd || 0) > (m.get(x.id).upd || 0)) m.set(x.id, x); o[k] = copyOf([...m.values()]).sort((x, y) => (y.t0 || y.upd || 0) - (x.t0 || x.upd || 0)); } // laufende und gefahrene Tests: jüngster Stand gilt
  return o;
}
const readF = async f => { try { const j = JSON.parse(await f.text()); if (j.app === 'fahrwerk-setup' && Array.isArray(j.bikes)) { const l = j.bikes.filter(ok).map(norm); if (l.length) return { nick: typeof j.nick === 'string' ? j.nick.trim().slice(0, 24) : '', date: +new Date(j.date) || 0, bikes: l, file: f.name }; } } catch (e) {} return null; };
const askK = n => new Promise(r => { $('kdt').textContent = n.length === 1 ? `Datei von ${n[0]}` : `Dateien von ${n.join(', ')}`; let a = ''; const c = ev => { const t = ev.target.closest('[data-kd]'); if (t) { a = t.dataset.kd; $('kd').close(); } }; $('kd').addEventListener('click', c); $('kd').addEventListener('close', () => { $('kd').removeEventListener('click', c); r(a); }, { once: true }); $('kd').showModal(); });
async function take(fl) {
  if (!fl.length) return;
  { // Datei mit anderem Nicknamen: erst fragen, sonst landen fremde Räder in der eigenen Liste
    const q = await Promise.all(fl.map(readF)), fr = q.map(x => !!x?.nick && low(x.nick) !== low(S.ui.nick));
    if (fr.some(Boolean)) { const a = await askK([...new Set(q.filter((x, i) => fr[i]).map(x => x.nick))]); if (a === 'v') kadd(q.filter((x, i) => fr[i])); if (a !== 'z') fl = fl.filter((x, i) => !fr[i]); if (!fl.length) return a === 'v' ? 'v' : ''; }
  }
  let good = 0, neu = 0, akt = new Set(), ein = 0; const bad = [], first = {};
  for (const f of fl) {
    const l = (await readF(f))?.bikes || [];
    if (!l.length) { bad.push(f.name); continue; } good++;
    for (const b of l) {
      let i = S.bikes.findIndex(x => ids(x).some(q => ids(b).includes(q))); if (i < 0) i = S.bikes.findIndex(x => !x.sample && x.type === b.type && low(x.name) === low(b.name));
      if (i < 0) { addBike(b); neu++; ein += b.saves.length; i = S.bikes.indexOf(b); }
      else { const a = S.bikes[i], o = merge(a, b); if (same(a, o)) continue; if (!first[a.id]) { first[a.id] = 1; if (!a.sample) (hist[a.id] = hist[a.id] || []).push(JSON.stringify(a)); } ein += o.saves.length - a.saves.length; S.bikes[i] = o; akt.add(a.id); }
      const id = S.bikes[i].id; S.gone = S.gone.filter(x => x !== id); if (!S.dirty.includes(id)) S.dirty.push(id); S.ui.sel = id;
    }
  }
  local(); push(); all_();
  const n = (z, e, m) => `${z} ${z === 1 ? e : m}`, t = (good ? neu || akt.size ? `${n(good, 'Datei', 'Dateien')} zusammengeführt: ${[neu && n(neu, 'Rad neu', 'Räder neu'), akt.size && n(akt.size, 'Rad ergänzt', 'Räder ergänzt'), n(ein, 'Eintrag dazu', 'Einträge dazu')].filter(Boolean).join(', ')}.` : 'Alles schon da, nichts zu ergänzen.' : '') + (bad.length ? ` Keine Räder aus Koubana Klicks in: ${bad.join(', ')}` : '');
  $('mres').textContent = t.trim(); $('mres').hidden = false; msg(good ? neu || akt.size ? 'Zusammengeführt' : 'Alles schon da' : 'Datei passt nicht');
}
$('impf').addEventListener('change', ev => { const fl = [...ev.target.files]; ev.target.value = ''; take(fl); });
// Web-App: Doppelklick am PC (file_handlers) und „Teilen“ auf Android (share_target, sw.js legt die Dateien ab)
async function taken(fl) { if (!fl.length) return; document.querySelector('[data-tab=log]').click(); const a = await take(fl); if ($('hi').open) $('hi').close(); if (a !== 'v') $('mres').scrollIntoView({ block: 'center' }); }
if (!window.claude && 'launchQueue' in window) launchQueue.setConsumer(async p => { const fl = []; for (const h of p.files || []) { try { fl.push(await h.getFile()); } catch (e) {} } taken(fl); });
if (!window.claude && new URLSearchParams(location.search).has('geteilt')) (async () => {
  history.replaceState(null, '', location.pathname); const c = await caches.open('koubana-geteilt'), fl = [];
  for (const q of await c.keys()) { const r = await c.match(q); fl.push(new File([await r.blob()], decodeURIComponent(r.headers.get('x-name') || 'Datei'))); await c.delete(q); }
  taken(fl);
})().catch(() => {});
bkInfo();

// ---------- Vergleich mit Kolleg*innen ----------
// Fremde Räder liegen getrennt von den eigenen und werden nie in die Sicherung geschrieben
const KK = 'koubana-kollegen-v1'; let KL = []; try { KL = (JSON.parse(localStorage.getItem(KK)) || []).map(x => ({ ...x, bikes: x.bikes.filter(ok).map(norm) })).filter(x => x.bikes.length); } catch (e) { KL = []; }
const ksave = () => { try { localStorage.setItem(KK, JSON.stringify(KL)); } catch (e) { msg('Der Speicher im Browser ist voll'); } };
function kadd(q) {
  for (const x of q) { const k = x.nick ? low(x.nick) || x.nick : 'datei ' + x.file, n = { k, nick: x.nick || 'Ohne Nickname', date: x.date, bikes: x.bikes.map(b => ({ ...b, saves: b.saves.slice(0, 10), parts: [], plans: [], tests: [] })) }; KL = [n, ...KL.filter(y => y.k !== k)]; }
  const f = KL[0], m = f.bikes.find(b => b.type === bike().type) || f.bikes[0]; S.ui.kb = f.k + '|' + m.id; S.ui.ws = 'ko'; local(); ksave(); show('wir'); msg(q.length === 1 ? `Räder von ${f.nick} geladen` : `${q.length} Dateien geladen`);
}
const kget = v => { const i = String(v || '').lastIndexOf('|'), f = KL.find(x => x.k === String(v).slice(0, i)), b = f?.bikes.find(x => x.id === String(v).slice(i + 1)); return b && { f, b }; };
function kset(b) {
  const P = E.params(b), B = E.base(b); if (S.ui.ty === 'psi') for (const p of P) if (p.u === 'bar') { p.u = 'psi'; p.psi = 1; p.st = 1; }
  const s = full(b.ov, P, B), cal = { ...b.cal }, sg = {}; for (const e of ['f', 'r']) { const m = sg[e] = b.cond['s' + e] || b.saves.find(x => fits(b, x) && x.cond?.['s' + e])?.cond['s' + e]; if (m?.mm > 0 && m.v > 0) { cal[e + 'v'] = m.v; cal[e + 'mm'] = m.mm; } }
  const q = E.sag(b, { ...E.base({ ...b, cal }), s: B.s }, s); return { b, P, s, U: E.units(b), sag: { f: sg.f ? sg.f.mm / b.f : q.f, r: sg.r ? sg.r.mm / b.stroke : q.r }, sg };
}
const kgeo = (b, k) => { const g = b.geo, o = g.val[k] != null, v = o ? g.val[k] : gtpl(g, k); return typeof v === 'number' ? v + (['reach', 'ott', 'rs', 'fc'].includes(k) ? g.rs || 0 : 0) + (k === 'rs' && GEO[g.m]?.ka && !o ? g.k || 0 : 0) : v; };
function kview() {
  const cur = kget(S.ui.kb) || (KL[0] && { f: KL[0], b: KL[0].bikes[0] }), me = S.ui.nick || 'Du';
  const load = `<button type="button" class="${KL.length ? '' : 'pri'}" data-kl="auf">Datei von Kolleg*innen laden</button>`;
  if (!cur) { $('kv').innerHTML = `<div class="head"><h1>Mit Kolleg*innen</h1></div><div class="wb"><p style="margin:0 0 12px">Vergleich dein Rad mit den Rädern deiner Kolleg*innen. Sie tippen in ihrer App unter „Verlauf“ auf „Datei sichern“ und schicken dir die Datei. Deine eigenen Räder bleiben, wie sie sind.</p>${load}</div>`; return; }
  const A = kset(bike()), K = kset(cur.b), rows = [], nur = !!S.ui.kn; let sec = null;
  const S_ = (t, i) => rows.push(sec = { t, i, l: [] }), R = (n, a, b, x = {}) => { if (a == null && b == null) return; const ne = x.ne ?? a !== b; if (nur && !ne) return; const c = v => v == null || v === '' ? '–' : v, t = x.t ? ' class="t"' : ''; sec.l.push(`<div class="kr ${ne ? 'ne' : ''}"><b${t}>${c(a)}</b><span>${n}${x.d ? `<i>${x.d}</i>` : ''}</span><b${t}>${c(b)}</b>${x.bar || ''}</div>`); };
  const mod = b => b.geo.m && GEO[b.geo.m] ? esc(`${GEO[b.geo.m].n}${b.geo.s ? ', ' + b.geo.s : ''}`) : null, un = (v, u) => v == null ? null : `${v} <small>${u}</small>`;
  S_('Rad', 'bike'); R('Typ', TN(A.b), TN(K.b), { t: 1 }); R('Rahmen', mod(A.b), mod(K.b), { t: 1 }); R('Fahrer*in', un(num(A.b.rider), 'kg'), un(num(K.b.rider), 'kg')); R('Federweg vorn', un(num(A.b.f), 'mm'), un(num(K.b.f), 'mm')); R('Federweg hinten', un(num(A.b.r), 'mm'), un(num(K.b.r), 'mm')); R('Dämpferhub', un(num(A.b.stroke, A.b.stroke % 1 ? 1 : 0), 'mm'), un(num(K.b.stroke, K.b.stroke % 1 ? 1 : 0), 'mm'));
  const same_ = {}, row = id => { const p = A.P.find(x => x.id === id), q = K.P.find(x => x.id === id); if (!p && !q) return; const z = p || q, w = (x, o) => x && (x.opts ? o.s[id] ? x.opts[o.s[id]] : null : x.click ? `${val(x, o.s[id])} <small>von ${x.max}</small>` : un(val(x, o.s[id]), x.u)), a = w(p, A), b = w(q, K);
    const gl = p && q && p.u === q.u && p.max === q.max, df = gl && p.click && same_[p.e] ? Math.abs(A.s[id] - K.s[id]) : 0, pos = (x, o) => x ? (1 - (o.s[id] - x.min) / (x.max - x.min || 1)) * 100 : 0;
    R(z.click ? z.one ? z.id[1] === 'r' ? 'Zugstufe' : 'Druckstufe' : { l: 'Druckstufe Low', h: 'Druckstufe High', r: 'Zugstufe Low', R: 'Zugstufe High' }[id[1]] : z.w ? z.opts ? 'Bremsbelag' : 'Reifendruck' : z.n, a, b, { t: z.opts, ne: a !== b, d: df ? `${num(df)} ${df === 1 ? 'Klick' : 'Klicks'} Unterschied` : '', bar: z.click ? `<div class="kb" aria-hidden="true"><em>auf</em>${q ? `<u class="h" style="left:${pos(q, K)}%"></u>` : ''}${p ? `<u style="left:${pos(p, A)}%;${q && Math.abs(pos(p, A) - pos(q, K)) < 1 ? 'width:6px;height:6px;top:5px;margin-left:-3px' : ''}"></u>` : ''}<em>zu</em></div>` : '' }); };
  for (const e of ['f', 'r']) { S_(SE[e], e === 'f' ? 'fork' : 'shock'); same_[e] = A.b[e === 'f' ? 'fork' : 'shock'] === K.b[e === 'f' ? 'fork' : 'shock'] && okn(A.b[e + 'n'], K.b[e + 'n']); R('Modell', esc(A.U[e].n), esc(K.U[e].n), { t: 1 }); for (const k of [e + 'p', ...(e === 'f' ? ['fr2'] : []), e + 't', e + 'h', e + 'l', e + 'R', e + 'r']) row(k); const sg = o => `${num(o.sag[e] * 100)} <small>% ${o.sg[e] ? 'gemessen' : 'gerechnet'}</small>`; R('Sag', sg(A), sg(K), { ne: Math.round(A.sag[e] * 100) !== Math.round(K.sag[e] * 100) }); }
  S_('Vorderrad', 'tyre'); row('tf'); row('bf'); S_('Hinterrad', 'tyre'); row('tr'); row('br');
  S_('Geo-Daten', 'ruler'); for (const [k, n, u] of GF) { const f = b => { const v = kgeo(b, k); return v == null ? null : un(gnum(v), u); }; R(n, f(A.b), f(K.b)); }
  const hint = [!(same_.f && same_.r) && 'Verschiedene Gabeln oder Dämpfer: Die Klicks lassen sich dort nicht direkt übertragen, die Punkte zeigen nur die Lage zwischen auf und zu.', Math.abs(A.b.rider - K.b.rider) > 3 && 'Ihr wiegt unterschiedlich viel. Druck und Federhärte passen deshalb nicht eins zu eins.'].filter(Boolean);
  $('kv').innerHTML = `<div class="head"><h1>Mit Kolleg*innen</h1></div><div class="kw"><label>${esc(me)}<select class="f" id="ka">${S.bikes.map(b => `<option value="${esc(b.id)}" ${b === A.b ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}</select></label><label>${esc(cur.f.nick)}<select class="f" id="kb">${KL.map(f => `<optgroup label="${esc(f.nick)}">${f.bikes.map(b => `<option value="${esc(f.k + '|' + b.id)}" ${b === cur.b ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}</optgroup>`).join('')}</select></label></div>`
    + `<p class="s" style="margin:0 0 8px">${cur.f.date ? `Stand der Datei: ${new Date(cur.f.date).toLocaleDateString('de-DE')}. ` : ''}Voller Punkt: ${esc(me)}, Ring: ${esc(cur.f.nick)}.</p>` + hint.map(h => `<p class="s" style="margin:0 0 8px">${h}</p>`).join('') + `<div class="row"><button type="button" data-kl="nur" class="${nur ? 'on' : ''}" aria-pressed="${nur}">Nur Unterschiede</button></div>`
    + (rows.filter(x => x.l.length).map(x => `<div class="sv kg"><h2>${ICON(x.i)}${x.t}</h2>${x.l.join('')}</div>`).join('') || '<p style="margin-top:14px">Keine Unterschiede.</p>') + `<div class="row" style="margin-top:14px">${load}<button type="button" data-kl="weg">${esc(cur.f.nick)} entfernen</button></div>`;
}
function wview() {
  const q = S.ui.ws === 'ko'; $('wsub').innerHTML = [['wi', 'Wirkung', 'curve'], ['ko', 'Mit Kolleg*innen', 'bike']].map(([v, n, i]) => `<button type="button" data-ws="${v}" class="${q === (v === 'ko') ? 'on' : ''}" aria-pressed="${q === (v === 'ko')}">${ICON(i)}${n}</button>`).join(''); $('kv').hidden = !q; $('wk').hidden = q; q ? kview() : charts();
}
$('v-wir').addEventListener('click', ev => {
  const t = ev.target.closest('button'), d = t?.dataset; if (!d) return;
  if (d.ws) { S.ui.ws = d.ws; local(); wview(); document.querySelector(`[data-ws=${d.ws}]`).focus({ preventScroll: true }); }
  else if (d.kl === 'auf') $('kf').click();
  else if (d.kl === 'nur') { S.ui.kn = !S.ui.kn; local(); kview(); document.querySelector('[data-kl=nur]').focus({ preventScroll: true }); }
  else if (d.kl === 'weg') { const c = kget(S.ui.kb) || { f: KL[0] }; KL = KL.filter(x => x !== c.f); delete S.ui.kb; local(); ksave(); kview(); msg(`${c.f.nick} entfernt. Deine Räder sind unverändert.`); }
});
$('v-wir').addEventListener('change', ev => {
  const t = ev.target; if (t.id === 'kb') { S.ui.kb = t.value; local(); kview(); $('kb').focus({ preventScroll: true }); } else if (t.id === 'ka') { S.ui.sel = t.value; S.ui.cmp = 'last'; sel = ''; local(); all_(); $('ka').focus({ preventScroll: true }); }
  else if (t.id === 'kf') { const fl = [...t.files]; t.value = ''; Promise.all(fl.map(readF)).then(q => { const g = q.filter(Boolean); if (g.length) kadd(g); else msg('In der Datei stecken keine Räder aus Koubana Klicks'); }); }
});

// ---------- Teile und Lager ----------
// Lagersatz laut Commencal, Artikel W24BEARKITSUPDHV5: Bezeichnung, innen, außen, Breite, Anzahl, Stelle
const V5 = [['2231 LLU MAX', 22, 31, 7, 4, 'Hauptrahmen'], ['17289 LLU MAX', 17, 28, 9, 4, 'Unterer Link'], ['6801 LLU MAX', 12, 21, 5, 4, 'Kettenstreben'], ['3801 LLU MAX', 12, 21, 8, 4, '6-Gelenk-Anlenkung'], ['3802 LLU MAX', 15, 24, 7, 2, 'Umlenkhebel']];
const STD = { 6800: [10, 19, 5], 6801: [12, 21, 5], 6802: [15, 24, 5], 6803: [17, 26, 5], 6804: [20, 32, 7], 6805: [25, 37, 7], 6900: [10, 22, 6], 6901: [12, 24, 6], 6902: [15, 28, 7], 6903: [17, 30, 7], 6904: [20, 37, 9], 6000: [10, 26, 8], 6001: [12, 28, 8], 6002: [15, 32, 9], 608: [8, 22, 7], 688: [8, 16, 5], 698: [8, 19, 6], 3801: [12, 21, 8] };
$('bl').innerHTML = Object.entries(STD).map(([k, v]) => `<option value="${k}">${v.join(' × ')} mm</option>`).join('');
const CAT = { lager: ['Rahmenlager', 'bearing'], feder: ['Stahlfedern', 'spring'], belag: ['Bremsbeläge', 'pad'], dicht: ['Dichtungen und Service', 'seal'], reifen: ['Reifen', 'tyre'], sonst: ['Sonstiges', 'tool'] };
const FL = { lager: [['name', 'Bezeichnung', 't', '6902'], ['di', 'Innen, mm', 'n'], ['da', 'Außen, mm', 'n'], ['w', 'Breite, mm', 'n'], ['pos', 'Stelle am Rad', 't', 'Hauptlager'], ['need', 'Im Rad verbaut', 'i']], feder: [['rate', 'Federhärte, lb/in', 'n'], ['hub', 'Federhub, mm', 'n'], ['name', 'Marke, Modell', 't', 'SLS'], ['need', 'Mindestbestand', 'i']], belag: [['name', 'Modell', 't', 'Shimano D03S'], ['mix', 'Mischung', 's'], ['need', 'Mindestbestand, Paar', 'i']], x: [['name', 'Bezeichnung', 't', ''], ['pos', 'Maß oder Notiz', 't', ''], ['need', 'Mindestbestand', 'i']] };
function short_(x) { return (x.need || 0) > x.have; }
const ttl = x => x.cat === 'feder' ? num(x.rate) + ' lb/in' : x.name || CAT[x.cat][0];
const dims = x => x.cat === 'lager' ? [x.di, x.da, x.w].every(Number.isFinite) ? [x.di, x.da, x.w].map(v => num(v, v % 1 ? 1 : 0)).join(' × ') + ' mm' : 'Maße fehlen' : x.cat === 'feder' ? [x.hub && num(x.hub, x.hub % 1 ? 1 : 0) + ' mm Hub', x.name].filter(Boolean).join(', ') : x.cat === 'belag' ? x.mix || '' : x.pos || '';
function stock() {
  const l = bike().parts; $('padd').innerHTML = ICON('plus') + 'Teil'; const tpl = V5.some(v => !l.some(x => x.cat === 'lager' && x.name === v[0]));
  const grp = Object.entries(CAT).map(([c, [n, i]]) => { const q = l.filter(x => x.cat === c); if (c === 'feder') q.sort((a, b) => a.rate - b.rate); const sum = q.reduce((a, x) => a + x.have, 0); return q.length ? `<section class="pg"><h2>${ICON(i)}${n}<span>${sum} auf Lager</span></h2>${q.map(x => `<div class="pt_"><button type="button" class="nm" data-pe="${esc(x.id)}" aria-label="${esc(ttl(x))} bearbeiten"><strong>${esc(ttl(x))}${ICON('edit')}</strong><span class="dm">${esc(dims(x))}</span>${c === 'lager' && x.pos ? `<span class="s"> ${esc(x.pos)}</span>` : ''}</button><div class="st"><button type="button" data-pq="${esc(x.id)}" data-n="-1" aria-label="${esc(ttl(x))} einen entnehmen" ${x.have ? '' : 'disabled'}>−</button><span class="qt" aria-label="Bestand">${x.have}</span><button type="button" data-pq="${esc(x.id)}" data-n="1" aria-label="${esc(ttl(x))} einen dazu">+</button></div>${x.need ? `<p class="bd ${short_(x) ? 'no' : ''}">${c === 'lager' ? `${x.need} im Rad verbaut` : `Mindestens ${x.need}`}${short_(x) ? `, es ${x.need - x.have === 1 ? 'fehlt' : 'fehlen'} ${x.need - x.have}` : ', reicht'}</p>` : ''}</div>`).join('')}</section>` : ''; }).join('');
  $('plist').innerHTML = (l.length ? '' : '<p>Noch nichts eingetragen. Leg Lager, Federn, Beläge oder Dichtungen an und zähl hier mit, wie viele du noch hast.</p>') + grp + (tpl ? `<div class="wb" style="margin-top:18px"><h3 style="display:flex;gap:8px;align-items:center">${ICON('bearing')}Lagersatz Supreme DH V5</h3><p class="s" style="margin:6px 0 10px">18 Lager in fünf Größen, laut <a href="https://www.commencal.com/en/W24BEARKITSUPDHV5.html">Commencal</a> für das Modell 2023. Vergleich die Maße vor dem Bestellen mit deinem Rahmen.</p><button type="button" data-tpl>Alle fünf Größen eintragen</button></div>` : '') + '<p class="s" style="margin:16px 0">Die Liste gehört zum Rad, das oben gewählt ist.</p>';
}

// ---------- Geo-Daten: Geometrie und Standards, vorbereitet nach Hersteller, jeder Wert selbst änderbar ----------
// b.geo = { m: Modell, s: Größe, v: Stellung, rs: Reach-Steuersatz in mm, val: eigene Werte }
const GF = [['reach', 'Reach'], ['stack', 'Stack'], ['lw', 'Lenkwinkel', '°'], ['sw', 'Sitzwinkel, effektiv', '°'], ['ott', 'Oberrohr, waagerecht'], ['rs', 'Radstand'], ['ks', 'Kettenstrebe'], ['fc', 'Tretlager bis Vorderachse'], ['bbh', 'Tretlagerhöhe'], ['bbd', 'Tretlagerabsenkung'], ['sr', 'Steuerrohr'], ['sitz', 'Sitzrohr'], ['so', 'Überstandshöhe'], ['gl', 'Gabel-Einbaulänge'], ['go', 'Gabel-Offset']].map(x => [x[0], x[1], x[2] || 'mm']);
const GS = [['bb', 'Tretlager', '', 'BSA, PressFit'], ['bbw', 'Tretlagerbreite', 'mm', '73'], ['hso', 'Steuersatz oben', '', 'ZS49'], ['hsu', 'Steuersatz unten', '', 'ZS56'], ['ah', 'Nabe hinten', 'mm', '148 × 12'], ['av', 'Nabe vorn', 'mm', '110 × 20'], ['dm', 'Dämpfermaß', 'mm', '250 × 75'], ['db', 'Dämpferbuchsen', 'mm', '30 × 8'], ['sp', 'Sattelstütze', 'mm', '31,6'], ['sk', 'Sattelklemme', 'mm', '34,9'], ['lr', 'Laufräder, vorn / hinten', 'Zoll', '29 / 27,5'], ['bm', 'Bremsaufnahme hinten', '', 'PM 200'], ['bx', 'Scheibe hinten, max.', 'mm', '220'], ['rv', 'Reifen hinten, max.', 'mm', '64'], ['kl', 'Kettenlinie', 'mm', '55'], ['fw', 'Federweg hinten', 'mm', '']];
const NUM = new Set(GF.map(x => x[0])), gnum = v => typeof v === 'number' ? num(v, v % 1 ? 1 : 0).replace(/\./g, '') : String(v ?? '');
const gtpl = (g, k) => { const M = GEO[g.m]; if (!M) return null; let v = NUM.has(k) ? M.sizes[g.s]?.[k] : M.std[k]; if (Array.isArray(v)) v = v[g.v]; return v == null ? null : k === 'ks' && M.ka ? v + (g.k || 0) : v; };
const gnew = (g, k, x) => { let n = 0; for (const q of NUM) if (g.val[q] != null) { delete g.val[q]; n++; } g[k] = x; return n; }, gsgn = v => v ? (v > 0 ? '+' : '−') + gnum(Math.abs(v)) : '', gnv = s => { const x = parseFloat(String(s).replace(/[−–]/g, '-').replace(',', '.')); return Number.isFinite(x) ? x : null; };
function geoView() {
  const b = bike(), g = b.geo, M = GEO[g.m], grp = Object.entries(E.TYPES).sort((x, y) => (y[0] === b.type) - (x[0] === b.type)).map(([t, T]) => { const l = Object.entries(GEO).filter(([, x]) => x.t === t); return l.length ? `<optgroup label="${T.n}">${l.map(([k, x]) => `<option value="${k}" ${k === g.m ? 'selected' : ''}>${esc(x.n)}, ${esc(x.y)}</option>`).join('')}</optgroup>` : ''; }).join('');
  const own = k => g.val[k] != null, rz = new Set(['reach', 'ott', 'rs', 'fc']), fld = ([k, n, u, ph]) => { const t = gtpl(g, k), v = own(k) ? g.val[k] : t, c = own(k) && t != null, ad = (rz.has(k) ? g.rs : 0) + (k === 'rs' && M?.ka && !own(k) ? g.k || 0 : 0), x = ad && typeof v === 'number';
    return `<div class="gf ${own(k) ? 'own' : ''}"><label for="g-${k}">${n}${u ? `<small>${u}</small>` : ''}</label><input class="f" id="g-${k}" data-gk="${k}" value="${esc(gnum(v))}" placeholder="${ph ? esc(ph) : '–'}" ${NUM.has(k) ? 'inputmode="decimal" maxlength="7"' : 'maxlength="30"'} autocomplete="off">${x ? `<p class="s">eingestellt <b>${gnum(v + ad)}</b></p>` : ''}${c ? `<p class="s">${M.q === 'h' ? 'Hersteller' : 'Liste'}: ${esc(gnum(t))} <button type="button" data-gr="${k}" aria-label="${n} zurücksetzen">zurück</button></p>` : ''}</div>`; };
  $('glist').innerHTML = `<div class="sv"><label><b>Rahmen</b><select class="f" id="gm"><option value="">Nicht dabei, ich trage selbst ein</option>${grp}</select></label>${M ? `<fieldset><legend>Größe</legend><div class="row">${seg(Object.keys(M.sizes).map(s => [s, s]), s => s === g.s, 'data-gs')}</div></fieldset>${M.pos ? `<fieldset><legend>Einstellung am Rahmen</legend><div class="row">${seg(M.pos.map((p, i) => [i, p]), i => i === g.v, 'data-gv')}</div></fieldset>` : ''}${M.ka ? `<fieldset><legend>Kettenstrebe</legend><div class="row">${seg(M.ka.map(p => [p[1], p[0]]), i => i === (g.k || 0), 'data-gka')}</div></fieldset>` : ''}` : ''}<label style="display:block;margin-top:12px"><b>Reach-Steuersatz, mm</b><input class="f" id="grs" inputmode="text" maxlength="5" value="${g.rs ? (g.rs > 0 ? '+' : '−') + gnum(Math.abs(g.rs)) : ''}" placeholder="zum Beispiel +7" autocomplete="off"></label><p class="s" style="margin-top:6px">Plus macht das Rad länger. Die App rechnet ihn auf Reach, Oberrohr und Radstand. Kleine Änderungen an Stack und Winkel rechnet sie nicht.</p></div>
<div class="sv"><h2>${ICON('ruler')}Maße am Rad</h2><div id="gsvg"></div><p class="s" id="gmi"></p></div>${hcard(g)}<div class="sv"><h2>${ICON('ruler')}Geometrie</h2><div class="gg">${GF.map(fld).join('')}</div></div><div class="sv"><h2>${ICON('bearing')}Standards</h2><div class="gg">${GS.map(fld).join('')}</div></div>
<p class="s" style="margin:14px 0">${M ? `${M.q === 'h' ? 'Werte vom Hersteller' : `Werte ${M.q === 'n' ? 'aus dem Test von MTB-News' : `aus der Datenbank von ${M.q === 'b' ? 'Bike Insights' : 'Vital MTB'}`}, nicht direkt vom Hersteller`}: <a href="${M.src}">${esc(M.n)}</a>, gelesen am ${M.d ? '02' : '01'}.01.2027. ${esc(M.note || '')} ${M.kq ? `Verstellung der Kettenstrebe laut <a href="${M.kq}">Testbericht</a>. ` : ''}` : ''}Leere Felder sind nicht angegeben, trag sie selbst ein. Eigene Werte sind mit einem Punkt markiert. Miss vor dem Bestellen nach.</p>`;
  hstop(); gdraw(); if ($('hsv')) { hplot(); hdraw(); }
}
// Grafik aus den Maßen. Nullpunkt Tretlager, x nach vorn, y nach oben, alles in mm. Fehlende Maße zeichnet sie mit üblichen Werten und sagt das dazu.
const XY = a => a.map(p => `${p[0].toFixed(1)} ${(-p[1]).toFixed(1)}`).join('L'), RAD = Math.PI / 180;
const GD = { dh: [460, 640, 63, 77, 110, 450, 20, 400, 1280, 52], enduro: [475, 635, 64, 77, 115, 440, 28, 430, 1250, 44], eenduro: [475, 635, 64, 77, 115, 447, 28, 430, 1260, 44], trail: [475, 625, 65, 77, 115, 437, 35, 430, 1230, 44] }, GK = ['reach', 'stack', 'lw', 'sw', 'sr', 'ks', 'bbd', 'sitz', 'rs', 'go'];
function gpts(v, t, lr) {
  const d = GD[t] || GD.trail, miss = [], q = {}; GK.forEach((k, i) => { const x = +v(k); if (v(k) != null && x > 0) q[k] = x; else { q[k] = d[i]; miss.push(k); } });
  if (miss.includes('bbd') && +v('bbh') > 250) { q.bbd = 372 - v('bbh'); miss.splice(miss.indexOf('bbd'), 1); }
  const m = String(lr || '').split('/'), R = s => /27/.test(s || '') && !/29/.test(s || '') ? 353 : 372, Rf = R(m[0]), Rr = R(m[1] ?? m[0]), fy = q.bbd, ry = q.bbd - (Rf - Rr), a = q.lw * RAD, u = [Math.cos(a), -Math.sin(a)], T = [q.reach, q.stack], B = [T[0] + u[0] * q.sr, T[1] + u[1] * q.sr];
  const X = [-Math.sqrt(Math.max(q.ks ** 2 - ry ** 2, 1)), ry]; let F; const fc = +v('fc');
  if (!miss.includes('rs')) F = [X[0] + Math.sqrt(Math.max(q.rs ** 2 - (fy - ry) ** 2, 1)), fy]; else if (fc > 0) { F = [Math.sqrt(Math.max(fc ** 2 - fy ** 2, 1)), fy]; miss.splice(miss.indexOf('rs'), 1); } else F = [T[0] + (T[1] - fy) / Math.tan(a) + q.go / Math.sin(a), fy];
  const s = q.sw * RAD, S = l => [-Math.cos(s) * l, Math.sin(s) * l], ott = +v('ott') > 0 ? [T[0] - +v('ott'), T[1]] : S(q.stack / Math.sin(s));
  return { q, miss, Rf, Rr, a, u, T, B, X, F, S, ott, gr: fy - Rf };
}
const tb = (p, w, c = '', x = '') => `<path d="M${XY(p)}" class="tb ${c}" stroke-width="${w}" ${x}/>`;
const whl = (c, R, n = '') => `<g class="wh_ ${n}" transform="translate(${c[0].toFixed(1)} ${(-c[1]).toFixed(1)})"><circle r="${R - 22}" stroke-width="44" class="ty"/><circle r="${R - 52}" stroke-width="12" class="ri"/>${[...Array(12)].map((_, i) => `<path d="M0 0L${(Math.cos(i * 30 * RAD) * (R - 58)).toFixed(1)} ${(Math.sin(i * 30 * RAD) * (R - 58)).toFixed(1)}" class="sp_"/>`).join('')}<circle r="20" class="hb"/></g>`;
const forkS = (p, dh) => { const o = (q, k, n) => [q[0] + p.u[0] * k + p.u[1] * -n, q[1] + p.u[1] * k + p.u[0] * n], off = (p.F[0] - p.T[0]) * -p.u[1] - (p.F[1] - p.T[1]) * -p.u[0], n = Math.max(20, Math.min(70, Math.abs(off))), L = (p.F[0] - p.T[0]) * p.u[0] + (p.F[1] - p.T[1]) * p.u[1], top = dh ? -28 : p.q.sr + 14; return tb([o(p.T, top, n - 14), o(p.T, L - 250, n - 14)], 30, 'st_') + tb([o(p.T, L - 290, n - 14), o(p.T, L - 30, n - 14), p.F], 44, 'fk') + tb([o(p.T, p.q.sr + 14, -8), o(p.T, p.q.sr + 14, n + 2)], 30, 'fk') + (dh ? tb([o(p.T, -16, -8), o(p.T, -16, n + 2)], 26, 'fk') : ''); };
function geoSvg(b, W) {
  const g = b.geo, v = k => kgeo(b, k), p = gpts(v, b.type, g.val.lr ?? gtpl(g, 'lr')), px = 2160 / W, f = Math.min(92, 12.6 * px), has = k => v(k) != null && !p.miss.includes(k), A = 7 * px, { T, B, X, F, gr } = p;
  const tx = (x, y, l, a = 'middle', r = 0) => `<text font-size="${f.toFixed(1)}" text-anchor="${a}" transform="translate(${x.toFixed(1)} ${(-y).toFixed(1)})${r ? ` rotate(${r})` : ''}">${l}</text>`, val = (k, u = '') => `<tspan class="v">${gnum(v(k))}${u}</tspan>`;
  const dim = (k, a, c, t) => { const L = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, u = [(c[0] - a[0]) / L * A, (c[1] - a[1]) / L * A], n = [-u[1] * .5, u[0] * .5], h = (q, s) => `M${XY([[q[0] + s * u[0] + n[0], q[1] + s * u[1] + n[1]], q, [q[0] + s * u[0] - n[0], q[1] + s * u[1] - n[1]]])}`; return has(k) ? `<g class="dm_" data-dm="${k}"><path d="M${XY([a, c])}${h(a, 1)}${h(c, -1)}" class="hit"/><path d="M${XY([a, c])}${h(a, 1)}${h(c, -1)}"/>${t}</g>` : ''; };
  const top = T[1] + 62, ttop = top + f * 1.75, G1 = gr - f * 1.5, G2 = G1 - f * 1.75, hp = d => `<path d="${d}" class="hp"/>`, seatT = p.S(p.q.sitz), sad = p.S(Math.max(p.q.stack + 90, p.q.sitz + 190) / Math.sin(p.q.sw * RAD));
  const arc = (k, c, r, a0, a1, l) => { const e = t => [c[0] + Math.cos(t * RAD) * r, c[1] + Math.sin(t * RAD) * r], s = e(a0), z = e(a1); return has(k) ? `<g class="dm_" data-dm="${k}"><path d="M${XY([s])}A${r} ${r} 0 0 0 ${XY([z])}" class="hit"/><path d="M${XY([s])}A${r} ${r} 0 0 0 ${XY([z])}"/>${l}</g>` : ''; };
  const lh = f * 1.12, hx = T[0] + 70, bx0 = X[0] - p.Rr - 30, bx1 = Math.max(F[0] + p.Rf + 30, bx0 + 2000), y1 = ttop + f * 1.5, y0 = G2 - f * .6, two = b.type === 'dh';
  const own = p.miss.length ? 'as' : '', vb = `${bx0.toFixed(0)} ${(-y1).toFixed(0)} ${(bx1 - bx0).toFixed(0)} ${(y1 - y0).toFixed(0)}`;
  return { miss: p.miss, h: `<svg viewBox="${vb}" role="img" aria-label="Seitenansicht aus den Maßen: ${GF.filter(x => v(x[0]) != null).map(x => `${x[1]} ${gnum(v(x[0]))} ${x[2]}`).join(', ')}" class="gz ${own}">${whl(X, p.Rr)}${whl(F, p.Rf)}<path d="M${XY([[bx0, gr], [bx1, gr]])}" class="gd"/>
${tb([X, [-30, 14]], 30)}${tb([X, p.S(p.q.sitz * .78)], 24)}${forkS(p, two)}${tb([p.S(p.q.sitz * .9), [T[0] + p.u[0] * 26, T[1] + p.u[1] * 26]], 42)}${tb([[0, 0], [B[0] - p.u[0] * 26, B[1] - p.u[1] * 26]], 54)}${tb([[0, 0], seatT], 40)}${tb([seatT, sad], 24, 'st_')}${tb([[sad[0] - 130, sad[1] + 8], [sad[0] + 120, sad[1] + 2]], 30, 'fk')}${tb([T, B], 56)}${tb([[T[0] - p.u[0] * 12, T[1] - p.u[1] * 12], [T[0] + 34, T[1] + 62]], 30, 'fk')}<circle r="44" class="bbc"/><circle r="15" class="bbd_"/>
${hp(`M${XY([[0, 0], [0, top]])}M${XY([T, [T[0], ttop]])}M${XY([p.ott, [p.ott[0], ttop]])}M${XY([X, [X[0], G2]])}M${XY([F, [F[0], G2]])}M${XY([[0, 0], [0, G1]])}M${XY([X, [F[0], F[1]]])}`)}
${dim('reach', [0, top], [T[0], top], tx(T[0] / 2, top + f * .34, `Reach ${val('reach')}`))}${dim('ott', [p.ott[0], ttop], [T[0], ttop], tx((p.ott[0] + T[0]) / 2, ttop + f * .34, `Oberrohr ${val('ott')}`))}${dim('stack', [0, 0], [0, top - 62], tx(f * 1.08, p.q.stack * .47, `Stack ${val('stack')}`, 'middle', -90))}
${dim('rs', [X[0], G2], [F[0], G2], tx((X[0] + F[0]) / 2, G2 + f * .34, `Radstand ${val('rs')}`))}${dim('fc', [0, G1], [F[0], G1], tx(F[0] / 2, G1 + f * .34, `bis Vorderachse ${val('fc')}`))}${dim('ks', X, [0, 0], tx(24, -f * 1.05 - 20, `Kettenstrebe ${val('ks')}`, 'end'))}${has('bbd') ? `<g class="dm_" data-dm="bbd">${tx(70, -f * 1.05 - 20, `Absenkung ${val('bbd')}`, 'start')}</g>` : ''}${has('bbh') || v('bbh') != null ? dim('bbh', [0, 0], [0, gr], tx(40, gr + 38, `Höhe ${val('bbh')}`, 'start')) : ''}
${arc('lw', [B[0] + p.u[0] * 60, B[1] + p.u[1] * 60], 150, 180 - p.q.lw > 90 ? 180 - p.q.lw - 0 : 90, 180, '')}${has('lw') ? `<g class="dm_" data-dm="lw">${tx(hx + 50, T[1] - f * .1, 'Lenkwinkel', 'start') + tx(hx + 50, T[1] - f * .1 - lh, val('lw', '°'), 'start')}</g>` : ''}${has('sr') ? `<g class="dm_" data-dm="sr">${tx(hx + 50, T[1] - f * .1 + lh * 1.2, `Steuerrohr ${val('sr')}`, 'start')}</g>` : ''}
${has('sw') ? `<g class="dm_" data-dm="sw">${tx(p.ott[0] - 60, T[1] - f * .1, 'Sitzwinkel', 'end') + tx(p.ott[0] - 60, T[1] - f * .1 - lh, val('sw', '°'), 'end')}</g>` : ''}${has('sitz') ? `<g class="dm_" data-dm="sitz">${tx(p.ott[0] - 40, T[1] - f * .1 - lh * 2.25, `Sitzrohr ${val('sitz')}`, 'end')}</g>` : ''}</svg>` };
}

// Hinterbau der Beispielräder: Drehpunkte aus Seitenfotos, auf den Federweg des Herstellers abgestimmt (link.js). Nur ungefähr.
const HV = { k: '', q: .3, run: false, t: 0, M: null, p: null };
const HC = [['lr', 'Übersetzung', 2, '', 'Wie viel Radweg auf 1 mm Dämpferhub kommt. Fällt die Linie, wird der Hinterbau zum Ende hin straffer.'], ['bx', 'Rad nach hinten', 1, ' mm', 'Plus heißt, das Hinterrad weicht beim Einfedern nach hinten aus.'], ['as', 'Anti-Squat', 0, ' %', 'Bei 100 % gleicht der Kettenzug das Einsinken beim Treten etwa aus. Gilt nur für den genannten Gang.'], ['ar', 'Anti-Rise', 0, ' %', 'Wie stark die Hinterradbremse gegen das Ausfedern hält. Höher heißt, das Heck bleibt beim Bremsen tiefer.'], ['ks', 'Kettenstrebe wird länger', 1, ' mm', 'Wie weit sich die Hinterachse vom Tretlager entfernt. Viel Längung spürst du als Zug am Pedal.']];
const hfit = k => { const M = GEO[k], fa = LINK.get(k, M.t).g.fa; let best = null; for (const s in M.sizes) for (let i = 0; i < (M.pos?.length || 1); i++) { const g = { m: k, s, v: i, k: 0 }, p = gpts(x => gtpl(g, x), M.t, M.std.lr), d = Math.abs(p.F[0] - fa[0]) + Math.abs(p.F[1] - fa[1]); if (!best || d < best.d) best = { d, p }; } return best.p; };
function hSvg() {
  const m = HV.M, g = m.g, s = LINK.at(m, HV.q * m.tr), s0 = m.fr[0], p = HV.p, mul = /\/\s*27/.test(GEO[HV.k].std.lr || '') && !/oder/.test(GEO[HV.k].std.lr || ''), R = mul ? 353 : 372, link = a => tb(a, 24, 'lk'), dot = (q, fix) => `<circle cx="${q[0].toFixed(1)}" cy="${(-q[1]).toFixed(1)}" r="${fix ? 13 : 11}" class="${fix ? 'pf' : 'pm_'}"/>`;
  const X = s.X, body = a => `<path d="M${XY(a)}Z" class="bd_"/>`; let h = whl(X, R), fixd, mov;
  h += `<circle cx="${s0.X[0]}" cy="${-s0.X[1]}" r="${R}" class="gh"/><path d="M${XY([[-900, s0.X[1] - R], [700, g.fa[1] - 372]])}" class="gd"/>`;
  h += tb([p.S(p.q.sitz * .9), p.T], 40, 'fr_') + tb([[0, 0], p.B], 52, 'fr_') + tb([[0, 0], p.S(p.q.sitz)], 38, 'fr_') + tb([p.T, p.B], 54, 'fr_');
  if (g.six) { h += tb([s.B, X], 30, 'lk') + tb([s.C, X], 26, 'lk') + tb([s.B, s.C], 26, 'lk') + link([s.C, s.D]) + body([s.D, s.E, s.F]) + link([s.F, s.G]) + body([s.A, s.B, s.P, s.G]); fixd = [s.A, s.E, s.Q]; mov = [s.B, s.C, s.D, s.F, s.G, s.P]; }
  else if (g.L) { h += tb([s.M, X], 30, 'lk') + tb([s.K, X], 24, 'lk') + tb([s.M, s.K], 24, 'lk') + link([s.K, s.L]) + body([s.R, s.L, s.P]); fixd = [s.M, s.R]; mov = [s.K, s.L, s.P]; }
  else { const far = Math.hypot(s.H[0] - s0.M[0], s.H[1] - s0.M[1]) > 200; h += tb([s.H, X], far ? 26 : 30, 'lk') + tb([s.K, X], 24, 'lk') + (far ? '' : tb([s.H, s.K], 24, 'lk')) + tb([s.M, s.H], far ? 30 : 24, 'lk'); const U = [s.R, s.K]; if ((g.pb || 'U') === 'U' && !g.T) U.push(s.P); if (g.qb === 'U') U.push(s.Q); if (s.E) U.push(s.E); h += U.length > 2 ? body(U) : link(U); if (s.T) h += link([s.E, s.T]) + (g.pb === 'Z' ? body([s.G, s.T, s.P]) : link([s.G, s.T])); if (g.pb === 'L') h += body([s.M, s.H, s.P]); if (g.qb === 'L') h += body([s.M, s.H, s.Q]); if (g.qb === 'C') h += body([s.H, s.K, s.Q]); if (g.pb === 'C') h += body([s.H, s.K, s.P]); fixd = [s.M, s.R]; mov = [s.H, s.K, s.P]; if (s.T) { fixd.push(s.G); mov.push(s.E, s.T); } (g.qb && g.qb !== 'F' ? mov : fixd).push(s.Q); }
  const a = s.P, c = s.Q, L = Math.hypot(c[0] - a[0], c[1] - a[1]), at_ = t => [a[0] + (c[0] - a[0]) * t / L, a[1] + (c[1] - a[1]) * t / L], n = Math.min(L * .55, 120); h += tb([a, c], 16, 'st_') + tb([at_(L - n), at_(L - 16)], 50, 'dp');
  h += `<path d="M${XY(m.fr.filter((_, i) => i % 6 === 0).map(f => f.X))}" class="ax"/>`; if (g.id) h += `<circle cx="${g.id[0]}" cy="${-g.id[1]}" r="${g.id[2]}" class="bbc"/>`;
  return h + `<circle r="${(m.gz[0] * 12.7 / 2 / Math.PI).toFixed(0)}" class="bbc"/><circle r="14" class="bbd_"/>` + mov.map(q => dot(q)).join('') + fixd.map(q => dot(q, 1)).join('') + dot(X);
}
const hval = k => { const v = LINK.at(HV.M, HV.q * HV.M.tr)[k]; return v == null || Math.abs(v) > 400 ? '–' : num(Math.abs(v) < .05 ? 0 : v, HC.find(x => x[0] === k)[2]) + HC.find(x => x[0] === k)[3]; };
const hax = (lo, hi) => { const d = (hi - lo) / 3, e = 10 ** Math.floor(Math.log10(d)), s = [1, 2, 2.5, 5, 10].map(x => x * e).find(x => x >= d * .8), a = Math.floor(lo / s + 1e-6) * s, r = []; for (let y = a; y < hi + s * .999; y += s) r.push(+y.toFixed(4)); return r; };
function hplot() {
  const m = HV.M; for (const [k, n, dg] of HC) { const el = $('hc-' + k), W = el.clientWidth || 300, H = 168, l = 44, r = 10, t = 10, bt = 26, y = m.fr.map(s => s[k] == null || Math.abs(s[k]) > 400 ? null : s[k]), q = y.filter(v => v != null), pad = k === 'lr' ? .1 : k === 'bx' || k === 'ks' ? 2 : 8, tk = hax(k === 'ks' && Math.min(...q) > -.5 ? 0 : Math.min(...q) - pad, Math.max(...q) + pad), y0 = tk[0], y1 = tk[tk.length - 1], fx = i => l + i / LINK.N * (W - l - r), fy = v => H - bt - (v - y0) / (y1 - y0) * (H - t - bt), xs = [0, .25, .5, .75, 1]; el._ = { fx, fy, y, W, H, t, bt };
    el.setAttribute('viewBox', `0 0 ${W} ${H}`); el.innerHTML = tk.map(v => `<path d="M${l} ${fy(v).toFixed(1)}H${W - r}" class="gl_ ${v === 0 ? 'z' : ''}"/><text x="${l - 7}" y="${(fy(v) + 4).toFixed(1)}" text-anchor="end">${num(v, k === 'lr' ? 1 : v % 1 ? 1 : 0)}</text>`).join('') + xs.map(x => `<text x="${fx(x * LINK.N)}" y="${H - 6}" text-anchor="${x ? x === 1 ? 'end' : 'middle' : 'start'}">${num(x * m.tr)}${x === 1 ? ' mm' : ''}</text>`).join('') + `<path d="M${y.map((v, i) => v == null ? '' : fx(i).toFixed(1) + ' ' + fy(v).toFixed(1)).filter(Boolean).join('L')}" class="cv_" ${(m.g.w === 1 && (k === 'as' || k === 'ar')) || (m.g.w === 2 && k === 'lr') ? 'stroke-dasharray="7 5"' : ''}/><g class="cu"></g>`; }
}
function hdraw() {
  if (!HV.M || !$('hsv')) return; $('hsv').innerHTML = hSvg(); const v = HV.q * HV.M.tr, s = LINK.at(HV.M, v); $('hsl').value = Math.round(HV.q * 200); $('hsl').setAttribute('aria-valuetext', `${num(v)} mm Federweg`); $('hwe').textContent = num(v) + ' mm'; $('hhu').textContent = num(s.h) + ' mm';
  for (const [k] of HC) { const el = $('hc-' + k), c = el._; $('hw-' + k).textContent = hval(k); if (!c) continue; const i = HV.q * LINK.N, x = c.fx(i), y = s[k]; el.querySelector('.cu').innerHTML = `<path d="M${x.toFixed(1)} ${c.t}V${c.H - c.bt}"/>${y == null || Math.abs(y) > 400 ? '' : `<circle cx="${x.toFixed(1)}" cy="${c.fy(y).toFixed(1)}" r="5"/>`}`; }
}
function hcard(g) {
  const k = g.m; if (!GEO[k]) return ''; if (!LINK.has(k)) return `<div class="sv"><h2>${ICON('gauge')}Hinterbau</h2><p class="s">Für dieses Rad gibt es noch keine Bewegung und keine Kurven. ${GEO[k].d ? 'Es fehlt ein gutes Seitenfoto vom Rahmen.' : 'Auf den Fotos sind nicht alle Drehpunkte zu sehen.'}</p></div>`;
  if (HV.k !== k) { HV.k = k; HV.M = LINK.get(k, GEO[k].t); HV.p = hfit(k); HV.q = .3; } const m = HV.M, chk = m.g.cv || k === 'supv5';
  return `<div class="sv" id="hb_"><h2>${ICON('gauge')}Hinterbau</h2><div class="apx"><p><b>Ungefähre Werte, nicht vermessen.</b> Die Drehpunkte sind von Seitenfotos abgelesen und auf den Federweg vom Hersteller abgestimmt. Die Form der Kurven passt grob, einzelne Zahlen können danebenliegen.${m.g.w === 1 ? ' Bei diesem Rad ist ein Drehpunkt auf dem Foto verdeckt. Anti-Squat und Anti-Rise (gestrichelt) sind deshalb noch gröber.' : m.g.w === 2 ? ' Bei diesem Rad ist ein Dämpferauge auf dem Foto verdeckt. Die Übersetzung (gestrichelt) ist deshalb noch gröber.' : ''}${m.g.hq ? ' Das Dämpfermaß ist am Foto gemessen, nicht vom Hersteller bestätigt.' : ''}${k === 'supv52' ? ' Das Modell stammt vom Supreme DH V5.' : chk ? ' Übersetzung und Radweg sind bei diesem Rad mit veröffentlichten Kurven abgeglichen und passen gut. Anti-Squat und Anti-Rise weichen stärker ab.' : ''}</p></div>
<svg id="hsv" class="gz" viewBox="-850 -705 1500 1095" role="img" aria-label="Hinterbau beim Einfedern, Hinterrad, Umlenkung und Dämpfer"></svg><div class="hk"><button type="button" id="hpl" class="ib" aria-pressed="false">Abspielen</button><input type="range" id="hsl" min="0" max="200" step="1" aria-label="Federweg hinten"></div><dl class="hw"><div><dt>Federweg</dt><dd id="hwe"></dd></div><div><dt>Dämpferhub</dt><dd id="hhu"></dd></div></dl><p class="key" style="margin:8px 0 0"><span><i class="pk_ a"></i>fest am Rahmen</span><span><i class="pk_"></i>bewegt sich</span><span><i class="pk_ g"></i>Rad ausgefedert</span></p>
<div class="hcs">${HC.map(([c, n, , , e]) => `<section><h3>${n}<b id="hw-${c}"></b></h3><svg id="hc-${c}" data-hc role="img" aria-label="${n} über dem Federweg"></svg><p class="s">${e}</p></section>`).join('')}</div>
<details><summary>Werte als Tabelle</summary><div style="overflow-x:auto"><table class="htb"><thead><tr><th>Federweg</th>${HC.map(c => `<th>${c[1]}</th>`).join('')}</tr></thead><tbody>${[0, .2, .4, .6, .8, 1].map(q => { const s = LINK.at(m, q * m.tr); return `<tr><th>${num(q * m.tr)} mm</th>${HC.map(([c, , d, u]) => `<td>${s[c] == null || Math.abs(s[c]) > 400 ? '–' : num(Math.abs(s[c]) < .05 ? 0 : s[c], d) + u}</td>`).join('')}</tr>`; }).join('')}</tbody></table></div></details>
<details><summary>So ist das gerechnet</summary><p class="s">Übersetzung am Anfang ${num(m.lr0, 2)}, am Ende ${num(m.lr1, 2)}, das sind ${num(m.prog)} % Progression. Gerechnet mit ${num(m.g.hub, m.g.hub % 1 ? 1 : 0)} mm Dämpferhub und ${num(m.tr)} mm Federweg im Serienzustand. Anti-Squat gilt für ${m.gz[0]} Zähne vorn und ${m.gz[1]} hinten, mit einem Schwerpunkt 1075 mm über dem Boden. Deine eigenen Maße, andere Einstellungen am Rahmen und andere Kettenblätter verändern die Kurven hier nicht. Der Rahmen in der Zeichnung ist vereinfacht.</p></details></div>`;
}
const gdraw = () => { const w = $('gsvg'); if (!w || !w.clientWidth) return; const r = geoSvg(bike(), w.clientWidth), N_ = Object.fromEntries(GF.map(x => [x[0], x[1]])); w.innerHTML = r.h; const need = r.miss.filter(k => k !== 'go'); $('gmi').textContent = need.length ? `Noch nicht eingetragen: ${need.map(k => N_[k]).join(', ')}. Dafür zeichnet die App übliche Werte, ohne Maßlinie.` : ''; };
const hstop = () => { HV.run = false; const b = $('hpl'); if (b) { b.textContent = 'Abspielen'; b.setAttribute('aria-pressed', 'false'); } };
function htick(t) { if (!HV.run) return; if (!$('hsv') || !$('hsv').clientWidth) { hstop(); return; } const d = Math.min(50, t - HV.t); HV.t = t; HV.ph += d * .0016; HV.q = (1 - Math.cos(HV.ph)) / 2; hdraw(); requestAnimationFrame(htick); }
$('glist').addEventListener('click', ev => { const t = ev.target; if (t.id === 'hpl') { if (HV.run) return hstop(); HV.run = true; HV.ph = Math.acos(1 - 2 * HV.q); HV.t = performance.now(); t.textContent = 'Pause'; t.setAttribute('aria-pressed', 'true'); requestAnimationFrame(htick); return; } const d = t.closest('[data-dm]')?.dataset.dm; if (d) { const i = $('g-' + d); i.scrollIntoView({ block: 'center' }); i.focus({ preventScroll: true }); i.select(); } });
$('glist').addEventListener('input', ev => { if (ev.target.id === 'hsl') { hstop(); HV.q = ev.target.value / 200; hdraw(); } });
const hmv = ev => { const s = ev.target.closest('[data-hc]'); if (!s || !s._ || (ev.type === 'pointermove' && ev.pointerType !== 'mouse' && !ev.buttons)) return; hstop(); const r = s.getBoundingClientRect(), x = (ev.clientX - r.left) * s._.W / r.width; HV.q = Math.max(0, Math.min(1, (x - s._.fx(0)) / (s._.fx(LINK.N) - s._.fx(0)))); hdraw(); };
$('glist').addEventListener('pointerdown', hmv); $('glist').addEventListener('pointermove', hmv);
let gw_ = 0; new ResizeObserver(() => { const w = $('glist').clientWidth; if (!w || w === gw_) return; gw_ = w; gdraw(); if ($('hsv')) { hplot(); hdraw(); } }).observe($('glist'));
const gsave = f => { mark(); f(bike().geo); bike().geo.upd = Date.now(); touch(); light(); };
$('v-tei').addEventListener('click', ev => { const t = ev.target.closest('button'), d = t?.dataset; if (!d) return;
  if (d.sub) { S.ui.sub = d.sub; local(); light(); } else if (d.gr) { gsave(g => { delete g.val[d.gr]; }); $('g-' + d.gr).focus({ preventScroll: true }); }
  else if (d.gka) { gsave(g => { g.k = +d.gka; delete g.val.ks; }); $('v-tei').querySelector(`[data-gka="${d.gka}"]`).focus({ preventScroll: true }); }
  else if (d.gs || d.gv) { let n = 0; gsave(g => { for (const k of NUM) if (g.val[k] != null) { delete g.val[k]; n++; } if (d.gs) g.s = d.gs; else g.v = +d.gv; }); if (n) msg('Eigene Geometrie-Werte ersetzt. „Rückgängig“ holt sie wieder.'); $('v-tei').querySelector(d.gs ? `[data-gs="${d.gs}"]` : `[data-gv="${d.gv}"]`).focus({ preventScroll: true }); } });
$('v-tei').addEventListener('change', ev => { const t = ev.target, k = t.dataset.gk, nv = s => { const x = parseFloat(String(s).replace(/[−–]/g, '-').replace(',', '.')); return Number.isFinite(x) ? x : null; };
  if (t.id === 'gm') gsave(g => { const M = GEO[t.value], z = M && Object.keys(M.sizes); if (Object.keys(g.val).length) msg('Eigene Werte ersetzt. „Rückgängig“ holt sie wieder.'); g.m = t.value; g.k = 0; g.val = {}; g.v = M?.dv || 0; g.s = M ? z.includes(g.s) ? g.s : z[Math.min(1, z.length - 1)] : ''; });
  else if (t.id === 'grs') gsave(g => { g.rs = Math.max(-20, Math.min(20, nv(t.value) || 0)); });
  else if (k) { const g0 = bike().geo, s = t.value.trim(), q = gtpl(g0, k), v = s === '' ? null : typeof q === 'number' || NUM.has(k) ? nv(s) : s; if (s && v == null) { msg('Bitte eine Zahl eintragen'); t.value = gnum(g0.val[k] ?? q); return; } gsave(g => { if (v == null || v === q || gnum(v) === gnum(q)) delete g.val[k]; else g.val[k] = v; }); } });
let pe = null, pnew = false;
function partDlg(x, cat) { pnew = !x; pe = x ? copyOf(x) : { id: uid(), cat: cat || 'lager', have: 1, need: 0 }; $('pt').textContent = pnew ? 'Teil eintragen' : 'Teil ändern'; $('pdel').hidden = pnew; pform(); $('pd').showModal(); }
function pform() {
  $('pc').innerHTML = seg(Object.entries(CAT).map(([k, v]) => [k, v[0]]), v => v === pe.cat, 'data-pcat');
  $('pfs').innerHTML = (FL[pe.cat] || FL.x).concat([['have', 'Auf Lager', 'i']]).map(([k, n, t, ph]) => `<label>${n}${t === 's' ? `<select class="f" data-k="${k}">${E.PADS.map(o => `<option ${o === pe.mix ? 'selected' : ''}>${o}</option>`).join('')}</select>` : `<input class="f" data-k="${k}" ${t === 't' ? `maxlength="40" placeholder="${ph}" ${k === 'name' && pe.cat === 'lager' ? 'list="bl"' : ''} ${k === 'name' && pe.cat !== 'feder' ? 'required' : ''}` : `type="number" min="${t === 'n' ? 1 : 0}" max="${k === 'rate' ? 900 : 200}" step="${t === 'n' ? 'any' : 1}" inputmode="${t === 'n' ? 'decimal' : 'numeric'}" ${k === 'rate' || k === 'have' ? 'required' : ''}`} value="${esc(pe[k] ?? '')}">`}</label>`).join('');
  $('ph').textContent = pe.cat === 'lager' ? 'Bei gängigen Bezeichnungen wie 6902 füllen sich die Maße von selbst.' : pe.cat === 'feder' ? 'Die Härte steht auf der Feder, zum Beispiel 450 x 2.75. Die zweite Zahl ist der Hub in Zoll, mal 25,4 ergibt Millimeter.' : '';
}
const pread = () => $('pfs').querySelectorAll('[data-k]').forEach(i => { const k = i.dataset.k; if (i.type === 'number') { if (i.value === '') delete pe[k]; else pe[k] = +i.value; } else pe[k] = i.value.trim(); });
$('pfs').addEventListener('input', ev => { if (ev.target.dataset.k !== 'name' || pe.cat !== 'lager') return; const m = STD[(ev.target.value.match(/\d{3,4}/) || [])[0]]; if (m) ['di', 'da', 'w'].forEach((k, i) => $('pfs').querySelector(`[data-k=${k}]`).value = m[i]); });
$('pc').addEventListener('click', ev => { const c = ev.target.closest('button')?.dataset.pcat; if (c) { pread(); pe.cat = c; pform(); } });
$('pf_').addEventListener('submit', ev => { ev.preventDefault(); pread(); if (pe.mix === '–') pe.mix = ''; pe.need = pe.need || 0; pe.upd = Date.now(); mark(); const l = bike().parts, i = l.findIndex(x => x.id === pe.id); if (i < 0) l.push(pe); else l[i] = pe; touch(); $('pd').close(); tabs(); light(); msg('Gespeichert'); });
$('pdel').addEventListener('click', () => { mark(); bike().parts = bike().parts.filter(x => x.id !== pe.id); touch(); $('pd').close(); tabs(); light(); msg('Gelöscht. „Rückgängig“ holt das Teil wieder.'); });
$('pcan').addEventListener('click', () => $('pd').close()); $('padd').addEventListener('click', () => partDlg(null));

// ---------- Ereignisse ----------
const on = (id, ev, f) => $(id).addEventListener(ev, f);
function bump(id, d) { const p = C.P.find(x => x.id === id), v = +Math.min(p.max, Math.max(p.min, p.psi ? (Math.round(C.s[id] * PSI) + d) / PSI : C.s[id] + d * p.st)).toFixed(2); if (v === C.s[id]) return false; bike().ov[id] = v; sel = id; try { navigator.vibrate?.(8); } catch (e) {} touch(); light(); return true; }
const stop = () => { if (hold) { clearTimeout(hold.t); document.querySelectorAll('.grab.on').forEach(x => x.classList.remove('on')); hold = null; if (late) all_(); } };
document.addEventListener('pointerdown', ev => { const t = ev.target.closest('[data-s]'); if (!t || ev.button) return; stop(); mark(); const d = t.dataset; hold = { t: 0 }; if (!bump(d.s, +d.d)) msg('Anschlag'); let n = 0; const go = () => { if (!hold) return; if (!bump(d.s, +d.d)) return; n++; hold.t = setTimeout(go, n > 12 ? 45 : 110); }; hold.t = setTimeout(go, 420); });
// Knopf anfassen und drehen: zählt nur die Drehung, beim Antippen springt nichts
const dir = (ev, r) => Math.atan2(ev.clientX - r.x, r.y - ev.clientY) * 180 / Math.PI;
document.addEventListener('pointerdown', ev => {
  const t = ev.target.closest?.('[data-turn]'); if (!t || ev.button || hold) return; ev.preventDefault(); if (document.activeElement?.dataset?.p) document.activeElement.blur();
  const q = t.getBoundingClientRect(), r = { x: q.left + q.width / 2, y: q.top + q.height / 2 }, id = t.dataset.turn, p = C.P.find(x => x.id === id);
  hold = { t: 0, turn: ev.pointerId, id, p, r, a: dir(ev, r), sum: 0, v0: C.s[id], did: false }; try { t.setPointerCapture(ev.pointerId); } catch (e) {} t.classList.add('on');
});
document.addEventListener('touchstart', ev => { if (ev.target.closest?.('.grab')) ev.preventDefault(); }, { passive: false }); // sonst scrollt die Seite mit
document.addEventListener('pointermove', ev => {
  const h = hold; if (!h || h.turn !== ev.pointerId) return; if (Math.hypot(ev.clientX - h.r.x, ev.clientY - h.r.y) < 9) return;
  const n = h.p.max - h.p.min, l = ev.getCoalescedEvents?.() || []; for (const q of l.length ? l : [ev]) { const a = dir(q, h.r); h.sum += ((a - h.a + 540) % 360) - 180; h.a = a; }
  const hi = (h.v0 - h.p.min) * 260 / n, lo = (h.v0 - h.p.max) * 260 / n; h.sum = Math.min(hi, Math.max(lo, h.sum)); // am Anschlag nicht weiterzählen
  const d = Math.round(h.v0 - h.sum * n / 260) - C.s[h.id]; if (!d) return; if (!h.did) { mark(); h.did = true; } bump(h.id, d / h.p.st);
});
for (const e of ['pointerup', 'pointercancel', 'blur']) addEventListener(e, stop); document.addEventListener('contextmenu', ev => { if (ev.target.closest('[data-s]')) ev.preventDefault(); });
document.addEventListener('click', ev => {
  const t = ev.target.closest('button'); if (!t) return; const d = t.dataset, b = bike(), c = b.cond;
  if (d.s) { if (ev.detail === 0) { mark(); if (!bump(d.s, +d.d)) msg('Anschlag'); } }
  else if (d.tab) { show(d.tab); document.querySelector(`[data-tab=${d.tab}]`).focus({ preventScroll: true }); }
  else if (d.ty2) { S.ui.ty = d.ty2; local(); calc(); panels(); light(); document.querySelector(`[data-ty2=${d.ty2}]`).focus({ preventScroll: true }); }
  else if (d.su) { S.ui.su = d.su; local(); sagUI(); document.querySelector(`[data-su=${d.su}]`).focus({ preventScroll: true }); }
  else if (d.dur) { cmark(); c['d' + d.dur] = +d.v; t.parentNode.querySelectorAll('button').forEach(x => { const y = x === t; x.classList.toggle('on', y); x.setAttribute('aria-pressed', y); }); touch(); soon(); }
  else if ('chg' in d) open_(bike(), false);
  else if (d.spr) { mark(); b.ov.rp = +d.spr; sel = 'rp'; touch(); light(); msg('Feder eingebaut und gespeichert'); }
  else if (d.pnew) partDlg(null, d.pnew);
  else if (d.pe) partDlg(b.parts.find(x => x.id === d.pe));
  else if (d.pq) { const x = b.parts.find(q => q.id === d.pq), v = Math.max(0, x.have + +d.n); if (v !== x.have) { mark(); x.have = v; x.upd = Date.now(); touch(); tabs(); light(); document.querySelector(`[data-pq="${d.pq}"][data-n="${d.n}"]`)?.focus({ preventScroll: true }); } }
  else if ('tpl' in d) { mark(); for (const [n, i, a, w, need, pos] of V5) if (!b.parts.some(x => x.cat === 'lager' && x.name === n)) b.parts.push({ id: uid(), cat: 'lager', name: n, di: i, da: a, w, need, pos, have: 0, upd: 1 }); touch(); tabs(); light(); msg('Lagersatz eingetragen. Jetzt noch deinen Bestand.'); }
  else if (d.end) { S.ui.end = d.end; local(); tabs(); document.querySelector(`[data-end=${d.end}]`).focus({ preventScroll: true }); }
  else if (d.go) { const p = C.P.find(x => x.id === d.go); sel = p.id; S.ui.tab = 'set'; S.ui.end = p.w ? 'w' : p.e; local(); tabs(); light(); $('c-' + p.id).scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); $('c-' + p.id).querySelector('[data-d="1"], .on, [data-pad]').focus({ preventScroll: true }); }
  else if (d.pad) { mark(); b.ov[d.pad] = C.s[d.pad] === +d.v ? 0 : +d.v; sel = d.pad; touch(); light(); }
  else if (d.g || d.ter || d.sym) {
    cmark(); const tog = (k, v) => c[k] = c[k].includes(v) ? c[k].filter(x => x !== v) : [...c[k], v];
    if (d.g) c[d.g] = d.v; else if (d.ter) tog('terr', d.ter); else tog('sym', d.sym);
    if (d.g) t.parentNode.querySelectorAll('button').forEach(x => { const y = x === t; x.classList.toggle('on', y); x.setAttribute('aria-pressed', y); }); else { const y = !t.classList.contains('on'); t.classList.toggle('on', y); t.setAttribute('aria-pressed', y); }
    touch(); soon();
  }
  else if (d.load) { const x = b.saves.find(q => q.id === d.load); mark(); b.ov = { ...x.s }; touch(); show('set'); msg('Werte eingestellt und gespeichert'); }
  else if (d.cmp) { S.ui.cmp = d.cmp; S.ui.ws = 'wi'; show('wir'); }
  else if (d.rm) { // der neueste Eintrag ist das aktuelle Setup: ohne ihn gelten wieder die Werte davor
    mark(); const top = d.rm === C.last?.id; if (top) b.ov = C.prev ? { ...C.prev.s } : {}; b.saves = b.saves.filter(q => q.id !== d.rm); touch(); light(); msg(top ? `Gelöscht. Es gelten wieder die ${C.last ? 'Werte davor' : 'Startwerte'}.` : 'Gelöscht. „Rückgängig“ holt den Eintrag wieder.'); }
});
document.addEventListener('focusin', ev => { if (ev.target.dataset?.p) { sel = ev.target.dataset.p; ev.target.select(); } });
document.addEventListener('keydown', ev => { const t = ev.target; if (!t.dataset?.p) return; if (ev.key === 'Enter') t.blur(); else if (ev.key === 'ArrowUp' || ev.key === 'ArrowDown') { ev.preventDefault(); mark(); bump(t.dataset.p, ev.key === 'ArrowUp' ? 1 : -1); t.value = val(C.P.find(x => x.id === t.dataset.p), C.s[t.dataset.p]); t.select(); } });
document.addEventListener('change', ev => {
  const t = ev.target;
  if (t.dataset.sag) { const e = t.dataset.sag, v = parseFloat(t.value.replace(',', '.')), mm = S.ui.su === 'pc' ? v * smax(e) / 100 : v, c = bike().cond; cmark();
    if (!t.value.trim()) c['s' + e] = null; else if (!(mm > 0) || mm > smax(e) * .6) { msg(`Bitte mehr als 0 und höchstens ${num(S.ui.su === 'pc' ? 60 : smax(e) * .6)} ${S.ui.su === 'pc' ? '%' : 'mm'}`); sagUI(); return; }
    else c['s' + e] = { mm: +mm.toFixed(1), v: C.s[e + 'p'] }; touch(); sagN(); soon(); return; }
  if (!t.dataset.p) return; const p = C.P.find(x => x.id === t.dataset.p), v = parseFloat(t.value.replace(',', '.')) / (p.psi ? PSI : 1);
  if (Number.isFinite(v)) { const q = +Math.min(p.max, Math.max(p.min, p.click || p.u === 'Stück' ? Math.round(v) : v)).toFixed(2); if (Math.abs(q - v) > .006) msg(`Möglich sind ${val(p, p.min)} bis ${val(p, p.max)}`); if (q !== C.s[p.id]) { mark(); bike().ov[p.id] = q; touch(); } }
  light(); t.value = val(p, C.s[p.id]);
});
document.addEventListener('focusout', () => setTimeout(() => { if (late && !busyUI()) all_(); }, 0));
let drag = false; document.addEventListener('input', ev => {
  const t = ev.target;
  if (t.id === 'bal') { if (!drag) { cmark(); drag = true; } bike().cond.bal = +t.value; baln(); touch(); soon(); }
  else if ((t.id === 'tp' || t.id === 'tfi') && t.value !== '' && t.validity.valid) { cmark(); bike().cond[t.id === 'tp' ? 'temp' : 'fill'] = +t.value; touch(); soon(); }
}); addEventListener('pointerup', () => drag = false);
on('bikes', 'change', e => { const v = e.target.value; if (v === '+') { e.target.value = C.b.id; fresh(); return; } if (v === '-') { e.target.value = C.b.id; askEx(); return; } S.ui.sel = v; S.ui.cmp = 'last'; sel = ''; local(); all_(); });
on('cmp', 'change', e => { S.ui.cmp = e.target.value; local(); charts(); });
on('take', 'click', () => { mark(); const b = bike(), d = diff(C.P, C.rf, C.rec.s), v = {}; for (const p of d) v[p.id] = C.rec.s[p.id]; Object.assign(b.ov, v); calc(); book('', 1); show('set'); msg('Vorschlag übernommen und gespeichert'); });
on('undo2', 'click', () => $('undo').click()); on('drop', 'click', () => { mark(); bike().ov = { ...C.ls }; touch(); light(); msg('Wieder auf dem Stand davor'); });
on('undo', 'click', () => { const b = bike(), h = hist[b.id]; if (!h?.length) return; S.bikes[S.bikes.indexOf(b)] = { ...JSON.parse(h.pop()), plans: b.plans, tests: b.tests }; touch(); all_(); });
for (const f of ['sf', 'sf2']) on(f, 'submit', ev => { ev.preventDefault(); document.activeElement?.blur(); const d = S.ui.dr?.[bike().id] || {}; if (S.ui.dr) delete S.ui.dr[bike().id]; calc(); mark(); book((d.t || '').trim(), 0, (d.n || '').trim(), f === 'sf'); msg('Mit Datum im Verlauf eingetragen'); });
document.addEventListener('input', ev => { const k = ev.target.dataset?.dr; if (!k) return; S.ui.dr = S.ui.dr || {}; (S.ui.dr[bike().id] = S.ui.dr[bike().id] || {})[k] = ev.target.value; local(); draft(); });
// Jede Änderung landet von selbst mit Datum im Verlauf. Was innerhalb einer halben Stunde dazukommt, gehört zum selben Eintrag.
const WIN = 18e5, when = t => { const d = new Date(t); return { t: +d, date: d.toLocaleDateString('de-DE') + ', ' + d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }) + ' Uhr' }; };
const entry = (b, s, cond, t) => ({ id: uid(), ...when(t), s, cond, fork: b.fork, shock: b.shock, ...(b.fn && { fn: b.fn }), ...(b.rn && { rn: b.rn }) });
function auto(b, at) {
  if (b.sample || live(b)) return false; const P = E.params(b), B = E.base(b), now = at || Date.now(), [last, prev] = b.saves.filter(x => fits(b, x)), s = full(b.ov, P, B), of = x => x ? full(x.s, P, B) : B.s;
  if (!diff(P, of(last), s).length) return false; const s1 = Object.fromEntries(P.map(p => [p.id, s[p.id]])), nam = q => diff(P, of(q), s).every(p => p.click) ? 'Klicks geändert' : 'Werte geändert'; b.ov = { ...s1 };
  if (last?.auto === 1 && last === b.saves[0] && Math.abs(now - last.t) < WIN) { if (!diff(P, of(prev), s).length) b.saves.shift(); else Object.assign(last, { s: s1, name: nam(prev) }, when(now)); }
  else b.saves.unshift({ ...entry(b, s1, { ...copyOf(last?.cond || cond0()), sym: [], bal: 0, sf: null, sr: null, df: 0, dr: 0 }, now), name: nam(last), auto: 1 });
  return true;
}
// Erste Angabe unter „Heute“: ab hier zählt der aktuelle Stand als Ausgangspunkt für den Vorschlag
function cmark() {
  mark(); const b = bike(), c = b.cond, x = b.saves.find(q => fits(b, q)); if (x?.auto !== 1) return; const k = x.cond || cond0();
  if (!c.sym.length && !+c.bal && !c.sf && !c.sr && !c.df && !c.dr && ['grip', 'wetter', 'tempo', 'temp'].every(g => c[g] === k[g]) && same([...c.terr].sort(), [...(k.terr || [])].sort())) x.auto = 2;
}
function book(name, tk, text, tag) {
  const b = bike(), s = {}, now = Date.now(), c = b.cond; for (const p of C.P) s[p.id] = C.s[p.id];
  const cond = copyOf(c), day = { sym: cond.sym, bal: +cond.bal || 0 }; cond.sym = []; cond.bal = 0; Object.assign(c, { sym: [], bal: 0, sf: null, sr: null, df: 0, dr: 0 }); b.ov = { ...s };
  let x = b.saves[0]; const add = x && fits(b, x) && (x.auto === 1 || x.tk) && now - x.t < WIN; // gehört zur eben gespeicherten Änderung
  if (add) { const o = x.cond || {}; for (const k of ['sf', 'sr', 'df', 'dr']) cond[k] = cond[k] || o[k] || (k[0] === 's' ? null : 0); if (x.day) { day.sym = [...new Set([...x.day.sym, ...day.sym])]; day.bal = day.bal || x.day.bal; } Object.assign(x, { s, cond }, when(now)); }
  else b.saves.unshift(x = entry(b, s, cond, now));
  x.name = name || (tk ? 'Vorschlag übernommen' : x.tk ? x.name : tag ? 'Tageseintrag' : 'Setup eingetragen'); if (text) x.note = text; if (tk || tag || x.day || day.sym.length || day.bal) x.day = day; delete x.auto; if (tk) x.tk = 1; else delete x.tk;
  touch(); conds(); light();
}
on('copy', 'click', async () => { const b = bike(), t = [`${b.name} (${TN(b)}, ${b.f}/${b.r} mm, ${b.rider} kg)`]; for (const e of ['f', 'r']) { t.push('', E.units(b)[e].n); for (const p of C.P) if (p.e === e && !(p.opts && !C.s[p.id])) t.push(`${p.w ? long(p) : p.n}: ${val(p, C.s[p.id])} ${p.u}`.trim()); const m = C.sg[e]; t.push(m ? `Sag gemessen: ${sagT(e, m)}` : `Sag gerechnet: ${num(C.sag[e] * 100)} % (${num(C.sag[e + 'mm'])} mm)`); } t.push('', 'Klicks ab ganz geschlossen'); try { await navigator.clipboard.writeText(t.join('\n')); msg('Kopiert'); } catch (x) { msg('Kopieren hat der Browser nicht erlaubt'); } });

// ---------- Rad anlegen und bearbeiten ----------
let ed = null, isNew = false;
const BR = E.BRANDS, opts = (o, v) => o.map(([k, n]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${esc(n)}</option>`).join('');
// Vorauswahl je Typ (Wunsch Daniel): DH Fox 40 mit Coil, Reign Fox 36 mit Float X, Scor ZEB mit Super Deluxe
const NEU = { dh: ['fox40', 'dhx2'], enduro: ['fox36', 'floatx'], eenduro: ['zeb', 'sdu23'], trail: ['fox36', 'floatx'] };
const DEF = { dh: { fox: ['fox40', 'x2new'], rockshox: ['boxxer', 'vivid'], ohlins: ['dh38', 'ttx22'] }, x: { fox: ['fox38', 'x2new'], rockshox: ['zeb', 'vivid'], ohlins: ['rxf38', 'ttx22'] }, trail: { fox: ['fox36', 'floatx'], rockshox: ['lyrik23', 'sdu23'], ohlins: ['rxf36', 'ttxair'] } };
const any1 = (o, b) => Object.keys(o).find(k => o[k].b === b), fit = (b, t) => Object.keys(E.FORKS).find(k => E.FORKS[k].b === b && !k.startsWith('any') && E.FORKS[k].tr[0] <= E.TYPES[t].f && E.FORKS[k].tr[1] >= E.TYPES[t].f) || 'any_' + b;
const def = (t, b) => (DEF[t] || DEF.x)[b] || [fit(b, t), any1(E.SHOCKS, b)];
function fields() { $('ety').innerHTML = seg(Object.entries(E.TYPES).map(([k, v]) => [k, v.n]), v => v === ed.type, 'data-ty'); parts(); }
function parts() {
  const m = (o, b) => Object.entries(o).filter(([, v]) => v.b === b).map(([k, v]) => [k, v.n]), F = E.FORKS[ed.fork], R = E.SHOCKS[ed.shock];
  $('efb').innerHTML = opts(BR, F.b); $('erb').innerHTML = opts(BR, R.b); $('efm').innerHTML = opts(m(E.FORKS, F.b), ed.fork); $('erm').innerHTML = opts(m(E.SHOCKS, R.b), ed.shock);
  $('l1').textContent = F.coil ? 'Federhärte Gabel, N/mm' : 'Druck Gabel dabei, psi'; $('l2').textContent = R.coil ? 'Federhärte Dämpfer, lb/in' : 'Druck Dämpfer dabei, psi';
  $('ef').min = F.tr[0]; $('ef').max = F.tr[1]; for (const [l, i, k, n] of [['lfn', 'efn', ed.fork, ed.fn], ['lrn', 'ern', ed.shock, ed.rn]]) { $(l).hidden = !k.startsWith('any'); if (document.activeElement !== $(i)) $(i).value = n || ''; } adjForm('f'); adjForm('r');
}
// Welche Einsteller gibt es an diesem Rad?
const AN = { lsc: 'Low-Speed', hsc: 'High-Speed', lsr: 'Low-Speed', hsr: 'High-Speed' };
function adjForm(e) {
  const a = ed.adj[e], row = (n, lo, hi) => { const c = (a[lo] ? 1 : 0) + (a[hi] ? 1 : 0); return `<div class="ax"><strong>${ICON(lo === 'lsc' ? 'comp' : 'reb')}${n}</strong><div class="seg">${seg([[0, 'keine'], [1, 'eine'], [2, 'Low + High']], v => v === c, `data-an="${e}" data-lo="${lo}" data-hi="${hi}" data-v`)}</div>${c ? `<div class="axk">${[lo, hi].slice(0, c).map(k => `<label>${c === 2 ? AN[k] + ', ' : ''}Klicks<input class="f" type="number" min="1" max="60" step="1" required inputmode="numeric" data-ak="${e}" data-k="${k}" value="${a[k]}"></label>`).join('')}</div>` : ''}</div>`; };
  $('adj-' + e).innerHTML = row('Druckstufe (Compression)', 'lsc', 'hsc') + row('Zugstufe (Rebound)', 'lsr', 'hsr'); cqShow(e);
}
const CQ = { h: 'vom Hersteller', r: 'aus der Tabelle eines Radherstellers', t: 'aus einem Test oder nachgezählt', m: 'ungeprüft, zähl bitte nach' };
function cqShow(e) {
  const u = e === 'f' ? E.FORKS[ed.fork] : E.SHOCKS[ed.shock], ch = JSON.stringify(ed.adj[e]) !== JSON.stringify(E.adjOf(u));
  $('cq-' + e).innerHTML = (ch ? '<b>Klickzahlen: von dir geändert.</b>' : `<b>Klickzahlen: ${CQ[u.cq || 'm']}.</b>`) + (u.note ? ' ' + esc(u.note) : '') + (ch ? `<br><button type="button" data-cr="${e}">Zurück auf die Werte vom Modell</button>` : '');
}
$('dlg').addEventListener('click', ev => { const e = ev.target.closest('[data-cr]')?.dataset.cr; if (e) { adjNew(e); adjForm(e); } });
// Modellsuche über alle Marken
for (const [q, o, k, r] of [['efq', E.FORKS, 'fork', 'efr'], ['erq', E.SHOCKS, 'shock', 'err_']]) {
  on(q, 'input', ev => { const w = ev.target.value.toLowerCase().split(/\s+/).filter(Boolean); $(r).innerHTML = w.length ? Object.entries(o).filter(([, v]) => w.every(x => v.n.toLowerCase().includes(x))).slice(0, 8).map(([i, v]) => `<button type="button" data-m="${i}">${esc(v.n)}</button>`).join('') || '<span class="s">Nichts gefunden. Wähl unten „Andere Marke“ und trag den Namen ein.</span>' : ''; });
  on(r, 'click', ev => { const m = ev.target.closest('[data-m]')?.dataset.m; if (!m) return; ed[k] = m; $(q).value = ''; $(r).innerHTML = ''; adjNew(k === 'fork' ? 'f' : 'r'); k === 'fork' ? clr('c1v', 'c1m') : clr('c2v', 'c2m'); parts(); if (k === 'fork') travel(); });
}
$('dlg').addEventListener('keydown', ev => { if (ev.key === 'Enter' && /^e[fr]q$/.test(ev.target.id)) { ev.preventDefault(); ({ efq: $('efr'), erq: $('err_') })[ev.target.id].querySelector('button')?.click(); } });
const adjNew = e => { ed.adj = { ...ed.adj, [e]: E.adjOf(e === 'f' ? E.FORKS[ed.fork] : E.SHOCKS[ed.shock]) }; };
$('dlg').addEventListener('click', ev => {
  const t = ev.target.closest('[data-an]'); if (!t) return; const d = t.dataset, a = ed.adj[d.an], m = E.adjOf(d.an === 'f' ? E.FORKS[ed.fork] : E.SHOCKS[ed.shock]), c = +d.v;
  a[d.lo] = c ? a[d.lo] || m[d.lo] || 12 : 0; a[d.hi] = c === 2 ? a[d.hi] || m[d.hi] || (d.hi === 'hsr' ? 8 : 5) : 0; adjForm(d.an); $('adj-' + d.an).querySelector(`[data-lo=${d.lo}][data-v="${c}"]`).focus({ preventScroll: true });
});
$('dlg').addEventListener('input', ev => { const d = ev.target.dataset; if (ev.target.id === 'efn') ed.fn = ev.target.value.trim(); if (ev.target.id === 'ern') ed.rn = ev.target.value.trim(); if (d.ak) { ed.adj[d.ak][d.k] = Math.round(+ev.target.value) || ed.adj[d.ak][d.k]; cqShow(d.ak); } });
const NF = { ew: 'rider', ek: 'kg', ef: 'f', er: 'r', es: 'stroke', ep: 'prog' };
function open_(b, n) { ed = copyOf(b); const U = E.units(b); ed.adj = { f: E.adjOf(U.f), r: E.adjOf(U.r) }; isNew = n; $('dt').textContent = n ? 'Rad anlegen' : 'Rad ändern'; $('new').hidden = n; pks(); $('en').value = b.name; for (const k in NF) $(k).value = b[NF[k]]; const c = b.cal; $('c1v').value = c.fv || ''; $('c1m').value = c.fmm || ''; $('c2v').value = c.rv || ''; $('c2m').value = c.rmm || ''; $('del').hidden = $('dup').hidden = n; $('del').textContent = 'Löschen'; $('err').textContent = ''; $('efq').value = $('erq').value = $('efr').innerHTML = $('err_').innerHTML = ''; fields(); psize(); pshow(false); $('dlg').showModal(); $('dlg').scrollTop = 0; }
const travel = () => { const F = E.FORKS[ed.fork].tr, v = Math.max(F[0], Math.min(F[1], +$('ef').value || E.TYPES[ed.type].f)); $('ef').value = ed.type === 'dh' && ed.fork === 'fox40' && v === 200 ? 203 : v; };
on('ety', 'click', ev => { const t = ev.target.closest('button')?.dataset.ty; if (t) typ(t); });
function typ(t) { ed.type = t; const T = E.TYPES[t]; $('ek').value = T.kg; $('ef').value = T.f; $('er').value = T.r; $('es').value = T.st; $('ep').value = T.prog; [ed.fork, ed.shock] = isNew && NEU[t] ? NEU[t] : [def(t, E.FORKS[ed.fork].b)[0], def(t, E.SHOCKS[ed.shock].b)[1]]; adjNew('f'); adjNew('r'); for (const i of ['c1v', 'c1m', 'c2v', 'c2m']) $(i).value = ''; fields(); travel(); }
const clr = (...a) => a.forEach(i => $(i).value = '');
on('efb', 'change', e => { ed.fork = def(ed.type, e.target.value)[0]; adjNew('f'); clr('c1v', 'c1m'); parts(); travel(); }); on('erb', 'change', e => { ed.shock = def(ed.type, e.target.value)[1]; adjNew('r'); clr('c2v', 'c2m'); parts(); });
on('efm', 'change', e => { ed.fork = e.target.value; adjNew('f'); clr('c1v', 'c1m'); parts(); travel(); }); on('erm', 'change', e => { ed.shock = e.target.value; adjNew('r'); clr('c2v', 'c2m'); parts(); });
const fresh = () => { if ($('dlg').open) $('dlg').close(); open_(mk('dh', '', ...NEU.dh, { rider: bike().rider, f: 203 }), true); pickDlg('dh'); };
// Rad auswählen: erst Liste nach Radtyp, dann Formular mit allen Vorgaben
let pt_ = 'dh', pkd = false;
const pks = () => { if (pkd) return; pkd = true; $('pkd').innerHTML = BIKE.symbols(); };
const pshow = on_ => { $('pk').hidden = !on_; $('bfr').hidden = on_; $('dt').textContent = on_ ? 'Rad auswählen' : isNew ? 'Rad anlegen' : 'Rad ändern'; $('dlg').scrollTop = 0; };
function plist() {
  const w = $('pq').value.toLowerCase().split(/\s+/).filter(Boolean), hit = Object.entries(GEO).filter(([, M]) => w.length ? w.every(x => (M.n + ' ' + M.y + ' ' + E.TYPES[M.t].n).toLowerCase().includes(x)) : M.t === pt_).sort((a, b) => a[1].n.localeCompare(b[1].n, 'de'));
  $('pty').innerHTML = seg(Object.entries(E.TYPES).map(([k, t]) => [k, t.n]), k => !w.length && k === pt_, 'data-pt');
  $('pl').innerHTML = hit.map(([k, M]) => `<button type="button" class="pkb" data-pm="${k}"><span class="pi">${BIKE.own(k) ? '' : '<i>Beispielbild</i>'}<svg viewBox="0 0 ${BIKE.geo[BIKE.of(k, M.t)].box.slice(2).join(' ')}" aria-hidden="true"><use href="#pk-${BIKE.of(k, M.t)}"/></svg></span><span><b>${esc(M.n)}</b><small>${esc(M.y)}${w.length ? ', ' + E.TYPES[M.t].n : ''}</small><small>${M.p[2]}${M.std.fw ? ' / ' + num(M.std.fw, 0) : ''} mm</small></span></button>`).join('') || '<p class="s">Nicht gefunden. Leg es als eigenes Rad an.</p>';
}
function pickDlg(t) { $('pk').querySelector('[data-own]').textContent = isNew ? 'Eigenes Rad anlegen' : 'Nicht dabei, zurück'; pt_ = t; $('pq').value = ''; plist(); pshow(true); }
on('pq', 'input', plist);
on('pk', 'click', ev => { const d = ev.target.closest('button')?.dataset; if (!d) return; if (d.pt) { pt_ = d.pt; $('pq').value = ''; plist(); } else if (d.pm) preset(d.pm); else if ('own' in d) { if (!isNew) { pshow(false); return; } ed.geo = geo0(); typ(pt_); psize(); pshow(false); $('en').focus({ preventScroll: true }); } });
on('pback', 'click', () => pickDlg(ed.type));
const gv_ = k => ed.geo.val[k] ?? gtpl(ed.geo, k);
const psize = () => {
  const g = ed.geo, M = GEO[g.m], row = (id, show, h) => { $(id).hidden = !show; $(id).querySelector('.row').innerHTML = show ? h() : ''; };
  $('psn').textContent = M ? `${M.n}, ${M.y}` : 'Eigener Rahmen'; $('pback').textContent = isNew ? 'Anderes Rad wählen' : 'Rahmen wählen';
  row('pss', M, () => seg(Object.keys(M.sizes).map(s => [s, s]), s => s === g.s, 'data-ps'));
  row('pvs', M?.pos, () => seg(M.pos.map((p, i) => [i, p]), i => i === g.v, 'data-pv'));
  row('pka', M?.ka, () => seg(M.ka.map(p => [p[1], `${p[0]}${gtpl({ ...g, k: p[1] }, 'ks') ? ', ' + gnum(gtpl({ ...g, k: p[1] }, 'ks')) : ''}`]), i => g.val.ks == null && i === (g.k || 0), 'data-pk'));
  $('gks').value = gnum(gv_('ks')); $('gre').value = gnum(gv_('reach')); $('gse').value = gsgn(g.rs); const r = gv_('reach');
  $('gsu').innerHTML = typeof r === 'number' && g.rs ? `Reach mit Reach-Set: <b>${gnum(r + g.rs)} mm</b>` : 'Reach-Set: plus macht das Rad länger, minus kürzer. Alle weiteren Maße stehen unter „Rad-Daten“.';
};
$('psz').addEventListener('click', ev => { const t = ev.target.closest('button'), d = t?.dataset; if (!d) return; const g = ed.geo; let q = '';
  if (d.ps) { gnew(g, 's', d.ps); q = `[data-ps="${d.ps}"]`; } else if (d.pv) { gnew(g, 'v', +d.pv); q = `[data-pv="${d.pv}"]`; } else if (d.pk) { g.k = +d.pk; delete g.val.ks; q = `[data-pk="${d.pk}"]`; } else return;
  g.upd = Date.now(); psize(); $('psz').querySelector(q).focus({ preventScroll: true }); });
$('psz').addEventListener('change', ev => { const k = { gks: 'ks', gre: 'reach' }[ev.target.id], g = ed.geo, v = gnv(ev.target.value);
  if (k) { if (v == null || v === gtpl(g, k)) delete g.val[k]; else g.val[k] = v; } else if (ev.target.id === 'gse') g.rs = Math.max(-20, Math.min(20, v || 0)); else return; g.upd = Date.now(); psize(); });
function preset(k) {
  const M = GEO[k], z = Object.keys(M.sizes), old = GEO[ed.geo.m]?.n, q = (M.std.dm || '').match(/×\s*([\d,]+)/); if (isNew) typ(M.t);
  ed.geo = { ...geo0(), m: k, s: z.includes(ed.geo.s) ? ed.geo.s : z.includes('M') ? 'M' : z[Math.min(1, z.length - 1)], v: M.dv || 0, rs: ed.geo.rs || 0, upd: Date.now() };
  if (!isNew) { psize(); pshow(false); return; } // am vorhandenen Rad nur den Rahmen wechseln, Gabel und Dämpfer bleiben
  [ed.fork, ed.shock] = M.p; adjNew('f'); adjNew('r'); fields(); $('ef').value = M.p[2]; if (M.std.fw) $('er').value = M.std.fw; if (q) $('es').value = parseFloat(q[1].replace(',', '.'));
  if (!$('en').value.trim() || $('en').value === old) $('en').value = M.n.slice(0, 40); psize(); pshow(false);
} on('new', 'click', fresh);
on('home', 'click', () => { show('set'); scrollTo({ top: 0 }); });
$('edit').innerHTML = ICON('edit') + 'Rad ändern'; $('mine').innerHTML = ICON('bike') + 'Räder bearbeiten'; on('mine', 'click', () => mine());
on('edit', 'click', () => open_(bike(), false)); on('cancel', 'click', () => $('dlg').close());
on('bf', 'submit', ev => {
  ev.preventDefault(); const o = ed, c = [+$('c1v').value, +$('c1m').value, +$('c2v').value, +$('c2m').value]; o.name = $('en').value.trim(); if (!o.name) { $('err').textContent = 'Gib dem Rad einen Namen.'; return; }
  for (const k in NF) o[NF[k]] = +$(k).value;
  if (!!c[0] !== !!c[1] || !!c[2] !== !!c[3]) { $('err').textContent = 'Zum gemessenen Sag gehören immer beide Werte: Druck oder Federhärte und Millimeter.'; return; }
  const L = o.r / o.stroke; if (L < 1.8 || L > 4) { $('err').textContent = `Federweg und Hub ergeben eine Übersetzung von ${num(L, 1)}. Üblich sind 2 bis 3,5. Prüf bitte beide Werte.`; return; }
  if (c[1] && c[1] > o.f * .45 || c[3] && c[3] > o.stroke * .55) { $('err').textContent = 'Der gemessene Sag ist zu groß für diesen Federweg. Prüf bitte die Millimeter.'; return; }
  for (const e of ['f', 'r']) if (same(o.adj[e], E.adjOf(e === 'f' ? E.FORKS[o.fork] : E.SHOCKS[o.shock]))) delete o.adj[e]; if (!Object.keys(o.adj).length) delete o.adj; // wie das Modell: nichts speichern
  if (!o.fork.startsWith('any') || !o.fn) delete o.fn; if (!o.shock.startsWith('any') || !o.rn) delete o.rn;
  o.cal = {}; if (c[0]) { o.cal.fv = c[0]; o.cal.fmm = c[1]; } if (c[2]) { o.cal.rv = c[2]; o.cal.rmm = c[3]; }
  if (isNew) { addBike(o); S.ui.sel = o.id; } else { const b = bike(); mark(); if (b.fork !== o.fork || !okn(b.fn, o.fn)) for (const k in o.ov) if (k[0] === 'f') delete o.ov[k]; if (b.shock !== o.shock || !okn(b.rn, o.rn)) for (const k in o.ov) if (k[0] === 'r') delete o.ov[k]; S.bikes[S.bikes.indexOf(b)] = o; }
  touch(); $('dlg').close(); all_(); msg('Rad gespeichert');
});
on('dup', 'click', () => { const b = copyOf(bike()); b.id = uid(); b.name = b.name.slice(0, 34) + ' Kopie'; b.parts = b.parts.map(x => ({ ...x, id: uid(), have: 0 })); addBike(b); S.ui.sel = b.id; touch(); $('dlg').close(); all_(); });
on('del', 'click', () => askDel(bike().id));

// ---------- Meine Räder: Reihenfolge, Löschen mit Bestätigung ----------
let delId = null;
function askDel(id) {
  const b = S.bikes.find(x => x.id === id); if (!b) return; delId = id; $('cdt').textContent = `„${b.name}“ löschen?`; const n = b.saves.length, t = b.tests.filter(x => !x.race).length, rc = b.tests.length - t, p = b.parts.length, w = [n && `${n} ${n === 1 ? 'Eintrag' : 'Einträge'} im Verlauf`, t && `${t} ${t === 1 ? 'Test' : 'Tests'}`, rc && `${rc} Rennen`, p && `${p} ${p === 1 ? 'Teil' : 'Teile'}`].filter(Boolean);
  $('cdp').textContent = b.sample ? 'Das ist nur ein Beispielrad.' : `${w.length ? `Damit sind auch ${w.join(', ')} weg. ` : ''}Das lässt sich nicht zurückholen, außer du hast eine Sicherung.`; $('cd').showModal(); $('cdn').focus();
}
function delBike(id) {
  const b = S.bikes.find(x => x.id === id); if (!b) return; if (!b.sample) S.gone.push(id); S.dirty = S.dirty.filter(x => x !== id); S.bikes = S.bikes.filter(x => x !== b); delete hist[id];
  if (!S.bikes.length) S.bikes = samples().slice(0, 1).map(x => ({ ...x, id: x.id + uid() })); if (S.ui.sel === id) S.ui.sel = S.bikes[0].id; local(); push(); if ($('dlg').open) $('dlg').close(); all_(); mlist(); msg(`„${b.name}“ gelöscht`);
}
on('cdn', 'click', () => $('cd').close()); on('cdy', 'click', () => { $('cd').close(); delBike(delId); });
// Beispiele auf einmal löschen: unveränderte sofort, geänderte nur mit Haken
function askEx() {
  const l = exs(), neu = l.filter(b => b.sample), alt = l.filter(b => !b.sample); if (!l.length) return;
  $('xdp').textContent = neu.length ? `${neu.length === 1 ? 'Dieses Beispielrad wird' : `Diese ${neu.length} Beispielräder werden`} gelöscht: ${neu.map(b => b.name.replace(/^Beispiel /, '')).join(', ')}. Deine eigenen Räder bleiben.` : 'Deine eigenen Räder bleiben.';
  $('xdl').innerHTML = alt.length ? `<p class="s" style="margin:14px 0 8px">Hier hast du schon etwas geändert oder eingetragen. Ohne Haken bleiben sie stehen, mit Haken sind auch die Einträge endgültig weg.</p>` + alt.map(b => `<label class="xr"><input type="checkbox" value="${esc(b.id)}"><span><b>${esc(b.name)}</b><small>${b.saves.length ? `${b.saves.length} ${b.saves.length === 1 ? 'Eintrag' : 'Einträge'} im Verlauf` : 'geändert, noch nichts eingetragen'}</small></span></label>`).join('') : '';
  exUI(); $('xd').showModal(); $('xdn').focus();
}
const exSel = () => { const c = [...$('xdl').querySelectorAll('input:checked')].map(x => x.value); let d = S.bikes.filter(b => b.sample || c.includes(b.id)), k = null; if (d.length === S.bikes.length) { k = d.find(b => b.sample) || d[0]; d = d.filter(b => b !== k); } return [d, k]; };
const exUI = () => { const [d, k] = exSel(); $('xdk').textContent = k ? `Ein Rad braucht die App immer. „${k.name}“ bleibt deshalb stehen, bis du ein eigenes angelegt hast.` : ''; $('xdy').disabled = !d.length; $('xdy').textContent = d.length ? `${d.length} ${d.length === 1 ? 'Rad' : 'Räder'} löschen` : 'Löschen'; };
on('xdl', 'change', exUI); on('xdn', 'click', () => $('xd').close()); on('mbx', 'click', askEx);
on('xdy', 'click', () => {
  const [d] = exSel(); $('xd').close(); if (!d.length) return; for (const b of d) { if (!b.sample) S.gone.push(b.id); delete hist[b.id]; } const id = d.map(b => b.id);
  S.dirty = S.dirty.filter(x => !id.includes(x)); S.bikes = S.bikes.filter(b => !id.includes(b.id)); if (id.includes(S.ui.sel)) S.ui.sel = S.bikes[0].id; local(); push(); all_(); mlist(); msg(d.length === 1 ? '1 Beispielrad gelöscht' : `${d.length} Beispielräder gelöscht`);
});
const mlist = () => { $('mbx').hidden = S.bikes.length < 2 || !exs().length; $('mbl').innerHTML = S.bikes.map((b, i) => `<div class="mbr" data-id="${esc(b.id)}"><button type="button" class="hg" aria-label="${esc(b.name)} verschieben, Platz ${i + 1} von ${S.bikes.length}, Pfeiltasten hoch und runter"><svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><circle cx="7" cy="4" r="1.7"/><circle cx="13" cy="4" r="1.7"/><circle cx="7" cy="10" r="1.7"/><circle cx="13" cy="10" r="1.7"/><circle cx="7" cy="16" r="1.7"/><circle cx="13" cy="16" r="1.7"/></svg></button><button type="button" class="nm_"><b>${esc(b.name)}</b><small>${E.TYPES[b.type].n}${i ? '' : ', öffnet beim Start'}</small></button><button type="button" class="rm" aria-label="${esc(b.name)} löschen"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/></svg></button></div>`).join(''); };
const mine = () => { mlist(); $('mb').showModal(); $('mb').scrollTop = 0; };
on('mbc', 'click', () => $('mb').close()); on('mbn', 'click', () => { $('mb').close(); fresh(); });
const mord = () => { const o = [...$('mbl').children].map(x => x.dataset.id); S.bikes.sort((a, b) => o.indexOf(a.id) - o.indexOf(b.id)); local(); all_(); mlist(); };
$('mbl').addEventListener('click', ev => { const id = ev.target.closest('.mbr')?.dataset.id; if (!id) return; if (ev.target.closest('.rm')) askDel(id); else if (ev.target.closest('.nm_')) { S.ui.sel = id; local(); $('mb').close(); all_(); } });
$('mbl').addEventListener('keydown', ev => { const r = ev.target.closest('.hg')?.parentNode, u = ev.key === 'ArrowUp'; if (!r || !u && ev.key !== 'ArrowDown') return; ev.preventDefault(); const q = u ? r.previousElementSibling : r.nextElementSibling; if (!q) return; if (u) q.before(r); else q.after(r); const id = r.dataset.id; mord(); [...$('mbl').children].find(x => x.dataset.id === id).firstChild.focus(); });
let dg = null;
$('mbl').addEventListener('pointerdown', ev => { const h = ev.target.closest('.hg'); if (!h || dg) return; ev.preventDefault(); const r = h.parentNode; dg = { r, p: ev.pointerId, y: ev.clientY + $('mb').scrollTop }; r.classList.add('drg'); h.setPointerCapture(ev.pointerId); });
$('mbl').addEventListener('pointermove', ev => {
  if (!dg || ev.pointerId !== dg.p) return; const M = $('mb'), B = M.getBoundingClientRect(); if (ev.clientY < B.top + 50) M.scrollTop -= 9; else if (ev.clientY > B.bottom - 50) M.scrollTop += 9;
  const r = dg.r, y = ev.clientY + M.scrollTop, step = (q, f) => { const a = r.offsetTop; f(); dg.y += r.offsetTop - a; };
  for (let q; (q = r.previousElementSibling) && r.offsetTop + y - dg.y < q.offsetTop + q.offsetHeight / 2;) step(q, () => r.after(q));
  for (let q; (q = r.nextElementSibling) && r.offsetTop + y - dg.y > q.offsetTop - q.offsetHeight / 2;) step(q, () => r.before(q));
  r.style.transform = `translateY(${y - dg.y}px)`;
});
for (const t of ['pointerup', 'pointercancel']) $('mbl').addEventListener(t, ev => { if (!dg || ev.pointerId !== dg.p) return; dg = null; mord(); });

// ---------- Hell und Dunkel, Dunkel ist Standard ----------
function theme() {
  const l = S.ui.th === 'light', b = $('th'); if (l) document.documentElement.dataset.th = 'light'; else delete document.documentElement.dataset.th;
  b.innerHTML = ICON(l ? 'moon' : 'sun'); b.title = l ? 'Dunkel' : 'Hell'; b.setAttribute('aria-label', l ? 'Auf Dunkel umschalten' : 'Auf Hell umschalten');
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', l ? '#eef1f2' : '#0f1315');
}
$('th').addEventListener('click', () => { S.ui.th = S.ui.th === 'light' ? 'dark' : 'light'; local(); theme(); });
theme();

// ---------- Hinweis beim ersten Start ----------
document.querySelectorAll('.hi').forEach(x => x.insertAdjacentHTML('afterbegin', ICON(x.dataset.ic)));
if (window.claude?.use) $('hid').innerHTML = '<b>Deine Daten liegen in deinem Claude-Konto</b> und im Browser. Unter „Verlauf“ kannst du alles als Datei sichern.';
const nickUI = () => $('nib').textContent = S.ui.nick ? `Nickname: ${S.ui.nick}` : 'Nickname eintragen', nickSet = v => { v = v.trim().slice(0, 24); if (v) { S.ui.nick = v; local(); nickUI(); if (S.ui.tab === 'wir') wview(); } };
const nickAsk = d => { $(d === 'hi' ? 'hin' : 'nin').value = S.ui.nick || ''; $(d).showModal(); };
for (const [d, i] of [['hi', 'hin'], ['ni', 'nin']]) { $(d).querySelector('form').addEventListener('submit', ev => { if (!$(i).value.trim()) { ev.preventDefault(); $(i).value = ''; $(i).reportValidity(); } else nickSet($(i).value); }); }
$('hib').addEventListener('click', () => nickAsk('hi')); $('nib').addEventListener('click', () => nickAsk('ni')); $('nix').addEventListener('click', () => $('ni').close());
$('hi').addEventListener('close', () => { S.ui.hi = 1; local(); if (late) all_(); }); $('ni').addEventListener('close', () => { if (late) all_(); });
// ---------- App leeren: alles löschen, von vorn anfangen ----------
on('lea', 'click', () => {
  const own = S.bikes.filter(b => !b.sample), sum = f => own.reduce((a, b) => a + f(b), 0), w = (n, a, z) => n ? `${n} ${n === 1 ? a : z}` : '';
  const l = [w(own.length, 'Rad', 'Räder'), w(sum(b => b.saves.length), 'Eintrag im Verlauf', 'Einträge im Verlauf'), w(sum(b => b.tests.filter(t => !t.race).length + b.plans.length), 'Test', 'Tests'), w(sum(b => b.tests.filter(t => t.race).length), 'Rennen', 'Rennen'), w(sum(b => b.parts.length), 'Teil', 'Teile'), w(KL.length, 'Datei von Kolleg*innen', 'Dateien von Kolleg*innen'), S.ui.nick ? 'dein Nickname' : ''].filter(Boolean);
  $('lel').innerHTML = (l.length ? l : ['alle Einstellungen']).map(x => `<li>${esc(x)}</li>`).join(''); $('lek').textContent = window.claude?.use ? 'Auch in deinem Claude-Konto wird alles gelöscht. Zeigt ein anderes Gerät danach noch Räder, leer die App dort auch.' : 'Das gilt nur für dieses Gerät.';
  $('leb').textContent = 'Vorher Datei sichern'; $('les').hidden = !own.length; $('lec').checked = false; $('ley').disabled = true; $('le').showModal(); $('len').focus();
});
on('lec', 'change', () => { $('ley').disabled = !$('lec').checked; }); on('len', 'click', () => $('le').close()); on('leb', 'click', () => $('exp').click());
on('ley', 'click', () => {
  if (!$('lec').checked) return; clearTimeout(timer); const gone = window.claude?.use ? [...new Set([...S.gone, ...S.bikes.filter(b => !b.sample).map(b => b.id)])] : [];
  S = { bikes: samples(), ui: { ...ui0, ord: 1 }, dirty: [], gone }; S.ui.sel = S.bikes[0].id; KL = []; for (const k in hist) delete hist[k]; tv = { v: 'list' }; arm = '';
  try { localStorage.removeItem(KK); } catch (e) {} window.caches?.delete('koubana-geteilt').catch(() => {});
  local(); push(); if (busy) timer = setTimeout(push, 3000); $('le').close(); theme(); nickUI(); bkInfo(); $('mres').hidden = true; all_(); scrollTo(0, 0); msg('Die App ist leer'); nickAsk('hi');
});
nickUI(); if (!S.ui.hi || !S.ui.nick) setTimeout(() => { if (!$('kd').open) nickAsk(S.ui.hi ? 'ni' : 'hi'); }, 0);

const ro = new ResizeObserver(() => { if (S.ui.tab === 'wir' && C.b && S.ui.ws !== 'ko') charts(); }); ro.observe($('v-wir'));

// ---------- Testmodus: Test vorbereiten, Lap für Lap einstellen, fahren, bewerten, auswerten ----------
// b.plans = gespeicherte Tests, b.tests = gefahrene oder laufende Tests (laufend = ohne end), liegen am Rad und damit in Sicherung und Abgleich
const WO = ['nein', 'vorn', 'hinten', 'beides'], RB = ['bleibt unten', 'passt', 'springt'];
const TQ = [
  ['ge', 'Gesamtgefühl', 5], ['gf', 'Grip vorn', 5], ['gr', 'Grip hinten', 5], ['ba', 'Balance', ['vorderlastig', 'passt', 'hecklastig']],
  ['ws', 'Sackt weg', WO], ['tf', 'Zu tief im Federweg', WO], ['un', 'Unruhig bei schnellen Schlägen', WO], ['xf', 'Ausfedern vorn', RB], ['xr', 'Ausfedern hinten', RB],
  ['df', 'Durchschlag vorn', DN], ['dr', 'Durchschlag hinten', DN], ['hk', 'Halt in Anliegern', 5], ['ap', 'Armpump', ['nein', 'etwas', 'stark']], ['vt', 'Vertrauen', 5],
];
const TG = [['Gesamt', ['ge', 'vt']], ['Grip und Balance', ['gf', 'gr', 'ba', 'hk']], ['Fahrwerk', ['ws', 'tf', 'un', 'xf', 'xr', 'df', 'dr']], ['Körper', ['ap']]], tq = id => TQ.find(q => q[0] === id);
const pts = (q, v) => q[2] === 5 ? (v - 1) / 4 : q[2] === WO ? [1, .5, .5, 0][v] : q[2] === RB || q[0] === 'ba' ? +(v === 1) : 1 - v / 2;
const feel = r => { const a = TQ.filter(q => r[q[0]] != null).map(q => pts(q, r[q[0]])); return a.length ? Math.round(a.reduce((x, y) => x + y) / a.length * 100) : null; };
const secs = t => { const m = String(t || '').trim().match(/^(?:(\d+)[:.])?(\d+)(?:[.,](\d+))?$/); return m ? (+m[1] || 0) * 60 + +m[2] + (m[3] ? +('.' + m[3]) : 0) : null; };
const live = b => b.tests.find(t => !t.end), plus = (b, k, x) => { b[k] = [x, ...b[k].filter(y => y.id !== x.id)]; x.upd = Date.now(); };
let tv = { v: 'list' }, arm = '';
// Rennen = Test mit race: 1, ohne Plan. Jeder Lauf hat kind (Training, Seeding, Final Run), Zeit, Platz und das ganze Setup
const KD = { tr: 'Training', se: 'Seeding', fi: 'Final Run' };
const rl = (t, i, k) => { if (!t.race) return `Lap ${i + 1}`; const K = [...t.runs.map(r => r.kind), ...(k ? [k] : [])], n = K.filter(x => x === K[i]).length; return KD[K[i]] + (n > 1 || K[i] === 'tr' ? ' ' + K.slice(0, i + 1).filter(x => x === K[i]).length : ''); };
const erg = r => [r.time && esc(r.time), r.place && `Platz ${esc(r.place)}`].filter(Boolean).join(', '), nRun = t => t.race ? `${t.runs.length} ${t.runs.length === 1 ? 'Lauf' : 'Läufe'}` : `${t.runs.length} ${t.runs.length === 1 ? 'Lap' : 'Laps'}`;
const kseg = k => `<div class="seg kds" style="--c:var(--act)">${Object.entries(KD).map(([v, n]) => `<button type="button" data-t="kd" data-n="${v}" class="${v === k ? 'on' : ''}" aria-pressed="${v === k}">${n}</button>`).join('')}</div>`;
const unitP = (b, t) => { if (fits(b, t)) return [C.P, C.B]; if (!E.FORKS[t.fork] || !E.SHOCKS[t.shock]) return [[], { s: {} }]; const o = { ...b, adj: {}, fn: t.fn, rn: t.rn, fork: t.fork, shock: t.shock }, P = E.params(o); if (S.ui.ty === 'psi') for (const p of P) if (p.u === 'bar') { p.u = 'psi'; p.psi = 1; p.st = 1; } return [P, E.base(o)]; };
const PL = () => C.P.filter(p => !p.opts), stepT = (p, d) => p.click ? `${Math.abs(d)} ${Math.abs(d) === 1 ? 'Klick' : 'Klicks'} ${d > 0 ? 'auf' : 'zu'}` : `${num(Math.abs(d) * p.st, p.d && p.st < 1 ? p.d : 0)} ${p.u} ${d > 0 ? 'mehr' : 'weniger'}`;
const unitOf = x => ({ fork: x.fork, shock: x.shock, ...(x.fn && { fn: x.fn }), ...(x.rn && { rn: x.rn }) });
const big = (a, t, c = 'pri') => `<button type="button" class="${c} tbig" data-t="${a}">${t}</button>`, two = (a, t, q) => `<button type="button" data-t="${a}" data-arm="${esc(q)}">${arm === a ? esc(q) : t}</button>`;

function testView() {
  const b = bike(), t = live(b), run = S.ui.tab === 'tst' && !!t && tv.v !== 'res'; document.body.classList.toggle('tm', run); if (S.ui.tab !== 'tst') return;
  if (tv.b !== b.id) tv = { v: 'list', b: b.id };
  $('v-tst').innerHTML = run ? lapView(b, t) : tv.v === 'edit' ? planView(tv.p) : tv.v === 'race' ? raceView(tv.p) : tv.v === 'res' ? resView(b, b.tests.find(x => x.id === tv.id)) : listView(b);
}
const sum_ = p => p.steps.slice(0, p.laps - 1).filter(x => x.k).length;
function listView(b) {
  const ra = S.ui.tm === 'ra', done = b.tests.filter(t => t.end && !t.race === !ra), sw = `<div class="seg subs">${[['te', 'Test', 'watch'], ['ra', 'Race', 'flag']].map(([v, n, i]) => `<button type="button" data-t="tm" data-n="${v}" class="${ra === (v === 'ra') ? 'on' : ''}" aria-pressed="${ra === (v === 'ra')}">${ICON(i)}${n}</button>`).join('')}</div>`;
  if (ra) return sw + `<div class="head"><h1>Race Mode</h1><button type="button" class="pri ib" data-t="rn">${ICON('plus')}Rennen anlegen</button></div>` + (done.length ? done.map(t => testCard(t)).join('') : `<div class="sv"><p>Leg ein Rennen an und trag jeden Lauf ein: Training, Seeding und Final Run. Zu jedem Lauf merkt sich die App dein ganzes Setup, dazu Zeit, Platz und wie es sich angefühlt hat.</p></div>`);
  return sw + `<div class="head"><h1>Test</h1><button type="button" class="pri ib" data-t="new">${ICON('plus')}Test vorbereiten</button></div>` +
    (b.plans.length ? b.plans.map(p => { const n = tv.n?.[p.id] || p.laps; return `<div class="sv"><h3>${esc(p.name)}</h3><p class="s">${p.track ? esc(p.track) + ', ' : ''}${sum_(p) ? `${sum_(p)} ${sum_(p) === 1 ? 'Änderung' : 'Änderungen'} geplant` : 'ohne geplante Änderungen'}</p><div class="tst"><b>Laps</b><div class="st"><button type="button" data-t="ln" data-id="${esc(p.id)}" data-n="-1" aria-label="eine Lap weniger" ${n < 2 ? 'disabled' : ''}>−</button><span class="qt">${n}</span><button type="button" data-t="ln" data-id="${esc(p.id)}" data-n="1" aria-label="eine Lap mehr" ${n > 19 ? 'disabled' : ''}>+</button></div></div>${big('go" data-id="' + esc(p.id), 'Test starten')}<div class="row"><button type="button" data-t="ed" data-id="${esc(p.id)}">Ändern</button>${two('dp" data-id="' + esc(p.id), 'Löschen', 'Wirklich löschen?')}</div></div>`; }).join('')
      : `<div class="sv"><p>Bereite zu Hause vor, was du testen willst. An der Strecke führt dich die App durch jede Lap: erst einstellen, dann fahren, dann bewerten. Am besten änderst du pro Lap nur eine Sache.</p></div>`) +
    (done.length ? `<h2 style="margin:22px 0 4px">Gefahrene Tests</h2>` + done.map(t => testCard(t)).join('') : '');
}
function raceView(p) {
  return `<div class="head"><h1>Rennen anlegen</h1></div><div class="sv"><div class="g"><label>Rennen<input class="f" data-tp="name" maxlength="40" value="${esc(p.name)}"></label><label>Strecke oder Ort<input class="f" data-tp="track" maxlength="40" value="${esc(p.track)}"></label></div><p class="s" style="margin-top:10px">Das Rennen kann über mehrere Tage offen bleiben. Es beginnt mit dem Setup, das gerade eingestellt ist.</p></div>${big('rs', 'Rennen starten')}<div class="row"><button type="button" data-t="list">Abbrechen</button></div>`;
}
const runEd = t => `<details class="sv mo" ${tv.re ? 'open' : ''}><summary>Läufe ändern oder nachtragen</summary>${t.runs.map((r, i) => `<div class="rne"><b>${rl(t, i)}</b><label>Art<select class="f" data-re="${i}" data-id="${esc(t.id)}" data-f="kind">${Object.entries(KD).map(([v, n]) => `<option value="${v}" ${v === r.kind ? 'selected' : ''}>${n}</option>`).join('')}</select></label><label>Zeit<input class="f" data-re="${i}" data-id="${esc(t.id)}" data-f="time" maxlength="10" placeholder="2:34,5" value="${esc(r.time || '')}"></label><label>Platz<input class="f" data-re="${i}" data-id="${esc(t.id)}" data-f="place" inputmode="numeric" maxlength="4" value="${esc(r.place || '')}"></label><label class="full">Notiz<input class="f" data-re="${i}" data-id="${esc(t.id)}" data-f="note" maxlength="120" value="${esc(r.note || '')}"></label></div>`).join('')}<div class="row"><button type="button" data-t="rx">Fertig</button></div></details>`;
const raceCard = t => `<div class="sv"><h3>${ICON('flag')}<b class="tn">${esc(t.name)}</b><span>${new Date(t.t0).toLocaleDateString('de-DE')}</span></h3><p class="s">${t.track ? esc(t.track) + ', ' : ''}${nRun(t)}</p>${t.runs.some(r => r.kind !== 'tr') ? `<div class="tags">${t.runs.map((r, i) => r.kind === 'tr' ? '' : `<span>${rl(t, i)}${erg(r) ? ` <b>${erg(r)}</b>` : ''}</span>`).join('')}</div>` : ''}<div class="row"><button type="button" data-t="res" data-id="${esc(t.id)}">Läufe und Setups</button></div></div>`;
const testCard = t => { if (t.race) return raceCard(t); const w = best(t); return `<div class="sv"><h3>${ICON('watch')}<b class="tn">${esc(t.name)}</b><span>${new Date(t.t0).toLocaleDateString('de-DE')}</span></h3><p class="s">${t.track ? esc(t.track) + ', ' : ''}${t.runs.length} ${t.runs.length === 1 ? 'Lap' : 'Laps'}${w ? `, bestes Gefühl in Lap ${w.n}` : ''}</p><div class="row"><button type="button" data-t="res" data-id="${esc(t.id)}">Auswerten</button></div></div>`; };

// Vorbereiten
function planView(p) {
  const P = PL(), b = C.b, sv = b.saves.filter(x => fits(b, x)).slice(0, 12), o = (v, n, c) => `<option value="${esc(v)}" ${v === c ? 'selected' : ''}>${esc(n)}</option>`;
  let h = `<div class="head"><h1>${p.neu ? 'Test vorbereiten' : 'Test ändern'}</h1></div><div class="sv"><div class="g"><label>Name<input class="f" data-tp="name" maxlength="40" value="${esc(p.name)}" placeholder="zum Beispiel Druckstufe vorn"></label><label>Strecke<input class="f" data-tp="track" maxlength="40" value="${esc(p.track)}"></label><label class="full">Ausgangssetup<select class="f" data-tp="base">${o('', 'was beim Start eingestellt ist', p.base)}${sv.map(x => o(x.id, `${x.name}, ${x.date}`, p.base)).join('')}</select></label><label class="full">Jede Änderung geht aus vom<select class="f" data-tp="ref">${o('base', 'Ausgangssetup', p.ref)}${o('last', 'Setup der letzten Lap', p.ref)}</select></label></div></div>`;
  h += `<div class="sv"><div class="tst" style="margin:0"><b>Laps</b><div class="st"><button type="button" data-t="pn" data-n="-1" aria-label="eine Lap weniger" ${p.laps < 2 ? 'disabled' : ''}>−</button><span class="qt">${p.laps}</span><button type="button" data-t="pn" data-n="1" aria-label="eine Lap mehr" ${p.laps > 19 ? 'disabled' : ''}>+</button></div></div><div class="plr"><b>Lap 1</b><span class="s">Ausgangssetup, zum Einfahren und Vergleichen</span></div>`;
  for (let i = 0; i < p.laps - 1; i++) { const s = p.steps[i] || {}, q = P.find(x => x.id === s.k); h += `<div class="plr"><b>Lap ${i + 2}</b><select class="f" data-tk="${i}" aria-label="Lap ${i + 2}, was ändern">${o('', 'entscheide ich vor Ort', s.k || '')}${P.map(x => o(x.id, x.w ? long(x) : x.click ? `${long(x)}` : `${x.e === 'f' ? 'Gabel' : 'Dämpfer'} ${x.n}`, s.k)).join('')}</select>${q ? `<select class="f" data-td="${i}" aria-label="Lap ${i + 2}, wie viel">${[1, 2, 3, 4, 5, -1, -2, -3, -4, -5].map(d => `<option value="${d}" ${d === s.d ? 'selected' : ''}>${stepT(q, d)}</option>`).join('')}</select>` : ''}</div>`; }
  return h + `</div>${big('sp', 'Test speichern')}<div class="row"><button type="button" data-t="list">Abbrechen</button></div>`;
}

// Eine Lap: einstellen, fahren, bewerten
const moves = (a, z) => diff(PL(), a, z).map(p => { const d = z[p.id] - a[p.id]; return `<div class="mv ${p.click ? 'lh'.includes(p.id[1]) ? 'co' : 're' : ''}">${ICON(IC(p))}<div><strong>${long(p)}</strong><span>${val(p, a[p.id])} → <b>${val(p, z[p.id])}</b></span></div><em>${p.click ? stepT(p, d) : `${d > 0 ? 'mehr' : 'weniger'} ${p.u}`}</em></div>`; }).join('');
function lapView(b, t) {
  const c = t.cur, n = t.runs.length + 1, ra = t.race, LN = rl(t, n - 1, c.kind), top = `<div class="lap"><strong>${ra ? LN : `Lap ${n} <span>von ${t.laps}</span>`}</strong><i>${esc([t.name, t.track].filter(Boolean).join(', '))}</i></div><div class="phs">${['Einstellen', 'Fahren', 'Bewerten'].map((x, i) => `<span class="${['set', 'ride', 'rate'][i] === c.ph ? 'on' : ''}">${i + 1}. ${x}</span>`).join('')}</div>`, end = two('end', ra ? 'Rennen beenden' : 'Test beenden', t.runs.length || c.ph === 'rate' && feel(c.rate) != null ? (ra ? 'Rennen wirklich beenden?' : 'Beenden und auswerten?') : ra ? 'Ohne Lauf beenden?' : 'Ohne Lap beenden?');
  if (!fits(b, t)) return top + `<div class="sv"><p>Gabel oder Dämpfer am Rad sind andere als beim Start ${ra ? 'des Rennens' : 'des Tests'}. Stell sie unter „Rad ändern“ zurück oder beende ${ra ? 'das Rennen' : 'den Test'}.</p></div><div class="row">${end}</div>`;
  if (c.ph === 'set') {
    const from = full(c.from, C.P, C.B), m = moves(from, C.s), open = ra || c.more || n > 1 && !c.k;
    return top + (ra ? kseg(c.kind) : '') + `<div class="sv">${m ? `<h2>Stell jetzt ein</h2>${m}` : ra ? `<h2>${n === 1 ? 'Setup zum Start' : `Setup wie bei ${rl(t, n - 2)}`}</h2><p class="s">Prüf die Werte unten. Was du änderst, gilt ab diesem Lauf.</p>` : `<h2>${n === 1 ? 'Alles bleibt, wie es ist' : 'Noch nichts geändert'}</h2><p class="s">${n === 1 ? 'Lap 1 fährst du mit dem Ausgangssetup.' : 'Ändere am besten nur eine Sache. Mit demselben Setup nochmal fahren geht auch.'}</p>`}</div>${n > 1 && !c.k ? hint(b, t) : ''}
<details class="sv mo" ${open ? 'open' : ''}><summary>${ra ? 'Dein Setup' : 'Selbst ändern'}</summary>${PL().map(p => `<div class="tst"><b>${long(p)}</b><div class="st">${[[p.click ? 1 : -1, p.click ? '+' : '−', p.click ? 'auf' : 'weniger'], 0, [p.click ? -1 : 1, p.click ? '−' : '+', p.click ? 'zu' : 'mehr']].map(x => x ? `<button type="button" data-t="bp" data-k="${p.id}" data-n="${x[0]}" aria-label="${esc(long(p))} ${x[2]}">${x[1]}</button>` : `<span class="qt">${val(p, C.s[p.id])}</span>`).join('')}</div></div>`).join('')}<p class="s">Plus heißt bei Klicks weiter auf, Minus weiter zu.</p></details>
${big('ride', 'Ist eingestellt, ich fahre')}<div class="row">${t.runs.length ? `<button type="button" data-t="re">${rl(t, n - 2)} ${ra ? 'neu bewerten' : 'nochmal bewerten'}</button>` : ''}${end}</div>${ra && t.runs.length ? runEd(t) : ''}`;
  }
  if (c.ph === 'ride') return top + `<div class="sv rd">${ICON('bike')}<h2>${ra ? `${LN}, gib Gas` : `Fahr Lap ${n}`}</h2><p class="s">Komm danach hierher zurück, auch wenn die App zwischendurch zu war.</p></div>${big('rate', 'Bin unten, bewerten')}<div class="row"><button type="button" data-t="back">Zurück zum Einstellen</button>${end}</div>`;
  const r = c.rate;
  return top + (ra ? `${kseg(c.kind)}<div class="sv"><h2>Ergebnis</h2><div class="g"><label>Zeit<input class="f" data-tc="time" inputmode="text" maxlength="10" placeholder="2:34,5" value="${esc(c.time || '')}"></label><label>Platz<input class="f" data-tc="place" inputmode="numeric" maxlength="4" value="${esc(c.place || '')}"></label></div><p class="s" style="margin-top:8px">Alles freiwillig. Zeit und Platz kannst du auch später nachtragen.</p></div>` : '') + TG.map(([g, l]) => `<div class="sv"><h2>${g}</h2>${l.map(id => { const q = tq(id), o = q[2] === 5 ? [1, 2, 3, 4, 5].map(x => [x, x]) : q[2].map((x, i) => [i, x]); return `<div class="rq"><div><b>${q[1]}</b>${q[2] === 5 ? '<small>1 schlecht, 5 super</small>' : ''}</div><div class="rb n${o.length}">${o.map(([v, x]) => `<button type="button" data-rq="${id}" data-v="${v}" class="${r[id] === v ? 'on' : ''}" aria-pressed="${r[id] === v}" aria-label="${q[1]}: ${x}">${x}</button>`).join('')}</div></div>`; }).join('')}</div>`).join('') +
    `<div class="sv"><div class="g">${ra ? '' : `<label>Zeit, freiwillig<input class="f" data-tc="time" inputmode="text" maxlength="10" placeholder="2:34,5" value="${esc(c.time || '')}"></label>`}<label class="full">Notiz<input class="f" data-tc="note" maxlength="120" value="${esc(c.note || '')}"></label></div></div>` +
    (ra ? big('next', `${LN} speichern`) + `<div class="row"><button type="button" data-t="fin">Speichern und Rennen beenden</button><button type="button" data-t="toride">Zurück</button></div>` : n < t.laps ? big('next', `Weiter zu Lap ${n + 1}`) : big('fin', 'Test auswerten')) + (ra ? '' : `<div class="row">${n < t.laps ? '' : '<button type="button" data-t="one">Noch eine Lap</button>'}<button type="button" data-t="toride">Zurück</button>${n < t.laps ? end : ''}</div>`);
}
// Vorschlag aus der Bewertung der letzten Lap, gleiche Regeln wie unter „Heute“
function hint(b, t) {
  const l = t.runs[t.runs.length - 1], r = l.rate, sym = [], w = (id, f, h) => { if (r[id] & 1) sym.push(f); if (r[id] & 2) sym.push(h); };
  w('ws', 'f_tief', 'r_sack'); w('tf', 'f_tief', 'r_sack'); w('un', 'f_hart', 'r_hart'); if (r.xf === 0) sym.push('f_pack'); if (r.xf === 2) sym.push('f_nerv'); if (r.xr === 0) sym.push('r_pack'); if (r.xr === 2) sym.push('r_kick');
  const c = { ...b.cond, sf: null, sr: null, df: r.df || 0, dr: r.dr || 0, bal: 0, sym: [...new Set(sym)] }, k = E.recommend(b, c, full(l.s, C.P, C.B), b.cond), q = PL().filter(p => k.reasons[p.id]).sort((a, z) => k.reasons[z.id].length - k.reasons[a.id].length || (z.click ? 1 : 0) - (a.click ? 1 : 0)).slice(0, 3);
  return q.length ? `<div class="sv"><h2>Passt zu deiner Bewertung</h2>${q.map(p => `<div class="tst hq"><div><b>${long(p)} ${val(p, l.s[p.id])} → ${val(p, k.s[p.id])}</b><p class="s">${esc([...new Set(k.reasons[p.id])].join(', '))}</p></div><button type="button" data-t="hn" data-k="${p.id}" data-n="${k.s[p.id]}">Nehmen</button></div>`).join('')}<p class="s">Das sind Faustregeln. Nimm am besten nur eine.</p></div>` : '';
}

// Auswerten
const best = t => { const l = t.runs.map((r, i) => ({ n: i + 1, f: feel(r.rate), g: r.rate.ge || 0 })).filter(x => x.f != null); return l.length > 1 ? l.sort((a, b) => b.f - a.f || b.g - a.g)[0] : null; };
function resView(b, t) {
  if (!t) return listView(b); const ra = t.race, ft = fits(b, t), [AP, AB] = unitP(b, t), P = AP.filter(p => !p.opts), R = t.runs, f = R.map(r => feel(r.rate)), T = R.map(r => secs(r.time)), w = best(t), mt = Math.min(...T.filter(x => x != null)), S0 = R.map(r => full(r.s, AP, AB));
  const row = (h, c, k = '') => `<tr class="${k}"><th scope="row">${h}</th>${c.map(x => `<td class="${x && x.b ? 'bst' : ''} ${x && x.c ? 'chg' : ''}">${x == null || x.v == null ? '–' : x.v}</td>`).join('')}</tr>`, head = g => `<tr class="gh"><th scope="rowgroup" colspan="${R.length + 1}"><span>${g}</span></th></tr>`;
  const ch = ra ? AP.filter(p => !p.opts || S0.some(s => s[p.id])) : ft ? P.filter(p => S0.some(s => diff([p], S0[0], s).length)) : [], XU = ra && AP.length && E.units(ft ? b : { ...b, adj: {}, fn: t.fn, rn: t.rn, fork: t.fork, shock: t.shock }), Z = ra ? R.map((r, i) => [r, i]).filter(([r]) => r.kind !== 'tr' && erg(r)).reverse() : [];
  return `<div class="head"><h1>${esc(t.name)}</h1><button type="button" data-t="list">${ra ? 'Alle Rennen' : 'Alle Tests'}</button></div><p class="s">${esc([t.track, new Date(t.t0).toLocaleDateString('de-DE'), nRun(t) + (!ra && R.length < t.laps ? ` von ${t.laps} geplanten` : '')].filter(Boolean).join(', '))}${XU ? `<br>${esc(XU.f.n)}, ${esc(XU.r.n)}` : ''}</p>` +
    (Z.length ? `<div class="sv win">${ICON('flag')}<div>${Z.map(([r, i], j) => j ? `<p class="s">${rl(t, i)}: ${erg(r)}</p>` : `<h2>${rl(t, i)}: ${erg(r)}</h2>`).join('')}</div></div>` : '') +
    (w && !ra ? `<div class="sv win">${ICON('flag')}<div><h2>Lap ${w.n} fühlte sich am besten an</h2><p class="s">Gefühl ${w.f} von 100.${Number.isFinite(mt) ? ` Die schnellste war Lap ${T.indexOf(mt) + 1} mit ${esc(R[T.indexOf(mt)].time)}.` : ''}</p></div></div>` : '') +
    `<div class="tw" tabindex="0" role="region" aria-label="${ra ? 'Läufe' : 'Laps'} im Vergleich"><table><thead><tr><th></th>${R.map((r, i) => `<th scope="col" class="${w && w.n === i + 1 ? 'bst' : ''}">${rl(t, i)}</th>`).join('')}</tr></thead><tbody>${ra && R.some(r => r.place) ? row('Platz', R.map(r => ({ v: r.place ? esc(r.place) : null }))) : ''}${row('Gefühl, bis 100', f.map(x => ({ v: x, b: w && x === w.f })))}${T.some(x => x != null) ? row('Zeit', T.map((x, i) => ({ v: x == null ? null : esc(R[i].time), b: x === mt }))) : ''}${ch.length ? head(ra ? 'Setup' : 'Geändert') + ch.map(p => row(long(p), S0.map((s, i) => ({ v: val(p, s[p.id]), c: i && diff([p], S0[i - 1], s).length })))).join('') : ''}${f.some(x => x != null) ? head('Bewertung') : ''}${TQ.filter(q => R.some(r => r.rate[q[0]] != null)).map(q => { const a = R.map(r => r.rate[q[0]]), m = Math.max(...a.filter(x => x != null).map(x => pts(q, x))), all = a.every(x => x == null || pts(q, x) === m); return row(q[1], a.map(x => x == null ? null : ({ v: q[2] === 5 ? x : q[2][x], b: !all && pts(q, x) === m }))); }).join('')}</tbody></table></div>` +
    (R.some(r => r.note) ? `<div class="sv">${R.map((r, i) => r.note ? `<p><b>${rl(t, i)}:</b> ${esc(r.note)}</p>` : '').join('')}</div>` : '') +
    (ra ? runEd(t) : '') + `<div class="sv"><h2>Setup übernehmen</h2><p class="s">${ft ? `Das Setup ${ra ? 'des Laufs' : 'der Lap'} wird eingestellt und im Verlauf eingetragen.` : `Geht nur mit der Gabel und dem Dämpfer, mit denen du ${ra ? 'gefahren bist' : 'getestet hast'}.`}</p><div class="row">${R.map((r, i) => `<button type="button" data-t="tk" data-n="${i}" class="${w && w.n === i + 1 ? 'pri' : ''}" ${ft && !live(b) ? '' : 'disabled'}>${rl(t, i)}</button>`).join('')}</div></div><p class="s" style="margin:10px 0">Das Gefühl ist der Mittelwert aus allen Punkten, die du bewertet hast. Alle zählen gleich viel.</p><div class="row">${ra ? ft && !live(b) ? `<button type="button" data-t="mo" data-id="${esc(t.id)}">Weiteren Lauf eintragen</button>` : '' : `<button type="button" data-t="ag" data-id="${esc(t.id)}">Test nochmal vorbereiten</button>`}${two('dt" data-id="' + esc(t.id), ra ? 'Rennen löschen' : 'Test löschen', 'Wirklich löschen?')}</div>`;
}

// Ablauf
function startTest(p) {
  const b = bike(), x = p.base && b.saves.find(y => y.id === p.base && fits(b, y)), s0 = { ...C.s }, s = x ? full(x.s, C.P, C.B) : { ...C.s }; if (x) for (const q of C.P) if (q.opts) s[q.id] = C.s[q.id];
  const t = { id: uid(), name: p.name, track: p.track, laps: tv.n?.[p.id] || p.laps, steps: copyOf(p.steps), ref: p.ref, ...unitOf(b), t0: Date.now(), base: pick(s), runs: [], cur: { ph: 'set', from: pick(s0), rate: {} } };
  mark(); b.ov = { ...pick(s) }; plus(b, 'tests', t); tsave(t);
}
const kNext = k => k === 'tr' ? 'tr' : 'fi';
function startRace(p) {
  const b = bike(), t = { id: uid(), race: 1, name: p.name.trim() || 'Rennen', track: p.track.trim(), laps: 99, steps: [], ref: 'last', ...unitOf(b), t0: Date.now(), base: pick(C.s), runs: [], cur: { ph: 'set', kind: 'tr', from: pick(C.s), rate: {} } };
  mark(); b.ov = pick(C.s); plus(b, 'tests', t); tsave(t);
}
const pick = s => Object.fromEntries(C.P.map(p => [p.id, s[p.id]]));
function tsave(t) { t.upd = Date.now(); touch(); light(); }
function runOf(t) { const c = t.cur; return { t: Date.now(), s: pick(C.s), rate: { ...c.rate }, time: (c.time || '').trim(), note: (c.note || '').trim(), ...(t.race && { kind: c.kind, place: (c.place || '').trim() }) }; }
function nextLap(t) {
  const b = bike(), i = t.runs.length - 1, st = t.steps[i], l = full(t.runs[i].s, C.P, C.B), p = st?.k && PL().find(x => x.id === st.k), s = p && t.ref !== 'last' ? full(t.base, C.P, C.B) : { ...l };
  if (p) { s[p.id] = +Math.min(p.max, Math.max(p.min, p.psi ? (Math.round(s[p.id] * PSI) + st.d) / PSI : s[p.id] + st.d * p.st)).toFixed(2); }
  for (const q of C.P) if (q.opts) s[q.id] = l[q.id]; b.ov = pick(s); t.cur = { ph: 'set', k: p ? p.id : '', from: pick(l), rate: {}, ...(t.race && { kind: kNext(t.runs[i].kind) }) };
}
function endTest(t) { const b = bike(); if (t.cur.ph === 'rate' && (t.race || feel(t.cur.rate) != null)) t.runs.push(runOf(t)); const l = t.runs[t.runs.length - 1]; if (t.cur.ph !== 'rate' || !l) b.ov = { ...(l ? l.s : t.base) }; if (!t.runs.length) { b.tests = b.tests.filter(x => x !== t); tv = { v: 'list', b: b.id }; touch(); light(); msg(t.race ? 'Rennen beendet, ohne Lauf' : 'Test beendet, ohne Lap'); return; } t.end = Date.now(); delete t.cur; tv = { v: 'res', id: t.id, b: b.id }; tsave(t); }
$('v-tst').addEventListener('click', ev => {
  const e = ev.target.closest('button'); if (!e) { if (arm) { arm = ''; testView(); } return; } const d = e.dataset, b = bike(), t = live(b), a = d.t; let up = 1;
  if (d.rq) { const v = +d.v; t.cur.rate[d.rq] === v ? delete t.cur.rate[d.rq] : t.cur.rate[d.rq] = v; for (const x of e.parentNode.children) { const on = t.cur.rate[d.rq] === +x.dataset.v; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); } t.upd = Date.now(); touch(); try { navigator.vibrate?.(8); } catch (x) {} return; }
  if (!a) return; const key = a + (d.id ? '" data-id="' + d.id : ''); if (d.arm && arm !== key) { arm = key; testView(); $('v-tst').querySelector(`[data-t="${a}"]${d.id ? `[data-id="${d.id}"]` : ''}[data-arm]`)?.focus({ preventScroll: true }); return; } arm = '';
  const P = b.plans.find(x => x.id === d.id);
  if (a === 'new') tv = { v: 'edit', b: b.id, p: { id: uid(), neu: 1, name: '', track: '', base: '', ref: 'base', laps: 4, steps: [] } };
  else if (a === 'ed') tv = { v: 'edit', b: b.id, p: copyOf(P) };
  else if (a === 'ag') { const o = b.tests.find(x => x.id === d.id); tv = { v: 'edit', b: b.id, p: { id: uid(), neu: 1, name: o.name, track: o.track, base: '', ref: o.ref, laps: o.laps, steps: copyOf(o.steps) } }; }
  else if (a === 'tm') { S.ui.tm = d.n; local(); up = 0; }
  else if (a === 'rx') { tv.re = 0; msg('Gespeichert'); }
  else if (a === 'rn') tv = { v: 'race', b: b.id, p: { name: '', track: '' } };
  else if (a === 'rs') startRace(tv.p);
  else if (a === 'kd') { t.cur.kind = d.n; tsave(t); up = 0; }
  else if (a === 'mo') { const o = b.tests.find(x => x.id === d.id), l = o.runs[o.runs.length - 1]; mark(); delete o.end; o.cur = { ph: 'set', kind: kNext(l.kind), from: l.s, rate: {} }; tv = { v: 'list', b: b.id }; tsave(o); }
  else if (a === 'list') tv = { v: 'list', b: b.id };
  else if (a === 'res') { if (S.ui.tab !== 'tst') return; tv = { v: 'res', id: d.id, b: b.id }; }
  else if (a === 'ln') { tv.n = { ...tv.n, [d.id]: (tv.n?.[d.id] || P.laps) + +d.n }; up = 0; }
  else if (a === 'pn') { tv.p.laps += +d.n; up = 0; }
  else if (a === 'sp') { const p = tv.p; p.name = p.name.trim() || 'Test ' + (b.plans.length + 1); p.track = p.track.trim(); p.steps = p.steps.slice(0, p.laps - 1).map(x => x && x.k ? x : {}); for (let i = 0; i < p.steps.length; i++) p.steps[i] = p.steps[i] || {}; delete p.neu; mark(); plus(b, 'plans', p); tv = { v: 'list', b: b.id }; touch(); msg('Test gespeichert'); }
  else if (a === 'dp') { mark(); b.plans = b.plans.filter(x => x.id !== d.id); touch(); }
  else if (a === 'dt') { mark(); b.tests = b.tests.filter(x => x.id !== d.id); tv = { v: 'list', b: b.id }; touch(); }
  else if (a === 'go') startTest(P);
  else if (a === 'bp') { t.cur.more = 1; bump(d.k, +d.n); up = 0; t.upd = Date.now(); touch(); light(); }
  else if (a === 'hn') { b.ov[d.k] = +d.n; t.cur.more = 1; tsave(t); up = 0; }
  else if (a === 'ride') { t.cur.ph = 'ride'; tsave(t); } else if (a === 'rate' || a === 'toride' || a === 'back') { t.cur.ph = { rate: 'rate', toride: 'ride', back: 'set' }[a]; tsave(t); }
  else if (a === 'next') { t.runs.push(runOf(t)); nextLap(t); tsave(t); } else if (a === 'one') { t.laps++; t.runs.push(runOf(t)); nextLap(t); tsave(t); }
  else if (a === 're') { const r = t.runs.pop(), q = t.runs[t.runs.length - 1]; b.ov = { ...r.s }; t.cur = { ph: 'rate', from: q ? q.s : t.base, rate: r.rate, time: r.time, note: r.note, ...(t.race && { kind: r.kind, place: r.place }), k: t.steps[t.runs.length - 1]?.k || '' }; tsave(t); }
  else if (a === 'fin' || a === 'end') endTest(t);
  else if (a === 'tk') { const o = b.tests.find(x => x.id === tv.id), r = o.runs[+d.n]; mark(); b.ov = { ...r.s }; calc(); book(`${o.name}, ${rl(o, +d.n)}`); msg(`${rl(o, +d.n)} ist jetzt dein Setup`); }
  testView(); if (up) { const y = $('tabs').parentNode.getBoundingClientRect().top; scrollTo({ top: Math.max(0, scrollY + y) }); } else if (d.n && a !== 'tk') $('v-tst').querySelector(`[data-t="${a}"][data-n="${d.n}"]${d.k ? `[data-k="${d.k}"]` : d.id ? `[data-id="${d.id}"]` : ''}`)?.focus({ preventScroll: true });
});
$('v-tst').addEventListener('input', ev => { const d = ev.target.dataset, v = ev.target.value, p = tv.p; if (d.re) { const t = bike().tests.find(x => x.id === d.id); t.runs[+d.re][d.f] = v.trim(); t.upd = Date.now(); tv.re = 1; touch(); } else if (d.tc) { const t = live(bike()); t.cur[d.tc] = v; t.upd = Date.now(); touch(); } else if (d.tp) p[d.tp] = v; });
$('v-tst').addEventListener('change', ev => { const d = ev.target.dataset, v = ev.target.value, p = tv.p; if (d.re && d.f === 'kind') { testView(); $('v-tst').querySelector(`[data-re="${d.re}"][data-f=kind]`).focus({ preventScroll: true }); } else if (d.tk) { p.steps[+d.tk] = v ? { k: v, d: p.steps[+d.tk]?.d || 1 } : {}; testView(); $('v-tst').querySelector(`[data-tk="${d.tk}"]`).focus({ preventScroll: true }); } else if (d.td) p.steps[+d.td].d = +v; });
$('saves').addEventListener('click', ev => { const d = ev.target.closest('[data-t=res]')?.dataset; if (!d) return; tv = { v: 'res', id: d.id, b: bike().id }; show('tst'); });
for (const b of S.bikes) if (!b.sample && auto(b, b.upd)) { if (!S.dirty.includes(b.id)) S.dirty.push(b.id); local(); } // noch nicht Eingetragenes aus älteren Fassungen
if (live(bike())) S.ui.tab = 'tst';
all_();
}
