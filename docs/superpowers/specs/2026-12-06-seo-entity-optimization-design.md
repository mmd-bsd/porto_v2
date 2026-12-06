# SEO & Entity Optimization — Design

Date: 2026-12-06
Owner: Mohammad Baghersad
Status: Approved (design); implementation pending

## Context

`www.baghersad.ir` is a Vite + React 19 single-page portfolio deployed on Cloudflare.
The site is live and returns `200` to Googlebot, Bingbot and Yandex, but:

- The served HTML is an empty `<div id="root"></div>`; all content is client-rendered.
- `site:baghersad.ir` returned no indexed pages in the search index checked on 2026-12-06.
- The site contains no Persian text, so the query `باقرصاد` has nothing to match.
- `robots.txt` is Cloudflare-managed and blocks GPTBot, ClaudeBot, Perplexity, ChatGPT-User,
  Google-Extended and other AI crawlers.
- `sitemap.xml` lists hash fragments (`/#projects`, `/#project-…`) that search engines do not
  index as separate pages.
- `baghersad.ir` (apex) and `http://` both return `200` without redirecting to the canonical
  `https://www.baghersad.ir/`.
- JSON-LD is a minimal `Person`: no Persian `alternateName`, no `alumniOf`, no `knowsAbout`.
- No Google Search Console or Bing Webmaster Tools verification is present.
- `og-image.webp` is 1253×1253 (square), so large-card previews crop.

Search intent to target:

1. `baghersad` (surname; contested by several academics)
2. `باقرصاد` (Persian surname; also contested)
3. `Mohammad Baghersad` / `محمد باقرصاد` (full name; realistic win)

## Goals

- Serve real, crawlable HTML containing the name, role, bio, projects, skills and education
  without requiring JavaScript execution.
- Make the site's entity graph explicit and authoritative: Persian name alias, universities,
  expertise, and external profiles.
- Fix indexation blockers: clean sitemap, verification, canonical/domain hygiene.
- Preserve the existing visual design, section anchors, theme system and reduced-motion support.

## Non-goals

- Full Persian-language page or RTL redesign (user chose metadata-only Persian targeting).
- Real path-based project routes (`/projects/:slug`). This requires Cloudflare SPA fallback
  configuration outside the current repo setup and is deferred.
- Buying backlinks or content marketing.

## Approaches considered

### A. Prerender the real app (SSR) + hydrate — chosen

Render the existing React tree to HTML at build time with React's synchronous
`renderToString` (the home page is fully eager, so no Suspense streaming is needed),
inject into `dist/index.html`, then `hydrateRoot` on the client.

Pros: single source of truth, no duplicated content, real HTML for crawlers, better LCP/CLS.
Cons: build pipeline change, theme refactor to avoid hydration mismatch, above-the-fold
sections become eager imports (code-splitting retained for `ProjectDetail`).

### B. Static SEO shell injected at build — fallback

Generate a separate plain HTML content block and inject it into `#root`; React replaces it.

Pros: low risk, no hydration work. Cons: duplicated content, visible flash, no rendering gain.
Use only if A fails verification.

### C. Metadata-only — rejected

Does not solve the empty-HTML/indexation problem.

## Design

### 1. Crawlable rendering and build pipeline

New files:

- `src/entry-server.tsx` — renders `<App />` wrapped in `<MotionConfig reducedMotion="user">`
  through `renderToString` and returns the HTML string. A synchronous renderer is deliberate:
  Cloudflare's Workers build auto-configures `@cloudflare/vite-plugin`, which externalizes
  Node built-ins, so the SSR entry must not import `node:stream` or use
  `renderToPipeableStream`.
- `scripts/prerender.mjs` — reads `dist/index.html`, injects the rendered HTML into
  `<div id="root">…</div>`, writes the file back, deletes `dist-ssr/`.

`package.json` build:

```json
"build": "vite build && vite build --ssr src/entry-server.tsx --outDir dist-ssr && node scripts/prerender.mjs"
```

`.gitignore` gains `dist-ssr/`.

Client entry (`src/main.tsx`) switches from `createRoot` to `hydrateRoot`.

`src/App.tsx` changes:

- `Hero`, `ProjectGallery`, `SkillsResearch`, `Footer` become eager imports.
- `ProjectDetail` stays `React.lazy` behind `Suspense` (only rendered on project selection,
  never in the initial server tree).
- This is a deliberate departure from the current “everything lazy” rule: hydrating a
  suspended boundary discards server-rendered HTML and flashes empty sections. The home
  page needs these sections immediately anyway.

Theme hydration:

- `index.html` gets a small blocking inline script that reads `localStorage.theme` /
  `prefers-color-scheme` and sets `document.documentElement.dataset.theme` before paint.
- `Header` stops taking the `theme` prop and stops rendering a theme-dependent icon. Both
  Sun and Moon icons render; CSS in `src/index.css` shows the correct one from
  `html[data-theme]`. `onThemeToggle` stays.
- `App` keeps its theme state for toggling, initialized from the already-set
  `document.documentElement.dataset.theme` (falling back to `dark`). Because no markup
  depends on this state, the server/client mismatch cannot produce a hydration error.

Pre-hydration visibility:

- `Hero`’s outer fade wrapper uses `initial={false}` so the name, badge, bio and CTAs are
  visible in the static HTML before hydration. Inner profile-photo animation remains.
- `<noscript>` in `index.html` forces `opacity: 1` for inline `opacity:0` styles so no-JS
  visitors and non-JS crawlers see the full page.

Verification gate:

- Built `dist/index.html` must contain `Mohammad Baghersad`, `باقرصاد`, project titles,
  university names and skills in the raw HTML (`curl` check).
- Dev/prod console must show zero hydration errors.
- Image URLs emitted by the SSR build must match the hashed assets from the client build.
- `npm run lint` (`tsc --noEmit`) must pass.

If verification fails and cannot be fixed quickly, fall back to approach B.

### 2. Metadata and structured data (`index.html`)

Title:

```
Mohammad Baghersad (محمد باقرصاد) — Robotics & Embedded Systems Engineer
```

Description:

```
Mohammad Baghersad (محمد باقرصاد) is a robotics and embedded systems engineer and PhD
candidate in Mechatronics at the University of Tehran, specializing in control systems,
computer vision, STM32, ROS and automation. Explore projects, research and CV.
```

Also update:

- `meta name="keywords"` with `Mohammad Baghersad`, `Baghersad`, `محمد باقرصاد`,
  `باقرصاد`, robotics/embedded/mechatronics terms (harmless; some engines still read it).
- `meta name="robots"` → `index, follow, max-image-preview:large, max-snippet:-1,
  max-video-preview:-1`.
- `og:site_name`, `og:locale=en_US`, `og:locale:alternate=fa_IR`, updated OG/Twitter copy.
- Self-referencing canonical `https://www.baghersad.ir/`.
- Keep `theme-color`, fonts and icon links unchanged.

JSON-LD `@graph` with:

- `WebSite` — url, `name`, Persian `alternateName`, `inLanguage`, publisher → Person.
- `ProfilePage` — url, name, `isPartOf` → WebSite, `mainEntity` → Person.
- `Person` — name, `alternateName` (`محمد باقرصاد`, `باقرصاد`), jobTitle, description, url,
  image, email, telephone, `nationality` (Iran), `address.addressCountry` (`IR`),
  `alumniOf` (University of Isfahan, Shahid Beheshti University, University of Tehran),
  `affiliation` (University of Tehran), `knowsAbout` (Robotics, Embedded systems, Control
  systems, Mechatronics, Computer vision, STM32, ROS, MATLAB, SolidWorks, Automation),
  `sameAs` (GitHub, LinkedIn, Telegram).

Visible copy:

- Add a short English bio paragraph naming “Mohammad Baghersad” in the third person
  (entity signal). No visible Persian text, per the user's choice.
- City-level location is omitted until confirmed; only country `IR` is published.

### 3. Sitemap, robots and domain hygiene

`public/sitemap.xml`:

- Keep only real URLs: `https://www.baghersad.ir/` and
  `https://www.baghersad.ir/CV-Mohammad-Baghersad.pdf`.
- Remove all hash fragments.
- Set `lastmod` to `2026-12-06` initially; update it only on material content changes
  (Google ignores unreliable `lastmod` values).

`public/robots.txt`:

- Keep `User-agent: * / Allow: /` and the sitemap line.
- Document that Cloudflare's managed robots block (GPTBot, ClaudeBot, Perplexity, etc.)
  is controlled in the Cloudflare dashboard and currently blocks AI-search visibility.
  Googlebot/Bingbot are unaffected.

Manual Cloudflare steps to document for the user:

1. SSL/TLS → Edge Certificates → Always Use HTTPS: On.
2. Redirect Rule / Bulk Redirect: `baghersad.ir` → `https://www.baghersad.ir` (301).
3. Optional: disable “Block AI bots” if AI-search visibility is wanted.
4. Optional: enable Crawler Hints / IndexNow.

### 4. Project-level metadata

`ProjectDetail` sets on open:

- `document.title` → `<Project title> — Mohammad Baghersad`
- `meta[name=description]` → project short description
- A `CreativeWork` JSON-LD block (name, description, url, author → Person, keywords)

On close, restore the homepage title/description and remove the project JSON-LD.
Canonical remains the homepage because project URLs are hash fragments.

### 5. Measurement, verification and off-page

Search Console:

1. Add a Domain property for `baghersad.ir`.
2. Verify via DNS TXT in Cloudflare (no code change).
3. Submit `https://www.baghersad.ir/sitemap.xml`.
4. URL Inspection → Request indexing for the homepage after deploy.

Bing Webmaster Tools:

1. Add the site and import verification from Google Search Console.
2. Submit the sitemap.
3. Enable IndexNow (or Cloudflare Crawler Hints).

Off-page entity checklist (user actions):

- GitHub (`mmd-bsd`): set Website to `https://www.baghersad.ir`; add name and Persian name
  to the profile README.
- LinkedIn: website field → site; headline mentions robotics/embedded.
- Telegram bio/channel → site.
- ORCID / Google Scholar if applicable; add to `sameAs` once known.
- University/lab profile pages, email signature, CV PDF (site URL + Persian name).
- Only relevant, first-party profiles — no link buying.

## Success criteria

- Raw HTML at `/` contains the name (English + Persian), projects, skills and universities.
- Zero hydration errors; `tsc --noEmit` passes; Lighthouse SEO ≥ 95.
- Google Search Console shows the property verified, sitemap processed, homepage indexed.
- Within 2–4 weeks: ranks for `Mohammad Baghersad` and `محمد باقرصاد`; appears in results
  for `baghersad` / `باقرصاد` (rank not guaranteed — the surname is shared by several
  established academics).

## Risks and mitigations

| Risk | Mitigation |
|------|------------|
| Framer Motion SSR/hydration mismatch | Verify locally; `initial={false}` on hero wrapper; fallback to approach B |
| Cloudflare Workers build externalizes Node built-ins | SSR entry uses `renderToString`; no `node:*` imports in `src/entry-server.tsx` |
| SSR asset URLs differ from client hashes | Compare built HTML with `dist/assets`; enable `build.manifest` and map if needed |
| Theme state mismatch | Inline pre-paint script + CSS-driven icons; theme no longer affects markup |
| Bundle growth from eager sections | Sections are small; framer-motion stays in its own chunk; `ProjectDetail` stays lazy |
| Cloudflare managed robots cannot be edited in-repo | Document the dashboard step; do not claim repo-level control |
| Persian metadata-only is weaker than visible text | Title/description/`alternateName` still match; revisit visible Persian if no movement after 6–8 weeks |

## Out of scope / future work

- Real project URLs with SPA fallback (`not_found_handling: single-page-application`) and
  per-project canonical/OG metadata.
- 1200×630 OG image.
- Full Persian page with `hreflang`.
