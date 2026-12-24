(() => {
  const galleryAsset = name => `assets/gallery/${name}.webp`;
  const output = name => `assets/ml/${name}-cover.webp`;
  const project = name => `assets/projects/${name}.webp`;
  const benchmark = ['German Traffic Sign Detection Benchmark', 'https://benchmark.ini.rub.de/gtsdb_dataset.html'];
  const cc4 = 'https://creativecommons.org/licenses/by-sa/4.0/';
  const pexels = 'https://www.pexels.com/license/';
  const raw = 'https://raw.githubusercontent.com/FarhanAli-98/medic/main';
  const screenshot = (label, src, alt) => ({ label, src, alt, kind: 'portrait', caption: 'Official app store screenshot.' });
  const pakistan = ['Malik.xayn / Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Wheat_fields,_Ahmedpur_East_,_Pakistan.jpg', 'CC BY-SA 4.0', cc4];
  const punjab = ['Smohsin / Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Wheat_Fields_in_Punjab.jpg', 'CC BY-SA 4.0', cc4];

  window.PORTFOLIO_GALLERIES = {
    'ml-crop': [
      {
        label: 'In the field', kind: 'photo', src: galleryAsset('ahmedpur-wheat'), position: '50% 55%',
        alt: 'A tractor crossing wheat fields in Ahmedpur East, Pakistan',
        caption: 'Wheat fields in Ahmedpur East. The forecast covers Pakistan as a whole.',
        credit: pakistan, metric: ['Pakistan · 2024 forecast', '3.62 t/ha', 'World Bank holdout'],
      },
      {
        label: 'Forecast results', kind: 'evidence', src: output('crop'),
        alt: 'Chart comparing observed and forecast cereal yields in Pakistan from 2019 to 2024',
        caption: 'Held-out results. Mean absolute error was 235 kg/ha across 144 country-years, versus 284 kg/ha for the previous-year baseline.',
      },
      {
        label: 'Punjab landscape', kind: 'photo', src: galleryAsset('punjab-panorama'), position: '50% 74%',
        alt: 'Ripe wheat fields beneath an open sky in Punjab, Pakistan',
        caption: 'A second view from Punjab during harvest season.', credit: punjab,
      },
    ],
    'ml-energy': [
      {
        label: 'Meter', kind: 'photo', src: galleryAsset('smart-meter'), position: '50% 41%',
        alt: 'Close-up of a digital residential smart electricity meter',
        caption: 'A residential meter illustrates the setting. The model was trained on a separate UCI household dataset.',
        credit: ['National Institute of Standards and Technology / Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Smart_Meter_(10945291434).jpg'],
        metric: ['Next-hour estimate', '805 Wh', 'UCI holdout'],
      },
      {
        label: 'Forecast results', kind: 'evidence', src: output('energy'), alt: 'Observed and predicted appliance energy over 48 hours',
        caption: 'A 48-hour view into the holdout. The interval reflects how much demand can vary from the point estimate.',
      },
    ],
    'ml-traffic': [
      {
        label: 'Detections', kind: 'evidence', src: output('traffic'),
        alt: 'German road scene with traffic sign detections outlined in mint green',
        caption: 'The model drew these boxes on a held-out road scene. This image shows a successful case.', credit: benchmark,
      },
      {
        label: 'Original scene', kind: 'evidence', src: galleryAsset('traffic-input'),
        alt: 'The same unannotated German road scene, with small signs on the right',
        caption: 'The original photograph before the detector runs.', credit: benchmark,
      },
    ],
    'ml-face': [
      {
        label: 'Image capture', kind: 'photo', src: galleryAsset('photo-desk'), position: '50% 71%',
        alt: 'Digital camera on a desk in front of a computer monitor',
        caption: 'The application accepts photos from consenting adults and processes them locally.',
        credit: ['Caleb Oquendo / Pexels', 'https://www.pexels.com/photo/modern-desk-setup-with-camera-and-monitor-35598863/', 'Pexels License', pexels],
        metric: ['Processing', 'Local only', 'Consent-based enrollment'],
      },
      {
        label: 'Landmarks', kind: 'evidence', src: output('face'), alt: 'Diagram showing five landmarks and the local face recognition stages',
        caption: 'An illustrated view of alignment and matching. The local gallery starts empty.',
      },
    ],
    'ml-fashion': [
      {
        label: 'Retail setting', kind: 'photo', src: galleryAsset('fashion-rack'), position: '50% 57%',
        alt: 'Clothes arranged on hangers along a rack in a fashion boutique',
        caption: 'The recommender ranks products using transactions from UCI Online Retail.',
        credit: ['Ron Lach / Pexels', 'https://www.pexels.com/photo/a-clothes-in-the-store-8311879/', 'Pexels License', pexels],
        metric: ['UCI retail catalog', '145 items', 'Ranked from UCI purchase history'],
      },
      {
        label: 'Ranked results', kind: 'evidence', src: 'assets/ml/fashion-ranking.webp',
        alt: 'The Silver Disco Handbag selection and three ranked recommendations from UCI purchase data',
        caption: 'Results from the UCI-trained model. The project guide covers training with authorized H&M files.',
      },
    ],
    'ml-transaction-review': [
      { label: 'Score breakdown', kind: 'evidence', src: 'assets/transaction-review-preview.webp', fit: 'contain',
        alt: 'A 92.7% review score with feature contributions to the log-odds, and held-out queue metrics',
        caption: 'One synthetic transaction scored 92.7%, above the 5.4% queue threshold. The bars show what raised the score.',
        metric: ['Held-out queue recall', '55.0%', '720 synthetic records'] },
    ],
    'ml-delivery-eta': [
      { label: 'Arrival windows', kind: 'evidence', src: project('delivery-eta'), fit: 'contain',
        alt: 'Estimated delivery times with prediction intervals beside actual durations for fourteen holdout deliveries',
        caption: 'Fourteen holdout deliveries. Across all 480, the window covered 85% of simulated durations.',
        metric: ['Median absolute error', '5.4 min', 'Baseline 17.2 min'] },
    ],
    'ml-inventory-forecast': [
      { label: 'Forecast and reorder', kind: 'evidence', src: project('inventory-forecast'), fit: 'contain',
        alt: 'Recent daily demand, seven forecast days, and the resulting reorder quantity',
        caption: 'The committed run forecasts seven days and computes a 248-unit reorder from the inventory settings shown.',
        metric: ['Backtest WAPE', '≈12%', 'Seasonal-naive ≈16%'] },
    ],
    'ml-nearby-offers': [
      { label: 'Ranked offers', kind: 'evidence', src: project('nearby-offers'), fit: 'contain',
        alt: 'Map of offers within five kilometers of a user, with the five top-ranked offers numbered',
        caption: 'One returning user’s top five offers inside the 5 km radius. Users, offers, and labels are simulated.',
        metric: ['Returning users', '0.910', 'NDCG@5'] },
    ],
    'visual-inspection': [
      { label: 'Review workspace', kind: 'evidence', src: project('visual-inspection'),
        alt: 'Visual Inspection for Returns workspace showing a parcel case ready for review',
        caption: 'The local workspace running with the seeded parcel sample.' },
      { label: 'Sample parcel', kind: 'photo', src: 'assets/parcel-study.webp',
        alt: 'Cardboard parcel with a crushed corner',
        caption: 'An illustrative return photo: a parcel with a crushed corner.' },
    ],
    'harborline-help-desk': [
      { label: 'Cited answer', kind: 'evidence', src: 'assets/harborline-preview.webp',
        alt: 'Harborline Help Desk answering a question with a quoted passage and its source article',
        caption: 'Every accepted answer quotes one help article and links to it.' },
    ],
    'giving-ops': [
      { label: 'Scheduler run', kind: 'evidence', src: project('giving-ops'),
        alt: 'Giving Ops dashboard with collected total, retries, and the gift ledger',
        caption: 'After the first scheduler run: one gift settled, one retry queued, and one needing a new method.' },
      { label: 'Activity', kind: 'evidence', src: galleryAsset('giving-ops-activity'),
        alt: 'Giving Ops scheduler metrics and donation ledger',
        caption: 'Scheduler metrics and the ledger after retries.' },
    ],
    'dispatch-desk': [
      { label: 'Delivery queue', kind: 'evidence', src: project('dispatch-desk'),
        alt: 'Dispatch Desk delivery queue with driver assignment and confirmation',
        caption: 'The dispatcher’s queue with synthetic deliveries and drivers.' },
    ],
    'grant-desk': [
      { label: 'Content library', kind: 'evidence', src: project('grant-desk'),
        alt: 'Grant Desk content library with publishing status and legacy redirects',
        caption: 'Drafts, published pages, and pending edits in the fictional workspace.' },
    ],
    'sukuk-capital': [
      screenshot('Opportunities', 'https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/ac/6d/6f/ac6d6f81-7aa8-9993-d735-159bcb97bd3c/3241dd0b-3cb3-4c54-a690-79b157d5b7b8_5_5_5.png/392x696bb.png', 'Sukuk Capital investment opportunities'),
      screenshot('Investment listings', 'https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/b5/19/2a/b5192a5b-1ff7-803c-78a1-59efe08a2b94/66038ebf-d1dd-4f2e-b28a-d00ae812d82f_5_5_3.png/392x696bb.png', 'Sukuk Capital investment listings and sectors'),
    ],
    entertainment: [
      screenshot('Offer feed', 'https://is1-ssl.mzstatic.com/image/thumb/PurpleSource211/v4/37/74/fb/3774fb3d-f622-ad3e-770e-7f7912aa86fb/f74aee49-841e-4f4b-9f21-0e367a712158_Frame_1.png/392x696bb.png', 'Entertainment offers feed'),
      screenshot('Nearby offers', 'https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/72/e8/30/72e830f2-4113-fb33-ab07-2073af1bf80f/da90b21b-da8f-4144-9b84-feea2cbdd90d_Frame_2.png/392x696bb.png', 'Map of Entertainment offers nearby'),
    ],
    'quit-must': [
      screenshot('Report', 'https://play-lh.googleusercontent.com/iAsjSc_8XerO-fgLfk6VMeKD8Ofr2mLdr1vKlf02xpXcC7MamwcDxGOLG1Tvgg2JEkiFubHHSi3LC6w9FVev=w600-h1000', 'Quit Must performance report'),
      screenshot('Features', 'https://play-lh.googleusercontent.com/tKOaq-XE76ozQPpB2eU3GChJCXBVQeTa9KE5VT6sEgC5EwyUJOPziXbk0JfEVLeNI25ixxugxeSacR6h1blP=w600-h1000', 'Quit Must feature overview'),
    ],
    bespokely: [
      screenshot('Guest home', 'https://is1-ssl.mzstatic.com/image/thumb/PurpleSource211/v4/c7/bb/a5/c7bba5ab-b20d-ad15-5aad-e96632a1545c/Art-Hotel__U007c_Home.png/320x480bb.jpg', 'Art Hotel guest app home screen'),
      screenshot('Guest assistant', 'https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/28/08/3d/28083d92-80cd-394d-c0b1-9fc3be92b0bb/Art-Hotel__U007c_Assistant.png/320x480bb.jpg', 'Art Hotel guest app assistant'),
    ],
    letterbird: [
      screenshot('Postbox', 'https://is1-ssl.mzstatic.com/image/thumb/PurpleSource211/v4/7a/2f/69/7a2f694c-4b2e-e321-dc88-9da3adc0ecb3/01-postbox.png/320x480bb.jpg', 'Letterbird postbox screen'),
      screenshot('Write a letter', 'https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/9a/d7/f1/9ad7f132-3504-6b2c-b1ca-646868ebd71e/03-compose.png/320x480bb.jpg', 'Letterbird letter composer'),
      screenshot('Mail map', 'https://is1-ssl.mzstatic.com/image/thumb/PurpleSource211/v4/ae/5e/f1/ae5ef19e-b632-6d5f-e63e-b9dd10d29dfd/08-map.png/320x480bb.jpg', 'Letterbird map of where letters travel'),
    ],
    kynami: [
      { label: 'Giving Ops dashboard', kind: 'evidence', src: project('giving-ops'),
        alt: 'Giving Ops dashboard with collected total, retries, and the gift ledger',
        caption: 'Giving Ops, a runnable recurring-donation scheduler that mirrors the scheduled processing described in this case study.' },
      { label: 'Scheduler activity', kind: 'evidence', src: galleryAsset('giving-ops-activity'),
        alt: 'Giving Ops scheduler metrics and donation ledger',
        caption: 'Giving Ops shows how the scheduler handles test payments and retries.' },
    ],
    'devex-delivery': [
      { label: 'Dispatch workflow', kind: 'evidence', src: `${raw}/docs/previews/dispatch-ops.jpg`,
        alt: 'Dispatch Desk queue and delivery confirmation',
        caption: 'Dispatch Desk shows driver assignment and delivery confirmation using test orders.' },
    ],
    'crescent-ledger': [
      { label: 'Interface concept', kind: 'evidence', src: project('crescent-ledger-concept'),
        alt: 'Interface concept with sample data: a portfolio balance and an income fund holding',
        caption: 'An interface concept with sample data from the project research. Run the Flutter app to use the working ledger.' },
    ],
    'flutter-product-assessment': [
      { label: 'App icon', kind: 'portrait', fit: 'icon',
        src: 'https://raw.githubusercontent.com/FarhanAli-98/assessment/98df98c3f754361f8fc81017b30a81deea66586e/ios/Runner/Assets.xcassets/AppIcon.appiconset/Icon-App-1024x1024@1x.png',
        alt: 'Launcher icon from the Flutter Product Management Assessment',
        caption: 'The launcher icon bundled with the public assessment source.' },
    ],
  };

  // Development and testing captures. Each image shows source code as committed, or the
  // unedited output of a local run on 24 Dec 2026, with the commands used in CI.
  const log = (phase, name, label, alt, caption) => ({ phase, kind: 'evidence', fit: 'contain', src: `assets/build/${name}.webp`, label, alt, caption });
  const code = (name, alt, caption) => log('build', `${name}-code`, 'Model code', alt, caption);
  const run = (name, label, alt, caption) => log('build', `${name}-run`, label, alt, caption);
  const tests = (name, alt, caption) => log('test', `${name}-tests`, 'Test run', alt, caption);
  const buildLog = {
    'ml-crop': [
      code('crop', 'Python source that splits the yield data by year, fits a Ridge model and calibrates the forecast range',
        'Training code: years before 2014 train the model, 2014–2018 calibrate the range, and 2019–2024 are held out.'),
      log('build', 'crop-train', 'Retraining run', 'Terminal output from retraining the crop model on World Bank data, with a 235 kg/ha holdout error',
        'Retraining from the World Bank API reproduces the published model: 235 kg/ha holdout error against a 284 kg/ha baseline.'),
      tests('crop', 'Ten passing unit tests for the agriculture forecasting app',
        'All ten tests pass: training from a saved response, input validation, CSRF, security headers and error pages.'),
    ],
    'ml-energy': [
      log('build', 'energy-code', 'Feature code', 'Python source that resamples meter readings by hour and builds lag and temperature features',
        'Feature engineering: hourly totals, lagged usage from earlier hours, days and weeks, and indoor and outdoor temperature.'),
      log('build', 'energy-train', 'Retraining run', 'Terminal output from retraining the energy model on the UCI dataset, with a 181 Wh holdout error',
        'Retraining on the UCI appliances dataset reproduces the published model: 181 Wh holdout error against 188 Wh for the previous hour.'),
      tests('energy', 'Four passing tests for the energy forecast, input validation and model start-up',
        'Focused tests for this model: forecasts, rejected inputs, health checks, and refusing to start with a broken model file.'),
    ],
    'ml-traffic': [
      code('traffic', 'Python source that decodes detector output into boxes and removes overlapping detections',
        'Inference code: confidence filtering, box decoding and non-maximum suppression on the ONNX detector output.'),
      tests('traffic', 'Four passing tests, including the ONNX detector finding signs in the included road scene',
        'The detector test runs the real ONNX model on the included road scene and checks that it finds the signs.'),
    ],
    'ml-face': [
      code('face', 'Python source that checks for exactly one face, aligns it and produces a unit-length embedding',
        'Encoder code: the app rejects photos without exactly one clear face, then aligns it and stores a normalized embedding.'),
      tests('face', 'Three passing face recognition tests and one skipped photo test',
        'Gallery rules pass. The photo test is skipped unless a consenting test portrait is supplied locally, so no faces are committed.'),
    ],
    'ml-fashion': [
      code('fashion', 'Python source that ranks related items from purchase history with a popularity fallback',
        'Ranking code: scores items bought alongside the selection, explains each one, and falls back to popular items.'),
      tests('fashion', 'Four passing tests for the fashion recommender and the H&M data adapter',
        'The recommender responds to the selected item, and the H&M CSV adapter is tested on a small fixture.'),
    ],
    'ml-transaction-review': [
      code('transaction', 'Python source that trains a logistic model and sets a review threshold on validation data',
        'Model code: the review threshold is chosen on validation data, then measured on later, unseen transactions.'),
      run('transaction', 'Experiment run', 'Terminal output of the held-out evaluation with ROC AUC 0.785 and 55% queue recall',
        'The evaluation command from CI: ROC AUC 0.785, and the review queue catches 55% of flagged cases. Data is synthetic.'),
      tests('transaction', 'Four passing tests for the transaction review model',
        'Tests confirm the score explanation reconstructs the model output and that the ranker beats the base rate.'),
    ],
    'ml-delivery-eta': [
      code('eta', 'Python source for quantile gradient boosting with a conformal calibration step',
        'Model code: three quantile models give a raw window, and a calibration set widens it to the target coverage.'),
      run('eta', 'Experiment run', 'Terminal output comparing conformal delivery windows with a historical baseline',
        'The experiment from CI: 5.4 minute median error and 27 minute windows, against 17.2 and 68.8 for the baseline.'),
      tests('eta', 'Three passing tests for the delivery ETA model', 'Unit tests for the interval, quantile and data split logic.'),
    ],
    'ml-inventory-forecast': [
      code('inventory', 'Python source for a recursive lag forecaster, a seasonal baseline and the reorder rule',
        'Forecaster code: each predicted day feeds the next, and the reorder rule covers forecast demand plus a buffer.'),
      run('inventory', 'Backtest run', 'Terminal output of a 30-origin backtest with 12.4% WAPE against 16.2% for the baseline',
        'The backtest from CI: 12.4% WAPE across 30 origins, against 16.2% for the seasonal-naive baseline.'),
      tests('inventory', 'Five passing tests for the inventory forecaster', 'Tests for lag features, rolling origins, prediction and the reorder rule.'),
    ],
    'ml-nearby-offers': [
      code('offers', 'Python source for a pairwise logistic ranker over distance, discount and preference',
        'Ranker code: learns from pairs of offers a user preferred, using distance, discount and category preference.'),
      run('offers', 'Evaluation run', 'Terminal output with NDCG@5 of 0.910 for returning users against 0.362 for distance only',
        'The evaluation from CI: NDCG@5 of 0.910 for returning users and 0.530 for new users, ahead of both baselines.'),
      tests('offers', 'Four passing tests for the nearby offers ranker', 'Tests for radius filtering, ranking metrics and keeping users separate between splits.'),
    ],
    'visual-inspection': [
      log('build', 'inspection-code', 'Workflow code', 'Python source for the analyze route that takes a lease before calling the vision model',
        'Route code: a short lease stops two analyses of the same return, and photos are kept if the model is unavailable.'),
      tests('inspection', 'Nine passing tests for the visual inspection workspace',
        'Tests cover the analysis lease, retries, invalid photos, CSRF and production settings.'),
    ],
    'harborline-help-desk': [
      log('build', 'support-code', 'Retrieval code', 'Python source for indexing help articles and BM25 scoring',
        'Retrieval code: articles are indexed by title, keywords and passage, then scored with BM25.'),
      tests('support', 'Eleven passing tests for the help desk assistant',
        'Tests check that answers quote the cited passage and that unknown questions get no invented sources.'),
    ],
    'giving-ops': [
      log('build', 'giving-code', 'Scheduler code', 'TypeScript source that queues due monthly gifts without creating duplicates',
        'Scheduler code: a unique key on each gift and date means a rerun never queues the same payment twice.'),
      tests('giving', 'Six passing Node.js tests for the Giving Ops scheduler',
        'Tests include reopening an interrupted run without a second capture, and a clean shutdown on SIGTERM.'),
    ],
    'dispatch-desk': [
      log('build', 'dispatch-code', 'State machine code', 'Python source for delivery status transitions and recipient code checks',
        'State machine code: only the assigned driver can update a delivery, and delivery needs the recipient’s code.'),
      tests('dispatch', 'Thirteen passing tests for Dispatch Desk',
        'Tests cover the audit trail, competing retries, form verification, security headers and shutdown.'),
    ],
    'grant-desk': [
      log('build', 'grant-code', 'Validation code', 'JavaScript source that validates a grant draft before publishing',
        'Validation code: required fields, length limits, URL slugs and date order are checked before a draft is published.'),
      tests('grant', 'Four passing Node.js tests for Grant Desk',
        'Tests check that publishing and migration keep live pages and old links working, and that cross-site posts are refused.'),
    ],
  };
  for (const [id, slides] of Object.entries(buildLog)) {
    window.PORTFOLIO_GALLERIES[id] = [...(window.PORTFOLIO_GALLERIES[id] || []), ...slides];
  }
})();
