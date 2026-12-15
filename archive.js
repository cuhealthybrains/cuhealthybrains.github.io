'use strict';

// Enhance the two archives after site.js has prepared shared controls and icons.
(() => {
  const isPaper = page === 'publications';
  const form = $('.tools'), output = $('.papers,.event-grid');
  const query = $('#q'), year = $('#year'), category = $('#category');
  const typeButtons = $$('.options [data-type]'), code = $('#code');
  const views = $$('[data-view]'), authorTag = $('.author-filter');
  const exportButton = $('[data-export]');
  let results;
  const items = isPaper ? publicationsData.map(p => ({
    ...p,
    software:transferData.filter(t => t.paperUrl === p.url),
    members:catalogue.membersOf(p,teamData)
  })).sort((a,b) => b.year-a.year) : eventsData;

  function paperCard(p) {
    const pdf = p.url.endsWith('.pdf');
    const section = pdf && p.startPage > 1 ? '#page='+p.startPage : '';
    const label = !pdf ? 'View paper' : p.version ? esc(p.version)+' (PDF)' :
      section ? 'Open PDF at page '+esc(p.startPage) : 'Open PDF';
    const doi = p.doi ? ext('https://doi.org/'+p.doi,'DOI '+esc(p.doi)) : '';
    const preprint = p.preprint ? ext(p.preprint,'Author preprint') : '';
    const fullText = p.fullText ? ext(p.fullText,icon('pdf')+'CUHK full text (PDF)<span class="sr-only"> for '+esc(p.title)+' (opens a new tab)</span>') : '';
    const note = p.archiveVenue ? 'This citation follows the linked workshop paper. The project archive also lists the work at the International Conference on Cognitive Infocommunications in October 2026.' : '';
    return `<article class="paper" id="paper-${esc(p.id)}" tabindex="-1">
      <div class="paper-meta"><b>${p.year}</b><span>${esc(p.type)}</span></div>
      <div>
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.authors)}</p><p class="venue">${esc(p.venue)}</p>
        ${note ? '<p class="archive-note">'+esc(note)+'</p>' : ''}
        <div class="sources">
          ${fullText}
          ${ext(p.url+section,(pdf ? icon('pdf') : '')+label+'<span class="sr-only"> for '+esc(p.title)+' (opens a new tab)</span>')}
          <button type="button" class="cite under" data-cite="${esc(p.id)}" aria-haspopup="dialog">Cite<span class="sr-only"> ${esc(p.title)}</span></button>
          ${doi}${preprint}${p.software.map(codeLink).join('')}
        </div>
      </div></article>`;
  }
  function eventCard(e) {
    const count = e.images?.length || 0;
    const media = e.publisherZh ? '<span lang="zh-Hant">'+esc(e.publisherZh)+'</span>' :
      e.publisher ? esc(e.publisher) : e.video ? icon('film')+'Video' : count > 1 ? icon('album')+count+' photos' : '';
    const kind = e.category === communityType ? e.category+' · '+e.format : e.category;
    return `<a class="event-card" href="events/${esc(e.slug)}.html">
      ${eventPreview(e)}
      <div>
        <div class="event-meta"><span class="event-kind">${esc(kind)}</span>${media ? '<span class="event-media">'+media+'</span>' : ''}</div>
        <h2>${esc(e.title)}</h2>${chineseHeading(e)}
        <div class="event-when">${eventDate(e) || '<span class="undated">Undated</span>'}${e.location ? '<span>'+esc(e.location)+'</span>' : ''}</div>
      </div></a>`;
  }

  // Keep the same elements while typing so loaded previews and disclosure
  // states survive filtering. The source data remains editable in data/.
  output.innerHTML = items.map(isPaper ? paperCard : eventCard).join('');
  const getYear = r => String(r.year || r.date?.slice(0,4) || 'undated');
  const records = items.map((item,i) => {
    const aliases = isPaper ? item.members.map(m => m.name) : [dateText(item.date), eventPeriod(item), dateText(item.endDate)];
    return {item, node:output.children[i], index:catalogue.keywords(item,aliases)};
  });
  const years = [...new Set(items.map(getYear))].filter(y => y!=='undated').sort().reverse();
  years.forEach(y => year.add(new Option(y,y)));
  if (items.some(item => getYear(item)==='undated')) year.add(new Option('Undated','undated'));
  if (category) {
    [...new Set(items.map(e => e.category))].sort().forEach(label => category.add(new Option(label,label)));
  }
  function setChoice(select,value) {
    select.value = value || '';
    if (select.selectedIndex < 0) select.selectedIndex = 0;
  }
  const phone = matchMedia('(max-width:600px)');
  let member, type, preference;
  function restore(filters) {
    const focused = document.activeElement;
    query.value = filters.q || '';
    setChoice(year,filters.year);
    if (category) setChoice(category,filters.category);
    if (code) code.checked = filters.code === '1';
    member = isPaper && teamData.find(m => investigators.slug(m) === filters.author);
    type = typeButtons.find(b => b.dataset.type === filters.type)?.dataset.type || '';
    preference = !isPaper && ['list','grid'].includes(filters.view) ? filters.view : '';
    update(false);
    if (focused?.closest('[hidden]')) query.focus();
  }
  const locations = new Set(items.flatMap(e => (e.location || '').split(',').map(catalogue.normalise)).filter(Boolean));
  const names = category ? new Set(items.map(e => catalogue.normalise(e.category))) : new Set();

  function update(persist = true) {
    markSection();
    const input = catalogue.normalise(query.value);
    const view = preference || (!isPaper && phone.matches ? 'list' : 'grid');
    typeButtons.forEach(b => b.setAttribute('aria-pressed', String(type === b.dataset.type)));
    views.forEach(b => b.setAttribute('aria-pressed', String(view === b.dataset.view)));
    output.classList.toggle('list-view',view === 'list');
    if (authorTag) {
      authorTag.hidden = !member;
      $('span',authorTag).textContent = member ? investigators.displayName(member) : '';
    }
    const visible = [];
    for (const {item, node, index} of records) {
      const matches = (!year.value || year.value === getYear(item)) &&
        (!type || type === item.type) &&
        (!category?.value || category.value === item.category) &&
        (!code?.checked || item.software.some(t => codeAccess(t).isPublic)) &&
        (!member || item.members.includes(member)) &&
        (names.has(input) ? catalogue.normalise(item.category) === input :
          locations.has(input) ? index.includes(input) : catalogue.isMatch(index,input));
      node.hidden = !matches;
      if (matches) visible.push(item);
    }
    const count = visible.length;
    if (isPaper) {
      results = citations.distinct(visible);
      exportButton.hidden = !count;
    }
    const noun = isPaper ? count === 1 ? 'entry' : 'entries' : count === 1 ? 'event' : 'events';
    const duplicates = isPaper && results.length !== count ? ' · '+results.length+' distinct '+(results.length === 1 ? 'work' : 'works') : '';
    $('.count').textContent = count ? count+' '+noun+duplicates : 'No matches. Try another search or reset the filters.';
    if (persist) {
      const values = {q:query.value, year:year.value};
      if (isPaper) Object.assign(values, {type, code:code.checked ? '1' : '', author:member ? investigators.slug(member) : ''});
      else Object.assign(values, {category:category.value, view:preference});
      catalogue.saveFilters(values,true);
    }
  }
  typeButtons.forEach(b => b.addEventListener('click', () => { type=b.dataset.type; update(); }));
  views.forEach(button => button.addEventListener('click', () => {
    // Card heights change substantially. Anchor the switch to the row the
    // reader was viewing, so a 2023 entry does not jump to the 2025 records.
    const pinned = form.getBoundingClientRect().bottom <= 0;
    const middle = ($('.result-bar').getBoundingClientRect().bottom + innerHeight) / 2;
    const anchor = pinned && button.getAttribute('aria-pressed') !== 'true' &&
      records.find(r => !r.node.hidden && r.node.getBoundingClientRect().bottom >= middle);
    preference = button.dataset.view;
    update();
    if (anchor) anchor.node.scrollIntoView({block:'center',behavior:'instant'});
  }));
  if (!isPaper) phone.addEventListener('change',()=>{if(!preference)update(false);});
  authorTag?.addEventListener('click', () => { member=null; update(); query.focus(); });
  form.addEventListener('submit', e => { e.preventDefault(); update(); });
  form.addEventListener('reset', e => {
    e.preventDefault();
    query.value = year.value = type = '';
    if (category) category.value = '';
    if (code) code.checked = false;
    member=null;
    update();
    query.focus();
  });
  query.addEventListener('input', () => update());
  for (const control of [year,category,code]) control?.addEventListener('change', () => update());

  form.hidden=false;
  $('.result-bar').hidden=false;
  // Long lists can span dozens of screens. Keep a route back to the form
  // without showing a second search field or covering the records.
  if ('IntersectionObserver' in window) {
    const back = document.createElement('button');
    back.type = 'button';
    back.className = 'filter-return under';
    back.innerHTML = '<span aria-hidden="true">↑ </span>Filters';
    back.setAttribute('aria-label','Back to filters');
    back.hidden = true;
    $('.count').after(back);
    form.tabIndex = -1;
    let pastForm = false;
    function sync() {
      back.hidden = !pastForm && document.activeElement !== back;
    }
    const watch = new IntersectionObserver(entries => {
      const entry = entries[entries.length - 1];
      pastForm = !entry.isIntersecting && entry.boundingClientRect.bottom <= 0;
      sync();
    });
    watch.observe(form);
    back.addEventListener('blur',sync);
    back.addEventListener('click',()=>{
      form.focus({preventScroll:true});
      form.scrollIntoView({block:'start',behavior:'instant'});
    });
  }
  restore(catalogue.readFilters());
  catalogue.onRestore(restore);
  if (isPaper) {
    citations.mount(output,items,exportButton,()=>results);
    // Keep bookmarks to the retired copy of Hu et al. working.
    if (location.hash === '#paper-2022-49-hu') {
      history.replaceState(history.state, '', '#paper-2022-44-hu');
    }
    // Hash navigation can run before a classic deferred script fills the list.
    const target = document.getElementById(location.hash.slice(1));
    if (target?.matches('.paper:not([hidden])')) {
      target.focus({preventScroll:true});
      target.scrollIntoView({block:'start',behavior:'instant'});
    }
  }
  themeState();
})();
