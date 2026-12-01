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
});

if (typeof module !== 'undefined') {
  module.exports = projectPermalinks;
} else {
  const params = new URLSearchParams(window.location.search);
  const id = params.get('project');
  if (Object.hasOwn(projectPermalinks, id) && params.get('view') !== 'interactive') {
    window.location.replace(new URL(`projects/${projectPermalinks[id]}/`, window.location.href));
  }
}
