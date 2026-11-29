/* Lancer d’anneaux (mission 207, et les exercices « une réponse parmi 2 à 6 ») : des bouteilles sur une caisse, un anneau sur le comptoir.
   On lance l’anneau sur la bouteille de la bonne réponse (balayer vers elle), ou on touche la bouteille.
   Bon : l’anneau décrit un arc et glisse le long du goulot. Mauvais : il heurte le goulot, rebondit et revient ; la bouteille vacille.
   Décor facultatif (spec.scene) : { icon: { v: 'brosse' | 'livre' | 'cadenas' | … }, sub: { v: 'sous-titre' }, lock: v, lockText: 'Preuve exigée' }.
   Mode d’emploi du socle : js/attr/README.md. */
(() => {
const P = window.PBQ, J = window.J;
if (!P || !J || !J.register) return;
const { esc, fr, $, $$ } = P;

/* Petites icônes posées sur l’étiquette de la bouteille (traits, 24 × 24) */
const IC = {
  brosse: '<path d="M14.2 4.6l5.2 5.2-5.6 5.6-5.2-5.2z"/><path d="M8.6 10.2l-3.8 3.8c-.9.9-.9 2.3 0 3.2l2 2c.9.9 2.3.9 3.2 0l3.8-3.8"/><path d="M6.4 16.8l2.4-2.4"/>',
  eclat: '<path d="M11 3.5l1.7 4.6 4.6 1.7-4.6 1.7L11 16.1l-1.7-4.6-4.6-1.7 4.6-1.7z"/><path d="M18 14.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
  livre: '<path d="M3.8 5.2c2.6-.9 5.4-.6 8.2 1v13c-2.8-1.6-5.6-1.9-8.2-1z"/><path d="M20.2 5.2c-2.6-.9-5.4-.6-8.2 1v13c2.8-1.6 5.6-1.9 8.2-1z"/>',
  cadenas: '<rect x="5" y="10.5" width="14" height="10" rx="2.2"/><path d="M8 10.5V7.8a4 4 0 0 1 8 0v2.7"/><path d="M12 14.4v2.4"/>',
  loupe: '<circle cx="10.5" cy="10.5" r="5.8"/><path d="M15 15l5 5"/>',
  coche: '<path d="M5 12.6l4.4 4.4L19 7.4"/>',
  croix: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  sablier: '<path d="M7 3.5h10M7 20.5h10"/><path d="M8.2 3.5v2.4c0 2.3 3.8 3.8 3.8 6.1 0-2.3 3.8-3.8 3.8-6.1V3.5M8.2 20.5v-2.4c0-2.3 3.8-3.8 3.8-6.1 0 2.3 3.8 3.8 3.8 6.1v2.4"/>',
  alerte: '<path d="M12 4.2l8.6 15.3H3.4z"/><path d="M12 10.2v4.3M12 17.3v.01"/>',
  interdit: '<circle cx="12" cy="12" r="8.4"/><path d="M6.1 6.1l11.8 11.8"/>',
  question: '<circle cx="12" cy="12" r="8.4"/><path d="M9.6 9.6a2.5 2.5 0 1 1 3.4 2.3c-.7.3-1 .8-1 1.5v.6M12 16.8v.01"/>'
};
/* Verres colorés, un par bouteille */
const TEINTES = ['#2FA27F', '#D99A1E', '#3D8BDB', '#7B5CF0', '#E2674A', '#0E8A9A'];
/* Hauteur du centre de chaque anneau sur le goulot (unités du dessin 40 × 100), du premier au troisième */
const RING_Y = [31, 25.5, 20];

/* Une bouteille : arcs arrière des anneaux, verre, étiquette (icône), arcs avant. Les anneaux s’allument par l’attribut data-r du bouton. */
function bottle(tint, icon) {
  const back = RING_Y.map((y, i) => `<path class="attr-anneaux-ar r${i + 1}" d="M8 ${y}A12 3.6 0 0 1 32 ${y}"/>`).join('');
  const front = RING_Y.map((y, i) => `<path class="attr-anneaux-ar r${i + 1}" d="M8 ${y}A12 3.6 0 0 0 32 ${y}"/>`).join('');
  return `<svg class="attr-anneaux-verre" viewBox="0 0 40 100" aria-hidden="true" style="--t:${tint}">
    <ellipse class="attr-anneaux-ombre" cx="20" cy="98" rx="17" ry="2.2"/>
    <g class="attr-anneaux-arr">${back}</g>
    <path class="attr-anneaux-corps" d="M16.4 6V27.5C16.4 33.6 5 36.4 5 47V90.5Q5 97.5 12 97.5H28Q35 97.5 35 90.5V47C35 36.4 23.6 33.6 23.6 27.5V6Z"/>
    <path class="attr-anneaux-col" d="M15.4 2.2h9.2a1 1 0 0 1 1 1V6.6H14.4V3.2a1 1 0 0 1 1-1z"/>
    <path class="attr-anneaux-reflet" d="M9.6 50.5V86.5M18.6 9V25"/>
    <rect class="attr-anneaux-etiq" x="7.5" y="58" width="25" height="24" rx="3.5"/>
    ${icon && IC[icon] ? `<svg x="10.5" y="60" width="19" height="20" viewBox="0 0 24 24" class="attr-anneaux-ic">${IC[icon]}</svg>` : '<circle class="attr-anneaux-pastille" cx="20" cy="70" r="5.2"/>'}
    <g class="attr-anneaux-avant">${front}</g>
  </svg>`;
}
/* Anneau en plastique vu de trois quarts (au repos, en vol, dans le double qui suit le doigt) */
const RING = '<svg class="attr-anneaux-rg" viewBox="0 0 60 26" aria-hidden="true"><ellipse cx="30" cy="13" rx="26" ry="9.6" class="o"/><ellipse cx="30" cy="13" rx="26" ry="9.6" class="i"/><path d="M8.5 9.6A26 9.6 0 0 1 30 3.4" class="h"/></svg>';
/* Peluche Pixel offerte à la fin */
const PELUCHE = `<svg viewBox="0 0 44 52" aria-hidden="true"><path d="M22 2.5v6" stroke="#8A6A00" stroke-width="2" stroke-linecap="round"/><circle cx="22" cy="3.4" r="2.6" fill="#E5484D"/>
  <rect x="6" y="8.5" width="32" height="26" rx="10" fill="#F2C811" stroke="#C99A00" stroke-width="1.5"/><rect x="11" y="13.5" width="22" height="15" rx="6" fill="#141B3C"/>
  <circle cx="17.5" cy="21" r="2.6" fill="#fff"/><circle cx="26.5" cy="21" r="2.6" fill="#fff"/><path d="M19.5 25.4q2.5 1.8 5 0" stroke="#fff" stroke-width="1.4" fill="none" stroke-linecap="round"/>
  <rect x="11" y="34" width="22" height="14" rx="6" fill="#F2C811" stroke="#C99A00" stroke-width="1.5"/><circle cx="7.5" cy="38" r="3.6" fill="#F2C811" stroke="#C99A00" stroke-width="1.4"/><circle cx="36.5" cy="38" r="3.6" fill="#F2C811" stroke="#C99A00" stroke-width="1.4"/>
  <path d="M15.5 40.5h13" stroke="#C99A00" stroke-width="1.2" stroke-linecap="round"/></svg>`;
/* Lots suspendus au fond du stand (petites peluches) */
const LOT = '<svg viewBox="0 0 30 30" aria-hidden="true"><circle cx="8" cy="9" r="4.6" fill="var(--c)"/><circle cx="22" cy="9" r="4.6" fill="var(--c)"/><circle cx="15" cy="17" r="10" fill="var(--c)"/><circle cx="11.4" cy="15.6" r="1.4" fill="#141B3C"/><circle cx="18.6" cy="15.6" r="1.4" fill="#141B3C"/><ellipse cx="15" cy="20.4" rx="3.4" ry="2.4" fill="#fff" fill-opacity=".8"/><circle cx="15" cy="19.6" r="1.1" fill="#141B3C"/></svg>';
const LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.2"/><path d="M8 10.5V7.8a4 4 0 0 1 8 0v2.7"/><path d="M12 14.4v2.4"/></svg>';

J.register('anneaux', S => {
  const deco = S.decor || {}, icons = deco.icon || {}, subs = deco.sub || {};
  const n = S.options.length, rows = n > 4 ? 2 : 1, cols = n > 4 ? Math.ceil(n / 2) : n;
  const hasSub = S.options.some(o => subs[o.v]);
  const lockV = deco.lock != null ? String(deco.lock) : null;
  const nameOf = (o, k) => `${fr(o.t)}${subs[o.v] ? ' : ' + fr(subs[o.v]) : ''}${k ? ` (${k} carte${k > 1 ? 's' : ''})` : ''}`;

  /* 1. Décor : auvent, caisse (une bouteille = un <button data-v>, placée par la grille), comptoir avec l’anneau */
  S.scene.innerHTML = `<div class="attr-anneaux-stand${hasSub ? '' : ' no-sub'}" data-rows="${rows}" style="--cols:${cols}">
    <div class="attr-anneaux-auvent" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>
    <div class="attr-anneaux-lots" aria-hidden="true">${['#F7A8C4', '#8EC5F2', '#93DCC2', '#F7A8C4'].map((c, i) => `<i style="--c:${c}; --l:${[14, 38, 62, 86][i]}%; --d:${[10, 22, 6, 18][i]}px">${LOT}</i>`).join('')}</div>
    <div class="attr-anneaux-caisse">${S.options.map((o, i) => `<button class="attr-anneaux-cible" type="button" data-v="${esc(o.v)}" aria-label="${esc(nameOf(o, 0))}">
      <span class="attr-anneaux-b${lockV === o.v ? ' has-lock' : ''}">${bottle(TEINTES[i % TEINTES.length], icons[o.v])}${lockV === o.v ? `<span class="attr-anneaux-cad" aria-hidden="true">${LOCK}<b>${esc(fr(deco.lockText || 'Preuve exigée'))}</b></span>` : ''}<em class="attr-anneaux-n" aria-hidden="true" hidden></em><span class="attr-anneaux-x" aria-hidden="true"></span></span>
      <span class="attr-anneaux-tag"><span class="attr-lab">${esc(J.glue ? J.glue(fr(o.t)) : fr(o.t))}</span>${subs[o.v] ? `<span class="attr-lab attr-anneaux-sub">${esc(fr(subs[o.v]))}</span>` : ''}</span>
    </button>`).join('')}</div>
    <div class="attr-anneaux-comptoir" aria-hidden="true"><span class="attr-anneaux-peluche">${PELUCHE}</span><span class="attr-anneaux-stock">${RING}${RING}</span><div class="attr-anneaux-prise">${RING}</div></div>
    <div class="attr-anneaux-vol" aria-hidden="true">${RING}</div>
  </div>`;
  const stand = $('.attr-anneaux-stand', S.scene), prise = $('.attr-anneaux-prise', stand), vol = $('.attr-anneaux-vol', stand);
  const cible = v => S.scene.querySelector(`button[data-v="${CSS.escape(String(v))}"]`);
  const verre = v => { const b = cible(v); return b && $('.attr-anneaux-b', b); };
  const count = {};

  /* 2. Gestes : toucher une bouteille ; lancer (ou glisser) l’anneau vers elle. La carte du socle ne se glisse pas : c’est l’anneau qu’on lance. */
  $$('button[data-v]', stand).forEach(b => b.addEventListener('click', () => S.choose(S.current(), b.dataset.v, { via: 'tap', el: b })));
  /* Sur deux rangées, des bouteilles sont alignées les unes derrière les autres : le lancer vif est alors ignoré (glisser lent ou toucher) */
  S.drag(prise, { id: () => S.current(), targets: () => $$('button[data-v]:not([disabled])', stand), can: () => !!S.current(), fling: rows > 1 ? 'none' : 'angle' });
  /* Carte : les espaces rendus visibles (« · ») sont lus par VoiceOver */
  S.on('card', () => {
    const b = $('b', S.card), lab = S.card.getAttribute('aria-label');
    if (b && /·/.test(b.textContent) && !b.querySelector('.attr-anneaux-sp')) b.innerHTML = b.innerHTML.replace(/·+/g, m => `<span class="attr-anneaux-sp">${m}</span>`);
    if (lab && /·/.test(lab)) S.card.setAttribute('aria-label', lab.replace(/·+/g, m => m.length > 1 ? ' (suivi d’espaces)' : ' (suivi d’un espace)'));
  });

  /* Géométrie (en px de la mise en page, échelle d’affichage retirée) */
  const k = () => J.scaleOf(S.root) || 1;
  const centerOf = (el, ref) => { const a = el.getBoundingClientRect(), r = ref.getBoundingClientRect(), s = k(); return { x: (a.left + a.width / 2 - r.left) / s, y: (a.top + a.height / 2 - r.top) / s, w: a.width / s, h: a.height / s }; };
  const RW = 60, RH = 26;
  const at = (p, sc = 1, rot = 0) => `translate(${(p.x - RW / 2).toFixed(1)}px, ${(p.y - RH / 2).toFixed(1)}px) rotate(${rot}deg) scale(${sc.toFixed(3)})`;
  /* Point d’arrivée sur le goulot (prochain anneau de la pile) et échelle de l’anneau posé */
  const neck = v => {
    const b = verre(v), r = b.getBoundingClientRect(), s = k(), st = stand.getBoundingClientRect(), i = Math.min(count[v] || 0, 2);
    return { x: (r.left + r.width / 2 - st.left) / s, y: (r.top - st.top) / s + r.height * RING_Y[i] / 100 / s, sc: (r.width / s) * 0.6 / RW, top: (r.top - st.top) / s + r.height * .05 / s };
  };
  const restPt = () => centerOf($('.attr-anneaux-rg', prise), stand);
  const lifted = () => document.querySelector('.attr-anneaux-lift');
  const thrown = on => prise.classList.toggle('is-thrown', on);
  const backIn = () => { thrown(false); return S.anim(prise, [{ opacity: 0, transform: 'translateY(10px) scale(.8)' }, { opacity: 1, transform: 'none' }], 220); };
  const wobble = v => { const g = $('.attr-anneaux-verre', cible(v)); return S.anim(g, [{ transform: 'none' }, { transform: 'rotate(-6deg)' }, { transform: 'rotate(4.5deg)' }, { transform: 'rotate(-2deg)' }, { transform: 'none' }], { duration: 300, delay: 120 }); };
  const flash = v => { const b = cible(v); if (!b) return; b.classList.add('is-no'); setTimeout(() => b.classList.remove('is-no'), S.calm() ? 900 : 650); };

  function setCount(v) {
    const b = cible(v); if (!b) return;
    const c = count[v] || 0, o = S.options.find(x => x.v === v);
    b.dataset.r = Math.min(c, 3);
    b.classList.toggle('is-full', c > 0);
    const badge = $('.attr-anneaux-n', b);
    badge.textContent = c ? '×' + c : '';
    badge.hidden = !(c > 3 || (!S.keyed && c > 0));
    b.setAttribute('aria-label', nameOf(o, S.keyed ? 0 : c));
  }

  /* 3. Rendus propres à l’attraction */
  return {
    good(id, v, info) {
      if (S.calm()) return S.anim(verre(v), [{ opacity: .55 }, { opacity: 1 }], 150);
      const to = neck(v), lift = lifted();
      let from = restPt();
      if (info.via === 'drag' && lift) { const r = lift.querySelector('.attr-anneaux-rg'); if (r) { from = centerOf(r, stand); lift.style.display = 'none'; } }
      thrown(true);
      const mid = { x: (from.x + to.x) / 2, y: Math.min(from.y, to.y) - 44 };
      return S.anim(vol, [
        { transform: at(from, 1, 0), opacity: 1 },
        { transform: at(mid, (1 + to.sc) / 2, -12), opacity: 1, offset: .5 },
        { transform: at({ x: to.x, y: to.y - 15 }, to.sc, 0), opacity: 1, offset: .8 },
        { transform: at(to, to.sc, 0), opacity: 1 }
      ], { duration: 420, easing: 'cubic-bezier(.33,.5,.45,1)' });
    },
    bad(id, v, info) {
      flash(v);
      if (S.calm()) return Promise.resolve();
      /* Glisser : le double revient tout seul au comptoir (socle) ; on ne fait que la bouteille */
      if (info.via === 'drag') return wobble(v);
      const to = neck(v), from = restPt(), dir = to.x >= from.x ? 1 : -1;
      thrown(true);
      const hit = { x: to.x, y: to.top + 4 };
      const p = S.anim(vol, [
        { transform: at(from, 1, 0), opacity: 1 },
        { transform: at({ x: (from.x + hit.x) / 2, y: Math.min(from.y, hit.y) - 30 }, (1 + to.sc) / 2, -8), opacity: 1, offset: .36 },
        { transform: at(hit, to.sc * 1.05, 0), opacity: 1, offset: .5 },
        { transform: at({ x: hit.x + dir * 30, y: hit.y - 16 }, to.sc * 1.1, dir * 50), opacity: 1, offset: .64 },
        { transform: at({ x: from.x + dir * 14, y: from.y - 4 }, .96, dir * 160), opacity: 1, offset: .92 },
        { transform: at(from, 1, 180 * dir), opacity: 1 }
      ], { duration: 380, easing: 'linear' });
      return Promise.all([p, wobble(v)]).then(() => thrown(false));
    },
    placed(id, v) {
      count[v] = (count[v] || 0) + 1; setCount(v);
      if (prise.classList.contains('is-thrown')) backIn();
    },
    unplaced(id, v) { count[v] = Math.max(0, (count[v] || 0) - 1); setCount(v); },
    reset() { for (const v in count) { count[v] = 0; setCount(v); } thrown(false); },
    layout() { S.fit($$('.attr-anneaux-sub, .attr-anneaux-cad b', stand)); },
    win() {
      const lit = $$('button[data-v]', stand).filter(b => (count[b.dataset.v] || 0) > 0);
      lit.forEach((b, i) => setTimeout(() => { S.sparks($('.attr-anneaux-b', b), 10); }, i * 140));
      S.anim($('.attr-anneaux-peluche', stand), [{ opacity: 0, transform: 'translateY(26px) scale(.5) rotate(-12deg)' }, { opacity: 1, transform: 'translateY(-6px) scale(1.08) rotate(4deg)', offset: .65 }, { opacity: 1, transform: 'none' }], 620);
      return S.sleep(Math.min(1300, 650 + lit.length * 140));
    },
    demo(D) {
      const t = $$('button[data-v]', stand)[Math.floor((n - 1) / 2)]; if (!t) return;
      const a = centerOf(prise, stand), b = centerOf($('.attr-anneaux-b', t), stand);
      t.classList.add('is-over'); const t1 = setTimeout(() => t.classList.remove('is-over'), 1200);
      const to = `translate(${((b.x - a.x) * .32).toFixed(1)}px, ${((b.y - a.y) * .32).toFixed(1)}px) scale(.9)`;
      D.anims.push(prise.animate([{ transform: 'none' }, { transform: to, offset: .4 }, { transform: to, offset: .6 }, { transform: 'none' }], { duration: 1300, easing: 'cubic-bezier(.45,0,.25,1)' }));
      D.end = () => { clearTimeout(t1); t.classList.remove('is-over'); };
    }
  };
}, {
  name: 'Lancer d’anneaux', families: ['tri'], drag: false,
  todo: 'Lance l’anneau sur la bonne bouteille.',
  help: 'Balaye l’anneau vers une bouteille, ou touche-la.',
  doneText: 'Tous les anneaux sont posés.'
});
})();
