/* Original UI methods, syntax-tree extracted from public optimizer_user bundle. */
var CODEFORM=window.CODEFORM||{};
CODEFORM.MAIN={
setMainVisualFunc: function () {
        const parseBannerField = (raw) => {
            const text = String(raw || "").trim();
            if (!text) return null;

            if (!text.includes("---")) {
                return { content: text };
            }

            const [meta, ...rest] = text.split("---");
            const content = rest.join("---").trim();
            if (!content) return null;

            return { content, color: meta.trim() };
        };

        const $slides = $(".main__visual .swiper-slide");

        $slides.each(function () {
            const $textContent = $(this).find(".text-content");

            $textContent.children().each(function () {
                const $el = $(this);
                const parsed = parseBannerField($el.text());

                if (!parsed) {
                    $el.remove();
                    return;
                }

                $el.text(parsed.content);
                if (parsed.color) $el.css("color", parsed.color);
            });

            if ($textContent.children().length === 0) {
                $textContent.remove();
            }
        });

        // 배너가 하나일 때는 swiper 미동작, active 클래스만 부여해 텍스트 효과 유지
        if ($slides.length > 1) {
            new Swiper(".main__visual .swiper", {
                effect: "fade",
                slidesPerView: 1,
                loop: true,
                speed: 600,
                autoplay: {
                    delay: 5500,
                    disableOnInteraction: false,
                },
            });
        } else if ($slides.length === 1) {
            $slides.addClass("swiper-slide-active");
        }
    },
setMainProductFunc: function () {
        const selectors = [".main__product-01"];

        selectors.forEach((selector) => {
            const $container = $(`${selector} .xans-product-listmain`);

            $container.addClass("swiper");
            $container.find("> .product-list").addClass("swiper-wrapper");
            $container.find("> .product-list > li").addClass("swiper-slide");

            new Swiper($container[0], {
                slidesPerView: 1.7,
                spaceBetween: 10,
                pagination: {
                    el: $(selector).find(".progress-bar")[0],
                    type: "progressbar",
                },
                navigation: {
                    prevEl: $(selector).find(".swiper-button-prev")[0],
                    nextEl: $(selector).find(".swiper-button-next")[0],
                },
                breakpoints: {
                    1024: {
                        slidesPerView: 3.7,
                        spaceBetween: 16,
                    },
                },
            });
        });
    },
setInstagram: function () {
        const $section = $(".main__instagram");
        const $swiper = $section.find(".swiper");
        const $slides = $swiper.find(".swiper-slide");

        if ($slides.length === 0) {
            $section.hide();
            return;
        }

        new Swiper($swiper[0], {
            slidesPerView: 2.2,
            spaceBetween: 13,
            pagination: {
                el: $section.find(".progress-bar")[0],
                type: "progressbar",
            },
            navigation: {
                prevEl: $section.find(".swiper-button-prev")[0],
                nextEl: $section.find(".swiper-button-next")[0],
            },
            breakpoints: {
                1024: {
                    slidesPerView: 3.3,
                    spaceBetween: 16,
                },
            },
        });
    }
};
CODEFORM.UTILS={
throttle: function (func, delay) {
        let isThrottled = false;

        return function (...args) {
            if (!isThrottled) {
                func.apply(this, args);
                isThrottled = true;

                setTimeout(() => {
                    isThrottled = false;
                }, delay);
            }
        };
    }
};
CODEFORM.GUIDE={
overlayMaskOn: function (z) {
        $("#overlay-mask").fadeIn().css("z-index", z);
        CODEFORM.GUIDE.scrollLock("on");
    },
overlayMaskOff: function (callback) {
        $("#overlay-mask").fadeOut(400, function () {
            $(this).css("z-index", 10);
            if (typeof callback === "function") {
                callback();
            }
        });
        CODEFORM.GUIDE.scrollLock("off");
    },
scrollLock: (status) => {
        if (status == "on") {
            $("body").addClass("hold");
        } else {
            $("body").removeClass("hold");
        }
    }
};
CODEFORM.HEADER={
scrollTopBanner: () => {
        const $topBanner = $(".header__top-banner");

        if (!$topBanner.length || $topBanner.is(":hidden")) return;

        const threshold = 10;
        const bannerHeight = Math.ceil($topBanner.outerHeight());
        let hidden = false;
        let ticking = false;

        const update = () => {
            if ($("#header").hasClass("banner-closed")) {
                ticking = false;
                return;
            }

            const scrollTop = $(window).scrollTop();

            if (scrollTop > threshold && !hidden) {
                hidden = true;
                $("#header").css("transform", `translateY(-${bannerHeight}px)`);
            } else if (scrollTop <= threshold && hidden) {
                hidden = false;
                $("#header").css("transform", "");
            }

            ticking = false;
        };

        $(window).on("scroll", () => {
            if (ticking) return;
            ticking = true;
            requestAnimationFrame(update);
        });
    },
categoryDepths: () => {
        if (CODEFORM.CORE.mobile) return;

        const $depths = $(".header__category-depths");
        const $depthItems = $depths.children().children();
        let closeTimer = null;

        const openDepth = (depth) => {
            const $target = $depthItems.filter(`[data-depth="${depth}"]`);

            clearTimeout(closeTimer);

            if (!depth || !$target.length) {
                closeDepth();
                return;
            }

            $depthItems.not($target).removeClass("on");
            $target.addClass("on");
            $depths.addClass("on").css("height", $depths.children().outerHeight());
        };

        const closeDepth = () => {
            clearTimeout(closeTimer);
            closeTimer = setTimeout(() => {
                $depths.removeClass("on").css("height", "");
                $depthItems.removeClass("on");
            }, 200);
        };

        $(".header__category > ul > li")
            .on("mouseenter", function () {
                openDepth($(this).data("depth"));
            })
            .on("mouseleave", closeDepth);

        $depths.on("mouseenter", () => clearTimeout(closeTimer)).on("mouseleave", closeDepth);
    }
};
CODEFORM.ASIDE={
sideMenuCategoryViewer: function () {
        $(".aside__category > ul ul").each(function () {
            if ($(this).prev().is("span") || $(this).next().is("span")) return;

            $(this).before("<span></span>");
        });

        $(".aside__category span").on("click", function () {
            $(this).toggleClass("on");
            $(this).siblings("ul").slideToggle();
        });
    },
viewAside: () => {
        $("#header .btn-aside")
            .off("click")
            .on("click", function () {
                if ($(".header__search").hasClass("on")) {
                    $(".header__search").removeClass("on");
                }

                $("#aside").addClass("on");
                CODEFORM.GUIDE.overlayMaskOn(499);

                $("#overlay-mask")
                    .off("click")
                    .on("click", function () {
                        $("#aside").removeClass("on");
                    });
            });

        $("#aside .close-button")
            .off("click")
            .on("click", function () {
                $("#aside").removeClass("on");
                CODEFORM.GUIDE.overlayMaskOff();
            });
    }
};
CODEFORM.FOOTER={
setInfoToggle: function () {
        $(document).on("click", ".footer__info-toggle", function () {
            $(this).closest(".footer__shop-info").toggleClass("is-open");
        });
    }
};
CODEFORM.ANIMATE={
observeScrollElements: function () {
        const elements = $(".animate-element");

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("view");
                        observer.unobserve(entry.target);
                    }
                });
            },
            {
                threshold: 0.2,
            }
        );

        setTimeout(() => {
            elements.each(function () {
                observer.observe(this);
            });
        }, 300);
    }
};