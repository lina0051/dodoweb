/* LOOPLINE 불러오기 스크립트(2026-12-18, blaire 구조와 같음). 쇼핑몰 코드 상자에는 짧은 코드만 넣고 화면 내용은 깃허브에서 가져온다.
 *   <div id="bl-imweb" data-page="main" data-platform="imweb"></div>
 *   <script src="(파일 주소)/js/loader.js"></script>
 * 순서: 플랫폼 설정(js/platforms.js) → 페이지 내용(parts/<page>.json)·공통 머리글·바닥글 → CSS(폭 조건 포함) → 내용 → JS
 */
(function () {
  var root = document.getElementById('bl-imweb'); if (!root) return;
  var me = document.currentScript && document.currentScript.src;
  var B = (me || '').replace(/\/js\/loader\.js.*$/, '');
  var V = ((me || '').match(/[?&][vt]=([^&]+)/) || [])[1] || '';  // 코드 상자의 ?v= 또는 블록의 ?t=(10분 단위) — 나머지 파일도 같은 값으로 새로 받음
  var page = root.getAttribute('data-page') || 'main', plat = root.getAttribute('data-platform') || 'imweb';
  var html = document.documentElement;
  function ready() { html.classList.add('bl-ready'); }
  setTimeout(ready, 5000); // 무슨 일이 있어도 5초 뒤엔 화면을 보여줌
  function q(u) { return V ? u + (u.indexOf('?') < 0 ? '?' : '&') + 'v=' + V : u; }
  function get(path) { return fetch(q(B + '/' + path), V ? {} : { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(path + ' ' + r.status); return r.text(); }); }
  function addScript(src) {
    return new Promise(function (ok) {
      var s = document.createElement('script'); s.src = src; s.onload = s.onerror = function () { ok(); }; document.body.appendChild(s);
    });
  }
  function addCss(href, media) {
    return new Promise(function (ok) {
      var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; if (media) l.media = media; l.setAttribute('data-bl', '');
      l.onload = l.onerror = function () { ok(); }; document.head.appendChild(l); setTimeout(ok, 3000);
    });
  }
  var preloaded = {};
  function preload(j) {
    if (preloaded[j] || (/\/jquery-[\d.]+(\.min)?\.js/.test(j) && window.jQuery)) return; preloaded[j] = 1;
    var l = document.createElement('link'); l.rel = 'preload'; l.as = 'script'; l.href = q(B + '/' + j); document.head.appendChild(l);
  }
  function addStyle(text) { var s = document.createElement('style'); s.setAttribute('data-bl', ''); s.textContent = abs(text); document.head.appendChild(s); }
  // 상대 주소(assets/·css/·js/)를 파일 보관 장소 주소로
  function abs(s) {
    return s.replace(/((?:src|href|srcset|data-src|poster)=")(?=(?:assets|css|js)\/)/g, '$1' + B + '/')
      .replace(/(url\(["']?)(?=(?:\.\.\/)?assets\/)/g, '$1' + B + '/').replace(new RegExp(B.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '/\\.\\./', 'g'), B + '/')
      .replace(/(,\s*)(?=assets\/[^ ]+ \d+[wx])/g, '$1' + B + '/');
  }

  // 속도(2026-12-18): 페이지 내용·머리글·바닥글을 platforms.js와 동시에 받고, JS 파일은 받자마자 미리 받기 시작
  var partsP = Promise.all([get('parts/' + page + '.json'), get('parts/header.html'), get('parts/footer.html')]);
  partsP.then(function (r) { try { JSON.parse(r[0]).js.forEach(function (j) { preload(j); }); } catch (e) {} }, function () {});
  addScript(q(B + '/js/platforms.js')).then(function () {
    var P = (window.BL_PLATFORMS || {})[plat] || {};
    window.BL_LINK = P.links || {};
    // 상세 페이지 구매·장바구니·관심 버튼 → 그 쇼핑몰의 실제 상품으로(BL_SHOP(kind, size, qty), kind = buy·cart·wish)
    var prod = (P.products || {})[page];
    window.BL_SHOP = prod && P.shop ? function (kind, size, qty) { return P.shop(kind, prod, size, qty); } : null;
    if (P.skip && P.skip(root)) { ready(); return; }
    return partsP.then(function (r) {
      var d = JSON.parse(r[0]);
      var wait = [];
      d.styles.forEach(function (s) { if (s.css) wait.push(addCss(q(B + '/' + s.css), s.media)); else addStyle(s.style); });
      (P.css || []).forEach(function (c) { wait.push(addCss(B + '/' + c)); });
      return Promise.all(wait).then(function () {
        var body = abs(d.body.replace('<!--bl:header-->', r[1]).replace('<!--bl:footer-->', r[2]));
        var pages = P.pages || {};
        body = body.replace(/href="([a-z0-9-]+\.html)(#[^"]*)?"/g, function (m, f, h) { return 'href="' + (pages[f] || f) + (h || '') + '"'; });
        root.innerHTML = body;
        // 원본 쇼핑몰 링크(로그인·장바구니·약관 등) → 이 쇼핑몰 주소
        if (P.original) root.querySelectorAll('a[data-static-link]').forEach(function (a) {
          var u = P.original(a.getAttribute('data-original-href') || '');
          if (u) { a.setAttribute('href', u); a.removeAttribute('data-static-link'); }
        });
        if (P.place) P.place(root);
        return runJs(d.js);
      });
    });
  }).catch(function (e) { console.error('[loopline]', e); }).then(ready);

  // JS: 페이지가 다 열린 뒤에 넣으므로, 스크립트가 기다리는 'DOMContentLoaded'·'load'·window.onload를 모았다가 바로 실행
  function runJs(list) {
    var dcl = [], load = [], dA = document.addEventListener, wA = window.addEventListener;
    var past = document.readyState !== 'loading', loaded = document.readyState === 'complete', onl = window.onload;
    document.addEventListener = function (t, f, o) { if (t === 'DOMContentLoaded' && past) return dcl.push(f); return dA.call(this, t, f, o); };
    window.addEventListener = function (t, f, o) { if (t === 'DOMContentLoaded' && past) return dcl.push(f); if (t === 'load' && loaded) return load.push(f); return wA.call(this, t, f, o); };
    // 모두 한꺼번에 받되 실행은 적힌 순서대로(async=false)
    var all = [];
    list.forEach(function (j) {
      // jQuery는 쇼핑몰에 이미 있으면 다시 불러오지 않음(덮어쓰면 쇼핑몰 기능이 꼬임)
      if (/\/jquery-[\d.]+(\.min)?\.js/.test(j) && window.jQuery) return;
      all.push(new Promise(function (ok) {
        var s = document.createElement('script'); s.src = q(B + '/' + j); s.async = false;
        s.onload = s.onerror = function () { ok(); }; document.body.appendChild(s);
      }));
    });
    return Promise.all(all).then(function () {
      document.addEventListener = dA; window.addEventListener = wA;
      var ev = new Event('DOMContentLoaded');
      dcl.forEach(function (f) { try { f.call(document, ev); } catch (e) { console.error(e); } });
      if (loaded) {
        load.forEach(function (f) { try { f.call(window, new Event('load')); } catch (e) { console.error(e); } });
        if (window.onload && window.onload !== onl) { try { window.onload(new Event('load')); } catch (e) { console.error(e); } }
      }
    });
  }
})();
