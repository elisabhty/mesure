/* Tour de chute (mission 208) : « Prédis le résultat, puis regarde le mois tomber ». Famille Tri, mode d'emploi : js/attr/README.md.
   Un mois est suspendu dans la nacelle, en haut de la tour ; janvier attend en bas, sur la plateforme. On touche un pronostic,
   la nacelle tombe et l'ajout se fait sous nos yeux : les colonnes se rangent PAR NOM, un nom différent ouvre une colonne de plus,
   une colonne absente d'un côté se remplit de null. Même un mauvais pronostic fait tomber la nacelle : on voit le vrai résultat,
   le pronostic se barre, et on choisit à nouveau en nommant ce qu'on a vu. Les lumières de la tour montent à chaque bon pronostic.
   scene : { base: { name, cols, row }, drop: { id: { name, cols, row, base? } }, files: { id: { list: [noms des fichiers], per: lignes par fichier, months: [mois] } }, choices } */
(() => {
const { esc, fr } = window.PBQ;
const J = window.J;
const NB = ' ';
const TOWER = '<svg viewBox="0 0 24 200" preserveAspectRatio="none" aria-hidden="true"><path d="M7 0v200M17 0v200" stroke="currentColor" stroke-width="2"/><path d="M7 10l10 12M17 10L7 22M7 34l10 12M17 34L7 46M7 58l10 12M17 58L7 70M7 82l10 12M17 82L7 94M7 106l10 12M17 106L7 118M7 130l10 12M17 130L7 142M7 154l10 12M17 154L7 166M7 178l10 12M17 178L7 190" stroke="currentColor" stroke-width="1" opacity=".55"/></svg>';

J.register('chute', S => {
  const D = S.decor || {}, BASE = D.base || null, DROP = D.drop || {}, FILES = D.files || {};
  const N = S.rows.length;
  S.scene.innerHTML = `<div class="attr-chute-tour">
    <div class="attr-chute-mat" aria-hidden="true">${TOWER}<span class="attr-chute-feux">${'<i></i>'.repeat(Math.min(N, 8))}</span></div>
    <div class="attr-chute-piste">
      <div class="attr-chute-haut"><i class="attr-chute-cable" aria-hidden="true"></i><div class="attr-chute-nacelle"></div></div>
      <div class="attr-chute-bas"></div>
    </div>
  </div>`;
  const $ = s => S.scene.querySelector(s);
  const tour = $('.attr-chute-tour'), haut = $('.attr-chute-haut'), nac = $('.attr-chute-nacelle'), bas = $('.attr-chute-bas');
  const feux = [...S.scene.querySelectorAll('.attr-chute-feux i')];

  /* ───── Le calcul de l'ajout : union des noms (ordre du modèle d'abord), null là où une table n'a pas la colonne ───── */
  const baseOf = id => (DROP[id] && DROP[id].base) || BASE;
  function append(b, t) {
    const cols = b.cols.slice(); t.cols.forEach(c => { if (!cols.includes(c)) cols.push(c); });
    const val = (tb, c) => { const i = tb.cols.indexOf(c); return i < 0 ? null : tb.row[i]; };
    const common = b.cols.filter(c => t.cols.includes(c)), tOrder = t.cols.filter(c => b.cols.includes(c));
    return { cols, rows: [cols.map(c => val(b, c)), cols.map(c => val(t, c))], names: [b.name, t.name],
      fresh: cols.filter(c => !b.cols.includes(c)), lack: cols.filter(c => !t.cols.includes(c)), moved: common.filter((c, i) => tOrder[i] !== c) };
  }
  const cell = v => v === null ? '<i class="attr-chute-null">null</i>' : esc(fr(String(v)));
  const table = (name, cols, rows, o = {}) => `<div class="attr-chute-table" style="--c:${cols.length}">
      <span class="attr-chute-nom">${esc(fr(name))}</span>
      <div class="attr-chute-grille" style="grid-template-columns:repeat(${cols.length}, auto)">
        ${cols.map(c => `<b class="${(o.fresh || []).includes(c) ? 'is-new' : ''}${(o.moved || []).includes(c) ? ' is-moved' : ''}">${esc(c)}</b>`).join('')}
        ${rows.map((r, k) => r.map(v => `<span class="${o.names ? `r${k}` : ''}${v === null ? ' is-null' : ''}${v !== null && String(v).length > 16 ? ' is-long' : ''}">${cell(v)}</span>`).join('')).join('')}
      </div>
      ${o.names ? `<span class="attr-chute-sources" aria-hidden="true">${o.names.map((n, k) => `<i class="r${k}">${esc(fr(n))}</i>`).join('')}</span>` : ''}
    </div>`;
  const say = (cols, rows) => `${cols.length} colonnes : ${cols.join(', ')}. ${rows.map(r => r.map(v => v === null ? 'null' : v).join(', ')).join(' ; ')}.`;

  /* ───── Une carte : la nacelle en haut, le modèle en bas ; après la chute, le résultat de l'ajout ───── */
  let cur = null, fallen = false;
  const kind = id => FILES[id] ? 'files' : DROP[id] ? 'table' : 'texte';
  function before(id) {
    cur = id; fallen = false;
    tour.classList.remove('is-tombe', 'is-pose', 'is-texte'); tour.dataset.mode = id == null ? 'vide' : kind(id);
    nac.getAnimations().forEach(a => a.cancel());
    if (id == null || kind(id) === 'texte') { nac.innerHTML = ''; bas.innerHTML = ''; tour.classList.add('is-texte'); return; }
    if (kind(id) === 'files') {
      const F = FILES[id];
      nac.innerHTML = `<span class="attr-chute-nom">${esc(fr(F.name || 'Fichiers ajoutés'))}</span><div class="attr-chute-fichiers" aria-hidden="true">${F.list.map(f => `<i>${esc(fr(f))}</i>`).join('')}</div>`;
      bas.innerHTML = `<div class="attr-chute-socle"><span class="attr-chute-nom">${esc(fr(F.target || 'Requête annuelle'))}</span><p class="attr-chute-attente">${esc(fr(`${F.list.length} fichiers à ajouter`))}</p></div>`;
      nac.setAttribute('aria-label', fr(`Dans la nacelle : ${F.list.length} fichiers, ${F.list.join(', ')}.`));
    } else {
      const t = DROP[id], b = baseOf(id);
      nac.innerHTML = table(t.name, t.cols, [t.row]);
      bas.innerHTML = `<div class="attr-chute-socle">${table(b.name, b.cols, [b.row])}</div>`;
      nac.setAttribute('aria-label', fr(`Dans la nacelle, ${t.name} : ${say(t.cols, [t.row])} En bas, ${b.name} : ${say(b.cols, [b.row])}`));
    }
    nac.setAttribute('role', 'img');
  }
  /* Après la chute : le vrai résultat, posé par le DOM (une classe), jamais par l'animation */
  function after(id) {
    if (fallen || id == null || kind(id) === 'texte') return '';
    fallen = true; tour.classList.add('is-tombe');
    if (kind(id) === 'files') {
      const F = FILES[id], per = F.per || 8, months = F.months || [];
      const n = F.list.length * per, count = months.map(m => F.list.filter(f => f === m).length * per), max = Math.max(...count, per);
      bas.innerHTML = `<div class="attr-chute-socle is-res"><span class="attr-chute-nom">${esc(fr(F.target || 'Requête annuelle'))}</span>
        <p class="attr-chute-total"><b>${n}</b> lignes</p>
        <div class="attr-chute-mois" style="--m:${months.length}">${months.map((m, i) => `<span class="${count[i] !== per ? 'is-odd' : ''}"><em>${count[i] !== per ? count[i] : ''}</em><i style="--h:${(count[i] / max).toFixed(3)}"></i><small>${esc((F.short || [])[i] || m.slice(0, 1).toUpperCase())}</small></span>`).join('')}</div></div>`;
      const odd = months.map((m, i) => [m, count[i]]).filter(x => x[1] !== per);
      const msg = `${n} lignes en tout. Par mois : ${odd.map(x => `${x[0]} ${x[1]}`).join(', ')}, les autres ${per}.`;
      bas.firstElementChild.setAttribute('role', 'img'); bas.firstElementChild.setAttribute('aria-label', fr(msg));
      return msg;
    }
    const t = DROP[id], b = baseOf(id), R = append(b, t);
    bas.innerHTML = `<div class="attr-chute-socle is-res">${table(`${b.name} + ${t.name}`, R.cols, R.rows, { fresh: R.fresh, moved: R.moved, lack: R.lack, names: R.names })}</div>`;
    const msg = `Après l’ajout : ${R.cols.length} colonnes.${R.moved.length ? ` ${R.moved.join(' et ')} : rangées par nom.` : ''}${R.fresh.length ? ` Nouvelle colonne : ${R.fresh.join(', ')}.` : ''}${R.rows.some(r => r.includes(null)) ? ' Des null là où une table n’a pas la colonne.' : ' Aucun null.'}`;
    bas.firstElementChild.setAttribute('role', 'img'); bas.firstElementChild.setAttribute('aria-label', fr(`${msg} ${say(R.cols, R.rows)}`));
    return msg;
  }
  /* La chute : la nacelle tombe sur la plateforme (accélération), puis le résultat apparaît */
  function fall(id, ms) {
    if (fallen) return Promise.resolve();
    const k = J.scaleOf(S.root) || 1, a = nac.getBoundingClientRect(), b = bas.getBoundingClientRect();
    const dy = Math.max(0, (b.top - a.bottom) / k + 6);
    const msg = after(id); S.announce(fr(msg));
    const res = bas.querySelector('.attr-chute-socle');
    return Promise.all([
      S.anim(nac, [{ transform: 'translateY(0)', opacity: 1 }, { transform: `translateY(${dy.toFixed(1)}px)`, opacity: 1, offset: .62 }, { transform: `translateY(${(dy + 4).toFixed(1)}px)`, opacity: 0 }], { duration: ms, easing: 'cubic-bezier(.55,0,1,.45)' }),
      res ? S.anim(res, [{ opacity: 0, transform: 'scale(.97)' }, { opacity: 0, transform: 'scale(.97)', offset: .55 }, { opacity: 1, transform: 'translateY(3px)', offset: .8 }, { opacity: 1, transform: 'none' }], ms) : null
    ]).then(() => { if (fallen && cur === id) tour.classList.add('is-pose'); });   // la nacelle vide libère sa place pour le résultat
  }

  /* ───── Pronostics de la carte en cours (ils changent selon la carte) ; un pronostic faux reste barré ───── */
  const opts = S.opts; let shownOpts = '';
  const syncOpts = () => opts.querySelectorAll('button').forEach(b => { b.disabled = S.locked || S.current() == null; });
  function drawOpts(id) {
    if (id != null) {
      const list = S.choices(id), k = list.map(o => o.v).join('|');
      if (k !== shownOpts) {
        shownOpts = k; opts.classList.add('attr-btns'); opts.dataset.n = list.length;
        opts.innerHTML = list.map(o => `<button class="attr-opt" type="button" data-v="${esc(o.v)}" aria-label="${esc(fr(o.t))}"><span class="attr-box"><span class="attr-lab">${esc(J.glue(fr(o.t)))}</span></span></button>`).join('');
        opts.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { const c = S.current(); if (c != null) S.choose(c, b.dataset.v, { via: 'tap', el: b }); }));
        requestAnimationFrame(() => S.fit([...opts.querySelectorAll('.attr-lab')]));
      }
      opts.querySelectorAll('button').forEach(b => { b.classList.remove('is-barre'); b.setAttribute('aria-label', fr(S.label(b.dataset.v))); });
    }
    syncOpts();
  }
  drawOpts(S.current());
  S.on('change', syncOpts);

  /* Après un bon pronostic, le résultat reste un instant ; tout geste l'interrompt */
  let later = null, solved = false;
  function flush() { if (!later) return false; clearTimeout(later.t); const id = later.id; later = null; before(id); S.anim(tour.querySelector('.attr-chute-piste'), [{ opacity: 0 }, { opacity: 1 }], 220); return true; }
  S.on('card', id => {
    drawOpts(id);
    if (later) { clearTimeout(later.t); later = null; }
    if (id === cur) return;
    if (id == null) { solved = false; return; }
    if (solved && !S.fast()) { solved = false; later = { id, t: setTimeout(flush, S.calm() ? 1600 : 1400) }; return; }
    solved = false; before(id);
  });
  before(S.current());
  tour.addEventListener('pointerdown', () => flush());

  return {
    good: (id, v) => {
      flush();
      const k = N - S.pending().length;
      const lamp = feux[Math.min(feux.length - 1, Math.floor(k / N * feux.length))];
      return Promise.all([fall(id, 420), lamp ? S.anim(lamp, [{ opacity: .4 }, { opacity: 1 }], 300) : null]);
    },
    bad: (id, v) => {
      flush();
      const b = opts.querySelector(`button[data-v="${CSS.escape(String(v))}"]`);
      if (b) { b.classList.add('is-barre'); b.setAttribute('aria-label', fr(`${S.label(v)} : pronostic barré`)); b.classList.add('is-no'); setTimeout(() => b.classList.remove('is-no'), S.calm() ? 900 : 650); }
      if (fallen) return S.anim(bas.querySelector('.attr-chute-socle'), [{ transform: 'none' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], 300);
      return fall(id, 380);
    },
    placed: () => {
      solved = true;
      const k = N - S.pending().length; feux.forEach((f, i) => f.classList.toggle('is-on', i < Math.round(k / N * feux.length)));
    },
    reset: () => { if (later) clearTimeout(later.t); later = null; solved = false; cur = undefined; feux.forEach(f => f.classList.remove('is-on')); tour.classList.remove('is-fete'); before(S.current()); },
    /* Victoire : les lumières remontent la tour, puis la nacelle brille en haut */
    win: () => {
      tour.classList.add('is-fete');
      feux.slice().reverse().forEach((f, i) => setTimeout(() => S.sparks(f, 5, .5), i * 110));
      return S.sleep(1300);
    },
    demo: Dm => {
      const b = opts.querySelector('button'); if (!b) return;
      b.classList.add('is-over'); const t = setTimeout(() => b.classList.remove('is-over'), 1100);
      Dm.anims.push(nac.animate([{ transform: 'none' }, { transform: 'translateY(6px)', offset: .3 }, { transform: 'none', offset: .6 }, { transform: 'translateY(4px)', offset: .8 }, { transform: 'none' }], { duration: 1300 }));
      Dm.end = () => { clearTimeout(t); b.classList.remove('is-over'); };
    }
  };
}, { name: 'Tour de chute', families: ['tri'], todo: 'Prédis le résultat, puis regarde le mois tomber.', help: 'Touche un pronostic.',
  doneText: 'Six pronostics vérifiés par la chute.' });
})();
