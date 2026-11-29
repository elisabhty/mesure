/* Montgolfière (exercices, questions à plusieurs réponses : x.multi avec `attr: 'montgolfiere'`).
   Chaque affirmation pend sous la nacelle comme un sac de sable ; tout est dans la nacelle au départ. On LÂCHE les sacs qu'on ne retient pas,
   et la montgolfière monte un peu à chaque sac lâché. La sélection rendue à la mission = les sacs restés dans la nacelle.
   - Avec solution (`key`) : chaque sac lâché est jugé tout de suite (un sac à garder reste accroché, Pixel explique) ; décollage automatique.
   - Sans solution : un sac lâché se raccroche d'un toucher ; « Décoller » (le bouton Valider du socle) vérifie à la fin.
   Deux mises en page, choisies au changement de largeur selon la place : « liste » (un sac par ligne, toucher = lâcher) et
   « nacelle » (sacs numérotés, l'affirmation choisie en grand, boutons Garder / Lâcher), quand les affirmations ne tiennent pas toutes. */
(() => {
const P = window.PBQ, { esc, fr } = P, J = window.J;
const BALLON = `<svg class="attr-montgolfiere-svg" viewBox="0 0 80 104" aria-hidden="true" focusable="false">
  <path class="mg-env" d="M40 3C21 3 7 17 7 35c0 17 14 31 23 42h20c9-11 23-25 23-42C73 17 59 3 40 3z"/>
  <path class="mg-bande" d="M40 3c-9 6-13 18-13 32 0 14 4 29 6 42h14c2-13 6-28 6-42 0-14-4-26-13-32z"/>
  <path class="mg-reflet" d="M20 22c3-7 9-12 15-13" />
  <path class="mg-corde" d="M30 77l4 13M50 77l-4 13"/>
  <rect class="mg-nacelle" x="31" y="89" width="18" height="12" rx="2.5"/><path class="mg-osier" d="M31 94h18M37 89v12M43 89v12"/>
</svg>`;
const SAC = n => `<span class="attr-montgolfiere-sac-ic" aria-hidden="true"><i class="mg-lien"></i><b>${n}</b></span>`;

J.register('montgolfiere', S => {
  const keyed = S.keyed, N = S.rows.length;
  const inBasket = id => S.values().includes(id);
  let mode = 'liste', focusId = null, busyLocal = false;
  /* 1. Le ciel : la montgolfière (décor) et les sacs, un <button data-id> par affirmation */
  S.scene.innerHTML = `<div class="attr-montgolfiere-ciel">
    <div class="attr-montgolfiere-haut" aria-hidden="true"><div class="attr-montgolfiere-ballon">${BALLON}</div><span class="attr-montgolfiere-alt"></span></div>
    <div class="attr-montgolfiere-sacs">${S.rows.map((r, i) => `<button class="attr-montgolfiere-sac" type="button" data-id="${esc(r.id)}" data-n="${i + 1}">
      <span class="attr-montgolfiere-boite">${SAC(i + 1)}<span class="attr-lab">${esc(fr(r.t))}</span><span class="attr-montgolfiere-etat" aria-hidden="true">Lâché</span></span></button>`).join('')}</div>
    <div class="attr-montgolfiere-detail" hidden><p class="attr-montgolfiere-texte"></p>
      <div class="attr-montgolfiere-actions"><button class="attr-montgolfiere-garder" type="button">Garder</button><button class="attr-montgolfiere-lacher" type="button">Lâcher ce sac</button></div></div>
  </div>`;
  const ciel = S.scene.firstElementChild, sacs = [...ciel.querySelectorAll('.attr-montgolfiere-sac')], liste = ciel.querySelector('.attr-montgolfiere-sacs');
  const detail = ciel.querySelector('.attr-montgolfiere-detail'), texte = detail.querySelector('p'), garder = detail.querySelector('.attr-montgolfiere-garder'), lacher = detail.querySelector('.attr-montgolfiere-lacher');
  const ballon = ciel.querySelector('.attr-montgolfiere-ballon'), alt = ciel.querySelector('.attr-montgolfiere-alt');
  const sac = id => sacs.find(b => b.dataset.id === String(id)) || null;
  const nOf = id => sac(id).dataset.n;
  /* « Décoller » plutôt que « Valider » (si la mission n'a pas choisi d'autre libellé) */
  const go = S.root.querySelector('.attr-go'); if (go && /^Valider$/.test(go.textContent.trim())) go.textContent = 'Décoller';
  const dropped = () => S.rows.filter(r => !inBasket(r.id)).length;
  const canTouch = id => !S.locked && (!keyed || inBasket(id));

  /* 2. État affiché, toujours recalculé depuis le socle (classes sur les enfants, jamais sur la position d'un sac) */
  function sync() {
    const k = dropped();
    sacs.forEach(b => {
      const id = b.dataset.id, on = inBasket(id), r = S.row(id);
      b.classList.toggle('is-lache', !on);
      b.classList.toggle('is-focus', mode === 'nacelle' && id === focusId);
      b.disabled = S.locked || (keyed && !on && mode === 'liste');
      b.setAttribute('aria-pressed', mode === 'liste' ? String(!on) : String(id === focusId));
      b.setAttribute('aria-label', `Sac ${b.dataset.n} : ${fr(r.t)}. ${on ? 'Dans la nacelle' : 'Lâché'}${mode === 'nacelle' ? '' : on ? '. Toucher pour le lâcher' : keyed ? '' : '. Toucher pour le raccrocher'}`);
    });
    ballon.style.setProperty('--k', k);
    alt.textContent = k ? `${k} sac${k > 1 ? 's' : ''} lâché${k > 1 ? 's' : ''}` : '';
    if (mode === 'nacelle') {
      if (focusId == null || (keyed && !inBasket(focusId))) focusId = nextFrom(focusId);
      const id = focusId;
      detail.hidden = false;
      if (id == null) { texte.textContent = fr(keyed ? 'Tous les sacs à lâcher sont tombés.' : 'Choisis un sac.'); garder.hidden = lacher.hidden = true; }
      else {
        const on = inBasket(id);
        texte.innerHTML = `<b>Sac ${esc(nOf(id))}</b> ${esc(fr(S.row(id).t))}`;
        garder.hidden = false; lacher.hidden = !on && keyed;
        lacher.textContent = on ? 'Lâcher ce sac' : 'Raccrocher';
        garder.textContent = on ? 'Garder' : 'Suivant';
        garder.disabled = lacher.disabled = S.locked;
      }
      sacs.forEach(b => b.classList.toggle('is-focus', b.dataset.id === focusId));
    } else detail.hidden = true;
  }
  /* Sac suivant encore à examiner (dans la nacelle ; sans solution, tous) */
  function nextFrom(id) {
    const ids = S.rows.map(r => r.id), i = id == null ? -1 : ids.indexOf(id);
    for (let k = 1; k <= ids.length; k++) { const j = ids[(i + k + ids.length) % ids.length]; if (!keyed || inBasket(j)) return j; }
    return null;
  }
  /* 3. Gestes : liste → toucher un sac le lâche (ou le raccroche) ; nacelle → toucher un sac le choisit, puis Garder / Lâcher */
  const act = async (id, info) => {
    if (busyLocal || id == null || !canTouch(id)) return 'ignored';
    const r = await S.choose(id, !inBasket(id), info);
    if (r === 'ok' && mode === 'nacelle' && !inBasket(id)) { focusId = nextFrom(id); sync(); if (focusId) S.announce(`Sac ${nOf(focusId)} : ${fr(S.row(focusId).t)}`); }
    return r;
  };
  sacs.forEach(b => b.addEventListener('click', () => {
    const id = b.dataset.id;
    if (mode === 'liste') return act(id, { via: 'tap', el: b });
    focusId = id; sync(); S.announce(`Sac ${nOf(id)} : ${fr(S.row(id).t)}`);
  }));
  lacher.addEventListener('click', () => act(focusId, { via: 'tap', el: lacher }));
  garder.addEventListener('click', () => { const nx = nextFrom(focusId); if (nx == null) return; focusId = nx; sync(); S.announce(`Sac ${nOf(nx)} : ${fr(S.row(nx).t)}`); });
  S.on('change', sync);

  /* 4. Mise en page : la liste si tout tient, sinon la nacelle (seulement au changement de largeur, jamais quand Pixel parle) */
  function layout() {
    const was = mode;
    ciel.classList.remove('is-nacelle'); mode = 'liste';
    const fits = liste.scrollHeight <= liste.clientHeight + 1 && ![...liste.querySelectorAll('.attr-montgolfiere-sac')].some(b => b.offsetHeight < 43.5);
    if (!fits) { ciel.classList.add('is-nacelle'); mode = 'nacelle'; }
    if (!S.spec.help) S.help.textContent = fr(mode === 'liste' ? (keyed ? 'Touche un sac pour le lâcher.' : 'Touche un sac pour le lâcher, ou le raccrocher.') : 'Touche un sac, puis Garder ou Lâcher.');
    if (mode !== was) S.announce(mode === 'nacelle' ? 'Touche un sac pour lire son affirmation, puis Garder ou Lâcher.' : '');
    sync();
  }

  return {
    target: (id, v) => {
      if (id == null) return null; id = String(id);
      if (mode === 'liste') return sac(id);
      return id === focusId && v != null && (!v) === inBasket(id) ? lacher : null;
    },
    /* Bon sac lâché : il tombe (la corde coupée reste), la montgolfière monte d'un cran */
    good(id, v) {
      const b = sac(id), ic = b.querySelector('.attr-montgolfiere-sac-ic'), k = dropped() + (v ? -1 : 1);
      const a = [S.anim(ballon, [{ transform: `translateY(${-Math.min(5, dropped()) * 5}px)` }, { transform: `translateY(${-Math.min(5, Math.max(0, k)) * 5 - 3}px)`, offset: .7 }, { transform: `translateY(${-Math.min(5, Math.max(0, k)) * 5}px)` }], 420)];
      if (!v) a.push(S.anim(ic, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(26px) rotate(18deg)', opacity: 0 }], { duration: 380, easing: 'cubic-bezier(.5,0,.9,.6)' }));
      else a.push(S.anim(ic, [{ transform: 'translateY(-14px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 260));
      return Promise.all(a);
    },
    /* Mauvais sac : il refuse de se décrocher (il se balance), la montgolfière perd un peu d'altitude ; Pixel explique */
    bad(id) {
      const b = sac(id), ic = b.querySelector('.attr-montgolfiere-sac-ic');
      b.classList.add('is-no'); setTimeout(() => b.classList.remove('is-no'), S.calm() ? 900 : 600);
      const y = -Math.min(5, dropped()) * 5;
      return Promise.all([
        S.anim(ic, [{ transform: 'none' }, { transform: 'rotate(-16deg)' }, { transform: 'rotate(12deg)' }, { transform: 'rotate(-6deg)' }, { transform: 'none' }], 380),
        S.anim(ballon, [{ transform: `translateY(${y}px)` }, { transform: `translateY(${y + 6}px)`, offset: .4 }, { transform: `translateY(${y}px)` }], 380)
      ]);
    },
    placed: () => sync(),
    mark(bad) { sacs.forEach(b => b.classList.toggle('is-bad', bad.includes(b.dataset.id))); if (bad.length && mode === 'nacelle') { focusId = bad[0]; sync(); } },
    reset() { focusId = null; sacs.forEach(b => b.classList.remove('is-bad')); sync(); },
    lock() { sync(); },
    layout,
    /* Victoire : la montgolfière décolle (1,4 s), étincelles sur les sacs gardés */
    async win() {
      sync(); ciel.classList.add('is-parti');
      sacs.filter(b => !b.classList.contains('is-lache')).slice(0, 5).forEach((b, i) => setTimeout(() => S.sparks(b.querySelector('.attr-montgolfiere-sac-ic'), 8), i * 120));
      S.announce('La montgolfière décolle.');
      await S.anim(ballon, [{ transform: `translateY(${-Math.min(5, dropped()) * 5}px)`, opacity: 1 }, { transform: 'translateY(-34px) rotate(-3deg)', opacity: 1, offset: .55 }, { transform: 'translateY(-90px) rotate(2deg)', opacity: 0 }], { duration: 1300, easing: 'cubic-bezier(.4,0,.7,1)' });
      if (S.calm()) await S.sleep(400);
    },
    demo(D) {
      const b = sacs.find(x => !x.disabled); if (!b) return;
      const ic = b.querySelector('.attr-montgolfiere-sac-ic');
      D.anims.push(ic.animate([{ transform: 'none' }, { transform: 'translateY(6px) rotate(10deg)', offset: .3 }, { transform: 'none', offset: .6 }, { transform: 'translateY(6px) rotate(10deg)', offset: .8 }, { transform: 'none' }], { duration: 1300 }));
    }
  };
}, { name: 'Montgolfière', families: ['multi'], multiStart: true, todo: 'Lâche les sacs que tu ne retiens pas.', help: 'Touche un sac pour le lâcher.' });
})();
