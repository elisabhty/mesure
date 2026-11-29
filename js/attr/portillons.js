/* Portillons du parc (mission 108) — famille Tri. Mode d'emploi du socle : js/attr/README.md.
   Le plan du parc dit la portée d'un filtre : le manège (un visuel) est dans une zone (une page), les zones sont dans le parc
   (toutes les pages) ; la borne en libre-service (un segment) est dans la zone ; le dépôt de livraison (Power Query) est dehors,
   avant l'entrée. Le bâtiment des entrées est sur une île sans pont : sa table n'est reliée à rien.
   La carte en cours (une demande de filtre) est en haut. Toucher un endroit du plan (ou y glisser la carte) y installe le portillon :
   la zone qu'il filtre s'allume (dorée si c'est juste, rouge si c'est trop large ou trop étroit), puis Pixel explique.
   Dernière carte (prédiction) : trois réponses s'affichent sur le parc, scene.choices limite les options de chaque carte.
   Décor : scene.places = { valeur: 'visuel' | 'page' | 'rapport' | 'segment' | 'pq' } (sinon la valeur elle-même),
   scene.lieux = { valeur: 'le manège' … } (légende sous le libellé), scene.ile = { titre, valeur } (bâtiment de l'île). */
(() => {
const P = window.PBQ, J = window.J;
if (!P || !J || !J.register) return;
const { esc, fr } = P;

const SV = (d, c) => `<svg class="attr-portillons-ic" viewBox="0 0 24 24" aria-hidden="true" style="color:${c}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const PLACES = {
  /* un manège : le visuel */
  visuel: ['#D9761E', '<path d="M4 9.5L12 4l8 5.5"/><path d="M4.5 9.5h15"/><path d="M6.5 9.5v9M12 9.5v9M17.5 9.5v9"/><path d="M4 20h16"/><circle cx="6.5" cy="14.5" r="1.4"/><circle cx="17.5" cy="13" r="1.4"/>'],
  /* la porte d'une zone : la page */
  page: ['#2F7FD0', '<path d="M5 20V10a7 7 0 0 1 14 0v10"/><path d="M9 20v-7h6v7"/><path d="M3 20h18"/>'],
  /* l'entrée du parc : toutes les pages */
  rapport: ['#6A4FE0', '<path d="M3 20V8M21 20V8"/><path d="M3 8h18"/><path d="M7 8V4.5l5-1.5 5 1.5V8"/><path d="M7 20v-8h10v8"/><path d="M12 12v8"/>'],
  /* la borne en libre-service : le segment */
  segment: ['#0E8A9A', '<rect x="6" y="3" width="12" height="11" rx="2"/><path d="M9 7.5h6M9 10.5h4"/><path d="M12 14v6M8 20h8"/>'],
  /* le dépôt de livraison : Power Query */
  pq: ['#1D7A45', '<path d="M2.5 16.5V7h11v9.5"/><path d="M13.5 10h4l3 3.5v3h-7"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/><path d="M5 10.5h6"/>']
};
const AREA = { visuel: 'man', page: 'pzone', rapport: 'entree', segment: 'borne', pq: 'depot' };
const FUNNEL = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 3h12L9.4 8.6v4.2L6.6 14V8.6z" fill="currentColor"/></svg>';

J.register('portillons', S => {
  const decor = S.decor || {}, N = S.rows.length;
  const done = fr(S.spec.doneText || 'Tous les filtres sont posés.');
  const placeOf = o => (decor.places && decor.places[o.v]) || (PLACES[o.v] ? o.v : null);
  const placesOpts = S.options.filter(o => placeOf(o)), pronoOpts = S.options.filter(o => !placeOf(o));
  const isProno = id => id != null && S.choices(id).every(o => !placeOf(o));
  const ile = decor.ile || { titre: 'Entrées', valeur: '27' };
  const lieu = o => (decor.lieux && decor.lieux[o.v]) || '';
  const target = o => { const k = placeOf(o), c = PLACES[k]; return `<button class="attr-portillons-lieu is-${k}" type="button" data-v="${esc(o.v)}" style="grid-area:${AREA[k]}" aria-label="${esc(fr(o.t) + (lieu(o) ? ', ' + fr(lieu(o)) : ''))}">
      <span class="attr-portillons-pan">${SV(c[1], c[0])}<span class="attr-portillons-mots"><span class="attr-lab">${esc(J.glue(fr(o.t)))}</span>${lieu(o) ? `<small>${esc(fr(lieu(o)))}</small>` : ''}</span><b class="attr-portillons-pose" aria-hidden="true">${FUNNEL}<i></i></b><i class="attr-portillons-croix" aria-hidden="true"></i></span>
    </button>`; };
  S.scene.innerHTML = `<div class="attr-portillons-plan">
    <div class="attr-portillons-guichet"><div class="attr-card attr-portillons-demande" tabindex="0" role="group"></div></div>
    <div class="attr-portillons-carte">
      <div class="attr-portillons-parc" aria-hidden="true"><span class="attr-portillons-tag">Le rapport</span></div>
      <div class="attr-portillons-zone is-vue" aria-hidden="true"><span class="attr-portillons-tag">Page Vue générale</span></div>
      <div class="attr-portillons-zone is-detail" aria-hidden="true"><span class="attr-portillons-tag">Page Détail des ventes</span>${SV(PLACES.visuel[1], '#9AA1B4')}</div>
      <div class="attr-portillons-etang" aria-hidden="true"><span class="attr-portillons-ile"><b>${esc(fr(String(ile.valeur)))}</b><small>${esc(fr(ile.titre))}</small></span><i class="attr-portillons-pont"></i></div>
      <i class="attr-portillons-allee" aria-hidden="true"></i>
      ${placesOpts.map(target).join('')}
      <div class="attr-portillons-prono" role="group" aria-label="Prédiction">${pronoOpts.map(o => `<button class="attr-portillons-rep" type="button" data-v="${esc(o.v)}"><span class="attr-portillons-pan"><span class="attr-lab">${esc(J.glue(fr(o.t)))}</span><i class="attr-portillons-croix" aria-hidden="true"></i></span></button>`).join('')}</div>
      ${['man', 'pzone', 'entree', 'borne', 'depot'].map(a => `<i class="attr-portillons-portee is-${a}" aria-hidden="true"></i>`).join('')}
    </div>
  </div>`;
  const $ = s => S.scene.querySelector(s), $$ = s => [...S.scene.querySelectorAll(s)];
  const plan = $('.attr-portillons-plan'), guichet = $('.attr-portillons-guichet'), demande = $('.attr-portillons-demande'), carte = $('.attr-portillons-carte');
  const all = $$('button[data-v]');
  const btnOf = v => all.find(b => b.dataset.v === String(v));
  const count = {};
  all.forEach(b => b.addEventListener('click', () => { const id = S.current(); if (id) S.choose(id, b.dataset.v, { via: 'tap', el: b }); }));
  /* Glisser la demande sur le plan ; un lancer vif est ignoré (les endroits sont dispersés, il serait mal deviné) */
  S.drag(demande, { id: () => S.current(), fling: 'none', targets: () => all.filter(b => !b.disabled && b.offsetWidth && b.getClientRects().length && getComputedStyle(b).visibility !== 'hidden') });

  /* ───────── La demande en cours ───────── */
  const inner = (r, k) => `<span class="attr-portillons-ico" aria-hidden="true">${FUNNEL}</span><span class="attr-portillons-txt"><b>${esc(fr(r.t))}</b>${r.sub ? `<small>${esc(fr(r.sub))}</small>` : ''}</span><em class="attr-k" aria-hidden="true">${k}/${N}</em>`;
  function measure() {
    if (!demande.offsetWidth) return;
    const m = document.createElement('div'); m.className = 'attr-portillons-mesure'; m.setAttribute('aria-hidden', 'true'); m.style.width = demande.offsetWidth + 'px'; guichet.appendChild(m);
    let max = 0;
    for (const r of S.rows) { const c = document.createElement('div'); c.className = 'attr-card attr-portillons-demande'; c.innerHTML = inner(r, N); m.appendChild(c); max = Math.max(max, c.offsetHeight); }
    m.remove(); if (max) plan.style.setProperty('--demande-h', Math.ceil(max) + 'px');
  }
  /* Mode du plan : les endroits (cartes 1 à 5), ou les réponses de la prédiction sur le parc */
  function mode(id) {
    const pr = isProno(id);
    plan.classList.toggle('is-prono', pr);
    all.forEach(b => {
      const want = !!id && S.choices(id).some(o => o.v === b.dataset.v);
      const isRep = b.classList.contains('attr-portillons-rep');
      b.disabled = S.locked || !want;
      b.tabIndex = want ? 0 : -1;
      if (isRep) b.hidden = !pr;
    });
  }
  function show(id, k) {
    demande.getAnimations().forEach(a => a.cancel());
    demande.classList.remove('is-no');
    mode(id);
    if (!id) {
      demande.classList.add('is-done'); demande.tabIndex = -1;
      demande.innerHTML = `<span class="attr-portillons-fin">${esc(done)}</span>`; demande.setAttribute('aria-label', done);
      return;
    }
    const r = S.row(id);
    demande.classList.remove('is-done'); demande.tabIndex = 0;
    demande.innerHTML = inner(r, k);
    demande.setAttribute('aria-label', `Demande ${k} sur ${N} : ${fr(r.t)}${r.sub ? ', ' + fr(r.sub) : ''}`);
    if (!S.quick()) S.anim(demande, [{ opacity: 0, transform: 'translateY(-12px)' }, { opacity: 1, transform: 'none' }], 260);
  }

  /* ───────── Portée : la zone qu'un filtre posé à cet endroit atteindrait ───────── */
  const scopeOf = v => { const o = S.options.find(x => x.v === String(v)); const k = o && placeOf(o); return k ? AREA[k] : 'prono'; };
  let lit = null, litT = 0;
  function light(v, cls, ms) {
    clearTimeout(litT); if (lit) lit.forEach(e => e.classList.remove('is-ok', 'is-faux'));
    const a = scopeOf(v);
    /* Prédiction : le filtre est à l'entrée du parc, il éclaire tout le parc… sauf l'île */
    const els = a === 'prono' ? [$('.attr-portillons-portee.is-entree'), $('.attr-portillons-etang')] : a === 'borne' ? [$('.attr-portillons-portee.is-borne'), $('.attr-portillons-portee.is-pzone')] : [$(`.attr-portillons-portee.is-${a}`)];
    lit = els.filter(Boolean); lit.forEach(e => e.classList.add(cls));
    litT = setTimeout(() => { lit.forEach(e => e.classList.remove(cls)); lit = null; }, ms);
  }
  const flash = (el, cls, ms) => { el.classList.add(cls); clearTimeout(el['_t' + cls]); el['_t' + cls] = setTimeout(() => el.classList.remove(cls), ms); };
  const pan = v => btnOf(v).querySelector('.attr-portillons-pan');
  function setCount(v) {
    const b = btnOf(v), k = count[v] || 0, o = S.options.find(x => x.v === String(v));
    b.classList.toggle('is-pose', k > 0);
    const n = b.querySelector('.attr-portillons-pose i'); if (n) n.textContent = k > 1 ? String(k) : '';
    if (placeOf(o)) b.setAttribute('aria-label', `${fr(o.t)}${lieu(o) ? ', ' + fr(lieu(o)) : ''}${k ? `, ${k} filtre${k > 1 ? 's' : ''} posé${k > 1 ? 's' : ''}` : ''}`);
  }
  if (window.ResizeObserver) { let wh = ''; new ResizeObserver(() => { const s = plan.clientWidth + 'x' + plan.clientHeight; if (s !== wh) { wh = s; requestAnimationFrame(measure); } }).observe(plan); }

  return {
    show: (id, k) => show(id, k),
    layout: () => measure(),
    draw: () => requestAnimationFrame(measure),
    good: (id, v) => {
      if (S.fast()) return;
      light(v, 'is-ok', S.calm() ? 700 : 900);
      if (scopeOf(v) === 'prono') flash($('.attr-portillons-ile'), 'is-ok', 900);
      S.anim(pan(v), [{ transform: 'none' }, { transform: 'scale(1.05)' }, { transform: 'none' }], 300);
      return S.sleep(S.calm() ? 150 : 420);
    },
    bad: (id, v, info) => {
      flash(btnOf(v), 'is-no', S.calm() ? 1100 : 950);
      light(v, 'is-faux', 1100);
      if (scopeOf(v) === 'prono') flash($('.attr-portillons-etang'), 'is-sanspont', 1300);
      if (info.via !== 'drag') { flash(demande, 'is-no', 700); S.anim(demande, [{ transform: 'none' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(-2px)' }, { transform: 'none' }], 320); }
      return S.anim(pan(v), [{ transform: 'none' }, { transform: 'translateX(4px)' }, { transform: 'translateX(-3px)' }, { transform: 'none' }], 280);
    },
    placed: (id, v) => {
      count[v] = (count[v] || 0) + 1;
      setCount(v);
      if (!S.fast() && placeOf(S.options.find(x => x.v === String(v)))) S.anim(btnOf(v).querySelector('.attr-portillons-pose'), [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'none' }], 280);
    },
    reset: () => { Object.keys(count).forEach(k => delete count[k]); all.forEach(b => { b.classList.remove('is-no'); setCount(b.dataset.v); }); },
    lock: () => all.forEach(b => { b.disabled = true; }),
    win: () => {
      /* Les portées s'allument une à une, de l'extérieur vers l'intérieur (dépôt, parc, zone, borne, manège), puis s'éteignent ensemble */
      const order = ['depot', 'entree', 'pzone', 'borne', 'man'], els = order.map(a => $(`.attr-portillons-portee.is-${a}`)).filter(Boolean);
      order.forEach((a, i) => setTimeout(() => {
        const e = $(`.attr-portillons-portee.is-${a}`); if (e) e.classList.add('is-ok');
        const b = all.find(x => x.style.gridArea.split(' ')[0] === a); if (b) S.sparks(b.querySelector('.attr-portillons-pan'), 7);
      }, 180 * i));
      setTimeout(() => els.forEach(e => e.classList.remove('is-ok')), 180 * order.length + 700);
      return S.sleep(180 * order.length + 760);
    },
    demo: D => {
      const b = all.find(x => !x.disabled && !x.hidden); if (!b) return;
      b.classList.add('is-over'); const t1 = setTimeout(() => b.classList.remove('is-over'), 1200);
      const a = demande.getBoundingClientRect(), c = b.getBoundingClientRect(), k = J.scaleOf(plan) || 1;
      const to = `translate(${((c.left + c.width / 2 - a.left - a.width / 2) / k * .25).toFixed(1)}px, ${((c.top - a.top) / k * .25).toFixed(1)}px)`;
      D.anims.push(demande.animate([{ transform: 'none' }, { transform: to, offset: .4 }, { transform: to, offset: .62 }, { transform: 'none' }], { duration: 1300, easing: 'cubic-bezier(.45,0,.25,1)' }));
      D.end = () => { clearTimeout(t1); b.classList.remove('is-over'); };
    }
  };
}, { name: 'Portillons du parc', families: ['tri'], todo: 'Installe chaque filtre au bon endroit du parc.', help: 'Touche un endroit du plan, ou glisse le filtre dessus.', doneText: 'Tous les filtres sont posés.' });
})();
