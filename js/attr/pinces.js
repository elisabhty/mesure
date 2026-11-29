/* Machine à pinces (jeu d’exercice : une réponse parmi 3 à 8, avec icônes ; ex. 101 ex. 1 « formats des sources », 107 ex. 2 « quel graphique »).
   Une vitrine en verre, des peluches sur une grille fixe (une peluche = un <button data-v>), la carte en dessous.
   On touche la peluche (ou on glisse la carte dessus) : la pince glisse au-dessus, descend, l’attrape et la lâche dans la goulotte des lots.
   Mauvaise peluche : la pince se referme sur du vide, la peluche se balance et reste ; Pixel explique.
   Décor facultatif (spec.scene) : { icon: { v: 'excel' | 'csv' | 'sql' | 'pdf' | 'dossier' | 'web' | 'barres' | 'histo' | 'empile' | 'cent' | 'secteurs' | 'carte' | 'tableau' | 'courbe' } }.
   Sans icône précisée, elle est devinée d’après le libellé. Mode d’emploi du socle : js/attr/README.md. */
(() => {
const P = window.PBQ, J = window.J;
if (!P || !J || !J.register) return;
const { esc, fr, $, $$ } = P;

/* Icônes des visuels Power BI (traits, 24 × 24, bleu du thème par défaut) */
const VIS = {
  barres: '<path d="M4 6.5h11M4 12h16M4 17.5h7.5" stroke-width="3.2"/>',
  histo: '<path d="M6 20v-9M12 20V4.5M18 20v-6" stroke-width="3.2"/>',
  empile: '<path d="M6 20v-5M12 20v-8M18 20v-4" stroke-width="3.2"/><path d="M6 15v-5M12 12V5M18 16v-5" stroke-width="3.2" stroke="#12239E"/>',
  cent: '<path d="M6 20v-8M12 20v-5M18 20v-10" stroke-width="3.2"/><path d="M6 12V4M12 15V4M18 10V4" stroke-width="3.2" stroke="#12239E"/>',
  secteurs: '<circle cx="12" cy="12" r="8"/><path d="M12 4v8h8"/><path d="M12 12l-5.4 5.9"/>',
  carte: '<rect x="3.5" y="5.5" width="17" height="13" rx="2.2"/><path d="M8.2 15V9.2l-1.7 1.2"/><path d="M11.8 10.4c.4-.9 3-1.1 3 .6 0 1.5-3.1 2.1-3.1 4h3.3"/>',
  tableau: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M3.5 9.5h17M3.5 14.5h17M10 4.5v15"/>',
  courbe: '<path d="M4 17.5l5-6.2 4 3.2 7-8.5"/>'
};
const FMT = { excel: 'Excel', csv: 'CSV', sql: 'SQL', pdf: 'PDF', dossier: 'Dossier', web: 'Web' };
const guess = t => {
  const s = String(t).toLowerCase();
  if (/empil/.test(s) && /100/.test(s)) return 'cent';
  if (/empil/.test(s)) return 'empile';
  if (/histogramme|colonnes?\b/.test(s)) return 'histo';
  if (/barre/.test(s)) return 'barres';
  if (/secteur/.test(s)) return 'secteurs';
  if (/^carte\b/.test(s)) return 'carte';
  if (/tableau|matrice/.test(s)) return 'tableau';
  if (/courbe/.test(s)) return 'courbe';
  if (/^excel$/.test(s)) return 'excel'; if (/^csv$/.test(s)) return 'csv'; if (/^sql/.test(s)) return 'sql'; if (/^pdf$/.test(s)) return 'pdf'; if (/^dossier$/.test(s)) return 'dossier'; if (/^web$/.test(s)) return 'web';
  return null;
};
const iconOf = (k, t) => {
  if (k && VIS[k]) return `<svg class="attr-pinces-ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#118DFF" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${VIS[k]}</svg>`;
  if (k && FMT[k] && J.optIcon) return J.optIcon(FMT[k]).replace('class="j-ic"', 'class="attr-pinces-ic"');
  return `<b class="attr-pinces-ini" aria-hidden="true">${esc(String(fr(t)).trim().charAt(0).toUpperCase())}</b>`;
};
/* Peluches : couleurs douces, une par option */
const TEINTES = ['#F7A8C4', '#8EC5F2', '#93DCC2', '#FFD27A', '#C3B1F5', '#F9B48E', '#8FD8E0', '#E6C3A0'];
const PLUSH = c => `<svg class="attr-pinces-corps" viewBox="0 0 60 52" aria-hidden="true"><circle cx="15" cy="11" r="7.2" fill="${c}"/><circle cx="45" cy="11" r="7.2" fill="${c}"/><circle cx="15" cy="11" r="3.4" fill="#fff" fill-opacity=".45"/><circle cx="45" cy="11" r="3.4" fill="#fff" fill-opacity=".45"/>
  <ellipse cx="30" cy="30" rx="25" ry="20.5" fill="${c}"/><ellipse cx="17" cy="48" rx="7" ry="3.6" fill="${c}"/><ellipse cx="43" cy="48" rx="7" ry="3.6" fill="${c}"/>
  <circle cx="21.5" cy="20.5" r="2" fill="#141B3C"/><circle cx="38.5" cy="20.5" r="2" fill="#141B3C"/><path d="M27.5 24.5q2.5 1.8 5 0" stroke="#141B3C" stroke-width="1.4" fill="none" stroke-linecap="round"/>
  <ellipse cx="30" cy="36.5" rx="13" ry="11" fill="#fff" fill-opacity=".92"/></svg>`;
/* Pince : moyeu et deux mâchoires (ouvertes au repos) */
const CLAW = '<svg class="attr-pinces-machoires" viewBox="0 0 40 30" aria-hidden="true"><rect x="13" y="0" width="14" height="8" rx="3" fill="#5A6478"/><path d="M15 7L6 17l5 10" fill="none" stroke="#3A4358" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M25 7l9 10-5 10" fill="none" stroke="#3A4358" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="20" cy="6" r="2.2" fill="#C9CEDC"/></svg>';

J.register('pinces', S => {
  const deco = S.decor || {}, icons = deco.icon || {};
  const n = S.options.length, cols = n <= 4 ? n : n <= 6 ? 3 : 4, rows = Math.ceil(n / cols);
  const tint = i => TEINTES[i % TEINTES.length];

  /* 1. Décor : la vitrine, le rail et la pince au-dessus de la goulotte, la grille de peluches (placées par la grille, état sur l’enfant) */
  S.scene.innerHTML = `<div class="attr-pinces-machine" data-rows="${rows}" style="--cols:${cols}; --rows:${rows}">
    <div class="attr-pinces-ampoules" aria-hidden="true">${'<i></i>'.repeat(9)}</div>
    <div class="attr-pinces-verre">
      <div class="attr-pinces-haut" aria-hidden="true"><i class="attr-pinces-rail"></i>
        <div class="attr-pinces-goulotte"><span>Lots</span><b class="attr-pinces-lots">0</b></div>
        <div class="attr-pinces-pince"><i class="attr-pinces-chariot"></i><i class="attr-pinces-cable"></i><span class="attr-pinces-tete">${CLAW}</span></div>
      </div>
      <div class="attr-pinces-grille">${S.options.map((o, i) => `<button class="attr-pinces-cible" type="button" data-v="${esc(o.v)}" aria-label="${esc(fr(o.t))}">
        <span class="attr-pinces-p">${PLUSH(tint(i))}<span class="attr-pinces-ventre">${iconOf(icons[o.v] || guess(o.t), o.t)}</span><em class="attr-pinces-n" aria-hidden="true" hidden></em><i class="attr-pinces-x" aria-hidden="true"></i></span>
        <span class="attr-lab">${esc(J.glue(fr(o.t)))}</span>
      </button>`).join('')}</div>
      <div class="attr-pinces-vol" aria-hidden="true"></div>
    </div>
  </div>`;
  const mach = $('.attr-pinces-machine', S.scene), verre = $('.attr-pinces-verre', mach), pince = $('.attr-pinces-pince', mach), cable = $('.attr-pinces-cable', mach), tete = $('.attr-pinces-tete', mach);
  const jaws = $('.attr-pinces-machoires', mach), vol = $('.attr-pinces-vol', mach), lots = $('.attr-pinces-lots', mach), gou = $('.attr-pinces-goulotte', mach);
  const cible = v => mach.querySelector(`button[data-v="${CSS.escape(String(v))}"]`);
  const peluche = v => { const b = cible(v); return b && $('.attr-pinces-p', b); };
  const count = {};
  let won = 0;

  /* 2. Toucher une peluche = S.choose(carte en cours, valeur). Le glisser de la carte sur une peluche est branché par le socle. */
  $$('button[data-v]', mach).forEach(b => b.addEventListener('click', () => S.choose(S.current(), b.dataset.v, { via: 'tap', el: b })));

  /* Géométrie : déplacement de la pince (px de mise en page) jusqu’au-dessus d’une peluche, et descente jusqu’à elle */
  const k = () => J.scaleOf(S.root) || 1;
  const geo = v => {
    const p = peluche(v).getBoundingClientRect(), t = tete.getBoundingClientRect(), s = k();
    return { dx: (p.left + p.width / 2 - (t.left + t.width / 2)) / s, dy: (p.top + p.height * .12 - t.bottom) / s, ph: p.height / s, pw: p.width / s };
  };
  const stopAll = () => [pince, cable, tete, jaws, vol].forEach(e => e.getAnimations().forEach(a => a.cancel()));
  const cableTo = dy => { const h = cable.offsetHeight || 10; return `scaleY(${((h + dy) / h).toFixed(3)})`; };
  const flash = v => { const b = cible(v); if (!b) return; b.classList.add('is-no'); setTimeout(() => b.classList.remove('is-no'), S.calm() ? 900 : 650); };
  function setCount(v) {
    const b = cible(v); if (!b) return;
    const c = count[v] || 0, badge = $('.attr-pinces-n', b), o = S.options.find(x => x.v === v);
    b.classList.toggle('is-won', c > 0);
    badge.textContent = c ? '×' + c : ''; badge.hidden = S.keyed || !c;
    b.setAttribute('aria-label', `${fr(o.t)}${!S.keyed && c ? ` (${c} carte${c > 1 ? 's' : ''})` : ''}`);
  }
  const setLots = () => { lots.textContent = won; gou.classList.toggle('is-on', won > 0); };

  /* 3. Rendus propres à l’attraction */
  return {
    good(id, v) {
      if (S.calm()) return S.anim(peluche(v), [{ opacity: .5 }, { opacity: 1 }], 150);
      stopAll();
      const g = geo(v), D = 1000, ease = 'cubic-bezier(.45,.05,.4,1)';
      /* La peluche attrapée (une copie de la pile) monte avec la pince puis tombe dans la goulotte */
      const src = peluche(v), r = src.getBoundingClientRect(), vr = verre.getBoundingClientRect(), s = k();
      vol.innerHTML = src.innerHTML; $$('.attr-pinces-n, .attr-pinces-x', vol).forEach(e => e.remove()); vol.style.width = r.width / s + 'px'; vol.style.height = r.height / s + 'px';
      vol.style.left = (r.left - vr.left) / s + 'px'; vol.style.top = (r.top - vr.top) / s + 'px';
      const up = -(g.dy + 6), back = -g.dx, gr = gou.getBoundingClientRect();
      const inX = (gr.left + gr.width / 2 - (r.left + r.width / 2)) / s, inY = (gr.top + gr.height / 2 - (r.top + r.height / 2)) / s;
      S.anim(pince, [{ transform: 'none' }, { transform: `translateX(${g.dx}px)`, offset: .24 }, { transform: `translateX(${g.dx}px)`, offset: .64 }, { transform: 'none', offset: .82 }, { transform: 'none' }], { duration: D, easing: ease });
      S.anim(tete, [{ transform: 'none' }, { transform: 'none', offset: .24 }, { transform: `translateY(${g.dy}px)`, offset: .42 }, { transform: `translateY(${g.dy}px)`, offset: .5 }, { transform: 'none', offset: .64 }, { transform: 'none' }], { duration: D, easing: ease });
      S.anim(cable, [{ transform: 'none' }, { transform: 'none', offset: .24 }, { transform: cableTo(g.dy), offset: .42 }, { transform: cableTo(g.dy), offset: .5 }, { transform: 'none', offset: .64 }, { transform: 'none' }], { duration: D, easing: ease });
      S.anim(jaws, [{ transform: 'none' }, { transform: 'none', offset: .42 }, { transform: 'scaleX(.62)', offset: .5 }, { transform: 'scaleX(.62)', offset: .8 }, { transform: 'none', offset: .86 }, { transform: 'none' }], { duration: D, easing: 'linear' });
      S.anim(vol, [{ opacity: 0, transform: 'none' }, { opacity: 0, transform: 'none', offset: .46 }, { opacity: 1, transform: 'scale(.82)', offset: .5 }, { opacity: 1, transform: `translateY(${up}px) scale(.82)`, offset: .64 },
        { opacity: 1, transform: `translate(${back}px, ${up}px) scale(.82)`, offset: .82 }, { opacity: .9, transform: `translate(${inX}px, ${inY - 6}px) scale(.5)`, offset: .92 }, { opacity: 0, transform: `translate(${inX}px, ${inY + 4}px) scale(.35)` }], { duration: D, easing: ease });
      setTimeout(() => { if (won > 0) S.anim(gou, [{ transform: 'none' }, { transform: 'scale(1.12)' }, { transform: 'none' }], 260); }, 900);
      return S.sleep(440);
    },
    bad(id, v) {
      flash(v);
      if (S.calm()) return Promise.resolve();
      stopAll();
      const g = geo(v), D = 720, ease = 'cubic-bezier(.45,.05,.4,1)';
      S.anim(pince, [{ transform: 'none' }, { transform: `translateX(${g.dx}px)`, offset: .3 }, { transform: `translateX(${g.dx}px)`, offset: .72 }, { transform: 'none' }], { duration: D, easing: ease });
      S.anim(tete, [{ transform: 'none' }, { transform: 'none', offset: .3 }, { transform: `translateY(${g.dy}px)`, offset: .5 }, { transform: 'none', offset: .72 }, { transform: 'none' }], { duration: D, easing: ease });
      S.anim(cable, [{ transform: 'none' }, { transform: 'none', offset: .3 }, { transform: cableTo(g.dy), offset: .5 }, { transform: 'none', offset: .72 }, { transform: 'none' }], { duration: D, easing: ease });
      S.anim(jaws, [{ transform: 'none' }, { transform: 'none', offset: .48 }, { transform: 'scaleX(.5)', offset: .56 }, { transform: 'none', offset: .8 }, { transform: 'none' }], { duration: D, easing: 'linear' });
      /* La peluche glisse entre les mâchoires et se balance */
      return S.anim($('.attr-pinces-corps', cible(v)), [{ transform: 'none' }, { transform: 'translateY(-5px) rotate(-9deg)' }, { transform: 'rotate(7deg)' }, { transform: 'rotate(-4deg)' }, { transform: 'none' }], { duration: 380, delay: 300 });
    },
    placed(id, v) {
      count[v] = (count[v] || 0) + 1; setCount(v);
      won++; if (S.calm() || S.fast()) setLots(); else setTimeout(setLots, 480);
    },
    unplaced(id, v) { count[v] = Math.max(0, (count[v] || 0) - 1); won = Math.max(0, won - 1); setCount(v); setLots(); },
    reset() { for (const v in count) { count[v] = 0; setCount(v); } won = 0; setLots(); stopAll(); },
    win() {
      setLots();
      const ws = $$('button[data-v].is-won', mach);
      ws.forEach((b, i) => setTimeout(() => S.sparks($('.attr-pinces-p', b), 9), i * 110));
      S.anim(gou, [{ transform: 'none' }, { transform: 'scale(1.16) rotate(-3deg)', offset: .4 }, { transform: 'scale(1.06) rotate(2deg)', offset: .7 }, { transform: 'none' }], { duration: 620, delay: 200 });
      setTimeout(() => S.sparks(gou, 14), S.fast() ? 0 : 300);
      return S.sleep(Math.min(1500, 700 + ws.length * 110));
    }
  };
}, {
  /* Geste vif ignoré : sur deux rangées, des peluches sont alignées les unes derrière les autres (le glisser lent et le toucher suffisent) */
  name: 'Machine à pinces', families: ['tri'], fling: 'none',
  todo: 'Attrape la bonne peluche.',
  help: 'Touche une peluche, ou glisse la carte dessus.'
});
})();
