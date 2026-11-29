/* Grande roue réparée (mission 105) : la roue ne sert plus à choisir, elle CALCULE.
   Ses nacelles sont les ventes de tBilletterie (couleur = Type_Billet, tickets = Quantite). Pour chaque question, on touche un calcul
   (« colonne + agrégation », option de la forme `agg:Colonne`) : la roue fait un tour, chaque nacelle qui passe au quai est comptée,
   et le moyeu affiche le résultat comme une carte Power BI (valeur + « Somme de Quantite »). Une erreur montre son résultat, faux pour la question.
   Une seule mécanique de rotation : une boucle requestAnimationFrame qui écrit l'angle à chaque image (aucune transition CSS sur les nacelles).
   scene (facultatif) : { choices: { id: [valeurs] }, ventes: [objets], color: 'Type_Billet', tickets: 'Quantite', idCol: 'ID_Vente', money: [colonnes en €] } */
(() => {
const P = window.PBQ, J = window.J;
if (!P || !J || !J.register) return;
const { esc, fr, h, eur, nfmt } = P;

const AGG = { sum: 'Somme', count: 'Nombre', countd: 'Nombre (distinct)', avg: 'Moyenne', max: 'Maximum', min: 'Minimum' };
const TEINTES = ['#4C9BE8', '#F07A5C', '#3FB592', '#7B5CF0', '#E0A526', '#E0679B'];
/* Géométrie de la roue (unités du viewBox 300 × 312) */
const CX = 150, CY = 148, R = 122;
const ease = p => p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
const parse = v => { const i = String(v).indexOf(':'); return i > 0 ? { agg: String(v).slice(0, i), col: String(v).slice(i + 1) } : null; };
const NS = 'http://www.w3.org/2000/svg';

J.register('roue', S => {
  const D = S.decor || {};
  const data = (D.ventes || (P.D && P.D.ventes) || []).slice(0, 24);
  const N = data.length;
  const colorCol = D.color || 'Type_Billet', tkCol = D.tickets || 'Quantite', idCol = D.idCol || 'ID_Vente';
  const money = D.money || ['Montant_TTC', 'Prix_Unitaire'];
  const types = [...new Set(data.map(r => r[colorCol]))];
  const colorOf = t => TEINTES[Math.max(0, types.indexOf(t)) % TEINTES.length];

  /* ───── Dessin : pieds, jante, rayons, ampoules, nacelles, quai ───── */
  const step = 360 / Math.max(1, N);
  const base = data.map((r, i) => i * step);
  let g = '';
  g += `<g class="attr-roue-legs"><path d="M${CX} ${CY} L${CX - 70} 306 M${CX} ${CY} L${CX + 70} 306"/><path class="thin" d="M${CX - 40} 236 H${CX + 40}"/><path class="ground" d="M${CX - 96} 307 H${CX + 96}"/></g>`;
  g += `<g class="attr-roue-quai"><rect x="${CX - 26}" y="296" width="52" height="7" rx="3.5"/><path d="M${CX - 5} 303 h10 l-5 5z"/></g>`;
  let w = `<circle class="attr-roue-rim" cx="${CX}" cy="${CY}" r="${R}"/><circle class="attr-roue-rim2" cx="${CX}" cy="${CY}" r="${R - 24}"/>`;
  for (const t of base) { const a = t * Math.PI / 180; w += `<line class="attr-roue-spoke" x1="${CX}" y1="${CY}" x2="${(CX - Math.sin(a) * R).toFixed(1)}" y2="${(CY + Math.cos(a) * R).toFixed(1)}"/>`; }
  const NB = Math.max(24, N * 2);
  for (let i = 0; i < NB; i++) { const a = Math.PI * 2 * (i + .5) / NB; w += `<circle class="attr-roue-bulb" cx="${(CX - Math.sin(a) * R).toFixed(1)}" cy="${(CY + Math.cos(a) * R).toFixed(1)}" r="2.6"/>`; }
  g += `<g class="attr-roue-wheel">${w}</g>`;
  /* Une nacelle : crochet, toit à la couleur du type de billet, caisse, et un ticket doré par billet */
  const TK = { 1: [[-3, 12.5]], 2: [[-7.5, 12.5], [1.5, 12.5]], 3: [[-7.5, 10], [1.5, 10], [-3, 15.5]], 4: [[-7.5, 10], [1.5, 10], [-7.5, 15.5], [1.5, 15.5]] };
  const nac = r => {
    const q = Math.max(0, Math.min(4, Math.round(+r[tkCol] || 0)));
    return `<g class="attr-roue-cab"><path class="hk" d="M0 0V6"/><rect class="rf" x="-12" y="5" width="24" height="5" rx="2.5" fill="${colorOf(r[colorCol])}"/><rect class="bd" x="-10.5" y="8" width="21" height="15.5" rx="3.5"/>${(TK[q] || []).map(([x, y]) => `<rect class="tk" x="${x}" y="${y}" width="6" height="4.2" rx="1"/>`).join('')}</g>`;
  };
  g += `<g class="attr-roue-cabs">${data.map(r => `<g class="attr-roue-nac">${nac(r)}</g>`).join('')}</g>`;

  const legend = `${types.map(t => `<span class="attr-roue-ty"><i style="background:${colorOf(t)}"></i>${esc(fr(t))}</span>`).join('')}
    <span class="attr-roue-rule"><svg viewBox="0 0 24 20"><rect x="3" y="2" width="18" height="4" rx="2" fill="#B5BCD3"/><rect x="4" y="5" width="16" height="13" rx="3" fill="#fff" stroke="#A9B1C8" stroke-width="1.4"/></svg><span>1\u00A0nacelle =\u00A01\u00A0vente</span></span>
    <span class="attr-roue-rule"><svg viewBox="0 0 24 20"><rect x="4" y="6" width="16" height="9" rx="2" fill="#F2C811" stroke="#B48A00" stroke-width="1.2"/><path d="M9 6v9" stroke="#B48A00" stroke-width="1" stroke-dasharray="1.5 1.5"/></svg><span>1\u00A0ticket =\u00A01\u00A0billet</span></span>`;
  S.scene.innerHTML = `<div class="attr-roue-sc">
    <div class="attr-roue-st" aria-hidden="true">
      <svg class="attr-roue-svg" viewBox="0 0 300 312" preserveAspectRatio="xMidYMid meet">${g}</svg>
      <div class="attr-roue-hub"><span class="attr-roue-note"></span><b class="attr-roue-val">?</b><span class="attr-roue-cap">Touche un calcul</span></div>
    </div>
    <div class="attr-roue-leg" aria-hidden="true">${legend}</div>
    <p class="sr-only">La roue porte les ${N} ventes de la table : une nacelle par vente, un ticket par billet.</p>
  </div>`;
  const $ = s => S.scene.querySelector(s), $$ = s => [...S.scene.querySelectorAll(s)];
  const wheel = $('.attr-roue-wheel'), nacs = $$('.attr-roue-nac'), cabs = $$('.attr-roue-cab'), bulbs = $$('.attr-roue-bulb');
  const hub = $('.attr-roue-hub'), hVal = $('.attr-roue-val'), hCap = $('.attr-roue-cap'), hNote = $('.attr-roue-note');

  /* ───── La rotation : une seule boucle, qui écrit l'angle de la roue et la place de chaque nacelle à chaque image ───── */
  let A = 0, job = null;
  function setAngle(a) {
    A = a;
    wheel.setAttribute('transform', `rotate(${a.toFixed(2)} ${CX} ${CY})`);
    for (let i = 0; i < nacs.length; i++) {
      const p = (base[i] + a) * Math.PI / 180;
      nacs[i].setAttribute('transform', `translate(${(CX - Math.sin(p) * R).toFixed(2)} ${(CY + Math.cos(p) * R).toFixed(2)})`);
    }
  }
  setAngle(0);

  /* ───── Le calcul : l'ordre de passage au quai, ce que compte chaque nacelle, le résultat final ───── */
  const isMoney = c => money.includes(c);
  const fmt = (n, c, avg) => {
    if (n == null || Number.isNaN(n)) return '—';
    if (isMoney(c)) return eur(n, avg || Math.round(n * 100) % 100 ? 2 : 0);
    return Number.isInteger(n) ? nfmt(n) : n.toLocaleString('fr-FR', { maximumFractionDigits: 2 }).replace(/[   ]/g, ' ');
  };
  function plan(v) {
    const q = parse(v), lab = S.label(v);
    if (!q || !AGG[q.agg] || !data.length || !(q.col in data[0])) return { lab, steps: [], val: '—', note: '', fin: [] };
    const { agg, col } = q;
    /* Angle à parcourir pour qu'une nacelle arrive au quai (en bas), roue tournée dans le sens inverse des aiguilles */
    const d = i => ((((base[i] + A) % 360) + 360) % 360);
    const order = data.map((r, i) => i).sort((a, b) => d(a) - d(b));
    const steps = [], seen = new Set(), fin = new Array(N).fill('');
    let s = 0, n = 0, best = null;
    for (const i of order) {
      const raw = data[i][col], has = raw !== null && raw !== undefined && raw !== '', x = +raw;
      let st = 'is-on', show;
      if (agg === 'sum') { s += has ? x : 0; show = fmt(s, col); }
      else if (agg === 'count') { n += has ? 1 : 0; show = nfmt(n); st = has ? 'is-on' : 'is-dup'; }
      else if (agg === 'countd') { if (has && !seen.has(raw)) { seen.add(raw); show = nfmt(seen.size); } else { st = 'is-dup'; show = nfmt(seen.size); } }
      else if (agg === 'avg') { s += has ? x : 0; n += has ? 1 : 0; show = fmt(s, col); }
      else { if (has && (best === null || (agg === 'max' ? x > best : x < best))) best = x; show = fmt(best, col); st = 'is-pass'; }
      steps.push({ i, d: d(i), st, show });
      fin[i] = st;
    }
    let val = steps.length ? steps[steps.length - 1].show : '—', note = '';
    if (agg === 'avg') { val = n ? fmt(s / n, col, true) : '—'; note = `${fmt(s, col)} ÷ ${n}`; }
    if (agg === 'max' || agg === 'min') {
      const top = data.map((r, i) => i).filter(i => +data[i][col] === best);
      top.forEach(i => { fin[i] = 'is-max'; });
      data.forEach((r, i) => { if (!top.includes(i)) fin[i] = ''; });
      note = top.length === 1 ? `Vente ${data[top[0]][idCol] || ''}`.trim() : `${top.length} ventes`;
    }
    if (agg === 'countd') note = `${seen.size} valeurs différentes`;
    return { lab, agg, col, steps, val, note, fin };
  }
  const STATES = ['is-on', 'is-dup', 'is-pass', 'is-max'];
  const cabState = (i, st) => { const c = cabs[i]; STATES.forEach(k => c.classList.toggle(k, k === st)); };
  const setHub = (val, note, cap) => { hVal.textContent = val; hNote.textContent = note || ''; if (cap != null) hCap.textContent = cap; };
  const finalState = pl => { pl.fin.forEach((st, i) => cabState(i, st)); setHub(pl.val, pl.note); };
  /* Un nouveau calcul interrompt le tour en cours : la roue repart de là où elle est */
  function stop() { if (job) { cancelAnimationFrame(job.raf); const j = job; job = null; j.res(); } }
  /* Un tour complet : chaque nacelle passe une fois au quai et compte. Mouvement réduit : rien ne tourne, le résultat s'affiche. */
  function spin(v, ok) {
    stop();
    const pl = plan(v);
    cabs.forEach((c, i) => cabState(i, ''));
    hub.classList.remove('is-ok', 'is-no'); hub.classList.add(ok ? 'is-ok' : 'is-no');
    setHub(pl.steps.length ? fmt(0, pl.agg === 'count' || pl.agg === 'countd' ? null : pl.col) : '—', '', pl.lab);
    if (pl.agg === 'max' || pl.agg === 'min') hVal.textContent = '…';
    if (S.quick() || !pl.steps.length) { finalState(pl); return Promise.resolve(); }
    const A0 = A, T = 1500, t0 = performance.now(), end = A0 - 360;
    let k = 0;
    return new Promise(res => {
      const tick = now => {
        if (!S.root.isConnected) { job = null; return res(); }
        const p = Math.min(1, (now - t0) / T), turned = 360 * ease(p);
        setAngle(A0 - turned);
        while (k < pl.steps.length && pl.steps[k].d <= turned + .01) { const s = pl.steps[k++]; cabState(s.i, s.st); hVal.textContent = s.show; }
        if (p < 1) { job.raf = requestAnimationFrame(tick); return; }
        job = null; setAngle(((end % 360) + 360) % 360); finalState(pl); res();
      };
      job = { raf: requestAnimationFrame(tick), res };
    });
  }
  const say = (v) => { const pl = plan(v); return `${pl.lab} : ${pl.val}.`; };
  const lightBulbs = () => { const done = S.rows.length - S.pending().length, lit = S.root.classList.contains('fete') ? bulbs.length : Math.round(done / Math.max(1, S.rows.length) * bulbs.length); bulbs.forEach((b, i) => b.classList.toggle('is-on', i < lit)); };

  /* ───── Les calculs proposés : trois boutons sous la carte (ceux de la question en cours) ───── */
  const split = t => { const s = fr(t), k = s.lastIndexOf(' de '); return k > 0 ? [s.slice(0, k), s.slice(k + 1)] : [s, '']; };
  /* Libellés sur une ligne : la police se resserre (jamais sous 10,5 px) avec 1 px de marge, pour qu'aucun mot ne touche le bord */
  function fitLabs(els) {
    for (const e of els) {
      if (!e.isConnected || !e.clientWidth) continue;
      e.style.fontSize = '';
      let fs = parseFloat(getComputedStyle(e).fontSize) || 13, guard = 12;
      const box = e.parentElement, cs = getComputedStyle(box), avail = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const k = (box.getBoundingClientRect().width / box.offsetWidth) || 1, rg = document.createRange(); rg.selectNodeContents(e);
      while (rg.getBoundingClientRect().width / k > avail - 1.5 && fs > 10.5 && guard--) { fs = Math.max(10.5, fs - .5); e.style.fontSize = fs + 'px'; }
    }
  }
  let shown = '';
  function render() {
    const cur = S.current(), list = S.choices(cur);
    const sig = list.map(o => o.v).join('|');
    /* Fin de partie : les trois derniers calculs restent (désactivés), la mise en page ne bouge pas */
    if (sig !== shown && (cur || !shown)) {
      shown = sig;
      S.opts.classList.add('attr-roue-opts');
      S.opts.dataset.n = Math.min(3, list.length);
      S.opts.innerHTML = list.map(o => { const [a, c] = split(o.t); return `<button class="attr-opt attr-roue-cpt" type="button" data-v="${esc(o.v)}" aria-label="${esc(fr(o.t))}"><span class="attr-box"><span class="attr-lab attr-roue-agg">${esc(a)}</span>${c ? `<span class="attr-lab attr-roue-col">${esc(c)}</span>` : ''}</span></button>`; }).join('');
      S.opts.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { const id = S.current(); if (id) S.choose(id, b.dataset.v, { via: 'tap', el: b }); }));
      requestAnimationFrame(() => fitLabs([...S.opts.querySelectorAll('.attr-lab')]));
    }
    S.opts.querySelectorAll('button').forEach(b => { b.disabled = S.locked || !cur; });
  }
  render();
  S.on('card', render);
  S.on('change', render);

  let jobLast = null;
  const flyToHub = () => {
    const c = S.card.getBoundingClientRect(), b = hub.getBoundingClientRect(), k = (S.root.getBoundingClientRect().width / S.root.offsetWidth) || 1;
    return S.anim(S.card, [{ transform: 'none', opacity: 1 }, { transform: `translate(${((b.left + b.width / 2 - c.left - c.width / 2) / k).toFixed(1)}px, ${((b.top + b.height / 2 - c.top - c.height / 2) / k).toFixed(1)}px) scale(.25)`, opacity: 0 }], { duration: 300, fill: 'forwards' });
  };
  return {
    layout: () => fitLabs([...S.opts.querySelectorAll('.attr-lab')]),
    /* Bon calcul : la question monte dans la roue, la roue tourne et compte (le tour continue pendant que la carte suivante arrive) */
    good: (id, v, info) => {
      const t = S.target(id, v), a = [];
      if (t) a.push(S.anim(t.querySelector('.attr-box') || t, [{ transform: 'none' }, { transform: 'scale(1.06)' }, { transform: 'none' }], 280));
      if (info.via !== 'drag') a.push(flyToHub());
      jobLast = spin(v, true);
      return Promise.all(a).then(() => S.sleep(120));
    },
    /* Mauvais calcul : la roue fait le même tour et affiche son résultat, faux pour cette question ; Pixel explique déjà */
    bad: (id, v, info) => {
      const t = S.target(id, v);
      if (t) { t.classList.add('is-no'); setTimeout(() => t.classList.remove('is-no'), S.calm() ? 900 : 600); }
      S.announce(`Résultat : ${say(v)}`);
      spin(v, false);
      if (info.via === 'drag') return S.sleep(200);
      S.card.classList.add('is-no'); setTimeout(() => S.card.classList.remove('is-no'), 600);
      return S.anim(S.card, [{ transform: 'none' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(-3px)' }, { transform: 'none' }], 320);
    },
    placed: (id, v) => { S.announce(`Résultat : ${say(v)}`); lightBulbs(); },
    reset: () => { stop(); cabs.forEach((c, i) => cabState(i, '')); hub.classList.remove('is-ok', 'is-no'); setHub('?', '', 'Touche un calcul'); shown = ''; render(); lightBulbs(); },
    lock: () => { lightBulbs(); },
    /* Victoire : le dernier tour se termine, toutes les ampoules et toutes les nacelles s'allument, gerbe autour du moyeu */
    win: async () => {
      if (jobLast) await Promise.race([jobLast, S.sleep(1200)]);
      lightBulbs();
      cabs.forEach((c, i) => { if (!c.classList.contains('is-max')) cabState(i, 'is-on'); });
      S.sparks(hub, 16, 1.2);
      return S.sleep(650);
    }
  };
}, { name: 'Grande roue', families: ['tri'], todo: 'Fais tourner la roue avec le bon calcul.', help: 'Touche un calcul : la roue compte pour toi.', doneText: 'La roue a fait tous les calculs.' });
})();
