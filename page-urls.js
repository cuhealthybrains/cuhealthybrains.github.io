// Classic deferred script, stored beside index.html in every edition.
// Its URL supplies the site directory even on a nested event page.
(() => {
  'use strict';
  const canonical = document.querySelector('link[rel="canonical"]');
  if (!['https:', 'http:'].includes(location.protocol)) {
    canonical?.remove();
    return;
  }

  const root = new URL('.', document.currentScript.src);
  const image = document.querySelector('meta[property="og:image"]');
  if (image) image.content = new URL(image.content, document.baseURI).href;

  // Only the route handlers know which profile, story or section is valid.
  // Include the section in shared URLs, but keep one canonical per document.
  const preferred = canonical || document.createElement('link');
  preferred.rel = 'canonical';
  const share = document.querySelector('meta[property="og:url"]') || document.createElement('meta');
  share.setAttribute('property', 'og:url');
  window.setPageUrl = path => {
    const url = new URL(path, root);
    share.content = url.href;
    url.hash = '';
    preferred.href = url.href;
    if (!preferred.isConnected) document.head.append(preferred);
    if (!share.isConnected) document.head.append(share);
  };

  if (!document.body.hasAttribute('data-dynamic-story')) {
    const page = new URL(location.href);
    page.search = page.hash = '';
    window.setPageUrl(page.pathname.endsWith('/index.html') ? root : page);
  }

  // Resolve relative project references for readers of the rendered JSON-LD.
  const schema = document.querySelector('script[type="application/ld+json"]');
  if (schema) {
    const graph = JSON.parse(schema.textContent, (key, value) => {
      if (['@id', 'url', 'image'].includes(key) && typeof value === 'string') {
        return new URL(value, root).href;
      }
      return value;
    });
    schema.textContent = JSON.stringify(graph);
  }
})();
