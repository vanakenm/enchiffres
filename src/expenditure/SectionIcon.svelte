<!--
  Small pictograms for the largest budget tiles, keyed by section id.
  Line icons on a 48-unit grid, drawn in the tile's text colour; the EU stars keep their yellow.
  Unknown ids render nothing.
-->
<script>
  let { id, size = 48 } = $props()

  // 12 five-pointed stars on a circle, as on the European flag
  const star = (cx, cy, r) =>
    Array.from({ length: 10 }, (_, i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / 5
      const rr = i % 2 ? r * 0.4 : r
      return `${(cx + rr * Math.cos(a)).toFixed(2)},${(cy + rr * Math.sin(a)).toFixed(2)}`
    }).join(' ')
  const euStars = Array.from({ length: 12 }, (_, i) => {
    const a = (i * Math.PI) / 6
    return star(24 + 17.5 * Math.sin(a), 24 - 17.5 * Math.cos(a), 5)
  })

  const FLAGS = ['flandre', 'wallonie', 'bruxelles', 'germanophone']
</script>

{#if id === 'lsf'}
  <!-- the four flags of the federated entities, grouped -->
  <span class="flags" style:--w="{size * 0.62}px">
    {#each FLAGS as f (f)}
      <img src="/flags/{f}.svg" alt="" />
    {/each}
  </span>
{:else if ['24', '51', '16', '52', '33'].includes(id)}
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6"
    stroke-linecap="round" stroke-linejoin="round">
    {#if id === '24'}
      <!-- caduceus: a winged staff with two snakes -->
      <path d="M24 7v37" />
      <circle cx="24" cy="5.5" r="1.9" fill="currentColor" stroke="none" />
      <path d="M22 10.5c-4-3.2-10-3.6-16-2.4 3.2 2.2 7.2 3.2 10.5 3.1-2.2 1.2-4.4 1.6-6.8 2.1 4.6 1.3 9 .4 12.3-1.4" />
      <path d="M26 10.5c4-3.2 10-3.6 16-2.4-3.2 2.2-7.2 3.2-10.5 3.1 2.2 1.2 4.4 1.6 6.8 2.1-4.6 1.3-9 .4-12.3-1.4" />
      <path d="M20.5 15.5c-4 2.2-2.8 6 3.5 7.8s6 5.2 0 7.2-6 5.2 0 7.2c2.6.9 2.4 3.2.8 4.3" />
      <path d="M27.5 15.5c4 2.2 2.8 6-3.5 7.8s-6 5.2 0 7.2 6 5.2 0 7.2c-2.6.9-2.4 3.2-.8 4.3" />
      <circle cx="19.8" cy="15.2" r="1.6" fill="currentColor" stroke="none" />
      <circle cx="28.2" cy="15.2" r="1.6" fill="currentColor" stroke="none" />
    {:else if id === '51'}
      <!-- a euro coin -->
      <circle cx="24" cy="24" r="19" />
      <path d="M31 16.5a9.5 10.5 0 1 0 0 15" />
      <path d="M14.5 21.5h12M14.5 27h12" />
    {:else if id === '16'}
      <!-- a tank -->
      <path d="M8 33h32a4 4 0 0 1 0 8H8a4 4 0 0 1 0-8z" />
      <path d="M12 33v-4.5h24V33" />
      <path d="M17 28.5v-5a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v5" />
      <path d="M31 23h13" />
      <circle cx="13" cy="37" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="20" cy="37" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="27" cy="37" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="34" cy="37" r="1.4" fill="currentColor" stroke="none" />
    {:else if id === '52'}
      <!-- the twelve stars of the European flag -->
      {#each euStars as points, i (i)}
        <polygon {points} fill="#ffcc00" stroke="none" />
      {/each}
    {:else if id === '33'}
      <!-- a bus, seen from the front -->
      <rect x="10" y="6" width="28" height="32" rx="5" />
      <rect x="14" y="11" width="20" height="12" rx="2" />
      <path d="M15 42v-4M33 42v-4M6 14v6M42 14v6" />
      <circle cx="16" cy="30.5" r="1.8" fill="currentColor" stroke="none" />
      <circle cx="32" cy="30.5" r="1.8" fill="currentColor" stroke="none" />
    {/if}
  </svg>
{/if}

<style>
  svg {
    display: block;
    opacity: 0.85;
  }
  .flags {
    display: grid;
    grid-template-columns: repeat(2, var(--w));
    gap: 6px;
  }
  .flags img {
    display: block;
    width: var(--w);
    aspect-ratio: 3 / 2;
    box-shadow: 0 0 0 1px rgb(0 0 0 / 0.2);
  }
</style>
