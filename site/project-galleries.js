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
})();
