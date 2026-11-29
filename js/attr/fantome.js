/* Train fantôme (mission 203) : « Éclaire chaque cellule, puis choisis sa porte ». Famille Tri, mode d'emploi : js/attr/README.md.
   Chaque carte est une cellule du fichier, transportée par un wagon dans le tunnel. Dans le noir, toutes se ressemblent :
   la lampe montre son vrai contenu (comme Afficher les espaces blancs : null, « ··· », N/A, 0…). Tant que la cellule est éteinte,
   les portes restent fermées (c'est le réflexe à prendre). Puis le wagon passe la porte Vide ou Valide (Qualité de colonne) :
   chaque porte garde la file des cellules qu'elle a vues passer.
   scene (facultatif) : { reveal: { id: valeur } }, valeur = null, '', '   ', 'N/A', 0… Sans reveal, la carte suffit et les portes sont ouvertes. */
(() => {
const { esc, fr } = window.PBQ;
const J = window.J;
const NB = ' ';

/* Ce que la lampe montre d'une valeur : affichage, étiquette de type, puce de la file, phrase lue par VoiceOver */
function look(v) {
  if (v === null || v === undefined) return { html: '<i class="attr-fantome-null">null</i>', type: 'aucune valeur', chip: '<i>null</i>', say: 'null : aucune valeur' };
  if (typeof v === 'number') { const s = String(v).replace('.', ','); return { html: esc(s), type: 'nombre', chip: esc(s), say: `le nombre ${s}` }; }
  const s = String(v);
  if (s === '') return { html: '<span class="attr-fantome-rien" aria-hidden="true"></span>', type: 'texte vide, 0 caractère', chip: '""', say: 'un texte vide, sans aucun caractère' };
  if (!s.trim()) { const n = s.length; return { html: '<span class="attr-fantome-ws">' + '·'.repeat(n) + '</span>', type: `texte${NB}: ${n} espace${n > 1 ? 's' : ''}`, chip: '·'.repeat(n), say: `un texte fait de ${n} espace${n > 1 ? 's' : ''}` }; }
  const vis = esc(s).replace(/^ +| +$/g, m => '<span class="attr-fantome-ws">' + '·'.repeat(m.length) + '</span>');
  return { html: vis, type: 'texte', chip: esc(s), say: `le texte « ${s} »` };
}
const LANTERN = '<svg viewBox="0 0 24 32" aria-hidden="true"><path d="M9 3.5h6M12 1v2.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/><path d="M7 7.5h10l1.5 3v12l-1.5 3H7l-1.5-3v-12z" fill="currentColor" opacity=".22"/><path d="M7 7.5h10l1.5 3v12l-1.5 3H7l-1.5-3v-12z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><rect class="flamme" x="10" y="13" width="4" height="7" rx="2"/><path d="M9.5 25.5v3h5v-3" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
const GHOST = '<svg viewBox="0 0 40 46" aria-hidden="true"><path d="M6 44V19a14 14 0 0 1 28 0v25l-4.7-3.6-4.6 3.6-4.7-3.6-4.6 3.6-4.7-3.6z" fill="#fff"/><ellipse cx="15" cy="20" rx="2.6" ry="3.4" fill="#141B3C"/><ellipse cx="25" cy="20" rx="2.6" ry="3.4" fill="#141B3C"/><path d="M16.5 29.5q3.5 3 7 0" fill="none" stroke="#141B3C" stroke-width="2" stroke-linecap="round"/></svg>';

J.register('fantome', S => {
  const R = (S.decor && S.decor.reveal) || {};
  const has = id => id != null && Object.prototype.hasOwnProperty.call(R, id);
  const N = S.rows.length;
  S.scene.innerHTML = `<div class="attr-fantome-tunnel">
    <div class="attr-fantome-decor" aria-hidden="true"><i class="attr-fantome-voute"></i><span class="attr-fantome-g g1">${GHOST}</span><span class="attr-fantome-g g2">${GHOST}</span><span class="attr-fantome-g g3">${GHOST}</span><i class="attr-fantome-jour"></i></div>
    <div class="attr-fantome-lampes" aria-hidden="true">${'<i></i>'.repeat(Math.min(N, 10))}</div>
    <div class="attr-fantome-voie">
      <div class="attr-fantome-wagon">
        <span class="attr-fantome-lanterne" aria-hidden="true">${LANTERN}</span>
        <i class="attr-fantome-faisceau" aria-hidden="true"></i>
        <button class="attr-fantome-case" type="button" data-lamp="1">
          <span class="attr-fantome-noir" aria-hidden="true"><b>?</b><small>Touche pour éclairer</small></span>
          <span class="attr-fantome-vu" aria-hidden="true"><b class="attr-fantome-val"></b><small class="attr-fantome-type"></small></span>
        </button>
        <span class="attr-fantome-roues" aria-hidden="true"><i></i><i></i></span>
      </div>
      <i class="attr-fantome-rail" aria-hidden="true"></i>
    </div>
    <div class="attr-fantome-portes" style="--n:${S.options.length}">${S.options.map(o => `
      <div class="attr-fantome-seuil" data-seuil="${esc(o.v)}">
        <button class="attr-fantome-porte" type="button" data-v="${esc(o.v)}" aria-label="Porte ${esc(fr(o.t))}">
          <span class="attr-fantome-cadre">
            <span class="attr-fantome-arche" aria-hidden="true"><i class="attr-fantome-lumiere"></i><span class="attr-fantome-battant"></span><span class="attr-fantome-spectre">${GHOST}<em class="attr-fantome-bouh">Bouh${NB}!</em></span></span>
            <b class="attr-lab">${esc(fr(o.t))}</b>
            <span class="attr-fantome-file" aria-hidden="true"></span>
          </span>
        </button>
      </div>`).join('')}
    </div>
  </div>`;
  const $ = s => S.scene.querySelector(s);
  const tunnel = $('.attr-fantome-tunnel'), wagon = $('.attr-fantome-wagon'), cell = $('.attr-fantome-case'), beam = $('.attr-fantome-faisceau');
  const doors = [...S.scene.querySelectorAll('.attr-fantome-porte')];
  const door = v => doors.find(d => d.dataset.v === String(v));
  const part = (v, c) => door(v).querySelector(c);
  const lamps = [...S.scene.querySelectorAll('.attr-fantome-lampes i')];
  const file = {};                 // valeurs passées par chaque porte (puces + nom accessible)
  let lit = false, shown = null;

  /* Les portes ne s'ouvrent que sur une cellule éclairée (le toucher d'une porte fermée rappelle la lampe) */
  const sync = () => {
    const cur = S.current();
    doors.forEach(d => { d.disabled = S.locked || !cur || !lit; });
    cell.disabled = S.locked || !cur;
    tunnel.classList.toggle('is-lit', lit && !!cur);
  };
  const labelDoor = v => {
    const o = S.options.find(x => x.v === String(v)), f = file[v] || [];
    door(v).setAttribute('aria-label', `Porte ${fr(o.t)}${f.length ? `. Déjà passées : ${f.map(x => x.say).join(', ')}` : ''}`);
  };
  const setCell = id => {
    shown = id;
    const L = has(id) ? look(R[id]) : null;
    lit = !L;
    $('.attr-fantome-val').innerHTML = L ? L.html : '—';
    $('.attr-fantome-type').textContent = L ? L.type : 'voir la carte';
    cell.classList.toggle('is-lit', lit);
    cell.setAttribute('aria-label', id == null ? 'Tunnel vide' : lit ? 'Cellule sans lampe : lis la carte' : 'Cellule dans le noir : touche pour l’éclairer');
    sync();
  };
  /* Éclairer : le faisceau balaie la cellule, puis son vrai contenu apparaît */
  function light(animate = true) {
    const id = S.current(); if (id == null || !has(id)) return Promise.resolve();
    const L = look(R[id]), again = lit;
    lit = true; cell.classList.add('is-lit');
    cell.setAttribute('aria-label', `Cellule éclairée : ${L.say}. ${L.type === 'aucune valeur' ? '' : `Type : ${L.type.replace(NB, '')}.`}`.trim());
    sync();
    S.announce(fr(`Cellule éclairée : ${L.say}.`));
    if (!animate) return Promise.resolve();
    return Promise.all([
      S.anim(beam, [{ opacity: 0, transform: 'rotate(-16deg) scaleX(.5)' }, { opacity: 1, transform: 'rotate(3deg) scaleX(1.04)', offset: .6 }, { opacity: .9, transform: 'none' }], 360),
      again ? null : S.anim($('.attr-fantome-vu'), [{ opacity: 0, transform: 'scale(.92)' }, { opacity: 0, transform: 'scale(.92)', offset: .35 }, { opacity: 1, transform: 'none' }], 360)
    ]);
  }
  /* La lampe d'abord : toucher une porte fermée fait clignoter la cellule */
  const nudge = () => {
    if (S.locked || S.busy || lit || S.current() == null) return;
    S.announce('Éclaire d’abord la cellule.');
    S.buzz('no');
    S.anim(cell, [{ transform: 'none' }, { transform: 'scale(1.05)' }, { transform: 'none' }, { transform: 'scale(1.03)' }, { transform: 'none' }], 420);
    S.anim($('.attr-fantome-noir'), [{ opacity: 1 }, { opacity: .35 }, { opacity: 1 }, { opacity: .5 }, { opacity: 1 }], 420);
  };
  cell.addEventListener('click', () => { if (!S.busy && !S.locked) light(true); });
  doors.forEach(d => d.addEventListener('click', () => S.choose(S.current(), d.dataset.v, { via: 'tap', el: d })));
  S.scene.querySelectorAll('.attr-fantome-seuil').forEach(s => s.addEventListener('click', e => { if (e.target === s || (e.target.closest('.attr-fantome-porte') || {}).disabled) nudge(); }));

  /* Nouvelle carte : un wagon entre dans le noir */
  S.on('card', id => {
    if (id === shown) return sync();
    wagon.getAnimations().forEach(a => a.cancel());
    wagon.classList.toggle('is-parti', id == null);
    setCell(id);
    if (id != null && shown !== null) S.anim(wagon, [{ opacity: 0, transform: 'translateX(-48px)' }, { opacity: 1, transform: 'none' }], 340);
  });
  S.on('change', sync);
  setCell(S.current());

  /* Vers la porte : le wagon file vers elle et rétrécit (il entre) */
  const toward = v => {
    const k = J.scaleOf(S.root) || 1, a = wagon.getBoundingClientRect(), b = door(v).getBoundingClientRect();
    return `translate(${((b.left + b.width / 2 - a.left - a.width / 2) / k).toFixed(1)}px, ${((b.top + b.height * .35 - a.top - a.height / 2) / k).toFixed(1)}px) scale(.42)`;
  };
  return {
    good: (id, v) => {
      if (!lit) light(false);
      const leaf = part(v, '.attr-fantome-battant'), sp = part(v, '.attr-fantome-spectre');
      sp.classList.remove('is-bouh');
      return Promise.all([
        S.anim(leaf, [{ transform: 'none' }, { transform: 'perspective(240px) rotateY(-72deg)', offset: .4 }, { transform: 'perspective(240px) rotateY(-72deg)' }], 430),
        S.anim(sp, [{ opacity: 0, transform: 'translateY(8px) scale(.5)' }, { opacity: 1, transform: 'translateY(-4px) scale(1.1) rotate(-8deg)', offset: .35 }, { opacity: 1, transform: 'translateY(-10px) scale(1) rotate(8deg)', offset: .6 }, { opacity: 0, transform: 'translateY(-30px) scale(.7)' }], 440),
        S.anim(wagon, [{ transform: 'none', opacity: 1 }, { transform: toward(v), opacity: 0 }], { duration: 420, easing: 'cubic-bezier(.55,0,.8,.3)', fill: 'forwards' })
      ]);
    },
    bad: (id, v) => {
      if (!lit) light(false);
      const d = door(v), leaf = part(v, '.attr-fantome-battant'), sp = part(v, '.attr-fantome-spectre');
      d.classList.add('is-no'); setTimeout(() => d.classList.remove('is-no'), S.calm() ? 900 : 650);
      sp.classList.add('is-bouh');
      return Promise.all([
        S.anim(leaf, [{ transform: 'none' }, { transform: 'perspective(240px) rotateY(-38deg)', offset: .3 }, { transform: 'none', offset: .55 }, { transform: 'perspective(240px) rotateY(-7deg)', offset: .75 }, { transform: 'none' }], 380),
        S.anim(sp, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1.12)', offset: .3 }, { opacity: 1, transform: 'scale(1)', offset: .8 }, { opacity: 0, transform: 'scale(.9)' }], 390),
        S.anim(wagon, [{ transform: 'none' }, { transform: 'translateX(-14px)', offset: .35 }, { transform: 'translateX(3px)', offset: .75 }, { transform: 'none' }], 360)
      ]).then(() => sp.classList.remove('is-bouh'));
    },
    /* État final porté par des classes : la porte garde la file de ses cellules, une lanterne du tunnel s'allume */
    placed: (id, v) => {
      const L = has(id) ? look(R[id]) : { chip: esc(fr(S.row(id).t)), say: fr(S.row(id).t) };
      (file[v] = file[v] || []).push(L);
      const d = door(v);
      d.classList.add('is-passed');
      part(v, '.attr-fantome-file').innerHTML = file[v].map(x => `<i>${x.chip}</i>`).join('');
      labelDoor(v);
      const k = N - S.pending().length; lamps.forEach((l, i) => l.classList.toggle('is-on', i < Math.round(k / N * lamps.length)));
      if (!S.pending().length) tunnel.classList.add('is-jour');
    },
    reset: () => {
      for (const k in file) delete file[k];
      doors.forEach(d => { d.classList.remove('is-passed', 'is-no'); d.querySelector('.attr-fantome-file').innerHTML = ''; labelDoor(d.dataset.v); });
      lamps.forEach(l => l.classList.remove('is-on'));
      tunnel.classList.remove('is-jour');
      wagon.getAnimations().forEach(a => a.cancel()); wagon.classList.remove('is-parti');
      shown = null; setCell(S.current());
    },
    lock: () => { tunnel.classList.add('is-fin'); sync(); },
    /* Victoire : la lumière revient dans le tunnel, les fantômes n'étaient que des données */
    win: () => {
      tunnel.classList.add('is-jour');
      lamps.forEach((l, i) => setTimeout(() => S.sparks(l, 5, .5), i * 90));
      doors.forEach((d, i) => setTimeout(() => S.sparks(part(d.dataset.v, '.attr-fantome-lumiere'), 9), 300 + i * 200));
      return S.sleep(1500);
    },
    /* Démonstration (une fois) : la lampe balaie la cellule pour montrer qu'on la touche */
    demo: D => {
      D.anims.push(cell.animate([{ transform: 'none' }, { transform: 'scale(1.06)', offset: .25 }, { transform: 'none', offset: .5 }, { transform: 'scale(1.06)', offset: .75 }, { transform: 'none' }], { duration: 1400, easing: 'ease-in-out' }));
      D.anims.push(beam.animate([{ opacity: 0 }, { opacity: .7, offset: .3 }, { opacity: 0, offset: .55 }, { opacity: .7, offset: .8 }, { opacity: 0 }], { duration: 1400 }));
    }
  };
}, { name: 'Train fantôme', families: ['tri'], todo: 'Éclaire chaque cellule, puis choisis sa porte.', help: 'Touche la cellule pour l’éclairer, puis une porte.',
  doneText: 'Plus de fantômes : chaque cellule a sa porte.' });
})();
