/* Original PC hero carousel IIFE, unchanged. */
(function () {
  function run() {
    var mv = document.querySelector('.main__visual');
    if (!mv || mv.classList.contains('km-mv') || mv.classList.contains('mo-wide') || window.innerWidth < 1024) return;
    var el = mv.querySelector('.swiper');
    var wrap = el && el.querySelector('.swiper-wrapper');
    var slides = wrap ? wrap.querySelectorAll('.swiper-slide') : [];
    var n = slides.length;
    /* 배너 1개 이하이거나 슬라이드 도구가 없으면 스킨 기본 화면 그대로 (숨김 해제) */
    if (n < 2 || !window.Swiper) { mv.classList.add('km-mv-off'); return; }
    if (el.swiper) el.swiper.destroy(true, true); /* 스킨 기본 페이드 슬라이드 끄기 */
    /* 무한 반복용: 배너가 적으면 복제해서 10장 이상으로 */
    for (var k = n; k < 10; k += n) {
      for (var i = 0; i < n; i++) wrap.appendChild(slides[i].cloneNode(true));
    }
    mv.classList.add('km-mv');
    /* 양옆 카드는 누르면 링크 대신 가운데로 이동 */
    el.addEventListener('click', function (e) {
      var s = e.target.closest('.swiper-slide');
      if (s && !s.classList.contains('swiper-slide-active')) e.preventDefault();
    }, true);
    /* 카드 사이 20px가 되도록 간격 계산 (카드 폭이 화면 따라 바뀜) */
    var gap = function () { return Math.round(20 - wrap.querySelector('.swiper-slide').offsetWidth * 0.1467); };
    var sw = new Swiper(el, {
      slidesPerView: 'auto', centeredSlides: true, loop: true, speed: 500, spaceBetween: gap(),
      slideToClickedSlide: true,
      autoplay: { delay: 4000, disableOnInteraction: false }
    });
    /* 화살표 */
    var arrow = function (d) { return '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="' + d + '"/></svg>'; };
    var nav = document.createElement('div');
    nav.className = 'km-mv-nav';
    nav.innerHTML = '<button type="button" aria-label="이전 배너">' + arrow('M15 18l-6-6 6-6') + '</button>'
                  + '<button type="button" aria-label="다음 배너">' + arrow('M9 6l6 6-6 6') + '</button>';
    nav.children[0].addEventListener('click', function () { sw.slidePrev(); });
    nav.children[1].addEventListener('click', function () { sw.slideNext(); });
    mv.appendChild(nav);
    var t;
    window.addEventListener('resize', function () {
      clearTimeout(t);
      t = setTimeout(function () { sw.params.spaceBetween = gap(); sw.update(); }, 200);
    });
  }
  /* 페이지 뼈대가 준비되자마자 실행 (사진·외부 위젯 로딩을 기다리지 않음). 스킨 슬라이드가 먼저 만들어진 뒤 바로 교체 */
  function start() { setTimeout(run, 0); }
  if (window.jQuery) jQuery(start);
  else if (document.readyState !== 'loading') start();
  else document.addEventListener('DOMContentLoaded', start);
})();