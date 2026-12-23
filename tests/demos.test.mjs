// Checks that the in-browser models give the same answers as the Python projects they mirror.
// Regenerate the Python side with scripts/make-demo-fixtures.py.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import test from 'node:test';

const require = createRequire(import.meta.url);
const models = require('../site/demos/models.js');
const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const fixtures = read('./fixtures/demo-parity.json');
const close = (actual, expected, message) => assert.ok(Math.abs(actual - expected) <= 1e-9 * Math.max(1, Math.abs(expected)), `${message}: ${actual} vs ${expected}`);

for (const kind of ['crop', 'energy']) {
  test(`${kind} forecasts match every example scored by Python`, () => {
    const model = read(`../site/assets/models/${kind}.json`);
    assert.ok(model.examples.length >= 24);
    for (const example of model.examples) {
      const result = models.forecast(model, example.inputs);
      for (const key of ['prediction', 'lower', 'upper']) close(result[key], example[key], `${example.label} ${example.time} ${key}`);
    }
  });
}

test('forecast validation matches the Python messages', () => {
  const crop = read('../site/assets/models/crop.json');
  const energy = read('../site/assets/models/energy.json');
  const valid = crop.examples[0].inputs.map(String);
  const cases = [
    [crop, valid.slice(0, 4), 'Enter a value for every field.'],
    [crop, ['abc', ...valid.slice(1)], 'Enter a number in every field.'],
    [crop, ['', ...valid.slice(1)], 'Enter a number in every field.'],
    [crop, ['NaN', ...valid.slice(1)], 'Enter finite values with a magnitude below 100,000.'],
    [crop, ['inf', ...valid.slice(1)], 'Enter finite values with a magnitude below 100,000.'],
    [crop, ['200000', ...valid.slice(1)], 'Enter finite values with a magnitude below 100,000.'],
    [crop, ['-1', ...valid.slice(1)], 'Yield observations must be non-negative.'],
  ];
  const hour = [...energy.examples[0].inputs];
  cases.push([energy, [...hour.slice(0, 8), 3.5, 2], 'Use non-negative usage and a whole hour and weekday.']);
  cases.push([energy, [...hour.slice(0, 8), 24, 2], 'Use hours 0–23 and weekdays 0–6.']);
  cases.push([energy, [...hour.slice(0, 8), 3, 7], 'Use hours 0–23 and weekdays 0–6.']);
  cases.push([energy, [-5, ...hour.slice(1)], 'Use non-negative usage and a whole hour and weekday.']);
  for (const [model, values, message] of cases) assert.throws(() => models.forecast(model, values), { message }, String(values));
  // A negative five-year change is allowed for crops.
  assert.doesNotThrow(() => models.forecast(crop, [...valid.slice(0, 4), '-250']));
});

test('fashion ranking matches Python, including reasons and the popularity baseline', () => {
  const model = read('../site/assets/models/fashion.json');
  for (const { history, popularity_only: popularityOnly, expected } of fixtures.fashion) {
    const actual = models.rankFashion(model, history, 12, popularityOnly);
    assert.deepEqual(actual.map(item => [item.id, item.name, item.reason]), expected.map(item => [item.id, item.name, item.reason]), JSON.stringify(history));
    actual.forEach((item, index) => close(item.score, expected[index].score, `${item.id} score`));
  }
});

test('help desk answers and abstentions match Python', () => {
  const assistant = models.createAssistant(read('../site/demos/knowledge.json'));
  for (const { question, supported, text, sources } of fixtures.support) {
    const answer = assistant.answer(question);
    assert.equal(answer.supported, supported, question);
    assert.equal(answer.text, text, question);
    assert.deepEqual(answer.sources.map(source => source.id), sources, question);
  }
});

test('traffic decoding matches Python on the raw ONNX output', () => {
  const { shape, prediction, decoded } = fixtures.traffic;
  const grid = Float32Array.from(prediction);
  for (const [threshold, expected] of Object.entries(decoded)) {
    const actual = models.decodeTraffic(grid, shape, Number(threshold));
    assert.equal(actual.length, expected.length, `boxes at ${threshold}`);
    actual.forEach((hit, index) => {
      assert.equal(hit.label, expected[index].label);
      assert.ok(Math.abs(hit.score - expected[index].score) < 1e-5, 'score');
      hit.box.forEach((value, corner) => assert.ok(Math.abs(value - expected[index].box[corner]) < 1e-5, 'box'));
    });
  }
});

test('the JavaScript detector reproduces ONNX Runtime on the sample scene', () => {
  const manifest = read('../site/assets/models/traffic-cnn.json');
  const bytes = readFileSync(new URL('../site/assets/models/traffic-cnn.bin', import.meta.url));
  assert.equal(bytes.length, manifest.bytes);
  const weights = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
  const raw = readFileSync(new URL('./fixtures/traffic-input.f32', import.meta.url));
  const input = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength));
  const started = performance.now();
  const { data, shape } = models.runTrafficCnn(manifest, weights, input);
  const elapsed = performance.now() - started;
  assert.deepEqual(shape, fixtures.traffic.shape);
  let worst = 0;
  fixtures.traffic.prediction.forEach((value, index) => { worst = Math.max(worst, Math.abs(value - data[index])); });
  assert.ok(worst < 2e-3, `largest difference from ONNX Runtime: ${worst}`);
  const boxes = models.decodeTraffic(data, shape, 0.45);
  const expected = fixtures.traffic.decoded['0.45'];
  assert.deepEqual(boxes.map(hit => hit.label), expected.map(hit => hit.label));
  boxes.forEach((hit, index) => hit.box.forEach((value, corner) => assert.ok(Math.abs(value - expected[index].box[corner]) < 1e-3)));
  test.diagnostic?.(`inference ${elapsed.toFixed(0)} ms, max |difference| ${worst.toExponential(2)}`);
  console.log(`# detector: ${elapsed.toFixed(0)} ms, largest difference ${worst.toExponential(2)}`);
});
