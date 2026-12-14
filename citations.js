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

  function distinct(papers) {
    const works = new Map();
    for (const p of papers) {
      const key = p.copyOf || p.id;
      if (!p.copyOf || !works.has(key)) works.set(key,p);
    }
    return [...works.values()];
  }

  function details(p) {
    const journal = p.type === 'Journal';
    // The archive places the venue name before the volume or meeting details.
    // Keep commas within conference names that end in an acronym, e.g. ICASSP.
    const venue = journal ? p.venue.split(', vol.')[0] :
      p.venue.match(/^.+?\([A-Za-z0-9 -]+\)(?=,|$)/)?.[0] || p.venue.split(', ')[0];
    return {
      journal,venue,
      authors:catalogue.splitAuthors(p.authors),
      volume:p.venue.match(/vol\. (\d+)/)?.[1],
      number:p.venue.match(/no\. (\d+)/)?.[1],
      pages:p.venue.match(/pp\. ([\d–-]+)/)?.[1]?.replace(/–/g,'-'),
      eid:p.venue.match(/article (\d+)\b/i)?.[1]
    };
  }

  function bibtex(p) {
    const {journal,venue,authors,volume,number,pages,eid} = details(p);
    const fields = {
      title:'{' + p.title + '}',
      author:authors.join(' and '),
      [journal ? 'journal' : 'booktitle']:venue,
      year:p.year,volume,number,
      pages:pages?.replace(/-/g,'--'),
      eid,
      doi:p.doi,
      url:publicURL(p)
    };
    const tex = s => String(s).replace(/[%&$#_]/g,'\\$&');
    const body = Object.entries(fields).filter(([,v]) => v).map(([key,value]) =>
      `  ${key} = {${tex(value)}}`).join(',\n');
    return `@${journal ? 'article' : 'inproceedings'}{hbp-${p.id},\n${body}\n}\n`;
  }

  function ris(p) {
    const {journal,venue,authors,volume,number,pages,eid} = details(p);
    const [start,end] = pages?.split('-') || [];
    const fields = [['TY',journal ? 'JOUR' : 'CPAPER'], ['TI',p.title]];
    for (const name of authors) {
      // The archive lists given names first, including multi-word given names.
      const split = name.lastIndexOf(' ');
      fields.push(['AU',split < 0 ? name : name.slice(split+1)+', '+name.slice(0,split)]);
    }
    fields.push(['PY',p.year], [journal ? 'JO' : 'T2',venue],
      ['VL',volume], ['IS',number], ['SP',start], ['EP',end], ['C7',eid],
      ['DO',p.doi], ['UR',publicURL(p)]);
    return fields.filter(([,v]) => v).map(([key,value]) => key+'  - '+value+'\r\n').join('')+'ER  - \r\n';
  }

  function mount(container, papers, exportButton, getResults) {
    const dialog = document.querySelector('#citation');
    const reference = dialog.querySelector('textarea');
    const status = dialog.querySelector('[role=status]');
    const title = dialog.querySelector('h2');
    const copy = dialog.querySelector('[data-copy]');
    const urls = [];
    function download(selector, name, type, data) {
      const link = dialog.querySelector(selector);
      link.href = URL.createObjectURL(new Blob([data], {type:type+';charset=utf-8'}));
      link.download = name;
      urls.push(link.href);
    }
    function show(list) {
      if (!list.length) return;
      const many = list.length > 1;
      const name = many ? 'hbp-'+list.length+'-papers' : 'hbp-'+list[0].id;
      title.textContent = many ? 'Export '+list.length+' citations' : 'Cite this paper';
      reference.setAttribute('aria-label',many ? 'Plain text citations' : 'Plain text citation');
      reference.value = list.map(plain).join('\n\n');
      reference.scrollTop = 0;
      copy.textContent = many ? 'Copy citations' : 'Copy citation';
      status.textContent = '';
      download('[data-bib]',name+'.bib','application/x-bibtex',list.map(bibtex).join('\n'));
      download('[data-ris]',name+'.ris','application/x-research-info-systems',list.map(ris).join('\r\n'));
      dialog.showModal();
    }
    exportButton.addEventListener('click', () => show(getResults()));
    container.addEventListener('click', event => {
      const button = event.target.closest('[data-cite]');
      if (!button) return;
      const paper = papers.find(item => item.id === button.dataset.cite);
      if (paper) show([paper]);
    });
    dialog.addEventListener('close', () => {
      for (const url of urls.splice(0)) URL.revokeObjectURL(url);
    });
    dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(reference.value);
        status.textContent = 'Copied to clipboard.';
      } catch {
        reference.focus();
        reference.select();
        status.textContent = 'Text selected. Use Copy on your device.';
      }
    });
  }
  return {plain,bibtex,ris,distinct,mount};
})();
