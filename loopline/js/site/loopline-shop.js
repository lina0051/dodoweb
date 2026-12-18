(function(){var N={'shop-all':'Shop all','new-in':'New in','outerwear':'Outerwear','tops':'Tops','bottoms':'Bottoms','sale':'SALE'};function go(){var k=(location.hash||'#shop-all').slice(1);if(!N[k])k='shop-all';
document.querySelectorAll('.menuCategory li').forEach(function(li){var on=li.getAttribute('data-cat')===k;li.classList.toggle('selected',on);if(on){var u=li.parentNode;u.scrollLeft=li.offsetLeft-(u.clientWidth-li.offsetWidth)/2}});
document.getElementById('ll-cur').textContent=N[k];var n=0;
document.querySelectorAll('.ll-list>li').forEach(function(li){var on=k==='shop-all'||(' '+li.getAttribute('data-cat')+' ').indexOf(' '+k+' ')>-1;li.style.display=on?'':'none';if(on)n++});
document.getElementById('ll-empty').style.display=n?'none':'';document.title='Shop - '+N[k]+' - LOOPLINE'}
window.addEventListener('hashchange',function(){go();scrollTo(0,0)});go()})();
