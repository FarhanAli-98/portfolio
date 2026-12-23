// Public project IDs are used in CVs and shared links. Keep aliases when moving a page.
const projectPermalinks = Object.freeze({
  'ml-crop': 'agriculture-yield-forecasting',
  'ml-energy': 'energy-consumption-prediction',
  'ml-traffic': 'traffic-sign-detection',
  'ml-face': 'facial-recognition',
  'ml-fashion': 'fashion-recommendations',
  'sukuk-capital': 'sukuk-capital',
  entertainment: 'entertainment',
  'quit-must': 'quit-must',
  bespokely: 'bespokely',
  letterbird: 'letterbird',
  kynami: 'kynami',
  'devex-delivery': 'devex-delivery',
  'flutter-product-assessment': 'flutter-product-assessment',
  // Added December 2026. Existing entries above are linked from CVs: never rename them.
  'ml-transaction-review': 'transaction-review-lab',
  'ml-delivery-eta': 'delivery-eta-intervals',
  'ml-inventory-forecast': 'inventory-demand-forecasting',
  'ml-nearby-offers': 'nearby-offers-recommender',
  'visual-inspection': 'visual-inspection-returns',
  'harborline-help-desk': 'harborline-help-desk',
  'giving-ops': 'giving-ops',
  'dispatch-desk': 'dispatch-desk',
  'grant-desk': 'grant-desk',
  'crescent-ledger': 'crescent-ledger',
});

if (typeof module !== 'undefined') {
  module.exports = projectPermalinks;
} else {
  window.PORTFOLIO_PERMALINKS = projectPermalinks;
  const params = new URLSearchParams(window.location.search);
  const id = params.get('project');
  if (Object.hasOwn(projectPermalinks, id) && params.get('view') !== 'interactive') {
    window.location.replace(new URL(`projects/${projectPermalinks[id]}/`, window.location.href));
  }
}
