(function(){var f=[].slice.call(document.querySelectorAll('.ll-lb figure'));if(!f.length)return;
var b=document.createElement('div');b.className='ll-box';b.innerHTML='<button class="x" aria-label="닫기">\u00D7</button><button class="p" aria-label="이전">\u2039</button><img alt=""><button class="n" aria-label="다음">\u203A</button><p class="c"></p>';(document.getElementById('bl-imweb')||document.body).appendChild(b);
var im=b.querySelector('img'),c=b.querySelector('.c'),i=0;function show(k){i=(k+f.length)%f.length;var s=f[i].querySelector('img');im.src=s.src;im.alt=s.alt;c.textContent=f[i].querySelector('figcaption').textContent+'  ('+(i+1)+' / '+f.length+')';b.classList.add('on');document.documentElement.style.overflow='hidden'}
function close(){b.classList.remove('on');document.documentElement.style.overflow=''}
f.forEach(function(x,k){x.addEventListener('click',function(){show(k)})});
b.querySelector('.x').addEventListener('click',close);b.querySelector('.p').addEventListener('click',function(e){e.stopPropagation();show(i-1)});b.querySelector('.n').addEventListener('click',function(e){e.stopPropagation();show(i+1)});
b.addEventListener('click',function(e){if(e.target===b)close()});
document.addEventListener('keydown',function(e){if(!b.classList.contains('on'))return;if(e.key==='Escape')close();if(e.key==='ArrowLeft')show(i-1);if(e.key==='ArrowRight')show(i+1)});})();
