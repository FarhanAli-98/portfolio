// In-browser inference for the portfolio's live demos. Each function mirrors the Python code in
// https://github.com/FarhanAli-98/medic (paths noted below) and reads the same model artifacts, so a
// demo gives the numbers the Python app would. tests/demos.test.mjs checks parity against Python output.
(function attach(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PortfolioModels = api;
}(typeof self !== 'undefined' ? self : globalThis, () => {
  // --- Forecasts: projects/applied-ml/ml_suite/forecast.py (make_features, estimate) ---------------
  function numbers(values, expected) {
    if (!Array.isArray(values) || values.length !== expected) throw new Error('Enter a value for every field.');
    return values.map(value => {
      const text = typeof value === 'string' ? value.trim() : value;
      const infinite = typeof text === 'string' && text.match(/^([-+]?)inf(?:inity)?$/i);
      if (infinite) return infinite[1] === '-' ? -Infinity : Infinity;
      const number = text === '' || text === null || text === undefined ? NaN : Number(text);
      if (Number.isNaN(number) && !(typeof text === 'string' && /^[-+]?nan$/i.test(text))) {
        throw new Error('Enter a number in every field.');
      }
      return number;
    });
  }

  function forecastFeatures(kind, values) {
    const base = numbers(values, kind === 'crop' ? 5 : 10);
    if (!base.every(Number.isFinite) || Math.max(...base.map(Math.abs)) > 100_000) {
      throw new Error('Enter finite values with a magnitude below 100,000.');
    }
    if (kind === 'crop') {
      if (base.slice(0, 4).some(value => value < 0)) throw new Error('Yield observations must be non-negative.');
      return [...base, base[0] - base[1]];
    }
    const hour = base[8];
    const day = base[9];
    if (base.slice(0, 6).some(value => value < 0) || hour % 1 !== 0 || day % 1 !== 0) {
      throw new Error('Use non-negative usage and a whole hour and weekday.');
    }
    if (hour < 0 || hour > 23 || day < 0 || day > 6) throw new Error('Use hours 0–23 and weekdays 0–6.');
    return [...base.slice(0, 8), Math.sin(hour * Math.PI / 12), Math.cos(hour * Math.PI / 12),
      Math.sin(day * 2 * Math.PI / 7), Math.cos(day * 2 * Math.PI / 7), day >= 5 ? 1 : 0];
  }

  function forecast(model, values) {
    const features = forecastFeatures(model.kind, values);
    const linear = features.reduce((sum, value, index) => sum + value * model.coefficients[index], 0) + model.intercept;
    const prediction = Math.max(0, linear);
    const [low, high] = model.residual_quantiles;
    return { prediction, lower: Math.max(0, prediction + low), upper: Math.max(0, prediction + high) };
  }

  // --- Recommendations: projects/applied-ml/ml_suite/fashion.py (rank) --------------------------------
  const unique = items => [...new Set(items)];

  function rankFashion(model, history, limit = 12, popularityOnly = false) {
    const catalog = model.items;
    const chosen = unique(history.filter(item => Object.hasOwn(catalog, item))).slice(-12);
    const picked = new Set(chosen);
    const scores = new Map();
    const reasons = new Map();
    let ordering = [];
    if (!popularityOnly) {
      for (const item of chosen) {
        for (const [other, score] of model.neighbors[item] || []) {
          if (picked.has(other)) continue;
          scores.set(other, (scores.get(other) || 0) + score);
          if (!reasons.has(other)) reasons.set(other, []);
          reasons.get(other).push([score, item]);
        }
      }
      ordering = [...scores.keys()].sort((a, b) => scores.get(b) - scores.get(a) || (a < b ? -1 : a > b ? 1 : 0));
    }
    const strongest = entries => entries.reduce((best, entry) =>
      (entry[0] > best[0] || (entry[0] === best[0] && entry[1] > best[1]) ? entry : best));
    return unique([...ordering, ...model.popular])
      .filter(item => !picked.has(item))
      .slice(0, limit)
      .map(item => ({
        id: item, name: catalog[item], score: scores.get(item) || 0,
        reason: reasons.has(item) ? catalog[strongest(reasons.get(item))[1]] : null,
      }));
  }

  // --- Detection: projects/applied-ml/ml_suite/traffic.py (prepare, decode) ---------------------------
  const TRAFFIC = { width: 384, height: 224, stride: 8, classes: ['Restriction', 'Warning', 'Mandatory', 'Other sign'] };
  const clip = (value, low, high) => Math.min(high, Math.max(low, value));
  const sigmoid = value => 1 / (1 + Math.exp(-clip(value, -25, 25)));

  function overlap(box, other) {
    const left = Math.max(box[0], other[0]);
    const top = Math.max(box[1], other[1]);
    const right = Math.min(box[2], other[2]);
    const bottom = Math.min(box[3], other[3]);
    const intersection = Math.max(0, right - left) * Math.max(0, bottom - top);
    const area = (box[2] - box[0]) * (box[3] - box[1]);
    const otherArea = (other[2] - other[0]) * (other[3] - other[1]);
    return intersection / Math.max(area + otherArea - intersection, 1e-8);
  }

  // RGBA pixels already resized to 384x224 -> Float32Array in CHW order scaled to 0-1.
  function trafficTensor(rgba) {
    const { width, height } = TRAFFIC;
    const plane = width * height;
    const tensor = new Float32Array(3 * plane);
    for (let i = 0; i < plane; i += 1) {
      tensor[i] = rgba[i * 4] / 255;
      tensor[plane + i] = rgba[i * 4 + 1] / 255;
      tensor[2 * plane + i] = rgba[i * 4 + 2] / 255;
    }
    return tensor;
  }

  // Runs the exported detector from traffic-cnn.json/.bin (scripts/export-traffic-weights.py): a chain of
  // convolutions with SiLU activations (batch norm is folded into the weights) ending in a 1x1 head.
  // Returns the same [channels, rows, columns] grid as the ONNX model's "predictions" output.
  function runTrafficCnn(manifest, buffer, input) {
    let data = input;
    let [, height, width] = manifest.input;
    let channels = manifest.input[0];
    for (const layer of manifest.layers) {
      const { out, kernel, stride, pad } = layer;
      if (layer.in !== channels) throw new Error('Detector layers do not line up.');
      const weights = new Float32Array(buffer, layer.weights, out * channels * kernel * kernel);
      const bias = new Float32Array(buffer, layer.bias, out);
      const rows = Math.floor((height + 2 * pad - kernel) / stride) + 1;
      const columns = Math.floor((width + 2 * pad - kernel) / stride) + 1;
      const plane = rows * columns;
      const result = new Float32Array(out * plane);
      for (let o = 0; o < out; o += 1) {
        const target = result.subarray(o * plane, (o + 1) * plane);
        target.fill(bias[o]);
        for (let c = 0; c < channels; c += 1) {
          const source = c * height * width;
          for (let ky = 0; ky < kernel; ky += 1) {
            for (let kx = 0; kx < kernel; kx += 1) {
              const weight = weights[((o * channels + c) * kernel + ky) * kernel + kx];
              if (weight === 0) continue;
              const first = Math.max(0, Math.ceil((pad - kx) / stride));
              const last = Math.min(columns, Math.floor((width - 1 + pad - kx) / stride) + 1);
              for (let y = 0; y < rows; y += 1) {
                const inputRow = y * stride + ky - pad;
                if (inputRow < 0 || inputRow >= height) continue;
                const from = source + inputRow * width + kx - pad;
                const to = y * columns;
                for (let x = first; x < last; x += 1) target[to + x] += weight * data[from + x * stride];
              }
            }
          }
        }
        if (layer.activation === 'silu') {
          for (let i = 0; i < plane; i += 1) target[i] /= 1 + Math.exp(-target[i]);
        }
      }
      data = result;
      channels = out;
      height = rows;
      width = columns;
    }
    return { data, shape: [channels, height, width] };
  }

  // prediction: Float32Array of the [channels, rows, columns] grid for one image.
  function decodeTraffic(prediction, [channels, rows, columns], threshold = 0.25) {
    const { width, height, stride, classes } = TRAFFIC;
    const at = (channel, y, x) => prediction[(channel * rows + y) * columns + x];
    const cells = [];
    for (let y = 0; y < rows; y += 1) {
      for (let x = 0; x < columns; x += 1) {
        const confidence = sigmoid(at(0, y, x));
        if (confidence >= threshold) cells.push({ y, x, confidence });
      }
    }
    cells.sort((a, b) => b.confidence - a.confidence);
    const result = [];
    for (const { y, x, confidence } of cells.slice(0, 150)) {
      const sizeX = Math.exp(clip(at(3, y, x), -2, 4)) * stride;
      const sizeY = Math.exp(clip(at(4, y, x), -2, 4)) * stride;
      const centerX = (x + sigmoid(at(1, y, x))) * stride;
      const centerY = (y + sigmoid(at(2, y, x))) * stride;
      const box = [(centerX - sizeX / 2) / width, (centerY - sizeY / 2) / height,
        (centerX + sizeX / 2) / width, (centerY + sizeY / 2) / height].map(value => clip(value, 0, 1));
      if (result.some(hit => overlap(box, hit.box) > 0.35)) continue;
      let label = 0;
      for (let channel = 1; channel < channels - 5; channel += 1) {
        if (at(5 + channel, y, x) > at(5 + label, y, x)) label = channel;
      }
      result.push({ box, label: classes[label], class_id: label, score: confidence });
    }
    return result;
  }

  // --- Help desk: projects/support-assistant/support.py (SupportAssistant) ----------------------------
  const MAX_QUESTION_LENGTH = 500;
  const words = text => text.split(/\s+/).filter(Boolean);
  const STOP_WORDS = new Set(words(`a about after am an and any are at be been before being can could did do does doing for from get got had
    has have having here how i if in is it its just me mean much my need never notice noticed of on or our please put
    recently s see should so t than that the their them then there these they this through to up ve us use used want was we were what when
    where which who why will with would you your`));
  const BROAD_WORDS = new Set(words(`account action activity application bank can case change confirmation contact detail donation email help
    information issue money number online payment process record reference report request screen select
    service status support ticket transaction transfer problem question`));
  const NORMAL_FORMS = {
    accounts: 'account', amounts: 'amount', arrived: 'arrive', arrives: 'arrive', attachments: 'attachment', banks: 'bank',
    cancelled: 'cancel', canceled: 'cancel', cancelling: 'cancel', cases: 'case', charged: 'charge', charges: 'charge',
    completed: 'complete', copies: 'copy', costs: 'cost', delayed: 'delay', donated: 'donation', donate: 'donation',
    donations: 'donation', donating: 'donation', downloading: 'download', duplicates: 'duplicate', fees: 'fee', files: 'file',
    fraudulent: 'fraud', gifts: 'gift', hacking: 'hacked', investments: 'investment', linked: 'link', linking: 'link',
    logs: 'log', numbers: 'number', payments: 'payment', processes: 'process', processed: 'process', processing: 'process',
    receipts: 'receipt', records: 'record', references: 'reference', replies: 'reply', reports: 'report', requests: 'request',
    scheduled: 'schedule', schedules: 'schedule', settings: 'setting', stopped: 'stop', stopping: 'stop', tickets: 'ticket',
    tracking: 'track', tracked: 'track', transactions: 'transaction', transfers: 'transfer', unrecognised: 'unrecognized',
    unauthorised: 'unauthorized', uploaded: 'upload', uploading: 'upload', withdrawals: 'withdrawal',
  };
  const ABSTENTION = 'I couldn’t match that question to one help article. Try asking about one task and include a detail such as “donation receipt,” “pending bank transfer,” or “request reference.”';
  const byCodePoint = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

  function tokenize(text) {
    const found = text.toLowerCase().replace(/ß/g, 'ss').match(/[a-z0-9]+/g) || [];
    return found.filter(word => !STOP_WORDS.has(word) && !/^[0-9]+$/.test(word)).map(word => NORMAL_FORMS[word] || word);
  }

  function count(terms) {
    const counts = new Map();
    for (const term of terms) counts.set(term, (counts.get(term) || 0) + 1);
    return counts;
  }

  function createAssistant(articles) {
    if (!articles.length) throw new Error('The knowledge base needs at least one article.');
    const index = articles.map(article => {
      const title = tokenize(article.title);
      const keywords = new Set(tokenize(article.keywords.join(' ')));
      const terms = count([...title, ...[...keywords].sort(byCodePoint), ...tokenize(article.passage), ...title]);
      const anchors = new Set([...title, ...keywords].filter(term => !BROAD_WORDS.has(term)));
      let length = 0;
      for (const value of terms.values()) length += value;
      return { article, terms, anchors, length };
    });
    const averageLength = index.reduce((sum, document) => sum + document.length, 0) / index.length;
    const frequencies = new Map();
    for (const document of index) for (const term of document.terms.keys()) frequencies.set(term, (frequencies.get(term) || 0) + 1);
    const idf = new Map([...frequencies].map(([term, frequency]) =>
      [term, Math.log1p((index.length - frequency + 0.5) / (frequency + 0.5))]));

    function score(document, query) {
      const k1 = 1.5;
      const b = 0.75;
      const normalization = k1 * (1 - b + b * document.length / averageLength);
      return [...query].filter(term => document.terms.has(term)).sort(byCodePoint).reduce((sum, term) => {
        const frequency = document.terms.get(term);
        return sum + idf.get(term) * (frequency * (k1 + 1)) / (frequency + normalization);
      }, 0);
    }

    const isRequestStatus = (document, query) => document.article.id === 'request-tracking'
      && ['request', 'ticket', 'case'].some(term => query.has(term))
      && ['reference', 'status'].some(term => query.has(term));

    function answer(question) {
      if ([...question].length > MAX_QUESTION_LENGTH) {
        return { supported: false, text: `Keep your question to ${MAX_QUESTION_LENGTH} characters or fewer.`, sources: [] };
      }
      if (!question.trim()) {
        return { supported: false, text: 'Enter a question about a donation, bank transfer, or support request.', sources: [] };
      }
      const query = new Set(tokenize(question));
      const specific = new Set([...query].filter(term => !BROAD_WORDS.has(term)));
      if (query.has('request') || query.has('ticket') || query.has('case')) {
        for (const term of ['reference', 'status']) if (query.has(term)) specific.add(term);
      }
      const abstain = { supported: false, text: ABSTENTION, sources: [] };
      if (!specific.size) return abstain;
      const candidates = index
        .filter(document => [...specific].some(term => document.anchors.has(term)) || isRequestStatus(document, query))
        .map(document => [score(document, query), document])
        .sort((a, b) => b[0] - a[0] || byCodePoint(a[1].article.id, b[1].article.id));
      if (!candidates.length) return abstain;
      const [best, bestDocument] = candidates[0];
      const coverage = [...specific].filter(term => bestDocument.terms.has(term)).length / specific.size;
      const closeMatch = candidates.length > 1 && candidates[1][0] >= 0.80 * best;
      if (best < 1.5 || coverage < 0.60 || closeMatch) return abstain;
      return { supported: true, text: bestDocument.article.passage, sources: [bestDocument.article], score: best };
    }

    return { articles, answer, tokenize };
  }

  return { forecastFeatures, forecast, rankFashion, TRAFFIC, trafficTensor, runTrafficCnn, decodeTraffic, overlap, createAssistant, MAX_QUESTION_LENGTH };
}));
