    var swiper = new Swiper('.swiper-container', {
      spaceBetween:0,
      effect: "fade",  
      speed:1000,
      centeredSlides: false,
      autoplay: {
        delay:5500,
        disableOnInteraction: false,
      },
     pagination: {
        el: ".swiper-pagination",
        clickable: true,
        renderBullet: function (index, className) {
          return '<span class="' + className + '">' + (index + 1) + "</span>";
        },
      },
     
    });
