/* Palais des glaces (mission 204) : « Compare les deux reflets, puis choisis l'étiquette ». Famille Tri, mode d'emploi : js/attr/README.md.
   Deux temps, carte par carte (l'ordre des cartes peut être mélangé au rejeu) :
   - une paire de lignes dans deux miroirs : doublon de contenu, collision d'identifiant ou répétition légitime ?
     Toucher les miroirs fait apparaître = ou ≠ en face de chaque champ (l'outil du raisonnement, jamais obligatoire) ;
   - Supprimer les doublons sur telles colonnes : combien de reflets disparaissent ? La galerie montre les paires du fichier,
     les colonnes comparées s'allument, les reflets retirés se fêlent.
   scene : { fields: [noms], pairs: { id: [gauche, droite] } (valeurs alignées sur fields ; '' = champ absent),
             compare: { id: [index des champs comparés] } (cartes « combien partent ? »), gallery: [ids des paires montrées en galerie],
             mini: [[index affichés par ligne de mini-miroir]…], miniPrefix: ['', '', 'ligne '], ask: 'question des cartes compare', stamps: { valeur: 'tampon' }, choices } */
(() => {
const { esc, fr } = window.PBQ;
const J = window.J;
const NB = ' ';
const CREST = '<svg viewBox="0 0 40 12" aria-hidden="true"><path d="M2 11c6 0 8-9 18-9s12 9 18 9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="20" cy="4" r="2.4" fill="currentColor"/></svg>';

J.register('glaces', S => {
  const D = S.decor || {};
  const F = D.fields || [], P = D.pairs || {}, C = D.compare || {}, G = D.gallery || [];
  const mini = D.mini || [[0], F.length > 2 ? [1] : [], F.length > 1 ? [F.length - 1] : []].filter(x => x.length);
  /* Groupes de champs couverts par chaque ligne d'un mini-miroir (de son premier index au premier de la suivante) */
  const groups = mini.map((m, i) => { const a = m[0], b = i < mini.length - 1 ? mini[i + 1][0] : F.length; const g = []; for (let k = a; k < b; k++) g.push(k); return g; });
  const has = (row, k) => row && row[k] !== '' && row[k] != null;
  const eq = (p, k) => String(P[p][0][k]) === String(P[p][1][k]);                 // la comparaison respecte les majuscules
  const shown = p => F.map((f, k) => k).filter(k => has(P[p][0], k) || has(P[p][1], k));
  const cmpOf = id => C[id] ? C[id].map(Number) : null;
  const same = (p, cmp) => cmp.every(k => !has(P[p][0], k) && !has(P[p][1], k) || eq(p, k));
  /* Mode d'une carte : galerie (compare sans paire), paire (avec ou sans compare), texte seul (sans décor) */
  const modeOf = id => P[id] ? 'pair' : (C[id] && G.length ? 'galerie' : 'texte');
  const stamp = v => fr((D.stamps && D.stamps[v]) || S.label(v));
  const say = (p, cmp) => { const ks = (cmp || shown(p)).filter(k => has(P[p][0], k) || has(P[p][1], k)); const d = ks.filter(k => !eq(p, k)).map(k => F[k]), s = ks.filter(k => eq(p, k)).map(k => F[k]); return `${s.length ? `Identiques : ${s.join(', ')}.` : ''} ${d.length ? `Différents : ${d.join(', ')}.` : 'Rien ne diffère.'}`.trim(); };

  S.scene.innerHTML = '<div class="attr-glaces-salle"></div>';
  /* Étiquettes de la carte en cours (les deux temps n'ont pas les mêmes) ; en fin de partie, les dernières restent en place */
  const opts = S.opts; let shownOpts = '';
  const syncOpts = () => opts.querySelectorAll('button').forEach(b => { b.disabled = S.locked || S.current() == null; });
  function drawOpts(id) {
    if (id != null) {
      const list = S.choices(id), k = list.map(o => o.v).join('|');
      if (k !== shownOpts) {
        shownOpts = k; opts.classList.add('attr-btns'); opts.dataset.n = list.length;
        opts.innerHTML = list.map(o => `<button class="attr-opt" type="button" data-v="${esc(o.v)}" aria-label="${esc(fr(o.t))}"><span class="attr-box"><span class="attr-lab">${esc(J.glue(fr(o.t)))}</span></span></button>`).join('');
        opts.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { const c = S.current(); if (c != null) S.choose(c, b.dataset.v, { via: 'tap', el: b }); }));
        requestAnimationFrame(() => S.fit([...opts.querySelectorAll('.attr-lab')]));
      }
    }
    syncOpts();
  }
  drawOpts(S.current());
  S.on('change', syncOpts);
  const salle = S.scene.firstElementChild;
  let cur = null, revealed = false;

  const pairHtml = id => {
    const cmp = cmpOf(id), ks = shown(id), L = P[id][0], R = P[id][1];
    const off = k => cmp && !cmp.includes(k);
    const lab = `Deux reflets. À gauche : ${ks.map(k => `${F[k]} ${L[k]}`).join(', ')}. À droite : ${ks.map(k => `${F[k]} ${R[k]}`).join(', ')}. Touche pour comparer.`;
    return `${cmp && D.ask ? `<p class="attr-glaces-question">${esc(fr(D.ask))}</p>` : ''}
      <button class="attr-glaces-paire" type="button" data-cmp="1" style="--r:${ks.length}" aria-label="${esc(fr(lab))}">
        <span class="attr-glaces-cadre g" aria-hidden="true"><i class="attr-glaces-crete">${CREST}</i><i class="attr-glaces-reflet"></i></span>
        <span class="attr-glaces-cadre d" aria-hidden="true"><i class="attr-glaces-crete">${CREST}</i><i class="attr-glaces-reflet"></i><i class="attr-glaces-fele"></i></span>
        ${ks.map((k, i) => `<span class="attr-glaces-v g${eq(id, k) ? '' : ' is-diff'}${off(k) ? ' is-off' : ''}" style="grid-row:${i + 2}" aria-hidden="true">${esc(fr(String(L[k])))}</span><span class="attr-glaces-f${eq(id, k) ? '' : ' is-diff'}${off(k) ? ' is-off' : ''}" style="grid-row:${i + 2}" aria-hidden="true"><em>${esc(fr(F[k]))}</em><i>${eq(id, k) ? '=' : '≠'}</i></span><span class="attr-glaces-v d${eq(id, k) ? '' : ' is-diff'}${off(k) ? ' is-off' : ''}" style="grid-row:${i + 2}" aria-hidden="true">${esc(fr(String(R[k])))}</span>`).join('')}
        <span class="attr-glaces-tampon" aria-hidden="true"></span>
      </button>`;
  };
  const galHtml = id => {
    const cmp = cmpOf(id);
    const line = (p, side, gi) => `<span class="attr-glaces-l${groups[gi].some(k => cmp.includes(k)) ? '' : ' is-off'}">${esc(fr(((D.miniPrefix || [])[gi] || '') + mini[gi].map(k => String(P[p][side][k])).filter(Boolean).join(' · ')))}</span>`;
    const lab = `Supprimer les doublons. Colonnes comparées : ${cmp.map(k => F[k]).join(', ')}. ${G.map(p => `Paire ${P[p][0][0]} et ${P[p][1][0]} : ${say(p, cmp)}`).join(' ')}`;
    return `${D.ask ? `<p class="attr-glaces-question">${esc(fr(D.ask))}</p>` : ''}
      <div class="attr-glaces-galerie" role="img" aria-label="${esc(fr(lab))}" style="--n:${G.length}">${G.map(p => `
        <div class="attr-glaces-duo" data-p="${esc(p)}">
          <span class="attr-glaces-mini g">${mini.map((m, gi) => line(p, 0, gi)).join('')}</span>
          <span class="attr-glaces-signes">${groups.map(g => `<i class="${g.some(k => cmp.includes(k)) ? '' : 'is-off'}${g.every(k => eq(p, k)) ? '' : ' is-diff'}">${g.every(k => eq(p, k)) ? '=' : '≠'}</i>`).join('')}</span>
          <span class="attr-glaces-mini d">${mini.map((m, gi) => line(p, 1, gi)).join('')}<i class="attr-glaces-fele" aria-hidden="true"></i></span>
          <b class="attr-glaces-moins" aria-hidden="true">−1</b>
        </div>`).join('')}
        <span class="attr-glaces-tampon" aria-hidden="true"></span>
      </div>`;
  };
  /* Une carte, une scène : paire de miroirs, galerie, ou rien (la carte suffit) */
  function render(id) {
    cur = id; revealed = false;
    const m = id == null ? 'vide' : modeOf(id);
    salle.dataset.mode = m;
    salle.classList.remove('is-cmp', 'is-done', 'is-wave');
    salle.innerHTML = m === 'pair' ? pairHtml(id) : m === 'galerie' ? galHtml(id) : '';
    const b = salle.querySelector('.attr-glaces-paire');
    if (b) b.addEventListener('click', () => { if (!flush()) reveal(true); });
  }
  /* Après une bonne réponse, la scène résolue reste un instant (tampon, reflets fêlés) ; tout geste l'interrompt */
  let later = null, solved = false;
  function flush() {
    if (!later) return false;
    clearTimeout(later.t); const id = later.id; later = null;
    render(id); S.anim(salle, [{ opacity: 0 }, { opacity: 1 }], 240);
    return true;
  }
  /* Comparer : = ou ≠ apparaît en face de chaque champ */
  function reveal(user) {
    if (revealed || cur == null || !P[cur]) { if (user && P[cur]) S.announce(fr(say(cur, cmpOf(cur)))); return; }
    revealed = true; salle.classList.add('is-cmp');
    const b = salle.querySelector('.attr-glaces-paire');
    if (b) b.setAttribute('aria-label', fr(`Reflets comparés. ${say(cur, cmpOf(cur))}`));
    if (user) {
      S.announce(fr(say(cur, cmpOf(cur))));
      S.anim(salle.querySelectorAll('.attr-glaces-reflet')[0], [{ opacity: 0, transform: 'translateX(-60%)' }, { opacity: .9, offset: .5 }, { opacity: 0, transform: 'translateX(60%)' }], 520);
      S.anim(salle.querySelectorAll('.attr-glaces-reflet')[1], [{ opacity: 0, transform: 'translateX(-60%)' }, { opacity: .9, offset: .5 }, { opacity: 0, transform: 'translateX(60%)' }], 520);
    }
  }
  S.on('card', id => {
    drawOpts(id);
    if (later) { clearTimeout(later.t); later = null; }
    if (id === cur) return;
    if (id == null) { solved = false; return; }               // fin : la dernière scène reste
    if (solved && !S.fast()) { solved = false; later = { id, t: setTimeout(flush, S.calm() ? 1300 : 1100) }; return; }
    solved = false; render(id); S.anim(salle, [{ opacity: 0 }, { opacity: 1 }], 260);
  });
  render(S.current());

  /* Ce qui part vraiment, pour une carte « combien ? » */
  const isCopy = p => same(p, shown(p).filter(k => k !== F.length - 1)) && !same(p, shown(p));
  const goneOf = id => { const cmp = cmpOf(id); if (!cmp) return []; return modeOf(id) === 'pair' ? (same(id, cmp) ? [id] : []) : G.filter(p => same(p, cmp)); };
  const duo = p => salle.querySelector(`.attr-glaces-duo[data-p="${CSS.escape(p)}"]`);
  const wave = () => S.anim(salle.querySelector('.attr-glaces-paire, .attr-glaces-galerie'), [{ transform: 'none' }, { transform: 'skewX(5deg) scaleY(.98)' }, { transform: 'skewX(-4deg) scaleY(1.01)' }, { transform: 'skewX(2deg)' }, { transform: 'none' }], 340);
  const blink = els => els.forEach(e => { e.classList.add('is-blink'); setTimeout(() => e.classList.remove('is-blink'), S.calm() ? 1400 : 1100); });

  return {
    good: (id, v) => {
      flush(); reveal(false);
      salle.classList.add('is-done');
      const b = salle.querySelector('.attr-glaces-paire'), t = salle.querySelector('.attr-glaces-tampon');
      const drop = txt => { if (!t) return null; t.textContent = txt; S.announce(txt); return S.anim(t, [{ opacity: 0, transform: 'rotate(-8deg) scale(1.8)' }, { opacity: 1, transform: 'rotate(-8deg) scale(.94)', offset: .7 }, { opacity: 1, transform: 'rotate(-8deg) scale(1)' }], 360); };
      if (!C[id]) {
        /* Une paire : le tampon tombe sur les reflets (Copie, Même numéro, Deux interventions) ; une copie pâlit */
        if (t) t.dataset.v = v;
        if (b && isCopy(id)) b.classList.add('is-copie');
        return drop(stamp(v));
      }
      /* Combien partent : les reflets retirés se fêlent et pâlissent ; sinon, « Tout reste » */
      const gone = goneOf(id);
      if (modeOf(id) === 'pair') { if (gone.length && b) b.classList.add('is-gone'); }
      else gone.map(duo).filter(Boolean).forEach(e => e.classList.add('is-gone'));
      if (t) t.dataset.v = gone.length ? 'part' : 'reste';
      const n = gone.length;
      return Promise.all([drop(fr(n ? `${n} ligne${n > 1 ? 's' : ''} en moins` : 'Tout reste'))].concat(gone.map(p => modeOf(id) === 'pair' ? null : duo(p)).filter(Boolean).map(e => S.anim(e.querySelector('.attr-glaces-mini.d'), [{ opacity: 1, transform: 'none' }, { opacity: 1, transform: 'rotate(-2deg) scale(1.04)', offset: .3 }, { opacity: .3, transform: 'none' }], 420))));
    },
    bad: (id, v) => {
      flush(); reveal(false);
      salle.classList.add('is-wave');
      setTimeout(() => salle.classList.remove('is-wave'), S.calm() ? 900 : 650);
      if (C[id] && modeOf(id) === 'galerie') {
        /* Trop peu : les reflets qui partent aussi clignotent ; trop : ceux qui diffèrent clignotent (ils restent) */
        const gone = goneOf(id), n = Number(v);
        if (!isNaN(n)) blink(n < gone.length ? gone.map(duo).filter(Boolean) : G.filter(p => !gone.includes(p)).map(p => duo(p)).filter(Boolean).map(d => d.querySelector('.attr-glaces-signes')));
      } else if (P[id]) blink([...salle.querySelectorAll('.attr-glaces-f.is-diff:not(.is-off)')]);
      return wave();
    },
    placed: () => { solved = true; },
    reset: () => { if (later) clearTimeout(later.t); later = null; solved = false; cur = undefined; render(S.current()); },
    /* Victoire : un éclat de lumière traverse les miroirs, puis des étincelles */
    win: () => {
      salle.classList.add('is-fete');
      salle.querySelectorAll('.attr-glaces-reflet, .attr-glaces-mini').forEach((r, i) => S.anim(r, [{ opacity: 0 }, { opacity: 1, offset: .4 }, { opacity: .3 }], 900 + i * 60));
      S.sparks(salle, 18, 1.2);
      return S.sleep(1300);
    },
    demo: Dm => {
      const b = salle.querySelector('.attr-glaces-paire'); if (!b) return;
      Dm.anims.push(b.animate([{ transform: 'none' }, { transform: 'scale(1.025)', offset: .3 }, { transform: 'none', offset: .6 }, { transform: 'scale(1.02)', offset: .8 }, { transform: 'none' }], { duration: 1300 }));
    }
  };
}, { name: 'Palais des glaces', families: ['tri'], todo: 'Compare les deux reflets, puis choisis l’étiquette.', help: 'Touche les miroirs : = ou ≠ s’affiche.',
  doneText: 'Une seule copie à retirer, les autres paires restent.' });
})();
