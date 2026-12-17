/* Offline adapter over the original rendered markup and original UI methods.
 * No shop APIs, tracking SDKs, cookies or remote navigation are used.
 */
(function(){'use strict';
const mobile=()=>innerWidth<1024;
CODEFORM.CORE={mobile:mobile(),fullPath:location.pathname};
function closeLayers(){document.querySelector('#aside')?.classList.remove('on');document.querySelector('.header__search')?.classList.remove('on');document.querySelector('.header__search')?.style.removeProperty('height');CODEFORM.GUIDE.overlayMaskOff();}
function notice(text){let d=document.querySelector('#local-notice');if(!d){d=document.createElement('dialog');d.id='local-notice';d.innerHTML='<p></p><button type="button">닫기</button>';d.querySelector('button').onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d)d.close()});document.body.appendChild(d);}d.querySelector('p').textContent=text;d.showModal();}
window.addEventListener('DOMContentLoaded',()=>{
 document.documentElement.classList.toggle('mobile',mobile());document.documentElement.classList.toggle('desktop',!mobile());document.documentElement.classList.toggle('km-has-tab',innerWidth<=767);
 if(innerWidth<=767){const labels=["오늘 출고 마감까지 07:20:52","지금 전 상품 무료배송","오늘 출고 마감까지 07:20:52"];document.querySelectorAll('.header__top-banner .swiper-slide a').forEach((a,i)=>a.textContent=labels[i%labels.length]);}
 document.querySelector('.km-tabbar')?.classList.remove('is-hide');
 document.querySelectorAll('.animate-element').forEach(e=>e.classList.remove('view'));
 CODEFORM.MAIN.setMainVisualFunc();CODEFORM.MAIN.setMainProductFunc();CODEFORM.MAIN.setInstagram();
 const product=document.querySelector('.main__product-01 .swiper')?.swiper;if(product){product.params.breakpoints[1024]={slidesPerView:4,spaceBetween:16};product.currentBreakpoint=null;product.setBreakpoint();product.update();}
 for(const sel of ['.main__instagram','.main__video-shorts']){const el=document.querySelector(sel+' .swiper');if(!el)continue;let sw=el.swiper;
 if(!sw)sw=new Swiper(el,{slidesPerView:1.2,spaceBetween:13,breakpoints:{1024:{slidesPerView:'auto',spaceBetween:16}}});
 else {sw.params.breakpoints[1024]={slidesPerView:'auto',spaceBetween:16};sw.currentBreakpoint=null;sw.setBreakpoint();sw.update();}}
 const band=document.querySelector('.header__top-banner .swiper');if(band)new Swiper(band,{direction:'vertical',slidesPerView:1,loop:true,speed:1000,autoplay:{delay:3500,disableOnInteraction:false}});
 CODEFORM.HEADER.categoryDepths();CODEFORM.HEADER.scrollTopBanner();CODEFORM.ASIDE.viewAside();CODEFORM.FOOTER.setInfoToggle();CODEFORM.ANIMATE.observeScrollElements();
 // Saved menu already contains expanded SHOP; bind only the original local accordion operation.
 document.querySelectorAll('.aside__category span').forEach(e=>e.addEventListener('click',()=>{e.classList.toggle('on');const ul=[...e.parentElement.children].find(n=>n.tagName==='UL');if(ul)ul.style.display=e.classList.contains('on')?'block':'none';}));
 document.querySelectorAll('#header .btn-aside').forEach(e=>{e.setAttribute('role','button');e.setAttribute('aria-label','메뉴 열기');e.tabIndex=0;});
 document.querySelector('.km-tabbar [data-k="menu"]')?.addEventListener('click',e=>{e.preventDefault();document.querySelector('#header .btn-aside')?.click();});
 const search=()=>{const s=document.querySelector('.header__search');if(!s)return;if(s.classList.contains('on')){closeLayers();return;}s.classList.add('on');s.style.height=s.firstElementChild.offsetHeight+'px';CODEFORM.GUIDE.overlayMaskOn(10);};
 document.querySelectorAll('.header__gnb .search a,.km-hbtn.r').forEach(e=>e.addEventListener('click',ev=>{ev.preventDefault();search();}));
 document.querySelector('#overlay-mask')?.addEventListener('click',closeLayers);document.addEventListener('keydown',e=>{if(e.key==='Escape')closeLayers();});
 document.querySelectorAll('.header__top-banner .close').forEach(e=>e.addEventListener('click',()=>{document.querySelector('.header__top-banner').style.display='none';document.documentElement.style.setProperty('--top-banner-height','0px');layout();}));
 document.querySelectorAll('.main__popup .close,.main__popup .close-today').forEach(e=>e.addEventListener('click',()=>e.closest('.main__popup').remove()));
 document.querySelectorAll('#bl-imweb form').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();location.href=(window.BL_LINK||{}).shop||'/shop';}));
 document.addEventListener('click',e=>{const a=e.target.closest('a');if(a&&a.getAttribute('href')==='#local-unavailable'){e.preventDefault();}const q=e.target.closest('.quick-icon .cart,.quick-icon .like');if(q){e.preventDefault();if(q.matches('.cart'))location.href=(window.BL_LINK||{}).cart||'/shop_cart';else q.classList.toggle('on');}});
 function layout(){const mo=mobile(),small=innerWidth<=767,root=document.documentElement;CODEFORM.CORE.mobile=mo;root.style.setProperty('--vh',innerHeight*.01+'px');root.style.setProperty('--top-banner-height',document.querySelector('.header__top-banner')?.style.display==='none'?'0px':small?'30px':'40px');const logo=document.querySelector('.header__logo');if(logo)logo.style.width=mo?'112px':'180px';const wrap=document.querySelector('#wrap');if(wrap)wrap.style.paddingTop=small?'101px':'150px';}
 layout();let lastMode=innerWidth<=767?'small':mobile()?'medium':'desktop';window.addEventListener('resize',()=>{let mode=innerWidth<=767?'small':mobile()?'medium':'desktop';if(mode!==lastMode){location.reload();return;}layout();});
 let t=setInterval(()=>{const sw=document.querySelector('.main__visual .swiper')?.swiper;if(!sw)return;clearInterval(t);let pager=document.createElement('div');pager.className='km-mv-pager';document.querySelector('.main__visual').appendChild(pager);const update=()=>{pager.innerHTML='<span>'+(sw.realIndex+1)+'</span><i></i><span>'+sw.slides.length+'</span>';};update();sw.on('slideChange',update);},100);setTimeout(()=>clearInterval(t),5000);
});
})();
