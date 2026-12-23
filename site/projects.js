(() => {
  const repository = 'https://github.com/FarhanAli-98/medic';
  const raw = 'https://raw.githubusercontent.com/FarhanAli-98/medic/main';
  const source = (path) => `${repository}/tree/main/${path}`;
  const document = (path) => `${repository}/blob/main/${path}`;
  const projectImage = (path) => `${raw}/${path}`;
  window.PORTFOLIO_PROJECTS = [
    {
      "id": "ml-crop",
      "title": "Predictive Modeling for Agriculture",
      "category": "AI & Data",
      "status": "Runnable project",
      "description": "Forecast next year’s cereal yield from past harvests across 24 countries.",
      "detail": "A Ridge model estimates yield by country in kilograms per hectare. It uses five years of production history and shows a range calibrated against earlier forecast errors.",
      "stack": [
        "Python",
        "scikit-learn",
        "World Bank",
        "Time-series evaluation"
      ],
      "image": "assets/ml/crop-cover.webp",
      "alt": "Pakistan’s observed and forecast cereal yields, with an uncertainty band",
      "links": [
        {
          "label": "Run locally",
          "url": "https://github.com/FarhanAli-98/medic/tree/agriculture-yield-forecasting#run-locally"
        },
        {
          "label": "Read the project",
          "url": "https://github.com/FarhanAli-98/medic/blob/agriculture-yield-forecasting/docs/agriculture.md"
        },
        {
          "label": "View source",
          "url": "https://github.com/FarhanAli-98/medic/blob/agriculture-yield-forecasting/ml_suite/forecast.py"
        },
        {
          "label": "Model and holdout",
          "url": "https://github.com/FarhanAli-98/medic/blob/agriculture-yield-forecasting/models/crop.json"
        }
      ]
    },
    {
      "id": "ml-energy",
      "title": "Energy Consumption Prediction",
      "category": "AI & Data",
      "status": "Runnable project",
      "description": "Estimate the next hour of household appliance demand from recent readings.",
      "detail": "The model combines usage lags, the hour of day, day of week, and prior temperatures. Change the inputs and compare the forecast with recorded energy use.",
      "stack": [
        "Python",
        "pandas",
        "Ridge regression",
        "UCI Energy"
      ],
      "image": "assets/ml/energy-cover.webp",
      "alt": "Predicted and measured appliance usage over 48 holdout hours",
      "links": [
        {
          "label": "Run locally",
          "url": "https://github.com/FarhanAli-98/medic/tree/main/projects/applied-ml#run-locally"
        },
        {
          "label": "Read the project",
          "url": "https://github.com/FarhanAli-98/medic/blob/main/projects/applied-ml/docs/energy.md"
        },
        {
          "label": "View source",
          "url": "https://github.com/FarhanAli-98/medic/blob/main/projects/applied-ml/ml_suite/forecast.py"
        },
        {
          "label": "Model and holdout",
          "url": "https://github.com/FarhanAli-98/medic/blob/main/projects/applied-ml/models/energy.json"
        }
      ]
    },
    {
      "id": "ml-traffic",
      "title": "Traffic Sign Detection",
      "category": "AI & Data",
      "status": "Runnable project",
      "description": "Find signs in full road images and draw boxes around the model’s detections.",
      "detail": "A PyTorch CNN learns locations and four families of German traffic signs. The exported ONNX model runs locally on a benchmark road image or a JPG, PNG, or WebP you upload.",
      "stack": [
        "PyTorch",
        "CNN",
        "ONNX",
        "Computer vision"
      ],
      "image": "assets/ml/traffic-cover.webp",
      "alt": "German road scene with traffic sign detections drawn by the model",
      "links": [
        {
          "label": "Run locally",
          "url": "https://github.com/FarhanAli-98/medic/tree/main/projects/applied-ml#run-locally"
        },
        {
          "label": "Read the project",
          "url": "https://github.com/FarhanAli-98/medic/blob/main/projects/applied-ml/docs/traffic.md"
        },
        {
          "label": "View source",
          "url": "https://github.com/FarhanAli-98/medic/blob/main/projects/applied-ml/ml_suite/traffic.py"
        },
        {
          "label": "ONNX model",
          "url": "https://github.com/FarhanAli-98/medic/blob/main/projects/applied-ml/models/traffic.onnx"
        }
      ]
    },
    {
      "id": "ml-face",
      "title": "Facial Recognition with Supervised Learning",
      "category": "AI & Data",
      "status": "Runnable project",
      "description": "Train a local gallery from labeled photos, then check a new photo for a match.",
      "detail": "YuNet and SFace detect and encode a consenting face. A supervised nearest-centroid gallery compares it with enrolled profiles and can return an unknown result.",
      "stack": [
        "OpenCV",
        "YuNet",
        "SFace",
        "ONNX",
        "SQLite"
      ],
      "image": "assets/ml/face-cover.webp",
      "alt": "Local recognition flow from facial landmarks to an enrolled label or unknown",
      "links": [
        {
          "label": "Run locally",
          "url": "https://github.com/FarhanAli-98/medic/tree/main/projects/applied-ml#run-locally"
        },
        {
          "label": "Read the project",
          "url": "https://github.com/FarhanAli-98/medic/blob/main/projects/applied-ml/docs/face.md"
        },
        {
          "label": "View source",
          "url": "https://github.com/FarhanAli-98/medic/blob/main/projects/applied-ml/ml_suite/face.py"
        },
        {
          "label": "Encoder weights",
          "url": "https://github.com/FarhanAli-98/medic/blob/main/projects/applied-ml/models/sface.onnx"
        }
      ]
    },
    {
      "id": "ml-fashion",
      "title": "H&M Personalized Fashion Recommendations",
      "category": "AI & Data",
      "status": "Runnable project",
      "description": "Turn a few catalog selections into a ranked list learned from shopping patterns.",
      "detail": "The public model learns from licensed UCI apparel and accessory transactions. A local adapter trains the same pipeline with the official H&M Kaggle files once you have authorized access.",
      "stack": [
        "Python",
        "SciPy sparse matrices",
        "Collaborative filtering",
        "Top-K evaluation"
      ],
      "image": "assets/ml/fashion-ranking.webp",
      "alt": "Ranked fashion and accessory suggestions from real UCI purchases",
      "links": [
        {
          "label": "Run locally",
          "url": "https://github.com/FarhanAli-98/medic/tree/main/projects/applied-ml#run-locally"
        },
        {
          "label": "Read the project",
          "url": "https://github.com/FarhanAli-98/medic/blob/main/projects/applied-ml/docs/fashion.md"
        },
        {
          "label": "View source",
          "url": "https://github.com/FarhanAli-98/medic/blob/main/projects/applied-ml/ml_suite/fashion.py"
        },
        {
          "label": "UCI-trained model",
          "url": "https://github.com/FarhanAli-98/medic/blob/main/projects/applied-ml/models/fashion.json"
        }
      ]
    },
    {
      id: 'ml-transaction-review',
      title: 'Transaction Review Lab',
      category: 'AI & Data',
      status: 'Lab experiment',
      description: 'Rank synthetic wallet activity for a limited manual-review queue, and explain every score.',
      detail: 'Logistic regression fits on the first 2,160 of 3,600 chronological records. A validation window sets the threshold for a 12% review budget, and an untouched final window reports precision, recall, and ROC AUC. Each score lists the inputs that raised or lowered it. The labels come from an explicit simulation.',
      stack: ['Python', 'NumPy', 'scikit-learn', 'Logistic regression'],
      image: 'assets/transaction-review-preview.webp',
      alt: 'Transaction Review Lab with a 92.7% review score and the feature contributions behind it',
      links: [
        { label: 'Run locally', url: source('projects/transaction-review#run-locally') },
        { label: 'View source', url: document('projects/transaction-review/risk_review.py') },
        { label: 'Evaluation notes', url: document('projects/transaction-review/README.md#evaluation') },
      ],
    },
    {
      id: 'ml-delivery-eta',
      title: 'Delivery ETA with Prediction Intervals',
      category: 'AI & Data',
      status: 'Lab experiment',
      description: 'Predict delivery times with an arrival window, then check that window against later deliveries.',
      detail: 'Gradient-boosted quantile regressors learn from earlier simulated deliveries. Split conformal calibration on a separate time window adjusts the interval, and the final 480 deliveries measure coverage, width, and error against a historical-median baseline. No real customer or GPS data is used.',
      stack: ['Python', 'scikit-learn', 'Quantile regression', 'Conformal prediction'],
      image: 'assets/projects/delivery-eta.webp',
      alt: 'Estimated delivery times with prediction intervals beside actual durations for fourteen holdout deliveries',
      links: [
        { label: 'Run locally', url: source('projects/delivery-eta#run-locally') },
        { label: 'View source', url: document('projects/delivery-eta/eta.py') },
        { label: 'Tests', url: document('projects/delivery-eta/test_eta.py') },
      ],
    },
    {
      id: 'ml-inventory-forecast',
      title: 'Inventory Demand Forecasting',
      category: 'AI & Data',
      status: 'Lab experiment',
      description: 'Forecast a week of daily demand and turn it into a reorder quantity.',
      detail: 'An autoregressive gradient-boosting model predicts seven days recursively from 1-, 7-, 14-, and 28-day lags. A rolling-origin backtest refits at each origin on earlier days only and compares a seasonal-naive baseline. The forecast then feeds an illustrative reorder from on-hand stock, inbound units, and a safety buffer. Demand is synthetic.',
      stack: ['Python', 'scikit-learn', 'Time series', 'Rolling-origin backtest'],
      image: 'assets/projects/inventory-forecast.webp',
      alt: 'Recent daily demand, seven forecast days, and the resulting reorder quantity',
      links: [
        { label: 'Run locally', url: source('projects/inventory-forecast#run-locally') },
        { label: 'View source', url: document('projects/inventory-forecast/forecast.py') },
        { label: 'Backtest', url: document('projects/inventory-forecast/backtest.py') },
      ],
    },
    {
      id: 'ml-nearby-offers',
      title: 'Nearby Offers Recommender',
      category: 'AI & Data',
      status: 'Lab experiment',
      description: 'Filter offers within 5 km, then rank them with a learned preference model.',
      detail: 'Active offers are filtered by Haversine distance, then ranked by a pairwise logistic preference model over distance, discount, and category preference. Held-out returning and cold-start users are evaluated separately with NDCG@5 and recall@5 against distance-only and heuristic ranking. Relevance labels are simulated.',
      stack: ['Python', 'scikit-learn', 'Learning to rank', 'Geospatial filtering'],
      image: 'assets/projects/nearby-offers.webp',
      alt: 'Map of offers within five kilometers of a user, with the five top-ranked offers numbered',
      links: [
        { label: 'Run locally', url: source('projects/nearby-offers#run-locally') },
        { label: 'View source', url: document('projects/nearby-offers/ranker.py') },
        { label: 'Evaluation', url: document('projects/nearby-offers/evaluate.py') },
      ],
    },
    {
      id: 'visual-inspection',
      title: 'Visual Inspection for Returns',
      category: 'Web & Backend',
      status: 'Runnable project',
      description: 'A local workspace for reviewing return photos, with optional AI findings and a human decision.',
      detail: 'Add a returned item with up to three photos, inspect the evidence, and record the reviewer’s decision in SQLite. An optional OpenAI vision adapter suggests visible findings and approximate evidence areas. Photos and records commit together, and the reviewer’s decision stays authoritative even if an analysis finishes later.',
      stack: ['Python', 'Flask', 'SQLite', 'OpenAI vision (optional)'],
      image: 'assets/projects/visual-inspection.webp',
      alt: 'Visual Inspection for Returns workspace showing a parcel case ready for review',
      links: [
        { label: 'Run locally', url: source('projects/visual-inspection#run-locally') },
        { label: 'View source', url: source('projects/visual-inspection/returns_review') },
        { label: 'Architecture', url: document('projects/visual-inspection/README.md#architecture') },
      ],
    },
    {
      id: 'harborline-help-desk',
      title: 'Harborline Help Desk',
      category: 'Web & Backend',
      status: 'Runnable project',
      description: 'A support assistant that answers only from cited help articles, and asks for clarification otherwise.',
      detail: 'BM25 ranks twelve synthetic help articles. A match must contain topic-specific evidence, cover enough of the question, and clearly lead the next result. Otherwise the assistant asks for a more specific question. Accepted answers quote the passage verbatim and link to its source. It runs offline on the Python standard library.',
      stack: ['Python', 'BM25', 'Extractive answers', 'Standard library'],
      image: 'assets/harborline-preview.webp',
      alt: 'Harborline Help Desk answering a question with a quoted passage and its source article',
      links: [
        { label: 'Run locally', url: source('projects/support-assistant#run') },
        { label: 'View source', url: document('projects/support-assistant/support.py') },
        { label: 'Knowledge base', url: document('projects/support-assistant/knowledge.json') },
      ],
    },
    {
      id: 'giving-ops',
      title: 'Giving Ops',
      category: 'Web & Backend',
      status: 'Runnable project',
      description: 'A recurring-donation scheduler that retries declines without charging anyone twice.',
      detail: 'Five synthetic subscriptions fund three fictional campaigns. The scheduler persists each attempt before calling a simulated gateway and uses the attempt ID as the idempotency key. Temporary declines back off exponentially, and a restart between the gateway receipt and the ledger update reconciles the same charge.',
      stack: ['TypeScript', 'Node.js 24', 'SQLite', 'Idempotent jobs'],
      image: 'assets/projects/giving-ops.webp',
      alt: 'Giving Ops dashboard with collected total, retries, and the gift ledger',
      links: [
        { label: 'Run locally', url: source('projects/giving-ops#start-locally') },
        { label: 'View source', url: source('projects/giving-ops') },
        { label: 'Processing model', url: document('projects/giving-ops/README.md#processing-model') },
      ],
    },
    {
      id: 'dispatch-desk',
      title: 'Dispatch Desk',
      category: 'Web & Backend',
      status: 'Runnable project',
      description: 'Delivery dispatch where drivers confirm each handoff with a recipient code and every action is audited.',
      detail: 'A dispatcher adds deliveries and assigns drivers. The assigned driver records pickup, reports a failed attempt, or confirms the handoff with the recipient’s code. Each status change and its activity entry commit in one SQLite transaction, out-of-order actions are rejected, and codes are stored as salted digests.',
      stack: ['Python', 'SQLite', 'HTML/CSS', 'Standard library'],
      image: 'assets/projects/dispatch-desk.webp',
      alt: 'Dispatch Desk delivery queue with driver assignment and confirmation',
      links: [
        { label: 'Run locally', url: source('projects/dispatch-ops#run-locally') },
        { label: 'View source', url: source('projects/dispatch-ops') },
        { label: 'Rules and persistence', url: document('projects/dispatch-ops/README.md#rules-and-persistence') },
      ],
    },
    {
      id: 'grant-desk',
      title: 'Grant Desk',
      category: 'Web & Backend',
      status: 'Runnable project',
      description: 'A small CMS that publishes grant opportunities and keeps legacy URLs redirecting.',
      detail: 'Import a legacy funding directory as drafts, preview unsaved edits, and publish once the required fields and dates validate. Old slugs and legacy paths redirect permanently. Revision checks stop stale tabs from overwriting newer work, and a saved edit leaves the live page unchanged until the next publication.',
      stack: ['Node.js', 'JavaScript', 'HTML/CSS', 'JSON store'],
      image: 'assets/projects/grant-desk.webp',
      alt: 'Grant Desk content library with publishing status and legacy redirects',
      links: [
        { label: 'Run locally', url: source('projects/grant-cms#run-locally') },
        { label: 'View source', url: source('projects/grant-cms') },
        { label: 'Import format', url: document('projects/grant-cms/README.md#import-format-and-storage') },
      ],
    },
    {
      id: 'sukuk-capital',
      title: 'Sukuk Capital',
      category: 'Mobile',
      status: 'Published app',
      description: 'An investment app for discovering Sukuk opportunities and managing a portfolio.',
      detail: 'I led Flutter architecture and development across wallet and portfolio workflows, PayFort and custodian banking integrations, and release automation with GitHub Actions and Shorebird.',
      stack: ['Flutter', 'Dart', 'PayFort', 'Banking APIs', 'GitHub Actions', 'Shorebird'],
      image: 'https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/ac/6d/6f/ac6d6f81-7aa8-9993-d735-159bcb97bd3c/3241dd0b-3cb3-4c54-a690-79b157d5b7b8_5_5_5.png/392x696bb.png',
      alt: 'Official Sukuk Capital App Store screenshot with investment opportunities',
      links: [
        { label: 'App Store', url: 'https://apps.apple.com/us/app/id1664435903' },
        { label: 'Google Play', url: 'https://play.google.com/store/apps/details?id=com.sukuk.live' },
        { label: 'Case study', url: document('docs/case-studies.md#sukuk-capital--investment-app-and-release-engineering') },
      ],
    },
    {
      id: 'entertainment',
      title: 'Entertainment · Discover More',
      category: 'Mobile',
      status: 'Published app',
      description: 'A membership app for dining, shopping, and travel offers in Australia and New Zealand.',
      detail: 'I developed and maintained mobile offers and coupon features, integrated application services, and improved reliability through testing and release fixes. The store uses the slogan Play, Dine & Save.',
      stack: ['Mobile app', 'Offers', 'API integration', 'Testing'],
      image: 'https://is1-ssl.mzstatic.com/image/thumb/PurpleSource211/v4/37/74/fb/3774fb3d-f622-ad3e-770e-7f7912aa86fb/f74aee49-841e-4f4b-9f21-0e367a712158_Frame_1.png/392x696bb.png',
      alt: 'Official Entertainment App Store screenshot of the offers home feed',
      links: [
        { label: 'App Store', url: 'https://apps.apple.com/au/app/entertainment-discover-more/id840550967' },
        { label: 'Google Play', url: 'https://play.google.com/store/apps/details?id=com.entertainmentbook.aus' },
        { label: 'Screenshots & contribution', url: document('mobile-apps/README.md#entertainment') },
      ],
    },
    {
      id: 'quit-must',
      title: 'Quit Must',
      category: 'Mobile',
      status: 'Published app',
      description: 'An Android app that integrates on-device image classification into content filtering.',
      detail: 'I integrated model outputs into Flutter screens and supported real-time predictions and background processing. The app is listed on Google Play as Quit Adult Content.',
      stack: ['Flutter', 'Dart', 'On-device inference', 'Background services'],
      image: 'https://play-lh.googleusercontent.com/iAsjSc_8XerO-fgLfk6VMeKD8Ofr2mLdr1vKlf02xpXcC7MamwcDxGOLG1Tvgg2JEkiFubHHSi3LC6w9FVev=w600-h1000',
      alt: 'Official Quit Must Google Play screenshot showing the performance report',
      links: [
        { label: 'Google Play', url: 'https://play.google.com/store/apps/details?id=com.geeklone.quitmust' },
        { label: 'Screenshots & contribution', url: document('mobile-apps/README.md#quit-must') },
      ],
    },
    {
      id: 'bespokely',
      title: 'Bespokely',
      category: 'Mobile',
      status: 'Production case study',
      description: 'Configurable Flutter features for a hospitality platform serving guests and businesses.',
      detail: 'I built reusable Flutter components and integrated application APIs, payment services, and third-party features. Bespokely published Art Hotel as a guest app.',
      stack: ['Flutter', 'Dart', 'API integration', 'Payments'],
      image: 'https://is1-ssl.mzstatic.com/image/thumb/PurpleSource211/v4/c7/bb/a5/c7bba5ab-b20d-ad15-5aad-e96632a1545c/Art-Hotel__U007c_Home.png/320x480bb.jpg',
      alt: 'Official App Store image of Art Hotel, a guest app published by Bespokely',
      links: [
        { label: 'Product site', url: 'https://bespokely.io/' },
        { label: 'Art Hotel on the App Store', url: 'https://apps.apple.com/us/app/art-hotel/id6746202680' },
        { label: 'Company app on Google Play', url: 'https://play.google.com/store/apps/details?id=com.bespokely.app' },
        { label: 'Case study', url: document('docs/case-studies.md#bespokely--configurable-hospitality-features') },
      ],
    },
    {
      id: 'letterbird',
      title: 'Letterbird',
      category: 'Mobile',
      status: 'Published app',
      description: 'A pen-pal app for writing letters and postcards that arrive after a delivery delay.',
      detail: 'Letterbird pairs pen pals by language and interests. Writers can personalize their letters with paper, stamps, and envelopes. Slow Things publishes Letterbird for iOS, Android, and the web.',
      stack: ['iOS', 'Android', 'Web'],
      image: 'https://is1-ssl.mzstatic.com/image/thumb/PurpleSource211/v4/7a/2f/69/7a2f694c-4b2e-e321-dc88-9da3adc0ecb3/01-postbox.png/320x480bb.jpg',
      alt: 'Official Letterbird screenshot showing the postbox',
      links: [
        { label: 'Product site', url: 'https://letterbird.app/' },
        { label: 'App Store', url: 'https://apps.apple.com/us/app/letterbird-pen-pal-letters/id1636700830' },
        { label: 'Google Play', url: 'https://play.google.com/store/apps/details?id=com.letterbird.prod' },
        { label: 'Open on the web', url: 'https://web.letterbird.app/' },
      ],
    },
    {
      id: 'kynami',
      title: 'Kynami · Recurring Donations',
      category: 'Mobile',
      status: 'Production case study',
      description: 'Mobile donation and subscription features supported by scheduled backend work.',
      detail: 'I developed donation and recurring subscription workflows and implemented scheduled processing that connected payment events to subscription records.',
      stack: ['Flutter', 'TypeScript', 'Node.js', 'Firebase Cloud Functions'],
      image: null,
      alt: '',
      links: [
        { label: 'Case study', url: document('docs/case-studies.md#kynami--recurring-donations-and-scheduled-processing') },
        { label: 'Giving Ops source', url: source('projects/giving-ops') },
      ],
    },
    {
      id: 'devex-delivery',
      title: 'Devex IT · Delivery Workflows',
      category: 'Mobile',
      status: 'Production case study',
      description: 'Cross-platform mobile features for driver workflows and delivery confirmation.',
      detail: 'I worked on order status, driver updates, and delivery confirmations, including API integration, testing, and app releases. Dispatch Desk implements a separate delivery workflow with test orders.',
      stack: ['Cross-platform mobile', 'API integration', 'Delivery workflows', 'App releases'],
      image: null,
      alt: '',
      links: [
        { label: 'Case study', url: document('docs/case-studies.md#devex-it--delivery-tracking-and-driver-workflows') },
        { label: 'Dispatch Desk source', url: source('projects/dispatch-ops') },
      ],
    },
    {
      id: 'crescent-ledger',
      title: 'Crescent Ledger',
      category: 'Mobile',
      status: 'Runnable project',
      description: 'A Flutter investment wallet that keeps cash, sukuk holdings, and history reconciled in integer fils.',
      detail: 'Record a test deposit and allocate it to see the balance, holdings, and transaction history update together. Immutable domain types keep money in integer fils. Tests cover amount limits, insufficient funds, allocation totals, and interactions at phone and desktop widths. The in-memory ledger resets on restart.',
      stack: ['Flutter', 'Dart', 'Flutter Web', 'Widget tests'],
      image: 'assets/projects/crescent-ledger-concept.webp',
      alt: 'Interface concept with sample data: a portfolio balance and an income fund holding',
      links: [
        { label: 'Run locally', url: source('projects/investment-wallet#run') },
        { label: 'View source', url: source('projects/investment-wallet/lib') },
        { label: 'Tests', url: source('projects/investment-wallet/test') },
      ],
    },
    {
      id: 'flutter-product-assessment',
      title: 'Flutter Product Management Assessment',
      category: 'Mobile',
      status: 'Public source project',
      description: 'A Flutter technical assessment with product listing and deletion flows.',
      detail: 'The project uses Riverpod for state and Dio for the network layer. It separates development, staging, and production entry points.',
      stack: ['Flutter', 'Dart', 'Riverpod', 'Dio'],
      image: null,
      alt: '',
      links: [{ label: 'GitHub source', url: 'https://github.com/FarhanAli-98/assessment' }],
    },
  ];
})();
