(() => {
  'use strict';
  const nav = document.getElementById('navigation');
  const toggle = document.querySelector('.menu-toggle');
  if (nav && toggle) {
    const close = () => { nav.classList.remove('is-open'); toggle.setAttribute('aria-expanded','false'); toggle.setAttribute('aria-label','메뉴 열기'); };
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') !== 'true';
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    });
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', close));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    window.addEventListener('resize', () => { if (window.innerWidth > 800) close(); });
  }
  document.querySelectorAll('[data-year]').forEach(el => el.textContent = String(new Date().getFullYear()));
  const catalog = document.querySelector('#catalog-grid');
  if (catalog) {
    const filters = [...document.querySelectorAll('[data-filter]')];
    const input = document.querySelector('#product-search');
    const products = [...catalog.querySelectorAll('.product-card')];
    let category = 'all';
    const normalize = s => (s || '').toLowerCase().replace(/\s+/g, '');
    const apply = () => {
      const q = normalize(input.value);
      let count = 0;
      products.forEach(p => {
        const visible = (category === 'all' || p.dataset.category === category) && normalize(p.dataset.name + ' ' + p.dataset.category).includes(q);
        p.hidden = !visible;
        if (visible) count++;
      });
      document.querySelector('#product-count').textContent = '제품 ' + count + '개';
      document.querySelector('.no-results').hidden = count > 0;
    };
    filters.forEach(btn => btn.addEventListener('click', () => {
      category = btn.dataset.filter;
      filters.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      apply();
    }));
    input.addEventListener('input', apply);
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
    document.querySelector('#copy-status').textContent = await copyText(emailAddress) ? '이메일 주소를 복사했습니다.' : '복사할 이메일: '+emailAddress;
  });
  if (contact) {
    const params = new URLSearchParams(location.search);
    const type = document.getElementById('inquiry-type');
    const product = document.getElementById('inquiry-product');
    const status = document.getElementById('form-status');
    const selectIfValid = (element, value) => { if ([...element.options].some(o => o.value === value)) element.value = value; };
    selectIfValid(type, params.get('type') || '');
    selectIfValid(product, params.get('product') || (params.get('brand') === "O'DEBELL" ? 'odebell' : ''));
    const createDraft = () => {
      const f = new FormData(contact);
      const l = (select) => select.value ? select.options[select.selectedIndex].text : '';
      const subject = '[AM INTERNATIONAL] ' + l(type);
      const rows = [
        '문의 유형: ' + l(type),
        '문의 제품: ' + (l(product) || '선택 안 함'),
        '회사명 / 브랜드: ' + (f.get('company') || '-'),
        '담당자명: ' + f.get('name'),
        '이메일: ' + f.get('email'),
        '연락처: ' + (f.get('phone') || '-'),
        '', '문의 내용', f.get('message')
      ];
      return {subject, body: rows.join('\n')};
    };
    contact.addEventListener('submit', e => {
      e.preventDefault();
      if (!contact.reportValidity()) return;
      const d = createDraft();
      status.textContent = '이메일 앱이 열리면 내용을 확인하고 직접 전송해주세요. 전송 여부는 이 사이트에서 확인할 수 없습니다.';
      window.location.href = 'mailto:' + emailAddress + '?subject=' + encodeURIComponent(d.subject) + '&body=' + encodeURIComponent(d.body);
    });
    document.querySelector('[data-copy-inquiry]').addEventListener('click', async () => {
      if (!contact.reportValidity()) return;
      const d = createDraft();
      status.textContent = await copyText('받는 사람: ' + emailAddress + '\n제목: ' + d.subject + '\n\n' + d.body) ? '문의 내용을 복사했습니다. 이메일에 붙여넣어 발송해주세요.' : '자동 복사에 실패했습니다. 작성한 내용을 직접 복사해주세요.';
    });
  }
})();
document.querySelectorAll('img[src^="https://"]').forEach(img => {
  const fallback = () => img.classList.add('is-unavailable');
  img.addEventListener('error',fallback);
  if (img.complete && img.naturalWidth === 0) fallback();
});
