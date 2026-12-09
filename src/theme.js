(() => {
  const root = document.documentElement;
  const themeColors = document.querySelectorAll('meta[name="theme-color"]');

  function applyTheme(theme) {
    root.dataset.theme = theme;
    const active = [...themeColors].find(meta => meta.media === `(prefers-color-scheme: ${theme})`);
    for (const meta of themeColors) meta.content = active.dataset.color;
  }

  for (const meta of themeColors) meta.dataset.color = meta.content;
  let storedTheme;
  try { storedTheme = localStorage.getItem('siaga-theme'); } catch {}
  applyTheme(storedTheme === 'dark' || storedTheme === 'light' ? storedTheme : root.dataset.theme);

  window.setSiagaTheme = theme => {
    applyTheme(theme);
    try { localStorage.setItem('siaga-theme', theme); } catch {}
  };
})();
