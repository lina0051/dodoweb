/* blaire 아임웹 코드 위젯용 시작 스크립트.
 * 1) 원래 페이지의 <html>·<body> 클래스를 붙여 CSS가 그대로 맞게
 * 2) 코드 위젯 상자(아임웹 여백·최대폭) 밖, <body> 바로 아래로 옮겨 화면 전체 폭을 쓰게
 * 3) 실제 방문 화면에서만 아임웹 기본 머리글·바닥글 등 나머지를 가림(편집 화면은 그대로 둬서 위젯을 고칠 수 있게)
 * 4) 방문 화면에서 아임웹 자체 CSS를 꺼서 글자·여백 규칙이 섞이지 않게(우리 CSS는 data-bl 표시)
 * 5) 막혀 있던 링크(#local-unavailable)를 아임웹 페이지로 연결(2026-12-16): 마이→/shop_mypage, 장바구니→/shop_cart 등
 * 6) 주소에 ?mode=(로그인·회원가입·약관 등)가 붙으면 아임웹 화면을 보여줘야 하므로 우리 화면·CSS를 끄고
 *    아임웹 jQuery가 우리 jQuery로 덮이지 않게 막음(덮이면 아임웹 로그인 창 등이 안 뜸)
 * 7) 첫 화면 깜빡임 막기(2026-12-18): 아임웹 공통 코드(scripts/imweb-common-code.html)가 html:not(.bl-ready) body를 가리고,
 *    여기서 우리 CSS(link[data-bl])가 다 받아지면 bl-ready를 붙여 보여줌
 * 8) 마이·장바구니(2026-12-18): 주소 이동 대신 현재 화면 위에 띄움. 마이=로그인 전이면 아임웹 로그인 팝업(로그인했으면 /shop_mypage),
 *    장바구니=아임웹 장바구니 화면을 가운데 상자로. 아임웹 디자인 파일이 우리 화면을 흔들지 않게 투명한 틀(iframe) 안에서 띄움
 */
(function(){
  var root=document.getElementById('bl-imweb'); if(!root) return;
  function ready(){ document.documentElement.classList.add('bl-ready'); }
  setTimeout(ready,6000); // 무슨 일이 있어도 6초 뒤엔 보여줌
  function whenCss(){
    var ls=document.querySelectorAll('link[data-bl][rel~="stylesheet"]'), n=ls.length;
    function one(){ if(--n<=0) ready(); }
    if(!n) return ready();
    for(var i=0;i<ls.length;i++){ if(ls[i].sheet) one(); else { ls[i].addEventListener('load',one); ls[i].addEventListener('error',one); } }
  }
  var framed=false; try{framed=window.self!==window.top;}catch(e){framed=true;}
  // 편집 화면 = 같은 사이트 안의 틀(아임웹 에디터). 다른 사이트의 틀(포트폴리오 미리보기 등)은 방문 화면처럼 보여줌(2026-12-17)
  var editor=false; if(framed){ try{editor=window.parent.location.host===location.host;}catch(e){editor=false;} }
  if(!framed && /[?&]mode=/.test(location.search)){
    root.style.display='none';
    var l=document.querySelectorAll('link[data-bl]'); for(var i=0;i<l.length;i++) l[i].disabled=true;
    var jq=window.jQuery;
    if(jq){ ['jQuery','$'].forEach(function(k){ try{Object.defineProperty(window,k,{configurable:true,get:function(){return jq;},set:function(){}});}catch(e){} }); }
    ready(); return;
  }
  var h=root.getAttribute('data-html-class'), b=root.getAttribute('data-body-class');
  if(h) document.documentElement.className+=' '+h;
  if(b) document.body.className+=' '+b;
  function to(o){
    if(/^\/member\/login/.test(o)) return '/shop_mypage';
    if(/^\/member\/join/.test(o)) return '/?mode=join';
    if(/^\/order\/basket/.test(o)) return '/shop_cart';
    if(/^\/member\/agreement/.test(o)) return '/?mode=policy';
    if(/^\/member\/privacy/.test(o)) return '/?mode=privacy';
    if(/^\/shopinfo\/company/.test(o)||/^\/about\//.test(o)) return '/about';
    if(/^\/(shopinfo|board|event)\//.test(o)) return '/community';
    var p=o.match(/product_no=(\d+)/);
    if(p) return {'11':'/product-serum','12':'/product-cleansing','13':'/product-face','14':'/product-body'}[p[1]]||'/shop';
    if(/^\/(product|category)\//.test(o)) return '/shop';
    if(/^https?:\/\//.test(o)) return o;
    return '/';
  }
  var a=root.querySelectorAll('a[href="#local-unavailable"]');
  for(var j=0;j<a.length;j++){
    var o=a[j].getAttribute('data-original-href')||'', u=to(o);
    a[j].setAttribute('href',u);
    if(/^https?:/.test(u)){ a[j].target='_blank'; a[j].rel='noopener'; }
  }
  if(editor || /[?&]edit=/.test(location.search)){ ready(); return; }
  document.body.insertBefore(root, document.body.firstChild);
  document.documentElement.className+=' bl-live';
  function off(){
    var l=document.querySelectorAll('link[rel~="stylesheet"]:not([data-bl]),style:not([data-bl])');
    for(var i=0;i<l.length;i++){ if(!root.contains(l[i])) l[i].disabled=true; }
  }
  off(); document.addEventListener('DOMContentLoaded',off); window.addEventListener('load',off);
  // 9) 빠른 첫 화면(2026-12-18): 아임웹 자체 스크립트가 다 끝날 때(DOMContentLoaded, 보통 인터넷에서 약 9초)를 기다리지 않음.
  //    위젯 스크립트가 등록하는 DOMContentLoaded를 모아 두었다가, 마지막 위젯 스크립트(mochimo-lift.js)가 BL_DONE()을 부르면 바로 실행하고 보여줌.
  //    그 뒤 페이지가 다 열리기 전까지 새로 등록되는 것은 곧바로 실행. 실제 DOMContentLoaded가 오면 원래대로 되돌림
  if(document.readyState==='loading'){
    var dA=document.addEventListener, wA=window.addEventListener, early=false, held=[];
    var hook=function(orig){ return function(t,f,o){
      if(t==='DOMContentLoaded' && document.readyState==='loading' && typeof f==='function'){
        var ctx=this; if(early) setTimeout(function(){ try{f.call(ctx,new Event('DOMContentLoaded'));}catch(e){console.error(e);} },0); else held.push([ctx,f]); return;
      }
      return orig.call(this,t,f,o); }; };
    document.addEventListener=hook(dA); window.addEventListener=hook(wA);
    window.BL_DONE=function(){
      if(early) return; early=true;
      held.splice(0).forEach(function(h){ try{h[1].call(h[0],new Event('DOMContentLoaded'));}catch(e){console.error(e);} });
      whenCss();
    };
    dA.call(document,'DOMContentLoaded',function(){ document.addEventListener=dA; window.addEventListener=wA; window.BL_DONE(); });
  } else whenCss();

  // 8) 마이·장바구니를 현재 화면 위에
  function modal(kind){
    if(document.getElementById('bl-modal')) return;
    var cart=kind==='cart';
    var wrap=document.createElement('div'); wrap.id='bl-modal';
    wrap.style.cssText='position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.45)';
    var f=document.createElement('iframe'), box=wrap;
    f.title=cart?'장바구니':'로그인';
    f.style.cssText='border:0;background:transparent;opacity:0;transition:opacity .2s;display:block;width:100%;height:100%;'+(cart?'':'position:absolute;inset:0;');
    if(cart){
      box=document.createElement('div');
      box.style.cssText='position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(960px,calc(100% - 24px));height:min(760px,calc(100% - 48px));background:#fff;overflow:hidden';
      var x=document.createElement('button'); x.type='button'; x.setAttribute('aria-label','닫기'); x.innerHTML='&times;';
      x.style.cssText='position:absolute;right:10px;top:6px;z-index:2;border:0;background:none;font-size:34px;line-height:1;cursor:pointer;color:#000;padding:4px 8px';
      x.onclick=function(){ close(); }; box.appendChild(x); wrap.appendChild(box);
    } else f.setAttribute('allowtransparency','true');
    f.src='/shop_cart?bl_modal='+kind;
    box.appendChild(f); root.appendChild(wrap);
    var loads=0, seen=false, timer;
    function close(){ clearInterval(timer); if(wrap.parentNode) wrap.parentNode.removeChild(wrap); document.removeEventListener('keydown',esc); }
    function esc(e){ if(e.key==='Escape') close(); }
    document.addEventListener('keydown',esc);
    wrap.addEventListener('click',function(e){ if(e.target===wrap) close(); });
    f.addEventListener('load',function(){
      loads++;
      var w=f.contentWindow, d, u;
      try{ d=f.contentDocument; u=w.location; }catch(e){ close(); return; }
      // 장바구니 안에서 주문하기 등으로 다른 화면에 가면, 로그인 뒤 아임웹이 주소를 옮기면 → 바깥 화면을 그 주소로
      if(cart ? u.pathname.replace(/\/+$/,'')!=='/shop_cart' : loads>1){
        close(); if(u.pathname.replace(/\/+$/,'')==='/shop_cart' && /bl_modal=/.test(u.search)) location.reload(); else location.href=u.href; return;
      }
      var st=d.createElement('style');
      st.textContent=cart
        ? 'header#doz_header_wrap,footer#doz_footer_wrap,#mobile_slide_menu_wrap,#site_alarm_slidemenu_container,#doz_header{display:none!important}div[role="alert"]:has(a._free_banner):not(#_x1):not(#_x2):not(#_x3){display:none!important}body{padding:0!important}'
        : 'html,body{background:transparent!important}body>*:not(#cocoaModal):not(#cocoaSubModal):not(script){display:none!important}.modal-backdrop{display:none!important}#cocoaModal,#cocoaSubModal{background:transparent!important}';
      d.head.appendChild(st);
      d.addEventListener('keydown',esc);
      if(cart){ f.style.opacity=1; seen=true; return; }
      (function open(){
        if(!w.SITE_MEMBER) return setTimeout(open,100);
        w.SITE_MEMBER.openLogin('/shop_mypage');
        timer=setInterval(function(){
          var m=d.getElementById('cocoaModal'), on=m && getComputedStyle(m).display!=='none';
          if(on){ if(!seen){ seen=true; f.style.opacity=1; } } else if(seen) close();
        },150);
      })();
    });
    // 안전장치: 8초 안에 안 뜨면 예전처럼 아임웹 화면으로
    setTimeout(function(){ if(!seen && wrap.parentNode){ close(); location.href=cart?'/shop_cart':'/shop_mypage'; } },8000);
  }
  root.addEventListener('click',function(e){
    var a=e.target.closest && e.target.closest('a[href]'); if(!a) return;
    var h=a.getAttribute('href');
    if(h==='/shop_cart'){ e.preventDefault(); e.stopPropagation(); modal('cart'); }
    else if(h==='/shop_mypage' && !window.MEMBER_UID){ e.preventDefault(); e.stopPropagation(); modal('login'); }
  },true);
})();
