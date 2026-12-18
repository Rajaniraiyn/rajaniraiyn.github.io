# Hosting: GitHub Pages + Cloudflare, with project subdomains

Notes on moving projects from `rajaniraiyn.dev/<repo>/` to `<name>.rajaniraiyn.dev` with real path routes.
Applied on 2026-12-19 for windows11 (windows.), actuate, CefSwift (cefswift.), unffi, react-alien-signals and svelte-sound. GitHub itself 301s the old `rajaniraiyn.dev/<repo>/` and `rajaniraiyn.github.io/<repo>/` paths (deep paths included) to the subdomain, so no Cloudflare redirect rule was needed.

## Current setup (checked read-only on 2026-12-19)

- `rajaniraiyn.dev` is served by the user site repo `Rajaniraiyn/rajaniraiyn.github.io` (Pages from a workflow, custom
  domain `rajaniraiyn.dev`, domain **verified** on the account).
- DNS is on Cloudflare and the apex is **proxied** (orange cloud): it resolves to Cloudflare IPs, Cloudflare terminates
  TLS and redirects `http` to `https`. GitHub holds no certificate for the apex (`https_certificate: null`,
  `https_enforced: false`), which is expected behind the proxy.
- Project repos without their own custom domain (for example `windows11`, `build_type: legacy`) are served under the
  user site's domain: `rajaniraiyn.github.io/windows11/` 301s to `rajaniraiyn.dev/windows11/`.
- `.dev` is on the HSTS preload list: every host must serve valid HTTPS from its first request. Plain-HTTP fallbacks
  don't exist.

## Giving a project its own subdomain

Per project, e.g. `windows11` to `windows.rajaniraiyn.dev`:

1. **DNS (Cloudflare):** `CNAME windows -> rajaniraiyn.github.io`. Point at the user's `github.io` host, never at
   `github.io/<repo>`. Create it as **DNS only (grey cloud)** first, so GitHub can see its own IPs and issue a Let's
   Encrypt certificate. Avoid wildcard records (`*.rajaniraiyn.dev`): they invite subdomain takeover.
2. **Repo settings > Pages > Custom domain:** `windows.rajaniraiyn.dev`. With Actions-based deploys this setting is the
   source of truth and no `CNAME` file is needed (a `CNAME` file only matters for branch-based "legacy" builds). Because
   `rajaniraiyn.dev` is already verified on the account, its subdomains are covered and other accounts can't claim them.
3. Wait for the certificate (minutes, up to 24 hours), then tick **Enforce HTTPS**. Until it exists, browsers refuse
   the host because of HSTS, so do the switch at a quiet time, or pre-create the DNS record before changing anything else.
4. **Optional proxy:** once GitHub's certificate is issued you can turn the orange cloud on with SSL mode **Full
   (strict)** (GitHub's certificate then matches the hostname). Never use Flexible with Enforce HTTPS on: that loops.
   Proxying buys Cloudflare redirect rules and caching, but certificate renewals can fail behind the proxy; if a renewal
   stalls, go back to grey cloud for a while.
5. **Build base:** the project now lives at `/`, not `/windows11/`. Change Vite's `base` (or the equivalent) and any
   hard-coded `/windows11/` asset paths, then redeploy.

## Paths instead of hash routes

GitHub Pages is a static file server: no rewrites, no server-side redirects, no custom headers.

- **Prerender every route** to `route/index.html` (this repo does it: `prerender-crawler` writes one file per page,
  with its own title, description, canonical, Open Graph, JSON-LD, plus `sitemap.xml` and `robots.txt`). Crawlers get
  real content and a `200`.
- **Trailing slashes:** Pages serves `/work/abacus/index.html` for `/work/abacus/` and 301s `/work/abacus` to
  `/work/abacus/`. Use the trailing-slash form everywhere: links, canonicals and sitemap (this repo already does).
- **`404.html`:** served with status `404` for anything not on disk. Don't use it as an SPA fallback for real pages (the
  "404 trick" that boots the app and routes client-side): every deep link then returns `404` to crawlers and link
  previews. Use it only for genuinely unknown paths, and to rescue old URLs client-side (below).
- **Old hash URLs** (`/#/work/@abacus`): the fragment never reaches the server, so only the page can redirect them.
  This site does it with a tiny inline script in `<head>` (`src/lib/legacy-hash.ts`) that runs before anything renders
  and `location.replace`s to the path route. Give each project the same few lines.

## Redirecting old locations

- **`rajaniraiyn.github.io/windows11/...`**: once the repo has its own custom domain, GitHub redirects it to
  `windows.rajaniraiyn.dev/...` itself.
- **`rajaniraiyn.dev/windows11/...`**: GitHub should do the same, since this host is the user site serving project
  paths. Check with `curl -sI https://rajaniraiyn.dev/windows11/` after the switch. Since the apex is proxied anyway, a
  Cloudflare **Single Redirect** rule (Rules > Redirect Rules, free plan) makes it explicit and independent of GitHub:
  - When: wildcard pattern, request URL `https://rajaniraiyn.dev/windows11/*`
  - Then: target `https://windows.rajaniraiyn.dev/${1}`, status 301, preserve query string.
  - Add a second rule for `https://rajaniraiyn.dev/windows11` (no slash) to `https://windows.rajaniraiyn.dev/`.

  One rule pair per moved project; the free plan allows 10 rules, and Bulk Redirects cover more.

- **No proxy?** Then the only fallback is a static stub: keep a `windows11/index.html` in the user site containing
  `<link rel="canonical">`, `<meta http-equiv="refresh" content="0; url=https://windows.rajaniraiyn.dev/">` and a
  `location.replace` that carries over the path and hash. Search engines treat an instant meta refresh as a permanent
  redirect.

## Checklist per project

1. Grey-cloud `CNAME <name> -> rajaniraiyn.github.io` on Cloudflare.
2. Repo > Pages > custom domain `<name>.rajaniraiyn.dev`; wait for the certificate; Enforce HTTPS.
3. Base path `/`, path routes prerendered to `index.html` files, trailing-slash links and canonicals, sitemap and
   robots on the new host.
4. Inline hash-to-path redirect for old `#/` links.
5. Redirect `rajaniraiyn.dev/<repo>/*` (Cloudflare rule or stub page); confirm with `curl -sI`.
6. Optionally orange-cloud the record with SSL Full (strict).
7. Update links on rajaniraiyn.dev (project homepages in `src/data/projects.ts`) and the repo's "website" field.

## Caching hashed assets (recommended Cloudflare rule)

GitHub Pages serves everything with `Cache-Control: max-age=600`, including `/assets/*`, whose file names carry a
content hash and never change. Because the apex is proxied, one free Cloudflare **Cache Rule** (Caching > Cache Rules)
lets browsers and the edge keep them for a year:

- When: `URI Path starts with "/assets/"` (and hostname equals `rajaniraiyn.dev`).
- Then: Eligible for cache; Edge TTL: ignore origin, 1 year; Browser TTL: override origin, 1 year.

Leave HTML, `sitemap.xml`, `robots.txt`, `llms.txt` and the feed on the origin's 10 minutes, so a deploy shows up
quickly. Purging isn't needed after a deploy: new assets get new names.

## Deploying this site

`.github/workflows/deploy.yml` runs on `push` to `main`, on manual dispatch, and weekly half an hour after
`sync.yml`. It checks, tests, builds from the checked-in data snapshots, and uploads `dist/client` to the user site's
Pages. `sync.yml` refreshes those snapshots weekly (the calendar needs the `GH_PROFILE_TOKEN` secret) and commits
changes; a push made with the Actions token can't trigger the deploy itself, hence the schedule. Merging this branch
into `main` of `rajaniraiyn.github.io` deploys it; nothing on other branches triggers it.
