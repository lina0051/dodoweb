/* 플랫폼별 설정 표. 새 쇼핑몰에 올릴 때는 여기에 한 덩어리만 추가한다.
 *   pages : 우리 페이지 파일 → 그 쇼핑몰의 페이지 주소
 *   skip  : 우리 화면을 쓰지 않을 주소(로그인 창 등)면 true
 *   place : 내용을 넣은 뒤 할 일(쇼핑몰 기본 머리글·바닥글 가리기, 하단 띠배너 숨김)
 */
window.BL_PLATFORMS = window.BL_PLATFORMS || {};
(function () {
  function framed() { try { return window.self !== window.top; } catch (e) { return true; } }
  // 같은 사이트 안의 틀(아임웹 에디터)만 편집 화면으로 봄
  function editorFrame() { if (!framed()) return false; try { return window.parent.location.host === location.host; } catch (e) { return false; } }
  var pages = { 'index.html': '/', 'clinic.html': '/clinic', 'laser.html': '/laser', 'petit.html': '/petit', 'lifting.html': '/lifting',
    'before-after.html': '/before-after', 'promotion.html': '/promotion' };

  window.BL_PLATFORMS.imweb = {
    pages: pages,
    skip: function (root) { if (!framed() && /[?&]mode=/.test(location.search)) { root.style.display = 'none'; return true; } },
    place: function (root) {
      if (editorFrame() || /[?&]edit=/.test(location.search)) return;
      document.body.insertBefore(root, document.body.firstChild);
      var st = document.createElement('style'); st.setAttribute('data-bl', '');
      st.textContent = 'body>*:not(#bl-imweb):not(script):not(style):not(link):not([class*="fancybox"]):not(#local-archive-notice){display:none!important}';
      document.head.appendChild(st);
      function off() {
        var l = document.querySelectorAll('link[rel~="stylesheet"]:not([data-bl]),style:not([data-bl])');
        for (var i = 0; i < l.length; i++) {
          var n = l[i], href = n.href || '';
          if (!root.contains(n) && href.indexOf(window.__BL_B) !== 0) n.disabled = true;
        }
      }
      off();
    }
  };

  window.BL_PLATFORMS.sixshop = {
    pages: pages,
    place: function () {
      if (document.getElementById('bl-hide-sx')) return;
      var st = document.createElement('style'); st.id = 'bl-hide-sx'; st.setAttribute('data-bl', '');
      st.textContent = '#adBanner{display:none!important}';
      document.head.appendChild(st);
    }
  };
})();
