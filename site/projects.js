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
          "url": "https://github.com/FarhanAli-98/medic/tree/main/projects/applied-ml#run-locally"
        },
        {
          "label": "Read the project",
          "url": "https://github.com/FarhanAli-98/medic/blob/main/projects/applied-ml/docs/agriculture.md"
        },
        {
          "label": "View source",
          "url": "https://github.com/FarhanAli-98/medic/blob/main/projects/applied-ml/ml_suite/forecast.py"
        },
        {
          "label": "Model and holdout",
          "url": "https://github.com/FarhanAli-98/medic/blob/main/projects/applied-ml/models/crop.json"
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
      id: 'investment-wallet',
      title: 'Crescent Ledger',
      category: 'Mobile',
      status: 'Runnable project',
      description: 'A Flutter investment wallet for tracking cash, holdings, and account activity.',
      detail: 'Record test transactions and reconcile cash and holdings against the activity feed. The local ledger uses exact minor-unit amounts to keep balances consistent.',
      stack: ['Flutter', 'Dart', 'Money modeling', 'Widget tests'],
      image: null,
      alt: '',
      links: [{ label: 'Source & run instructions', url: source('projects/investment-wallet') }],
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
    {
      id: 'fusion-torch',
      title: 'Fusion · Flutter and Android Torch',
      category: 'Mobile',
      status: 'Public source project',
      description: 'A Flutter app for controlling the Android flashlight.',
      detail: 'The Flutter UI calls native Kotlin code to switch the device torch on and off.',
      stack: ['Flutter', 'Dart', 'Kotlin', 'Android'],
      image: null,
      alt: '',
      links: [{ label: 'GitHub source', url: 'https://github.com/FarhanAli-98/fusion' }],
    },
  ];
})();
