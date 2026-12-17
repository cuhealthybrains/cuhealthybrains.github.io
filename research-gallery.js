// Full-size illustrations and source diagrams share a viewer across the three editions.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  if ('IntersectionObserver' in window && Element.prototype.animate) {
    const observer = new IntersectionObserver(entries => {
      for (const {target, isIntersecting} of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        if (!reduce.matches) target.animate([
          {opacity: .65, transform: 'translateY(10px)'},
          {opacity: 1, transform: 'none'}
        ], {duration: 420, easing: 'ease-out'});
      }
    });
    function observeFigures() {
      observer.disconnect();
      document.querySelectorAll('.research-figure').forEach(figure => {
        if (!figure.dataset.observed) {
          figure.dataset.observed = 'true';
          observer.observe(figure);
        }
      });
    }
    observeFigures();
    // The Hong Kong edition builds new articles on hash navigation.
    if (document.querySelector('#pages')) window.addEventListener('hashchange', observeFigures);
  }

  // All links still open the full image in browsers without a native modal.
  if (!window.HTMLDialogElement?.prototype.showModal) return;
  const viewer = document.createElement('dialog');
  viewer.className = 'research-viewer';
  viewer.setAttribute('aria-label', 'Research figures');
  const symbol = path => '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' + path + '"/></svg>';
  viewer.innerHTML = `
    <div class="research-bar">
      <a class="research-full" target="_blank" rel="noopener" aria-label="Open full image in a new tab">Open full image ${symbol('M7 17 17 7M7 7h10v10')}</a>
      <button class="research-size" type="button" hidden>Actual size</button>
      <button class="research-close" type="button" autofocus aria-label="Close image">${symbol('M6 6l12 12M18 6 6 18')}</button>
    </div>
    <div class="research-stage"><img alt=""></div>
    <div class="research-controls">
      <button class="research-prev" type="button" aria-label="Previous illustration">${symbol('M15 5l-7 7 7 7')}</button>
      <div role="status" aria-atomic="true"><strong></strong><span></span></div>
      <button class="research-next" type="button" aria-label="Next illustration">${symbol('M9 5l7 7-7 7')}</button>
    </div>`;
  const find = selector => viewer.querySelector(selector);
  const stage = find('.research-stage');
  const size = find('.research-size');
  const image = find('img');
  const previous = find('.research-prev');
  const next = find('.research-next');
  let links = [], current = 0, opener, touch;

  // The source diagrams contain fine print. At native size the stage can
  // be scrolled by touch or keyboard without moving the dialog controls.
  function setActualSize(actual) {
    stage.classList.toggle('actual-size', actual);
    stage.tabIndex = actual ? 0 : -1;
    size.textContent = actual ? 'Fit image' : 'Actual size';
    if (actual) {
      stage.scrollTo(0, 0);
      stage.focus({preventScroll:true});
    }
  }
  size.onclick = () => setActualSize(!stage.classList.contains('actual-size'));
  function show(index) {
    current = (index + links.length) % links.length;
    const link = links[current];
    const original = link.classList.contains('research-original');
    const caption = link.closest('figure').querySelector('figcaption');
    const words = Array.from(caption.childNodes)
      .filter(node => node.nodeType === Node.TEXT_NODE)
      .map(node => node.textContent.trim()).join(' ').trim();
    previous.hidden = next.hidden = original;
    size.hidden = !original;
    setActualSize(false);
    image.alt = original ? link.dataset.alt : link.querySelector('img').alt;
    image.src = find('.research-full').href = link.href;
    find('strong').textContent = original ? 'Original research diagram' : 'Illustration ' + (current + 1) + ' of ' + links.length;
    find('[role="status"] span').textContent = original ? image.alt : words;
  }

  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    const link = event.target.closest('.research-zoom, .research-original');
    if (!link) return;
    event.preventDefault();
    opener = link;
    links = link.matches('.research-original') ? [link] : Array.from(document.querySelectorAll('.research-zoom'));
    if (!viewer.isConnected) document.body.append(viewer);
    show(links.indexOf(link));
    viewer.showModal();
    document.body.classList.add('research-viewing');
  });
  find('.research-close').onclick = () => viewer.close();
  previous.onclick = () => show(current - 1);
  next.onclick = () => show(current + 1);
  viewer.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey || links.length < 2) return;
    const index = {ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: links.length - 1}[event.key];
    if (index === undefined) return;
    event.preventDefault();
    show(index);
  });
  viewer.addEventListener('close', () => {
    document.body.classList.remove('research-viewing');
    if (opener?.isConnected) opener.focus({preventScroll:true});
    links = [];
    touch = opener = null;
  });
  viewer.addEventListener('touchstart', event => {
    touch = event.touches.length === 1 && links.length > 1 && (window.visualViewport?.scale || 1) <= 1
      ? event.touches[0] : null;
  }, {passive:true});
  viewer.addEventListener('touchcancel', () => { touch = null; });
  viewer.addEventListener('touchend', event => {
    if (!touch || !event.changedTouches.length) return;
    const dx = event.changedTouches[0].clientX - touch.clientX;
    const dy = event.changedTouches[0].clientY - touch.clientY;
    touch = null;
    if (Math.abs(dx) > Math.max(42, Math.abs(dy) * 1.5)) show(current + (dx < 0 ? 1 : -1));
  }, {passive:true});
})();
