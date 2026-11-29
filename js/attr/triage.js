/* Gare de triage (mission 102) — famille Tri. Mode d'emploi du socle : js/attr/README.md.
   La carte en cours est un wagon sur la voie d'entrée, en haut (un objet du Navigateur : tableau ou feuille).
   En dessous, l'aiguillage s'ouvre en éventail vers une voie par option ; sur chaque voie, un convoi (locomotive, ou butoir
   pour « Reste en gare »), et un panneau avec la destination et le bouton du Navigateur correspondant.
   Toucher une voie (ou y pousser le wagon, ou l'y glisser) : l'aiguillage bascule, le wagon roule et s'accroche au convoi.
   Mauvaise voie : le wagon roule, tamponne le convoi et remonte ; la carte reste ; Pixel explique.
   Décor facultatif : scene.boutons = { valeur: 'Charger' … } (bouton du Navigateur), scene.icons = { id: 'table' | 'sheet' },
   scene.dest = { valeur: 'model' | 'pq' | 'gare' } (sinon deviné d'après le libellé). */
(() => {
const P = window.PBQ, J = window.J;
if (!P || !J || !J.register) return;
const { esc, fr } = P;

/* Icônes du Navigateur : tableau (vert) et feuille */
const NAV = {
  table: '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2.5" y="3.5" width="15" height="13" rx="1.6" fill="#fff" stroke="#1D7A45" stroke-width="1.4"/><path d="M2.5 7.5h15" stroke="#1D7A45" stroke-width="2.6"/><path d="M2.5 12h15M8 7.5v9M13 7.5v9" stroke="#1D7A45" stroke-width="1"/></svg>',
  sheet: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 2.5h8.2L16 6.3v11.2H4z" fill="#fff" stroke="#5A6478" stroke-width="1.4" stroke-linejoin="round"/><path d="M12 2.5v4h4" fill="none" stroke="#5A6478" stroke-width="1.2" stroke-linejoin="round"/><path d="M6.5 9.5h7M6.5 12h7M6.5 14.5h4.5" stroke="#9AA1B4" stroke-width="1.1"/></svg>'
};
const DEST = {
  model: ['#6A4FE0', '<rect x="3" y="4" width="7.5" height="6" rx="1.6"/><rect x="13.5" y="14" width="7.5" height="6" rx="1.6"/><path d="M10.5 7h3.2a2.2 2.2 0 0 1 2.2 2.2V14"/>'],
  pq: ['#0E8A9A', '<path d="M4 5h16l-6.2 7.6v6.1L10.2 20v-7.4z"/>'],
  gare: ['#7A8199', '<path d="M4 20V9l8-5 8 5v11"/><path d="M9 20v-6h6v6"/>']
};
/* Libellé : les noms Power Query et Power BI ne se coupent jamais */
const nb = t => J.glue(fr(t)).replace(/Power (Query|BI)/g, 'Power\u00A0$1');
const guessDest = t => /mod[eè]le|charg/i.test(t) ? 'model' : /query|transform/i.test(t) ? 'pq' : 'gare';
const icon = (k, cls) => { const c = DEST[k]; return c ? `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" style="color:${c[0]}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${c[1]}</svg>` : ''; };
/* Petit wagon vu du dessus (sens de la marche : vers le bas) ; son toit porte l'icône de l'objet */
const mini = (kind, cls = '') => `<span class="attr-triage-mini ${cls}" aria-hidden="true"><i></i>${NAV[kind] || ''}</span>`;
/* Locomotive vue du dessus, nez vers le bas */
const LOCO = c => `<svg class="attr-triage-loco" viewBox="0 0 30 46" aria-hidden="true"><rect x="3" y="2" width="24" height="42" rx="7" fill="${c}"/><rect x="6" y="5" width="18" height="15" rx="3.5" fill="#fff" fill-opacity=".9"/><rect x="8" y="24" width="14" height="4" rx="2" fill="#000" fill-opacity=".18"/><rect x="8" y="31" width="14" height="4" rx="2" fill="#000" fill-opacity=".18"/><circle cx="10" cy="41" r="1.8" fill="#FFE98F"/><circle cx="20" cy="41" r="1.8" fill="#FFE98F"/></svg>`;
const BUTOIR = '<svg class="attr-triage-butoir" viewBox="0 0 40 18" aria-hidden="true"><rect x="2" y="5" width="36" height="9" rx="2.5" fill="#E5484D"/><path d="M8 5l-5 9M16 5l-5 9M24 5l-5 9M32 5l-5 9M40 5l-5 9" stroke="#fff" stroke-width="3" clip-path="inset(5px 2px 4px 2px round 2.5px)"/><rect x="6" y="14" width="4" height="4" fill="#8A6A45"/><rect x="30" y="14" width="4" height="4" fill="#8A6A45"/></svg>';

J.register('triage', S => {
  const decor = S.decor || {}, N = S.rows.length, opts = S.options, n = opts.length;
  const done = fr(S.spec.doneText || 'Tous les wagons sont triés.');
  const kindOf = r => (decor.icons && decor.icons[r.id]) || (/^t[A-ZÀ-Ö]/.test(r.t) ? 'table' : 'sheet');
  const destOf = o => (decor.dest && decor.dest[o.v]) || guessDest(o.t + ' ' + ((decor.boutons && decor.boutons[o.v]) || ''));
  S.scene.innerHTML = `<div class="attr-triage-cour" style="grid-template-columns:repeat(${n}, minmax(0, 1fr))">
    <svg class="attr-triage-rails" aria-hidden="true" focusable="false"></svg>
    <div class="attr-triage-quai"><div class="attr-card attr-triage-wagon" tabindex="0" role="group"></div></div>
    ${opts.map((o, i) => { const d = destOf(o), btn = decor.boutons && decor.boutons[o.v]; return `<button class="attr-triage-voie is-${d}" type="button" data-v="${esc(o.v)}" style="grid-column:${i + 1}" aria-label="${esc(nb(o.t) + (btn ? ' ' + fr(btn) : ''))}">
      <span class="attr-triage-train" aria-hidden="true"><i class="attr-triage-suite"></i>${d === 'gare' ? BUTOIR : LOCO(DEST[d][0])}</span>
      <span class="attr-triage-panneau"><span class="attr-lab">${esc(nb(o.t))}</span> ${btn ? `<em class="attr-triage-btn">${esc(fr(btn))}</em>` : ''}<i class="attr-triage-croix" aria-hidden="true"></i></span>
    </button>`; }).join('')}
    <span class="attr-triage-fantome" aria-hidden="true">${mini('sheet')}</span>
  </div>`;
  const $ = s => S.scene.querySelector(s), $$ = s => [...S.scene.querySelectorAll(s)];
  const cour = $('.attr-triage-cour'), rails = $('.attr-triage-rails'), quai = $('.attr-triage-quai'), wagon = $('.attr-triage-wagon'), fantome = $('.attr-triage-fantome');
  const voies = $$('.attr-triage-voie');
  const btnOf = v => voies.find(b => b.dataset.v === String(v));
  const idx = v => opts.findIndex(o => o.v === String(v));
  const count = {};
  voies.forEach(b => b.addEventListener('click', () => { const id = S.current(); if (id) S.choose(id, b.dataset.v, { via: 'tap', el: b }); }));
  /* Le wagon se glisse, ou se pousse d'un geste vif : les voies partent en éventail, le lancer est visé par l'angle */
  let aiming = null;
  S.drag(wagon, { id: () => S.current(), onOver: v => setSwitch(v), onStart: () => setSwitch(null) });

  /* ───────── Le wagon en cours ───────── */
  const inner = (r, k) => `<span class="attr-triage-nav" aria-hidden="true">${NAV[kindOf(r)]}</span><span class="attr-triage-txt"><b>${esc(fr(r.t))}</b>${r.sub ? `<small>${esc(fr(r.sub))}</small>` : ''}</span><em class="attr-k" aria-hidden="true">${k}/${N}</em>`;
  function measure() {
    if (!wagon.offsetWidth) return;
    const m = document.createElement('div'); m.className = 'attr-triage-mesure'; m.setAttribute('aria-hidden', 'true'); m.style.width = wagon.offsetWidth + 'px'; quai.appendChild(m);
    let max = 0;
    for (const r of S.rows) { const c = document.createElement('div'); c.className = 'attr-card attr-triage-wagon'; c.innerHTML = inner(r, N); m.appendChild(c); max = Math.max(max, c.offsetHeight); }
    m.remove(); if (max) cour.style.setProperty('--wagon-h', Math.ceil(max) + 'px');
    /* Panneaux à la même hauteur : les convois partent tous du même niveau */
    const ps = voies.map(b => b.querySelector('.attr-triage-panneau'));
    cour.style.removeProperty('--panneau-h');
    const hp = Math.max(...ps.map(p => p.offsetHeight));
    if (hp) cour.style.setProperty('--panneau-h', Math.ceil(hp) + 'px');
  }
  function show(id, k) {
    wagon.getAnimations().forEach(a => a.cancel());
    wagon.classList.remove('is-no');
    if (!id) {
      wagon.classList.add('is-done'); wagon.tabIndex = -1;
      wagon.innerHTML = `<span class="attr-triage-fin">${esc(done)}</span>`; wagon.setAttribute('aria-label', done);
      return;
    }
    const r = S.row(id);
    wagon.classList.remove('is-done'); wagon.tabIndex = 0;
    wagon.innerHTML = inner(r, k);
    wagon.setAttribute('aria-label', `Wagon ${k} sur ${N} : ${fr(r.t)}${r.sub ? ', ' + fr(r.sub) : ''}`);
    if (!S.quick()) S.anim(wagon, [{ opacity: 0, transform: 'translateY(-16px)' }, { opacity: 1, transform: 'none' }], 260);
  }

  /* ───────── Rails : voie d'entrée, éventail d'aiguillage, une voie par option (calculés d'après la place réelle) ───────── */
  let G = null;
  const off = el => { let x = 0, y = 0, e = el; while (e && e !== cour) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } return { x, y, w: el.offsetWidth, h: el.offsetHeight }; };
  function draw() {
    const W = cour.clientWidth, H = cour.clientHeight; if (!W || !H) return;
    const q = off(quai), cols = voies.map(b => { const o = off(b), p = off(b.querySelector('.attr-triage-panneau')); return { x: o.x + o.w / 2, top: o.y, bottom: p.y - 2 }; });
    const E = { x: W / 2, y: q.y + q.h - 14 }, top = Math.min(...cols.map(c => c.top));
    const branch = c => { const h = top + 10 - E.y; return `M${E.x.toFixed(1)} ${E.y.toFixed(1)} C${E.x.toFixed(1)} ${(E.y + h * .55).toFixed(1)} ${c.x.toFixed(1)} ${(top + 10 - h * .5).toFixed(1)} ${c.x.toFixed(1)} ${(top + 10).toFixed(1)} L${c.x.toFixed(1)} ${c.bottom.toFixed(1)}`; };
    const entry = `M${E.x} ${q.y + q.h / 2} L${E.x} ${E.y}`;
    const track = d => `<path class="attr-triage-traverses" d="${d}"/><path class="attr-triage-rail" d="${d}"/><path class="attr-triage-entre" d="${d}"/>`;
    rails.setAttribute('viewBox', `0 0 ${W} ${H}`);
    rails.innerHTML = `${track(entry)}${cols.map((c, i) => `<g class="attr-triage-branche" data-i="${i}">${track(branch(c))}<path class="attr-triage-lueur" d="${branch(c)}"/></g>`).join('')}
      <circle class="attr-triage-aiguille" cx="${E.x}" cy="${E.y}" r="5"/>`;
    G = { W, H, E, top: top + 10, cols };
  }
  /* L'aiguillage montre la voie visée (survol pendant un glisser, choix en cours) */
  function setSwitch(v) {
    aiming = v;
    const i = v == null ? -1 : idx(v);
    rails.querySelectorAll('.attr-triage-branche').forEach(g => g.classList.toggle('is-on', +g.dataset.i === i));
  }

  /* ───────── Le petit wagon qui roule (Web Animations, un seul moteur) ───────── */
  let trip = null, rolled = false;
  const stopTrip = () => { if (trip) { trip.cancel(); trip = null; } };
  const at = el => { const k = J.scaleOf(cour) || 1, C = cour.getBoundingClientRect(), r = el.getBoundingClientRect(); return { x: (r.left + r.width / 2 - C.left) / k, y: (r.top + r.height / 2 - C.top) / k }; };
  const ang = (a, b) => -Math.atan2(b.x - a.x, b.y - a.y) * 180 / Math.PI;
  const tr = (p, a) => `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) rotate(${a.toFixed(1)}deg)`;
  function roll(v, ok, id) {
    const i = idx(v), c = G.cols[i], b = btnOf(v);
    fantome.innerHTML = mini(kindOf(S.row(id)));
    const start = { x: G.E.x, y: G.E.y - 4 }, mid = { x: (G.E.x * .35 + c.x * .65), y: G.top - 14 }, enter = { x: c.x, y: G.top + 16 };
    const slot = at(b.querySelector('.attr-triage-suite'));
    const pts = ok ? [start, mid, enter, slot] : [start, mid, enter, { x: c.x, y: slot.y - 8 }];
    const rots = pts.map((p, j) => j ? ang(pts[j - 1], p) : 0); rots[0] = 0; rots[rots.length - 1] = 0;
    let len = 0; const L = [0]; for (let j = 1; j < pts.length; j++) { len += Math.hypot(pts[j].x - pts[j - 1].x, pts[j].y - pts[j - 1].y); L.push(len); }
    const span = ok ? 1 : .72;
    const frames = pts.map((p, j) => ({ offset: L[j] / len * span, opacity: j ? 1 : 0, transform: tr(p, rots[j]) }));
    if (!ok) { const hit = pts[pts.length - 1]; frames.push({ offset: .8, opacity: 1, transform: tr({ x: hit.x, y: hit.y - 10 }, 0) }, { offset: .86, opacity: 1, transform: tr({ x: hit.x, y: hit.y - 4 }, 0) }, { offset: 1, opacity: 0, transform: tr({ x: hit.x, y: G.top + 4 }, 0) }); }
    stopTrip();
    trip = fantome.animate(frames, { duration: ok ? 400 : 680, easing: ok ? 'cubic-bezier(.5,0,.3,1)' : 'cubic-bezier(.4,0,.4,1)', fill: 'forwards' });
    return trip.finished.then(() => {}, () => {});
  }

  /* ───────── État : wagons accrochés (une classe, jamais une animation) ───────── */
  const panneau = v => btnOf(v).querySelector('.attr-triage-panneau');
  const flash = (el, cls, ms) => { el.classList.add(cls); clearTimeout(el['_t' + cls]); el['_t' + cls] = setTimeout(() => el.classList.remove(cls), ms); };
  function couple(v, id) {
    const b = btnOf(v), suite = b.querySelector('.attr-triage-suite'), r = S.row(id);
    const w = document.createElement('span'); w.className = 'attr-triage-accroche'; w.dataset.id = id; w.innerHTML = mini(kindOf(r));
    /* Le nouveau wagon prend la place libre (là où le wagon qui roule s'est arrêté) ; la place libre remonte d'un cran */
    suite.after(w);
    count[v] = (count[v] || 0) + 1;
    b.classList.toggle('is-long', count[v] > 3);
    const i = idx(v), btn = decor.boutons && decor.boutons[v];
    b.setAttribute('aria-label', `${nb(opts[i].t)}${btn ? ' ' + fr(btn) : ''}, ${count[v]} wagon${count[v] > 1 ? 's' : ''}`);
    return w;
  }
  let ro = null;
  if (window.ResizeObserver) { let wh = ''; ro = new ResizeObserver(() => { const s = cour.clientWidth + 'x' + cour.clientHeight; if (s !== wh) { wh = s; requestAnimationFrame(() => { measure(); draw(); }); } }); ro.observe(cour); }

  return {
    show: (id, k) => show(id, k),
    layout: () => { measure(); draw(); },
    draw: () => requestAnimationFrame(() => { measure(); draw(); }),
    good: (id, v, info) => {
      rolled = false;
      if (S.fast()) return;
      setSwitch(v);
      S.anim(panneau(v), [{ transform: 'none' }, { transform: 'scale(1.05)' }, { transform: 'none' }], 300);
      if (info.via === 'drag' || S.calm() || !G) return S.sleep(S.calm() ? 120 : 160);
      S.anim(wagon, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(10px) scale(.95)' }], { duration: 170, fill: 'forwards' });
      rolled = true;
      return roll(v, true, id);
    },
    bad: (id, v, info) => {
      flash(btnOf(v), 'is-no', S.calm() ? 1100 : 950);
      setSwitch(v); setTimeout(() => { if (aiming === v) setSwitch(null); }, 900);
      if (info.via !== 'drag') { flash(wagon, 'is-no', 700); S.anim(wagon, [{ transform: 'none' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(-2px)' }, { transform: 'none' }], 320); }
      if (S.fast() || S.calm() || !G || info.via === 'drag') return S.anim(panneau(v), [{ transform: 'none' }, { transform: 'translateX(4px)' }, { transform: 'translateX(-3px)' }, { transform: 'none' }], 280);
      roll(v, false, id);
      /* Le convoi encaisse le choc */
      setTimeout(() => S.anim(btnOf(v).querySelector('.attr-triage-train'), [{ transform: 'none' }, { transform: 'translateY(5px)' }, { transform: 'none' }], 220), 470);
      return S.sleep(400);
    },
    placed: (id, v) => {
      stopTrip(); setSwitch(null);
      const w = couple(v, id);
      if (!rolled && !S.fast()) S.anim(w, [{ opacity: 0, transform: 'translateY(-10px)' }, { opacity: 1, transform: 'none' }], 260);
      rolled = false;
    },
    reset: () => { stopTrip(); setSwitch(null); $$('.attr-triage-accroche').forEach(w => w.remove()); voies.forEach(b => b.classList.remove('is-parti')); Object.keys(count).forEach(k => delete count[k]); voies.forEach((b, i) => { b.classList.remove('is-no', 'is-long'); const btn = decor.boutons && decor.boutons[b.dataset.v]; b.setAttribute('aria-label', nb(opts[i].t) + (btn ? ' ' + fr(btn) : '')); }); },
    win: () => {
      stopTrip();
      /* Les convois partent vers leur destination ; la voie de garage reste, ses wagons s'allument */
      voies.forEach((b, i) => setTimeout(() => {
        const t = b.querySelector('.attr-triage-train'), gare = b.classList.contains('is-gare');
        /* État final posé par une classe ; l'animation ne fait que l'amener */
        if (!gare && !S.calm()) S.anim(t, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-6px)', opacity: 1, offset: .25 }, { transform: 'translateY(46px)', opacity: 0 }], { duration: 900, easing: 'cubic-bezier(.5,0,.6,1)' }).then(() => { if (b.isConnected) b.classList.add('is-parti'); });
        if (!gare && !S.calm()) setTimeout(() => b.classList.add('is-parti'), 880);
        S.sparks(panneau(b.dataset.v), 8);
      }, 160 * i));
      return S.sleep(160 * n + 1000);
    },
    lock: () => setSwitch(null),
    demo: D => {
      /* Le wagon fait mine de partir vers la première voie, l'aiguillage la montre */
      const b = voies[0]; if (!b) return;
      setSwitch(b.dataset.v); b.classList.add('is-over');
      const t1 = setTimeout(() => { setSwitch(null); b.classList.remove('is-over'); }, 1200);
      const a = wagon.getBoundingClientRect(), c = b.getBoundingClientRect(), k = J.scaleOf(cour) || 1;
      const to = `translate(${((c.left + c.width / 2 - a.left - a.width / 2) / k * .25).toFixed(1)}px, ${((c.top - a.top) / k * .22).toFixed(1)}px)`;
      D.anims.push(wagon.animate([{ transform: 'none' }, { transform: to, offset: .4 }, { transform: to, offset: .62 }, { transform: 'none' }], { duration: 1300, easing: 'cubic-bezier(.45,0,.25,1)' }));
      D.end = () => { clearTimeout(t1); setSwitch(null); b.classList.remove('is-over'); };
    }
  };
}, { name: 'Gare de triage', families: ['tri'], todo: 'Accroche chaque wagon au bon convoi.', help: 'Touche une voie, ou pousse le wagon vers elle.', doneText: 'Tous les wagons sont triés.' });
})();
