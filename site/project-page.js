// Permanent project pages (projects/<slug>/): mount the project's live demo, if it has one.
(() => {
  function start() {
    for (const holder of document.querySelectorAll('[data-demo]')) {
      try {
        window.PortfolioDemos.mount(holder, holder.dataset.demo, { base: '../../' });
      } catch {
        const message = document.createElement('p');
        message.className = 'demo-status demo-status--error';
        message.textContent = 'This demo could not start in your browser.';
        holder.replaceChildren(message);
      }
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
