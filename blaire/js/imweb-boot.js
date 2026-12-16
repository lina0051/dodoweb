/* blaire 아임웹 코드 위젯용 시작 스크립트.
 * 1) 원래 페이지의 <html>·<body> 클래스를 붙여 CSS가 그대로 맞게
 * 2) 코드 위젯 상자(아임웹 여백·최대폭) 밖, <body> 바로 아래로 옮겨 화면 전체 폭을 쓰게
 * 3) 실제 방문 화면에서만 아임웹 기본 머리글·바닥글 등 나머지를 가림(편집 화면은 그대로 둬서 위젯을 고칠 수 있게)
 * 4) 방문 화면에서 아임웹 자체 CSS를 꺼서 글자·여백 규칙이 섞이지 않게(우리 CSS는 data-bl 표시)
 */
(function(){
  var root=document.getElementById('bl-imweb'); if(!root) return;
  var h=root.getAttribute('data-html-class'), b=root.getAttribute('data-body-class');
  if(h) document.documentElement.className+=' '+h;
  if(b) document.body.className+=' '+b;
  var editing=false; try{editing=window.self!==window.top;}catch(e){editing=true;}
  if(/[?&](mode|edit)=/.test(location.search)) editing=true;
  if(editing) return;
  document.body.insertBefore(root, document.body.firstChild);
  document.documentElement.className+=' bl-live';
  function off(){
    var l=document.querySelectorAll('link[rel~="stylesheet"]:not([data-bl]),style:not([data-bl])');
    for(var i=0;i<l.length;i++){ if(!root.contains(l[i])) l[i].disabled=true; }
  }
  off(); document.addEventListener('DOMContentLoaded',off); window.addEventListener('load',off);
})();
