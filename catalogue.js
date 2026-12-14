'use strict';

// Shared by the archive, researcher profiles and site search. No network calls.
window.catalogue = (() => {
  function normalise(value) {
    return String(value ?? '').normalize('NFKD')
      .replace(/[\u0300-\u036f]/g,'').toLowerCase()
      .replace(/(?:https?:\/\/(?:dx\.)?doi\.org\/|\bdoi\s*:\s*)/g,'')
      .replace(/\b(?:prof(?:essor)?|dr)\.?(?=\s|$)/g,' ')
      .replace(/[’‘]/g,"'").replace(/[—–‑]/g,'-').replace(/\s+/g,' ').trim();
  }
  const splitAuthors = authors => authors.split(/,\s*(?:and )?| and /).map(name => name.trim());
  function membersOf(paper, members) {
    const byline = new Set(splitAuthors(paper.authors).map(normalise));
    return members.filter(m => [m.name,...(m.authorNames || [])].some(name => byline.has(normalise(name))));
  }
  function keywords(record, aliases = []) {
    const r = record;
    return normalise([r.title, r.authors, r.venue, r.type, r.doi, r.year, r.originalTitle, r.chineseTitle,
      r.summary, r.text, r.location, r.activity, r.category, r.format, r.date, r.endDate, r.coverText, r.version, r.archiveVenue,
      ...aliases, ...(r.software || []).flatMap(t => [t.url,t.alternativeUrl,t.title])].join(' '));
  }
  function isMatch(index, input) {
    const phrase = normalise(input);
    if (!phrase) return true;
    return phrase.split(' ').every(term => index.includes(term));
  }
  // Browsers can reject query changes on file URLs. In that case Back can
  // still restore the controls from the history entry, without persistent storage.
  function readFilters() {
    const values = Object.fromEntries(new URLSearchParams(location.search));
    return {...values, ...history.state?.filters};
  }
  function saveFilters(values, clearPaper = false) {
    const url = new URL(location.href);
    for (const [key,value] of Object.entries(values)) {
      if (value) url.searchParams.set(key,value);
      else url.searchParams.delete(key);
    }
    if (clearPaper && url.hash.startsWith('#paper-')) url.hash = '';
    const state = {...history.state,filters:values};
    try {
      history.replaceState(state,'',url);
    } catch {
      try { history.replaceState(state,''); } catch {}
    }
  }
  return {normalise, splitAuthors, membersOf, keywords, isMatch, readFilters, saveFilters};
})();
