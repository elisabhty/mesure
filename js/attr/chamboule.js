/* Chamboule-tout (mission 202) — famille Ordre. Mode d'emploi du socle : js/attr/README.md.
   Le stand, c'est le fichier reçu, rangée par rangée : les 5 lignes du haut (boîtes), la ligne des en-têtes (planche),
   la caisse des interventions (un petit aperçu Power Query : en-têtes, la ligne M0001, l'index) et, en bas, la note et le pied.
   Chaque balle est une étape. Lancer une balle (la toucher, ou la lancer vers le stand) applique son effet :
   numéroter (les numéros de ligne s'affichent), retirer le haut (les boîtes tombent), promouvoir (la planche devient les noms
   de colonnes, l'index s'appelle « 6 »), renommer (« 6 » devient Ligne_Source), écarter (la note et le pied tombent).
   Mauvaise balle : l'effet s'applique une seconde « en fantôme » pour montrer la conséquence, puis tout revient ; Pixel explique.
   Les étapes reconnues (scene.roles = { id: 'num' | 'top' | 'head' | 'ren' | 'excl' }) ; sinon l'ordre des items. */
(() => {
const P = window.PBQ, J = window.J;
if (!P || !J || !J.register) return;
const { esc, fr } = P;
const ROLES = ['num', 'top', 'head', 'ren', 'excl'];
const BALL = c => `<svg class="attr-chamboule-bille" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="${c}"/><path d="M5.5 8.5c3.5 2.2 9.5 2.2 13 0M5.5 15.5c3.5-2.2 9.5-2.2 13 0" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.4"/><circle cx="8.5" cy="7.5" r="2.2" fill="#fff" fill-opacity=".45"/></svg>`;
const COLORS = { num: '#F2C811', top: '#F07A5C', head: '#4C9BE8', ren: '#7B5CF0', excl: '#3FB592' };

J.register('chamboule', S => {
  const decor = S.decor || {}, items = S.items, N = items.length;
  const roleOf = id => (decor.roles && decor.roles[id]) || ROLES[items.findIndex(i => i.id === id)] || null;
  const idOf = role => (items.find(i => roleOf(i.id) === role) || {}).id;
  const done = fr(S.spec.doneText || '1 100 interventions, chacune avec son adresse.');
  S.scene.innerHTML = `<div class="attr-chamboule-foire">
    <div class="attr-chamboule-stand" data-drop="stand" aria-hidden="true">
      <i class="attr-chamboule-store"></i>
      <div class="attr-chamboule-rang is-haut"><em class="attr-chamboule-cap">Lignes 1\u00A0à\u00A05</em><span class="attr-chamboule-boites">${[1, 2, 3, 4, 5].map(n => `<span class="attr-chamboule-boite${n === 1 ? ' is-titre' : ''}"><i class="attr-chamboule-n">${n}</i>${n === 1 ? '<b>Titre</b>' : '<s></s>'}</span>`).join('')}</span></div>
      <div class="attr-chamboule-rang is-entetes"><em class="attr-chamboule-cap">Ligne 6</em><span class="attr-chamboule-planche"><i class="attr-chamboule-n">6</i><b>ID_Intervention · Attraction · …</b></span></div>
      <div class="attr-chamboule-caisse">
        <table class="attr-chamboule-apercu"><thead><tr><th data-c="1">Column1</th><th data-c="2">Column2</th><th class="is-plus">…</th><th class="is-index" data-c="i">Index</th></tr></thead>
        <tbody><tr><td>M0001</td><td>Pirates</td><td class="is-plus">…</td><td class="is-index"><i class="attr-chamboule-n is-m">7</i></td></tr></tbody></table>
        <span class="attr-chamboule-compte">1 100 interventions</span>
      </div>
      <div class="attr-chamboule-rang is-pied"><span class="attr-chamboule-boite is-mot"><i class="attr-chamboule-n">507</i><b>Note atelier</b></span><span class="attr-chamboule-boite is-mot"><i class="attr-chamboule-n">1108</i><b>Total provisoire</b></span><span class="attr-chamboule-boite is-mot"><i class="attr-chamboule-n">1109</i><b>Fin d’export</b></span><p class="attr-chamboule-fin"></p></div>
    </div>
    <div class="attr-chamboule-comptoir">${items.map(it => { const r = roleOf(it.id); return `<button class="attr-chamboule-lancer is-${r}" type="button" data-id="${esc(it.id)}" aria-label="${esc(fr(it.t))}"><span class="attr-chamboule-box">${BALL(COLORS[r] || '#F2C811')}<b class="attr-chamboule-rg" aria-hidden="true"></b><span class="attr-lab">${esc(J.glue(fr(it.t)).replace(/([A-Za-zÀ-ÿ])-([A-Za-zÀ-ÿ])/g, '$1\u2011$2'))}</span><i class="attr-chamboule-croix" aria-hidden="true"></i></span></button>`; }).join('')}</div>
    <span class="attr-chamboule-vol" aria-hidden="true">${BALL('#F2C811')}</span>
  </div>`;
  const $ = s => S.scene.querySelector(s), $$ = s => [...S.scene.querySelectorAll(s)];
  const foire = $('.attr-chamboule-foire'), stand = $('.attr-chamboule-stand'), vol = $('.attr-chamboule-vol');
  const balls = $$('.attr-chamboule-lancer');
  const ballOf = id => balls.find(b => b.dataset.id === String(id));
  balls.forEach(b => {
    b.addEventListener('click', () => S.choose(b.dataset.id, null, { via: 'tap', el: b }));
    /* Une balle se lance vers le stand (un geste vif suffit) ou s'y glisse */
    S.drag(b, { id: () => b.dataset.id, targets: () => [stand], can: () => !b.disabled });
  });

  /* ───────── Le fichier selon les étapes posées (et une étape « fantôme » pour montrer une erreur) ───────── */
  const placedRoles = () => S.values().map(roleOf);
  function render(ghost) {
    const set = new Set(placedRoles()), g = ghost ? roleOf(ghost) : null;
    const has = r => set.has(r);
    const cls = (sel, c, on) => { const e = $(sel); if (e) e.classList.toggle(c, !!on); };
    /* Numéros de ligne (colonne d'index) : posés, ou ce qu'ils deviendraient si l'on retirait d'abord le haut */
    const numbered = has('num') || g === 'top';
    foire.classList.toggle('is-num', numbered);
    const shift = g === 'top' && !has('num') ? 5 : 0;
    $$('.attr-chamboule-rang.is-haut .attr-chamboule-n').forEach((n, i) => { n.textContent = String(i + 1); });
    $('.attr-chamboule-planche .attr-chamboule-n').textContent = String(6 - shift);
    $('.attr-chamboule-n.is-m').textContent = String(7 - shift);
    const pied = $$('.attr-chamboule-rang.is-pied .attr-chamboule-n'); [507, 1108, 1109].forEach((v, i) => { pied[i].textContent = String(v - shift); pied[i].classList.toggle('is-faux', !!shift); });
    cls('.attr-chamboule-n.is-m', 'is-faux', shift);
    cls('.attr-chamboule-planche .attr-chamboule-n', 'is-faux', shift);
    /* Le haut tombe ; la ligne d'en-têtes rejoint la caisse ; la note et le pied tombent */
    cls('.attr-chamboule-rang.is-haut', 'is-bas', has('top') || g === 'top');
    cls('.attr-chamboule-rang.is-haut', 'is-fantome', g === 'top');
    cls('.attr-chamboule-rang.is-haut .is-titre', 'is-promu', g === 'head');
    cls('.attr-chamboule-rang.is-entetes', 'is-bas', has('head'));
    cls('.attr-chamboule-rang.is-pied', 'is-bas', has('excl'));
    cls('.attr-chamboule-rang.is-pied', 'is-tremble', g === 'excl');
    /* Noms de colonnes de l'aperçu */
    const th1 = $('th[data-c="1"]'), th2 = $('th[data-c="2"]'), thi = $('th[data-c="i"]');
    if (g === 'head') { th1.textContent = 'WONDERLAND'; th2.textContent = 'Column2'; }
    else if (has('head')) { th1.textContent = 'ID_Intervention'; th2.textContent = 'Attraction'; }
    else { th1.textContent = 'Column1'; th2.textContent = 'Column2'; }
    th1.classList.toggle('is-faux', g === 'head' || g === 'excl');
    thi.textContent = g === 'head' ? '1' : g === 'ren' ? (has('num') ? 'Index' : '?') : has('ren') ? 'Ligne_Source' : has('head') ? '6' : 'Index';
    thi.classList.toggle('is-faux', g === 'head' || g === 'ren');
    thi.classList.toggle('is-or', has('head') && !has('ren') && !g);
    foire.classList.toggle('has-index', numbered || g === 'ren');
    foire.classList.toggle('is-fantome', !!g);
  }
  /* ───────── La balle qui vole du comptoir au stand (Web Animations, un seul moteur) ───────── */
  const k = () => J.scaleOf(foire) || 1;
  const at = el => { const F = foire.getBoundingClientRect(), r = el.getBoundingClientRect(); return { x: (r.left + r.width / 2 - F.left) / k(), y: (r.top + r.height / 2 - F.top) / k() }; };
  const aimOf = role => role === 'top' ? '.attr-chamboule-rang.is-haut' : role === 'head' ? '.attr-chamboule-planche' : role === 'excl' ? '.attr-chamboule-rang.is-pied' : role === 'ren' ? 'th[data-c="i"]' : '.attr-chamboule-caisse';
  function throwBall(id) {
    const b = ballOf(id); if (!b) return Promise.resolve();
    const a = at(b.querySelector('.attr-chamboule-bille')), t = at($(aimOf(roleOf(id))));
    vol.innerHTML = BALL(COLORS[roleOf(id)] || '#F2C811');
    const mid = { x: (a.x + t.x) / 2, y: Math.min(a.y, t.y) - 40 };
    const tr = (p, s) => `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) scale(${s})`;
    return S.anim(vol, [{ opacity: 1, transform: tr(a, 1) }, { opacity: 1, transform: tr(mid, .9), offset: .55 }, { opacity: 1, transform: tr(t, .7), offset: .92 }, { opacity: 0, transform: tr(t, 1.3) }], { duration: 360, easing: 'cubic-bezier(.3,.1,.5,1)' });
  }
  /* Une rangée qui tombe (l'état final, lui, est posé par la classe is-bas) */
  const fall = sel => { const r = $(sel); if (!r || S.calm() || S.fast()) return; [...r.querySelectorAll('.attr-chamboule-boite')].forEach((bx, i) => S.anim(bx, [{ transform: 'none', opacity: 1 }, { transform: `translateY(18px) rotate(${i % 2 ? 24 : -20}deg)`, opacity: 0 }], { duration: 420, delay: i * 40 })); };
  function step(id) {
    const b = ballOf(id); if (!b) return;
    const k2 = S.values().indexOf(id);
    b.querySelector('.attr-chamboule-rg').textContent = k2 >= 0 ? String(k2 + 1) : '';
    b.classList.toggle('is-lance', k2 >= 0);
    b.disabled = k2 >= 0 || S.locked;
    b.setAttribute('aria-label', k2 >= 0 ? `Étape ${k2 + 1} : ${fr(S.item(id).t)}` : fr(S.item(id).t));
  }
  function setDone() {
    const p = $('.attr-chamboule-fin'), end = S.values().length === N;
    p.textContent = end ? done : ''; foire.classList.toggle('is-fini', end);
  }
  let ghostT = 0;
  render(null);

  return {
    good: (id) => {
      if (S.fast()) return;
      const r = roleOf(id);
      if (S.calm()) return S.sleep(120);
      /* La rangée visée tombe pendant que la balle arrive */
      return throwBall(id).then(() => { if (r === 'top') fall('.attr-chamboule-rang.is-haut'); if (r === 'excl') fall('.attr-chamboule-rang.is-pied'); if (r === 'head') S.anim($('.attr-chamboule-planche'), [{ transform: 'none', opacity: 1 }, { transform: 'translateY(26px) scale(.9)', opacity: 0 }], 300); });
    },
    bad: (id) => {
      const b = ballOf(id);
      b.classList.add('is-no'); setTimeout(() => b.classList.remove('is-no'), S.calm() ? 1100 : 950);
      /* La conséquence, une seconde, puis tout revient */
      clearTimeout(ghostT);
      const show = () => { render(id); ghostT = setTimeout(() => render(null), 1150); };
      if (S.fast()) { show(); return; }
      if (S.calm()) { show(); return S.sleep(150); }
      throwBall(id).then(show);
      return S.sleep(400);
    },
    placed: (id) => { clearTimeout(ghostT); render(null); items.forEach(i => step(i.id)); setDone(); },
    reset: () => { clearTimeout(ghostT); render(null); items.forEach(i => step(i.id)); setDone(); },
    flag: () => {},
    win: () => {
      const c = $('.attr-chamboule-caisse');
      S.anim(c, [{ transform: 'none' }, { transform: 'scale(1.04)' }, { transform: 'none' }], 420);
      S.sparks(c, 14);
      setTimeout(() => S.sparks($('.attr-chamboule-apercu th[data-c="i"]'), 8), 380);
      balls.forEach((b, i) => setTimeout(() => S.sparks(b.querySelector('.attr-chamboule-bille'), 5), 120 * i));
      return S.sleep(1300);
    },
    demo: D => {
      const b = balls.find(x => !x.disabled); if (!b) return;
      b.classList.add('is-over'); const t1 = setTimeout(() => b.classList.remove('is-over'), 1200);
      const bb = b.querySelector('.attr-chamboule-bille');
      D.anims.push(bb.animate([{ transform: 'none' }, { transform: 'translateY(-14px) scale(1.1)', offset: .35 }, { transform: 'none', offset: .6 }, { transform: 'translateY(-8px)', offset: .78 }, { transform: 'none' }], { duration: 1300, easing: 'cubic-bezier(.45,0,.25,1)' }));
      D.end = () => { clearTimeout(t1); b.classList.remove('is-over'); };
    }
  };
}, { name: 'Chamboule-tout', families: ['ordre'], todo: 'Lance les balles dans le bon ordre.', help: 'Touche une balle, ou lance-la vers le stand.', doneText: '1 100 interventions, chacune avec son adresse.' });
})();
