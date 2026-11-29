/* Autos tamponneuses (mission 206) — famille Tri. Mode d'emploi du socle : js/attr/README.md.
   La piste montre la carte en cours : un besoin (texte de la carte) et l'« avant » sous forme d'autos qui portent les valeurs.
   Les cibles sont les commandes de Power Query (avec leur chemin de menu), puis, pour les cartes de prédiction,
   trois résultats possibles (scene.choices limite les options de chaque carte : le socle redessine la rangée).
   Toucher une commande (ou y pousser l'auto) : la piste rejoue la commande. Juste : l'« après » se pose (fractionner sépare
   l'auto en plusieurs, extraire en détache un morceau, fusionner les colonnes les tamponne en une, fusionner des requêtes fait
   venir une auto de l'autre piste). Faux : la piste rejoue le résultat de la commande choisie, en rouge, puis revient ; Pixel explique.
   Décor : scene.menu = { valeur: 'Transformer › …' } ; scene.cars = { id: { avant: [..], apres: [..] (null = cellule null),
   op: 'tag affiché', autre: 'nom de l'autre table', perdu: 'morceau perdu', lignes: true (après en lignes) } } ;
   scene.faux = { id: { valeur: [..] } } (résultat montré pour une mauvaise commande). */
(() => {
const P = window.PBQ, J = window.J;
if (!P || !J || !J.register) return;
const { esc, fr } = P;
const TEINTES = ['#4C9BE8', '#F07A5C', '#3FB592', '#7B5CF0', '#F2C811', '#E0679B'];

J.register('autos', S => {
  const decor = S.decor || {}, N = S.rows.length, cars = decor.cars || {}, menu = decor.menu || {};
  const done = fr(S.spec.doneText || 'Chaque commande a son effet.');
  S.scene.innerHTML = `<div class="attr-autos-piste">
    <div class="attr-card attr-autos-besoin" tabindex="0" role="group"></div>
    <div class="attr-autos-arene" aria-hidden="true">
      <i class="attr-autos-perche"></i>
      <span class="attr-autos-op"></span>
      <div class="attr-autos-voitures"></div>
      <span class="attr-autos-autre"></span>
    </div>
  </div>`;
  const $ = s => S.scene.querySelector(s), $$ = s => [...S.scene.querySelectorAll(s)];
  const piste = $('.attr-autos-piste'), besoin = $('.attr-autos-besoin'), arene = $('.attr-autos-arene'), zone = $('.attr-autos-voitures'), opTag = $('.attr-autos-op'), autre = $('.attr-autos-autre');
  /* Les commandes et les résultats : une rangée de boutons sous la piste, redessinée seulement quand les choix de la carte changent
     (à la fin, les boutons de la dernière carte restent : la rangée garde sa hauteur, rien ne saute) */
  S.opts.classList.add('attr-autos-rangee');
  let shownChoices = '';
  function cmds(id) {
    if (!id) return;
    const list = S.choices(id), sig = list.map(o => o.v).join('|');
    if (sig === shownChoices) return;
    shownChoices = sig;
    const isCmd = list.some(o => menu[o.v]);
    S.opts.dataset.n = list.length; S.opts.classList.toggle('is-cmds', isCmd);
    S.opts.innerHTML = list.map(o => { const m = menu[o.v] ? fr(menu[o.v].split('›')[0].trim()) : ''; return `<button class="attr-autos-cmd" type="button" data-v="${esc(o.v)}" aria-label="${esc(S.label(o.v) + (m ? ', menu ' + m : ''))}"><span class="attr-autos-box"><span class="attr-lab${o.v === 'null' ? ' attr-autos-null' : ''}">${esc(J.glue(S.label(o.v)))}</span>${m ? `<small class="attr-autos-menu">${esc(m)}</small>` : ''}<i class="attr-autos-croix" aria-hidden="true"></i></span></button>`; }).join('');
    S.opts.querySelectorAll('button[data-v]').forEach(b => b.addEventListener('click', () => { const c = S.current(); if (c) S.choose(c, b.dataset.v, { via: 'tap', el: b }); }));
    requestAnimationFrame(() => S.fit([...S.opts.querySelectorAll('.attr-lab')]));
  }
  cmds(S.current());
  S.on('card', id => cmds(id));
  S.on('change', () => S.opts.querySelectorAll('button[data-v]').forEach(b => { b.disabled = S.locked || !S.current(); }));
  /* Pousser l'auto sur une commande (un lancer vif est ignoré : les commandes sont en grille, il serait mal deviné) */
  S.drag(zone, { id: () => S.current(), fling: 'none', targets: () => [...S.opts.querySelectorAll('button[data-v]:not([disabled])')] });

  /* ───────── Les autos ───────── */
  let tint = 0;
  const car = (v, cls = '') => {
    const isNull = v === null;
    const e = document.createElement('span');
    e.className = `attr-autos-auto${isNull ? ' is-null' : ''}${cls ? ' ' + cls : ''}`;
    e.style.setProperty('--c', TEINTES[tint++ % TEINTES.length]);
    e.innerHTML = `<b>${isNull ? 'null' : esc(fr(String(v)))}</b>`;
    return e;
  };
  function lay(values, o = {}) {
    zone.innerHTML = ''; tint = o.tint || 0;
    zone.classList.toggle('is-lignes', !!o.lignes);
    values.forEach(v => zone.appendChild(car(v, o.cls)));
    return [...zone.children];
  }
  /* Centre d'un élément dans l'arène (échelle d'affichage comprise) */
  const k = () => J.scaleOf(arene) || 1;
  const ctr = el => { const A = arene.getBoundingClientRect(), r = el.getBoundingClientRect(); return { x: (r.left + r.width / 2 - A.left) / k(), y: (r.top + r.height / 2 - A.top) / k() }; };
  let shown = null;
  function avant(id) {
    const c = cars[id] || {};
    opTag.textContent = c.op ? fr(c.op) : ''; opTag.hidden = !c.op;
    autre.textContent = ''; autre.classList.remove('is-on');
    arene.classList.remove('is-faux', 'is-ok');
    lay(c.avant || [S.row(id).t]);
  }
  function show(id, k2) {
    besoin.getAnimations().forEach(a => a.cancel());
    shown = id;
    if (!id) {
      besoin.classList.add('is-done'); besoin.tabIndex = -1;
      besoin.innerHTML = `<span class="attr-autos-fin">${esc(done)}</span>`; besoin.setAttribute('aria-label', done);
      return;
    }
    const r = S.row(id);
    besoin.classList.remove('is-done', 'is-no'); besoin.tabIndex = 0;
    besoin.innerHTML = `<span class="attr-autos-txt"><b>${esc(fr(r.t))}</b>${r.sub ? `<small>${esc(fr(r.sub))}</small>` : ''}</span><em class="attr-k" aria-hidden="true">${k2}/${N}</em>`;
    besoin.setAttribute('aria-label', `Carte ${k2} sur ${N} : ${fr(r.t)}${r.sub ? ', ' + fr(r.sub) : ''}`);
    if (!S.quick()) S.anim(besoin, [{ opacity: 0, transform: 'translateY(-10px)' }, { opacity: 1, transform: 'none' }], 240);
    /* Juste après une bonne réponse, l'après reste un instant sur la piste, puis les autos de la carte suivante arrivent */
    clearTimeout(nextT);
    const enter = () => { nextT = 0; avant(id); if (!S.quick()) S.anim(zone, [{ opacity: 0, transform: 'scale(.92)' }, { opacity: 1, transform: 'none' }], 260); };
    if (!S.quick() && performance.now() - goodAt < 700) { nextT = setTimeout(enter, 650); pendingEnter = enter; } else enter();
  }
  let nextT = 0, goodAt = -1e9, pendingEnter = null;
  /* Un geste pendant ce délai : la carte suivante arrive tout de suite */
  const flush = () => { if (nextT) { clearTimeout(nextT); nextT = 0; if (pendingEnter) pendingEnter(); } pendingEnter = null; };
  /* La taille de la carte du besoin est celle de la plus grande : rien ne saute */
  function measure() {
    if (!besoin.offsetWidth) return;
    const m = document.createElement('div'); m.className = 'attr-autos-mesure'; m.setAttribute('aria-hidden', 'true'); m.style.width = besoin.offsetWidth + 'px'; piste.appendChild(m);
    let max = 0;
    for (const r of S.rows) { const c = document.createElement('div'); c.className = 'attr-card attr-autos-besoin'; c.innerHTML = `<span class="attr-autos-txt"><b>${esc(fr(r.t))}</b>${r.sub ? `<small>${esc(fr(r.sub))}</small>` : ''}</span><em class="attr-k">${N}/${N}</em>`; m.appendChild(c); max = Math.max(max, c.offsetHeight); }
    m.remove(); if (max) piste.style.setProperty('--besoin-h', Math.ceil(max) + 'px');
  }

  /* ───────── Rejouer une commande : de l'avant à l'après (FLIP, Web Animations) ───────── */
  const modeOf = v => /^frac/.test(v) ? 'frac' : /^extr/.test(v) ? 'extr' : /^fcol/.test(v) ? 'fcol' : /^freq/.test(v) ? 'freq' : 'pred';
  async function play(id, v, values, faux) {
    const c = cars[id] || {}, mode = modeOf(v), calm = S.calm(), fast = S.fast();
    const before = [...zone.children], from = before.map(ctr);
    const mid = from.length ? { x: from.reduce((a, p) => a + p.x, 0) / from.length, y: from.reduce((a, p) => a + p.y, 0) / from.length } : { x: arene.clientWidth / 2, y: arene.clientHeight / 2 };
    /* Fusionner les colonnes : les autos se tamponnent au milieu avant de n'en faire qu'une */
    if (mode === 'fcol' && !calm && !fast && before.length > 1) await Promise.all(before.map((e, i) => S.anim(e, [{ transform: 'none' }, { transform: `translateX(${(mid.x - from[i].x) * .8}px) scale(.96)` }], { duration: 170, easing: 'cubic-bezier(.5,0,.8,.6)' })));
    const after = lay(values, { lignes: !faux && c.lignes || (faux && c.fauxLignes && c.fauxLignes[v]), cls: faux ? 'is-faux' : '', tint: 0 });
    if (mode === 'freq' && !faux && c.autre) { autre.textContent = fr(c.autre); autre.classList.add('is-on'); }
    if (fast) return;
    if (calm) { after.forEach(e => S.anim(e, [{ opacity: 0 }, { opacity: 1 }], 150)); return S.sleep(150); }
    const anims = after.map((e, i) => {
      const p = ctr(e);
      /* Fusionner des requêtes : la valeur trouvée arrive de l'autre table, à droite */
      const o = mode === 'freq' && i === after.length - 1 && !faux ? { x: arene.clientWidth + 40, y: p.y } : mid;
      return S.anim(e, [{ transform: `translate(${(o.x - p.x).toFixed(1)}px, ${(o.y - p.y).toFixed(1)}px) scale(.7)`, opacity: .2 }, { transform: 'none', opacity: 1 }], { duration: mode === 'freq' ? 380 : 320, easing: 'cubic-bezier(.3,1.25,.5,1)', delay: i * 40 });
    });
    /* Le morceau perdu sans erreur : il sort de la piste en silence */
    if (c.perdu && !faux && v === S.key()[id]) {
      const g = car(c.perdu, 'is-perdu'); zone.appendChild(g);
      S.anim(g, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(24px) rotate(14deg)' }], { duration: 520, fill: 'forwards' }).then(() => g.remove());
    }
    return Promise.all(anims);
  }
  let revertT = 0;
  const flash = (el, cls, ms) => { el.classList.add(cls); clearTimeout(el['_t' + cls]); el['_t' + cls] = setTimeout(() => el.classList.remove(cls), ms); };
  if (window.ResizeObserver) { let w0 = 0; new ResizeObserver(() => { const w = piste.clientWidth; if (w !== w0) { w0 = w; requestAnimationFrame(measure); } }).observe(piste); }

  return {
    show: (id, k2) => { clearTimeout(revertT); show(id, k2); },
    reset: () => { clearTimeout(revertT); flush(); },
    layout: () => measure(),
    draw: () => requestAnimationFrame(measure),
    good: (id, v) => {
      clearTimeout(revertT); flush();
      const c = cars[id] || {};
      arene.classList.add('is-ok');
      return play(id, v, c.apres || [], false).then(() => { goodAt = performance.now(); return S.sleep(S.fast() ? 0 : 80); });
    },
    bad: (id, v, info) => {
      clearTimeout(revertT); flush();
      const t = S.opts.querySelector(`button[data-v="${CSS.escape(String(v))}"]`);
      if (t) { t.classList.add('is-no'); setTimeout(() => t.classList.remove('is-no'), S.calm() ? 1100 : 950); }
      const c = cars[id] || {}, f = decor.faux && decor.faux[id] && decor.faux[id][v];
      if (info.via !== 'drag') flash(besoin, 'is-no', 700);
      const back = () => { if (shown === id) avant(id); };
      arene.classList.add('is-faux');
      if (f) {
        /* Le résultat de la commande choisie, en rouge : ce n'est pas l'après demandé */
        play(id, v, f, true);
        revertT = setTimeout(back, S.fast() ? 0 : 1300);
        return S.sleep(400);
      }
      /* Commande sans effet sensé ici : les autos se cognent et reculent */
      revertT = setTimeout(back, S.fast() ? 0 : 900);
      return Promise.all([...zone.children].map((e, i) => S.anim(e, [{ transform: 'none' }, { transform: `translateX(${i % 2 ? 7 : -7}px) rotate(${i % 2 ? 3 : -3}deg)` }, { transform: `translateX(${i % 2 ? -4 : 4}px)` }, { transform: 'none' }], 340)));
    },
    placed: () => { clearTimeout(revertT); arene.classList.remove('is-faux'); },
    win: async () => {
      flush();
      /* D'abord l'après de la dernière carte reste lisible, puis toutes les autos font un tour de piste */
      if (!S.fast()) await S.sleep(S.calm() ? 500 : 800);
      const all = lay(Object.values(cars).slice(0, 4).map(c => (c.apres || [])[0]).filter(v => v != null));
      arene.classList.add('is-ok'); opTag.hidden = true; autre.classList.remove('is-on');
      if (!S.calm()) all.forEach((e, i) => S.anim(e, [{ transform: 'none', opacity: 0 }, { transform: `translate(${i % 2 ? 18 : -18}px, ${i < 2 ? -10 : 10}px) rotate(${i % 2 ? 8 : -8}deg)`, opacity: 1, offset: .35 }, { transform: `translate(${i % 2 ? -12 : 12}px, ${i < 2 ? 8 : -8}px)` }, { transform: 'none' }], { duration: 850, delay: i * 60 }));
      all.forEach((e, i) => setTimeout(() => S.sparks(e, 6), 120 + i * 110));
      return S.sleep(950);
    },
    lock: () => S.opts.querySelectorAll('button[data-v]').forEach(b => { b.disabled = true; }),
    demo: D => {
      const b = S.opts.querySelector('button[data-v]'); if (!b) return;
      b.classList.add('is-over'); const t1 = setTimeout(() => b.classList.remove('is-over'), 1200);
      const a = zone.getBoundingClientRect(), c = b.getBoundingClientRect(), kk = J.scaleOf(arene) || 1;
      const to = `translate(${((c.left + c.width / 2 - a.left - a.width / 2) / kk * .25).toFixed(1)}px, ${((c.top - a.top) / kk * .25).toFixed(1)}px)`;
      D.anims.push(zone.animate([{ transform: 'none' }, { transform: to, offset: .4 }, { transform: to, offset: .62 }, { transform: 'none' }], { duration: 1300, easing: 'cubic-bezier(.45,0,.25,1)' }));
      D.end = () => { clearTimeout(t1); b.classList.remove('is-over'); };
    }
  };
}, { name: 'Autos tamponneuses', families: ['tri'], todo: 'Pousse chaque auto vers le bon geste.', help: 'Touche une commande, ou pousse l’auto dessus.', doneText: 'Chaque commande a son effet.' });
})();
