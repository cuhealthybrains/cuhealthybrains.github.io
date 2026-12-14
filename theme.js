// Run before CSS paints. The URL also carries the choice when opened as local files.
(function () {
  document.documentElement.classList.add('js');
  const names = ['professional', 'academic', 'startup', 'healthy'];
  let requested = new URLSearchParams(location.search).get('theme');
  try { requested ||= localStorage.getItem('hbp-theme'); } catch {}
  document.documentElement.dataset.theme = names.includes(requested) ? requested : names[0];
})();
