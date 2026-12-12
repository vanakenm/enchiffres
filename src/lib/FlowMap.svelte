<script>
  import { draw, fade } from 'svelte/transition'
  import { cubicOut } from 'svelte/easing'
  import map from '../data/belgium_map.json'
  import { bn, eur } from './format.js'
  import { t } from '../i18n/index.js'

  /**
   * Belgium with arrows from the federal state to each entity, width proportional to the amount.
   * @type {{
   *   flows: {id: string, name: string, value: number, perCapita?: number, detail?: string, flag?: string,
   *           target: [number, number], label: [number, number], anchor?: 'start'|'middle'|'end'}[],
   *   color: string,
   *   tint: string,
   *   max: number,
   *   key: string,
   * }}
   * `target`/`label`: map coordinates (map.width × map.height). `max`: amount drawn at full width,
   * shared between views so their arrows compare. `key`: changing it replays the arrows.
   * `flag`: URL of a 3:2 flag drawn above the label.
   */
  let { flows, color, tint, max, key } = $props()

  const TOP = 150 // room above the map for the origin
  const MAX_W = 34
  const ORIGIN = { x: 420, y: -TOP + 40 }

  let clientWidth = $state(800)
  // keep text a readable size when the map is drawn small
  const k = $derived(Math.min(2, map.width / Math.max(clientWidth, 1)))

  const width = (v) => Math.max(2.5, (v / max) * MAX_W)

  const arrows = $derived.by(() => {
    // fan the start points along the origin box, in the order of the targets left to right
    const order = [...flows].sort((a, b) => a.target[0] - b.target[0])
    const total = order.reduce((s, f) => s + width(f.value), 0) + (order.length - 1) * 6
    let x = ORIGIN.x - total / 2
    return order.map((f) => {
      const w = width(f.value)
      const start = [x + w / 2, ORIGIN.y + 22]
      x += w + 6
      const [tx, ty] = f.target
      // control point: straight down from the start, then bend toward the target
      const c = [start[0], start[1] + (ty - start[1]) * 0.55]
      const dx = tx - c[0]
      const dy = ty - c[1]
      const len = Math.hypot(dx, dy) || 1
      const [ux, uy] = [dx / len, dy / len]
      const headLen = Math.max(12, w * 0.8)
      const headHalf = w / 2 + 7
      const end = [tx - ux * headLen, ty - uy * headLen]
      const head = [
        [tx, ty],
        [end[0] - uy * headHalf, end[1] + ux * headHalf],
        [end[0] + uy * headHalf, end[1] - ux * headHalf],
      ]
      return {
        ...f,
        w,
        d: `M${start[0]},${start[1]} Q${c[0]},${c[1]} ${end[0]},${end[1]}`,
        head: head.map((p) => p.join(',')).join(' '),
      }
    })
  })
</script>

<div class="flowmap" bind:clientWidth>
  <svg viewBox="0 {-TOP} {map.width} {map.height + TOP}" role="img" aria-labelledby="flowmap-desc">
    <desc id="flowmap-desc">
      {flows.map((f) => `${f.name}${t.common.colon}${bn(f.value)}`).join(' ; ')}
    </desc>

    <g class="land">
      {#each ['flandre', 'wallonie', 'bruxelles', 'germanophone'] as id (id)}
        <path d={map.shapes[id].d} style:fill={tint} />
      {/each}
    </g>

    <g class="origin" transform="translate({ORIGIN.x},{ORIGIN.y})" style:font-size="{15 * k}px">
      <rect x={-95 * k} y={-20 * k} width={190 * k} height={42 * k} rx="6" />
      <text y={6 * k} text-anchor="middle">{t.expenditure.transfers.federal}</text>
    </g>

    {#key key}
      <g class="arrows">
        {#each arrows as a, i (a.id)}
          <path
            class="shaft"
            d={a.d}
            stroke={color}
            stroke-width={a.w}
            in:draw={{ duration: 900, delay: i * 150, easing: cubicOut }}
          />
          <polygon points={a.head} fill={color} in:fade={{ duration: 200, delay: 800 + i * 150 }} />
        {/each}
      </g>
      <g class="flags">
        {#each arrows as a, i (a.id)}
          {#if a.flag}
            {@const fw = 39 * k}
            {@const fh = 26 * k}
            {@const fx = a.anchor === 'end' ? a.label[0] - fw : a.label[0]}
            {@const fy = a.label[1] - 17 * k - fh}
            <g in:fade={{ duration: 300, delay: 900 + i * 150 }}>
              <image href={a.flag} x={fx} y={fy} width={fw} height={fh} preserveAspectRatio="none" />
              <rect x={fx} y={fy} width={fw} height={fh} />
            </g>
          {/if}
        {/each}
      </g>
      <g class="labels" style:font-size="{17 * k}px">
        {#each arrows as a, i (a.id)}
          <text
            x={a.label[0]}
            y={a.label[1]}
            text-anchor={a.anchor ?? 'start'}
            in:fade={{ duration: 300, delay: 900 + i * 150 }}
          >
            <tspan class="name" x={a.label[0]}>{a.name}</tspan>
            <tspan class="amount" x={a.label[0]} dy="1.25em">{bn(a.value)}</tspan>
            {#if a.perCapita}
              <tspan class="sub" x={a.label[0]} dy="1.2em">{eur(a.perCapita)} {t.common.perInhabitant}</tspan>
            {/if}
            {#if a.detail}
              <tspan class="sub" x={a.label[0]} dy="1.2em">{a.detail}</tspan>
            {/if}
          </text>
        {/each}
      </g>
    {/key}
  </svg>
</div>

<style>
  .flowmap {
    width: 100%;
    max-width: 760px;
  }
  svg {
    display: block;
    width: 100%;
    height: auto;
    overflow: visible;
  }
  .land path {
    stroke: var(--surface-1);
    stroke-width: 2;
    stroke-linejoin: round;
    transition: fill 400ms;
  }
  .origin rect {
    fill: var(--text-primary);
  }
  .origin text {
    fill: var(--surface-1);
    font-weight: 600;
  }
  .shaft {
    fill: none;
    stroke-linecap: butt;
  }
  .flags rect {
    fill: none;
    stroke: rgb(0 0 0 / 0.25);
    stroke-width: 1;
  }
  .labels text {
    fill: var(--text-primary);
    paint-order: stroke;
    stroke: var(--surface-1);
    stroke-width: 4px;
    stroke-linejoin: round;
  }
  .name {
    font-weight: 600;
  }
  .amount {
    font-weight: 700;
    font-size: 1.25em;
  }
  .sub {
    fill: var(--text-secondary);
    font-size: 0.85em;
  }
</style>
