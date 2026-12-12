<script>
  import { bn } from './format.js'
  import { t } from '../i18n/index.js'

  /**
   * Three-column Sankey: sources on the left flow into one central bar, which splits into targets
   * on the right. Ribbon width is proportional to the amount, on one scale for both sides.
   * @type {{
   *   sources: {id: string, name: string, short?: string, value: number, color: string}[],
   *   targets: {id: string, name: string, short?: string, value: number, color: string, gapBefore?: boolean}[],
   *   center: {name: string},
   *   height?: number,
   * }}
   * `gapBefore` adds extra room above a target, to separate groups on the right. `short`: name on narrow screens.
   */
  let { sources, targets, center, height = 640 } = $props()

  let width = $state(0)
  const NODE_W = 14
  const GAP = 6
  const GROUP_GAP = 18
  const LABEL_H = 34 // room for a two-line label
  const PAD = 20 // bottom, for labels pushed out of the bars
  const TOP = 60 // above the central bar, for its label

  const layout = $derived.by(() => {
    if (!width) return null
    const narrow = width < 640
    const leftLabel = narrow ? 92 : Math.min(200, width * 0.22)
    const rightLabel = narrow ? 104 : Math.min(260, width * 0.28)
    const xL = leftLabel
    const xR = width - rightLabel - NODE_W
    const xC = (xL + xR) / 2 - NODE_W

    const sumL = sources.reduce((s, d) => s + d.value, 0)
    const sumR = targets.reduce((s, d) => s + d.value, 0)
    const gapsR = (targets.length - 1) * GAP + targets.filter((t) => t.gapBefore).length * GROUP_GAP
    const gapsL = (sources.length - 1) * GAP
    const inner = height - TOP - PAD
    const k = (inner - Math.max(gapsL, gapsR)) / Math.max(sumL, sumR) // px per euro

    const centerH = Math.max(sumL, sumR) * k
    const yC = TOP + (inner - centerH) / 2

    const stack = (list, gaps, sum) => {
      let y = TOP + (inner - (sum * k + gaps)) / 2
      return list.map((d, i) => {
        if (i > 0) y += GAP + (d.gapBefore ? GROUP_GAP : 0)
        const node = { ...d, y0: y, y1: y + d.value * k }
        y = node.y1
        return node
      })
    }
    const left = stack(sources, gapsL, sumL)
    const right = stack(targets, gapsR, sumR)

    // ribbons: each node's band, stacked in order along the central bar
    const ribbon = (x0, a0, a1, x1, b0, b1) => {
      const xm = (x0 + x1) / 2
      return `M${x0},${a0}C${xm},${a0} ${xm},${b0} ${x1},${b0}L${x1},${b1}C${xm},${b1} ${xm},${a1} ${x0},${a1}Z`
    }
    let cy = yC
    const inLinks = left.map((n) => {
      const h = n.y1 - n.y0
      const d = ribbon(xL + NODE_W, n.y0, n.y1, xC, cy, cy + h)
      cy += h
      return { id: n.id, color: n.color, d }
    })
    cy = yC
    const outLinks = right.map((n) => {
      const h = n.y1 - n.y0
      const d = ribbon(xC + 2 * NODE_W, cy, cy + h, xR, n.y0, n.y1)
      cy += h
      return { id: n.id, color: n.color, d }
    })

    // labels at each node's middle, pushed apart so they never overlap
    const place = (nodes) => {
      const ys = nodes.map((n) => Math.max(TOP, (n.y0 + n.y1) / 2 - LABEL_H / 2))
      for (let i = 1; i < ys.length; i++) ys[i] = Math.max(ys[i], ys[i - 1] + LABEL_H)
      const overflow = ys.at(-1) + LABEL_H - height
      if (overflow > 0) {
        ys[ys.length - 1] -= overflow
        for (let i = ys.length - 2; i >= 0; i--) ys[i] = Math.min(ys[i], ys[i + 1] - LABEL_H)
      }
      return nodes.map((n, i) => ({ ...n, labelY: ys[i] }))
    }

    return { xL, xR, xC, yC, centerH, left: place(left), right: place(right), inLinks, outLinks, sumL, narrow }
  })

  let hovered = $state(null)
  const dim = (id) => hovered && hovered !== id
</script>

<div class="sankey" bind:clientWidth={width}>
  {#if layout}
    {@const L = layout}
    <svg {width} {height} class:narrow={L.narrow} role="img" aria-label="{center.name}{t.common.colon}{bn(L.sumL)}">
      <g class="links">
        {#each [...L.inLinks, ...L.outLinks] as l (l.id)}
          <path d={l.d} fill={l.color} class:dim={dim(l.id)} />
        {/each}
      </g>

      <rect class="center" x={L.xC} y={L.yC} width={NODE_W * 2} height={L.centerH} rx="3" />

      {#each L.left as n (n.id)}
        <g
          class="node"
          class:dim={dim(n.id)}
          role="listitem"
          onpointerenter={() => (hovered = n.id)}
          onpointerleave={() => (hovered = null)}
        >
          <rect x={L.xL} y={n.y0} width={NODE_W} height={Math.max(2, n.y1 - n.y0)} fill={n.color} />
          <path class="tick" d="M{L.xL - 4},{(n.y0 + n.y1) / 2} L{L.xL - 8},{n.labelY + LABEL_H / 2}" />
          <text x={L.xL - 12} y={n.labelY + 14} text-anchor="end">
            <tspan class="name">{L.narrow ? (n.short ?? n.name) : n.name}</tspan>
            <tspan class="amount" x={L.xL - 12} dy="16">{bn(n.value)}</tspan>
          </text>
        </g>
      {/each}

      {#each L.right as n (n.id)}
        <g
          class="node"
          class:dim={dim(n.id)}
          role="listitem"
          onpointerenter={() => (hovered = n.id)}
          onpointerleave={() => (hovered = null)}
        >
          <rect x={L.xR} y={n.y0} width={NODE_W} height={Math.max(2, n.y1 - n.y0)} fill={n.color} />
          <path
            class="tick"
            d="M{L.xR + NODE_W + 4},{(n.y0 + n.y1) / 2} L{L.xR + NODE_W + 8},{n.labelY + LABEL_H / 2}"
          />
          <text x={L.xR + NODE_W + 12} y={n.labelY + 14}>
            <tspan class="name">{L.narrow ? (n.short ?? n.name) : n.name}</tspan>
            <tspan class="amount" x={L.xR + NODE_W + 12} dy="16">{bn(n.value)}</tspan>
          </text>
        </g>
      {/each}

      <!-- above every column, so it never sits on a ribbon -->
      <text class="center-label" x={L.xC + NODE_W} y={TOP - 38} text-anchor="middle">{center.name}</text>
      <text class="center-amount" x={L.xC + NODE_W} y={TOP - 16} text-anchor="middle">{bn(L.sumL)}</text>
    </svg>
  {/if}
</div>

<style>
  .sankey {
    width: 100%;
  }
  svg {
    display: block;
    overflow: visible;
  }
  .links path {
    opacity: 0.4;
    transition: opacity 150ms;
  }
  .links path.dim {
    opacity: 0.12;
  }
  .center {
    fill: var(--text-primary);
  }
  .node {
    transition: opacity 150ms;
  }
  .node.dim {
    opacity: 0.4;
  }
  .tick {
    stroke: var(--axis);
    stroke-width: 1;
    fill: none;
  }
  text {
    font-size: 0.85rem;
    fill: var(--text-primary);
  }
  .narrow text {
    font-size: 0.75rem;
  }
  .name {
    font-weight: 600;
  }
  .amount {
    fill: var(--text-secondary);
    font-variant-numeric: tabular-nums;
  }
  .center-label {
    font-weight: 600;
  }
  .center-amount {
    font-family: var(--serif);
    font-weight: 700;
    font-size: 1.2rem;
  }
</style>
