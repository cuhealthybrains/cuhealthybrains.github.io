'use strict';

// The enclosing link supplies the event name. Keep full photos for enlargement.
window.eventPreview = function eventPreview(event, showCount = false) {
  const box = document.createElement('span');
  box.className = 'event-preview';
  const images = event.images || [];
  if (images.length) {
    const image = document.createElement('img');
    image.loading = 'lazy';
    image.decoding = 'async';
    image.alt = event.alt?.[0] || '';
    image.setAttribute('aria-hidden', 'true');
    image.src = event.preview || images[0];
    if (event.previewFit === 'contain') box.classList.add('preview-document');
    box.append(image);
    if (showCount && (images.length > 1 || event.video)) {
      const count = document.createElement('span');
      count.className = 'preview-count';
      count.textContent = event.video ? 'Video' : images.length + ' photos';
      box.append(count);
    }
  } else if (event.coverText) {
    box.classList.add('preview-programme');
    box.setAttribute('aria-hidden','true');
    const name = document.createElement('span');
    name.textContent = event.coverText;
    box.append(name);
  } else {
    box.classList.add('preview-illustration');
    box.innerHTML = '<svg aria-hidden="true" viewBox="0 0 110 76" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="15" y="9" width="80" height="58" rx="7"/><path d="M24 19h62v37H24zM52 61.5h6M31 38h10l4-9 5 18 6-24 5 19 4-10 3 6h11"/></svg>';
  }
  return box.outerHTML;
};

// A single local gallery, shared by both layouts. No requests to the old site.
window.mountEventGallery = function mountEventGallery(container, event, base = '') {
  const images = event.images || [];
  const count = images.length;
  if (!count) return;
  const make = (tag, cls, parent) => {
    const el = document.createElement(tag);
    el.className = cls;
    parent.append(el);
    return el;
  };
  const paths = {
    previous:'M15 5l-7 7 7 7', next:'M9 5l7 7-7 7',
    close:'M5 5l14 14M5 19 19 5', expand:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',
    photos:'M3 5h18v14H3zM3 16l6-6 5 5 3-3 4 4M16 8h.1'
  };
  const icon = name => '<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" fill="none"><path d="'+paths[name]+'"/></svg>';
  function button(parent, cls, label, symbol) {
    const el = make('button', cls, parent);
    el.type = 'button';
    el.setAttribute('aria-label',label);
    if (symbol) el.innerHTML = icon(symbol);
    return el;
  }
  container.classList.add('event-layout');
  if (container.querySelector('h1').textContent.length > 120) container.classList.add('long-title');
  if (event.video) {
    const video = make('video','eg-video',container);
    video.controls = true;
    video.playsInline = true;
    video.preload = 'none';
    video.poster = base + images[0];
    video.src = base + event.video;
    video.setAttribute('aria-label',event.title);
    const file = make('a','eg-video-link',container.querySelector('.event-copy'));
    file.href = video.src;
    file.textContent = 'Open the presentation video (MP4)';
    if (window.presentationCaptions) mountTranscript(video, window.presentationCaptions);
    return;
  }

  // A local VTT file would be cross-origin in some file:// browsers. Build
  // the browser track and the transcript from the same editable cue list.
  function mountTranscript(video, chapters) {
    const stamp = seconds => new Date(Math.round(seconds * 1000)).toISOString().slice(11,23);
    const vtt = chapters.flatMap(part => part.cues).map(([from,to,text]) =>
      stamp(from) + ' --> ' + stamp(to) + '\n' + text).join('\n\n');
    const file = new Blob(['WEBVTT\n\n',vtt,'\n'], {type:'text/vtt;charset=utf-8'});
    const track = make('track','',video);
    track.kind = 'captions';
    track.label = 'English';
    track.srclang = 'en';
    track.default = true;
    track.src = URL.createObjectURL(file);

    const panel = make('details','eg-transcript',container);
    make('summary','',panel).textContent = 'Read the video transcript';
    const download = make('a','under',panel);
    download.download = event.slug + '-en.vtt';
    download.href = track.src;
    download.textContent = 'Download English captions (VTT)';
    for (const {heading,cues} of chapters) {
      const chapter = make('section','eg-chapter',panel);
      const start = cues[0][0], time = stamp(start).slice(3,8);
      const jump = button(chapter,'eg-time','Play from '+time+' · '+heading);
      jump.textContent = time;
      jump.addEventListener('click', () => {
        video.currentTime = start;
        video.focus({preventScroll:true});
        video.scrollIntoView({block:'center',behavior:'instant'});
        video.play().catch(() => video.focus());
      });
      const text = make('div','',chapter);
      make('h2','',text).textContent = heading;
      make('p','',text).textContent = cues.map(cue => cue[2].replaceAll('\n',' ')).join(' ');
    }
  }

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const stage = button(container,'eg-stage','Enlarge image');
  stage.setAttribute('aria-haspopup','dialog');
  const large = make('img','',stage);
  large.draggable = false;
  make('span','eg-expand',stage).innerHTML = icon('expand');
  const dialog = make('dialog','eg-dialog',container);
  dialog.setAttribute('aria-label',event.title);
  const close = button(dialog,'eg-control eg-close','Close image','close');
  close.autofocus = true;
  const original = make('a','original-image',dialog);
  original.target='_blank';
  original.rel='noopener';
  original.innerHTML='Open original image <span aria-hidden="true">↗</span><span class="sr-only"> (opens a new tab)</span>';
  const full = make('img','eg-full',dialog);
  const describe = i => event.alt?.[i] || event.title + ' · ' + (i+1);
  let index = 0, strip, selected, counter, modalCount;
  const thumbs = [];

  function select(n, focus = false) {
    index = (n + count) % count;
    const label = count === 1 ? describe(index) : 'Photo '+(index+1)+' of '+count+' · '+describe(index);
    large.src = base + (index === 0 && event.stage || images[index]);
    large.alt = describe(index);
    original.href = base + images[index];
    stage.setAttribute('aria-label','Enlarge '+label);
    if (dialog.open) {
      full.src = base + images[index];
      full.alt = large.alt;
    }
    if (!strip) return;
    if (selected) {
      selected.tabIndex = -1;
      selected.removeAttribute('aria-current');
    }
    selected = thumbs[index];
    selected.tabIndex = 0;
    selected.setAttribute('aria-current','true');
    for (const status of [counter, modalCount]) {
      status.firstElementChild.textContent = (index + 1)+' / '+count;
      // A focused thumbnail already identifies the image and its position.
      const announce = !focus && status === (dialog.open ? modalCount : counter);
      status.lastElementChild.textContent = announce ? label : '';
    }
    if (focus) selected.focus({preventScroll:true});
    // Move only the horizontal strip, so a visitor never loses their reading position.
    const begin = selected.offsetLeft, end = begin + selected.offsetWidth;
    if (begin < strip.scrollLeft || end > strip.scrollLeft + strip.clientWidth) {
      strip.scrollTo({left:begin - (strip.clientWidth-selected.offsetWidth)/2,
        behavior:motion.matches || focus ? 'instant' : 'smooth'});
    }
  }

  const move = delta => select(index+delta);
  function photoStatus(parent) {
    const status = make('span','eg-status',parent);
    make('span','',status);
    make('span','sr-only',status).setAttribute('role','status');
    return status;
  }
  function pair(parent, names, action) {
    const prev = button(parent,'eg-control eg-prev',names[0],'previous');
    const next = button(parent,'eg-control eg-next',names[1],'next');
    prev.onclick = () => action(-1);
    next.onclick = () => action(1);
    return [prev,next];
  }
  if (count > 1) {
    container.classList.add('eg-multiple');
    const bar = make('section','eg-bar',container);
    bar.setAttribute('aria-label','Event photo gallery');
    const toolbar = make('div','eg-toolbar',bar);
    const title = make('h2','eg-title',toolbar);
    title.innerHTML = icon('photos') + 'Event photos';
    counter = photoStatus(toolbar);
    const labels = ['Previous photo','Next photo'];
    pair(toolbar,labels,move);
    strip = make('div','eg-strip',bar);
    strip.setAttribute('role','group');
    strip.setAttribute('aria-label','Photo thumbnails. Use the arrow keys, Home or End.');
    images.forEach((src,i) => {
      const thumb = button(strip,'eg-thumbnail','Show photo '+(i+1)+' of '+count+' · '+describe(i));
      thumb.tabIndex = -1;
      const img = make('img','',thumb);
      img.alt = '';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.draggable = false;
      const small = event.strip && event.strip + src.split('/').pop().replace(/\.[^.]+$/,'.webp');
      img.src = base + (small || src);
      thumb.onclick = () => select(i);
      thumbs.push(thumb);
      // Match the source to its image even if the gallery is reordered.
      const credit = event.photoCredits?.[src];
      if (!credit || ![credit.source, credit.url].every(url => /^https:\/\//i.test(url))) return;
      const line = make('small','eg-credit',bar);
      function reference(url,text) {
        const link = make('a','under',line);
        link.href = url;
        link.target = '_blank';
        link.rel = 'noopener';
        link.textContent = text;
        return link;
      }
      const positions = images.flatMap((file,n) =>
        file === src || credit.also?.includes(file) ? [n+1] : []);
      const photos = positions.length === 1 ? 'Photo '+positions[0] :
        'Photos '+positions.slice(0,-1).join(', ')+' and '+positions.at(-1);
      line.append(photos+' from ');
      const source = reference(credit.source,credit.name);
      if (credit.lang) source.lang = credit.lang;
      line.append(' · ');
      reference(credit.url,credit.label);
    });
    // Leave vertical wheel and trackpad gestures to the page.
    pair(dialog,labels,move);
    modalCount = photoStatus(dialog);
    container.addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.target.closest('.event-copy')) return;
      const to = {ArrowLeft:index-1, ArrowRight:index+1, Home:0, End:count-1};
      if (!Object.hasOwn(to,e.key)) return;
      e.preventDefault();
      select(to[e.key],strip.contains(e.target));
    });
    for (const target of [stage,full]) {
      let start;
      target.addEventListener('touchstart',e=>{
        start = e.touches.length === 1 ? e.touches[0] : null;
      },{passive:true});
      target.addEventListener('touchcancel',()=>{start=null;});
      target.addEventListener('touchend',e=>{
        if (!start || !e.changedTouches.length) return;
        const x = e.changedTouches[0].clientX-start.clientX;
        const y = e.changedTouches[0].clientY-start.clientY;
        start = null;
        if (Math.abs(x)>44 && Math.abs(x)>1.4*Math.abs(y)) {
          if (e.cancelable) e.preventDefault();
          move(x<0?1:-1);
        }
      },{passive:false});
    }
  }
  stage.onclick = () => {
    full.src = base + images[index];
    full.alt = large.alt;
    dialog.showModal();
  };
  close.onclick = () => dialog.close();
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  dialog.addEventListener('close',()=>stage.focus({preventScroll:true}));
  select(0);
};
