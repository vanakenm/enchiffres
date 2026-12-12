<!-- Language switch, top right of the page (links to the same page in each language),
     with the automatic translation notice on the translated pages. The home pages, plain
     HTML, have the same markup. -->
<script>
  import '../langbar.css'
  import { LANGS, lang, path, t, url } from '../i18n/index.js'
</script>

<div class="langbar">
  {#if t.common.notice}<p>{t.common.notice}</p>{/if}
  <nav aria-label={t.common.languages}>
    {#each LANGS as l (l)}
      <a href={url(path, l)} lang={l} hreflang={l} aria-current={l === lang ? 'page' : undefined}>{l.toUpperCase()}</a>
    {/each}
  </nav>
</div>
