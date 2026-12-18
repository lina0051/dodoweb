(function(){var d=document.querySelector('.ll-pd');if(!d)return;var price=+d.getAttribute('data-price'),q=1,size=null;
function won(n){return '\u20A9'+n.toString().replace(/\B(?=(\d{3})+(?!\d))/g,',')}
function draw(){d.querySelector('.qty span').textContent=q;d.querySelector('.total b').textContent=won(price*q)}
d.querySelectorAll('.opt button').forEach(function(b){b.addEventListener('click',function(){d.querySelectorAll('.opt button').forEach(function(x){x.classList.remove('on')});b.classList.add('on');size=b.textContent;d.querySelector('.msg').textContent=''})});
var one=d.querySelectorAll('.opt button');if(one.length===1){one[0].classList.add('on');size=one[0].textContent}
d.querySelector('.minus').addEventListener('click',function(){if(q>1)q--;draw()});d.querySelector('.plus').addEventListener('click',function(){if(q<9)q++;draw()});
d.querySelectorAll('.btns a').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();var m=d.querySelector('.msg');
if(!size){m.textContent='사이즈를 선택해 주세요.';return}m.textContent=a.classList.contains('ll-wish')?'관심 상품에 담았어요.':'포트폴리오 데모 페이지라 실제 주문은 되지 않아요.'})});draw()})();
