/* Stand de tir (leçon 107) : la cible est le schéma du visuel nommé sur la carte, avec trois zones : Axe X, Axe Y, Légende.
   On vise la zone où poser le champ de la carte (toucher la zone, ou glisser la carte dessus) : un bouchon part du pistolet.
   Juste : la cible bascule, le champ se pose dans la zone et le visuel se construit (barres, colonnes, couleurs de la légende).
   Faux : le bouchon rebondit, le champ ne tient pas ; Pixel explique. Les questions éclair (x.ask) gardent leur propre habillage (core.js).
   Décor (spec.scene) : { vis: { idCarte: 'bar' | 'column' | 'stacked' }, deja: { idCarte: { x: 'champ', y: 'champ', leg: 'champ' } } }.
   Les options sont les zones : leur valeur est 'x', 'y' ou 'leg' (ou un libellé « Axe X », « Axe Y », « Légende »). Mode d’emploi : js/attr/README.md. */
(() => {
const P = window.PBQ, J = window.J;
if (!P || !J || !J.register) return;
const { esc, fr, $, $$ } = P;

const NOMS = { bar: 'Graphique à barres groupées', column: 'Histogramme groupé', stacked: 'Histogramme empilé' };
const ICV = {
  bar: '<path d="M4 6.5h11M4 12h16M4 17.5h7.5" stroke-width="3.2"/>',
  column: '<path d="M6 20v-9M12 20V4.5M18 20v-6" stroke-width="3.2"/>',
  stacked: '<path d="M6 20v-5M12 20v-8M18 20v-4" stroke-width="3.2"/><path d="M6 15v-5M12 12V5M18 16v-5" stroke-width="3.2" stroke="#12239E"/>'
};
/* Données de Wonderland (mission 107) : passages par attraction, par jour, et par attraction et par jour */
const ATTR = [['Dragon', 18, '#c8a12b'], ['Pirates', 14, '#397fa8'], ['Wonder Wheel', 10, '#639d87'], ['Sky Tower', 8, '#9378b6']];
const JOURS = [6, 10, 7, 12, 15];
const PILE = [[2, 4, 3, 4, 5], [2, 3, 2, 3, 4], [1, 2, 1, 3, 3], [1, 1, 1, 2, 3]];
const zoneOf = o => { const v = String(o.v).toLowerCase(), t = String(o.t).toLowerCase(); return v === 'x' || /axe x/.test(t) ? 'x' : v === 'y' || /axe y/.test(t) ? 'y' : 'leg'; };
const GUN = '<svg viewBox="0 0 90 40" aria-hidden="true"><path d="M4 22c0-3 2-5 5-5h16l4 6-3 13H10c-3 0-6-2-6-5z" fill="#A0652E"/><path d="M8 21h14" stroke="#C98A4B" stroke-width="2" stroke-linecap="round"/><rect x="22" y="12" width="56" height="10" rx="4" fill="#E5484D"/><rect x="24" y="13.5" width="50" height="2.5" rx="1.2" fill="#fff" fill-opacity=".45"/><rect x="74" y="10" width="12" height="14" rx="3" fill="#D9A869" stroke="#9A6A3A" stroke-width="1.2"/><path d="M30 22v6a3 3 0 0 0 3 3h2" stroke="#3A4358" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>';
const PIXEL = '<svg viewBox="0 0 44 52" aria-hidden="true"><path d="M22 2.5v6" stroke="#8A6A00" stroke-width="2" stroke-linecap="round"/><circle cx="22" cy="3.4" r="2.6" fill="#E5484D"/><rect x="6" y="8.5" width="32" height="26" rx="10" fill="#F2C811" stroke="#C99A00" stroke-width="1.5"/><rect x="11" y="13.5" width="22" height="15" rx="6" fill="#141B3C"/><circle cx="17.5" cy="21" r="2.6" fill="#fff"/><circle cx="26.5" cy="21" r="2.6" fill="#fff"/><path d="M19.5 25.4q2.5 1.8 5 0" stroke="#fff" stroke-width="1.4" fill="none" stroke-linecap="round"/><rect x="11" y="34" width="22" height="14" rx="6" fill="#F2C811" stroke="#C99A00" stroke-width="1.5"/><circle cx="7.5" cy="38" r="3.6" fill="#F2C811" stroke="#C99A00" stroke-width="1.4"/><circle cx="36.5" cy="38" r="3.6" fill="#F2C811" stroke="#C99A00" stroke-width="1.4"/></svg>';

/* Tracé du visuel (viewBox 200 × 120), selon les champs posés : f = { x, y, leg } */
function trace(vis, f) {
  const cat = vis === 'bar' ? f.y : f.x, val = vis === 'bar' ? f.x : f.y, full = cat && val;
  let g = '';
  /* Quadrillage des valeurs dès qu’une valeur est posée */
  if (val) g += vis === 'bar' ? [50, 100, 150].map(x => `<path d="M${x + 10} 6V114" class="q"/>`).join('') : [30, 60, 90].map(y => `<path d="M6 ${114 - y}H194" class="q"/>`).join('');
  if (vis === 'bar') {
    if (cat && !full) g += ATTR.map((a, i) => `<rect x="10" y="${12 + i * 26}" width="${a[1] / 18 * 170}" height="16" rx="2" class="fant"/>`).join('');
    if (full) g += `<g class="attr-tir-serie b">${ATTR.map((a, i) => `<rect x="10" y="${12 + i * 26}" width="${a[1] / 18 * 178}" height="16" rx="2" fill="#c8a12b"/>`).join('')}</g>`;
  } else {
    const w = 24, gap = (188 - 5 * w) / 5;
    const X = i => 8 + gap / 2 + i * (w + gap);
    if (cat && !full) g += JOURS.map((v, i) => `<rect x="${X(i)}" y="${114 - v / 15 * 104}" width="${w}" height="${v / 15 * 104}" rx="2" class="fant"/>`).join('');
    if (full && (vis === 'column' || !f.leg)) g += `<g class="attr-tir-serie c">${JOURS.map((v, i) => `<rect x="${X(i)}" y="${114 - v / 15 * 104}" width="${w}" height="${v / 15 * 104}" rx="2" fill="${vis === 'stacked' ? '#8A90AA' : '#c8a12b'}"/>`).join('')}</g>`;
    if (full && vis === 'stacked' && f.leg) {
      let s = '';
      JOURS.forEach((t, i) => { let y = 114; PILE.forEach((p, k) => { const hh = p[i] / 15 * 104; y -= hh; s += `<rect x="${X(i)}" y="${y.toFixed(1)}" width="${w}" height="${hh.toFixed(1)}" fill="${ATTR[k][2]}"/>`; }); });
      g += `<g class="attr-tir-serie c">${s}</g>`;
    }
  }
  if (!cat && !val) g += '<path d="M60 46h80M60 60h56M60 74h68" class="vide"/>';
  return `<svg viewBox="0 0 200 120" preserveAspectRatio="none" aria-hidden="true"><path d="M6 4V114H196" class="ax"/>${g}</svg>`;
}

J.register('tir', S => {
  const deco = S.decor || {}, visOf = id => (deco.vis && deco.vis[id]) || 'bar', dejaOf = id => (deco.deja && deco.deja[id]) || {};
  const opt = {}; S.options.forEach(o => { opt[zoneOf(o)] = o; });
  const zoneBtn = z => { const o = opt[z]; return o ? `<button class="attr-tir-zone z-${z}" type="button" data-v="${esc(o.v)}" aria-label="${esc(fr(o.t))}"><span class="attr-tir-z"><i class="attr-tir-rond" aria-hidden="true"></i><span class="attr-lab">${esc(fr(o.t))}</span><span class="attr-tir-puce" aria-hidden="true"></span><i class="attr-tir-x" aria-hidden="true"></i></span></button>` : `<span class="attr-tir-zone z-${z} is-deco" aria-hidden="true"></span>`; };

  /* 1. Décor : fronton lumineux, plaque du visuel, cadre du graphique avec ses trois zones-cibles, pistolet à bouchon */
  S.scene.innerHTML = `<div class="attr-tir-stand">
    <div class="attr-tir-fronton" aria-hidden="true">${'<i></i>'.repeat(11)}</div>
    <div class="attr-tir-plaque" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="#118DFF" stroke-width="1.9" stroke-linecap="round"></svg><span></span></div>
    <div class="attr-tir-cadre">${zoneBtn('leg')}${zoneBtn('y')}<div class="attr-tir-trace" aria-hidden="true"></div>${zoneBtn('x')}</div>
    <div class="attr-tir-comptoir" aria-hidden="true"><span class="attr-tir-pistolet">${GUN}</span><span class="attr-tir-peluche">${PIXEL}</span></div>
    <i class="attr-tir-bouchon" aria-hidden="true"></i>
  </div>`;
  const stand = $('.attr-tir-stand', S.scene), plaque = $('.attr-tir-plaque', stand), traceEl = $('.attr-tir-trace', stand), bouchon = $('.attr-tir-bouchon', stand), gun = $('.attr-tir-pistolet', stand);
  const cible = v => stand.querySelector(`button[data-v="${CSS.escape(String(v))}"]`);
  const zOfV = v => zoneOf(S.options.find(o => o.v === String(v)) || { v, t: '' });

  /* Champs posés, visuel par visuel (deux cartes d’un même visuel le construisent ensemble) */
  const champs = {};
  let vis = null, last = null;
  const fieldsFor = (vz, id) => ({ ...(champs[vz] || {}), ...dejaOf(id) });
  function draw(vz, id) {
    const f = fieldsFor(vz, id);
    plaque.firstElementChild.innerHTML = ICV[vz] || ICV.bar;
    plaque.lastElementChild.textContent = fr(NOMS[vz] || vz);
    traceEl.innerHTML = trace(vz, f);
    traceEl.dataset.vis = vz;
    ['x', 'y', 'leg'].forEach(z => {
      const o = opt[z]; if (!o) return;
      const b = cible(o.v), p = $('.attr-tir-puce', b);
      p.innerHTML = f[z] ? `${esc(fr(f[z]))}${z === 'leg' && vz === 'stacked' ? `<span class="attr-tir-leg">${ATTR.map(a => `<i style="background:${a[2]}"></i>`).join('')}</span>` : ''}` : '';
      b.classList.toggle('is-lit', !!f[z]);
      b.setAttribute('aria-label', `${fr(o.t)}${f[z] ? ` : ${fr(f[z])}` : ''}`);
    });
  }
  /* Quand une carte vient de compléter un visuel, on le laisse voir un instant avant de passer au visuel suivant */
  let pend = 0, justPlaced = 0;
  const switchTo = (vz, id) => { clearTimeout(pend); pend = 0; vis = vz; draw(vz, id); if (!S.quick()) S.anim(traceEl, [{ opacity: .2 }, { opacity: 1 }], 260); };
  S.on('card', id => {
    if (!id) return;
    last = id;
    const vz = visOf(id);
    if (vz === vis) { clearTimeout(pend); pend = 0; draw(vz, id); return; }
    if (vis && !S.fast() && performance.now() - justPlaced < 120) { clearTimeout(pend); pend = setTimeout(() => switchTo(vz, id), S.calm() ? 550 : 850); }
    else switchTo(vz, id);
  });

  /* 2. Toucher une zone = S.choose(carte en cours, valeur). Le glisser lent de la carte sur une zone est branché par le socle. */
  $$('button[data-v]', stand).forEach(b => b.addEventListener('click', () => S.choose(S.current(), b.dataset.v, { via: 'tap', el: b })));

  /* Géométrie du tir : du pistolet au centre de la cible de la zone */
  const k = () => J.scaleOf(S.root) || 1;
  const shotTo = v => {
    const st = stand.getBoundingClientRect(), g = gun.getBoundingClientRect(), t = $('.attr-tir-rond', cible(v)).getBoundingClientRect(), s = k();
    return { x0: (g.left + g.width * .9 - st.left) / s, y0: (g.top + g.height * .1 - st.top) / s, x1: (t.left + t.width / 2 - st.left) / s, y1: (t.top + t.height / 2 - st.top) / s };
  };
  const at = (x, y, sc = 1) => `translate(${(x - 7).toFixed(1)}px, ${(y - 7).toFixed(1)}px) scale(${sc})`;
  const flash = v => { const b = cible(v); if (!b) return; b.classList.add('is-no'); setTimeout(() => b.classList.remove('is-no'), S.calm() ? 900 : 650); };
  const recoil = () => S.anim(gun, [{ transform: 'none' }, { transform: 'translate(-5px, 3px)', offset: .3 }, { transform: 'none' }], 220);

  /* 3. Rendus propres à l’attraction */
  return {
    good(id, v) {
      const z = $('.attr-tir-rond', cible(v));
      if (S.calm()) return S.anim(z, [{ opacity: .4 }, { opacity: 1 }], 150);
      const p = shotTo(v);
      recoil();
      S.anim(bouchon, [{ transform: at(p.x0, p.y0), opacity: 1 }, { transform: at(p.x1, p.y1, .7), opacity: 1, offset: .9 }, { transform: at(p.x1, p.y1, .7), opacity: 0 }], { duration: 210, easing: 'cubic-bezier(.2,.6,.4,1)' });
      return S.anim(z, [{ transform: 'none' }, { transform: 'none', offset: .45 }, { transform: 'scaleX(.08)', offset: .7 }, { transform: 'none' }], { duration: 430, easing: 'linear' });
    },
    bad(id, v) {
      flash(v);
      if (S.calm()) return Promise.resolve();
      const p = shotTo(v), dir = p.x1 >= p.x0 ? -1 : 1;
      recoil();
      const a = S.anim(bouchon, [{ transform: at(p.x0, p.y0), opacity: 1 }, { transform: at(p.x1, p.y1, .7), opacity: 1, offset: .5 }, { transform: at(p.x1 + dir * 22, p.y1 - 14, .7), opacity: 1, offset: .68 }, { transform: at(p.x1 + dir * 34, p.y1 + 40, .7), opacity: 0 }], { duration: 380, easing: 'cubic-bezier(.3,.5,.5,1)' });
      const b = S.anim($('.attr-tir-z', cible(v)), [{ transform: 'none' }, { transform: 'none', offset: .45 }, { transform: 'translateX(-4px)', offset: .6 }, { transform: 'translateX(3px)', offset: .78 }, { transform: 'none' }], 380);
      return Promise.all([a, b]);
    },
    placed(id, v) {
      const vz = visOf(id), z = zOfV(v), row = S.row(id);
      (champs[vz] = champs[vz] || {})[z] = row.t;
      if (vz !== vis) { clearTimeout(pend); pend = 0; vis = vz; }
      draw(vz, id); justPlaced = performance.now();
      const serie = $('.attr-tir-serie', traceEl);
      if (serie && !S.quick()) S.anim(serie, [{ opacity: 0, transform: traceEl.dataset.vis === 'bar' ? 'scaleX(.2)' : 'scaleY(.2)' }, { opacity: 1, transform: 'none' }], 420);
    },
    unplaced(id, v) { const vz = visOf(id), z = zOfV(v); if (champs[vz]) delete champs[vz][z]; draw(vz, last || id); },
    reset() { for (const k2 in champs) delete champs[k2]; vis = null; const id = S.current(); if (id) { vis = visOf(id); draw(vis, id); } },
    win() {
      const zs = $$('button[data-v]', stand);
      zs.forEach((b, i) => setTimeout(() => S.sparks($('.attr-tir-rond', b), 10), i * 140));
      S.anim($('.attr-tir-peluche', stand), [{ opacity: 0, transform: 'translateY(-60px) rotate(-20deg)' }, { opacity: 1, transform: 'translateY(4px) rotate(6deg)', offset: .7 }, { opacity: 1, transform: 'none' }], { duration: 650, delay: 350 });
      return S.sleep(1400);
    }
  };
}, {
  /* Geste vif ignoré : la zone du bas est sur le chemin de la légende (glisser lent ou toucher) */
  name: 'Stand de tir', families: ['tri'], fling: 'none',
  todo: 'Vise la zone où poser le champ.',
  help: 'Touche une zone, ou glisse la carte dessus.'
});
})();
