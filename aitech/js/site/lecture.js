(function () {
        var header = document.querySelector('.header');
        var menuButton = document.querySelector('.header .btn.ham.menu_toggle');
        var menuBox = document.querySelector('.header .right_box');
        if (!header || !menuButton || !menuBox) return;
        menuButton.addEventListener('click', function () {
            var isOpen = header.classList.toggle('open');
            menuButton.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
            menuButton.setAttribute('aria-label', isOpen ? '전체메뉴 닫기' : '전체메뉴 열기');
            menuBox.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
        });
    })();

;
(function () {
                var ft = document.getElementById('footer');
                var bg = ft && ft.querySelector('.ft_bg');
                if (!bg || !window.matchMedia) return;
                var canvas = bg.querySelector('.glow_canvas');
                var gl = canvas && canvas.getContext('webgl', { alpha: false, antialias: false });
                if (!gl) return;
                function compile(type, code) {
                    var shader = gl.createShader(type);
                    gl.shaderSource(shader, code);
                    gl.compileShader(shader);
                    if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
                    gl.deleteShader(shader);
                    return null;
                }
                var vertex = compile(gl.VERTEX_SHADER, 'attribute vec2 a_pos; varying vec2 v_uv; void main(){v_uv=vec2(a_pos.x*0.5+0.5,0.5-a_pos.y*0.5);gl_Position=vec4(a_pos,0.0,1.0);}');
                var fragment = compile(gl.FRAGMENT_SHADER, [
                    'precision highp float;',
                    'varying vec2 v_uv;',
                    'uniform vec2 u_size; uniform vec2 u_mouse; uniform float u_hover; uniform float u_unit;',
                    'uniform mat3 u_big_map; uniform float u_big_scale; uniform vec2 u_outline[32];',
                    'uniform vec3 u_background; uniform vec3 u_brand;',
                    'float coverage(float d,float sigma){',
                    '  float z=abs(d)/sigma; float t=1.0/(1.0+0.2316419*z);',
                    '  float tail=0.39894228*exp(-0.5*z*z)*t*(0.31938153+t*(-0.35656378+t*(1.78147794+t*(-1.82125598+t*1.33027443))));',
                    '  return d>=0.0?tail:1.0-tail;',
                    '}',
                    'float outlineDistance(vec2 p){',
                    '  float nearest=1.0e12; float sign=1.0; vec2 a=u_outline[31];',
                    '  for(int i=0;i<32;i++){',
                    '    vec2 b=u_outline[i]; vec2 ab=b-a;',
                    '    vec2 d=p-a-ab*clamp(dot(p-a,ab)/dot(ab,ab),0.0,1.0);',
                    '    nearest=min(nearest,dot(d,d));',
                    '    if(((a.y>p.y)!=(b.y>p.y))&&(p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x))sign=-sign;',
                    '    a=b;',
                    '  }',
                    '  return sqrt(nearest)*sign;',
                    '}',
                    'float ellipseDistance(vec2 p,vec2 halfSize){',
                    '  float k0=length(p/halfSize); float k1=length(p/(halfSize*halfSize));',
                    '  if(k0<0.0001)return -min(halfSize.x,halfSize.y);',
                    '  return k0*(k0-1.0)/max(k1,0.000001);',
                    '}',
                    'void main(){',
                    '  vec2 p=v_uv*u_size;',
                    '  vec2 toMouse=p-u_mouse;',
                    '  float radius=620.0*u_unit;',
                    '  float influence=exp(-dot(toMouse,toMouse)/(2.0*radius*radius))*u_hover;',
                    '  vec2 local=(u_big_map*vec3(p,1.0)).xy;',
                    '  float bigD=outlineDistance(local)*u_big_scale;',
                    '  float bigSigma=316.153*u_big_scale+320.0*influence*u_unit;',
                    '  float grow=210.0*u_unit*influence;',
                    '  float bigAlpha=clamp(0.880944*coverage(bigD-grow,bigSigma),0.0,1.0);',
                    '  float t=clamp((local.y-43.351)/2898.145,0.0,1.0);',
                    '  float first=clamp(t/0.419179,0.0,1.0);',
                    '  vec3 red=vec3(0.829040,0.159563,0.000032);',
                    '  vec3 orange=mix(red,u_brand,clamp((t-0.419179)/0.580821,0.0,1.0));',
                    '  vec3 color=mix(u_background,orange,bigAlpha*first);',
                    '  float smallD=ellipseDistance(local-vec2(2214.062,1929.301),vec2(999.570,661.083))*u_big_scale;',
                    '  float smallSigma=243.665*u_big_scale+260.0*influence*u_unit;',
                    '  float smallAlpha=clamp(1.023364*coverage(smallD-grow*0.65,smallSigma),0.0,1.0);',
                    '  float warm=clamp((local.y-1483.133)/681.450,0.0,1.0);',
                    '  vec3 inner=mix(vec3(1.0,0.611765,0.247059),vec3(1.0),warm);',
                    '  color=mix(color,inner,smallAlpha);',
                    '  vec2 q=(local-vec2(2200.0,1600.0))/vec2(1500.0,1200.0);',
                    '  vec3 outerTint=vec3(-0.027414,0.037253,0.007083)+vec3(0.050369,0.012145,-0.006076)*q.x+vec3(-0.186421,-0.076170,-0.030884)*q.y;',
                    '  outerTint+=vec3(-0.049834,-0.007113,-0.003975)*q.x*q.x+vec3(-0.146492,-0.017510,0.012407)*q.x*q.y+vec3(-0.286156,-0.163676,-0.089401)*q.y*q.y;',
                    '  vec3 innerTint=vec3(-0.120654,-0.018550,0.088001)+vec3(-0.317722,-0.026712,0.066916)*q.x+vec3(-0.122492,0.307910,0.347263)*q.y;',
                    '  innerTint+=vec3(0.862655,-0.147727,-0.384694)*q.x*q.x+vec3(1.016073,0.221199,-0.007237)*q.x*q.y+vec3(0.347700,-0.227269,-0.543723)*q.y*q.y;',
                    '  float outerBand=bigAlpha*first*(1.0-smallAlpha);',
                    '  float innerBand=smallAlpha*(1.0-smallAlpha);',
                    '  color=clamp(color+clamp(outerTint*outerBand+innerTint*innerBand,vec3(-0.08),vec3(0.08)),0.0,1.0);',
                    '  gl_FragColor=vec4(color,1.0);',
                    '}'
                ].join('\n'));
                if (!vertex || !fragment) return;
                var program = gl.createProgram();
                gl.attachShader(program, vertex);
                gl.attachShader(program, fragment);
                gl.linkProgram(program);
                gl.deleteShader(vertex);
                gl.deleteShader(fragment);
                if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
                gl.useProgram(program);
                var buffer = gl.createBuffer();
                gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
                gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
                var position = gl.getAttribLocation(program, 'a_pos');
                gl.enableVertexAttribArray(position);
                gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
                var uniforms = {};
                ['u_size', 'u_mouse', 'u_hover', 'u_unit', 'u_big_map', 'u_big_scale', 'u_background', 'u_brand'].forEach(function (name) { uniforms[name] = gl.getUniformLocation(program, name); });
                var curves = [
                    [3718.32, 1795.21, 3719.75, 2287.74, 3025.42, 2685.81, 2167.48, 2684.34],
                    [2167.48, 2684.34, 1309.54, 2682.88, 736.536, 2716.5, 611.434, 1789.89],
                    [611.434, 1789.89, 486.331, 863.285, 1412.97, 1780.43, 2162.27, 900.758],
                    [2162.27, 900.758, 2911.57, 21.0867, 3716.88, 1302.69, 3718.32, 1795.21]
                ];
                var outline = [];
                curves.forEach(function (curve) {
                    for (var step = 0; step < 8; step++) {
                        var t = step / 8, s = 1 - t;
                        for (var axis = 0; axis < 2; axis++) {
                            outline.push(s * s * s * curve[axis] + 3 * s * s * t * curve[axis + 2] + 3 * s * t * t * curve[axis + 4] + t * t * t * curve[axis + 6]);
                        }
                    }
                });
                gl.uniform2fv(gl.getUniformLocation(program, 'u_outline[0]'), new Float32Array(outline));
                var big = bg.querySelector('.grad_big');
                if (!big || !window.DOMMatrix) return;
                var pointer = window.matchMedia('(hover: hover) and (pointer: fine)');
                var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
                var target = { x: 0, y: 0, h: 0 }, cur = { x: 0, y: 0, h: 0 };
                var raf = 0, lastTime = 0, visible = true, dirty = true, first = true;
                var lost = false;
                function available() { return !lost && visible && !document.hidden && pointer.matches && !reduced.matches; }
                function prepare() {
                    var width = bg.clientWidth, height = bg.clientHeight;
                    if (!width || !height) return false;
                    var scale = Math.min(0.5, 1024 / width, Math.sqrt(1000000 / (width * height)));
                    canvas.width = Math.max(1, Math.round(width * scale));
                    canvas.height = Math.max(1, Math.round(height * scale));
                    var w = big.offsetWidth, h = big.offsetHeight, unit = w / 3600;
                    if (!w || !h) return false;
                    var transform = getComputedStyle(big).transform;
                    var map = new DOMMatrix().translate(big.offsetLeft + w / 2, big.offsetTop + h / 2);
                    if (transform && transform !== 'none') map = map.multiply(new DOMMatrix(transform));
                    map = map.scale(w / 4318.32, h / 3284.35).translate(-2159.16, -1642.175).inverse();
                    gl.viewport(0, 0, canvas.width, canvas.height);
                    gl.uniformMatrix3fv(uniforms.u_big_map, false, new Float32Array([map.a, map.b, 0, map.c, map.d, 0, map.e, map.f, 1]));
                    gl.uniform1f(uniforms.u_big_scale, w / 4318.32);
                    gl.uniform2f(uniforms.u_size, width, height);
                    gl.uniform1f(uniforms.u_unit, unit);
                    var background = getComputedStyle(ft).backgroundColor.match(/[\d.]+/g);
                    gl.uniform3f(uniforms.u_background, +background[0] / 255, +background[1] / 255, +background[2] / 255);
                    var brand = getComputedStyle(document.documentElement).getPropertyValue('--point01').trim();
                    var brandValue = /^#[0-9a-f]{6}$/i.test(brand) ? parseInt(brand.slice(1), 16) : 0xFF5E10;
                    gl.uniform3f(uniforms.u_brand, (brandValue >> 16 & 255) / 255, (brandValue >> 8 & 255) / 255, (brandValue & 255) / 255);
                    dirty = false;
                    return true;
                }
                function draw() {
                    gl.uniform2f(uniforms.u_mouse, cur.x, cur.y);
                    gl.uniform1f(uniforms.u_hover, cur.h);
                    gl.drawArrays(gl.TRIANGLES, 0, 3);
                    bg.classList.add('is_glow');
                }
                function tick(time) {
                    raf = 0;
                    if (!available()) { reset(); return; }
                    if (dirty && !prepare()) { lastTime = 0; return; }
                    var delta = Math.min(time - (lastTime || time - 16.67), 64);
                    var ease = 1 - Math.exp(-delta / 125);
                    var fade = 1 - Math.exp(-delta / 250);
                    lastTime = time;
                    cur.x += (target.x - cur.x) * ease;
                    cur.y += (target.y - cur.y) * ease;
                    cur.h += (target.h - cur.h) * fade;
                    if (Math.abs(target.x - cur.x) < 0.3) cur.x = target.x;
                    if (Math.abs(target.y - cur.y) < 0.3) cur.y = target.y;
                    if (Math.abs(target.h - cur.h) < 0.002) cur.h = target.h;
                    draw();
                    if (cur.x !== target.x || cur.y !== target.y || cur.h !== target.h) run();
                    if (!raf) lastTime = 0;
                }
                function run() {
                    if (!raf && available() && (dirty || target.h || cur.h)) raf = requestAnimationFrame(tick);
                }
                function reset() {
                    cancelAnimationFrame(raf);
                    raf = lastTime = target.h = cur.h = 0;
                    first = true;
                    bg.classList.remove('is_glow');
                    if (available()) { if (dirty) run(); else draw(); }
                }
                ft.addEventListener('pointermove', function (e) {
                    if (e.pointerType === 'touch' || !available()) return;
                    var rect = bg.getBoundingClientRect();
                    target.x = e.clientX - rect.left;
                    target.y = e.clientY - rect.top;
                    target.h = 1;
                    if (first) { cur.x = target.x; cur.y = target.y; first = false; }
                    run();
                });
                ft.addEventListener('pointerleave', function () {
                    target.h = 0;
                    first = true;
                    run();
                });
                ft.addEventListener('pointercancel', reset);
                canvas.addEventListener('webglcontextlost', function () { lost = true; reset(); });
                pointer.addEventListener('change', reset);
                reduced.addEventListener('change', reset);
                document.addEventListener('visibilitychange', reset);
                window.addEventListener('scroll', reset, { passive: true });
                function invalidate() { dirty = true; reset(); }
                big.addEventListener('load', invalidate);
                if (window.ResizeObserver) new ResizeObserver(invalidate).observe(bg);
                window.addEventListener('resize', invalidate);
                if (window.IntersectionObserver) {
                    new IntersectionObserver(function (entries) {
                        visible = entries[0].isIntersecting;
                        reset();
                    }).observe(ft);
                }
                run();
            })();

;
(function () {
        const quickBaby = document.querySelector('.quick_inquiry .baby img');
        if (quickBaby) {
            setInterval(function () {
                quickBaby.style.animation = 'quickSwing 0.7s ease-in-out';
                setTimeout(function () {
                    quickBaby.style.animation = 'none';
                }, 700);
            }, 3000);
        }
        const pageTopBtn = $('.page_top_btn');
        const updatePageTopBtn = function () {
            pageTopBtn.toggleClass('active', window.innerWidth > 600 && $(window).scrollTop() > 0);
        };
        const updateFooterTopOffset = function () {
            document.documentElement.style.setProperty('--footer-height', $('#footer').outerHeight() + 'px');
        };
        const refreshFooterTrigger = function () {
            updateFooterTopOffset();
            updatePageTopBtn();
            if (window.ScrollTrigger) {
                ScrollTrigger.refresh();
            }
        };
        const initFooterTrigger = function () {
            updateFooterTopOffset();
            let footerOn = gsap.timeline({
                scrollTrigger: {
                    trigger: "#footer",
                    start: "top bottom",
                    end: "bottom bottom",
                    markers: false,
                    scrub: true,
                    onRefresh: function (self) {
                        updateFooterTopOffset();
                    },
                    onEnter: function () {
                        $('#footer').addClass('absolute');
                    },
                    onLeaveBack: function () {
                        $('#footer').removeClass('absolute');
                    }
                }
            });
            updatePageTopBtn();
            if (window.ScrollTrigger) ScrollTrigger.config({ autoRefreshEvents: 'visibilitychange,DOMContentLoaded,load' });
            const finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
            let layoutW = window.innerWidth, layoutH = window.innerHeight, resizeTimer = 0;
            $(window).on('resize', function () {
                const widthChanged = window.innerWidth !== layoutW;
                if (!widthChanged && !(finePointer && window.innerHeight !== layoutH)) { updateFooterTopOffset(); return; }
                layoutW = window.innerWidth; layoutH = window.innerHeight;
                clearTimeout(resizeTimer);
                resizeTimer = setTimeout(refreshFooterTrigger, 200);
            });
            $('#footer img').on('load', refreshFooterTrigger);
            requestAnimationFrame(refreshFooterTrigger);
            if (document.fonts && document.fonts.ready) {
                document.fonts.ready.then(refreshFooterTrigger);
            }
        };
        if (document.readyState === 'complete') {
            initFooterTrigger();
        } else {
            window.addEventListener('load', initFooterTrigger, { once: true });
        }
        $('.quick_inquiry').on('mouseenter', function () {
            $(this).parents('.quick_wrap').addClass('active');
        });
        $('.quick_wrap').on('mouseleave', function () {
            $(this).removeClass('active');
        });
        $('#footer .top_btn, .quick_wrap .quick_top, .page_top_btn').on('click', function () {
            $('html, body').animate({ scrollTop: 0 }, 400);
            return false;
        });
        $(window).on('scroll', function () {
            updatePageTopBtn();
            const scrollPosition = $(window).scrollTop() + $(window).height();
            const documentHeight = $(document).height();
            if (scrollPosition >= documentHeight - 500) {
                $('.quick_wrap').addClass('remove');
            } else {
                $('.quick_wrap').removeClass('remove');
            }
        });
    })();

;
(function () {
  'use strict';
  let dialog;
  function notice(message) {
    if (!dialog) {
      dialog = document.createElement('dialog');
      dialog.className = 'local-notice';
      dialog.innerHTML = '<p></p><button type="button">닫기</button>';
      document.body.appendChild(dialog);
      dialog.querySelector('button').addEventListener('click', () => dialog.close());
      dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
    }
    dialog.querySelector('p').textContent = message;
    if (!dialog.open) dialog.showModal();
  }
  document.addEventListener('submit', function (e) {
    if (document.getElementById('bl-imweb') && !e.target.closest('#bl-imweb')) return;
    e.preventDefault(); e.stopImmediatePropagation();
    notice('예시 화면입니다. 이 기능은 아직 연결되지 않았습니다.');
  }, true);
  document.addEventListener('click', function (e) {
    const a = e.target.closest('a[data-local-unavailable]');
    if (!a) return;
    e.preventDefault(); e.stopImmediatePropagation();
    notice('예시 화면입니다. 이 기능은 아직 연결되지 않았습니다.');
  }, true);
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    const menu = document.querySelector('.header .btn.ham.menu_toggle');
    if (menu && menu.getAttribute('aria-expanded') === 'true' && !(dialog && dialog.open)) menu.click();
  });
})();

;
window.LECTURE_PAY_URL = '#';
window.LECTURE_PAY_MAP = {
  1: 'https://aitech-shop.sixshop.site/auth/login?referer=%2Fproducts%2FS8URE5SX24JV',
  2: 'https://aitech-shop.sixshop.site/auth/login?referer=%2Fproducts%2FAM7737CK93WW',
  3: 'https://aitech-shop.sixshop.site/auth/login?referer=%2Fproducts%2FXVVA8FQQEJW5',
  4: 'https://aitech-shop.sixshop.site/auth/login?referer=%2Fproducts%2FFBHBWQ5642HH',
  5: 'https://aitech-shop.sixshop.site/auth/login?referer=%2Fproducts%2FE2DUNQ7RWTXU',
  6: 'https://aitech-shop.sixshop.site/auth/login?referer=%2Fproducts%2F7RYEYHYSWJAM',
  7: 'https://aitech-shop.sixshop.site/auth/login?referer=%2Fproducts%2F9J23MEFRFY3H',
  8: 'https://aitech-shop.sixshop.site/auth/login?referer=%2Fproducts%2F7GZ4SMKXB4QJ',
  9: 'https://aitech-shop.sixshop.site/auth/login?referer=%2Fproducts%2FQ52HKWN4KZLC',
};
window.LECTURES = [
  { id: 1, photo: (window.BL_BASE||'')+'assets/img/site/teacher-1.webp', img: 'workshop-1.webp', cat: '콘텐츠', mode: '온라인', weeks: 4, title: 'AI 쇼츠 수익화 실전 강의', sub: '대본부터 편집까지 AI로 한 번에, 4주 만에 첫 광고 수익까지',
    hook: '카메라 앞에 서지 않아도, 쇼츠 채널은 돈이 됩니다', lead: '주제 선정, 대본, 음성, 편집, 업로드까지 AI로 자동화해 하루 1시간으로 운영하는 쇼츠 채널 노하우를 알려드립니다.',
    date: '2027.01.03', time: '일요일 오후 2시 – 4시 (총 4주)', seats: '선착순 20명', place: '온라인(실시간 온라인)', price: 189000, orig: 270000, tag: '2자리 남음',
    pains: ['쇼츠를 올려도 조회수가 안 나와요', '대본 쓰고 편집하는 데 하루가 다 가요', '어떤 주제로 시작해야 수익이 나는지 모르겠어요'],
    steps: [['1주차 · 채널 설계', '수익이 나는 주제와 채널 컨셉 잡기'], ['2주차 · 대본·음성 자동화', 'AI로 대본을 쓰고 목소리까지 만들기'], ['3주차 · 영상 제작', '촬영 없이 영상 소스 만들고 편집하기'], ['4주차 · 수익화 운영', '업로드 루틴, 조회수 분석, 광고 수익 연결']],
    gains: ['하루 1시간으로 쇼츠 1편을 완성하는 제작 루틴', '채널 운영에 바로 쓰는 프롬프트·템플릿 20종', '광고 수익 조건을 채우는 4주 업로드 플랜'],
    t: { n: '김하나', r: '쇼츠·블로그 수익화 크리에이터', line: '구독자 0명에서 시작해 6개월 만에 채널 수익화를 달성한 현직 크리에이터', career: ['현 숏폼 콘텐츠 스튜디오 운영', '전 MCN 콘텐츠 기획자'], exp: ['쇼츠 채널 3개 운영, 누적 조회수 1,200만', 'AI 자동화 제작 워크플로 구축', '기업 교육 · 크리에이터 강연 40회'] },
    faq: [['영상 편집을 한 번도 안 해봤는데 괜찮을까요?', '네. 편집 툴 설치부터 단계별로 안내하고, AI 자동 편집 위주로 진행해서 처음이어도 따라올 수 있습니다.'], ['강의를 들으면 수익이 보장되나요?', '수익은 보장되지 않습니다. 다만 수익 조건을 채우는 4주 플랜과 제작 루틴을 함께 만들어 드립니다.']] },
  { id: 2, photo: (window.BL_BASE||'')+'assets/img/site/teacher-2.webp', img: 'workshop-2.webp', cat: '자동화', mode: '온라인', weeks: 6, title: '노코드 업무 자동화 마스터 강의', sub: '코딩 없이 반복 업무를 맡기고 부업·외주 수익으로 연결하는 6주 과정',
    hook: '반복 업무는 AI에게 맡기고, 나는 돈 되는 일에 집중하세요', lead: '엑셀 정리, 메일 분류, 보고서 작성 같은 반복 업무를 노코드 도구로 자동화하고, 그 기술을 외주 상품으로 만드는 방법까지 다룹니다.',
    date: '2027.01.04', time: '월요일 오후 7시 30분 – 9시 30분 (총 6주)', seats: '인원 제한 없음', place: '온라인(실시간 온라인)', price: 249000, orig: 330000, tag: '',
    pains: ['매주 같은 보고서를 손으로 만들고 있어요', '자동화에 관심은 있지만 코딩을 몰라요', '자동화 기술로 부업을 할 수 있는지 궁금해요'],
    steps: [['1~2주차 · 자동화 기초', '업무 흐름을 쪼개고 자동화할 대상 고르기'], ['3~4주차 · 도구 실습', '노코드 도구로 메일·시트·알림 자동화 만들기'], ['5주차 · AI 연결', 'AI로 문서 요약·분류·작성 자동화하기'], ['6주차 · 수익화', '자동화 서비스를 외주 상품으로 포장하고 제안하기']],
    gains: ['내 업무 3가지를 직접 자동화한 결과물', '외주 제안에 쓰는 포트폴리오와 견적 양식', '매주 3시간 이상 줄어드는 업무 시간'],
    t: { n: '이도윤', r: '노코드 자동화 전문가', line: '300개 넘는 업무 자동화를 설계한 현직 자동화 컨설턴트', career: ['현 업무 자동화 컨설팅 대표', '전 스타트업 운영팀 리드'], exp: ['중소기업 자동화 구축 120건', '자동화 외주 월 평균 400만 원 수주', '직장인 대상 자동화 강의 누적 2,000명'] },
    faq: [['개발 지식이 전혀 없어도 되나요?', '코딩은 사용하지 않습니다. 엑셀·구글 시트를 쓸 수 있으면 충분합니다.'], ['실습 도구는 유료인가요?', '무료 플랜으로 실습하며, 심화 과정에서 쓰는 유료 도구는 수강 전에 안내해 드립니다.']] },
  { id: 3, photo: (window.BL_BASE||'')+'assets/img/site/teacher-3.webp', img: 'workshop-3.webp', cat: '수익화', mode: '오프라인', weeks: 5, title: '전자책·템플릿 제작 판매 강의', sub: '주제 선정부터 제작, 스토어 등록, 첫 판매까지 5주 완성',
    hook: '내가 가진 경험을 파일 하나로 팔 수 있습니다', lead: '전자책과 노션·엑셀 템플릿을 AI로 빠르게 만들고, 스토어에 등록해 첫 판매를 만드는 전 과정을 오프라인에서 함께 실습합니다.',
    date: '2027.01.04', time: '월요일 오후 2시 – 5시 (총 5주)', seats: '선착순 15명', place: '서울 강남구 테헤란로 152, 7층 강의장', price: 289000, orig: 380000, tag: 'NEW',
    pains: ['팔 만한 주제가 있는지 모르겠어요', '글은 쓰는데 책으로 만드는 방법을 몰라요', '만들어도 어디서 어떻게 파는지 막막해요'],
    steps: [['1주차 · 주제 발굴', '내 경험을 팔리는 주제로 바꾸는 방법'], ['2주차 · 콘텐츠 제작', 'AI로 목차·초안을 만들고 다듬기'], ['3주차 · 디자인·포맷', '전자책·템플릿 디자인과 파일 완성'], ['4~5주차 · 판매', '스토어 등록, 상세페이지, 첫 판매 만들기']],
    gains: ['판매 가능한 전자책 또는 템플릿 1종', '스토어 등록 완료와 상세페이지', '재구매로 이어지는 후속 상품 기획안'],
    t: { n: '박서연', r: '디지털 상품 셀러', line: '전자책과 템플릿으로 월 500만 원 매출을 만든 디지털 상품 셀러', career: ['현 디지털 상품 스토어 운영', '전 출판 편집자'], exp: ['전자책 8종 출간, 누적 판매 4,000건', '노션 템플릿 베스트셀러 3종', '온·오프라인 강연 60회'] },
    faq: [['글쓰기 경험이 없어도 괜찮나요?', '네. AI로 초안을 만들고 내 경험을 더하는 방식이라 글쓰기 경험이 없어도 따라올 수 있습니다.'], ['노트북을 가져가야 하나요?', '네, 실습이 있어 노트북을 꼭 가져와 주세요. 전원 멀티탭은 강의장에 준비되어 있습니다.']] },
  { id: 4, photo: (window.BL_BASE||'')+'assets/img/site/teacher-4.webp', img: 'workshop-4.webp', cat: '수익화', mode: '온라인', weeks: 4, title: '블로그 애드센스 수익화 강의', sub: '키워드 선정부터 글 자동화, 애드센스 승인까지 4주 완성',
    hook: '글이 쌓이면 수익이 되는 블로그, 처음부터 제대로 설계합니다', lead: '검색되는 키워드를 찾고, AI로 글 작성 속도를 높이고, 애드센스 승인과 수익 구조를 만드는 방법을 실습으로 배웁니다.',
    date: '2027.01.05', time: '화요일 오후 7시 30분 – 9시 30분 (총 4주)', seats: '인원 제한 없음', place: '온라인(실시간 온라인)', price: 169000, orig: 240000, tag: '',
    pains: ['블로그를 시작했는데 방문자가 안 늘어요', '글 한 편에 너무 오래 걸려요', '애드센스 승인을 몇 번 떨어졌어요'],
    steps: [['1주차 · 키워드 설계', '검색량과 경쟁도로 돈 되는 키워드 찾기'], ['2주차 · 글 제작', 'AI로 초안을 쓰고 내 글로 다듬는 법'], ['3주차 · 승인 준비', '애드센스 승인 기준 점검과 사이트 구조'], ['4주차 · 수익 운영', '광고 배치, 글 발행 루틴, 성과 분석']],
    gains: ['키워드 100개 리스트와 발행 캘린더', '글 한 편을 1시간 안에 쓰는 제작 루틴', '애드센스 신청 전 점검표'],
    t: { n: '최민준', r: 'SEO·블로그 마케터', line: '운영 블로그 월 방문자 30만 명을 만든 SEO 마케터', career: ['현 콘텐츠 마케팅 에이전시 이사', '전 포털 검색 광고 담당'], exp: ['블로그 12개 운영, 애드센스 승인 전부 통과', '검색 상위 노출 키워드 3,000개', 'SEO 강의 누적 5,000명'] },
    faq: [['이미 운영 중인 블로그도 되나요?', '가능합니다. 운영 중인 블로그는 진단을 거쳐 개선 방향을 함께 잡습니다.'], ['승인이 안 되면 어떻게 하나요?', '승인은 구글 심사라 보장할 수 없지만, 탈락 사유를 점검하고 재신청까지 도와드립니다.']] },
  { id: 5, photo: (window.BL_BASE||'')+'assets/img/site/teacher-5.webp', img: 'workshop-5.webp', cat: '자동화', mode: '온라인', weeks: 3, title: 'AI 프롬프트 설계 실전 강의', sub: '같은 AI도 결과가 달라지는 프롬프트 설계법을 3주 만에',
    hook: '질문을 바꾸면 결과가 달라집니다', lead: '업무와 수익화에 바로 쓰는 프롬프트를 직접 설계하고, 반복해서 쓸 수 있는 나만의 프롬프트 라이브러리로 정리합니다.',
    date: '2027.01.06', time: '수요일 오후 7시 30분 – 9시 (총 3주)', seats: '선착순 30명', place: '온라인(실시간 온라인)', price: 129000, orig: 190000, tag: '3자리 남음',
    pains: ['같은 AI를 써도 남들만큼 결과가 안 나와요', '프롬프트를 매번 새로 쓰느라 시간이 걸려요', '어떤 구조로 질문해야 하는지 모르겠어요'],
    steps: [['1주차 · 구조 이해', '역할·맥락·형식으로 질문 구조 세우기'], ['2주차 · 실전 설계', '글쓰기·분석·기획용 프롬프트 만들기'], ['3주차 · 라이브러리', '반복 사용하는 프롬프트를 템플릿으로 정리']],
    gains: ['직무별 프롬프트 템플릿 30종', '결과를 점검하고 고치는 나만의 기준', '팀에 공유할 수 있는 프롬프트 라이브러리'],
    t: { n: '정유진', r: '프롬프트 엔지니어', line: '기업 AI 도입 프로젝트에서 프롬프트를 설계해 온 엔지니어', career: ['현 AI 솔루션 기업 프롬프트 엔지니어', '전 데이터 분석가'], exp: ['기업 AI 챗봇 프롬프트 설계 30건', '업무 자동화 프롬프트 라이브러리 구축', '프롬프트 강의 누적 3,500명'] },
    faq: [['어떤 AI 도구로 진행하나요?', '대표적인 대화형 AI 여러 개를 비교하며 진행하고, 어떤 도구에도 쓸 수 있는 구조를 배웁니다.'], ['영어를 잘 못해도 되나요?', '한국어 프롬프트 기준으로 진행해서 영어 실력은 필요 없습니다.']] },
  { id: 6, photo: (window.BL_BASE||'')+'assets/img/site/teacher-6.webp', img: 'workshop-6.webp', cat: '콘텐츠', mode: '오프라인', weeks: 4, title: '인스타 카드뉴스 외주 수익화 강의', sub: 'AI로 카드뉴스 템플릿을 만들고 외주 의뢰까지 받는 4주 과정',
    hook: '템플릿 하나로 시작하는 카드뉴스 외주', lead: '디자인 경험이 없어도 AI와 템플릿으로 카드뉴스를 빠르게 만들고, 포트폴리오를 쌓아 외주를 받는 방법을 알려드립니다.',
    date: '2027.01.07', time: '목요일 오후 7시 – 9시 (총 4주)', seats: '선착순 15명', place: '서울 강남구 테헤란로 152, 7층 강의장', price: 219000, orig: 300000, tag: '',
    pains: ['디자인을 못해서 외주는 엄두가 안 나요', '카드뉴스 한 장 만드는 데 오래 걸려요', '포트폴리오가 없어서 의뢰를 받기 어려워요'],
    steps: [['1주차 · 기획', '주제별 카드뉴스 구성과 문구 만들기'], ['2주차 · 디자인', '템플릿 제작과 AI 이미지 활용'], ['3주차 · 포트폴리오', '샘플 5종으로 포트폴리오 완성'], ['4주차 · 외주 영업', '의뢰 받는 채널, 견적, 계약 흐름']],
    gains: ['재사용 가능한 카드뉴스 템플릿 10종', '외주 제안용 포트폴리오', '견적서·계약서 양식'],
    t: { n: '한지우', r: '콘텐츠 디자이너', line: '카드뉴스 외주로 프리랜서 3년 차에 월 600만 원을 만든 디자이너', career: ['현 프리랜서 콘텐츠 디자이너', '전 브랜드 마케팅팀 디자이너'], exp: ['카드뉴스 외주 200건 이상', '브랜드 SNS 운영 15곳', '디자인 클래스 강사 활동'] },
    faq: [['디자인 툴을 못 다뤄도 되나요?', '네. 쉬운 온라인 툴과 AI 위주로 진행하며 필요한 기능은 수업에서 같이 익힙니다.'], ['외주 일감을 연결해 주나요?', '일감을 직접 연결하지는 않지만 의뢰를 받는 채널과 제안 방법을 구체적으로 알려드립니다.']] },
  { id: 7, photo: (window.BL_BASE||'')+'assets/img/site/teacher-7.webp', img: 'workshop-7.webp', cat: '자동화', mode: '오프라인', weeks: 2, title: 'AI 팀 업무 자동화 강의 (기업·단체)', sub: '보고서·자료 정리를 팀 단위로 자동화하는 기업·단체 맞춤 강의',
    hook: '팀 전체가 같은 방식으로 일하면 도입이 빨라집니다', lead: '팀의 실제 업무를 가져와 AI와 자동화로 바꾸는 맞춤형 워크숍입니다. 인원과 목적에 맞춰 커리큘럼을 구성합니다.',
    date: '2027.01.08', time: '금요일 오전 10시 – 오후 5시 (총 2일)', seats: '팀 단위 10~30명', place: '기업·단체 지정 장소 또는 강의장', price: 590000, orig: 790000, tag: '',
    pains: ['팀원마다 AI 쓰는 수준이 달라요', '보고서와 자료 정리에 시간이 너무 많이 들어요', '도입은 했는데 업무에 안 쓰이고 있어요'],
    steps: [['사전 진단', '팀 업무를 파악해 자동화 대상 선정'], ['1일차 · 기본기', '공통 프롬프트와 AI 활용 기준 세우기'], ['2일차 · 실무 적용', '팀 업무를 직접 자동화하는 실습'], ['사후 지원', '2주간 질문 답변과 적용 점검']],
    gains: ['팀 업무에 맞춘 자동화 템플릿', '팀 공통 AI 활용 가이드', '교육 후 2주 사후 지원'],
    t: { n: '오세훈', r: '기업교육 강사', line: '대기업·공공기관 AI 활용 교육을 진행해 온 기업교육 강사', career: ['현 기업교육 전문 강사', '전 IT 기업 교육 담당'], exp: ['기업·기관 교육 150회', '직무별 AI 활용 교재 집필', '교육 만족도 평균 4.8점'] },
    faq: [['교육 내용을 우리 팀에 맞춰 바꿀 수 있나요?', '가능합니다. 사전 진단 후 팀의 실제 업무에 맞춰 커리큘럼을 구성합니다.'], ['견적은 어떻게 받나요?', '인원, 일정, 장소에 따라 달라집니다. 문의하기로 연락 주시면 맞춤 견적을 보내드립니다.']] },
  { id: 8, photo: (window.BL_BASE||'')+'assets/img/site/teacher-8.webp', img: 'workshop-8.webp', cat: '콘텐츠', mode: '온라인', weeks: 5, title: 'AI 쇼츠 영상 제작 강의', sub: '촬영 없이 AI로 영상을 만들고 채널을 키우는 5주 과정',
    hook: '촬영 장비 없이, 노트북 하나로 영상 채널을 시작하세요', lead: 'AI 영상·이미지·음성 도구를 조합해 촬영 없이 쇼츠 영상을 만들고, 채널을 꾸준히 키우는 제작 시스템을 만듭니다.',
    date: '2027.01.09', time: '토요일 오전 10시 – 낮 12시 (총 5주)', seats: '선착순 25명', place: '온라인(실시간 온라인)', price: 229000, orig: 310000, tag: 'NEW',
    pains: ['카메라 앞에 서는 게 부담스러워요', '영상 편집 툴이 어렵게 느껴져요', '매번 새로운 소재를 찾는 게 힘들어요'],
    steps: [['1주차 · 컨셉', '촬영 없이 가능한 영상 포맷과 채널 컨셉'], ['2주차 · 이미지·영상', 'AI로 장면 만들고 이어 붙이기'], ['3주차 · 음성·자막', 'AI 음성과 자막으로 완성도 높이기'], ['4~5주차 · 운영', '소재 발굴, 일정 관리, 성과 분석']],
    gains: ['촬영 없이 만든 쇼츠 영상 10편', '소재를 쌓아 두는 아이디어 노트 시스템', '채널 성장을 점검하는 분석표'],
    t: { n: '윤아름', r: '영상 크리에이터', line: 'AI 영상만으로 채널 구독자 10만 명을 만든 영상 크리에이터', career: ['현 AI 영상 채널 운영', '전 방송사 영상 편집자'], exp: ['AI 영상 채널 구독자 10만', '브랜드 협업 영상 40건', '영상 제작 강의 누적 2,800명'] },
    faq: [['사양이 낮은 노트북도 되나요?', '대부분 웹에서 돌아가는 도구라 일반 노트북이면 충분합니다.'], ['저작권은 문제가 없나요?', '상업적 사용이 가능한 도구와 소스를 기준으로 진행하며, 저작권 주의사항도 따로 다룹니다.']] },
  { id: 9, photo: (window.BL_BASE||'')+'assets/img/site/teacher-9.webp', img: 'workshop-9.webp', cat: '수익화', mode: '온라인', weeks: 6, title: 'AI 데이터 분석 부업 강의', sub: '데이터를 정리해 리포트 외주로 연결하는 6주 과정',
    hook: '엑셀과 AI만 있으면 데이터 분석도 부업이 됩니다', lead: '엑셀 정리부터 AI 분석, 리포트 작성까지 배우고 소상공인·스타트업의 분석 의뢰를 받는 방법을 알려드립니다.',
    date: '2027.01.11', time: '월요일 오후 8시 – 10시 (총 6주)', seats: '인원 제한 없음', place: '온라인(실시간 온라인)', price: 259000, orig: 340000, tag: '',
    pains: ['데이터는 있는데 어떻게 읽어야 할지 몰라요', '엑셀 함수가 어려워요', '분석 능력을 수익으로 바꾸고 싶어요'],
    steps: [['1~2주차 · 데이터 정리', '엑셀과 AI로 지저분한 데이터 깔끔하게 정리'], ['3~4주차 · 분석', '핵심 지표를 뽑고 인사이트 찾기'], ['5주차 · 리포트', '한 장짜리 분석 리포트 만들기'], ['6주차 · 외주', '분석 의뢰 받는 채널과 견적 방법']],
    gains: ['실제 데이터로 만든 분석 리포트 3편', '리포트 외주용 포트폴리오', '분석 업무를 줄여 주는 AI 활용 루틴'],
    t: { n: '장태호', r: '데이터 애널리스트', line: '스타트업과 소상공인 분석 리포트를 100건 이상 만든 애널리스트', career: ['현 데이터 분석 프리랜서', '전 이커머스 데이터팀'], exp: ['분석 리포트 외주 100건', '엑셀·AI 분석 강의 누적 3,000명', '이커머스 매출 분석 프로젝트 20건'] },
    faq: [['엑셀을 잘 못해도 되나요?', '기초 함수부터 다루며 어려운 부분은 AI가 도와주는 방식으로 진행합니다.'], ['분석 의뢰는 어디서 받나요?', '재능 거래 플랫폼, 커뮤니티, 직접 제안 방식을 모두 다루며 제안서 양식도 드립니다.']] }
];

;
(function () {
    var app = document.getElementById('lecApp');
    var data = window.LECTURES || [];
    if (!app || !data.length) return;
    document.body.classList.add('ld_page');
    var id = parseInt(new URLSearchParams(location.search).get('id'), 10);
    var c = data.filter(function (x) { return x.id === id; })[0] || data[0];
    var won = function (n) { return n.toLocaleString('ko-KR') + '원'; };
    var pct = Math.round((1 - c.price / c.orig) * 100);
    var li = function (arr, fn) { return arr.map(fn).join(''); };
    document.title = c.title + ' | AI머니클래스';
    var og = document.querySelector('meta[property="og:title"]'); if (og) og.setAttribute('content', document.title);
    var common = [
        ['VOD로도 볼 수 있나요?', '라이브가 끝난 뒤 수강 기간 안에는 다시보기(VOD)로 복습할 수 있습니다. 단, 오프라인 강의는 현장 실습 위주라 VOD가 제공되지 않을 수 있습니다.'],
        ['환불은 가능한가요?', '결제 후 7일 이내이고 수강 진도가 일정 비율 이내라면 환불을 신청할 수 있습니다. 자세한 기준은 문의하기로 안내해 드립니다.']
    ];
    var faq = c.faq.concat(common);
    var notices = [
        '수강 신청은 강의 시작 하루 전 오후 6시까지 가능하며, 정원이 차면 조기 마감될 수 있습니다.',
        c.mode === '온라인' ? '온라인 강의는 시작 한 시간 전 문자와 이메일로 접속 링크를 보내드립니다.' : '오프라인 강의는 시작 30분 전부터 입장 가능하며, 노트북을 꼭 지참해 주세요.',
        '강의 자료와 녹화본은 수강생 본인만 사용할 수 있으며, 무단 녹화·공유는 저작권에 어긋나 법적 대응이 이루어질 수 있습니다.',
        '쿠폰은 중복 사용이 불가하며 선착순 소진 시 사용할 수 없습니다.',
        '강의 일정과 커리큘럼은 운영 상황에 따라 일부 조정될 수 있습니다. (예시 정보)'
    ];
    var others = data.filter(function (x) { return x.id !== c.id; }).slice(0, 3);
    app.innerHTML =
    '<section class="ld_hero" style="background-image:linear-gradient(180deg,rgba(26,26,28,.78),rgba(26,26,28,.92)),url(' + (window.BL_BASE||'') + 'assets/img/site/' + c.img + ')">' +
      '<div class="main_in"><p class="ld_crumb"><a href="./lectures.html">강의</a><i></i><span>' + c.cat + '</span><i></i><span>' + c.mode + '</span></p>' +
      '<h1 class="ld_title">' + c.title + '</h1><p class="ld_sub">' + c.sub + '</p></div></section>' +
    '<nav class="ld_tabs" aria-label="강의 상세 목차"><div class="main_in"><div class="ld_tabs_in">' +
      '<a href="#ldInfo" class="on">프로그램 정보</a><a href="#ldTeacher">강의자 소개</a><a href="#ldSchedule">일정 정보</a><a href="#ldFaq">자주 묻는 질문</a><a href="#ldNotice">유의사항</a>' +
    '</div></div></nav>' +
    '<div class="main_in"><div class="ld_body">' +
      '<div class="ld_main">' +
        '<section class="ld_sec" id="ldInfo"><h2 class="ld_h2">프로그램 정보</h2>' +
          '<div class="ld_intro"><p class="ld_label">PROGRAM</p><p class="ld_hook">' + c.hook + '</p><p class="ld_lead">' + c.lead + '</p></div>' +
          '<h3 class="ld_h3">이런 고민이 있다면 추천해요</h3>' +
          '<ul class="ld_pains">' + li(c.pains, function (p) { return '<li><i aria-hidden="true">?</i><span>' + p + '</span></li>'; }) + '</ul>' +
          '<h3 class="ld_h3">이렇게 진행돼요</h3>' +
          '<ol class="ld_steps">' + li(c.steps, function (s, i) { return '<li><b>' + (i + 1) + '</b><div><p class="ld_st">' + s[0] + '</p><p class="ld_sd">' + s[1] + '</p></div></li>'; }) + '</ol>' +
          '<h3 class="ld_h3">수강 후 이렇게 달라져요</h3>' +
          '<ul class="ld_gains">' + li(c.gains, function (g) { return '<li>' + g + '</li>'; }) + '</ul>' +
        '</section>' +
        '<section class="ld_sec" id="ldTeacher"><h2 class="ld_h2">강의자 소개</h2><div class="ld_teacher">' +
          '<div class="ld_thead"><div class="ld_avatar"><img src="' + c.photo + '" alt="' + c.t.n + ' 강사 프로필 사진" width="320" height="320"></div>' +
          '<div class="ld_ttxt"><p class="ld_tname">' + c.t.n + '</p><p class="ld_trole">' + c.t.r + '</p><p class="ld_tline">' + c.t.line + '</p></div></div>' +
          '<div class="ld_tcols"><div><h4>이력</h4><ul>' + li(c.t.career, function (x) { return '<li>' + x + '</li>'; }) + '</ul></div>' +
          '<div><h4>경험</h4><ul>' + li(c.t.exp, function (x) { return '<li>' + x + '</li>'; }) + '</ul></div></div>' +
        '</div></section>' +
        '<section class="ld_sec" id="ldSchedule"><h2 class="ld_h2">일정 정보</h2><dl class="ld_dl">' +
          '<div><dt>일정</dt><dd>' + c.date + ' 시작 · 총 ' + c.weeks + (c.weeks <= 2 && c.mode === '오프라인' && c.id === 7 ? '일' : '주') + '</dd></div>' +
          '<div><dt>시간</dt><dd>' + c.time + '</dd></div>' +
          '<div><dt>인원</dt><dd>' + c.seats + '</dd></div>' +
          '<div><dt>장소</dt><dd>' + c.place + '</dd></div>' +
          '<div><dt>방식</dt><dd>' + c.mode + ' 강의</dd></div></dl></section>' +
        '<section class="ld_sec" id="ldFaq"><h2 class="ld_h2">자주 묻는 질문</h2><ul class="ld_faq">' +
          li(faq, function (f) { return '<li class="ld_fi"><button type="button" class="ld_fq" aria-expanded="false"><span>' + f[0] + '</span><i aria-hidden="true"></i></button><div class="ld_fa" hidden><p>' + f[1] + '</p></div></li>'; }) +
        '</ul></section>' +
        '<section class="ld_sec" id="ldNotice"><h2 class="ld_h2">유의사항</h2><ul class="ld_notes">' + li(notices, function (n) { return '<li>' + n + '</li>'; }) + '</ul></section>' +
      '</div>' +
      '<aside class="ld_aside"><div class="ld_side">' +
        '<a href="./index.html" class="ld_coupon"><span>🎟 쿠폰이 있어요. 최대 5만 원 할인</span><em>쿠폰 확인</em></a>' +
        '<div class="ld_buy">' +
          '<p class="ld_price">' + won(c.price) + '</p>' +
          '<p class="ld_orig"><s>' + won(c.orig) + '</s><b>' + pct + '% 할인</b></p>' +
          (c.tag ? '<p class="ld_stag">' + c.tag + '</p>' : '') +
          '<a href="' + (c.pay || (window.LECTURE_PAY_MAP || {})[c.id] || window.LECTURE_PAY_URL || '#') + '" class="ld_apply">수강 결제하기</a>' +
          '<div class="ld_sub2"><button type="button" class="ld_share">공유하기</button><a href="./contact.html">문의하기</a></div>' +
          '<div class="ld_sum"><p class="ld_sumt">' + c.title + '</p><ul>' +
            '<li><i class="cal"></i>' + c.date + ' 시작</li><li><i class="clk"></i>' + c.time + '</li><li><i class="usr"></i>' + c.seats + '</li><li><i class="pin"></i>' + c.place + '</li>' +
          '</ul></div>' +
        '</div></div></aside>' +
    '</div>' +
    '<section class="ld_more"><h2 class="ld_h2">이 강의는 어때요?</h2><ul class="ld_mlist">' +
      li(others, function (o) { return '<li><a href="./lecture.html?id=' + o.id + '"><span class="ld_mthumb"><img src="' + (window.BL_BASE||'') + 'assets/img/site/' + o.img + '" alt="" loading="lazy"></span><span class="ld_mmeta">' + o.cat + ' · ' + o.mode + '</span><strong>' + o.title + '</strong><em>' + won(o.price) + '</em></a></li>'; }) +
    '</ul></section></div>';
    var tabs = [].slice.call(app.querySelectorAll('.ld_tabs a'));
    var secs = tabs.map(function (a) { return document.querySelector(a.getAttribute('href')); });
    function mark() {
        var y = window.scrollY + window.innerHeight * 0.3, cur = 0;
        secs.forEach(function (s, i) { if (s && s.offsetTop <= y) cur = i; });
        tabs.forEach(function (a, i) { a.classList.toggle('on', i === cur); });
    }
    window.addEventListener('scroll', mark, { passive: true }); mark();
    app.querySelectorAll('.ld_fq').forEach(function (q) {
        q.addEventListener('click', function () {
            var open = q.getAttribute('aria-expanded') === 'true';
            app.querySelectorAll('.ld_fq').forEach(function (o) { o.setAttribute('aria-expanded', 'false'); o.parentNode.querySelector('.ld_fa').hidden = true; o.parentNode.classList.remove('open'); });
            if (!open) { q.setAttribute('aria-expanded', 'true'); q.parentNode.querySelector('.ld_fa').hidden = false; q.parentNode.classList.add('open'); }
        });
    });
    var ap = app.querySelector('.ld_apply');
    ap.addEventListener('click', function (e) { if (ap.getAttribute('href') === '#') e.preventDefault(); });
    var sh = app.querySelector('.ld_share');
    sh.addEventListener('click', function () {
        var done = function () { sh.textContent = '주소를 복사했어요'; setTimeout(function () { sh.textContent = '공유하기'; }, 1800); };
        if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(done, done); else done();
    });
})();
