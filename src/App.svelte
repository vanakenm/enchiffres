<script>
  import Scrolly from './lib/Scrolly.svelte'
  import DistributionChart from './lib/DistributionChart.svelte'
  import TopView from './lib/TopView.svelte'
  import { year, mean, median, top1Average, levels, tax } from './lib/data.js'
  import { eur, people, dec1 } from './lib/format.js'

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

  const pctFmt = (v) => `${Math.round(v * 100)} %`
  const lastPile = levels[3].piles.at(-1)
</script>

{#if pinned == null}
<header class="intro">
  <a class="home" href="/" aria-label="enchiffres.be, accueil"><img src="/logo.svg" alt="" width="45" height="30" /></a>
  <p class="kicker">Belgique · inégalités de revenus</p>
  <h1>Où vous situez-vous&nbsp;?</h1>
  <p class="dek">Comment le revenu se répartit entre les adultes en Belgique, et où se situe le vôtre.</p>
  <p class="scroll-hint" aria-hidden="true">Faites défiler ↓</p>
</header>
{/if}

{#snippet section(n, title)}
  <header class="section">
    <p class="part">Partie {n}</p>
    <h2>{title}</h2>
  </header>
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
      {@render section(1, 'Répartition du revenu en Belgique')}
      <div class="card">
        <p>
          En {year}, le revenu médian après impôts en Belgique était de <strong>{eur(median)}</strong> par adulte et par mois.
        </p>
        <p>
          Cela veut dire que <strong>la moitié des adultes dispose de moins</strong> (en bleu) et l'autre moitié
          de plus. Chaque pile de pièces représente 1&nbsp;% des adultes, rangés du revenu le plus faible au plus
          élevé.
        </p>
      </div>
    </div>
  </div>

  <div class="step" class:active={step === S.mean}>
    <div class="card">
      <p>
        Le revenu <em>moyen</em> est plus élevé&nbsp;: <strong>{eur(mean)}</strong>. Les plus hauts revenus tirent
        la moyenne vers le haut, alors que la médiane ne bouge pas.
      </p>
      <p>
        Les 1&nbsp;% les plus aisés disposent en moyenne de <strong>{eur(top1Average)}</strong>&nbsp;: leur pile
        ne tient pas dans le graphique.
      </p>
    </div>
  </div>

  <!-- zoom on the top: people + coins (TopView) -->
  <div class="step" class:active={step === S.zoom1}>
    <div class="card">
      <p>
        Zoomons sur le sommet&nbsp;: les 1&nbsp;% les plus aisés, soit environ
        <strong>{people(levels[1].people)} adultes</strong>.
      </p>
      <p>
        Ils disposent en moyenne de <strong>{eur(levels[1].parentAverage)}</strong> par mois chacun, soit
        {Math.round(levels[1].parentAverage / median)} fois le revenu médian.
      </p>
    </div>
  </div>

  <div class="step" class:active={step === S.zoom2}>
    <div class="card">
      <p>
        Parmi eux, les 0,1&nbsp;% les plus aisés&nbsp;: environ <strong>{people(levels[2].people)} adultes</strong>,
        qui disposent en moyenne de <strong>{eur(levels[2].parentAverage)}</strong> par mois après impôts.
      </p>
    </div>
  </div>

  <div class="step" class:active={step === S.zoom3}>
    <div class="card">
      <p>
        Encore dix fois moins&nbsp;: les 0,01&nbsp;% les plus aisés, environ
        <strong>{people(levels[3].people)} adultes</strong>.
      </p>
      <p>
        Ils disposent en moyenne de <strong>{eur(levels[3].parentAverage)}</strong> par mois, soit
        {Math.round(levels[3].parentAverage / median)} fois le revenu médian.
      </p>
    </div>
  </div>

  <div class="step" class:active={step === S.zoom4}>
    <div class="card">
      <p>
        Dernier zoom, le plus fin que publie le WID&nbsp;: les 0,001&nbsp;% du sommet, environ
        <strong>{people(levels[3].peoplePerPile)} personnes</strong>.
      </p>
      <p>
        Elles disposent en moyenne de <strong>{eur(lastPile.average)}</strong> par mois, soit
        {Math.round(lastPile.average / median)} fois le revenu médian.
      </p>
      <p class="hint">
        À ce niveau de détail, les montants sont des estimations du WID tirées de données fiscales&nbsp;: ce sont
        des ordres de grandeur.
      </p>
    </div>
  </div>

  <!-- ============ Partie 2 · Où vous vous situez ============ -->
  <div class="step" class:active={step === S.input}>
    <div class="stack">
      {@render section(2, 'Où vous vous situez')}
      <div class="card">
        <label for="income"><strong>Quel est votre revenu net&nbsp;?</strong></label>
        <p class="hint">Après impôts et cotisations sociales, allocations comprises. Rien ne quitte votre navigateur.</p>
        <div class="income-input">
          <input id="income" type="number" min="0" step="100" inputmode="numeric" placeholder="ex. 2500" bind:value={amount} />
          <span class="unit">€</span>
          <div class="toggle" role="radiogroup" aria-label="Période">
            <button type="button" role="radio" aria-checked={period === 'month'} class:on={period === 'month'} onclick={() => (period = 'month')}>par mois</button>
            <button type="button" role="radio" aria-checked={period === 'year'} class:on={period === 'year'} onclick={() => (period = 'year')}>par an</button>
          </div>
        </div>
        {#if income}<p class="hint">{period === 'month' ? `Soit ${eur(income * 12)} par an.` : `Soit ${eur(income)} par mois.`}</p>{/if}
      </div>
    </div>
  </div>

  <div class="step" class:active={step === S.result}>
    <div class="card">
      {#if income}
        <p>Chaque pile bleue représente 1&nbsp;% des adultes en Belgique qui disposent de moins que vous, après impôts et transferts.</p>
      {:else}
        <p>Remontez pour indiquer votre revenu et voir où vous vous situez.</p>
      {/if}
      <p class="hint">
        Le revenu après impôts du WID compte aussi les services publics (soins de santé, enseignement…) comme un
        revenu pour chacun&nbsp;: il est donc plus élevé qu'un salaire net. Votre position est une approximation,
        probablement sous-estimée.
      </p>
    </div>
  </div>

  <!-- ============ Partie 3 · Impôts et redistribution ============ -->
  <div class="step" class:active={step === S.pretax}>
    <div class="stack">
      {@render section(3, 'Impôts et redistribution')}
      <div class="card">
        <p>
          Jusqu'ici, nous avons regardé le revenu <em>après</em> impôts. Voici la même répartition
          <strong>avant impôts et transferts</strong>&nbsp;: les salaires et les revenus du capital, tels que l'économie
          les distribue.
        </p>
        <p>
          Les 10&nbsp;% les plus aisés y disposent en moyenne de <strong>{dec1(tax.ratio.pre)} fois plus</strong>
          que les 50&nbsp;% les plus modestes. Tout à gauche, les plus pauvres n'ont pratiquement aucun revenu.
        </p>
      </div>
    </div>
  </div>

  <div class="step" class:active={step === S.posttax}>
    <div class="card">
      <p>
        Les impôts et les cotisations sociales prélèvent une partie des revenus. L'État les redistribue sous forme
        d'allocations et de services publics (soins de santé, enseignement…).
      </p>
      <p>
        Résultat&nbsp;: la part des 50&nbsp;% les plus modestes passe de {pctFmt(tax.bottom50Share.pre)} à
        <strong>{pctFmt(tax.bottom50Share.post)}</strong> du revenu total, celle des 10&nbsp;% les plus aisés de
        {pctFmt(tax.top10Share.pre)} à <strong>{pctFmt(tax.top10Share.post)}</strong>. L'écart entre les deux
        groupes est divisé par deux.
      </p>
      <p>
        En vert, ce que chaque pile reçoit en plus de son revenu avant impôts&nbsp;; en rouge, ce qui lui est
        prélevé. Jusqu'à environ <strong>{Math.round(tax.breakEven)}&nbsp;%</strong> des adultes, on reçoit plus
        qu'on ne paie. Au-delà, on paie plus qu'on ne reçoit.
      </p>
      <p>
        La moyenne, elle, ne bouge pas ({eur(mean)})&nbsp;: l'argent change de mains, il ne disparaît pas.
      </p>
      <p class="hint">Dans ces données, les pensions et les allocations de chômage sont déjà comptées avant impôts.</p>
    </div>
  </div>

  <div class="step" class:active={step === S['bottom-pre']}>
    <div class="card">
      <p>
        Zoomons sur les <strong>10&nbsp;% les plus modestes</strong>, environ {people(tax.bottom10People)} adultes.
        Chaque pile représente encore 1&nbsp;% des adultes.
      </p>
      <p>
        Avant impôts et transferts, leur revenu moyen n'est que de <strong>{eur(tax.bottom10Average.pre)}</strong>
        par mois. Pour les plus pauvres d'entre eux, il est nul.
      </p>
    </div>
  </div>

  <div class="step" class:active={step === S['bottom-post']}>
    <div class="card">
      <p>
        Après redistribution, il atteint <strong>{eur(tax.bottom10Average.post)}</strong> par mois, soit
        {Math.round(tax.bottom10Average.post / tax.bottom10Average.pre)} fois plus.
      </p>
      <p>
        En vert, ce que la redistribution leur apporte&nbsp;: pour ce groupe, l'essentiel du revenu vient des
        allocations et des services publics.
      </p>
      <p class="hint">
        Les services publics sont comptés comme un revenu pour chacun&nbsp;: ce n'est pas de l'argent qui arrive
        sur un compte en banque.
      </p>
    </div>
  </div>
</Scrolly>

<footer class="outro">
  <p><a class="home-link" href="/"><img src="/logo.svg" alt="" width="27" height="18" /> ← enchiffres.be</a></p>
  <p>
    Source&nbsp;: World Inequality Database (wid.world), revenu national par adulte avant impôts et après tous les
    impôts et transferts en espèces et en nature (revenu partagé à parts égales au sein du couple), {year}.
    Montants en euros constants de 2025.
  </p>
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
