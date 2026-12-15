'use strict';

// The same three editions use local page links or Hong Kong hash routes.
(() => {
  const section = document.getElementById('media');
  if (!section || !window.eventsData) return;
  const stories = window.eventsData.filter(e => e.category === 'Media' && e.featured)
    .sort((a,b) => b.date.localeCompare(a.date)).slice(0,3);
  const html = text => String(text).replaceAll('&','&amp;').replaceAll('<','&lt;')
    .replaceAll('>','&gt;').replaceAll('"','&quot;');
  const cards = stories.map(e => {
    const [year,month,day] = e.date.split('-').map(Number);
    const date = new Date(year,month-1,day || 1).toLocaleDateString('en-GB',
      {year:'numeric',month:'long',day:day ? 'numeric' : undefined});
    const url = section.dataset.route === 'hash' ? '#event/'+e.slug : 'events/'+e.slug+'.html';
    const action = e.format === 'Television interview' ? 'View feature' : 'Read feature';
    return `<a class="press-entry" href="${html(url)}">
        <span class="press-art"><img width="1200" height="720" src="${html(e.preview || e.images[0])}" alt="${html(e.alt[0])}" loading="lazy" decoding="async"></span>
        <div class="press-copy">
          <span class="press-source"${e.publisherZh ? ' lang="zh-Hant"' : ''}>${html(e.publisherZh || e.publisher)}</span>
          <h3>${html(e.cardTitle || e.title)}</h3>
          <div class="press-meta"><span>${html(e.format)}</span><time datetime="${html(e.date)}">${date}</time></div>
          <span class="press-more">${action}<span aria-hidden="true">→</span></span>
        </div>
      </a>`;
  });
  section.querySelector('.press-grid').innerHTML = cards.join('\n      ');
  section.hidden = !cards.length;
})();
