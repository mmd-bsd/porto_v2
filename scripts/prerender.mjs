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
