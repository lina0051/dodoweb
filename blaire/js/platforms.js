/* 플랫폼별 설정 표(2026-12-17). 새 쇼핑몰에 올릴 때는 이 파일에 한 덩어리만 추가하면 된다.
 *   pages    : 우리 페이지 파일 → 그 쇼핑몰의 페이지 주소
 *   original : 원본 사이트 링크(마이·장바구니·상품번호 등) → 그 쇼핑몰 주소
 *   css      : 그 쇼핑몰에서만 더 필요한 CSS
 *   skip     : 우리 화면을 쓰지 않을 주소(로그인 창 등)면 true
 *   place    : 내용을 넣은 뒤 할 일(쇼핑몰 기본 머리글·바닥글 가리기 등)
 */
window.BL_PLATFORMS = window.BL_PLATFORMS || {};
(function () {
  function framed() { try { return window.self !== window.top; } catch (e) { return true; } }
  // 같은 사이트 안의 틀(아임웹 에디터)만 편집 화면으로 봄. 다른 사이트의 틀(포트폴리오 미리보기 등)은 방문 화면처럼
  function editorFrame() { if (!framed()) return false; try { return window.parent.location.host === location.host; } catch (e) { return false; } }
  // 상품 번호(원본 사이트) → 우리 상품 페이지 파일
  var PRODUCT = { '11': 'product-serum.html', '12': 'product-cleansing.html', '13': 'product-face.html', '14': 'product-body.html' };
  function originalBy(p, s) {
    return function (o) {
      if (/^\/member\/login/.test(o)) return s.mypage;
      if (/^\/member\/join/.test(o)) return s.join;
      if (/^\/order\/basket/.test(o)) return s.cart;
      if (/^\/member\/agreement/.test(o)) return s.policy;
      if (/^\/member\/privacy/.test(o)) return s.privacy;
      if (/^\/shopinfo\/company/.test(o) || /^\/about\//.test(o)) return p['about.html'];
      if (/^\/(shopinfo|board|event)\//.test(o)) return p['community.html'];
      var n = o.match(/product_no=(\d+)/);
      if (n) return p[PRODUCT[n[1]] || 'shop.html'];
      if (/^\/(product|category)\//.test(o)) return p['shop.html'];
      if (/^https?:\/\//.test(o)) return o;
      return p['index.html'];
    };
  }

  // ── 아임웹 ──
  var imPages = { 'index.html': '/', 'shop.html': '/shop', 'about.html': '/about', 'community.html': '/community',
    'product-body.html': '/product-body', 'product-face.html': '/product-face', 'product-serum.html': '/product-serum', 'product-cleansing.html': '/product-cleansing' };
  window.BL_PLATFORMS.imweb = {
    pages: imPages,
    original: originalBy(imPages, { mypage: '/shop_mypage', join: '/?mode=join', cart: '/shop_cart', policy: '/?mode=policy', privacy: '/?mode=privacy' }),
    links: { shop: '/shop', cart: '/shop_cart' },
    css: ['css/imweb.css?v=b716f3f0'],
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

  // ── 식스샵(blaire 상점에서 확인한 주소, 2026-12-17) ──
  var sxPages = { 'index.html': '/', 'shop.html': '/shop', 'about.html': '/about', 'community.html': '/community',
    'product-body.html': '/product-body', 'product-face.html': '/product-face', 'product-serum.html': '/product-serum', 'product-cleansing.html': '/product-cleansing' };
  window.BL_PLATFORMS.sixshop = {
    pages: sxPages,
    original: originalBy(sxPages, { mypage: '/my-page/orders', join: '/auth/signup', cart: '/cart', policy: '/terms/policy', privacy: '/terms/privacy' }),
    links: { shop: '/shop', cart: '/cart' },
    css: [],
    // 하단 띠배너("이 사이트는 식스샵 프로로 제작되었습니다", a#adBanner) 숨김(2026-12-17)
    place: function () {
      if (document.getElementById('bl-hide-sx')) return;
      var st = document.createElement('style'); st.id = 'bl-hide-sx'; st.setAttribute('data-bl', '');
      st.textContent = '#adBanner{display:none!important}';
      document.head.appendChild(st);
    }
  };

  // ── 로컬 미리보기 ──
  var lc = {}; Object.keys(imPages).forEach(function (f) { lc[f] = '/stub-preview/' + (f === 'index.html' ? 'main' : f.replace('.html', '')) + '.html'; });
  window.BL_PLATFORMS.local = {
    pages: lc, original: originalBy(lc, { mypage: '#', join: '#', cart: '#', policy: '#', privacy: '#' }), links: { shop: lc['shop.html'], cart: '#' }, css: ['css/imweb.css?v=b716f3f0'],
    place: function (root) { document.body.insertBefore(root, document.body.firstChild); document.documentElement.classList.add('bl-live'); }
  };
})();
