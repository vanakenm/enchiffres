<script>
  import Treemap from '../lib/Treemap.svelte'
  import PerCapitaBars from '../lib/PerCapitaBars.svelte'
  import FlowMap from '../lib/FlowMap.svelte'
  import Scrolly from '../lib/Scrolly.svelte'
  import SectionIcon from './SectionIcon.svelte'
  import Sankey from '../lib/Sankey.svelte'
  import RegionShares from './RegionShares.svelte'
  import social from '../data/social_security_be.json'
  import map from '../data/belgium_map.json'
  import {
    year, sections, total, excludedTotal, groups,
    population, entities, lsfTotal, perCapitaGroups, lsfAverage,
  } from './data.js'
  import { bn, int, percent } from '../lib/format.js'
  import LangBar from '../lib/LangBar.svelte'
  import { t, url } from '../i18n/index.js'

  const c = t.expenditure

  const colors = {
    lsf: 'var(--series-2)',
    social: 'var(--series-1)',
    dette: 'var(--series-3)',
    securite: 'var(--series-8)',
    international: 'var(--eu-blue)',
    economie: 'var(--series-4)',
    etat: 'var(--neutral)',
    // map and per-inhabitant chart
    communaute: 'var(--series-2)',
    region: 'var(--series-7)',
  }
  // the EU blue is too dark for black text
  const inks = { international: '#ffffff' }
  const pct = (v) => percent(v / total)

  // two treemap tiles lead to their section below
  let lsfSection = $state()
  let socialSection = $state()
  const goTo = (tile) =>
    (tile.id === 'lsf' ? lsfSection : socialSection).scrollIntoView({ behavior: 'smooth' })

  // ---- social security (Eurostat) ----
  const federalSocial = sections.find((s) => s.id === '24').value
  const socialColors = {
    revenus: 'var(--series-1)', sante: 'var(--series-5)', autres: 'var(--neutral)',
    cotisations: 'var(--series-7)', etat: 'var(--series-4)', impots: 'var(--series-3)',
  }
  // Sankey: funding on the left, spending on the right (cash benefits, then health, then the rest)
  const ORDER = { revenus: 0, sante: 1, autres: 2 }
  const sankeySources = social.funding.map((f) => ({
    id: `in-${f.id}`, name: c.social.funding[f.id][0], short: c.social.funding[f.id][1], value: f.value,
    color: socialColors[f.id] ?? 'var(--neutral)',
  }))
  const balance = social.revenue - social.total
  const sankeyTargets = [
    ...[...social.items]
      .sort((a, b) => ORDER[a.group] - ORDER[b.group] || b.value - a.value)
      .map((i, idx, all) => ({
        id: `out-${i.id}`, name: c.social.items[i.id][0], short: c.social.items[i.id][1], value: i.value,
        color: socialColors[i.group],
        gapBefore: idx > 0 && all[idx - 1].group !== i.group,
      })),
    ...(balance > 0
      ? [{ id: 'out-solde', name: c.social.surplus, value: balance, color: 'var(--grid)', gapBefore: true }]
      : []),
  ]
  const socialItem = (id) => social.items.find((i) => i.id === id).value
  const healthTotal = social.items.filter((i) => i.group === 'sante').reduce((s, i) => s + i.value, 0)
  const fundingItem = (id) => social.funding.find((f) => f.id === id).value
  // per region (Eurostat regional accounts)
  const reg = social.regions
  const regionBy = (id) => reg.items.find((r) => r.id === id)
  const regionShare = (id, k) => percent(regionBy(id)[k] / reg.items.reduce((s, r) => s + r[k], 0))
  const regionColors = { population: 'var(--neutral)', benefits: 'var(--series-1)', contributions: 'var(--series-7)' }
  const pensions = socialItem('pensions') + socialItem('survie')
  // formatted values for the texts (src/i18n)
  const socialValues = {
    year: social.year,
    budgetYear: year,
    total: bn(social.total),
    federal: bn(federalSocial),
    times: Math.round(social.total / federalSocial),
    pensions: bn(pensions),
    pensionsShare: percent(pensions / social.total),
    health: bn(healthTotal),
    unemployment: bn(socialItem('chomage')),
    contributionsShare: percent(fundingItem('cotisations') / social.revenue),
    state: bn(fundingItem('etat')),
    stateShare: percent(fundingItem('etat') / social.revenue),
  }
  const regionValues = {
    flandersContributions: regionShare('BE2', 'contributions'),
    flandersBenefits: regionShare('BE2', 'benefits'),
    walloniaContributions: regionShare('BE3', 'contributions'),
    walloniaBenefits: regionShare('BE3', 'benefits'),
  }

  // ---- map of the transfers: regions first, then communities ----
  // scrolly steps over the map: 0 = regions, 1 = communities
  // dev only: ?map=1 pins the second step, no scrolling
  const devParams = import.meta.env.DEV ? new URLSearchParams(location.search) : new URLSearchParams()
  const pinnedStep = devParams.has('map') ? Number(devParams.get('map')) : null
  let mapIndex = $state(pinnedStep ?? 0)
  const mapStep = $derived(mapIndex >= 1 ? 'communautes' : 'regions')

  const byName = Object.fromEntries(entities.map((e) => [e.id, e]))
  const at = (shape) => map.shapes[shape].centroid
  // flags: the lion for Flanders (region and community), the rooster for Wallonia and the French
  // Community, the iris for Brussels, the German-speaking Community's own flag
  const FLAG = {
    flandre: '/flags/flandre.svg',
    wallonie: '/flags/wallonie.svg',
    bruxelles: '/flags/bruxelles.svg',
    germanophone: '/flags/germanophone.svg',
  }
  const flow = (name, shape, label, anchor) => ({
    id: name,
    name: byName[name].name,
    value: byName[name].value,
    perCapita: byName[name].perCapita,
    target: at(shape),
    flag: FLAG[shape],
    label,
    anchor,
  })
  const brusselsCommissions = entities.filter((e) => e.subgroup === 'commission')
  const regionFlows = [
    flow('Région flamande', 'flandre', [40, 40], 'start'),
    flow('Région wallonne', 'wallonie', [430, 592], 'start'),
    flow('Région de Bruxelles-Capitale', 'bruxelles', [330, 290], 'end'),
  ]
  const communityFlows = [
    flow('Communauté flamande', 'flandre', [40, 40], 'start'),
    flow('Communauté française', 'wallonie', [430, 592], 'start'),
    flow('Communauté germanophone', 'germanophone', [800, 445], 'end'),
    {
      id: 'commissions',
      name: c.transfers.brussels,
      value: brusselsCommissions.reduce((s, e) => s + e.value, 0),
      detail: c.transfers.commissions,
      target: at('bruxelles'),
      flag: FLAG.bruxelles,
      label: [330, 290],
      anchor: 'end',
    },
  ]
  const flows = $derived(mapStep === 'regions' ? regionFlows : communityFlows)
  const flowMax = Math.max(...entities.map((e) => e.value))
  const regionsTotal = regionFlows.reduce((s, f) => s + f.value, 0)
  const communitiesTotal = communityFlows.reduce((s, f) => s + f.value, 0)
</script>

<header class="intro">
  <LangBar />
  <a class="home" href={url('/')} aria-label={t.common.home}><img src="/logo.svg" alt="" width="45" height="30" /></a>
  <p class="kicker">{c.kicker}</p>
  <h1>{c.title}</h1>
  <p class="dek">{@html c.dek({ year, total: bn(total) })}</p>
</header>

{#snippet mapCard(texts, total)}
  <div class="card">
    <p class="part">{texts.part}</p>
    <h3>{texts.title(bn(total))}</h3>
    {#each texts.paragraphs as html}
      <p>{@html html}</p>
    {/each}
    <p class="hint">{texts.hint}</p>
  </div>
{/snippet}

<main>
  <figure>
    <ul class="legend">
      {#each groups as g (g.id)}
        <li><span class="swatch" style:background={colors[g.id]}></span>{g.label}</li>
      {/each}
    </ul>
    <Treemap items={sections} {total} {colors} {inks} drillable={new Set(['lsf', '24'])} onselect={goTo}>
      {#snippet icon({ id, size })}<SectionIcon {id} {size} />{/snippet}
    </Treemap>
    <figcaption>{c.caption({ year, excluded: bn(excludedTotal) })}</figcaption>
  </figure>

  <details>
    <summary>{c.table.summary}</summary>
    <table>
      <thead>
        <tr>{#each c.table.head as h}<th scope="col">{h}</th>{/each}</tr>
      </thead>
      <tbody>
        {#each sections as s (s.id)}
          <tr>
            <th scope="row"><span class="swatch" style:background={colors[s.group]}></span>{s.name}</th>
            <td>{bn(s.value)}</td>
            <td>{pct(s.value)}</td>
          </tr>
        {/each}
      </tbody>
      <tfoot>
        <tr><th scope="row">{c.table.total}</th><td>{bn(total)}</td><td>{percent(1)}</td></tr>
      </tfoot>
    </table>
  </details>

  <section class="transfers" bind:this={lsfSection} id="communautes-regions">
    <p class="part">{c.transfers.part}</p>
    <h2>{c.transfers.title({ total: bn(lsfTotal) })}</h2>
    <p class="lede">{@html c.transfers.lede({ share: pct(lsfTotal) })}</p>

    <Scrolly bind:step={mapIndex} enabled={pinnedStep == null}>
      {#snippet graphic()}
        <div class="map-area">
          <FlowMap
            {flows}
            key={mapStep}
            max={flowMax}
            color={mapStep === 'regions' ? 'var(--series-7)' : 'var(--series-2)'}
            tint={mapStep === 'regions' ? '#e9e5fb' : '#fde6da'}
          />
        </div>
      {/snippet}

      <div class="step" class:active={mapStep === 'regions'}>
        {@render mapCard(c.transfers.regions, regionsTotal)}
      </div>

      <div class="step" class:active={mapStep === 'communautes'}>
        {@render mapCard(c.transfers.communities, communitiesTotal)}
      </div>
    </Scrolly>
    <p class="map-caption">{@html c.transfers.caption({ year })}</p>
  </section>

  <section class="per-capita">
    <h2>{c.perCapita.title}</h2>
    <p class="intro-text">{@html c.perCapita.intro}</p>
    <PerCapitaBars items={entities} groups={perCapitaGroups} averages={lsfAverage} {colors} />
    <p class="note">{@html c.perCapita.note({ year: population.year, population: int(population.total) })}</p>
  </section>

  <section class="social" bind:this={socialSection} id="securite-sociale">
    <p class="part">{c.social.part}</p>
    <h2>{c.social.title(socialValues)}</h2>
    <p class="lede">{@html c.social.lede(socialValues)}</p>

    <h3>{c.social.flowsTitle}</h3>
    <ul class="legend">
      <li><span class="swatch" style:background={socialColors.cotisations}></span>{c.social.funding.cotisations[0]}</li>
      <li><span class="swatch" style:background={socialColors.etat}></span>{c.social.funding.etat[0]}</li>
      <li><span class="swatch" style:background={socialColors.impots}></span>{c.social.taxes}</li>
      {#each ['revenus', 'sante', 'autres'] as id (id)}
        <li><span class="swatch" style:background={socialColors[id]}></span>{c.social.groups[id]}</li>
      {/each}
    </ul>
    <Sankey sources={sankeySources} targets={sankeyTargets} center={{ name: c.social.name }} />
    <p class="caption">{@html c.social.caption(socialValues)}</p>
    {#each c.social.paragraphs(socialValues) as html}
      <p class="text">{@html html}</p>
    {/each}
    <div class="slide">
      <p class="part">{c.regions.part}</p>
      <h3>{c.regions.title}</h3>
      <p class="text">{@html c.regions.text(regionValues)}</p>
      <RegionShares items={reg.items} colors={regionColors} />
      <p class="caption">{c.regions.caption({ year: reg.year })}</p>
    </div>

    <p class="note">{@html c.social.note(socialValues)}</p>
  </section>
</main>

<footer class="outro">
  <p><a class="home-link" href={url('/')}><img src="/logo.svg" alt="" width="27" height="18" /> ← enchiffres.be</a></p>
  <p>{@html c.sources({ year, populationYear: population.year })}</p>
</footer>

<style>
  .intro,
  main,
  .outro {
    max-width: 72rem;
    margin: 0 auto;
    padding: 0 max(1.5rem, 4vw);
  }
  .intro {
    padding-top: 10vh;
    padding-bottom: 2rem;
  }
  .home img {
    display: block;
    width: 45px;
    height: auto;
    margin-bottom: 1.2rem;
  }
  .kicker {
    text-transform: uppercase;
    letter-spacing: 0.12em;
    font-size: 0.8rem;
    color: var(--text-secondary);
    margin: 0;
  }
  h1 {
    font-family: var(--serif);
    font-size: clamp(2.8rem, 8vw, 5rem);
    line-height: 1;
    letter-spacing: -0.02em;
    margin: 0.4rem 0 1rem;
  }
  .dek {
    font-size: 1.3rem;
    max-width: 36rem;
    margin: 0;
  }

  figure {
    margin: 0;
  }
  .legend {
    list-style: none;
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem 1.4rem;
    margin: 0 0 0.8rem;
    padding: 0;
    font-size: 0.9rem;
    color: var(--text-secondary);
  }
  .legend li {
    display: flex;
    align-items: center;
  }
  .swatch {
    display: inline-block;
    width: 0.8rem;
    height: 0.8rem;
    border-radius: 3px;
    margin-right: 0.45rem;
    flex: none;
  }
  figcaption {
    margin-top: 0.8rem;
    font-size: 0.85rem;
    color: var(--text-secondary);
    max-width: 48rem;
  }

  /* map sits right of the cards on wide screens */
  .map-area {
    position: absolute;
    inset: 4vh 0 4vh calc(min(400px, 34vw) + 4vw);
    display: grid;
    place-items: center;
  }
  .map-area :global(.flowmap) {
    max-width: min(760px, 88svh);
  }
  .step {
    min-height: 100vh;
    display: flex;
    align-items: center;
  }
  .step:last-child {
    min-height: 120vh;
  }
  .card {
    pointer-events: auto;
    width: min(400px, 34vw);
    background: var(--surface-1);
    border: 1px solid var(--grid);
    border-radius: 10px;
    box-shadow: 0 6px 24px rgb(0 0 0 / 0.06);
    padding: 1.25rem 1.4rem;
    opacity: 0.35;
    transition: opacity 400ms;
  }
  .step.active .card {
    opacity: 1;
  }
  .card .part {
    margin: 0;
    text-transform: uppercase;
    letter-spacing: 0.12em;
    font-size: 0.75rem;
    color: var(--text-secondary);
  }
  .card h3 {
    font-family: var(--serif);
    font-size: 1.6rem;
    line-height: 1.15;
    margin: 0.2rem 0 0.8rem;
  }
  .card p {
    margin: 0 0 0.75rem;
  }
  .card p:last-child {
    margin-bottom: 0;
  }
  .hint {
    font-size: 0.85rem;
    color: var(--text-secondary);
  }
  .map-caption {
    max-width: 48rem;
    font-size: 0.85rem;
    color: var(--text-secondary);
    margin: 0 0 1rem;
  }
  /* narrow screens: map full width at the top, cards float over the lower part */
  @media (max-width: 800px) {
    .map-area {
      inset: 2vh 0 38vh 0;
    }
    .step {
      align-items: flex-end;
      padding-bottom: 6vh;
      justify-content: center;
    }
    .card {
      width: min(92vw, 420px);
    }
    .hint {
      display: none;
    }
  }
  .transfers {
    margin-top: 5rem;
    scroll-margin-top: 2rem;
  }
  .transfers > .part {
    margin: 0;
    text-transform: uppercase;
    letter-spacing: 0.12em;
    font-size: 0.75rem;
    color: var(--text-secondary);
  }
  .lede {
    max-width: 44rem;
    margin: 0;
  }
  .per-capita {
    margin-top: 3rem;
  }
  .social {
    margin-top: 6rem;
    scroll-margin-top: 2rem;
  }
  .social > .part {
    margin: 0;
    text-transform: uppercase;
    letter-spacing: 0.12em;
    font-size: 0.75rem;
    color: var(--text-secondary);
  }
  .social h3 {
    font-family: var(--serif);
    font-size: 1.4rem;
    margin: 2.5rem 0 1rem;
  }
  .slide {
    margin-top: 3.5rem;
    padding: 2rem 2.2rem;
    border-radius: 12px;
    background: var(--surface-raised, #f6f6f4);
  }
  .slide > .part {
    margin: 0;
    text-transform: uppercase;
    letter-spacing: 0.12em;
    font-size: 0.75rem;
    color: var(--text-secondary);
  }
  .slide h3 {
    margin-top: 0.3rem;
  }
  .slide .text {
    margin-bottom: 1.6rem;
  }
  @media (max-width: 800px) {
    .slide {
      padding: 1.4rem 1rem;
      margin-inline: -0.5rem;
    }
  }
  .social .caption {
    font-size: 0.85rem;
    color: var(--text-secondary);
    max-width: 48rem;
    margin: 0.5rem 0 0;
  }
  .social .text {
    max-width: 44rem;
    margin: 1.2rem 0 0;
  }
  h2 {
    font-family: var(--serif);
    font-size: 1.8rem;
    margin: 0 0 0.6rem;
  }
  .intro-text,
  .note {
    max-width: 44rem;
  }
  .intro-text {
    margin: 0 0 1.8rem;
  }
  .note {
    margin: 1.5rem 0 0;
    font-size: 0.85rem;
    color: var(--text-secondary);
  }

  details {
    margin: 2rem 0 0;
  }
  summary {
    cursor: pointer;
    color: var(--series-1);
  }
  table {
    margin-top: 1rem;
    border-collapse: collapse;
    width: 100%;
    max-width: 40rem;
    font-size: 0.9rem;
  }
  th,
  td {
    padding: 0.35rem 0.6rem;
    border-bottom: 1px solid var(--grid);
    text-align: left;
    font-weight: normal;
  }
  td {
    text-align: right;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  thead th {
    color: var(--text-secondary);
    font-size: 0.8rem;
  }
  thead th:not(:first-child) {
    text-align: right;
  }
  tfoot th,
  tfoot td {
    font-weight: 600;
    border-bottom: none;
  }
  tbody th {
    display: flex;
    align-items: center;
  }

  .outro {
    padding-top: 3rem;
    padding-bottom: 4rem;
    font-size: 0.85rem;
    color: var(--text-secondary);
    max-width: 72rem;
  }
  .outro :global(a) {
    color: inherit;
  }
  .home-link {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
  }
</style>
