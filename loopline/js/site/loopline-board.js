(function(){document.querySelectorAll('.ll-bd .list button').forEach(function(b){b.addEventListener('click',function(){b.parentNode.classList.toggle('open')})});
var w=document.querySelector('.ll-bd .foot a');if(w)w.addEventListener('click',function(e){e.preventDefault();document.querySelector('.ll-bd .msg').textContent='포트폴리오 데모 페이지라 글쓰기는 되지 않아요.'})})();
