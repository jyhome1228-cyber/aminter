(() => {
  'use strict';
  // GitHub Pages serves the same document at both URLs. Canonicalize the
  // public entry before counting a visit, preserving campaign and form links.
  const entry = new URL(location.href);
  if (['http:', 'https:'].includes(entry.protocol) &&
      ['aminternational.co.kr', 'www.aminternational.co.kr'].includes(entry.hostname) && !entry.port) {
    entry.protocol = 'https:';
    entry.hostname = 'aminternational.co.kr';
    if (/^\/(?:en\/|ja\/|zh\/)?index\.html$/.test(entry.pathname)) {
      entry.pathname = entry.pathname.slice(0, -'index.html'.length);
    }
    if (entry.href !== location.href) {
      location.replace(entry.href);
      return;
    }
  }
  const nav = document.getElementById('navigation');
  const toggle = document.querySelector('.menu-toggle');
  if (nav && toggle) {
    const header = nav.closest('.site-header');
    const desktop = window.matchMedia('(min-width: 1001px)');
    const items = [...nav.querySelectorAll('.nav-item')];
    const closeGroups = () => items.forEach(item => {
      item.classList.remove('is-expanded','is-mega-active');
      item.querySelector('.sub-toggle')?.setAttribute('aria-expanded', 'false');
    });
    const close = () => {
      nav.classList.remove('is-open');
      header.classList.remove('mega-open');
      toggle.setAttribute('aria-expanded','false');
      toggle.setAttribute('aria-label',"Open menu");
      closeGroups();
    };
    const openMega = e => {
      if (!desktop.matches) return;
      const item = e.target.closest?.('.nav-item');
      const hasSub = Boolean(item?.querySelector('.subnav'));
      items.forEach(entry => entry.classList.toggle('is-mega-active', hasSub && entry === item));
      header.classList.toggle('mega-open', hasSub);
    };
    toggle.addEventListener('click', () => {
      if (toggle.getAttribute('aria-expanded') === 'true') return close();
      nav.classList.add('is-open');
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', "Close menu");
    });
    items.forEach(item => {
      const button = item.querySelector('.sub-toggle');
      if (!button) return;
      button.addEventListener('click', () => {
        const open = !item.classList.contains('is-expanded');
        closeGroups();
        if (open) {
          item.classList.add('is-expanded');
          button.setAttribute('aria-expanded','true');
        }
      });
    });
    items.forEach(item => item.addEventListener('pointerenter', openMega));
    nav.addEventListener('focusin', openMega);
    header.addEventListener('pointerleave', () => {
      if (desktop.matches && !nav.contains(document.activeElement)) header.classList.remove('mega-open');
    });
    header.addEventListener('focusout', e => {
      if (desktop.matches && !header.contains(e.relatedTarget) && !nav.matches(':hover')) header.classList.remove('mega-open');
    });
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', close));
    document.addEventListener('pointerdown', e => { if (!header.contains(e.target)) close(); });
    document.addEventListener('keydown', e => {
      if (e.key !== 'Escape') return;
      const wasMobileOpen = nav.classList.contains('is-open');
      const active = document.activeElement?.closest('.nav-item');
      if (desktop.matches && active && header.classList.contains('mega-open')) {
        active.querySelector('.nav-link').focus();
      }
      close();
      if (wasMobileOpen) toggle.focus();
    });
    desktop.addEventListener('change', close);
  }
  document.querySelectorAll('[data-year]').forEach(el => el.textContent = String(new Date().getFullYear()));
  const catalog = document.querySelector('#catalog-grid');
  if (catalog) {
    const filters = [...document.querySelectorAll('[data-filter]')];
    const input = document.querySelector('#product-search');
    const products = [...catalog.querySelectorAll('.product-card')];
    let category = new URLSearchParams(location.search).get('brand') || 'all';
    if (!filters.some(b => b.dataset.filter === category)) category = 'all';
    const normalize = s => (s || '').toLowerCase().replace(/\s+/g, '');
    const apply = () => {
      const q = normalize(input.value);
      let count = 0;
      products.forEach(p => {
        const visible = (category === 'all' || p.dataset.brand === category || p.dataset.category === category) && normalize(p.dataset.name + ' ' + p.dataset.category + ' ' + p.dataset.brand).includes(q);
        p.hidden = !visible;
        if (visible) count++;
      });
      document.querySelector('#product-count').textContent = count + (count === 1 ? ' product' : ' products');
      document.querySelector('.no-results').hidden = count > 0;
    };
    filters.forEach(btn => btn.addEventListener('click', () => {
      category = btn.dataset.filter;
      filters.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      apply();
    }));
    input.addEventListener('input', apply);
    filters.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === category)));
    apply();
  }
  const gallery = document.querySelector('#gallery-main');
  if (gallery) {
    const image = gallery.querySelector('img');
    const thumbs = [...document.querySelectorAll('[data-gallery]')];
    thumbs.forEach((button,index) => button.addEventListener('click', () => {
      image.src = button.dataset.gallery;
      image.alt = button.dataset.alt;
      gallery.classList.toggle('photo-view', index !== 0);
      thumbs.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    }));
  }
  const firebasePublic = import('./firebase-public.js?v=20261218-motion2').catch(error=>{console.warn('Inquiry service unavailable.');return null;});
  firebasePublic.then(module=>module?.recordVisit());
  const contact = document.querySelector('#contact-form');
  const emailAddress = 'aminter0215@naver.com';
  async function copyText(content) {
    if (navigator.clipboard && window.isSecureContext) {
      try { await navigator.clipboard.writeText(content); return true; } catch {}
    }
    const text = document.createElement('textarea'); text.value = content; text.style.position = 'fixed'; text.style.opacity = '0';
    document.body.appendChild(text); text.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch {}
    text.remove(); return ok;
  }
  const copyEmail = document.querySelector('[data-copy-email]');
  if (copyEmail) copyEmail.addEventListener('click', async () => {
    document.querySelector('#copy-status').textContent = await copyText(emailAddress) ? "Email address copied." : "Email to copy: "+emailAddress;
  });
  if (contact) {
    firebasePublic.then(module=>module?.prepareForm(contact));
    const params = new URLSearchParams(location.search);
    const type = document.getElementById('inquiry-type');
    const product = document.getElementById('inquiry-product');
    const status = document.getElementById('form-status');
    const selectIfValid = (element, value) => { if ([...element.options].some(o => o.value === value)) element.value = value; };
    selectIfValid(type, params.get('type') || type.value);
    selectIfValid(product, params.get('product') || (params.get('brand') === "O'DEBELL" ? 'odebell' : ''));
    const productField=product.closest('.product-select-field');
    let lastProduct=product.value;
    function syncProductField(){const allow=type.value==='product';if(productField)productField.hidden=!allow;const consentProduct=contact.querySelector('[data-product-consent]');if(consentProduct)consentProduct.hidden=!allow;product.disabled=!allow;if(allow)product.value=lastProduct;else product.value='';product.dispatchEvent(new Event('change',{bubbles:true}));}
    product.addEventListener('change',()=>{if(!product.disabled)lastProduct=product.value;});
    // Keep both inquiry modes in one form, preserving the typed contact details.
    if(contact.classList.contains('tabbed-inquiry')){
      const tabs=[...contact.querySelectorAll('[data-inquiry-tab]')];
      const typeField=contact.querySelector('[data-inquiry-type-field]');
      const heading=contact.querySelector('#inquiry-heading');
      const message=contact.elements.namedItem('message');
      let lastPartnership=type.value==='product'?'partnership':type.value;
      function setMode(mode,replaceUrl=false){
        const collaboration=mode==='partnership';
        if(type.value!=='product')lastPartnership=type.value;
        contact.dataset.inquiryMode=mode;
        tabs.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.inquiryTab===mode)));
        typeField.hidden=!collaboration;
        type.value=collaboration?lastPartnership:'product';
        type.dispatchEvent(new Event('change',{bubbles:true}));
        syncProductField();
        heading.textContent=collaboration?"Write a partnership inquiry":"Write a product inquiry";
        message.placeholder=collaboration?"Please describe the desired collaboration, sales channels and target markets.":"Please describe your inquiry.";
        if(replaceUrl){const url=new URL(location.href);url.searchParams.set('type',type.value);history.replaceState(null,'',url);}
      }
      tabs.forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.inquiryTab,true)));
      type.addEventListener('change',()=>{if(type.value!=='product'){lastPartnership=type.value;const url=new URL(location.href);url.searchParams.set('type',type.value);history.replaceState(null,'',url);}});
      contact.addEventListener('reset',()=>{const mode=contact.dataset.inquiryMode;setTimeout(()=>setMode(mode,false),0);});
      setMode(type.value==='product'?'product':'partnership');
    }else{type.addEventListener('change',syncProductField);syncProductField();}
    contact.addEventListener('reset',()=>{lastProduct='';setTimeout(syncProductField,0);});
    const createDraft = () => {
      const f = new FormData(contact);
      const l = (select) => select.value ? select.options[select.selectedIndex].text : '';
      const subject = '[AM INTERNATIONAL] ' + l(type);
      const rows = [
        "Inquiry type: " + l(type),
        ...(type.value==='product'?["Product: " + (l(product) || "Not selected")]:[]),
        "Company / brand: " + (f.get('company') || '-'),
        "Contact name: " + f.get('name'),
        "Email: " + f.get('email'),
        "Contact number: " + (f.get('phone') || '-'),
        '', "Message", f.get('message')
      ];
      return {subject, body: rows.join('\n')};
    };
    let sending = false;
    contact.addEventListener('submit', async e => {
      e.preventDefault();
      if (sending || !contact.reportValidity()) return;
      sending = true;
      const button = contact.querySelector('[type=submit]');
      if(button)button.disabled=true;
      try {
        const module = await firebasePublic;
        if(module?.configured){
          status.textContent = "Submitting your inquiry…";
          await module.saveInquiry(contact);
          status.textContent = "Your inquiry has been received. We'll be in touch after review.";
          contact.reset();product.dispatchEvent(new Event('change',{bubbles:true}));
        }else{
          status.textContent = "Online inquiries are unavailable right now. Your entries are retained. Try again later or contact us by email.";
        }
      }catch(error){
        status.textContent = "We could not submit your inquiry. Your entries are retained. Try again or copy your inquiry.";
      }finally{
        sending=false;if(button)button.disabled=false;
      }
    });
    document.querySelector('[data-copy-inquiry]').addEventListener('click', async () => {
      if (!contact.reportValidity()) return;
      const d = createDraft();
      status.textContent = await copyText("To: " + emailAddress + "\nSubject: " + d.subject + '\n\n' + d.body) ? "Inquiry copied. Paste it into an email and send it to us." : "Automatic copying failed. Please copy your message manually.";
    });
  }
})();
document.querySelectorAll('img[src^="https://"]').forEach(img => {
  const fallback = () => {
    if (img.dataset.imageFallback && !img.dataset.fallbackTried) {
      img.dataset.fallbackTried = '1';
      img.src = img.dataset.imageFallback;
      return;
    }
    img.classList.add('is-unavailable');
    const frame = img.closest('.product-art,.odebell-detail-image,.ode-gallery-track figure');
    if(frame && !frame.querySelector('.image-fallback-text')){
      const text=document.createElement('span');
      text.className='image-fallback-text';
      text.textContent=img.alt || "Image unavailable.";
      frame.append(text);
    }
  };
  img.addEventListener('error',fallback);
  if (img.complete && img.naturalWidth === 0) fallback();
});

(() => {
  const root = document.documentElement;
  const button = document.querySelector('.theme-toggle');
  const setTheme = value => {
    root.dataset.theme = value;
    const light = value === 'light';
    const label = light ? "Switch to dark mode" : "Switch to light mode";
    if(button){
      button.setAttribute('aria-label',label);
      button.setAttribute('title',label);
      button.setAttribute('aria-pressed',String(light));
    }
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content',light?'#ffffff':'#0b0b0b');
  };
  setTheme(root.dataset.theme === 'light' ? 'light' : 'dark');
  let transitioning = false;
  button?.addEventListener('click', event => {
    if (transitioning) return;
    const value = root.dataset.theme === 'light' ? 'dark' : 'light';
    const apply = () => {
      setTheme(value);
      try {localStorage.setItem('aminter-theme',value)} catch(e){}
    };
    if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      apply(); return;
    }
    const rect = button.getBoundingClientRect();
    const x = event.detail ? event.clientX : rect.left + rect.width / 2;
    const y = event.detail ? event.clientY : rect.top + rect.height / 2;
    const radius = Math.ceil(Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y)));
    root.style.setProperty('--theme-x',x+'px');
    root.style.setProperty('--theme-y',y+'px');
    root.style.setProperty('--theme-radius',radius+'px');
    root.classList.add('theme-reveal');
    transitioning = true;
    const finish = () => { root.classList.remove('theme-reveal'); transitioning = false; };
    try {
      const transition = document.startViewTransition(apply);
      transition.finished.catch(() => apply()).finally(finish);
    } catch(e) { apply(); finish(); }
  });
  window.addEventListener('storage',e=>{if(e.key==='aminter-theme')setTheme(e.newValue==='light'?'light':'dark')});
})();
(() => {
  const gallery = document.querySelector('[data-brand-gallery]');
  if (!gallery) return;
  const track = gallery.querySelector('.ode-gallery-track');
  const pause = gallery.querySelector('[data-gallery-pause]');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let userPaused = reduced.matches, hovered = false, visible = false, lastManual = 0;
  const updatePause = () => {
    pause.setAttribute('aria-pressed',String(userPaused));
    pause.setAttribute('aria-label',userPaused?"Start autoplay":"Pause autoplay");
  };
  const move = direction => {
    const step = track.children[1] ? track.children[1].offsetLeft - track.children[0].offsetLeft : track.clientWidth;
    const max = Math.max(0,track.scrollWidth-track.clientWidth);
    const current = track.scrollLeft;
    const next = direction > 0 ? (current >= max-3 ? 0 : Math.min(max,current+step)) : (current <= 3 ? max : Math.max(0,current-step));
    track.scrollTo({left:next,behavior:reduced.matches?'instant':'smooth'});
  };
  const manual = direction => {lastManual=Date.now();move(direction)};
  gallery.querySelector('[data-gallery-prev]').addEventListener('click',()=>manual(-1));
  gallery.querySelector('[data-gallery-next]').addEventListener('click',()=>manual(1));
  pause.addEventListener('click',()=>{userPaused=!userPaused;lastManual=Date.now();updatePause()});
  gallery.addEventListener('pointerenter',()=>hovered=true);
  gallery.addEventListener('pointerleave',()=>hovered=false);
  track.addEventListener('touchstart',()=>lastManual=Date.now(),{passive:true});
  track.addEventListener('wheel',()=>lastManual=Date.now(),{passive:true});
  track.addEventListener('keydown',event=>{
    if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();manual(event.key==='ArrowRight'?1:-1)}
  });
  if('IntersectionObserver' in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting},{threshold:.2}).observe(gallery);
  else visible=true;
  setInterval(()=>{if(!userPaused&&!hovered&&!gallery.contains(document.activeElement)&&visible&&!document.hidden&&Date.now()-lastManual>5500)move(1)},3600);
  reduced.addEventListener('change',e=>{if(e.matches){userPaused=true;updatePause()}});
  updatePause();
})();

/* Inquiry dropdowns: native selects remain the submitted source of truth. */
(() => {
 const closeOthers = [];
 for(const native of document.querySelectorAll('#contact-form select')){
  const field = native.closest('.select-field,.product-select-field');
  if(!field)continue;
  const label = field.querySelector('label');
  const labelText = label?.textContent.trim() || "Select";
  const ui=document.createElement('div');ui.className='product-picker';
  if(native.options.length===1){
   const fixed=document.createElement('div');fixed.className='picker-fixed';fixed.id=native.id+'-fixed';fixed.textContent=native.options[0].text;
   if(label){fixed.setAttribute('aria-labelledby',label.id);label.removeAttribute('for');}
   ui.append(fixed);field.append(ui);native.hidden=true;
   continue;
  }
  const trigger=document.createElement('button');trigger.type='button';trigger.className='picker-trigger';trigger.id=native.id+'-trigger';
  const list=document.createElement('div');list.id=native.id+'-list';list.className='picker-list';list.hidden=true;list.setAttribute('role','listbox');
  if(label?.id)list.setAttribute('aria-labelledby',label.id);
  trigger.setAttribute('aria-haspopup','listbox');trigger.setAttribute('aria-expanded','false');trigger.setAttribute('aria-controls',list.id);
  const text=document.createElement('span');text.className='picker-value';trigger.append(text);
  const chevron=document.createElement('span');chevron.className='picker-chevron';chevron.setAttribute('aria-hidden','true');trigger.append(chevron);
  const choices=[];
  const add=(opt,parent)=>{
   if(opt.hidden)return;
   const b=document.createElement('button');b.type='button';b.className='picker-option';b.setAttribute('role','option');b.tabIndex=-1;b.dataset.value=opt.value;b.textContent=opt.text;
   b.disabled=opt.disabled||opt.parentElement?.disabled===true;
   b.addEventListener('click',()=>{native.value=opt.value;native.dispatchEvent(new Event('input',{bubbles:true}));native.dispatchEvent(new Event('change',{bubbles:true}));close(true);});
   parent.append(b);choices.push(b);
  };
  for(const child of native.children){
   if(child.tagName==='OPTGROUP'){
    const group=document.createElement('div');group.className='picker-group';group.setAttribute('role','group');group.setAttribute('aria-label',child.label);
    const title=document.createElement('div');title.className='picker-group-title';title.textContent=child.label;title.setAttribute('aria-hidden','true');group.append(title);
    [...child.children].forEach(o=>add(o,group));list.append(group);
   }else if(child.tagName==='OPTION')add(child,list);
  }
  const available=()=>choices.filter(b=>!b.disabled);
  function sync(){
   const selected=native.options[native.selectedIndex]?.text||"Please select";text.textContent=selected;
   trigger.setAttribute('aria-label',labelText+': '+selected);
   trigger.classList.toggle('is-placeholder',native.required&&!native.value);
   if(native.validity.valid)trigger.removeAttribute('aria-invalid');
   choices.forEach(b=>b.setAttribute('aria-selected',String(b.dataset.value===native.value)));
  }
  function close(focus=false){list.hidden=true;trigger.setAttribute('aria-expanded','false');ui.classList.remove('is-open');if(focus)trigger.focus({preventScroll:true});}
  function open(){
   closeOthers.forEach(fn=>{if(fn!==close)fn()});list.hidden=false;ui.classList.add('is-open');trigger.setAttribute('aria-expanded','true');
   const opt=available().find(b=>b.dataset.value===native.value)||available()[0];
   opt?.focus({preventScroll:true});if(opt)list.scrollTop=Math.max(0,opt.offsetTop-list.clientHeight/2+opt.offsetHeight/2);
  }
  closeOthers.push(close);
  trigger.addEventListener('click',()=>list.hidden?open():close(true));
  trigger.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();open();}else if(e.key==='Escape'){close(true);}});
  list.addEventListener('keydown',e=>{
   const rows=available();if(!rows.length)return;
   const i=rows.indexOf(document.activeElement);
   if(e.key==='Escape'){e.preventDefault();close(true);}
   else if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){
    e.preventDefault();const next=e.key==='Home'?0:e.key==='End'?rows.length-1:(i+(e.key==='ArrowDown'?1:-1)+rows.length)%rows.length;
    const target=rows[next];target.focus({preventScroll:true});if(target.offsetTop<list.scrollTop||target.offsetTop+target.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=Math.max(0,target.offsetTop-list.clientHeight/2+target.offsetHeight/2);
   }
  });
  document.addEventListener('pointerdown',e=>{if(!ui.contains(e.target))close();});
  ui.addEventListener('focusout',e=>{if(!ui.contains(e.relatedTarget))close();});
  native.addEventListener('change',sync);
  native.addEventListener('invalid',e=>{e.preventDefault();trigger.setAttribute('aria-invalid','true');trigger.focus();open();});
  native.form?.addEventListener('reset',()=>{close();setTimeout(sync,0);});
  ui.append(trigger,list);field.append(ui);native.hidden=true;if(label)label.setAttribute('for',trigger.id);sync();
 }
})();
