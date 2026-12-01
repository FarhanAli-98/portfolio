const assert = require('node:assert/strict');
const { mkdirSync, readFileSync, writeFileSync } = require('node:fs');
const { join, resolve } = require('node:path');
const { runInNewContext } = require('node:vm');

const site = resolve(__dirname, '../site');
const output = resolve(process.argv[2] || join(site, 'projects'));
const routes = require(join(site, 'project-permalinks.js'));
const context = { window: {} };
for (const file of ['projects.js', 'project-stories.js']) {
  runInNewContext(readFileSync(join(site, file), 'utf8'), context, { filename: file });
}
const projects = new Map(context.window.PORTFOLIO_PROJECTS.map(project => [project.id, project]));
const stories = context.window.PORTFOLIO_STORIES;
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
<link rel="stylesheet" href="${prefix}project-pages.css">
</head>
<body>
<header><a href="${prefix}">Farhan Ali</a></header>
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

const list = [];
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
  const story = stories[id];
  const workflow = story?.points.length ? `
<section aria-labelledby="workflow">
<h2 id="workflow">${escape(story.heading)}</h2>
<dl>${story.points.map(([label, detail]) => `<dt>${escape(label)}</dt><dd>${escape(detail)}</dd>`).join('')}</dl>
</section>` : '';
  write(slug, page(project.title, '../../', `
<nav aria-label="Project navigation"><a href="../">All projects</a></nav>
<p class="eyebrow">${escape(project.category)} · ${escape(project.status)}</p>
<h1>${escape(project.title)}</h1>
<p class="summary">${escape(project.description)}</p>
<p>${escape(project.detail)}</p>
${workflow}
<section aria-labelledby="resources">
<h2 id="resources">Project resources</h2>
<ul><li><a href="${interactive}">Open the interactive case study</a></li>${links}</ul>
</section>`));
  list.push(`<li><a href="${slug}/">${escape(project.title)}</a> <span>${escape(project.category)}</span></li>`);
}
write('', page('Projects', '../', `<h1>Projects</h1><ul class="project-list">${list.join('')}</ul>`));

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
process.stdout.write(`Built and checked ${list.length} permanent project pages.\n`);
