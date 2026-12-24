// Runs the traffic sign detector off the main thread so the page stays responsive.
importScripts('models.js');

let detector;

self.onmessage = async ({ data }) => {
  const { id, manifestUrl, weightsUrl, tensor } = data;
  try {
    if (!detector) {
      const [manifest, buffer] = await Promise.all([
        fetch(manifestUrl).then(response => { if (!response.ok) throw new Error(`Detector manifest: HTTP ${response.status}`); return response.json(); }),
        fetch(weightsUrl).then(response => { if (!response.ok) throw new Error(`Detector weights: HTTP ${response.status}`); return response.arrayBuffer(); }),
      ]);
      if (buffer.byteLength !== manifest.bytes) throw new Error('The detector weights are incomplete.');
      detector = { manifest, buffer };
    }
    const started = performance.now();
    const { data: grid, shape } = self.PortfolioModels.runTrafficCnn(detector.manifest, detector.buffer, tensor);
    self.postMessage({ id, grid, shape, elapsed: performance.now() - started }, [grid.buffer]);
  } catch (error) {
    self.postMessage({ id, error: String(error?.message || error) });
  }
};
