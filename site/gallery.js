(() => {
  const galleryData = window.PORTFOLIO_GALLERIES || {};
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const canAnimate = () => !reducedMotion.matches && document.documentElement.dataset.motion !== 'paused';

  function node(tag, className, text) {
    const item = document.createElement(tag);
    if (className) item.className = className;
    if (text) item.textContent = text;
    return item;
  }

  function button(className, text) {
    const item = node('button', className, text);
    item.type = 'button';
    return item;
  }

  function getSlides(project) {
    const images = galleryData[project.id] || [];
    const paths = window.PORTFOLIO_FLOWS?.[project.id] || [];
    if (!paths.length) {
      return images.length ? images : [{ kind: 'overview', label: 'Overview', caption: 'Engineering overview',
        points: project.story.points }];
    }
    const flow = { kind: 'workflow', label: 'Workflow', caption: '', paths };
    return images.length ? [...images, flow] : [flow];
  }

  function link(text, href) {
    const item = node('a', '', text);
    item.href = href;
    item.target = '_blank';
    item.rel = 'noopener noreferrer';
    return item;
  }

  const series = {
    'ml-crop': [['2021', 3489], ['2022', 3463], ['2023', 3626], ['2024', 3624]],
    'ml-energy': [['14:00', 610], ['15:00', 460], ['16:00', 810], ['17:00', 805]],
  };

  function demonstration(project, index) {
    const sample = node('div', 'workflow-artboard');
    sample.setAttribute('aria-hidden', 'true');
    sample.dataset.step = index;
    if (series[project.id]) {
      sample.dataset.visualization = 'samples';
      const readings = series[project.id];
      const units = project.id === 'ml-crop' ? 'kg/ha' : 'Wh';
      sample.append(node('p', 'workflow-art-label', index === 2 ? `History and forecast · ${units}` : `Historical readings · ${units}`));
      const plot = node('div', 'workflow-bars');
      const max = Math.max(...readings.map(([, amount]) => amount));
      readings.forEach(([time, amount], position) => {
        const column = node('div', 'workflow-bar-column');
        const last = position === readings.length - 1;
        const bar = node('span', 'workflow-bar');
        bar.style.setProperty('--bar-height', `${amount / max * 100}%`);
        if (last) column.dataset.forecast = 'true';
        if (last && index < 2) column.dataset.pending = 'true';
        column.append(bar, node('small', '', time));
        plot.append(column);
      });
      sample.append(plot);
    } else if (project.id === 'ml-traffic') {
      sample.dataset.visualization = 'scan';
      const image = node('img');
      image.alt = '';
      image.src = 'assets/gallery/traffic-input.webp';
      sample.append(image);
      if (index === 1) sample.append(node('span', 'workflow-scan-line'));
      if (index === 2) {
        for (const [x, y, wide, high] of [[88.4, 58.8, 5.2, 8.1], [88.9, 62.5, 3.8, 6.1], [87.7, 52.3, 4.8, 7.7]]) {
          const box = node('span', 'workflow-sign-box');
          box.style.insetInlineStart = `${x}%`;
          box.style.insetBlockStart = `${y}%`;
          box.style.width = `${wide}%`;
          box.style.height = `${high}%`;
          sample.append(box);
        }
      }
    } else if (project.id === 'ml-face') {
      sample.dataset.visualization = 'landmarks';
      sample.append(node('div', 'workflow-face-shape'));
      if (index >= 1) {
        for (const [x, y] of [[42, 37], [58, 37], [50, 50], [43, 62], [57, 62]]) {
          const dot = node('span', 'workflow-landmark');
          dot.style.insetInlineStart = `${x}%`;
          dot.style.insetBlockStart = `${y}%`;
          sample.append(dot);
        }
      }
      sample.append(node('p', 'workflow-art-label', ['Input frame', 'Five-point alignment', 'Private embedding'][index]));
    } else if (project.id === 'ml-fashion') {
      sample.dataset.visualization = 'lookbook';
      const outfits = ['Silver Disco Handbag', 'Pink Disco Handbag', 'Blue Disco Handbag', 'Vintage Bead Pink Purse'];
      const swatches = ['#c0b9ba', '#dd7997', '#6c83d7', '#b46180'];
      for (const i of index === 0 ? [0] : index === 1 ? [0, 1, 2] : [1, 2, 3]) {
        const piece = node('div', 'workflow-swatch');
        const color = node('span');
        color.style.background = swatches[i];
        piece.append(color, node('p', '', outfits[i]));
        sample.append(piece);
      }
    } else {
      return null;
    }
    return sample;
  }

  function workflow(slide, project) {
    const panel = node('div', 'workflow-demo wireflow');
    const top = node('div', 'wireflow-toolbar');
    const paths = node('div', 'wireflow-paths');
    paths.setAttribute('role', 'group');
    paths.setAttribute('aria-label', 'Workflow paths');
    const play = button('workflow-play', 'Play workflow');
    const scope = node('p', 'wireflow-scope');
    const track = node('ol', 'wireflow-track');
    track.setAttribute('aria-label', 'Connected workflow steps');
    const output = node('div', 'workflow-output wireflow-detail');
    output.setAttribute('aria-live', 'polite');
    output.setAttribute('aria-atomic', 'true');

    let pathIndex = 0;
    let stepIndex = 0;
    let selectedBranch = -1;
    let timer;
    let stepButtons = [];
    let branchButtons = [];
    const current = () => slide.paths[pathIndex];

    function stop() {
      if (timer) clearInterval(timer);
      timer = undefined;
      play.textContent = 'Play workflow';
    }

    function select(index, branchIndex = -1) {
      stepIndex = index;
      selectedBranch = branchIndex;
      for (const [i, control] of stepButtons.entries()) {
        control.setAttribute('aria-pressed', String(i === stepIndex && selectedBranch === -1));
        control.closest('li').dataset.active = String(i === stepIndex);
        control.closest('li').dataset.passed = String(i < stepIndex);
      }
      for (const [i, controls] of branchButtons.entries()) {
        for (const [j, control] of controls.entries()) {
          control.setAttribute('aria-pressed', String(i === stepIndex && j === selectedBranch));
        }
      }
      renderDetail();
    }

    function renderDetail() {
      const item = current().steps[stepIndex];
      const alternative = item.branches?.[selectedBranch];
      const body = node('div', 'workflow-state');
      body.append(
        node('p', 'workflow-kicker', alternative ? `From ${item.label}` : item.kind),
        node('p', 'workflow-title', alternative?.label || item.label),
        node('p', 'wireflow-description', alternative?.detail || item.detail),
      );
      if (alternative?.target) {
        const index = current().steps.findIndex(candidate => candidate.label === alternative.target);
        if (index >= 0) {
          const jump = button('wireflow-jump', `Go to ${alternative.target}`);
          jump.addEventListener('click', () => {
            select(index);
            stepButtons[index].focus();
          });
          body.append(jump);
        }
      }
      if (!alternative && item.output) {
        const result = node('dl', 'wireflow-result');
        result.append(node('dt', '', 'Result'), node('dd', '', item.output));
        body.append(result);
      }

      const art = !alternative && Number.isInteger(item.visual) ? demonstration(project, item.visual) : null;
      const state = node('div', art ? 'workflow-presentation has-demo' : 'workflow-presentation');
      state.append(body);
      if (art) state.append(art);
      output.replaceChildren(state);
    }

    function renderPath() {
      const active = current();
      scope.textContent = active.scope;
      track.style.setProperty('--wireflow-nodes', active.steps.length);
      track.replaceChildren();
      stepButtons = [];
      branchButtons = [];
      for (const [index, item] of active.steps.entries()) {
        const entry = node('li', 'wireflow-entry');
        const control = button('wireflow-step');
        control.dataset.kind = item.kind.toLowerCase();
        control.append(node('span', 'wireflow-step-type', item.kind), node('span', 'wireflow-step-name', item.label));
        control.addEventListener('click', () => { stop(); select(index); });
        stepButtons.push(control);
        branchButtons.push([]);
        entry.append(control);
        if (item.branches?.length) {
          const options = node('ul', 'wireflow-branches');
          options.setAttribute('aria-label', `Alternate paths from ${item.label}`);
          for (const [branchIndex, alternative] of item.branches.entries()) {
            const branchEntry = node('li');
            const option = button('wireflow-branch', alternative.label);
            option.addEventListener('click', () => { stop(); select(index, branchIndex); });
            branchButtons[index].push(option);
            branchEntry.append(option);
            options.append(branchEntry);
          }
          entry.append(options);
        }
        track.append(entry);
      }
      for (const [index, control] of [...paths.children].entries()) {
        control.setAttribute('aria-pressed', String(index === pathIndex));
      }
      select(0);
    }

    slide.paths.forEach((path, index) => {
      const option = button('wireflow-path', path.label);
      option.addEventListener('click', () => {
        if (index === pathIndex) return;
        stop();
        pathIndex = index;
        renderPath();
      });
      paths.append(option);
    });

    play.addEventListener('click', () => {
      if (timer) {
        stop();
        return;
      }
      if (!canAnimate()) return;
      select(0);
      play.textContent = 'Pause workflow';
      timer = setInterval(() => {
        if (!panel.isConnected || document.hidden || !canAnimate()) {
          stop();
          return;
        }
        select(stepIndex + 1);
        if (stepIndex >= current().steps.length - 1) stop();
      }, 3000);
    });

    top.append(paths, play);
    panel.append(top, scope, track, output);
    renderPath();
    return { visual: panel, stop };
  }

  function art(slide) {
    const visual = node('div', 'gallery-image');
    visual.dataset.kind = slide.kind;
    const image = node('img');
    image.alt = slide.alt;
    image.decoding = 'async';
    image.draggable = false;
    if (slide.position) image.style.objectPosition = slide.position;
    image.addEventListener('error', () => {
      image.replaceWith(node('p', 'gallery-unavailable', 'This image is currently unavailable.'));
    }, { once: true });
    image.src = slide.src;
    visual.append(image);
    if (slide.metric) {
      const [label, value, note] = slide.metric;
      const badge = node('div', 'gallery-metric');
      badge.append(node('span', 'gallery-metric-label', label), node('strong', '', value), node('span', 'gallery-metric-note', note));
      visual.append(badge);
    }
    return visual;
  }

  function overview(slide, project) {
    const visual = node('div', 'gallery-overview');
    visual.append(node('p', 'workflow-kicker', project.status), node('p', 'workflow-title', project.story.heading));
    const steps = node('ul', 'gallery-overview-steps');
    for (const [label] of slide.points) steps.append(node('li', '', label));
    visual.append(steps);
    return visual;
  }

  function create(project, { compact = false, initialSlide = 0 } = {}) {
    const slides = getSlides(project);
    const gallery = node('div', compact ? 'project-gallery project-gallery--spotlight' : 'project-gallery');
    gallery.setAttribute('role', 'group');
    gallery.setAttribute('aria-roledescription', 'carousel');
    gallery.setAttribute('aria-label', `${project.title} gallery`);
    const viewport = node('div', 'gallery-viewport');
    const caption = node('p', 'gallery-caption');
    const toolbar = node('div', 'gallery-toolbar');
    const previous = button('gallery-turn', 'Previous');
    const next = button('gallery-turn', 'Next');
    const location = node('span', 'gallery-position');
    location.setAttribute('aria-live', 'polite');
    location.setAttribute('aria-atomic', 'true');
    const choices = node('div', 'gallery-choices');
    choices.setAttribute('role', 'group');
    choices.setAttribute('aria-label', 'Choose a slide');
    let index = 0;
    let stopWorkflow;
    let start;

    function render(i, direction = 0) {
      stopWorkflow?.();
      stopWorkflow = undefined;
      index = (i + slides.length) % slides.length;
      const slide = slides[index];
      viewport.dataset.direction = direction < 0 ? 'back' : direction > 0 ? 'next' : 'none';
      viewport.dataset.kind = slide.kind;
      const frame = node('div', 'gallery-frame');
      frame.setAttribute('role', 'group');
      frame.setAttribute('aria-roledescription', 'slide');
      frame.setAttribute('aria-label', `${index + 1} of ${slides.length}: ${slide.label}`);
      if (slide.kind === 'workflow') {
        const demo = workflow(slide, project);
        frame.append(demo.visual);
        stopWorkflow = demo.stop;
      } else if (slide.kind === 'overview') {
        frame.append(overview(slide, project));
      } else {
        frame.append(art(slide));
      }
      viewport.replaceChildren(frame);
      caption.hidden = !slide.caption;
      caption.textContent = slide.caption;
      if (slide.credit) {
        const [name, source, license, licenseUrl] = slide.credit;
        caption.append(' ', link(name, source));
        if (license) caption.append(' · ', link(license, licenseUrl));
      }
      location.textContent = `${index + 1} / ${slides.length}`;
      location.setAttribute('aria-label', `Slide ${index + 1} of ${slides.length}: ${slide.label}`);
      for (const [position, selector] of [...choices.children].entries()) {
        selector.setAttribute('aria-pressed', String(position === index));
      }
    }

    slides.forEach((slide, i) => {
      const option = button('gallery-choice', slide.label);
      option.addEventListener('click', () => {
        if (i !== index) render(i, Math.sign(i - index));
      });
      choices.append(option);
    });

    previous.addEventListener('click', () => render(index - 1, -1));
    next.addEventListener('click', () => render(index + 1, 1));
    toolbar.append(previous, choices, next, location);
    if (slides.length === 1) gallery.append(viewport, caption);
    else if (compact) gallery.append(viewport, toolbar, caption);
    else gallery.append(toolbar, viewport, caption);

    gallery.addEventListener('keydown', event => {
      if (slides.length < 2 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.target.closest('.workflow-demo')) return;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        const direction = event.key === 'ArrowLeft' ? -1 : 1;
        render(index + direction, direction);
      }
    });
    viewport.addEventListener('pointerdown', event => {
      if (slides.length > 1 && event.pointerType === 'touch' && event.isPrimary && !event.target.closest('button')) {
        start = [event.clientX, event.clientY];
      }
    });
    viewport.addEventListener('pointercancel', () => { start = undefined; });
    viewport.addEventListener('pointerup', event => {
      if (!start || event.pointerType !== 'touch') return;
      const x = event.clientX - start[0];
      const y = event.clientY - start[1];
      start = undefined;
      if (Math.abs(x) >= 45 && Math.abs(x) > Math.abs(y) * 1.5) {
        const direction = x > 0 ? -1 : 1;
        render(index + direction, direction);
      }
    });

    render(initialSlide);
    return { gallery, current: () => index, stop: () => stopWorkflow?.() };
  }

  window.createPortfolioGallery = create;
  window.portfolioCover = project => {
    const first = getSlides(project)[0];
    return first.src ? first : null;
  };
})();
