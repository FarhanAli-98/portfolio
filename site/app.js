(() => {
  const spotlightProjects = [
  {
    "id": "ml-crop",
    "style": "crop",
    "label": "Agriculture"
  },
  {
    "id": "ml-energy",
    "style": "energy",
    "label": "Energy"
  },
  {
    "id": "ml-traffic",
    "style": "traffic",
    "label": "Traffic signs"
  },
  {
    "id": "ml-face",
    "style": "face",
    "label": "Facial recognition"
  },
  {
    "id": "ml-fashion",
    "style": "fashion",
    "label": "Fashion"
  }
];
  const stories = window.PORTFOLIO_STORIES || {};
  const projects = (window.PORTFOLIO_PROJECTS || []).map(project => ({
    ...project,
    story: stories[project.id] || { layout: 'gallery', color: '#b6d2ff', heading: 'Project overview', points: [] },
  }));
  const byId = new Map(projects.map(project => [project.id, project]));
  const shapes = {
    Mobile: '<rect x="10" y="3" width="12" height="26" rx="3"/><path d="M13 7h6m-5 18h4"/>',
    Web: '<rect x="3" y="6" width="26" height="20" rx="2"/><path d="M3 12h26m-18 4h5m-5 4h10"/>',
    Backend: '<rect x="5" y="4" width="22" height="8" rx="2"/><rect x="5" y="20" width="22" height="8" rx="2"/><path d="M16 12v8M9 8h2m-2 16h2m4 0h8M15 8h8"/>',
    'AI & Data': '<path d="M5 5v22h22M9 21l6-7 5 4 7-9"/><circle cx="15" cy="14" r="1.5"/><circle cx="20" cy="18" r="1.5"/><circle cx="27" cy="9" r="1.5"/>',
    Design: '<rect x="4" y="4" width="24" height="24" rx="3"/><path d="M4 12h24M13 12v16"/>'
  };

  const dialog = document.querySelector('#project-dialog');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let lastTrigger = null;
  let spotlightGallery;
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

  function artwork(src, alt, eager = false) {
    const image = element('img');
    image.alt = alt;
    image.loading = eager ? 'eager' : 'lazy';
    image.decoding = 'async';
    image.src = src;
    return image;
  }

  function makeMedia(project) {
    const tone = project.category === 'AI & Data' ? 'data' : project.category;
    const box = element('div', `media media--${tone}`);
    const fallback = () => {
      box.classList.remove('media--phone');
      box.setAttribute('aria-hidden', 'true');
      const illustration = element('div', 'project-illustration');
      illustration.innerHTML = `<svg class="media-icon" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.3">${shapes[project.category] || shapes.Design}</svg>`;
      const stages = element('div', 'illustration-stages');
      stages.append(...project.story.points.map(([label]) => element('span', '', label)));
      illustration.append(stages);
      box.replaceChildren(illustration);
    };
    const cover = window.portfolioCover(project);
    if (!cover) {
      fallback();
      return box;
    }
    if (cover.kind === 'portrait') box.classList.add('media--phone');
    const img = artwork(cover.src, cover.alt);
    if (cover.position) img.style.objectPosition = cover.position;
    img.addEventListener('error', fallback, { once: true });
    box.append(img);
    return box;
  }

  function projectAction(project) {
    return {
      'Published app': 'View app',
      'Runnable project': 'Explore project',
      'Production case study': 'Read case study',
    }[project.status] || 'View project';
  }

  function externalLink(label, url, emphasis) {
    const link = element('a', `button ${emphasis ? 'button-primary' : 'button-quiet'}`, label);
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    return link;
  }

  function makeCard(project) {
    const card = element('article', 'card');
    setTheme(card, project);
    const content = element('div', 'card-content');
    const metadata = element('p', 'card-meta', `${project.category} · ${project.status}`);
    const heading = element('h3');
    const button = element('button', 'card-trigger', project.title);
    button.type = 'button';
    button.setAttribute('aria-haspopup', 'dialog');
    button.addEventListener('click', () => openProject(project, button));
    heading.append(button);
    const prompt = element('span', 'card-action', projectAction(project));
    prompt.setAttribute('aria-hidden', 'true');
    content.append(metadata, heading, element('p', '', project.description), prompt);
    card.append(makeMedia(project), content);
    return card;
  }

  function showSpotlight() {
    const section = document.querySelector('#project-spotlight');
    const options = document.querySelector('#spotlight-options');
    const panel = document.querySelector('#spotlight-panel');
    const status = document.querySelector('#spotlight-status');
    const items = spotlightProjects.filter(item => byId.has(item.id));
    if (!items.length) return;
    let selectedIndex = 0;

    function select(item, button) {
      for (const option of options.children) option.setAttribute('aria-pressed', String(option === button));
      const project = byId.get(item.id);
      setTheme(panel, project);
      panel.dataset.visual = item.style;
      const copy = element('div', 'spotlight-copy');
      const meta = element('p', 'card-meta', project.status);
      const title = element('h3', '', project.title);
      const open = element('button', 'button button-primary', projectAction(project));
      open.type = 'button';
      open.setAttribute('aria-haspopup', 'dialog');
      open.addEventListener('click', () => openProject(project, open, spotlightGallery.current()));
      const actions = element('div', 'spotlight-actions');
      const source = project.links.find(link => link.label === 'View source');
      actions.append(open);
      if (source) actions.append(externalLink('View source', source.url, false));
      copy.append(meta, title, element('p', 'spotlight-description', project.description), actions);
      spotlightGallery?.stop();
      spotlightGallery = window.createPortfolioGallery(project, { compact: true });
      panel.replaceChildren(copy, spotlightGallery.gallery);
    }

    items.forEach(item => {
      const button = element('button', 'spotlight-option', item.label);
      button.type = 'button';
      button.setAttribute('aria-controls', panel.id);
      button.addEventListener('click', () => {
        selectedIndex = items.indexOf(item);
        select(item, button);
        status.textContent = byId.get(item.id).title;
      });
      options.append(button);
    });
    for (const [id, direction] of [['spotlight-previous', -1], ['spotlight-next', 1]]) {
      document.getElementById(id).addEventListener('click', () => {
        const index = (selectedIndex + direction + items.length) % items.length;
        options.children[index].click();
      });
    }
    select(items[0], options.firstElementChild);
    section.hidden = false;
  }

  function setProjectUrl(id) {
    const url = new URL(window.location.href);
    if (id) url.searchParams.set('project', id);
    else url.searchParams.delete('project');
    history.replaceState(null, '', url);
  }

  function openProject(project, trigger = null, initialSlide = 0) {
    lastTrigger = trigger;
    setTheme(dialog, project);
    dialog.dataset.gallery = project.category;
    spotlightGallery?.stop();
    dialogGallery?.stop();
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
    const links = project.links.map(({ label, url }, index) => externalLink(label, url, index === 0));
    dialog.querySelector('#dialog-links').replaceChildren(...links);
    setProjectUrl(project.id);
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    document.body.classList.add('dialog-open');
  }

  dialog.querySelector('#dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    const onBackdrop = event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom;
    if (onBackdrop) dialog.close();
  });
  dialog.addEventListener('close', () => {
    dialogGallery?.stop();
    document.body.classList.remove('dialog-open');
    setProjectUrl(null);
    lastTrigger?.focus({ preventScroll: true });
    lastTrigger = null;
  });

  if (projects.length) {
    for (const link of document.querySelectorAll('[data-project-link]')) {
      const project = byId.get(link.dataset.projectLink);
      if (!project) continue;
      link.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        openProject(project, link);
      });
    }
    window.setupPortfolioGuide?.(projects, openProject);
    showSpotlight();
    for (const [category, id] of [['AI & Data', 'ai-grid'], ['Mobile', 'mobile-grid']]) {
      const cards = projects.filter(project => project.category === category).map(makeCard);
      document.querySelector(`#${id}`).replaceChildren(...cards);
    }
    const linkedProject = byId.get(new URL(window.location.href).searchParams.get('project'));
    if (linkedProject) openProject(linkedProject);
  }

  if (!motion.matches && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.remove('pending');
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.12 });
    for (const target of document.querySelectorAll('.reveal')) {
      target.classList.add('pending');
      observer.observe(target);
    }
  }
})();
