(function () {
  var STORAGE_KEY = 'ctrlfreak-theme';
  var root = document.documentElement;

  function getCurrentTheme() {
    return root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  }

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (e) {}
    syncToggleButtons(theme);
  }

  function syncToggleButtons(theme) {
    var isLight = theme === 'light';
    var buttons = document.querySelectorAll('.theme-toggle-btn');
    for (var i = 0; i < buttons.length; i++) {
      var btn = buttons[i];
      btn.setAttribute('aria-pressed', isLight ? 'true' : 'false');
      btn.setAttribute(
        'aria-label',
        isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode'
      );
      btn.setAttribute(
        'title',
        isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode'
      );
      var label = btn.querySelector('.theme-toggle-label');
      if (label) {
        label.textContent = isLight ? 'Light' : 'Dark';
      }
    }
  }

  function initThemeToggle() {
    var current = getCurrentTheme();
    syncToggleButtons(current);

    var buttons = document.querySelectorAll('.theme-toggle-btn');
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener('click', function () {
        var next = getCurrentTheme() === 'light' ? 'dark' : 'light';
        applyTheme(next);
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initThemeToggle);
  } else {
    initThemeToggle();
  }
})();
