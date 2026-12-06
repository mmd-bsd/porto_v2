# SEO & Entity Optimization Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make `www.baghersad.ir` crawlable without JavaScript, explicitly associated with “Mohammad Baghersad” / “محمد باقرصاد” / “باقرصاد”, and ready for Search Console indexing.

**Architecture:** Add a build-time React SSR pass that injects the full page into `dist/index.html`, then hydrate the existing app in the browser. In parallel, enrich the static `<head>` with Persian entity metadata, schema.org `@graph`, a clean sitemap, and per-project document metadata.

**Tech Stack:** Vite 6, React 19, TypeScript 5.8, Tailwind CSS 4, Framer Motion 12, Cloudflare Workers static assets (dashboard-configured).

## Global Constraints

- No new npm dependencies. Use only `react`, `react-dom`, Vite, and Node built-ins.
- No test framework exists. Verification is `npm run lint` (`tsc --noEmit`), `npm run build`, and the explicit `grep`/`curl` checks in each task.
- **Never run `git commit` or `git push` without explicit, per-action user approval.** Each task's commit step starts with an approval request.
- Do not modify the `DISABLE_HMR` block in `vite.config.ts`.
- Keep section IDs stable: `about`, `projects`, `skills`, `education`, `contact`.
- Keep the CSS-variable theme system (`html[data-theme='light']` overrides); do not add Tailwind `dark:` variants.
- Canonical host is `https://www.baghersad.ir` with a trailing slash on the root.
- Do not publish city-level location data; country `IR` only.
- Use “they/their” or no pronoun in any new bio copy.

---

## Task 1: Pre-paint theme and hydration-safe header icon

**Files:**
- Modify: `index.html` (add inline theme script)
- Modify: `src/App.tsx:29-39` (theme initializer) and `src/App.tsx:90` (Header props)
- Modify: `src/components/Header.tsx:21` (signature) and `src/components/Header.tsx:152-159` (theme button)
- Modify: `src/index.css` (add icon visibility rules inside `@layer base`)
- Test: manual browser check + `npm run lint` + `npm run build`

**Interfaces:**
- Consumes: nothing new.
- Produces: `Header` accepts `{ onThemeToggle: () => void }` only; CSS classes `.theme-icon`, `.theme-icon-sun`, `.theme-icon-moon`; `document.documentElement.dataset.theme` is set before React mounts.

- [ ] **Step 1: Add the pre-paint theme script to `index.html`**

Immediately after `<meta name="theme-color" content="#0a0a0a" />`, insert:

```html
    <script>
      (function () {
        try {
          var stored = localStorage.getItem('theme');
          var theme = stored === 'light' || stored === 'dark'
            ? stored
            : (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
          document.documentElement.dataset.theme = theme;
        } catch (error) {
          document.documentElement.dataset.theme = 'dark';
        }
      })();
    </script>
```

- [ ] **Step 2: Make `App` read the already-applied theme**

Replace the current `theme` initializer in `src/App.tsx`:

```tsx
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    if (typeof window === 'undefined') return 'dark';
    const stored = window.localStorage.getItem('theme');
    if (stored === 'light' || stored === 'dark') return stored;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });
```

with:

```tsx
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    if (typeof document === 'undefined') return 'dark';
    return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
  });
```

Keep the existing `useEffect` that writes `dataset.theme` and `localStorage` unchanged.

- [ ] **Step 3: Change the `Header` call in `App.tsx`**

Replace:

```tsx
      <Header theme={theme} onThemeToggle={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))} />
```

with:

```tsx
      <Header onThemeToggle={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))} />
```

- [ ] **Step 4: Update the `Header` signature**

Replace:

```tsx
const Header = ({ theme, onThemeToggle }: { theme: 'dark' | 'light'; onThemeToggle: () => void }) => {
```

with:

```tsx
const Header = ({ onThemeToggle }: { onThemeToggle: () => void }) => {
```

- [ ] **Step 5: Render both theme icons and let CSS pick one**

Replace the theme button block:

```tsx
          <button
            onClick={onThemeToggle}
            className="inline-flex items-center justify-center rounded-full border border-white/10 p-2 text-brand-silver/70 hover:text-white transition-colors"
            aria-label="Toggle theme"
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
```

with:

```tsx
          <button
            onClick={onThemeToggle}
            className="inline-flex items-center justify-center rounded-full border border-white/10 p-2 text-brand-silver/70 hover:text-white transition-colors"
            aria-label="Toggle color theme"
            title="Toggle color theme"
          >
            <Sun size={18} className="theme-icon theme-icon-sun" aria-hidden="true" />
            <Moon size={18} className="theme-icon theme-icon-moon" aria-hidden="true" />
          </button>
```

- [ ] **Step 6: Add icon visibility rules to `src/index.css`**

Inside `@layer base`, immediately after the `html[data-theme='light'] .shadow-black\/40 { ... }` rule and before the `* { scrollbar-color: ... }` rule, insert:

```css
  .theme-icon-sun {
    display: block;
  }

  .theme-icon-moon {
    display: none;
  }

  html[data-theme='light'] .theme-icon-sun {
    display: none;
  }

  html[data-theme='light'] .theme-icon-moon {
    display: block;
  }
```

- [ ] **Step 7: Type-check and build**

Run:

```bash
npm run lint
```

Expected: exit code 0, no output.

Run:

```bash
npm run build
```

Expected: `✓ built in ...` and a `dist/` folder.

- [ ] **Step 8: Verify in the browser**

Run `npm run dev`, open `http://localhost:3000`, then:

1. In DevTools → Application → Local Storage, set `theme` to `light` and reload.
2. The page must load light immediately (no dark flash), and the header must show the Moon icon.
3. Click the theme button: the page switches to dark and the header shows the Sun icon.

Expected: no flash and both directions toggle correctly.

- [ ] **Step 9: Ask for approval, then commit**

Ask: “May I commit Task 1 (pre-paint theme + hydration-safe header icon)?”

After explicit approval:

```bash
git add index.html src/App.tsx src/components/Header.tsx src/index.css
git commit -m "feat(theme): apply theme before paint and make header icon hydration-safe

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

## Task 2: Prerender the app to static HTML at build time

**Files:**
- Create: `src/entry-server.tsx`
- Create: `scripts/prerender.mjs`
- Modify: `package.json` (`build` script)
- Modify: `.gitignore`
- Test: `npm run build` + raw-HTML checks + asset-URL check

**Interfaces:**
- Consumes: `App` default export from `src/App.tsx`.
- Produces: `render(): Promise<string>` exported from `src/entry-server.tsx`; `npm run build` writes a `dist/index.html` whose `#root` contains the full page.

- [ ] **Step 1: Create `src/entry-server.tsx`**

```tsx
import { PassThrough } from 'node:stream';
import { renderToPipeableStream } from 'react-dom/server';
import { MotionConfig } from 'framer-motion';
import App from './App';

export function render(): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: string[] = [];
    const stream = new PassThrough();

    stream.setEncoding('utf8');
    stream.on('data', (chunk: string) => chunks.push(chunk));
    stream.on('end', () => resolve(chunks.join('')));
    stream.on('error', reject);

    const { pipe } = renderToPipeableStream(
      <MotionConfig reducedMotion="user">
        <App />
      </MotionConfig>,
      {
        onAllReady() {
          pipe(stream);
        },
        onShellError(error) {
          reject(error);
        },
        onError(error) {
          console.error('SSR render error:', error);
        },
      },
    );
  });
}
```

- [ ] **Step 2: Create `scripts/prerender.mjs`**

```js
import { readFile, writeFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const indexPath = path.join(projectRoot, 'dist', 'index.html');
const ssrEntryPath = path.join(projectRoot, 'dist-ssr', 'entry-server.js');

const { render } = await import(pathToFileURL(ssrEntryPath).href);
const appHtml = await render();
const template = await readFile(indexPath, 'utf8');
const rootPattern = /<div id="root"><\/div>/;

if (!rootPattern.test(template)) {
  throw new Error('Could not find <div id="root"></div> in dist/index.html');
}

const output = template.replace(
  rootPattern,
  () => `<div id="root">${appHtml}</div>`,
);

await writeFile(indexPath, output, 'utf8');
await rm(path.join(projectRoot, 'dist-ssr'), { recursive: true, force: true });

console.log(`Prerendered ${appHtml.length} bytes into dist/index.html`);
```

- [ ] **Step 3: Add the `dist-ssr/` ignore rule**

Append to `.gitignore`:

```gitignore

# SSR prerender build output
dist-ssr/
```

- [ ] **Step 4: Chain the SSR build into `npm run build`**

Replace the `build` script in `package.json`:

```json
"build": "vite build",
```

with:

```json
"build": "vite build && vite build --ssr src/entry-server.tsx --outDir dist-ssr && node scripts/prerender.mjs",
```

- [ ] **Step 5: Run the build**

```bash
npm run build
```

Expected:

- `✓ built in ...` twice (client then SSR).
- `Prerendered <N> bytes into dist/index.html`.
- No `dist-ssr/` folder remains.

If the SSR build fails because Framer Motion needs a browser global, stop and report the exact error; do not patch around it blindly. The fallback design (static shell) is in the spec.

- [ ] **Step 6: Verify the raw HTML contains real content**

Run:

```bash
grep -o "Mohammad Baghersad" dist/index.html | head -1
grep -o "University of Tehran" dist/index.html | head -1
grep -o "Level Detector of Liquid" dist/index.html | head -1
grep -o "Technical Core" dist/index.html | head -1
```

Expected output, one line each:

```
Mohammad Baghersad
University of Tehran
Level Detector of Liquid
Technical Core
```

Also confirm the SSR output was cleaned up:

```bash
test ! -d dist-ssr && echo "dist-ssr cleaned"
```

Expected: `dist-ssr cleaned`.

- [ ] **Step 7: Verify image URLs in the prerendered HTML resolve**

Run:

```bash
node -e "const fs=require('fs');const h=fs.readFileSync('dist/index.html','utf8');const urls=[...h.matchAll(/\/assets\/[^\"']+\.(?:jpg|jpeg|png|webp|svg)/g)].map(m=>m[0]);const unique=[...new Set(urls)];const missing=unique.filter(u=>!fs.existsSync('dist'+decodeURIComponent(u)));if(missing.length){console.error('Missing:',missing);process.exit(1)}console.log('asset URLs OK:',unique.length)"
```

Expected: `asset URLs OK: N` with `N >= 1`.

If it prints `Missing: [...]`, open `dist/assets/` and compare the hashed filenames. The SSR build and client build must produce identical hashes; if they do not, stop and report the mismatch before continuing.

- [ ] **Step 8: Ask for approval, then commit**

Ask: “May I commit Task 2 (build-time SSR prerender)?”

After explicit approval:

```bash
git add src/entry-server.tsx scripts/prerender.mjs package.json .gitignore
git commit -m "feat(seo): prerender the portfolio to static HTML at build time

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

## Task 3: Hydrate the prerendered HTML instead of replacing it

**Files:**
- Modify: `src/main.tsx` (hydrate when prerendered, create otherwise)
- Modify: `src/App.tsx:6-24` (eager home sections, lazy `ProjectDetail` only)
- Modify: `src/App.tsx:88-117` (remove Suspense wrappers for eager sections)
- Modify: `src/components/Hero.tsx:44-49` (the outer wrapper gets `initial={false}`)
- Modify: `index.html` (add `<noscript>` visibility rule)
- Test: `npm run lint` + `npm run build` + raw HTML + browser console

**Interfaces:**
- Consumes: prerendered `#root` markup from Task 2.
- Produces: `hydrateRoot` when `#root` has children, `createRoot` when it does not (so `npm run dev` still works).

- [ ] **Step 1: Replace `src/main.tsx`**

```tsx
import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { MotionConfig } from 'framer-motion';
import App from './App.tsx';
import './index.css';

const container = document.getElementById('root')!;
const app = (
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <App />
    </MotionConfig>
  </StrictMode>
);

if (container.firstElementChild) {
  hydrateRoot(container, app);
} else {
  createRoot(container).render(app);
}
```

- [ ] **Step 2: Make the home sections eager in `src/App.tsx`**

Replace the imports and lazy declarations:

```tsx
import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import Header from './components/Header';
import { projects } from './data/projects';

const Hero = lazy(() => import('./components/Hero'));
const ProjectGallery = lazy(() => import('./components/ProjectGallery'));
const ProjectDetail = lazy(() => import('./components/ProjectDetail'));
const SkillsResearch = lazy(() => import('./components/SkillsResearch'));
const Footer = lazy(() => import('./components/Footer'));

const SectionFallback = () => (
  <div className="min-h-[12rem] animate-pulse bg-brand-black" aria-hidden="true" />
);

const HeroFallback = () => (
  <section className="min-h-screen bg-brand-black flex items-center justify-center" aria-hidden="true">
    <div className="w-10 h-10 border-2 border-white/20 border-t-brand-purple-light rounded-full animate-spin" />
  </section>
);
```

with:

```tsx
import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import ProjectGallery from './components/ProjectGallery';
import SkillsResearch from './components/SkillsResearch';
import Footer from './components/Footer';
import { projects } from './data/projects';

const ProjectDetail = lazy(() => import('./components/ProjectDetail'));

const SectionFallback = () => (
  <div className="min-h-[12rem] animate-pulse bg-brand-black" aria-hidden="true" />
);
```

- [ ] **Step 3: Remove Suspense around the eager sections**

Replace the `<main>` block:

```tsx
      <main>
        {!selectedProject && (
          <Suspense fallback={<HeroFallback />}>
            <Hero />
          </Suspense>
        )}
        {selectedProject ? (
          <Suspense fallback={<SectionFallback />}>
            <ProjectDetail project={selectedProject} onBack={closeProject} />
          </Suspense>
        ) : (
          <Suspense fallback={<SectionFallback />}>
            <ProjectGallery onProjectSelect={openProject} />
          </Suspense>
        )}
        {!selectedProject && (
          <Suspense fallback={<SectionFallback />}>
            <SkillsResearch />
          </Suspense>
        )}
      </main>
      {!selectedProject && (
        <Suspense fallback={<SectionFallback />}>
          <Footer />
        </Suspense>
      )}
```

with:

```tsx
      <main>
        {!selectedProject && <Hero />}
        {selectedProject ? (
          <Suspense fallback={<SectionFallback />}>
            <ProjectDetail project={selectedProject} onBack={closeProject} />
          </Suspense>
        ) : (
          <ProjectGallery onProjectSelect={openProject} />
        )}
        {!selectedProject && <SkillsResearch />}
      </main>
      {!selectedProject && <Footer />}
```

- [ ] **Step 4: Keep the hero text and header visible before hydration**

In `src/components/Hero.tsx`, replace:

```tsx
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
```

with:

```tsx
        initial={false}
        animate={{ opacity: 1 }}
```

This is the outer wrapper around the name, badge, bio, CTAs and skill tags. Do not change the inner profile-photo `motion.div`.

Then in `src/components/Header.tsx`, replace:

```tsx
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
```

with:

```tsx
      initial={false}
      animate={{ y: 0, opacity: 1 }}
```

Without this, the fixed header is translated off-screen in the static HTML until hydration.

- [ ] **Step 5: Add the no-JavaScript visibility rule to `index.html`**

Immediately after the theme script from Task 1, insert:

```html
    <noscript>
      <style>
        #root [style*="opacity:0"],
        #root [style*="opacity: 0"] {
          opacity: 1 !important;
        }
      </style>
    </noscript>
```

- [ ] **Step 6: Type-check and build**

```bash
npm run lint
npm run build
```

Expected: lint exits 0; build prints `Prerendered ... bytes into dist/index.html`.

- [ ] **Step 7: Verify the prerendered HTML again**

```bash
grep -o "Mohammad Baghersad" dist/index.html | head -1
grep -o "Level Detector of Liquid" dist/index.html | head -1
```

Expected:

```
Mohammad Baghersad
Level Detector of Liquid
```

- [ ] **Step 8: Verify hydration in the browser**

Run `npm run preview` and open the printed localhost URL (usually `http://localhost:4173`).

In DevTools Console, expect:

- No messages containing `Hydration failed`, `did not match`, or `Text content does not match`.
- The page renders and scrolls normally.
- Theme toggle still works.
- Click a project card: the detail view opens, and the back button restores the portfolio.

If a hydration mismatch appears, capture the exact warning and fix the mismatching markup before continuing. Do not suppress the warning.

- [ ] **Step 9: Ask for approval, then commit**

Ask: “May I commit Task 3 (hydrate the prerendered page)?”

After explicit approval:

```bash
git add src/main.tsx src/App.tsx src/components/Hero.tsx index.html
git commit -m "feat(seo): hydrate the prerendered page and keep home sections eager

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

## Task 4: Homepage metadata and schema.org entity graph

**Files:**
- Modify: `index.html` (title, description, keywords, robots, OG/Twitter, locale, JSON-LD)
- Test: JSON-LD parse + build + `grep`

**Interfaces:**
- Consumes: nothing from earlier code.
- Produces: static metadata consumed by crawlers; any later task can read the homepage title/description from `index.html`.

- [ ] **Step 1: Replace the title and social metadata in `index.html`**

Delete the old line `<title>Mohammad Baghersad - Robotics & Embedded Systems Engineer Portfolio</title>`. Replace the old meta tags from `<meta name="description" ... />` through `<meta name="twitter:image" ... />` with the block below. Leave `theme-color`, the inline theme script, the visibility `<noscript>`, the icon/canonical links and the font links exactly where they are — do not duplicate them.

```html
    <title>Mohammad Baghersad (محمد باقرصاد) — Robotics & Embedded Systems Engineer</title>
    <meta name="description" content="Mohammad Baghersad (محمد باقرصاد) is a robotics and embedded systems engineer and PhD candidate in Mechatronics at the University of Tehran, specializing in control systems, computer vision, STM32, ROS and automation. Explore projects, research and CV." />
    <meta name="keywords" content="Mohammad Baghersad, Baghersad, محمد باقرصاد, باقرصاد, robotics engineer, embedded systems engineer, mechatronics, control systems, computer vision, STM32, ROS, MATLAB, SolidWorks, University of Tehran, Iran" />
    <meta name="author" content="Mohammad Baghersad" />
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
    <meta property="og:site_name" content="Mohammad Baghersad" />
    <meta property="og:title" content="Mohammad Baghersad — Robotics & Embedded Systems Engineer" />
    <meta property="og:description" content="Robotics, embedded systems and control engineering portfolio of Mohammad Baghersad (محمد باقرصاد), PhD candidate in Mechatronics at the University of Tehran." />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="https://www.baghersad.ir/" />
    <meta property="og:image" content="https://www.baghersad.ir/og-image.webp" />
    <meta property="og:image:alt" content="Mohammad Baghersad — Robotics & Embedded Systems Engineer" />
    <meta property="og:locale" content="en_US" />
    <meta property="og:locale:alternate" content="fa_IR" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="Mohammad Baghersad — Robotics & Embedded Systems Engineer" />
    <meta name="twitter:description" content="Robotics, embedded systems and control engineering portfolio of Mohammad Baghersad (محمد باقرصاد), PhD candidate in Mechatronics at the University of Tehran." />
    <meta name="twitter:image" content="https://www.baghersad.ir/og-image.webp" />
```

The `<title>` line may sit after the font links in the current file; that is fine, as long as the old title is deleted and the new one appears exactly once.

- [ ] **Step 2: Replace the JSON-LD block**

The final script in `<head>` must be exactly:

```html
    <script type="application/ld+json">
      {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "WebSite",
            "@id": "https://www.baghersad.ir/#website",
            "url": "https://www.baghersad.ir/",
            "name": "Mohammad Baghersad",
            "alternateName": ["محمد باقرصاد", "باقرصاد"],
            "inLanguage": "en",
            "publisher": { "@id": "https://www.baghersad.ir/#person" }
          },
          {
            "@type": "ProfilePage",
            "@id": "https://www.baghersad.ir/#profilepage",
            "url": "https://www.baghersad.ir/",
            "name": "Mohammad Baghersad — Robotics & Embedded Systems Engineer",
            "isPartOf": { "@id": "https://www.baghersad.ir/#website" },
            "mainEntity": { "@id": "https://www.baghersad.ir/#person" }
          },
          {
            "@type": "Person",
            "@id": "https://www.baghersad.ir/#person",
            "name": "Mohammad Baghersad",
            "alternateName": ["محمد باقرصاد", "باقرصاد"],
            "jobTitle": "Robotics & Embedded Systems Engineer",
            "description": "Robotics and embedded systems engineer and PhD candidate in Mechatronics Engineering at the University of Tehran, specializing in control systems, computer vision, STM32, ROS and automation.",
            "url": "https://www.baghersad.ir/",
            "image": "https://www.baghersad.ir/og-image.webp",
            "email": "robotmb@gmail.com",
            "telephone": "+98-9136399987",
            "nationality": { "@type": "Country", "name": "Iran" },
            "address": { "@type": "PostalAddress", "addressCountry": "IR" },
            "alumniOf": [
              { "@type": "CollegeOrUniversity", "name": "University of Isfahan", "sameAs": "https://ui.ac.ir/" },
              { "@type": "CollegeOrUniversity", "name": "Shahid Beheshti University", "sameAs": "https://www.sbu.ac.ir/" },
              { "@type": "CollegeOrUniversity", "name": "University of Tehran", "sameAs": "https://ut.ac.ir/" }
            ],
            "affiliation": { "@type": "CollegeOrUniversity", "name": "University of Tehran", "sameAs": "https://ut.ac.ir/" },
            "knowsAbout": ["Robotics", "Embedded systems", "Control systems", "Mechatronics", "Computer vision", "STM32", "ROS", "MATLAB", "SolidWorks", "Automation"],
            "sameAs": [
              "https://github.com/mmd-bsd",
              "https://www.linkedin.com/in/mohammad-baghersad/",
              "https://t.me/mohamad_baghersad"
            ]
          }
        ]
      }
    </script>
```

- [ ] **Step 3: Validate the JSON-LD**

```bash
node -e "const fs=require('fs');const h=fs.readFileSync('index.html','utf8');const m=h.match(/<script type=\"application\/ld\+json\">([\s\S]*?)<\/script>/);if(!m)throw new Error('JSON-LD block missing');JSON.parse(m[1]);console.log('JSON-LD valid')"
```

Expected: `JSON-LD valid`.

- [ ] **Step 4: Verify the Persian entity strings are present**

```bash
grep -o "محمد باقرصاد" index.html | head -2
grep -o "باقرصاد" index.html | head -3
```

Expected: at least two lines containing `محمد باقرصاد`, and at least three lines containing `باقرصاد` (title, description, keywords, JSON-LD).

- [ ] **Step 5: Build and verify the built HTML keeps the metadata**

```bash
npm run lint
npm run build
grep -o "محمد باقرصاد" dist/index.html | head -1
grep -o 'index, follow, max-image-preview:large' dist/index.html | head -1
```

Expected:

```
محمد باقرصاد
index, follow, max-image-preview:large
```

- [ ] **Step 6: Ask for approval, then commit**

Ask: “May I commit Task 4 (homepage metadata + schema.org entity graph)?”

After explicit approval:

```bash
git add index.html
git commit -m "feat(seo): add Persian entity metadata and Person schema

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

## Task 5: Name the person explicitly in visible English copy

**Files:**
- Modify: `src/components/Hero.tsx` (bio paragraph)
- Test: `npm run lint` + `npm run build` + `grep`

**Interfaces:**
- Consumes: nothing.
- Produces: visible third-person bio containing “Mohammad Baghersad”.

- [ ] **Step 1: Replace the Hero bio**

Replace:

```tsx
          <p className="text-lg md:text-xl text-brand-silver/80 max-w-3xl font-light leading-relaxed mb-10">
            Mechatronics engineer and researcher specializing in robotics, control systems,
            embedded design, and computer vision. I develop high-reliability prototypes using
            STM32, Raspberry Pi, MATLAB, Python, and SolidWorks for advanced automation
            projects.
          </p>
```

with:

```tsx
          <p className="text-lg md:text-xl text-brand-silver/80 max-w-3xl font-light leading-relaxed mb-10">
            Mohammad Baghersad is a mechatronics engineer and PhD candidate in Mechatronics
            Engineering at the University of Tehran, specializing in robotics, control systems,
            embedded design, and computer vision. Their work focuses on high-reliability
            prototypes using STM32, Raspberry Pi, MATLAB, Python, and SolidWorks for advanced
            automation projects.
          </p>
```

- [ ] **Step 2: Type-check, build and verify**

```bash
npm run lint
npm run build
grep -o "Mohammad Baghersad is a mechatronics engineer" dist/index.html | head -1
```

Expected: the sentence appears once in `dist/index.html`.

- [ ] **Step 3: Ask for approval, then commit**

Ask: “May I commit Task 5 (visible third-person entity bio)?”

After explicit approval:

```bash
git add src/components/Hero.tsx
git commit -m "feat(seo): name Mohammad Baghersad in the visible hero bio

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

## Task 6: Clean sitemap and document robots behavior

**Files:**
- Modify: `public/sitemap.xml` (only real URLs)
- Modify: `public/robots.txt` (comment only)
- Test: content checks + `npm run build`

**Interfaces:**
- Consumes: nothing.
- Produces: `dist/sitemap.xml` with exactly two `<loc>` entries and no fragments.

- [ ] **Step 1: Replace `public/sitemap.xml`**

```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://www.baghersad.ir/</loc>
    <lastmod>2026-12-06</lastmod>
    <changefreq>monthly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>https://www.baghersad.ir/CV-Mohammad-Baghersad.pdf</loc>
    <lastmod>2026-12-06</lastmod>
    <priority>0.5</priority>
  </url>
</urlset>
```

- [ ] **Step 2: Add the robots comment**

Replace `public/robots.txt` with:

```txt
# Cloudflare prepends its managed content-signal and AI-crawler rules in production.
# Googlebot and Bingbot are allowed by the rules below.
User-agent: *
Allow: /

Sitemap: https://www.baghersad.ir/sitemap.xml
```

- [ ] **Step 3: Verify the sitemap**

```bash
grep -c "<loc>" public/sitemap.xml
grep -c "#" public/sitemap.xml
```

Expected: `2` and `0`.

- [ ] **Step 4: Build and verify the published copy**

```bash
npm run build
grep -c "<loc>" dist/sitemap.xml
test -f "dist/CV-Mohammad-Baghersad.pdf" && echo "CV present"
```

Expected: `2` and `CV present`.

- [ ] **Step 5: Ask for approval, then commit**

Ask: “May I commit Task 6 (clean sitemap + robots note)?”

After explicit approval:

```bash
git add public/sitemap.xml public/robots.txt
git commit -m "fix(seo): list only real URLs in the sitemap

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

## Task 7: Per-project document metadata

**Files:**
- Modify: `src/components/ProjectDetail.tsx` (add `useEffect` import and effect)
- Test: `npm run lint` + `npm run build` + browser check

**Interfaces:**
- Consumes: `ProjectData` fields `title`, `slug`, `description`, `shortDescription`, `tags`, `image`.
- Produces: while a project is open, `document.title` is `${project.title} — Mohammad Baghersad`, the description meta is the project's `shortDescription`, and a `#project-jsonld` script exists; on close/unmount all three are restored/removed.

- [ ] **Step 1: Add the `useEffect` import**

Replace:

```tsx
import { motion } from 'framer-motion';
```

with:

```tsx
import { useEffect } from 'react';
import { motion } from 'framer-motion';
```

- [ ] **Step 2: Add the effect inside the component**

Immediately after:

```tsx
  const mainImage = detailImages.length > 2 ? detailImages[2] : detailImages[detailImages.length - 1];
```

insert:

```tsx
  useEffect(() => {
    const previousTitle = document.title;
    const descriptionEl = document.querySelector('meta[name="description"]');
    const previousDescription = descriptionEl?.getAttribute('content') ?? '';

    document.title = `${project.title} — Mohammad Baghersad`;
    descriptionEl?.setAttribute('content', project.shortDescription);

    const scriptId = 'project-jsonld';
    document.getElementById(scriptId)?.remove();

    const script = document.createElement('script');
    script.id = scriptId;
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'CreativeWork',
      name: project.title,
      description: project.description,
      url: `${window.location.origin}/#project-${project.slug}`,
      image: `${window.location.origin}${project.image}`,
      keywords: project.tags.join(', '),
      author: {
        '@type': 'Person',
        name: 'Mohammad Baghersad',
        url: window.location.origin,
      },
    });
    document.head.appendChild(script);

    return () => {
      document.title = previousTitle;
      descriptionEl?.setAttribute('content', previousDescription);
      script.remove();
    };
  }, [project]);
```

- [ ] **Step 3: Type-check and build**

```bash
npm run lint
npm run build
```

Expected: both succeed.

- [ ] **Step 4: Verify in the browser**

Run `npm run preview`, open the printed URL, click a project card, and check DevTools:

1. `<title>` is `Level Detector of Liquid — Mohammad Baghersad` (or the selected project).
2. `<meta name="description">` equals that project's `shortDescription`.
3. `<script id="project-jsonld" type="application/ld+json">` exists and parses.
4. Click “Back to Projects”: the title/description return to the homepage values and `#project-jsonld` is removed.

- [ ] **Step 5: Ask for approval, then commit**

Ask: “May I commit Task 7 (per-project title, description and CreativeWork JSON-LD)?”

After explicit approval:

```bash
git add src/components/ProjectDetail.tsx
git commit -m "feat(seo): set project-specific title, description and JSON-LD

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

## Task 8: Launch checklist and off-page actions

**Files:**
- Create: `docs/seo-launch-checklist.md`
- Test: content review + `npm run lint`

**Interfaces:**
- Consumes: the deployed site from Tasks 1–7.
- Produces: a repeatable checklist for Cloudflare, Google Search Console, Bing, and off-site entity signals.

- [ ] **Step 1: Create `docs/seo-launch-checklist.md`**

````markdown
# SEO Launch Checklist

## 1. Deploy

- Merge to `main` after the user approves the push.
- Confirm Cloudflare finishes the Workers build for `www.baghersad.ir`.

## 2. Cloudflare settings

- SSL/TLS → Edge Certificates → **Always Use HTTPS**: On.
- Rules → Redirect Rules → create a rule:
  - When: `http.host eq "baghersad.ir"`
  - Then: Dynamic redirect, expression
    `concat("https://www.baghersad.ir", http.request.uri.path)`, status `301`.
- Optional: disable **Block AI bots** if visibility in ChatGPT/Claude/Perplexity answers is wanted.
  Cloudflare's managed robots.txt otherwise blocks those crawlers before this repo's file.
- Optional: enable **Crawler Hints / IndexNow**.

Verify:

```bash
curl -sI http://www.baghersad.ir | grep -iE "^(HTTP|location)"
# Expect: 301 and location: https://www.baghersad.ir/

curl -sI https://baghersad.ir | grep -iE "^(HTTP|location)"
# Expect: 301 to https://www.baghersad.ir/
```

## 3. Google Search Console

1. Open `https://search.google.com/search-console`.
2. Add property → **Domain** → `baghersad.ir`.
3. Copy the TXT value.
4. Cloudflare → DNS → add a `TXT` record: name `@`, content = the value.
5. Verify in Search Console (DNS can take a few minutes).
6. Sitemaps → submit `https://www.baghersad.ir/sitemap.xml`.
7. URL Inspection → `https://www.baghersad.ir/` → **Request indexing**.

A Domain property covers both `baghersad.ir` and `www.baghersad.ir`, so no meta tag is needed.

## 4. Bing Webmaster Tools

1. Open `https://www.bing.com/webmasters`.
2. Add site → **Import from Google Search Console** (fastest) or verify with a DNS TXT record.
3. Submit `https://www.baghersad.ir/sitemap.xml`.
4. Enable IndexNow if prompted.

## 5. Post-deploy verification

```bash
curl -s https://www.baghersad.ir/ | grep -c "Mohammad Baghersad"
# Expect: > 0

curl -s https://www.baghersad.ir/ | grep -o "محمد باقرصاد" | head -1
# Expect: محمد باقرصاد

curl -s https://www.baghersad.ir/ | grep -o "University of Tehran" | head -1
# Expect: University of Tehran
```

- Schema Markup Validator: `https://validator.schema.org/`
- Rich Results Test: `https://search.google.com/test/rich-results`
- PageSpeed Insights: `https://pagespeed.web.dev/`
- In Search Console → URL Inspection → View crawled page → HTML, confirm the name and
  projects appear without the "JavaScript" toggle.

## 6. Off-page entity signals (manual)

- [ ] GitHub profile `mmd-bsd`: Website field = `https://www.baghersad.ir`.
- [ ] GitHub profile README: include “Mohammad Baghersad (محمد باقرصاد)” and the site link.
- [ ] LinkedIn profile: Contact info → Website = `https://www.baghersad.ir`.
- [ ] LinkedIn headline mentions robotics / embedded systems / mechatronics.
- [ ] Telegram bio or channel description links to the site.
- [ ] ORCID / Google Scholar profiles (if any): add the site and the Persian name.
- [ ] University / lab profile pages: link to the site.
- [ ] Email signature includes `https://www.baghersad.ir`.
- [ ] CV PDF includes the site URL and the Persian name.
- [ ] No purchased or reciprocal link schemes.

## 7. Monitoring

- Week 1: confirm the homepage is indexed and the sitemap is “Success”.
- Weeks 2–4: track `Mohammad Baghersad` and `محمد باقرصاد`.
- Weeks 6–8: track `baghersad` and `باقرصاد`. These are shared surnames; if there is no
  movement, revisit the “metadata-only Persian” decision and consider a visible Persian
  name line or a full `/fa` page.
````

- [ ] **Step 2: Verify the checklist file**

```bash
test -f docs/seo-launch-checklist.md && grep -c "Search Console" docs/seo-launch-checklist.md
```

Expected: the file exists and the count is at least `1`.

- [ ] **Step 3: Ask for approval, then commit**

Ask: “May I commit Task 8 (SEO launch checklist)?”

After explicit approval:

```bash
git add docs/seo-launch-checklist.md
git commit -m "docs: add SEO launch and Search Console checklist

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

## Final verification and deployment

- [ ] **Step 1: Run the full local gate**

```bash
npm run lint
npm run build
grep -o "Mohammad Baghersad" dist/index.html | head -1
grep -o "محمد باقرصاد" dist/index.html | head -1
grep -o "University of Tehran" dist/index.html | head -1
grep -c "<loc>" dist/sitemap.xml
```

Expected: lint/build succeed; the three content lines appear; sitemap count is `2`.

- [ ] **Step 2: Preview and check the console**

```bash
npm run preview
```

Open the preview URL, scroll the whole page, toggle the theme, open and close a project.
Expected: no hydration warnings, no layout flashes beyond the intended entrance animations,
and all sections render.

- [ ] **Step 3: Ask for push approval**

Ask: “All tasks are committed locally. May I push `main` to `origin`?”

Only after explicit approval:

```bash
git push origin main
```

- [ ] **Step 4: Run the launch checklist**

Follow `docs/seo-launch-checklist.md` after the Cloudflare deployment completes.
