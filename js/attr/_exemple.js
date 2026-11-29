/* Exemple d'attraction (famille Tri) : « Comptoir à boissons ». Il n'est PAS chargé par index.html : seul test/attr/_exemple.mjs l'injecte.
   À copier pour démarrer js/attr/<kind>.js (remplacer « exemple » par le kind, garder la structure). Mode d'emploi : js/attr/README.md. */
(() => {
const { esc, fr } = window.PBQ;
window.J.register('exemple', S => {
  /* 1. Décor : une cible par option, dessinée dans la scène. Chaque cible est un <button data-v="valeur"> d'au moins 44 pt.
        La position vient de la grille (jamais d'une classe d'état) ; l'état se pose sur l'enfant .attr-exemple-verre. */
  S.scene.innerHTML = `<div class="attr-exemple-comptoir" style="--n:${S.options.length}">${S.options.map(o =>
    `<button class="attr-exemple-cible" type="button" data-v="${esc(o.v)}" aria-label="${esc(fr(o.t))}"><span class="attr-exemple-verre"><i aria-hidden="true"></i></span><span class="attr-lab">${esc(fr(o.t))}</span></button>`).join('')}</div>`;
  /* 2. Toucher une cible = S.choose(carte en cours, valeur). C'est le seul chemin pour jouer : le socle juge, explique, compte, annonce.
        Le glisser de la carte vers une cible [data-v] est déjà branché par le socle (carte par défaut). */
  S.scene.querySelectorAll('[data-v]').forEach(b => b.addEventListener('click', () => S.choose(S.current(), b.dataset.v, { via: 'tap', el: b })));
  const verre = v => S.target(null, v).querySelector('.attr-exemple-verre');
  /* 3. Ce qui est propre à l'attraction : de courtes animations (S.anim : une seule mécanique, coupée en mouvement réduit) */
  return {
    good: (id, v) => S.anim(verre(v), [{ transform: 'none' }, { transform: 'translateY(-6px) scale(1.06)' }, { transform: 'none' }], 320),
    bad: (id, v) => S.anim(verre(v), [{ transform: 'none' }, { transform: 'rotate(-7deg)' }, { transform: 'rotate(6deg)' }, { transform: 'none' }], 360),
    /* L'état final est porté par une classe (jamais par une animation « forwards ») */
    placed: (id, v) => { const b = S.target(null, v); b.dataset.n = (+b.dataset.n || 0) + 1; b.classList.add('is-full'); },
    reset: () => S.scene.querySelectorAll('[data-v]').forEach(b => { b.classList.remove('is-full'); delete b.dataset.n; }),
    win: () => { S.scene.querySelectorAll('.attr-exemple-verre').forEach((g, i) => setTimeout(() => S.sparks(g, 8), i * 120)); return S.sleep(700); }
  };
}, { name: 'Comptoir', icon: window.J.icon('tir'), families: ['tri'], todo: 'Sers la bonne boisson à chaque client.', help: 'Touche un verre, ou glisse la carte dessus.' });
})();
