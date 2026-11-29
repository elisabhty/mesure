/* Frappe des médailles (mission 104 ; resservira en 205 ex. 2) : la valeur est une pièce, chaque type est un moule.
   Toucher un moule (ou y glisser la carte) fait descendre la presse : la médaille sort avec LA VALEUR STOCKÉE sous ce type.
   Bon moule : médaille dorée, qui file dans la vitrine. Mauvais moule : la médaille sort telle que Power BI la garderait
   (« 6400 », « 22 », « Erreur »…), fêlée si la valeur a changé, et reste au rebut le temps que Pixel explique.
   scene (facultatif) : { stamp: { idCarte: { valeur: 'ce que devient la pièce' } } } ; sans elle, la médaille garde la valeur de la carte.
   La valeur de la pièce est la sous-ligne de la carte (row.sub), à défaut ce qui suit « : » dans le texte. */
(() => {
const P = window.PBQ, J = window.J;
if (!P || !J || !J.register) return;
const { esc, fr } = P;

/* Icônes des types, comme dans le menu de type de Power Query */
const CAL = '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="3" y="4.5" width="14" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3 8.5h14M7 3v3M13 3v3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
const CALH = '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2" y="4.5" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M2 8h11M5.5 3v3M9.5 3v3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="14" cy="13" r="4.2" fill="#fff" stroke="currentColor" stroke-width="1.5"/><path d="M14 11v2.2l1.4.9" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>';
const VF = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2.5 10.5l2.6 2.6 4.6-5.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 7.5l5 5M17 7.5l-5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
const ICON = t => {
  const s = String(t).toLowerCase();
  if (s === 'texte') return '<b>ABC</b>';
  if (/entier/.test(s)) return '<b>1<sup>2</sup>3</b>';
  if (/fixe/.test(s)) return '<b>$</b>';
  if (/décimal|decimal/.test(s)) return '<b>1.2</b>';
  if (/date\/heure/.test(s)) return CALH;
  if (/^date/.test(s)) return CAL;
  if (/vrai|faux/.test(s)) return VF;
  /* Formats de date (205 ex. 2) : le moule montre la forme qu'il accepte */
  if (/^fran[cç]ais/.test(s)) return '<b>JJ/MM</b>';
  if (s === 'iso') return '<b>AAAA-MM</b>';
  if (/^non/.test(s)) return '<b>?</b>';
  return `<b>${esc(String(t).slice(0, 3))}</b>`;
};

J.register('medailles', S => {
  const D = S.decor || {}, stamp = D.stamp || {};
  const coinOf = id => { const r = S.row(id); if (!r) return ''; if (r.sub) return fr(r.sub); const m = String(r.t).match(/[\s\u00A0\u202F]:\s+(.+)$/); return m ? fr(m[1].trim()) : ''; };
  const resultOf = (id, v) => { const s = stamp[id] && stamp[id][v]; return s != null ? fr(s) : coinOf(id); };
  const isErr = t => /^erreur$/i.test(String(t).trim());

  /* ───── Décor : vitrine (une place par carte), presse et pièce, sortie, puis les moules ───── */
  /* Une rangée de moules (4 au plus, ex. 205) ou deux (104 : 7 moules et le bac) */
  const rows = Math.ceil((S.options.length + (S.options.length % 4 ? 1 : 0)) / 4);
  S.scene.innerHTML = `<div class="attr-medailles-sc r${Math.min(rows, 3)}">
    <div class="attr-medailles-vit" aria-hidden="true"><span class="attr-medailles-vl">Vitrine</span>${S.rows.map(r => `<i class="attr-medailles-slot" data-k="${esc(r.id)}"><span></span></i>`).join('')}</div>
    <div class="attr-medailles-at" aria-hidden="true">
      <div class="attr-medailles-presse">
        <svg class="attr-medailles-bati" viewBox="0 0 140 120" preserveAspectRatio="xMidYMax meet"><rect x="10" y="4" width="120" height="16" rx="6"/><rect x="16" y="18" width="10" height="92" rx="3"/><rect x="114" y="18" width="10" height="92" rx="3"/><rect x="6" y="104" width="128" height="12" rx="5"/><rect class="enclume" x="44" y="88" width="52" height="16" rx="3"/></svg>
        <div class="attr-medailles-tete"><i></i></div>
        <div class="attr-medailles-piece"><b></b></div>
      </div>
      <div class="attr-medailles-sortie">
        <div class="attr-medailles-med" hidden><b class="attr-medailles-mv"></b><span class="attr-medailles-mt"></span></div>
      </div>
    </div>
    <div class="attr-medailles-moules" style="--rows:${rows}">${S.options.map(o => `<button class="attr-medailles-moule" type="button" data-v="${esc(o.v)}" aria-label="Moule ${esc(fr(o.t))}"><span class="attr-medailles-boite"><span class="attr-medailles-ic">${ICON(o.t)}</span><span class="attr-lab">${esc(J.glue ? J.glue(fr(o.t)) : fr(o.t))}</span></span></button>`).join('')}${S.options.length % 4 ? `<div class="attr-medailles-bac" aria-hidden="true"><svg viewBox="0 0 20 20"><path d="M4 6.5h12M8 6.5V4.5h4v2M5.5 6.5l.9 10h7.2l.9-10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>Rebut</div>` : ''}</div>
  </div>`;
  const $ = s => S.scene.querySelector(s);
  const head = $('.attr-medailles-tete'), coin = $('.attr-medailles-piece'), coinV = $('.attr-medailles-piece b');
  const med = $('.attr-medailles-med'), medV = $('.attr-medailles-mv'), medT = $('.attr-medailles-mt');
  const slot = id => S.scene.querySelector(`.attr-medailles-slot[data-k="${CSS.escape(String(id))}"]`);
  S.scene.querySelectorAll('[data-v]').forEach(b => b.addEventListener('click', () => { const id = S.current(); if (id) S.choose(id, b.dataset.v, { via: 'tap', el: b }); }));

  /* La pièce posée sur l'enclume : la valeur de la carte en cours */
  const showCoin = id => { coinV.textContent = id ? coinOf(id) : ''; coin.classList.toggle('is-long', coinV.textContent.length > 8); coin.classList.toggle('is-gone', !id); };
  S.on('card', id => { showCoin(id); });
  showCoin(S.current());
  const clearMed = () => { med.getAnimations().forEach(a => a.cancel()); med.hidden = true; med.className = 'attr-medailles-med'; };

  /* La frappe : la presse descend, la pièce devient médaille avec la valeur stockée dans ce type */
  function strike(id, v, ok) {
    clearMed(); coin.classList.remove('is-struck');
    const val = resultOf(id, v), coinTxt = coinOf(id);
    medV.textContent = val; medT.textContent = S.label(v);
    med.classList.add(ok ? 'is-ok' : isErr(val) ? 'is-err' : val !== coinTxt ? 'is-crack' : 'is-no');
    med.classList.toggle('is-long', val.length > 8);
    /* La tête descend jusqu'à la pièce (distance mesurée : la presse suit la taille de la scène) */
    const k = (S.root.getBoundingClientRect().width / S.root.offsetWidth) || 1;
    const drop = Math.max(4, (coin.getBoundingClientRect().top - head.getBoundingClientRect().bottom) / k + 3);
    const a = [S.anim(head, [{ transform: 'none' }, { transform: `translateY(${drop.toFixed(1)}px)`, offset: .45 }, { transform: 'none' }], 240)];
    return S.sleep(105).then(() => {
      med.hidden = false; coin.classList.add('is-struck');
      a.push(S.anim(med, [{ transform: 'translateX(-40px) scale(.5)', opacity: 0 }, { transform: 'none', opacity: 1 }], 200));
      return Promise.all(a);
    });
  }
  const sayRes = (id, v) => { const val = resultOf(id, v); return isErr(val) ? `${S.label(v)} : erreur de conversion.` : `${S.label(v)} : la médaille porte ${val}.`; };
  let flying = null;
  return {
    good: (id, v, info) => {
      const t = S.target(id, v);
      if (t) S.anim(t.querySelector('.attr-medailles-boite'), [{ transform: 'none' }, { transform: 'scale(1.06)' }, { transform: 'none' }], 260);
      if (info.via !== 'drag') S.anim(S.card, [{ opacity: 1 }, { opacity: .35 }], { duration: 200, fill: 'forwards' });
      return strike(id, v, true).then(() => {
        /* La médaille file dans la vitrine (l'état final, la place remplie, vient de placed) */
        const s = slot(id); if (!s || S.quick()) return;
        const a = med.getBoundingClientRect(), b = s.getBoundingClientRect(), k = (S.root.getBoundingClientRect().width / S.root.offsetWidth) || 1;
        flying = S.anim(med, [{ transform: 'none', opacity: 1 }, { transform: `translate(${((b.left + b.width / 2 - a.left - a.width / 2) / k).toFixed(1)}px, ${((b.top + b.height / 2 - a.top - a.height / 2) / k).toFixed(1)}px) scale(.3)`, opacity: .2 }], { duration: 320, fill: 'forwards' });
        flying.then(() => { if (med.classList.contains('is-ok')) { clearMed(); coin.classList.remove('is-struck'); } });
      });
    },
    bad: (id, v, info) => {
      const t = S.target(id, v);
      if (t) { t.classList.add('is-no'); setTimeout(() => t.classList.remove('is-no'), S.calm() ? 900 : 600); }
      S.announce(`Résultat : ${sayRes(id, v)}`);
      const p = strike(id, v, false);
      /* La médaille ratée reste à la sortie (la conséquence) ; la pièce revient sur l'enclume, le bac s'allume un instant */
      const bac = S.scene.querySelector('.attr-medailles-bac');
      p.then(() => { coin.classList.remove('is-struck'); if (bac) { bac.classList.add('is-hit'); setTimeout(() => bac.classList.remove('is-hit'), 700); } });
      if (info.via === 'drag') return p;
      S.card.classList.add('is-no'); setTimeout(() => S.card.classList.remove('is-no'), 600);
      return Promise.all([p, S.anim(S.card, [{ transform: 'none' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(-3px)' }, { transform: 'none' }], 320)]);
    },
    placed: (id, v) => {
      const s = slot(id); if (s) { s.classList.add('is-full'); s.firstElementChild.innerHTML = ICON(S.label(v)); }
      S.announce(`Résultat : ${sayRes(id, v)}`);
      coin.classList.remove('is-struck');
      if (S.quick()) clearMed();
    },
    reset: () => { clearMed(); S.scene.querySelectorAll('.attr-medailles-slot').forEach(s => { s.classList.remove('is-full'); s.firstElementChild.innerHTML = ''; }); coin.classList.remove('is-struck'); showCoin(S.current()); },
    lock: () => { showCoin(null); },
    /* Victoire : les médailles de la vitrine brillent l'une après l'autre */
    win: () => {
      showCoin(null); clearMed();
      const ss = [...S.scene.querySelectorAll('.attr-medailles-slot')];
      ss.forEach((s, i) => setTimeout(() => { s.classList.add('is-shine'); S.sparks(s, 8, .7); }, i * 140));
      return S.sleep(450 + ss.length * 140);
    }
  };
  /* fling: 'none' : deux rangées de moules l'une derrière l'autre, un lancer visé par l'angle serait ambigu ; un geste vif ramène la pièce, sans erreur */
}, { name: 'Frappe des médailles', families: ['tri'], fling: 'none', todo: 'Glisse la pièce dans le moule de son type.', help: 'Touche un moule, ou glisse la pièce dessus.', doneText: 'Collection complète !' });
})();
