// Dutch (Belgium), translated automatically from fr.js. Same structure: see the notes there.
// Terms: régions = gewesten, communautés = gemeenschappen, IPP = personenbelasting, COCOM = GGC.

const top = (p) => `${p}% met de hoogste inkomens`

export const common = {
  languages: 'Taal',
  notice: 'Automatisch vertaald uit het Frans',
  home: 'enchiffres.be, startpagina',
  colon: ': ',
  mean: 'Gemiddelde',
  median: 'Mediaan',
  perInhabitant: 'per inwoner',
  inhabitants: 'inw.',
  inhabitant: 'inw.',
}

// ==== /nl/inequalities/ ====
export const inequalities = {
  kicker: 'België · inkomensongelijkheid',
  title: 'Waar staat u?',
  dek: 'Hoe het inkomen verdeeld is over de volwassenen in België, en waar het uwe zich bevindt.',
  scroll: 'Scrol naar beneden ↓',
  part: (n) => `Deel ${n}`,
  parts: ['Verdeling van het inkomen in België', 'Waar u staat', 'Belastingen en herverdeling'],

  scenes: {
    median: (v) => [
      `In ${v.year} bedroeg het mediane inkomen na belastingen in België <strong>${v.median}</strong> per volwassene per maand.`,
      `Dat betekent dat <strong>de helft van de volwassenen over minder beschikt</strong> (in het blauw) en de andere
       helft over meer. Elke stapel munten staat voor 1% van de volwassenen, gerangschikt van het laagste naar het
       hoogste inkomen.`,
    ],
    mean: (v) => [
      `Het <em>gemiddelde</em> inkomen ligt hoger: <strong>${v.mean}</strong>. De hoogste inkomens trekken
       het gemiddelde omhoog, terwijl de mediaan niet verandert.`,
      `De 1% met de hoogste inkomens beschikt gemiddeld over <strong>${v.top1}</strong>: hun stapel
       past niet in de grafiek.`,
    ],
    zoom1: (v) => [
      `We zoomen in op de top: de 1% met de hoogste inkomens, ongeveer <strong>${v.people} volwassenen</strong>.`,
      `Zij beschikken elk gemiddeld over <strong>${v.average}</strong> per maand, ofwel ${v.times} keer het mediane inkomen.`,
    ],
    zoom2: (v) => [
      `Onder hen de 0,1% met de hoogste inkomens: ongeveer <strong>${v.people} volwassenen</strong>,
       die na belastingen gemiddeld over <strong>${v.average}</strong> per maand beschikken.`,
    ],
    zoom3: (v) => [
      `Nog eens tien keer minder: de 0,01% met de hoogste inkomens, ongeveer <strong>${v.people} volwassenen</strong>.`,
      `Zij beschikken gemiddeld over <strong>${v.average}</strong> per maand, ofwel ${v.times} keer het mediane inkomen.`,
    ],
    zoom4: (v) => [
      `Laatste zoom, de fijnste die de WID publiceert: de 0,001% aan de top, ongeveer
       <strong>${v.people} personen</strong>.`,
      `Zij beschikken gemiddeld over <strong>${v.average}</strong> per maand, ofwel ${v.times} keer het mediane inkomen.`,
    ],
    result: () => [
      `Elke blauwe stapel staat voor 1% van de volwassenen in België die over minder beschikken dan u, na belastingen en transfers.`,
    ],
    resultEmpty: () => ['Scrol terug naar boven om uw inkomen in te vullen en te zien waar u staat.'],
    pretax: (v) => [
      `Tot nu toe keken we naar het inkomen <em>na</em> belastingen. Dit is dezelfde verdeling
       <strong>vóór belastingen en transfers</strong>: de lonen en de inkomsten uit kapitaal, zoals de economie
       ze verdeelt.`,
      `De 10% met de hoogste inkomens beschikt daar gemiddeld over <strong>${v.ratioPre} keer zoveel</strong>
       als de 50% met de laagste inkomens. Helemaal links hebben de armsten vrijwel geen inkomen.`,
    ],
    posttax: (v) => [
      `Belastingen en sociale bijdragen nemen een deel van de inkomens weg. De overheid herverdeelt dat in de vorm van
       uitkeringen en openbare diensten (gezondheidszorg, onderwijs…).`,
      `Het resultaat: het aandeel van de 50% met de laagste inkomens stijgt van ${v.bottom50Pre} naar
       <strong>${v.bottom50Post}</strong> van het totale inkomen, dat van de 10% met de hoogste inkomens daalt van
       ${v.top10Pre} naar <strong>${v.top10Post}</strong>. De kloof tussen beide groepen wordt gehalveerd.`,
      `In het groen wat elke stapel ontvangt boven op het inkomen vóór belastingen; in het rood wat ervan wordt
       afgenomen. Tot ongeveer <strong>${v.breakEven}</strong> van de volwassenen ontvangt men meer
       dan men betaalt. Daarboven betaalt men meer dan men ontvangt.`,
      `Het gemiddelde verandert niet (${v.mean}): het geld wisselt van eigenaar, het verdwijnt niet.`,
    ],
    'bottom-pre': (v) => [
      `We zoomen in op de <strong>10% met de laagste inkomens</strong>, ongeveer ${v.people} volwassenen.
       Elke stapel staat nog steeds voor 1% van de volwassenen.`,
      `Vóór belastingen en transfers bedraagt hun gemiddelde inkomen slechts <strong>${v.pre}</strong>
       per maand. Voor de armsten onder hen is het nul.`,
    ],
    'bottom-post': (v) => [
      `Na herverdeling bedraagt het <strong>${v.post}</strong> per maand, ofwel ${v.times} keer zoveel.`,
      `In het groen wat de herverdeling hun oplevert: voor deze groep komt het grootste deel van het inkomen uit
       uitkeringen en openbare diensten.`,
    ],
  },
  hints: {
    zoom4:
      'Op dit detailniveau zijn de bedragen schattingen van de WID op basis van fiscale gegevens: het gaat om grootteordes.',
    result:
      'Het inkomen na belastingen van de WID telt ook openbare diensten (gezondheidszorg, onderwijs…) mee als een inkomen voor iedereen: het ligt dus hoger dan een nettoloon. Uw positie is een benadering, waarschijnlijk een onderschatting.',
    posttax: 'In deze gegevens zijn pensioenen en werkloosheidsuitkeringen al meegeteld vóór belastingen.',
    'bottom-post':
      'Openbare diensten worden geteld als een inkomen voor iedereen: het is geen geld dat op een bankrekening terechtkomt.',
  },

  form: {
    label: 'Wat is uw netto-inkomen?',
    hint: 'Na belastingen en sociale bijdragen, uitkeringen inbegrepen. Niets verlaat uw browser.',
    placeholder: 'bv. 2500',
    period: 'Periode',
    month: 'per maand',
    year: 'per jaar',
    asYear: (v) => `Dat is ${v} per jaar.`,
    asMonth: (v) => `Dat is ${v} per maand.`,
  },

  source: (v) =>
    `Bron: World Inequality Database (wid.world), nationaal inkomen per volwassene vóór belastingen en na alle belastingen en transfers in geld en in natura (inkomen gelijk verdeeld binnen het koppel), ${v.year}. Bedragen in constante euro's van 2025.`,

  chart: {
    aria: (year) => `Inkomen per volwassene in België in ${year}, per percentiel`,
    top: (p) => `De ${top(p)}`,
    topInline: (p) => `de ${top(p)}`,
    range: (a, b) => `Van ${a} tot ${b}% van de volwassenen`,
    halfLess: 'De helft heeft minder',
    halfMore: 'De helft heeft meer',
    receiveMore: ['← ontvangen meer', 'dan ze betalen'],
    payMore: ['betalen meer →', 'dan ze ontvangen'],
    you: 'U',
    axis: 'Volwassenen gerangschikt van laagste naar hoogste inkomen →',
    persons: 'personen',
    adults: 'volwassenen',
    perMonth: 'per maand',
    before: 'Vóór belastingen',
    after: 'Na belastingen',
    difference: 'Verschil',
    medianLead: 'Mediaan inkomen na belastingen',
    medianUnit: (year) => `per volwassene per maand, ${year}`,
    averageEach: 'gemiddeld per maand, per persoon',
    eachPile: (n) => `Elke stapel ≈ ${n} personen`,
    resultLead: 'Uw inkomen is hoger dan dat van',
    resultUnit: 'van de volwassenen in België',
    resultEmpty: 'Vul in de vorige stap uw inkomen in om te zien waar u staat.',
    ratioLead: 'De 10% met de hoogste inkomens beschikt over',
    ratioUnit: (after) => `zoveel als de 50% met de laagste inkomens, ${after ? 'na' : 'vóór'} belastingen`,
    received: 'extra ontvangen (uitkeringen, openbare diensten)',
    taken: 'afgenomen (belastingen, bijdragen)',
    bottomLead: (n) => `De 10% met de laagste inkomens (≈ ${n} volwassenen)`,
    bottomUnit: (after) => `gemiddeld per maand, ${after ? 'na' : 'vóór'} belastingen en transfers`,
    onePerFigure: 'volwassenen, één per figuurtje',
    topSummary: (v) =>
      `De ${top(v.share)}: ongeveer ${v.people} volwassenen, met elk gemiddeld ${v.average} per maand, tegenover ${v.median} voor het mediane inkomen.`,
    table: {
      caption: (year) => `Gemiddeld inkomen per groep volwassenen, België ${year}`,
      head: ['Groep', 'Volwassenen', 'Vóór belastingen (EUR per maand)', 'Na belastingen (EUR per maand)'],
    },
  },
}

// ==== /nl/expenditure/ ====
export const expenditure = {
  kicker: 'België · uitgaven van de federale overheid',
  title: 'Waar gaat het geld naartoe?',
  dek: (v) => `In ${v.year} is de federale overheid van plan <strong>${v.total}</strong> uit te geven of over te dragen. Elke
    rechthoek is evenredig met het bedrag.`,
  caption: (v) => `Federale begroting ${v.year} (begrotingscontrole), vereffeningskredieten, en overdrachten aan de gemeenschappen en
    gewesten volgens de bijzondere financieringswet. Exclusief terugbetaling van het kapitaal van de schuld en financiële
    verrichtingen (${v.excluded}).`,

  groups: {
    lsf: 'Gemeenschappen en gewesten',
    social: 'Sociale bescherming en gezondheid',
    dette: 'Rente op de schuld',
    securite: 'Veiligheid en justitie',
    international: 'Europa en internationaal',
    economie: 'Economie, mobiliteit en onderzoek',
    etat: 'Werking van de overheid',
  },
  // \u00ad: where long words may break in small tiles
  sections: {
    lsf: 'Gemeenschappen en gewesten',
    51: 'Overheids\u00adschuld',
    24: 'Sociale zekerheid',
    16: 'Defensie',
    52: 'Europese Unie',
    33: 'Mobiliteit en Vervoer',
    12: 'Justitie',
    17: 'Federale politie',
    '06': 'Beleid en Onder\u00adsteuning (BOSA)',
    18: 'Financiën',
    44: 'Maat\u00adschappe\u00adlijke Integratie',
    13: 'Binnenlandse Zaken',
    14: 'Buitenlandse Zaken',
    32: 'Economie',
    25: 'Volks\u00adgezond\u00adheid',
    19: 'Regie der Gebouwen',
    46: 'Wetenschaps\u00adbeleid',
    '01': 'Dotaties (koninklijke familie, parlement, hoven…)',
    23: 'Werk\u00adgelegenheid',
    '02': 'Kanselarij van de Eerste Minister',
    '07': 'Onafhan\u00adkelijke organen',
  },

  treemap: {
    ofTotal: 'van het totaal',
    detail: 'Bekijk de details',
    click: 'Klik om de details te bekijken',
  },
  table: {
    summary: 'Bekijk de bedragen in een tabel',
    head: ['Post', 'Bedrag', 'Aandeel'],
    total: 'Totaal',
  },

  transfers: {
    part: 'De grootste post',
    title: (v) => `${v.total} voor de gemeenschappen en de gewesten`,
    lede: (v) => `${v.share} van de bedragen gaat via de federale overheid naar de <strong>gemeenschappen</strong>
      (onderwijs, cultuur, kinderbijslag, ouderenzorg…) en de <strong>gewesten</strong>
      (economie, werk, mobiliteit…). De regels zijn vastgelegd in de bijzondere financieringswet.`,
    regions: {
      part: '1 · Gewesten',
      title: (total) => `${total} voor de gewesten`,
      paragraphs: [
        `De <strong>gewesten</strong> ontvangen vooral de gewestelijke opcentiemen op de personenbelasting,
         die de federale overheid voor hun rekening int, en dotaties die verband houden met hun bevoegdheden (werk,
         economie…).`,
      ],
      hint: 'De dikte van elke pijl is evenredig met het bedrag.',
    },
    communities: {
      part: '2 · Gemeenschappen',
      title: (total) => `${total} voor de gemeenschappen`,
      paragraphs: [
        `De <strong>gemeenschappen</strong> ontvangen een deel van de btw en van de personenbelasting, en dotaties voor
         de bevoegdheden die in 2014 zijn overgedragen (kinderbijslag, ouderenzorg…).`,
        `De Vlaamse Gemeenschap en de Franse Gemeenschap staan ook ten dienste van de Brusselaars; in Brussel beheert de
         GGC de aangelegenheden die alle inwoners aanbelangen.`,
      ],
      hint: 'Zelfde schaal als voor de gewesten: de pijlen zijn meer dan twee keer zo dik.',
    },
    caption: (v) => `Overdrachten ${v.year} volgens de bijzondere financieringswet (FOD BOSA): dotaties ingeschreven in de
      uitgavenbegroting, delen van de btw en de personenbelasting, en gewestelijke opcentiemen op de personenbelasting die
      de federale overheid int voor rekening van de gewesten. Basiskaart: Eurostat GISCO. Vlaggen: Wikimedia Commons
      (publiek domein).`,
    federal: 'Federale overheid',
    brussels: 'Brussel',
    commissions: 'GGC, COCOF en VGC',
  },

  entities: {
    'Région flamande': ['Vlaams Gewest', 'inwoners van Vlaanderen'],
    'Région wallonne': ['Waals Gewest', 'inwoners van Wallonië'],
    'Région de Bruxelles-Capitale': ['Brussels Gewest', 'inwoners van Brussel'],
    'Communauté flamande': ['Vlaamse Gemeenschap', 'Vlaanderen + 20% van de Brusselaars'],
    'Communauté française': ['Franse Gemeenschap', 'Wallonië zonder Duitstaligen + 80% van de Brusselaars'],
    'Communauté germanophone': ['Duitstalige Gemeenschap', 'inwoners van de 9 Duitstalige gemeenten'],
    'Commission communautaire commune': ['Gemeenschappelijke Gemeenschapscommissie (GGC)', 'inwoners van Brussel'],
    'Commission communautaire française': ['COCOF', '80% van de Brusselaars'],
    'Commission communautaire flamande': ['VGC', '20% van de Brusselaars'],
  },

  perCapita: {
    title: 'Per inwoner',
    intro: `Elke entiteit ontvangt middelen voor de bevolking die ze bedient. Omdat Brusselaars niet officieel tot een
      gemeenschap behoren, verdelen we hen: 80% voor de Franse Gemeenschap en 20% voor de Vlaamse Gemeenschap,
      de sleutel die de wet toepast tussen de COCOF en de VGC.`,
    groups: {
      communaute: 'Gemeenschappen',
      region: 'Gewesten',
      commission: 'Brusselse gemeenschapscommissies',
    },
    belgianAverage: 'Belgisch gemiddelde',
    brusselsAverage: 'Gemiddelde per Brusselaar',
    inTotal: 'in totaal',
    note: (v) => `De bevoegdheden zijn niet overal dezelfde: in Brussel vallen de kinderbijslag en de ouderenzorg onder de GGC,
      niet onder de Franse of de Vlaamse Gemeenschap. Het bedrag per inwoner van de ene gemeenschap is dus niet
      rechtstreeks vergelijkbaar met dat van een andere. Bevolking op 1 januari ${v.year} (Statbel):
      ${v.population} inwoners.`,
  },

  social: {
    part: 'Zoom',
    title: (v) => `De sociale zekerheid: ${v.total} per jaar`,
    lede: (v) => `In de federale begroting is de sociale zekerheid goed voor ${v.federal}. Dat is echter alleen de bijdrage van
      de staat: de sociale zekerheid heeft eigen ontvangsten en geeft in totaal
      ${{ 2: 'twee', 3: 'drie', 4: 'vier', 5: 'vijf' }[v.times] ?? v.times} keer zoveel uit,
      <strong>${v.total}</strong> in ${v.year}.`,
    flowsTitle: 'Waar het geld vandaan komt, en waar het naartoe gaat',
    name: 'Sociale zekerheid',
    taxes: 'Belastingen',
    groups: { revenus: 'Pensioenen en uitkeringen', sante: 'Gezondheidszorg', autres: 'Overige' },
    items: {
      pensions: ['Rustpensioenen', 'Rustpensioen'],
      survie: ['Overlevingspensioenen', 'Overleving'],
      maladie: ['Ziekte en invaliditeit', 'Ziekte, invalid.'],
      chomage: ['Werkloosheid', 'Werkloosheid'],
      exclusion: ['Andere sociale steun', 'Andere steun'],
      famille: ['Gezin en kinderen', 'Gezin'],
      ambulatoire: ['Ambulante zorg', 'Ambulant'],
      hopitaux: ['Ziekenhuizen', 'Ziekenhuizen'],
      medicaments: ['Geneesmiddelen', 'Medicijnen'],
      sante_autre: ['Andere gezondheidszorg', 'Andere zorg'],
      autres: ['Administratie en overige', 'Administratie'],
    },
    funding: {
      cotisations: ['Sociale bijdragen', 'Bijdragen'],
      etat: ['Overheid', 'Overheid'],
      impots: ['Toegewezen belastingen', 'Belastingen'],
      autres: ['Andere ontvangsten', 'Overige'],
    },
    surplus: 'Overschot',
    caption: (v) => `Ontvangsten en uitgaven van de socialezekerheidsinstellingen in ${v.year} (Eurostat, nationale rekeningen).
      Uitgaven per functie (COFOG-classificatie); geneesmiddelen die in het ziekenhuis worden verstrekt, zijn meegeteld bij
      “Ziekenhuizen”.`,
    paragraphs: (v) => [
      `De rust- en overlevingspensioenen zijn op zich al goed voor ${v.pensions}, ofwel
       ${v.pensionsShare} van de uitgaven. De gezondheidszorg, terugbetaald door het RIZIV, is goed voor ${v.health}.
       De werkloosheid vertegenwoordigt slechts ${v.unemployment}.`,
      `De <strong>sociale bijdragen</strong>, geheven op de lonen en op de inkomens van zelfstandigen,
       financieren ${v.contributionsShare}. De <strong>overheid</strong> voegt daar
       ${v.state} (${v.stateShare}) aan toe. Daarin zitten de
       ${v.federal} van de federale begroting: evenwichtsdotaties, ambtenarenpensioenen… De rest is
       vooral <strong>“alternatieve financiering”</strong>: een deel van de btw, van de roerende
       voorheffing en van andere belastingen dat de federale overheid rechtstreeks aan de sociale zekerheid stort, zonder
       langs haar uitgavenbegroting te gaan (zoals voor de gemeenschappen en de gewesten).`,
    ],
    note: (v) => `Andere bron dan de rest van de pagina: deze cijfers komen van <strong>Eurostat</strong> (nationale
      rekeningen, subsector “socialezekerheidsinstellingen”, ${v.year}), niet uit de federale begroting
      ${v.budgetYear}. Het jaar en de afbakening verschillen enigszins, maar deze gegevens worden in alle Europese landen
      op dezelfde manier opgesteld, waardoor ze later vergeleken kunnen worden.`,
  },

  regions: {
    part: 'Per gewest',
    title: 'Wie ontvangt, wie draagt bij?',
    names: { BE1: 'Brussel', BE2: 'Vlaanderen', BE3: 'Wallonië' },
    text: (v) => `Vlaanderen betaalt ${v.flandersContributions} van de bijdragen en ontvangt
      ${v.flandersBenefits} van de uitkeringen. Wallonië ontvangt
      ${v.walloniaBenefits} van de uitkeringen tegenover ${v.walloniaContributions} van de
      bijdragen. Brussel ontvangt minder dan zijn aandeel in de bevolking: de Brusselse bevolking is jonger en
      ontvangt dus minder pensioenen.`,
    measures: {
      population: ['Bevolking', 'Aandeel in de Belgische bevolking'],
      benefits: ['Ontvangen uitkeringen', 'Aandeel in de ontvangen uitkeringen'],
      contributions: ['Betaalde bijdragen', 'Aandeel in de betaalde bijdragen'],
    },
    receives: 'Ontvangt',
    pays: 'Betaalt',
    balance: 'Saldo',
    balanceNote: 'ontvangen − betaald',
    caption: (v) => `Sociale uitkeringen in geld ontvangen en sociale bijdragen betaald door de huishoudens, volgens het gewest waar
      ze wonen, in ${v.year} (Eurostat, regionale rekeningen van de huishoudens). De uitkeringen omvatten de pensioenen
      (ook die van ambtenaren), de werkloosheid, de ziekte-uitkeringen en de kinderbijslag,
      van alle overheden samen, maar niet de gezondheidszorg. De bijdragen omvatten het werkgeversaandeel.
      Het saldo houdt geen rekening met de belastingen die de rest van de sociale zekerheid financieren.`,
  },

  sources: (v) => `Bronnen: FOD Beleid en Ondersteuning (BOSA), uitgavenbegroting ${v.year} per basisallocatie
    (<a href="https://budget.infocenter.belgium.be/nl">Infocenter begroting</a>) en
    <a href="https://bosa.belgium.be/nl/themas/begroting-en-boek-houding/federale-begroting/federale-financiering-van-andere-2">overdrachten aan de gemeenschappen en gewesten</a>.
    De overdrachten aan de gemeenschappen en gewesten omvatten de delen van de btw en de personenbelasting die hun worden
    gestort, en de gewestelijke opcentiemen op de personenbelasting die de federale overheid voor hun rekening int.
    Bevolking: Statbel, bevolking per gemeente op 1 januari ${v.populationYear}.`,
}
