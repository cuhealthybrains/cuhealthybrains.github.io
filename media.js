'use strict';

// The same three editions use local page links or Hong Kong hash routes.
(() => {
  const html = text => String(text).replaceAll('&','&amp;').replaceAll('<','&lt;')
    .replaceAll('>','&gt;').replaceAll('"','&quot;');
  // Article pages use relative URLs so previews and downloads also work offline.
  window.pressReader = (doc, base = '') => {
    if (!doc) return '';
    const offline = location.protocol === 'file:';
    const action = offline ? 'Open PDF' : 'Download PDF';
    const attributes = offline ? 'target="_blank" rel="noopener"' : 'download';
    const help = offline ? 'Open the PDF to view or save both pages as one spread.' :
      'Download the PDF for both pages as one spread.';
    const previews = doc.pages.map(page =>
      `<a class="press-page" href="${html(base+page.image)}" target="_blank" rel="noopener">
          <img alt="${html(page.alt)}" width="520" height="691" src="${html(base+page.thumb)}" loading="lazy">
          <span>Enlarge ${html(page.label)} <span aria-hidden="true">↗</span></span>
        </a>`).join('\n        ');
    return `<section id="article-pages" class="press-reader" aria-labelledby="print-heading">
      <div class="press-intro">
        <h2 id="print-heading">Original print feature</h2>
        <p>${html(doc.credit)}</p>
        <p>Select a page to open a larger image in a new tab. ${help}</p>
        <a class="press-download" href="${html(base+doc.pdf)}" ${attributes}>
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg>
          ${action} (${html(doc.size)})
        </a>
      </div>
      <div class="press-pages">
        ${previews}
      </div>
    </section>`;
  };
  const article = document.querySelector('.press-reader');
  if (article && window.eventsData) {
    const entry = window.eventsData.find(e => e.slug === document.body.dataset.event);
    if (entry) article.outerHTML = window.pressReader(entry.pressPdf, '../');
  }
  const section = document.getElementById('media');
  if (!section || !window.eventsData) return;
  const stories = window.eventsData.filter(e => e.category === 'Media' && e.featured)
    .sort((a,b) => b.date.localeCompare(a.date)).slice(0,3);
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
