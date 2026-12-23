// Run before the first paint. Set enableThemePicker to true to restore theme switching.
(function () {
  const enableThemePicker = false;
  document.documentElement.classList.add('js');
  // Anonymous font preloads are blocked for file URLs. CSS loads the same
  // local fonts directly when someone opens the downloaded site.
  if (location.protocol === 'https:' || location.protocol === 'http:') {
    for (const family of ['Manrope', 'Inter']) {
      const font = document.createElement('link');
      font.rel = 'preload';
      font.as = 'font';
      font.type = 'font/woff2';
      font.crossOrigin = 'anonymous';
      font.href = new URL('assets/fonts/' + family + '.woff2', document.currentScript.src).href;
      document.head.append(font);
    }
  }

  const names = ['professional', 'academic', 'startup', 'healthy'];
  const params = new URLSearchParams(location.search);
  // A profile shares about.html with the directory. Keep the directory's
  // lazy images out of the initial layout while the profile is prepared.
  // Restore the static content even if a later script fails to load.
  if (params.has('person')) {
    document.documentElement.classList.add('profile-pending');
    document.addEventListener('DOMContentLoaded', () => {
      document.documentElement.classList.remove('profile-pending');
    }, {once:true});
  }
  if (!enableThemePicker) {
    document.documentElement.dataset.theme = names[0];
    return;
  }
  document.documentElement.classList.add('theme-picker-enabled');
  let requested = params.get('theme');
  try { requested ||= localStorage.getItem('hbp-theme'); } catch {}
  document.documentElement.dataset.theme = names.includes(requested) ? requested : names[0];
})();
