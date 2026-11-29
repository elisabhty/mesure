/* Tape-taupe des anomalies (mission 201, et questions à réponses courtes des exercices).
   Toutes les taupes sortent dès le début, chacune avec sa pancarte ; on ne tape que les bonnes. Pas de chrono, aucune ne se cache.
   - Tri (leçon 201) : taper = l'option `scene.hit` (sinon la première qui n'est pas `rest`) ; les taupes non tapées prennent `rest`
     à la fin (option du socle). `scene.door` : nom de la porte où partent les autres (ex. « Bureau d’Oscar »), `scene.stamp` : mot du tampon.
   - Multi (x.multi) : taper = retenir la réponse ; sans solution, toucher à nouveau la relâche, et « Valider » reste affiché.
   Un mauvais coup : la taupe esquive et met sa casquette de détective ; elle reste en place et ne compte plus comme cible. Voir js/attr/README.md. */
(() => {
const { esc, fr } = window.PBQ, J = window.J;
/* La taupe (décor) : corps, tête, yeux, museau ; casquette de détective et point d'interrogation, montrés par fondu */
const MOLE = `<svg class="attr-taupe-svg" viewBox="0 0 64 60" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">
  <path class="tp-corps" d="M10 60V34C10 19 19.5 9 32 9s22 10 22 25v26z"/>
  <circle class="tp-oreille" cx="15" cy="15" r="5.5"/><circle class="tp-oreille" cx="49" cy="15" r="5.5"/>
  <ellipse class="tp-ventre" cx="32" cy="44" rx="13" ry="12"/>
  <circle class="tp-oeil" cx="24.5" cy="25" r="2.7"/><circle class="tp-oeil" cx="39.5" cy="25" r="2.7"/>
  <circle class="tp-reflet" cx="25.4" cy="24" r=".9"/><circle class="tp-reflet" cx="40.4" cy="24" r=".9"/>
  <ellipse class="tp-nez" cx="32" cy="31.5" rx="4.6" ry="3.4"/>
  <path class="tp-moust" d="M22 32.5l-8-1.5M22 35l-7.5 1.5M42 32.5l8-1.5M42 35l7.5 1.5"/>
  <g class="tp-cap"><path class="tp-cap-f" d="M13 17c2-8 10-12.5 19-12.5S49 9 51 17c-6-2.6-12.5-3.6-19-3.6S19 14.4 13 17z"/><path class="tp-cap-v" d="M13 17c-3.5.6-6 2-6.5 3.6 6-1.4 12-2.2 19-2.6M51 17c3.5.6 6 2 6.5 3.6"/><path class="tp-cap-l" d="M22 8.6l3.4 7M32 4.6v9M42 8.6l-3.4 7"/></g>
</svg>`;
const PAWS = '<span class="attr-taupe-pattes" aria-hidden="true"><i></i><i></i></span>';
const LOUPE = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="6.6" cy="6.6" r="4.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M9.8 9.8l3.6 3.6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const COCHE = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.4 8.4l3 3 6.2-6.8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const PORTE = '<svg viewBox="0 0 28 32" aria-hidden="true"><path class="tp-mur" d="M2 31V9l12-7 12 7v22z"/><rect class="tp-cadre" x="7.5" y="13" width="13" height="18" rx="1.5"/><path class="tp-battant" d="M8.5 14h11v17h-11z"/><circle class="tp-poignee" cx="17.4" cy="23" r="1.1"/></svg>';

J.register('taupe', S => {
  const multi = S.family === 'multi', keyed = S.keyed, d = S.decor;
  /* Option « par défaut » : celle du socle (spec.rest) ; à défaut (rejeu depuis le parc), scene.rest ou l'autre option */
  const rest0 = multi ? null : S.rest != null ? S.rest : d.rest != null ? String(d.rest) : null;
  const HIT = multi ? true : String(d.hit != null ? d.hit : (S.options.find(o => o.v !== rest0) || S.options[0] || {}).v);
  const rest = multi ? null : rest0 != null ? rest0 : (S.options.find(o => o.v !== HIT) || {}).v;
  const stampTxt = fr(d.stamp || (multi ? 'Tapée' : S.label(HIT)));
  const otherTxt = fr(d.cap || (multi ? 'Pas celle-là' : rest != null ? S.label(rest) : 'À revoir'));
  const n = S.rows.length, cols = n <= 6 ? 2 : 3, rowsN = Math.ceil(n / cols);
  const wanted = () => { if (!keyed) return null; const k = S.key(); return multi ? S.rows.filter(r => k.includes(r.id)).length : S.rows.filter(r => k[r.id] === HIT).length; };
  const isHit = id => multi ? S.values().includes(id) : S.values()[id] === HIT;
  /* 1. Le pré : un trou par constat ; chaque taupe est un <button data-id> (position fixée par la grille) */
  const door = !multi && d.door ? fr(d.door) : '';
  S.scene.innerHTML = `<div class="attr-taupe-pre${cols > 2 ? ' is-serre' : ''}" style="--c:${cols}; --r:${rowsN}">${S.rows.map((r, i) =>
    `<button class="attr-taupe-trou" type="button" data-id="${esc(r.id)}" style="--i:${i}"><span class="attr-taupe-boite">
      <span class="attr-taupe-sol" aria-hidden="true"></span>
      <span class="attr-taupe-haut" aria-hidden="true"><span class="attr-taupe-bete">${MOLE}</span><i class="attr-taupe-q">?</i>
        <span class="attr-taupe-pose"><span class="attr-taupe-tampon">${COCHE}${esc(stampTxt)}</span><span class="attr-taupe-etiq">${LOUPE}${esc(otherTxt)}</span></span></span>
      <span class="attr-taupe-pancarte">${PAWS}<span class="attr-lab">${esc(fr(r.t))}</span><i class="attr-taupe-marque" aria-hidden="true">${COCHE}${LOUPE}</i></span>
    </span></button>`).join('')}</div>
    ${multi ? '' : `<div class="attr-taupe-bas"><span class="attr-taupe-compte" aria-hidden="true"><b>${esc(stampTxt)}</b><span class="attr-taupe-slots"></span></span>
      ${!keyed ? '<button class="attr-taupe-go" type="button">Vérifier</button>' : door ? `<span class="attr-taupe-porte" aria-hidden="true">${PORTE}<span>${esc(door)}</span></span>` : ''}</div>`}`;
  const moles = [...S.scene.querySelectorAll('.attr-taupe-trou')];
  const mole = id => moles.find(b => b.dataset.id === String(id));
  const part = (id, c) => { const b = mole(id); return b && b.querySelector(c); };
  const slots = S.scene.querySelector('.attr-taupe-slots'), porte = S.scene.querySelector('.attr-taupe-porte'), go = S.scene.querySelector('.attr-taupe-go');
  const label = (b, r) => {
    const st = b.classList.contains('is-hit') ? stampTxt : b.classList.contains('is-cap') ? otherTxt : '';
    b.setAttribute('aria-label', `${fr(r.t)}${st ? ' : ' + st : ''}`);
    if (multi && !keyed) b.setAttribute('aria-pressed', b.classList.contains('is-hit'));
  };
  /* 2. Toucher une taupe : coup de maillet (sans solution, un second toucher la fait ressortir) */
  moles.forEach(b => b.addEventListener('click', () => {
    const id = b.dataset.id;
    if (multi) return S.choose(id, !S.values().includes(id), { via: 'tap', el: b });
    if (!keyed && S.values()[id] !== undefined) return S.take(id);
    return S.choose(id, HIT, { via: 'tap', el: b });
  }));
  if (go) go.addEventListener('click', () => S.submit());
  /* 3. État affiché : toujours recalculé depuis le socle (classes sur la taupe, jamais sur sa position) */
  const dodged = new Set();
  const sync = () => {
    const vals = S.values();
    moles.forEach(b => {
      const id = b.dataset.id, r = S.row(id), hit = isHit(id), restOn = !multi && vals[id] !== undefined && !hit;
      b.classList.toggle('is-hit', hit);
      b.classList.toggle('is-cap', !hit && (dodged.has(id) || restOn));
      b.disabled = S.locked || (keyed && (hit || dodged.has(id) || restOn)) || (!multi && S.ended && keyed);
      label(b, r);
    });
    const k = moles.filter(b => b.classList.contains('is-hit')).length, w = wanted();
    if (slots) slots.innerHTML = w != null ? Array.from({ length: w }, (_, i) => `<i class="${i < k ? 'on' : ''}"></i>`).join('') + `<em>${k}/${w}</em>` : `<em>${k}</em>`;
    if (go) go.disabled = S.locked;
  };
  S.on('change', sync); sync();
  /* Sans option par défaut dans le socle : quand toutes les bonnes taupes sont tapées, les autres prennent `rest` d'elles-mêmes */
  let filling = false;
  if (!multi && keyed && S.rest == null && rest != null) S.on('change', async () => {
    if (filling || S.locked) return;
    const k = S.key(), left = S.pending();
    if (!left.length || !left.every(id => k[id] === rest)) return;
    filling = true;
    for (const id of left) { await S.sleep(0); if (S.locked) break; await S.choose(id, rest, { via: 'auto' }); }
    filling = false;
  });
  /* Balancement doux des taupes (boucle arrêtée quand l'attraction n'est pas à l'écran ; aucun en mouvement réduit) */
  const sway = new Map();
  const swayOn = on => moles.forEach((b, i) => {
    const el = b.querySelector('.attr-taupe-bete'), a = sway.get(b);
    const want = on && !S.locked && !b.classList.contains('is-hit') && !b.classList.contains('is-gone');
    if (want && !a && !S.quick()) { const an = el.animate([{ transform: 'rotate(-2.2deg)' }, { transform: 'rotate(2.2deg)' }], { duration: 1500 + (i % 3) * 260, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out', delay: -i * 330 }); sway.set(b, an); }
    else if (!want && a) { a.cancel(); sway.delete(b); }
  });
  let seen = false;
  if (window.IntersectionObserver) new IntersectionObserver(es => { seen = es.some(e => e.isIntersecting); swayOn(seen); }).observe(S.root);
  const stopSway = id => { const b = mole(id), a = b && sway.get(b); if (a) { a.cancel(); sway.delete(b); } };

  return {
    target: (id, v) => { if (id == null) return null; if (!multi && String(v) !== HIT) return null; return mole(id) || null; },
    /* Bonne taupe : bonk ! elle rentre dans son trou, le tampon tombe sur la pancarte */
    good(id, v) {
      if (!multi && String(v) !== HIT) return;
      stopSway(id);
      return Promise.all([
        S.anim(part(id, '.attr-taupe-bete'), [{ transform: 'none', opacity: 1 }, { transform: 'translateY(14%) scaleY(.82)', opacity: 1, offset: .3 }, { transform: 'translateY(70%) scaleY(.9)', opacity: 0 }], 300),
        S.anim(part(id, '.attr-taupe-pattes'), [{ opacity: 1 }, { opacity: 0 }], 160),
        S.anim(part(id, '.attr-taupe-tampon'), [{ opacity: 0, transform: 'scale(1.9) rotate(-14deg)' }, { opacity: 1, transform: 'scale(.94) rotate(-6deg)', offset: .7 }, { opacity: 1, transform: 'rotate(-6deg)' }], { duration: 320, delay: 110 })
      ]);
    },
    /* Mauvaise taupe : elle esquive de côté et met sa casquette ; elle reste en place (et ne compte plus, avec la solution) */
    bad(id) {
      if (keyed) dodged.add(id);
      const b = mole(id); stopSway(id);
      b.classList.add('is-no'); setTimeout(() => b.classList.remove('is-no'), S.calm() ? 900 : 600);
      if (keyed) sync(); else { b.classList.add('is-cap'); setTimeout(() => { if (!dodged.has(id)) sync(); }, 900); }
      const side = (moles.indexOf(b) % cols) ? -1 : 1;
      return Promise.all([
        S.anim(part(id, '.attr-taupe-bete'), [{ transform: 'none' }, { transform: `translateX(${side * 18}%) rotate(${side * 8}deg)`, offset: .35 }, { transform: `translateX(${side * 10}%) rotate(${side * 4}deg)`, offset: .7 }, { transform: 'none' }], 380),
        S.anim(part(id, '.tp-cap'), [{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }], { duration: 260, delay: 120 }),
        S.anim(part(id, '.attr-taupe-q'), [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1.15)', offset: .7 }, { opacity: 1, transform: 'none' }], { duration: 300, delay: 80 })
      ]);
    },
    placed: () => sync(),
    unplaced(id) { sync(); S.anim(part(id, '.attr-taupe-bete'), [{ transform: 'translateY(60%)', opacity: 0 }, { transform: 'none', opacity: 1 }], 260); if (seen) swayOn(true); },
    mark(bad) { moles.forEach(b => b.classList.toggle('is-bad', bad.includes(b.dataset.id))); },
    reset() { dodged.clear(); moles.forEach(b => b.classList.remove('is-gone', 'is-bad')); if (porte) porte.classList.remove('is-shut'); sync(); swayOn(seen); },
    lock() { swayOn(false); sync(); },
    /* Victoire : les taupes à casquette filent vers la porte, qui se referme ; les trous tamponnés s'allument (1,5 s) */
    async win() {
      swayOn(false); sync();
      const gone = moles.filter(b => b.classList.contains('is-cap'));
      const hits = moles.filter(b => b.classList.contains('is-hit'));
      hits.forEach((b, i) => setTimeout(() => S.sparks(b.querySelector('.attr-taupe-pancarte'), 9), 120 + i * 140));
      if (porte && gone.length) {
        S.announce(`Les autres partent : ${door}.`);
        const P = porte.getBoundingClientRect(), k = J.scaleOf(S.root) || 1;
        await Promise.all(gone.map((b, i) => {
          const el = b.querySelector('.attr-taupe-bete'), r = el.getBoundingClientRect();
          const dx = (P.left + P.width * .3 - r.left - r.width / 2) / k, dy = (P.top + P.height / 2 - r.top - r.height / 2) / k;
          return S.anim(el, [{ transform: 'none', opacity: 1 }, { transform: `translate(${dx * .3}px, ${dy * .3 - 10}px) rotate(-6deg)`, opacity: 1, offset: .35 }, { transform: `translate(${dx}px, ${dy}px) scale(.35)`, opacity: 0 }], { duration: 720, delay: i * 140, easing: 'cubic-bezier(.45,0,.6,1)' });
        }));
        gone.forEach(b => b.classList.add('is-gone'));
        porte.classList.add('is-shut');
        await S.sleep(450);
      } else await S.sleep(900);
    },
    demo(D) {
      const b = moles.find(m => !m.disabled); if (!b) return;
      const t = b.querySelector('.attr-taupe-bete');
      D.anims.push(t.animate([{ transform: 'none' }, { transform: 'translateY(10%) scaleY(.9)', offset: .25 }, { transform: 'none', offset: .5 }, { transform: 'translateY(10%) scaleY(.9)', offset: .75 }, { transform: 'none' }], { duration: 1300 }));
    }
  };
}, { name: 'Tape-taupe', families: ['tri', 'multi'], seq: false, card: false, todo: 'Tape seulement les bonnes réponses.', help: 'Touche une taupe pour la taper.' });
})();
