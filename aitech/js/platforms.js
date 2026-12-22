/* 플랫폼별 설정 표. pages: 우리 페이지 → 쇼핑몰 주소 / skip: 우리 화면을 쓰지 않을 주소 / place: 내용을 넣은 뒤 할 일 */
window.BL_PLATFORMS = window.BL_PLATFORMS || {};
(function () {
  function framed() { try { return window.self !== window.top; } catch (e) { return true; } }
  // 같은 사이트 안의 틀(아임웹 에디터)만 편집 화면으로 봄
  function editorFrame() { if (!framed()) return false; try { return window.parent.location.host === location.host; } catch (e) { return false; } }
  var shopPages = { 'index.html': '/', 'lectures.html': '/lectures', 'lecture.html': '/lecture', 'reviews.html': '/review', 'notice.html': '/notice', 'contact.html': '/contact' };

  window.BL_PLATFORMS.imweb = {
    pages: shopPages,
    css: ['css/imweb.css'],
    skip: function (root) { if (!framed() && /[?&]mode=/.test(location.search)) { root.style.display = 'none'; return true; } },
    place: function (root) {
      if (editorFrame() || /[?&]edit=/.test(location.search)) return;
      document.body.insertBefore(root, document.body.firstChild);
      document.documentElement.classList.add('bl-live');
      function off() {
        var l = document.querySelectorAll('link[rel~="stylesheet"]:not([data-bl]),style:not([data-bl])');
        for (var i = 0; i < l.length; i++) if (!root.contains(l[i])) l[i].disabled = true;
      }
      off(); window.addEventListener('load', off);
    }
  };

  window.BL_PLATFORMS.sixshop = {
    pages: shopPages,
    // 하단 띠배너(a#adBanner)는 그대로 보이게 둔다
    place: function () {
      if (document.getElementById('bl-hide-sx')) return;
      var st = document.createElement('style'); st.id = 'bl-hide-sx'; st.setAttribute('data-bl', '');
      // 식스샵 기본 본문(#__next)이 푸터 아래 화면 높이만큼 빈 공간을 만들고, 위쪽 여백이 생기지 않게 0으로 고정
      st.textContent = '#__next,#__next>main{min-height:0!important;height:0!important;overflow:visible!important;margin:0!important;padding:0!important}' +
        '#__next>main>*:not(#adBanner){display:none!important}' +
        'html,body{margin:0!important;padding:0!important}' +
        '#bl-imweb{margin:0!important;padding:0!important}' +
        '#bl-imweb .header{top:0!important;margin-top:0!important}';
      document.head.appendChild(st);
    }
  };

  // 로컬 미리보기(upload/stub-preview/)
  var lc = {}; Object.keys(shopPages).forEach(function (f) { lc[f] = (f === 'index.html' ? 'main.html' : f); });
  window.BL_PLATFORMS.local = {
    pages: lc, css: ['css/imweb.css'],
    place: function (root) { document.body.insertBefore(root, document.body.firstChild); document.documentElement.classList.add('bl-live'); }
  };
})();
