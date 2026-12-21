'use strict';

// Existing reports keep their own HTML. New stories share events/story.html.
window.eventReport = function eventReport(e,index) {
  const local = (url,label) => `<a href="${esc(url)}">${esc(label)}</a>`;
  const paragraphs = text => text.split(/\n+/).map(s=>`<p>${esc(s)}</p>`).join('');
  const chinese = html => html.replace(/[\u3400-\u9fff][\u3400-\u9fff「」—，、]+/gu,
    run=>`<span lang="zh-Hant">${run}</span>`);
  const community = e.category===communityType;
  const title = community && e.originalTitle ? e.originalTitle : e.title;
  const summary = !community && e.summary;
  let lead = paragraphs(summary || e.text);

  // Only link names that already appear with their honorific in the prose.
  for (const member of teamData) {
    const name = investigators.displayName(member);
    if (lead.includes(esc(name))) {
      const href = '../about.html?person=' + investigators.slug(member);
      lead = lead.replace(esc(name),local(href,name));
    }
  }
  const record = summary || (!community && e.originalTitle && e.originalTitle!==title);
  const archive = record ? `<details class="event-record">
    <summary>${summary?'Full event record':'Full event title'}</summary>
    ${e.originalTitle && e.originalTitle!==title ? '<p><strong>'+chinese(esc(e.originalTitle))+'</strong></p>' : ''}
    ${summary ? chinese(paragraphs(e.text)) : ''}
    ${e.postDate ? '<p>Project report published <time datetime="'+esc(e.postDate)+'">'+esc(dateText(e.postDate))+'</time>.</p>' : ''}
  </details>` : '';

  const links = (e.links || []).map(l=>l.url.startsWith('../') ? local(l.url,l.label) :
    ext(l.url.startsWith('assets/') ? '../'+l.url : l.url,esc(l.label)));
  if (community) links.push(local('../technology.html#'+(e.format==='Pilot'?'pilots':'showcases'),
    e.format==='Pilot'?'All community pilots':'All community showcases'));
  const outlet = e.publisher ? '<p class="story-source">'+esc(e.publisher)+
    (e.publisherZh ? ' <span lang="zh-Hant">（'+esc(e.publisherZh)+'）</span>' : '')+'</p>' : '';
  const byline = e.journalist ? '<p class="story-byline">Interview by <span lang="zh-Hant">'+esc(e.journalist)+'</span></p>' : '';
  const intro = `<div class="story-meta"><span class="event-kind">${esc(e.format)}</span>${eventDate(e)}
    ${e.location ? '<span>'+esc(e.location)+'</span>' : ''}</div>${outlet}
    <h1>${esc(title)}</h1>${chineseHeading(e)}${byline}
    <div id="story">${chinese(lead)}${archive}
      ${links.length ? '<div class="sources">'+links.join('')+'</div>' : ''}
    </div>`;
  const a=e.attachment;
  const attachment = a ? `<aside class="event-attachment" aria-label="Related archive record">
    <span class="minor">Related talk</span>
    <h2>${esc(a.title)}</h2>
    <p>${chinese(esc(a.caption))}</p>
    <a href="../${esc(a.url)}"><img alt="${esc(a.alt)}" src="../${esc(a.preview || a.url)}" loading="lazy">Open this archive record</a>
  </aside>` : '';
  const paper=e.relatedPaper && publicationsData.find(p=>p.id===e.relatedPaper);
  const related=paper ? `<aside class="related-paper" aria-label="Related research"><span class="minor">Related research · ${esc(paper.year)}</span>
    ${local('../publications.html#paper-'+paper.id,paper.title)}</aside>` : '';
  const neighbours = [eventsData[index+1],eventsData[index-1]].map((other,n)=>{
    if(!other)return '';
    const label=!e.date||!other.date ? other.format : other.date===e.date ? 'Same date' : n ? 'Newer event' : 'Older event';
    return `<a href="../${esc((window.contentUpdates?.storyUrl(other) ?? 'events/' + other.slug + '.html'))}"><span class="minor">${esc(label)}</span>${esc(other.title)}</a>`;
  }).join('');
  return {title,intro,attachment,related,neighbours};
};
