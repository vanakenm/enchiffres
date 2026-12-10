<!--
  Sticky graphic + scrolling steps. Children render the step cards (each with class "step");
  `step` is bound to the index of the active card.
-->
<script>
  import { onMount } from 'svelte'
  import scrollama from 'scrollama'

  let { step = $bindable(0), graphic, children, offset = 0.6, enabled = true } = $props()
  let stepsEl

  onMount(() => {
    if (!enabled) return
    const scroller = scrollama()
    scroller
      .setup({ step: stepsEl.querySelectorAll('.step'), offset })
      .onStepEnter(({ index }) => (step = index))
    return () => scroller.destroy()
  })
</script>

<section class="scrolly">
  <div class="graphic">{@render graphic()}</div>
  <div class="steps" bind:this={stepsEl}>{@render children()}</div>
</section>

<style>
  .scrolly {
    position: relative;
  }
  .graphic {
    position: sticky;
    top: 0;
    height: 100vh;
    height: 100svh;
  }
  .steps {
    position: relative;
    margin-top: -100vh;
    margin-top: -100svh;
    pointer-events: none; /* let hover reach the chart; cards re-enable it */
  }
</style>
