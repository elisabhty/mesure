# Attractions de Wonderland — mode d'emploi du socle

Une attraction = **trois fichiers, et rien d'autre** : `js/attr/<kind>.js`, `css/attr/<kind>.css`, `test/attr/<kind>.mjs`.
Les balises `<script>` et `<link>` sont déjà dans `index.html` ; ne touche ni `index.html`, ni `core.js`, ni `jeux.js`, ni `app.css`, ni `_socle.*`.
Kinds prévus : `riviere` 101, `triage` 102, `orgue` 103, `medailles` 104, `roue` 105, `canards` 106, `tir` 107, `portillons` 108, `photo` 109, `marteau` 110, `taupe` 201, `chamboule` 202, `fantome` 203, `glaces` 204, `portes` 205, `autos` 206, `anneaux` 207, `chute` 208, `tunnel` 209, `grandhuit` 210, `pinces`, `montgolfiere`, `wagons` (exercices).
Le nom affiché et l'icône par défaut sont déjà au catalogue (`J.name(kind)`, `J.icon(kind)`) ; tu peux les remplacer dans `meta`.

## 1. Le contrat en une phrase

**Ta factory dessine la scène et branche chaque geste sur `S.choose(id, valeur)` ; le socle fait tout le reste** (jugement immédiat avec l'explication de la mission, événements `pick` / `check`, progression, combo, vibration, annonces VoiceOver, fin de partie, registre du parc, crochet de test), et renvoie aux missions le même objet `B` que les anciens moteurs.

```js
J.register('anneaux', S => { /* dessiner, brancher */ return { /* rendus facultatifs */ }; },
  { families: ['tri'], todo: 'Lance l’anneau sur la bonne bouteille.', help: 'Touche une bouteille, ou lance l’anneau.' });
```

Tant que `J.register('<kind>', …)` n'est pas appelé, `J.make('<kind>', spec)` **joue l'ancien moteur** (montagnes russes, roue, petit train ; pour `x.multi`, les taupes ou les wagons actuels) : les missions peuvent porter `attr: '<kind>'` avant que l'attraction existe.

## 2. Familles et données reçues (`S.spec`, normalisées dans `S.rows`, `S.options`, `S.items`)

| Famille | La mission fournit | Jugé comment | Événements | Objet `B` |
|---|---|---|---|---|
| **tri** (une carte → une option) | `title, intro, options: [[v, libellé]], rows: [{id, t, sub}], key: {id: v}` ou `() => {…}`, `why: {id: msg}`, `ev` (`jeu`, `match`, `k2`, `arc`), `scene?`, `rappel?`, `help?`, `btn?` | `key[id] === v` ; sinon essai à blanc : `PBQ.probe(ev + '.check', { values: {...key, [id]: v} })` → Pixel explique (s'il renvoie `true`, variante tolérée) | `${ev}.pick {row, value}` à chaque choix accepté (`value: null` quand on reprend une carte), `${ev}.check {values}` à la fin | `{ el, body, vals, mark(bad, ok), lock(), reset() }` |
| **ordre** (poser des étapes) | `title, intro, items: [[id, libellé]], start: [ids], key: [ids], why: [msg par position]` | `key[placées] === id` ; sinon `probe('order.check', { order: … })` | `order.change {order}`, `order.check {order}` | `{ el, body, order, flag(bad), lock() }` |
| **multi** (taper / lâcher toutes les bonnes) | via `x.multi(q, options, check, btn, { attr, key, why })` : `rows: [{id, t}]`, `key: [ids à retenir]` | `key.includes(id) === v` ; sinon `check(sélection simulée)` explique | `check(sel)` de la mission à la fin | `{ el, body, sel, mark(bad), lock(), reset() }` |

- Sans `key` (mode « test » de 110 et 210, planches sans solution) : rien n'est jugé avant la fin ; le socle affiche **Vérifier** (et **Revoir mes choix** pour reprendre une carte d'un toucher) quand tout est posé ; en multi, **Valider** est toujours là.
- `scene` est **toujours facultatif** (`S.decor`, `{}` sans lui) : sans décor, ton attraction doit rester jouable avec les cartes texte. `scene.choices = { id: [v, v, v] }` limite les options d'une carte (105, 206, 208) : `S.choices(id)` les donne, `S.choose` refuse les autres.
- `rappel: ['…', ['Terme', 'définition'], …]` affiche la pastille **Rappel** (3 ou 4 définitions de la leçon ; ne compte pas comme indice).

## 3. Ce que reçoit ta factory : `S`

| | |
|---|---|
| `S.root`, `S.scene`, `S.card`, `S.opts`, `S.help` | racine (porte `root.__attr`), **zone de jeu** (`flex:1`, conteneur `scene`), carte en cours par défaut, rangée d'options par défaut, aide |
| `S.kind, S.family, S.keyed, S.seq, S.ev, S.spec, S.decor, S.name` | contexte |
| `S.rows, S.options, S.items` | données normalisées : `{id, t, sub…}`, `{v, t, i}`, `{id, t}` (identifiants et valeurs en chaînes) |
| `S.current()`, `S.pending()`, `S.values()`, `S.key()` | carte en cours (tri à la file), restantes dans l'ordre, réponses posées, solution (lue au moment de juger) |
| `S.row(id)`, `S.item(id)`, `S.label(v)`, `S.choices(id)` | accès aux données |
| **`S.choose(id, v, info)`** | **le seul chemin pour jouer** (toucher, glisser, clavier, test). Tri : `v` = valeur ; ordre : `v` ignoré ; multi : `v` = `true` (retenir / taper) ou `false` (lâcher). Renvoie une promesse : `'ok' \| 'no' \| 'busy' \| 'ignored' \| 'locked'` |
| `S.take(id)`, `S.submit()` | reprendre une carte (sans solution), valider |
| `S.buttons(box?)` | une cible `<button>` par option (tri), par étape (ordre) ou par réponse (multi), branchée sur `S.choose` ; posée d'office dans `S.opts` si ta scène n'a aucune cible |
| `S.drag(el, { id?, targets?, value?, fling })` | rend `el` glissable vers les cibles `[data-v]` (ou `[data-drop]`) : `touch-action:none`, boîtes figées au début du geste, dépôt au lâcher lent sur la cible, geste vif visé par l'angle (`fling: 'angle'`, défaut), balayage gauche / droite (`'sides'`, 210) ou ignoré (`'none'`). **La carte par défaut est déjà glissable.** |
| `S.target(id, v)` | l'élément à toucher pour cette réponse (sert aux effets et aux tests) |
| `S.anim(el, keyframes, ms)` | **la** façon d'animer (Web Animations) ; en mouvement réduit, les déplacements sont retirés et la durée plafonnée à 150 ms ; en test, rien |
| `S.sparks(el)`, `S.shake(el)`, `S.buzz(k)`, `S.announce(txt)`, `S.sleep(ms)`, `S.calm()`, `S.fast()`, `S.fit(els)` | effets communs, annonces VoiceOver, libellés resserrés (aucun mot coupé) |
| `S.on('card' \| 'change', fn)`, `S.demo(play)` | écouter l'état ; démonstration du geste (une fois par appareil) |

`meta` (3e argument de `J.register`) : `name`, `icon`, `families`, `todo` (consigne du rejeu), `help`, `doneText`, `seq: false` (toutes les cartes jouables en même temps), `rest: 'v'` (avec `seq: false` : les cartes non touchées prennent cette valeur, ex. tape-taupe), `multiStart: true` (multi : tout est retenu au départ, ex. montgolfière), `card: false` (pas de carte par défaut), `buttons: false`, `fling`.

## 4. Ce que renvoie ta factory : la vue `V` (tout est facultatif)

| | Quand | Règle |
|---|---|---|
| `good(id, v, info)` | bon choix, avant que l'état change | animation locale **≤ 450 ms** (promesse) |
| `bad(id, v, info)` | mauvais choix ; la bulle de Pixel est **déjà** partie | **≤ 400 ms** ; montre la conséquence (l'aperçu reste cassé…), puis tout revient |
| `placed(id, v)` / `unplaced(id, v)` | l'état a changé | pose l'état **final** par une classe (jamais par une animation `forwards`) |
| `show(id, k, n)` | nouvelle carte en cours | si tu dessines ta propre carte (la carte par défaut disparaît) |
| `win()` | tout est juste | **≤ 1,8 s**, interrompue par un toucher ; jamais d'écran vert |
| `mark(bad, ok)`, `flag(bad)`, `lock()`, `reset()`, `layout()`, `target(id, v)`, `demo(D)` | marquage sans solution, fin, recommencer, changement de largeur, cible d'une réponse, démo | |

## 5. Exemple minimal complet

La plus petite attraction qui marche (carte glissable + une rangée de boutons, jugement, combo, fin, tout compris) :

```js
window.J.register('pinces', () => ({}), { families: ['tri'] });
```

Un vrai décor (copie de `js/attr/_exemple.js`, testé par `test/attr/_exemple.mjs`) :

```js
(() => {
const { esc, fr } = window.PBQ;
window.J.register('exemple', S => {
  /* 1. Décor : une cible par option, <button data-v> ≥ 44 pt ; position par la grille, état sur l'enfant */
  S.scene.innerHTML = `<div class="attr-exemple-comptoir" style="--n:${S.options.length}">${S.options.map(o =>
    `<button class="attr-exemple-cible" type="button" data-v="${esc(o.v)}" aria-label="${esc(fr(o.t))}"><span class="attr-exemple-verre"><i aria-hidden="true"></i></span><span class="attr-lab">${esc(fr(o.t))}</span></button>`).join('')}</div>`;
  /* 2. Toucher = S.choose(carte en cours, valeur) ; le glisser de la carte vers [data-v] est déjà branché */
  S.scene.querySelectorAll('[data-v]').forEach(b => b.addEventListener('click', () => S.choose(S.current(), b.dataset.v, { via: 'tap', el: b })));
  const verre = v => S.target(null, v).querySelector('.attr-exemple-verre');
  /* 3. Ce qui est propre à l'attraction */
  return {
    good: (id, v) => S.anim(verre(v), [{ transform: 'none' }, { transform: 'translateY(-6px) scale(1.06)' }, { transform: 'none' }], 320),
    bad: (id, v) => S.anim(verre(v), [{ transform: 'none' }, { transform: 'rotate(-7deg)' }, { transform: 'rotate(6deg)' }, { transform: 'none' }], 360),
    placed: (id, v) => { S.target(null, v).classList.add('is-full'); },
    reset: () => S.scene.querySelectorAll('[data-v]').forEach(b => b.classList.remove('is-full')),
    win: () => { S.scene.querySelectorAll('.attr-exemple-verre').forEach((g, i) => setTimeout(() => S.sparks(g, 8), i * 120)); return S.sleep(700); }
  };
}, { name: 'Comptoir', icon: window.J.icon('tir'), families: ['tri'], todo: 'Sers la bonne boisson à chaque client.', help: 'Touche un verre, ou glisse la carte dessus.' });
})();
```

CSS : tout préfixé `.attr-<kind>-…` (voir `css/attr/_exemple.css`). Classes d'état posées par le socle sur tes cibles : `is-over` (survolée pendant un glisser), `is-no` (erreur, 0,6 s) ; sur la racine : `fete`, `is-end`, `j-locked`.

## 6. Règles du testeur (obligatoires, vérifiées par les tests)

1. **Position ≠ état** : un élément placé par `transform` (ou une grille) ne reçoit jamais de classe d'état qui touche à sa géométrie ; survol, réussite, erreur se stylent sur un **enfant** (`.attr-<kind>-boite`). Aucune règle générique ne porte de `transform`.
2. **`touch-action:none` sur tout ce qui se glisse** (`S.drag` le pose) ; jamais `pan-y`. Zéro `pointercancel`. Rien de glissable à moins de 20 pt des bords de l'écran.
3. **Dépôt** au doigt relâché lentement sur la cible ; geste vif = visé par l'angle (`S.drag`), jamais la cible traversée en route.
4. **Le toucher suffit toujours** : chaque cible est un `<button>` d'au moins **44×44 pt**, avec un nom accessible ; partie complète possible au clavier (Tab, Entrée ; flèches gauche / droite sur la carte s'il y a deux options).
5. **Budget d'écran, sans défilement** : la racine mesure **590 pt en 393×852, 420 pt en 375×667**, bulle de Pixel de 3 lignes comprise, et ne change pas quand Pixel parle. Carte en cours et cibles toujours visibles, aucun chevauchement, aucun mot coupé, aucun texte tronqué : on réduit le **décor**, jamais le texte. Version compacte par requêtes de conteneur, jamais par JavaScript : `@container attr (max-height: 470px)` (iPhone SE) et `@container scene (max-height: …)` pour ton décor.
6. **Un seul moteur d'animation** (`S.anim`, ou transitions CSS sur `opacity` / couleurs), `transform` et `opacity` seulement ; au plus 60 éléments animés ; boucles arrêtées hors écran.
7. **Mouvement réduit** : aucun déplacement (le socle coupe les animations CSS de `.attr-root` et filtre `S.anim`) ; changements d'état par fondu ≤ 150 ms et contour. Un état final ne dépend jamais d'une animation.
8. **VoiceOver** : décors en `aria-hidden="true"` ; aucune information portée par la seule couleur (icône ou texte en plus) ; le socle annonce chaque carte (« Carte 2 sur 4 : … ») et chaque choix.
9. **Safari 16** au minimum, sans repli : pas de regex à lookbehind, pas de `:has()` indispensable au jeu ; un conteneur `size` doit avoir une hauteur imposée.
10. Pas de branchement sur une mission sans test au doigt vert en 393×852 **et** 375×667, normal **et** mouvement réduit.

## 7. Textes (règle commune, reunion-formulation-m1 §1)

Nom affiché ≤ 20 caractères, sans article · titre = une question ≤ 40 · consigne ≤ 60, impératif tutoyé, **un verbe par attraction** (vise, lance, tape, tire, glisse, frappe, attrape, lâche, pose, installe, règle, envoie, ouvre…) · aide ≤ 55 (« Touche…, ou glisse… ») · étiquette ≤ 16 (20 pour un nom exact de Power BI) · carte ≤ 45 + 35 · erreur ≤ 110 (pourquoi + où regarder) · réussite ≤ 120. Interdits dans une consigne : classe, range, relie, associe, attribue, coche, indique, décide.

## 8. Brancher sur une mission

Ajouter `attr: '<kind>'` (et si besoin `scene`, `rappel`) à l'appel existant ; rien d'autre ne change :
`K.jeu(x, { app, attr: 'orgue', title, options, rows: [[id, texte, valeur, explication]], todo })` · `K.matching({ attr, … })` · `K2.sorter({ attr, … })` · `K.ordering({ attr: 'chamboule', … })` · `x.multi(q, options, check, 'Valider', { attr: 'montgolfiere', key: ['a', 'c'], why: { b: '…' } })`.
Une attraction s'affiche **seule dans l'espace de travail** (`x.app(...)`), jamais dans une carte de leçon. Le rejeu depuis la carte du parc passe par `J.make(kind, …)` avec les données récoltées (`harvest`) ; `tools/arcade.py` régénère `js/arcade.js` (un seul propriétaire par vague).

## 9. Tester

Chaque racine porte un **crochet de test commun** qui passe par le même code qu'un toucher :

```js
root.__attr = { kind, family, keyed, seq, rest,
  pending(),          // ids restants, dans l'ordre (le premier est la carte en cours si seq)
  values(),           // tri {id: v} · ordre [ids posés] · multi [ids retenus]
  options(),          // valeurs (tri), étapes (ordre), réponses (multi)
  target(id, v),      // l'élément à toucher pour cette réponse (null : pas de geste direct)
  answer(id, v),      // = S.choose(id, v) → 'ok' | 'no' | …
  take(id), submit(), busy(), done(), errors() }
```

- `test/h.mjs` (`jeux(page)` : `sort`, `go`, `pick`, `link`, `order`, `deck`, `chips`, `submit`) pilote **n'importe quelle** attraction par ce crochet : les tests de mission `t1xx` / `t2xx` n'ont rien à changer quand une mission passe à `attr` (sauf leurs `waitForSelector('.j-tri')`, à remplacer par `[data-attr]`).
- `test/attr/_lib.mjs` : contexte tactile réel, doigt par CDP (`F.tap`, `F.drag`, `F.flick`), `mount` (vraie mission), `tapAnswer`, `dragAnswer`, `playAll`, `bubble3`, `audit` (budget, 44 pt, chevauchements, mots coupés, `PBQ.controle()`), `motion` (mouvement réduit), `keyAnswer`.
- **Copier `test/attr/_exemple.mjs` en `test/attr/<kind>.mjs`**, remplacer `KIND`, `SPEC` (vraies cartes de la mission), retirer `JS` / `CSS`. Lancer : `cd /home/claude/pbq/test && node attr/<kind>.mjs` (`VP=se` pour un seul écran, `SHOTS=/tmp/x` pour des captures). Tout doit être vert.
- Scripts au doigt de la QA (roue, montagnes russes, train, récompenses, parc) : `test/touch/`.
- Les tests de mission : `cd /home/claude/pbq/test && PBQ_FAST=1 node t105.mjs`.
