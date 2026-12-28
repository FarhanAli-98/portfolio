// Live, in-browser demos for the portfolio projects. Each demo loads the real model artifact from
// assets/models and runs it with demos/models.js; nothing is sent to a server.
(() => {
  const models = window.PortfolioModels;
  const repository = 'https://github.com/FarhanAli-98/medic/blob/main/projects';
  const cache = new Map();

  function load(url, kind = 'json') {
    if (!cache.has(url)) {
      cache.set(url, fetch(url).then(response => {
        if (!response.ok) throw new Error(`Could not load ${url.split('/').pop()} (HTTP ${response.status}).`);
        return kind === 'json' ? response.json() : response.arrayBuffer();
      }).catch(error => { cache.delete(url); throw error; }));
    }
    return cache.get(url);
  }

  // Small element helper: h('div', { class: 'x', onclick() {} }, child, 'text')
  function h(tag, attributes = {}, ...children) {
    const element = document.createElement(tag);
    for (const [name, value] of Object.entries(attributes)) {
      if (value === undefined || value === null || value === false) continue;
      if (name === 'class') element.className = value;
      else if (name === 'text') element.textContent = value;
      else if (name.startsWith('on')) element.addEventListener(name.slice(2), value);
      else if (value === true) element.setAttribute(name, '');
      else element.setAttribute(name, value);
    }
    element.append(...children.flat().filter(child => child !== null && child !== undefined && child !== false));
    return element;
  }

  const format = (value, digits = 0) => Number(value).toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
  const percent = value => `${(value * 100).toFixed(1)}%`;
  const sourceLink = (label, path) => h('a', { class: 'text-link', href: `${repository}/${path}`, target: '_blank', rel: 'noopener noreferrer' }, label);
  let uid = 0;
  const nextId = prefix => `${prefix}-${++uid}`;

  function status(text, kind = 'info') {
    return h('p', { class: `demo-status demo-status--${kind}`, role: kind === 'error' ? 'alert' : 'status' }, text);
  }

  function metrics(entries) {
    return h('dl', { class: 'demo-metrics' }, entries.map(([label, value, note]) =>
      h('div', {}, h('dt', { text: label }), h('dd', { text: value }), note ? h('dd', { class: 'demo-metric-note', text: note }) : null)));
  }

  // --- Forecasts (crop and energy) ----------------------------------------------------------------
  const forecastConfig = {
    crop: {
      model: 'assets/models/crop.json', unit: 'kg/ha', digits: 0, source: 'applied-ml/ml_suite/forecast.py',
      artifact: 'applied-ml/models/crop.json',
      caseLabel: example => `${example.label} ${example.time}`,
      target: example => `${example.label}, ${example.time}`,
      columns: (example, values, result) => {
        const year = Number(example.time);
        return [[`${year - 3}`, values[2]], [`${year - 2}`, values[1]], [`${year - 1}`, values[0]], [`${year} forecast`, result?.prediction, true]];
      },
      mean: values => [values[3], 'Five-year mean'],
      intro: 'Pick a country-year from the 2019–2024 holdout or type your own yields. The forecast updates as you edit.',
    },
    energy: {
      model: 'assets/models/energy.json', unit: 'Wh', digits: 0, source: 'applied-ml/ml_suite/forecast.py',
      artifact: 'applied-ml/models/energy.json',
      caseLabel: example => example.time.replace('T', ' ').slice(0, 16),
      target: example => `the hour after ${example.time.replace('T', ' ').slice(0, 16)}`,
      columns: (example, values, result) => [['Last week', values[4]], ['Yesterday', values[3]], ['3 h ago', values[2]],
        ['2 h ago', values[1]], ['Last hour', values[0]], ['Next hour', result?.prediction, true]],
      mean: values => [values[5], 'Prior 6-hour mean'],
      intro: 'Pick one of the last 48 holdout hours or change the readings. Hour and weekday shape the daily pattern.',
    },
  };
  const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  function mountForecast(kind) {
    return (container, { base }) => {
      const config = forecastConfig[kind];
      const root = h('div', { class: 'demo demo-forecast' }, status('Loading the model…'));
      container.replaceChildren(root);
      let alive = true;
      load(base + config.model).then(model => {
        if (!alive) return;
        const cases = [...model.examples].sort((a, b) => config.caseLabel(a).localeCompare(config.caseLabel(b)));
        let current = cases.find(item => item.label === 'Pakistan' && item.time === 2024) || cases[cases.length - 1];
        const select = h('select', { id: nextId('case') }, cases.map((item, index) =>
          h('option', { value: String(index), text: config.caseLabel(item) })));
        select.value = String(cases.indexOf(current));
        const inputs = model.features.map((label, index) => {
          const id = nextId('field');
          let control;
          if (kind === 'energy' && index === 8) {
            control = h('select', { id }, Array.from({ length: 24 }, (_, hour) => h('option', { value: String(hour), text: `${String(hour).padStart(2, '0')}:00` })));
          } else if (kind === 'energy' && index === 9) {
            control = h('select', { id }, weekdays.map((day, value) => h('option', { value: String(value), text: day })));
          } else {
            control = h('input', { id, type: 'number', step: 'any', inputmode: 'decimal', required: true });
          }
          const shortLabel = kind === 'energy' && index === 8 ? 'Hour of day' : kind === 'energy' && index === 9 ? 'Day of week' : label;
          return { control, field: h('div', { class: 'demo-field' }, h('label', { for: id, text: shortLabel }), control) };
        });
        const error = h('p', { class: 'demo-error', role: 'alert', hidden: true });
        const reset = h('button', { type: 'button', class: 'button button-quiet button-small', text: 'Reset to recorded values' });
        const runButton = h('button', { type: 'submit', class: 'button button-primary button-small', text: 'Run forecast' });
        const form = h('form', { class: 'demo-inputs', novalidate: true },
          h('div', { class: 'demo-field demo-field--wide' }, h('label', { for: select.id, text: kind === 'crop' ? 'Historical case (holdout)' : 'Recorded hour (holdout)' }), select),
          h('div', { class: 'demo-fields' }, inputs.map(item => item.field)),
          h('div', { class: 'demo-actions' }, runButton, reset),
          error);

        const kicker = h('p', { class: 'demo-kicker' });
        const value = h('strong', { class: 'demo-value' });
        const range = h('p', { class: 'demo-range' });
        const comparison = h('p', { class: 'demo-compare' });
        const chart = h('div', { class: 'demo-chart', role: 'img' });
        const output = h('div', { class: 'demo-output', 'aria-live': 'polite' },
          h('div', { class: 'demo-result' }, kicker, value, range), comparison, chart,
          metrics([
            ['Holdout MAE', `${format(model.metrics.mae)} ${config.unit}`, `${model.split.test.rows} later ${kind === 'crop' ? 'country-years' : 'hours'}`],
            ['Repeat-last baseline', `${format(model.metrics.persistence_mae)} ${config.unit}`, 'same holdout'],
            ['Range coverage', `${Math.round(model.metrics.interval_coverage * 100)}%`, 'of holdout outcomes'],
          ]));
        root.replaceChildren(
          h('p', { class: 'demo-intro', text: config.intro }),
          h('div', { class: 'demo-layout' }, form, output),
          h('p', { class: 'demo-note' }, 'Runs ', sourceLink(config.artifact.split('/').pop(), config.artifact),
            ' in your browser with the same arithmetic as ', sourceLink('forecast.py', config.source), '. Nothing leaves this page.'));

        const values = () => inputs.map(item => item.control.value);
        function fill(example) {
          current = example;
          example.inputs.forEach((number, index) => {
            const control = inputs[index].control;
            control.value = control.tagName === 'SELECT' ? String(Math.round(number)) : String(Math.round(number * 100) / 100);
          });
          update();
        }
        function unchanged() {
          return current.inputs.every((number, index) => Math.abs(Number(inputs[index].control.value) - Math.round(number * 100) / 100) < 1e-6);
        }
        function update() {
          let result = null;
          try {
            result = models.forecast(model, values());
            error.hidden = true;
            inputs.forEach(item => item.control.removeAttribute('aria-invalid'));
          } catch (problem) {
            error.textContent = problem.message;
            error.hidden = false;
          }
          const same = unchanged();
          kicker.textContent = `Forecast for ${config.target(current)}${same ? '' : ' (edited inputs)'}`;
          value.replaceChildren(result ? format(result.prediction, config.digits) : '—', h('small', { text: ` ${config.unit}` }));
          range.textContent = result ? `Expected range ${format(result.lower)}–${format(result.upper)} ${config.unit}` : 'Fix the highlighted input to see a forecast.';
          if (result && same) {
            const miss = result.prediction - current.observed;
            comparison.replaceChildren('Recorded: ', h('strong', { text: `${format(current.observed)} ${config.unit}` }),
              ` · forecast ${miss >= 0 ? 'above' : 'below'} by ${format(Math.abs(miss))} ${config.unit}`);
            comparison.dataset.inside = String(current.observed >= result.lower && current.observed <= result.upper);
          } else {
            comparison.textContent = same ? '' : 'Edited inputs have no recorded outcome to compare.';
            delete comparison.dataset.inside;
          }
          drawChart(result, same);
        }
        function drawChart(result, same) {
          const numbers = values().map(Number);
          const columns = config.columns(current, numbers, result);
          const [mean, meanLabel] = config.mean(numbers);
          const candidates = [...columns.map(([, amount]) => amount), result?.upper, same ? current.observed : null, mean]
            .filter(amount => Number.isFinite(amount));
          const top = Math.max(1, ...candidates) * 1.12;
          const scale = amount => `${Math.max(0, Math.min(100, (amount / top) * 100))}%`;
          chart.setAttribute('aria-label', `${columns.map(([label, amount]) => `${label} ${Number.isFinite(amount) ? format(amount) : 'unavailable'}`).join(', ')} ${config.unit}`);
          const plot = chart.querySelector('.demo-plot') || h('div', { class: 'demo-plot' });
          if (!plot.isConnected) chart.replaceChildren(plot, h('div', { class: 'demo-legend' },
            h('span', { class: 'legend-history', text: 'Recorded' }), h('span', { class: 'legend-forecast', text: 'Forecast and range' }),
            h('span', { class: 'legend-observed', text: 'Actual' }), h('span', { class: 'legend-mean', text: meanLabel })));
          if (plot.children.length !== columns.length + 1) {
            plot.replaceChildren(h('span', { class: 'demo-mean' }), ...columns.map(([, , forecast]) => h('div', { class: `demo-column${forecast ? ' is-forecast' : ''}` },
              h('span', { class: 'demo-bar-value' }), h('span', { class: 'demo-bar' }), forecast ? h('span', { class: 'demo-whisker' }) : null,
              forecast ? h('span', { class: 'demo-observed' }) : null, h('span', { class: 'demo-bar-label' }))));
          }
          const meanLine = plot.firstElementChild;
          meanLine.style.bottom = scale(mean);
          meanLine.hidden = !Number.isFinite(mean);
          columns.forEach(([label, amount, forecast], index) => {
            const column = plot.children[index + 1];
            column.querySelector('.demo-bar').style.height = Number.isFinite(amount) ? scale(amount) : '0%';
            column.querySelector('.demo-bar-value').textContent = Number.isFinite(amount) ? format(amount) : '—';
            column.querySelector('.demo-bar-value').style.bottom = `calc(${Number.isFinite(amount) ? scale(amount) : '0%'} + 4px)`;
            column.querySelector('.demo-bar-label').textContent = label;
            if (forecast) {
              const whisker = column.querySelector('.demo-whisker');
              whisker.hidden = !result;
              if (result) { whisker.style.bottom = scale(result.lower); whisker.style.height = `calc(${scale(result.upper)} - ${scale(result.lower)})`; }
              const observed = column.querySelector('.demo-observed');
              observed.hidden = !(same && result);
              observed.style.bottom = scale(current.observed);
            }
          });
        }
        select.addEventListener('change', () => fill(cases[Number(select.value)]));
        reset.addEventListener('click', () => fill(current));
        // The forecast already follows every edit, so a click on Run shows that the model ran again:
        // the result replays its entrance and the button confirms for a moment.
        let ranTimer = 0;
        function showRun() {
          output.classList.remove('is-ran');
          void output.offsetWidth;
          output.classList.add('is-ran');
          runButton.textContent = error.hidden ? 'Forecast updated ✓' : 'Check the inputs';
          clearTimeout(ranTimer);
          ranTimer = setTimeout(() => { runButton.textContent = 'Run forecast'; output.classList.remove('is-ran'); }, 1400);
        }
        form.addEventListener('submit', event => { event.preventDefault(); update(); showRun(); });
        form.addEventListener('input', event => { if (event.target !== select) update(); });
        fill(current);
      }).catch(problem => { if (alive) root.replaceChildren(status(problem.message, 'error')); });
      return { destroy() { alive = false; } };
    };
  }

  // --- Traffic sign detection --------------------------------------------------------------------------
  const signColors = { Restriction: '#ff9b9b', Warning: '#ffd27a', Mandatory: '#8fb6ff', 'Other sign': '#c8b4ff' };
  let detectorWorker;
  let workerFailed = false;
  let requestId = 0;

  function detectInWorker(base, tensor) {
    if (!detectorWorker && !workerFailed) {
      try {
        detectorWorker = new Worker(`${base}demos/detector-worker.js`);
      } catch {
        workerFailed = true;
      }
    }
    if (!detectorWorker) return Promise.reject(new Error('worker unavailable'));
    const id = ++requestId;
    const absolute = path => new URL(base + path, document.baseURI).href;
    return new Promise((resolve, reject) => {
      const listener = ({ data }) => {
        if (data.id !== id) return;
        detectorWorker.removeEventListener('message', listener);
        if (data.error) reject(new Error(data.error));
        else resolve(data);
      };
      detectorWorker.addEventListener('message', listener);
      detectorWorker.addEventListener('error', () => { workerFailed = true; detectorWorker = undefined; reject(new Error('worker unavailable')); }, { once: true });
      detectorWorker.postMessage({ id, tensor, manifestUrl: absolute('assets/models/traffic-cnn.json'), weightsUrl: absolute('assets/models/traffic-cnn.bin') }, [tensor.buffer]);
    });
  }

  async function detectOnPage(base, tensor) {
    const [manifest, buffer] = await Promise.all([load(base + 'assets/models/traffic-cnn.json'), load(base + 'assets/models/traffic-cnn.bin', 'binary')]);
    await new Promise(resolve => requestAnimationFrame(() => setTimeout(resolve)));
    const started = performance.now();
    const { data, shape } = models.runTrafficCnn(manifest, buffer, tensor);
    return { grid: data, shape, elapsed: performance.now() - started };
  }

  function mountTraffic(container, { base }) {
    const canvas = h('canvas', { class: 'demo-canvas', role: 'img', 'aria-label': 'Road scene for sign detection' });
    const stageStatus = h('p', { class: 'demo-stage-status', role: 'status' });
    const stage = h('div', { class: 'demo-stage' }, canvas, stageStatus);
    const run = h('button', { type: 'button', class: 'button button-primary button-small', text: 'Detect signs' });
    const fileInput = h('input', { type: 'file', accept: 'image/jpeg,image/png,image/webp', class: 'sr-only', id: nextId('upload') });
    const upload = h('label', { class: 'button button-quiet button-small', for: fileInput.id }, 'Upload a photo');
    const sample = h('button', { type: 'button', class: 'button button-quiet button-small', text: 'Sample scene' });
    const threshold = h('input', { type: 'range', min: '0.15', max: '0.65', step: '0.05', value: '0.45', id: nextId('threshold') });
    const thresholdValue = h('output', { for: threshold.id, text: '0.45' });
    const list = h('ol', { class: 'demo-detections', 'aria-live': 'polite' });
    const timing = h('p', { class: 'demo-timing' });
    const root = h('div', { class: 'demo demo-vision' },
      h('p', { class: 'demo-intro', text: 'The detector scans the whole road scene and boxes the signs it finds. Use the GTSDB sample or your own JPG, PNG or WebP.' }),
      h('div', { class: 'demo-layout demo-layout--vision' }, stage,
        h('div', { class: 'demo-side' },
          h('div', { class: 'demo-actions' }, run, upload, fileInput, sample),
          h('div', { class: 'demo-field' }, h('label', { for: threshold.id }, 'Confidence threshold ', thresholdValue), threshold),
          h('h5', { class: 'demo-subhead', text: 'Detections' }), list, timing,
          metrics([['Test precision', '41.4%', '140 held-out scenes'], ['Test recall', '30.1%', 'IoU 0.5'], ['Model size', '443 KB', '8 conv layers']]))),
      h('p', { class: 'demo-note' }, 'Runs the exported weights of ', sourceLink('traffic.onnx', 'applied-ml/models/traffic.onnx'),
        ' in a background worker. Results match ONNX Runtime; photos never leave your device. See ', sourceLink('traffic.py', 'applied-ml/ml_suite/traffic.py'), '.'));
    container.replaceChildren(root);

    let alive = true;
    let image = null;
    let raw = null;
    let busy = false;

    function draw(hits = []) {
      if (!image) return;
      const width = stage.clientWidth || 640;
      const height = Math.round(width * image.height / image.width);
      const ratio = window.devicePixelRatio || 1;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      canvas.style.height = `${height}px`;
      const context = canvas.getContext('2d');
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.drawImage(image, 0, 0, width, height);
      context.font = '600 12px "IBM Plex Mono", ui-monospace, monospace';
      const boxes = hits.map(hit => {
        const [left, top, right, bottom] = hit.box;
        return { hit, x: left * width, y: top * height, w: (right - left) * width, h: (bottom - top) * height, color: signColors[hit.label] };
      });
      for (const box of boxes) {
        context.lineWidth = 2;
        context.strokeStyle = box.color;
        context.shadowColor = box.color;
        context.shadowBlur = 8;
        context.strokeRect(box.x, box.y, box.w, box.h);
        context.shadowBlur = 0;
      }
      // Place each label above, below, left, or right of its box, avoiding labels already drawn.
      const placed = [];
      const overlaps = rect => placed.some(other => rect.x < other.x + other.w && other.x < rect.x + rect.w && rect.y < other.y + other.h && other.y < rect.y + rect.h);
      const clamp = (value, low, high) => Math.min(Math.max(value, low), Math.max(low, high));
      for (const box of [...boxes].sort((a, b) => b.hit.score - a.hit.score)) {
        const text = `${box.hit.label} ${Math.round(box.hit.score * 100)}%`;
        const w = context.measureText(text).width + 10;
        const h = 18;
        const fit = (x, y) => ({ x: clamp(x, 0, width - w), y: clamp(y, 0, height - h), w, h });
        const candidates = [
          fit(box.x, box.y - h - 2), fit(box.x, box.y + box.h + 2),
          fit(box.x - w - 4, box.y), fit(box.x + box.w + 4, box.y),
        ];
        for (let step = 1; step <= 6; step += 1) candidates.push(fit(box.x - w - 4, box.y + step * (h + 2)), fit(box.x - w - 4, box.y - step * (h + 2)));
        const rect = candidates.find(candidate => !overlaps(candidate)) || candidates[0];
        placed.push(rect);
        context.fillStyle = '#060910e6';
        context.fillRect(rect.x, rect.y, rect.w, rect.h);
        context.fillStyle = box.color;
        context.fillText(text, rect.x + 5, rect.y + 13);
      }
    }

    function showHits() {
      if (!raw) return;
      const hits = models.decodeTraffic(raw.grid, raw.shape, Number(threshold.value));
      draw(hits);
      list.replaceChildren(...(hits.length ? hits.map(hit => h('li', {},
        h('span', { class: 'demo-swatch', style: `background:${signColors[hit.label]}` }),
        h('span', { text: hit.label }), h('span', { class: 'demo-score', text: `${Math.round(hit.score * 100)}%` }))) :
        [h('li', { class: 'demo-empty', text: 'No signs above this threshold. Lower it to see weaker detections.' })]));
    }

    async function setImage(source, label) {
      raw = null;
      list.replaceChildren(h('li', { class: 'demo-empty', text: 'Run the detector to see boxes.' }));
      timing.textContent = '';
      image = source;
      canvas.setAttribute('aria-label', label);
      stageStatus.textContent = '';
      draw();
    }

    async function detect() {
      if (!image || busy) return;
      busy = true;
      run.disabled = true;
      stageStatus.textContent = 'Running the detector…';
      try {
        const scratch = document.createElement('canvas');
        scratch.width = models.TRAFFIC.width;
        scratch.height = models.TRAFFIC.height;
        const context = scratch.getContext('2d', { willReadFrequently: true });
        context.imageSmoothingQuality = 'high';
        context.drawImage(image, 0, 0, scratch.width, scratch.height);
        const tensor = models.trafficTensor(context.getImageData(0, 0, scratch.width, scratch.height).data);
        let result;
        try {
          result = await detectInWorker(base, tensor.slice());
        } catch {
          result = await detectOnPage(base, tensor);
        }
        if (!alive) return;
        raw = result;
        timing.textContent = `Inference took ${Math.round(result.elapsed)} ms on this device.`;
        stageStatus.textContent = '';
        showHits();
      } catch (problem) {
        stageStatus.textContent = `The detector could not run: ${problem.message}`;
      } finally {
        busy = false;
        run.disabled = false;
      }
    }

    function loadSample() {
      const picture = new Image();
      picture.decoding = 'async';
      picture.onload = () => { setImage(picture, 'German road scene from the GTSDB benchmark').then(detect); };
      picture.onerror = () => { stageStatus.textContent = 'The sample scene could not be loaded.'; };
      picture.src = `${base}assets/gallery/traffic-input.webp`;
    }

    run.addEventListener('click', detect);
    sample.addEventListener('click', loadSample);
    threshold.addEventListener('input', () => { thresholdValue.textContent = Number(threshold.value).toFixed(2); showHits(); });
    fileInput.addEventListener('change', async () => {
      const file = fileInput.files?.[0];
      fileInput.value = '';
      if (!file) return;
      if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > 15 * 1024 * 1024) {
        stageStatus.textContent = 'Choose a JPG, PNG or WebP image under 15 MB.';
        return;
      }
      try {
        const bitmap = await createImageBitmap(file);
        await setImage(bitmap, `Uploaded photo ${file.name}`);
        detect();
      } catch {
        stageStatus.textContent = 'That image could not be decoded.';
      }
    });
    const observer = new ResizeObserver(() => { if (raw) showHits(); else draw(); });
    observer.observe(stage);
    stageStatus.textContent = 'Loading the sample scene…';
    loadSample();
    return { destroy() { alive = false; observer.disconnect(); } };
  }

  // --- Fashion recommendations ---------------------------------------------------------------------------
  function mountFashion(container, { base }) {
    const root = h('div', { class: 'demo demo-recommend' }, status('Loading the catalog…'));
    container.replaceChildren(root);
    let alive = true;
    load(base + 'assets/models/fashion.json').then(model => {
      if (!alive) return;
      const items = Object.entries(model.items).map(([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name));
      const presets = [['Handbags', /handbag|bag\b/i], ['Jewellery', /necklace|earring|bracelet/i], ['Scarves', /scarf/i], ['Hair accessories', /hair/i]];
      const picked = [];
      const search = h('input', { type: 'search', placeholder: `Search ${items.length} catalog items`, 'aria-label': 'Search the catalog' });
      const catalog = h('ul', { class: 'demo-catalog', role: 'list' });
      const basket = h('ul', { class: 'demo-basket', role: 'list', 'aria-label': 'Your picks' });
      const ranked = h('ol', { class: 'demo-rank' });
      const baseline = h('ol', { class: 'demo-rank demo-rank--baseline' });
      const compareId = nextId('compare');
      const compare = h('input', { type: 'checkbox', id: compareId });
      const baselineBlock = h('div', { class: 'demo-baseline', hidden: true }, h('h5', { class: 'demo-subhead', text: 'Popularity baseline' }), baseline);
      root.replaceChildren(
        h('p', { class: 'demo-intro', text: 'Choose a few products a shopper bought. The model ranks what similar shoppers bought next and explains each suggestion.' }),
        h('div', { class: 'demo-layout demo-layout--recommend' },
          h('div', { class: 'demo-picker' },
            h('div', { class: 'search-field' }, search),
            h('div', { class: 'demo-presets', role: 'group', 'aria-label': 'Example baskets' },
              presets.map(([label, pattern]) => h('button', { type: 'button', class: 'chip', text: label, onclick() { setPicks(items.filter(item => pattern.test(item.name)).slice(0, 2).map(item => item.id)); } })),
              h('button', { type: 'button', class: 'chip chip--quiet', text: 'Clear', onclick() { setPicks([]); } })),
            catalog),
          h('div', { class: 'demo-output', 'aria-live': 'polite' },
            h('h5', { class: 'demo-subhead', text: 'Shopper picks' }), basket,
            h('div', { class: 'demo-rank-head' }, h('h5', { class: 'demo-subhead', text: 'Recommended next' }),
              h('label', { class: 'demo-toggle', for: compareId }, compare, 'Compare with popularity')),
            h('div', { class: 'demo-rank-columns' }, h('div', {}, ranked), baselineBlock),
            metrics([['Recall@12', percent(model.metrics.recall_at_12), `${model.metrics.evaluated_users} later shoppers`],
              ['Popularity baseline', percent(model.metrics.popularity_recall_at_12), 'same holdout'],
              ['Training purchases', format(model.fit_events), `before ${model.cutoff}`]]))),
        h('p', { class: 'demo-note' }, 'Ranks with ', sourceLink('fashion.json', 'applied-ml/models/fashion.json'), ' (UCI Online Retail) using the scoring in ',
          sourceLink('fashion.py', 'applied-ml/ml_suite/fashion.py'), '. On this small holdout the popularity list scores higher, which the case study reports openly.'));

      function setPicks(ids) {
        picked.splice(0, picked.length, ...ids);
        render();
      }
      function toggle(id) {
        const index = picked.indexOf(id);
        if (index >= 0) picked.splice(index, 1);
        else if (picked.length < 12) picked.push(id);
        render();
      }
      function renderCatalog() {
        const query = search.value.trim().toLowerCase();
        const matches = items.filter(item => !query || item.name.toLowerCase().includes(query));
        catalog.replaceChildren(...matches.map(item => h('li', {}, h('button', {
          type: 'button', class: 'demo-item', 'aria-pressed': String(picked.includes(item.id)), text: item.name, onclick() { toggle(item.id); },
        }))));
        if (!matches.length) catalog.append(h('li', { class: 'demo-empty', text: 'No catalog items match that search.' }));
      }
      function rows(list, explain) {
        return list.map((item, index) => h('li', {},
          h('span', { class: 'demo-rank-number', text: String(index + 1) }),
          h('span', { class: 'demo-rank-copy' }, h('span', { class: 'demo-rank-name', text: item.name }),
            explain ? h('span', { class: 'demo-rank-reason', text: item.reason ? `Bought with ${item.reason}` : 'Popular fallback' }) : null)));
      }
      function render() {
        renderCatalog();
        basket.replaceChildren(...(picked.length ? picked.map(id => h('li', {}, h('button', {
          type: 'button', class: 'chip chip--selected', 'aria-label': `Remove ${model.items[id]}`, onclick() { toggle(id); },
        }, model.items[id], h('span', { class: 'chip-remove', 'aria-hidden': 'true', text: '×' })))) : [h('li', { class: 'demo-empty', text: 'No picks yet: the model falls back to popular items.' })]));
        ranked.replaceChildren(...rows(models.rankFashion(model, picked, 8), true));
        baseline.replaceChildren(...rows(models.rankFashion(model, picked, 8, true), false));
        baselineBlock.hidden = !compare.checked;
      }
      search.addEventListener('input', renderCatalog);
      compare.addEventListener('change', render);
      setPicks(items.filter(item => /handbag/i.test(item.name)).slice(0, 2).map(item => item.id));
    }).catch(problem => { if (alive) root.replaceChildren(status(problem.message, 'error')); });
    return { destroy() { alive = false; } };
  }

  // --- Support assistant ------------------------------------------------------------------------------
  function mountSupport(container, { base }) {
    const root = h('div', { class: 'demo demo-support' }, status('Loading the help center…'));
    container.replaceChildren(root);
    let alive = true;
    load(base + 'demos/knowledge.json').then(articles => {
      if (!alive) return;
      const assistant = models.createAssistant(articles);
      const id = nextId('question');
      const question = h('textarea', { id, rows: '2', maxlength: String(models.MAX_QUESTION_LENGTH), placeholder: 'e.g. Where can I find my donation receipt?' });
      const answer = h('div', { class: 'demo-answer', 'aria-live': 'polite' });
      const starters = ['Where can I download my donation receipt?', 'What does a pending bank transfer mean?',
        'How do I track a support request?', 'How do I report suspicious account activity?', 'What’s the price of Bitcoin today?'];
      const form = h('form', { class: 'demo-ask' },
        h('label', { for: id, text: 'Ask the Harborline help desk' }),
        h('div', { class: 'demo-ask-row' }, question, h('button', { type: 'submit', class: 'button button-primary button-small', text: 'Find an answer' })));
      const library = h('details', { class: 'demo-library' }, h('summary', { text: `Browse the ${articles.length} help articles` }),
        h('ul', {}, articles.map(article => h('li', {}, h('strong', { text: article.title }), h('span', { text: ` · ${article.category}` })))));
      root.replaceChildren(
        h('p', { class: 'demo-intro', text: 'Answers quote one help article and cite it. When the articles give weak or conflicting matches, the assistant asks for a more specific question instead of guessing.' }),
        form,
        h('div', { class: 'demo-presets', role: 'group', 'aria-label': 'Example questions' }, starters.map(text => h('button', {
          type: 'button', class: 'chip', text, onclick() { question.value = text; ask(); },
        }))),
        answer, library,
        h('p', { class: 'demo-note' }, 'BM25 retrieval over 12 synthetic articles, ported from ', sourceLink('support.py', 'support-assistant/support.py'), '. Questions are answered in this tab and are not stored.'));

      function ask() {
        const result = assistant.answer(question.value);
        const source = result.sources[0];
        answer.dataset.kind = result.supported ? 'grounded' : 'clarify';
        answer.replaceChildren(
          h('p', { class: 'demo-kicker', text: result.supported ? 'Answer' : 'A little more detail would help' }),
          h('p', { class: 'demo-answer-text', text: result.text }),
          source ? h('p', { class: 'demo-citation' }, h('span', { text: 'Source' }), h('strong', { text: source.title }), h('span', { text: source.category })) : null);
      }
      form.addEventListener('submit', event => { event.preventDefault(); ask(); });
      question.value = starters[0];
      ask();
    }).catch(problem => { if (alive) root.replaceChildren(status(problem.message, 'error')); });
    return { destroy() { alive = false; } };
  }

  const registry = {
    'ml-crop': { label: 'Cereal yield', mount: mountForecast('crop') },
    'ml-energy': { label: 'Energy demand', mount: mountForecast('energy') },
    'ml-traffic': { label: 'Traffic signs', mount: mountTraffic },
    'ml-fashion': { label: 'Fashion picks', mount: mountFashion },
    'harborline-help-desk': { label: 'Help desk', mount: mountSupport },
  };

  window.PortfolioDemos = {
    ids: Object.keys(registry),
    has: id => Object.hasOwn(registry, id),
    label: id => registry[id]?.label,
    mount(container, id, { base = '' } = {}) {
      const demo = registry[id];
      if (!demo) throw new Error(`No live demo for ${id}`);
      return demo.mount(container, { base });
    },
  };
})();
