'use strict';

// Export only fields present in the project record. A local file path must
// never appear in a copied citation, a BibTeX file or a link sent to a reader.
window.citations = (() => {
  const doiURL = p => p.doi ? 'https://doi.org/' + p.doi : '';
  const publicURL = p => doiURL(p) || (/^https?:\/\//.test(p.url) ? p.url : '');
  function plain(p) {
    const authors = p.authors.replace(/\.?$/,'.');
    const venue = p.venue.replace(/\.?$/,'.');
    const date = p.venue.includes(String(p.year)) ? '' : ' (' + p.year + ')';
    return [authors, p.title + date + (/[.?!]$/.test(p.title) ? '' : '.'), venue, publicURL(p)].filter(Boolean).join(' ');
  }

  function bibtex(p) {
    const journal = p.type === 'Journal';
    // The archive places the venue name before the volume or meeting details.
    // Keep commas within conference names that end in an acronym, e.g. ICASSP.
    const venue = journal ? p.venue.split(', vol.')[0] :
      p.venue.match(/^.+?\([A-Za-z0-9 -]+\)(?=,|$)/)?.[0] || p.venue.split(', ')[0];
    const fields = {
      title:'{' + p.title + '}',
      author:catalogue.splitAuthors(p.authors).join(' and '),
      [journal ? 'journal' : 'booktitle']:venue,
      year:p.year,
      volume:p.venue.match(/vol\. (\d+)/)?.[1],
      number:p.venue.match(/no\. (\d+)/)?.[1],
      pages:p.venue.match(/pp\. ([\d–-]+)/)?.[1]?.replace(/[–-]/g,'--'),
      eid:p.venue.match(/(?:article |\()(\d{5,})\b/)?.[1],
      doi:p.doi,
      url:publicURL(p)
    };
    const tex = s => String(s).replace(/[%&$#_]/g,'\\$&');
    const body = Object.entries(fields).filter(([,v]) => v).map(([key,value]) =>
      `  ${key} = {${tex(value)}}`).join(',\n');
    return `@${journal ? 'article' : 'inproceedings'}{hbp-${p.id},\n${body}\n}\n`;
  }

  function mount(container, papers) {
    const dialog = document.querySelector('#citation');
    const reference = dialog.querySelector('textarea');
    const status = dialog.querySelector('[role=status]');
    const download = dialog.querySelector('[download]');
    let fileURL;
    container.addEventListener('click', event => {
      const button = event.target.closest('[data-cite]');
      if (!button) return;
      const paper = papers.find(item => item.id === button.dataset.cite);
      reference.value = plain(paper);
      status.textContent = '';
      fileURL = URL.createObjectURL(new Blob([bibtex(paper)], {type:'application/x-bibtex;charset=utf-8'}));
      download.href = fileURL;
      download.download = 'hbp-' + paper.id + '.bib';
      dialog.showModal();
    });
    dialog.addEventListener('close', () => URL.revokeObjectURL(fileURL));
    dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
    dialog.querySelector('[data-copy]').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(reference.value);
        status.textContent = 'Citation copied.';
      } catch {
        reference.focus();
        reference.select();
        status.textContent = 'The citation is selected. Use Copy on your device.';
      }
    });
  }
  return {plain,bibtex,mount};
})();
