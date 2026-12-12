// Reference texts. nl.js and en.js mirror this structure and are translated automatically from it:
// when a text changes here, update the two others.
//
// Functions receive values that are already formatted. Long texts (the ones using &nbsp; or tags)
// are rendered as HTML; the others are plain text, where a non-breaking space is written  .

const top = (p) => `${p} % les plus aisés`

export const common = {
  languages: 'Langue',
  notice: null, // the original: nothing to warn about
  home: 'enchiffres.be, accueil',
  colon: ' : ',
  mean: 'Moyenne',
  median: 'Médiane',
  perInhabitant: 'par habitant',
  inhabitants: 'hab.',
  inhabitant: 'hab.', // after an amount: "7 929 € / hab."
}

// ==== /inequalities/ ====
export const inequalities = {
  kicker: 'Belgique · inégalités de revenus',
  title: 'Où vous situez-vous ?',
  dek: 'Comment le revenu se répartit entre les adultes en Belgique, et où se situe le vôtre.',
  scroll: 'Faites défiler ↓',
  part: (n) => `Partie ${n}`,
  parts: ['Répartition du revenu en Belgique', 'Où vous vous situez', 'Impôts et redistribution'],

  // one card per scene: its paragraphs (HTML), and an optional small print in `hints`
  scenes: {
    median: (v) => [
      `En ${v.year}, le revenu médian après impôts en Belgique était de <strong>${v.median}</strong> par adulte et par mois.`,
      `Cela veut dire que <strong>la moitié des adultes dispose de moins</strong> (en bleu) et l'autre moitié
       de plus. Chaque pile de pièces représente 1&nbsp;% des adultes, rangés du revenu le plus faible au plus élevé.`,
    ],
    mean: (v) => [
      `Le revenu <em>moyen</em> est plus élevé&nbsp;: <strong>${v.mean}</strong>. Les plus hauts revenus tirent
       la moyenne vers le haut, alors que la médiane ne bouge pas.`,
      `Les 1&nbsp;% les plus aisés disposent en moyenne de <strong>${v.top1}</strong>&nbsp;: leur pile
       ne tient pas dans le graphique.`,
    ],
    zoom1: (v) => [
      `Zoomons sur le sommet&nbsp;: les 1&nbsp;% les plus aisés, soit environ <strong>${v.people} adultes</strong>.`,
      `Ils disposent en moyenne de <strong>${v.average}</strong> par mois chacun, soit ${v.times} fois le revenu médian.`,
    ],
    zoom2: (v) => [
      `Parmi eux, les 0,1&nbsp;% les plus aisés&nbsp;: environ <strong>${v.people} adultes</strong>,
       qui disposent en moyenne de <strong>${v.average}</strong> par mois après impôts.`,
    ],
    zoom3: (v) => [
      `Encore dix fois moins&nbsp;: les 0,01&nbsp;% les plus aisés, environ <strong>${v.people} adultes</strong>.`,
      `Ils disposent en moyenne de <strong>${v.average}</strong> par mois, soit ${v.times} fois le revenu médian.`,
    ],
    zoom4: (v) => [
      `Dernier zoom, le plus fin que publie le WID&nbsp;: les 0,001&nbsp;% du sommet, environ
       <strong>${v.people} personnes</strong>.`,
      `Elles disposent en moyenne de <strong>${v.average}</strong> par mois, soit ${v.times} fois le revenu médian.`,
    ],
    result: () => [
      `Chaque pile bleue représente 1&nbsp;% des adultes en Belgique qui disposent de moins que vous, après impôts et transferts.`,
    ],
    resultEmpty: () => ['Remontez pour indiquer votre revenu et voir où vous vous situez.'],
    pretax: (v) => [
      `Jusqu'ici, nous avons regardé le revenu <em>après</em> impôts. Voici la même répartition
       <strong>avant impôts et transferts</strong>&nbsp;: les salaires et les revenus du capital, tels que l'économie
       les distribue.`,
      `Les 10&nbsp;% les plus aisés y disposent en moyenne de <strong>${v.ratioPre} fois plus</strong>
       que les 50&nbsp;% les plus modestes. Tout à gauche, les plus pauvres n'ont pratiquement aucun revenu.`,
    ],
    posttax: (v) => [
      `Les impôts et les cotisations sociales prélèvent une partie des revenus. L'État les redistribue sous forme
       d'allocations et de services publics (soins de santé, enseignement…).`,
      `Résultat&nbsp;: la part des 50&nbsp;% les plus modestes passe de ${v.bottom50Pre} à
       <strong>${v.bottom50Post}</strong> du revenu total, celle des 10&nbsp;% les plus aisés de
       ${v.top10Pre} à <strong>${v.top10Post}</strong>. L'écart entre les deux groupes est divisé par deux.`,
      `En vert, ce que chaque pile reçoit en plus de son revenu avant impôts&nbsp;; en rouge, ce qui lui est
       prélevé. Jusqu'à environ <strong>${v.breakEven}</strong> des adultes, on reçoit plus
       qu'on ne paie. Au-delà, on paie plus qu'on ne reçoit.`,
      `La moyenne, elle, ne bouge pas (${v.mean})&nbsp;: l'argent change de mains, il ne disparaît pas.`,
    ],
    'bottom-pre': (v) => [
      `Zoomons sur les <strong>10&nbsp;% les plus modestes</strong>, environ ${v.people} adultes.
       Chaque pile représente encore 1&nbsp;% des adultes.`,
      `Avant impôts et transferts, leur revenu moyen n'est que de <strong>${v.pre}</strong>
       par mois. Pour les plus pauvres d'entre eux, il est nul.`,
    ],
    'bottom-post': (v) => [
      `Après redistribution, il atteint <strong>${v.post}</strong> par mois, soit ${v.times} fois plus.`,
      `En vert, ce que la redistribution leur apporte&nbsp;: pour ce groupe, l'essentiel du revenu vient des
       allocations et des services publics.`,
    ],
  },
  hints: {
    zoom4:
      'À ce niveau de détail, les montants sont des estimations du WID tirées de données fiscales : ce sont des ordres de grandeur.',
    result:
      "Le revenu après impôts du WID compte aussi les services publics (soins de santé, enseignement…) comme un revenu pour chacun : il est donc plus élevé qu'un salaire net. Votre position est une approximation, probablement sous-estimée.",
    posttax: 'Dans ces données, les pensions et les allocations de chômage sont déjà comptées avant impôts.',
    'bottom-post':
      "Les services publics sont comptés comme un revenu pour chacun : ce n'est pas de l'argent qui arrive sur un compte en banque.",
  },

  form: {
    label: 'Quel est votre revenu net ?',
    hint: 'Après impôts et cotisations sociales, allocations comprises. Rien ne quitte votre navigateur.',
    placeholder: 'ex. 2500',
    period: 'Période',
    month: 'par mois',
    year: 'par an',
    asYear: (v) => `Soit ${v} par an.`,
    asMonth: (v) => `Soit ${v} par mois.`,
  },

  source: (v) =>
    `Source : World Inequality Database (wid.world), revenu national par adulte avant impôts et après tous les impôts et transferts en espèces et en nature (revenu partagé à parts égales au sein du couple), ${v.year}. Montants en euros constants de 2025.`,

  // charts (plain text)
  chart: {
    aria: (year) => `Revenu par adulte en Belgique en ${year}, par centile`,
    top: (p) => `Les ${top(p)}`,
    topInline: (p) => `les ${top(p)}`,
    range: (a, b) => `De ${a} à ${b} % des adultes`,
    halfLess: 'La moitié a moins',
    halfMore: 'La moitié a plus',
    // two lines each
    receiveMore: ['← reçoivent plus', "qu'ils ne paient"],
    payMore: ['paient plus →', "qu'ils ne reçoivent"],
    you: 'Vous',
    axis: 'Adultes classés du revenu le plus faible au plus élevé →',
    persons: 'personnes',
    adults: 'adultes',
    perMonth: 'par mois',
    before: 'Avant impôts',
    after: 'Après impôts',
    difference: 'Différence',
    medianLead: 'Revenu médian après impôts',
    medianUnit: (year) => `par adulte et par mois, ${year}`,
    averageEach: 'par mois en moyenne, chacun',
    eachPile: (n) => `Chaque pile ≈ ${n} personnes`,
    resultLead: 'Votre revenu est supérieur à celui de',
    resultUnit: 'des adultes en Belgique',
    resultEmpty: "Indiquez votre revenu à l'étape précédente pour voir où vous vous situez.",
    // "Les 10 % les plus aisés disposent de / 8,0 × / plus que…"
    ratioLead: 'Les 10 % les plus aisés disposent de',
    ratioUnit: (after) => `plus que les 50 % les plus modestes, ${after ? 'après' : 'avant'} impôts`,
    received: 'reçu en plus (allocations, services publics)',
    taken: 'prélevé (impôts, cotisations)',
    bottomLead: (n) => `Les 10 % les plus modestes (≈ ${n} adultes)`,
    bottomUnit: (after) => `par mois en moyenne, ${after ? 'après' : 'avant'} impôts et transferts`,
    onePerFigure: 'adultes, un par silhouette',
    topSummary: (v) =>
      `Les ${top(v.share)} : environ ${v.people} adultes, avec en moyenne ${v.average} par mois chacun, contre ${v.median} pour le revenu médian.`,
    table: {
      caption: (year) => `Revenu moyen par groupe d'adultes, Belgique ${year}`,
      head: ['Groupe', 'Adultes', 'Avant impôts (EUR par mois)', 'Après impôts (EUR par mois)'],
    },
  },
}

// ==== /expenditure/ ====
export const expenditure = {
  kicker: "Belgique · dépenses de l'État fédéral",
  title: "Où va l'argent ?",
  dek: (v) => `En ${v.year}, l'État fédéral prévoit de dépenser ou de transférer <strong>${v.total}</strong>. Chaque rectangle
    est proportionnel à son montant.`,
  caption: (v) => `Budget fédéral ${v.year} (contrôle budgétaire), crédits de liquidation, et transferts aux communautés et régions
    prévus par la loi spéciale de financement. Hors remboursement du capital de la dette et opérations financières
    (${v.excluded}).`,

  // themes of the treemap
  groups: {
    lsf: 'Communautés et régions',
    social: 'Protection sociale et santé',
    dette: 'Intérêts de la dette',
    securite: 'Sécurité et justice',
    international: 'Europe et international',
    economie: 'Économie, mobilité et recherche',
    etat: "Fonctionnement de l'État",
  },
  // names of the budget sections, by id: the data already has the French ones
  sections: {},

  treemap: {
    ofTotal: 'du total',
    detail: 'Voir le détail',
    click: 'Cliquez pour voir le détail',
  },
  table: {
    summary: 'Voir les montants sous forme de tableau',
    head: ['Poste', 'Montant', 'Part'],
    total: 'Total',
  },

  // communities and regions
  transfers: {
    part: 'Le plus gros poste',
    title: (v) => `${v.total} pour les communautés et les régions`,
    lede: (v) => `${v.share} des montants passent par l'État fédéral pour être versés aux <strong>communautés</strong>
      (enseignement, culture, allocations familiales, soins aux personnes âgées…) et aux <strong>régions</strong>
      (économie, emploi, mobilité…). Les règles sont fixées par la loi spéciale de financement.`,
    regions: {
      part: '1 · Régions',
      title: (total) => `${total} pour les régions`,
      paragraphs: [
        `Les <strong>régions</strong> reçoivent surtout les additionnels régionaux à l'impôt des personnes
         physiques, que le fédéral perçoit pour leur compte, et des dotations liées à leurs compétences (emploi,
         économie…).`,
      ],
      hint: "L'épaisseur de chaque flèche est proportionnelle au montant.",
    },
    communities: {
      part: '2 · Communautés',
      title: (total) => `${total} pour les communautés`,
      paragraphs: [
        `Les <strong>communautés</strong> reçoivent une part de la TVA et de l'IPP, et des dotations pour les
         compétences transférées en 2014 (allocations familiales, soins aux personnes âgées…).`,
        `La Communauté flamande et la Communauté française servent aussi les Bruxellois&nbsp;; à Bruxelles, la COCOM
         gère les matières qui concernent tous les habitants.`,
      ],
      hint: 'Même échelle que pour les régions : les flèches sont plus de deux fois plus épaisses.',
    },
    caption: (v) => `Transferts ${v.year} prévus par la loi spéciale de financement (SPF BOSA)&nbsp;: dotations inscrites au budget des
      dépenses, parts de TVA et d'IPP, et additionnels régionaux à l'IPP perçus par le fédéral pour le compte des
      régions. Fond de carte&nbsp;: Eurostat GISCO. Drapeaux&nbsp;: Wikimedia Commons (domaine public).`,
    federal: 'État fédéral',
    brussels: 'Bruxelles',
    commissions: 'COCOM, COCOF et VGC',
  },

  // federated entities, by their name in the data: [display name, who they serve]
  entities: {
    'Région flamande': ['Région flamande', 'habitants de la Flandre'],
    'Région wallonne': ['Région wallonne', 'habitants de la Wallonie'],
    'Région de Bruxelles-Capitale': ['Région bruxelloise', 'habitants de Bruxelles'],
    'Communauté flamande': ['Communauté flamande', 'Flandre + 20 % des Bruxellois'],
    'Communauté française': ['Communauté française', 'Wallonie hors germanophones + 80 % des Bruxellois'],
    'Communauté germanophone': ['Communauté germanophone', 'habitants des 9 communes germanophones'],
    'Commission communautaire commune': ['Commission communautaire commune (COCOM)', 'habitants de Bruxelles'],
    'Commission communautaire française': ['COCOF', '80 % des Bruxellois'],
    'Commission communautaire flamande': ['VGC', '20 % des Bruxellois'],
  },

  perCapita: {
    title: "Rapporté au nombre d'habitants",
    intro: `Chaque entité reçoit des moyens pour la population qu'elle sert. Les Bruxellois n'ayant pas de communauté
      officielle, on les répartit à 80&nbsp;% pour la Communauté française et 20&nbsp;% pour la Communauté
      flamande, la clé que la loi applique entre la COCOF et la VGC.`,
    groups: {
      communaute: 'Communautés',
      region: 'Régions',
      commission: 'Commissions communautaires bruxelloises',
    },
    belgianAverage: 'Moyenne belge',
    brusselsAverage: 'Moyenne par Bruxellois',
    inTotal: 'au total',
    note: (v) => `Les compétences ne sont pas identiques partout&nbsp;: à Bruxelles, les allocations familiales et les soins aux
      personnes âgées relèvent de la COCOM, pas des Communautés française ou flamande. Le montant par habitant d'une
      communauté n'est donc pas directement comparable à celui d'une autre. Population au 1<sup>er</sup> janvier
      ${v.year} (Statbel)&nbsp;: ${v.population} habitants.`,
  },

  // social security
  social: {
    part: 'Zoom',
    title: (v) => `La sécurité sociale : ${v.total} par an`,
    // `times` is a whole number
    lede: (v) => `Dans le budget fédéral, la sécurité sociale pèse ${v.federal}. Ce n'est pourtant que la contribution de
      l'État&nbsp;: la sécurité sociale a ses propres recettes, et elle dépense au total
      ${{ 2: 'deux', 3: 'trois', 4: 'quatre', 5: 'cinq' }[v.times] ?? v.times} fois plus,
      <strong>${v.total}</strong> en ${v.year}.`,
    flowsTitle: "D'où vient l'argent, et où il va",
    name: 'Sécurité sociale',
    taxes: 'Impôts',
    groups: { revenus: 'Pensions et allocations', sante: 'Soins de santé', autres: 'Autres' },
    // [name, shorter name for narrow screens]
    items: {
      pensions: ['Pensions de retraite', 'Retraite'],
      survie: ['Pensions de survie', 'Survie'],
      maladie: ['Maladie et invalidité', 'Maladie, invalidité'],
      chomage: ['Chômage', 'Chômage'],
      exclusion: ['Autres aides sociales', 'Autres aides'],
      famille: ['Famille et enfants', 'Famille'],
      ambulatoire: ['Soins ambulatoires', 'Ambulatoire'],
      hopitaux: ['Hôpitaux', 'Hôpitaux'],
      medicaments: ['Médicaments', 'Médicaments'],
      sante_autre: ['Autres soins de santé', 'Autres soins'],
      autres: ['Administration et autres', 'Administration'],
    },
    funding: {
      cotisations: ['Cotisations sociales', 'Cotisations'],
      etat: ['Pouvoirs publics', 'Pouvoirs publics'],
      impots: ['Impôts perçus directement', 'Impôts'],
      autres: ['Autres recettes', 'Autres'],
    },
    surplus: 'Excédent',
    caption: (v) => `Recettes et dépenses des administrations de sécurité sociale en ${v.year} (Eurostat, comptes nationaux).
      Dépenses par fonction (classification COFOG)&nbsp;; les médicaments délivrés à l'hôpital sont comptés dans
      «&nbsp;Hôpitaux&nbsp;».`,
    paragraphs: (v) => [
      `Les pensions de retraite et de survie représentent à elles seules ${v.pensions}, soit
       ${v.pensionsShare} des dépenses. Les soins de santé, remboursés par l'INAMI, en représentent ${v.health}.
       Le chômage ne pèse que ${v.unemployment}.`,
      `Les <strong>cotisations sociales</strong>, prélevées sur les salaires et les revenus des indépendants, en
       financent ${v.contributionsShare}. Les <strong>pouvoirs publics</strong> ajoutent
       ${v.state} (${v.stateShare}). C'est là que se retrouvent les
       ${v.federal} du budget fédéral&nbsp;: dotations d'équilibre, pensions des fonctionnaires… Le reste est
       surtout du <strong>«&nbsp;financement alternatif&nbsp;»</strong>&nbsp;: une part de la TVA, du précompte
       mobilier et d'autres impôts que le fédéral verse directement à la sécurité sociale, sans passer par son budget
       des dépenses (comme pour les communautés et les régions).`,
    ],
    note: (v) => `Source différente du reste de la page&nbsp;: ces chiffres viennent d'<strong>Eurostat</strong> (comptes
      nationaux, sous-secteur «&nbsp;administrations de sécurité sociale&nbsp;», ${v.year}), pas du budget fédéral
      ${v.budgetYear}. L'année et le périmètre diffèrent un peu, mais ces données sont établies de la même façon dans tous les
      pays européens, ce qui permettra de les comparer.`,
  },

  // social security by region
  regions: {
    part: 'Par région',
    title: 'Qui reçoit, qui cotise ?',
    names: { BE1: 'Bruxelles', BE2: 'Flandre', BE3: 'Wallonie' },
    text: (v) => `La Flandre verse ${v.flandersContributions} des cotisations et reçoit
      ${v.flandersBenefits} des prestations. La Wallonie reçoit
      ${v.walloniaBenefits} des prestations pour ${v.walloniaContributions} des
      cotisations. Bruxelles reçoit moins que son poids dans la population&nbsp;: sa population est plus jeune, donc
      touche moins de pensions.`,
    // [label of the bar, legend]
    measures: {
      population: ['Population', 'Part de la population belge'],
      benefits: ['Prestations reçues', 'Part des prestations reçues'],
      contributions: ['Cotisations versées', 'Part des cotisations versées'],
    },
    receives: 'Reçoit',
    pays: 'Verse',
    balance: 'Solde',
    balanceNote: 'reçu − versé',
    caption: (v) => `Prestations sociales en espèces reçues et cotisations sociales versées par les ménages, selon leur région de
      résidence, en ${v.year} (Eurostat, comptes régionaux des ménages). Les prestations comprennent les pensions
      (y compris celles des fonctionnaires), le chômage, les indemnités de maladie et les allocations familiales,
      tous pouvoirs publics confondus, mais pas les soins de santé. Les cotisations comprennent la part patronale.
      Le solde ne tient pas compte des impôts qui financent le reste de la sécurité sociale.`,
  },

  sources: (v) => `Sources&nbsp;: SPF Stratégie et Appui (BOSA), budget des dépenses ${v.year} par allocation de base
    (<a href="https://budget.infocenter.belgium.be/fr">Infocentre budget</a>) et
    <a href="https://bosa.belgium.be/fr/themes/budget-et-comptabilite/budget-federal/institutions-ou-autres-niveaux-de-pouvoir-finances-2">transferts aux communautés et régions</a>.
    Les transferts aux communautés et régions comprennent les parts de TVA et d'impôt des personnes physiques qui
    leur sont versées, et les additionnels régionaux à l'IPP perçus par le fédéral pour leur compte. Population&nbsp;:
    Statbel, population par commune au 1<sup>er</sup> janvier ${v.populationYear}.`,
}
