# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

A single-page personal portfolio for **Mohammad Baghersad** (robotics / embedded / mechatronics engineer). Built with **Vite + React 19 + TypeScript + Tailwind CSS v4**. Deployed to **Cloudflare Workers** as static assets (a Netlify config is also retained in the repo).

## Commands

```bash
npm run dev        # Vite dev server on http://localhost:3000 (bound to 0.0.0.0)
npm run build      # Client build → SSR prerender → home + per-project HTML in dist/
npm run preview    # Preview the production build
npm run lint       # Type-check only: tsc --noEmit  (there is NO ESLint/Prettier setup)
npm run clean      # rm -rf dist
```

There is **no test framework** in this project. "Lint" means `tsc --noEmit` — always run it before considering work done.

## Git workflow — auto commit & push (project rule)

On 2026-12-06 the owner authorized automatic `git commit` and `git push` for completed work: once the relevant verification passes (`npm run lint` + `npm run build`), summarize the changes, commit, and push without asking per action. The older per-action approval rule is retired. Never force-push, rewrite history, commit secrets, or commit unverified/broken work; if a push fails (auth/network), report it instead of retrying destructively.

## Architecture

### Top-level state & routing (no router library)
There is no `react-router`. `src/App.tsx` holds all top-level state:

- **Theme** (`'dark' | 'light'`): an inline script in `index.html` applies the stored / preferred theme to `document.documentElement.dataset.theme` before paint; `App` reads that value and persists changes. Toggled in `Header`. This drives the CSS variable theming below.
- **Project detail view** is path-based: `/projects/{slug}` opens `ProjectDetail`; `/` shows the gallery. `App` parses `window.location.pathname` (or the `initialPath` prop during SSR), listens to `popstate`/`hashchange`, and renders `ProjectDetail` **instead of** `ProjectGallery`/`Hero`/`Skills`/`Footer` when a project is selected. Legacy `#project-{slug}` links are rewritten to the path URL. Opening a project saves `scrollY` (`savedScroll`) and scrolls to top; closing restores it. When adding a section, remember it is conditionally unmounted while a project detail is open.

### Section → component → anchor map (drives `Header` scroll-spy)
`Header` (src/components/Header.tsx) animates an active nav underline by measuring scroll position against these anchors — keep these IDs stable:

| Nav label | ID      | Component (file)                          |
|-----------|---------|-------------------------------------------|
| ABOUT     | `about` | `Hero` (src/components/Hero.tsx)          |
| PROJECTS  | `projects` | `ProjectGallery` (src/components/ProjectGallery.tsx) |
| SKILLS    | `skills`   | `SkillsResearch` (src/components/SkillsResearch.tsx) |
| EDUCATION | `education` | `<div>` inside `SkillsResearch` (line ~95) |
| CONTACT   | `contact`  | `Footer` (src/components/Footer.tsx)      |

`Hero` has a scroll-spy **override** mechanism: clicking a nav link calls `holdActiveOverride()`, which pins the active section for ~900ms so smooth-scroll doesn't fight the active-highlight logic.

### Content sources (edit content here, not in components)
- **`src/config/site.ts`** — single source of truth for name, title, email, phone, social links, CV path, OG image. `Header`, `Hero`, `Footer` all import from here.
- **`src/data/projects.ts`** — `ProjectData[]` (typed interface in the same file). Add/edit projects here.
- **`src/data/projectImages.ts`** — imports the actual image files and groups them into arrays. **Images live at the repo root in `project image/` (and `project image webp/`), not under `src/`**, imported via relative `../../project image/...` paths. Vite processes these at build time. When adding images, drop them in those folders and reference them here.

### Theming (Tailwind v4 `@theme` + CSS-variable dark/light)
`src/index.css` defines brand tokens in `@theme`: `brand-purple`, `brand-purple-light`, `brand-purple-deep`, `brand-black`, `brand-slate`, `brand-silver`. Use these (`bg-brand-black`, `text-brand-silver`, …) instead of raw hex.

- Dark is default; **light mode is achieved purely by overriding these CSS variables under `html[data-theme='light']`** (no Tailwind `dark:` variants are used).
- Because light mode flips the background light, `index.css` contains many targeted overrides for utility classes like `.text-white`, `.bg-white/5`, `.bg-white/10`, `.border-white/10`. **If you add a new component that uses `text-white`/`bg-white/*` and must stay light in light mode, you may need to add an override there.** Use the `.force-white` class to opt out and keep text white in both themes.
- Reusable component classes live in `@layer components` (`glass-card`, `project-card-frame`, `project-cover`, `btn-primary`, `btn-glass`, `glow-purple`, `text-accent`, `text-muted`). Prefer these for consistency.

### Glisse (Apple Liquid Glass)
- **`glisse`** is the UI component library for glass controls. It is used in `Header`, `Hero`, `ProjectGallery`, `ProjectDetail` and `Footer`. Project cards and Skills bento stay custom CSS; do not convert all cards to `Glass`.
- `src/main.tsx` imports **`glisse/styles.css` before `./index.css`** so the prerendered first paint is styled and site CSS wins ties. Glisse also auto-injects a duplicate `<style>` at runtime; that is expected.
- Brand tokens are bridged in `index.css` as unlayered `--lg-fill`, `--lg-on`, `--lg-foreground`, `--lg-rim-shine` under `:root`/`html[data-theme='dark']` and `html[data-theme='light']`. `section#about` pins its own `--lg-*` and `--color-brand-*` values because it is permanently `data-theme="dark"` over the photo (otherwise Glisse's nested dark defaults reset the accent to blue).
- **Do not hang Tailwind display/background/height utilities on Glisse controls** — Glisse's unlayered CSS beats layered Tailwind utilities. Hide/show them with a wrapper div; style them with `size`, `variant`, `tint` and `--lg-*`.
- Follow the library rules: don't wrap Glisse controls in `Glass`; use `onValueChange`/`onCheckedChange`/`onOpenChange` (there is no `onChange`); icon-only controls need `aria-label`; overlays are top-layer, so never add `z-index`; don't override control heights.
- Glisse follows `<html data-theme>` automatically. Do not render theme-dependent markup (e.g. pass `theme` into `Header`): the pre-paint theme script can differ from the server render and cause hydration mismatches. Keep the CSS-toggled Sun/Moon icons.
- The official agent skill is installed at `.claude/skills/glisse` (gitignored) and recorded in `skills-lock.json`. Reinstall with `npx skills add 0kzh/glisse --skill glisse -a claude-code --copy -y`.

### Performance patterns (deliberate — preserve them)
- **Eager rendering for SSR:** all sections, including `ProjectDetail`, are eager imports in `App.tsx` so hydration matches the prerendered HTML. Avoid `React.lazy` for anything that can appear on an initially loaded route; the old lazy-everything pattern caused hydration to discard server HTML.
- **Build-time prerender:** `npm run build` runs the client build, then `vite build --ssr src/entry-server.tsx --outDir dist-ssr`, then `scripts/prerender.mjs`. It injects the rendered home into `dist/index.html` and writes one flat file per project (`dist/projects/<slug>.html`) with its own title, description, canonical and `CreativeWork` JSON-LD, then deletes `dist-ssr/`. `wrangler.jsonc` uses `html_handling: "drop-trailing-slash"`, so `/projects/<slug>` serves the flat file and `/projects/<slug>/` redirects to it. `not_found_handling` is `"none"` (not SPA fallback): every route is a real prerendered file, and falling back to `index.html` made missing hashed assets return HTML with a 200 — the browser then tried to execute HTML as JS, which broke pages served from a stale edge-cached HTML after a deploy. `src/main.tsx` uses `hydrateRoot` when `#root` has children and `createRoot` in dev. Keep `src/entry-server.tsx` free of `node:*` imports — Cloudflare's Workers build auto-adds `@cloudflare/vite-plugin`, which externalizes Node built-ins and breaks the SSR build.
- **WebGL is limited to Glisse's hero-only refraction.** The hero background is a single static, optimized image — `src/assets/hero-robot.webp` (a dark, moody humanoid-robot photo, ~28 kB, full-bleed `object-cover` in `Hero.tsx`) with brand-black gradient overlays for text contrast. It replaced an earlier pure-CSS depth/parallax scene (`src/components/ui/hero-3d-scene.tsx`, now **removed**), which itself replaced a Spline/WebGL setup that shipped a 4.4 MB JS chunk and ran two GPU contexts (which broke the site on weak devices). Static = fast and works on every device. The only WebGL2 use now is Glisse's rim refraction over that photo: `<html data-glisse-refraction="off">` disables it globally, `data-glisse-refraction="on"` on `section#about` enables it there, and only the hero image carries `data-glisse-backdrop`. The hero Glass pill is hidden below `md`, so phones get no WebGL. Do not add other WebGL/3D libraries or mark more backdrops without revisiting this.
- **Never hide prerendered content behind Framer Motion's initial state.** `initial={{ opacity: 0 }}` is serialized into the prerendered HTML as `style="opacity:0"`; if the JS chunk is slow or fails (common on throttled/flaky mobile networks), the page stays blank. Use transform-only initial states (`initial={{ y: 30 }}`) so the content is visible before hydration. Decorative-only elements may still start at `opacity: 0`.
- **Static-asset caching is configured in `public/_headers`.** Cloudflare Workers static assets default to `Cache-Control: public, max-age=0, must-revalidate`, so every load revalidates all JS/CSS. `_headers` sets `/assets/*` (content-hashed by Vite) to a one-year immutable cache; keep it in sync if the asset layout changes.
- `vite.config.ts` splits `framer-motion` and `glisse` into their own manual chunks.

### Conventions & helpers
- Path alias **`@/` → `src/`** (configured in both `tsconfig.json` and `vite.config.ts`). Both `@/...` and relative imports appear in the codebase.
- `src/lib/utils.ts` → `cn()` (clsx + tailwind-merge). Use it when composing conditional Tailwind classes.
- `src/hooks/`: `useMediaQuery` (generic `prefers-*` / pointer media-query hook).
- Animation is **Framer Motion**, globally wrapped with `MotionConfig reducedMotion="user"` in `main.tsx`; `index.css` also disables transitions/animations under `prefers-reduced-motion`. Respect reduced-motion when adding motion.

### `vite.config.ts` notes
- `DISABLE_HMR=true` disables HMR (a legacy AI Studio artifact — a comment says "Do not modify"; leave the HMR block as-is).

## Build & deploy
- Netlify config (`netlify.toml`): build command `npm run build`, publish `dist/`, SPA catch-all redirect `/* → /index.html` (200) so deep links/hash routes work.
- Static SEO/social assets live in `public/`: `favicon.svg`, `og-image.webp`, `robots.txt`, `sitemap.xml`, `CV-Mohammad-Baghersad.pdf`, `robotics-illustration.svg`. `index.html` carries OG/Twitter meta and JSON-LD `Person` schema.
- `.env.example` documents `APP_URL` (hosted URL); it is injected at runtime and referenced for self-referential links.
