(function(){var N={'shop-all':'Shop all','new-in':'New in','outerwear':'Outerwear','tops':'Tops','bottoms':'Bottoms','sale':'SALE'};function go(){var k=(location.hash||'#shop-all').slice(1);if(!N[k])k='shop-all';
document.querySelectorAll('.menuCategory li').forEach(function(li){var on=li.getAttribute('data-cat')===k;li.classList.toggle('selected',on);if(on){var u=li.parentNode;u.scrollLeft=li.offsetLeft-(u.clientWidth-li.offsetWidth)/2}});
document.getElementById('ll-cur').textContent=N[k];var n=0;
document.querySelectorAll('.ll-list>li').forEach(function(li){var on=k==='shop-all'||(' '+li.getAttribute('data-cat')+' ').indexOf(' '+k+' ')>-1;li.style.display=on?'':'none';if(on)n++});
document.getElementById('ll-empty').style.display=n?'none':'';document.title='Shop - '+N[k]+' - LOOPLINE'}
function sync(){go();scrollTo(0,0)}window.addEventListener('hashchange',sync);window.addEventListener('popstate',function(){setTimeout(go,0)});
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href*="#"]');if(!a)return;var u=new URL(a.getAttribute('href'),location.href),k=u.hash.slice(1);if(!N[k]||u.pathname!==location.pathname)return;e.preventDefault();e.stopPropagation();if(location.hash!=='#'+k)history.pushState(null,'','#'+k);sync()},true);go()})();
