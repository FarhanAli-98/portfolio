// Animated workflow flowcharts. Each path from project-flows.js is drawn as connected
// step nodes. Alternate paths hang below their step and loop back to the step they return to.
// Connectors are drawn in SVG over the HTML nodes, so labels stay crisp and keyboard accessible.
(() => {
  const SVG = 'http://www.w3.org/2000/svg';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let instances = 0;

  const canAnimate = () => {
    const motion = document.documentElement.dataset.motion;
    return motion === 'running' || (!reducedMotion.matches && motion !== 'paused');
  };

  function node(tag, className, text) {
    const item = document.createElement(tag);
    if (className) item.className = className;
    if (text) item.textContent = text;
    return item;
  }

  function shape(tag, attributes = {}) {
    const item = document.createElementNS(SVG, tag);
    for (const [name, value] of Object.entries(attributes)) item.setAttribute(name, value);
    return item;
  }

  const kindIcons = {
    input: '<path d="M4 12h11m-4-4 4 4-4 4M17 5h3v14h-3"/>',
    data: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"/>',
    decision: '<path d="m12 3 9 9-9 9-9-9z"/>',
    model: '<rect x="5" y="5" width="14" height="14" rx="2"/><path d="M9 1v4m6-4v4M9 19v4m6-4v4M1 9h4m-4 6h4m14-6h4m-4 6h4"/>',
    output: '<path d="M4 12.5 9 17 20 6"/>',
    action: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    screen: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/>',
    service: '<rect x="4" y="3" width="16" height="7" rx="1.5"/><rect x="4" y="14" width="16" height="7" rx="1.5"/><path d="M8 6.5h.01M8 17.5h.01"/>',
  };
  const iconFor = kind => kindIcons[kind] || '<circle cx="12" cy="12" r="7"/>';

  function create(path, { label = path.label, onStep = () => {}, onBranch = () => {} } = {}) {
    const id = `flowchart-${++instances}`;
    const root = node('div', 'flowchart');
    root.dataset.orientation = 'row';
    root.style.setProperty('--flow-steps', path.steps.length);

    const links = shape('svg', { class: 'flow-links', 'aria-hidden': 'true', focusable: 'false' });
    const defs = shape('defs');
    // One arrowhead per connector state: marker content cannot follow the stroke of the line using it everywhere.
    for (const variant of ['', 'on', 'alt']) {
      const arrow = shape('marker', { id: `${id}-arrow${variant && `-${variant}`}`, class: `flow-arrow ${variant && `is-${variant}`}`,
        viewBox: '0 0 10 10', refX: '8.5', refY: '5', markerWidth: '7', markerHeight: '7', orient: 'auto-start-reverse' });
      arrow.append(shape('path', { d: 'M1 1.5 8.5 5 1 8.5', fill: 'none', 'stroke-width': '1.6', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
      defs.append(arrow);
    }
    links.append(defs);
    const marker = variant => `url(#${id}-arrow${variant ? `-${variant}` : ''})`;

    const list = node('ol', 'flow-nodes');
    list.setAttribute('aria-label', label);
    const stepButtons = [];
    const branchButtons = [];
    const stepIndex = new Map(path.steps.map((step, index) => [step.label, index]));

    path.steps.forEach((step, index) => {
      const kind = String(step.kind || '').toLowerCase();
      const entry = node('li', 'flow-node-entry');
      entry.dataset.kind = kind;
      const control = node('button', 'flow-node');
      control.type = 'button';
      control.dataset.kind = kind;
      const icon = shape('svg', { class: 'flow-node-icon', viewBox: '0 0 24 24', 'aria-hidden': 'true', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.6', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      icon.innerHTML = iconFor(kind);
      const heading = node('span', 'flow-node-heading');
      heading.append(icon, node('span', 'flow-node-kind', step.kind), node('span', 'flow-node-number', String(index + 1).padStart(2, '0')));
      control.append(heading, node('span', 'flow-node-label', step.label));
      control.addEventListener('click', () => onStep(index));
      stepButtons.push(control);
      branchButtons.push([]);
      entry.append(control);
      if (step.branches?.length) {
        const options = node('ul', 'flow-branches');
        options.setAttribute('aria-label', `Alternate paths from ${step.label}`);
        step.branches.forEach((branch, branchIndex) => {
          const item = node('li');
          const option = node('button', 'flow-branch');
          option.type = 'button';
          option.dataset.terminal = String(!stepIndex.has(branch.target));
          option.append(node('span', 'flow-branch-mark', stepIndex.has(branch.target) ? '↺' : '⤳'), node('span', '', branch.label));
          option.addEventListener('click', () => onBranch(index, branchIndex));
          branchButtons[index].push(option);
          item.append(option);
          options.append(item);
        });
        entry.append(options);
      }
      list.append(entry);
    });
    root.dataset.loops = String(path.steps.some(step => step.branches?.some(branch => stepIndex.has(branch.target))));
    root.append(links, list);

    let state = { step: 0, branch: -1 };
    let mainLinks = [];
    let branchLinks = [];
    let frame = 0;
    let packets = [];
    let laidOut = false;

    function rectWithin(element, origin) {
      const box = element.getBoundingClientRect();
      return { left: box.left - origin.left, top: box.top - origin.top, right: box.right - origin.left,
        bottom: box.bottom - origin.top, width: box.width, height: box.height,
        cx: box.left - origin.left + box.width / 2, cy: box.top - origin.top + box.height / 2 };
    }

    function orientation() {
      // A row needs roughly 128px per step; narrower containers stack the steps vertically.
      return root.clientWidth >= path.steps.length * 128 ? 'row' : 'column';
    }

    function link(d, className) {
      const item = shape('path', { d, class: className, 'marker-end': marker() });
      links.append(item);
      return item;
    }

    function layout() {
      if (!root.isConnected || !root.clientWidth) return;
      const direction = orientation();
      if (root.dataset.orientation !== direction) root.dataset.orientation = direction;
      const origin = root.getBoundingClientRect();
      links.setAttribute('viewBox', `0 0 ${origin.width} ${origin.height}`);
      links.setAttribute('width', origin.width);
      links.setAttribute('height', origin.height);
      for (const old of links.querySelectorAll('path.flow-link')) old.remove();
      const boxes = stepButtons.map(control => rectWithin(control, origin));
      const row = direction === 'row';

      mainLinks = boxes.slice(0, -1).map((from, index) => {
        const to = boxes[index + 1];
        if (row) {
          const middle = (from.right + to.left) / 2;
          return link(`M${from.right + 2} ${from.cy}C${middle} ${from.cy} ${middle} ${to.cy} ${to.left - 3} ${to.cy}`, 'flow-link flow-link-main');
        }
        const x = from.left + 19;
        return link(`M${x} ${from.bottom + 2}L${x} ${to.top - 3}`, 'flow-link flow-link-main');
      });

      branchLinks = branchButtons.map((options, index) => options.map((option, branchIndex) => {
        const from = boxes[index];
        const chip = rectWithin(option, origin);
        const stub = row
          ? link(`M${chip.cx} ${from.bottom + 2}L${chip.cx} ${chip.top - 3}`, 'flow-link flow-link-branch')
          : link(`M${from.left + 19} ${chip.cy}L${chip.left - 3} ${chip.cy}`, 'flow-link flow-link-branch');
        const target = stepIndex.get(path.steps[index].branches[branchIndex].target);
        let loop = null;
        if (target !== undefined) {
          const to = boxes[target];
          if (row) {
            // Loop above the row, higher for longer jumps so arcs do not overlap.
            const lift = Math.min(42, 18 + Math.abs(index - target) * 7);
            const top = Math.min(from.top, to.top) - lift;
            const start = from.cx + (target < index ? -10 : 10);
            const end = to.cx + (target < index ? 10 : -10);
            loop = link(`M${start} ${from.top - 2}C${start} ${top} ${end} ${top} ${end} ${to.top - 3}`, 'flow-link flow-link-loop');
          } else {
            const reach = 12 + Math.abs(index - target) * 3;
            const x = Math.max(2, from.left - reach);
            loop = link(`M${chip.left} ${chip.cy}C${x} ${chip.cy} ${x} ${to.cy} ${to.left - 3} ${to.cy}`, 'flow-link flow-link-loop');
          }
        }
        return { stub, loop };
      }));
      laidOut = true;
      paint();
    }

    function paint() {
      const { step, branch } = state;
      stepButtons.forEach((control, index) => {
        const entry = control.closest('li');
        entry.dataset.state = index < step ? 'passed' : index === step ? 'active' : 'upcoming';
        control.setAttribute('aria-pressed', String(index === step && branch === -1));
        if (index === step) control.setAttribute('aria-current', 'step');
        else control.removeAttribute('aria-current');
      });
      branchButtons.forEach((options, index) => options.forEach((option, branchIndex) => {
        option.setAttribute('aria-pressed', String(index === step && branchIndex === branch));
      }));
      mainLinks.forEach((item, index) => {
        item.classList.toggle('is-passed', index < step);
        item.setAttribute('marker-end', marker(index < step ? 'on' : ''));
      });
      branchLinks.forEach((options, index) => options.forEach(({ stub, loop }, branchIndex) => {
        const chosen = index === step && branchIndex === branch;
        for (const item of [stub, loop]) {
          if (!item) continue;
          item.classList.toggle('is-chosen', chosen);
          item.setAttribute('marker-end', marker(chosen ? 'alt' : ''));
        }
      }));
    }

    function clearPackets() {
      cancelAnimationFrame(frame);
      for (const packet of packets) packet.remove();
      packets = [];
    }

    // Send a glowing packet along one or more connectors in sequence.
    function travel(route) {
      clearPackets();
      if (!canAnimate() || !route.length) return;
      const segments = route.filter(Boolean).map(item => ({ item, length: item.getTotalLength() }));
      const total = segments.reduce((sum, { length }) => sum + length, 0);
      if (!total) return;
      const glow = shape('circle', { r: '7', class: 'flow-packet-glow' });
      const dot = shape('circle', { r: '3.4', class: 'flow-packet' });
      links.append(glow, dot);
      packets = [glow, dot];
      const duration = Math.min(1100, 380 + total * 1.4);
      const started = performance.now();
      const tick = now => {
        const progress = Math.min(1, (now - started) / duration);
        const eased = progress < .5 ? 2 * progress * progress : 1 - (-2 * progress + 2) ** 2 / 2;
        let distance = eased * total;
        let segment = segments[0];
        for (const candidate of segments) {
          segment = candidate;
          if (distance <= candidate.length) break;
          distance -= candidate.length;
        }
        const point = segment.item.getPointAtLength(Math.min(distance, segment.length));
        for (const packet of packets) {
          packet.setAttribute('cx', point.x);
          packet.setAttribute('cy', point.y);
        }
        if (progress < 1) frame = requestAnimationFrame(tick);
        else clearPackets();
      };
      frame = requestAnimationFrame(tick);
    }

    function update(next, { animate = false } = {}) {
      const previous = state;
      state = { step: next.step, branch: next.branch ?? -1 };
      if (!laidOut) return;
      paint();
      if (!animate) return;
      if (state.branch >= 0) {
        const { stub, loop } = branchLinks[state.step][state.branch];
        travel([stub, loop]);
      } else if (state.step === previous.step + 1) {
        travel([mainLinks[previous.step]]);
      } else if (state.step !== previous.step) {
        travel(mainLinks.slice(Math.min(previous.step, state.step), Math.max(previous.step, state.step)));
      }
    }

    let scheduled = 0;
    const schedule = () => {
      cancelAnimationFrame(scheduled);
      scheduled = requestAnimationFrame(layout);
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(root);
    document.fonts?.ready.then(schedule);

    return {
      element: root,
      update,
      focusStep: index => stepButtons[index]?.focus(),
      destroy() {
        observer.disconnect();
        clearPackets();
        cancelAnimationFrame(scheduled);
      },
    };
  }

  // Upgrade the static workflow lists on the permanent project pages.
  function enhanceStaticPaths() {
    const source = document.querySelector('#portfolio-flow-data');
    if (!source) return;
    const paths = JSON.parse(source.textContent);
    document.querySelectorAll('.flow-path').forEach((article, index) => {
      const path = paths[index];
      if (!path) return;
      const holder = node('div', 'flow-static-chart');
      const detail = node('p', 'flow-static-detail');
      detail.setAttribute('aria-live', 'polite');
      let timer;
      const chart = create(path, {
        onStep: step => show(step, -1, true),
        onBranch: (step, branch) => show(step, branch, true),
      });
      function show(step, branch, animate) {
        chart.update({ step, branch }, { animate });
        const item = path.steps[step];
        const alternative = item.branches?.[branch];
        detail.textContent = alternative ? `${alternative.label}: ${alternative.detail}` : `${item.label}: ${item.detail}`;
      }
      const play = node('button', 'flow-static-play', 'Play workflow');
      play.type = 'button';
      play.addEventListener('click', () => {
        if (timer) {
          clearInterval(timer);
          timer = undefined;
          play.textContent = 'Play workflow';
          return;
        }
        let step = 0;
        show(step, -1, false);
        play.textContent = 'Pause workflow';
        timer = setInterval(() => {
          step += 1;
          if (step >= path.steps.length) {
            clearInterval(timer);
            timer = undefined;
            play.textContent = 'Play workflow';
            return;
          }
          show(step, -1, true);
        }, 2200);
      });
      holder.append(play, chart.element, detail);
      article.querySelector('ol').before(holder);
      show(0, -1, false);
    });
  }

  window.PortfolioFlowchart = { create, canAnimate };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', enhanceStaticPaths);
  else enhanceStaticPaths();
})();
