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
  const selector='.section-head,.bd-section-head,.brand-section-head,.business-section-heading,.business-scope-card,.brand-directory-grid>article,.brand-tile,.business-card,.product-card,.bd-area-grid>article,.bd-step,.bd-brand-cases>a,.bd-dist-feature,.bd-global-feature,.bd-gallery-head,.bd-gallery figure,.odebell-feature-grid>article,.about-company-copy,.about-company-visual,.company-table,.intro-grid>div,.brand-story>div,.partnership-grid>article,.cta-layout,.bd-contact>.shell,.bd-related>div:nth-child(2)>a';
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
