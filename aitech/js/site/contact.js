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
(function () {
    var form = document.getElementById('ctForm');
    var out = document.getElementById('ctMsgOut');
    if (!form) return;
    function send() {
        var ok = true;
        form.querySelectorAll('[required]').forEach(function (el) {
            var bad = el.type === 'checkbox' ? !el.checked : !el.value.trim();
            if (el.type === 'email' && el.value && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(el.value)) bad = true;
            el.classList.toggle('err', bad);
            if (bad) ok = false;
        });
        out.className = 'ct_msg ' + (ok ? 'ok' : 'bad');
        out.textContent = ok ? '문의가 접수되었습니다. (예시 화면이라 실제로 전송되지는 않았어요)' : '필수 항목을 확인해 주세요.';
        var typed = form.querySelector('input[name="type"]:checked');
        var tw = form.querySelector('.ct_types'); tw.classList.toggle('err', !typed);
        if (!typed) ok = false;
        out.className = 'ct_msg ' + (ok ? 'ok' : 'bad');
        out.textContent = ok ? '문의가 접수되었습니다. (예시 화면이라 실제로 전송되지는 않았어요)' : '필수 항목을 확인해 주세요.';
        if (ok) form.reset();
    }
    form.querySelector('.ct_submit').addEventListener('click', send);
    form.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') { e.preventDefault(); send(); }
    });
})();
