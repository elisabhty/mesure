/* Labyrinthe des quatre portes (mission 205) : « Arrête chaque date à la porte qui la bloque ». Famille Tri, mode d'emploi : js/attr/README.md.
   Les portes sont dans l'ordre du contrôle : Présence, Lecture, Période, Chronologie (porte 1 en bas, à l'entrée ; porte 4 en haut).
   L'ordre est la leçon : passer une porte ne garantit pas de passer les suivantes. Une date juste monte, franchit les portes (✓),
   bute sur la sienne (✕) et reste à son registre : une date invalide ne disparaît pas. Une date envoyée trop loin, ou pas assez,
   monte jusqu'à la porte choisie, tremble, et redescend à l'entrée.
   scene (facultatif) : { ask: { valeur: 'question de la porte' }, chip: { id: 'texte court au registre' } } */
(() => {
const { esc, fr } = window.PBQ;
const J = window.J;
const NB = ' ';
const GATE = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 29V13a11 11 0 0 1 22 0v16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M10 29V15M16 29V12M22 29V15" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" opacity=".55"/><path d="M3 29h26" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';

J.register('portes', S => {
  const D = S.decor || {}, ASK = D.ask || {}, CHIP = D.chip || {};
  const chipOf = id => fr(CHIP[id] != null ? CHIP[id] : S.row(id).t);
  S.scene.innerHTML = `<div class="attr-portes-jardin">
    <i class="attr-portes-allee" aria-hidden="true"></i>
    <div class="attr-portes-murs">${S.options.map((o, i) => `
      <div class="attr-portes-mur" style="--k:${i}">
        <button class="attr-portes-porte" type="button" data-v="${esc(o.v)}" aria-label="${esc(fr(`Porte ${i + 1}, ${o.t}${ASK[o.v] ? ` : ${ASK[o.v]}` : ''}`))}">
          <span class="attr-portes-haie">
            <span class="attr-portes-grille" aria-hidden="true">${GATE}<b class="attr-portes-marque"></b></span>
            <span class="attr-portes-txt"><b class="attr-lab"><em aria-hidden="true">${i + 1}</em> ${esc(fr(o.t))}</b>${ASK[o.v] ? `<small class="attr-lab">${esc(fr(ASK[o.v]))}</small>` : ''}</span>
            <span class="attr-portes-registre" aria-hidden="true"></span>
          </span>
        </button>
      </div>${i < S.options.length - 1 ? '<i class="attr-portes-pas" aria-hidden="true"></i>' : ''}`).join('')}
    </div>
    <div class="attr-portes-entree" aria-hidden="true"><span>Entrée</span></div>
    <span class="attr-portes-jeton" aria-hidden="true"></span>
  </div>`;
  const $ = s => S.scene.querySelector(s);
  const jardin = $('.attr-portes-jardin'), jeton = $('.attr-portes-jeton');
  const doors = [...S.scene.querySelectorAll('.attr-portes-porte')];
  const door = v => doors.find(d => d.dataset.v === String(v));
  const rank = v => S.options.findIndex(o => o.v === String(v));
  const reg = {};
  doors.forEach(d => d.addEventListener('click', () => S.choose(S.current(), d.dataset.v, { via: 'tap', el: d })));

  /* Marques ✓ / ✕ sur les grilles : elles restent un instant après une bonne réponse, puis s'effacent */
  let clearT = 0;
  const unmark = () => { clearTimeout(clearT); doors.forEach(d => { d.classList.remove('is-pass', 'is-stop'); d.querySelector('.attr-portes-marque').textContent = ''; }); };
  const mark = (d, ok) => { d.classList.add(ok ? 'is-pass' : 'is-stop'); d.querySelector('.attr-portes-marque').textContent = ok ? '✓' : '✕'; };
  /* Le jeton part de l'entrée et monte vers une porte (coordonnées locales au jardin) */
  const k = () => J.scaleOf(S.root) || 1;
  const at = el => { const a = jardin.getBoundingClientRect(), b = el.getBoundingClientRect(), s = k(); return { x: (b.left + b.width / 2 - a.left) / s, y: (b.top + b.height / 2 - a.top) / s }; };
  const gateOf = v => door(v).querySelector('.attr-portes-grille');
  const pos = p => `translate(${(Math.max(p.x, jeton.offsetWidth / 2 + 4) - jeton.offsetWidth / 2).toFixed(1)}px, ${(p.y - jeton.offsetHeight / 2).toFixed(1)}px)`;
  function climb(id, upTo, step) {
    jeton.textContent = chipOf(id);
    const pts = [at($('.attr-portes-entree span'))].concat(S.options.slice(0, upTo + 1).map(o => at(gateOf(o.v))));
    const n = pts.length - 1, f = pts.map((p, i) => ({ transform: pos(p), opacity: 1, offset: n ? i / (n + .6) : 0 }));
    return { frames: [{ transform: pos(pts[0]), opacity: 0, offset: 0 }, ...f.slice(1)], dur: Math.max(220, (n + .6) * step), last: pts[n] };
  }
  S.on('card', id => { if (id != null) { clearTimeout(clearT); clearT = setTimeout(unmark, S.fast() ? 0 : 900); } });

  return {
    good: (id, v) => {
      unmark();
      const r = rank(v), c = climb(id, r, 88);
      /* Les portes franchies se cochent au passage du jeton ; la bonne l'arrête */
      S.options.slice(0, r).forEach((o, i) => setTimeout(() => mark(door(o.v), true), S.calm() ? 0 : (i + 1) * 88));
      setTimeout(() => mark(door(v), false), S.calm() ? 0 : (r + 1) * 88);
      if (S.calm() || S.fast()) return Promise.resolve();
      const reg0 = door(v).querySelector('.attr-portes-registre').getBoundingClientRect(), a = jardin.getBoundingClientRect(), s = k();
      const dock = { x: (reg0.left + Math.min(reg0.width, 70) / 2 - a.left) / s, y: (reg0.top + reg0.height / 2 - a.top) / s };
      return S.anim(jeton, [...c.frames.map(f => ({ ...f, offset: f.offset * .82 })), { transform: pos(dock), opacity: 0, offset: 1 }], { duration: Math.min(440, c.dur + 90), easing: 'linear' });
    },
    bad: (id, v) => {
      unmark();
      const d = door(v), r = rank(v), c = climb(id, r, 62);
      d.classList.add('is-no'); setTimeout(() => d.classList.remove('is-no'), S.calm() ? 900 : 650);
      if (S.calm() || S.fast()) return Promise.resolve();
      const p = c.last, sx = x => ({ transform: pos({ x: p.x + x, y: p.y }), opacity: 1 });
      const fr0 = c.frames.map(f => ({ ...f, offset: f.offset * .6 }));
      return S.anim(jeton, [...fr0, { ...sx(-6), offset: .7 }, { ...sx(6), offset: .78 }, { ...sx(-4), offset: .86 }, { transform: pos(p), opacity: 1, offset: .9 }, { transform: c.frames[0].transform, opacity: 0, offset: 1 }], { duration: 390, easing: 'linear' });
    },
    /* La date reste au registre de sa porte (état porté par le DOM, pas par l'animation) */
    placed: (id, v) => {
      (reg[v] = reg[v] || []).push(id);
      const d = door(v);
      d.querySelector('.attr-portes-registre').innerHTML = reg[v].map(x => `<i>${esc(chipOf(x))}</i>`).join('');
      const o = S.options[rank(v)];
      d.setAttribute('aria-label', fr(`Porte ${rank(v) + 1}, ${o.t}${ASK[o.v] ? ` : ${ASK[o.v]}` : ''}${/[?!.]$/.test(ASK[o.v] || '') ? ' ' : '. '}Au registre : ${reg[v].map(chipOf).join(', ')}.`));
      d.classList.add('has-reg');
    },
    reset: () => {
      for (const x in reg) delete reg[x];
      unmark();
      doors.forEach((d, i) => { d.classList.remove('has-reg'); d.querySelector('.attr-portes-registre').innerHTML = ''; const o = S.options[i]; d.setAttribute('aria-label', fr(`Porte ${i + 1}, ${o.t}${ASK[o.v] ? ` : ${ASK[o.v]}` : ''}`)); });
      jardin.classList.remove('is-fete');
    },
    /* Victoire : chaque date est à sa porte ; les lanternes du labyrinthe s'allument de bas en haut */
    win: () => {
      unmark(); jardin.classList.add('is-fete');
      doors.forEach((d, i) => setTimeout(() => S.sparks(d.querySelector('.attr-portes-grille'), 8), i * 180));
      return S.sleep(1300);
    },
    lock: () => { jardin.classList.add('is-fete'); },
    demo: Dm => {
      const d = doors[0]; if (!d) return;
      d.classList.add('is-over'); const t = setTimeout(() => d.classList.remove('is-over'), 1100);
      Dm.anims.push(S.card.animate([{ transform: 'none' }, { transform: 'translateY(-14px)', offset: .4 }, { transform: 'translateY(-14px)', offset: .62 }, { transform: 'none' }], { duration: 1300, easing: 'cubic-bezier(.45,0,.25,1)' }));
      Dm.end = () => { clearTimeout(t); d.classList.remove('is-over'); };
    }
  };
}, { name: 'Labyrinthe', families: ['tri'], fling: 'none', todo: 'Arrête chaque date à la porte qui la bloque.', help: 'Touche une porte, ou glisse la carte dessus.',
  doneText: 'Chaque date reste au registre, avec sa porte.' });
})();
