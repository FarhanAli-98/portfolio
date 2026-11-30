window.PORTFOLIO_STORIES = {
  "ml-crop": {
    "layout": "analysis",
    "color": "#98e6a6",
    "heading": "How it works",
    "points": [
      [
        "Data",
        "Annual cereal yields from the World Bank and FAO."
      ],
      [
        "Model",
        "Lagged harvests and five-year trends feed a Ridge model."
      ],
      [
        "Measured result",
        "235 kg/ha mean absolute error on the holdout. Last year’s yield alone gave 284 kg/ha."
      ]
    ]
  },
  "ml-energy": {
    "layout": "map",
    "color": "#ffce7b",
    "heading": "How it works",
    "points": [
      [
        "Data",
        "Ten-minute meter readings from one monitored UCI household."
      ],
      [
        "Model",
        "Hourly aggregates and earlier readings forecast the next hour."
      ],
      [
        "Measured result",
        "181 Wh mean absolute error on 624 holdout hours, compared with 188 Wh from repeating the last hour."
      ]
    ]
  },
  "ml-traffic": {
    "layout": "review",
    "color": "#70e6df",
    "heading": "How it works",
    "points": [
      [
        "Data",
        "900 annotated full-scene images from the German Traffic Sign Detection Benchmark."
      ],
      [
        "Model",
        "Single-stage CNN predicts sign families, locations, and confidence on a grid."
      ],
      [
        "Output",
        "An annotated photo with bounding boxes. The model card shows held-out precision and recall."
      ]
    ]
  },
  "ml-face": {
    "layout": "system",
    "color": "#c8b4ff",
    "heading": "How it works",
    "points": [
      [
        "Enroll",
        "Use two to six labeled photos of each consenting adult."
      ],
      [
        "Compare",
        "Score the photo against local profile vectors and reject uncertain matches."
      ],
      [
        "Privacy",
        "Photos stay on the local machine in memory. Profiles can be deleted from the SQLite gallery."
      ]
    ]
  },
  "ml-fashion": {
    "layout": "gallery",
    "color": "#ffbda9",
    "heading": "How it works",
    "points": [
      [
        "Data",
        "The published model was trained on UCI purchase records. The H&M training adapter accepts catalog and transaction CSVs."
      ],
      [
        "Model",
        "Sparse item-to-item similarities and a popularity fallback power the ranking."
      ],
      [
        "Measured result",
        "43.4% recall@12 on 144 eligible shoppers. Popularity achieved 46.8% on the same split."
      ]
    ]
  },
  "sukuk-capital": {
    "layout": "app",
    "color": "#90d5b3",
    "heading": "From funding to portfolio activity",
    "points": [
      [
        "Browse",
        "Compare Sukuk opportunities and inspect the terms before investing."
      ],
      [
        "Fund",
        "Connect the Flutter wallet to payment and custodian banking workflows."
      ],
      [
        "Release",
        "Maintain the app’s release pipeline with GitHub Actions and Shorebird."
      ]
    ]
  },
  "entertainment": {
    "layout": "app",
    "color": "#ee94b4",
    "heading": "The member experience",
    "points": [
      [
        "Discover",
        "Browse offers for dining, shopping, and travel."
      ],
      [
        "Redeem",
        "Follow the offer and coupon flows I helped develop and maintain."
      ],
      [
        "Release",
        "Support application service integration and reliability fixes."
      ]
    ]
  },
  "quit-must": {
    "layout": "app",
    "color": "#b7aaff",
    "heading": "AI on the device",
    "points": [
      [
        "Classify",
        "Connect image-model outputs to Flutter screens."
      ],
      [
        "Run in the background",
        "Integrate prediction results with background processing."
      ],
      [
        "See the app",
        "The published Google Play listing includes the performance report shown here."
      ]
    ]
  },
  "bespokely": {
    "layout": "app",
    "color": "#e4bb93",
    "heading": "A platform for guest experiences",
    "points": [
      [
        "Configure",
        "Reuse Flutter building blocks across hospitality experiences."
      ],
      [
        "Connect",
        "Integrate application APIs, payment services, and third-party features."
      ],
      [
        "Art Hotel",
        "The gallery shows the published Art Hotel guest app."
      ]
    ]
  },
  "letterbird": {
    "layout": "app",
    "color": "#e5bc8b",
    "heading": "From writing to delivery",
    "points": [
      [
        "Write",
        "Choose a pen pal, then write a letter or pick a postcard."
      ],
      [
        "Send",
        "Choose an envelope and stamp. The letter arrives after a delivery delay."
      ],
      [
        "Collect",
        "Save stamps and see where your letters have traveled on the mail map."
      ]
    ]
  },
  "investment-wallet": {
    "layout": "app",
    "color": "#89c8bd",
    "heading": "Reconcile the wallet ledger",
    "points": [
      [
        "Deposit",
        "Record a test deposit and check the available balance."
      ],
      [
        "Allocate",
        "Allocate the balance to test holdings using exact minor units."
      ],
      [
        "Reconcile",
        "Compare the activity feed with cash and holdings."
      ]
    ]
  },
  "kynami": {
    "layout": "system",
    "color": "#acdb89",
    "heading": "Recurring donation processing",
    "points": [
      [
        "Donation",
        "Capture gift details and recurring preferences in the mobile flow."
      ],
      [
        "Scheduled job",
        "Process due subscriptions with TypeScript Cloud Functions."
      ],
      [
        "Subscription",
        "Connect payment events back to the subscription record."
      ]
    ]
  },
  "devex-delivery": {
    "layout": "workflow",
    "color": "#91d5f4",
    "heading": "A driver’s order lifecycle",
    "points": [
      [
        "Order status",
        "Integrate order and driver status with the app’s API."
      ],
      [
        "Confirmation",
        "Support the driver’s delivery completion workflow."
      ],
      [
        "Release",
        "Test and release changes to the mobile app."
      ]
    ]
  },
  "flutter-product-assessment": {
    "layout": "system",
    "color": "#9fbcff",
    "heading": "Inside the Flutter assessment",
    "points": [
      [
        "State",
        "Manage product-listing state with Riverpod."
      ],
      [
        "Network",
        "Use Dio for requests, including product deletion."
      ],
      [
        "Environments",
        "Separate development, staging, and production entry points."
      ]
    ]
  },
  "fusion-torch": {
    "layout": "system",
    "color": "#f2d08c",
    "heading": "Follow the native call",
    "points": [
      [
        "Flutter",
        "Tap the switch in the app interface."
      ],
      [
        "Platform bridge",
        "Call the native Kotlin implementation."
      ],
      [
        "Android",
        "Turn the device flashlight on or off."
      ]
    ]
  }
};
