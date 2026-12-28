// Builds the permanent project pages and checks the links printed in CVs still work.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const site = fileURLToPath(new URL('../site/', import.meta.url));
const routes = require('../site/project-permalinks.js');

// Never edit this list: each entry is a URL that already appears in a CV or a shared link.
const cvLinks = {
  'ml-crop': 'agriculture-yield-forecasting',
  'ml-energy': 'energy-consumption-prediction',
  'ml-traffic': 'traffic-sign-detection',
  'ml-face': 'facial-recognition',
  'ml-fashion': 'fashion-recommendations',
  'sukuk-capital': 'sukuk-capital',
  entertainment: 'entertainment',
  'quit-must': 'quit-must',
  bespokely: 'bespokely',
  letterbird: 'letterbird',
  kynami: 'kynami',
  'devex-delivery': 'devex-delivery',
  'flutter-product-assessment': 'flutter-product-assessment',
};

let output;
before(() => {
  output = mkdtempSync(join(tmpdir(), 'portfolio-pages-'));
  execFileSync(process.execPath, [fileURLToPath(new URL('../scripts/build-project-pages.cjs', import.meta.url)), output], { stdio: 'pipe' });
});
after(() => rmSync(output, { recursive: true, force: true }));

test('every CV project link keeps its id and permanent page', () => {
  for (const [id, slug] of Object.entries(cvLinks)) {
    assert.equal(routes[id], slug, `?project=${id}`);
    const page = readFileSync(join(output, slug, 'index.html'), 'utf8');
    assert.match(page, new RegExp(`<link rel="canonical" href="https://farhanali-98\\.github\\.io/portfolio/projects/${slug}/">`));
    for (const anchor of ['id="images"', 'id="workflow"', 'id="resources"', 'id="path-1"']) assert.ok(page.includes(anchor), `${slug} keeps ${anchor}`);
    assert.ok(page.includes(`?project=${id}&amp;view=interactive`), `${slug} links to its interactive case study`);
  }
});

test('the homepage keeps the anchors and router that CV links rely on', () => {
  const home = readFileSync(join(site, 'index.html'), 'utf8');
  for (const marker of ['<script src="project-permalinks.js"></script>', 'id="work"', 'id="mobile"', 'href="projects/"']) {
    assert.ok(home.includes(marker), marker);
  }
  const firstScript = home.match(/<script[^>]*src="([^"]+)"/)[1];
  assert.equal(firstScript, 'project-permalinks.js', 'the redirect must run before any other script');
});

test('the project directory keeps its category anchors', () => {
  const directory = readFileSync(join(output, 'index.html'), 'utf8');
  for (const id of ['machine-learning', 'web-backend', 'mobile-engineering']) assert.ok(directory.includes(`id="${id}"`), id);
  for (const slug of Object.values(routes)) assert.ok(directory.includes(`href="${slug}/"`), slug);
});

test('the homepage only references files that exist', () => {
  const home = readFileSync(join(site, 'index.html'), 'utf8');
  const local = [...home.matchAll(/(?:src|href)="([^"#?]+)(?:\?[^"]*)?"/g)].map(match => match[1])
    .filter(path => !/^(?:https?:|mailto:|\.\/$)/.test(path) && path !== 'projects/');
  assert.ok(local.length > 10);
  for (const path of local) {
    // projects/<slug>/ pages are generated at deploy time, so look for them in the build output.
    const file = path.startsWith('projects/') ? join(output, path.slice('projects/'.length), 'index.html') : join(site, path);
    assert.ok(existsSync(file), `missing ${path}`);
  }
});

test('embedded workflow data parses on every page', () => {
  for (const slug of Object.values(routes)) {
    const page = readFileSync(join(output, slug, 'index.html'), 'utf8');
    const json = page.match(/<script type="application\/json" id="portfolio-flow-data">([\s\S]*?)<\/script>/)[1];
    const paths = JSON.parse(json);
    assert.ok(Array.isArray(paths) && paths.length && paths.every(path => path.steps.length >= 3), slug);
  }
});

test('runnable projects show development and testing images that exist', () => {
  globalThis.window = {};
  require('../site/project-galleries.js');
  const galleries = globalThis.window.PORTFOLIO_GALLERIES;
  delete globalThis.window;
  const runnable = ['ml-crop', 'ml-energy', 'ml-traffic', 'ml-face', 'ml-fashion', 'ml-transaction-review', 'ml-delivery-eta',
    'ml-inventory-forecast', 'ml-nearby-offers', 'visual-inspection', 'harborline-help-desk', 'giving-ops', 'dispatch-desk', 'grant-desk'];
  for (const id of runnable) {
    const phases = new Set(galleries[id].map(slide => slide.phase));
    assert.ok(phases.has('build') && phases.has('test'), `${id} needs development and testing images`);
  }
  for (const slide of Object.values(galleries).flat().filter(slide => slide.phase)) {
    assert.ok(existsSync(join(site, slide.src)), `missing ${slide.src}`);
  }
});
