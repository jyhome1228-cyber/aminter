/* AM INTERNATIONAL: progressive, accessibility-aware interaction */
(() => {
  'use strict';
  const root=document.documentElement;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const main=document.querySelector('main');
  const splash=root.classList.contains('am-opening');
  if(splash) setTimeout(()=>root.classList.remove('am-opening'),2200);
  if(!main||reduced.matches)return;
  const heroSelector='.page-intro,.bd-hero-copy,.home-full-hero .hero-copy,.brand-full-hero .full-hero-content,.detail-copy,.service-hero-copy';
  const hero=main.querySelector(heroSelector);
  if(hero){
    const children=[...hero.querySelectorAll('h1,.eyebrow,.bd-kicker,.bd-hero-headline,.bd-hero-summary,.intro-copy,.hero-korean,.brand-hero-tagline,.button-row,.brand-hero-description')].filter(el=>!el.parentElement.closest('.button-row,.brand-hero-description'));
    children.forEach((el,i)=>{el.style.setProperty('--am-delay', Math.min(i*80,260)+'ms');el.classList.add('am-hero-enter')});
  }
  const selector='.section-head,.bd-section-head,.brand-section-head,.business-section-heading,.business-scope-card,.brand-directory-grid>article,.brand-tile,.business-card,.product-card,.bd-area-grid>article,.bd-step,.bd-brand-cases>a,.bd-dist-feature,.bd-global-feature,.bd-gallery-head,.bd-gallery figure,.odebell-feature-grid>article,.about-company-copy,.about-company-visual,.company-table,.intro-grid>div,.brand-story>div,.partnership-grid>article,.cta-layout,.bd-contact>.shell,.bd-related>div:nth-child(2)>a,.contact-side,.inquiry-form,.product-detail-gallery,.service-details-grid>article,.process-grid>div';
  const candidates=[...main.querySelectorAll(selector)].filter(el=>!el.closest('.approach-step')&&!el.closest(heroSelector)&&!el.closest('[hidden]'));
  const set=new Set(candidates);
  const items=candidates.filter(el=>{let p=el.parentElement;while(p&&p!==main){if(set.has(p))return false;p=p.parentElement}return true});
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('am-visible');observer.unobserve(entry.target)}});
    },{threshold:0,rootMargin:'0px 0px -18px 0px'});
    items.forEach(el=>{
      const rect=el.getBoundingClientRect();
      if(rect.height<=0)return;
      const siblings=[...el.parentElement.children].filter(n=>set.has(n));
      el.style.setProperty('--am-delay', Math.min(Math.max(0,siblings.indexOf(el))*65,195)+'ms');
      el.classList.add('am-reveal');
      if(rect.top<innerHeight-18&&rect.bottom>0)requestAnimationFrame(()=>el.classList.add('am-visible'));
      else if(rect.bottom<=0)el.classList.add('am-visible');
      else observer.observe(el);
    });
    const anchor=()=>{if(!location.hash)return;try{const target=document.getElementById(decodeURIComponent(location.hash.slice(1)));target?.closest('.am-reveal')?.classList.add('am-visible');target?.querySelectorAll('.am-reveal').forEach(el=>el.classList.add('am-visible'))}catch(e){}};
    anchor();addEventListener('hashchange',anchor);
    reduced.addEventListener?.('change',e=>{if(e.matches){items.forEach(el=>el.classList.add('am-visible'));observer.disconnect()}});
    addEventListener('pageshow',e=>{if(e.persisted){items.forEach(el=>el.classList.add('am-visible'));observer.disconnect();root.classList.remove('am-opening')}});
  }
  document.addEventListener('pointerdown',event=>{
    if(reduced.matches||event.button!==0||event.pointerType!=='mouse'||root.classList.contains('am-opening'))return;
    const ring=document.createElement('span');ring.className='am-click-ring';ring.setAttribute('aria-hidden','true');
    ring.style.setProperty('--am-x',event.clientX+'px');ring.style.setProperty('--am-y',event.clientY+'px');
    document.body.append(ring);ring.addEventListener('animationend',()=>ring.remove(),{once:true});setTimeout(()=>ring.remove(),700);
  },{passive:true});
})();


/* Subpage daylight responds gently to pointer movement in light mode only. */
(() => {
  'use strict';
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const headings = document.querySelectorAll('main .page-heading');
  headings.forEach(heading => {
    let frame = 0;
    let x = 0, y = 0;
    const reset = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      heading.style.removeProperty('--am-light-x');
      heading.style.removeProperty('--am-light-y');
    };
    heading.addEventListener('pointermove', event => {
      if (root.dataset.theme !== 'light' || reduced.matches || !fine.matches || event.pointerType !== 'mouse') return;
      const rect = heading.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      x = Math.max(-22, Math.min(22, ((event.clientX - rect.left) / rect.width - .5) * 44));
      y = Math.max(-10, Math.min(10, ((event.clientY - rect.top) / rect.height - .5) * 20));
      if (frame) return;
      frame = requestAnimationFrame(() => {
        heading.style.setProperty('--am-light-x', x.toFixed(2) + 'px');
        heading.style.setProperty('--am-light-y', y.toFixed(2) + 'px');
        frame = 0;
      });
    }, {passive:true});
    heading.addEventListener('pointerleave', reset, {passive:true});
    reduced.addEventListener?.('change', reset);
  });
})();

/* Fine-pointer feedback: preserve the system cursor, add a small contrasting accent. */
(() => {
  const fine=matchMedia('(hover: hover) and (pointer: fine)'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const root=document.documentElement;
  if(!fine.matches||reduced.matches)return;
  const point=document.createElement('span');point.className='am-pointer-accent';point.setAttribute('aria-hidden','true');document.body.append(point);
  let frame=0,x=0,y=0,active=false;
  const hide=()=>{point.classList.remove('is-visible','is-link');if(frame)cancelAnimationFrame(frame);frame=0;active=false;};
  document.addEventListener('pointermove',e=>{
    if(reduced.matches||!fine.matches||e.pointerType!=='mouse'||root.classList.contains('am-opening')){hide();return;}
    x=e.clientX+12;y=e.clientY+12;active=true;
    point.classList.toggle('is-link',Boolean(e.target.closest?.('a,button,[role="button"]')));
    if(frame)return;
    frame=requestAnimationFrame(()=>{frame=0;if(!active)return;point.style.transform='translate3d('+x+'px,'+y+'px,0)';point.classList.add('is-visible');});
  },{passive:true});
  document.addEventListener('pointerout',e=>{if(!e.relatedTarget)hide();},{passive:true});
  document.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&!reduced.matches){point.classList.add('is-pressed');setTimeout(()=>point.classList.remove('is-pressed'),180);}}, {passive:true});
  addEventListener('blur',hide);document.addEventListener('visibilitychange',()=>{if(document.hidden)hide()});reduced.addEventListener?.('change',hide);fine.addEventListener?.('change',hide);
})();
