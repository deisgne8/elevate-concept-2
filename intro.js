(() => {
  const isReload = performance.getEntriesByType('navigation')[0]?.type === 'reload';
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  const resetTop = () => { if (isReload) window.scrollTo({top:0,left:0,behavior:'instant'}); };
  if (isReload && location.hash) history.replaceState(history.state, '', location.pathname + location.search);
  addEventListener('pageshow', resetTop, {once:true});
  document.addEventListener('DOMContentLoaded', resetTop, {once:true});
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches) return;
  root.classList.add('intro-pending');
  let finished = false, timer, revealTimer, progressFrame;
  const finish = () => {
    if (finished) return;
    finished = true;
    cancelAnimationFrame(progressFrame);
    clearTimeout(timer);
    clearTimeout(revealTimer);
    root.classList.remove('intro-pending', 'intro-revealing');
    document.querySelector('.arrival-intro')?.remove();
    document.querySelectorAll('[data-intro-inert]').forEach(el => {el.inert = false; el.removeAttribute('data-intro-inert');});
  };
  // Never leave the page covered if media or another script fails.
  timer = setTimeout(finish, 9000);
  document.addEventListener('DOMContentLoaded', () => {
    if (finished) return;
    const intro = document.querySelector('.arrival-intro');
    if (!intro) return finish();
    for (const el of document.body.children) {
      if (el !== intro && !el.inert) {el.inert = true; el.setAttribute('data-intro-inert','');}
    }
    const skip = intro.querySelector('button');
    skip?.addEventListener('click', () => {finish(); document.querySelector('.header .brand')?.focus({preventScroll:true});});
    document.addEventListener('keydown', e => {if(e.key === 'Escape') finish();});
    reduced.addEventListener('change', e => {if(e.matches) finish();});
    const progress = intro.querySelector('.intro-progress');
    const progressText = progress.querySelector('span');
    const start = performance.now();
    const tick = now => {
      if (finished) return;
      const value = Math.min(100, Math.floor((now-start)/3400*100));
      progressText.textContent = value + '%';
      progress.setAttribute('aria-valuenow', value);
      intro.style.setProperty('--intro-progress', value / 100);
      if (value < 100) progressFrame = requestAnimationFrame(tick);
    };
    progressFrame = requestAnimationFrame(tick);
    progress.animate([{opacity:1},{opacity:0}], {delay:3400,duration:600,fill:'forwards'});
    const frame = intro.querySelector('.arrival-intro-frame');
    const images = frame.querySelectorAll('img');
    const backdrop = intro.querySelector('.arrival-intro-bg');
    const mobile = matchMedia('(max-width:700px)').matches;
    const x = mobile ? 29 : 43, y = mobile ? 35 : 34;
    // Four composited covers reveal the same playing hero video continuously.
    // Transform interpolation avoids a compound clip-path jumping between shapes.
    backdrop.style.background = 'transparent';
    const covers = ['top','bottom','left','right'].map(side => {
      const cover = document.createElement('div');
      cover.className = 'intro-cover intro-cover-' + side;
      cover.style.position = 'absolute';
      cover.style.background = '#1E2631';
      if (side === 'top' || side === 'bottom') {
        Object.assign(cover.style, {left:'0',right:'0',height:y+'%', [side]:'0',transformOrigin:side});
      } else {
        Object.assign(cover.style, {top:'0',bottom:'0',width:x+'%', [side]:'0',transformOrigin:side});
      }
      cover.style.willChange = 'transform';
      backdrop.appendChild(cover);
      return {cover, vertical:side === 'top' || side === 'bottom'};
    });
    const options = {fill:'forwards', easing:'cubic-bezier(.22,.8,.22,1)'};
    try {
      images[1].animate([{opacity:0},{opacity:1}], {...options,delay:1100,duration:650});
      frame.animate([{opacity:1},{opacity:0}], {...options,delay:2400,duration:750});

      covers.forEach(({cover,vertical}) => cover.animate([{transform:vertical?'scaleY(1)':'scaleX(1)'},{transform:vertical?'scaleY(0)':'scaleX(0)'}], {...options,delay:3400,duration:1800}));
      intro.querySelector('.arrival-intro-rule').animate([{opacity:1},{opacity:0}], {...options,delay:3400,duration:600});
      intro.querySelectorAll('.arrival-intro-meta,.arrival-intro-bottom').forEach(el => el.animate([{opacity:1},{opacity:0}], {...options,delay:3300,duration:600}));
      revealTimer = setTimeout(() => root.classList.add('intro-revealing'), 4850);
      intro.animate([{opacity:1},{opacity:0}], {...options,delay:5200,duration:1100}).finished.then(finish,finish);
    } catch { finish(); }
  }, {once:true});
})();
