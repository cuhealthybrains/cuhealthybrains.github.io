'use strict';
const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const page = document.body.dataset.page;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const icons = {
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
function setOpen(btn,open) {
  btn.setAttribute('aria-expanded',String(open));
  if(btn===menu){
    nav.classList.toggle('open',open);
    menu.innerHTML=icon(open?'close':'menu');
    menu.setAttribute('aria-label',open?'Close navigation':'Open navigation');
    if(open) $('a',nav).focus({preventScroll:true});
  }else $('#'+btn.getAttribute('aria-controls')).hidden=!open;
}
function closeAll() { [menu,...triggers].forEach(btn=>setOpen(btn,false)); }
[menu,...triggers].forEach(btn=>btn.addEventListener('click',()=>{
  const open=btn.getAttribute('aria-expanded')!=='true';
  triggers.forEach(b=>setOpen(b,false));
  if(btn.matches('.theme-trigger'))setOpen(menu,false);
  setOpen(btn,open);
}));
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return;
  const btn=triggers.find(b=>b.getAttribute('aria-expanded')==='true')|| (nav.classList.contains('open')&&menu);
  if(btn){setOpen(btn,false);btn.focus();}
});
document.addEventListener('click',e=>{
  if(!e.composedPath().includes($('.site-head'))||e.target.closest('a'))closeAll();
});
document.addEventListener('focusin',e=>{
  if (!e.target.closest('.site-head'))closeAll();
  else triggers.forEach(b=>{if(!b.parentElement.contains(e.target))setOpen(b,false);});
});
matchMedia('(max-width:1000px)').addEventListener('change',closeAll);

// File URLs may use per-document storage. Pass the selection between pages there.
function themeState() {
  const name=document.documentElement.dataset.theme;
  $$('[data-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.choice===name)));
  if(location.protocol==='file:'){
    $$('a[href*=".html"]').forEach(a=>{
      const u=new URL(a.href);
      if(u.protocol==='file:'){u.searchParams.set('theme',name);a.href=u.href;}
    });
  }
}
$$('[data-choice]').forEach(b=>b.addEventListener('click',()=>{
  const name=b.dataset.choice;
  document.documentElement.dataset.theme=name;
  try{localStorage.setItem('hbp-theme',name);}catch{}
  if(location.search.includes('theme=')){
    const loc=new URL(location.href);loc.searchParams.set('theme',name);
    try {history.replaceState(history.state,'',loc);}catch{}
  }
  themeState();closeAll();$('.theme-trigger').focus({preventScroll:true});
}));
window.addEventListener('pageshow',e=>{
  if(!e.persisted)return;
  try{document.documentElement.dataset.theme=localStorage.getItem('hbp-theme')||document.documentElement.dataset.theme;}catch{}
  closeAll(); themeState();
});

function threads(target){
  const paths=Array.from({length:23},(_,i)=>`<path d="M-40 ${118+i*4} C 265 ${390-i*7}, 480 ${145+i*5}, 800 ${186+i*3} S1250 ${285-i*13}, 1480 ${80+i*4}"/>`).join('');
  target.innerHTML=`<svg class="threads" aria-hidden="true" viewBox="0 0 1440 300" fill="none" stroke="currentColor" stroke-width="0.85" preserveAspectRatio="none">${paths}</svg>`;
}
$$('.hero-waves,.mast-waves').forEach(threads);
// The homepage, Community study and event archive all use the same activity records.
const communityType='Community study';
const eventDate=e=>e.date?`<time datetime="${e.date}">${dateText(e.date)}</time>`:'';
const chineseHeading=e=>e.chineseTitle?`<p class="event-zh" lang="zh-Hant">${esc(e.chineseTitle)}</p>`:'';
$$('[data-community]').forEach(list=>{
  const compact=page==='index';
  const activities=eventsData.filter(e=>e.category===communityType && (!compact||e.date))
    .sort((a,b)=>b.date.localeCompare(a.date));
  list.innerHTML=activities.map(e=>`<a class="study-activity" href="events/${e.slug}.html">
    ${compact?icon(e.symbol):eventPreview(e)}${eventDate(e)}
    <h3>${esc(e.title)}</h3>
    ${compact?'':chineseHeading(e)}
    <span class="study-category">${esc([e.format,e.location].filter(Boolean).join(' · '))}</span>
    ${compact?'':'<p class="study-summary">'+esc(e.summary||e.text)+'</p>'}</a>`).join('');
});
if(page==='index'){
  const latest=publicationsData[0], award=awardsData[0];
  const highlights=eventsData.filter(e=>!e.date);
  const meeting=eventsData.find(e=>e.date && e.category!==communityType);
  if(meeting)highlights.push(meeting);
  $('#updates').innerHTML=[
    ['Publication',latest.title,latest.venue.match(/[A-Za-z]+ \d{4}$/)?.[0]||latest.year,'publications.html'],
    ...highlights.map(e=>[e.format,e.title,dateText(e.date),'events/'+e.slug+'.html',e]),
    ['Award',award.title,award.date,'awards.html']
  ].map(([type,title,date,href,event])=>`<a class="update${event?' event-update':''}" href="${href}"><span class="minor">${esc(type)}</span><h3>${event?eventPreview(event):''}${esc(title)}</h3>${date?'<time>'+esc(date)+'</time>':''}</a>`).join('');
  $$('.steps button').forEach(b=>b.addEventListener('click',()=>{
    $$('.steps button').forEach(step=>{
      step.setAttribute('aria-expanded',String(step===b));
      $('#'+step.getAttribute('aria-controls')).hidden=step!==b;
    });
  }));
  const lines=Array.from({length:84},(_,i)=>{
    const amp=2+Math.abs(Math.sin(i*3.22)*Math.cos(i*.167))*52*Math.sin(Math.PI*i/84);
    return `<path d="M${i*4+4} ${60-amp}v${amp*2}" />`;
  }).join('');
  const diagram=content=>`<svg viewBox="0 0 340 120" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true">${content}</svg>`;
  $('.recording').innerHTML=diagram(lines);
  $('.analysis').innerHTML=diagram(lines+'<g fill="currentColor" opacity=".12" stroke="none"><rect x="39" width="62" y="0" height="120" rx="9"/><rect x="161" width="42" height="120" rx="9"/><rect x="245" width="60" height="120" rx="9"/></g>');
  $('.monitoring').innerHTML=diagram([0,1,2].map(i=>`<g transform="translate(${i*117},0) scale(.31,${.55+i*.17}) translate(0,${60/(.55+i*.17)-60})" stroke-width="4">${lines}</g>`).join(''));
  if('IntersectionObserver'in window&&!reduced.matches){
    const io=new IntersectionObserver(entries=>entries.forEach(({isIntersecting,target})=>{
      if(!isIntersecting)return;
      io.unobserve(target);
      target.animate([{opacity:.25,transform:'translateY(16px)'},{opacity:1,transform:'none'}],{duration:550,easing:'ease-out'});
      $$('[data-count]',target).forEach(el=>{
        const t0=performance.now();
        function tick(t){const k=Math.max(0,Math.min(1,(t-t0)/900));el.textContent=Math.round(el.dataset.count*(1-(1-k)**3))+'%';if(k<1)requestAnimationFrame(tick);}
        requestAnimationFrame(tick);
      });
    }),{threshold:.04});
    $$('.reveal').forEach(el=>io.observe(el));
  }
}

themeState();
// Data is held in separate classic scripts so the archive also works from disk.
// Store filters on this history entry so Back can restore the matching results.
const savedFilters=history.state?.[page]||{};
function rememberFilters(filters){
  try {history.replaceState({...history.state,[page]:filters},'');} catch {}
}
function choiceGroup(labels,changed){
  const group=$('.options');
  group.innerHTML=labels.map((label,i)=>`<button type="button" aria-pressed="${i===0}">${esc(label)}</button>`).join('');
  const buttons=$$('button',group);
  function choose(index){
    buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
    changed(index?labels[index]:'');
  }
  buttons.forEach((button,i)=>button.addEventListener('click',()=>choose(i)));
  return value=>choose(Math.max(0,labels.indexOf(value)));
}
if(page==='sitemap'){
  function directory(items,group,link){
    return [...new Set(items.map(item=>item[group]))].map(key=>
      `<section><h3>${esc(key)}</h3><ul>${items.filter(item=>item[group]===key).map(item=>
        `<li>${link(item)}</li>`).join('')}</ul></section>`).join('');
  }
  $('#map-people').innerHTML=directory(teamData,'discipline',member=>
    `<a href="about.html?person=${encodeURIComponent(investigators.slug(member))}">${esc(investigators.displayName(member))}</a>`);
  $('#map-events').innerHTML=directory(eventsData,'category',e=>
    `<a href="events/${esc(e.slug)}.html">${esc(e.title)}${e.date?' · '+esc(dateText(e.date)):''}</a>`);
}
if(page==='about'){
  const id=new URLSearchParams(location.search).get('person');
  const member=teamData.find(m=>investigators.slug(m)===id);
  if(member){
    const displayName=investigators.displayName(member);
    document.title=displayName+' | Healthy Brain Project';
    $('meta[name="description"]').content=[displayName,member.department,member.university].join(' · ');
    $('#main').classList.add('wrap','section');
    $('#main').innerHTML=investigators.profile(member,'about.html#investigators','contact.html');
  }else{
    investigators.mount($('[data-investigators]'),teamData,'main',savedFilters.discipline,
      discipline=>rememberFilters({discipline}));
    $('.advisor-list').innerHTML=advisorsData.map(m=>`<article><h3>${esc(investigators.displayName(m))}</h3><p>${esc(m.title)}</p></article>`).join('');
  }
}
function codeLink(r){
  const label=esc(r.url.split('/').pop().replace(/\.git$/,''));
  const original=ext(r.url,'GitHub · '+label);
  if(!r.unavailable)return original;
  const alternative=r.alternativeUrl?ext(r.alternativeUrl,'Author’s code · '+label):'';
  return alternative+`<details><summary>${label} · original link unavailable</summary>
    <p>The project link may be private or have moved. ${original}</p></details>`;
}
if(page==='research'){
  const manuscript=transferData.find(t=>!t.paperUrl);
  if(manuscript)$('#applications details').insertAdjacentHTML('beforeend',
    `<p><strong>${esc(manuscript.date)}</strong><br>${esc(manuscript.title)}<br>${esc(manuscript.authors)}</p>
     <div class="sources">${codeLink(manuscript)}</div>`);
}
function paperItem(item){
  const {title,authors,year,url,type,doi,venue}=item;
  const label=url.endsWith('.pdf')?icon('pdf')+' Open PDF':'View paper';
  return `<article class="paper"><div class="paper-meta"><b>${year}</b><span>${type}</span></div>
    <div><h3>${ext(url,esc(title),'')}</h3>
    <p>${esc(authors)}</p><p class="venue">${esc(venue)}</p>
    <div class="sources">${ext(url,label)}${doi?ext('https://doi.org/'+doi,esc(doi)):''}${item.software.map(codeLink).join('')}</div></div>
  </article>`;
}
function eventItem(e){
  const count=e.images?.length||0;
  const media=e.video?icon('film')+'Video':count>1?icon('album')+count+' photos':'';
  const category=e.category===communityType?e.category+' · '+e.format:e.category;
  return `<a class="event-card" href="events/${e.slug}.html">
    ${eventPreview(e)}
    <div>
      <div class="event-meta"><span class="event-kind">${esc(category)}</span>${media?'<span class="event-media">'+media+'</span>':''}</div>
      <h2>${esc(e.title)}</h2>${chineseHeading(e)}
      ${e.date||e.location?`<div class="event-when">${eventDate(e)}${e.location?'<span>'+esc(e.location)+'</span>':''}</div>`:''}
    </div></a>`;
}
function archive(data,render,singular,plural){
  const q=$('#q'),year=$('#year'),form=$('.tools'),output=$('.papers,.event-grid');
  const getYear=r=>String(r.year||r.date?.slice(0,4)||'');
  const years=[...new Set(data.map(getYear).filter(Boolean))].sort().reverse();
  years.forEach(y=>year.add(new Option(y,y)));
  const category=$('#category');
  if(category){
    const labels=[...new Set(data.map(e=>e.category))].sort();
    labels.forEach(label=>category.add(new Option(label,label)));
    category.addEventListener('change',update);
  }
  let type='';
  const normalise=s=>s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
    .replace(/[’‘]/g,"'").replace(/[—–]/g,'-').replace(/\bprof(?:essor)?\.?(?=\s|$)/g,'prof.');
  const locations=new Set(data.flatMap(r=>(r.location||'').split(',').map(place=>normalise(place.trim()))).filter(Boolean));
  const categories=new Set(data.filter(r=>r.category).map(r=>normalise(r.category)));
  const records=data.map(r=>({r,search:normalise([r.title,r.authors,r.text,r.venue,r.doi,r.type,r.date,r.year,
    r.activity,r.format,r.category?.includes('&')?'':r.category,r.originalTitle,r.chineseTitle,r.location,r.summary,r.date&&dateText(r.date),
    r.software?.map(t=>[t.url,t.alternativeUrl,t.title].join(' ')).join(' ')].join(' '))}));
  function update(){
    rememberFilters({query:q.value,year:year.value,category:category?.value,type});
    const input=normalise(q.value.trim()).replace(/\s+/g,' ');
    // Citation author lists omit honorifics.
    const query=page==='publications'?input.replace(/^(?:prof|dr)\. /,''):input;
    const categoryQuery=categories.has(query);
    const terms=locations.has(query)?[query]:query.split(' ');
    const results=records.filter(({r,search})=>
      (!year.value||year.value===getYear(r))&&(!type||r.type===type)&&
      (!category?.value||category.value===r.category)&&
      (categoryQuery?normalise(r.category)===query:terms.every(term=>search.includes(term))));
    const n=results.length;
    $('.count').textContent=n?`${n} ${n===1?singular:plural}`:'No matches. Try another search or reset the filters.';
    output.innerHTML=results.map(({r})=>render(r)).join('');
    themeState();
  }
  const selectType=category?update:choiceGroup(['All papers','Conference','Journal'],value=>{
    type=value;
    update();
  });
  form.addEventListener('submit',e=>{e.preventDefault(); update();});
  form.addEventListener('reset',e=>{e.preventDefault();q.value='';year.value='';if(category)category.value='';selectType();q.focus();});
  q.addEventListener('input',update);year.addEventListener('change',update);
  q.value=savedFilters.query||'';
  year.value=savedFilters.year||'';
  if(category)category.value=savedFilters.category||'';
  selectType(savedFilters.type);
}
if(page==='publications'){
  const papers=publicationsData.map(p=>({...p,software:transferData.filter(t=>t.paperUrl===p.url)}));
  archive(papers.sort((a,b)=>b.year-a.year),paperItem,'paper','papers');
}
if(page==='events')archive(eventsData,eventItem,'event','events');
if(page==='technology'){
  $('.trial').innerHTML=`<div class="trial-image"><img src="assets/illustrations/speech.webp" width="1881" height="836" alt="Illustration of a ferry on Victoria Harbour in Hong Kong"></div>
   <div><div class="eyebrow">Community pilot</div><h2>Screening outside the clinic</h2><p>The team tested speech-based screening apps in the Jockey Club Charles Kao Brain Health Services mobile vehicle.</p>
   <div class="actions">${ext(trialData.url,'View the trial on Facebook','btn')}<a class="under" href="research.html#community">Research background</a></div></div>`;
}
if(page==='awards'){
  $('.award-list').innerHTML=awardsData.map(a=>`<article class="award">
     <div class="award-art">${icon('medal')}<span>${a.year}</span></div>
     <div><time class="minor">${esc(a.date)}</time><h2>${esc(a.title)}</h2>
     <p><strong>${esc(a.recipients)}</strong></p>${a.text?'<p>'+esc(a.text)+'</p>':''}</div>
    </article>`).join('');
}
if(page==='event'){
  const i=eventsData.findIndex(e=>e.slug===document.body.dataset.event),e=eventsData[i];
  if(e){
    const intro=$('.story-intro');
    const story=$('#story');
    const meta=`<div class="story-meta"><span class="event-kind">${esc(e.format)}</span>${eventDate(e)}
      ${e.location?'<span>'+esc(e.location)+'</span>':''}</div>`;
    intro.replaceChildren(story);
    story.insertAdjacentHTML('beforebegin',meta+'<h1>'+esc(e.originalTitle||e.title)+'</h1>'+chineseHeading(e));
    const links=e.links.map(l=>ext(l.url.startsWith('assets/')?'../'+l.url:l.url,esc(l.label)));
    if(e.category===communityType)links.push('<a href="../events.html">All events &amp; workshops</a>');
    story.innerHTML=e.text.split(/\n+/).map(p=>'<p>'+esc(p)+'</p>').join('')+
      (links.length?'<div class="sources">'+links.join('')+'</div>':'');
    if(e.images?.length) window.mountEventGallery(intro.parentElement,e,'../');
    $('.story-nav').innerHTML=[eventsData[i+1],eventsData[i-1]].map((other,n)=>{
      if(!other)return '';
      const label=!e.date||!other.date?other.format:other.date===e.date?'Also this month':n?'Newer event':'Older event';
      return `<a href="${other.slug}.html"><span class="minor">${esc(label)}</span>${esc(other.title)}</a>`;
    }).join('');
  }
}
const photos=$$('.photo');
if(photos.length){
  const viewer=document.createElement('dialog');
  viewer.className='viewer';viewer.setAttribute('aria-label','Image viewer');
  viewer.innerHTML=`<button class="viewer-close" aria-label="Close image" autofocus>${icon('close')}</button>
    <button class="prev" aria-label="Previous image">${icon('prev')}</button><img alt="">
    <button class="next" aria-label="Next image">${icon('next')}</button>
    <div class="photo-count" aria-live="polite"></div>`;
  document.body.append(viewer);
  const full=$('img',viewer);
  let index=0,start=null;
  function show(i){
    index=(i+photos.length)%photos.length;
    full.src=photos[index].dataset.src;full.alt=$('img',photos[index]).alt;
    $('.photo-count',viewer).textContent=`${index+1} / ${photos.length}`;
  }
  photos.forEach((button,i)=>button.addEventListener('click',()=>{
    show(i);viewer.showModal();document.body.classList.add('viewing');
  }));
  $('.viewer-close',viewer).onclick=()=>viewer.close();
  if(photos.length===1)$$('.prev,.next,.photo-count',viewer).forEach(el=>el.hidden=true);
  $('.prev',viewer).onclick=()=>show(index-1);
  $('.next',viewer).onclick=()=>show(index+1);
  viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close();});
  viewer.addEventListener('close',()=>document.body.classList.remove('viewing'));
  viewer.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft')show(index-1);
    if(e.key==='ArrowRight')show(index+1);
  });
  viewer.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null;},{passive:true});
  viewer.addEventListener('touchend',e=>{
    if(!start)return;
    const dx=e.changedTouches[0].clientX-start.clientX;
    const dy=e.changedTouches[0].clientY-start.clientY;
    if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy))show(index+(dx>0?-1:1));
    start=null;
  },{passive:true});
}
themeState();
