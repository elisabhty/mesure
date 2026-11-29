/* Tunnel de l'amour (mission 209) : « Fais monter chaque besoin dans la bonne barque ». Famille Tri, mode d'emploi : js/attr/README.md.
   Quatre barques au départ du tunnel, une par jointure (Externe gauche, Interne, Anti gauche, Externe entière). Chaque barque porte
   sa population, calculée sur les deux tables : les couples (une intervention et son équipement), J004 en trio (deux lignes au référentiel),
   les interventions seules (J007, J008), l'équipement seul (EQ05). Bonne barque : elle glisse dans le tunnel, ses passagers s'affichent.
   Mauvaise barque : elle tangue, ce qu'elle a de trop clignote, ce qui lui manque « reste à quai ».
   Cartes « combien ? » (scene.count) : la barque Externe gauche revient et se développe, ligne par ligne ; on touche le bon nombre.
   scene : { left: [[id, clé, montant?]], right: [[clé, nom]], join: { valeur: 'left'|'inner'|'leftanti'|'full' },
             count: { id: { from: valeur de jointure, what: 'lignes'|'total' } }, choices } */
(() => {
const { esc, fr } = window.PBQ;
const J = window.J;
const NB = ' ';
const HEART = '<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12 21s-9-5.6-9-12A5 5 0 0 1 12 6a5 5 0 0 1 9 3c0 6.4-9 12-9 12z" fill="currentColor"/></svg>';
const eur = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, NB) + NB + '€';

J.register('tunnel', S => {
  const D = S.decor || {}, L = D.left || [], R = D.right || [], JOIN = D.join || {}, COUNT = D.count || {};
  /* ───── Populations : ce que garde chaque jointure (avant développement : une ligne par intervention) ───── */
  const matches = l => l[1] == null ? [] : R.filter(r => r[0] === l[1]);
  const lone = R.filter(r => !L.some(l => l[1] != null && l[1] === r[0]));
  function pop(kind) {
    const g = [];
    for (const l of L) {
      const m = matches(l);
      if (kind === 'inner' && !m.length) continue;
      if (kind === 'leftanti' && m.length) continue;
      g.push({ k: l[0], m: kind === 'leftanti' ? [] : m, amt: l[2] });
    }
    if (kind === 'full') lone.forEach(r => g.push({ k: r[0], eq: true, m: [] }));
    return g;
  }
  const P = {}; for (const v in JOIN) P[v] = pop(JOIN[v]);
  const keys = v => (P[v] || []).map(g => g.k);
  const list = ks => ks.length > 3 && ks.every(k => /^J\d+$/.test(k)) && ks.join() === ks.slice().sort().join() ? `${ks[0]} à ${ks[ks.length - 1]}` : ks.join(', ');
  const who = v => { const g = P[v] || [], j = g.filter(x => !x.eq).map(x => x.k), e = g.filter(x => x.eq).map(x => x.k); return [j.length ? list(j) : '', e.join(', ')].filter(Boolean).join(' + '); };
  const describe = v => {
    const g = P[v] || [], pairs = g.filter(x => x.m.length), solo = g.filter(x => !x.eq && !x.m.length), eq = g.filter(x => x.eq), multi = pairs.filter(x => x.m.length > 1);
    return [pairs.length ? `${pairs.length} intervention${pairs.length > 1 ? 's' : ''} appariée${pairs.length > 1 ? 's' : ''}${multi.length ? `, dont ${multi.map(x => x.k).join(', ')} avec ${multi[0].m.length} équipements` : ''}` : '',
      solo.length ? `${solo.length} intervention${solo.length > 1 ? 's' : ''} seule${solo.length > 1 ? 's' : ''} (${solo.map(x => x.k).join(', ')})` : '',
      eq.length ? `${eq.length} équipement${eq.length > 1 ? 's' : ''} sans intervention (${eq.map(x => x.k).join(', ')})` : ''].filter(Boolean).join(', ');
  };
  const seats = v => (P[v] || []).map(g => `<i class="attr-tunnel-g${g.m.length > 1 ? ' is-trio' : ''}" data-k="${esc(g.k)}">${g.eq ? '<s></s>' : `<b></b>${g.m.map(() => '<s></s>').join('')}`}</i>`).join('');
  const boats = S.options.filter(o => JOIN[o.v]);
  const nums = S.options.filter(o => !JOIN[o.v]);

  S.scene.innerHTML = `<div class="attr-tunnel-lac" data-mode="barques">
    <div class="attr-tunnel-entree" aria-hidden="true"><span class="attr-tunnel-voute"><i class="attr-tunnel-noir"></i><span class="attr-tunnel-coeurs">${HEART}${HEART}${HEART}</span></span><i class="attr-tunnel-eau"></i></div>
    <p class="attr-tunnel-legende" aria-hidden="true"><span><b></b>intervention</span><span><s></s>équipement</span>${L.length ? `<em>${esc(fr(`Gauche : ${L.length} · Droite : ${R.length}`))}</em>` : ''}</p>
    <div class="attr-tunnel-quai" style="--n:${boats.length}">${boats.map(o => `
      <button class="attr-tunnel-barque" type="button" data-v="${esc(o.v)}" aria-label="${esc(fr(`Barque ${o.t} : ${describe(o.v)}`))}">
        <span class="attr-tunnel-coque">
          <b class="attr-lab">${esc(fr(o.t))}</b>
          <span class="attr-tunnel-places" aria-hidden="true">${seats(o.v)}</span>
          <small class="attr-tunnel-n" aria-hidden="true">${(P[o.v] || []).length} ligne${(P[o.v] || []).length > 1 ? 's' : ''}</small>
          <em class="attr-tunnel-qui" aria-hidden="true"></em>
          <i class="attr-tunnel-quai-txt" aria-hidden="true"></i>
        </span>
      </button>`).join('')}
    </div>
    <div class="attr-tunnel-compte" hidden>
      <div class="attr-tunnel-dev" role="img"></div>
      <div class="attr-tunnel-nombres">${nums.map(o => `<button class="attr-tunnel-nb" type="button" data-v="${esc(o.v)}" aria-label="${esc(fr(o.t))}"><span class="attr-tunnel-bouee"><span class="attr-lab">${esc(fr(o.t))}</span></span></button>`).join('')}</div>
    </div>
  </div>`;
  const $ = s => S.scene.querySelector(s);
  const lac = $('.attr-tunnel-lac'), quai = $('.attr-tunnel-quai'), compte = $('.attr-tunnel-compte'), dev = $('.attr-tunnel-dev'), voute = $('.attr-tunnel-voute');
  const boat = v => S.scene.querySelector(`.attr-tunnel-barque[data-v="${CSS.escape(String(v))}"]`);
  const numB = v => S.scene.querySelector(`.attr-tunnel-nb[data-v="${CSS.escape(String(v))}"]`);
  S.scene.querySelectorAll('button[data-v]').forEach(b => b.addEventListener('click', () => S.choose(S.current(), b.dataset.v, { via: 'tap', el: b })));

  /* ───── Le développement d'une barque : une ligne par correspondance (J004 apparaît deux fois) ───── */
  let cur = null, opened = false;
  function devHtml(c, shown) {
    const g = P[c.from] || [], rows = [];
    g.forEach(x => { if (x.eq) rows.push({ k: x.k, n: '—' }); else if (!x.m.length) rows.push({ k: x.k, n: 'null', amt: x.amt }); else x.m.forEach(m => rows.push({ k: x.k, n: m[1], amt: x.amt, dbl: x.m.length > 1 })); });
    const total = rows.reduce((s, r) => s + (+r.amt || 0), 0);
    const label = c.what === 'total' ? `Total HT : ${eur(total)}` : `${rows.length} lignes`;
    dev.setAttribute('aria-label', fr(shown ? `Après le développement : ${rows.length} lignes. ${rows.map(r => `${r.k} ${r.n}${c.what === 'total' && r.amt != null ? ` ${r.amt} euros` : ''}`).join(', ')}. ${label}.` : `Barque ${S.label(c.from)} : ${describe(c.from)}. Pas encore développée.`));
    return `<p class="attr-tunnel-devt">${esc(fr(S.label(c.from)))}${shown ? ` <b>${esc(fr(label))}</b>` : ''}</p>
      ${shown ? `<div class="attr-tunnel-lignes${c.what === 'total' ? ' is-total' : ''}" aria-hidden="true">${rows.map(r => `<i class="${r.dbl ? 'is-dbl' : ''}${r.n === 'null' ? ' is-null' : ''}">${esc(r.k)} · ${esc(fr(String(r.n)))}${c.what === 'total' && r.amt != null ? ` · ${esc(fr(eur(r.amt)))}` : ''}</i>`).join('')}</div>`
      : `<span class="attr-tunnel-places is-grand" aria-hidden="true">${seats(c.from)}</span>`}`;
  }
  function render(id) {
    cur = id; opened = false;
    const c = id != null && COUNT[id];
    lac.dataset.mode = c ? 'compte' : 'barques';
    quai.hidden = !!c; compte.hidden = !c;
    if (c) {
      dev.innerHTML = devHtml(c, false); dev.classList.remove('is-dev');
      const ch = S.choices(id).map(o => o.v);
      nums.forEach(o => { numB(o.v).hidden = !ch.includes(o.v); numB(o.v).classList.remove('is-barre'); });
    }
    quai.querySelectorAll('.attr-tunnel-quai-txt').forEach(t => { t.textContent = ''; });
  }
  function develop(id) {
    if (opened || !COUNT[id]) return null;
    opened = true; dev.innerHTML = devHtml(COUNT[id], true); dev.classList.add('is-dev');
    return S.anim(dev.querySelector('.attr-tunnel-lignes'), [{ opacity: 0, transform: 'scaleY(.6)' }, { opacity: 1, transform: 'none' }], 300);
  }
  const sync = () => { const c = S.current(); S.scene.querySelectorAll('button[data-v]').forEach(b => { b.disabled = S.locked || c == null; }); };
  S.on('change', sync);
  /* Après une bonne réponse, le développement reste visible un instant */
  let later = null, solved = false;
  function flush() { if (!later) return false; clearTimeout(later.t); const id = later.id; later = null; render(id); S.anim(lac, [{ opacity: .4 }, { opacity: 1 }], 220); return true; }
  S.on('card', id => {
    sync();
    if (later) { clearTimeout(later.t); later = null; }
    if (id === cur) return;
    if (id == null) { solved = false; return; }
    if (solved && COUNT[cur] && !S.fast()) { solved = false; later = { id, t: setTimeout(flush, S.calm() ? 1500 : 1300) }; return; }
    solved = false; render(id);
  });
  render(S.current()); sync();
  lac.addEventListener('pointerdown', () => flush());

  /* Vers le tunnel : la barque file vers la voûte et rétrécit */
  const toTunnel = el => { const k = J.scaleOf(S.root) || 1, a = el.getBoundingClientRect(), b = voute.getBoundingClientRect(); return `translate(${((b.left + b.width / 2 - a.left - a.width / 2) / k).toFixed(1)}px, ${((b.top + b.height * .7 - a.top - a.height / 2) / k).toFixed(1)}px) scale(.3)`; };
  const hearts = () => S.anim($('.attr-tunnel-coeurs'), [{ opacity: 0, transform: 'translateY(6px) scale(.6)' }, { opacity: 1, transform: 'translateY(-4px) scale(1.1)', offset: .5 }, { opacity: 0, transform: 'translateY(-14px) scale(1)' }], 440);
  const blink = els => els.forEach(e => { e.classList.add('is-blink'); setTimeout(() => e.classList.remove('is-blink'), S.calm() ? 1400 : 1100); });

  return {
    good: (id, v) => {
      flush();
      if (COUNT[id]) { const p = develop(id); const b = numB(v); return Promise.all([p, b ? S.anim(b.querySelector('.attr-tunnel-bouee'), [{ transform: 'none' }, { transform: 'translateY(-5px) scale(1.06)' }, { transform: 'none' }], 320) : null, hearts()]); }
      const b = boat(v); if (!b) return;
      const hull = b.querySelector('.attr-tunnel-coque');
      return Promise.all([S.anim(hull, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-4px) rotate(-1.5deg)', opacity: 1, offset: .2 }, { transform: toTunnel(b), opacity: 0 }], { duration: 430, easing: 'cubic-bezier(.5,0,.75,.4)' }), hearts()]);
    },
    bad: (id, v) => {
      flush();
      if (COUNT[id]) {
        /* Le développement a lieu quand même : on voit la vraie liste ; le nombre choisi se barre */
        const b = numB(v); if (b) { b.classList.add('is-barre', 'is-no'); setTimeout(() => b.classList.remove('is-no'), S.calm() ? 900 : 650); }
        return develop(id) || S.anim(dev, [{ transform: 'none' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], 300);
      }
      const b = boat(v), want = S.key()[id]; if (!b) return;
      b.classList.add('is-no'); setTimeout(() => b.classList.remove('is-no'), S.calm() ? 900 : 650);
      /* Ce que la barque a de trop clignote ; ce qui lui manque reste à quai */
      const extra = keys(v).filter(k => !keys(want).includes(k)), miss = keys(want).filter(k => !keys(v).includes(k));
      blink(extra.map(k => b.querySelector(`.attr-tunnel-g[data-k="${CSS.escape(k)}"]`)).filter(Boolean));
      const t = b.querySelector('.attr-tunnel-quai-txt');
      if (miss.length) { t.textContent = fr(`${list(miss)} ${miss.length > 1 ? 'restent' : 'reste'} à quai`); t.classList.add('is-on'); setTimeout(() => t.classList.remove('is-on'), S.calm() ? 1600 : 1400); }
      return S.anim(b.querySelector('.attr-tunnel-coque'), [{ transform: 'none' }, { transform: 'rotate(-4deg)' }, { transform: 'rotate(3.5deg)' }, { transform: 'rotate(-2deg)' }, { transform: 'none' }], 380);
    },
    /* La barque partie garde ses passagers écrits (état porté par une classe) */
    placed: (id, v) => {
      solved = true;
      const b = boat(v);
      if (b && !COUNT[id]) { b.classList.add('is-parti'); b.querySelector('.attr-tunnel-qui').textContent = fr(who(v)); b.setAttribute('aria-label', fr(`Barque ${S.label(v)}, partie : ${describe(v)}`)); }
    },
    reset: () => { if (later) clearTimeout(later.t); later = null; solved = false; quai.querySelectorAll('.attr-tunnel-barque').forEach(b => { b.classList.remove('is-parti'); b.querySelector('.attr-tunnel-qui').textContent = ''; }); lac.classList.remove('is-fete'); cur = undefined; render(S.current()); },
    /* Victoire : les barques ressortent, feu d'artifice en cœurs au-dessus du tunnel */
    win: () => {
      lac.classList.add('is-fete');
      [0, 260, 520].forEach(t => setTimeout(() => { S.sparks(voute, 12, 1.1); hearts(); }, t));
      return S.sleep(1300);
    },
    demo: Dm => {
      const b = quai.querySelector('.attr-tunnel-barque'); if (!b) return;
      b.classList.add('is-over'); const t = setTimeout(() => b.classList.remove('is-over'), 1100);
      Dm.anims.push(b.querySelector('.attr-tunnel-coque').animate([{ transform: 'none' }, { transform: 'rotate(-2deg)', offset: .25 }, { transform: 'rotate(2deg)', offset: .5 }, { transform: 'rotate(-1deg)', offset: .75 }, { transform: 'none' }], { duration: 1300 }));
      Dm.end = () => { clearTimeout(t); b.classList.remove('is-over'); };
    }
  };
}, { name: 'Tunnel de l’amour', families: ['tri'], todo: 'Fais monter chaque besoin dans la bonne barque.', help: 'Touche une barque, ou glisse la carte dessus.',
  doneText: 'Chaque besoin est dans sa barque.' });
})();
