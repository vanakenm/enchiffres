# enchiffres.be

Static site (Vite + Svelte 5), deployed on Netlify.

| URL | Source |
|---|---|
| `/` | `index.html` + `src/home.css`: home page, plain HTML |
| `/inequalities/` | `inequalities/index.html` → `src/main.js` → `src/App.svelte`: income scrollytelling |

Add a page: create `<slug>/index.html` and add it to `build.rollupOptions.input` in `vite.config.js`.

## Develop

```sh
npm install
npm run dev        # http://localhost:5173/ and http://localhost:5173/inequalities/
```

Pin one scene of the story without scrolling (dev only):
`/inequalities/?scene=result&income=36000`. Scene names are listed in `src/App.svelte`.

## Data

`src/data/income_be.json` is a copy of the WID extract, so the site builds on its own.
To regenerate it from the WID bulk files in the parent folder: `npm run data`.

## Deploy (Netlify)

`netlify.toml` sets the build (`npm run build`, publish `dist`). Either:

- **Git**: push this folder to a repository and import it in Netlify. If this folder isn't the
  repository root, set *Base directory* to it.
- **CLI**: `npx netlify-cli login`, then `npx netlify-cli deploy --build` (preview URL) and
  `npx netlify-cli deploy --build --prod`.

Custom domain: Netlify → *Domain management* → add `enchiffres.be`, then either point the
domain's nameservers to Netlify DNS, or add the DNS records Netlify shows at your registrar.
