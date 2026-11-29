/* Rivière sauvage (mission 101) — famille Tri. Mode d'emploi du socle : js/attr/README.md.
   La carte en cours est une barque qui attend à la source, en haut. Chaque option est un ponton sur la rive droite,
   numéroté dans l'ordre du courant (Power Query → modèle et DAX → rapport → service Power BI).
   Toucher un ponton (ou y glisser la barque) : un petit bateau descend la rivière et s'amarre au ponton.
   Mauvais ponton : le bateau cogne le ponton et remonte, la barque reste à la source ; Pixel explique.
   Décor facultatif : scene.icons = { valeur: 'prep' | 'model' | 'report' | 'cloud' } (sinon deviné d'après le libellé). */
(() => {
const P = window.PBQ, J = window.J;
if (!P || !J || !J.register) return;
const { esc, fr } = P;

/* Petit bateau vu du dessus, proue vers le bas ; le colis doré, c'est le geste transporté */
const BOAT = '<svg viewBox="0 0 20 32" aria-hidden="true"><path d="M10 31.2C4.3 25.6 2 18.6 2 10.6 2 4.6 5.4 1 10 1s8 3.6 8 9.6c0 8-2.3 15-8 20.6z" fill="#C98A4E" stroke="#94602F" stroke-width="1.1"/><path d="M10 27.6C5.9 23 4.4 17.4 4.4 11 4.4 6.2 6.8 3.5 10 3.5s5.6 2.7 5.6 7.5c0 6.4-1.5 12-5.6 16.6z" fill="#EDC896"/><rect x="5.2" y="9.6" width="9.6" height="2.2" rx="1" fill="#A8703F"/><rect x="6.4" y="14.2" width="7.2" height="6.4" rx="1.4" fill="#F2C811" stroke="#B48A00" stroke-width=".8"/></svg>';
const ICONS = {
  prep: ['#0E8A9A', '<path d="M4 5h16l-6.2 7.6v6.1L10.2 20v-7.4z"/>'],
  model: ['#6A4FE0', '<rect x="3" y="4" width="7.5" height="6" rx="1.6"/><rect x="13.5" y="14" width="7.5" height="6" rx="1.6"/><path d="M10.5 7h3.2a2.2 2.2 0 0 1 2.2 2.2V14"/>'],
  report: ['#D9761E', '<path d="M4 20h16"/><rect x="5.5" y="11.5" width="3.2" height="6.5" rx=".9"/><rect x="10.4" y="6" width="3.2" height="12" rx=".9"/><rect x="15.3" y="9" width="3.2" height="9" rx=".9"/>'],
  cloud: ['#2F7FD0', '<path d="M7.2 18.5h9.9a4 4 0 0 0 .6-7.95 5.6 5.6 0 0 0-10.7-1A4.5 4.5 0 0 0 7.2 18.5z"/><path d="M12 16.2v-5M9.8 13.2l2.2-2.2 2.2 2.2"/>']
};
const guess = t => /query/i.test(t) ? 'prep' : /mod[eè]le|dax/i.test(t) ? 'model' : /rapport|visuel|graphique/i.test(t) ? 'report' : /service|ligne|publi|partag/i.test(t) ? 'cloud' : null;
const iconHtml = k => { const c = ICONS[k]; return c ? `<svg class="attr-riviere-ic" viewBox="0 0 24 24" aria-hidden="true" style="color:${c[0]}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${c[1]}</svg>` : ''; };

J.register('riviere', S => {
  const decor = S.decor || {}, N = S.rows.length, opts = S.options, n = opts.length;
  const done = fr(S.spec.doneText || 'Toutes les barques sont à quai.');
  /* ───────── Décor : eau (SVG calculé d'après la place réelle des pontons), source et barque, pontons, lac ───────── */
  S.scene.innerHTML = `<div class="attr-riviere-carte" style="--n:${n}; grid-template-rows:auto repeat(${n}, minmax(0, 1fr)) var(--lac)">
    <svg class="attr-riviere-eau" aria-hidden="true" focusable="false"></svg>
    <div class="attr-riviere-bassin">
      <span class="attr-riviere-source" aria-hidden="true"><i></i><i></i>Fichiers bruts</span>
      <div class="attr-card attr-riviere-barque" tabindex="0" role="group"></div>
    </div>
    ${opts.map((o, i) => `<button class="attr-riviere-ponton" type="button" data-v="${esc(o.v)}" style="grid-row:${i + 2}" aria-label="${esc(`Ponton ${i + 1} : ${fr(o.t)}`)}">
      <span class="attr-riviere-jetee" aria-hidden="true"><i class="attr-riviere-place">${BOAT}</i><i class="attr-riviere-place is-bas">${BOAT}</i><b class="attr-riviere-plus"></b></span>
      <span class="attr-riviere-quai"><b class="attr-riviere-num" aria-hidden="true">${i + 1}</b>${iconHtml((decor.icons && decor.icons[o.v]) || guess(o.t))}<span class="attr-lab">${esc(J.glue(fr(o.t)).replace(/Power BI/g, 'Power\u00A0BI'))}</span><i class="attr-riviere-croix" aria-hidden="true"></i></span>
    </button>`).join('')}
    <div class="attr-riviere-lac" style="grid-row:${n + 2}" aria-hidden="true"><span>${iconHtml('report')}Décisions</span></div>
    <span class="attr-riviere-esquif" aria-hidden="true">${BOAT}</span>
  </div>`;
  const $ = s => S.scene.querySelector(s), $$ = s => [...S.scene.querySelectorAll(s)];
  const carte = $('.attr-riviere-carte'), eau = $('.attr-riviere-eau'), bassin = $('.attr-riviere-bassin'), barque = $('.attr-riviere-barque'), esquif = $('.attr-riviere-esquif');
  const pontons = $$('.attr-riviere-ponton');
  const btnOf = v => pontons.find(b => b.dataset.v === String(v));
  const idx = v => opts.findIndex(o => o.v === String(v));
  const count = {};
  pontons.forEach(b => b.addEventListener('click', () => { const id = S.current(); if (id) S.choose(id, b.dataset.v, { via: 'tap', el: b }); }));
  /* La barque se glisse sur un ponton ; un lancer vif est ignoré (les pontons sont alignés : un lancer serait mal deviné) */
  S.drag(barque, { id: () => S.current(), fling: 'none' });

  /* ───────── La barque (carte en cours) : sa hauteur est celle de la plus grande carte, rien ne saute ───────── */
  const cardInner = (r, k) => `<span class="attr-riviere-coque" aria-hidden="true">${BOAT}</span><span class="attr-riviere-txt"><b>${esc(fr(r.t))}</b>${r.sub ? `<small>${esc(fr(r.sub))}</small>` : ''}</span><em class="attr-k" aria-hidden="true">${k}/${N}</em>`;
  function measure() {
    if (!barque.offsetWidth) return;
    const m = document.createElement('div'); m.className = 'attr-riviere-mesure'; m.setAttribute('aria-hidden', 'true');
    m.style.width = barque.offsetWidth + 'px'; bassin.appendChild(m);
    let max = 0;
    for (const r of S.rows) { const c = document.createElement('div'); c.className = 'attr-card attr-riviere-barque'; c.innerHTML = cardInner(r, N); m.appendChild(c); max = Math.max(max, c.offsetHeight); }
    const f = document.createElement('div'); f.className = 'attr-card attr-riviere-barque is-done'; f.innerHTML = `<span class="attr-riviere-fin">${esc(done)}</span>`; m.appendChild(f); max = Math.max(max, f.offsetHeight);
    m.remove();
    if (max) carte.style.setProperty('--barque-h', Math.ceil(max) + 'px');
  }
  let shownId;
  function show(id, k) {
    barque.getAnimations().forEach(a => a.cancel());
    barque.classList.remove('is-no');
    shownId = id;
    if (!id) {
      barque.classList.add('is-done'); barque.tabIndex = -1;
      barque.innerHTML = `<span class="attr-riviere-fin">${esc(done)}</span>`;
      barque.setAttribute('aria-label', done);
      return;
    }
    const r = S.row(id);
    barque.classList.remove('is-done'); barque.tabIndex = 0;
    barque.innerHTML = cardInner(r, k);
    barque.setAttribute('aria-label', `Barque ${k} sur ${N} : ${fr(r.t)}${r.sub ? ', ' + fr(r.sub) : ''}`);
    if (!S.quick()) S.anim(barque, [{ opacity: 0, transform: 'translateY(-14px) scale(.97)' }, { opacity: 1, transform: 'none' }], 260);
  }

  /* ───────── Géométrie de l'eau (coordonnées de la carte, sans échelle d'affichage) ───────── */
  let G = null;
  const off = el => { let x = 0, y = 0, e = el; while (e && e !== carte) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } return { x, y, w: el.offsetWidth, h: el.offsetHeight }; };
  function draw() {
    const W = carte.clientWidth, H = carte.clientHeight; if (!W || !H) return;
    const b = off(bassin), lac = off($('.attr-riviere-lac')), signs = pontons.map(p => off(p));
    const L = Math.min(...signs.map(s => s.x));
    const rw = Math.max(38, Math.min(70, L * .6)), rx = Math.max(rw / 2 + 8, L * .46);
    const wig = Math.min(6, rw * .1);
    const rows = signs.map((s, i) => { const y = s.y + s.h / 2, x = rx + (i % 2 ? -wig : wig); return { x, y, dock: x + rw * .12 }; });
    const lakeH = Math.max(18, lac.h - 8);
    /* Le courant se jette dans le lac : son bout arrondi reste dans le lac, jamais en dessous */
    const top = { x: rx, y: b.y + b.h - 18 }, bot = { x: rx, y: Math.max(rows[rows.length - 1].y + 24, lac.y + 2 + lakeH - (rw + 10) / 2 - 2) };
    const pts = [top, ...rows, bot];
    /* Courbe lisse qui passe par tous les points (Catmull-Rom → Bézier) */
    let d = `M${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 }, c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
      d += ` C${c1.x.toFixed(1)} ${c1.y.toFixed(1)} ${c2.x.toFixed(1)} ${c2.y.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
    }
    const pool = { x: 6, y: b.y + 4, w: W - 12, h: b.h - 8 }, lake = { x: 6, y: lac.y + 2, w: W - 12, h: lakeH };
    const rr = (q, r) => `<rect x="${q.x}" y="${q.y.toFixed(1)}" width="${q.w}" height="${q.h.toFixed(1)}" rx="${r}"/>`;
    /* Rides qui descendent le courant (boucle CSS, coupée en mouvement réduit) */
    const rides = [];
    for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], c = pts[i + 1]; rides.push({ x: (a.x + c.x) / 2, y: (a.y + c.y) / 2 }); }
    eau.setAttribute('viewBox', `0 0 ${W} ${H}`);
    eau.innerHTML = `<g class="attr-riviere-rive">${rr(pool, 24)}${rr(lake, 20)}<path d="${d}" stroke-width="${(rw + 10).toFixed(1)}"/></g>
      <g class="attr-riviere-flot">${rr(pool, 20)}${rr(lake, 16)}<path d="${d}" stroke-width="${rw.toFixed(1)}"/></g>
      <path class="attr-riviere-reflet" d="${d}" stroke-width="${(rw * .34).toFixed(1)}"/>
      ${rides.map((p, i) => `<g transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})"><path class="attr-riviere-ride" style="animation-delay:${(-i * .55).toFixed(2)}s" d="M-7 -3 Q0 3 7 -3"/></g>`).join('')}`;
    pontons.forEach((p, i) => { const j = p.querySelector('.attr-riviere-jetee'); j.style.width = Math.max(12, signs[i].x - rows[i].dock) + 'px'; });
    G = { W, H, rw, rx, rows, top, bot, pool };
  }

  /* ───────── Le petit bateau qui descend la rivière (Web Animations, un seul moteur) ───────── */
  let trip = null, sailed = false;
  const stopTrip = () => { if (trip) { trip.cancel(); trip = null; } esquif.style.opacity = ''; };
  const angle = (a, b) => -Math.atan2(b.x - a.x, b.y - a.y) * 180 / Math.PI;
  /* Centre d'un élément dans la carte (tient compte de l'échelle d'affichage du téléphone sur ordinateur) */
  const at = el => { const k = J.scaleOf(carte) || 1, C = carte.getBoundingClientRect(), r = el.getBoundingClientRect(); return { x: (r.left + r.width / 2 - C.left) / k, y: (r.top + r.height / 2 - C.top) / k }; };
  /* Trajet : de la coque de la barque à l'entrée de la rivière, puis au fil de l'eau jusqu'au ponton i */
  function route(i) {
    const c = barque.querySelector('.attr-riviere-coque');
    const a = c ? at(c) : { x: G.rx, y: G.top.y - 30 };
    const pts = [a, { x: G.top.x, y: G.top.y + 4 }];
    for (let j = 0; j < i; j++) pts.push({ x: G.rows[j].x, y: G.rows[j].y });
    return pts;
  }
  function sail(pts, rots, total, extra = []) {
    stopTrip();
    let len = 0; const L = [0];
    for (let i = 1; i < pts.length; i++) { len += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); L.push(len); }
    const frames = pts.map((p, i) => ({ offset: len ? L[i] / len * (extra.length ? .78 : 1) : i / Math.max(1, pts.length - 1), opacity: 1, transform: `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) rotate(${rots[i].toFixed(1)}deg)` }));
    frames[0].opacity = 0; if (frames[1]) frames[1].opacity = 1;
    extra.forEach(f => frames.push(f));
    const anim = esquif.animate(frames, { duration: total, easing: 'cubic-bezier(.42,.02,.36,1)', fill: 'forwards' });
    trip = anim;
    return anim.finished.then(() => {}, () => {});
  }
  const rotsOf = pts => pts.map((p, i) => i ? angle(pts[i - 1], p) : 0);
  /* Bon ponton : le bateau s'amarre à la place libre (au-dessus de la jetée, puis en dessous) */
  function dock(v) {
    const i = idx(v), b = btnOf(v), k = count[v] || 0;
    const place = b.querySelectorAll('.attr-riviere-place')[Math.min(k, 1)];
    const pts = route(i), q = at(place), side = k >= 1;
    pts.push(side ? { x: q.x - 8, y: G.rows[i].y - 24 } : { x: G.rows[i].x, y: G.rows[i].y - 30 }, q);
    const rots = rotsOf(pts); rots[rots.length - 1] = side ? -90 : 0;
    return sail(pts, rots, 380 + 30 * i);
  }
  /* Mauvais ponton : il cogne la jetée, tangue, puis repart vers la source en s'effaçant */
  function bump(v) {
    const i = idx(v), r = G.rows[i];
    const pts = route(i), hit = { x: r.dock - 2, y: r.y - 20 };
    pts.push({ x: r.x, y: r.y - 34 }, hit);
    const rots = rotsOf(pts); rots[rots.length - 1] = -25;
    const tr = (x, y, a) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${a}deg)`;
    return sail(pts, rots, 640, [
      { offset: .84, opacity: 1, transform: tr(hit.x - 5, hit.y - 3, 12) },
      { offset: .9, opacity: 1, transform: tr(hit.x - 2, hit.y - 6, -8) },
      { offset: 1, opacity: 0, transform: tr(r.x - 2, r.y - 50, 180) }
    ]);
  }

  /* ───────── Rendus du socle ───────── */
  const quai = v => btnOf(v).querySelector('.attr-riviere-quai');
  const flash = (b, cls, ms) => { b.classList.add(cls); clearTimeout(b['_t' + cls]); b['_t' + cls] = setTimeout(() => b.classList.remove(cls), ms); };
  function setCount(v) {
    const b = btnOf(v), k = count[v] || 0, i = idx(v);
    b.querySelectorAll('.attr-riviere-place').forEach((p, j) => p.classList.toggle('is-on', j < k));
    const plus = b.querySelector('.attr-riviere-plus'); plus.textContent = k > 2 ? '+' + (k - 2) : ''; plus.hidden = k <= 2;
    b.setAttribute('aria-label', `Ponton ${i + 1} : ${fr(opts[i].t)}${k ? `, ${k} barque${k > 1 ? 's' : ''} à quai` : ''}`);
  }
  pontons.forEach(b => setCount(b.dataset.v));

  let ro = null;
  if (window.ResizeObserver) { let wh = ''; ro = new ResizeObserver(() => { const s = carte.clientWidth + 'x' + carte.clientHeight; if (s !== wh) { wh = s; requestAnimationFrame(() => { measure(); draw(); }); } }); ro.observe(carte); }

  return {
    show: (id, k) => show(id, k),
    layout: () => { measure(); draw(); },
    draw: () => requestAnimationFrame(() => { measure(); draw(); }),
    good: (id, v, info) => {
      sailed = false;
      if (S.fast()) return;
      const q = quai(v);
      S.anim(q, [{ transform: 'none' }, { transform: 'scale(1.05)' }, { transform: 'none' }], 300);
      if (info.via === 'drag' || S.calm() || !G) return S.sleep(S.calm() ? 120 : 160);
      S.anim(barque, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(8px) scale(.96)' }], { duration: 170, fill: 'forwards' });
      sailed = true;
      return dock(v);
    },
    bad: (id, v, info) => {
      const b = btnOf(v);
      flash(b, 'is-no', S.calm() ? 1100 : 950);
      if (info.via !== 'drag') {
        flash(barque, 'is-no', 700);
        S.anim(barque, [{ transform: 'none' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(-2px)' }, { transform: 'none' }], 320);
      }
      if (S.fast() || S.calm() || !G || info.via === 'drag') return S.anim(quai(v), [{ transform: 'none' }, { transform: 'translateX(4px)' }, { transform: 'translateX(-3px)' }, { transform: 'none' }], 280);
      bump(v);
      return S.sleep(400);
    },
    placed: (id, v) => {
      count[v] = (count[v] || 0) + 1;
      setCount(v);
      stopTrip();
      /* Le bateau est arrivé pile à sa place : rien à montrer ; sinon (glisser, mouvement réduit), il apparaît */
      const p = btnOf(v).querySelectorAll('.attr-riviere-place')[Math.min(count[v], 2) - 1];
      if (p && !sailed && !S.fast()) S.anim(p.firstElementChild, [{ opacity: 0, transform: 'scale(.5)' }, { opacity: 1, transform: 'none' }], 260);
      sailed = false;
    },
    reset: () => { stopTrip(); Object.keys(count).forEach(k => delete count[k]); pontons.forEach(b => { b.classList.remove('is-no'); setCount(b.dataset.v); }); },
    win: () => {
      stopTrip();
      /* Un dernier bateau descend toute la rivière jusqu'au lac des décisions ; les pontons s'allument au passage */
      const l = $('.attr-riviere-lac span');
      if (G && !S.calm()) {
        const pts = route(n), end = at(l); pts.push({ x: G.bot.x, y: G.bot.y }, { x: end.x - 30, y: end.y });
        const rots = rotsOf(pts); rots[rots.length - 1] = -90;
        sail(pts, rots, 1100).then(() => { esquif.getAnimations().forEach(a => a.cancel()); });
      }
      pontons.forEach((b, i) => setTimeout(() => { S.anim(quai(b.dataset.v), [{ transform: 'none' }, { transform: 'scale(1.05)' }, { transform: 'none' }], 320); S.sparks(quai(b.dataset.v), 7); }, 150 + 190 * i));
      setTimeout(() => { S.anim(l, [{ transform: 'none' }, { transform: 'scale(1.14)' }, { transform: 'none' }], 420); S.sparks(l, 14); }, 1050);
      return S.sleep(1550);
    },
    demo: D => {
      const b = pontons[0]; if (!b) return;
      b.classList.add('is-over'); const t1 = setTimeout(() => b.classList.remove('is-over'), 1200);
      const a = barque.getBoundingClientRect(), c = b.getBoundingClientRect(), k = J.scaleOf(carte) || 1;
      const to = `translate(${((c.left + c.width / 2 - a.left - a.width / 2) / k * .3).toFixed(1)}px, ${((c.top - a.top) / k * .35).toFixed(1)}px)`;
      D.anims.push(barque.animate([{ transform: 'none' }, { transform: to, offset: .4 }, { transform: to, offset: .62 }, { transform: 'none' }], { duration: 1300, easing: 'cubic-bezier(.45,0,.25,1)' }));
      D.end = () => { clearTimeout(t1); b.classList.remove('is-over'); };
    }
  };
}, { name: 'Rivière sauvage', families: ['tri'], todo: 'Envoie chaque barque au bon ponton.', help: 'Touche un ponton, ou glisse la barque dessus.', doneText: 'Toutes les barques sont à quai.' });
})();
