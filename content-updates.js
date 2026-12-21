'use strict';

// A classic, deferred script so every edition also works from file://.
// The archive scripts call the two merge functions even when loaded by search.
(() => {
  const script = document.currentScript;
  const hashRoutes = script.dataset.routing === 'hash';
  const storyPage = document.body.hasAttribute('data-dynamic-story');
  const newStories = new Set();
  const issues = [];
  const updates = window.siteUpdates;
  const hasText = value => typeof value === 'string' && value.trim().length > 0;
  const identifier = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
  const asset = value => hasText(value) && value.startsWith('assets/') &&
    !value.includes('..') && !/[\\<>"\x00-\x1f]/.test(value);
  const safeLink = value => asset(value) || (hasText(value) && /^https?:\/\/[^\s<>"\\]+$/i.test(value));
  function warn(message) {
    issues.push(message);
    console.warn('data/updates.js — ' + message);
  }
  function requireValue(ok, message) {
    if (!ok) throw new Error(message);
  }
  function checkStrings(record, fields) {
    for (const name of fields) {
      requireValue(!(name in record) || typeof record[name] === 'string', name + ' must be text.');
    }
  }
  function list(key) {
    if (Array.isArray(updates?.[key])) return updates[key];
    warn('Missing ' + key + ' list. Using the original archive.');
    return [];
  }
  function checkDate(value) {
    if (!value) return;
    const full = value.length === 7 ? value + '-01' : value;
    const date = new Date(full + 'T00:00:00Z');
    requireValue(/^\d{4}-\d\d-\d\d$/.test(full) && !isNaN(date) &&
      date.toISOString().startsWith(full), 'Use a valid YYYY-MM or YYYY-MM-DD date.');
  }
  function paper(record, rows) {
    const p = {doi:'', ...record};
    checkStrings(p, ['doi','keywords','version','archiveVenue','fullText','preprint']);
    requireValue(hasText(p.id) && identifier.test(p.id) && p.id !== '2022-49-hu' &&
      !rows.some(old => old.id === p.id), 'Duplicate, reserved or invalid paper id.');
    requireValue([p.title,p.authors,p.venue].every(hasText) &&
      Number.isInteger(p.year) && p.year >= 1000 && p.year <= 9999 &&
      ['Conference','Journal'].includes(p.type), 'Check title, authors, venue, year and type.');
    requireValue(safeLink(p.url) && (!p.fullText || safeLink(p.fullText)) &&
      (!p.preprint || safeLink(p.preprint)), 'Use a local asset or web link for this paper.');
    const norm = text => text.trim().toLowerCase().replace(/\s+/g, ' ');
    const doi = value => norm(value || '').replace(/^https?:\/\/(?:dx\.)?doi\.org\//, '');
    requireValue(!rows.some(old => norm(old.title) === norm(p.title) ||
      (doi(p.doi) && doi(old.doi) === doi(p.doi))), 'The title or DOI is already listed.');
    return p;
  }
  function story(record, rows) {
    const e = {symbol:'scan', date:'', links:[], images:[], alt:[], ...record};
    checkStrings(e, ['summary','date','endDate','postDate','chineseTitle','originalTitle',
      'location','activity','keywords','publisher','publisherZh','journalist','cardTitle',
      'relatedPaper','coverText','symbol','preview','stage','strip','video','previewFit']);
    requireValue(hasText(e.slug) && identifier.test(e.slug) && e.slug !== 'story' &&
      !rows.some(old => old.slug === e.slug), 'Duplicate, reserved or invalid story slug.');
    requireValue([e.title,e.category,e.format,e.text].every(hasText),
      'A story needs a title, category, format and text.');
    requireValue(e.featured === undefined || typeof e.featured === 'boolean', 'Use true or false for featured.');
    [e.date,e.endDate,e.postDate].forEach(checkDate);
    requireValue(Array.isArray(e.images) && e.images.every(asset) && Array.isArray(e.alt) &&
      e.alt.length === e.images.length && e.alt.every(hasText), 'Match each local image with an alt description.');
    requireValue([e.preview,e.stage,e.strip,e.video].every(path => !path || asset(path)),
      'Use local asset paths for media.');
    requireValue(Array.isArray(e.links) && e.links.every(link => hasText(link?.label) &&
      safeLink(link.url)), 'Use a label and a web or local asset URL for each link.');
    if (e.pressPdf) {
      const doc = e.pressPdf;
      requireValue(asset(doc.pdf) && Array.isArray(doc.pages) && doc.pages.length > 0 &&
        doc.pages.every(page => asset(page?.thumb) && asset(page.image) && hasText(page.alt) && hasText(page.label)),
        'Check the press PDF, page previews, labels and descriptions.');
    }
    if (e.attachment) requireValue(asset(e.attachment.url) && (!e.attachment.preview || asset(e.attachment.preview)),
      'Check the attachment path.');
    if (e.category === 'Media' && e.featured && !(e.date && e.images.length && hasText(e.publisher))) {
      e.featured = false;
      warn(e.slug + ' needs a date, photo and publisher to be featured. Kept in the archive.');
    }
    newStories.add(e.slug);
    return e;
  }
  // Keep original ordering, including hand-curated ties. Place same-year additions
  // in file order ahead of the older collection, without re-sorting that collection.
  function merge(original, key, validate, rank) {
    const incoming = list(key);
    if (!incoming.length) return original;
    const rows = original.slice();
    const added = new Set();
    incoming.forEach((record, index) => {
      try {
        const item = validate(record, rows);
        const pos = rows.findIndex(old => rank(old) < rank(item) ||
          (rank(old) === rank(item) && !added.has(old)));
        rows.splice(pos < 0 ? rows.length : pos, 0, item);
        added.add(item);
      } catch (error) {
        warn(key + '[' + index + '] skipped. ' + error.message);
      }
    });
    return rows;
  }
  window.contentUpdates = {
    issues,
    publications(original) {
      this.originalPapers = original;
      return merge(original, 'publications', paper, p => p.year);
    },
    events(original) {
      return merge(original, 'events', story, e => e.date || '');
    },
    storyUrl(event) {
      const slug = typeof event === 'string' ? event : event.slug;
      if (hashRoutes) return '#event/' + encodeURIComponent(slug);
      return newStories.has(slug) ? 'events/story.html?slug=' + encodeURIComponent(slug)
        : 'events/' + encodeURIComponent(slug) + '.html';
    }
  };
  if (storyPage) document.body.dataset.event = new URLSearchParams(location.search).get('slug') || '';

  // Keep the rest of the page usable if a newly supplied photo was not copied.
  if (updates?.events?.length) {
    const fallback = new URL('assets/mark.svg', script.src).href;
    document.addEventListener('error', ({target}) => {
      if (!(target instanceof HTMLImageElement) || target.src === fallback || !target.src) return;
      warn('Missing image: ' + target.src);
      target.removeAttribute('srcset');
      target.src = fallback;
      target.alt = 'Project logo. Photo unavailable.';
    }, true);
  }
})();
