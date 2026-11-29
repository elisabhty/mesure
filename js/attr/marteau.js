/* Grand Marteau (leçon 110, et les exercices « le bon chiffre » comme 210 ex. 2) : le test de force de la fête foraine.
   Une tour graduée (une graduation = un <button data-v>, du bas vers le haut) et, en haut, la cloche (une réponse à part, ex. « Impossible à mesurer »).
   On touche la graduation : Pixel frappe, le palet monte à cette hauteur. Juste : la graduation s’allume. Faux : le palet retombe, Pixel explique.
   Décor facultatif (spec.scene) : { scale: [valeurs du bas vers le haut], bell: valeur de la cloche }. Sans scale : valeurs numériques triées, sinon l’ordre des options.
   Mode d’emploi du socle : js/attr/README.md. */
(() => {
const P = window.PBQ, J = window.J;
if (!P || !J || !J.register) return;
const { esc, fr, $, $$ } = P;

const BELL = '<svg class="attr-marteau-cl" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3.2c-1.1 0-2 .9-2 2v.8c-4.4 1-7.4 4.9-7.4 9.6v5.6L4 25.4h24l-2.6-4.2v-5.6c0-4.7-3-8.6-7.4-9.6v-.8c0-1.1-.9-2-2-2z" fill="url(#mg)" stroke="#9A7400" stroke-width="1.2" stroke-linejoin="round"/><path d="M12.6 25.4a3.4 3.4 0 0 0 6.8 0" fill="#9A7400"/><path d="M10.4 12.8c.6-2 2-3.4 3.8-4" stroke="#FFF6C4" stroke-width="1.6" fill="none" stroke-linecap="round"/><defs><linearGradient id="mg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE979"/><stop offset="1" stop-color="#E6B400"/></linearGradient></defs></svg>';
const PIXEL = '<svg class="attr-marteau-px" viewBox="0 0 44 52" aria-hidden="true"><path d="M22 2.5v6" stroke="#8A6A00" stroke-width="2" stroke-linecap="round"/><circle cx="22" cy="3.4" r="2.6" fill="#E5484D"/>'
  + '<rect x="6" y="8.5" width="32" height="26" rx="10" fill="#F2C811" stroke="#C99A00" stroke-width="1.5"/><rect x="11" y="13.5" width="22" height="15" rx="6" fill="#141B3C"/>'
  + '<path d="M15 21.5q2.5-3 5 0M24 21.5q2.5-3 5 0" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M19.5 25q2.5 1.6 5 0" stroke="#fff" stroke-width="1.4" fill="none" stroke-linecap="round"/>'
  + '<rect x="11" y="34" width="22" height="15" rx="6" fill="#F2C811" stroke="#C99A00" stroke-width="1.5"/><circle cx="36.5" cy="40" r="3.6" fill="#F2C811" stroke="#C99A00" stroke-width="1.4"/><path d="M15.5 41h13" stroke="#C99A00" stroke-width="1.2" stroke-linecap="round"/></svg>';
const MALLET = '<svg class="attr-marteau-ml" viewBox="0 0 52 22" aria-hidden="true"><rect x="12" y="9.2" width="38" height="3.6" rx="1.8" fill="#9A6A3A"/><rect x="1" y="1" width="15" height="20" rx="4" fill="#E5484D" stroke="#B4232A" stroke-width="1.2"/><rect x="3" y="3" width="3" height="16" rx="1.5" fill="#fff" fill-opacity=".45"/></svg>';
const num = v => { const s = String(v).replace('−', '-').replace(',', '.').replace(/\s/g, ''); return s !== '' && isFinite(+s) ? +s : NaN; };

J.register('marteau', S => {
  const deco = S.decor || {};
  const bellV = deco.bell != null ? String(deco.bell) : null;
  /* Graduations du bas vers le haut */
  let scale = deco.scale ? deco.scale.map(String).filter(v => S.options.some(o => o.v === v)) : null;
  if (!scale) { const rest = S.options.filter(o => o.v !== bellV); scale = (rest.every(o => !isNaN(num(o.v))) ? rest.slice().sort((a, b) => num(a.v) - num(b.v)) : rest).map(o => o.v); }
  S.options.forEach(o => { if (o.v !== bellV && !scale.includes(o.v)) scale.push(o.v); });
  const optOf = v => S.options.find(o => o.v === v);
  const bell = bellV && optOf(bellV);
  const N = S.rows.length;

  /* 1. Décor : la tour (graduations-boutons à gauche, rail avec le palet), la cloche en haut ; à droite, la carte et Pixel avec son maillet */
  S.scene.innerHTML = `<div class="attr-marteau-stand"><div class="attr-marteau-in${bell ? ' has-bell' : ''}" style="--n:${scale.length}">
    ${bell ? `<button class="attr-marteau-cloche" type="button" data-v="${esc(bell.v)}" aria-label="${esc(fr(bell.t))}"><span class="attr-marteau-plaque"><span class="attr-lab">${esc(J.glue(fr(bell.t)))}</span>${BELL}<em class="attr-marteau-n" aria-hidden="true" hidden></em><i class="attr-marteau-x" aria-hidden="true"></i></span></button>`
      : `<span class="attr-marteau-cloche is-deco" aria-hidden="true"><span class="attr-marteau-plaque"><span></span>${BELL}</span></span>`}
    <div class="attr-marteau-grads">${scale.map(v => { const o = optOf(v); return `<button class="attr-marteau-grad" type="button" data-v="${esc(v)}" aria-label="${esc(fr(o.t))}"><span class="attr-marteau-plaque"><i class="attr-marteau-lampe" aria-hidden="true"></i><span class="attr-lab">${esc(fr(o.t))}</span><em class="attr-marteau-n" aria-hidden="true" hidden></em><i class="attr-marteau-x" aria-hidden="true"></i></span></button>`; }).join('')}</div>
    <div class="attr-marteau-rail" aria-hidden="true"><i class="attr-marteau-tube"></i><i class="attr-marteau-palet"></i><i class="attr-marteau-socle"></i></div>
    <div class="attr-marteau-droite">
      <div class="attr-marteau-enseigne" aria-hidden="true"><b>Test de force</b><span><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span></div>
      <div class="attr-marteau-carte" role="group"></div>
      <div class="attr-marteau-record" aria-hidden="true"><b>Record !</b></div>
    </div>
    <div class="attr-marteau-frappeur" aria-hidden="true"><span class="attr-marteau-bras">${MALLET}</span>${PIXEL}</div>
  </div></div>`;
  const stand = $('.attr-marteau-stand', S.scene), carte = $('.attr-marteau-carte', stand), palet = $('.attr-marteau-palet', stand), bras = $('.attr-marteau-bras', stand);
  const cible = v => stand.querySelector(`button[data-v="${CSS.escape(String(v))}"]`);
  const count = {};

  /* 2. Toucher une graduation (ou la cloche) = S.choose(carte en cours, valeur) */
  $$('button[data-v]', stand).forEach(b => b.addEventListener('click', () => S.choose(S.current(), b.dataset.v, { via: 'tap', el: b })));

  /* Carte en cours, dessinée à droite de la tour (la place de la plus grande : rien ne saute) */
  /* Les noms techniques (Copie_Export_Confirmee_Retiree) peuvent passer à la ligne après un « _ », jamais au milieu d’un mot */
  const brk = t => esc(fr(t)).replace(/_(?=[A-Za-zÀ-ÿ0-9])/g, '_<wbr>');
  const cardHtml = (r, k) => `<b class="attr-marteau-q">${brk(r.t)}</b>${r.sub ? `<small class="attr-marteau-q">${brk(r.sub)}</small>` : ''}<em class="attr-marteau-k" aria-hidden="true">${k}/${N}</em>`;
  function measure() {
    if (!carte.offsetWidth) return;
    const m = document.createElement('div'); m.className = 'attr-marteau-mesure'; m.setAttribute('aria-hidden', 'true'); carte.parentNode.appendChild(m);
    let max = 0; S.rows.forEach(r => { const c = document.createElement('div'); c.className = 'attr-marteau-carte'; c.innerHTML = cardHtml(r, N); m.appendChild(c); max = Math.max(max, c.offsetHeight); });
    m.remove(); if (max) $('.attr-marteau-in', stand).style.setProperty('--carte-h', max + 'px');
  }
  const doneTxt = () => fr(S.spec.doneText || (S.keyed ? 'Tous les coups sont justes.' : 'Tout est frappé : vérifie.'));

  /* Géométrie : hauteur (px de mise en page) entre le palet au repos et le centre d’une graduation */
  const k = () => J.scaleOf(S.root) || 1;
  const rise = v => { const t = cible(v); const a = palet.getBoundingClientRect(), b = (t.classList.contains('attr-marteau-cloche') ? $('.attr-marteau-cl', t) : t).getBoundingClientRect(); return (b.top + b.height / 2 - (a.top + a.height / 2)) / k(); };
  const strike = () => S.anim(bras, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-34deg)', offset: .55 }, { transform: 'rotate(-28deg)', offset: .75 }, { transform: 'rotate(0deg)' }], 300);
  const flash = v => { const b = cible(v); if (!b) return; b.classList.add('is-no'); setTimeout(() => b.classList.remove('is-no'), S.calm() ? 900 : 650); };
  function setCount(v) {
    const b = cible(v); if (!b) return;
    const c = count[v] || 0, o = optOf(v), badge = $('.attr-marteau-n', b);
    b.classList.toggle('is-lit', c > 0);
    badge.textContent = c ? '×' + c : ''; badge.hidden = S.keyed || !c;
    b.setAttribute('aria-label', `${fr(o.t)}${!S.keyed && c ? ` (${c} carte${c > 1 ? 's' : ''})` : ''}`);
  }

  /* 3. Rendus propres à l’attraction */
  return {
    show(id, i, n) {
      const r = id && S.row(id);
      carte.classList.toggle('is-end', !r);
      if (!r) { carte.innerHTML = `<p class="attr-marteau-fin">${esc(doneTxt())}</p>`; carte.removeAttribute('aria-label'); return; }
      carte.innerHTML = cardHtml(r, i);
      carte.setAttribute('aria-label', `Carte ${i} sur ${n} : ${fr(r.t)}${r.sub ? ', ' + fr(r.sub) : ''}`);
      S.anim(carte, [{ opacity: .3, transform: 'translateY(8px) scale(.97)' }, { opacity: 1, transform: 'none' }], 220);
    },
    good(id, v) {
      if (S.calm()) return S.anim($('.attr-marteau-plaque', cible(v)), [{ opacity: .5 }, { opacity: 1 }], 150);
      const h = rise(v);
      strike();
      S.anim(palet, [{ transform: 'none' }, { transform: 'none', offset: .16 }, { transform: `translateY(${h * 1.03}px)`, offset: .46 }, { transform: `translateY(${h}px)`, offset: .52 }, { transform: `translateY(${h}px)`, offset: .7 }, { transform: 'none' }], { duration: 900, easing: 'cubic-bezier(.3,.7,.4,1)' });
      return S.sleep(440);
    },
    bad(id, v) {
      flash(v);
      if (S.calm()) return Promise.resolve();
      const h = rise(v);
      strike();
      const p = S.anim(palet, [{ transform: 'none' }, { transform: 'none', offset: .2 }, { transform: `translateY(${h}px)`, offset: .52, easing: 'cubic-bezier(.4,0,1,1)' }, { transform: 'none', offset: .84 }, { transform: 'translateY(-10px)', offset: .92 }, { transform: 'none' }], { duration: 390, easing: 'cubic-bezier(.25,.8,.35,1)' });
      const sh = S.anim($('.attr-marteau-plaque', cible(v)), [{ transform: 'none' }, { transform: 'translateX(-4px)', offset: .6 }, { transform: 'translateX(3px)', offset: .8 }, { transform: 'none' }], { duration: 380 });
      return Promise.all([p, sh]);
    },
    placed(id, v) { count[v] = (count[v] || 0) + 1; setCount(v); },
    unplaced(id, v) { count[v] = Math.max(0, (count[v] || 0) - 1); setCount(v); },
    reset() { for (const v in count) { count[v] = 0; setCount(v); } },
    layout() { measure(); },
    target: (id, v) => v == null ? null : cible(v),
    win() {
      const top = bell ? cible(bell.v) : $('.attr-marteau-cloche', stand);
      const h = (() => { const a = palet.getBoundingClientRect(), b = $('.attr-marteau-cl', top).getBoundingClientRect(); return (b.bottom - (a.top + a.height / 2)) / k(); })();
      strike();
      S.anim(palet, [{ transform: 'none' }, { transform: 'none', offset: .12 }, { transform: `translateY(${h}px)`, offset: .4 }, { transform: `translateY(${h}px)`, offset: .75 }, { transform: 'none' }], { duration: 1400 });
      setTimeout(() => { S.anim($('.attr-marteau-cl', top), [{ transform: 'none' }, { transform: 'rotate(16deg)' }, { transform: 'rotate(-13deg)' }, { transform: 'rotate(9deg)' }, { transform: 'rotate(-5deg)' }, { transform: 'none' }], 600); S.sparks($('.attr-marteau-cl', top), 12); }, S.fast() ? 0 : 520);
      /* Les graduations s’allument de bas en haut */
      $$('.attr-marteau-grad', stand).forEach((b, i) => setTimeout(() => S.anim($('.attr-marteau-lampe', b), [{ opacity: .4, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1.5)' }, { opacity: 1, transform: 'none' }], 300), i * 90));
      S.anim($('.attr-marteau-record', stand), [{ opacity: 0, transform: 'translateY(10px) scale(.7) rotate(-6deg)' }, { opacity: 1, transform: 'scale(1.08) rotate(3deg)', offset: .6 }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 700 });
      return S.sleep(1450);
    }
  };
}, {
  name: 'Grand Marteau', families: ['tri'],
  todo: 'Frappe à la hauteur du bon chiffre.',
  help: 'Touche une graduation : le palet monte.'
});
})();
