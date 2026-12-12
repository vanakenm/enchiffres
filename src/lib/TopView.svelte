<!--
  Zoom on the top of the distribution, shown instead of the chart for the zoom1..3 scenes.
  Left: the group's adults as a square of people, one icon per adult; each level zooms into the
  bottom-right corner, which holds the next (10× smaller) group, so the icons grow as the
  group shrinks. Right: one pile of coins, the group's average monthly income, which grows
  level to level, beside a pile for the median for scale.
-->
<script>
  import { Tween } from 'svelte/motion'
  import { cubicInOut } from 'svelte/easing'
  import { levels, median } from './data.js'
  import { eur, people, share } from './format.js'
  import { t } from '../i18n/index.js'

  const c = t.inequalities.chart

  let { level = 1 } = $props() // 1: top 1%, 2: top 0.1%, 3: top 0.01%, 4: top 0.001%

  // groups[L]: the top 1%, 0.1%, 0.01% (each zoom level's whole view = the pile the previous
  // level showed as its tail), then the top 0.001%, the finest bracket WID publishes
  const finest = levels.at(-1)
  const groups = [
    null,
    ...levels.slice(1).map((L) => ({ from: L.from, people: L.people, average: L.parentAverage })),
    { from: finest.piles.at(-1).from, people: finest.peoplePerPile, average: finest.piles.at(-1).average },
  ]
  const groupOf = (L) => groups[L]
  const N1 = levels[1].people // everyone in the square, at its widest
  const COLS = Math.ceil(Math.sqrt(N1))
  const MAX = groups.at(-1).average // tallest pile, sets the coin scale

  // the square is zoomed on log(people) so each level is the same zoom; amounts tween directly
  // camera: the view is the bottom-right k × k cells, k = a whole number of people per side at rest
  const sideOf = (L) => Math.ceil(Math.sqrt(groupOf(L).people))
  const logS = new Tween(Math.log(sideOf(level)), { duration: 1800, easing: cubicInOut })
  const average = new Tween(groupOf(level).average, { duration: 1800, easing: cubicInOut })
  const headcount = new Tween(groupOf(level).people, { duration: 1800, easing: cubicInOut })
  $effect(() => {
    const g = groupOf(level)
    logS.target = Math.log(sideOf(level))
    average.target = g.average
    headcount.target = g.people
  })

  // ---- people square (canvas: up to ~92 000 icons) ---------------------------------
  let canvas = $state()
  // the square fits its column and the height left under the titles (~170 px)
  let colW = $state(0)
  let viewH = $state(0)
  const side = $derived(Math.max(0, Math.min(colW, viewH - 170)))

  $effect(() => {
    if (!canvas || side <= 0) return
    const n = headcount.current // people shown
    const dpr = window.devicePixelRatio || 1
    canvas.width = Math.round(side * dpr)
    canvas.height = Math.round(side * dpr)
    const ctx = canvas.getContext('2d')
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, side, side)

    // view = the bottom-right s × s cells of the full COLS-wide square; person k sits at
    // row floor(k / COLS) from the bottom, column k % COLS from the right
    const s = Math.exp(logS.current)
    const cell = side / s
    const count = Math.ceil(s) + 1
    ctx.fillStyle = '#3d3d3d'
    // tiny dots alias into stripes: draw them lighter so the stripes stay faint
    ctx.globalAlpha = 0.55 + 0.45 * Math.max(0, Math.min(1, (cell - 2.5) / 4))
    ctx.beginPath()
    for (let r = 0; r < count; r++) {
      for (let col = 0; col < count; col++) {
        // fill the view row by row from the bottom; the top row is the partial one
        if (r * Math.round(s) + col >= Math.round(n) || col >= COLS) continue
        const x = side - (col + 1) * cell
        const y = side - (r + 1) * cell
        if (x < -cell || y < -cell) continue
        if (cell < 7) {
          // too small for a figure: a dot per person
          const g = cell * 0.14
          ctx.rect(x + g, y + g, cell - 2 * g, cell - 2 * g)
        } else {
          const cx = x + cell / 2
          const hr = cell * 0.16
          const hy = y + cell * 0.3
          ctx.moveTo(cx + hr, hy)
          ctx.arc(cx, hy, hr, 0, Math.PI * 2)
          const by = y + cell * 0.9
          ctx.moveTo(cx - cell * 0.3, by)
          ctx.ellipse(cx, by, cell * 0.3, cell * 0.38, 0, Math.PI, 0)
          ctx.closePath()
        }
      }
    }
    ctx.fill()
    ctx.globalAlpha = 1

    // the next group: the bottom-right corner the next level zooms into
    if (level < groups.length - 1) {
      const nextSide = sideOf(level + 1) * cell
      ctx.strokeStyle = '#257de0'
      ctx.lineWidth = 2.5
      ctx.strokeRect(side - nextSide - 1.25, side - nextSide - 1.25, nextSide, nextSide)
      const label = c.topInline(share(100 - groups[level + 1].from))
      ctx.font = '600 13px system-ui, sans-serif'
      ctx.textAlign = 'right'
      ctx.lineWidth = 4
      ctx.strokeStyle = '#ffffff'
      ctx.strokeText(label, side - 2, side - nextSide - 9)
      ctx.fillStyle = '#1757ac'
      ctx.fillText(label, side - 2, side - nextSide - 9)
    }
  })

  // ---- coin piles (svg) ------------------------------------------------------------
  let pileW = $state(0)
  let pileH = $state(0)
  const pitch = 9 // coin thickness, px
  const scale = (v) => (v / MAX) * pileH * 0.94
  const coinW = $derived(Math.min(150, pileW * 0.42))

  /** one pile of coins, bottom at the baseline, `h` px tall, centred on cx */
  function coins(cx, w, h) {
    const out = []
    const n = Math.ceil(h / pitch - 1e-6)
    for (let j = 0; j < n; j++) {
      const top = Math.max(pileH - h, pileH - (j + 1) * pitch)
      const s = Math.sin(j * 12.9898 + cx) * 43758.5453
      const dx = ((s - Math.floor(s)) * 2 - 1) * w * 0.03
      out.push({ x: cx - w / 2 + dx, y: top, h: pileH - j * pitch - top, dx })
    }
    return out
  }
  const mainX = $derived(pileW * 0.62)
  const medX = $derived(pileW * 0.18)
  const mainH = $derived(scale(average.current))
  const medH = $derived(Math.max(pitch * 0.6, scale(median)))
  const mainCoins = $derived(coins(mainX, coinW, mainH))
  const medCoins = $derived(coins(medX, coinW * 0.7, medH))
</script>

<div class="top-view" bind:clientHeight={viewH}>
  <p class="lead">{c.top(share(100 - groupOf(level).from))}</p>
  <div class="cols">
    <div class="col" bind:clientWidth={colW}>
      <p class="num">≈&nbsp;{people(headcount.current)}</p>
      <p class="lead">{c.onePerFigure}</p>
      <div class="figure" style:height="{side}px">
        <canvas bind:this={canvas} style:width="{side}px" style:height="{side}px" aria-hidden="true"></canvas>
      </div>
    </div>
    <div class="col">
      <p class="num">{eur(average.current)}</p>
      <p class="lead">{c.averageEach}</p>
      <!-- same height as the square, so both figures share a baseline -->
      <div class="figure" style:height="{side}px" bind:clientWidth={pileW} bind:clientHeight={pileH}>
        <svg width={pileW} height={pileH} aria-hidden="true">
          <defs>
            <linearGradient id="tv-coin" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stop-color="#9a6f16" />
              <stop offset="0.32" stop-color="#f4d77f" />
              <stop offset="0.6" stop-color="#e2b443" />
              <stop offset="1" stop-color="#87600f" />
            </linearGradient>
          </defs>
          {#each [[medCoins, coinW * 0.7], [mainCoins, coinW]] as [pile, w]}
            {#each pile as coin}
              <rect x={coin.x} y={coin.y} width={w} height={coin.h} fill="url(#tv-coin)" />
              <rect x={coin.x} y={coin.y + coin.h - 1} width={w} height="1" fill="rgb(0 0 0 / 0.3)" />
            {/each}
            {#if pile.length}
              {@const top = pile.at(-1)}
              <ellipse
                cx={top.x + w / 2}
                cy={top.y}
                rx={w / 2}
                ry={Math.min(pitch * 0.5, w * 0.12)}
                fill="#f6dd8f"
                stroke="#b0841f"
                stroke-width="0.8" />
            {/if}
          {/each}
          <text x={medX} y={pileH - medH - 14} text-anchor="middle">{t.common.median}</text>
          <text x={medX} y={pileH - medH - 14} dy="1.2em" text-anchor="middle" class="sub">{eur(median)}</text>
          <line x1="0" x2={pileW} y1={pileH} y2={pileH} class="base" />
        </svg>
      </div>
    </div>
  </div>
  <p class="sr-only">
    {c.topSummary({
      share: share(100 - groupOf(level).from),
      people: people(groupOf(level).people),
      average: eur(groupOf(level).average),
      median: eur(median),
    })}
  </p>
</div>

<style>
  .top-view {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 0 0 0 52px;
  }
  .cols {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6%;
    margin-top: 1rem;
  }
  .col {
    display: flex;
    flex-direction: column;
    min-height: 0;
  }
  p {
    margin: 0;
  }
  .lead {
    font-size: 1.15rem;
    color: var(--text-secondary);
  }
  .num {
    font-family: var(--serif);
    font-size: clamp(2rem, 4.4vw, 4rem);
    font-weight: 700;
    line-height: 1.05;
    color: var(--text-primary);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .figure {
    flex: none;
    margin-top: 1.25rem;
    position: relative;
  }
  canvas {
    display: block;
  }
  svg {
    display: block;
    overflow: visible;
  }
  svg text {
    font-size: 13px;
    font-weight: 600;
    fill: var(--text-primary);
  }
  svg text.sub {
    font-weight: 400;
    fill: var(--text-secondary);
  }
  .base {
    stroke: var(--axis);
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
