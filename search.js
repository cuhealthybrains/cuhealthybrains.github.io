'use strict';

// The dialog and its data stay on this site. Only load missing local files
// when a visitor actually opens Search, including on nested event pages.
(() => {
  const open = $('.open-search');
  if (!open || typeof HTMLDialogElement === 'undefined') return;
  const base = page === 'event' ? '../' : '';
  const dialog = document.createElement('dialog');
  dialog.className = 'site-search';
  dialog.setAttribute('aria-labelledby','search-title');
  dialog.innerHTML = `<div class="find-shell">
    <div class="find-heading">
      <h2 id="search-title">Search the site</h2>
      <button type="button" aria-label="Close search">${icon('close')}</button>
    </div>
    <label class="find-input">${icon('search')}
      <input type="search" autofocus autocomplete="off" maxlength="180" aria-label="Search all sections" aria-describedby="find-help" placeholder="Topic, name, event or paper">
    </label>
    <span id="find-help" class="sr-only">Press Enter or Down Arrow to focus the first result. Use Tab to review more results.</span>
    <p class="find-status" role="status"></p>
    <div class="find-results"></div>
  </div>`;
  document.body.append(dialog);
  const input = $('input',dialog), status = $('[role=status]',dialog), output = $('.find-results',dialog);
  let index, loading;
  const pages = [
    ['How it works','index.html#method','methodology accessible screening speech biomarkers AI analysis cognitive monitoring'],
    ['Research achievements','research.html','key speech technology project research methods findings'],
    ['Publications','publications.html','papers citations journals conferences DOI'],
    ['Investigators','about.html#investigators','about team research people researchers faculty professors'],
    ['Screening app research','research.html#applications','developing screening apps analytical generative AI CogniSpeak word recall TalkTive TVB conversational agent mobile app'],
    ['Community study','technology.html','community pilot showcase screening service Hong Kong Macau'],
    ['Events & workshops','events.html','archive community workshops talks conferences photos'],
    ['Contact Prof. Helen Meng','contact.html','contact CUHK email telephone enquiries collaborations office project coordinator'],
    ['AI for Cognitive Health','index.html','home healthy brain project speech Hong Kong spoken language biomarkers screening monitoring'],
    ['Why it matters','index.html#background','Hong Kong local impact and urgency ageing population 2050 limitations of current practice clinical testing assessment language culture our approach'],
    ['Accessible screening','index.html#record','remote platform recording method record a conversation shopping task Cantonese'],
    ['Spoken-language biomarkers','index.html#markers','speech timing markers pauses fluency response time hesitations'],
    ['AI-powered analysis','index.html#analyse','analyse speech patterns transcription natural language processing deep learning coherence'],
    ['Monitoring over time','index.html#monitor','follow changes over time longitudinal data recording follow up baseline cognition'],
    ['Latest updates','index.html#latest','news'],
    ['In the media','index.html#media','featured press coverage interviews'],
    ['About us','about.html','researchers collaboration'],
    ['Advisory board','about.html#advisors','members advisers'],
    ['Participating universities','about.html#universities','partners CUHK HKUST PolyU'],
    ['Project funding','about.html#funding','RGC grant T45-407/19N Theme-based Research Scheme'],
    ['Building the CU-MARVEL speech corpus','research.html#recordings','recording everyday Cantonese speech corpus dataset CU MARVEL'],
    ['Developing the Hong Kong Grocery Shopping Dialog Task','research.html#dialogue','HK-GSDT grocery shopping task dialog conversation memory assessment'],
    ['Linking speech and cognitive function through fMRI','research.html#imaging','brain imaging Cantonese movie film fMRI'],
    ['Automating cognitive screening through speech analysis','research.html#screening','speech analysis automatic AI models pause storytelling biomarker'],
    ['Screening pilots and showcases in the community','research.html#community','community study screening pilots showcases Fo Tan Macau MOSTown'],
    ['Screening pilots','technology.html#pilots','community screening'],
    ['Community showcases','technology.html#showcases','public health days'],
    ['Media coverage','events.html?category=Media','TVB interview television media features'],
    ['Awards','awards.html','recognition honours'],
    ['Site map','sitemap.html','navigation index directory']
  ];
  function loadScript(name,file) {
    if (window[name]) return Promise.resolve();
    return new Promise((resolve,reject) => {
      const script = document.createElement('script');
      script.src = base + file + '.js';
      script.onload = () => window[name] ? resolve() : reject();
      script.onerror = reject;
      document.head.append(script);
    });
  }
  async function build() {
    await Promise.all([
      loadScript('catalogue','catalogue'),
      loadScript('investigators','investigators'),
      loadScript('teamData','data/team'),
      loadScript('eventsData','data/events'),
      loadScript('awardsData','data/awards'),
      loadScript('publicationsData','data/publications')
    ]);
    function entry(title,url,subtitle,terms = '') {
      return {title,url,subtitle,heading:catalogue.normalise(title),
        keywords:catalogue.normalise([title,subtitle,terms].join(' '))};
    }
    // Reuse the visible menu names so a section search also finds its pages.
    const group = pages.map(([title,url,words]) => {
      const section=destinations.get(url)?.closest('.section-links');
      const label=section ? $('.section-trigger',section).textContent.trim() : '';
      return entry(title,url,label,words);
    });
    const people = teamData.map(m => entry(investigators.displayName(m),
      'about.html?person='+investigators.slug(m),m.discipline,
      [m.title,m.department,m.university,m.role,...(m.authorNames || [])].join(' ')));
    for (const m of advisorsData) people.push(entry(investigators.displayName(m),
      'about.html#advisor-'+investigators.slug(m),'Advisory board',m.title));
    const events = eventsData.map(e => entry(e.title,(window.contentUpdates?.storyUrl(e) ?? 'events/' + e.slug + '.html'),
      [e.publisher,e.format,eventPeriod(e),e.location].filter(Boolean).join(' · '),catalogue.keywords(e)));
    const papers = publicationsData.map(p => {
      const authors = catalogue.membersOf(p,teamData).map(m => m.name);
      return entry(p.title,'publications.html#paper-'+p.id,
        [p.year,p.type,catalogue.splitAuthors(p.authors)[0]+' et al.'].join(' · '),
        catalogue.keywords(p,authors));
    });
    const awards = awardsData.map(a => entry(a.title,'awards.html#'+a.id,a.date,a.text+' '+a.recipients));
    index = [
      {label:'Pages',items:group},
      {label:'People',items:people},
      {label:'Events',items:events},
      {label:'Publications',items:papers},
      {label:'Awards',items:awards}
    ];
  }

  function section(title,items) {
    return `<section><h3>${esc(title)}</h3>${items.map(item =>
      `<a href="${base}${esc(item.url)}"><span>${esc(item.title)}${item.subtitle ? '<small>'+esc(item.subtitle)+'</small>' : ''}</span>${icon('next')}</a>`).join('')}</section>`;
  }
  function render() {
    if (!index) return;
    const text = catalogue.normalise(input.value);
    let count = 0;
    let html = '';
    if (!text) {
      html = section('Quick links', index[0].items.slice(0,8));
      status.textContent = '';
    } else {
      const groups = index.map(group => {
        const matches = group.items.filter(item => catalogue.isMatch(item.keywords,text)).map(item => ({
          ...item,score:item.heading === text ? 3 : !catalogue.isMatch(item.heading,text) ? 0 : item.heading.startsWith(text) ? 2 : 1
        })).sort((a,b) => b.score-a.score);
        return {label:group.label,matches};
      }).filter(group=>group.matches.length).sort((a,b)=>b.matches[0].score-a.matches[0].score);
      for (const {label,matches} of groups) {
        count += matches.length;
        // Keep the first results accessible across categories. A native
        // disclosure exposes every remaining match without a second search.
        html += section(label+' ('+matches.length+')',matches.slice(0,4));
        if (matches.length>4) {
          const rest = matches.slice(4);
          html += `<details><summary>${rest.length} more ${rest.length === 1 ? 'result' : 'results'} in ${label.toLowerCase()}</summary>
            ${section('More '+label.toLowerCase(),rest)}</details>`;
        }
      }
      status.textContent = count ? count+' '+(count===1 ? 'result' : 'results') : 'No results. Try a name, a place or a shorter phrase.';
    }
    output.innerHTML = html;
    output.scrollTop = 0;
    themeState(output);
  }
  open.hidden = false;
  open.addEventListener('click', async () => {
    closeAll();
    input.value = '';
    output.replaceChildren();
    status.textContent = index ? '' : 'Loading the search index…';
    dialog.showModal();
    try {
      await (loading ||= build());
      render();
    } catch {
      loading = null;
      status.textContent = 'Search could not load. Browse the site map instead.';
      output.innerHTML = `<a href="${base}sitemap.html">Open site map</a>`;
      themeState(output);
    }
  });
  input.addEventListener('input',render);
  input.addEventListener('keydown',event => {
    if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key==='Escape') {
      // Close on the first press, even when a search input has text to clear.
      event.preventDefault();
      dialog.close();
      return;
    }
    if (event.key==='ArrowDown' || event.key==='Enter') {
      const first = $('a',output);
      if (!first) return;
      event.preventDefault();
      first.focus();
    }
  });
  $('.find-heading button',dialog).addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (event.target === dialog || event.target.closest('a')) dialog.close();
  });
})();
