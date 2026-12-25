/* 온결피부과 불러오기 스크립트. 쇼핑몰 코드 상자에는 짧은 코드만 넣고 화면 내용은 깃허브에서 가져온다.
 *   <div id="bl-imweb" data-page="index" data-platform="imweb"></div>
 *   <script src="(파일 주소)/js/loader.js"></script>
 * 순서: 플랫폼 설정(js/platforms.js) + 페이지 내용(parts/<page>.json) → CSS → body 속성·내용 → JS(적힌 순서)
 */
(function () {
  var root = document.getElementById('bl-imweb'); if (!root) return;
  var me = (document.currentScript && document.currentScript.src) || '';
  var B = me.replace(/\/js\/loader\.js.*$/, '');
  var V = (me.match(/[?&][vt]=([^&]+)/) || [])[1] || '';
  var page = root.getAttribute('data-page') || 'index', plat = root.getAttribute('data-platform') || 'imweb';
  window.__BL_B = B + '/';   // JS 안의 사진 주소 앞에 붙는 값
  function ready() { document.documentElement.classList.add('bl-ready'); }
  setTimeout(ready, 6000);
  function q(u) { return V ? u + (u.indexOf('?') < 0 ? '?' : '&') + 'v=' + V : u; }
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
  // 상대 주소(assets/·css/·js/)를 파일 보관 장소 주소로
  function abs(s) {
    return s.replace(/(=["'])(?:\.\/)?(?=(?:assets|css|js)\/)/g, '$1' + B + '/')
      .replace(/(url\((?:["']|&quot;|&#039;)?)(?:\.\/|\.\.\/)?(?=assets\/)/g, '$1' + B + '/')
      .replace(/(,\s*)(?:\.\/)?(?=assets\/[^ "]+ \d+[wx])/g, '$1' + B + '/');
  }
  var partP = fetch(q(B + '/parts/' + page + '.json'), V ? {} : { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(page + ' ' + r.status); return r.json(); });
  addScript(q(B + '/js/platforms.js')).then(function () {
    var P = (window.BL_PLATFORMS || {})[plat] || {};
    if (P.skip && P.skip(root)) return;
    return partP.then(function (d) {
      var wait = d.css.map(function (c) { return addCss(q(B + '/' + c)); });
      return Promise.all(wait).then(function () {
        d.styles.forEach(function (t) { var s = document.createElement('style'); s.setAttribute('data-bl', ''); s.textContent = abs(t); document.head.appendChild(s); });
        // 원본 테마는 body 의 class·data-* 값으로 모양을 정하므로 그대로 옮김
        Object.keys(d.bodyAttrs).forEach(function (k) {
          if (k === 'class') d.bodyAttrs[k].split(/\s+/).forEach(function (c) { if (c) document.body.classList.add(c); });
          else document.body.setAttribute(k, d.bodyAttrs[k]);
        });
        var pages = P.pages || {};
        var body = abs(d.body).replace(/href="(?:\.\/)?([a-z0-9-]+\.html)(#[^"]*)?"/g, function (m, f, h) { return 'href="' + (pages[f] || f) + (h || '') + '"'; });
        root.innerHTML = body;
        if (P.place) P.place(root);
        return runJs(d.js);
      });
    });
  }).catch(function (e) { console.error('[onkyeol]', e); }).then(ready);

  // 페이지가 다 열린 뒤에 넣으므로, 스크립트가 기다리는 DOMContentLoaded·load 를 모았다가 바로 실행
  function runJs(list) {
    var dcl = [], load = [], dA = document.addEventListener, wA = window.addEventListener;
    var past = document.readyState !== 'loading', loaded = document.readyState === 'complete', onl = window.onload;
    document.addEventListener = function (t, f, o) { if (t === 'DOMContentLoaded' && past) return dcl.push(f); return dA.call(this, t, f, o); };
    window.addEventListener = function (t, f, o) { if (t === 'DOMContentLoaded' && past) return dcl.push(f); if (t === 'load' && loaded) return load.push(f); return wA.call(this, t, f, o); };
    var all = list.filter(function (j) { return !(/\/jquery\.min-3/.test(j) && window.jQuery); }).map(function (j) { return addScript(q(B + '/' + j)); });
    return Promise.all(all).then(function () {
      document.addEventListener = dA; window.addEventListener = wA;
      dcl.forEach(function (f) { try { f.call(document, new Event('DOMContentLoaded')); } catch (e) { console.error(e); } });
      if (loaded) {
        load.forEach(function (f) { try { f.call(window, new Event('load')); } catch (e) { console.error(e); } });
        if (window.onload && window.onload !== onl) { try { window.onload(new Event('load')); } catch (e) { console.error(e); } }
      }
    });
  }
})();
