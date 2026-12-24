# Farhan Ali · Portfolio

**Live site:** https://farhanali-98.github.io/portfolio/

The portfolio is a static site in [`site/`](site/). It uses plain HTML, CSS, and JavaScript, with no framework, bundler, or runtime dependencies. [`publish-portfolio.yml`](.github/workflows/publish-portfolio.yml) tests it, builds the permanent project pages, and deploys it to GitHub Pages on every push to `main`.

## What's on the site

- **23 projects in three groups:** AI & machine learning, web & backend, and mobile. Each project has a card, an interactive case study with a gallery and an animated workflow chart, and a permanent page at `/projects/<slug>/`.
- **A model lab with five live demos:**

  | Demo | Model | What runs in the browser |
  | --- | --- | --- |
  | Cereal yield | Ridge regression | The published `crop.json` model |
  | Energy demand | Ridge regression | The published `energy.json` model |
  | Traffic signs | 8-layer CNN | The `traffic.onnx` weights, run in a Web Worker |
  | Fashion picks | Item-to-item recommender | The published `fashion.json` model |
  | Help desk | BM25 retrieval with abstention | The Harborline knowledge base |

  Each demo uses the model artifacts from [FarhanAli-98/medic](https://github.com/FarhanAli-98/medic). Inputs and uploaded photos never leave the page.
- **Experience, skills, services, and contact sections.**

## Run locally

```sh
node scripts/build-project-pages.cjs   # optional: writes site/projects/, which git ignores
python3 -m http.server 8000 --directory site
```

Open http://localhost:8000/. Any static server works. The demos load their models with `fetch`, so they don't work from `file://` URLs.

## Test

```sh
npm test
```

| Test | Checks |
| --- | --- |
| [`tests/demos.test.mjs`](tests/demos.test.mjs) | The JavaScript ports in `site/demos/models.js` give the same answers as the Python projects. Crop and energy forecasts are checked on every stored example. The fashion rankings, help-desk answers, and traffic detections are checked against recorded Python outputs. The CNN is checked against ONNX Runtime, with a maximum difference of 8×10⁻⁶. |
| [`tests/site.test.mjs`](tests/site.test.mjs) | Builds the project pages and checks every CV link, the homepage anchors and redirect script, the directory anchors, local file references, and the embedded workflow data. |

[`check-portfolio.yml`](.github/workflows/check-portfolio.yml) runs the same checks on every pull request.

## How the live demos work

- [`site/demos/models.js`](site/demos/models.js) ports the inference code from the medic projects: `forecast.py`, `fashion.py`, `traffic.py`, and `support.py`. The file is UMD, so the browser and the Node tests load the same code.
- [`site/demos/demos.js`](site/demos/demos.js) builds the demo interfaces and exposes `PortfolioDemos.mount(element, projectId, { base })`. The homepage lab, the case study dialogs, and the permanent project pages all use it.
- **Traffic detector:** [`scripts/export-traffic-weights.py`](scripts/export-traffic-weights.py) checks that the ONNX graph contains only Conv, Sigmoid, and Mul. It then writes the weights to `traffic-cnn.bin` with a JSON manifest, which records the source file's SHA-256. [`detector-worker.js`](site/demos/detector-worker.js) runs the convolutions off the main thread, and the page falls back to the main thread when workers are unavailable. A full ONNX runtime would have added about 15 MB of WebAssembly. This engine runs from about 450 KB of weights.
- **After retraining a model in medic:** copy the new artifacts into `site/assets/models/`. Then run:

  ```sh
  python scripts/export-traffic-weights.py
  python scripts/make-demo-fixtures.py --medic ../medic
  npm test
  ```

## Permanent project links (used in CVs)

The CV links use `?project=<id>`. [`site/project-permalinks.js`](site/project-permalinks.js) runs first on the homepage and redirects them to `/projects/<slug>/`. The redirect is skipped when the URL also has `view=interactive`, which opens the interactive case study.

When changing the site:

- **Never rename or remove an existing id or slug.** Add new projects at the end of `project-permalinks.js`. The 13 original links are locked in `tests/site.test.mjs` and in the build script.
- **Keep the homepage anchors and markup that links depend on:** the `#work` and `#mobile` anchors, `href="projects/"`, and the synchronous `project-permalinks.js` script before every other script.
- **Keep the anchors that links point to:** `#machine-learning`, `#web-backend`, and `#mobile-engineering` on the directory page, and `#images`, `#workflow`, and `#resources` on each project page.
- **Keep project links current:** when code moves, update its destination links in `site/projects.js`.

## Add a project

1. **Project data:** add the project to [`site/projects.js`](site/projects.js), with an id, a category of `AI & Data`, `Web & Backend`, or `Mobile`, a status, links, and a stack.
2. **Story:** add the story points and the accent color to [`site/project-stories.js`](site/project-stories.js).
3. **Gallery:** add at least one slide to [`site/project-galleries.js`](site/project-galleries.js). Every image needs `alt` text and a caption.
4. **Workflow:** add one or two workflow paths to [`site/project-flows.js`](site/project-flows.js). A branch with a `target` loops back to that step in the chart.
5. **Permanent page:** map the id to a new slug in [`site/project-permalinks.js`](site/project-permalinks.js).
6. **Check it:** run `npm test`.

## Gallery photography

Project galleries link to the original image and its license. The Wikimedia and Pexels photos in `site/assets/gallery` were resized and converted to WebP. The German Traffic Sign Detection Benchmark (GTSDB) road scene appears twice: as the original view and with the model's bounding boxes. The App Store and Google Play slides use the published store screenshots. The Crescent Ledger image is an interface concept with sample data.

## Earlier Flutter version

The repository root still contains the earlier Flutter web portfolio (`lib/`, `web/`, and `pubspec.yaml`). That version is not deployed.
