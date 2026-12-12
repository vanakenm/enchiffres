<script>
  import Scrolly from './lib/Scrolly.svelte'
  import DistributionChart from './lib/DistributionChart.svelte'
  import TopView from './lib/TopView.svelte'
  import { year, mean, median, top1Average, levels, tax } from './lib/data.js'
  import { eur, people, dec1, percent } from './lib/format.js'
  import LangBar from './lib/LangBar.svelte'
  import { t, url } from './i18n/index.js'

  const c = t.inequalities

  // One scene per scroll step, in order. The chart only knows scene names, so steps can be
  // inserted or reordered here without touching it. `S.median` etc. give each step's index.
  const scenes = [
    // Partie 1 · Répartition du revenu en Belgique
    'median', 'mean', 'zoom1', 'zoom2', 'zoom3', 'zoom4',
    // Partie 2 · Où vous vous situez
    'input', 'result',
    // Partie 3 · Impôts et redistribution
    'pretax', 'posttax', 'bottom-pre', 'bottom-post',
  ]
  const S = Object.fromEntries(scenes.map((s, i) => [s, i]))

  // dev only: ?step=6&income=42000 (or ?scene=result&income=42000) pins a slide, no scrolling
  const params = import.meta.env.DEV ? new URLSearchParams(location.search) : new URLSearchParams()
  const pinned = params.has('scene') ? S[params.get('scene')] : params.has('step') ? Number(params.get('step')) : null

  let step = $state(pinned ?? -1)
  const scene = $derived(scenes[step] ?? 'intro')
  let amount = $state(params.has('income') ? Number(params.get('income')) : null) // what the reader typed
  let period = $state(params.has('income') ? 'year' : 'month') // 'month' | 'year'
  // the chart works in EUR per month
  const income = $derived(amount > 0 ? (period === 'month' ? amount : amount / 12) : null)

  // The zoom on the top is shown as people + coins (TopView) in place of the chart.
  // dev only: ?zoom=chart brings back the zoom inside the chart, to compare.
  const ZOOMS = { zoom1: 1, zoom2: 2, zoom3: 3, zoom4: 4 }
  const zoomInChart = params.get('zoom') === 'chart'
  const topLevel = $derived(zoomInChart ? 0 : (ZOOMS[scene] ?? 0))
  let lastTopLevel = $state(1) // TopView keeps its last level while hidden
  $effect(() => {
    if (topLevel) lastTopLevel = topLevel
  })
  // while TopView shows, the chart stays on the full view behind it
  // (the chart's own zoom stops at 0.01%: it shows zoom4 as zoom3)
  const chartScene = $derived(topLevel ? 'mean' : scene === 'zoom4' ? 'zoom3' : scene)

  // formatted values for the texts of each scene (src/i18n)
  const zoomValues = (people_, average) => ({
    people: people(people_),
    average: eur(average),
    times: Math.round(average / median),
  })
  const values = {
    median: { year, median: eur(median) },
    mean: { mean: eur(mean), top1: eur(top1Average) },
    zoom1: zoomValues(levels[1].people, levels[1].parentAverage),
    zoom2: zoomValues(levels[2].people, levels[2].parentAverage),
    zoom3: zoomValues(levels[3].people, levels[3].parentAverage),
    zoom4: zoomValues(levels[3].peoplePerPile, levels[3].piles.at(-1).average),
    pretax: { ratioPre: dec1(tax.ratio.pre) },
    posttax: {
      bottom50Pre: percent(tax.bottom50Share.pre),
      bottom50Post: percent(tax.bottom50Share.post),
      top10Pre: percent(tax.top10Share.pre),
      top10Post: percent(tax.top10Share.post),
      breakEven: percent(tax.breakEven / 100),
      mean: eur(mean),
    },
    'bottom-pre': { people: people(tax.bottom10People), pre: eur(tax.bottom10Average.pre) },
    'bottom-post': {
      post: eur(tax.bottom10Average.post),
      times: Math.round(tax.bottom10Average.post / tax.bottom10Average.pre),
    },
  }
</script>

{#if pinned == null}
<header class="intro">
  <LangBar />
  <a class="home" href={url('/')} aria-label={t.common.home}><img src="/logo.svg" alt="" width="45" height="30" /></a>
  <p class="kicker">{c.kicker}</p>
  <h1>{c.title}</h1>
  <p class="dek">{c.dek}</p>
  <p class="scroll-hint" aria-hidden="true">{c.scroll}</p>
</header>
{/if}

{#snippet section(n)}
  <header class="section">
    <p class="part">{c.part(n)}</p>
    <h2>{c.parts[n - 1]}</h2>
  </header>
{/snippet}

<!-- the text of one scene; `text` picks another text than the scene's own -->
{#snippet card(id, text = id)}
  <div class="card">
    {#each c.scenes[text](values[id]) as html}
      <p>{@html html}</p>
    {/each}
    {#if c.hints[id]}<p class="hint">{c.hints[id]}</p>{/if}
  </div>
{/snippet}

<Scrolly bind:step enabled={pinned == null}>
  {#snippet graphic()}
    <div class="chart-area">
      <div class="layer" class:hidden={topLevel > 0}>
        <DistributionChart scene={chartScene} {income} />
      </div>
      <div class="layer" class:hidden={!topLevel}>
        <TopView level={lastTopLevel} />
      </div>
    </div>
  {/snippet}

  <!-- ============ Partie 1 · Répartition du revenu en Belgique ============ -->
  <div class="step" class:active={step === S.median}>
    <div class="stack">
      {@render section(1)}
      {@render card('median')}
    </div>
  </div>

  <div class="step" class:active={step === S.mean}>
    {@render card('mean')}
  </div>

  <!-- zoom on the top: people + coins (TopView) -->
  <div class="step" class:active={step === S.zoom1}>
    {@render card('zoom1')}
  </div>

  <div class="step" class:active={step === S.zoom2}>
    {@render card('zoom2')}
  </div>

  <div class="step" class:active={step === S.zoom3}>
    {@render card('zoom3')}
  </div>

  <div class="step" class:active={step === S.zoom4}>
    {@render card('zoom4')}
  </div>

  <!-- ============ Partie 2 · Où vous vous situez ============ -->
  <div class="step" class:active={step === S.input}>
    <div class="stack">
      {@render section(2)}
      <div class="card">
        <label for="income"><strong>{c.form.label}</strong></label>
        <p class="hint">{c.form.hint}</p>
        <div class="income-input">
          <input id="income" type="number" min="0" step="100" inputmode="numeric" placeholder={c.form.placeholder} bind:value={amount} />
          <span class="unit">€</span>
          <div class="toggle" role="radiogroup" aria-label={c.form.period}>
            <button type="button" role="radio" aria-checked={period === 'month'} class:on={period === 'month'} onclick={() => (period = 'month')}>{c.form.month}</button>
            <button type="button" role="radio" aria-checked={period === 'year'} class:on={period === 'year'} onclick={() => (period = 'year')}>{c.form.year}</button>
          </div>
        </div>
        {#if income}<p class="hint">{period === 'month' ? c.form.asYear(eur(income * 12)) : c.form.asMonth(eur(income))}</p>{/if}
      </div>
    </div>
  </div>

  <div class="step" class:active={step === S.result}>
    {@render card('result', income ? 'result' : 'resultEmpty')}
  </div>

  <!-- ============ Partie 3 · Impôts et redistribution ============ -->
  <div class="step" class:active={step === S.pretax}>
    <div class="stack">
      {@render section(3)}
      {@render card('pretax')}
    </div>
  </div>

  <div class="step" class:active={step === S.posttax}>
    {@render card('posttax')}
  </div>

  <div class="step" class:active={step === S['bottom-pre']}>
    {@render card('bottom-pre')}
  </div>

  <div class="step" class:active={step === S['bottom-post']}>
    {@render card('bottom-post')}
  </div>
</Scrolly>

<footer class="outro">
  <p><a class="home-link" href={url('/')}><img src="/logo.svg" alt="" width="27" height="18" /> ← enchiffres.be</a></p>
  <p>{c.source({ year })}</p>
</footer>

<style>
  .intro {
    min-height: 90vh;
    display: grid;
    align-content: center;
    padding: 0 max(1.5rem, 8vw);
  }
  .home img {
    display: block;
    width: 45px;
    height: auto;
    margin-bottom: 1.2rem;
  }
  .home-link {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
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
    font-size: clamp(2.8rem, 8vw, 6rem);
    line-height: 1;
    letter-spacing: -0.02em;
    margin: 0.4rem 0 1rem;
    color: var(--text-primary);
  }
  .dek {
    font-size: 1.3rem;
    max-width: 32rem;
    margin: 0;
  }
  .scroll-hint {
    margin-top: 4rem;
    color: var(--text-secondary);
    font-size: 0.9rem;
  }

  /* chart sits right of the cards on wide screens */
  .chart-area {
    position: absolute;
    inset: 6vh 3vw 4vh calc(min(400px, 34vw) + 5vw);
  }
  /* chart and TopView share the area and crossfade */
  .layer {
    position: absolute;
    inset: 0;
    transition: opacity 700ms;
  }
  .layer.hidden {
    opacity: 0;
    pointer-events: none;
  }

  .step {
    min-height: 100vh;
    display: flex;
    align-items: center;
    padding: 0 3vw;
  }
  .step:last-child {
    min-height: 130vh; /* leave the final state on screen for a while */
  }
  /* section opener: title above the first card of each part */
  .stack {
    display: grid;
    gap: 1rem;
  }
  .section {
    width: min(400px, 34vw);
  }
  .section .part {
    margin: 0;
    text-transform: uppercase;
    letter-spacing: 0.12em;
    font-size: 0.75rem;
    color: var(--text-secondary);
  }
  .section h2 {
    margin: 0.2rem 0 0;
    font-family: var(--serif);
    font-size: clamp(1.7rem, 3vw, 2.4rem);
    line-height: 1.1;
    letter-spacing: -0.01em;
    color: var(--text-primary);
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

  .income-input {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
    margin: 0.5rem 0 0.75rem;
  }
  input {
    width: 8.5rem;
    font: inherit;
    font-size: 1.4rem;
    font-variant-numeric: tabular-nums;
    padding: 0.35rem 0.6rem;
    border: 1.5px solid var(--axis);
    border-radius: 6px;
    background: var(--surface-1);
    color: var(--text-primary);
  }
  input:focus {
    outline: 2px solid var(--series-1);
    outline-offset: 1px;
  }
  .unit {
    font-size: 1.3rem;
    color: var(--text-secondary);
  }
  .toggle {
    display: inline-flex;
    border: 1.5px solid var(--axis);
    border-radius: 6px;
    overflow: hidden;
  }
  .toggle button {
    font: inherit;
    font-size: 0.85rem;
    border: 0;
    padding: 0.4rem 0.7rem;
    background: transparent;
    color: var(--text-secondary);
    cursor: pointer;
  }
  .toggle button.on {
    background: var(--text-primary);
    color: var(--surface-1);
  }

  .outro a {
    color: var(--text-primary);
  }
  .outro {
    padding: 4rem max(1.5rem, 8vw) 5rem;
    font-size: 0.85rem;
    color: var(--text-secondary);
    max-width: 48rem;
  }

  /* narrow screens: chart full width, cards float over its lower part */
  @media (max-width: 800px) {
    .chart-area {
      inset: 4vh 2vw 32vh 2vw;
    }
    .step {
      align-items: flex-end;
      padding-bottom: 6vh;
      justify-content: center;
    }
    .card {
      width: min(92vw, 420px);
    }
    .section {
      width: min(92vw, 420px);
      background: var(--surface-1);
      padding: 0.5rem 0.25rem;
    }
  }
</style>
