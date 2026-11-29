/* Wagons (exercices) : une pile de wagons, une phrase par wagon ; on balaye chaque wagon vers la voie de gauche ou de droite.
   - Tri (registres à deux voies : K.matching / K2.sorter / K.jeu à deux options) : la voie de gauche = première option.
   - Multi (x.multi à affirmations longues) : Écarter (gauche) ou Garder (droite) ; la sélection rendue = les wagons gardés.
   Avec une solution, chaque wagon est jugé tout de suite et l'explication de la mission s'affiche ; sans solution, on trie tout
   puis on vérifie, et après une vérification fausse les wagons reviennent sur la pile (le choix d'avant reste indiqué).
   Pas de puces empilées sous les voies : un compteur par voie. Voir js/attr/README.md. */
(() => {
const P = window.PBQ, { esc, fr } = P, J = window.J;
const ARROW = { g: 'M10 3.5L5.5 8l4.5 4.5', d: 'M6 3.5L10.5 8 6 12.5' };
const icon = d => `<svg class="attr-wagons-fl" viewBox="0 0 16 16" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

J.register('wagons', S => {
  const multi = S.family === 'multi', keyed = S.keyed, N = S.rows.length;
  const labs = (S.decor.labels || ['Écarter', 'Garder']).map(fr);
  /* Les voies : [valeur, libellé]. Multi : 'non' = écarter, 'oui' = garder */
  const tracks = multi ? [['non', labs[0]], ['oui', labs[1]]] : S.options.map(o => [o.v, fr(o.t)]);
  const two = tracks.length === 2;
  const toBool = v => v === true || v === 'oui' || v === 'true';
  /* Ordre de la pile. Multi avec solution : le dernier wagon à garder passe en dernier (le socle conclut quand tous les gardés le sont) */
  let order = S.rows.map(r => r.id);
  if (multi && keyed) { const k = S.key(), last = [...order].reverse().find(id => k.includes(id)); if (last) order = order.filter(id => id !== last).concat(last); }
  const decided = new Map();          // multi : id → true (gardé) / false (écarté)
  const before = new Map();           // sans solution : le choix d'avant, rappelé quand le wagon revient sur la pile
  let busy = false, revue = new Set();
  const valOf = id => multi ? (decided.has(id) ? (decided.get(id) ? 'oui' : 'non') : undefined) : S.values()[id];
  const cur = () => multi ? (order.find(id => !decided.has(id)) || null) : S.current();
  const left = () => multi ? order.filter(id => !decided.has(id)).length : S.pending().length;

  /* 1. Décor : le quai (pile de wagons, wagon en cours), l'aiguillage dessiné ; les voies sont des <button data-v> */
  /* La file des wagons en attente (décor) : un wagon par carte, la locomotive en tête ; le wagon en cours est doré */
  const ids0 = S.rows.map(r => r.id), wq = Math.min(30, 236 / Math.max(1, N)), x0 = 150 - (N * wq) / 2 - 18;
  const file = ids0.map((id, i) => { const x = x0 + i * wq; return `<g class="wg-w" data-w="${esc(id)}"><rect x="${(x + 1.5).toFixed(1)}" y="50" width="${(wq - 3).toFixed(1)}" height="15" rx="3.5"/><circle cx="${(x + wq * .3).toFixed(1)}" cy="67.5" r="2.6"/><circle cx="${(x + wq * .7).toFixed(1)}" cy="67.5" r="2.6"/></g>`; }).join('');
  const lx = x0 + N * wq + 2;
  S.scene.innerHTML = `<div class="attr-wagons-gare">
    <div class="attr-wagons-auvent" aria-hidden="true"></div>
    <svg class="attr-wagons-file" viewBox="0 0 300 80" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
      <path class="wg-rail" d="M0 71H300"/>${file}
      <g class="wg-loco"><path d="M${lx.toFixed(1)} 65V46h16l10 9v10z"/><rect x="${(lx + 3).toFixed(1)}" y="38" width="5" height="8" rx="1"/><circle cx="${(lx + 6).toFixed(1)}" cy="67.5" r="3"/><circle cx="${(lx + 19).toFixed(1)}" cy="67.5" r="3"/></g>
    </svg>
    <div class="attr-wagons-quai"><div class="attr-wagons-pile" aria-hidden="true"><i></i><i></i></div>
      <div class="attr-card attr-wagons-carte" tabindex="0" role="group"></div>
      <div class="attr-wagons-vide" hidden><p></p>${!keyed ? '<button class="attr-wagons-revoir" type="button">Revoir mes choix</button>' : ''}</div></div>
    ${two ? `<svg class="attr-wagons-aig" viewBox="0 0 200 30" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M100 0V8C100 18 60 18 34 30M100 8C100 18 140 18 166 30"/></svg>` : ''}
  </div>`;
  const carte = S.scene.querySelector('.attr-wagons-carte'), pile = S.scene.querySelector('.attr-wagons-pile');
  const vide = S.scene.querySelector('.attr-wagons-vide'), revoir = S.scene.querySelector('.attr-wagons-revoir');
  S.opts.innerHTML = tracks.map(([v, t], i) => `<button class="attr-wagons-voie" type="button" data-v="${esc(v)}" data-side="${two ? (i ? 'd' : 'g') : ''}" aria-label="${esc(t)}">
    <span class="attr-wagons-boite">${two && !i ? icon(ARROW.g) : ''}<span class="attr-lab">${esc(J.glue(t))}</span>${two && i ? icon(ARROW.d) : ''}<i class="attr-wagons-n" aria-hidden="true" hidden></i></span></button>`).join('');
  S.opts.dataset.n = tracks.length;
  const voies = [...S.opts.querySelectorAll('button[data-v]')];
  const voie = v => voies.find(b => b.dataset.v === String(multi ? (toBool(v) ? 'oui' : 'non') : v)) || null;

  /* 2. Le wagon en cours (sa place est celle du plus grand : rien ne saute d'un wagon à l'autre) */
  /* Un mot composé (« au-dessus ») ne se coupe pas au trait d'union */
  const nbh = t => String(t).replace(/(\p{L})-(\p{L})/gu, '$1\u2011$2');
  const cardHtml = (r, k) => `<b>${esc(nbh(fr(r.t)))}</b>${r.sub ? `<small>${esc(fr(r.sub))}</small>` : ''}<em class="attr-k" aria-hidden="true">${k}/${N}</em><span class="attr-wagons-tag" aria-hidden="true"></span>`;
  function measure() {
    if (!carte.offsetWidth) return;
    const m = document.createElement('div'); m.className = 'attr-measure'; m.setAttribute('aria-hidden', 'true'); carte.parentNode.appendChild(m);
    let max = 0; S.rows.forEach(r => { const c = document.createElement('div'); c.className = 'attr-card attr-wagons-carte'; c.innerHTML = cardHtml(r, N); m.appendChild(c); max = Math.max(max, c.offsetHeight); });
    m.remove(); if (max) S.root.style.setProperty('--wagons-h', max + 'px');
  }
  function show(anim) {
    const id = cur();
    carte.getAnimations().forEach(a => a.cancel());
    carte.classList.remove('is-no', 'is-lifted', 'is-revue');
    carte.hidden = !id; vide.hidden = !!id;
    pile.dataset.n = Math.min(2, Math.max(0, left() - 1));
    if (!id) {
      carte.removeAttribute('aria-label');
      vide.querySelector('p').textContent = fr(S.locked || S.ended ? (S.spec.doneText || 'Tous les wagons sont aiguillés.') : keyed ? 'Tous les wagons sont aiguillés.' : multi ? 'Tout est trié : valide, ou revois tes choix.' : 'Tout est trié : vérifie, ou revois tes choix.');
      if (revoir) revoir.hidden = S.locked || (!multi);
    } else {
      const r = S.row(id), k = N - left() + 1, was = before.get(id);
      carte.innerHTML = cardHtml(r, k); carte.dataset.r = id;
      carte.classList.toggle('is-revue', revue.has(id));
      const tag = carte.querySelector('.attr-wagons-tag'); tag.textContent = revue.has(id) ? 'À revoir' : ''; tag.hidden = !revue.has(id);
      carte.setAttribute('aria-label', `Wagon ${k} sur ${N} : ${fr(r.t)}${was !== undefined ? `. Avant : ${(tracks.find(t => t[0] === was) || [])[1] || ''}` : ''}`);
      if (anim && !S.quick()) S.anim(carte, [{ opacity: .3, transform: 'translateX(-26px)' }, { opacity: 1, transform: 'none' }], 240);
    }
    sync();
  }
  function sync() {
    const id = cur(), was = id != null ? before.get(id) : undefined;
    S.scene.querySelectorAll('.wg-w').forEach(g => { const w = g.dataset.w; g.classList.toggle('is-cur', w === id); g.classList.toggle('is-parti', valOf(w) !== undefined); });
    voies.forEach(b => {
      const n = (multi ? order : Object.keys(S.values())).filter(x => valOf(x) === b.dataset.v).length, i = b.querySelector('.attr-wagons-n');
      i.textContent = n; i.hidden = !n;
      b.disabled = S.locked || !id;
      b.classList.toggle('is-avant', was !== undefined && was === b.dataset.v);
      b.setAttribute('aria-label', `${(tracks.find(t => t[0] === b.dataset.v) || [])[1]}${n ? ` (${n})` : ''}`);
    });
  }

  /* 3. Décider : le seul chemin (toucher, glisser, clavier, test). Multi : quand le choix ne change pas la sélection du socle
        (écarter un wagon jamais gardé), le jugement se fait ici, avec la même explication de la mission (essai à blanc). */
  async function decide(id, v, info = {}) {
    if (id == null || busy || S.busy || S.locked || id !== cur()) return 'ignored';
    if (!multi) { const r = await S.choose(id, v, info); if (r === 'ok') revue.delete(id); return r; }
    const keep = toBool(v), inSel = S.values().includes(id);
    if (keep !== inSel) {
      const r = await S.choose(id, keep, info);
      if (r === 'ok') { decided.set(id, keep); revue.delete(id); if (!S.locked && !S.ended) show(true); }
      return r;
    }
    /* Choix sans effet sur la sélection : jugé ici */
    busy = true;
    let ok = true;
    if (keyed) {
      ok = S.key().includes(id) === keep;
      if (!ok) {
        const sim = new Set(S.key()); if (keep) sim.add(id); else sim.delete(id);
        try { ok = (S.spec.probe ? S.spec.probe([...sim], { id, v: keep }) : P.probe ? P.probe(S.ev + '.check', { values: [...sim] }) : undefined) === true; } catch (e) { console.error(e); ok = false; }
      }
    }
    S.buzz(ok ? 'ok' : 'no');
    if (!ok) {
      if (P.X) P.X.streak = 0;
      S.announce(`${fr(S.row(id).t)} : pas sur cette voie.`);
      await Promise.race([V.bad(id, keep, info), S.sleep(460)]);
      busy = false; sync();
      return 'no';
    }
    await Promise.race([V.good(id, keep, info), S.sleep(510)]);
    decided.set(id, keep); revue.delete(id);
    if (keyed) { const t = voie(keep); J.fx.win(t && t.isConnected ? t : S.root); }
    const nx = cur();
    S.announce(`${keyed ? 'Juste. ' : ''}${fr(S.row(id).t)} : ${keep ? labs[1] : labs[0]}.${nx ? ` Wagon ${N - left() + 1} sur ${N} : ${fr(S.row(nx).t)}` : ''}`);
    busy = false;
    show(true);
    /* Dernier wagon jugé ici : la partie se conclut (avec la solution) */
    if (!nx && keyed && !S.ended && !S.locked) { await V.win(); S.submit(); }
    return 'ok';
  }
  voies.forEach(b => b.addEventListener('click', () => decide(cur(), b.dataset.v, { via: 'tap', el: b })));
  carte.addEventListener('keydown', e => {
    if (!two || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
    e.preventDefault(); decide(cur(), tracks[e.key === 'ArrowLeft' ? 0 : 1][0], { via: 'key' });
  });
  /* Revoir (sans solution) : tous les wagons reviennent sur la pile ; le choix d'avant reste indiqué sur sa voie */
  function backToPile(mark) {
    if (S.locked) return;
    if (multi) { decided.forEach((v, id) => before.set(id, v ? 'oui' : 'non')); decided.clear(); }
    else Object.entries(S.values()).forEach(([id, v]) => { before.set(id, v); S.take(id); });
    if (mark) revue = new Set(mark);
    show(true);
  }
  if (revoir) revoir.addEventListener('click', () => backToPile());
  /* Multi sans solution : après « Valider » faux, la pile revient (l'explication de Pixel reste sous les yeux) */
  const go = S.root.querySelector('.attr-go');
  if (multi && !keyed && go) go.addEventListener('click', () => setTimeout(() => { if (!S.locked && P.X) backToPile(); }, S.fast() ? 0 : 900));
  /* Multi : un choix passé directement par le socle (crochet de test, hors du wagon en cours) est repris dans la pile */
  let lastSel = new Set(multi ? S.values() : []);
  S.on('change', () => {
    if (!multi) return sync();
    const sel = new Set(S.values());
    order.forEach(id => { if (sel.has(id) !== lastSel.has(id)) decided.set(id, sel.has(id)); });
    lastSel = sel; show(false);
  });

  /* 4. Glisser le wagon (le toucher suffit toujours) : un double suit le doigt ; lâcher lent sur une voie, ou balayage gauche / droite */
  let f = null, boxes = [], over = null, last = [0, 0];
  const host = () => S.root.closest('.layer') || document.body;
  const setOver = t => { if (over === t) return; if (over) over.classList.remove('is-over'); over = t; if (t) t.classList.add('is-over'); };
  const home = () => { const g = f; f = null; carte.classList.remove('is-lifted'); if (!g) return; if (S.quick()) return g.remove(); S.anim(g, [{ translate: g.style.translate || '0px 0px', rotate: g.style.rotate || '0deg' }, { translate: '0px 0px', rotate: '0deg' }], { duration: 300, easing: 'cubic-bezier(.3,1.3,.5,1)' }).then(() => g.remove()); g.style.translate = '0px 0px'; g.style.rotate = '0deg'; };
  const into = t => { const g = f; f = null; if (!g) return; if (S.quick() || !t.isConnected) return g.remove(); const k = J.scaleOf(S.root) || 1, a = g.getBoundingClientRect(), b = t.getBoundingClientRect(), [tx, ty] = (g.style.translate || '0px 0px').split(' ').map(parseFloat);
    S.anim(g, [{ translate: `${tx || 0}px ${ty || 0}px`, scale: '1', opacity: 1 }, { translate: `${(tx || 0) + (b.left + b.width / 2 - a.left - a.width / 2) / k}px ${(ty || 0) + (b.top + b.height / 2 - a.top - a.height / 2) / k}px`, scale: '.3', opacity: 0 }], { duration: 240, fill: 'forwards' }).then(() => g.remove()); };
  carte.style.touchAction = 'none'; carte.classList.add('attr-grab');
  J.draggable(carte, {
    can: () => !busy && !S.busy && !S.locked && cur() != null,
    start: e => {
      last = [0, 0];
      boxes = voies.filter(t => !t.disabled && t.offsetWidth).map(t => ({ t, r: t.getBoundingClientRect() }));
      const H = host(), k = J.scaleOf(H) || 1, hr = H.getBoundingClientRect(), r = carte.getBoundingClientRect();
      H.querySelectorAll(':scope > .attr-wagons-lift').forEach(x => x.remove());
      f = carte.cloneNode(true); ['tabindex', 'role', 'aria-label', 'data-r'].forEach(a => f.removeAttribute(a)); f.setAttribute('aria-hidden', 'true');
      f.classList.add('attr-lift', 'attr-wagons-lift');
      Object.assign(f.style, { left: (r.left - hr.left) / k + 'px', top: (r.top - hr.top) / k + 'px', width: carte.offsetWidth + 'px', height: carte.offsetHeight + 'px' });
      H.appendChild(f); carte.classList.add('is-lifted');
    },
    move: (dx, dy, e) => {
      if (!f) return; const k = J.scaleOf(S.root) || 1;
      last = [dx / k, dy / k];
      f.style.translate = `${(dx / k).toFixed(1)}px ${(dy / k).toFixed(1)}px`; f.style.rotate = `${Math.max(-8, Math.min(8, dx / k * .05)).toFixed(1)}deg`;
      const x = e.clientX, y = e.clientY, t = (boxes.find(b => x >= b.r.left - 6 && x <= b.r.right + 6 && y >= b.r.top - 6 && y <= b.r.bottom + 6) || {}).t || null;
      setOver(t);
    },
    end: async (e, cancel, v) => {
      let t = over; setOver(null);
      if (!cancel && v && Math.hypot(v.x, v.y) >= .45) t = two && Math.abs(v.x) >= Math.abs(v.y) * .6 ? voies[v.x < 0 ? 0 : 1] : null;
      /* Balayage lent mais franc (le wagon a quitté le quai d’un tiers de sa largeur, à l'horizontale) : la voie de ce côté */
      else if (!cancel && !t && two && Math.abs(last[0]) > carte.offsetWidth * .33 && Math.abs(last[0]) > Math.abs(last[1]) * 1.2) t = voies[last[0] < 0 ? 0 : 1];
      if (cancel || !t || t.disabled) return home();
      const r = await decide(cur(), t.dataset.v, { via: 'drag', el: t });
      if (r === 'ok') into(t); else { if (r === 'no' && f && !S.quick()) await S.anim(f, [{ rotate: '0deg' }, { rotate: '-4deg' }, { rotate: '3deg' }, { rotate: '0deg' }], 260); home(); }
    }
  });

  /* 5. Rendus propres aux wagons */
  const V = {
    show: () => show(true),
    target: (id, v) => (id != null && String(id) === cur() && v != null) ? voie(v) : null,
    good(id, v, info = {}) {
      const t = voie(v), a = [];
      if (t) a.push(S.anim(t.querySelector('.attr-wagons-boite'), [{ transform: 'none' }, { transform: 'scale(1.05)' }, { transform: 'none' }], 260));
      if (info.via !== 'drag' && t && !carte.hidden) {
        const c = carte.getBoundingClientRect(), r = t.getBoundingClientRect(), k = J.scaleOf(S.root) || 1;
        a.push(S.anim(carte, [{ transform: 'none', opacity: 1 }, { transform: `translate(${(r.left + r.width / 2 - c.left - c.width / 2) / k}px, ${(r.top + r.height / 2 - c.top - c.height / 2) / k}px) scale(.3) rotate(${t.dataset.side === 'g' ? -10 : 10}deg)`, opacity: 0 }], { duration: 280, fill: 'forwards' }));
      }
      return Promise.all(a);
    },
    /* Mauvaise voie : l'aiguillage refuse, le wagon recule sur le quai et reste là */
    bad(id, v, info = {}) {
      const t = voie(v), a = [];
      if (t) { t.classList.add('is-no'); setTimeout(() => t.classList.remove('is-no'), S.calm() ? 900 : 600); }
      S.scene.querySelector('.attr-wagons-gare').classList.add('is-stop'); setTimeout(() => S.scene.querySelector('.attr-wagons-gare').classList.remove('is-stop'), S.calm() ? 900 : 600);
      if (info.via !== 'drag') {
        carte.classList.add('is-no'); setTimeout(() => carte.classList.remove('is-no'), 600);
        const dir = t && t.dataset.side === 'g' ? -1 : 1;
        a.push(S.anim(carte, [{ transform: 'none' }, { transform: `translateX(${dir * 16}px) rotate(${dir * 2}deg)`, offset: .3 }, { transform: `translateX(${-dir * 6}px)`, offset: .65 }, { transform: 'none' }], 340));
      }
      return Promise.all(a);
    },
    placed() { if (multi) show(false); },
    unplaced() { sync(); },
    mark(bad) { revue = new Set(bad.map(String)); if (multi && bad.length) backToPile(bad); else show(false); },
    reset() { decided.clear(); before.clear(); revue.clear(); lastSel = new Set(multi ? S.values() : []); show(false); },
    lock() { sync(); show(false); },
    layout() { measure(); },
    /* Victoire : les deux convois s'allument, étincelles sur les compteurs */
    win() {
      show(false);
      voies.forEach((b, i) => setTimeout(() => S.sparks(b, 10), i * 160));
      return S.sleep(S.calm() ? 500 : 900);
    },
    demo(D) {
      const b = voies[voies.length - 1]; if (!b || carte.hidden) return;
      const c = carte.getBoundingClientRect(), r = b.getBoundingClientRect(), k = J.scaleOf(S.root) || 1, dx = ((r.left + r.width / 2) - (c.left + c.width / 2)) / k * .4;
      b.classList.add('is-over'); const t1 = setTimeout(() => b.classList.remove('is-over'), 1100);
      D.anims.push(carte.animate([{ transform: 'none' }, { transform: `translateX(${dx.toFixed(1)}px) rotate(3deg)`, offset: .4 }, { transform: `translateX(${dx.toFixed(1)}px) rotate(3deg)`, offset: .62 }, { transform: 'none' }], { duration: 1300, easing: 'cubic-bezier(.45,0,.25,1)' }));
      D.end = () => { clearTimeout(t1); b.classList.remove('is-over'); };
    }
  };
  /* Crochet de test : pour Multi, « répondre » passe aussi par decide() quand c'est le wagon en cours */
  queueMicrotask(() => {
    const A = S.root.__attr; if (!A) return;
    const ab = A.busy; A.busy = () => busy || ab();
    if (multi) { const ans = A.answer; A.answer = (id, v) => String(id) === cur() ? decide(String(id), v, { via: 'test' }) : ans(id, v); }
  });
  show(false);
  return V;
}, { name: 'Wagons', families: ['tri', 'multi'], card: false, buttons: false, todo: 'Envoie chaque wagon sur la bonne voie.', help: 'Balaye le wagon, ou touche une voie.' });
})();
