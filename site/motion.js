(() => {
  const root = document.documentElement;
  const button = document.querySelector('#motion-toggle');
  const label = document.querySelector('#motion-label');
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const key = 'portfolio-motion';
  let choice;
  try {
    choice = localStorage.getItem(key);
  } catch {
    // Motion controls are still available when browser storage is disabled.
  }

  function update() {
    const paused = choice ? choice === 'paused' : preference.matches;
    root.dataset.motion = paused ? 'paused' : 'running';
    label.textContent = paused ? 'Resume motion' : 'Pause motion';
    button.setAttribute('aria-pressed', String(paused));
  }

  button.addEventListener('click', () => {
    choice = root.dataset.motion === 'paused' ? 'running' : 'paused';
    try {
      localStorage.setItem(key, choice);
    } catch {
      // The in-page setting applies immediately.
    }
    update();
  });
  preference.addEventListener('change', update);
  update();
  button.hidden = false;
})();
