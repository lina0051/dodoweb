/* blaire 불러오기 스크립트(2026-12-17). 쇼핑몰 코드 상자에는 아래 두 줄만 넣고, 화면 내용은 전부 깃허브에서 가져온다.
 *   <div id="bl-imweb" data-page="main" data-platform="imweb"></div>
 *   <script src="(파일 주소)/js/loader.js"></script>
 * 그래서 문구·사진·머리글·바닥글을 고쳐도 깃허브에 올리기만 하면 되고, 쇼핑몰에 다시 붙여넣지 않아도 된다.
 * 순서: 페이지 내용(parts/<page>.json)·공통 머리글·바닥글(parts/header.html, footer.html) 받기
 *      → 플랫폼 설정(js/platforms.js: 링크 표·숨길 요소) → CSS → 내용 넣기 → JS
 */
(function () {
  var root = document.getElementById('bl-imweb'); if (!root) return;
  var me = document.currentScript && document.currentScript.src;
  var B = (me || '').replace(/\/js\/loader\.js.*$/, '');
  var page = root.getAttribute('data-page') || 'main', plat = root.getAttribute('data-platform') || 'imweb';
  var html = document.documentElement;
  function ready() { html.classList.add('bl-ready'); }
  setTimeout(ready, 5000); // 무슨 일이 있어도 5초 뒤엔 화면을 보여줌

  function get(path) { return fetch(B + '/' + path, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(path + ' ' + r.status); return r.text(); }); }
  function addScript(src, text) {
    return new Promise(function (ok) {
      var s = document.createElement('script');
      if (text != null) { s.text = text; document.body.appendChild(s); return ok(); }
      s.src = src; s.onload = s.onerror = function () { ok(); }; document.body.appendChild(s);
    });
  }
  function addCss(href) {
    return new Promise(function (ok) {
      var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; l.setAttribute('data-bl', '');
      l.onload = l.onerror = function () { ok(); }; document.head.appendChild(l); setTimeout(ok, 3000);
    });
  }
  // 상대 주소(assets/·css/·js/)를 파일 보관 장소 주소로
  function abs(s) {
    return s.replace(/((?:src|href|srcset|data-src|poster)=")(?=(?:assets|css|js)\/)/g, '$1' + B + '/')
      .replace(/(url\(["']?)(?=assets\/)/g, '$1' + B + '/')
      .replace(/(,\s*)(?=assets\/[^ ]+ \d+[wx])/g, '$1' + B + '/');
  }

  // 속도(2026-12-18): 페이지 내용·머리글·바닥글을 플랫폼 설정과 동시에 받고, JS 파일은 받자마자 미리 받기 시작
  var partsP = Promise.all([get('parts/' + page + '.json'), get('parts/header.html'), get('parts/footer.html')]);
  partsP.then(function (r) { try { JSON.parse(r[0]).js.forEach(preload); } catch (e) {} }, function () {});
  var preloaded = {};
  function isJq(j) { return /\/jquery-[\d.]+(\.min)?\.js/.test(j) && window.jQuery; }
  function preload(j) {
    if (preloaded[j] || isJq(j)) return; preloaded[j] = 1;
    var l = document.createElement('link'); l.rel = 'preload'; l.as = 'script'; l.href = B + '/' + j; document.head.appendChild(l);
  }
  // 1) 플랫폼 설정 먼저(로그인 화면처럼 우리 화면을 쓰지 않는 주소면 여기서 끝)
  addScript(B + '/js/platforms.js?t=' + Math.floor(Date.now() / 600000)).then(function () {
    var P = (window.BL_PLATFORMS || {})[plat] || {};
    window.BL_LINK = P.links || {};
    if (P.skip && P.skip(root)) { ready(); return; }
    return partsP.then(function (r) {
      var d = JSON.parse(r[0]);
      if (d.htmlClass) html.className += ' ' + d.htmlClass;
      if (d.bodyClass) document.body.className += ' ' + d.bodyClass;
      var css = d.css.concat(P.css || []).map(function (c) { return addCss(B + '/' + c); });
      return Promise.all(css).then(function () {
        var body = d.body.replace('<!--bl:header-->', r[1]).replace('<!--bl:footer-->', r[2]);
        body = abs(body);
        // 페이지 링크(shop.html 등) → 플랫폼 주소
        var pages = P.pages || {};
        body = body.replace(/href="([a-z-]+\.html)(#[^"]*)?"/g, function (m, f, h) { return 'href="' + (pages[f] || f) + (h || '') + '"'; });
        root.innerHTML = body;
        // 막혀 있던 원본 링크(#local-unavailable) → 플랫폼 페이지
        if (P.original) root.querySelectorAll('a[href="#local-unavailable"]').forEach(function (a) {
          var u = P.original(a.getAttribute('data-original-href') || ''); a.setAttribute('href', u);
          if (/^https?:/.test(u)) { a.target = '_blank'; a.rel = 'noopener'; }
        });
        if (P.place) P.place(root);
        return runJs(d.js);
      });
    });
  }).catch(function (e) { console.error('[blaire]', e); }).then(ready);

  // 2) JS: 이미 페이지가 다 열린 뒤에 넣으므로, 스크립트가 기다리는 'DOMContentLoaded'·'load'를 모았다가 바로 실행
  function runJs(list) {
    var dcl = [], load = [], dA = document.addEventListener, wA = window.addEventListener;
    var past = document.readyState !== 'loading', loaded = document.readyState === 'complete';
    document.addEventListener = function (t, f, o) { if (t === 'DOMContentLoaded' && past) return dcl.push(f); return dA.call(this, t, f, o); };
    window.addEventListener = function (t, f, o) { if (t === 'DOMContentLoaded' && past) return dcl.push(f); if (t === 'load' && loaded) return load.push(f); return wA.call(this, t, f, o); };
    // 모두 한꺼번에 받되 실행은 적힌 순서대로(async=false)
    var all = [];
    list.forEach(function (j) {
      // jQuery는 쇼핑몰에 이미 있으면 다시 불러오지 않음(덮어쓰면 쇼핑몰 로그인 창 등이 꼬임)
      if (isJq(j)) return;
      all.push(new Promise(function (ok) {
        var s = document.createElement('script'); s.src = B + '/' + j; s.async = false;
        s.onload = s.onerror = function () { ok(); }; document.body.appendChild(s);
      }));
    });
    return Promise.all(all).then(function () {
      document.addEventListener = dA; window.addEventListener = wA;
      var ev = new Event('DOMContentLoaded');
      dcl.forEach(function (f) { try { f.call(document, ev); } catch (e) { console.error(e); } });
      load.forEach(function (f) { try { f.call(window, new Event('load')); } catch (e) { console.error(e); } });
    });
  }
})();
