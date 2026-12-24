// Local theme preview: a picker for comparing the themes in theme.css.
// It only runs on this computer (localhost) and is removed once a theme is chosen.
(function () {
  if (!/^(localhost|127\.0\.0\.1|\[::1\])$/.test(window.location.hostname)) return;
  var themes = [
    ['current', 'Current', 'Dark blue, as the live site is today'],
    ['paper', 'Paper', 'Warm light pages, serif headings, terracotta accent'],
    ['slate', 'Slate', 'Cool light pages, sans-serif, blue accent'],
    ['graphite', 'Graphite', 'Neutral dark, amber accent'],
  ];
  var key = 'portfolio-theme-preview';
  var root = document.documentElement;
  var known = function (name) { return themes.some(function (theme) { return theme[0] === name; }); };
  var current = function () { return root.getAttribute('data-theme') || 'current'; };
  var asked = new URLSearchParams(window.location.search).get('theme');
  var saved = null;
  try { saved = window.localStorage.getItem(key); } catch (error) { /* private mode */ }
  apply(known(asked) ? asked : known(saved) ? saved : 'current');

  function apply(name) {
    if (name === 'current') root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', name);
    try { window.localStorage.setItem(key, name); } catch (error) { /* private mode */ }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', getComputedStyle(root).getPropertyValue('--page').trim());
  }

  document.addEventListener('DOMContentLoaded', function () {
    var bar = document.createElement('div');
    bar.className = 'theme-preview';
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', 'Theme preview');
    var label = document.createElement('span');
    label.textContent = 'Theme';
    bar.appendChild(label);
    themes.forEach(function (theme) {
      var button = document.createElement('button');
      button.type = 'button';
      button.textContent = theme[1];
      button.title = theme[2];
      button.dataset.theme = theme[0];
      button.addEventListener('click', function () {
        apply(theme[0]);
        sync();
      });
      bar.appendChild(button);
    });
    function sync() {
      bar.querySelectorAll('button').forEach(function (button) {
        button.setAttribute('aria-pressed', String(button.dataset.theme === current()));
      });
    }
    sync();
    document.body.appendChild(bar);
  });
})();
