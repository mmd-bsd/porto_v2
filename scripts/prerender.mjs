import { mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const indexPath = path.join(projectRoot, 'dist', 'index.html');
const ssrEntryPath = path.join(projectRoot, 'dist-ssr', 'entry-server.js');
const siteUrl = 'https://www.baghersad.ir';

const { render, projects } = await import(pathToFileURL(ssrEntryPath).href);
const template = await readFile(indexPath, 'utf8');

const escapeHtml = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

const escapeAttr = (value = '') => escapeHtml(value).replace(/"/g, '&quot;');

const injectRoot = (html, appHtml) => {
  const rootPattern = /<div id="root"><\/div>/;
  if (!rootPattern.test(html)) {
    throw new Error('Could not find <div id="root"></div> in dist/index.html');
  }
  return html.replace(rootPattern, () => `<div id="root">${appHtml}</div>`);
};

const rewriteMeta = (html, { title, description, url, image }) => {
  let next = html;
  next = next.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`);
  next = next.replace(
    /<meta name="description" content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${escapeAttr(description)}" />`,
  );
  next = next.replace(
    /<link rel="canonical" href="[^"]*"\s*\/?>/,
    `<link rel="canonical" href="${url}" />`,
  );
  next = next.replace(
    /<meta property="og:url" content="[^"]*"\s*\/?>/,
    `<meta property="og:url" content="${url}" />`,
  );
  next = next.replace(
    /<meta property="og:title" content="[^"]*"\s*\/?>/,
    `<meta property="og:title" content="${escapeAttr(title)}" />`,
  );
  next = next.replace(
    /<meta property="og:description" content="[^"]*"\s*\/?>/,
    `<meta property="og:description" content="${escapeAttr(description)}" />`,
  );
  next = next.replace(
    /<meta property="og:image" content="[^"]*"\s*\/?>/,
    `<meta property="og:image" content="${image}" />`,
  );
  next = next.replace(
    /<meta name="twitter:title" content="[^"]*"\s*\/?>/,
    `<meta name="twitter:title" content="${escapeAttr(title)}" />`,
  );
  next = next.replace(
    /<meta name="twitter:description" content="[^"]*"\s*\/?>/,
    `<meta name="twitter:description" content="${escapeAttr(description)}" />`,
  );
  next = next.replace(
    /<meta name="twitter:image" content="[^"]*"\s*\/?>/,
    `<meta name="twitter:image" content="${image}" />`,
  );
  return next;
};

const projectJsonLd = (project, url, image) =>
  JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.title,
    description: project.description,
    url,
    image,
    keywords: project.tags.join(', '),
    author: {
      '@type': 'Person',
      name: 'Mohammad Baghersad',
      url: `${siteUrl}/`,
    },
    isPartOf: { '@id': `${siteUrl}/#website` },
  });

const homeHtml = injectRoot(template, render('/'));
await writeFile(indexPath, homeHtml, 'utf8');

const projectsDir = path.join(projectRoot, 'dist', 'projects');
await mkdir(projectsDir, { recursive: true });

for (const project of projects) {
  const url = `${siteUrl}/projects/${project.slug}`;
  const title = `${project.title} — Mohammad Baghersad`;
  const description = project.shortDescription;
  const image = `${siteUrl}${project.image}`;

  let html = rewriteMeta(template, { title, description, url, image });
  html = html.replace(
    '</head>',
    `    <script id="project-jsonld" type="application/ld+json">${projectJsonLd(project, url, image)}</script>\n  </head>`,
  );
  html = injectRoot(html, render(`/projects/${project.slug}`));

  await writeFile(path.join(projectsDir, `${project.slug}.html`), html, 'utf8');
}

await rm(path.join(projectRoot, 'dist-ssr'), { recursive: true, force: true });

console.log(`Prerendered home + ${projects.length} project pages`);
