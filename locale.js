/* Keep the user on the equivalent page and preserve its filters/anchor when switching. */
(() => {
 const picker = document.querySelector('.lang-selector');
 if (!picker) return;
 const refresh = () => picker.querySelectorAll('a[data-locale]').forEach(a => {
   const u = new URL(a.getAttribute('href'), location.origin);
   u.search = location.search;
   u.hash = location.hash;
   a.href = u.pathname + u.search + u.hash;
 });
 picker.addEventListener('toggle', () => {if(picker.open) refresh();});
 picker.querySelectorAll('a[data-locale]').forEach(a => a.addEventListener('click', refresh));
 document.addEventListener('pointerdown', e => { if(!picker.contains(e.target)) picker.open=false; });
 document.addEventListener('keydown', e => { if(e.key==='Escape' && picker.open){picker.open=false;picker.querySelector('summary').focus();} });
})();
