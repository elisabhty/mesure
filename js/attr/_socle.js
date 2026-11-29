/* Socle commun des attractions de Wonderland : registre, coque d'écran, jugement immédiat, accessibilité, effets, crochet de test.
   Une attraction = un fichier js/attr/<kind>.js qui appelle J.register(kind, factory, meta), plus css/attr/<kind>.css.
   Les missions appellent J.make(kind, spec) (directement, ou via K.jeu / K.matching / K.ordering / K2.sorter / x.multi avec `attr`).
   Tant qu'un kind n'est pas enregistré, J.make joue l'ancien moteur (J.tri / J.order ; x.multi garde ses taupes et ses wagons).
   Mode d'emploi complet et exemple : js/attr/README.md. */
(() => {
'use strict';
const P = window.PBQ, J = window.J;
if (!P || !J) return;
const { h, esc, fr, $, $$ } = P;

/* ───────── Outils ───────── */
/* fast : tests automatiques (tout est instantané) ; calm : mouvement réduit (aucun déplacement, fondus courts) */
const fast = () => !!window.PBQ_FAST;
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const quick = () => fast() || calm();
const sleep = ms => new Promise(r => setTimeout(r, fast() ? 0 : ms));
const act = (type, payload) => P.act(type, payload);
const announce = m => { if (P.announce && m) P.announce(m); };
const EASE = 'cubic-bezier(.22,.8,.24,1)';
/* Propriétés qui déplacent : retirées des animations en mouvement réduit */
const MOVE = /^(transform|translate|rotate|scale|left|top|right|bottom|offsetDistance|offsetPath|marginLeft|marginTop)$/;
/* Une seule façon d'animer (Web Animations). Mouvement réduit : seules les propriétés qui ne déplacent rien restent, 150 ms au plus. */
function anim(el, frames, o = 300) {
  if (!el || !el.isConnected || fast()) return Promise.resolve();
  const opt = typeof o === 'number' ? { duration: o } : { ...o };
  let fs = frames;
  if (calm()) {
    fs = frames.map(f => { const g = {}; for (const k in f) if (!MOVE.test(k)) g[k] = f[k]; return g; });
    if (!fs.some(f => Object.keys(f).some(k => k !== 'offset' && k !== 'easing' && k !== 'composite'))) return Promise.resolve();
    opt.duration = Math.min(opt.duration || 150, 150);
  }
  try { const a = el.animate(fs, { easing: EASE, ...opt }); return a.finished.then(() => a, () => a); } catch (e) { return Promise.resolve(); }
}
/* Une animation ne retient jamais la partie : au-delà de sa durée annoncée, on continue */
const bounded = (p, ms) => Promise.race([Promise.resolve(p).catch(() => {}), new Promise(r => setTimeout(r, ms + 60))]);
const SVG = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

/* ───────── Catalogue : les 23 attractions prévues (nom affiché ≤ 20 caractères, icône distincte, familles de contrat) ───────── */
const KINDS = {
  riviere: { name: 'Rivière sauvage', m: 101, families: ['tri'], icon: SVG('<path d="M2.5 18.5c1.6 0 1.6 1.3 3.2 1.3s1.6-1.3 3.2-1.3 1.6 1.3 3.2 1.3 1.6-1.3 3.2-1.3 1.6 1.3 3.2 1.3 1.6-1.3 3.2-1.3"/><path d="M5 14.5h14l-2.3 2.6H7.3z"/><path d="M12 14.5V4.5l5.2 6.6H12"/>') },
  triage: { name: 'Gare de triage', m: 102, families: ['tri'], icon: SVG('<path d="M12 21.5v-5M12 16.5l-6.5-5.5M12 16.5l6.5-5.5"/><rect x="2.5" y="3.5" width="7" height="5" rx="1.2"/><rect x="14.5" y="3.5" width="7" height="5" rx="1.2"/><path d="M9.5 6h5"/>') },
  orgue: { name: 'Orgue de foire', m: 103, families: ['tri'], icon: SVG('<rect x="4" y="9" width="3" height="11" rx="1.5"/><rect x="8.5" y="5.5" width="3" height="14.5" rx="1.5"/><rect x="13" y="3" width="3" height="17" rx="1.5"/><rect x="17.5" y="7" width="3" height="13" rx="1.5"/><path d="M2.5 20.8h19"/>') },
  medailles: { name: 'Frappe des médailles', m: 104, families: ['tri'], icon: SVG('<path d="M8 2.8l3 6.2M16 2.8l-3 6.2"/><circle cx="12" cy="15" r="5.6"/><circle cx="12" cy="15" r="2.4"/>') },
  roue: { name: 'Grande roue', m: 105, families: ['tri'], icon: J.ICON.wheel },
  canards: { name: 'Pêche aux canards', m: 106, families: ['tri'], icon: SVG('<path d="M4 15.2c0 3 3.2 5 8 5s8-2 8-5c0-1.3-.9-2.1-2.1-2.1h-4.3a3.6 3.6 0 1 0-5.2 0H6.1C4.9 13.1 4 13.9 4 15.2z"/><path d="M14.3 8.2h3l-1.2 1.5"/><path d="M12 3.2V1.8"/>') },
  tir: { name: 'Stand de tir', m: 107, families: ['tri'], icon: J.ICON.tir },
  portillons: { name: 'Portillons du parc', m: 108, families: ['tri'], icon: SVG('<path d="M5 21V6.5M19 21V6.5"/><circle cx="5" cy="4.8" r="1.6"/><circle cx="19" cy="4.8" r="1.6"/><path d="M5 10.5h14M5 14.5h14"/><path d="M12 10.5v4"/>') },
  photo: { name: 'Photo souvenir', m: 109, families: ['tri'], icon: SVG('<rect x="3" y="7" width="18" height="13" rx="2.6"/><path d="M8.5 7l1.6-2.6h3.8L15.5 7"/><circle cx="12" cy="13.5" r="3.6"/>') },
  marteau: { name: 'Grand Marteau', m: 110, families: ['tri'], icon: SVG('<path d="M10 21.5V6.5"/><path d="M7 21.5h6"/><path d="M8 6.5a2 2 0 0 1 4 0"/><rect x="8.4" y="12" width="3.2" height="2.6" rx=".8"/><path d="M14.5 18.5l5-5"/><path d="M17.6 11.6l3.6 3.6"/>') },
  taupe: { name: 'Tape-taupe', m: 201, families: ['tri', 'multi'], icon: J.ICON.taupe },
  chamboule: { name: 'Chamboule-tout', m: 202, families: ['ordre'], icon: SVG('<rect x="3.5" y="15" width="4.6" height="5.6" rx=".9"/><rect x="9.2" y="15" width="4.6" height="5.6" rx=".9"/><rect x="6.35" y="8.6" width="4.6" height="5.6" rx=".9"/><circle cx="18.6" cy="7.2" r="2.7"/><path d="M15.5 20.6h5.5"/>') },
  fantome: { name: 'Train fantôme', m: 203, families: ['tri'], icon: SVG('<path d="M6 20.5V11a6 6 0 0 1 12 0v9.5l-2-1.6-2 1.6-2-1.6-2 1.6-2-1.6z"/><path d="M10 10.6v.8M14 10.6v.8"/>') },
  glaces: { name: 'Palais des glaces', m: 204, families: ['tri'], icon: SVG('<path d="M3.8 20.5V8.3a3.6 3.6 0 0 1 7.2 0v12.2z"/><path d="M13 20.5V8.3a3.6 3.6 0 0 1 7.2 0v12.2z"/><path d="M6 10.5l2.4-2.4M15.2 10.5l2.4-2.4"/>') },
  portes: { name: 'Labyrinthe', m: 205, families: ['tri'], icon: SVG('<path d="M4.5 21V8.5a7.5 7.5 0 0 1 15 0V21"/><path d="M9 21v-7a3 3 0 0 1 6 0v7"/><path d="M2.5 21h19"/>') },
  autos: { name: 'Autos tamponneuses', m: 206, families: ['tri'], icon: SVG('<path d="M4 17.4v-3.1c0-1.6 1.3-2.8 2.9-2.8h10.2c1.6 0 2.9 1.2 2.9 2.8v3.1z"/><path d="M2.8 17.4h18.4"/><path d="M12 11.5V3"/><circle cx="7.5" cy="20" r="1.5"/><circle cx="16.5" cy="20" r="1.5"/>') },
  anneaux: { name: 'Lancer d’anneaux', m: 207, families: ['tri'], icon: SVG('<path d="M10 2.8h4"/><path d="M10.6 2.8v4.4c-1.8.8-3.1 2.6-3.1 4.6v9.4h9v-9.4c0-2-1.3-3.8-3.1-4.6V2.8"/><ellipse cx="12" cy="8.4" rx="5.4" ry="1.9"/>') },
  chute: { name: 'Tour de chute', m: 208, families: ['tri'], icon: SVG('<path d="M10 2.5v19M6.5 21.5h7"/><rect x="6" y="7.5" width="8" height="4" rx="1"/><path d="M18.5 9v8.5M16.6 15.6l1.9 1.9 1.9-1.9"/>') },
  tunnel: { name: 'Tunnel de l’amour', m: 209, families: ['tri'], icon: SVG('<path d="M3 20.5V12a9 9 0 0 1 18 0v8.5"/><path d="M12 17.6s-3.6-2.1-3.6-4.5A1.9 1.9 0 0 1 12 12a1.9 1.9 0 0 1 3.6 1.1c0 2.4-3.6 4.5-3.6 4.5z"/><path d="M1.8 20.5h20.4"/>') },
  grandhuit: { name: 'Grand Huit', m: 210, families: ['tri'], icon: SVG('<path d="M2.5 18.5C5 12 7 6.5 10.2 6.5c2.6 0 3.1 3.6 1.1 5.1-1.9 1.4-4.2.5-3.4-1.6.9-2.4 5.8-3.6 8.3-3.6s3.5 3.2 5.3 5.6"/><path d="M5 21.5h14M7.2 15.5v6M17.3 12.5v9"/>') },
  pinces: { name: 'Machine à pinces', m: null, families: ['tri'], icon: SVG('<path d="M12 2.5v5.5"/><path d="M8 8h8"/><path d="M9 8l-2.6 4.6L9 15.6M15 8l2.6 4.6-2.6 3"/><circle cx="12" cy="18.3" r="2.1"/><path d="M4 21.5h16"/>') },
  montgolfiere: { name: 'Montgolfière', m: null, families: ['multi', 'tri'], icon: SVG('<path d="M12 2.8a6.6 6.6 0 0 0-6.6 6.6c0 3.7 3.8 6.7 5.1 7.6h3c1.3-.9 5.1-3.9 5.1-7.6A6.6 6.6 0 0 0 12 2.8z"/><path d="M12 2.8c-1.9 2-2.7 4.4-2.7 6.9 0 2.5 1 5.1 1.2 7.3M12 2.8c1.9 2 2.7 4.4 2.7 6.9 0 2.5-1 5.1-1.2 7.3"/><rect x="10.2" y="19" width="3.6" height="2.6" rx=".7"/>') },
  wagons: { name: 'Wagons', m: null, families: ['multi', 'tri'], icon: SVG('<rect x="3" y="6.5" width="18" height="9.5" rx="2.2"/><path d="M7.5 6.5V4.5M16.5 6.5V4.5M3 11h18"/><circle cx="7.5" cy="18.6" r="1.8"/><circle cx="16.5" cy="18.6" r="1.8"/>') }
};
for (const k in KINDS) { J.ICON[k] = KINDS[k].icon; J.NAME[k] = KINDS[k].name; }
/* Anciens moteurs (registre du parc d'avant la refonte) */
const LEGACY = { coaster: 'tri', wheel: 'tri', train: 'ordre' };
const HELP = {
  tri: 'Touche ta réponse, ou glisse la carte dessus.',
  ordre: 'Touche l’étape qui vient ensuite.',
  multi: 'Touche les bonnes réponses.'
};

/* ───────── Registre ───────── */
const REG = {};
/* meta : { name, icon, families: ['tri'|'ordre'|'multi'], todo, help, doneText, seq, rest, multiStart, card, drag } (voir README) */
J.register = (kind, factory, meta = {}) => {
  if (typeof factory !== 'function') throw new Error('J.register : factory manquante pour ' + kind);
  const base = KINDS[kind] || {};
  const m = { ...base, ...meta };
  m.families = meta.families || (meta.family ? [meta.family] : base.families || ['tri']);
  REG[kind] = { kind, factory, meta: m };
  if (m.name) J.NAME[kind] = m.name;
  if (m.icon) J.ICON[kind] = m.icon;
};
J.has = (kind, family) => !!(REG[kind] && (!family || REG[kind].meta.families.includes(family)));
J.kinds = () => Object.keys(KINDS);
J.meta = kind => (REG[kind] && REG[kind].meta) || KINDS[kind] || null;
const familyOf = spec => spec.family || (spec.items ? 'ordre' : 'tri');
/* Consigne par défaut d'une attraction rejouée depuis la carte du parc */
J.todo = (kind, spec = {}) => {
  const m = REG[kind] && REG[kind].meta;
  if (m && m.todo) return m.todo;
  if (familyOf(spec) === 'ordre') return 'Pose les gares dans l’ordre du trajet.';
  return (spec.options || []).length === 2 ? 'Envoie chaque wagon sur la bonne voie.' : 'Fais monter chaque carte dans la bonne nacelle.';
};
/* Fabrique une attraction. Renvoie l'objet B des anciens moteurs : tri { el, body, vals, mark(bad, ok), lock(), reset() } ;
   ordre { el, body, order, flag(bad), lock() } ; multi { el, body, sel, mark(bad), lock(), reset() }.
   Repli : kind non enregistré (ou famille non prise en charge) → J.tri / J.order ; multi → null (x.multi garde son affichage actuel). */
J.make = (kind, spec = {}) => {
  const family = familyOf(spec), R = REG[kind];
  if (!R || !R.meta.families.includes(family)) {
    if (family === 'multi') return null;
    const s = { ...spec }; delete s.family;
    if (!LEGACY[kind]) s.attrKind = kind;
    return family === 'ordre' ? J.order(s) : J.tri(s);
  }
  return build(kind, R, family, spec);
};

/* ───────── Construction d'une attraction enregistrée ───────── */
function build(kind, R, family, spec0) {
  const meta = R.meta;
  const ev = family === 'ordre' ? 'order' : (spec0.ev || 'k2');
  const keyed = !!spec0.key;
  const name = fr(meta.name || J.name(kind) || kind), icon = meta.icon || J.icon(kind) || '';
  const decor = spec0.scene || {};
  /* Données normalisées (identifiants et valeurs en chaînes) */
  const options = family === 'tri' ? (spec0.options || []).map((o, i) => Array.isArray(o) ? { v: String(o[0]), t: o[1], i, x: o[2] } : { ...o, v: String(o.v), t: o.t, i }) : [];
  const rows = family === 'ordre' ? [] : (spec0.rows || []).map(r => Array.isArray(r) ? { id: String(r[0]), t: r[1] } : { ...r, id: String(r.id), t: r.t != null ? r.t : r.label });
  const items = family === 'ordre' ? (spec0.items || []).map(i => Array.isArray(i) ? { id: String(i[0]), t: i[1] } : { ...i, id: String(i.id) }) : [];
  const N = family === 'ordre' ? items.length : rows.length;
  const seq = family === 'tri' && meta.seq !== false && spec0.seq !== false;
  const restV = family === 'tri' && (spec0.rest != null || meta.rest != null) ? String(spec0.rest != null ? spec0.rest : meta.rest) : null;
  /* La solution n'est lue qu'au moment de juger (certaines missions la définissent après l'appel) */
  const keyOf = () => {
    const k = typeof spec0.key === 'function' ? spec0.key() : spec0.key;
    if (family === 'tri') { const o = {}; for (const i in k || {}) o[String(i)] = String(k[i]); return o; }
    return (k || []).map(String);
  };
  const rowOf = id => rows.find(r => r.id === String(id));
  const itemOf = id => items.find(i => i.id === String(id));
  const optOf = v => options.find(o => o.v === String(v));
  const label = v => fr((optOf(v) || {}).t || '');
  /* Choix par carte (scene.choices = { id: [valeurs] }) : seules ces options sont proposées et acceptées pour cette carte */
  const choices = id => { const c = decor.choices && id != null && decor.choices[id]; return c ? c.map(String).map(optOf).filter(Boolean) : options; };
  const helpTxt = spec0.help || meta.help || HELP[family];
  const doneTxt = spec0.doneText ?? meta.doneText ?? (keyed ? 'Tout est en place.' : family === 'multi' ? '' : 'Tout est placé : vérifie.');
  const btnTxt = spec0.btn || (family === 'multi' ? 'Valider' : family === 'ordre' ? 'Vérifier l’ordre' : 'Vérifier');
  const rap = spec0.rappel ? [].concat(spec0.rappel) : null;
  if (P.scr) P.scr('jeu', { type: name, attr: kind, family, title: spec0.title || '', intro: spec0.intro || '',
    ...(family === 'tri' ? { options: options.map(o => o.t), rows: rows.map(r => r.t + (r.sub ? ' — ' + r.sub : '')) } : family === 'ordre' ? { items: items.map(i => i.t) } : { options: rows.map(r => r.t) }) });

  /* Coque d'écran : en-tête (nom, icône, progression), titre, scène (zone de jeu), carte en cours, options, aide */
  const el = h(`<div class="attr-host"><div class="attr-root attr-${kind} fam-${family}${keyed ? ' keyed' : ''}${rap ? ' has-rap' : ''}" data-attr="${esc(kind)}" role="group" aria-label="${esc(name + (spec0.title ? ' : ' + fr(spec0.title) : ''))}">
    <div class="attr-head"><span class="attr-name">${icon}<span>${esc(name)}</span></span><span class="attr-prog j-prog" role="img" aria-label="0 sur ${N}"></span></div>
    ${spec0.title ? `<h3 class="attr-title">${esc(fr(spec0.title))}</h3>` : ''}${spec0.intro ? `<p class="attr-intro">${esc(fr(spec0.intro))}</p>` : ''}
    <div class="attr-scene"></div>
    <div class="attr-slot"><div class="attr-card" hidden></div><div class="attr-end" hidden>${doneTxt ? `<p class="attr-done">${esc(fr(doneTxt))}</p>` : ''}${keyed ? '' : `<div class="attr-end-b">${family !== 'multi' ? `<button class="attr-review" type="button">${family === 'ordre' ? 'Revoir l’ordre' : 'Revoir mes choix'}</button>` : ''}<button class="cta dark attr-go j-go" type="button">${esc(fr(btnTxt))}</button></div>`}</div></div>
    <div class="attr-opts"></div>
    <p class="attr-help">${esc(fr(helpTxt))}</p>
    ${rap ? '<button class="attr-rappel" type="button" aria-expanded="false">Rappel</button>' : ''}
    <div class="attr-pop" role="dialog" hidden></div>
  </div></div>`);
  const root = el.firstElementChild;
  const scene = $('.attr-scene', root), card = $('.attr-card', root), end = $('.attr-end', root), opts = $('.attr-opts', root), help = $('.attr-help', root), pop = $('.attr-pop', root);
  const go = $('.attr-go', root), prog = $('.attr-prog', root), slot = $('.attr-slot', root);
  /* Vue de la factory (remplie après sa création ; vide tant qu'elle s'exécute) */
  let V = {};

  /* État */
  const vals = {}, left = rows.map(r => r.id);                              // tri
  const placed = [], tray = family === 'ordre' ? (spec0.start || items.map(i => i.id)).map(String) : [];   // ordre
  const startOn = id => !!meta.multiStart && family === 'multi';
  const sel = new Set(family === 'multi' && meta.multiStart ? rows.map(r => r.id) : []), touched = new Set();   // multi
  let locked = false, busy = false, probing = false, ended = false, errors = 0, marks = { bad: new Set(), ok: new Set() };
  const L = {};
  const on = (name, fn) => { (L[name] = L[name] || []).push(fn); };
  const emit = (name, a) => (L[name] || []).forEach(f => { try { f(a); } catch (e) { console.error(e); } });

  const pending = () => family === 'tri' ? left.slice() : family === 'ordre' ? tray.slice() : rows.map(r => r.id).filter(id => !touched.has(id));
  const current = () => family === 'tri' && seq ? (left[0] || null) : null;
  const values = () => family === 'tri' ? { ...vals } : family === 'ordre' ? placed.slice() : [...sel];
  const complete = () => {
    if (family === 'tri') return !left.length;
    if (family === 'ordre') return !tray.length;
    if (!keyed) return false;
    const want = new Set(keyOf()); return rows.every(r => sel.has(r.id) === want.has(r.id));
  };

  /* Progression : ampoules de l'en-tête (12 au plus) */
  let dotsN = -1;
  function setProgress() {
    let k = 0, n = N;
    if (family === 'tri') k = N - left.length;
    else if (family === 'ordre') k = placed.length;
    else if (keyed) { let want; try { want = new Set(keyOf()); } catch (e) { return; } const need = rows.filter(r => want.has(r.id) !== startOn(r.id)); n = need.length; k = need.filter(r => sel.has(r.id) === want.has(r.id)).length; }
    else { n = 0; }
    if (dotsN !== n) { dotsN = n; prog.innerHTML = '<i></i>'.repeat(Math.min(n, 12)); prog.hidden = !n; }
    if (n) J.progress(root, k, n);
  }

  /* ───────── Jugement : bon choix accepté, mauvais choix expliqué par la mission (essai à blanc) ───────── */
  const judge = (sim, c) => {
    probing = true;
    try { return spec0.probe ? spec0.probe(sim, c) : P.probe ? P.probe(ev + '.check', family === 'ordre' ? { order: sim } : { values: sim }) : undefined; }
    catch (e) { console.error(e); return undefined; }
    finally { probing = false; }
  };
  const targetOf = (id, v) => {
    if (V.target) { const t = V.target(id, v); if (t !== undefined) return t; }
    if (family === 'tri') return v == null ? null : (root.querySelector(`button[data-v="${CSS.escape(String(v))}"]:not([disabled])`) || root.querySelector(`[data-v="${CSS.escape(String(v))}"]`));
    return root.querySelector(`button[data-id="${CSS.escape(String(id))}"]:not([disabled])`) || root.querySelector(`[data-id="${CSS.escape(String(id))}"]`);
  };
  /* Un choix (toucher, glisser, clavier ou test) : le SEUL chemin pour jouer. Renvoie 'ok' | 'no' | 'busy' | 'ignored' | 'locked'. */
  async function choose(id, v, info = {}) {
    if (locked) return 'locked';
    if (busy) return 'busy';
    id = id == null ? null : String(id);
    if (family === 'tri') {
      if (id == null) return 'ignored';
      if (v == null) return take(id);
      v = String(v);
      if (!optOf(v)) return 'ignored';
      if (vals[id] !== undefined) { if (keyed || vals[id] === v) return 'ignored'; takeTri(id, false); }
      if (!left.includes(id) || (seq && left[0] !== id)) return 'ignored';
      if (!choices(id).some(o => o.v === v)) return 'ignored';
      let ok = true;
      if (keyed) { ok = keyOf()[id] === v; if (!ok) ok = judge({ ...keyOf(), [id]: v }, { id, v }) === true; }
      return play(ok, id, v, info, () => placeTri(id, v));
    }
    if (family === 'ordre') {
      if (!tray.includes(id)) return (!keyed && placed.includes(id)) ? take(id) : 'ignored';
      let ok = true;
      if (keyed) {
        const want = keyOf(); ok = want[placed.length] === id;
        if (!ok) ok = judge(placed.concat([id], want.filter(x => !placed.includes(x) && x !== id)), { id, k: placed.length }) === true;
      }
      return play(ok, id, placed.length, info, () => placeOrd(id));
    }
    /* multi : v = true (retenir / taper) ou false (lâcher / écarter) */
    if (!rowOf(id)) return 'ignored';
    const want = !!v; if (sel.has(id) === want) return 'ignored';
    let ok = true;
    if (keyed) {
      const key = keyOf(); ok = key.includes(id) === want;
      if (!ok) { const sim = new Set(key); if (want) sim.add(id); else sim.delete(id); ok = judge([...sim], { id, v: want }) === true; }
    }
    return play(ok, id, want, info, () => toggleMulti(id, want));
  }
  async function play(ok, id, v, info, apply) {
    busy = true;
    J.fx.buzz(ok ? 'ok' : 'no');
    if (ok) {
      if (!fast()) await bounded(V.good ? V.good(id, v, info) : defGood(id, v, info), 450);
      busy = false;
      const t = targetOf(id, v);
      apply();
      if (keyed) J.fx.win(t && t.isConnected ? t : (card.hidden ? root : card));
      if (complete() || autoRest()) finish();
      return 'ok';
    }
    errors++;
    if (P.X) P.X.streak = 0;
    announce(noText(id, v));
    if (!fast()) await bounded(V.bad ? V.bad(id, v, info) : defBad(id, v, info), 400);
    busy = false;
    emit('change');
    return 'no';
  }
  const noText = (id, v) => family === 'tri' ? `Pas « ${label(v)} » pour « ${fr(rowOf(id).t)} ».` : family === 'ordre' ? `${fr(itemOf(id).t)} : pas encore.` : `${fr(rowOf(id).t)} : pas celle-là.`;
  /* Option par défaut (attractions sans ordre, ex. tape-taupe : les cartes non tapées vont dans `rest`) */
  function autoRest() {
    if (family !== 'tri' || restV == null || !keyed || !left.length) return false;
    const k = keyOf(); if (!left.every(id => k[id] === restV)) return false;
    left.slice().forEach(id => placeTri(id, restV, true));
    return true;
  }
  function placeTri(id, v, silentFx) {
    const i = left.indexOf(id); if (i < 0) return;
    left.splice(i, 1); vals[id] = v;
    if (V.placed) V.placed(id, v);
    setProgress();
    const nx = current();
    if (!silentFx) announce(`${keyed ? 'Juste. ' : ''}« ${fr(rowOf(id).t)} » : ${label(v)}. ${nx ? `Carte ${N - left.length + 1} sur ${N} : ${fr(rowOf(nx).t)}` : left.length ? '' : fr(doneTxt)}`);
    showCurrent();
    emit('change');
    if (spec0.onPick) spec0.onPick({ row: id, value: v }); else act(ev + '.pick', { row: id, value: v });
  }
  function placeOrd(id) {
    tray.splice(tray.indexOf(id), 1); placed.push(id);
    if (V.placed) V.placed(id, placed.length - 1);
    setProgress();
    announce(`Étape ${placed.length} : ${fr(itemOf(id).t)}.`);
    showCurrent(); emit('change');
    act('order.change', { order: placed.slice() });
  }
  function toggleMulti(id, want) {
    if (want) sel.add(id); else sel.delete(id);
    touched.add(id); marks.bad.delete(id);
    if (V.placed) V.placed(id, want);
    setProgress(); emit('change');
    announce(`${fr(rowOf(id).t)} : ${want ? 'retenue' : 'écartée'}.`);
  }
  /* Reprendre une carte (sans solution seulement) */
  function takeTri(id, silent) {
    if (vals[id] === undefined) return 'ignored';
    const v = vals[id]; delete vals[id]; left.unshift(id);
    marks.bad.delete(id); marks.ok.delete(id);
    if (V.unplaced) V.unplaced(id, v);
    ended = false; root.classList.remove('is-end'); showEnd(false);
    setProgress(); showCurrent(); emit('change');
    if (!silent) { if (spec0.onPick) spec0.onPick({ row: id, value: null }); else act(ev + '.pick', { row: id, value: null }); }
    return 'ok';
  }
  function takeOrd(id) {
    const i = placed.indexOf(id); if (i < 0) return 'ignored';
    placed.splice(i, 1); tray.push(id);
    if (V.unplaced) V.unplaced(id, i);
    root.classList.remove('is-end'); showEnd(false);
    setProgress(); showCurrent(); emit('change');
    act('order.change', { order: placed.slice() });
    return 'ok';
  }
  function take(id) {
    if (locked || busy || keyed) return locked ? 'locked' : busy ? 'busy' : 'ignored';
    id = String(id);
    return family === 'tri' ? takeTri(id, false) : family === 'ordre' ? takeOrd(id) : 'ignored';
  }

  /* ───────── Fin : avec la solution, la fête puis la validation ; sans, le bouton apparaît ───────── */
  function harvestNow(key) {
    const base = { family, title: spec0.title || '', intro: spec0.intro || '', why: spec0.why || null, ...(spec0.scene ? { scene: spec0.scene } : {}), ...(spec0.rappel ? { rappel: spec0.rappel } : {}), ...(spec0.rest != null ? { rest: spec0.rest } : {}), ...(spec0.seq != null ? { seq: spec0.seq } : {}) };
    if (family === 'tri') J.harvest(kind, { ...base, options: options.map(o => [o.v, o.t]), rows: rows.map(r => ({ id: r.id, t: r.t, ...(r.sub ? { sub: r.sub } : {}) })), key });
    else if (family === 'ordre') J.harvest(kind, { ...base, items: items.map(i => [i.id, i.t]), key });
  }
  async function finish() {
    if (locked) return;
    if (!keyed) { root.classList.add('is-end'); showEnd(true); return; }
    harvestNow(keyOf());
    busy = true; ended = true; root.classList.add('fete', 'is-end'); showEnd(true);
    if (!fast()) {
      /* Victoire : 1,8 s au plus, interrompue par un toucher */
      let stop; const cut = new Promise(r => { stop = r; root.addEventListener('pointerdown', r, { once: true, capture: true }); });
      await Promise.race([bounded(V.win ? V.win() : defWin(), 1800), cut]);
      root.removeEventListener('pointerdown', stop, { capture: true });
    }
    busy = false;
    check();
  }
  function check() {
    if (locked) return;
    let r;
    if (family === 'multi') r = spec0.check ? spec0.check([...sel]) : undefined;
    else if (family === 'ordre') r = spec0.check ? spec0.check(placed.slice()) : act('order.check', { order: placed.slice() });
    else r = spec0.check ? spec0.check({ ...vals }) : act(ev + '.check', { values: { ...vals } });
    if ((r === 'no' || r === false) && go) P.shake(go);
    return r;
  }
  function submit() {
    if (locked || busy) return locked ? 'locked' : 'busy';
    if (family === 'tri' && restV != null && left.length) left.slice().forEach(id => placeTri(id, restV, true));
    if (!complete() && family !== 'multi') { P.shake(end.hidden ? root : end); return 'no'; }
    return check();
  }
  if (go) go.addEventListener('click', () => submit());
  const showEnd = on1 => {
    const show = family === 'multi' ? !keyed || on1 : on1;
    end.hidden = !show;
    card.classList.toggle('is-gone', !!on1 && family === 'tri' && seq);
    slot.hidden = card.hidden && end.hidden;
  };

  /* ───────── Carte en cours (par défaut) ───────── */
  const cardHtml = (r, k) => `${J.rowIcon(r.t)}<b>${esc(fr(r.t))}</b>${r.sub ? `<small>${esc(fr(r.sub))}</small>` : ''}<em class="attr-k" aria-hidden="true">${k}/${N}</em>`;
  let useCard = false;
  function renderCard(id) {
    card.getAnimations().forEach(a => a.cancel());
    card.classList.remove('is-lifted', 'is-no');
    if (!id) { card.innerHTML = ''; card.removeAttribute('aria-label'); return; }
    const r = rowOf(id);
    card.innerHTML = cardHtml(r, N - left.length + 1);
    card.dataset.r = id;
    card.setAttribute('aria-label', `Carte ${N - left.length + 1} sur ${N} : ${fr(r.t)}${r.sub ? ', ' + fr(r.sub) : ''}`);
    if (!quick()) anim(card, [{ opacity: .35, transform: 'translateY(8px) scale(.97)' }, { opacity: 1, transform: 'none' }], 220);
  }
  /* La place de la carte est celle de la plus grande : rien ne saute d'une carte à l'autre */
  function measureCard() {
    if (!useCard || !card.offsetWidth) return;
    const m = h('<div class="attr-measure" aria-hidden="true"></div>'); card.appendChild(m);
    let max = 0; rows.forEach(r => { const c = h(`<div class="attr-card">${cardHtml(r, N)}</div>`); m.appendChild(c); max = Math.max(max, c.offsetHeight); });
    m.remove(); if (max) root.style.setProperty('--attr-card-h', max + 'px');
  }
  function showCurrent() {
    if (family === 'tri' && seq) {
      const id = current();
      if (V.show) V.show(id, N - left.length + 1, N); else if (useCard) renderCard(id);
    } else if (V.show) V.show(null);
    emit('card', current());
    requestAnimationFrame(() => requestAnimationFrame(budget));
  }

  /* ───────── Rendus par défaut (une attraction peut les remplacer) ───────── */
  function defGood(id, v, info) {
    const t = targetOf(id, v), box = t && (t.querySelector('.attr-box') || t);
    const a = [];
    if (box) a.push(anim(box, [{ transform: 'none' }, { transform: 'scale(1.06)' }, { transform: 'none' }], 300));
    if (useCard && family === 'tri' && info.via !== 'drag' && t) {
      const c = card.getBoundingClientRect(), b = t.getBoundingClientRect(), k = J.scaleOf(root) || 1;
      a.push(anim(card, [{ transform: 'none', opacity: 1 }, { transform: `translate(${(b.left + b.width / 2 - c.left - c.width / 2) / k}px, ${(b.top + b.height / 2 - c.top - c.height / 2) / k}px) scale(.3)`, opacity: 0 }], { duration: 280, fill: 'forwards' }));
    }
    return Promise.all(a);
  }
  function defBad(id, v, info) {
    const t = targetOf(id, v);
    if (t) { t.classList.add('is-no'); setTimeout(() => t.classList.remove('is-no'), calm() ? 900 : 600); }
    const a = [];
    if (useCard && family === 'tri' && info.via !== 'drag') { card.classList.add('is-no'); setTimeout(() => card.classList.remove('is-no'), 600); a.push(anim(card, [{ transform: 'none' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(-3px)' }, { transform: 'none' }], 320)); }
    else if (t) a.push(anim(t.querySelector('.attr-box') || t, [{ transform: 'none' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], 300));
    return Promise.all(a);
  }
  function defWin() {
    const ts = $$('button[data-v], button[data-id]', root).filter(t => t.offsetWidth).slice(0, 6);
    ts.forEach((t, i) => setTimeout(() => J.fx.sparks(t, 10), i * 120));
    return sleep(Math.min(1500, 450 + ts.length * 120));
  }

  /* Cibles par défaut : une par option (tri), par étape (ordre) ou par réponse (multi). Toutes des <button> de 44 pt au moins. */
  function buttons(box = opts, o = {}) {
    box.classList.add('attr-btns');
    const mk = (attrs, inner) => h(`<button class="attr-opt${o.cls ? ' ' + o.cls : ''}" type="button" ${attrs}><span class="attr-box">${inner}</span></button>`);
    let shown = '';
    const render = () => {
      box.innerHTML = '';
      if (family === 'tri') {
        const cur = current(), list = choices(cur);
        shown = list.map(x => x.v).join('|');
        box.dataset.n = list.length;
        for (const op of list) {
          const b = mk(`data-v="${esc(op.v)}"`, `${o.icon !== false ? J.optIcon(op.t) : ''}<span class="attr-lab">${esc(J.glue(fr(op.t)))}</span>${keyed ? '' : '<i class="attr-n" aria-hidden="true"></i>'}`);
          b.addEventListener('click', () => { const id = current(); if (id) choose(id, op.v, { via: 'tap', el: b }); });
          box.appendChild(b);
        }
      } else if (family === 'ordre') {
        box.dataset.n = items.length;
        for (const it of items) {
          const b = mk(`data-id="${esc(it.id)}"`, `<b class="attr-step" aria-hidden="true"></b><span class="attr-lab">${esc(fr(it.t))}</span>`);
          b.addEventListener('click', () => choose(it.id, null, { via: 'tap', el: b }));
          box.appendChild(b);
        }
      } else {
        box.dataset.n = rows.length;
        for (const r of rows) {
          const b = mk(`data-id="${esc(r.id)}" aria-pressed="${sel.has(r.id)}"`, `<span class="attr-lab">${esc(fr(r.t))}</span>`);
          b.addEventListener('click', () => choose(r.id, !sel.has(r.id), { via: 'tap', el: b }));
          box.appendChild(b);
        }
      }
      refresh();
      requestAnimationFrame(() => J.fitWords($$('.attr-lab', box)));
    };
    const refresh = () => {
      if (family === 'tri') {
        const cur = current();
        $$('button[data-v]', box).forEach(b => {
          const v = b.dataset.v, n = Object.values(vals).filter(x => x === v).length, i = $('.attr-n', b);
          if (i) { i.textContent = n || ''; i.hidden = !n; }
          b.disabled = locked || !cur;
          b.setAttribute('aria-label', `${label(v)}${!keyed && n ? ` (${n})` : ''}`);
          b.classList.toggle('is-lit', n > 0 || ended);
        });
      } else if (family === 'ordre') {
        $$('button[data-id]', box).forEach(b => {
          const id = b.dataset.id, k = placed.indexOf(id), it = itemOf(id);
          b.classList.toggle('is-placed', k >= 0); $('.attr-step', b).textContent = k >= 0 ? k + 1 : '';
          b.disabled = locked || (k >= 0 && keyed);
          b.classList.toggle('is-bad', marks.bad.has(String(k)));
          b.setAttribute('aria-label', k >= 0 ? `Étape ${k + 1} : ${fr(it.t)}${keyed ? '' : '. Toucher pour la retirer'}` : fr(it.t));
        });
        /* Les étapes posées passent devant, dans l'ordre : la file se lit de haut en bas */
        const bs = $$('button[data-id]', box); bs.sort((a, b) => rank(a) - rank(b)).forEach(b => box.appendChild(b));
      } else {
        $$('button[data-id]', box).forEach(b => {
          const id = b.dataset.id, onn = sel.has(id);
          b.setAttribute('aria-pressed', onn); b.disabled = locked || (keyed && touched.has(id));
          b.classList.toggle('is-bad', marks.bad.has(id));
        });
      }
    };
    const rank = b => { const k = placed.indexOf(b.dataset.id); return k >= 0 ? k : 1000 + items.findIndex(i => i.id === b.dataset.id); };
    on('card', () => { if (family === 'tri' && current() != null && choices(current()).map(x => x.v).join('|') !== shown) render(); else refresh(); });
    on('change', refresh);
    render();
    return { el: box, render, refresh };
  }

  /* ───────── Glisser (facultatif : le toucher suffit toujours) ─────────
     touch-action:none sur l'objet ; boîtes des cibles figées au début du geste ; dépôt = doigt relâché lentement sur une cible ;
     geste rapide : visé par l'angle (fling 'angle', par défaut), balayage gauche / droite ('sides') ou ignoré ('none'). */
  function liftClone(src, e) {
    const host = root.closest('.layer') || document.body, k = J.scaleOf(host) || 1, hr = host.getBoundingClientRect(), r = src.getBoundingClientRect();
    host.querySelectorAll(':scope > .attr-lift').forEach(x => x.remove());
    const f = src.cloneNode(true);
    ['data-r', 'data-v', 'data-id', 'tabindex', 'role', 'aria-label', 'hidden'].forEach(a => f.removeAttribute(a));
    f.setAttribute('aria-hidden', 'true'); f.classList.add('attr-lift', 'attr-' + kind + '-lift');
    Object.assign(f.style, { left: (r.left - hr.left) / k + 'px', top: (r.top - hr.top) / k + 'px', width: src.offsetWidth + 'px', height: src.offsetHeight + 'px', transformOrigin: `${((e.clientX - r.left) / k).toFixed(1)}px ${((e.clientY - r.top) / k).toFixed(1)}px` });
    host.appendChild(f); src.classList.add('is-lifted');
    return f;
  }
  function drag(src, o = {}) {
    src.classList.add('attr-grab'); src.style.touchAction = 'none';
    let boxes = [], f = null, over = null;
    const list = () => (o.targets ? o.targets() : $$('button[data-v]:not([disabled]), [data-drop]', root)).filter(t => t !== src && t.offsetWidth && !src.contains(t));
    const valOf = t => o.value ? o.value(t) : (t.dataset.v != null ? t.dataset.v : t.dataset.drop);
    const hit = (x, y) => { for (const b of boxes) if (x >= b.r.left - 6 && x <= b.r.right + 6 && y >= b.r.top - 6 && y <= b.r.bottom + 6) return b.t; return null; };
    const setOver = t => { if (over === t) return; if (over) over.classList.remove('is-over'); over = t; if (t) t.classList.add('is-over'); if (o.onOver) o.onOver(t ? valOf(t) : null); };
    const aim = (e, v) => {
      const sp = Math.hypot(v.x, v.y); let best = null, bs = .35;
      for (const b of boxes) {
        const dx = b.r.left + b.r.width / 2 - e.clientX, dy = b.r.top + b.r.height / 2 - e.clientY, d = Math.hypot(dx, dy) || 1;
        if (d > 460) continue;
        const ang = Math.acos(Math.max(-1, Math.min(1, (dx * v.x + dy * v.y) / (d * sp)))), tol = Math.atan2(Math.min(b.r.width, b.r.height) / 2, d);
        if (ang - tol < bs) { bs = ang - tol; best = b.t; }
      }
      return best;
    };
    const sides = v => { if (Math.abs(v.x) < Math.abs(v.y) * .6 || boxes.length < 2) return null; const s = boxes.slice().sort((a, b) => a.r.left - b.r.left); return (v.x < 0 ? s[0] : s[s.length - 1]).t; };
    const home = () => {
      const g = f; f = null; if (!g) return src.classList.remove('is-lifted');
      const done = () => { g.remove(); src.classList.remove('is-lifted'); };
      if (quick()) return done();
      anim(g, [{ translate: g.style.translate || '0px 0px', scale: g.style.scale || '1' }, { translate: '0px 0px', scale: '1' }], { duration: 320, easing: 'cubic-bezier(.3,1.3,.5,1)' }).then(done);
      g.style.translate = '0px 0px'; g.style.scale = '1';
    };
    const into = t => {
      const g = f; f = null; if (!g) return;
      const done = () => { g.remove(); src.classList.remove('is-lifted'); };
      if (quick() || !t || !t.isConnected) return done();
      const k = J.scaleOf(root) || 1, a = g.getBoundingClientRect(), b = t.getBoundingClientRect();
      const [tx, ty] = (g.style.translate || '0px 0px').split(' ').map(parseFloat);
      anim(g, [{ translate: `${tx || 0}px ${ty || 0}px`, scale: g.style.scale || '1', opacity: 1 }, { translate: `${(tx || 0) + (b.left + b.width / 2 - a.left - a.width / 2) / k}px ${(ty || 0) + (b.top + b.height / 2 - a.top - a.height / 2) / k}px`, scale: '.3', opacity: 0 }], { duration: 260, fill: 'forwards' }).then(done);
    };
    J.draggable(src, {
      can: () => !busy && !locked && (!o.can || o.can()),
      start: e => { boxes = list().map(t => ({ t, r: t.getBoundingClientRect() })); f = liftClone(src, e); if (o.onStart) o.onStart(); },
      move: (dx, dy, e) => {
        if (!f) return; const k = J.scaleOf(root) || 1;
        f.style.translate = `${(dx / k).toFixed(1)}px ${(dy / k).toFixed(1)}px`;
        const t = hit(e.clientX, e.clientY); setOver(t); f.style.scale = t ? '.82' : '1';
      },
      end: async (e, cancel, v) => {
        let t = over; setOver(null);
        /* Geste vif : visé par l'angle ; s'il ne vise rien et que le doigt est déjà sur une cible, c'est elle (fling 'none' : ignoré) */
        if (!cancel && v && Math.hypot(v.x, v.y) >= .45) { const fl = o.fling || 'angle'; t = fl === 'none' ? null : (fl === 'sides' ? sides(v) : aim(e, v)) || t; }
        const id = o.id ? o.id() : current();
        if (cancel || !t || id == null) { home(); return; }
        const r = await choose(id, valOf(t), { via: 'drag', el: t });
        if (r === 'ok') into(t); else { if (r === 'no' && f && !quick()) await anim(f, [{ rotate: '0deg' }, { rotate: '-4deg' }, { rotate: '3deg' }, { rotate: '0deg' }], 260); home(); }
      }
    });
  }

  /* Démonstration du geste : une fois par appareil, interrompue par un toucher ; jamais en mouvement réduit */
  function demo(play) { J.demo(kind, root, play); }
  function defDemo(D) {
    const t = $$('button[data-v]:not([disabled]), button[data-id]:not([disabled])', root)[0]; if (!t) return;
    const src = useCard && !card.hidden ? card : null;
    t.classList.add('is-over'); const t1 = setTimeout(() => t.classList.remove('is-over'), 1100);
    if (src) { const a = src.getBoundingClientRect(), b = t.getBoundingClientRect(), k = J.scaleOf(root) || 1; const to = `translate(${((b.left + b.width / 2 - a.left - a.width / 2) / k * .35).toFixed(1)}px, ${((b.top - a.top) / k * .35).toFixed(1)}px)`; D.anims.push(src.animate([{ transform: 'none' }, { transform: to, offset: .4 }, { transform: to, offset: .62 }, { transform: 'none' }], { duration: 1300, easing: 'cubic-bezier(.45,0,.25,1)' })); }
    D.end = () => { clearTimeout(t1); t.classList.remove('is-over'); };
  }

  /* ───────── Rappel (définitions de la leçon) et « Revoir mes choix » : un petit volet en verre clair ───────── */
  let popFor = null;
  function openPop(kindOf, html, from) {
    if (popFor === kindOf) return closePop();
    pop.innerHTML = `<div class="attr-pop-in">${html}</div><button class="attr-pop-x" type="button">Fermer</button>`;
    pop.hidden = false; popFor = kindOf; pop._from = from;
    if (from) from.setAttribute('aria-expanded', 'true');
    $('.attr-pop-x', pop).addEventListener('click', closePop);
    const f = $('button', pop); if (f) f.focus({ preventScroll: true });
  }
  function closePop() {
    if (!popFor) return; const from = pop._from;
    pop.hidden = true; pop.innerHTML = ''; popFor = null;
    if (from) { from.setAttribute('aria-expanded', 'false'); if (root.contains(document.activeElement) || document.activeElement === document.body) from.focus({ preventScroll: true }); }
  }
  pop.addEventListener('keydown', e => { if (e.key === 'Escape') closePop(); });
  const rapBtn = $('.attr-rappel', root);
  if (rapBtn) rapBtn.addEventListener('click', () => openPop('rappel', `<h4>Rappel</h4>${rap.map(x => Array.isArray(x) ? `<p><b>${esc(fr(x[0]))}</b> ${esc(fr(x[1]))}</p>` : `<p>${esc(fr(x))}</p>`).join('')}`, rapBtn));
  const revBtn = $('.attr-review', root);
  function review() {
    if (family === 'tri') {
      const groups = options.map(o => { const ids = Object.keys(vals).filter(id => vals[id] === o.v); return ids.length ? `<h4>${esc(fr(o.t))}</h4>${ids.map(id => `<button class="attr-pick${marks.bad.has(id) ? ' is-bad' : ''}" type="button" data-take="${esc(id)}" aria-label="${esc(fr(rowOf(id).t))}, dans « ${esc(fr(o.t))} ». Toucher pour la reprendre">${esc(fr(rowOf(id).t))}</button>`).join('')}` : ''; }).join('');
      openPop('review', groups || '<p>Aucune carte posée.</p>', revBtn);
    } else {
      openPop('review', placed.map((id, k) => `<button class="attr-pick${marks.bad.has(String(k)) ? ' is-bad' : ''}" type="button" data-take="${esc(id)}" aria-label="Étape ${k + 1} : ${esc(fr(itemOf(id).t))}. Toucher pour la retirer"><b>${k + 1}</b> ${esc(fr(itemOf(id).t))}</button>`).join('') || '<p>Aucune étape posée.</p>', revBtn);
    }
    $$('[data-take]', pop).forEach(b => b.addEventListener('click', () => { const r = take(b.dataset.take); if (r === 'ok') { closePop(); } }));
  }
  if (revBtn) revBtn.addEventListener('click', review);

  /* ───────── Objet B (contrat des anciens moteurs) ───────── */
  const B = { el, body: root, kind, family };
  if (family === 'tri') { B.vals = vals; B.values = vals; }
  if (family === 'ordre') B.order = placed;
  if (family === 'multi') B.sel = sel;
  /* Marque les cartes (sans solution) : justes, ou à revoir ; les erreurs reviennent sur la pile */
  B.mark = (bad, ok) => {
    if (probing) return;
    marks = { bad: new Set((bad || []).map(String)), ok: new Set((ok || []).map(String)) };
    if (V.mark) V.mark([...marks.bad], [...marks.ok]);
    emit('change');
    if (!marks.bad.size || family !== 'tri') { if (marks.bad.size) announce(`${marks.bad.size} réponse${marks.bad.size > 1 ? 's' : ''} à revoir.`); return; }
    const list = [...marks.bad].filter(id => vals[id] !== undefined);
    announce(`${list.length} carte${list.length > 1 ? 's' : ''} à revoir, revenue${list.length > 1 ? 's' : ''} sur la pile.`);
    setTimeout(() => { if (locked) return; closePop(); list.slice().reverse().forEach(id => takeTri(id, true)); }, fast() ? 0 : calm() ? 1400 : 900);
  };
  /* Ordre : positions fausses (sans solution) */
  B.flag = bad => { if (probing) return; marks = { bad: new Set((bad || []).map(String)), ok: new Set() }; if (V.flag) V.flag(bad || []); emit('change'); };
  B.lock = () => {
    if (probing) return;
    if (!keyed && !locked && complete()) harvestNow(family === 'tri' ? { ...vals } : placed.slice());
    locked = true; ended = true; closePop();
    root.classList.add('j-locked', 'fete', 'is-end');
    $$('button', root).forEach(b => { if (!b.classList.contains('attr-rappel')) b.disabled = true; });
    if (V.lock) V.lock();
    if (go) { go.disabled = false; go.textContent = fr('C’est juste'); go.tabIndex = -1; go.setAttribute('aria-disabled', 'true'); }
    emit('change');
  };
  B.reset = () => {
    if (probing) return;
    Object.keys(vals).forEach(k => delete vals[k]); left.length = 0; rows.forEach(r => left.push(r.id));
    placed.length = 0; tray.length = 0; (spec0.start || items.map(i => i.id)).forEach(id => tray.push(String(id)));
    sel.clear(); if (meta.multiStart) rows.forEach(r => sel.add(r.id)); touched.clear();
    marks = { bad: new Set(), ok: new Set() }; ended = false; closePop();
    root.classList.remove('fete', 'is-end'); showEnd(false);
    if (V.reset) V.reset();
    setProgress(); showCurrent(); emit('change');
  };
  B.draw = () => {};

  /* ───────── Contexte S donné à la factory ───────── */
  const S = {
    kind, family, ev, keyed, seq, spec: spec0, decor, name, meta,
    el, root, scene, card, opts, help,
    rows, options, items, vals, order: placed, sel,
    key: keyOf, pending, current, values, label, row: rowOf, item: itemOf, choices, rest: restV,
    choose, take, submit,
    on, buttons, drag, demo, target: targetOf,
    anim, shake: el2 => P.shake(el2), sparks: (el2, n, s) => J.fx.sparks(el2, n, s), win: el2 => J.fx.win(el2), buzz: k => J.fx.buzz(k), announce,
    fast, calm, quick, sleep, fit: els => J.fitWords([].concat(els)), progress: setProgress,
    get busy() { return busy; }, get locked() { return locked; }, get ended() { return ended; }, get errors() { return errors; }
  };
  V = R.factory(S) || {};

  /* Carte par défaut : tri à la file, quand la factory ne dessine pas sa propre carte */
  useCard = family === 'tri' && seq && !V.show && meta.card !== false;
  card.hidden = !useCard;
  if (useCard) {
    card.tabIndex = 0; card.setAttribute('role', 'group');
    if (meta.drag !== false) drag(card, { fling: meta.fling });
    card.addEventListener('keydown', e => {
      const ch = choices(current()); if (ch.length !== 2) return;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); choose(current(), ch[e.key === 'ArrowLeft' ? 0 : 1].v, { via: 'key' }); }
    });
  }
  /* Sans cible dessinée par la factory : une rangée de boutons, branchée sur S.choose */
  if (!opts.children.length && !$('button[data-v], button[data-id], [data-drop]', scene) && meta.buttons !== false) buttons(opts);
  if (!scene.children.length) scene.classList.add('is-empty');
  setProgress(); showEnd(false); showCurrent();
  if (V.draw) V.draw();

  /* Crochet de test commun : mêmes chemins de code qu'un toucher (S.choose) */
  root.__attr = {
    kind, family, keyed, seq, rest: restV, legacy: false,
    pending, values, options: () => family === 'tri' ? options.map(o => o.v) : family === 'ordre' ? items.map(i => i.id) : rows.map(r => r.id),
    busy: () => busy, done: () => locked || ended,
    target: (id, v) => targetOf(id == null ? null : String(id), v),
    answer: (id, v) => choose(id, v, { via: 'test' }),
    take: id => take(id),
    submit: () => { if (!go || end.hidden || locked) return false; go.click(); return true; },
    errors: () => errors
  };

  /* Mise en page : seulement au changement de largeur (rotation), jamais quand Pixel parle */
  let lastW = 0;
  const relayout = () => { const w = root.clientWidth; if (!w || w === lastW) return; lastW = w; measureCard(); J.fitWords($$('.attr-lab', root)); if (V.layout) V.layout(); budget(); };
  if (window.ResizeObserver) new ResizeObserver(() => requestAnimationFrame(relayout)).observe(root);
  requestAnimationFrame(relayout);
  /* Contrôle en développement : l'attraction tient dans son budget (aucun défilement pour jouer) */
  function budget() { if (!root.isConnected || !root.clientHeight) return; if (root.scrollHeight > root.clientHeight + 1) console.warn('PBQ attraction déborde', kind, root.scrollHeight, '>', root.clientHeight); }
  demo(V.demo || defDemo);
  return B;
}
})();
