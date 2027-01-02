'use strict';
// Mise à jour en plein chargement : si un script manque, on recharge une fois.
if (typeof coffre === 'undefined') { if (!sessionStorage.getItem('relance')) { sessionStorage.setItem('relance', '1'); location.reload(); } } else sessionStorage.removeItem('relance');
{
// ---------- Réglages : fournis par le fichier de données, jamais par le code ----------
let CFG = {}, BANKS = [], SHORT = {}, BANK_COLORS = {}, FIN = '', AN = 0, PERIODS = {};
const PALETTE = ['#7c8cff', '#4fd1a5', '#f5b544', '#38bdf8', '#f472b6', '#a78bfa'];
const COLORS = {
  'Logement & énergie': '#4fd1a5', 'Crédits': '#ff6b6b', 'Voyages (train, Airbnb…)': '#7c8cff', 'Restaurants & bars': '#f5b544',
  'Courses': '#38bdf8', 'Shopping & achats': '#f472b6', 'Sorties & loisirs': '#a78bfa', 'Virements à des proches': '#c4a484',
  'Transports du quotidien': '#22d3ee', 'Abonnements numériques': '#818cf8', 'Téléphonie & internet': '#60a5fa', 'Sport': '#86efac',
  'Santé & soins': '#fb7185', 'Tabac & vape': '#bfa37a', 'Assurances': '#c084fc', 'Autres / à identifier': '#9ca3af',
  'Impôts': '#d6a36b', "Retraits d'espèces": '#94a3b8', 'Frais bancaires': '#fb923c', 'Dons': '#f9a8d4', "Jeux d'argent": '#fbbf24'
};
const SPEND_CATS = Object.keys(COLORS);
// Logos et couleurs de marque. `graphe` : teinte lisible sur fond noir pour les barres et les points.
const MARQUES = [
  {nom: /trade republic/i, graphe: '#f3f4f7', fond: '#ffffff', box: '-70 -70 652 652', traits: [['M168.7 71.3L0 126v156.7L168.7 228c13.3-4 27.3-4 40.7.7l62 21.3c13.3 4.7 27.3 4.7 40.7.7L511.3 196V39.3L312 94c-13.3 4-27.3 4-40.7-.7l-62-21.3c-12.6-4-27.3-4.7-40.6-.7m0 190L0 316v156.7L168.7 418c13.3-4 27.3-4 40.7.7l62 21.3c13.3 4.7 27.3 4.7 40.7.7L512 386V229.3L312.7 284c-13.3 4-27.3 4-40.7-.7L210 262c-13.3-4-28-4.7-41.3-.7', '#000000']]},
  {nom: /soci[ée]t[ée] g[ée]n[ée]rale/i, graphe: '#e60028', fond: '#000000', box: '0 0 40 40', traits: [['M0 0H40V20H0Z', '#e60028'], ['M9 18.5H31V21.5H9Z', '#ffffff']]},
  {nom: /banque populaire/i, graphe: '#43b8eb', fond: 'linear-gradient(135deg,#43b8eb,#192a6b 75%)', box: '0 0 40 40', traits: [['M11 12.5h3v5h5v3h-5v5h-3v-5H6v-3h5ZM22.3 13l2.1-2 4.1 4.3 4.1-4.3 2.1 2-4.1 4.5 4.1 4.5-2.1 2-4.1-4.3-4.1 4.3-2.1-2 4.1-4.5Z', '#ffffff']]},
  {nom: /revolut/i, graphe: '#0075eb', fond: '#ffffff', box: '-8 -8 40 40', traits: [['M20.9133 6.9566C20.9133 3.1208 17.7898 0 13.9503 0H2.424v3.8605h10.9782c1.7376 0 3.177 1.3651 3.2087 3.043.016.84-.2994 1.633-.8878 2.2324-.5886.5998-1.375.9303-2.2144.9303H9.2322a.2756.2756 0 0 0-.2755.2752v3.431c0 .0585.018.1142.052.1612L16.2646 24h5.3114l-7.2727-10.094c3.6625-.1838 6.61-3.2612 6.61-6.9494zM6.8943 5.9229H2.424V24h4.4704z', '#000000']]}
];
const marque = b => MARQUES.find(m => m.nom.test(b));


const $ = id => document.getElementById(id);
const NS = 'http://www.w3.org/2000/svg';
const eur0 = new Intl.NumberFormat('fr-FR', {style: 'currency', currency: 'EUR', maximumFractionDigits: 0});
const eur2 = new Intl.NumberFormat('fr-FR', {style: 'currency', currency: 'EUR', minimumFractionDigits: 2, maximumFractionDigits: 2});
const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const MOIS_LONG = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const r2 = v => Math.round(v * 100) / 100;
const pct = (v, t) => (Math.round(v / (t || 1) * 1000) / 10).toString().replace('.', ',') + ' %';
const el = (tag, props = {}, ...kids) => { const e = document.createElement(tag); for (const k in props) { if (k === 'class') e.className = props[k]; else if (k === 'style') e.style.cssText = props[k]; else if (k.startsWith('on')) e.addEventListener(k.slice(2), props[k]); else e.setAttribute(k, props[k]); } for (const c of kids) if (c != null) e.append(c); return e; };
const svgEl = (tag, attrs = {}) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
const nombre = t => { const n = t.replace(/[\s\u202f\u00a0€]/g, '').replace(',', '.'); return /^\d+(\.\d*)?$/.test(n) ? parseFloat(n) : NaN; };
const isoJour = (t = new Date()) => t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
const dateLongue = d => (+d.slice(8) === 1 ? '1er' : +d.slice(8)) + ' ' + MOIS[+d.slice(5, 7) - 1] + ' ' + d.slice(0, 4);
const initials = s => s.replace(/[^A-Za-zÀ-ÿ0-9 ]/g, ' ').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase() || '•';
const dateFr = d => { const [y, m, j] = d.split('-'); return +j + ' ' + MOIS[+m - 1]; };

let RAW = [];
let overrides = {};
let state = {view: 'objectif', bank: '', period: 'annee', search: '', opFilter: 'depenses', ccSplit: 50, ccLoyer: false, calDay: 0};

// Prélèvement arrêté par l'utilisateur : plus prévu ni récurrent, mais les vrais paiements restent dans l'historique.
// Un vrai paiement daté d'après l'arrêt le fait réapparaître.
const cleRec = r => r.bank + ' · ' + r.label;
const estArrete = cle => { const d = CFG.arretes?.[cle]; return !!d && !RAW.some(r => !r.prevu && r.kind === 'Dépense' && r.date > d && cleRec(r) === cle); };
const tx = () => RAW.filter(r => !(r.prevu && estArrete(cleRec(r)))).map(r => { const o = overrides[r.key]; if (!o) return r; return o === '__interne' ? {...r, kind: 'Interne', cat: 'Virements entre mes comptes', rec: ''} : {...r, kind: 'Dépense', cat: o.cat || o, rec: o.unique ? '' : r.rec}; });

// ---------- Calculs ----------
function recurrents(rows) {
  const g = new Map();
  for (const r of rows.filter(r => r.kind === 'Dépense' && r.rec)) { const k = cleRec(r); (g.get(k) || g.set(k, []).get(k)).push(r); }
  const out = [];
  for (const [cle, list] of g) {
    if (estArrete(cle)) continue;
    const f = list[0]; let keep = list;
    // Dernière échéance de chaque prélèvement : 26 jours glissants, pour garder deux contrats au même nom.
    if (f.rec !== 'Abonnement annuel') { const jours = d => Date.parse(d) / 864e5, fin = Math.max(...list.map(r => jours(r.date))); keep = list.filter(r => fin - jours(r.date) < 26);
      // Un second contrat au même nom (box et mobile) reste compté quand son prélèvement manque : on le reconnaît à un autre montant payé le même mois.
      const proche = (a, b) => Math.abs(a.amount - b.amount) <= 0.2 * Math.max(Math.abs(a.amount), Math.abs(b.amount));
      for (const p of [...list].sort((a, b) => a.date < b.date ? 1 : -1)) if (!keep.some(k => proche(k, p)) && list.some(q => Math.abs(jours(q.date) - jours(p.date)) < 26 && !proche(p, q) && keep.some(k => proche(k, q)))) keep.push(p);
    }
    for (const r of keep) {
      let montant = r2(-r.amount);
      if (keep.length === 1 && CFG.tarifs[cle] != null) montant = CFG.tarifs[cle];
      out.push({cle, label: r.label, bank: r.bank, cat: r.cat, type: r.rec, jour: +r.date.slice(8), montant, annuel: r.rec === 'Abonnement annuel', moisAn: +r.date.slice(5, 7)});
    }
  }
  // Rang par montant : distingue deux contrats au même nom, par exemple box et mobile.
  const rang = new Map(); for (const r of [...out].sort((a, b) => b.montant - a.montant)) { const n = (rang.get(r.cle) || 0) + 1; rang.set(r.cle, n); r.rang = n; }
  for (const r of out) { const n = rang.get(r.cle); r.id = r.cle + '#' + r.rang + (n > 1 ? '/' + n : ''); r.nom = n > 1 && r.label === CFG.commun.box ? (r.rang === 1 ? 'Box ' + r.label : r.label + ' (forfait mobile)') : r.label; }
  return out.sort((a, b) => a.jour - b.jour || b.montant - a.montant);
}
// Dépenses de l'appartement partagé : choix par défaut, modifiable dans l'app et gardé dans le coffre.
const ASSURANCE_LOGEMENT = /acheel|luko|lemonade|leocare|friday|lovys|habitation|logement/i;
const estCommun = r => !r.annuel && (CFG.partage?.[r.id] ?? (r.type === 'Loyer' || (r.label === CFG.commun.box && r.rang === 1) || r.label === CFG.commun.energie || (r.type === 'Assurance' && ASSURANCE_LOGEMENT.test(r.label))));
function anneeType(rows, rec) {
  const m = new Map(); const get = c => m.get(c) || (m.set(c, {cat: c, fixe: 0, variable: 0}), m.get(c));
  for (const r of rec) get(r.cat).fixe += r.annuel ? r.montant / 12 : r.montant;
  for (const r of rows.filter(r => r.kind === 'Dépense' && !r.rec)) {
    if (r.bank === CFG.banquePrincipale) { if (r.month >= CFG.variablesDepuis) get(r.cat).variable += -r.amount / CFG.variablesMois; }
    else get(r.cat).variable += -r.amount / 12;
  }
  return [...m.values()].map(o => ({...o, mensuel: o.fixe + o.variable})).filter(o => o.mensuel > 0.5).sort((a, b) => b.mensuel - a.mensuel);
}
const decale = (mois, n) => { const t = new Date(+mois.slice(0, 4), +mois.slice(5, 7) - 1 + n, 1); return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0'); };
const cles = ops => { const vus = new Map(); return ops.map(({key, ...r}) => { const base = [r.bank, r.date, r.label, r.amount].join('|'); const n = (vus.get(base) || 0) + 1; vus.set(base, n); return {...r, key: base + '|' + n}; }); };
// Fusion : une opération déjà connue n'est jamais ajoutée deux fois.
let COUVERTURE = [];
function fusionner(nouveau) {
  // Sur une période couverte par un vrai relevé, plus rien n'est « prévu ».
  const couverture = [...new Map([...COUVERTURE, ...(Array.isArray(nouveau.couverture) ? nouveau.couverture : [])].filter(c => c && c.bank && c.du && c.au).map(c => [[c.bank, c.du, c.au].join('|'), c])).values()];
  const perime = r => r.prevu && couverture.some(c => c.bank === r.bank && r.date >= c.du && r.date <= c.au);
  const avant = new Set(RAW.map(r => r.key)), m = new Map(RAW.map(r => [r.key, r]));
  for (const r of cles(nouveau.operations)) { const v = m.get(r.key); m.set(r.key, v && v.remplace ? {...r, remplace: v.remplace} : v && !v.prevu && r.prevu ? v : r); }
  // Un prélèvement constaté remplace une seule ligne prévue : même banque, mois et libellé, montant le plus proche.
  const deja = new Set([...m.values()].map(r => r.remplace).filter(Boolean));
  for (const [k, r] of m) if (r.prevu && deja.has(k)) m.delete(k);
  const poste = r => [r.bank, r.month, r.label].join('|'), prevus = [...m.values()].filter(r => r.prevu), paires = [];
  for (const r of m.values()) if (!r.prevu && !r.remplace) for (const q of prevus) if (poste(q) === poste(r)) paires.push([Math.abs(q.amount - r.amount), r.key, q.key]);
  const pris = new Set();
  for (const [, reel, prevu] of paires.sort((a, b) => a[0] - b[0])) {
    if (pris.has(reel) || pris.has(prevu)) continue;
    pris.add(reel); pris.add(prevu); m.set(reel, {...m.get(reel), remplace: prevu}); m.delete(prevu);
    if (overrides[prevu] && !overrides[reel]) overrides[reel] = overrides[prevu];
  }
  for (const [k, r] of m) if (perime(r)) m.delete(k);
  const operations = [...m.values()].sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0), ajout = operations.filter(r => !avant.has(r.key)).length;
  const ancien = new Map(RAW.map(r => [r.key, r])), corrige = operations.filter(r => { const a = ancien.get(r.key); return a && (a.kind !== r.kind || a.cat !== r.cat || a.rec !== r.rec); }).length;
  return {ajout, corrige, pack: {format: 'cap-donnees', version: 1, reglages: {...CFG, ...nouveau.reglages}, couverture, operations: operations.map(({key, ...r}, i) => ({...r, id: i + 1}))}};
}
function preparer(pack) {
  CFG = Object.assign({tarifs: {}, banques: [], notes: {}, regles: [], aVerifier: [], commun: {}, variablesMois: 12, variablesDepuis: '', revenuLibelle: ''}, pack.reglages);
  RAW = cles(pack.operations); COUVERTURE = pack.couverture || [];
  const noms = CFG.banques.map(b => b.nom); for (const r of RAW) if (!noms.includes(r.bank)) { noms.push(r.bank); CFG.banques.push({nom: r.bank}); }
  BANKS = noms; SHORT = {}; BANK_COLORS = {};
  CFG.banques.forEach((b, i) => { SHORT[b.nom] = b.court || b.nom; BANK_COLORS[b.nom] = marque(b.nom)?.graphe || (/^#[0-9a-f]{6}$/i.test(b.couleur || '') ? b.couleur : PALETTE[i % PALETTE.length]); });
  const finP = RAW.reduce((m, r) => r.bank === CFG.banquePrincipale && r.date > m ? r.date : m, '');
  if (CFG.variablesDepuis && finP) { const [y, m, j] = finP.split('-').map(Number), [y0, m0] = CFG.variablesDepuis.split('-').map(Number); CFG.variablesMois = Math.max(1, Math.round(((y - y0) * 12 + m - m0 + j / new Date(y, m, 0).getDate()) * 10) / 10); }
  FIN = RAW.reduce((m, r) => r.date > m ? r.date : m, ''); AN = +FIN.slice(0, 4);
  const m = FIN.slice(0, 7);
  PERIODS = {annee: ['Année', AN + '-01', m, null], s6: ['6 mois', decale(m, -5), m, [decale(m, -11), decale(m, -6)]], s3: ['3 mois', decale(m, -2), m, [decale(m, -5), decale(m, -3)]], m1: ['Mois', m, m, [decale(m, -1), decale(m, -1)]]};
  if (!PERIODS[state.period]) state.period = 'annee';
  if (state.bank && !BANKS.includes(state.bank)) state.bank = '';
}

// ---------- Graphiques ----------
function areaChart(box, pts, color, label) {
  box.replaceChildren();
  const W = box.clientWidth || 360, H = 170, padB = 22, padT = 10;
  const svg = svgEl('svg', {viewBox: `0 0 ${W} ${H}`, height: H, role: 'img', 'aria-label': label});
  const tip = el('div', {class: 'tip'});
  box.append(svg, tip);
  if (pts.length < 2) return;
  const max = Math.max(...pts.map(p => p.v), 1);
  const x = i => i / (pts.length - 1) * W, y = v => padT + (1 - v / max) * (H - padB - padT);
  const id = 'g' + Math.random().toString(36).slice(2, 8);
  const defs = svgEl('defs'); const lg = svgEl('linearGradient', {id, x1: 0, y1: 0, x2: 0, y2: 1});
  lg.append(svgEl('stop', {offset: '0%', 'stop-color': color, 'stop-opacity': .35}), svgEl('stop', {offset: '100%', 'stop-color': color, 'stop-opacity': 0}));
  defs.append(lg); svg.append(defs);
  for (const f of [.5, 1]) svg.append(svgEl('line', {x1: 0, x2: W, y1: y(max * f), y2: y(max * f), stroke: '#262a33', 'stroke-dasharray': '3 4'}));
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p.v).toFixed(1)}`).join('');
  svg.append(svgEl('path', {d: line + `L${W} ${H - padB}L0 ${H - padB}Z`, fill: `url(#${id})`}));
  svg.append(svgEl('path', {d: line, fill: 'none', stroke: color, 'stroke-width': 2.2, 'stroke-linejoin': 'round'}));
  const idx = [0, Math.floor((pts.length - 1) / 2), pts.length - 1];
  idx.forEach((i, k) => { const t = svgEl('text', {x: x(i), y: H - 4, 'text-anchor': k === 0 ? 'start' : k === 2 ? 'end' : 'middle'}); t.textContent = dateFr(pts[i].d); svg.append(t); });
  const cur = svgEl('line', {y1: padT, y2: H - padB, stroke: '#5b616c', opacity: 0}); const dot = svgEl('circle', {r: 4.5, fill: color, stroke: '#0a0b0f', 'stroke-width': 2, opacity: 0});
  svg.append(cur, dot);
  const show = ev => {
    const rect = svg.getBoundingClientRect(); const px = (ev.clientX - rect.left) / rect.width * W;
    const i = Math.max(0, Math.min(pts.length - 1, Math.round(px / W * (pts.length - 1))));
    cur.setAttribute('x1', x(i)); cur.setAttribute('x2', x(i)); cur.setAttribute('opacity', 1);
    dot.setAttribute('cx', x(i)); dot.setAttribute('cy', y(pts[i].v)); dot.setAttribute('opacity', 1);
    tip.replaceChildren(el('b', {}, eur0.format(pts[i].v)), 'cumulé au ' + dateFr(pts[i].d));
    tip.style.opacity = 1; const tw = tip.offsetWidth; tip.style.left = Math.min(Math.max(0, x(i) / W * rect.width - tw / 2), rect.width - tw) + 'px';
  };
  const hide = () => { tip.style.opacity = 0; cur.setAttribute('opacity', 0); dot.setAttribute('opacity', 0); };
  svg.addEventListener('pointermove', show); svg.addEventListener('pointerdown', show); svg.addEventListener('pointerleave', hide);
}
function barsChart(box, months, keys, colors) {
  box.replaceChildren();
  const W = box.clientWidth || 360, H = 180, padB = 20;
  const svg = svgEl('svg', {viewBox: `0 0 ${W} ${H}`, height: H, role: 'img', 'aria-label': 'Dépenses mensuelles par banque'});
  const tip = el('div', {class: 'tip'}); box.append(svg, tip);
  const max = Math.max(...months.map(m => m.total), 1);
  const bw = W / months.length, inner = Math.max(6, bw * .58);
  months.forEach((m, i) => {
    let y0 = H - padB; const g = svgEl('g');
    keys.forEach(k => { const h = m[k] / max * (H - padB - 8); if (h > 0) { g.append(svgEl('rect', {x: i * bw + (bw - inner) / 2, y: y0 - h, width: inner, height: Math.max(h - 1, 0.5), rx: 3, fill: colors[k]})); y0 -= h; } });
    const t = svgEl('text', {x: i * bw + bw / 2, y: H - 4, 'text-anchor': 'middle'}); t.textContent = MOIS[i].replace('.', '').slice(0, bw < 26 ? 1 : 4); g.append(t);
    const hit = svgEl('rect', {x: i * bw, y: 0, width: bw, height: H, fill: 'transparent'});
    const show = () => { tip.replaceChildren(el('b', {}, MOIS_LONG[i] + ' : ' + eur0.format(m.total)), ...keys.filter(k => m[k] > 0).map(k => el('div', {}, SHORT[k] + ' ' + eur0.format(m[k])))); tip.style.opacity = 1; const rect = svg.getBoundingClientRect(); const tw = tip.offsetWidth; tip.style.left = Math.min(Math.max(0, (i * bw + bw / 2) / W * rect.width - tw / 2), rect.width - tw) + 'px'; };
    hit.addEventListener('pointerenter', show); hit.addEventListener('pointerdown', show); hit.addEventListener('pointerleave', () => tip.style.opacity = 0);
    g.append(hit); svg.append(g);
  });
}
function donut(svg, items, top, bottom, onPick) {
  svg.replaceChildren();
  const total = items.reduce((s, i) => s + i.value, 0) || 1, cx = 110, cy = 110, R = 104, r = 78;
  let a0 = -Math.PI / 2;
  const c = [];
  items.forEach(it => {
    const frac = it.value / total; if (frac <= 0) return;
    const a1 = a0 + Math.max(frac * 2 * Math.PI - 0.03, 0.004), large = a1 - a0 > Math.PI ? 1 : 0;
    const p = (rad, a) => [cx + rad * Math.cos(a), cy + rad * Math.sin(a)];
    const [x0, y0] = p(R, a0), [x1, y1] = p(R, a1), [x2, y2] = p(r, a1), [x3, y3] = p(r, a0);
    const path = svgEl('path', {d: `M${x0} ${y0}A${R} ${R} 0 ${large} 1 ${x1} ${y1}L${x2} ${y2}A${r} ${r} 0 ${large} 0 ${x3} ${y3}Z`, fill: it.color});
    path.addEventListener('pointerenter', () => { svg.classList.add('focus'); path.classList.add('on'); c[0].textContent = it.name.length > 16 ? it.name.slice(0, 15) + '…' : it.name; c[1].textContent = eur0.format(it.value); });
    path.addEventListener('pointerleave', () => { svg.classList.remove('focus'); path.classList.remove('on'); c[0].textContent = top; c[1].textContent = bottom; });
    if (onPick) path.addEventListener('click', () => onPick(it));
    svg.append(path); a0 += frac * 2 * Math.PI;
  });
  [[100, 13, 500, top, '#8a909c'], [128, 24, 800, bottom, '#f3f4f7']].forEach(([yy, size, w, txt, fill]) => { const t = svgEl('text', {x: cx, y: yy, 'text-anchor': 'middle', 'font-size': size, 'font-weight': w, 'font-family': 'Manrope, Inter, sans-serif', fill}); t.textContent = txt; svg.append(t); c.push(t); });
}
const mini = (box, items, total, n = 5) => box.replaceChildren(...items.slice(0, n).map(i => el('div', {}, el('i', {style: 'background:' + i.color}), el('span', {}, i.name), el('span', {}, pct(i.value, total)))));
const expanded = {};
const fold = (box, key, rows, n = 8) => {
  const open = expanded[key] || rows.length <= n + 1;
  box.replaceChildren(...(open ? rows : rows.slice(0, n)));
  if (rows.length > n + 1) box.append(el('button', {class: 'row', style: 'grid-template-columns:1fr;justify-items:center;color:var(--acc);font-weight:600;min-height:48px', onclick: () => { expanded[key] = !open; fold(box, key, rows, n); }}, open ? 'Réduire' : 'Voir les ' + rows.length + ' catégories'));
};
const groupTop = (list, n) => list.length <= n + 1 ? list : list.slice(0, n).concat([{name: 'Autres', value: list.slice(n).reduce((s, i) => s + i.value, 0), color: '#4b5160', rest: list.slice(n).map(i => i.name)}]);
const catRow = (name, color, sub, value, extra, onclick, pbar) => el('button', {class: 'row', onclick: onclick || null, style: onclick ? '' : 'cursor:default'},
  el('span', {class: 'ico', style: 'background:' + color}, initials(name)),
  el('span', {}, el('span', {class: 't'}, name), el('span', {class: 's'}, sub), pbar != null ? el('div', {class: 'pbar'}, el('i', {style: `width:${pbar}%;background:${color}`})) : null),
  el('span', {class: 'r'}, value, extra ? el('small', {}, extra) : null));

const logoBanque = b => {
  const m = marque(b); if (!m) return el('span', {class: 'ico', style: 'background:' + BANK_COLORS[b]}, initials(b));
  const svg = svgEl('svg', {viewBox: m.box, width: '100%', height: '100%', 'aria-hidden': 'true'}); svg.append(...m.traits.map(([d, fill]) => svgEl('path', {d, fill})));
  return el('span', {class: 'ico logo', style: 'background:' + m.fond}, svg);
};
const avecLogo = (ligne, b) => { ligne.firstChild.replaceWith(logoBanque(b)); return ligne; };

// ---------- Objectif d'investissement ----------
// Tout vient de CFG.objectif, saisi sur le téléphone et gardé dans le coffre. Aucun montant ici.
const rangMois = d => +d.slice(0, 4) * 12 + +d.slice(5, 7) - 1;
const nomMois = i => MOIS_LONG[i % 12];
function suiviObjectif(o, rows, auj) {
  const m0 = rangMois(o.depuis), m1 = rangMois(o.echeance) - (o.echeance.slice(8) === '01' ? 1 : 0), m = rangMois(auj);
  const auto = rows.filter(r => r.kind === 'Épargne' && r.cat === 'Investissements' && !r.prevu && r.date > o.depuis).map(r => ({date: r.date, montant: -r.amount}));
  // Une saisie manuelle s'efface dès qu'un vrai relevé du même compte couvre sa date : pas de double compte.
  const manuels = (o.versements || []).map(v => ({...v, remplace: COUVERTURE.some(c => c.bank === v.banque && v.date >= c.du && v.date <= c.au)}));
  const comptes = [...auto, ...manuels.filter(v => !v.remplace && v.date > o.depuis)];
  const cumul = test => r2(comptes.filter(v => test(v.date)).reduce((s, v) => s + v.montant, o.depart));
  const verse = cumul(() => true), debutMois = cumul(d => rangMois(d) < m), restants = Math.max(0, m1 - m + 1);
  const attendu = i => r2(o.depart + (o.cible - o.depart) * Math.min(1, Math.max(0, (i - m0 + 1) / (m1 - m0 + 1))));
  const effort = restants ? Math.ceil(Math.max(0, o.cible - debutMois) / restants - 1e-6) : 0;
  const reperes = []; for (let i = m0; i <= m1; i++) if (i % 3 === 2 || i === m1) reperes.push({i, montant: attendu(i)});
  const parMois = new Map(); for (const v of comptes) { const k = rangMois(v.date); parMois.set(k, (parMois.get(k) || 0) + v.montant); }
  return {m0, m1, m, verse, ceMois: r2(verse - debutMois), restants, effort, encore: Math.max(0, r2(Math.min(effort - (verse - debutMois), o.cible - verse))), attendu, reperes, manuels, parMois, cumul};
}
// Dernier jour connu du compte principal : avant lui, l'absence de versement est réelle ; après, on ne sait pas.
const finReleve = () => COUVERTURE.filter(c => c.bank === CFG.banquePrincipale).reduce((m, c) => c.au > m ? c.au : m, RAW.reduce((m, r) => r.bank === CFG.banquePrincipale && !r.prevu && r.date > m ? r.date : m, ''));
function statutObjectif(o, s) {
  if (s.verse >= o.cible) return ['', 'Objectif atteint', ''];
  if (!s.restants) return ['up', 'Échéance passée', 'Il manque ' + eur0.format(o.cible - s.verse) + '.'];
  const avance = r2(s.verse - s.attendu(s.m)), retard = r2(s.attendu(s.m - 1) - s.verse);
  if (avance >= 1) return ['', eur0.format(avance) + ' d\'avance', 'Le rythme prévu pour fin ' + nomMois(s.m) + ' est déjà dépassé.'];
  if (retard < 1) return ['', 'Dans le rythme', 'Rythme prévu : ' + eur0.format(s.attendu(s.m)) + ' versés à fin ' + nomMois(s.m) + '.'];
  const fin = finReleve(), veille = isoJour(new Date(Math.floor(s.m / 12), s.m % 12, 0));
  return fin < veille
    ? ['att', eur0.format(retard) + ' de retard, à confirmer', 'Ton relevé ' + SHORT[CFG.banquePrincipale] + ' s\'arrête ' + (fin ? 'au ' + dateLongue(fin) : 'avant le départ') + '. Importe la suite avant de conclure.']
    : ['up', eur0.format(retard) + ' de retard', 'Par rapport au rythme prévu à fin ' + nomMois(s.m + 11) + '. Si un variable doit encore tomber, attends-le avant de conclure.'];
}
function renderObjectif() {
  const o = CFG.objectif, edition = !o || state.objEdit;
  if (edition && $('obj-form').hidden) remplirObjectif(o);
  $('obj-form').hidden = !edition; $('obj-suivi').hidden = edition; $('obj-annuler').hidden = !o; $('obj-fin').hidden = !o;
  if (!o) return;
  $('obj-fin').textContent = 'pour le ' + dateLongue(o.echeance);
  if (edition) return;
  const s = suiviObjectif(o, tx(), isoJour()), part = Math.max(0, Math.min(100, s.verse / o.cible * 100));
  $('obj-verse').textContent = eur0.format(s.verse);
  $('obj-sub').textContent = 'versés sur ' + eur0.format(o.cible) + ' · ' + pct(s.verse, o.cible);
  $('obj-jauge').firstElementChild.style.width = part + '%'; $('obj-jauge').setAttribute('aria-label', Math.round(part) + ' % de l\'objectif');
  const [classe, titre, note] = statutObjectif(o, s);
  $('obj-statut').className = 'delta ' + classe; $('obj-statut').textContent = titre; $('obj-statut-note').textContent = note;
  // effort du mois
  $('obj-mois-titre').textContent = 'À investir en ' + nomMois(s.m);
  $('obj-encore').textContent = eur0.format(s.encore); $('obj-ce-mois').textContent = eur0.format(s.ceMois);
  $('obj-calcul').textContent = s.verse >= o.cible || !s.restants ? '' : 'Effort du mois : ' + eur0.format(s.effort) + '. C\'est ce qui restait à verser au début du mois, divisé par ' + s.restants + ' mois, sans compter sur aucun rendement.';
  // repères
  $('obj-reperes').replaceChildren(...s.reperes.map(r => {
    const ok = s.verse >= r.montant, passe = r.i < s.m, l = catRow('Fin ' + nomMois(r.i) + ' ' + Math.floor(r.i / 12), '', ok ? 'atteint' : passe ? 'date passée, il manque ' + eur0.format(r.montant - s.verse) : 'encore ' + eur0.format(r.montant - s.verse) + ' à verser', eur0.format(r.montant));
    const i = l.querySelector('.ico'); i.textContent = ok ? '✓' : passe ? '!' : 'T' + (Math.floor(r.i % 12 / 3) + 1); i.style.background = ok ? 'var(--acc2)' : passe ? 'var(--bad)' : '#8a909c'; return l;
  }));
  // valeur de marché, sans effet sur l'avancement
  const connue = o.valeur != null, ecart = connue ? r2(o.valeur - s.cumul(d => d <= o.valeurDate)) : 0;
  $('val-montant').textContent = connue ? eur0.format(o.valeur) : 'à saisir';
  $('val-ecart').textContent = connue ? (ecart > 0 ? '+' : '') + eur0.format(ecart) : '–';
  $('val-note').textContent = (connue ? 'Valeur saisie le ' + dateLongue(o.valeurDate) + '. ' : '') + 'Elle ne change ni ton avancement ni l\'effort du mois.';
  // patrimoine : placements + épargne de précaution, sans effet sur l'avancement
  const placements = connue ? r2(s.verse + ecart) : s.verse, reserve = o.precaution;
  $('pat-total').textContent = eur0.format(placements + (reserve || 0));
  $('pat-list').replaceChildren(
    catRow('Placements', '#4fd1a5', connue ? 'valeur du ' + dateLongue(o.valeurDate) + (s.verse !== s.cumul(d => d <= o.valeurDate) ? ', plus les versements depuis' : '') : 'sommes versées, faute de valeur de marché', eur0.format(placements)),
    catRow('Épargne de précaution', '#38bdf8', reserve != null ? 'saisie le ' + dateLongue(o.precautionDate) : 'pas encore saisie', reserve != null ? eur0.format(reserve) : '–'));
  // versements
  const lignes = [...s.parMois].filter(([, v]) => Math.abs(v) >= 0.005).sort((a, b) => b[0] - a[0]).map(([i, v]) => { const l = catRow(nomMois(i) + ' ' + Math.floor(i / 12), '#4fd1a5', 'achats moins ventes', eur2.format(v)); l.querySelector('.t').style.textTransform = 'capitalize'; return l; });
  const saisies = s.manuels.slice().sort((a, b) => a.date < b.date ? 1 : -1).map(v => catRow('Saisi le ' + dateFr(v.date), '#7c8cff', (SHORT[v.banque] || 'Autre compte') + (v.remplace ? ' · remplacé par le relevé' : v.date > o.depuis ? '' : ' · avant le départ, non compté'), eur2.format(v.montant), state.versSur === v.id ? 'confirmer ?' : 'retirer', () => retirerVersement(v.id)));
  $('obj-versements').replaceChildren(...(lignes.length + saisies.length ? [...lignes, ...saisies] : [el('p', {class: 'note'}, 'Aucun versement depuis le ' + dateLongue(o.depuis) + '.')]));
  const fin = finReleve();
  $('obj-source').textContent = 'Tes investissements sont lus dans tes relevés' + (fin ? ', importés jusqu\'au ' + dateLongue(fin) + ' pour ' + SHORT[CFG.banquePrincipale] : '') + '. Une saisie à la main compte en attendant, puis le relevé la remplace.';
}
function remplirObjectif(o) {
  const fr = v => v == null ? '' : String(v).replace('.', ',');
  $('obj-depart').value = fr(o?.depart); $('obj-cible').value = fr(o?.cible);
  $('obj-depuis').value = o?.depuis || isoJour(); $('obj-echeance').value = o?.echeance || new Date().getFullYear() + 1 + '-01-01'; $('obj-err').textContent = '';
}
function retirerVersement(id) {
  if (state.versSur !== id) { state.versSur = id; return renderObjectif(); }
  state.versSur = 0; CFG.objectif = {...CFG.objectif, versements: CFG.objectif.versements.filter(v => v.id !== id)}; garderSalaire(0); renderObjectif(); alerte('Versement retiré.');
}
function fermerVersement() { $('vers-form').hidden = true; $('vers-ouvrir').hidden = false; $('vers-montant').value = ''; $('vers-err').textContent = ''; }
function viderObjectif() {
  fermerVersement(); state.objEdit = false; state.versSur = 0; $('obj-form').hidden = $('obj-suivi').hidden = $('obj-fin').hidden = true;
  for (const i of ['obj-depart', 'obj-cible', 'obj-depuis', 'obj-echeance', 'val-saisie', 'pre-saisie', 'vers-date']) $(i).value = '';
  for (const i of ['obj-verse', 'obj-sub', 'obj-statut', 'obj-statut-note', 'obj-encore', 'obj-ce-mois', 'obj-calcul', 'obj-reperes', 'val-montant', 'val-ecart', 'val-note', 'pat-total', 'pat-list', 'obj-versements', 'obj-source', 'obj-fin', 'vers-banque']) $(i).replaceChildren();
  $('obj-jauge').removeAttribute('aria-label'); $('obj-jauge').firstElementChild.style.width = 0;
}

// ---------- Vues ----------
function renderAccueil() {
  const [plab, from, to, prev] = PERIODS[state.period];
  const all = tx().filter(r => r.kind === 'Dépense' && (!state.bank || r.bank === state.bank));
  const sel = all.filter(r => r.month >= from && r.month <= to);
  const total = sel.reduce((s, r) => s - r.amount, 0);
  $('hero-total').textContent = eur0.format(total);
  $('scope-badge').textContent = state.bank ? SHORT[state.bank] : 'Toutes banques';
  $('hero-sub').textContent = (state.period === 'annee' ? 'en ' + AN : state.period === 'm1' ? 'en ' + MOIS_LONG[+FIN.slice(5, 7) - 1] + ' (au ' + +FIN.slice(8) + ')' : 'sur ' + plab) + ' · ' + sel.length + ' opérations';
  const d = $('hero-delta');
  if (prev) {
    const pv = all.filter(r => r.month >= prev[0] && r.month <= prev[1]).reduce((s, r) => s - r.amount, 0);
    if (pv > 0) { const ch = (total - pv) / pv * 100; d.hidden = false; d.className = 'delta' + (ch > 0 ? ' up' : ''); d.textContent = (ch > 0 ? '▲ ' : '▼ ') + Math.abs(Math.round(ch)) + ' %'; d.title = 'vs période précédente'; } else d.hidden = true;
  } else d.hidden = true;
  $('period').replaceChildren(...Object.entries(PERIODS).map(([k, p]) => el('button', {'aria-pressed': String(state.period === k), onclick: () => { state.period = k; save(); renderAccueil(); }}, p[0])));
  $('bank-chips').replaceChildren(...[['', 'Toutes'], ...BANKS.map(b => [b, SHORT[b]])].map(([v, l]) => el('button', {class: 'chip', 'aria-pressed': String(state.bank === v), onclick: () => { state.bank = v; save(); renderAccueil(); }}, l)));
  // courbe cumulée
  const byDay = new Map(); for (const r of sel) byDay.set(r.date, (byDay.get(r.date) || 0) - r.amount);
  const pts = []; let acc = 0;
  const start = new Date(+from.slice(0, 4), +from.slice(5) - 1, 1), end = new Date(AN, +FIN.slice(5, 7) - 1, +FIN.slice(8));
  for (let t = new Date(start); t <= end; t.setDate(t.getDate() + 1)) { const k = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); acc += byDay.get(k) || 0; pts.push({d: k, v: acc}); }
  areaChart($('area'), pts, '#7c8cff', 'Dépenses cumulées sur la période');
  // camembert
  const m = new Map(); for (const r of sel) m.set(r.cat, (m.get(r.cat) || 0) - r.amount);
  const cats = [...m].map(([name, value]) => ({name, value, color: COLORS[name] || '#9ca3af'})).sort((a, b) => b.value - a.value);
  const pick = it => { state.opFilter = 'cat:' + (it.rest ? it.rest[0] : it.name); location.hash = 'operations'; };
  $('rep-scope').textContent = cats.length + ' catégories';
  donut($('donut'), groupTop(cats, 6), 'Total', eur0.format(total), pick);
  mini($('donut-mini'), cats, total);
  const n = new Map(); for (const r of sel) n.set(r.cat, (n.get(r.cat) || 0) + 1);
  fold($('cat-list'), 'cat', cats.map(c => catRow(c.name, c.color, pct(c.value, total) + ' · ' + n.get(c.name) + ' opérations', eur0.format(c.value), null, () => pick(c), c.value / cats[0].value * 100)));
  // barres mensuelles par banque (toujours l'année)
  const months = MOIS.map((_, i) => { const k = AN + '-' + String(i + 1).padStart(2, '0'); const o = {total: 0}; BANKS.forEach(b => o[b] = 0); for (const r of all) if (r.month === k) { o[r.bank] -= r.amount; o.total -= r.amount; } return o; });
  barsChart($('bars'), months, BANKS, BANK_COLORS);
  $('bars-legend').replaceChildren(...BANKS.filter(b => !state.bank || b === state.bank).map(b => el('div', {}, el('i', {style: 'background:' + BANK_COLORS[b]}), el('span', {}, SHORT[b]), el('span', {}, ''))));
  // habitudes
  const h = new Map();
  for (const r of sel.filter(r => !r.rec)) { const k = /^(UBR\* PENDING|UBER \*TRIP|UBER$|Uber$)/.test(r.label) ? 'Uber (courses)' : r.label; const o = h.get(k) || {k, cat: r.cat, n: 0, t: 0}; o.n++; o.t -= r.amount; h.set(k, o); }
  const hab = [...h.values()].filter(o => o.n >= 3).sort((a, b) => b.n - a.n || b.t - a.t).slice(0, 6);
  $('habits').replaceChildren(...(hab.length ? hab.map(o => catRow(o.k, COLORS[o.cat] || '#9ca3af', o.n + ' passages · ' + eur2.format(o.t / o.n) + ' en moyenne', eur0.format(o.t), null, () => { state.search = o.k === 'Uber (courses)' ? 'uber' : o.k; state.opFilter = 'depenses'; location.hash = 'operations'; })) : [el('p', {class: 'note'}, 'Pas de commerce visité 3 fois ou plus sur cette période.')]));
  // épargne
  const ep = tx().filter(r => r.kind === 'Épargne' && r.date.startsWith(String(AN))).sort((a, b) => a.date < b.date ? -1 : 1);
  $('ep-in').textContent = eur0.format(ep.filter(r => r.amount < 0).reduce((s, r) => s - r.amount, 0));
  $('ep-net').textContent = eur0.format(ep.reduce((s, r) => s - r.amount, 0));
  const epd = new Map(); for (const r of ep) epd.set(r.date, (epd.get(r.date) || 0) - r.amount);
  const ept = []; let ea = 0; for (let t = new Date(AN, 0, 1); t <= end; t.setDate(t.getDate() + 1)) { const k = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); ea += epd.get(k) || 0; ept.push({d: k, v: Math.max(ea, 0)}); }
  areaChart($('ep-chart'), ept, '#4fd1a5', 'Épargne nette cumulée ' + AN);
}
function renderRecurrent() {
  const rows = tx(); const rec = recurrents(rows); const mensuels = rec.filter(r => !r.annuel);
  const tot = mensuels.reduce((s, r) => s + r.montant, 0);
  $('rec-total').textContent = eur0.format(tot);
  $('rec-sub').textContent = mensuels.length + ' prélèvements par mois · ' + eur0.format(tot * 12) + ' par an';
  $('soldes').replaceChildren(...BANKS.map(b => {
    const p = mensuels.filter(r => r.bank === b).reduce((s, r) => s + r.montant, 0), n = mensuels.filter(r => r.bank === b).length;
    const card = el('div', {class: 'card', style: 'padding:14px 16px'});
    card.append(el('div', {style: 'display:flex;justify-content:space-between;align-items:center;gap:10px'},
      el('div', {style: 'display:flex;gap:12px;align-items:center'}, logoBanque(b), el('div', {}, el('div', {style: 'font-weight:600'}, b), el('div', {class: 'note', style: 'margin:0'}, n + (n > 1 ? ' prélèvements' : ' prélèvement')))),
      el('div', {class: 'num', style: 'font-size:22px;font-weight:800'}, eur0.format(p))));
    return card;
  }));
  // vie commune et perso
  const communs = mensuels.filter(estCommun), perso = rec.filter(r => !communs.includes(r)).sort((a, b) => a.annuel - b.annuel || b.montant - a.montant);
  const paye = communs.reduce((s, r) => s + r.montant, 0), moi = tot - paye;
  $('rec-stack').replaceChildren(el('i', {style: `display:block;flex:${moi};background:var(--acc)`}), el('i', {style: `display:block;flex:${paye};background:var(--acc2)`}));
  $('rec-moi').textContent = eur0.format(moi); $('rec-commun').textContent = eur0.format(paye);
  $('rec-moi-n').textContent = (mensuels.length - communs.length) + ' prélèvements'; $('rec-commun-n').textContent = communs.length + ' prélèvements, loyer compris';
  const at = anneeType(rows, rec), cc = compteCommun(rec, at), t = state.ccLoyer ? cc.avec : cc.sans;
  $('com-total').textContent = eur0.format(t.moi); $('com-part-autre').textContent = eur0.format(t.autre); $('com-foyer').textContent = eur0.format(t.total);
  $('com-seg').replaceChildren(...[[false, 'Sans le loyer', cc.sans], [true, 'Avec le loyer', cc.avec]].map(([v, l, x]) => el('button', {'aria-pressed': String(state.ccLoyer === v), onclick: () => { state.ccLoyer = v; save(); renderRecurrent(); }}, l + ' · ' + eur0.format(x.moi))));
  $('com-seg').hidden = !cc.loyer;
  const ouPaye = r => 'le ' + r.jour + ' · ' + SHORT[r.bank];
  const basculer = r => () => { CFG.partage = {...CFG.partage, [r.id]: !estCommun(r)}; garderSalaire(0); renderRecurrent(); };
  const ligneCom = l => catRow(l.nom, l.color, eur2.format(l.foyer) + ' à deux · ' + ouPaye(l.r), eur2.format(l.mien), 'ta part');
  $('com-list').replaceChildren(...(state.comEdit ? [...mensuels].sort((a, b) => estCommun(b) - estCommun(a) || b.montant - a.montant).map(r => { const c = estCommun(r), l = catRow(r.nom, COLORS[r.cat] || '#9ca3af', ouPaye(r), (c ? '✓ ' : '') + eur2.format(r.montant), c ? 'commune' : 'perso', basculer(r)); l.setAttribute('aria-pressed', String(c)); return l; })
    : [...(state.ccLoyer && cc.loyer ? [cc.loyer] : []).map(ligneCom),
      catRow('Courses', COLORS['Courses'], '≈ ' + eur0.format(cc.courses.foyer) + ' à deux · estimation', '≈ ' + eur0.format(cc.courses.mien), 'ta part', () => { state.opFilter = 'cat:Courses'; state.search = ''; location.hash = 'operations'; }),
      ...cc.fixes.map(ligneCom)]));
  $('com-note').textContent = state.comEdit ? 'Touche une ligne pour la passer de perso à commune, ou l\'inverse.'
    : 'Courses : moyenne de tes achats, en supposant que l\'autre personne dépense autant que toi.' + (cc.loyer && !state.ccLoyer ? ' Loyer non compris : ta part de ' + eur2.format(cc.loyer.mien) + ' reste payée à part.' : '');
  const ponctuels = rows.filter(r => maisonCommun(r) && r.date.startsWith(String(AN))).sort((a, b) => a.date < b.date ? 1 : -1);
  $('com-var-bloc').hidden = !ponctuels.length;
  $('com-var').replaceChildren(...ponctuels.map(r => catRow(r.label, COLORS[r.cat] || '#9ca3af', dateFr(r.date) + ' · ' + SHORT[r.bank] + (CFG.partageOps?.[r.key] ? '' : ' · supposé'), eur2.format(-r.amount), 'ponctuel', () => openSheet(r))));
  $('com-edit').textContent = state.comEdit ? 'Terminé' : 'Changer ce qui est commun';
  $('perso-total').textContent = eur2.format(moi) + ' par mois';
  $('perso-list').replaceChildren(...perso.map(r => catRow(r.nom, COLORS[r.cat] || '#9ca3af', (r.annuel ? 'le ' + r.jour + ' ' + MOIS_LONG[r.moisAn - 1] + ' · ' + SHORT[r.bank] : ouPaye(r)) + ' · ' + r.type, eur2.format(r.montant), r.annuel ? 'par an, hors total' : null)));
  // calendrier
  const byDay = new Map(); for (const r of mensuels) (byDay.get(r.jour) || byDay.set(r.jour, []).get(r.jour)).push(r);
  $('calgrid').replaceChildren(...Array.from({length: 31}, (_, i) => { const dd = i + 1, list = byDay.get(dd); const b = el('button', {class: list ? 'has' : '', 'aria-pressed': String(state.calDay === dd), 'aria-label': dd + (list ? ' : ' + list.length + ' prélèvement(s)' : ''), onclick: () => { state.calDay = state.calDay === dd ? 0 : dd; renderRecurrent(); }}, String(dd)); if (list) b.style.setProperty('--dotc', BANK_COLORS[list[0].bank]); return b; }));
  const shown = state.calDay ? mensuels.filter(r => r.jour === state.calDay) : [];
  $('cal-sel').textContent = state.calDay ? 'le ' + state.calDay + ' · ' + eur2.format(shown.reduce((s, r) => s + r.montant, 0)) : 'touche un jour';
  $('calendar').replaceChildren(...shown.map(r => avecLogo(catRow(r.nom, BANK_COLORS[r.bank], SHORT[r.bank] + ' · ' + r.type, eur2.format(r.montant), estCommun(r) ? 'vie commune' : 'perso'), r.bank)));
  const bt = new Map(); for (const r of mensuels) bt.set(r.type, (bt.get(r.type) || 0) + r.montant);
  const pal = ['#4fd1a5', '#ff6b6b', '#818cf8', '#f5b544', '#38bdf8', '#c084fc', '#fb923c', '#f9a8d4'];
  const items = [...bt].sort((a, b) => b[1] - a[1]).map(([name, value], i) => ({name, value, color: pal[i % pal.length]}));
  donut($('donut-rec'), items, 'Par mois', eur0.format(tot)); mini($('rec-mini'), items, tot, 6);
}
const MAISON = /\b(IKEA|BRICO\w*|LEROY ?MERLIN|CASTORAMA|CONFORAMA|MAISONS DU MONDE|DARTY|BRICORAMA)\b/i;
const maisonCommun = r => r.kind === 'Dépense' && !r.rec && r.cat !== 'Courses' && (CFG.partageOps?.[r.key] ?? MAISON.test(r.label));
// Les dépenses communes et les courses sont retirées des charges pour n'être comptées qu'une fois.
function lignesCommunes(rec, at) {
  const communs = rec.filter(estCommun), courses = (at.find(r => r.cat === 'Courses') || {mensuel: 0}).mensuel;
  return {communs, loyer: communs.find(r => r.type === 'Loyer'), autres: communs.filter(r => r.type !== 'Loyer' && r.cat !== 'Courses'), courses};
}
// Ce que chacun verse par mois sur le compte commun. Totaux = somme des parts arrondies, pour que l'affichage tombe juste.
function compteCommun(rec, at) {
  const part = state.ccSplit / 100, {loyer, autres, courses} = lignesCommunes(rec, at);
  const ligne = (nom, foyer, color, r) => ({nom, foyer, mien: foyer * part, color, r});
  const fixes = autres.map(r => ligne(r.nom, r.montant, COLORS[r.cat] || '#9ca3af', r)).sort((a, b) => b.foyer - a.foyer);
  const lCourses = ligne('Courses', courses / 0.5, COLORS['Courses']), lLoyer = loyer ? ligne('Loyer', loyer.montant / 0.5, '#2f9e7a', loyer) : null;
  const somme = l => { const f = l.reduce((s, x) => s + x.foyer, 0), moi = Math.round(f * part), autre = Math.round(f * (1 - part)); return {moi, autre, total: moi + autre}; };
  const base = [...fixes, lCourses];
  return {fixes, courses: lCourses, loyer: lLoyer, sans: somme(base), avec: somme(lLoyer ? [...base, lLoyer] : base)};
}
const NECESSAIRES = ['Santé & soins', 'Transports du quotidien', 'Impôts', 'Assurances', 'Frais bancaires', 'Crédits', 'Logement & énergie', 'Téléphonie & internet'];
function repartir(salaire, partEpargne, rec, at) {
  const part = state.ccSplit / 100, {communs, loyer, autres, courses} = lignesCommunes(rec, at);
  const fixes = rec.filter(r => !communs.includes(r) && r.cat !== 'Courses').reduce((s, r) => s + (r.annuel ? r.montant / 12 : r.montant), 0);
  const besoins = at.filter(r => NECESSAIRES.includes(r.cat)).reduce((s, r) => s + r.variable, 0);
  const loisirs = at.filter(r => r.cat !== 'Courses' && !NECESSAIRES.includes(r.cat)).reduce((s, r) => s + r.variable, 0);
  const commun = autres.reduce((s, r) => s + r.montant, 0) * part + (loyer ? loyer.montant / 0.5 : 0) * part + courses / 0.5 * part;
  const charges = fixes + besoins, seuil = charges + commun, reste = Math.max(0, salaire - seuil), epargne = reste * partEpargne;
  return {charges, fixes, besoins, commun, seuil, reste, epargne, plaisir: reste - epargne, loisirs, manque: Math.max(0, seuil - salaire)};
}
function renderSalaire(rec, at) {
  const fixe = +CFG.salaire || 0, bonus = +CFG.variableMois || 0, p = CFG.epargnePart ?? 50, q = CFG.epargneVariable ?? 80, total = fixe + bonus;
  for (const [id, v] of [['sal', fixe], ['sal-var', bonus]]) if (document.activeElement !== $(id)) $(id).value = v ? String(v).replace('.', ',') : '';
  $('sal-ep').value = p; $('sal-ep-v').textContent = p + ' %'; $('sal-epv').value = q; $('sal-epv-v').textContent = q + ' %';
  const d = repartir(fixe, p / 100, rec, at);
  // Le variable comble d'abord ce que le fixe ne couvre pas ; seul le surplus se partage.
  const comble = fixe ? Math.min(bonus, d.manque) : 0, surplus = fixe ? bonus - comble : 0, manque = d.manque - comble;
  const epargne = d.epargne + surplus * q / 100, plaisir = d.plaisir + surplus * (1 - q / 100);
  const detail = (base, plus) => 'fixe ' + eur0.format(base) + (bonus ? ' + variable ' + eur0.format(plus) : '');
  const parts = [['Charges personnelles', '#ff6b6b', d.charges, eur0.format(d.fixes) + ' de prélèvements + ' + eur0.format(d.besoins) + ' de santé, transports et impôts'], ['Compte commun', '#4fd1a5', d.commun, 'appartement et courses, ta part ' + state.ccSplit + ' %']];
  const complet = fixe && !manque;
  if (complet) parts.push(['À mettre de côté', '#7c8cff', epargne, detail(d.epargne, surplus * q / 100)], ['Pour le plaisir', '#f5b544', plaisir, detail(d.plaisir, surplus * (1 - q / 100))]);
  $('sal-stack').hidden = !complet;
  $('sal-stack').replaceChildren(...parts.map(([, c, v]) => el('i', {style: `display:block;flex:${v};background:${c}`})));
  $('sal-list').replaceChildren(...parts.map(([n, c, v, s]) => catRow(n, c, s, eur0.format(v), fixe ? pct(v, total) : 'par mois')));
  $('sal-seuil').textContent = !fixe ? 'Entre ton fixe net pour voir ce qui reste. Charges et compte commun demandent ' + eur0.format(d.seuil) + ' par mois.'
    : manque ? 'Il manque ' + eur0.format(manque) + ' : charges et compte commun demandent ' + eur0.format(d.seuil) + ' par mois. Rien à épargner ni pour le plaisir ce mois-ci.'
    : (d.manque ? 'Ton fixe ne couvre pas les charges et le compte commun : ' + eur0.format(comble) + ' de variable servent à combler. ' : '')
      + 'Tes dépenses plaisir actuelles sont de ' + eur0.format(d.loisirs) + ' par mois en moyenne, ' + (d.loisirs > plaisir ? 'soit ' + eur0.format(d.loisirs - plaisir) + ' de plus que cette enveloppe.' : 'elles tiennent dans cette enveloppe.');
}
let salT = 0;
function viderSalaire() { clearTimeout(salT); $('sal').value = $('sal-var').value = ''; $('sal-seuil').textContent = ''; $('sal-list').replaceChildren(); $('sal-stack').replaceChildren(); }
function garderSalaire(delai = 400) {
  clearTimeout(salT);
  salT = setTimeout(() => { if (coffre.ouvert()) coffre.donnees({format: 'cap-donnees', version: 1, reglages: CFG, couverture: COUVERTURE, operations: RAW.map(({key, ...r}) => r)}).catch(() => alerte('Ce réglage n\'a pas pu être enregistré.')); }, delai);
}
function renderBudget() {
  const rows = tx(); const rec = recurrents(rows); const at = anneeType(rows, rec);
  const fixe = at.reduce((s, r) => s + r.fixe, 0), variable = at.reduce((s, r) => s + r.variable, 0), mois = fixe + variable;
  $('bud-total').textContent = eur0.format(mois * 12);
  $('bud-sub').textContent = eur0.format(mois) + ' par mois en moyenne';
  const ft = CFG.revenuLibelle ? rows.filter(r => r.amount > 0 && r.label.includes(CFG.revenuLibelle)).pop() : null;
  const rev = CFG.salaire || (ft ? ft.amount : 0), maxv = Math.max(rev, mois);
  $('cmp').replaceChildren(
    el('div', {}, el('div', {class: 'lab'}, 'Revenus réguliers connus'), el('div', {class: 'b', style: `width:${Math.max(rev / maxv * 100, 22)}%;background:#4fd1a5`}, eur0.format(rev))),
    el('div', {}, el('div', {class: 'lab'}, 'Dépenses d\'une année type'), el('div', {class: 'b', style: `width:${mois / maxv * 100}%;background:#ff6b6b`}, eur0.format(mois))));
  $('cmp-note').textContent = rev ? `${rev < mois ? 'Il manque' : 'Il reste'} ${eur0.format(Math.abs(mois - rev))} par mois, en comptant seulement ${CFG.salaire ? 'ton salaire fixe' : 'ce revenu : ' + ft.label} (${eur2.format(rev)}).` : 'Aucun revenu régulier repéré.';
  $('fv-stack').replaceChildren(el('i', {style: `display:block;flex:${fixe};background:#7c8cff`}), el('i', {style: `display:block;flex:${variable};background:#f5b544`}));
  $('fv-mini').replaceChildren(el('div', {}, el('i', {style: 'background:#7c8cff'}), el('span', {}, 'Fixes ' + eur0.format(fixe)), el('span', {}, pct(fixe, mois))), el('div', {}, el('i', {style: 'background:#f5b544'}), el('span', {}, 'Variables ' + eur0.format(variable)), el('span', {}, pct(variable, mois))));
  const items = at.map(r => ({name: r.cat, value: r.mensuel * 12, color: COLORS[r.cat] || '#9ca3af', r}));
  donut($('donut-bud'), groupTop(items, 6), 'Par an', eur0.format(mois * 12)); mini($('bud-mini'), items, mois * 12);
  fold($('bud-list'), 'bud', items.map(i => catRow(i.name, i.color, [i.r.fixe > 0.5 ? eur0.format(i.r.fixe) + ' fixes' : '', i.r.variable > 0.5 ? eur0.format(i.r.variable) + ' variables' : ''].filter(Boolean).join(' + ') + ' / mois', eur0.format(i.value), 'par an', null, i.value / items[0].value * 100)));
  renderSalaire(rec, at);
  // compte commun
  const cc = compteCommun(rec, at), t = state.ccLoyer ? cc.avec : cc.sans, lines = [cc.courses, ...cc.fixes, ...(state.ccLoyer && cc.loyer ? [cc.loyer] : [])];
  $('cc-part').textContent = eur0.format(t.moi); $('cc-foyer').textContent = eur0.format(t.total);
  $('cc-split-v').textContent = state.ccSplit + ' %'; $('cc-split').value = state.ccSplit;
  $('cc-loyer').setAttribute('aria-pressed', String(state.ccLoyer));
  $('cc-list').replaceChildren(...lines.map(l => catRow(l.nom, l.color, eur2.format(l.foyer) + ' à deux', eur2.format(l.mien), 'ta part')));
}
function renderOperations() {
  const rows = tx();
  const catF = state.opFilter.startsWith('cat:') ? state.opFilter.slice(4) : '';
  const chips = [['depenses', 'Dépenses'], ['rec', 'Récurrent'], ['revenus', 'Revenus'], ['epargne', 'Épargne'], ['interne', 'Internes'], ['toutes', 'Tout']].map(([v, l]) => el('button', {class: 'chip', 'aria-pressed': String(state.opFilter === v), onclick: () => { state.opFilter = v; renderOperations(); }}, l));
  if (catF) chips.unshift(el('button', {class: 'chip', 'aria-pressed': 'true', onclick: () => { state.opFilter = 'depenses'; renderOperations(); }}, catF + '  ✕'));
  $('op-chips').replaceChildren(...chips);
  if ($('search').value !== state.search) $('search').value = state.search;
  const q = state.search.trim().toLowerCase();
  let list = rows.filter(r => catF ? r.cat === catF && r.kind === 'Dépense' : ({depenses: r.kind === 'Dépense', rec: !!r.rec, revenus: r.kind === 'Revenu', epargne: r.kind === 'Épargne', interne: r.kind === 'Interne', toutes: true})[state.opFilter]);
  if (q) list = list.filter(r => (r.label + ' ' + r.cat + ' ' + r.bank + ' ' + Math.abs(r.amount).toFixed(2).replace('.', ',')).toLowerCase().includes(q));
  list = list.slice().sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : b.id - a.id);
  $('ops-count').textContent = list.length + ' opérations';
  const LIMIT = 250, box = $('ops'); box.replaceChildren(); let card = null, cur = '';
  for (const r of list.slice(0, LIMIT)) {
    if (r.date !== cur) { cur = r.date; const d = new Date(+r.date.slice(0, 4), +r.date.slice(5, 7) - 1, +r.date.slice(8)); box.append(el('div', {class: 'datehdr'}, d.toLocaleDateString('fr-FR', {weekday: 'long', day: 'numeric', month: 'long'}))); card = el('div', {class: 'card', style: 'padding:2px 14px'}); box.append(card); }
    const b = catRow(r.label, COLORS[r.cat] || '#4b5160', r.cat + ' · ' + SHORT[r.bank] + (r.prevu ? ' · prévu' : '') + (overrides[r.key] ? ' · corrigé' : ''), (r.amount > 0 ? '+' : '') + eur2.format(r.amount), null, () => openSheet(r));
    if (r.amount > 0) b.querySelector('.r').classList.add('pos');
    card.append(b);
  }
  if (!list.length) box.append(el('p', {class: 'note'}, 'Aucune opération ne correspond.'));
  $('ops-more').textContent = list.length > LIMIT ? `${LIMIT} affichées sur ${list.length}. Affine la recherche pour voir les autres.` : '';
}
function renderReglages() {
  $('rules').replaceChildren(...CFG.regles.map(([c, k]) => el('tr', {}, el('td', {}, el('span', {style: 'display:inline-block;width:9px;height:9px;border-radius:3px;margin-right:8px;background:' + (COLORS[c] || '#4b5160')}), c), el('td', {style: 'color:var(--mute)'}, k))));
  $('verifier').replaceChildren(...CFG.aVerifier.map(t => el('li', {}, t)));
  $('verifier-bloc').hidden = !CFG.aVerifier.length;
  const n = Object.keys(overrides).length;
  $('data-info').textContent = RAW.length + ' opérations, jusqu\'au ' + FIN.split('-').reverse().join('/') + ' · ' + n + (n > 1 ? ' corrections' : ' correction');
}
function textes() {
  for (const n of document.querySelectorAll('[data-note]')) { n.textContent = CFG.notes[n.dataset.note] || ''; n.hidden = !n.textContent; }
  for (const n of document.querySelectorAll('[data-an]')) n.textContent = AN + +n.dataset.an;
}

// ---------- Fiche de correction ----------
let sheetRow = null;
function openSheet(r) {
  sheetRow = r;
  $('sheet-title').textContent = r.label;
  $('sheet-sub').textContent = eur2.format(r.amount) + ' · ' + r.date.split('-').reverse().join('/') + ' · ' + r.bank;
  const opts = SPEND_CATS.map(c => el('button', {class: 'chip', 'aria-pressed': String(r.kind === 'Dépense' && r.cat === c), onclick: () => setCat(c)}, c));
  opts.push(el('button', {class: 'chip', 'aria-pressed': String(r.kind === 'Interne'), onclick: () => setCat('__interne')}, 'Virement interne (exclure)'));
  if (r.kind === 'Dépense' && !r.rec && r.cat !== 'Courses') opts.unshift(el('button', {class: 'chip', style: 'color:var(--acc2)', onclick: () => { CFG.partageOps = {...CFG.partageOps, [r.key]: !maisonCommun(r)}; garderSalaire(0); closeSheet(); render(); alerte(maisonCommun(r) ? 'Ajoutée aux dépenses communes.' : 'Retirée des dépenses communes.'); }}, maisonCommun(r) ? 'Retirer des dépenses communes' : 'Dépense commune'));
  if (r.kind === 'Dépense' && r.rec) opts.unshift(el('button', {class: 'chip', style: 'color:var(--warn)', onclick: () => ponctuel(r)}, 'Achat ponctuel, pas un abonnement'));
  const cle = cleRec(r), arrete = estArrete(cle);
  // Deux contrats au même nom partagent la même clé : on ne propose pas l'arrêt, il couperait les deux.
  if (r.kind === 'Dépense' && r.rec && (arrete || recurrents(tx()).filter(x => x.cle === cle).length === 1)) opts.unshift(el('button', {class: 'chip', style: 'color:var(--warn)', onclick: () => arreter(cle, !arrete)}, arrete ? 'Abonnement repris' : 'Abonnement arrêté'));
  if (overrides[r.key]) opts.push(el('button', {class: 'chip', onclick: () => setCat(null)}, 'Revenir au classement d\'origine'));
  $('sheet-opts').replaceChildren(...opts); $('sheet').classList.add('open'); $('sheet-close').focus();
}
function closeSheet() { $('sheet').classList.remove('open'); sheetRow = null; }
// Retire une dépense des récurrents et laisse la fiche ouverte pour choisir la catégorie.
function ponctuel(r) {
  overrides[r.key] = {cat: r.cat, unique: true};
  coffre.corrections(overrides).catch(() => alerte('La correction n\'a pas pu être enregistrée.'));
  render(); openSheet(tx().find(x => x.key === r.key)); alerte('Retiré des récurrents.');
}
function arreter(cle, oui) {
  CFG.arretes = {...CFG.arretes}; if (oui) CFG.arretes[cle] = isoJour(); else delete CFG.arretes[cle];
  garderSalaire(0); closeSheet(); render(); alerte(oui ? 'Arrêté : il n\'est plus compté dans les prévisions.' : 'De nouveau compté chaque mois.');
}
function setCat(c) {
  if (!sheetRow) return;
  if (c === null) delete overrides[sheetRow.key]; else overrides[sheetRow.key] = c !== '__interne' && overrides[sheetRow.key]?.unique ? {cat: c, unique: true} : c;
  coffre.corrections(overrides).catch(() => alerte('La correction n\'a pas pu être enregistrée.'));
  closeSheet(); render();
}
$('sheet-close').addEventListener('click', closeSheet);
$('sheet').addEventListener('click', e => { if (e.target === $('sheet')) closeSheet(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });

// ---------- Navigation et état ----------
const VIEWS = ['objectif', 'accueil', 'recurrent', 'budget', 'operations', 'reglages'];
function render() {
  if (!RAW.length) return;
  for (const s of document.querySelectorAll('[data-view]')) s.hidden = s.id !== 'v-' + state.view;
  for (const t of document.querySelectorAll('.tab')) { if (t.dataset.tab === state.view) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current'); }
  ({objectif: renderObjectif, accueil: renderAccueil, recurrent: renderRecurrent, budget: renderBudget, operations: renderOperations, reglages: renderReglages})[state.view]();
}
function fromHash() { const h = location.hash.slice(1); if (VIEWS.includes(h)) state.view = h; render(); window.scrollTo(0, 0); }
function save() { try { localStorage.setItem('depenses-ui', JSON.stringify({bank: state.bank, period: state.period, ccSplit: state.ccSplit, ccLoyer: state.ccLoyer})); } catch (e) {} }
for (const t of document.querySelectorAll('.tab')) t.addEventListener('click', () => { if (location.hash.slice(1) === t.dataset.tab) fromHash(); else location.hash = t.dataset.tab; });
addEventListener('hashchange', fromHash);
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(render, 150); });
$('search').addEventListener('input', e => { state.search = e.target.value; renderOperations(); });
$('cc-split').addEventListener('input', e => { state.ccSplit = +e.target.value; save(); renderBudget(); });
for (const [id, cle] of [['sal', 'salaire'], ['sal-var', 'variableMois']]) $(id).addEventListener('input', e => { const v = nombre(e.target.value); CFG[cle] = v > 0 && v < 1e6 ? r2(v) : 0; garderSalaire(); renderBudget(); });
for (const [id, cle] of [['sal-ep', 'epargnePart'], ['sal-epv', 'epargneVariable']]) $(id).addEventListener('input', e => { CFG[cle] = +e.target.value; garderSalaire(); renderBudget(); });
for (const i of ['sal', 'sal-var', 'sal-ep', 'sal-epv']) $(i).addEventListener('change', () => garderSalaire(0));
$('cc-loyer').addEventListener('click', () => { state.ccLoyer = !state.ccLoyer; save(); renderBudget(); });
// objectif
const JOUR = /^\d{4}-\d{2}-\d{2}$/;
$('obj-ok').addEventListener('click', () => {
  const depart = nombre($('obj-depart').value), cible = nombre($('obj-cible').value), depuis = $('obj-depuis').value, echeance = $('obj-echeance').value;
  const faute = !(depart >= 0) ? 'Indique la somme déjà investie, même 0.' : !(cible > depart && cible < 1e8) ? 'Le montant visé doit dépasser la somme de départ.'
    : !JOUR.test(depuis) || depuis > isoJour() ? 'La date de départ ne peut pas être dans le futur.' : !JOUR.test(echeance) || rangMois(echeance) <= rangMois(depuis) ? 'L\'échéance doit tomber au moins un mois après le départ.' : '';
  $('obj-err').textContent = faute; if (faute) return;
  CFG.objectif = {...CFG.objectif, depart: r2(depart), depuis, cible: r2(cible), echeance}; state.objEdit = false; garderSalaire(0); renderObjectif(); window.scrollTo(0, 0);
});
$('obj-modifier').addEventListener('click', () => { state.objEdit = true; renderObjectif(); window.scrollTo(0, 0); });
$('obj-annuler').addEventListener('click', () => { state.objEdit = false; renderObjectif(); });
$('vers-ouvrir').addEventListener('click', () => {
  $('vers-banque').replaceChildren(...[...BANKS, 'Autre compte'].map(b => el('option', {value: b}, b))); if (BANKS.includes(CFG.banquePrincipale)) $('vers-banque').value = CFG.banquePrincipale;
  $('vers-date').value = isoJour(); $('vers-form').hidden = false; $('vers-ouvrir').hidden = true; $('vers-montant').focus();
});
$('vers-annuler').addEventListener('click', fermerVersement);
$('vers-ok').addEventListener('click', () => {
  const montant = r2(nombre($('vers-montant').value)), date = $('vers-date').value, banque = $('vers-banque').value, o = CFG.objectif;
  const faute = !(montant > 0 && montant < 1e7) ? 'Indique un montant positif.' : !JOUR.test(date) || date > isoJour() ? 'La date ne peut pas être dans le futur.'
    : date <= o.depuis ? 'Ce versement est déjà compris dans ta somme de départ du ' + dateLongue(o.depuis) + '.'
    : COUVERTURE.some(c => c.bank === banque && date >= c.du && date <= c.au) ? 'Le relevé de ce compte couvre déjà cette date.' : '';
  $('vers-err').textContent = faute; if (faute) return;
  CFG.objectif = {...o, versements: [...(o.versements || []), {id: Date.now(), date, montant, banque}]}; garderSalaire(0); fermerVersement(); renderObjectif(); alerte('Versement ajouté.');
});
$('val-ok').addEventListener('click', () => {
  const v = nombre($('val-saisie').value); if (!(v >= 0 && v < 1e8)) return alerte('Indique la valeur de ton portefeuille.');
  CFG.objectif = {...CFG.objectif, valeur: r2(v), valeurDate: isoJour()}; $('val-saisie').value = ''; garderSalaire(0); renderObjectif(); alerte('Valeur mise à jour.');
});
$('pre-ok').addEventListener('click', () => {
  const v = nombre($('pre-saisie').value); if (!(v >= 0 && v < 1e8)) return alerte('Indique le montant de ton épargne de précaution.');
  CFG.objectif = {...CFG.objectif, precaution: r2(v), precautionDate: isoJour()}; $('pre-saisie').value = ''; garderSalaire(0); renderObjectif(); alerte('Épargne mise à jour.');
});
// ---------- Verrou, import et sauvegarde ----------
let toastT;
function alerte(t) { $('toast').textContent = t; $('toast').hidden = false; clearTimeout(toastT); toastT = setTimeout(() => $('toast').hidden = true, 3500); }
function porte(nom) {
  const ouvert = !nom;
  $('gate').hidden = ouvert; $('app').hidden = !ouvert; document.querySelector('.tabs').hidden = !ouvert;
  for (const n of ['installer', 'importer', 'verrou']) $('g-' + n).hidden = n !== nom;
  for (const i of ['g-code', 'g-code1', 'g-code2']) $(i).value = '';
  $('g-err1').textContent = $('g-err2').textContent = ''; $('g-oubli-conf').hidden = true;
}
function demarrer({donnees, corrections}) {
  overrides = corrections || {}; preparer(donnees); textes(); porte('');
  // Chaque ouverture commence par l'objectif.
  history.replaceState(null, '', location.pathname + location.search); state.view = 'objectif'; render(); window.scrollTo(0, 0);
}
function verrouiller() {
  coffre.fermer(); viderSalaire(); viderObjectif(); closeSheet(); RAW = []; overrides = {}; CFG = {}; state.search = ''; state.opFilter = 'depenses'; state.comEdit = false;
  for (const n of ['rec-total', 'rec-sub', 'rec-moi', 'rec-commun', 'rec-stack', 'com-total', 'com-part-autre', 'com-foyer', 'com-seg', 'com-note', 'com-list', 'com-var', 'perso-total', 'perso-list', 'cc-part', 'cc-foyer', 'hero-total', 'cat-list', 'habits', 'soldes', 'calendar', 'bud-list', 'cc-list', 'ops', 'rules', 'verifier']) $(n).replaceChildren();
  porte('verrou');
}
async function lire(fichier) {
  let p; try { p = JSON.parse(await fichier.text()); } catch (e) { throw new Error('Ce fichier n\'est pas lisible.'); }
  const ok = p && p.format === 'cap-donnees' && p.version === 1 && p.reglages && Array.isArray(p.operations) && p.operations.length
    && p.operations.every(r => r && typeof r.bank === 'string' && typeof r.label === 'string' && Number.isFinite(r.amount) && /^\d{4}-\d{2}-\d{2}$/.test(r.date) && r.month === r.date.slice(0, 7) && typeof r.kind === 'string' && typeof r.cat === 'string');
  if (!ok) throw new Error('Ce n\'est pas un fichier de données de l\'app.');
  const corrections = p.corrections || null; delete p.corrections;
  return {donnees: p, corrections};
}
let choisi = null;
const occupe = async (bouton, f) => { bouton.disabled = true; try { await f(); } finally { bouton.disabled = false; } };
$('g-continuer').addEventListener('click', () => porte('importer'));
$('g-choisir').addEventListener('click', () => $('g-fichier').click());
$('g-fichier').addEventListener('change', async e => {
  const f = e.target.files[0]; if (!f) return; $('g-err1').textContent = '';
  try { choisi = await lire(f); $('g-choisir').textContent = '✓ ' + choisi.donnees.operations.length + ' opérations'; } catch (x) { choisi = null; $('g-choisir').textContent = 'Choisir le fichier'; $('g-err1').textContent = x.message; }
  e.target.value = '';
});
$('g-creer').addEventListener('click', () => occupe($('g-creer'), async () => {
  const c = $('g-code1').value, err = $('g-err1');
  if (!choisi) return void (err.textContent = 'Choisis d\'abord ton fichier.');
  if (!/^\d{6,}$/.test(c)) return void (err.textContent = 'Le code doit avoir au moins 6 chiffres.');
  if (c !== $('g-code2').value) return void (err.textContent = 'Les deux codes sont différents.');
  try { await coffre.creer(c, choisi.donnees, choisi.corrections || {}); const d = choisi; choisi = null; $('g-choisir').textContent = 'Choisir le fichier'; navigator.storage?.persist?.().catch(() => {}); demarrer(d); }
  catch (x) { err.textContent = 'L\'enregistrement a échoué sur cet appareil.'; }
}));
const ouvrir = () => occupe($('g-ouvrir'), async () => {
  $('g-err2').textContent = '';
  try { demarrer(await coffre.ouvrir($('g-code').value)); } catch (x) { $('g-code').value = ''; $('g-err2').textContent = 'Code incorrect.'; }
});
$('g-ouvrir').addEventListener('click', ouvrir);
for (const i of ['g-code1', 'g-code2']) $(i).addEventListener('input', () => $('g-err1').textContent = '');
$('g-code').addEventListener('keydown', e => { if (e.key === 'Enter') ouvrir(); });
$('g-oubli').addEventListener('click', () => $('g-oubli-conf').hidden = false);
const toutEffacer = async () => { await coffre.effacer(); viderSalaire(); viderObjectif(); CFG = {}; RAW = []; overrides = {}; localStorage.removeItem('depenses-ui'); porte('importer'); };
$('g-effacer').addEventListener('click', toutEffacer);

// Un second appui confirme les actions qui effacent.
function confirmer(id, texte, action) {
  const b = $(id), avant = b.textContent; let t;
  b.addEventListener('click', () => { if (b.dataset.sur) { clearTimeout(t); delete b.dataset.sur; b.textContent = avant; action(); } else { b.dataset.sur = 1; b.textContent = texte; t = setTimeout(() => { delete b.dataset.sur; b.textContent = avant; }, 4000); } });
}
confirmer('effacer', 'Appuie encore pour tout effacer', toutEffacer);
confirmer('reset', 'Appuie encore pour confirmer', async () => { overrides = {}; await coffre.corrections(overrides); render(); alerte('Corrections effacées.'); });
$('com-logo').replaceChildren(logoBanque('Revolut'));
$('com-edit').addEventListener('click', () => { state.comEdit = !state.comEdit; renderRecurrent(); });
$('verrouiller').addEventListener('click', verrouiller);
$('maj').addEventListener('click', () => $('maj-fichier').click());
$('maj-fichier').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try { const n = await lire(f); const {ajout, corrige, pack} = fusionner(n.donnees); await coffre.donnees(pack); if (n.corrections) overrides = {...overrides, ...n.corrections}; await coffre.corrections(overrides); preparer(pack); textes(); render(); alerte([ajout && ajout + (ajout > 1 ? ' opérations ajoutées.' : ' opération ajoutée.'), corrige && corrige + (corrige > 1 ? ' opérations reclassées.' : ' opération reclassée.')].filter(Boolean).join(' ') || 'Aucune nouvelle opération.'); }
  catch (x) { alerte(x.message || 'La mise à jour a échoué.'); }
});
$('exporter').addEventListener('click', async () => {
  const contenu = JSON.stringify({format: 'cap-donnees', version: 1, reglages: CFG, couverture: COUVERTURE, operations: RAW.map(({key, ...r}) => r), corrections: overrides});
  const f = new File([contenu], 'donnees-' + FIN + '.json', {type: 'application/json'});
  if (navigator.canShare?.({files: [f]})) { try { await navigator.share({files: [f]}); } catch (e) { if (e.name !== 'AbortError') alerte('Le partage a échoué.'); } return; }
  const a = el('a', {href: URL.createObjectURL(f), download: f.name}); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
});

// Verrouillage après une minute en arrière-plan.
let cache = 0;
document.addEventListener('visibilitychange', () => { if (document.hidden) cache = Date.now(); else if (cache && coffre.ouvert() && Date.now() - cache > 60000) verrouiller(); });

try { Object.assign(state, JSON.parse(localStorage.getItem('depenses-ui') || '{}')); } catch (e) {}
if ('serviceWorker' in navigator) {
  // Nouvelle version installée : recharge seulement si l'app est encore verrouillée et qu'aucun code n'est saisi.
  if (navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener('controllerchange', () => { if (!coffre.ouvert() && !$('g-verrou').hidden && !$('g-code').value && !$('g-ouvrir').disabled) location.reload(); }, {once: true});
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
const installee = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const mobile = /iPhone|iPad|Android/.test(navigator.userAgent);
coffre.existe().then(oui => porte(oui ? 'verrou' : mobile && !installee ? 'installer' : 'importer')).catch(() => { porte('importer'); $('g-err1').textContent = 'Le stockage est bloqué. Quitte la navigation privée.'; });
}
