'use strict';

// Preview links use the same local files as the event viewer. The enclosing
// link supplies the event name, so the thumbnail is decorative in the list.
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
    image.src = images[0];
    if (event.previewFit === 'contain') box.classList.add('preview-document');
    box.append(image);
    if (showCount && (images.length > 1 || event.video)) {
      const count = document.createElement('span');
      count.className = 'preview-count';
      count.textContent = event.video ? 'Video' : images.length + ' photos';
      box.append(count);
    }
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
  if ((event.originalTitle || event.title).length > 120) container.classList.add('long-title');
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
    return;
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
  const full = make('img','eg-full',dialog);
  const describe = i => event.alt?.[i] || event.title + ' · ' + (i+1);
  let index = 0, strip, selected, counter, modalCount;
  const thumbs = [];

  function select(n, focus = false) {
    index = (n + count) % count;
    const label = count === 1 ? describe(index) : 'Photo '+(index+1)+' of '+count+' · '+describe(index);
    large.src = base + images[index];
    large.alt = describe(index);
    stage.setAttribute('aria-label','Enlarge '+label);
    if (dialog.open) {
      full.src = large.src;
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
    counter.textContent = (index + 1)+' / '+count;
    modalCount.textContent = (index + 1)+' / '+count;
    if (focus) selected.focus({preventScroll:true});
    // Move only the horizontal strip, so a visitor never loses their reading position.
    const begin = selected.offsetLeft, end = begin + selected.offsetWidth;
    if (begin < strip.scrollLeft || end > strip.scrollLeft + strip.clientWidth) {
      strip.scrollTo({left:begin - (strip.clientWidth-selected.offsetWidth)/2,
        behavior:motion.matches || focus ? 'instant' : 'smooth'});
    }
  }

  const move = delta => select(index+delta);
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
    counter = make('span','eg-status',toolbar);
    counter.setAttribute('role','status');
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
      img.loading = i < 9 ? 'eager' : 'lazy';
      img.decoding = 'async';
      img.draggable = false;
      img.src = base + src;
      thumb.onclick = () => select(i);
      thumbs.push(thumb);
    });
    // A regular mouse wheel can scroll along the photographs. At either end
    // page scrolling resumes. Native touch and trackpad scrolling stay intact.
    strip.addEventListener('wheel', e => {
      if (e.ctrlKey || e.shiftKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return;
      const max = strip.scrollWidth-strip.clientWidth;
      if (max<=0 || (e.deltaY>0 ? strip.scrollLeft>=max-1 : strip.scrollLeft<=1)) return;
      e.preventDefault();
      strip.scrollLeft += e.deltaY * (e.deltaMode===1 ? 32 : e.deltaMode===2 ? strip.clientWidth : 1);
    },{passive:false});

    pair(dialog,labels,move);
    modalCount = make('span','eg-status',dialog);
    modalCount.setAttribute('role','status');
    container.addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest('.event-copy')) return;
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
    full.src = large.src;
    full.alt = large.alt;
    dialog.showModal();
  };
  close.onclick = () => dialog.close();
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  dialog.addEventListener('close',()=>stage.focus({preventScroll:true}));
  select(0);
};
