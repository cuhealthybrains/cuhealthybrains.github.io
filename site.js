'use strict';
const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const page = document.body.dataset.page;
const communityType='Community study';

// Preserve bookmarks to the former standalone mobile outreach section.
if (page==='technology') {
  function openOutreachReport(){
    if (location.hash!=='#outreach') return;
    const report=new URL('events/cuhk-beat-service.html',location.href);
    const theme=new URLSearchParams(location.search).get('theme');
    if (theme) report.searchParams.set('theme',theme);
    location.replace(report.href);
  }
  openOutreachReport();
  window.addEventListener('hashchange',openOutreachReport);
}
// Old bookmarks should open the ordinary archive and preserve other search terms.
if (page === 'publications') {
  const url = new URL(location.href);
  if (url.searchParams.has('code')) {
    url.searchParams.delete('code');
    try { history.replaceState(history.state, '', url); } catch {}
  }
}
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const icons = {
  list:'M3 5h3v3H3zM10 6.5h11M3 11h3v3H3zM10 12.5h11M3 17h3v3H3zM10 18.5h11',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  mail:'M2 5h20v14H2z M2 6l10 7 10-7',
  menu:'M3 5h18M3 12h18M3 19h18',
  close:'M5 5l14 14M19 5L5 19',
  check:'M3 12l6 6L21 5',
  chevron:'M5 9l7 7 7-7',
  palette:'M12 2a10 10 0 0 0 0 20c2 0 2.8-1.8 1.9-3.2-1.2-1.9-.3-3.8 1.9-3.8H18a4 4 0 0 0 4-4C22 6 17.5 2 12 2Z M6 12h.1M9 7.5h.1M14 6.5h.1M18 10h.1',
  book:'M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1v14',
  mic:'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 10v1a7 7 0 0 0 14 0v-1M12 18v4M8 22h8',
  chart:'M3 3v18h18M6 15l5-7 4 3 6-7',
  wave:'M2 11v2M6 6v12M10 2v20M14 8v8M18 4v16M22 10v4',
  demo:'M3 4h18v13H3zM9 21l3-4 3 4M8 11v1m4-5v7m4-5v3',
  truck:'M4 18H2V5h13v13H9m6-10h4l3 5v5h-1m-6 0h1m-10-1a2.5 2.5 0 1 0 .1 0zm12 0a2.5 2.5 0 1 0 .1 0zM6 11h5m-2.5-2.5v5',
  album:'M3 5h18v14H3zM3 16l6-6 5 5 3-3 4 4M16 8h.1',
  film:'M3 5h18v14H3zM10 9l5 3-5 3z',
  chat:'M17 9a7.5 6.5 0 0 1-7.5 6.5 8 8 0 0 1-3-.5L2 17l1.3-4.2A7.5 6.5 0 1 1 17 9ZM6 9h.3M9.5 9h.3M13 9h.3 M19 10q5 4 2 8l1 4-4-1.7q-5 2-8-2',
  scan:'M8 3H4a1 1 0 0 0-1 1v4M16 3h4a1 1 0 0 1 1 1v4M8 21H4a1 1 0 0 1-1-1v-4M16 21h4a1 1 0 0 0 1-1v-4M4 12h4l2-4 4 8 2-4h4',
  tablet:'M6 2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2ZM8 11l3 3 5-6m-5 10h2',
  people:'M16 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM16 3a4 4 0 0 1 0 8M18 14q4 1 4 6',
  zoom:'M17 17l5 5M19 10.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0ZM7 10.5h7M10.5 7v7',
  search:'M17 17l5 5M19 10.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0Z',
  pdf:'M14 2H5v20h14V7l-5-5v5h5M9 12h6M9 16h6',
  prev:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',
  medal:'M19 9a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM8 15l-2 7 6-3 6 3-2-7',
  phone:'M5 2H3a1 1 0 0 0-1 1c0 10 9 19 19 19a1 1 0 0 0 1-1v-5l-6-2-3 2-5-5 2-3-2-6z'
};
function icon(name,cls=''){
  return `<svg aria-hidden="true" viewBox="0 0 24 24" class="icon ${cls}" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="${icons[name]}"/>${name==='palette'?'<path d="M6 12h.1M9 7.5h.1M14 6.5h.1M18 10h.1" stroke-width="3"/>':''}</svg>`;
}
$$('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon,el.className));
function dateText(d){
  if(!d)return '';
  const [year,month,day]=d.split('-').map(Number);
  return new Date(year,month-1,day||1).toLocaleDateString('en-GB',{
    year:'numeric',month:'long',day:day?'numeric':undefined
  });
}
const ext = (url,label,cls='under') => `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener">${label}</a>`;

// Header disclosures share one close behaviour across mouse, touch and keyboard.
const menu=$('.toggle'), nav=$('#nav');
const triggers=$$('.disclosure>button');

// Cache destinations before themeState adds theme parameters to local links.
function menuLinks(container){
  return new Map($$('a[href*=".html"]',container)
    .map(a=>[a.getAttribute('href').replace(/^\.\.\//,''),a]));
}
const destinations=menuLinks(nav), footerLinks=menuLinks($('.footer'));
function markSection(){
  const hash=location.hash;
  const base=page+'.html';
  let key=destinations.has(base+hash) ? base+hash : base;
  if(page==='index' && ['#record','#analyse','#monitor'].includes(hash))key='index.html#method';
  if(page==='about' && !destinations.has(key))key=hash.startsWith('#advisor-') ? 'about.html#advisors' : 'about.html#investigators';
  if(page==='index' && hash==='#media')key='events.html?category=Media';
  if(page==='event'){
    const report=eventsData.find(item=>item.slug===document.body.dataset.event);
    key=report?.category===communityType ? 'technology.html#'+(report.format==='Pilot'?'pilots':'showcases') :
      report?.category==='Media' ? 'events.html?category=Media' : 'events.html';
  }
  if(page==='events' && $('#category').value==='Media')key='events.html?category=Media';
  if(page==='events' && $('#category').value===communityType)key='technology.html';
  const target=destinations.get(key), current=$('a[aria-current]',nav);
  if(current===target)return;
  $('.footer a[aria-current]')?.removeAttribute('aria-current');
  current?.removeAttribute('aria-current');
  const value=key===base ? 'page' : 'location';
  target?.setAttribute('aria-current',value);
  footerLinks.get(key)?.setAttribute('aria-current',value);
  for(const button of $$('.section-trigger',nav)){
    button.classList.toggle('active',button.parentElement.contains(target ?? null));
  }
}
markSection();
window.addEventListener('hashchange',markSection);

function setOpen(btn,open) {
  if (btn.getAttribute('aria-expanded')===String(open)) return;
  btn.setAttribute('aria-expanded',String(open));
  if(btn===menu){
    nav.classList.toggle('open',open);
    menu.innerHTML=icon(open?'close':'menu');
    menu.setAttribute('aria-label',open?'Close navigation':'Open navigation');
    if(open) {
      nav.scrollTop=0;
      $('a',nav).focus({preventScroll:true});
    }
  }else {
    const panel=document.getElementById(btn.getAttribute('aria-controls'));
    panel.hidden=!open;
    if(open){
      panel.scrollTop=0;
      if(nav.contains(btn) && nav.classList.contains('open')){
        // Keep the selected heading and as many of its links as possible in view.
        const group=btn.parentElement.getBoundingClientRect(), box=nav.getBoundingClientRect();
        if(group.top<box.top || group.bottom>box.bottom)
          nav.scrollTop+=Math.min(group.top-box.top-4,group.bottom-box.bottom+4);
      }
    }
  }
}
function closeAll() { [menu,...triggers].forEach(btn=>setOpen(btn,false)); }
[menu,...triggers].forEach(btn=>btn.addEventListener('click',()=>{
  const open=btn.getAttribute('aria-expanded')!=='true';
  triggers.forEach(b=>setOpen(b,false));
  if(btn.matches('.theme-trigger'))setOpen(menu,false);
  setOpen(btn,open);
}));
for (const btn of triggers) {
  btn.addEventListener('keydown', e => {
    if (e.altKey || e.metaKey || e.ctrlKey || !['ArrowDown','ArrowUp'].includes(e.key)) return;
    e.preventDefault();
    for(const other of triggers)if(other!==btn)setOpen(other,false);
    setOpen(btn,true);
    const choices=$$('a,button',document.getElementById(btn.getAttribute('aria-controls')));
    choices[e.key==='ArrowUp' ? choices.length-1 : 0]?.focus();
  });
}
nav.addEventListener('keydown',event=>{
  if(event.altKey || event.metaKey || event.ctrlKey || event.shiftKey)return;
  const panel=event.target.closest('.section-popup');
  if(!panel)return;
  const links=$$('a',panel),i=links.indexOf(event.target);
  const next={ArrowUp:i-1,ArrowDown:i+1,Home:0,End:links.length-1}[event.key];
  if(!Number.isInteger(next))return;
  event.preventDefault();
  links[(next+links.length)%links.length].focus();
});
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return;
  const btn=triggers.find(b=>b.getAttribute('aria-expanded')==='true')|| (nav.classList.contains('open')&&menu);
  if(btn){setOpen(btn,false);btn.focus();}
});
document.addEventListener('click',e=>{
  const path=e.composedPath(), inHeader=path.includes($('.site-head'));
  if(inHeader && (e.metaKey||e.ctrlKey||e.shiftKey||e.altKey))return;
  if(!inHeader || e.target.closest('a') || (!path.includes(menu) && !e.target.closest('.disclosure,#nav')))closeAll();
});
document.addEventListener('focusin',e=>{
  if (!e.target.closest('.site-head'))closeAll();
  else {
    if(!nav.contains(e.target) && e.target!==menu) setOpen(menu,false);
    // A pointer press can focus the next heading before click fires. Collapsing
    // a tall accordion here would move the intended tap target away.
    if(!nav.classList.contains('open') || !nav.contains(e.target) || e.target.matches(':focus-visible'))
      triggers.forEach(b=>{if(!b.parentElement.contains(e.target))setOpen(b,false);});
  }
});
const collapsedNav=matchMedia('(max-width:1120px)');
let compact=collapsedNav.matches, hiddenFocus;
// A browser may blur a newly hidden control before delivering the media
// query's change event. Keep it only during that specific layout transition.
nav.parentElement.addEventListener('focusout',event=>{
  if (!event.relatedTarget && collapsedNav.matches!==compact) hiddenFocus=event.target;
});
function orderMenu(){
  compact=collapsedNav.matches;
  const focused=hiddenFocus || document.activeElement;
  hiddenFocus=null;
  const section=focused.closest('.popup')?.closest('.disclosure')?.querySelector('button');
  const focusInNav=nav.contains(focused);
  closeAll();
  // Moving a focused link in the DOM normally drops focus onto the body.
  // Keep the equivalent visible control when rotating a tablet or zooming.
  let next;
  if (compact) {
    menu.after(nav);
    if (focusInNav) next=menu;
  } else {
    $('.open-search').before(nav);
    if (focused===menu) next=$('.home-link',nav);
    if (focusInNav) next=section || focused;
  }
  if (section && !focusInNav) next=section;
  next?.focus({preventScroll:true});
}
orderMenu();
collapsedNav.addEventListener('change',orderMenu);

// Keep keyboard and reading order in step with the visible layout.
const homeSections = $('.home-sections');
const originalSections = homeSections ? [...homeSections.children] : [];
function arrangeHome(theme) {
  if (!homeSections || homeSections.dataset.layout===theme) return;
  homeSections.dataset.layout=theme;
  const priority = theme==='academic' ? $('#latest') : theme==='startup' ? $('#highlights') : null;
  const sections = priority ? [priority,...originalSections.filter(el=>el!==priority)] : originalSections;
  sections.forEach((el,i) => {
    if (el!==homeSections.children[i]) homeSections.insertBefore(el,homeSections.children[i]);
  });
  const actions=$('.hero-text .actions');
  const first=theme==='academic' ? $('.secondary',actions) : $('.btn:not(.secondary)',actions);
  if (actions.firstElementChild!==first) actions.prepend(first);
}

// Keep explicit theme links portable, even if the browser blocks storage.
let carryTheme=location.protocol==='file:' || new URLSearchParams(location.search).has('theme');
function themeState(root=document) {
  const name=document.documentElement.dataset.theme;
  if (root===document) {
    arrangeHome(name);
    const bar=$('meta[name="theme-color"]');
    if (bar) bar.content=name==='startup' ? '#10112b' : '#ffffff';
  }
  $$('[data-choice]',root).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.choice===name)));
  if(carryTheme){
    $$('a[href*=".html"]',root).forEach(a=>{
      const u=new URL(a.href);
      if(u.protocol!==location.protocol || u.origin!==location.origin || !u.pathname.endsWith('.html'))return;
      u.searchParams.set('theme',name);
      a.href=u.href;
    });
  }
}
$$('[data-choice]').forEach(b=>b.addEventListener('click',()=>{
  const name=b.dataset.choice;
  document.documentElement.dataset.theme=name;
  try{localStorage.setItem('hbp-theme',name);}catch{carryTheme=true;}
  if(carryTheme){
    const loc=new URL(location.href);loc.searchParams.set('theme',name);
    try {history.replaceState(history.state,'',loc);}catch{}
  }
  themeState();closeAll();$('.theme-trigger').focus({preventScroll:true});
}));
window.addEventListener('pageshow',e=>{
  if(!e.persisted)return;
  if(!carryTheme){
    try{
      const saved=localStorage.getItem('hbp-theme');
      if($$('[data-choice]').some(button=>button.dataset.choice===saved))document.documentElement.dataset.theme=saved;
    }catch{}
  }
  closeAll(); themeState(); markSection();
});

function threads(target){
  const paths=Array.from({length:23},(_,i)=>`<path d="M-40 ${118+i*4} C 265 ${390-i*7}, 480 ${145+i*5}, 800 ${186+i*3} S1250 ${285-i*13}, 1480 ${80+i*4}"/>`).join('');
  target.innerHTML=`<svg class="threads" aria-hidden="true" viewBox="0 0 1440 300" fill="none" stroke="currentColor" stroke-width="0.85" preserveAspectRatio="none">${paths}</svg>`;
}
$$('.hero-waves,.mast-waves').forEach(threads);
// The homepage, Community study and event archive all use the same activity records.
function eventPeriod(e) {
  if (!e.endDate) return dateText(e.date);
  const start=e.date.slice(0,7)===e.endDate.slice(0,7) ? Number(e.date.slice(-2)) : dateText(e.date);
  return start+'–'+dateText(e.endDate);
}
const eventDate=e=>e.date?`<time datetime="${esc(e.date)}">${esc(eventPeriod(e))}</time>`:'';
const chineseHeading=e=>e.chineseTitle?`<p class="event-zh" lang="zh-Hant">${esc(e.chineseTitle)}</p>`:'';
$$('[data-community]').forEach(list=>{
  const compact=page==='index';
  const activities=eventsData.filter(e=>e.category===communityType && (!compact||e.date) &&
    (!list.dataset.community || e.format===list.dataset.community))
    .sort((a,b)=>(b.date || '').localeCompare(a.date || ''));
  list.innerHTML=(compact ? activities.slice(0,4) : activities).map(e=>`<a class="study-activity" href="events/${e.slug}.html">
    ${compact?icon(e.symbol):eventPreview(e)}${eventDate(e)}
    <h3>${esc(e.title)}</h3>
    ${compact?'':chineseHeading(e)}
    <span class="study-category">${esc([e.format,e.location].filter(Boolean).join(' · '))}</span>
    ${compact?'':'<p class="study-summary">'+esc(e.summary||e.text)+'</p>'}</a>`).join('');
});
if(page==='index'){
  const latest=publicationsData[0], award=awardsData[0];
  const meeting=eventsData.find(e=>e.date && e.category!==communityType && e.category!=='Media');
  const updates=[
    ['Publication',latest.title,latest.venue.match(/[A-Za-z]+ \d{4}$/)?.[0]||latest.year,'publications.html#paper-'+latest.id],
    ...(meeting ? [[meeting.format,meeting.title,eventPeriod(meeting),'events/'+meeting.slug+'.html',meeting]] : []),
    ['Award',award.title,award.date,'awards.html#'+award.id]
  ];
  $('#updates').innerHTML=updates.map(([type,title,date,href,event])=>`<a class="update${event?' event-update':''}" href="${esc(href)}"><span class="minor">${esc(type)}</span><h3>${event?eventPreview(event):''}${esc(title)}</h3><span class="update-date">${esc(date)}</span></a>`).join('');

  const steps=$$('.steps button');
  function selectStep(button, persist=false) {
    for(const tab of steps){
      const selected=tab===button;
      tab.setAttribute('aria-selected',String(selected));
      tab.tabIndex=selected ? 0 : -1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden=!selected;
    }
    if(persist){
      const hash='#'+button.getAttribute('aria-controls');
      if(hash!==location.hash){
        try{history.replaceState(history.state,'',hash);markSection();}catch{}
      }
    }
  }
  steps.forEach((button,i)=>{
    const panel=document.getElementById(button.getAttribute('aria-controls'));
    panel.setAttribute('role','tabpanel');
    panel.setAttribute('aria-labelledby',button.id);
    panel.tabIndex=0;
    button.addEventListener('click',()=>selectStep(button,true));
    button.addEventListener('keydown',event=>{
      if(event.altKey||event.metaKey||event.ctrlKey||event.shiftKey)return;
      const move={ArrowUp:i-1,ArrowDown:i+1,Home:0,End:steps.length-1}[event.key];
      if(!Number.isInteger(move))return;
      event.preventDefault();
      const next=steps[(move+steps.length)%steps.length];
      selectStep(next,true);
      next.focus();
    });
  });
  const linkedStep=()=>steps.find(b=>'#'+b.getAttribute('aria-controls')===location.hash);
  selectStep(linkedStep()||steps[0]);
  $('.steps').hidden=false;
  window.addEventListener('hashchange',()=>{
    const button=linkedStep();
    if(!button)return;
    selectStep(button);
    const panel=document.getElementById(button.getAttribute('aria-controls'));
    panel.focus({preventScroll:true});
    panel.scrollIntoView({block:'start',behavior:'instant'});
  });
  const lines=Array.from({length:84},(_,i)=>{
    const amp=2+Math.abs(Math.sin(i*3.22)*Math.cos(i*.167))*52*Math.sin(Math.PI*i/84);
    return `<path d="M${i*4+4} ${60-amp}v${amp*2}" />`;
  }).join('');
  const diagram=content=>`<svg viewBox="0 0 340 120" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true">${content}</svg>`;
  $('.recording').innerHTML=diagram(lines);
  $('.analysis').innerHTML=diagram(lines+'<g fill="currentColor" opacity=".12" stroke="none"><rect x="39" width="62" y="0" height="120" rx="9"/><rect x="161" width="42" height="120" rx="9"/><rect x="245" width="60" height="120" rx="9"/></g>');
  $('.monitoring').innerHTML=diagram([0,1,2].map(i=>`<g transform="translate(${i*117},0) scale(.31,${.55+i*.17}) translate(0,${60/(.55+i*.17)-60})" stroke-width="4">${lines}</g>`).join(''));
  if('IntersectionObserver'in window&&!reduced.matches){
    const activeAnimations=new Set();
    const io=new IntersectionObserver(entries=>entries.forEach(({isIntersecting,target})=>{
      if(!isIntersecting||reduced.matches)return;
      io.unobserve(target);
      const reveal=target.animate([{transform:'translateY(12px)'},{transform:'none'}],{duration:440,easing:'ease-out'});
      activeAnimations.add(reveal);
      reveal.onfinish=()=>activeAnimations.delete(reveal);
      $$('[data-count]',target).forEach(el=>{
        const t0=performance.now();
        function tick(t){
          const k=reduced.matches ? 1 : Math.max(0,Math.min(1,(t-t0)/900));
          el.textContent=Math.round(el.dataset.count*(1-(1-k)**3))+'%';
          if(k<1)requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      });
    }),{threshold:.04});
    $$('.reveal').forEach(el=>io.observe(el));
    reduced.addEventListener('change',()=>{
      if(!reduced.matches)return;
      io.disconnect();
      activeAnimations.forEach(animation=>animation.finish());
      $$('[data-count]').forEach(el=>el.textContent=el.dataset.count+'%');
    });
  }
}

function siteDirectories(){
  function directory(items,group,link){
    return [...new Set(items.map(item=>item[group]))].map(key=>
      `<section><h3>${esc(key)}</h3><ul>${items.filter(item=>item[group]===key).map(item=>
        `<li>${link(item)}</li>`).join('')}</ul></section>`).join('');
  }
  const people=directory(teamData,'discipline',member=>
    `<a href="about.html?person=${encodeURIComponent(investigators.slug(member))}">${esc(investigators.displayName(member))}</a>`)+
    directory(advisorsData.map(m=>({...m,group:'Advisory board'})),'group',m=>
      `<a href="about.html#advisor-${investigators.slug(m)}">${esc(investigators.displayName(m))}</a>`);
  const events=directory(eventsData,'category',e=>
    `<a href="events/${esc(e.slug)}.html">${esc(e.title)}${e.date?' · '+esc(eventPeriod(e)):''}</a>`);
  const awards=directory(awardsData,'year',a=>
    `<a href="awards.html#${esc(a.id)}">${esc(a.title)}</a>`);
  return {people,events,awards};
}
if(page==='sitemap'){
  for(const [section,links] of Object.entries(siteDirectories())) {
    $('#map-'+section).innerHTML=links;
  }
}
if(page==='about'){
  const id=new URLSearchParams(location.search).get('person');
  const member=teamData.find(m=>investigators.slug(m)===id);
  // About and all 17 profile URLs share one document. Give each valid
  // profile its own canonical URL, without theme and filter parameters.
  const shareURL=$('meta[property="og:url"]');
  const url=new URL(shareURL.content);
  if(member) url.searchParams.set('person',investigators.slug(member));
  const canonical=document.createElement('link');
  canonical.rel='canonical';
  canonical.href=url.href;
  document.head.append(canonical);
  if(member){
    $$('a[aria-current="page"][href^="about.html"]').forEach(a=>a.setAttribute('aria-current','location'));
    const displayName=investigators.displayName(member);
    document.title=displayName+' | AI for Cognitive Health';
    const description=[displayName,member.department,member.university].join(' · ');
    $('meta[name="description"]').content=description;
    $('meta[property="og:description"]').content=description;
    $('meta[property="og:title"]').content=displayName;
    shareURL.content=url.href;
    $('#main').classList.add('wrap','section');
    const papers=publicationsData.filter(p=>catalogue.membersOf(p,[member]).length);
    const work=investigators.contributions(member,papers,eventsData,awardsData,eventPeriod);
    $('#main').innerHTML=investigators.profile(member,'about.html#investigators','contact.html',papers.length)+work;
  }else{
    const filter=investigators.mount($('[data-investigators]'),teamData,'main',catalogue.readFilters().discipline,
      discipline=>catalogue.saveFilters({discipline}));
    catalogue.onRestore(filters=>filter(filters.discipline));
    $('.profile-hint').hidden=false;
    $('.advisor-list').innerHTML=advisorsData.map(m=>`<article id="advisor-${investigators.slug(m)}"><h3>${esc(investigators.displayName(m))}</h3><p>${esc(m.title)}</p></article>`).join('');
  }
}
function codeLink(record){
  const access=codeAccess(record);
  if(access.isPublic)return ext(access.url,esc(access.label));
  return `<a class="under" href="${esc(access.url)}" aria-label="${esc(access.label)} for ${esc(record.title)}">${esc(access.label)}</a>`;
}
function awardTimeline(awards,members){
  const recipient = name => {
    const member=members.find(m=>m.name===name);
    return member ? `<a class="under" href="about.html?person=${investigators.slug(member)}">${esc(investigators.displayName(member))}</a>` : esc(name);
  };
  const years=[...new Set(awards.map(a=>a.year))].sort((a,b)=>b-a);
  return years.map(year=>`<section class="award-year" aria-labelledby="awards-${year}">
    <h2 id="awards-${year}">${icon('medal')}${year}</h2>
    <div>${awards.filter(a=>a.year===year).map(a=>`<article class="award" id="${esc(a.id)}">
      <time class="minor" datetime="${esc(a.startDate)}">${esc(a.date)}</time>
      <h3>${esc(a.title)}</h3>
      <p class="recipients">${a.recipients.split(', ').map(recipient).join(', ')}</p>
      ${a.text?'<p>'+esc(a.text)+'</p>':''}
      <div class="sources">${(a.links||[]).map(link=>'<a class="under" href="'+esc(link.url)+'">'+esc(link.label)+'</a>').join('')}</div>
    </article>`).join('')}</div>
  </section>`).join('');
}
if(page==='awards') $('.award-list').innerHTML=awardTimeline(awardsData,teamData);
if(page==='event'){
  const index=eventsData.findIndex(e=>e.slug===document.body.dataset.event);
  const e=eventsData[index];
  if(e && window.eventReport){
    const article=eventReport(e,index);
    const intro=$('.story-intro'), layout=intro.parentElement;
    document.title=e.title+' | AI for Cognitive Health';
    intro.innerHTML=article.intro;
    const fallback=$('.event-fallback',layout);
    if (e.images?.length && window.mountEventGallery){
      window.mountEventGallery(layout,e,'../');
      fallback?.remove();
    }
    if (article.attachment) {
      $('.event-attachment',layout)?.remove();
      layout.insertAdjacentHTML('beforeend',article.attachment);
    }
    const nav=$('.story-nav');
    $('.related-paper')?.remove();
    nav.insertAdjacentHTML('beforebegin',article.related);
    nav.innerHTML=article.neighbours;
  }
}
const photos=$$('.photo');
if(photos.length && typeof HTMLDialogElement!=='undefined'){
  const viewer=document.createElement('dialog');
  viewer.className='viewer';viewer.setAttribute('aria-label','Image viewer');
  viewer.innerHTML=`<button class="viewer-close" aria-label="Close image" autofocus>${icon('close')}</button>
    <a class="original-image" target="_blank" rel="noopener">Open original image <span aria-hidden="true">↗</span><span class="sr-only"> (opens a new tab)</span></a>
    <button class="prev" aria-label="Previous image">${icon('prev')}</button><img alt="">
    <button class="next" aria-label="Next image">${icon('next')}</button>
    <div class="photo-count" role="status"><span aria-hidden="true"></span><span class="sr-only"></span></div>`;
  document.body.append(viewer);
  const full=$('img',viewer);
  let index=0,start=null,opener=null;
  function show(i){
    index=(i+photos.length)%photos.length;
    full.src=photos[index].href;full.alt=$('img',photos[index]).alt;
    $('.original-image',viewer).href=full.src;
    $('.photo-count span',viewer).textContent=`${index+1} / ${photos.length}`;
    $('.photo-count .sr-only',viewer).textContent=`Image ${index+1} of ${photos.length}. ${full.alt}`;
  }
  photos.forEach((button,i)=>{
    button.setAttribute('aria-haspopup','dialog');
    button.setAttribute('role','button');
    button.addEventListener('keydown',e=>{
      if(e.key===' '){e.preventDefault();button.click();}
    });
    button.addEventListener('click',e=>{
      if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
      e.preventDefault();
      opener=button;
      show(i);viewer.showModal();document.body.classList.add('viewing');
    });
  });
  $('.viewer-close',viewer).onclick=()=>viewer.close();
  if(photos.length===1)$$('.prev,.next,.photo-count',viewer).forEach(el=>el.hidden=true);
  $('.prev',viewer).onclick=()=>show(index-1);
  $('.next',viewer).onclick=()=>show(index+1);
  viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close();});
  viewer.addEventListener('close',()=>{
    start=null;
    document.body.classList.remove('viewing');
    opener?.focus({preventScroll:true});
  });
  viewer.addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
    const to={ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:photos.length-1};
    if(!Object.hasOwn(to,e.key))return;
    e.preventDefault();
    show(to[e.key]);
  });
  full.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null;},{passive:true});
  full.addEventListener('touchcancel',()=>{start=null;});
  full.addEventListener('touchend',e=>{
    if(!start||!e.changedTouches.length)return;
    const dx=e.changedTouches[0].clientX-start.clientX;
    const dy=e.changedTouches[0].clientY-start.clientY;
    start=null;
    if(Math.abs(dx)>44&&Math.abs(dx)>1.4*Math.abs(dy)){
      if(e.cancelable)e.preventDefault();
      show(index+(dx>0?-1:1));
    }
  },{passive:false});
}
themeState();
