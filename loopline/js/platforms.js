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

  // 아임웹 로그인·회원가입 팝업을 우리 화면 위에 띄움. 아임웹 디자인 파일이 우리 화면을 흔들지 않게
  // 투명한 전체 화면 틀(/shop_cart?bl_modal=…) 안에서 아임웹 팝업(SITE_MEMBER.openLogin·openJoin)만 보이게 함
  function imwebModal(kind) {
    if (document.getElementById('bl-modal')) return;
    var wrap = document.createElement('div');
    wrap.id = 'bl-modal';
    wrap.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.45);transition:opacity .2s';
    var f = document.createElement('iframe');
    f.title = kind === 'join' ? '회원가입' : '로그인';
    f.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;background:transparent;opacity:0;transition:opacity .2s';
    f.setAttribute('allowtransparency', 'true');
    f.src = '/shop_cart?bl_modal=' + kind;
    wrap.appendChild(f);
    (document.getElementById('bl-imweb') || document.body).appendChild(wrap);
    var loads = 0, seen = false, timer;
    function close() { clearInterval(timer); wrap.remove(); }
    wrap.addEventListener('click', function (e) { if (e.target === wrap) close(); });
    f.addEventListener('load', function () {
      loads++;
      var w = f.contentWindow, d = f.contentDocument;
      if (loads > 1) { // 로그인·가입 뒤 아임웹이 다른 주소로 보냄
        var u = w.location.href; close();
        if (/[?&]bl_modal=/.test(u) || u.split('#')[0] === location.href.split('#')[0]) location.reload(); else location.href = u;
        return;
      }
      var st = d.createElement('style');
      st.textContent = 'html,body{background:transparent!important}body>*:not(#cocoaModal):not(#cocoaSubModal):not(script){display:none!important}.modal-backdrop{display:none!important}#cocoaModal,#cocoaSubModal{background:transparent!important}';
      d.head.appendChild(st);
      d.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); }); // 팝업 안에서 누른 Esc
      function open() {
        if (!w.SITE_MEMBER) return setTimeout(open, 100);
        if (kind === 'join') w.SITE_MEMBER.openJoin(location.href); else w.SITE_MEMBER.openLogin(location.href);
        timer = setInterval(function () {
          var m = d.getElementById('cocoaModal'), on = m && m.offsetParent !== null || (m && getComputedStyle(m).display !== 'none');
          if (on) { if (!seen) { seen = true; f.style.opacity = 1; } }
          else if (seen) close();
        }, 150);
      }
      open();
    });
    // 안전장치: 8초 안에 팝업이 안 뜨면(아임웹 업데이트 등) 예전처럼 아임웹 화면으로
    setTimeout(function () { if (!seen && document.getElementById('bl-modal')) { close(); location.href = '/?mode=' + kind; } }, 8000);
    document.addEventListener('keydown', function esc(e) { if (e.key === 'Escape') { document.removeEventListener('keydown', esc); close(); } });
  }

  // ── 아임웹 ──
  window.BL_PLATFORMS.imweb = {
    pages: pagesWith(slug),
    original: originalBy({ login: '/?mode=login', join: '/?mode=join', cart: '/shop_cart', policy: '/?mode=policy', privacy: '/?mode=privacy' }),
    links: { shop: '/shop', cart: '/shop_cart' },
    css: ['css/imweb.css?v=a4466f54'],
    // 아임웹 관리자 > 쇼핑 > 상품의 상품 번호(2026-12-18 등록)
    products: { 'product-1': { idx: 3 }, 'product-2': { idx: 4 }, 'product-3': { idx: 5 }, 'product-4': { idx: 6 },
      'product-5': { idx: 7 }, 'product-6': { idx: 8 }, 'product-7': { idx: 9 }, 'product-8': { idx: 10 } },
    // 아임웹 상품 화면의 장바구니(add_cart.cm)·구매하기(OMS_add_order.cm)와 같은 요청. 안 되면 아임웹 상품 화면으로
    shop: function (kind, p, size, qty) {
      var view = '/shop_view/?idx=' + p.idx;
      if (kind === 'wish') { location.href = view; return Promise.resolve(); }
      function post(u, body) {
        return fetch(u, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8', 'X-Requested-With': 'XMLHttpRequest' }, body: body })
          .then(function (r) { return r.json(); });
      }
      function flat(o, pre, out) {
        Object.keys(o).forEach(function (k) {
          var v = o[k], key = pre ? pre + '[' + k + ']' : k;
          if (v && typeof v === 'object') flat(v, key, out); else out.push(encodeURIComponent(key) + '=' + encodeURIComponent(v == null ? '' : v));
        });
        return out;
      }
      var base = { prodIdx: p.idx, deliv_type: 'parcel', deliv_pay_type: 'price', deliv_country: 'KR', shipping_template_code: 'T2026121860305c33cb750' };
      // 사이즈 옵션이 있는 상품은 아임웹에서 옵션 코드를 받아와 고른 사이즈로 채움
      var opt = post('/shop/load_option.cm', 'type=prod&prod_idx=' + p.idx).then(function (j) {
        var re = /selectRequireOption\('prod',\s*\d+,\s*'([^']+)',\s*'([^']+)',\s*'([^']*)'/g, m, hit = null, any = false;
        while ((m = re.exec((j && j.option_html) || ''))) { any = true; if (m[3] === size) hit = m; }
        if (!any) return null;
        if (!hit) throw new Error('size');
        var b = flat({ prod_idx: p.idx, options: [{ value_type: 'SELECT', option_code: hit[1], value_code: hit[2], value_name: hit[3] }], require: 'Y', count: qty, idx: 0, skip_quantity_validation: 'false' }, '', []).join('&');
        return post('/shop/select_option.cm', b).then(function (s) { var o = s.selected_option; o.count = qty; return o; });
      });
      return opt.then(function (o) {
        var f = {}; Object.keys(base).forEach(function (k) { f[k] = base[k]; });
        if (o) { f.options = [o]; f.orderCount = 0; } else f.orderCount = qty;
        if (kind === 'buy') {
          f.backurl = location.href; f.type = 'normal'; f.is_gift_buy = 'false';
          if (f.options) { f.optDataList = f.options; delete f.options; } // 구매하기는 옵션 이름이 optDataList
          return post('/shop/oms/OMS_add_order.cm', flat(f, '', []).join('&')).then(function (r) {
            location.href = r && r.code === 0 && r.back_url_base64 ? atob(r.back_url_base64) : view;
          });
        }
        return post('/shop/add_cart.cm', flat(f, '', []).join('&')).then(function (r) {
          if (!r || r.msg !== 'SUCCESS') throw new Error('cart');
          return { msg: '장바구니에 담았어요.', link: ['/shop_cart', '보러가기'] };
        });
      })['catch'](function () { location.href = view; });
    },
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
      // 머리글 Login·Join us는 주소 이동 대신 팝업
      root.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
        var m = (a.getAttribute('href') || '').match(/^\/\?mode=(login|join)$/); if (!m) return;
        e.preventDefault(); e.stopPropagation(); imwebModal(m[1]);
      }, true);
    }
  };

  // ── 식스샵(blaire 상점에서 확인한 주소) ──
  window.BL_PLATFORMS.sixshop = {
    // 식스샵은 /qna 주소를 못 써서 Q&A만 /qa
    pages: pagesWith(function (f) { return f === 'qna' ? '/qa' : slug(f); }),
    original: originalBy({ login: '/my-page/orders', join: '/auth/signup', cart: '/cart', policy: '/terms/policy', privacy: '/terms/privacy' }),
    links: { shop: '/shop', cart: '/cart' },
    // 상세 페이지 → 식스샵에 등록한 실제 상품(2026-12-18 등록). v: 사이즈 → 세부 품목 ID(옵션 없는 상품은 FREE)
    products: {
      'product-1': { id: 'L2S8RZL9E5ZU', v: { FREE: 'CF3TF5ZNPRTW' } },
      'product-2': { id: '8UDRU6TP3YAF', v: { S: '67FVDH2RKMDF', M: 'VH597ZRSD2E9', L: '6SH8XYUS4DRC' } },
      'product-3': { id: 'DAYWVXVRVFJY', v: { FREE: '6B3JRYTR874Z' } },
      'product-4': { id: 'HEMCC9NM23Q8', v: { S: 'AYLMZTSXYE4W', M: 'APG9GHWBY6XR', L: 'TJNLW9859VSN' } },
      'product-5': { id: '2WQ3HBGUA4HY', v: { FREE: '8QS5ZSUZC5YD' } },
      'product-6': { id: 'NHZEFEJGA8LN', v: { S: 'RE89N9R7SYNB', M: 'LS9GTSB9B95Q', L: 'U89MZZ59EYJE' } },
      'product-7': { id: 'PUY8AQNKF5GG', v: { FREE: 'PCJ8HP93T2TE' } },
      'product-8': { id: 'LT47JE29ZANE', v: { S: 'UK56E8QK26KQ', M: 'USYWZ66LX448' } }
    },
    // 식스샵 상품 화면의 버튼과 같은 동작
    //  장바구니: 비회원 장바구니에 담기(POST /website/guest/cart/items, 쿠키 sid)
    //  바로구매: 주문서에 넘길 상품을 sessionStorage 'checkout-entry'에 넣고 /checkout으로
    //  관심: 식스샵 상품 화면엔 관심 버튼이 없어서 상품 화면으로
    shop: function (kind, p, size, qty) {
      var item = { product: p.id, variant: p.v[size] || p.v.FREE, quantity: qty, shippingMethod: 'W27NUP2UBC3G' };
      if (kind === 'wish') { location.href = '/products/' + p.id.toLowerCase(); return Promise.resolve(); }
      if (kind === 'buy') {
        sessionStorage.setItem('checkout-entry', JSON.stringify({ from: 'immediate', items: [item] }));
        location.href = '/checkout'; return Promise.resolve();
      }
      var sid = (document.cookie.match(/(?:^|;\s*)sid=([^;]+)/) || [])[1] || '';
      return fetch('https://sf-gateway.sixshop.io/website/guest/cart/items', {
        method: 'POST', headers: { 'Content-Type': 'application/json', originUrl: location.host, sid: decodeURIComponent(sid) },
        body: JSON.stringify({ items: [item] })
      }).then(function (r) { if (!r.ok) throw new Error('cart ' + r.status); return { msg: '장바구니에 담았어요.', link: ['/cart', '보러가기'] }; });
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
