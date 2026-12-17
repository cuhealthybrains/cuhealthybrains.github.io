// Keep one copy of every explanation. Without JS, all four sections are visible.
(() => {
  const section = document.getElementById('method');
  const tablist = section.querySelector('.steps');
  const prefix = '#' + section.dataset.routePrefix;
  const small = matchMedia('(max-width: 767px)');
  const topics = [...section.querySelectorAll('.step-panel')].map((panel, index) => {
    const name = panel.querySelector('.topic-name');
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.setAttribute('aria-controls', panel.id);
    const number = document.createElement('span');
    number.setAttribute('aria-hidden', 'true');
    number.textContent = String(index + 1).padStart(2, '0');
    tab.append(number, name.textContent);
    const toggle = tab.cloneNode(true);
    toggle.className = 'method-toggle';
    toggle.id = 'toggle-' + panel.id;
    name.replaceChildren(toggle);
    panel.before(name);
    tab.id = 'step-' + panel.id;
    tab.setAttribute('role', 'tab');
    tablist.append(tab);
    return {panel, name, tab, toggle, question:panel.querySelector('h4'), hash: prefix + panel.id};
  });
  const linked = () => topics.find(topic => topic.hash === location.hash);
  let active = linked() || topics[0];

  function render() {
    const compact = small.matches;
    tablist.hidden = compact;
    for (const topic of topics) {
      const {panel, name, tab, toggle, question} = topic;
      const selected = topic === active;
      name.hidden = !compact;
      // The accordion heading is only present on narrow screens.
      question.setAttribute('aria-level', compact ? '4' : '3');
      toggle.setAttribute('aria-expanded', String(selected));
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panel.hidden = !selected;
      panel.setAttribute('role', compact ? 'region' : 'tabpanel');
      panel.setAttribute('aria-labelledby', compact ? toggle.id : tab.id);
      panel.tabIndex = compact ? -1 : 0;
    }
  }
  function choose(topic) {
    active = topic;
    render();
    const hash = topic ? topic.hash : prefix + 'method';
    if (location.hash !== hash) {
      try {
        history.replaceState(history.state, '', hash);
        window.dispatchEvent(new Event('methodchange'));
      } catch { /* Switching panels works even if the browser blocks local URL changes. */ }
    }
  }
  for (const [i, topic] of topics.entries()) {
    topic.tab.addEventListener('click', () => choose(topic));
    topic.tab.addEventListener('keydown', event => {
      if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
      const index = {ArrowUp:i-1, ArrowDown:i+1, Home:0, End:topics.length-1}[event.key];
      if (!Number.isInteger(index)) return;
      event.preventDefault();
      const next = topics[(index + topics.length) % topics.length];
      choose(next);
      next.tab.focus();
    });
    topic.toggle.addEventListener('click', () => {
      choose(active === topic ? null : topic);
      // Closing the preceding panel can move the pressed button behind the header.
      if (active) {
        const belowFold = topic.panel.getBoundingClientRect().bottom > innerHeight;
        topic.toggle.scrollIntoView({block:belowFold ? 'start' : 'nearest', behavior:'instant'});
      }
    });
  }
  small.addEventListener('change', () => {
    const focused = topics.find(t => t.tab === document.activeElement || t.toggle === document.activeElement);
    if (!active) active = focused || topics[0];
    render();
    if (focused) (small.matches ? focused.toggle : active.tab).focus({preventScroll:true});
  });
  function followLink() {
    const topic = linked();
    if (!topic && location.hash !== prefix + 'method') return;
    active = topic || topics[0];
    render();
    if (!topic) return;
    const control = small.matches ? topic.toggle : topic.tab;
    control.focus({preventScroll:true});
    (small.matches ? control : section).scrollIntoView({block:'start', behavior:'instant'});
  }
  section.classList.add('interactive');
  render();
  followLink();
  window.addEventListener('hashchange', followLink);
  window.addEventListener('pageshow', event => {
    if (event.persisted && linked()) {
      active = linked();
      render();
    }
  });

  // Start each illustration when a visitor can see it, even far down the homepage.
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        entry.target.classList.toggle('in-view', entry.isIntersecting);
      }
    }, {threshold:.1});
    topics.forEach(({panel}) => observer.observe(panel.querySelector('.method-visual')));
  } else {
    section.querySelectorAll('.method-visual').forEach(art => art.classList.add('in-view'));
  }
})();
