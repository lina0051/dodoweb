/* AI머니클래스 불러오기 스크립트. 쇼핑몰 코드 상자에는 짧은 코드만 넣고 화면 내용은 깃허브에서 가져온다.
 *   <div id="bl-imweb" data-page="main" data-platform="imweb"></div>
 *   <script src="(파일 주소)/js/loader.js"></script>
 * 순서: 플랫폼 설정 + 페이지 내용·머리글·바닥글(동시) → CSS → 내용 → JS
 */
(function () {
  var root = document.getElementById('bl-imweb'); if (!root) return;
  var me = document.currentScript && document.currentScript.src;
  var B = (me || '').replace(/\/js\/loader\.js.*$/, '');
  var V = ((me || '').match(/[?&][vt]=([^&]+)/) || [])[1] || '';
  var page = root.getAttribute('data-page') || 'main', plat = root.getAttribute('data-platform') || 'imweb';
  var html = document.documentElement;
  window.BL_BASE = B + '/';
  function ready() { html.classList.add('bl-ready'); }
  setTimeout(ready, 6000); // 무슨 일이 있어도 6초 뒤엔 화면을 보여줌
  function q(u) { return V ? u + (u.indexOf('?') < 0 ? '?' : '&') + 'v=' + V : u; }
  function get(path) { return fetch(q(B + '/' + path), V ? {} : { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(path + ' ' + r.status); return r.text(); }); }
  function addScript(src) {
    return new Promise(function (ok) {
      var s = document.createElement('script'); s.src = src; s.async = false; s.onload = s.onerror = function () { ok(); }; document.body.appendChild(s);
    });
  }
  function addCss(href) {
    return new Promise(function (ok) {
      var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; l.setAttribute('data-bl', '');
      l.onload = l.onerror = function () { ok(); }; document.head.appendChild(l); setTimeout(ok, 3000);
    });
  }
  function hasJq(j) { return /\/jquery-[\d.]+(\.min)?\.js/.test(j) && window.jQuery; }
  function preload(j) {
    if (hasJq(j)) return;
    var l = document.createElement('link'); l.rel = 'preload'; l.as = 'script'; l.href = q(B + '/' + j); document.head.appendChild(l);
  }
  function abs(s) { return s.replace(/((?:src|href|srcset|data-src|poster)=")(?=(?:assets|css|js)\/)/g, '$1' + B + '/'); }

  var partsP = Promise.all([get('parts/' + page + '.json'), get('parts/header.html'), get('parts/footer.html')]);
  partsP.then(function (r) { try { JSON.parse(r[0]).js.forEach(preload); } catch (e) {} }, function () {});
  addScript(q(B + '/js/platforms.js')).then(function () {
    var P = (window.BL_PLATFORMS || {})[plat] || {};
    if (P.skip && P.skip(root)) return;
    var pages = P.pages || {};
    // './lecture.html?id=1' → 그 쇼핑몰의 페이지 주소. 화면 스크립트가 나중에 만드는 링크도 누를 때 바꿈
    function map(u) {
      var m = (u || '').match(/^(?:\.\/)?([a-z0-9-]+\.html)(\?[^#]*)?(#.*)?$/);
      return m && pages[m[1]] ? pages[m[1]] + (m[2] ? (pages[m[1]].indexOf('?') < 0 ? m[2] : '&' + m[2].slice(1)) : '') + (m[3] || '') : u;
    }
    function fix(e) { var a = e.target.closest && e.target.closest('a[href]'); if (a) { var u = a.getAttribute('href'), v = map(u); if (v !== u) a.setAttribute('href', v); } }
    root.addEventListener('click', fix, true); root.addEventListener('auxclick', fix, true);
    return partsP.then(function (r) {
      var d = JSON.parse(r[0]);
      return Promise.all(d.styles.map(function (s) { return addCss(q(B + '/' + s.css)); }).concat((P.css || []).map(function (c) { return addCss(q(B + '/' + c)); }))).then(function () {
        (d.bodyClass || '').split(/\s+/).forEach(function (c) { if (c) document.body.classList.add(c); });
        if (d.bodyId && !document.body.id) document.body.id = d.bodyId;
        root.innerHTML = abs(d.body.replace('<!--bl:header-->', function () { return r[1]; }).replace('<!--bl:footer-->', function () { return r[2]; }));
        Array.prototype.forEach.call(root.querySelectorAll('a[href]'), function (a) { a.setAttribute('href', map(a.getAttribute('href'))); });
        if (P.place) P.place(root);
        return runJs(d.js);
      });
    });
  }).catch(function (e) { console.error('[bl]', e); }).then(ready);

  // 페이지가 다 열린 뒤에 넣으므로, 스크립트가 기다리는 'DOMContentLoaded'·'load'를 모았다가 바로 실행
  function runJs(list) {
    var dcl = [], load = [], dA = document.addEventListener, wA = window.addEventListener;
    var past = document.readyState !== 'loading', loaded = document.readyState === 'complete';
    document.addEventListener = function (t, f, o) { if (t === 'DOMContentLoaded' && past) return dcl.push(f); return dA.call(this, t, f, o); };
    window.addEventListener = function (t, f, o) { if (t === 'DOMContentLoaded' && past) return dcl.push(f); if (t === 'load' && loaded) return load.push(f); return wA.call(this, t, f, o); };
    // 한꺼번에 받되 실행은 적힌 순서대로. jQuery는 쇼핑몰에 이미 있으면 다시 불러오지 않음
    var all = list.filter(function (j) { return !hasJq(j); }).map(function (j) { return addScript(q(B + '/' + j)); });
    return Promise.all(all).then(function () {
      document.addEventListener = dA; window.addEventListener = wA;
      dcl.forEach(function (f) { try { f.call(document, new Event('DOMContentLoaded')); } catch (e) { console.error(e); } });
      load.forEach(function (f) { try { f.call(window, new Event('load')); } catch (e) { console.error(e); } });
    });
  }
})();
