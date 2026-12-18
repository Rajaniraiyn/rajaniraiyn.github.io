# Architecture

How the site is put together, and why. Commands and conventions are in `AGENTS.md`; hosting is in `docs/hosting.md`.

## Build time vs runtime

At build time:

- `bun scripts/sync.ts`, `bun run sync:open-source` and `bun run sync:writing` fetch public data (contribution counts, public repos, merged upstream PRs, DEV.to and other external entries with their covers) into `src/data/*.json` and `src/assets/writing/`. CI runs them weekly (`.github/workflows/sync.yml`) and commits any change; deploys build only from the committed snapshots, so a deploy never depends on an API.
- The calendar needs a repository secret `GH_PROFILE_TOKEN`: a personal access token (classic with `read:user`, or fine-grained with no extra permissions) for the profile's owner, so private contributions count as they do on the GitHub profile. The sync fails if it's missing. Locally, the scripts fall back to the `gh` CLI's login.
- Pushes made with the Actions token don't start other workflows, so `deploy.yml` also runs on a schedule half an hour after the weekly sync.
- Vite builds a client bundle and a server bundle. `prerender-crawler` renders every route with the server bundle into `dist/client/<path>/index.html`, then writes `sitemap.xml`, `robots.txt`, the Markdown twins and `llms.txt`.
- Beasties inlines each page's critical CSS; the full stylesheet is linked at the end of `<body>`.
- Derived numbers are computed where they're used, from the snapshots: contribution levels (`src/lib/levels.ts`), per-repo upstream totals and the spiral's weights (`src/lib/spiral.ts`).

At runtime, the browser:

- paints the prerendered HTML and inlined CSS with no JS;
- hydrates the shell and the current route (Solid 2 hydration keeps the server DOM);
- after that, navigates as an SPA with a view transition between routes. Old `/#/work/@x` links are redirected by `src/lib/legacy-hash.ts`.

## Prerendered, hydrated, lazy

| Piece                                                    | First paint                                          | JS                                                                                                                 |
| -------------------------------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Header, about, work list, projects, lab, connect, footer | prerendered                                          | hydrated with the route                                                                                            |
| Contribution calendar                                    | prerendered inside `NoHydration`                     | none for the grid; the tooltip (`contributions-tooltip.tsx`) loads near the viewport and binds by event delegation |
| Upstream map                                             | a server-only copy, prerendered inside `NoHydration` | `upstream-map.tsx` loads near the viewport (`WhenVisible`) and removes the static copy once it settles             |
| Stack grid                                               | static icons                                         | the tooltip version loads near the viewport                                                                        |
| Platformer                                               | nothing                                              | `src/game/` loads only with `?game=true` (the footer's secret link); sprites load when it starts                   |
| Wallpapers                                               | prerendered thumbnails, the first three eager        | the viewer dialog is in the route's own chunk, so other pages don't pay for it                                     |

Why:

- **NoHydration for big static blocks.** The calendar is ~370 cells. Hydrating it would cost JS and work for something that never changes, so it stays plain HTML and only the tooltip is code.
- **The SSR-only ternary.** `const Prerendered = import.meta.env.SSR ? Component : () => null` at module level is what keeps a server-only copy out of the client bundle. `import.meta.env.SSR && <X/>` inside JSX doesn't work: the compiler wraps it in a memo and X ships anyway.
- **`WhenVisible` plus `lazy()`** for interactive pieces below the fold, so their code waits until someone scrolls near them (400px margin) and the first load stays small.

## Preload and priority

- Solid's router owns preloads. The entry graph is preloaded at default priority, the current route's chunks with `fetchpriority="low"` (the HTML is already painted), and other routes on intent (`intentPreload()`: hover or focus on a link). No hand-written preload tags.
- Only the page's main image gets `fetchpriority="high"`: a company logo on a milestone page, the first wallpaper. Nothing above the fold is `loading="lazy"`.
- Fonts are self-hosted, with `font-display: swap`.

## Folders

```
src/
  data/        content and synced snapshots: plain typed values, no UI
  lib/         pure logic (date formatting, levels, spiral weights, legacy redirects), unit tested
  components/
    atoms/     one element or one ui-sdk part (Icon, Badge, TooltipCard, WhenVisible)
    molecules/ compositions (ProjectAccordion, UpstreamMap, Contributions, Section)
  routes/      pages only (filesystem-routing); each sets its own route.info for head tags
  game/        the platformer: engine (pure, tested), overlay, sprites, sound
  app.tsx      shell: header, footer, backdrop, route head tags
  document.tsx static <head>, server only
  styles.css   tokens, reset, base rules; motion.css for animations
scripts/       sync and preview scripts
docs/          this file, hosting
```

Dependencies point one way: routes, then molecules, then atoms, with `data` and `lib` below them all. `data` never imports components, and `lib` never touches the DOM.

## ui-sdk first

- Use ui-sdk's primitives for interactive parts: Accordion, Tooltip, Dialog, SegmentedControl, Switch, Toggle. Wrap one only when the site needs a shared look (`TooltipCard`). Don't rebuild one by hand.
- Its default styles (`@ui-sdk/core/web.css`) apply. Override them with utilities on the part, not with new CSS. Where a default is right, keep it: the accordion draws its own chevron, for example.
- Colours come from ui-sdk's `--ui-*` tokens, mapped to Tailwind classes in `@theme inline`. A new colour is a new token, with light and dark values from `light-dark()`. Examples are `--ui-employer` and `--ui-level-0..6`.
- The cascade layer order is pinned first in `<head>` (`src/document.tsx`): `properties, reset, ui-sdk, theme, base, utilities`. Without it, ui-sdk's runtime-injected styles would declare `ui-sdk` first, and the site's reset would override them. Element resets go in `reset`, below ui-sdk. Site-wide element rules go in `base`, and components use utilities.

## Motion

- Route changes use a view transition (`src/view-transitions.ts`). Company logos morph between the work list and their page, and wallpapers morph between the gallery and the viewer.
- Prefer CSS transitions on real properties over view transitions for in-place changes. The upstream map animates `flex-grow`. Snapshots of text scale and blur when a box changes shape.
- Everything respects `prefers-reduced-motion`.
