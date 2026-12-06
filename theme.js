(() => {
  const key = 'endless-summer-theme';
  const preference = window.matchMedia('(prefers-color-scheme: dark)');
  let override = null;
  try {
    override = localStorage.getItem(key);
  } catch {}
  let button;

  function apply() {
    const dark = override === 'dark' || (override !== 'light' && preference.matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    document.querySelector('meta[name="theme-color"]').content = dark ? '#18191d' : '#ffffff';
    if (button) {
      button.setAttribute('aria-pressed', String(dark));
      button.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
    }
  }

  apply();
  preference.addEventListener('change', apply);
  window.addEventListener('storage', (event) => {
    if (event.key === key || event.key === null) {
      override = event.newValue;
      apply();
    }
  });
  document.addEventListener('DOMContentLoaded', () => {
    button = document.getElementById('theme-toggle');
    button.hidden = false;
    apply();
    button.addEventListener('click', () => {
      override = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem(key, override);
      } catch {}
      apply();
    });
  });
})();
