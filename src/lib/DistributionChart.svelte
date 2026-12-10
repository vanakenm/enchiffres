<!--
  One chart for the whole story; the `scene` name (set by App) drives what it shows.

  Partie 1 · Répartition du revenu
    intro        nothing yet (piles at zero)
    median       piles grow in (100 piles = 1% of adults); bottom half blue, top half paper
    mean         colour drains; average line and top-pile annotation appear
    zoom1..3     zoom on the top: 10 piles that change height level to level (1%, 0.1%, 0.01% of adults)
  Partie 2 · Où vous vous situez
    input        whole population again, waiting for the reader's income
    result       piles fill blue left → right up to the reader's position
  Partie 3 · Impôts
    pretax       piles morph to their pre-tax height
    posttax      piles morph back to post-tax; dashed outline keeps the pre-tax shape
    bottom-pre   zoom on the bottom 10%, pre-tax, with amounts on each pile
    bottom-post  same view, post-tax, dashed pre-tax outline

  The blue fill is the same mechanism for the median (fill to 50) and the reader (fill to their rank).
-->
<script>
  import { untrack } from 'svelte'
  import { Tween } from 'svelte/motion'
  import { cubicInOut, cubicOut, linear } from 'svelte/easing'
  import { scaleLinear } from 'd3-scale'
  import { levels, adults, mean, median, year, rankOf, tax } from './data.js'
  import { eur, money, pct, share, people, dec1 } from './format.js'

  let { scene = 'intro', income = null } = $props()

  const ZOOM_LEVEL = { zoom1: 1, zoom2: 2, zoom3: 3 }
  const PRE_TAX = ['pretax', 'bottom-pre'] // scenes showing income before taxes
  const TAX_SCENES = ['pretax', 'posttax', 'bottom-pre', 'bottom-post']
  const isBottom = $derived(scene.startsWith('bottom'))

  // ---- layout -------------------------------------------------------------
  let width = $state(800)
  let height = $state(500)
  const m = { top: 56, right: 24, bottom: 56, left: 60 }
  const iw = $derived(Math.max(10, width - m.left - m.right))
  const ih = $derived(Math.max(10, height - m.top - m.bottom))

  // y axes: each view fits its second-to-last pile; the last pile overflows and is labelled
  const niceMax = (v) => {
    const s = 10 ** Math.floor(Math.log10(v)) / 2
    return Math.ceil(v / s) * s
  }
  const yMaxOf = levels.map((L) => niceMax(L.piles[L.piles.length - 2].average * 1.1))
  const base = levels[0].piles
  const yTax = niceMax(Math.max(base[98].pre, base[98].average) * 1.1) // fits both pre and post
  // headroom so the headline panel and the pile amounts don't collide
  const yBottom = niceMax(Math.max(...base.slice(0, 10).flatMap((d) => [d.pre, d.average])) * 1.6)

  // ---- zoom on the top ----------------------------------------------------
  // Every zoom level shows 10 piles in the same 10 slots. One continuous tween: `zoom` goes
  // 0 → 3, one unit per level.
  //  0 → 1: the full chart zooms in on its last 10 piles (90–100 %), then those 10 piles
  //         change height into the top 1%'s 10 piles.
  //  k → k+1: the 10 piles change height into the next level's 10 piles.
  // Scrolling back plays it in reverse. Within a morph, piles move left to right (wave).
  const ZOOM_PART = 0.45 // share of the 0 → 1 unit spent zooming in on the last 10 piles
  const zoom = new Tween(0, { duration: (a, b) => 2600 * Math.abs(b - a), easing: linear })
  // Leaving the deep zoom for the full chart (e.g. on to part 2) is one move, not every level
  // played backwards: morph straight back to the 90–100 % piles, then zoom out.
  const EXIT_MORPH = 0.45
  const exit = new Tween(1, { duration: 2600, easing: linear })
  let exitFrom = $state(1)
  const exiting = $derived(exit.current < 1)
  $effect(() => {
    const target = ZOOM_LEVEL[scene] ?? 0
    untrack(() => {
      if (target === 0 && zoom.current > 1) {
        exitFrom = Math.round(zoom.current)
        zoom.set(0, { duration: 0 })
        exit.set(0, { duration: 0 })
        exit.target = 1
      } else {
        if (target > 0) exit.set(1, { duration: 0 }) // scrolled back in: cancel the exit
        zoom.target = target
      }
    })
  })

  const geo = (a, b, t) => a ** (1 - t) * b ** t
  // the 10 slots of each level: level 0's last 10 piles (90–100 %), then each level's piles
  const slotsOf = (L) => (L === 0 ? levels[0].piles.slice(-10) : levels[L].piles)
  const slotFrom = (L) => (L === 0 ? 90 : levels[L].from)
  /** full chart, zoomed in by t (0: all 100 piles, 1: the last 10) */
  const view0 = (t) => ({ shown: 0, from: 100 - geo(100, 10, t), morph: null, yMax: yMaxOf[0] })
  /** the 10 slots changing from level a's piles to level b's, m from 0 to 1 */
  const morphOf = (a, b, m) => {
    const shown = m < 0.5 ? a : b // which level's labels and tooltips apply
    return { shown, from: slotFrom(shown), morph: { a, b, m }, yMax: geo(yMaxOf[a], yMaxOf[b], cubicInOut(m)) }
  }
  const phase = $derived.by(() => {
    if (exiting) {
      const p = exit.current
      return p < EXIT_MORPH
        ? morphOf(exitFrom, 0, p / EXIT_MORPH)
        : view0(1 - cubicInOut((p - EXIT_MORPH) / (1 - EXIT_MORPH)))
    }
    const z = zoom.current
    if (z <= ZOOM_PART) return view0(cubicInOut(z / ZOOM_PART))
    if (z < 1) return morphOf(0, 1, (z - ZOOM_PART) / (1 - ZOOM_PART))
    const k = Math.min(Math.floor(z), levels.length - 2)
    return morphOf(k, k + 1, z - k)
  })
  const shown = $derived(phase.shown) // the level whose piles are drawn

  // ---- zoom on the bottom 10% and y range outside the top zoom -------------
  const bottomZoom = new Tween(0, { duration: 1600, easing: cubicInOut })
  const yRange = new Tween(yMaxOf[0], { duration: 1600, easing: cubicInOut })
  $effect(() => {
    bottomZoom.target = isBottom ? 1 : 0
    yRange.target = isBottom ? yBottom : TAX_SCENES.includes(scene) ? yTax : yMaxOf[0]
  })

  const domain = $derived(
    bottomZoom.current > 0 ? [0, geo(100, 10, bottomZoom.current)] : [phase.from, 100],
  )
  const yMax = $derived(zoom.current > 0 || exiting ? phase.yMax : yRange.current)
  const settled = $derived(
    zoom.current === zoom.target && !exiting && bottomZoom.current === bottomZoom.target && yRange.current === yRange.target,
  )

  const x = $derived(scaleLinear().domain(domain).range([0, iw]))
  const y = $derived(scaleLinear().domain([0, yMax]).range([ih, 0]))
  const yTicks = $derived(y.ticks(4))
  const xTicks = $derived(x.ticks(Math.max(2, Math.min(10, Math.floor(iw / 80)))))

  // ---- other animation state ----------------------------------------------
  const hero = new Tween(0, { duration: 1600, easing: cubicOut })
  const grow = new Tween(0, { duration: 1600, easing: linear })
  const fill = new Tween(0, { duration: 2200, easing: cubicOut })
  const headcount = new Tween(0, { duration: 1400, easing: cubicOut })
  const groupAverage = new Tween(0, { duration: 1400, easing: cubicOut })
  const concept = new Tween(1, { duration: 2000, easing: linear }) // 0 = pre-tax, 1 = post-tax

  const rank = $derived(rankOf(income))
  const hasIncome = $derived(income != null && income > 0)

  $effect(() => {
    if (scene !== 'intro') hero.target = median
    grow.target = scene === 'intro' ? 0 : 1
    fill.target = scene === 'median' ? 50 : scene === 'result' && hasIncome ? rank : 0
    concept.target = PRE_TAX.includes(scene) ? 0 : 1
  })
  $effect(() => {
    // average income of the whole group in view = the pile the previous level showed as its tail
    if (ZOOM_LEVEL[scene]) groupAverage.target = levels[ZOOM_LEVEL[scene]].parentAverage
    if (ZOOM_LEVEL[scene]) headcount.target = levels[ZOOM_LEVEL[scene]].people
    else if (isBottom) headcount.target = tax.bottom10People
  })

  const level = $derived(levels[shown])
  const piles = $derived(level.piles)
  const last = $derived(piles[piles.length - 1])

  // staggered motion: left piles move first, so the wave travels to the right
  const clamp01 = (v) => Math.max(0, Math.min(1, v))
  const wave = (p, i, n = piles.length) => cubicInOut(clamp01(p * 1.6 - (i / n) * 0.6))
  /** current height of pile `i`, all animations included */
  function barValue(d, i) {
    if (phase.morph) {
      // zoom levels: slot j goes from level a's j-th pile to level b's (post-tax only)
      const { a, b, m } = phase.morph
      const j = shown === 0 ? i - (piles.length - 10) : i
      if (j < 0) return d.average // off-screen, left of the 10 slots
      return lerp(slotsOf(a)[j].average, slotsOf(b)[j].average, wave(m, j, 10))
    }
    if (shown > 0) return d.average
    const c = wave(concept.current, i)
    const target = d.pre + c * (d.average - d.pre)
    return wave(grow.current, i) * target
  }
  const lerp = (a, b, t) => a + (b - a) * t
  const conceptNow = $derived(cubicInOut(concept.current))

  // ---- coin piles ---------------------------------------------------------
  // Each pile is a stack of coins seen from the side, shaded as a cylinder, with the face of
  // the top coin showing. Height stays exact: only the last coin is cut (the face sits on the
  // exact value). Each coin is nudged sideways a little (deterministic) for a hand-stacked look.
  const pitch = $derived(Math.max(5, Math.min(9, ih / 75))) // thickness of one coin, px
  // side: dark edge → highlight → body → dark edge, across the pile; face: top of the last coin
  const COIN = {
    base: { side: ['#9a6f16', '#f4d77f', '#e2b443', '#87600f'], face: '#f6dd8f', rim: '#b0841f' },
    filled: { side: ['#134a91', '#9cc8f6', '#257de0', '#0f3f7c'], face: '#b5d6f8', rim: '#1757ac' },
    gain: { side: ['#004d0c', '#6fcb7d', '#008a17', '#00420a'], face: '#9fdcaa', rim: '#005c0f' },
    loss: { side: ['#9c2223', '#f8a7a8', '#ec4647', '#86191a'], face: '#fac0c0', rim: '#b02a2b' },
  }
  const nudge = (i, j) => {
    const s = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453
    return (s - Math.floor(s)) * 2 - 1
  }
  const f = (v) => Math.round(v * 10) / 10

  /** part of a pile of coins between x0 and x1, from value `lo` up to value `hi` */
  function pileSegment(i, x0, x1, lo, hi, amp) {
    const yBot = y(Math.min(lo, yMax))
    const yTop = y(Math.min(hi, yMax))
    if (yBot - yTop < 0.5) return ''
    // coins are counted from the baseline, so a segment starting mid-coin keeps that coin's nudge
    const j0 = Math.max(0, Math.floor((ih - yBot) / pitch + 1e-6))
    const j1 = Math.ceil((ih - yTop) / pitch - 1e-6)
    let up = '', down = ''
    for (let j = j0; j < j1; j++) {
      const dx = nudge(i, j) * amp
      const yb = f(Math.min(yBot, ih - j * pitch))
      const yt = f(Math.max(yTop, ih - (j + 1) * pitch))
      up += `L${f(x0 + dx)},${yb}L${f(x0 + dx)},${yt}`
      down = `L${f(x1 + dx)},${yt}L${f(x1 + dx)},${yb}` + down
    }
    return `M${f(x0 + nudge(i, j0) * amp)},${f(yBot)}${up}${down}Z`
  }

  // Tax scenes stack each pile: paper up to what it keeps, then green (received on top of the
  // pre-tax income) or red (taken from it) between the pre-tax height and the current height.
  const stacked = $derived(shown === 0 && TAX_SCENES.includes(scene))
  /** value range [lo, hi] of one layer of pile `i`: base | filled | gain | loss | outline */
  function layer(d, i, kind) {
    const v = barValue(d, i)
    if (!stacked) return kind === 'base' || kind === 'filled' || kind === 'outline' ? [0, v] : null
    const pre = d.pre
    if (kind === 'base') return [0, Math.min(pre, v)]
    if (kind === 'gain') return v > pre ? [pre, v] : null
    if (kind === 'loss') return v < pre ? [v, pre] : null
    if (kind === 'outline') return [0, Math.max(pre, v)]
    return null
  }

  /** face of the top coin of a layer, when that layer is the top of its pile */
  function coinCap(i, d, kind) {
    if (!visibleX(d)) return null
    const range = layer(d, i, kind)
    const outline = layer(d, i, 'outline')
    if (!range || range[1] < outline[1] - 1e-6) return null
    const yTop = y(Math.min(range[1], yMax))
    if (ih - yTop < 0.5) return null
    const gap = pileGap(d)
    const w = x(d.to) - x(d.from) - gap
    const j = Math.max(0, Math.ceil((ih - yTop) / pitch - 1e-6) - 1)
    const cx = (x(d.from) + x(d.to)) / 2 + nudge(i, j) * gap * 0.35
    return { cx, cy: yTop, rx: w / 2, ry: Math.min(pitch * 0.45, w * 0.2) }
  }

  const visibleX = (d) => x(d.to) > -10 && x(d.from) < iw + 10
  const pileGap = (d) => Math.min(8, (x(d.to) - x(d.from)) * 0.3)
  function barPath(i, d, kind = 'base') {
    if (!visibleX(d)) return '' // off-screen while zoomed
    const range = layer(d, i, kind)
    if (!range) return ''
    const gap = pileGap(d)
    return pileSegment(i, x(d.from) + gap / 2, x(d.to) - gap / 2, range[0], range[1], gap * 0.35)
  }

  // ---- labels ---------------------------------------------------------------
  const topLabel = (d) => `Les ${share(d.to - d.from)} % les plus aisés`
  const pileLabel = (d) => (d.isTail ? topLabel(d) : `De ${share(d.from)} à ${share(d.to)} % des adultes`)
  const pilePeople = (d) => Math.round((adults * (d.to - d.from)) / 100)
  const lastW = $derived(x(last.to) - x(last.from))
  const lastValue = $derived(barValue(last, piles.length - 1))
  // tallest layer of the last pile: in stacked mode the pre-tax height can be the one overflowing
  const lastTop = $derived(stacked ? Math.max(lastValue, last.pre) : lastValue)

  // ---- hover ----------------------------------------------------------------
  let hovered = $state(null)
  $effect(() => {
    shown // piles change between levels: drop a stale hover
    untrack(() => (hovered = null))
  })
  const tip = $derived(hovered == null ? null : piles[hovered])

  // the marker sits where the blue fill stops: the median, or the reader
  const marker = $derived(
    scene === 'median'
      ? { rank: 50, value: median, label: 'Médiane' }
      : scene === 'result' && hasIncome
        ? { rank, value: income, label: 'Vous' }
        : null,
  )
  const markerOpacity = $derived(marker ? clamp01((fill.current / Math.max(marker.rank, 0.01) - 0.85) / 0.15) : 0)
  const zoomLevel = $derived(ZOOM_LEVEL[scene] ?? 0)
  const panelVisible = $derived(!['intro', 'mean', 'input'].includes(scene))
  const afterTax = $derived(PRE_TAX.includes(scene) ? 'avant' : 'après')
</script>

<div class="chart" bind:clientWidth={width} bind:clientHeight={height}>
  <svg {width} {height} role="img" aria-label="Revenu par adulte en Belgique en {year}, par centile">
    <defs>
      <!-- coin side, shaded across each pile like a cylinder -->
      {#each Object.entries(COIN) as [kind, c]}
        <linearGradient id="coin-{kind}" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stop-color={c.side[0]} />
          <stop offset="0.32" stop-color={c.side[1]} />
          <stop offset="0.6" stop-color={c.side[2]} />
          <stop offset="1" stop-color={c.side[3]} />
        </linearGradient>
      {/each}
      <!-- seams between coins: light top edge, dark line underneath. Tiles from the baseline. -->
      <pattern id="coin-seams" patternUnits="userSpaceOnUse" width="4" height={pitch} y={ih}>
        <rect width="4" height="0.7" fill="rgb(255 255 255 / 0.35)" />
        <rect y={pitch - 0.9} width="4" height="0.9" fill="rgb(0 0 0 / 0.3)" />
      </pattern>
      <clipPath id="plot-clip">
        <rect x="-2" y={-m.top} width={iw + 4} height={ih + m.top} />
      </clipPath>
      <clipPath id="fill-clip">
        <rect x="0" y={-m.top} width={Math.max(0, x(fill.current))} height={ih + m.top} />
      </clipPath>
    </defs>
    <g transform="translate({m.left},{m.top})">
      <!-- y grid -->
      <g class="axis" class:visible={scene !== 'intro'}>
        {#each yTicks as t (t)}
          <line x1="0" x2={iw} y1={y(t)} y2={y(t)} class="grid" />
          <text x="-8" y={y(t)} dy="0.32em" text-anchor="end">{money(t)}</text>
        {/each}
      </g>

      <!-- piles: paper base; blue copy clipped to where the fill stops; green/red tax layers -->
      {#snippet barSet(kind)}
        <g>
          {#each piles as d, i}
            {@const p = barPath(i, d, kind)}
            {@const cap = p ? coinCap(i, d, kind) : null}
            {#if p}
              <path d={p} fill="url(#coin-{kind})" />
              <path d={p} fill="url(#coin-seams)" />
            {/if}
            {#if cap}
              <ellipse
                cx={cap.cx}
                cy={cap.cy}
                rx={cap.rx}
                ry={cap.ry}
                fill={COIN[kind].face}
                stroke={COIN[kind].rim}
                stroke-width="0.6" />
            {/if}
          {/each}
        </g>
      {/snippet}
      <g clip-path="url(#plot-clip)">
        {@render barSet('base')}
        <g clip-path="url(#fill-clip)">{@render barSet('filled')}</g>
        {#if stacked}
          {@render barSet('gain')}
          {@render barSet('loss')}
        {/if}

        {#if hovered != null}
          <path class="bar-hover" d={barPath(hovered, tip, 'outline')} />
        {/if}
      </g>

      <!-- break-even: left of it people receive more than they pay, right of it the reverse -->
      <g class="break-even" class:visible={scene === 'posttax' && settled}>
        <line x1={x(tax.breakEven)} x2={x(tax.breakEven)} y1={ih} y2={y(yMax * 0.52)} />
        <text x={x(tax.breakEven) - 8} y={y(yMax * 0.5)} text-anchor="end">
          <tspan>← reçoivent plus</tspan><tspan x={x(tax.breakEven) - 8} dy="1.3em">qu'ils ne paient</tspan>
        </text>
        <text x={x(tax.breakEven) + 8} y={y(yMax * 0.5)}>
          <tspan>paient plus →</tspan><tspan x={x(tax.breakEven) + 8} dy="1.3em">qu'ils ne reçoivent</tspan>
        </text>
      </g>

      <!-- amounts on each pile when zoomed on the bottom 10%, and the gain inside the green layer -->
      <g class="pile-values" class:visible={isBottom && bottomZoom.current > 0.95}>
        {#each piles.slice(0, 10) as d, i}
          {@const v = barValue(d, i)}
          {@const top = stacked ? Math.max(v, d.pre) : v}
          {@const cx = (x(d.from) + x(d.to)) / 2}
          <text x={cx} y={y(Math.min(top, yMax))} dy="-8" text-anchor="middle">{eur(v)}</text>
          {#if stacked && y(d.pre) - y(v) > 22}
            <text class="delta" x={cx} y={(y(d.pre) + y(v)) / 2} dy="0.35em" text-anchor="middle">+{eur(v - d.pre)}</text>
          {/if}
        {/each}
      </g>

      <!-- median: name the two halves -->
      <g class="halves" class:visible={scene === 'median'}>
        <text x={x(25)} y={y(yMax * 0.5)} text-anchor="middle">La moitié a moins</text>
        <text x={x(75)} y={y(yMax * 0.5)} text-anchor="middle">La moitié a plus</text>
      </g>

      <!-- overflowing last pile: break mark + its real value -->
      <g
        class="annot"
        class:visible={scene !== 'intro' && scene !== 'median' && !isBottom && settled && lastTop > yMax}
        transform="translate({x(last.to)},{y(yMax)})"
      >
        <path class="break" d="M{-lastW - 2},10 l{lastW + 4},-6 M{-lastW - 2},15 l{lastW + 4},-6" />
        <text y="-10" text-anchor="end">{topLabel(last)}&nbsp;: {#if stacked}{eur(last.pre)}&nbsp;→&nbsp;{/if}{eur(lastValue)} ↑</text>
      </g>

      <!-- mean line (whole-population views only): the same before and after taxes -->
      <g class="mean" class:visible={['mean', 'input', 'result', 'pretax', 'posttax'].includes(scene) && shown === 0 && settled}>
        <line x1="0" x2={iw} y1={y(mean)} y2={y(mean)} />
        <text x="4" y={y(mean)} dy="-6">Moyenne&nbsp;: {eur(mean)}</text>
      </g>

      <!-- marker where the fill stops (median or reader) -->
      {#if marker}
        {@const my = y(Math.min(marker.value, yMax))}
        <g class="marker" style:opacity={markerOpacity} transform="translate({x(marker.rank)},0)">
          <line y1={my} y2={ih} />
          <circle cy={my} r="5" />
          <text y={my} dy="-12" text-anchor="middle">{marker.label}</text>
        </g>
      {/if}

      <!-- x axis -->
      <g class="axis visible" transform="translate(0,{ih})">
        <line x1="0" x2={iw} class="baseline" />
        {#each xTicks as t (t)}
          <text x={x(t)} y="20" text-anchor="middle">{share(t)}&nbsp;%</text>
        {/each}
        <text class="axis-title" x={iw / 2} y="44" text-anchor="middle">
          Adultes classés du revenu le plus faible au plus élevé →
        </text>
      </g>

      <!-- hover targets: full-height, wider than the marks -->
      {#if scene !== 'intro' && settled}
        <g class="hits" role="presentation" onpointerleave={() => (hovered = null)}>
          {#each piles as d, i}
            <rect role="presentation" x={x(d.from)} y="0" width={Math.max(0, x(d.to) - x(d.from))} height={ih} onpointerenter={() => (hovered = i)} />
          {/each}
        </g>
      {/if}
    </g>
  </svg>

  {#if tip}
    {@const left = m.left + x((tip.from + tip.to) / 2)}
    <div class="tooltip" style:left="{left}px" style:top="{m.top + y(Math.min(barValue(tip, hovered), yMax))}px" class:flip={left > width * 0.7}>
      <strong>{pileLabel(tip)}</strong>
      <span>≈&nbsp;{people(pilePeople(tip))} personnes</span>
      {#if shown === 0 && TAX_SCENES.includes(scene)}
        <span>Avant impôts&nbsp;: {eur(tip.pre)} par mois</span>
        <span>Après impôts&nbsp;: {eur(tip.average)} par mois</span>
        <span class="tip-delta">Différence&nbsp;: {tip.average >= tip.pre ? '+' : ''}{eur(tip.average - tip.pre)}</span>
      {:else}
        <span>Moyenne&nbsp;: {eur(tip.average)} par mois</span>
      {/if}
    </div>
  {/if}

  <!-- headline panel, top-left: one big number per scene -->
  <div class="result" class:visible={panelVisible} aria-live="polite">
    {#if scene === 'median'}
      <p class="result-lead">Revenu médian après impôts</p>
      <p class="result-number">{eur(hero.current)}</p>
      <p class="result-lead">par adulte et par mois, {year}</p>
    {:else if zoomLevel > 0}
      <p class="result-lead">{topLabel({ from: levels[zoomLevel].from, to: 100 })}</p>
      <div class="figures">
        <div>
          <p class="result-number">≈&nbsp;{people(headcount.current)}</p>
          <p class="result-lead">adultes</p>
        </div>
        <div>
          <p class="result-number">{eur(groupAverage.current)}</p>
          <p class="result-lead">par mois en moyenne, chacun</p>
        </div>
      </div>
      <p class="result-note">Chaque pile ≈&nbsp;{people(levels[zoomLevel].peoplePerPile)}&nbsp;personnes</p>
    {:else if scene === 'result'}
      {#if hasIncome}
        <p class="result-lead">Votre revenu est supérieur à celui de</p>
        <p class="result-number">{pct(fill.current)}&nbsp;%</p>
        <p class="result-lead">des adultes en Belgique</p>
      {:else}
        <p class="result-lead">Indiquez votre revenu à l'étape précédente pour voir où vous vous situez.</p>
      {/if}
    {:else if scene === 'pretax' || scene === 'posttax'}
      <p class="result-lead">Les 10&nbsp;% les plus aisés disposent de</p>
      <p class="result-number">{dec1(lerp(tax.ratio.pre, tax.ratio.post, conceptNow))}&nbsp;×</p>
      <p class="result-lead">plus que les 50&nbsp;% les plus modestes, {afterTax} impôts</p>
      <ul class="legend" class:visible={stacked && conceptNow > 0.05}>
        <li><i class="swatch gain"></i>reçu en plus (allocations, services publics)</li>
        {#if !isBottom}<li><i class="swatch loss"></i>prélevé (impôts, cotisations)</li>{/if}
      </ul>
    {:else if isBottom}
      <p class="result-lead">Les 10&nbsp;% les plus modestes (≈&nbsp;{people(headcount.current)} adultes)</p>
      <p class="result-number">{eur(lerp(tax.bottom10Average.pre, tax.bottom10Average.post, conceptNow))}</p>
      <p class="result-lead">par mois en moyenne, {afterTax} impôts et transferts</p>
      <ul class="legend" class:visible={stacked && conceptNow > 0.05}>
        <li><i class="swatch gain"></i>reçu en plus (allocations, services publics)</li>
        {#if !isBottom}<li><i class="swatch loss"></i>prélevé (impôts, cotisations)</li>{/if}
      </ul>
    {/if}
  </div>

  <!-- accessible data view: every bracket WID publishes -->
  <table class="sr-only">
    <caption>Revenu moyen par groupe d'adultes, Belgique {year}</caption>
    <thead><tr><th>Groupe</th><th>Adultes</th><th>Avant impôts (EUR par mois)</th><th>Après impôts (EUR par mois)</th></tr></thead>
    <tbody>
      {#each levels as L}
        {#each L.piles as d}
          <tr><td>{pileLabel(d)}</td><td>{pilePeople(d)}</td><td>{d.pre == null ? '' : Math.round(d.pre)}</td><td>{Math.round(d.average)}</td></tr>
        {/each}
      {/each}
    </tbody>
  </table>
</div>

<style>
  .chart {
    position: relative;
    width: 100%;
    height: 100%;
  }
  svg {
    display: block;
    overflow: visible;
  }

  .bar-hover {
    fill: none;
    stroke: var(--text-primary);
    stroke-width: 1.5;
    pointer-events: none;
  }
  .hits rect {
    fill: transparent;
  }

  /* axes & annotations */
  .axis,
  .annot,
  .mean,
  .halves,
  .pile-values,
  .break-even {
    opacity: 0;
    transition: opacity 800ms;
  }
  .visible {
    opacity: 1;
  }
  .axis text,
  .annot text {
    font-size: 12px;
    fill: var(--text-secondary);
    font-variant-numeric: tabular-nums;
  }
  .axis .axis-title {
    font-size: 13px;
  }
  .grid {
    stroke: var(--grid);
  }
  .baseline {
    stroke: var(--axis);
  }
  .break {
    stroke: var(--surface-1);
    stroke-width: 3;
  }
  .mean line {
    stroke: var(--text-primary);
    stroke-dasharray: 4 4;
    stroke-width: 1.5;
  }
  .mean text {
    font-size: 13px;
    font-weight: 600;
    fill: var(--text-primary);
    paint-order: stroke;
    stroke: var(--surface-1);
    stroke-width: 4px;
  }
  .break-even line {
    stroke: var(--text-primary);
    stroke-width: 1.5;
    stroke-dasharray: 4 3;
  }
  .break-even text {
    font-size: 13px;
    font-weight: 600;
    fill: var(--text-primary);
    paint-order: stroke;
    stroke: var(--surface-1);
    stroke-width: 4px;
  }
  .pile-values .delta {
    font-size: 13px;
  }
  .legend {
    list-style: none;
    margin: 0.75rem 0 0;
    padding: 0;
    display: grid;
    gap: 0.3rem;
    font-size: 0.9rem;
    color: var(--text-primary);
    opacity: 0;
    transition: opacity 600ms;
  }
  .legend.visible {
    opacity: 1;
  }
  .legend li {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  .swatch {
    width: 14px;
    height: 14px;
    border-radius: 3px;
  }
  .swatch.gain { background: var(--gain); }
  .swatch.loss { background: var(--loss); }
  .tip-delta {
    font-weight: 600;
  }
  .pile-values text {
    font-size: 12px;
    font-weight: 600;
    fill: var(--text-primary);
    font-variant-numeric: tabular-nums;
    paint-order: stroke;
    stroke: var(--surface-1);
    stroke-width: 4px;
  }
  .halves text {
    font-size: 15px;
    font-weight: 600;
    fill: var(--text-primary);
    paint-order: stroke;
    stroke: var(--surface-1);
    stroke-width: 4px;
  }
  .marker line {
    stroke: var(--text-primary);
    stroke-width: 2;
  }
  .marker circle {
    fill: var(--series-1);
    stroke: var(--surface-1);
    stroke-width: 2;
  }
  .marker text {
    font-size: 14px;
    font-weight: 700;
    fill: var(--text-primary);
    paint-order: stroke;
    stroke: var(--surface-1);
    stroke-width: 4px;
  }


  /* result panel: top-left of the plot, the empty area above the low bars */
  .result {
    position: absolute;
    top: 10%;
    left: calc(52px + 3%);
    max-width: 26rem;
    pointer-events: none;
    opacity: 0;
    transform: translateY(12px);
    transition:
      opacity 600ms,
      transform 600ms;
  }
  .result.visible {
    opacity: 1;
    transform: none;
  }
  .result p {
    margin: 0;
  }
  .result-lead {
    font-size: 1.15rem;
    color: var(--text-secondary);
  }
  /* zoom panel: head count and average income side by side */
  .figures {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem 2.5rem;
    margin: 0.25rem 0 0.5rem;
  }
  .figures .result-number {
    font-size: clamp(2rem, 4.6vw, 4.25rem);
    white-space: nowrap;
  }
  /* keep clear of the tallest piles on the right */
  .result:has(.figures) {
    max-width: calc(75% - 52px);
  }
  .result-note {
    font-size: 0.95rem;
    color: var(--text-secondary);
  }
  .result-number {
    font-family: var(--serif);
    font-size: clamp(3rem, 8vw, 5.5rem);
    font-weight: 700;
    line-height: 1.05;
    color: var(--text-primary);
    font-variant-numeric: tabular-nums;
  }

  /* tooltip */
  .tooltip {
    position: absolute;
    transform: translate(-50%, calc(-100% - 12px));
    background: var(--surface-1);
    border: 1px solid var(--grid);
    border-radius: 6px;
    box-shadow: 0 4px 14px rgb(0 0 0 / 0.1);
    padding: 0.45rem 0.65rem;
    font-size: 13px;
    line-height: 1.35;
    display: grid;
    white-space: nowrap;
    pointer-events: none;
    color: var(--text-primary);
  }
  .tooltip.flip {
    transform: translate(calc(-100% + 12px), calc(-100% - 12px));
  }
  .tooltip span {
    color: var(--text-secondary);
  }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
</style>
