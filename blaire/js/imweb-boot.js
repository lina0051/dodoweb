/* blaire 아임웹 코드 위젯용 시작 스크립트.
 * 1) 원래 페이지의 <html>·<body> 클래스를 붙여 CSS가 그대로 맞게
 * 2) 코드 위젯 상자(아임웹 여백·최대폭) 밖, <body> 바로 아래로 옮겨 화면 전체 폭을 쓰게
 * 3) 실제 방문 화면에서만 아임웹 기본 머리글·바닥글 등 나머지를 가림(편집 화면은 그대로 둬서 위젯을 고칠 수 있게)
 * 4) 방문 화면에서 아임웹 자체 CSS를 꺼서 글자·여백 규칙이 섞이지 않게(우리 CSS는 data-bl 표시)
 * 5) 막혀 있던 링크(#local-unavailable)를 아임웹 페이지로 연결(2026-12-16): 마이→/shop_mypage, 장바구니→/shop_cart 등
 * 6) 주소에 ?mode=(로그인·회원가입·약관 등)가 붙으면 아임웹 화면을 보여줘야 하므로 우리 화면·CSS를 끄고
 *    아임웹 jQuery가 우리 jQuery로 덮이지 않게 막음(덮이면 아임웹 로그인 창 등이 안 뜸)
 */
(function(){
  var root=document.getElementById('bl-imweb'); if(!root) return;
  var framed=false; try{framed=window.self!==window.top;}catch(e){framed=true;}
  // 편집 화면 = 같은 사이트 안의 틀(아임웹 에디터). 다른 사이트의 틀(포트폴리오 미리보기 등)은 방문 화면처럼 보여줌(2026-12-17)
  var editor=false; if(framed){ try{editor=window.parent.location.host===location.host;}catch(e){editor=false;} }
  if(!framed && /[?&]mode=/.test(location.search)){
    root.style.display='none';
    var l=document.querySelectorAll('link[data-bl]'); for(var i=0;i<l.length;i++) l[i].disabled=true;
    var jq=window.jQuery;
    if(jq){ ['jQuery','$'].forEach(function(k){ try{Object.defineProperty(window,k,{configurable:true,get:function(){return jq;},set:function(){}});}catch(e){} }); }
    return;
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
  if(editor || /[?&]edit=/.test(location.search)) return;
  document.body.insertBefore(root, document.body.firstChild);
  document.documentElement.className+=' bl-live';
  function off(){
    var l=document.querySelectorAll('link[rel~="stylesheet"]:not([data-bl]),style:not([data-bl])');
    for(var i=0;i<l.length;i++){ if(!root.contains(l[i])) l[i].disabled=true; }
  }
  off(); document.addEventListener('DOMContentLoaded',off); window.addEventListener('load',off);
})();
