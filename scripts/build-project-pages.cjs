const assert = require('node:assert/strict');
const { existsSync, mkdirSync, readFileSync, writeFileSync } = require('node:fs');
const { join, resolve } = require('node:path');
const { runInNewContext } = require('node:vm');

const site = resolve(__dirname, '../site');
const output = resolve(process.argv[2] || join(site, 'projects'));
const origin = 'https://farhanali-98.github.io/portfolio/';
const routes = require(join(site, 'project-permalinks.js'));
const context = { window: {} };
for (const file of ['projects.js', 'project-stories.js', 'project-galleries.js', 'project-flows.js', 'demos/models.js', 'demos/demos.js']) {
  runInNewContext(readFileSync(join(site, file), 'utf8'), context, { filename: file });
}
const projects = new Map(context.window.PORTFOLIO_PROJECTS.map(project => [project.id, project]));
const {
  PORTFOLIO_STORIES: stories, PORTFOLIO_GALLERIES: galleries, PORTFOLIO_FLOWS: flows, PortfolioDemos: demos,
} = context.window;

// These addresses are printed in CVs. They must keep resolving to the same pages forever.
const legacyRoutes = {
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
for (const [id, slug] of Object.entries(legacyRoutes)) {
  assert.equal(routes[id], slug, `The CV link ?project=${id} must keep pointing to projects/${slug}/.`);
}

const home = readFileSync(join(site, 'index.html'), 'utf8');
for (const marker of ['src="project-permalinks.js"', 'id="work"', 'id="mobile"', 'href="projects/"']) {
  assert.ok(home.includes(marker), `Preserve ${marker} for portfolio and CV links.`);
}
for (const id of projects.keys()) assert.ok(Object.hasOwn(routes, id), `Add a permanent page for ${id}.`);
assert.equal(new Set(Object.values(routes)).size, Object.keys(routes).length);
for (const id of demos.ids) assert.ok(projects.has(id), `The live demo ${id} has no project.`);

const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escape = text => String(text).replace(/[&<>"']/g, char => entities[char]);
// JSON inside <script type="application/json">: keep "</script>" and HTML comments from closing the element.
const scriptJson = value => JSON.stringify(value).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');

const categories = [
  { category: 'AI & Data', id: 'machine-learning', section: 'work', label: 'Machine learning', projects: [] },
  { category: 'Web & Backend', id: 'web-backend', section: 'builds', label: 'Web and backend', projects: [] },
  { category: 'Mobile', id: 'mobile-engineering', section: 'mobile', label: 'Mobile engineering', projects: [] },
];

const themeIcons = '<svg class="icon-sun" aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="10" cy="10" r="3.4"/><path d="M10 2.2v1.6m0 12.4v1.6M2.2 10h1.6m12.4 0h1.6M4.5 4.5l1.1 1.1m8.8 8.8 1.1 1.1m0-11-1.1 1.1m-8.8 8.8-1.1 1.1"/></svg>'
  + '<svg class="icon-moon" aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M16.4 12.3A6.8 6.8 0 0 1 7.7 3.6a6.8 6.8 0 1 0 8.7 8.7Z"/></svg>';

function page({ title, description, prefix, canonical, image, color, body, scripts = [], styles = [] }) {
  const absoluteImage = image && (image.startsWith('https://') ? image : origin + image);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)} | Farhan Ali</title>
<meta name="description" content="${escape(description)}">
<meta name="theme-color" content="#050507">
<meta name="color-scheme" content="dark light">
<link rel="canonical" href="${escape(origin + canonical)}">
<meta property="og:type" content="article">
<meta property="og:title" content="${escape(title)} | Farhan Ali">
<meta property="og:description" content="${escape(description)}">
<meta property="og:url" content="${escape(origin + canonical)}">
${absoluteImage ? `<meta property="og:image" content="${escape(absoluteImage)}">\n` : ''}<link rel="icon" href="${prefix}assets/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@300..700&amp;family=Geist+Mono:wght@400;500&amp;family=Instrument+Serif:ital@0;1&amp;display=swap" rel="stylesheet">
<link rel="stylesheet" href="${prefix}theme.css?v=motion">
<link rel="stylesheet" href="${prefix}project-pages.css?v=motion">
<link rel="stylesheet" href="${prefix}motion.css?v=motion">
<script>(function(){var r=document.documentElement,p=false;r.classList.add('js');if(location.hash)r.classList.add('hash-landing');try{var t=localStorage.getItem('portfolio-theme');if(t==='light'||t==='dark')r.dataset.theme=t;p=localStorage.getItem('portfolio-motion')==='paused';}catch(e){}if(!p&&window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)p=true;r.dataset.motion=p?'paused':'running';})();</script>
${styles.map(href => `<link rel="stylesheet" href="${prefix}${href}?v=motion">\n`).join('')}${[...scripts, 'motion.js'].map(src => `<script src="${prefix}${src}?v=motion" defer></script>\n`).join('')}</head>
<body${color ? ` style="--project-color: ${escape(color)}"` : ''}>
<div class="scroll-progress" aria-hidden="true"><span></span></div>
<a class="skip-link" href="#main">Skip to content</a>
<header class="page-header" id="site-header"><div class="page-shell"><a class="brand" href="${prefix}"><span class="mark" aria-hidden="true">fa.</span><span class="brand-name">Farhan Ali</span></a><nav aria-label="Site"><a href="${prefix}projects/">All projects</a><a class="nav-home" href="${prefix}">Main portfolio</a><button type="button" id="theme-toggle" class="theme-toggle" aria-label="Switch to light theme" hidden>${themeIcons}</button><a class="contact-link" href="${prefix}#contact">Get in touch</a></nav></div></header>
<main id="main" class="page-shell">${body}
<aside class="page-cta" data-reveal><p class="eyebrow">Work together</p><h2>Tell me what you’re <em>building</em>.</h2><div class="page-actions"><a class="button button-primary" href="mailto:farhanalidev1@gmail.com">farhanalidev1@gmail.com</a><a class="button button-quiet" href="${prefix}#contact">More ways to reach me</a></div></aside></main>
<footer class="page-footer"><div class="page-shell"><span>Farhan Ali · Software engineer</span><nav aria-label="Elsewhere"><a href="https://github.com/FarhanAli-98">GitHub</a><a href="https://www.linkedin.com/in/farhan-a-64a254209/">LinkedIn</a><a href="mailto:farhanalidev1@gmail.com">Email</a></nav></div></footer>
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
  assert.ok(label && alt && caption, `Describe the image ${slide.src}.`);
  const credits = [];
  for (let i = 0; i < credit.length; i += 2) {
    assert.equal(new URL(credit[i + 1]).protocol, 'https:');
    credits.push(`<a href="${escape(credit[i + 1])}">${escape(credit[i])}</a>`);
  }
  return `<figure class="project-figure ${slide.kind === 'portrait' || slide.kind === 'photo' ? slide.kind : ''}" data-reveal>
<a class="full-image" href="${imageSource(slide.src, '../../')}" aria-label="Open full image: ${escape(label)}"><img loading="lazy" decoding="async" src="${imageSource(slide.src, '../../')}" alt="${escape(alt)}"></a>
<figcaption><strong>${escape(label)}</strong><p>${escape(caption)}</p>${credits.length ? `<p class="credits">${credits.join(' · ')}</p>` : ''}</figcaption>
</figure>`;
}

// Same phases as the interactive gallery (gallery.js), so both views group images alike.
const imagePhases = [
  ['overview', 'Overview', ''],
  ['results', 'Results', 'What the finished project produces.'],
  ['screens', 'App screens', ''],
  ['build', 'Development', 'Source code from the repository and the experiment runs used to check the model.'],
  ['test', 'Testing', 'Unedited output from the same test commands that run in CI.'],
];
const phaseOf = slide => slide.phase || (slide.kind === 'photo' ? 'overview' : slide.kind === 'portrait' ? 'screens' : 'results');

function renderImages(slides) {
  const groups = imagePhases.map(([key, name, note]) => ({ key, name, note, slides: slides.filter(slide => phaseOf(slide) === key) }))
    .filter(group => group.slides.length);
  assert.equal(groups.reduce((total, group) => total + group.slides.length, 0), slides.length, 'Every image needs a known phase.');
  if (groups.length === 1) return `<div class="project-images">${slides.map(renderImage).join('')}</div>`;
  const index = groups.map(group => `<a href="#images-${group.key}">${escape(group.name)} <span>${group.slides.length}</span></a>`).join('');
  return `<nav class="image-phases" aria-label="Image sections">${index}</nav>
${groups.map(group => `<div class="image-group" id="images-${group.key}"><h3>${escape(group.name)}</h3>${group.note ? `<p class="section-note">${escape(group.note)}</p>` : ''}
<div class="project-images">${group.slides.map(renderImage).join('')}</div></div>`).join('\n')}`;
}

function renderPath(path, index) {
  const pathId = `path-${index + 1}`;
  const stepIds = new Map(path.steps.map((step, i) => [step.label, `${pathId}-step-${i + 1}`]));
  assert.equal(stepIds.size, path.steps.length, `Step labels repeat in ${path.label}.`);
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
  return `<article class="flow-path" id="${pathId}" data-reveal><h3>${escape(path.label)}</h3><p>${escape(path.scope)}</p><ol role="list">${steps.join('')}</ol></article>`;
}

for (const [id, slug] of Object.entries(routes)) {
  const project = projects.get(id);
  assert.ok(project, `Keep ${id} available for previously shared URLs.`);
  assert.match(slug, /^[a-z0-9-]+$/);
  assert.ok(project.title && project.description && project.detail && project.links.length);
  const group = categories.find(entry => entry.category === project.category);
  assert.ok(group, `Unknown category ${project.category} for ${id}.`);
  const story = stories[id];
  const slides = galleries[id];
  const paths = flows[id];
  assert.ok(story && slides?.length && paths?.length, `Missing project story, visuals, or workflow for ${id}.`);
  const live = demos.has(id);
  const interactive = `../../?project=${encodeURIComponent(id)}&amp;view=interactive#${group.section}`;
  const links = project.links.map(({ label, url }) => {
    assert.equal(new URL(url).protocol, 'https:');
    return `<li><a href="${escape(url)}">${escape(label)}</a></li>`;
  }).join('');
  const actions = project.links.slice(0, 3).map(({ label, url }, index) =>
    `<a class="button ${index ? 'button-quiet' : 'button-primary'}" href="${escape(url)}">${escape(label)}</a>`).join('');
  const cover = slides.find(slide => slide.src && !['build', 'test'].includes(slide.phase));
  write(slug, page({
    title: project.title,
    description: project.description,
    prefix: '../../',
    canonical: `projects/${slug}/`,
    image: cover?.src,
    color: story.color,
    styles: ['flowchart.css', ...(live ? ['demos/demos.css'] : [])],
    scripts: ['flowchart.js', ...(live ? ['demos/models.js', 'demos/demos.js', 'project-page.js'] : [])],
    body: `
<nav class="page-links crumbs" aria-label="Project navigation"><a href="../#${group.id}">All ${escape(group.label.toLowerCase())} projects</a><a href="../../#${group.section}">View in main portfolio</a></nav>
<header class="project-intro">
<p class="eyebrow">${escape(project.category)} · ${escape(project.status)}</p>
<h1>${escape(project.title)}</h1>
<p class="summary">${escape(project.description)}</p>
<p class="detail">${escape(project.detail)}</p>
<ul class="stack" aria-label="Technologies">${project.stack.map(item => `<li>${escape(item)}</li>`).join('')}</ul>
<div class="page-actions">${actions}</div>
</header>
<nav class="page-links jump-links" aria-label="Case study links">${live ? '<a href="#demo">Live demo</a>' : ''}<a href="#images">Project images</a><a href="#workflow">Workflow diagrams</a><a href="#resources">Project resources</a><a href="${interactive}">Interactive case study</a></nav>
${live ? `<section class="page-section" aria-labelledby="demo" data-reveal><h2 id="demo">Live demo</h2><p class="section-note">The published model, running in your browser. Nothing you enter leaves this page.</p>
<div class="page-demo" data-demo="${escape(id)}"><noscript><p>Turn on JavaScript to run this demo.</p></noscript></div></section>` : ''}
<section class="page-section" aria-labelledby="how"><h2 id="how">${escape(story.heading)}</h2>
<dl class="story-points" data-reveal="stagger">${story.points.map(([label, detail]) => `<div class="story-point"><dt>${escape(label)}</dt><dd>${escape(detail)}</dd></div>`).join('')}</dl></section>
<section class="page-section" aria-labelledby="images"><h2 id="images">Project images</h2>
${renderImages(slides)}</section>
<section class="page-section" aria-labelledby="workflow"><h2 id="workflow">Workflow diagrams</h2>
<nav class="page-links" aria-label="Workflow paths">${paths.map((path, i) => `<a href="#path-${i + 1}">${escape(path.label)}</a>`).join('')}</nav>
${paths.map(renderPath).join('')}
<script type="application/json" id="portfolio-flow-data">${scriptJson(paths)}</script></section>
<section class="page-section" aria-labelledby="resources">
<h2 id="resources">Project resources</h2>
<ul class="resource-list"><li><a href="${interactive}">Open the interactive case study</a></li>${links}</ul>
</section>`,
  }));
  group.projects.push(`<li data-reveal><a class="directory-card ${cover.kind === 'portrait' ? 'portrait' : ''}" href="${slug}/" style="--project-color: ${escape(story.color)}" data-spotlight><img loading="lazy" decoding="async" src="${imageSource(cover.src, '../')}" alt=""><div><span class="card-meta">${escape(project.status)}${live ? ' · Live demo' : ''}</span><h3>${escape(project.title)}</h3><p>${escape(project.description)}</p></div></a></li>`);
}

write('', page({
  title: 'Projects',
  description: 'Every project in Farhan Ali’s portfolio: machine learning, web and backend, and mobile engineering case studies.',
  prefix: '../',
  canonical: 'projects/',
  image: 'assets/og-image.jpg',
  body: `<header class="project-intro"><p class="eyebrow">Project directory</p><h1>Projects</h1>
<p class="summary">Browse Farhan Ali’s machine learning, web and backend, and mobile engineering case studies.</p></header>
<nav class="page-links jump-links" aria-label="Project categories">${categories.map(group => `<a href="#${group.id}">${escape(group.label)}</a>`).join('')}</nav>
${categories.map(group => `<section class="page-section" aria-labelledby="${group.id}"><h2 id="${group.id}">${escape(group.label)}</h2><ul class="project-list">${group.projects.join('')}</ul></section>`).join('')}`,
}));

// Verify CV links without depending on the homepage layout or its gallery scripts.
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
process.stdout.write(`Built and checked ${projects.size} permanent project pages, including ${Object.keys(legacyRoutes).length} CV links and ${demos.ids.length} live demos.\n`);
