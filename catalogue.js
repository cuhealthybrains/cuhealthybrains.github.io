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
      r.summary, r.text, r.publisher, r.publisherZh, r.journalist, r.keywords, r.location, r.activity, r.category, r.format, r.date, r.endDate, r.coverText, r.version, r.archiveVenue,
      r.preprint && 'Author preprint '+r.preprint, r.fullText && 'CUHK full text '+r.fullText,
      ...aliases, ...(r.software || []).flatMap(t => [t.url,t.alternativeUrl,t.title])].join(' '));
  }
  // The catalogue contains short family names such as Li, Ma and Hu.
  // Keep them distinct from letter pairs in "clinical", "image" or "human".
  const terms = new Map([
    ['ai',/\b(?:ai|artificial intelligence)\b/],
    ['asr',/\b(?:asr|automatic speech recognition)\b/],
    ['llm',/\b(?:llms?|large language models?)\b/],
    ['mci',/\b(?:mci|mild cognitive impairment)\b/],
    ['ncd',/\b(?:ncds?|neurocognitive disorders?)\b/],
    ['vr',/\b(?:vr|virtual reality)\b/],
    ['hk',/\b(?:hk|hong kong)\b/],
    ['cuhk',/\b(?:cuhk|chinese university of hong kong)\b/],
    ['hkust',/\b(?:hkust|hong kong university of science and technology)\b/],
    ['polyu',/\b(?:polyu|hong kong polytechnic university)\b/]
  ]);
  for (const name of 'du gu ho hu iu ke li lu ma su wu xu ye yu'.split(' ')) {
    terms.set(name,new RegExp('\\b'+name+'\\b'));
  }
  const abbreviations = [
    [/\bartificial intelligence\b/g,'ai'], [/\bautomatic speech recognition\b/g,'asr'],
    [/\b(?:llms|large language models?)\b/g,'llm'], [/\bmild cognitive impairment\b/g,'mci'],
    [/\b(?:ncds|neurocognitive disorders?)\b/g,'ncd'], [/\bvirtual reality\b/g,'vr']
  ];
  function isMatch(index, input) {
    let phrase = normalise(input);
    if (!phrase) return true;
    if (['ma on shan','fo tan','sha tin','hong kong'].includes(phrase)) return index.includes(phrase);
    // A pasted title may contain a hyphenated term such as "language model-based".
    if (phrase.includes(' ') && index.includes(phrase)) return true;
    for (const [pattern,abbr] of abbreviations) phrase=phrase.replace(pattern,abbr);
    return phrase.split(' ').every(term => terms.has(term) ? terms.get(term).test(index) : index.includes(term));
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
  function onRestore(apply) {
    // Form controls can be restored by the browser after popstate. Read the
    // destination once that is done, without adding a history entry per key.
    window.addEventListener('popstate', () => setTimeout(() => apply(readFilters()), 0));
  }
  return {normalise, splitAuthors, membersOf, keywords, isMatch, readFilters, saveFilters, onRestore};
})();
