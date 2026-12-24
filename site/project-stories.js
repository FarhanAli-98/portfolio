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
  "ml-transaction-review": {
    "layout": "analysis",
    "color": "#9cc2ff",
    "heading": "How it works",
    "points": [
      [
        "Data",
        "3,600 simulated wallet records in time order, with gradual shifts in device novelty and attempt counts."
      ],
      [
        "Model",
        "Scaled logistic regression with a threshold set on a validation window for a 12% review budget."
      ],
      [
        "Measured result",
        "On 720 held-out records the queue held 15.6% of activity and found 55% of the simulated positives, with 0.79 ROC AUC. The results apply to the simulation only."
      ]
    ]
  },
  "ml-delivery-eta": {
    "layout": "analysis",
    "color": "#ffc98f",
    "heading": "How it works",
    "points": [
      [
        "Data",
        "2,400 simulated deliveries with gradual drift and noise that varies by route."
      ],
      [
        "Model",
        "Gradient-boosted 5%, 50%, and 95% quantiles, widened by split conformal calibration."
      ],
      [
        "Measured result",
        "85% coverage with a 26.9-minute average window and 5.4-minute median error on 480 later deliveries. The baseline needed 68.8-minute windows and missed by 17.2 minutes."
      ]
    ]
  },
  "ml-inventory-forecast": {
    "layout": "analysis",
    "color": "#a6e3a1",
    "heading": "How it works",
    "points": [
      [
        "Data",
        "Synthetic daily demand with a weekly cycle and a slow upward trend."
      ],
      [
        "Model",
        "Autoregressive gradient boosting that forecasts seven days recursively."
      ],
      [
        "Measured result",
        "About 12% WAPE across 30 rolling origins, compared with 16% for a seasonal-naive forecast."
      ]
    ]
  },
  "ml-nearby-offers": {
    "layout": "map",
    "color": "#c7b6ff",
    "heading": "How it works",
    "points": [
      [
        "Retrieval",
        "Haversine distance keeps active offers within 5 km of the user."
      ],
      [
        "Ranking",
        "A pairwise logistic model learns how distance, discount, and category preference trade off."
      ],
      [
        "Measured result",
        "0.910 NDCG@5 for returning users, versus 0.886 for a hand-tuned heuristic and 0.362 for distance only. Cold-start users reach 0.530."
      ]
    ]
  },
  "visual-inspection": {
    "layout": "system",
    "color": "#8fd8ff",
    "heading": "How it works",
    "points": [
      [
        "Review",
        "Open the parcel sample or add an item with up to three photos, then record the decision."
      ],
      [
        "AI assistance",
        "An optional vision model suggests findings and evidence areas. Photos leave the machine only when you choose Analyze photos."
      ],
      [
        "Reliability",
        "Photos and records commit together, a lease prevents overlapping analysis, and a late result never overrides the reviewer."
      ]
    ]
  },
  "harborline-help-desk": {
    "layout": "system",
    "color": "#7fe3e0",
    "heading": "How it works",
    "points": [
      [
        "Retrieval",
        "BM25 ranks twelve synthetic help articles by title, keywords, and passage."
      ],
      [
        "Abstention",
        "Weak, off-topic, or close matches trigger a clarifying question instead of a guess."
      ],
      [
        "Citations",
        "Accepted answers quote the source passage verbatim and link to the article."
      ]
    ]
  },
  "giving-ops": {
    "layout": "system",
    "color": "#8ff0b8",
    "heading": "How it works",
    "points": [
      [
        "Scheduler",
        "One installment per subscription and due date, anchored to a UTC day and clamped to shorter months."
      ],
      [
        "Declines",
        "Temporary declines retry with bounded exponential backoff. A permanent decline needs a replacement method."
      ],
      [
        "Idempotency",
        "Attempts persist before the gateway call, so a crash resumes the same charge instead of creating a second one."
      ]
    ]
  },
  "dispatch-desk": {
    "layout": "system",
    "color": "#ffb68a",
    "heading": "How it works",
    "points": [
      [
        "State rules",
        "Each action is allowed only from its required status, and repeated or out-of-order actions are rejected."
      ],
      [
        "Handoff",
        "The assigned driver confirms delivery with the recipient’s code, stored as a salted digest."
      ],
      [
        "Audit",
        "Every status change and its activity entry commit in one SQLite transaction."
      ]
    ]
  },
  "grant-desk": {
    "layout": "system",
    "color": "#ffd27a",
    "heading": "How it works",
    "points": [
      [
        "Migration",
        "Import up to 50 legacy records as drafts. One invalid record blocks the batch."
      ],
      [
        "Publishing",
        "Required fields and date rules gate publication, and previews show unsaved edits."
      ],
      [
        "Redirects",
        "Old slugs and legacy paths redirect permanently to the current page."
      ]
    ]
  },
  "crescent-ledger": {
    "layout": "system",
    "color": "#9fe0b1",
    "heading": "Inside the wallet",
    "points": [
      [
        "Money",
        "Immutable domain types keep every amount in integer fils."
      ],
      [
        "Ledger",
        "Deposits and allocations update the balance, holdings, and history together."
      ],
      [
        "Tests",
        "Amount limits, insufficient funds, allocation totals, and phone and desktop interactions."
      ]
    ]
  }
};
