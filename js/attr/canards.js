/* Pêche aux canards (mission 106) : combien de lignes aura le tableau ? Les canards du bassin sont les ventes de tBilletterie.
   Trois cannes portent un nombre ; on pêche celle qui donne le bon nombre de lignes. Après chaque choix, les canards se regroupent
   en radeaux selon les champs du tableau (un radeau = une ligne) : la granularité se voit. Mauvaise canne : la pancarte montre l'écart
   (« 4 radeaux, pas 20 lignes »). Mode « total » : chaque radeau porte sa moyenne, la pancarte montre la ligne Total recalculée.
   scene : { peche: { id: { par: ['Type_Billet', 'Canal'], total?: { col: 'Montant_TTC' } } }, choices: { id: [valeurs] }, ventes? }
   Valeur d'une option : un nombre de lignes ('20') ou, en mode total, un montant ('65.5'). */
(() => {
const P = window.PBQ, J = window.J;
if (!P || !J || !J.register) return;
const { esc, fr, eur, nfmt } = P;

const DUCK = '<svg viewBox="0 0 40 32" aria-hidden="true"><path class="b" d="M7 19c0 6.2 6 10 14.5 10S35 25.6 35 20.2c0-2.6-1.7-4-4-4h-4.4a7.4 7.4 0 1 0-10.6.4H11c-2.4 0-4 1.2-4 3.4z"/><path class="bk" d="M26.6 9.6h6.6l-2.6 3.2h-4z"/><circle class="e" cx="22.6" cy="8.6" r="1.4"/><path class="w" d="M14 20.6c2.6 2.6 7 2.8 9.6.4"/></svg>';
const ROD = '<svg viewBox="0 0 24 44" aria-hidden="true"><path d="M3 42L19 3" stroke="#8A5A2B" stroke-width="2.4" stroke-linecap="round"/><path d="M19 3v26" stroke="#7D86A3" stroke-width="1" stroke-dasharray="2 2"/><circle cx="19" cy="31" r="4.2" fill="#fff" stroke="#E5484D" stroke-width="1.4"/><path d="M14.8 31h8.4" stroke="#E5484D" stroke-width="1.4"/></svg>';

J.register('canards', S => {
  const D = S.decor || {}, PE = D.peche || {};
  const data = (D.ventes || (P.D && P.D.ventes) || []).slice(0, 24);
  const N = data.length;
  const money = id => !!(id && PE[id] && PE[id].total);
  const fmtV = (v, m) => m ? eur(+v, Number.isInteger(+v) ? 0 : 2) : nfmt(+v);
  /* Les radeaux d'une carte : regroupement des ventes par les champs du tableau (seules les combinaisons qui existent) */
  function rafts(id) {
    const cfg = PE[id] || {}, by = cfg.par || [];
    const keyOf = r => by.length ? by.map(c => r[c]).join(' · ') : '';
    const m = new Map();
    data.forEach((r, i) => { const k = keyOf(r); if (!m.has(k)) m.set(k, []); m.get(k).push(i); });
    let list = [...m.entries()].map(([k, idx]) => ({ k, idx }));
    if (by.length === 1 && data.length && typeof data[0][by[0]] === 'number') list.sort((a, b) => +a.k - +b.k);
    if (cfg.total) { const c = cfg.total.col; list.forEach(g => { g.avg = g.idx.reduce((s, i) => s + (+data[i][c] || 0), 0) / g.idx.length; }); }
    const tot = cfg.total ? data.reduce((s, r) => s + (+r[cfg.total.col] || 0), 0) / Math.max(1, N) : null;
    return { list, tot, by, total: !!cfg.total };
  }

  /* ───── Décor : la pancarte, le bassin (canards et radeaux), les cannes ───── */
  S.scene.innerHTML = `<div class="attr-canards-sc">
    <div class="attr-canards-bassin" aria-hidden="true">
      <p class="attr-canards-panc"><span>${N} canards : les ${N} ventes</span></p>
      <div class="attr-canards-eau"><div class="attr-canards-rafts"></div>${data.map((r, i) => `<span class="attr-canards-c" data-i="${i}"><i>${DUCK}</i></span>`).join('')}</div>
    </div>
    <div class="attr-canards-cannes"></div>
    <p class="sr-only attr-canards-sr"></p>
  </div>`;
  const $ = s => S.scene.querySelector(s), $$ = s => [...S.scene.querySelectorAll(s)];
  const eau = $('.attr-canards-eau'), raftBox = $('.attr-canards-rafts'), panc = $('.attr-canards-panc'), cannes = $('.attr-canards-cannes'), sr = $('.attr-canards-sr');
  const ducks = $$('.attr-canards-c');

  /* ───── Positions : en vrac au départ, puis radeau par radeau (une grille de radeaux, une grille de canards par radeau) ───── */
  let layoutNow = null, pos = [];
  const place = (anim) => {
    const W = eau.clientWidth, H = eau.clientHeight; if (!W || !H) return;
    const ds = Math.max(18, Math.min(34, Math.floor(Math.min(W / 6.2, H / 4.6))));
    const next = [];
    raftBox.innerHTML = '';
    if (!layoutNow) {
      /* En vrac : 5 × 4 avec un léger décalage, comme des canards qui flottent */
      const cols = 5, rows = Math.ceil(N / cols);
      data.forEach((r, i) => { const c = i % cols, l = Math.floor(i / cols); next[i] = [(c + .5) * W / cols - ds / 2 + ((l % 2) ? ds * .25 : -ds * .2), (l + .5) * H / rows - ds / 2 + ((c % 2) ? ds * .15 : -ds * .1)]; });
    } else {
      const { list } = layoutNow, k = list.length;
      const cols = k > 8 ? 5 : k > 6 ? 4 : k > 3 ? Math.ceil(k / 2) : k, rows = Math.ceil(k / cols);
      const cw = W / cols, ch = H / rows, two = layoutNow.by.length > 1 || layoutNow.total, lab = k > 8 ? 0 : two ? 42 : 28;
      /* Une seule taille de canard pour tous les radeaux (celle du plus chargé), planches alignées en bas de chaque rangée */
      const big = Math.max(...list.map(g => g.idx.length)), bi = Math.min(3, big), br = Math.ceil(big / bi);
      const d = Math.max(12, Math.min(ds, (cw - 14) / bi, (ch - lab - 16) / br));
      list.forEach((g, gi) => {
        const c = gi % cols, l = Math.floor(gi / cols), n = g.idx.length;
        const inner = Math.min(3, n), irows = Math.ceil(n / inner);
        const rw = inner * d + 8, rh = irows * d * .82 + 10;
        const yOff = rows === 1 ? Math.max(0, (ch - (br * d * .82 + 10 + lab + 16)) / 2) : 0;
        const x0 = c * cw + (cw - rw) / 2, y0 = l * ch + (ch - lab - (lab ? 0 : 12)) - rh + 9 - yOff;
        const raft = document.createElement('div');
        raft.className = 'attr-canards-raft' + (lab ? '' : ' is-mini');
        raft.style.cssText = `left:${x0.toFixed(1)}px; top:${(y0 + rh - 9).toFixed(1)}px; width:${rw.toFixed(1)}px`;
        if (lab) { const t = document.createElement('b'); t.style.maxWidth = (cw - 4).toFixed(0) + 'px'; t.innerHTML = String(g.k || 'Total').split(' · ').concat(g.avg != null ? [eur(g.avg, 2)] : []).map(x => esc(fr(x))).join('<br>'); raft.appendChild(t); }
        raftBox.appendChild(raft);
        g.idx.forEach((i, j) => { const ic = j % inner, ir = Math.floor(j / inner); next[i] = [x0 + 4 + ic * d + (d - ds) / 2, y0 + ir * d * .82 + (d - ds) / 2]; });
        g.size = d;
      });
    }
    ducks.forEach((el, i) => {
      const [x, y] = next[i], g = layoutNow && layoutNow.list.find(g => g.idx.includes(i)), sc = g ? Math.min(1, g.size / ds) : 1;
      const to = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${sc.toFixed(3)})`;
      el.style.width = el.style.height = ds + 'px';
      if (anim && pos[i] && pos[i] !== to) S.anim(el, [{ transform: pos[i] }, { transform: to }], { duration: 520 + (i % 5) * 30 });
      el.style.transform = to; pos[i] = to;
    });
  };
  /* Le bassin se redessine seulement quand la largeur change (rotation), jamais quand Pixel parle */
  requestAnimationFrame(() => place(false));

  /* ───── Les cannes de la carte en cours : trois boutons, un nombre chacun ───── */
  let shown = '';
  function render() {
    const cur = S.current(), list = S.choices(cur), sig = list.map(o => o.v).join('|');
    if (sig !== shown && (cur || !shown)) {
      shown = sig;
      const m = money(cur);
      cannes.classList.toggle('is-eur', m);
      cannes.innerHTML = list.map(o => { return `<button class="attr-canards-canne" type="button" data-v="${esc(o.v)}" aria-label="${esc(fr(o.t))}"><span class="attr-canards-boite"><span class="attr-canards-rod">${ROD}</span><b class="attr-lab">${esc(fmtV(o.v, m))}</b><small>${m ? 'total' : +o.v > 1 ? 'lignes' : 'ligne'}</small></span></button>`; }).join('');
      cannes.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { const id = S.current(); if (id) S.choose(id, b.dataset.v, { via: 'tap', el: b }); }));
    }
    cannes.querySelectorAll('button').forEach(b => { b.disabled = S.locked || !cur; });
  }
  render(); S.on('card', render); S.on('change', render);

  /* ───── La pêche : la canne plonge, les canards se regroupent, la pancarte compare ───── */
  let fished = null, said = '';
  function fish(id, v, ok, anim = true) {
    const R = rafts(id); layoutNow = R; place(anim); fished = id;
    const k = R.list.length;
    const txt = R.total
      ? (ok ? `Total : ${eur(R.tot, 2)}, recalculé sur les ${N} ventes` : `Total : ${eur(R.tot, 2)}, pas ${fmtV(v, true)}`)
      : (ok ? `${k} radeau${k > 1 ? 'x' : ''} = ${k} ligne${k > 1 ? 's' : ''}` : `${k} radeau${k > 1 ? 'x' : ''}, pas ${fmtV(v)} lignes`);
    panc.className = `attr-canards-panc ${ok ? 'is-ok' : 'is-no'}`;
    panc.firstElementChild.textContent = txt;
    sr.textContent = said = `${txt}.`;
    if (!ok) S.announce(said);
    const b = S.target(id, v), rod = b && b.querySelector('.attr-canards-rod');
    return rod ? S.anim(rod, [{ transform: 'none' }, { transform: 'rotate(18deg) translateY(4px)', offset: .45 }, { transform: 'none' }], 380) : Promise.resolve();
  }
  return {
    layout: () => place(false),
    good: (id, v, info) => {
      const a = [fish(id, v, true)];
      if (info.via !== 'drag') a.push(S.anim(S.card, [{ opacity: 1 }, { opacity: .4 }], { duration: 240, fill: 'forwards' }));
      return Promise.all(a);
    },
    bad: (id, v, info) => {
      const t = S.target(id, v);
      if (t) { t.classList.add('is-no'); setTimeout(() => t.classList.remove('is-no'), S.calm() ? 900 : 600); }
      const a = [fish(id, v, false)];
      if (info.via !== 'drag') { S.card.classList.add('is-no'); setTimeout(() => S.card.classList.remove('is-no'), 600); a.push(S.anim(S.card, [{ transform: 'none' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(-3px)' }, { transform: 'none' }], 320)); }
      return Promise.all(a);
    },
    /* L'état final (radeaux, pancarte, annonce) ne dépend pas de l'animation : en mode rapide, good() n'est pas joué */
    placed: (id, v) => { if (fished !== id) fish(id, v, true, false); S.announce(said); },
    reset: () => { fished = null; layoutNow = null; panc.className = 'attr-canards-panc'; panc.firstElementChild.textContent = `${N} canards : les ${N} ventes`; shown = ''; render(); place(false); },
    /* Victoire : la ola des canards (chaque canard saute à son tour) */
    win: () => {
      ducks.forEach((d, i) => S.anim(d.firstElementChild, [{ transform: 'none' }, { transform: 'translateY(-10px) rotate(-8deg)', offset: .4 }, { transform: 'none' }], { duration: 420, delay: i * 45 }));
      S.sparks(panc, 10, .8);
      return S.sleep(420 + N * 45);
    }
  };
}, { name: 'Pêche aux canards', families: ['tri'], todo: 'Pêche le bon nombre de lignes.', help: 'Touche une canne, ou glisse la carte dessus.', doneText: 'Toutes les lignes sont pêchées.' });
})();
