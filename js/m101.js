/* Mission 101 — Ton premier jour */
(function () {
'use strict';
const { h, esc, fr, $, $$, toast } = window.PBQ;

/* Projet d'entraînement de Pixel, isolé du projet Wonderland */
function demoProject() {
  return {
    id: 'demo', demo: true, name: 'Entrainement_Pixel', saved: true,
    pages: [{ id: 'demo_p1', name: 'Page 1', visuals: [
      { id: 'vis_demo_carte', type: 'card', x: 3, y: 30, w: 31, h: 40, display: '2 800', label: 'Entrées enregistrées' },
      { id: 'vis_demo_frequentation', type: 'column', x: 37, y: 5, w: 60, h: 90, title: 'Fréquentation du parc — Données d’entraînement', data: [['Lundi', 800], ['Mardi', 1200], ['Mercredi', 800]], max: 1500, ticks: [0, 500, 1000, 1500] }
    ] }],
    activePage: 'demo_p1', sources: [], queries: [],
    tables: [{ id: 'Entrees_Demo', name: 'Entrees_Demo', cols: [{ n: 'Jour', t: 'text' }, { n: 'Entrées', t: 'int' }], rows: [{ Jour: 'Lundi', 'Entrées': 800 }, { Jour: 'Mardi', 'Entrées': 1200 }, { Jour: 'Mercredi', 'Entrées': 800 }] }],
    relationships: [], measures: [], formats: {}, settings: {}
  };
}
const demoQueries = () => [{
  name: 'Entrees_Demo', kind: 'excel', file: 'Entrainement_Pixel.xlsx',
  cols: [{ n: 'Jour' }, { n: 'Entrées' }],
  rows: () => [{ Jour: 'Lundi', 'Entrées': 800 }, { Jour: 'Mardi', 'Entrées': 1200 }, { Jour: 'Mercredi', 'Entrées': 800 }],
  steps: [{ op: 'source', name: 'Source' }, { op: 'type', name: 'Type modifié', changes: [['Jour', 'text'], ['Entrées', 'int']] }]
}];
function demo(x, view) {
  const pbi = x.pbi;
  if (!pbi.P.demo) pbi.load(demoProject());
  if (view) pbi.st.view = view;
  pbi.render();
  x.app('pbi');
}
/* Nouveau rapport vierge : c'est le projet permanent de Wonderland */
function newBlank(pbi) {
  const P = pbi.real;
  P.pages = [{ id: 'page_001', name: 'Page 1', visuals: [] }];
  P.activePage = 'page_001'; P.name = null; P.saved = false; P.dirty = false;
  pbi.load(P); pbi.st.view = 'report'; pbi.st.tab = 'Accueil'; pbi.render();
}

const EX7 = P => {
  P.name = 'Wonderland_Pilotage'; P.saved = true; P.dirty = false;
  P.pages = [{ id: 'page_001', name: 'Vue générale', visuals: [] }];
  P.activePage = 'page_001';
};

const def = {
  id: 101,
  objectifs: ['Comprendre à quoi sert Power BI', 'Repérer les vues Rapport, Table et Modèle', 'Créer le projet Wonderland_Pilotage'],
  intro: [
    { bg: 'parc', n: 'Il y a quelques années, Wonderland était l’un des parcs les plus populaires du pays.' },
    { n: 'Aujourd’hui, les visiteurs se font plus rares, les dépenses augmentent et personne ne semble comprendre pourquoi.' },
    { n: 'La direction a décidé de recruter une nouvelle personne pour analyser la situation.' },
    { n: 'Cette personne, c’est toi.' },
    { clear: 1, bg: 'pilotage', p: 'victoria', t: 'Bienvenue à Wonderland ! Je suis ravie que tu sois enfin là. Nous avons besoin de ton aide.' },
    { p: 'victoria', t: 'Chaque service possède ses propres fichiers. La billetterie, les restaurants, la maintenance, le marketing…' },
    { p: 'victoria', t: 'Tout le monde nous transmet des chiffres, mais personne n’arrive à avoir une vision globale du parc.' },
    { card: { k: 'Les dossiers posés sur le bureau de Victoria', chips: ['Billetterie', 'Fréquentation', 'Attractions', 'Maintenance', 'Finances', 'Satisfaction'] } },
    { p: 'victoria', t: 'Dans 60 jours, le conseil d’administration décidera de l’avenir de Wonderland. Ta mission sera de nous aider à prendre les bonnes décisions grâce aux données.' },
    { btn: 'Accepter la mission' },
    { clear: 1, card: { k: 'Wonderland · Document interne', h: 'Ordre de mission', p: 'Poste de Data Analyst à la direction générale, pour une durée de 60 jours.', ul: ['Centraliser les données du parc.', 'Fiabiliser les informations.', 'Construire des indicateurs de performance.', 'Identifier les causes des difficultés.', 'Présenter des recommandations à la direction.'], sig: 'Victoria, direction générale' } },
    { clear: 1, bg: 'bureau', n: 'Un ordinateur, un carnet et une tasse t’attendent sur ton nouveau bureau.' },
    { p: 'pixel', t: 'Salut ! Moi, c’est Pixel. Je vais t’accompagner pendant toute cette aventure.' },
    { p: 'pixel', t: 'Tu n’as jamais utilisé Power BI ? Aucun problème, on va commencer par les bases.' },
    { btn: 'Allumer mon ordinateur' }
  ],
  leconTitre: 'Comprendre Power BI',
  debut(P, pbi) { pbi.real = P; if (!P.name) pbi.load(demoProject()); },

  async lecon(x) {
    const card = K.lesson('Première leçon', 'Des fichiers bruts aux décisions', `
      <div class="flow">
        <div class="flow-row" data-k="0"><div class="flow-box"><b>Excel</b><small>Classeurs</small></div><div class="flow-box"><b>CSV</b><small>Fichiers texte</small></div><div class="flow-box"><b>SQL</b><small>Bases de données</small></div></div>
        <div class="flow-arrow">${arrow}</div>
        <div class="flow-box" data-k="1"><b>Power Query</b><small>Importer et transformer</small></div>
        <div class="flow-arrow">${arrow}</div>
        <div class="flow-box" data-k="2"><b>Modèle de données et DAX</b><small>Relier les tables et calculer les indicateurs</small></div>
        <div class="flow-arrow">${arrow}</div>
        <div class="flow-box" data-k="3"><b>Rapports interactifs</b><small>Visualiser, explorer et comprendre</small></div>
        <div class="flow-arrow">${arrow}</div>
        <div class="flow-box" data-k="4"><b>Service Power BI</b><small>Publier, partager et actualiser</small></div>
      </div>`);
    x.app('lecon', card);
    const light = k => { $$('.flow-box', card).forEach(b => b.classList.remove('hot')); const row = $(`[data-k="${k}"]`, card); (row.classList.contains('flow-row') ? $$('.flow-box', row) : [row]).forEach(b => b.classList.add('on', 'hot')); };
    await x.pixel('Power BI, c’est l’outil de Microsoft qui transforme des fichiers en tableaux de bord.');
    light(0); await x.pixel('Au départ : des fichiers bruts, Excel, CSV ou bases SQL.');
    light(1); await x.pixel('Power Query les importe et les nettoie.');
    light(2); await x.pixel('Le modèle relie les tables entre elles, et le langage DAX calcule les indicateurs.');
    light(3); await x.pixel('Les rapports montrent les résultats.');
    light(4); await x.pixel('Et le service Power BI, en ligne, les partage et les remet à jour.');
    /* Rivière sauvage : chaque barque porte un geste concret ; les pontons sont les outils, dans l'ordre du courant.
       Une erreur : ce que fait le ponton choisi, puis ce dont le geste a besoin (rows : [id, geste, ponton, besoin, sous-ligne]) */
    const ROLE = { pq: 'Power Query prépare les données.', dax: 'Le modèle relie, DAX calcule.', rap: 'Le rapport montre les résultats.', svc: 'Le service Power BI partage en ligne.' };
    const gestes = [
      ['dates', 'Corriger des dates mal écrites', 'pq', 'Une date mal écrite se corrige avant tout le reste.', 'Dans le fichier de la billetterie'],
      ['mois', 'Choisir un mois, voir les graphiques changer', 'rap', 'Des graphiques qui réagissent se construisent là où on les dessine.', 'Victoria veut explorer elle-même'],
      ['relier', 'Relier deux tables entre elles', 'dax', 'Les liens entre tables se posent juste après la préparation.', 'Les billets avec les entrées'],
      ['envoyer', 'Envoyer le rapport à Victoria', 'svc', 'Pour l’ouvrir sur son téléphone, il lui faut un rapport publié en ligne.', 'Elle l’ouvrira sur son téléphone'],
      ['calcul', 'Calculer le chiffre d’affaires du mois', 'dax', 'Un calcul réutilisable s’écrit une fois, avant d’être affiché.', 'Une fois pour toutes, réutilisable'],
      ['matin', 'Mettre les chiffres à jour chaque matin', 'svc', 'Une mise à jour sans toi se fait en ligne, sur le rapport publié.', 'Sans que tu aies à t’en occuper']
    ];
    const riv = window.J.make('riviere', { title: 'Où se fait chaque geste ?', ev: 'jeu',
      options: [['pq', 'Power Query'], ['dax', 'Modèle et DAX'], ['rap', 'Rapport'], ['svc', 'Service Power BI']],
      rows: gestes.map(r => ({ id: r[0], t: r[1], sub: r[4] })), key: Object.fromEntries(gestes.map(r => [r[0], r[2]])), why: Object.fromEntries(gestes.map(r => [r[0], r[3]])),
      rappel: [['Power Query', 'importe et nettoie les fichiers.'], ['Modèle et DAX', 'relie les tables et calcule les indicateurs.'], ['Rapport', 'montre les résultats en graphiques.'], ['Service Power BI', 'partage le rapport en ligne et le remet à jour.']] });
    x.app('jeu101', riv.el); x.todo('Envoie chaque barque au bon ponton.');
    await x.wait({ 'jeu.pick': () => {}, 'jeu.check': ({ values }) => {
      const bad = gestes.find(r => values[r[0]] !== r[2]);
      if (!bad) { riv.lock(); return true; }
      return x.oops('', `${ROLE[values[bad[0]]] || ''} ${bad[3]}`.trim());
    } });
    await x.ok('Chaque geste a son ponton, et les pontons se suivent toujours dans le même ordre.');
    x.app('lecon');
    $$('.flow-box', card).forEach(b => b.classList.remove('hot'));

    /* Visite de l'interface */
    demo(x, 'report');
    const pbi = x.pbi;
    await x.pixel('Voici Power BI Desktop, avec un projet d’entraînement : tu peux tout toucher, Wonderland ne risque rien.');
    const tour = [
      ['.ribbon', 'En haut, le ruban : toutes les commandes.'],
      ['.rail', 'À gauche, les vues : Rapport, Table et Modèle. Les deux grisées, c’est pour bien plus tard.'],
      ['.canvas', 'Au centre, le canevas : la page du rapport. Ses onglets sont juste en dessous.'],
      ['.panes', 'En bas, le volet Données : tes tables et leurs colonnes. Sur ordinateur, il est à droite.']
    ];
    for (const [sel, t] of tour) { pbi.mark(sel); await x.pixel(t); }
    pbi.mark();
    const seen = new Set();
    const marks = () => pbi.mark(['report', 'table', 'model'].filter(v => !seen.has(v)).map(v => `[data-a="view:${v}"]`));
    x.todo('Touche les trois premières vues, à gauche.');
    marks();
    await x.wait({
      view: v => { seen.add(v); marks(); if (seen.size === 3) return true; },
      '*': () => {}
    });
    pbi.mark();
    await x.ok('Parfait. Rapport pour les visuels, Table pour les lignes, Modèle pour la structure.');
    await x.pixel('À toi de jouer maintenant !');
  },

  exs: [
    /* 1 — Les données dispersées */
    { async run(x) {
      await x.pixel('Regarde ce que les différents services nous ont envoyé.');
      await x.pixel('Excel, CSV, bases de données… chaque service a son format. On fait le tri ?');
      /* Machine à pinces : une peluche par format, chaque source jugée tout de suite.
         Rangée : [id, source, format, sous-ligne, explication par défaut] ; ERR : libellé d'erreur des textes selon le format choisi ('*' : tout autre) */
      const SRC = [
        ['xlsx', 'Billetterie.xlsx', 'excel', 'Envoyé par la billetterie', 'Observe l’extension .xlsx : c’est celle d’un classeur.'],
        ['csv', 'Frequentation.csv', 'csv', 'Export des portiques d’entrée', 'Observe l’extension .csv : un fichier texte, valeurs séparées.'],
        ['db', 'Maintenance_DB', 'sql', 'Serveur du service technique', 'Ici, les données sont stockées dans une base, sur un serveur.'],
        ['pdf', 'Enquete_Satisfaction.pdf', 'pdf', 'Rapport du service marketing', 'Observe l’extension .pdf : un document mis en page.'],
        ['dir', 'Caisses_Restaurants', 'dir', 'Un fichier par restaurant, réunis au même endroit', 'Un dossier peut contenir plusieurs fichiers.'],
        ['web', 'meteo.wonderland.fr', 'web', 'Prévisions publiées sur Internet', 'C’est une adresse Internet, pas un fichier ni une base.']
      ];
      const ERR = { xlsx: { csv: 'Excel classé en CSV' }, csv: { excel: 'CSV classé en Excel' }, db: { '*': 'SQL classé en fichier' }, pdf: { excel: 'PDF classé en Excel' }, dir: { '*': 'Dossier classé en fichier unique' }, web: { sql: 'URL classée en base SQL' } };
      const want = Object.fromEntries(SRC.map(r => [r[0], r[2]]));
      const B = K.matching({ attr: 'pinces', key: () => want, why: Object.fromEntries(SRC.map(r => [r[0], r[4]])),
        title: 'Quel format pour chaque source ?', intro: 'Regarde l’extension ou la nature de chaque source.',
        rows: SRC.map(r => ({ id: r[0], label: r[1], sub: r[3] })),
        options: [['excel', 'Excel'], ['csv', 'CSV'], ['sql', 'SQL Server'], ['pdf', 'PDF'], ['dir', 'Dossier'], ['web', 'Web']]
      });
      x.app('m1', B.el);
      x.todo('Attrape la peluche du format de chaque source.');
      await x.wait({
        'match.pick': () => {},
        'match.check': ({ values: v }) => {
          const bad = SRC.find(r => v[r[0]] !== r[2]);
          if (!bad) { B.lock(); return true; }
          const e = ERR[bad[0]] || {};
          return K.err(x, e[v[bad[0]]] || e['*'] || '', bad[4]);
        }
      });
      await x.ok('Les six sources sont identifiées : Excel, CSV, SQL, PDF, dossier et Web.');
    } },

    /* 2 — Le bon outil pour la bonne mission */
    { async run(x) {
      const D = K.desktop(['excel', 'word', 'ppt', 'pbi', 'files', 'web', 'calc', 'bin']);
      x.app('desk', D);
      await x.say('gabriel', 'J’ai besoin de comparer nos ventes de billets.');
      await x.say('gabriel', 'J’aimerais choisir un jour ou un canal et voir les résultats se mettre à jour tout seuls.');
      await x.pixel('Quelle appli permet de faire ce rapport interactif ?');
      x.todo('Ouvre la bonne application sur le bureau.');
      x.guide(() => $('[data-app="pbi"]', D));
      const errs = { word: 'Word', ppt: 'PowerPoint', excel: 'Excel', bin: 'Corbeille', web: 'Navigateur', files: 'Explorateur', calc: 'Calculatrice' };
      await x.wait({ 'desk.open': ({ id }) => id === 'pbi' ? true : x.oops(errs[id]) });
      x.untarget();
      $('.splash', D).classList.add('on');
      await x.pause(1500, true);
      demo(x, 'model');
      await x.ok('Power BI Desktop est lancé, avec le projet d’entraînement de tout à l’heure.');
    } },

    /* 3 — Les premiers graphiques */
    { async run(x) {
      demo(x, x.pbi.P.demo ? null : 'model');
      await x.pixel('Avant de construire notre propre rapport, je vais te montrer un exemple.');
      x.todo('Va là où se créent les graphiques, puis sélectionne celui de la fréquentation.');
      x.guide('[data-a="view:report"]');
      const inReport = () => x.pbi.st.view === 'report';
      if (inReport()) x.guide('[data-a="vis:vis_demo_frequentation"]');
      await x.wait({
        view: v => {
          if (v === 'report') { x.guide('[data-a="vis:vis_demo_frequentation"]'); x.todo('C’est bien la vue Rapport. Sélectionne maintenant le graphique de fréquentation.'); return; }
          return x.oops(v === 'table' ? 'Vue Table' : 'Vue Modèle');
        },
        visual: id => id === 'vis_demo_frequentation' ? true : x.oops('', 'Ce visuel est une carte, qui affiche un seul nombre. Sélectionne le graphique en colonnes.'),
        canvas: () => x.oops('Canevas vide'),
        page: () => x.oops('Page du rapport'),
        cmd: c => c === 'transform' ? x.oops('Power Query') : undefined,
        'file.menu': () => x.oops('Fichier'),
        field: () => x.oops('Volet Données'),
        'table.select': () => x.oops(inReport() ? 'Volet Données' : 'Vue Table')
      });
      await x.ok('C’est ici que nous construirons les futurs rapports destinés à Victoria.');
    } },

    /* 4 — Derrière les graphiques */
    { async run(x) {
      demo(x);
      await x.say('oscar', 'Le graphique indique que nous avons enregistré 1 200 entrées mardi.');
      await x.say('oscar', 'Mais j’aimerais vérifier la valeur exacte dans les données. Où puis-je la retrouver ?');
      await x.pixel('Un graphique représente les données. Tu peux aussi consulter les valeurs chargées dans le modèle.');
      x.todo('Ouvre la vue Table, puis sélectionne la table Entrees_Demo.');
      x.guide('[data-a="view:table"]');
      const inTable = () => x.pbi.st.view === 'table';
      if (inTable()) x.guide('[data-a="tsel:Entrees_Demo"]');
      await x.wait({
        view: v => { if (v === 'table') { x.guide('[data-a="tsel:Entrees_Demo"]'); return; } return x.oops(v === 'report' ? 'Vue Rapport' : 'Vue Modèle'); },
        'table.select': () => inTable() ? true : x.oops('Vue Rapport'),
        cmd: c => c === 'transform' ? x.oops('Power Query') : undefined
      });
      x.guide();
      x.todo('Lis la valeur de la ligne Mardi et transmets-la à Oscar.');
      await x.inputs({
        lbl: 'Réponse pour Oscar', q: 'Combien d’entrées ont été enregistrées mardi ?', btn: 'Envoyer à Oscar',
        fields: [{ id: 'v', label: 'Entrées du mardi' }],
        check: ({ v }) => v === 1200 ? true : v === null ? 'Réponse vide' : v === 800 ? 'Réponse 800' : v === 2800 ? 'Réponse 2 800' : v === 3 ? 'Réponse 3' : ['', 'Ce n’est pas la valeur de la ligne Mardi. Relis la colonne Entrées.']
      });
      await x.say('oscar', '1 200, c’est noté dans mon carnet. Merci !');
    } },

    /* 5 — Les connexions invisibles */
    { async run(x) {
      demo(x);
      await x.pixel('Pour l’instant, notre démonstration ne contient qu’une table.');
      const illu = K.lesson('Illustration', 'Un futur modèle de données', `
        <div class="flow-row" style="grid-template-columns:repeat(3,1fr)">
          <div class="flow-box"><b>Visiteurs</b><small>ID_Visiteur<br>Âge<br>Ville</small></div>
          <div class="flow-box"><b>Billets</b><small>ID_Billet<br>ID_Visiteur<br>Prix</small></div>
          <div class="flow-box"><b>Attractions</b><small>ID_Attraction<br>Nom<br>Passages</small></div>
        </div>
        <svg viewBox="0 0 300 40" style="width:100%; height:40px; margin-top:4px" fill="none" stroke="#B5BAD0" stroke-width="1.5" stroke-dasharray="4 4"><path d="M50 2v18h100V2M150 20h100V2"/></svg>
        <p class="lc-note">Exemple de modèle à plusieurs tables. On apprendra à les relier plus tard.</p>`);
      x.app('illu', illu);
      await x.pixel('Mais à Wonderland, nous aurons bientôt des données sur les visiteurs, les billets, les attractions et les dépenses.');
      for (const b of $$('.flow-box', illu)) { b.classList.add('on'); await x.pause(350); }
      await x.pixel('Pour analyser plusieurs tables ensemble, il faut organiser leurs relations.');
      await x.pixel('Avant d’apprendre à les créer, retrouve simplement l’espace qui permet de les visualiser.');
      x.app('pbi');
      x.todo('Ouvre la vue Modèle et sélectionne la table Entrees_Demo.');
      x.guide('[data-a="view:model"]');
      const inModel = () => x.pbi.st.view === 'model';
      if (inModel()) x.guide('[data-a="mtable:Entrees_Demo"]');
      const cmdErr = { transform: 'Power Query', newmeasure: 'Nouvelle mesure', newtable: 'Nouvelle table', newcol: 'Nouvelle table', relations: 'Tentative de relation', filterpane: 'Volet Filtres' };
      await x.wait({
        view: v => { if (v === 'model') { x.guide('[data-a="mtable:Entrees_Demo"]'); return; } return x.oops(v === 'report' ? 'Vue Rapport' : 'Vue Table'); },
        'model.table': () => inModel() ? true : undefined,
        'model.tool': () => x.oops('Tentative de relation'),
        cmd: c => cmdErr[c] ? x.oops(cmdErr[c]) : undefined,
        pane: p => p === 'Filtres' ? x.oops('Volet Filtres') : undefined
      });
      await x.ok('Voici la vue Modèle. Une seule table pour l’instant : les relations viendront plus tard.');
    } },

    /* 6 — Le fichier qui pose problème */
    { async run(x) {
      demo(x);
      toast('lola', 'Nouveau message de Lola', 'Petit problème avec les données');
      await x.pause(1100);
      x.mail({ de: 'lola', heure: '09:42', objet: 'Petit problème avec les données', corps: ['Bonjour,', 'Les derniers fichiers contiennent des lignes vides et des dates incorrectes. Est-ce que Power BI permet de corriger tout ça avant de créer nos rapports ?', 'Merci ! Lola'] });
      await x.pause(2600);
      await x.pixel('Oui ! Power BI possède un éditeur appelé Power Query.');
      await x.pixel('Il permet de préparer les données avant de les exploiter.');
      x.closeAnswer();
      x.todo('Dans le ruban Accueil, touche Transformer les données.');
      x.guide('[data-a="cmd:transform"]');
      const cmdErr = { get: 'Obtenir les données', excel: 'Obtenir les données', enter: 'Obtenir les données', refresh: 'Actualiser', newmeasure: 'Nouvelle mesure' };
      await x.wait({
        cmd: c => {
          if (c === 'transform') { x.pbi.openPQ(demoQueries()); return true; }
          return K.err(x, cmdErr[c] || '', 'Cette commande ne sert pas ici. Cherche Transformer les données.');
        },
        view: v => v === 'table' ? x.oops('Vue Table') : undefined
      });
      x.guide();
      await x.pause(500, true);
      x.todo('Repère Étapes appliquées (à droite sur ordinateur, en bas ici) et touche ses étapes.');
      x.pbi.mark('.pq-steps');
      let seen = false;
      const look = () => { if (!seen) { seen = true; x.pbi.mark('[data-q="x"]'); x.todo('Ferme maintenant l’éditeur avec la croix, sans rien modifier.'); } };
      const close = () => { if (!seen) return x.oops('Fermer sans repérer les étapes'); x.pbi.closePQ(); return true; };
      await x.wait({
        'pq.step': () => { look(); },
        'pq.steps': () => { look(); },
        'pq.close': close, 'pq.apply': close,
        'pq.cmd': c => K.err(x, c === 'cols' || c === 'rows' ? 'Supprimer une colonne' : c === 'replace' ? 'Modifier une valeur' : '', 'Aucune nouvelle source n’est nécessaire ici.'),
        'pq.typeTry': () => x.oops('Modifier une valeur'),
        'pq.delstep': () => x.oops('', 'Garde les étapes intactes : nous observons seulement.'),
        'pq.replaceNoCol': () => x.oops('Modifier une valeur')
      });
      await x.ok('Chaque étape appliquée garde la trace d’une transformation, dans l’ordre.');
      await x.pixel('Nous reviendrons ici dans le deuxième module. Lola nous réserve beaucoup de travail !');
    } },

    /* 7 — Ton premier projet */
    { async run(x) {
      demo(x);
      const pbi = x.pbi;
      await x.say('victoria', 'Tu as découvert l’environnement. Il est temps de créer le véritable projet de Wonderland.');
      await x.say('victoria', 'Je veux que toutes nos futures analyses soient regroupées au même endroit.');
      x.todo('Crée un nouveau rapport depuis le menu Fichier.');
      x.guide(['[data-a="file"]', '[data-b="new"]']);
      let fresh = false;
      const R = () => pbi.P;
      const valid = () => { const P = R(); return fresh && P.name === 'Wonderland_Pilotage' && P.saved && !P.dirty && P.pages.length === 1 && P.pages[0].name === 'Vue générale' && !P.pages[0].visuals.length && !P.tables.length; };
      const next = () => {
        const P = R();
        if (P.pages[0].name !== 'Vue générale') { x.todo('Renomme la page « Page 1 » en « Vue générale » : touche son onglet.'); x.guide(['.ptab.on', '.menu button:first-child']); }
        else if (!P.name) { x.todo('Enregistre le projet sous le nom Wonderland_Pilotage.'); x.guide(['[data-a="file"]', '[data-b="saveas"]']); }
        else { x.todo('Enregistre à nouveau pour garder ce changement.'); x.guide('.pbi-save'); }
      };
      const openSaveAs = () => { pbi.closeBackstage(); pbi.saveAs({ name: R().name || 'Sans titre' }); };
      const doSave = () => {
        if (!fresh) return x.oops('Projet de démonstration conservé');
        if (!R().name) { openSaveAs(); return; }
        pbi.closeBackstage(); R().saved = true; R().dirty = false; pbi.render();
        if (valid()) return true; next();
      };
      await x.wait({
        'file.menu': () => {},
        file: k => {
          if (k === 'back') return;
          if (k === 'new') { pbi.closeBackstage(); if (!fresh) { fresh = true; newBlank(pbi); next(); } return; }
          if (k === 'saveas') { if (!fresh) return x.oops('Projet de démonstration conservé'); openSaveAs(); return; }
          if (k === 'save') return doSave();
          if (k === 'quit') return x.oops('Projet non enregistré');
          return x.oops('', fresh ? 'Cette commande n’est pas utile ici.' : 'Commence par créer un nouveau rapport avec Nouveau.');
        },
        save: () => doSave(),
        saveas: ({ name, ext }) => {
          if (ext !== 'pbix' || /\.xlsx$/i.test(name)) return x.oops('Extension .xlsx');
          if (!name || /^sans titre$/i.test(name)) return x.oops('Nom Sans titre');
          if (name !== 'Wonderland_Pilotage') return x.oops('Mauvais nom de projet');
          pbi.closeDialog();
          const P = R(); P.name = name; P.saved = true; P.dirty = false; pbi.render();
          if (valid()) return true;
          if (P.pages[0].name !== 'Vue générale') x.oops('Page 1 conservée');
          setTimeout(next, 2600);
        },
        'page.renameStart': () => fresh ? undefined : x.oops('Projet de démonstration conservé'),
        'page.rename': ({ name }) => {
          if (name === 'Vue générale') { setTimeout(next, 0); return; }
          if (K.norm(name) === K.norm('Vue générale')) return x.oops('', 'Presque : écris exactement « Vue générale », avec la majuscule et l’accent.');
          return x.oops('Page 1 conservée');
        },
        'page.dup': () => x.oops('Deux pages créées'), 'page.del': () => x.oops('Page supprimée'),
        page: () => fresh ? undefined : x.oops('Projet de démonstration conservé'),
        cmd: c => c === 'newpage' ? x.oops(fresh ? 'Deux pages créées' : 'Projet de démonstration conservé') : ['get', 'excel', 'enter'].includes(c) ? x.oops('', 'Pas de données pour l’instant : le projet doit rester vide.') : undefined,
        'dialog.cancel': () => {}
      });
      x.guide();
      await x.ok('Le projet Wonderland_Pilotage est créé et enregistré. Il nous suivra pendant tout le parcours.');
    }, avance: EX7 },

    /* 8 — Prêt à devenir Data Analyst ? */
    { async run(x) {
      await x.say('victoria', 'Avant de te confier les données de la billetterie, explique-moi comment tu comptes transformer nos fichiers en informations utiles.');
      const B = K.ordering({ attr: 'train', key: () => want,
        title: 'Le processus d’analyse', btn: 'Valider le processus',
        items: [['report', 'Créer les rapports'], ['clean', 'Nettoyer les données'], ['publish', 'Publier et partager'], ['connect', 'Se connecter aux sources'], ['calc', 'Calculer les indicateurs'], ['model', 'Organiser le modèle']]
      });
      x.app('m8', B.el);
      x.todo('Pose les étapes du processus d’analyse dans l’ordre.');
      const want = ['connect', 'clean', 'model', 'calc', 'report', 'publish'];
      await x.wait({
        'order.change': () => { B.flag(); },
        'order.check': ({ order: o }) => {
          const ix = id => o.includes(id) ? o.indexOf(id) : 99;
          const wrong = () => B.flag(o.map((id, k) => id !== want[k] ? k : -1).filter(k => k >= 0));
          if (o.length < 6) return x.oops('Une étape manquante');
          wrong();
          if (o[0] === 'publish') return x.oops('Publication en première position');
          if (ix('clean') < ix('connect')) return x.oops('Nettoyage avant connexion');
          if (ix('model') < ix('connect')) return x.oops('Modélisation avant connexion');
          if (ix('report') < ix('clean')) return x.oops('Rapport avant préparation');
          if (ix('calc') < ix('model')) return x.oops('Calcul avant organisation du modèle');
          if (ix('publish') < ix('report')) return x.oops('Publication avant rapport');
          if (o.join() !== want.join()) return x.oops('Ordre global incorrect');
          B.flag(); B.lock(); return true;
        }
      });
      await x.ok('C’est exactement ça : les sources, le nettoyage, le modèle, les indicateurs, les rapports, puis le partage.');
      await x.pixel('Dans un vrai projet, on fait souvent des allers-retours : on revient sur une transformation ou un calcul après avoir créé un visuel.');
    } }
  ],

  outro: [
    { bg: 'bureau', n: 'Victoria regarde l’écran. Le projet Wonderland est encore vide, mais ses fondations sont prêtes.' },
    { p: 'victoria', t: 'Très bien ! Demain, nous commencerons avec les données de la billetterie.' },
    { p: 'victoria', t: 'J’aimerais savoir combien de visiteurs entrent réellement dans le parc et combien ils dépensent.' },
    { p: 'pixel', t: 'Ton premier jour est terminé ! Tu n’as pas encore créé de graphique, mais tu sais maintenant où travailler et comment organiser ton projet.' },
    { clear: 1, bg: 'parc', n: 'Le soleil se couche derrière la grande roue. Une lumière s’allume dans le bâtiment de la billetterie.' },
    { wait: 900 }
  ],
  recompense: { titre: 'Premier jour réussi !', sous: 'Tu fais officiellement partie de Wonderland.', badge: 'b101', badgeNom: 'Agent Data — Niveau 1', objet: 'plante' },
  fiches: [
    ['Power BI', 'À quoi sert Power BI ?', 'À récupérer des données de plusieurs sources, les transformer, les relier puis les présenter dans des rapports interactifs.'],
    ['Les formats de sources', 'Comment reconnaître le format d’une source ?', 'Par son extension ou sa nature : .xlsx pour Excel, .csv pour un fichier texte structuré, une base SQL, un PDF, un dossier, une adresse Web.'],
    ['Vue Rapport', 'Dans quelle vue crée-t-on les graphiques ?', 'Dans la vue Rapport : on y place les visuels sur les pages du canevas.'],
    ['Vue Table', 'Où vérifier la valeur exacte d’une donnée chargée ?', 'Dans la vue Table, qui affiche les lignes et les colonnes de chaque table du modèle.'],
    ['Vue Modèle', 'Quelle vue montre les tables et leurs relations ?', 'La vue Modèle : elle présente la structure, c’est-à-dire les tables, leurs colonnes et les liens entre elles.'],
    ['Power Query', 'Où prépare-t-on les données avant de les charger ?', 'Dans l’éditeur Power Query, ouvert avec Accueil › Transformer les données. Chaque transformation devient une étape appliquée.'],
    ['Le fichier .pbix', 'Quelle extension porte un projet Power BI Desktop ?', '.pbix. Ce fichier regroupe les requêtes, le modèle de données et les pages du rapport.'],
    ['Le processus d’analyse', 'Dans quel ordre travaille un analyste ?', 'Se connecter aux sources, nettoyer, organiser le modèle, calculer les indicateurs, créer les rapports, puis publier et partager.']
  ],
  suite: [
    { bg: 'bureau', n: 'Le lendemain matin. Une notification clignote sur ton écran : un message de Lola.' }
  ],
  fin(P) { EX7(P); }
};
const arrow = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M7 2v10M3.5 8.5L7 12l3.5-3.5"/></svg>';
window.PBQ.mission(def);
})();
