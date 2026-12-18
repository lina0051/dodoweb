 $(".nav-title").click(function() {
   $(this).next(".nav-cont").stop().slideToggle(300);
  $(this).toggleClass('on').siblings().removeClass('on');
  $(this).next(".nav-cont").siblings(".nav-cont").slideUp(300); // 1개씩 펼치기
});
 $('#search-bt').click(function(){
    $('#search').addClass('active');
    $('.search-overlay').fadeIn();
});

$('.search-close-bt').click(function() {
    $('#search').removeClass('active');
    $('.search-overlay').fadeOut();
});
/* external app injection removed for offline execution */

window.onload = function () {
    $('#loading').fadeOut(300);
    $('#header').fadeIn(300);
    
    if($('.top_banner_w > div').length === 0) {
    	$('.top_banner_w').removeClass('on');
    };
     /* 탑배너가 on일 경우 */
    if($('.top_banner_w').hasClass('on')) {
        $('#header').css('top', '40px');
    }
};


$('.tgm_search').click(function(){
    $('.search_form').show();
    $('#keyword').focus();
});
$('.search_close').click(function(){
    $('.search_form').hide();
});



$(".top_category > li").mouseenter(function(){
    $('#header').addClass('on');
}).mouseleave(function(){
    $('#header').removeClass('on');
});





(function($) { // function 하나에 기존 코드들을 모두 묶어줍니다.
var jQuery = $; // $ 뿐만 아니라 jQuery도 사용할 수 있도록 해주기 위한 코드입니다.
    
   
    $(window).on('scroll', function() {
        var topBnHeight = $('.top_banner_w').height();
        if($(window).scrollTop() > 40) {
            $('#header').css('top', '0');
        } else {
            $('#header').css('top', topBnHeight);
        };
    });

    $(window).on('scroll', function() {
			if($(window).scrollTop() > 200) {
				$('.quick_right').css('opacity', '1');
			} else {
            	$('.quick_right').css('opacity', '0');
            };
	});
    
    
   /* 상품 할인가격 */
    function setDiscountMain(){

        $('.prdList > li').each(function(i, o){
            var pPer = 0;
            var pCustom = Number($(o).find($('.detail-product-custom')).text().replace(/,/g,'').replace(/원/g,''));
            var pPrice = Number($(o).find($('.detail-product-price')).text().replace(/,/g,'').replace(/원/g,''));
            var pSale = $(o).find($('.detail-product-sale')).text();

            pSale = Number(pSale.split('원')[0].replace(/,/g,''));
         
            if( pCustom > pPrice && pPrice > pSale && pCustom > 0 && pSale > 0 ){
                pPer = ((1-( pSale / pCustom )) * 100).toFixed(0);
            }else if( pCustom > pPrice ){
                pPer = ((1-( pPrice / pCustom )) * 100).toFixed(0);
            }else if( pPrice > pSale && pSale > 0 ){
                pPer = ((1-( pSale / pPrice )) * 100).toFixed(0);
            };
            
            var isSale = $(o).find('.discount_percent_main').length;
        	if(pPer && !isSale){
                $(o).prepend( '<p class="discount_percent_main"><span>SALE</span>'+ pPer +'%</p>' );
            }
        })
    };
   // setDiscountMain();
    
    $('.bestitems > li').each(function(i, o){
    	$(o).append('<span class="best_icon">BEST ' + (i+1) + '</span>');
    })
    
     $('.check_box i').click(function(){
        if($(this).parents('.agreeArea').hasClass('on')) {
        	$(this).parents('.agreeArea').removeClass('on');
        } else {
        	$(this).parents('.agreeArea').addClass('on');
        }
    });
    
    
     /* 리뷰페이지 전환 */
    var url = window.location.href;
    if( ((url.indexOf('/board/') >= 0) && (url.indexOf('/4') >= 0) ) || (url.indexOf('/board/product/list.html?board_no=4') >= 0)) {
        window.location.href="/review/list.html"
    };
    
    /* 이벤트 게시판 */
    if ( url.indexOf('event') !== -1) {
        $('.boardSort').hide();
        $('.xans-board-list-8').prepend('<ul id="category_list"></ul>');

        $.each($('#board_category > option'), function() {
            if ( $(this).val() ) {
                $('#category_list').append('<li><a href="?category_no=' + $(this).val() + '">' + $(this).text() + '</a></li>');
                
                if ( url.split('?')[1].split('=')[1] === $(this).val() ) {
                    $('#category_list > li').last().addClass('selected');
                }
            }
        });        
    }

}(jQuery1_11_2)); // function 하나에 기존 코드들을 모두 묶어줍니다.
 