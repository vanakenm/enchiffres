<script>
  import { hierarchy, treemap, treemapSquarify } from 'd3-hierarchy'
  import { bn, percent, PCT } from './format.js'
  import { t as texts } from '../i18n/index.js'

  const c = texts.expenditure.treemap

  /**
   * @type {{
   *   items: {id: string, name: string, group: string, value: number}[],
   *   total: number,
   *   colors: Record<string, string>,
   *   inks?: Record<string, string>,
   *   drillable?: Set<string>,
   *   onselect?: (item: object) => void,
   *   icon?: import('svelte').Snippet<[{id: string, size: number}]>,
   * }}
   * `inks`: text colour per group (default: primary text). `drillable` tiles are buttons calling `onselect`.
   * `icon`: optional snippet drawn in the bottom-right corner of tiles large enough to hold it;
   * it renders nothing for ids it does not know.
   */
  let { items, total, colors, inks = {}, drillable = new Set(), onselect, icon } = $props()

  let width = $state(0)
  // landscape on wide screens, taller on phones so small tiles stay readable
  const height = $derived(width < 600 ? width * 1.4 : Math.min(width * 0.6, 620))

  const tiles = $derived.by(() => {
    if (!width) return []
    const root = hierarchy({ children: items }).sum((d) => d.value ?? 0)
    treemap()
      .tile(treemapSquarify.ratio(1.2))
      .size([width, height])
      .paddingInner(2)(root) // 2px surface gap between tiles
    return root.leaves().map((l) => ({ ...l.data, x: l.x0, y: l.y0, w: l.x1 - l.x0, h: l.y1 - l.y0 }))
  })

  const pct = (v) => {
    const p = v / total
    return p < 0.01 ? `< 1${PCT}` : percent(p)
  }

  let hovered = $state(null)
  // a new set of tiles (zoom in or out): drop the hover of the old one
  $effect(() => {
    items
    hovered = null
  })
  let pointer = $state({ x: 0, y: 0 })
  function move(e, tile) {
    const box = e.currentTarget.parentNode.getBoundingClientRect()
    pointer = { x: e.clientX - box.left, y: e.clientY - box.top }
    hovered = tile
  }
</script>

<div class="treemap" bind:clientWidth={width} style:height="{height}px" role="list">
  {#each tiles as t (t.id)}
    {@const showName = t.w > 64 && t.h > 30}
    {@const showValue = showName && t.h > 52}
    {@const drill = drillable.has(t.id)}
    <svelte:element
      this={drill ? 'button' : 'div'}
      class="tile"
      class:drill
      class:dim={hovered && hovered.id !== t.id}
      class:labelled={showName}
      role={drill ? undefined : 'listitem'}
      tabindex="0"
      aria-label="{t.name}{texts.common.colon}{bn(t.value)}, {pct(t.value)} {c.ofTotal}{drill ? `. ${c.detail}` : ''}"
      onclick={drill ? () => onselect?.(t) : undefined}
      style:left="{t.x}px"
      style:top="{t.y}px"
      style:width="{t.w}px"
      style:height="{t.h}px"
      style:background={colors[t.group]}
      style:color={inks[t.group]}
      onpointermove={(e) => move(e, t)}
      onpointerleave={() => (hovered = null)}
      onfocus={() => {
        hovered = t
        pointer = { x: t.x + t.w / 2, y: t.y + t.h / 2 }
      }}
      onblur={() => (hovered = null)}
    >
      {#if showName}
        <span class="name" class:big={t.w > 220 && t.h > 120}>{t.name}</span>
        {#if showValue}<span class="value">{bn(t.value)}</span>{/if}
        {#if drill && t.h > 90}<span class="more">{c.detail} →</span>{/if}
      {/if}
      {#if icon && t.w > 90 && t.h > 110}
        <span class="icon" aria-hidden="true">
          {@render icon({ id: t.id, size: Math.min(120, Math.max(40, Math.min(t.w, t.h) * 0.32)) })}
        </span>
      {/if}
    </svelte:element>
  {/each}

  {#if hovered}
    <div
      class="tooltip"
      class:left={pointer.x > width / 2}
      class:up={pointer.y > height / 2}
      style:left="{pointer.x}px"
      style:top="{pointer.y}px"
    >
      <strong>{hovered.name}</strong>
      <span>{bn(hovered.value)} · {pct(hovered.value)} {c.ofTotal}</span>
      {#if drillable.has(hovered.id)}<span>{c.click}</span>{/if}
    </div>
  {/if}
</div>

<style>
  .treemap {
    position: relative;
    width: 100%;
  }
  .tile {
    position: absolute;
    border-radius: 4px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    gap: 0.1rem;
    color: var(--text-primary); /* dark ink reads on all three fills (≥ 4,2:1) */
    font-size: 0.8rem;
    line-height: 1.2;
    cursor: default;
    transition: opacity 150ms;
    outline-offset: -3px;
  }
  /* padding only on labelled tiles: it would give tiny tiles a minimum size */
  .tile.labelled {
    padding: 0.4rem 0.5rem;
  }
  button.tile {
    border: none;
    font: inherit;
    text-align: left;
    justify-content: flex-start;
    align-items: stretch;
    cursor: pointer;
  }
  .icon {
    position: absolute;
    right: 0.5rem;
    bottom: 0.5rem;
    line-height: 0;
    pointer-events: none;
  }
  .more {
    margin-top: auto;
    font-weight: 600;
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  .tile.dim {
    opacity: 0.55;
  }
  .tile:focus-visible {
    outline: 2px solid var(--text-primary);
  }
  .name {
    font-weight: 600;
    hyphens: auto;
  }
  .name.big {
    font-size: 1.05rem;
  }
  .value {
    font-variant-numeric: tabular-nums;
  }
  .tooltip {
    position: absolute;
    z-index: 2;
    pointer-events: none;
    transform: translate(12px, 12px);
    display: grid;
    gap: 0.15rem;
    max-width: 18rem;
    padding: 0.5rem 0.7rem;
    background: var(--surface-1);
    border: 1px solid var(--grid);
    border-radius: 6px;
    box-shadow: 0 6px 20px rgb(0 0 0 / 0.12);
    font-size: 0.85rem;
  }
  .tooltip.left {
    transform: translate(calc(-100% - 12px), 12px);
  }
  .tooltip.up {
    transform: translate(12px, calc(-100% - 12px));
  }
  .tooltip.left.up {
    transform: translate(calc(-100% - 12px), calc(-100% - 12px));
  }
  .tooltip span {
    color: var(--text-secondary);
  }
</style>
