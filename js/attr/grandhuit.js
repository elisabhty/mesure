/* Grand Huit final (mission 210) : chaque wagon porte une phrase ; on le balaye vers « Je ne peux pas l’affirmer » (gauche)
   ou « Je peux l’affirmer » (droite). Chaque bonne voie hisse le train d’un cran sur la remontée ; au dernier, le grand plongeon.
   Famille Tri à deux options (la première à gauche). Carte par défaut du socle (glissable, balayage gauche / droite). Voir js/attr/README.md. */
(() => {
const { esc, fr } = window.PBQ, J = window.J;
/* Géométrie de la scène (unités du viewBox 360 × 200) : remontée A → B, sommet, chute, sortie */
const A = [30, 182], B = [190, 64];
const TRACK = 'M30 182 L190 64 Q214 46 240 60 C268 78 282 150 294 176 Q300 186 314 186 L430 186';
const LIFT = Math.hypot(B[0] - A[0], B[1] - A[1]), SLOPE = Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / Math.PI;
const T0 = .15, T1 = .86;                       // le train (54 unités) reste entier sur la remontée
const at = t => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t];
const pose = (p, a) => `translate(${p[0].toFixed(1)}px, ${p[1].toFixed(1)}px) rotate(${a.toFixed(1)}deg)`;
const PARK = [334, 186];                          // fin de course, après le plongeon
const ARROW = d => `<svg class="attr-grandhuit-fl" viewBox="0 0 16 16" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/* Le train : trois voitures, des passagers (bras baissés, puis levés au plongeon) */
const car = x => `<g transform="translate(${x} 0)"><rect x="-8" y="-14" width="16" height="10" rx="3.2" class="gh-car"/><rect x="-8" y="-14" width="16" height="2.6" rx="1.3" class="gh-rim"/>
  <circle cx="0" cy="-17.6" r="2.7" class="gh-head"/><path d="M-2.6 -17 L-5.4 -23.4 M2.6 -17 L5.4 -23.4" class="gh-arms"/>
  <circle cx="-4.6" cy="-2.6" r="2.3" class="gh-wheel"/><circle cx="4.6" cy="-2.6" r="2.3" class="gh-wheel"/></g>`;
const TRAIN = `<g class="attr-grandhuit-train"><g transform="translate(0 -2)">${car(-19)}${car(0)}${car(19)}<path d="M-11 -8h3M8 -8h3" class="gh-hitch"/></g></g>`;
/* Le public, au pied du manège */
const FOLK = [[112, 0], [131, 1], [150, 2], [169, 0], [188, 1], [207, 2]];
const person = ([x, c]) => `<g transform="translate(${x} 200)" class="gh-p gh-p${c}"><path d="M-7 0c0-7 3-10.5 7-10.5S7 -7 7 0z"/><circle cx="0" cy="-14.5" r="4.4"/>
  <path class="gh-up" d="M-5 -8.5L-9 -20M5 -8.5L9 -20"/></g>`;

J.register('grandhuit', S => {
  const opts = S.options, two = opts.length === 2, N = S.rows.length || 1;
  const tOf = k => T0 + (T1 - T0) * Math.max(0, Math.min(N, k)) / N;
  const bulbs = Array.from({ length: N }, (_, i) => { const p = at(tOf(i + 1)), s = Math.sin(SLOPE * Math.PI / 180), c = Math.cos(SLOPE * Math.PI / 180); return [p[0] - s * 9, p[1] + c * 9]; });
  /* 1. Décor (aria-hidden) : ciel, structure, rail, ampoules de la chaîne, signal, public, train */
  const legs = [62, 94, 126, 158, 190, 222, 246].map(x => { const y = x <= 190 ? A[1] + (x - A[0]) * (B[1] - A[1]) / (B[0] - A[0]) : x <= 240 ? 56 : 70; return `<path d="M${x} ${y + 3}V188"/>`; }).join('');
  /* Fond du parc (silhouettes lointaines, coupées au besoin) puis le manège, toujours entier */
  const spokes = Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return `M${(70 + 58 * Math.cos(a)).toFixed(1)} ${(178 + 58 * Math.sin(a)).toFixed(1)}L${(70 - 58 * Math.cos(a)).toFixed(1)} ${(178 - 58 * Math.sin(a)).toFixed(1)}`; }).join('');
  S.scene.innerHTML = `<div class="attr-grandhuit-ciel" aria-hidden="true">
   <svg class="attr-grandhuit-fond" viewBox="0 0 360 300" preserveAspectRatio="xMidYMax slice" focusable="false">
    <circle cx="300" cy="58" r="17" class="gh-sun"/>
    <g class="gh-cloud"><ellipse cx="86" cy="52" rx="28" ry="9.5"/><ellipse cx="110" cy="45" rx="19" ry="8.5"/><ellipse cx="236" cy="96" rx="23" ry="7.5"/><ellipse cx="252" cy="90" rx="13" ry="6"/></g>
    <g class="gh-far"><circle cx="70" cy="178" r="58"/><path d="${spokes}"/><path d="M52 300L70 178L88 300"/>
     <path d="M200 300V214a34 34 0 1 1 68 0V300M168 300c10-46 22-70 32-86M300 300c-10-46-22-70-32-86"/>
</g>
   </svg>
   <svg class="attr-grandhuit-svg" viewBox="0 0 360 200" preserveAspectRatio="xMidYMax meet" focusable="false">
    <g class="gh-legs">${legs}<path d="M62 158L94 188M94 135L126 188M126 111L158 188M158 88L190 188M62 188L94 135M94 188L126 111M126 188L158 88"/></g>
    <path d="M0 188H360" class="gh-ground"/>
    <path d="${TRACK}" class="gh-ties"/><path d="${TRACK}" class="gh-rail-b"/><path d="${TRACK}" class="gh-rail"/>
    <path d="M214 46V22" class="gh-pole"/><path d="M214 22l14 4.5-14 4.5z" class="gh-flag"/>
    ${bulbs.map((p, i) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.4" class="gh-bulb" data-b="${i}"/>`).join('')}
    <g class="gh-signal"><path d="M14 188V150"/><rect x="8" y="132" width="12" height="20" rx="4"/><circle cx="14" cy="142" r="4" class="gh-lamp"/></g>
    <g class="gh-folk">${FOLK.map(person).join('')}</g>
    ${TRAIN}
  </svg></div>`;
  const svg = S.scene.querySelector('.attr-grandhuit-svg'), train = svg.querySelector('.attr-grandhuit-train'), sky = S.scene.firstElementChild;
  const path = svg.querySelector('.gh-rail'), lamp = svg.querySelector('.gh-signal');
  let lvl = 0;
  const place = k => { train.style.transform = pose(at(tOf(k)), SLOPE); };
  const light = () => svg.querySelectorAll('.gh-bulb').forEach((b, i) => b.classList.toggle('on', i < lvl));
  const park = () => { train.style.transform = pose(PARK, 0); sky.classList.add('is-done'); svg.querySelectorAll('.gh-bulb').forEach(b => b.classList.add('on')); };
  place(0);

  /* 2. Les deux voies (gauche, droite) : un <button data-v> par option, branché sur S.choose */
  let voies = [];
  if (two) {
    S.opts.innerHTML = opts.map((o, i) => `<button class="attr-grandhuit-voie" type="button" data-v="${esc(o.v)}" data-side="${i ? 'd' : 'g'}" aria-label="${esc(fr(o.t))}">
      <span class="attr-grandhuit-boite">${i ? '' : ARROW('M10 3.5L5.5 8l4.5 4.5')}<span class="attr-lab">${esc(J.glue(fr(o.t)))}</span>${i ? ARROW('M6 3.5L10.5 8 6 12.5') : ''}<i class="attr-grandhuit-n" aria-hidden="true" hidden></i></span></button>`).join('');
    voies = [...S.opts.querySelectorAll('button[data-v]')];
    voies.forEach(b => b.addEventListener('click', () => { const id = S.current(); if (id) S.choose(id, b.dataset.v, { via: 'tap', el: b }); }));
    const sync = () => voies.forEach(b => {
      const n = Object.values(S.values()).filter(v => v === b.dataset.v).length, i = b.querySelector('.attr-grandhuit-n');
      i.textContent = n; i.hidden = !n; b.disabled = S.locked || !S.current();
    });
    S.on('change', sync); S.on('card', sync); sync();
  } else S.buttons(S.opts);
  const box = v => { const t = S.target(null, v); return t ? (t.querySelector('.attr-grandhuit-boite, .attr-box') || t) : null; };

  /* 3. Rendus propres au Grand Huit */
  return {
    /* Bonne voie : le wagon file vers elle, la chaîne hisse le train d’un cran (clac-clac) */
    good(id, v, info) {
      const from = at(tOf(lvl)); lvl++;
      const to = at(tOf(lvl)), mid = [from[0] + (to[0] - from[0]) * .55, from[1] + (to[1] - from[1]) * .55];
      place(lvl); light();
      const a = [S.anim(train, [{ transform: pose(from, SLOPE) }, { transform: pose(mid, SLOPE), offset: .45 }, { transform: pose(mid, SLOPE), offset: .6 }, { transform: pose(to, SLOPE) }], { duration: 420, easing: 'linear' })];
      const t = S.target(id, v), b = box(v);
      if (b) a.push(S.anim(b, [{ transform: 'none' }, { transform: 'scale(1.05)' }, { transform: 'none' }], 280));
      if (info.via !== 'drag' && t && !S.card.hidden) {
        const c = S.card.getBoundingClientRect(), r = t.getBoundingClientRect(), k = J.scaleOf(S.root) || 1;
        a.push(S.anim(S.card, [{ transform: 'none', opacity: 1 }, { transform: `translate(${(r.left + r.width / 2 - c.left - c.width / 2) / k}px, ${(r.top + r.height / 2 - c.top - c.height / 2) / k}px) scale(.3)`, opacity: 0 }], { duration: 300, fill: 'forwards' }));
      }
      return Promise.all(a);
    },
    /* Mauvaise voie : le signal passe au rouge, le train recule sur la chaîne puis se rattrape ; la carte reste */
    bad(id, v, info) {
      const t = S.target(id, v), here = at(tOf(lvl)), back = at(tOf(lvl - .45));
      lamp.classList.add('is-stop'); setTimeout(() => lamp.classList.remove('is-stop'), S.calm() ? 1200 : 900);
      if (t) { t.classList.add('is-no'); setTimeout(() => t.classList.remove('is-no'), S.calm() ? 900 : 600); }
      const a = [S.anim(train, [{ transform: pose(here, SLOPE) }, { transform: pose(back, SLOPE), offset: .4 }, { transform: pose(here, SLOPE) }], { duration: 380, easing: 'cubic-bezier(.3,1.25,.5,1)' })];
      if (info.via !== 'drag' && !S.card.hidden) {
        S.card.classList.add('is-no'); setTimeout(() => S.card.classList.remove('is-no'), 600);
        a.push(S.anim(S.card, [{ transform: 'none' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(-3px)' }, { transform: 'none' }], 320));
      }
      return Promise.all(a);
    },
    placed() { lvl = Object.keys(S.values()).length; place(lvl); light(); },
    reset() { lvl = 0; sky.classList.remove('is-done'); place(0); light(); },
    lock() { if (Object.keys(S.values()).length >= N) park(); },
    /* Victoire : le train passe le sommet, marque un temps, plonge ; le public lève les bras (1,8 s au plus) */
    win() {
      const L = path.getTotalLength(), s0 = tOf(N) * LIFT, s1 = L - (430 - PARK[0]), n = 18, fr0 = [];
      for (let i = 0; i <= n; i++) {
        const s = s0 + (s1 - s0) * i / n, p = path.getPointAtLength(s), q = path.getPointAtLength(Math.min(L, s + 4)), r0 = path.getPointAtLength(Math.max(0, s - 4));
        fr0.push({ transform: pose([p.x, p.y], Math.atan2(q.y - r0.y, q.x - r0.x) * 180 / Math.PI), offset: .22 + .78 * i / n });
      }
      fr0[n] = { transform: pose(PARK, 0), offset: 1 };
      const frames = [{ transform: pose(at(tOf(N)), SLOPE), offset: 0 }, { transform: pose(at(tOf(N)), SLOPE), offset: .2 }, ...fr0];
      park();
      S.announce('Le train plonge : tous les wagons sont sur la bonne voie.');
      setTimeout(() => S.sparks(train, 16, 1.2), S.calm() ? 0 : 900);
      return Promise.all([S.anim(train, frames, { duration: 1500, easing: 'cubic-bezier(.55,0,.75,.9)' }), S.sleep(S.calm() ? 700 : 1500)]);
    },
    /* Démonstration du geste (une fois) : la carte part vers la droite puis revient */
    demo(D) {
      if (S.card.hidden || !voies[1]) return;
      const c = S.card.getBoundingClientRect(), r = voies[1].getBoundingClientRect(), k = J.scaleOf(S.root) || 1, dx = ((r.left + r.width / 2) - (c.left + c.width / 2)) / k * .4;
      voies[1].classList.add('is-over'); const t1 = setTimeout(() => voies[1].classList.remove('is-over'), 1100);
      D.anims.push(S.card.animate([{ transform: 'none' }, { transform: `translateX(${dx.toFixed(1)}px) rotate(4deg)`, offset: .4 }, { transform: `translateX(${dx.toFixed(1)}px) rotate(4deg)`, offset: .62 }, { transform: 'none' }], { duration: 1300, easing: 'cubic-bezier(.45,0,.25,1)' }));
      D.end = () => { clearTimeout(t1); voies[1].classList.remove('is-over'); };
    }
  };
}, { name: 'Grand Huit', families: ['tri'], fling: 'sides', todo: 'Envoie chaque wagon sur la bonne voie.', help: 'Balaye le wagon vers une voie, ou touche-la.', doneText: 'Tous les wagons sont passés.' });
})();
