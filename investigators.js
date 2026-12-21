'use strict';

// Both editions use classic scripts so the directory works directly from disk.
window.investigators = (() => {
  const safe = value => String(value ?? '').replace(/[&<>"']/g, char =>
    ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[char]));
  const slug = member => member.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  function displayName({name, title, honorific}) {
    // Board members can have a professional title unrelated to their honorific.
    if (honorific) return honorific + ' ' + name;
    if (title === 'Dr.') return 'Dr. ' + name;
    if (/\bProfessor\b/.test(title)) return 'Prof. ' + name;
    return name;
  }
  const total = n => n + (n === 1 ? ' researcher' : ' researchers');

  function portrait(member, loading = 'lazy') {
    return `<img class="person-photo" width="120" height="120" loading="${loading}" decoding="async"
      src="${safe(member.image)}" alt="Portrait of ${safe(displayName(member))}"
      style="object-position:${safe(member.portraitPosition || '50% 25%')}">`;
  }

  function identity(member, heading, href) {
    const label = safe(displayName(member));
    return `<${heading} class="person-name"${href ? '' : ' tabindex="-1"'}>${href ? `<a href="${safe(href)}">${label}</a>` : label}</${heading}>
      ${member.role ? `<span class="person-role">${safe(member.role)}</span>` : ''}
      ${member.title === 'Dr.' ? '' : `<p class="person-title">${safe(member.title)}</p>`}
      <p class="person-university">${safe(member.university)}</p>`;
  }

  function facts(member) {
    return `<dl class="person-facts">
      <dt>Department</dt><dd>${safe(member.department)}</dd>
      <dt>Research discipline</dt><dd>${safe(member.discipline)}</dd>
    </dl>`;
  }

  function card(member, index, edition) {
    const href = edition === 'stories' ? '#person/' + index : 'about.html?person=' + encodeURIComponent(slug(member));
    return `<article class="person-card" id="investigator-${slug(member)}">
      ${portrait(member)}
      <div class="person-copy">
        ${identity(member, edition === 'stories' ? 'h3' : 'h4', href)}
        <details class="person-more">
          <summary><span class="show-person">View details</span><span class="hide-person">Hide details</span>
            <span class="person-sr"> for ${safe(displayName(member))}</span><span class="person-toggle" aria-hidden="true"></span>
          </summary>
          ${facts(member)}
        </details>
      </div>
    </article>`;
  }

  function mount(root, data, edition, active = '', onChange) {
    const groups = [...new Set(data.map(member => member.discipline))];
    const heading = edition === 'stories' ? 'h2' : 'h3';
    const labels = ['All disciplines', ...groups];
    const buttons = edition === 'main' ? `<div class="options investigator-buttons" role="group" aria-label="Filter by discipline">
      ${labels.map(label => `<button type="button">${safe(label)}</button>`).join('')}</div>` : '';
    root.classList.add('people-directory');
    root.innerHTML = `<div class="people-controls">
        ${buttons}
        <select id="discipline" aria-label="Research discipline">
          ${labels.map((label,n) => `<option value="${n ? n - 1 : ''}">${safe(label)}</option>`).join('')}
        </select>
        <p class="people-count" role="status"></p>
      </div>
      ${groups.map((discipline,i) => {
        const members = data.filter(member => member.discipline === discipline);
        return `<section class="discipline-group" aria-labelledby="discipline-${i}">
          <div class="discipline-heading">
            <${heading} id="discipline-${i}">${safe(discipline)}</${heading}>
            <span>${total(members.length)}</span>
          </div>
          <div class="people-grid">${members.map(member => card(member, data.indexOf(member), edition)).join('')}</div>
        </section>`;
      }).join('')}`;

    const select = root.querySelector('select');
    const filters = root.querySelectorAll('button');
    const sections = root.querySelectorAll('.discipline-group');
    const status = root.querySelector('.people-count');
    function filter(value) {
      const focused = document.activeElement;
      if (!groups.some((_,i) => String(i) === value)) value = '';
      select.value = value;
      filters.forEach((button,i) => button.setAttribute('aria-pressed', String(i === select.selectedIndex)));
      let count = 0;
      sections.forEach((section,i) => {
        section.hidden = value !== '' && i !== Number(value);
        if (!section.hidden) count += section.querySelectorAll('article').length;
      });
      // In a single section its visible heading already includes the count.
      status.classList.toggle('person-sr', value !== '');
      status.textContent = total(count) + (value === '' ? ' across ' + groups.length + ' disciplines' : '');
      if (root.contains(focused) && focused.closest('[hidden]')) activeControl().focus();
    }
    const activeControl = () => select.hidden ? filters[select.selectedIndex] : select;
    function selectDiscipline(value) {
      filter(value);
      onChange?.(value);
    }
    filters.forEach((button,i) => button.addEventListener('click', () => selectDiscipline(select.options[i].value)));
    select.addEventListener('change', () => selectDiscipline(select.value));
    filter(String(active));
    if (filters.length) {
      const desktop = matchMedia('(min-width:1180px)');
      const buttons = root.querySelector('.investigator-buttons');
      function layout() {
        const focused = document.activeElement;
        const transfer = buttons.contains(focused) || focused === select;
        select.hidden = desktop.matches;
        buttons.hidden = !desktop.matches;
        if (transfer) activeControl().focus();
      }
      layout();
      desktop.addEventListener('change', layout);
    }
    return filter;
  }

  function profile(member, returnURL, contactURL, entries = 0) {
    const links = [
      entries > 0 && '<a href="publications.html?author=' + encodeURIComponent(slug(member)) + '">View publications (' + entries + (entries===1 ? ' entry' : ' entries') + ')</a>',
      member.projectContact && contactURL && `<a href="${safe(contactURL)}">Project contact details</a>`,
      member.profileUrl && `<a href="${safe(member.profileUrl)}" target="_blank" rel="noopener">CUHK profile <span aria-hidden="true">↗</span></a>`
    ].filter(Boolean);
    return `<article class="individual-person">
      <a class="people-back" href="${safe(returnURL)}"><span aria-hidden="true">← </span>All researchers</a>
      <div class="person-card">
        ${portrait(member, 'eager')}
        <div class="person-copy">
          ${identity(member, 'h1')}${facts(member)}
          ${links.length ? `<div class="person-links">${links.join('')}</div>` : ''}
        </div>
      </div>
    </article>`;
  }
  // Only show work that explicitly credits this member. Paper bylines have
  // already been matched by catalogue.membersOf, including listed name variants.
  function contributions(member, papers, events, awards, dateLabel) {
    const item = (label,title,url,detail) =>
      `<li><a href="${safe(url)}"><small>${safe(label)}${detail?' · '+safe(detail):''}</small>${safe(title)}</a></li>`;
    const section = (heading,items) => items.length ?
      `<section><h2>${heading}</h2><ul>${items.join('')}</ul></section>` : '';
    const articles = papers.filter(p=>!p.copyOf).sort((a,b)=>b.year-a.year);
    const name = displayName(member);
    const mentions = events.filter(e=>[e.summary,e.text].some(text=>text?.includes(name)));
    const recognition = awards.filter(a=>a.recipients.split(', ').includes(member.name));
    const sections = [
      section(articles.length>3 ? 'Recent publications' : 'Project publications',
        articles.slice(0,3).map(p=>item(p.type,p.title,'publications.html#paper-'+p.id,p.year))),
      section('Events and outreach',mentions.slice(0,3).map(e=>item(e.format,e.title,(window.contentUpdates?.storyUrl(e) ?? 'events/' + e.slug + '.html'),dateLabel(e)))),
      section('Awards',recognition.map(a=>item('Award',a.title,'awards.html#'+a.id,a.year)))
    ].join('');
    return sections ? `<div class="profile-work">${sections}</div>` : '';
  }
  return { mount, profile, slug, displayName, contributions };
})();
