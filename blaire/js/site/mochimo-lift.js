(function(){function lift(){var mv=document.querySelector('.main__visual.mo-wide');if(!mv)return;mv.style.marginTop='0px';var t=mv.getBoundingClientRect().top+window.scrollY;mv.style.marginTop=(-t)+'px';}
if(document.readyState!=='loading')lift();else document.addEventListener('DOMContentLoaded',lift);window.addEventListener('load',lift);var r;window.addEventListener('resize',function(){clearTimeout(r);r=setTimeout(lift,150);});})();
window.BL_DONE&&window.BL_DONE(); // 아임웹: 마지막 위젯 스크립트 — 여기서 첫 화면을 보여줌(imweb-boot.js 9번)
