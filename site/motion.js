// Scroll and pointer effects for the homepage: reveals, split headings, the hero network and parallax,
// the pinned app showcase, the drawn timeline, magnetic buttons, the pointer ring and the theme switch.
// Everything here is an enhancement: the page is complete without it, and html[data-motion="paused"]
// (the motion toggle or prefers-reduced-motion) turns the moving parts off.
(() => {
  const root = document.documentElement;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const paused = () => root.dataset.motion === 'paused';
  const introDelay = root.classList.contains('has-intro') ? 1750 : 0;
  const scrollHandlers = [];
  const motionHandlers = [];
  const onScroll = handler => scrollHandlers.push(handler);
  const onMotionChange = handler => motionHandlers.push(handler);

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  // --- Headings: wrap each word so it can rise out of a mask -------------------------------------
  function splitHeadings() {
    for (const heading of $$('[data-split]')) {
      const parts = document.createDocumentFragment();
      let index = 0;
      const wrap = child => {
        const word = element('span', 'w');
        child.style.setProperty('--i', index++);
        word.append(child);
        parts.append(word);
      };
      for (const node of [...heading.childNodes]) {
        if (node.nodeType === Node.TEXT_NODE) {
          for (const piece of node.textContent.split(/(\s+)/)) {
            if (!piece) continue;
            if (/^\s+$/.test(piece)) parts.append(document.createTextNode(' '));
            else wrap(element('span', '', piece));
          }
        } else if (node.nodeType === Node.ELEMENT_NODE && node.tagName !== 'BR') {
          wrap(node);
        } else {
          parts.append(node);
        }
      }
      heading.replaceChildren(parts);
      heading.classList.add('split');
    }
  }

  // --- Reveal on scroll ----------------------------------------------------------------------------
  function setupReveal() {
    if (!('IntersectionObserver' in window)) return;
    // Project cards come from app.js; each one fades in with a small delay for its column.
    for (const grid of $$('.project-grid')) {
      [...grid.querySelectorAll('.card')].forEach((card, index) => {
        card.setAttribute('data-reveal', '');
        card.style.setProperty('--delay', `${(index % 3) * 90}ms`);
      });
    }
    for (const group of $$('[data-reveal="stagger"]')) {
      [...group.children].forEach((child, index) => child.style.setProperty('--i', index % 6));
    }
    const targets = $$('[data-reveal], .split');
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-in');
        observer.unobserve(entry.target);
      }
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.08 });
    // Anything already on screen shows at once, so nothing flashes out and back in.
    for (const target of targets) {
      const box = target.getBoundingClientRect();
      if (box.bottom > 0 && box.top < window.innerHeight && box.width) target.classList.add('is-in');
      else observer.observe(target);
    }
    root.classList.add('motion-ready');
  }

  // --- Theme switch ------------------------------------------------------------------------------
  function setupTheme() {
    const toggle = $('#theme-toggle');
    if (!toggle) return;
    const meta = $('meta[name="theme-color"]');
    function sync() {
      const light = root.dataset.theme === 'light';
      toggle.setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme');
      toggle.dataset.tip = light ? 'Dark theme' : 'Light theme';
      meta?.setAttribute('content', light ? '#f7f7f4' : '#050507');
    }
    function apply(next) {
      root.dataset.theme = next;
      try { localStorage.setItem('portfolio-theme', next); } catch { /* storage disabled */ }
      sync();
      window.dispatchEvent(new Event('portfolio-themechange'));
    }
    toggle.addEventListener('click', () => {
      const next = root.dataset.theme === 'light' ? 'dark' : 'light';
      if (!document.startViewTransition || paused()) {
        apply(next);
        return;
      }
      const box = toggle.getBoundingClientRect();
      const x = box.left + box.width / 2;
      const y = box.top + box.height / 2;
      const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
      const transition = document.startViewTransition(() => apply(next));
      transition.ready.then(() => {
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 750, easing: 'cubic-bezier(.76, 0, .24, 1)', pseudoElement: '::view-transition-new(root)' },
        );
      }).catch(() => {});
    });
    toggle.hidden = false;
    sync();
  }

  // --- Mobile menu ---------------------------------------------------------------------------------
  function setupMenu() {
    const toggle = $('#menu-toggle');
    const menu = $('#mobile-menu');
    if (!toggle || !menu) return;
    $$('a', menu).forEach((link, index) => link.style.setProperty('--i', index));
    const outside = [$('main'), $('footer')].filter(Boolean);
    function set(open, { restoreFocus = false } = {}) {
      toggle.setAttribute('aria-expanded', String(open));
      menu.hidden = !open;
      document.body.classList.toggle('menu-open', open);
      outside.forEach(node => { node.inert = open; });
      if (open) $('a', menu)?.focus({ preventScroll: true });
      else if (restoreFocus) toggle.focus({ preventScroll: true });
    }
    toggle.addEventListener('click', () => set(toggle.getAttribute('aria-expanded') !== 'true'));
    menu.addEventListener('click', event => { if (event.target.closest('a')) set(false); });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !menu.hidden) set(false, { restoreFocus: true });
    });
    window.matchMedia('(min-width: 921px)').addEventListener?.('change', event => { if (event.matches) set(false); });
    toggle.hidden = false;
  }

  // --- Header: hides while scrolling down, a pill slides under the current link ----------------------
  function setupHeader() {
    const header = $('#site-header');
    const nav = $('.site-nav');
    const bar = $('.scroll-progress');
    if (!header) return;
    let lastY = window.scrollY;
    onScroll(y => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar?.style.setProperty('--scroll', max > 0 ? (y / max).toFixed(4) : '0');
      header.dataset.scrolled = String(y > 8);
      // Landing on a #section link scrolls the page by itself: keep the navigation in view for that.
      if (root.classList.contains('hash-landing')) {
        lastY = y;
        return;
      }
      if (Math.abs(y - lastY) < 6) return;
      const hide = y > lastY && y > 640 && !document.body.classList.contains('menu-open') && !header.contains(document.activeElement);
      header.dataset.hidden = String(hide);
      lastY = y;
    });
    header.addEventListener('focusin', () => { header.dataset.hidden = 'false'; });
    if (!nav) return;
    const pill = element('span', 'nav-indicator');
    pill.setAttribute('aria-hidden', 'true');
    nav.prepend(pill);
    const move = link => {
      if (!link) {
        pill.style.opacity = '0';
        return;
      }
      pill.style.width = `${link.offsetWidth}px`;
      pill.style.translate = `${link.offsetLeft}px 0`;
      pill.style.opacity = '1';
    };
    const current = () => $('a[aria-current="true"]', nav);
    nav.addEventListener('pointerover', event => { const link = event.target.closest('a'); if (link) move(link); });
    nav.addEventListener('pointerleave', () => move(current()));
    new MutationObserver(() => move(current())).observe(nav, { subtree: true, attributeFilter: ['aria-current'] });
    window.addEventListener('resize', () => move(current()));
    document.fonts?.ready.then(() => move(current()));
  }

  // --- Pointer effects: card spotlight, magnetic buttons, the ring that follows the pointer ----------
  function setupPointer() {
    if (!finePointer.matches) return;
    document.addEventListener('pointermove', event => {
      const card = event.target.closest?.('.card, [data-spotlight]');
      if (!card) return;
      const box = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${(event.clientX - box.left).toFixed(0)}px`);
      card.style.setProperty('--my', `${(event.clientY - box.top).toFixed(0)}px`);
    }, { passive: true });

    for (const target of $$('[data-magnetic]')) {
      const strength = parseFloat(target.dataset.magnetic) || 0.22;
      target.addEventListener('pointermove', event => {
        if (paused()) return;
        const box = target.getBoundingClientRect();
        const x = (event.clientX - box.left - box.width / 2) * strength;
        const y = (event.clientY - box.top - box.height / 2) * strength;
        target.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
      });
      target.addEventListener('pointerleave', () => { target.style.translate = ''; });
    }

    const ring = element('div', 'cursor-ring');
    ring.setAttribute('aria-hidden', 'true');
    document.body.append(ring);
    let x = -100;
    let y = -100;
    let ringX = x;
    let ringY = y;
    let frame = 0;
    const follow = () => {
      const ease = paused() ? 1 : 0.55;
      ringX += (x - ringX) * ease;
      ringY += (y - ringY) * ease;
      ring.style.transform = `translate3d(${ringX.toFixed(1)}px, ${ringY.toFixed(1)}px, 0)`;
      frame = Math.abs(x - ringX) + Math.abs(y - ringY) > 0.2 ? requestAnimationFrame(follow) : 0;
    };
    document.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse') return;
      x = event.clientX;
      y = event.clientY;
      if (!ring.classList.contains('is-visible')) {
        ringX = x;
        ringY = y;
        ring.classList.add('is-visible');
      }
      if (!frame) frame = requestAnimationFrame(follow);
      const control = event.target.closest?.('a, button, input, select, textarea, label, [role="tab"]');
      const view = event.target.closest?.('.card, .showcase-item a');
      const isView = Boolean(view) && (!control || control.matches('.card-trigger, .showcase-item a'));
      ring.classList.toggle('is-view', isView);
      ring.classList.toggle('is-link', Boolean(control) && !isView);
      if (isView) ring.dataset.label = view.matches('.showcase-item a') ? 'Open' : 'View';
    }, { passive: true });
    document.addEventListener('pointerdown', () => ring.classList.add('is-down'));
    document.addEventListener('pointerup', () => ring.classList.remove('is-down'));
    document.documentElement.addEventListener('pointerleave', () => ring.classList.remove('is-visible'));
  }

  // --- Hero: pointer parallax, scroll drift and the particle network --------------------------------
  function setupHero() {
    const hero = $('.hero');
    if (!hero) return;
    const backdrop = $('.hero-bg', hero);
    const layout = $('.hero-layout', hero);
    const layers = $$('[data-depth]', hero);
    if (finePointer.matches) {
      hero.addEventListener('pointermove', event => {
        if (paused()) return;
        const box = hero.getBoundingClientRect();
        const nx = (event.clientX - box.left) / box.width - 0.5;
        const ny = (event.clientY - box.top) / box.height - 0.5;
        backdrop.style.setProperty('--hx', `${(event.clientX - box.left).toFixed(0)}px`);
        backdrop.style.setProperty('--hy', `${(event.clientY - box.top).toFixed(0)}px`);
        for (const layer of layers) {
          const depth = Number(layer.dataset.depth) || 0;
          layer.style.setProperty('--px', `${(-nx * depth).toFixed(1)}px`);
          layer.style.setProperty('--py', `${(-ny * depth).toFixed(1)}px`);
        }
      });
      hero.addEventListener('pointerleave', () => {
        for (const layer of layers) {
          layer.style.removeProperty('--px');
          layer.style.removeProperty('--py');
        }
      });
    }
    // The hero content drifts up and fades as the page scrolls away from it.
    onScroll(y => {
      if (!layout) return;
      if (paused() || y > window.innerHeight * 1.2) {
        if (paused()) { layout.style.transform = ''; layout.style.opacity = ''; }
        return;
      }
      layout.style.transform = y > 0 ? `translate3d(0, ${(y * 0.16).toFixed(1)}px, 0)` : '';
      layout.style.opacity = y > 0 ? String(clamp(1 - y / (window.innerHeight * 1.05), 0, 1).toFixed(3)) : '';
    });
    setupNetwork(hero);
  }

  function setupNetwork(hero) {
    const canvas = $('#hero-network');
    const context = canvas?.getContext?.('2d');
    if (!context) return;
    const LINK = 136;
    const REACH = 180;
    let width = 0;
    let height = 0;
    let points = [];
    let rgb = '220 225 255';
    let frame = 0;
    let visible = true;
    const pointer = { x: -9999, y: -9999 };

    const readColour = () => { rgb = getComputedStyle(root).getPropertyValue('--particle').trim() || rgb; };
    function resize() {
      const box = hero.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = box.width;
      height = box.height;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = Math.round(clamp((width * height) / 15000, 26, 96));
      points = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.32,
        vy: (Math.random() - 0.5) * 0.32,
        r: Math.random() * 1.3 + 0.5,
      }));
      draw(false);
    }
    function draw(move = true) {
      context.clearRect(0, 0, width, height);
      for (const point of points) {
        if (!move) continue;
        point.x += point.vx;
        point.y += point.vy;
        if (point.x < -20) point.x = width + 20; else if (point.x > width + 20) point.x = -20;
        if (point.y < -20) point.y = height + 20; else if (point.y > height + 20) point.y = -20;
        const dx = pointer.x - point.x;
        const dy = pointer.y - point.y;
        if (dx * dx + dy * dy < REACH * REACH) {
          point.x += dx * 0.004;
          point.y += dy * 0.004;
        }
      }
      context.lineWidth = 1;
      for (let i = 0; i < points.length; i++) {
        const a = points[i];
        for (let j = i + 1; j < points.length; j++) {
          const b = points[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distance = dx * dx + dy * dy;
          if (distance > LINK * LINK) continue;
          context.strokeStyle = `rgb(${rgb} / ${((1 - Math.sqrt(distance) / LINK) * 0.2).toFixed(3)})`;
          context.beginPath();
          context.moveTo(a.x, a.y);
          context.lineTo(b.x, b.y);
          context.stroke();
        }
        const px = a.x - pointer.x;
        const py = a.y - pointer.y;
        const reach = px * px + py * py;
        if (reach < REACH * REACH) {
          context.strokeStyle = `rgb(${rgb} / ${((1 - Math.sqrt(reach) / REACH) * 0.45).toFixed(3)})`;
          context.beginPath();
          context.moveTo(a.x, a.y);
          context.lineTo(pointer.x, pointer.y);
          context.stroke();
        }
      }
      context.fillStyle = `rgb(${rgb} / .6)`;
      for (const point of points) {
        context.beginPath();
        context.arc(point.x, point.y, point.r, 0, Math.PI * 2);
        context.fill();
      }
    }
    const loop = () => {
      draw(true);
      frame = requestAnimationFrame(loop);
    };
    const start = () => {
      if (!frame && visible && !paused() && !document.hidden) frame = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    readColour();
    resize();
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 150);
    });
    window.addEventListener('portfolio-themechange', () => { readColour(); draw(false); });
    if (finePointer.matches) {
      hero.addEventListener('pointermove', event => {
        const box = hero.getBoundingClientRect();
        pointer.x = event.clientX - box.left;
        pointer.y = event.clientY - box.top;
      });
      hero.addEventListener('pointerleave', () => { pointer.x = -9999; pointer.y = -9999; });
    }
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start(); else stop();
    }).observe(hero);
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else start(); });
    onMotionChange(() => { if (paused()) { stop(); draw(false); } else start(); });
    setTimeout(start, introDelay);
  }

  // --- Numbers count up once the hero has arrived ----------------------------------------------------
  function setupCounters() {
    if (paused()) return;
    for (const item of $$('[data-count]')) {
      const match = item.textContent.trim().match(/^(\d+)(.*)$/);
      if (!match) continue;
      const target = Number(match[1]);
      const suffix = match[2];
      item.textContent = `0${suffix}`;
      setTimeout(() => {
        const begin = performance.now();
        const tick = now => {
          const t = clamp((now - begin) / 1500, 0, 1);
          item.textContent = `${Math.round(target * (1 - (1 - t) ** 4))}${suffix}`;
          if (t < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }, introDelay + 700);
    }
  }

  // --- Marquees speed up and lean with scroll velocity ----------------------------------------------
  function setupVelocity() {
    const band = $('.kinetic');
    const tracks = $$('.kinetic-track, .ticker-track');
    if (!tracks.length) return;
    let lastY = window.scrollY;
    let velocity = 0;
    let frame = 0;
    const animations = () => tracks.flatMap(track => track.getAnimations?.() || []);
    const step = () => {
      velocity *= 0.9;
      const settled = Math.abs(velocity) < 0.02;
      if (settled) velocity = 0;
      band?.style.setProperty('--skew', `${clamp(-velocity * 1.4, -9, 9).toFixed(2)}deg`);
      for (const animation of animations()) animation.playbackRate = 1 + Math.abs(velocity) * 1.1;
      frame = settled ? 0 : requestAnimationFrame(step);
    };
    onScroll(y => {
      const delta = y - lastY;
      lastY = y;
      if (paused()) return;
      velocity = clamp(velocity + delta * 0.035, -7, 7);
      if (!frame) frame = requestAnimationFrame(step);
    });
  }

  // --- Mobile app showcase: phones scroll sideways while the page scrolls down ---------------------
  function setupShowcase() {
    const section = $('#app-showcase');
    const track = $('#showcase-track');
    const projects = window.PORTFOLIO_PROJECTS || [];
    const galleries = window.PORTFOLIO_GALLERIES || {};
    const stories = window.PORTFOLIO_STORIES || {};
    const routes = window.PORTFOLIO_PERMALINKS || {};
    if (!section || !track) return;
    const shots = [];
    for (const project of projects.filter(entry => entry.category === 'Mobile')) {
      for (const slide of galleries[project.id] || []) {
        if (slide.kind === 'portrait' && slide.src && !/icon/i.test(slide.src)) shots.push({ project, slide });
      }
    }
    if (shots.length < 3) return;
    for (const { project, slide } of shots) {
      const item = element('li', 'showcase-item');
      if (stories[project.id]?.color) item.style.setProperty('--project-color', stories[project.id].color);
      const link = element('a');
      link.href = routes[project.id] ? `projects/${routes[project.id]}/` : '#mobile';
      link.setAttribute('aria-label', `${project.title}, ${slide.label}: open the case study`);
      const phone = element('div', 'showcase-phone');
      const image = element('img');
      image.alt = '';
      image.loading = 'lazy';
      image.decoding = 'async';
      image.src = slide.src;
      phone.append(image);
      const meta = element('div', 'showcase-meta');
      meta.append(element('strong', '', project.title), element('span', '', `${slide.label} · ${project.status}`));
      link.append(phone, meta);
      item.append(link);
      track.append(item);
    }
    const items = [...track.children];
    const viewport = $('.showcase-viewport', section);
    const bar = $('.showcase-bar span', section);
    const current = $('#showcase-current');
    const hint = $('.showcase-hint', section);
    $('#showcase-total').textContent = String(items.length).padStart(2, '0');
    section.hidden = false;

    const wide = window.matchMedia('(min-width: 921px) and (hover: hover) and (pointer: fine)');
    let distance = 0;
    const show = progress => {
      bar?.style.setProperty('--progress', progress.toFixed(4));
      current.textContent = String(Math.round(progress * (items.length - 1)) + 1).padStart(2, '0');
    };
    function layout() {
      const pinned = wide.matches && !paused();
      section.dataset.mode = pinned ? 'pinned' : 'carousel';
      if (hint) hint.textContent = pinned ? 'Scroll to browse' : 'Swipe to browse';
      track.style.transform = '';
      items.forEach(item => { item.style.removeProperty('--ry'); item.style.removeProperty('--s'); });
      if (!pinned) {
        section.style.removeProperty('--showcase-height');
        return;
      }
      const styles = getComputedStyle(viewport);
      const inner = viewport.clientWidth - parseFloat(styles.paddingLeft) - parseFloat(styles.paddingRight);
      distance = Math.max(0, track.scrollWidth - inner);
      section.style.setProperty('--showcase-height', `${Math.round(window.innerHeight + distance)}px`);
      update();
    }
    function update() {
      if (section.dataset.mode !== 'pinned') return;
      const box = section.getBoundingClientRect();
      if (box.bottom < -50 || box.top > window.innerHeight + 50) return;
      const progress = distance ? clamp(-box.top / distance, 0, 1) : 0;
      track.style.transform = `translate3d(${(-progress * distance).toFixed(1)}px, 0, 0)`;
      const middle = window.innerWidth / 2;
      for (const item of items) {
        const rect = item.getBoundingClientRect();
        const offset = clamp((rect.left + rect.width / 2 - middle) / middle, -1.3, 1.3);
        item.style.setProperty('--ry', `${(-offset * 16).toFixed(2)}deg`);
        item.style.setProperty('--s', (1 - Math.abs(offset) * 0.08).toFixed(3));
      }
      show(progress);
    }
    viewport.addEventListener('scroll', () => {
      if (section.dataset.mode === 'pinned') return;
      const max = viewport.scrollWidth - viewport.clientWidth;
      show(max > 0 ? viewport.scrollLeft / max : 0);
    }, { passive: true });
    onScroll(update);
    onMotionChange(layout);
    wide.addEventListener?.('change', layout);
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(layout, 120);
    });
    layout();
  }

  // --- Experience: the line draws down the timeline and each role lights up --------------------------
  function setupTimeline() {
    const wrap = $('.timeline-wrap');
    const fill = $('#timeline-fill');
    if (!wrap || !fill) return;
    const items = $$('.timeline li', wrap);
    onScroll(() => {
      const box = wrap.getBoundingClientRect();
      const line = window.innerHeight * 0.62;
      if (box.top > window.innerHeight || box.bottom < 0) {
        if (box.bottom < 0) fill.style.setProperty('--progress', '1');
        return;
      }
      fill.style.setProperty('--progress', clamp((line - box.top) / box.height, 0, 1).toFixed(4));
      for (const item of items) item.classList.toggle('is-lit', item.getBoundingClientRect().top + 24 < line);
    });
  }

  // --- Services: the one in the middle of the screen is in focus -------------------------------------
  function setupServices() {
    const services = $$('.service');
    if (!services.length || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) entry.target.classList.toggle('is-active', entry.isIntersecting);
    }, { rootMargin: '-38% 0px -38% 0px' });
    services.forEach(service => observer.observe(service));
  }

  // --- About: the lead paragraph lights up word by word as it scrolls past ----------------------------
  function setupWords() {
    const lead = $('[data-words]');
    if (!lead) return;
    const words = lead.textContent.split(/(\s+)/).filter(Boolean).map(piece =>
      /^\s+$/.test(piece) ? document.createTextNode(piece) : element('span', 'rw', piece));
    lead.replaceChildren(...words);
    const spans = $$('.rw', lead);
    onScroll(() => {
      const box = lead.getBoundingClientRect();
      const viewport = window.innerHeight;
      if (box.top > viewport || box.bottom < -viewport) return;
      const progress = clamp((viewport * 0.88 - box.top) / (viewport * 0.5 + box.height * 0.4), 0, 1);
      const lit = progress * spans.length;
      spans.forEach((span, index) => span.style.setProperty('--o', (0.14 + 0.86 * clamp(lit - index, 0, 1)).toFixed(3)));
    });
  }

  // --- Small things: copy the email address, Pakistan time in the footer, motion toggle tooltip -------
  function setupDetails() {
    const status = element('div', 'toast');
    status.setAttribute('role', 'status');
    status.hidden = true;
    document.body.append(status);
    let timer;
    const say = message => {
      status.textContent = message;
      status.hidden = false;
      status.style.animation = 'none';
      void status.offsetWidth;
      status.style.animation = '';
      clearTimeout(timer);
      timer = setTimeout(() => { status.hidden = true; }, 2600);
    };
    const copy = $('.copy-email');
    if (copy && navigator.clipboard?.writeText) {
      copy.hidden = false;
      copy.addEventListener('click', () => {
        navigator.clipboard.writeText(copy.dataset.copy)
          .then(() => say('Email address copied'))
          .catch(() => say(`Copy didn’t work. The address is ${copy.dataset.copy}`));
      });
    }

    const clock = $('#local-time');
    if (clock && window.Intl?.DateTimeFormat) {
      try {
        const format = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Karachi', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
        const tick = () => { clock.textContent = `${format.format(new Date())} PKT · Pakistan`; };
        tick();
        setInterval(tick, 30000);
      } catch { /* time zone data unavailable: keep the plain label */ }
    }

    const motion = $('#motion-toggle');
    const label = $('#motion-label');
    if (motion && label) {
      const tip = () => { motion.dataset.tip = label.textContent; };
      new MutationObserver(tip).observe(label, { childList: true, characterData: true, subtree: true });
      tip();
    }
  }

  // --- Links to a #section, such as the CV's /#mobile ------------------------------------------------
  // The browser scrolls to the section before the model lab and the demos have loaded; when they grow,
  // the section slides down out of view. Keep it in place until the page settles or the visitor takes
  // over, then give smooth scrolling back. Reloads and back/forward keep the browser's own position.
  function holdHashTarget() {
    const release = () => root.classList.remove('hash-landing');
    let id = '';
    try { id = decodeURIComponent(location.hash.slice(1)); } catch (error) { /* malformed hash */ }
    const target = id && document.getElementById(id);
    const navigation = performance.getEntriesByType?.('navigation')[0];
    if (!target || (navigation && navigation.type !== 'navigate') || /[?&]project=/.test(location.search)) {
      release();
      return;
    }
    const inputs = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
    let done = false;
    const align = () => {
      if (done) return;
      const padding = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
      const top = Math.round(target.getBoundingClientRect().top + window.scrollY - padding);
      if (Math.abs(window.scrollY - top) > 2) window.scrollTo(0, top);
    };
    const observer = new ResizeObserver(align);
    const stop = () => {
      if (done) return;
      done = true;
      observer.disconnect();
      inputs.forEach(type => window.removeEventListener(type, stop, true));
      release();
    };
    inputs.forEach(type => window.addEventListener(type, stop, { capture: true, passive: true }));
    observer.observe(document.body);
    align();
    const settle = () => {
      align();
      setTimeout(stop, 2500);
    };
    if (document.readyState === 'complete') settle();
    else window.addEventListener('load', settle, { once: true });
  }

  // --- Wiring ----------------------------------------------------------------------------------------
  function setupScrollLoop() {
    let queued = false;
    const run = () => {
      queued = false;
      const y = window.scrollY;
      for (const handler of scrollHandlers) handler(y);
    };
    const queue = () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(run);
      }
    };
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    run();
  }

  if (!paused()) splitHeadings();
  setupTheme();
  setupMenu();
  setupHeader();
  setupPointer();
  setupHero();
  setupCounters();
  setupVelocity();
  setupShowcase();
  setupTimeline();
  setupServices();
  setupWords();
  setupDetails();
  if (!paused()) setupReveal();
  setupScrollLoop();
  holdHashTarget();
  // The intro slides away by itself after 2.45s; take it out of the page once it has gone.
  if (introDelay) setTimeout(() => $('.intro')?.remove(), 3000);
  new MutationObserver(() => motionHandlers.forEach(handler => handler())).observe(root, { attributeFilter: ['data-motion'] });
})();
