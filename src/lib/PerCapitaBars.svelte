<script>
  import { eur, bn, people } from './format.js'
  import { t } from '../i18n/index.js'

  /**
   * Horizontal bars of € per inhabitant, one block per group, with the group's
   * Belgian average as a reference tick.
   * @type {{
   *   items: {id: string, name: string, group: string, value: number, population: number, serves: string, perCapita: number}[],
   *   groups: {id: string, label: string, averageLabel?: string}[],
   *   averages: Record<string, number>,
   *   colors: Record<string, string>,
   * }}
   */
  let { items, groups, averages, colors } = $props()

  // one scale for every bar so groups can be compared too
  const max = $derived(Math.max(...items.map((d) => d.perCapita), ...Object.values(averages)))
  const x = (v) => `${(v / max) * 100}%`

  let hovered = $state(null)
</script>

<div class="bars">
  {#each groups as g (g.id)}
    {@const rows = items.filter((d) => (d.subgroup ?? d.group) === g.id).sort((a, b) => b.perCapita - a.perCapita)}
    <section>
      <h3>{g.label}</h3>
      <div role="list">
      {#each rows as d (d.id)}
        <div
          class="row"
          class:dim={hovered && hovered !== d.id}
          role="listitem"
          onpointerenter={() => (hovered = d.id)}
          onpointerleave={() => (hovered = null)}
        >
          <div class="label">
            <span class="name">{d.name}</span>
            <span class="sub">{people(d.population)} {t.common.inhabitants} ({d.serves})</span>
          </div>
          <div class="track">
            <div class="bar" style:width={x(d.perCapita)} style:background={colors[d.group]}></div>
            <div class="avg" style:left={x(averages[g.id])} aria-hidden="true"></div>
          </div>
          <div class="value">
            <strong>{eur(d.perCapita)}</strong>
            <span class="sub">{bn(d.value)} {t.expenditure.perCapita.inTotal}</span>
          </div>
        </div>
      {/each}
      </div>
      <p class="avg-note">
        <span class="avg-key" aria-hidden="true"></span>
        {g.averageLabel ?? t.common.mean}{t.common.colon}{eur(averages[g.id])} {t.common.perInhabitant}
      </p>
    </section>
  {/each}
</div>

<style>
  .bars {
    display: grid;
    gap: 2rem;
  }
  h3 {
    font-size: 0.8rem;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    color: var(--text-secondary);
    font-weight: 600;
    margin: 0 0 0.6rem;
  }
  .row {
    display: grid;
    grid-template-columns: minmax(10rem, 17rem) 1fr 8.5rem;
    gap: 1rem;
    align-items: center;
    padding: 0.45rem 0;
    border-bottom: 1px solid var(--grid);
    transition: opacity 150ms;
  }
  .row.dim {
    opacity: 0.5;
  }
  .label,
  .value {
    display: grid;
    line-height: 1.25;
  }
  .name {
    font-weight: 600;
    font-size: 0.95rem;
  }
  .sub {
    font-size: 0.78rem;
    color: var(--text-secondary);
  }
  .value {
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
  .track {
    position: relative;
    height: 18px;
  }
  .bar {
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    border-radius: 0 4px 4px 0; /* rounded at the data end, square at the baseline */
  }
  .avg {
    position: absolute;
    top: -5px;
    bottom: -5px;
    width: 2px;
    margin-left: -1px;
    background: var(--text-primary);
  }
  .avg-note {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin: 0.6rem 0 0;
    font-size: 0.8rem;
    color: var(--text-secondary);
  }
  .avg-key {
    width: 2px;
    height: 14px;
    background: var(--text-primary);
  }

  @media (max-width: 640px) {
    .row {
      grid-template-columns: 1fr auto;
      gap: 0.3rem 1rem;
    }
    .track {
      grid-column: 1 / -1;
      grid-row: 2;
    }
  }
</style>
