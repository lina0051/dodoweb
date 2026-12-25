
	jQuery(function(){
		new Swiper('.cross-popup-slider-pc .swiper-container', {
			loop: true,
			autoplay: {
				delay: 5000,
				disableOnInteraction: false,
			},
			pagination: {
				el: '.cross-popup-slider-pc .swiper-pagination',
				clickable: true,
				renderBullet: function(index, className) {
					var eTit = '';
					eTit = jQuery('.cross-popup-slider-pc .swiper-slide:eq(' + (index) + ')').attr('data-title');
					return '<div class="' + className + '"><p><span>' + eTit + '</span></p></div>';
				},
			},
		});
		
		new Swiper('.cross-popup-slider-mobile .swiper-container', {
			loop: true,
			autoplay: {
				delay: 5000,
				disableOnInteraction: false,
			},
            pagination: {
				el: '.cross-popup-slider-mobile .swiper-pagination',
				clickable: true,
				renderBullet: function(index, className) {
					var eTit = '';
					eTit = jQuery('.cross-popup-slider-mobile .swiper-slide:eq(' + (index) + ')').attr('data-title');
					return '<div class="' + className + '"><p><span>' + eTit + '</span></p></div>';
				},
			},
		});
	});
	
	function cross_popup_slider_today_close(){
		jQuery('#cross-popup-slider').hide();
		/* Server-side close persistence removed. */
	}
