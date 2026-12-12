// English, translated automatically from fr.js. Same structure: see the notes there.

export const common = {
  languages: 'Language',
  notice: 'Automatically translated from French',
  home: 'enchiffres.be, home',
  colon: ': ',
  mean: 'Average',
  median: 'Median',
  perInhabitant: 'per resident',
  inhabitants: 'residents',
  inhabitant: 'resident', // after an amount: "7 929 € / hab."
}

// ==== /en/inequalities/ ====
export const inequalities = {
  kicker: 'Belgium · income inequality',
  title: 'Where do you stand?',
  dek: 'How income is shared among adults in Belgium, and where yours fits in.',
  scroll: 'Scroll down ↓',
  part: (n) => `Part ${n}`,
  parts: ['How income is distributed in Belgium', 'Where you stand', 'Taxes and redistribution'],

  scenes: {
    median: (v) => [
      `In ${v.year}, the median after-tax income in Belgium was <strong>${v.median}</strong> per adult per month.`,
      `This means that <strong>half of all adults have less</strong> (in blue) and the other half have more.
       Each pile of coins stands for 1% of adults, ranked from the lowest income to the highest.`,
    ],
    mean: (v) => [
      `The <em>average</em> income is higher: <strong>${v.mean}</strong>. The highest incomes pull the average up,
       while the median does not move.`,
      `The top 1% have <strong>${v.top1}</strong> on average: their pile does not fit in the chart.`,
    ],
    zoom1: (v) => [
      `Let's zoom in on the top: the top 1%, or about <strong>${v.people} adults</strong>.`,
      `They each have <strong>${v.average}</strong> per month on average, or ${v.times} times the median income.`,
    ],
    zoom2: (v) => [
      `Among them, the top 0.1%: about <strong>${v.people} adults</strong>,
       who have <strong>${v.average}</strong> per month on average after taxes.`,
    ],
    zoom3: (v) => [
      `Ten times fewer again: the top 0.01%, about <strong>${v.people} adults</strong>.`,
      `They have <strong>${v.average}</strong> per month on average, or ${v.times} times the median income.`,
    ],
    zoom4: (v) => [
      `One last zoom, the finest the WID publishes: the top 0.001%, about <strong>${v.people} people</strong>.`,
      `They have <strong>${v.average}</strong> per month on average, or ${v.times} times the median income.`,
    ],
    result: () => [
      `Each blue pile stands for 1% of adults in Belgium who have less than you, after taxes and transfers.`,
    ],
    resultEmpty: () => ['Scroll back up to enter your income and see where you stand.'],
    pretax: (v) => [
      `So far, we have looked at income <em>after</em> taxes. Here is the same distribution
       <strong>before taxes and transfers</strong>: wages and capital income, as the economy hands them out.`,
      `Here the top 10% have on average <strong>${v.ratioPre} times as much</strong> as the bottom 50%.
       On the far left, the poorest have practically no income.`,
    ],
    posttax: (v) => [
      `Taxes and social contributions take part of people's income. The state redistributes it as
       benefits and public services (health care, education…).`,
      `The result: the share of the bottom 50% rises from ${v.bottom50Pre} to
       <strong>${v.bottom50Post}</strong> of total income, while that of the top 10% falls from
       ${v.top10Pre} to <strong>${v.top10Post}</strong>. The gap between the two groups is halved.`,
      `In green, what each pile receives on top of its pre-tax income; in red, what is taken from it.
       Up to about <strong>${v.breakEven}</strong> of adults, people receive more than they pay.
       Beyond that, they pay more than they receive.`,
      `The average does not move (${v.mean}): money changes hands, it does not disappear.`,
    ],
    'bottom-pre': (v) => [
      `Let's zoom in on the <strong>bottom 10%</strong>, about ${v.people} adults.
       Each pile still stands for 1% of adults.`,
      `Before taxes and transfers, their average income is only <strong>${v.pre}</strong> per month.
       For the poorest among them, it is zero.`,
    ],
    'bottom-post': (v) => [
      `After redistribution, it reaches <strong>${v.post}</strong> per month, or ${v.times} times as much.`,
      `In green, what redistribution brings them: for this group, most income comes from
       benefits and public services.`,
    ],
  },
  hints: {
    zoom4:
      'At this level of detail, the amounts are WID estimates based on tax data: treat them as orders of magnitude.',
    result:
      "The WID's after-tax income also counts public services (health care, education…) as income for everyone, so it is higher than a net salary. Your position is an approximation, and probably an underestimate.",
    posttax: 'In this data, pensions and unemployment benefits are already counted before taxes.',
    'bottom-post':
      'Public services are counted as income for everyone: this is not money that lands in a bank account.',
  },

  form: {
    label: 'What is your net income?',
    hint: 'After taxes and social contributions, including benefits. Nothing leaves your browser.',
    placeholder: 'e.g. 2500',
    period: 'Period',
    month: 'per month',
    year: 'per year',
    asYear: (v) => `That is ${v} per year.`,
    asMonth: (v) => `That is ${v} per month.`,
  },

  source: (v) =>
    `Source: World Inequality Database (wid.world), national income per adult before taxes and after all taxes and transfers in cash and in kind (income split equally within couples), ${v.year}. Amounts in constant 2025 euros.`,

  chart: {
    aria: (year) => `Income per adult in Belgium in ${year}, by percentile`,
    top: (p) => `The top ${p}%`,
    topInline: (p) => `the top ${p}%`,
    range: (a, b) => `From ${a} to ${b}% of adults`,
    halfLess: 'Half have less',
    halfMore: 'Half have more',
    receiveMore: ['← receive more', 'than they pay'],
    payMore: ['pay more →', 'than they receive'],
    you: 'You',
    axis: 'Adults ranked from lowest to highest income →',
    persons: 'people',
    adults: 'adults',
    perMonth: 'per month',
    before: 'Before taxes',
    after: 'After taxes',
    difference: 'Difference',
    medianLead: 'Median income after taxes',
    medianUnit: (year) => `per adult per month, ${year}`,
    averageEach: 'per month on average, each',
    eachPile: (n) => `Each pile ≈ ${n} people`,
    resultLead: 'Your income is higher than that of',
    resultUnit: 'of adults in Belgium',
    resultEmpty: 'Enter your income in the previous step to see where you stand.',
    ratioLead: 'The top 10% have',
    ratioUnit: (after) => `as much as the bottom 50%, ${after ? 'after' : 'before'} taxes`,
    received: 'received on top (benefits, public services)',
    taken: 'taken (taxes, contributions)',
    bottomLead: (n) => `The bottom 10% (≈ ${n} adults)`,
    bottomUnit: (after) => `per month on average, ${after ? 'after' : 'before'} taxes and transfers`,
    onePerFigure: 'adults, one per figure',
    topSummary: (v) =>
      `The top ${v.share}%: about ${v.people} adults, each with ${v.average} per month on average, compared with ${v.median} for the median income.`,
    table: {
      caption: (year) => `Average income by group of adults, Belgium ${year}`,
      head: ['Group', 'Adults', 'Before taxes (EUR per month)', 'After taxes (EUR per month)'],
    },
  },
}

// ==== /en/expenditure/ ====
export const expenditure = {
  kicker: 'Belgium · federal government spending',
  title: 'Where does the money go?',
  dek: (v) => `In ${v.year}, the federal government plans to spend or transfer <strong>${v.total}</strong>. Each rectangle
    is proportional to its amount.`,
  caption: (v) => `Federal budget ${v.year} (budget review), payment appropriations, and transfers to the communities and regions
    under the Special Financing Act. Excludes repayment of debt principal and financial operations
    (${v.excluded}).`,

  groups: {
    lsf: 'Communities and regions',
    social: 'Social protection and health',
    dette: 'Interest on the debt',
    securite: 'Security and justice',
    international: 'Europe and international',
    economie: 'Economy, mobility and research',
    etat: 'Running the state',
  },
  sections: {
    lsf: 'Communities and regions',
    51: 'Public debt',
    24: 'Social security',
    16: 'Defence',
    52: 'European Union',
    33: 'Mobility and Transport',
    12: 'Justice',
    17: 'Federal Police',
    '06': 'Policy and Support (BOSA)',
    18: 'Finance',
    44: 'Social Integration',
    13: 'Home Affairs',
    14: 'Foreign Affairs',
    32: 'Economy',
    25: 'Public Health',
    19: 'Buildings Agency',
    46: 'Science Policy',
    '01': 'Endowments (Royal Family, Parliament, Courts…)',
    23: 'Employment',
    '02': 'Chancellery of the Prime Minister',
    '07': 'Independent bodies',
  },

  treemap: {
    ofTotal: 'of the total',
    detail: 'See the details',
    click: 'Click to see the details',
  },
  table: {
    summary: 'See the amounts as a table',
    head: ['Item', 'Amount', 'Share'],
    total: 'Total',
  },

  transfers: {
    part: 'The largest item',
    title: (v) => `${v.total} for the communities and regions`,
    lede: (v) => `${v.share} of the amounts pass through the federal government on their way to the <strong>communities</strong>
      (education, culture, child benefits, care for the elderly…) and the <strong>regions</strong>
      (economy, employment, mobility…). The rules are set by the Special Financing Act.`,
    regions: {
      part: '1 · Regions',
      title: (total) => `${total} for the regions`,
      paragraphs: [
        `The <strong>regions</strong> mainly receive the regional surcharges on personal income tax, which the
         federal government collects on their behalf, and grants linked to their responsibilities (employment,
         economy…).`,
      ],
      hint: 'The width of each arrow is proportional to the amount.',
    },
    communities: {
      part: '2 · Communities',
      title: (total) => `${total} for the communities`,
      paragraphs: [
        `The <strong>communities</strong> receive a share of VAT and personal income tax, and grants for the
         responsibilities transferred in 2014 (child benefits, care for the elderly…).`,
        `The Flemish Community and the French Community also serve the people of Brussels; in Brussels, the COCOM
         handles matters that concern all residents.`,
      ],
      hint: 'Same scale as for the regions: the arrows are more than twice as wide.',
    },
    caption: (v) => `Transfers for ${v.year} under the Special Financing Act (FPS BOSA): grants entered in the expenditure
      budget, shares of VAT and personal income tax, and regional surcharges on personal income tax collected by the federal
      government on behalf of the regions. Base map: Eurostat GISCO. Flags: Wikimedia Commons (public domain).`,
    federal: 'Federal government',
    brussels: 'Brussels',
    commissions: 'COCOM, COCOF and VGC',
  },

  entities: {
    'Région flamande': ['Flemish Region', 'residents of Flanders'],
    'Région wallonne': ['Walloon Region', 'residents of Wallonia'],
    'Région de Bruxelles-Capitale': ['Brussels Region', 'residents of Brussels'],
    'Communauté flamande': ['Flemish Community', 'Flanders + 20% of Brussels'],
    'Communauté française': ['French Community', 'Wallonia excluding German speakers + 80% of Brussels'],
    'Communauté germanophone': ['German-speaking Community', 'the 9 German-speaking municipalities'],
    'Commission communautaire commune': ['Common Community Commission (COCOM)', 'residents of Brussels'],
    'Commission communautaire française': ['COCOF', '80% of Brussels'],
    'Commission communautaire flamande': ['VGC', '20% of Brussels'],
  },

  perCapita: {
    title: 'Per resident',
    intro: `Each entity receives funds for the population it serves. Since Brussels residents do not officially belong to a
      community, we split them 80% to the French Community and 20% to the Flemish Community, the ratio the law
      applies between the COCOF and the VGC.`,
    groups: {
      communaute: 'Communities',
      region: 'Regions',
      commission: 'Brussels community commissions',
    },
    belgianAverage: 'Belgian average',
    brusselsAverage: 'Average for Brussels',
    inTotal: 'in total',
    note: (v) => `Responsibilities are not the same everywhere: in Brussels, child benefits and care for the elderly fall
      under the COCOM, not the French or Flemish Communities. The amount per resident of one community is therefore not
      directly comparable with that of another. Population on 1 January ${v.year} (Statbel): ${v.population} residents.`,
  },

  social: {
    part: 'Zoom',
    title: (v) => `Social security: ${v.total} a year`,
    lede: (v) => `In the federal budget, social security accounts for ${v.federal}. Yet that is only the state's
      contribution: social security has its own revenue, and in total it spends
      ${{ 2: 'twice', 3: 'three times', 4: 'four times', 5: 'five times' }[v.times] ?? `${v.times} times`} as much,
      <strong>${v.total}</strong> in ${v.year}.`,
    flowsTitle: 'Where the money comes from, and where it goes',
    name: 'Social security',
    taxes: 'Taxes',
    groups: { revenus: 'Pensions and benefits', sante: 'Health care', autres: 'Other' },
    items: {
      pensions: ['Retirement pensions', 'Retirement'],
      survie: ["Survivors' pensions", 'Survivors'],
      maladie: ['Sickness and disability', 'Sickness, disab.'],
      chomage: ['Unemployment', 'Unemployment'],
      exclusion: ['Other social assistance', 'Other aid'],
      famille: ['Family and children', 'Family'],
      ambulatoire: ['Outpatient care', 'Outpatient'],
      hopitaux: ['Hospitals', 'Hospitals'],
      medicaments: ['Medicines', 'Medicines'],
      sante_autre: ['Other health care', 'Other care'],
      autres: ['Administration and other', 'Administration'],
    },
    funding: {
      cotisations: ['Social contributions', 'Contributions'],
      etat: ['Government', 'Government'],
      impots: ['Taxes received directly', 'Taxes'],
      autres: ['Other revenue', 'Other'],
    },
    surplus: 'Surplus',
    caption: (v) => `Revenue and expenditure of social security funds in ${v.year} (Eurostat, national accounts).
      Expenditure by function (COFOG classification); medicines dispensed in hospital are counted under “Hospitals”.`,
    paragraphs: (v) => [
      `Retirement and survivors' pensions alone account for ${v.pensions}, or ${v.pensionsShare} of spending.
       Health care, reimbursed by the INAMI/RIZIV, accounts for ${v.health}.
       Unemployment makes up only ${v.unemployment}.`,
      `<strong>Social contributions</strong>, levied on wages and on the income of the self-employed,
       fund ${v.contributionsShare}. The <strong>government</strong> adds
       ${v.state} (${v.stateShare}). This is where the
       ${v.federal} from the federal budget ends up: balancing grants, civil servants' pensions… The rest is
       mostly <strong>“alternative financing”</strong>: a share of VAT, of the withholding tax on investment
       income and of other taxes that the federal government pays directly to social security, without going through its
       expenditure budget (as for the communities and regions).`,
    ],
    note: (v) => `Different source from the rest of the page: these figures come from <strong>Eurostat</strong> (national
      accounts, “social security funds” subsector, ${v.year}), not from the ${v.budgetYear} federal budget.
      The year and scope differ slightly, but this data is compiled in the same way in every European
      country, which will make it possible to compare them.`,
  },

  regions: {
    part: 'By region',
    title: 'Who receives, who contributes?',
    names: { BE1: 'Brussels', BE2: 'Flanders', BE3: 'Wallonia' },
    text: (v) => `Flanders pays ${v.flandersContributions} of contributions and receives
      ${v.flandersBenefits} of benefits. Wallonia receives
      ${v.walloniaBenefits} of benefits for ${v.walloniaContributions} of
      contributions. Brussels receives less than its share of the population: its residents are younger, and so
      draw fewer pensions.`,
    measures: {
      population: ['Population', 'Share of the Belgian population'],
      benefits: ['Benefits received', 'Share of benefits received'],
      contributions: ['Contributions paid', 'Share of contributions paid'],
    },
    receives: 'Receives',
    pays: 'Pays',
    balance: 'Balance',
    balanceNote: 'received − paid',
    caption: (v) => `Cash social benefits received and social contributions paid by households, by region of
      residence, in ${v.year} (Eurostat, regional household accounts). Benefits include pensions
      (including those of civil servants), unemployment, sickness benefits and child benefits,
      from all levels of government, but not health care. Contributions include the employer's share.
      The balance does not take into account the taxes that fund the rest of social security.`,
  },

  sources: (v) => `Sources: FPS Policy and Support (BOSA), ${v.year} expenditure budget by basic allocation
    (<a href="https://budget.infocenter.belgium.be/fr" hreflang="fr">Infocentre budget</a>, in French) and
    <a href="https://bosa.belgium.be/fr/themes/budget-et-comptabilite/budget-federal/institutions-ou-autres-niveaux-de-pouvoir-finances-2" hreflang="fr">transfers to the communities and regions</a> (in French).
    Transfers to the communities and regions include the shares of VAT and personal income tax paid to them,
    and the regional surcharges on personal income tax that the federal government collects on their behalf. Population:
    Statbel, population by municipality on 1 January ${v.populationYear}.`,
}
