// Run before CSS paints. The URL also carries the choice when opened as local files.
(function () {
  document.documentElement.classList.add('js');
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
  let requested = params.get('theme');
  try { requested ||= localStorage.getItem('hbp-theme'); } catch {}
  document.documentElement.dataset.theme = names.includes(requested) ? requested : names[0];
})();
