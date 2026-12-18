/* LOOPLINE 플랫폼별 설정 표(2026-12-18). 새 쇼핑몰에 올릴 때는 이 파일에 한 덩어리만 추가.
 *   pages    : 우리 페이지 파일 → 그 쇼핑몰의 페이지 주소
 *   original : 원본(카페24) 링크 → 그 쇼핑몰 주소(로그인·가입·장바구니·약관·개인정보·이용안내)
 *   css      : 그 쇼핑몰에서만 더 필요한 CSS
 *   skip     : 우리 화면을 쓰지 않을 주소면 true
 *   place    : 내용을 넣은 뒤 할 일(쇼핑몰 기본 머리글·바닥글·띠배너 가리기 등)
 */
window.BL_PLATFORMS = window.BL_PLATFORMS || {};
(function () {
  function framed() { try { return window.self !== window.top; } catch (e) { return true; } }
  // 같은 사이트 안의 틀(쇼핑몰 에디터)만 편집 화면으로 봄. 다른 사이트의 틀(포트폴리오 미리보기 등)은 방문 화면처럼
  function editorFrame() { if (!framed()) return false; try { return window.parent.location.host === location.host; } catch (e) { return false; } }
  var FILES = ['index', 'shop', 'about', 'lookbook', 'notice', 'qna', 'review', 'product-1', 'product-2', 'product-3', 'product-4', 'product-5', 'product-6', 'product-7', 'product-8'];
  function pagesWith(fn) { var p = {}; FILES.forEach(function (f) { p[f + '.html'] = fn(f); }); return p; }
  function originalBy(s) {
    return function (o) {
      if (/^\/member\/login/.test(o)) return s.login;
      if (/^\/member\/join/.test(o)) return s.join;
      if (/^\/order\/basket/.test(o)) return s.cart;
      if (/^\/member\/agreement/.test(o) || /^\/shopinfo\/guide/.test(o)) return s.policy;
      if (/^\/member\/privacy/.test(o)) return s.privacy;
      return '';
    };
  }
  var slug = function (f) { return f === 'index' ? '/' : '/' + f; };

  // ── 아임웹 ──
  window.BL_PLATFORMS.imweb = {
    pages: pagesWith(slug),
    original: originalBy({ login: '/?mode=login', join: '/?mode=join', cart: '/shop_cart', policy: '/?mode=policy', privacy: '/?mode=privacy' }),
    links: { shop: '/shop', cart: '/shop_cart' },
    css: ['css/imweb.css?v=a4466f54'],
    // ?mode=(로그인·회원가입·약관)는 아임웹 화면을 그대로 보여줌
    skip: function (root) { if (!framed() && /[?&]mode=/.test(location.search)) { root.style.display = 'none'; return true; } },
    place: function (root) {
      if (editorFrame() || /[?&]edit=/.test(location.search)) return; // 편집 화면은 그대로(위젯을 고칠 수 있게)
      document.body.insertBefore(root, document.body.firstChild);
      document.documentElement.classList.add('bl-live');
      function off() {
        var l = document.querySelectorAll('link[rel~="stylesheet"]:not([data-bl]),style:not([data-bl])');
        for (var i = 0; i < l.length; i++) if (!root.contains(l[i])) l[i].disabled = true;
      }
      off(); window.addEventListener('load', off);
    }
  };

  // ── 식스샵(blaire 상점에서 확인한 주소) ──
  window.BL_PLATFORMS.sixshop = {
    // 식스샵은 /qna 주소를 못 써서 Q&A만 /qa
    pages: pagesWith(function (f) { return f === 'qna' ? '/qa' : slug(f); }),
    original: originalBy({ login: '/my-page/orders', join: '/auth/signup', cart: '/cart', policy: '/terms/policy', privacy: '/terms/privacy' }),
    links: { shop: '/shop', cart: '/cart' },
    // 상세 페이지 → 식스샵에 등록한 실제 상품(2026-12-18 등록, /products/<slug>)
    products: {
      'product-1': '/products/l2s8rzl9e5zu', 'product-2': '/products/8udru6tp3yaf',
      'product-3': '/products/daywvxvrvfjy', 'product-4': '/products/hemcc9nm23q8',
      'product-5': '/products/2wq3hbgua4hy', 'product-6': '/products/nhzefejga8ln',
      'product-7': '/products/puy8aqnkf5gg', 'product-8': '/products/lt47je29zane'
    },
    css: [],
    // 하단 띠배너("이 사이트는 식스샵 프로로 제작되었습니다", a#adBanner) 숨김
    place: function () {
      if (document.getElementById('bl-hide-sx')) return;
      var st = document.createElement('style'); st.id = 'bl-hide-sx'; st.setAttribute('data-bl', '');
      st.textContent = '#adBanner{display:none!important}';
      document.head.appendChild(st);
    }
  };

  // ── 로컬 미리보기 ──
  window.BL_PLATFORMS.local = {
    pages: pagesWith(function (f) { return '/stub-preview/' + (f === 'index' ? 'main' : f) + '.html'; }),
    original: originalBy({ login: '#login', join: '#join', cart: '#cart', policy: '#policy', privacy: '#privacy' }),
    links: { shop: '/stub-preview/shop.html', cart: '#cart' }, css: ['css/imweb.css?v=a4466f54'],
    place: function (root) { window.BL_PLATFORMS.imweb.place(root); }
  };
})();
