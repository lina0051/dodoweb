/* 보여주기용 하위 페이지 동작 (pages.py 가 만든 페이지에서만 씀)
 * 분류 탭, 탭 전환, 상세 사진 바꾸기, 수량·금액, 구매 버튼 안내. 서버 통신 없음. */
(function () {
  'use strict';
  function ready(f) { if (document.readyState !== 'loading') f(); else document.addEventListener('DOMContentLoaded', f); }
  ready(function () {
    // SHOP 분류 탭: 상품 카드의 data-cat 으로 거르기
    document.querySelectorAll('[data-filter]').forEach(function (bar) {
      var page = bar.closest('.bl-page');
      bar.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        bar.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); });
        var n = 0;
        page.querySelectorAll('.product-item').forEach(function (li) {
          var show = b.dataset.tab === 'ALL' || li.dataset.cat === b.dataset.tab;
          li.style.display = show ? '' : 'none'; if (show) n++;
        });
        var c = page.querySelector('[data-count]'); if (c) c.textContent = n;
      });
    });
    // 탭 전환 (상세 DETAIL/INFO/REVIEW, 커뮤니티 NOTICE/EVENT/FAQ)
    document.querySelectorAll('[data-switch]').forEach(function (bar) {
      var page = bar.closest('.bl-page');
      bar.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        bar.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); });
        page.querySelectorAll('[data-panel]').forEach(function (p) { p.classList.toggle('on', p.dataset.panel === b.dataset.tab); });
      });
    });
    // 상세 사진: 작은 사진 누르면 큰 사진 바뀜
    var main = document.querySelector('[data-main]');
    document.querySelectorAll('.bl-gallery-thumbs button').forEach(function (b, _, all) {
      b.addEventListener('click', function () {
        main.src = b.dataset.src;
        all.forEach(function (x) { x.classList.toggle('on', x === b); });
      });
    });
    // 수량·총 금액
    var info = document.querySelector('.bl-info');
    if (info) {
      var price = +info.dataset.price, input = info.querySelector('.bl-stepper input'), total = info.querySelector('[data-total]');
      info.querySelectorAll('[data-step]').forEach(function (b) {
        b.addEventListener('click', function () {
          var q = Math.max(1, Math.min(99, (+input.value || 1) + (+b.dataset.step)));
          input.value = q; total.textContent = (price * q).toLocaleString('ko-KR') + '원';
        });
      });
    }
    // 구매·장바구니: 보여주기용 안내
    document.querySelectorAll('[data-demo]').forEach(function (b) {
      b.addEventListener('click', function () {
        var d = document.querySelector('#bl-demo');
        if (!d) {
          d = document.createElement('dialog'); d.id = 'bl-demo';
          d.innerHTML = '<p>디자인 예시 페이지라 실제 구매는 되지 않아요.</p><button type="button">닫기</button>';
          d.querySelector('button').onclick = function () { d.close(); };
          d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
          document.body.appendChild(d);
        }
        d.showModal();
      });
    });
  });
})();
