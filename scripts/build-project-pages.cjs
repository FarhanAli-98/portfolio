const assert = require('node:assert/strict');
const { existsSync, mkdirSync, readFileSync, writeFileSync } = require('node:fs');
const { join, resolve } = require('node:path');
const { runInNewContext } = require('node:vm');

const site = resolve(__dirname, '../site');
const output = resolve(process.argv[2] || join(site, 'projects'));
const routes = require(join(site, 'project-permalinks.js'));
const context = { window: {} };
for (const file of ['projects.js', 'project-galleries.js', 'project-flows.js']) {
  runInNewContext(readFileSync(join(site, file), 'utf8'), context, { filename: file });
}
const projects = new Map(context.window.PORTFOLIO_PROJECTS.map(project => [project.id, project]));
const { PORTFOLIO_GALLERIES: galleries, PORTFOLIO_FLOWS: flows } = context.window;
const home = readFileSync(join(site, 'index.html'), 'utf8');
for (const marker of ['src="project-permalinks.js"', 'id="work"', 'id="mobile"', 'href="projects/"']) {
  assert.ok(home.includes(marker), `Preserve ${marker} for portfolio and CV links.`);
}
for (const id of projects.keys()) assert.ok(Object.hasOwn(routes, id), `Add a permanent page for ${id}.`);
assert.equal(new Set(Object.values(routes)).size, Object.keys(routes).length);

const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escape = text => String(text).replace(/[&<>"']/g, char => entities[char]);
function page(title, prefix, body) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)} | Farhan Ali</title>
<link rel="stylesheet" href="${prefix}project-pages.css?v=visuals">
</head>
<body>
<header><a class="brand" href="${prefix}">Farhan Ali</a><a href="${prefix}">Main portfolio</a></header>
<main>${body}</main>
</body>
</html>
`;
}
function write(slug, contents) {
  const directory = join(output, slug);
  mkdirSync(directory, { recursive: true });
  writeFileSync(join(directory, 'index.html'), contents);
}

function imageSource(src, prefix) {
  if (src.startsWith('https://')) return escape(src);
  assert.ok(src.startsWith('assets/') && existsSync(join(site, src)), `Missing project image ${src}`);
  return escape(prefix + src);
}

function renderImage(slide) {
  const { label, alt, caption, credit = [] } = slide;
  assert.ok(label && alt && caption);
  const credits = [];
  for (let i = 0; i < credit.length; i += 2) {
    assert.equal(new URL(credit[i + 1]).protocol, 'https:');
    credits.push(`<a href="${escape(credit[i + 1])}">${escape(credit[i])}</a>`);
  }
  return `<figure class="project-figure ${slide.kind === 'portrait' ? 'portrait' : ''}">
<a class="full-image" href="${imageSource(slide.src, '../../')}" aria-label="Open full image: ${escape(label)}"><img loading="lazy" decoding="async" src="${imageSource(slide.src, '../../')}" alt="${escape(alt)}"></a>
<figcaption><strong>${escape(label)}</strong><p>${escape(caption)}</p>${credits.length ? `<p class="credits">${credits.join(' · ')}</p>` : ''}</figcaption>
</figure>`;
}

function renderPath(path, index) {
  const pathId = `path-${index + 1}`;
  const stepIds = new Map(path.steps.map((step, i) => [step.label, `${pathId}-step-${i + 1}`]));
  assert.equal(stepIds.size, path.steps.length);
  const steps = path.steps.map(step => {
    const branches = (step.branches || []).map(branch => {
      const target = branch.target && stepIds.get(branch.target);
      assert.ok(!branch.target || target, `Missing target '${branch.target}' in ${path.label}`);
      return `<li><strong>${escape(branch.label)}</strong><p>${escape(branch.detail)}</p>${target ? `<a href="#${target}">Continue at ${escape(branch.target)}</a>` : ''}</li>`;
    });
    return `<li id="${stepIds.get(step.label)}" class="flow-step">
<div class="step-description"><span class="step-kind">${escape(step.kind)}</span><h4>${escape(step.label)}</h4>
<p>${escape(step.detail)}</p>${step.output ? `<p class="step-output"><strong>Result</strong> ${escape(step.output)}</p>` : ''}</div>
${branches.length ? `<ul class="flow-branches" aria-label="Alternate paths">${branches.join('')}</ul>` : ''}</li>`;
  });
  return `<article class="flow-path" id="${pathId}"><h3>${escape(path.label)}</h3><p>${escape(path.scope)}</p><ol role="list">${steps.join('')}</ol></article>`;
}

const categories = [
  { category: 'AI & Data', id: 'machine-learning', label: 'Machine learning', projects: [] },
  { category: 'Mobile', id: 'mobile-engineering', label: 'Mobile engineering', projects: [] },
];
for (const [id, slug] of Object.entries(routes)) {
  const project = projects.get(id);
  assert.ok(project, `Keep ${id} available for previously shared URLs.`);
  assert.match(slug, /^[a-z0-9-]+$/);
  assert.ok(project.title && project.description && project.detail && project.links.length);
  const section = project.category === 'AI & Data' ? 'work' : 'mobile';
  const interactive = `../../?project=${encodeURIComponent(id)}&amp;view=interactive#${section}`;
  const links = project.links.map(({ label, url }) => {
    assert.equal(new URL(url).protocol, 'https:');
    return `<li><a href="${escape(url)}">${escape(label)}</a></li>`;
  }).join('');
  const group = categories.find(entry => entry.category === project.category);
  const slides = galleries[id];
  const paths = flows[id];
  assert.ok(group && slides?.length && paths?.length, `Missing project visuals or workflow for ${id}.`);
  write(slug, page(project.title, '../../', `
<nav class="page-links" aria-label="Project navigation"><a href="../#${group.id}">All ${escape(group.label.toLowerCase())} projects</a><a href="../../#${section}">View in main portfolio</a></nav>
<p class="eyebrow">${escape(project.category)} · ${escape(project.status)}</p>
<h1>${escape(project.title)}</h1>
<p class="summary">${escape(project.description)}</p>
<p>${escape(project.detail)}</p>
<nav class="page-links jump-links" aria-label="Case study links"><a href="#images">Project images</a><a href="#workflow">Workflow diagrams</a><a href="#resources">Project resources</a><a href="${interactive}">Interactive case study</a></nav>
<section aria-labelledby="images"><h2 id="images">Project images</h2>
<div class="project-images">${slides.map(renderImage).join('')}</div></section>
<section aria-labelledby="workflow"><h2 id="workflow">Workflow diagrams</h2>
<nav class="page-links" aria-label="Workflow paths">${paths.map((path, i) => `<a href="#path-${i + 1}">${escape(path.label)}</a>`).join('')}</nav>
${paths.map(renderPath).join('')}</section>
<section aria-labelledby="resources">
<h2 id="resources">Project resources</h2>
<ul><li><a href="${interactive}">Open the interactive case study</a></li>${links}</ul>
</section>`));
  group.projects.push(`<li><a class="directory-card ${slides[0].kind === 'portrait' ? 'portrait' : ''}" href="${slug}/"><img loading="lazy" decoding="async" src="${imageSource(slides[0].src, '../')}" alt=""><div><h3>${escape(project.title)}</h3><p>${escape(project.description)}</p></div></a></li>`);
}
write('', page('Projects', '../', `<h1>Projects</h1>
<p class="summary">Browse Farhan Ali’s machine learning and mobile engineering case studies.</p>
<nav class="page-links" aria-label="Project categories">${categories.map(group => `<a href="#${group.id}">${escape(group.label)}</a>`).join('')}</nav>
${categories.map(group => `<section aria-labelledby="${group.id}"><h2 id="${group.id}">${escape(group.label)}</h2><ul class="project-list">${group.projects.join('')}</ul></section>`).join('')}`));

// Verify old PDF links without depending on the homepage layout or its gallery scripts.
const router = readFileSync(join(site, 'project-permalinks.js'), 'utf8');
for (const [id, slug] of Object.entries(routes)) {
  for (const interactive of [false, true]) {
    const location = new URL(`https://example.test/portfolio/?project=${id}${interactive ? '&view=interactive' : ''}#work`);
    let destination;
    location.replace = url => { destination = String(url); };
    runInNewContext(router, { URL, URLSearchParams, window: { location } });
    assert.equal(destination, interactive ? undefined : `https://example.test/portfolio/projects/${slug}/`);
  }
}
process.stdout.write(`Built and checked ${projects.size} permanent project pages with images and workflow diagrams.\n`);
