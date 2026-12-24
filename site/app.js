(() => {
  const root = document.documentElement;
  const stories = window.PORTFOLIO_STORIES || {};
  const demos = window.PortfolioDemos;
  const projects = (window.PORTFOLIO_PROJECTS || []).map(project => ({
    ...project,
    story: stories[project.id] || { layout: 'gallery', color: '#b6d2ff', heading: 'Project overview', points: [] },
  }));
  const byId = new Map(projects.map(project => [project.id, project]));
  const grids = [
    { category: 'AI & Data', id: 'ai-grid', label: 'AI and machine learning' },
    { category: 'Web & Backend', id: 'web-grid', label: 'web and backend' },
    { category: 'Mobile', id: 'mobile-grid', label: 'mobile' },
  ];
  const shapes = {
    Mobile: '<rect x="10" y="3" width="12" height="26" rx="3"/><path d="M13 7h6m-5 18h4"/>',
    'Web & Backend': '<rect x="5" y="4" width="22" height="8" rx="2"/><rect x="5" y="20" width="22" height="8" rx="2"/><path d="M16 12v8M9 8h2m-2 16h2m4 0h8M15 8h8"/>',
    'AI & Data': '<path d="M5 5v22h22M9 21l6-7 5 4 7-9"/><circle cx="15" cy="14" r="1.5"/><circle cx="20" cy="18" r="1.5"/><circle cx="27" cy="9" r="1.5"/>',
  };
  const icons = {
    code: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5.5 4.5-3.5 3.5 3.5 3.5m5-7 3.5 3.5-3.5 3.5"/></svg>',
    play: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4.5 3.2v9.6L12.6 8z"/></svg>',
    out: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.5H3.5v9h9V10M9 3.5h3.5V7M12.5 3.5 7 9"/></svg>',
  };

  const dialog = document.querySelector('#project-dialog');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let lastTrigger = null;
  let dialogGallery;

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function setTheme(node, project) {
    node.dataset.layout = project.story.layout;
    node.style.setProperty('--project-color', project.story.color);
  }

  function externalLink(label, url, className) {
    const link = element('a', className, label);
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    return link;
  }

  const sourceLink = project => project.links.find(link => /source/i.test(link.label));
  // Links to the project's own code, as opposed to related code ("Giving Ops source" on Kynami).
  const ownSource = project => project.links.find(link => link.label === 'View source' || link.label === 'GitHub source');

  function projectAction(project) {
    return {
      'Published app': 'View app',
      'Runnable project': 'Explore project',
      'Lab experiment': 'Explore experiment',
      'Production case study': 'Read case study',
      'Public source project': 'View project',
    }[project.status] || 'View project';
  }

  // --- Motion preference (shared with gallery.js and flowchart.js through html[data-motion]) ---------
  function setupMotion() {
    const KEY = 'portfolio-motion';
    const toggle = document.querySelector('#motion-toggle');
    const label = document.querySelector('#motion-label');
    let wantsPause = false;
    let override = false;
    try { wantsPause = localStorage.getItem(KEY) === 'paused'; } catch { /* storage disabled */ }
    const paused = () => wantsPause || (reducedMotion.matches && !override);
    function apply() {
      const isPaused = paused();
      root.dataset.motion = isPaused ? 'paused' : 'running';
      toggle.setAttribute('aria-pressed', String(isPaused));
      label.textContent = isPaused ? 'Resume motion' : 'Pause motion';
    }
    toggle.addEventListener('click', () => {
      const isPaused = paused();
      wantsPause = !isPaused;
      override = isPaused && reducedMotion.matches;
      try {
        if (wantsPause) localStorage.setItem(KEY, 'paused');
        else localStorage.removeItem(KEY);
      } catch { /* storage disabled */ }
      apply();
    });
    reducedMotion.addEventListener?.('change', () => { override = false; apply(); });
    toggle.hidden = false;
    apply();
  }

  // --- Project cards -----------------------------------------------------------------------------
  function makeMedia(project) {
    const box = element('div', 'media');
    const fallback = () => {
      box.className = 'media';
      box.setAttribute('aria-hidden', 'true');
      const illustration = element('div', 'project-illustration');
      illustration.innerHTML = `<svg class="media-icon" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.3">${shapes[project.category] || shapes['AI & Data']}</svg>`;
      const stages = element('div', 'illustration-stages');
      stages.append(...project.story.points.map(([label]) => element('span', '', label)));
      illustration.append(stages);
      box.replaceChildren(illustration);
    };
    const cover = window.portfolioCover?.(project);
    if (!cover) {
      fallback();
      return box;
    }
    if (cover.fit === 'icon') box.classList.add('media--icon');
    else if (cover.kind === 'portrait') box.classList.add('media--phone');
    else if (cover.fit === 'contain') box.classList.add('media--fit');
    const image = element('img');
    image.alt = '';
    image.loading = 'lazy';
    image.decoding = 'async';
    if (cover.position) image.style.objectPosition = cover.position;
    image.addEventListener('error', fallback, { once: true });
    image.src = cover.src;
    box.append(image);
    return box;
  }

  function makeCard(project) {
    const card = element('article', 'card');
    card.dataset.id = project.id;
    setTheme(card, project);
    const live = demos?.has(project.id);
    const flags = element('div', 'card-flags');
    if (live) flags.append(element('span', 'flag flag-live', 'Live demo'));

    const content = element('div', 'card-content');
    const heading = element('h3');
    const trigger = element('button', 'card-trigger', project.title);
    trigger.type = 'button';
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.addEventListener('click', () => openProject(project, trigger));
    heading.append(trigger);
    const tags = element('ul', 'card-tags');
    tags.setAttribute('aria-label', 'Technologies');
    tags.append(...project.stack.slice(0, 4).map(item => element('li', '', item)));

    const foot = element('div', 'card-foot');
    const action = element('span', 'card-action', `${projectAction(project)} →`);
    action.setAttribute('aria-hidden', 'true');
    const links = element('div', 'card-links');
    if (live) {
      const tryIt = element('button', 'is-live');
      tryIt.type = 'button';
      tryIt.innerHTML = icons.play;
      tryIt.append('Try live');
      tryIt.setAttribute('aria-label', `Try ${project.title} live`);
      tryIt.addEventListener('click', () => lab?.select(project.id, { scroll: true, focus: true }));
      links.append(tryIt);
    }
    const source = sourceLink(project);
    const primary = source || project.links[0];
    if (primary) {
      const link = externalLink('', primary.url);
      link.innerHTML = source ? icons.code : icons.out;
      link.append(source ? (source.label === 'View source' || source.label === 'GitHub source' ? 'Source' : source.label) : primary.label);
      link.setAttribute('aria-label', `${primary.label}: ${project.title} (opens in a new tab)`);
      links.append(link);
    }
    foot.append(action, links);
    content.append(
      element('p', 'card-meta', project.status === 'Lab experiment' ? 'Lab experiment · Simulated data' : project.status),
      heading,
      element('p', 'card-description', project.description),
      tags,
      foot,
    );
    card.append(flags, makeMedia(project), content);
    card.searchText = [project.title, project.description, project.detail, project.category, project.status, ...project.stack]
      .join(' ').toLowerCase();
    return card;
  }

  // Fill each 12-column row: three cards per row, a pair of half-width cards, or one wide card.
  function layout(grid) {
    const visible = [...grid.querySelectorAll('.card:not([hidden])')];
    const remainder = visible.length % 3;
    visible.forEach((card, index) => {
      const fromEnd = visible.length - index;
      const span = remainder === 1 && fromEnd === 1 ? 12 : remainder === 2 && fromEnd <= 2 ? 6 : 4;
      card.style.setProperty('--span', span);
      card.dataset.wide = String(span === 12);
      card.dataset.pairEnd = String(visible.length % 2 === 1 && fromEnd === 1);
    });
    return visible.length;
  }

  function setupGrids() {
    for (const group of grids) {
      const grid = document.getElementById(group.id);
      const cards = projects.filter(project => project.category === group.category).map(makeCard);
      const empty = element('p', 'empty-state', `No ${group.label} projects match that filter.`);
      empty.hidden = true;
      grid.replaceChildren(...cards, empty);
      group.grid = grid;
      group.empty = empty;
      layout(grid);
    }
    const search = document.querySelector('#project-search');
    const count = document.querySelector('#result-count');
    const total = projects.length;
    function filter() {
      const terms = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
      let shown = 0;
      for (const group of grids) {
        for (const card of group.grid.querySelectorAll('.card')) {
          card.hidden = !terms.every(term => card.searchText.includes(term));
        }
        const visible = layout(group.grid);
        group.empty.hidden = visible > 0;
        shown += visible;
      }
      count.textContent = terms.length ? `${shown} of ${total} projects match` : `${total} projects`;
    }
    search.addEventListener('input', filter);
    search.addEventListener('keydown', event => {
      if (event.key === 'Escape' && search.value) {
        search.value = '';
        filter();
      }
    });
    document.addEventListener('keydown', event => {
      if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey || dialog.open) return;
      if (event.target.closest('input, textarea, select, [contenteditable="true"]')) return;
      event.preventDefault();
      search.focus({ preventScroll: false });
    });
    filter();
  }

  // --- Live model lab ----------------------------------------------------------------------------
  let lab;
  function setupLab() {
    const tabs = document.querySelector('#lab-tabs');
    const panel = document.querySelector('#lab-panel');
    if (!demos || !tabs || !panel) return;
    const ids = demos.ids.filter(id => byId.has(id));
    let active;
    let handle;
    const buttons = new Map();

    ids.forEach((id, index) => {
      const project = byId.get(id);
      const tab = element('button', 'lab-tab');
      tab.type = 'button';
      tab.id = `lab-tab-${id}`;
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-controls', panel.id);
      tab.style.setProperty('--project-color', project.story.color);
      tab.append(element('span', 'dot'), demos.label(id));
      tab.addEventListener('click', () => select(id));
      tab.addEventListener('keydown', event => {
        const keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
        let next;
        if (event.key in keys) next = (index + keys[event.key] + ids.length) % ids.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = ids.length - 1;
        else return;
        event.preventDefault();
        select(ids[next], { focus: true });
      });
      buttons.set(id, tab);
      tabs.append(tab);
    });

    function select(id, { scroll = false, focus = false } = {}) {
      if (!buttons.has(id)) return;
      if (id !== active) {
        active = id;
        const project = byId.get(id);
        for (const [key, tab] of buttons) {
          const selected = key === id;
          tab.setAttribute('aria-selected', String(selected));
          tab.tabIndex = selected ? 0 : -1;
        }
        panel.setAttribute('aria-labelledby', buttons.get(id).id);
        setTheme(panel, project);
        handle?.destroy?.();
        const head = element('div', 'lab-panel-head');
        const copy = element('div');
        copy.append(
          element('p', 'card-meta', `${project.category} · ${project.status}`),
          element('h4', '', project.title),
          element('p', '', project.description),
        );
        const actions = element('div', 'lab-panel-actions');
        const open = element('button', 'button button-quiet button-small', 'Case study & workflow');
        open.type = 'button';
        open.setAttribute('aria-haspopup', 'dialog');
        // -1 opens the gallery on its last slide, the workflow chart.
        open.addEventListener('click', () => openProject(project, open, -1));
        actions.append(open);
        const source = ownSource(project);
        if (source) actions.append(externalLink('View source', source.url, 'button button-quiet button-small'));
        head.append(copy, actions);
        const mount = element('div', 'lab-demo');
        panel.replaceChildren(head, mount);
        try {
          handle = demos.mount(mount, id);
        } catch {
          mount.append(element('p', 'demo-status demo-status--error', 'This demo could not start in your browser.'));
        }
      }
      if (focus) buttons.get(id).focus({ preventScroll: true });
      if (scroll) document.querySelector('#lab').scrollIntoView({ behavior: root.dataset.motion === 'paused' ? 'auto' : 'smooth', block: 'start' });
    }

    if (ids.length) select(ids[0]);
    document.addEventListener('click', event => {
      const link = event.target.closest('a[data-lab]');
      if (!link) return;
      event.preventDefault();
      select(link.dataset.lab, { scroll: true });
      history.replaceState(null, '', '#lab');
    });
    lab = { select };
  }

  // --- Hero card: the crop model, run in the browser ----------------------------------------------
  function setupHero() {
    const value = document.querySelector('#hero-forecast');
    const chart = document.querySelector('#hero-chart');
    const choices = document.querySelector('#hero-card-choices');
    if (!value || !chart || !window.PortfolioModels) return;
    const SVG = 'http://www.w3.org/2000/svg';
    const shape = (tag, attributes) => {
      const item = document.createElementNS(SVG, tag);
      for (const [name, val] of Object.entries(attributes)) item.setAttribute(name, val);
      return item;
    };
    const kg = number => Math.round(number).toLocaleString('en-US');

    fetch('assets/models/crop.json')
      .then(response => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then(model => {
        const countries = [...new Set(model.examples.map(example => example.label))];
        let country = countries.includes('Pakistan') ? 'Pakistan' : countries[0];
        const buttons = countries.map(name => {
          const choice = element('button', 'chip chip--quiet', name);
          choice.type = 'button';
          choice.addEventListener('click', () => { country = name; render(); });
          choices.append(choice);
          return choice;
        });

        function render() {
          buttons.forEach(choice => {
            const selected = choice.textContent === country;
            choice.setAttribute('aria-pressed', String(selected));
            choice.classList.toggle('chip--selected', selected);
          });
          const series = model.examples.filter(example => example.label === country).sort((a, b) => a.time - b.time)
            .map(example => ({ ...example, ...window.PortfolioModels.forecast(model, example.inputs) }));
          const last = series[series.length - 1];
          document.querySelector('#hero-card-place').textContent = `${country} ${last.time}`;
          value.textContent = kg(last.prediction);
          document.querySelector('#hero-range').textContent = `Likely range ${kg(last.lower)}–${kg(last.upper)} kg/ha`;
          document.querySelector('#hero-observed').textContent = `Recorded harvest: ${kg(last.observed)} kg/ha`;

          const width = 320;
          const height = 132;
          const pad = { left: 6, right: 6, top: 10, bottom: 20 };
          const values = series.flatMap(point => [point.lower, point.upper, point.observed]);
          const low = Math.min(...values);
          const high = Math.max(...values);
          const span = high - low || 1;
          const x = index => pad.left + (index / Math.max(1, series.length - 1)) * (width - pad.left - pad.right);
          const y = amount => pad.top + (1 - (amount - low) / span) * (height - pad.top - pad.bottom);
          const line = key => series.map((point, index) => `${index ? 'L' : 'M'}${x(index).toFixed(1)} ${y(point[key]).toFixed(1)}`).join(' ');
          const band = `${series.map((point, index) => `${index ? 'L' : 'M'}${x(index).toFixed(1)} ${y(point.upper).toFixed(1)}`).join(' ')} ${
            series.slice().reverse().map((point, index) => `L${x(series.length - 1 - index).toFixed(1)} ${y(point.lower).toFixed(1)}`).join(' ')} Z`;
          const nodes = [
            shape('path', { class: 'chart-band', d: band }),
            shape('path', { class: 'chart-forecast', d: line('prediction') }),
            shape('path', { class: 'chart-observed', d: line('observed') }),
          ];
          series.forEach((point, index) => {
            nodes.push(shape('circle', { class: 'chart-dot', cx: x(index), cy: y(point.observed), r: 2.6 }));
            const label = shape('text', { class: 'chart-label', x: x(index), y: height - 5, 'text-anchor': index === 0 ? 'start' : index === series.length - 1 ? 'end' : 'middle' });
            label.textContent = String(point.time);
            nodes.push(label);
          });
          nodes.push(shape('circle', { class: 'chart-focus', cx: x(series.length - 1), cy: y(last.prediction), r: 4.5 }));
          chart.replaceChildren(...nodes);
          chart.setAttribute('aria-label', `${country}: recorded cereal yields and model forecasts for ${series[0].time} to ${last.time}. The ${last.time} forecast is ${kg(last.prediction)} kg/ha against a recorded ${kg(last.observed)} kg/ha.`);
        }
        render();
      })
      .catch(() => {
        choices.hidden = true;
      });
  }

  // --- Header: scroll state and current section --------------------------------------------------
  function setupHeader() {
    const header = document.querySelector('#site-header');
    const update = () => { header.dataset.scrolled = String(window.scrollY > 8); };
    window.addEventListener('scroll', update, { passive: true });
    update();
    if (!('IntersectionObserver' in window)) return;
    const links = new Map([...document.querySelectorAll('.site-nav a')].map(link => [link.hash.slice(1), link]));
    const sections = ['work', 'builds', 'mobile', 'experience', 'skills', 'services', 'about', 'contact']
      .map(id => document.getElementById(id)).filter(Boolean);
    const navFor = id => ({ builds: 'work', mobile: 'work' }[id] || id);
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const current = navFor(entry.target.id);
        for (const [id, link] of links) {
          if (id === current) link.setAttribute('aria-current', 'true');
          else link.removeAttribute('aria-current');
        }
      }
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(section => observer.observe(section));
  }

  // --- Project dialog ----------------------------------------------------------------------------
  function setProjectUrl(id) {
    const url = new URL(window.location.href);
    if (id) {
      url.searchParams.set('project', id);
      url.searchParams.set('view', 'interactive');
    } else {
      url.searchParams.delete('project');
      url.searchParams.delete('view');
    }
    history.replaceState(null, '', url);
  }

  function openProject(project, trigger = null, initialSlide = 0) {
    lastTrigger = trigger;
    setTheme(dialog, project);
    dialog.dataset.gallery = project.category;
    dialogGallery?.destroy();
    dialogGallery = window.createPortfolioGallery(project, { initialSlide });
    dialog.querySelector('#dialog-category').textContent = `${project.category} · ${project.status}`;
    dialog.querySelector('#dialog-title').textContent = project.title;
    dialog.querySelector('#dialog-description').textContent = project.description;
    dialog.querySelector('#dialog-detail').textContent = project.detail;
    dialog.querySelector('#dialog-media').replaceChildren(dialogGallery.gallery);
    dialog.querySelector('#dialog-story-title').textContent = project.story.heading;
    const points = project.story.points.map(([label, detail]) => {
      const point = element('div', 'story-point');
      point.append(element('dt', '', label), element('dd', '', detail));
      return point;
    });
    dialog.querySelector('#dialog-points').replaceChildren(...points);
    dialog.querySelector('.dialog-story').hidden = !points.length;
    dialog.querySelector('#dialog-stack').replaceChildren(...project.stack.map(item => element('li', '', item)));
    const links = project.links.map(({ label, url }, index) => externalLink(label, url, `button ${index === 0 ? 'button-primary' : 'button-quiet'}`));
    dialog.querySelector('#dialog-links').replaceChildren(...links);
    const slug = window.PORTFOLIO_PERMALINKS?.[project.id];
    const permalink = dialog.querySelector('#dialog-permalink');
    permalink.hidden = !slug;
    if (slug) permalink.href = `projects/${slug}/`;
    setProjectUrl(project.id);
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    document.body.classList.add('dialog-open');
  }

  function setupDialog() {
    dialog.querySelector('#dialog-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const outside = event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
      if (outside) dialog.close();
    });
    dialog.addEventListener('close', () => {
      dialogGallery?.destroy();
      dialogGallery = undefined;
      dialog.querySelector('#dialog-media').replaceChildren();
      document.body.classList.remove('dialog-open');
      setProjectUrl(null);
      lastTrigger?.focus({ preventScroll: true });
      lastTrigger = null;
    });
  }

  // --- Reveal on scroll ----------------------------------------------------------------------------
  function setupReveal() {
    if (root.dataset.motion === 'paused' || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.remove('pending');
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.08 });
    for (const target of document.querySelectorAll('.reveal')) {
      const box = target.getBoundingClientRect();
      if (box.top < window.innerHeight && box.bottom > 0) continue;
      target.classList.add('pending');
      observer.observe(target);
    }
  }

  function setupStats() {
    const source = projects.filter(ownSource).length;
    const sourceStat = document.querySelector('[data-stat="source"]');
    const demoStat = document.querySelector('[data-stat="demos"]');
    if (sourceStat) sourceStat.textContent = String(source);
    if (demoStat && demos) demoStat.textContent = String(demos.ids.length);
  }

  setupMotion();
  setupHeader();
  setupDialog();
  if (projects.length) {
    setupGrids();
    setupLab();
    setupStats();
    const linked = byId.get(new URL(window.location.href).searchParams.get('project'));
    if (linked) openProject(linked);
  }
  setupHero();
  setupReveal();
})();
