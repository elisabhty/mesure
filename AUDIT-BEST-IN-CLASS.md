# Audit « Best-in-Class iOS App » : Power BI Quest

29 novembre 2026. Audit de la version en ligne (v=20261205) ; les corrections faites pendant l'audit sont publiées en v=20261206.

L'appli est un site (GitHub Pages) joué dans Safari sur iPhone, sans coque native. Les règles [Natif] ne s'appliquent donc que si elle devient une app iPhone (lot 2).

Méthode :
- compteurs de la section 7 du standard ;
- scan axe-core sur trois écrans : le parc, la leçon 102 et l'exercice 101-4 ;
- zoom de page de Safari (menu « aA ») simulé à 150 % et 200 % ;
- tests de missions et tests au doigt.

Rien n'a été vérifié avec VoiceOver ni la Commande vocale sur un vrai iPhone. Tout ce qui les touche reste « à vérifier sur iPhone ».

Le standard ne donne pas les numéros de page du livre : les renvois citent le tome et le chapitre.

## 1. En bref

- **Texte plus grand : le vrai manque.** Toutes les tailles sont en px : 379 tailles, aucune en rem. À 150 % de zoom Safari, les étiquettes du parc se chevauchent. À 200 %, l'appli n'est plus utilisable : la zone du bas recouvre le logiciel, les titres sont coupés par « … » et la barre d'onglets aussi.
- **La progression peut disparaître.** Elle n'existe que dans le stockage de Safari. Safari l'efface après 7 jours sans visite si le site n'est pas sur l'écran d'accueil, et il n'existe ni export ni sauvegarde. Cette passe a ajouté la demande de stockage durable, l'icône et le manifeste pour l'écran d'accueil. L'export reste à faire.
- **Aucun retour tactile sur iPhone.** Les attractions appellent `navigator.vibrate`, qui n'existe pas dans Safari iOS.
- **Le socle d'accessibilité est déjà solide** : zones d'annonce, feuilles avec Fermer et retour du focus, mouvement réduit, contraste augmenté, un toucher possible pour chaque glisser.
- **Corrigé pendant l'audit** (à vérifier sur iPhone) : six défauts de noms accessibles relevés par axe-core, l'aperçu de lien (iMessage, WhatsApp) et l'icône d'écran d'accueil.

## 2. Ce qui est déjà au niveau

| Le livre (tome, chapitre) | Dans l'app (preuve) |
|---|---|
| T1 Accessibilité, VoiceOver : annoncer ce qui change | Zones `aria-live="polite"` pour la cinématique et la conversation (index.html:93 et :107), région d'annonces `announce` (core.js:46). Une erreur dans une attraction est annoncée (« … : pas encore. », jeux.js). |
| T1, ordre et focus ; vrai bouton Fermer | Feuilles avec bouton « Fermer », `aria-modal`, reste de la page `inert`, focus rendu au bouton d'origine (core.js:262-277). À l'ouverture d'une question, le focus va sur l'énoncé (core.js, `openAnswer`). |
| T1, Réduire les animations | Bloc `prefers-reduced-motion` (app.css:1381) : ni zoom, ni pulsation, ni secousse ; les fondus restent. La cible guidée devient un anneau fixe. |
| T1, Contraste augmenté | `prefers-contrast: more` (app.css:1429) : textes et bordures plus foncés, fonds pleins. |
| T1, Langue | `<html lang="fr">`. Les formules M sont maintenant en `lang="en"` (pbi.js, pq2.js). |
| T1, jamais la couleur seule | Un faux se signale par une bulle de texte qui explique, plus une secousse, pas seulement du rouge. |
| T2 Design, Navigation | Barre d'onglets Parc, Bureau, Mémo (index.html:93) ; une mission s'ouvre en plein écran avec Quitter. |
| T2, Modalité et retours | « Quitter la mission ? » dit où l'on reprendra ; pas de « Êtes-vous sûr ? » ailleurs. |
| T2, Couleur | Couleurs en variables CSS (`--encre`, `--or`, `--fond`…, app.css:1). |
| T2, Gestes | Chaque glisser a son toucher (« Touche la gare qui vient ensuite, ou glisse-la ») ; les tests au doigt jouent toucher et glisser. |
| T2, Appareils | `viewport-fit=cover` et `env(safe-area-inset-*)` (app.css:50). Tests en 393×852 et 375×667. Portrait seulement, avec un message en paysage (index.html:41). Avec le clavier ouvert, l'appli se cale au-dessus (core.js, `placeAnswer`). |
| T3 Expérience, Restauration d'état | Reprise à l'exercice en cours (`S.resume`, core.js). |
| T3, Texte qui marche | Titres jamais coupés (`fitTitle`, core.js:629) ; contrôle automatique « rien de coupé » joué par chaque test (`controle`, core.js). Champs avec `inputmode`, `enterkeyhint` et sans correction automatique. |
| T3, Onboarding | Au premier lancement, la fiche de la mission 101 s’ouvre seule (core.js:1099) ; la cinématique se passe d'un toucher (« Passer »). |
| T3, Poids et chargement | 5,6 Mo en tout, images en webp, carte préchargée. |
| T4, Sécurité et vie privée | Aucune requête vers un tiers, aucun traceur. Seule la progression est gardée, sur l'appareil. |
| T2, Texte de l'interface | Nombres et dates en français (`toLocaleString`, 10 usages) ; pluriels gérés. |

## 3. Ce qui manque

### Lot 1 : sans Apple ([Web], [Store])

**1.1 Garder la progression : stockage durable et écran d'accueil.** Effort : petit. **Corrigé ici.**
- Le livre (T3, Restauration d'état ; Données) : revenir où l'on était, et la personne possède ses données.
- Aujourd'hui : stockage local seul (core.js:50). Safari l'efface après 7 jours sans visite, sauf pour un site ajouté à l'écran d'accueil.
- Fait : `navigator.storage.persist()` au démarrage (core.js). Manifeste `site.webmanifest`, icône 180 px, titre « PBI Quest » pour l'écran d'accueil.
- À vérifier sur iPhone : « Ajouter à l'écran d'accueil » montre l'icône jaune sur bleu nuit, et l'appli s'ouvre sans barre Safari.

**1.2 Sauvegarde de la progression.** Effort : moyen. Ta décision.
- Le livre (T3, Données) : export et import, de vrais fichiers.
- Aujourd'hui : rien ; changer de téléphone ou vider Safari fait tout perdre.
- À faire : dans le Bureau, « Sauvegarder ma progression » (un fichier à garder ou un code à copier) et « Reprendre une sauvegarde ».
- Ta décision : export manuel maintenant, ou compte en ligne plus tard.

**1.3 Proposer l'écran d'accueil.** Effort : petit. Ta décision.
- Le livre (T3, Onboarding) : juste assez, au bon moment.
- À faire : une fois, après la mission 101, une carte « Ajoute Wonderland à ton écran d'accueil pour garder ta progression » avec les deux gestes de Safari.

**1.4 Retour tactile.** Effort : petit. Ta décision.
- Le livre (T3, Haptiques) : des haptiques système en appui des gestes.
- Aujourd'hui : `navigator.vibrate` (jeux.js:105) ne fait rien sur iPhone.
- À faire : depuis iOS 18, toucher un `<input type="checkbox" switch>` par son étiquette donne un petit clic tactile, qu'on peut déclencher sur juste et faux.
- Ta décision : c'est une astuce qu'Apple ne documente pas et qui peut disparaître.

**1.5 Noms accessibles.** Effort : petit. **En partie corrigé ici.**
- Le livre (T1, VoiceOver « Big Three » ; Commande vocale : le nom contient le texte visible).
- Corrigé :
  - pastilles du parc : le texte visible est dans le nom (core.js) ;
  - bouton Indice : il dit « 3 indices : obtenir un indice » (core.js, `updateHint`) ;
  - billets du train : rôle de liste plaqué sur des boutons retiré (jeux.js) ;
  - boutons Décimales − et + (pbi.js) ;
  - interrupteurs et listes du volet Format, nommés par leur ligne (viz.js, layout.js) ;
  - en-tête des numéros de ligne (pbi.js).
- Reste :
  - les nouvelles attractions de la leçon 102 (`.is-model`, `.is-pq`, `.is-gare` : texte visible absent du nom), à corriger avec leur lot avant la mise en ligne ;
  - les listes déroulantes de Power Query (`.sel-box`, une vingtaine dans pq2c.js), nommées par leur seule valeur : il faut y ajouter le libellé du champ.

**1.6 Repères de page.** Effort : petit.
- Le livre (T1, VoiceOver, rotor).
- Aujourd'hui : l'en-tête du parc, la carte et la ligne de progression ne sont dans aucun repère (axe « region », 6 éléments).
- À faire : `<header>` et `<main>` dans la vue Parc.

**1.7 Aperçu du lien.** Effort : petit. [Store] **Corrigé ici.**
- Le livre (T3, Site de l'app) : balises Open Graph.
- Fait : `og:title`, `og:description`, `og:image` 1200×630 (img/og.jpg) et carte Twitter (index.html).
- À vérifier : coller le lien dans iMessage et WhatsApp.

**1.8 Réduire la transparence.** Effort : petit. Ta décision.
- Le livre (T1) : fonds pleins à la place du verre dépoli.
- Aujourd'hui : app.css:1423 s'appuie sur `prefers-reduced-transparency`, que Safari iOS ne reconnaît pas. Sur iPhone, seul « Augmenter le contraste » déclenche les fonds pleins.
- À faire : garder tel quel, ou ajouter dans l'appli un réglage « Fonds pleins ».

### Lot 2 : avec une version native ([Natif])

Sans objet aujourd'hui : l'appli n'a pas de coque. Si elle devient une app iPhone (Capacitor, comme Requête ou Excel Quest), voici ce qui vaut le coup :
- un widget « Prochaine mission » ou « Série du jour » ;
- une Live Activity pendant une mission ;
- un App Shortcut « Reprendre ma mission » ;
- les fiches du Mémo dans Spotlight ;
- des rappels en notification locale, demandés au bon moment ;
- `@capacitor/haptics` pour un vrai retour tactile ;
- `@capacitor/text-zoom` pour suivre la taille système ;
- la lecture de Réduire la transparence, Texte en gras et Économie d'énergie par la coque.

Ta décision : rester un site, ou devenir une app iPhone.

### Lot 3 : chantiers

**3.1 Texte plus grand.** Effort : gros. Ta décision.
- Le livre (T1, Dynamic Type) : obligatoire, 200 % sans texte coupé.
- Aujourd'hui : 379 tailles en px et aucune en rem (css/app.css), alors que le zoom est restreint (section 4). À 150 %, les étiquettes du parc se chevauchent. À 200 %, la zone du bas recouvre le logiciel, les titres de mission sont coupés et la barre d'onglets aussi.
- À faire :
  - passer en rem, posés sur la taille système (`font: -apple-system-body`), le texte de l'interface : bulles, consigne, questions, cartes de leçon, parc, onglets ;
  - au-delà de 130 %, replier la zone du bas et passer les étiquettes du parc sous les pastilles ;
  - le simulateur Power BI garde ses tailles, par fidélité au logiciel, mais devient zoomable dans son cadre.
- Ta décision : jusqu'où aller. Bulles et consignes d'abord, simulateur ensuite.

**3.2 VoiceOver de bout en bout.** Effort : moyen à gros.
- Le livre (T1, tester soi-même).
- Aujourd'hui : le parcours d'une mission (leçon, exercice dans Power BI, récompense) n'a jamais été joué à la voix. La grille, le ruban et le glisser vers les visuels sont les points à risque.
- À faire : une mission complète avec VoiceOver sur un vrai iPhone, puis les corrections.

**3.3 Mode sombre.** Effort : gros. Voir section 4.

## 4. Les choix assumés où le livre dit autre chose

- **Zoom restreint** (`maximum-scale=1, user-scalable=no`, index.html:5).
  - Le livre : ne jamais bloquer le zoom sans Dynamic Type.
  - Ici : Safari iOS ignore `user-scalable=no`, donc on peut toujours pincer. `maximum-scale=1` empêche Safari de zoomer tout seul sur les petits champs du simulateur (12,5 px).
  - axe-core le signale. À garder tant que 3.1 n'est pas fait.
- **Pas de mode sombre** : le style verre iOS clair a été choisi, et Power BI Desktop est clair.
- **Sélection de texte coupée** partout sauf dans les champs : évite les sélections parasites pendant les glisser.
- **Portrait seulement** et **français seulement**.
- **Cinématiques d'ouverture** de mission : longues, mais « Passer » est toujours là.

## 5. Petits réglages vus en passant

- Parc (393×852) : la ligne « Module 1 · 1 attraction rallumée sur 10 » passe en partie sous la barre d'onglets.
- 62 scripts et 25 feuilles de style se chargent un par un (index.html). Les regrouper accélérerait le premier lancement en 4G, sans urgence.
- `apple-mobile-web-app-capable` est l'ancien nom de la balise : `mobile-web-app-capable` a été ajouté à côté.
