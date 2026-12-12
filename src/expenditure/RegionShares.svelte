<script>
  import { bn, eur, int, percent } from '../lib/format.js'
  import { t } from '../i18n/index.js'

  const c = t.expenditure.regions

  /**
   * One row per region: its share of the population, of the benefits received and of the
   * contributions paid, as bars on one shared scale, plus per-inhabitant amounts and the balance.
   * @type {{ items: {id: string, name: string, benefits: number, contributions: number, population: number}[],
   *          colors: {population: string, benefits: string, contributions: string} }}
   */
  let { items, colors } = $props()

  const sum = (k) => items.reduce((s, d) => s + d[k], 0)
  const totals = $derived({ population: sum('population'), benefits: sum('benefits'), contributions: sum('contributions') })
  const rows = $derived(
    items.map((d) => ({
      ...d,
      share: {
        population: d.population / totals.population,
        benefits: d.benefits / totals.benefits,
        contributions: d.contributions / totals.contributions,
      },
    })),
  )
  const max = $derived(Math.max(...rows.flatMap((r) => Object.values(r.share))))

  const MEASURES = ['population', 'benefits', 'contributions'].map((id) => ({
    id,
    label: c.measures[id][0],
    legend: c.measures[id][1],
  }))
  const signed = (v) => (v >= 0 ? '+' : '−') + bn(Math.abs(v))
</script>

<ul class="legend">
  {#each MEASURES as m (m.id)}
    <li><span class="swatch" style:background={colors[m.id]}></span>{m.legend}</li>
  {/each}
</ul>

<div class="rows">
  {#each rows as r (r.id)}
    <article class="row">
      <header>
        <h4>{c.names[r.id]}</h4>
        <p>{int(Math.round(r.population / 1000) * 1000)} {t.common.inhabitants}</p>
      </header>

      <div class="bars">
        {#each MEASURES as m (m.id)}
          <div class="bar-line">
            <span class="bar-label">{m.label}</span>
            <span class="track">
              <span
                class="bar"
                style:width="{(r.share[m.id] / max) * 100}%"
                style:background={colors[m.id]}
                title="{m.label}{t.common.colon}{percent(r.share[m.id])}"
              ></span>
            </span>
            <span class="bar-value">{percent(r.share[m.id])}</span>
          </div>
        {/each}
      </div>

      <dl class="figures">
        <div>
          <dt>{c.receives}</dt>
          <dd>{bn(r.benefits)}<small>{eur(r.benefits / r.population)} / {t.common.inhabitant}</small></dd>
        </div>
        <div>
          <dt>{c.pays}</dt>
          <dd>{bn(r.contributions)}<small>{eur(r.contributions / r.population)} / {t.common.inhabitant}</small></dd>
        </div>
        <div>
          <dt>{c.balance}</dt>
          <dd class:positive={r.benefits > r.contributions}>
            {signed(r.benefits - r.contributions)}<small>{c.balanceNote}</small>
          </dd>
        </div>
      </dl>
    </article>
  {/each}
</div>

<style>
  .legend {
    list-style: none;
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem 1.4rem;
    margin: 0 0 1rem;
    padding: 0;
    font-size: 0.9rem;
    color: var(--text-secondary);
  }
  .legend li {
    display: flex;
    align-items: center;
    gap: 0.45rem;
  }
  .swatch {
    width: 0.8rem;
    height: 0.8rem;
    border-radius: 3px;
  }
  .rows {
    display: grid;
    gap: 0;
  }
  .row {
    display: grid;
    grid-template-columns: 9rem 1fr 19rem;
    gap: 1.5rem;
    align-items: center;
    padding: 1.1rem 0;
    border-top: 1px solid var(--grid);
  }
  .row:last-child {
    border-bottom: 1px solid var(--grid);
  }
  h4 {
    margin: 0;
    font-family: var(--serif);
    font-size: 1.25rem;
  }
  header p {
    margin: 0.2rem 0 0;
    font-size: 0.8rem;
    color: var(--text-secondary);
  }
  .bars {
    display: grid;
    gap: 4px;
  }
  .bar-line {
    display: grid;
    grid-template-columns: 9rem 1fr 3rem;
    align-items: center;
    gap: 0.6rem;
    font-size: 0.8rem;
  }
  .bar-label {
    color: var(--text-secondary);
  }
  .track {
    height: 12px;
  }
  .bar {
    display: block;
    height: 100%;
    min-width: 2px;
    border-radius: 0 4px 4px 0;
  }
  .bar-value {
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    text-align: right;
  }
  .figures {
    margin: 0;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 0.8rem;
  }
  dt {
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--text-secondary);
  }
  dd {
    margin: 0.15rem 0 0;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
  dd small {
    display: block;
    font-weight: 400;
    font-size: 0.75rem;
    color: var(--text-secondary);
  }
  @media (max-width: 800px) {
    .row {
      grid-template-columns: 1fr;
      gap: 0.7rem;
    }
    .bar-line {
      grid-template-columns: 8rem 1fr 2.6rem;
    }
  }
</style>
