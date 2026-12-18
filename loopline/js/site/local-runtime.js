/* Offline-only adaptation. Original layout, CSS, theme and slider are retained. */
(() => {
  'use strict';
  const dialog = document.getElementById('static-notice');
  const message = document.getElementById('static-message');
  function notice(text, image) {
    message.textContent = text;
    dialog.querySelector('img')?.remove();
    if (image) { const el = document.createElement('img'); el.src = image; el.alt = text; dialog.append(el); }
    if (!dialog.open) dialog.showModal();
  }
  dialog.querySelector('.static-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  document.addEventListener('submit', e => { if (!e.target.closest('#bl-imweb')) return; e.preventDefault(); e.stopImmediatePropagation(); location.href = (window.BL_LINK||{}).shop || '/shop'; }, true);
  document.addEventListener('click', e => {
    if (e.target.closest('#bl-imweb #search .search-bt')) { e.preventDefault(); location.href = (window.BL_LINK||{}).shop || '/shop'; return; }
    const zoom = e.target.closest('.prdList .thumbnail a[data-static-link], img[alt="상품 큰 이미지 보기"]');
    if (zoom && zoom.closest('#bl-imweb')) { e.preventDefault(); const image = zoom.closest('li')?.querySelector('img.thumb'); notice('', image?.src); return; }
    if (e.target.closest('#bl-imweb .cart')) { e.preventDefault(); location.href = (window.BL_LINK||{}).cart || '/cart'; return; }
    const link = e.target.closest('a[data-static-link]');
    if (link && link.closest('#bl-imweb')) { e.preventDefault(); }
  }, true);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { document.querySelector('#search')?.classList.remove('active'); if (window.jQuery) jQuery('.search-overlay').hide(); }
  });
  document.querySelector('.search-overlay')?.addEventListener('click', () => { document.querySelector('#search')?.classList.remove('active'); window.jQuery?.('.search-overlay').hide(); });
})();
