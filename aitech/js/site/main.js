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
initKvStar(document.querySelector('.ai_kv_sect_b'));
    initKvStar(document.querySelector('.ai_kv_sect'), function (sect) { return sect.classList.contains('is_ended'); }, {
        w: 1920, h: 1080, cx: 946.05, cy: 522.85, hx: 398.18, hy: 402.55, gax: -199.26, gay: -267.09, gbx: 51.89, gby: 254.62, e: 19.9, e0: 0.02, e1: 1.73, cc: 1
    });
    function initKvStar(sect, isReady, fit) {
        if (!sect) return;
        var canvas = sect.querySelector('.star_canvas');
        if (!canvas || !window.matchMedia) return;
        var hover = window.matchMedia('(hover: hover) and (pointer: fine)');
        var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
        if (!hover.matches || reduced.matches) return;
        var gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
        if (!gl) return;
        var vs = 'attribute vec2 a_pos; void main(){ gl_Position = vec4(a_pos, 0.0, 1.0); }';
        var fs = [
            'precision highp float;',
            'uniform vec2 u_res; uniform float u_dpr;',
            'uniform vec2 u_center; uniform vec2 u_half;',
            'uniform vec2 u_mouse; uniform float u_hover; uniform float u_rad;',
            'uniform float u_eIdle; uniform float u_eMin; uniform float u_eMax;',
            'uniform vec2 u_ga; uniform vec2 u_gb; uniform float u_cc; uniform vec2 u_eT;',
            'float smin(float a, float b, float k){ float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * k * 0.25; }',
            'float smax(float a, float b, float k){ return -smin(-a, -b, k); }',
            'void main(){',
            '  vec2 p = vec2(gl_FragCoord.x, u_res.y * u_dpr - gl_FragCoord.y) / u_dpr;',
            '  vec2 ab = u_gb - u_ga;',
            '  float t = clamp(dot(p - u_center - u_ga, ab) / dot(ab, ab), 0.0, 1.0);',
            '  float inf = 1.0 - smoothstep(0.0, u_rad, distance(p, u_mouse));',
            '  float e = mix(u_eIdle * mix(u_eT.x, u_eT.y, t), mix(u_eMin, u_eMax, inf), u_hover);',
            '  float k = clamp(e / u_half.x * 1.5, 0.002, 0.8);',
            '  vec2 q = (p - u_center) / u_half;',
            '  float dSq = smax(abs(q.x), abs(q.y), k) - 1.0;',
            '  float dC = smin(smin(length(q - vec2(u_cc, u_cc)), length(q - vec2(-u_cc, u_cc)), k), smin(length(q - vec2(u_cc, -u_cc)), length(q - vec2(-u_cc, -u_cc)), k), k) - sqrt((1.0 - u_cc) * (1.0 - u_cc) + u_cc * u_cc);',
            '  float d = smax(dSq, -dC, k) * u_half.x;',
            '  float grow = e * 0.45 * inf * u_hover;',
            '  float alpha = 1.0 - smoothstep(grow - e, grow + e, d);',
            '  vec3 col = mix(vec3(0.0), vec3(1.0, 0.3686, 0.0627), t);',
            '  gl_FragColor = vec4(col * alpha, alpha);',
            '}'
        ].join('\n');
        function compile(type, src) {
            var s = gl.createShader(type);
            gl.shaderSource(s, src);
            gl.compileShader(s);
            return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
        }
        var vsh = compile(gl.VERTEX_SHADER, vs), fsh = compile(gl.FRAGMENT_SHADER, fs);
        if (!vsh || !fsh) return;
        var prog = gl.createProgram();
        gl.attachShader(prog, vsh);
        gl.attachShader(prog, fsh);
        gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
        gl.useProgram(prog);
        var buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        var loc = gl.getAttribLocation(prog, 'a_pos');
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
        var U = {};
        ['u_res', 'u_dpr', 'u_center', 'u_half', 'u_mouse', 'u_hover', 'u_rad', 'u_eIdle', 'u_eMin', 'u_eMax', 'u_ga', 'u_gb', 'u_cc', 'u_eT'].forEach(function (n) {
            U[n] = gl.getUniformLocation(prog, n);
        });
        var W = 0, H = 0, dpr = 1;
        function rem() { return parseFloat(getComputedStyle(document.documentElement).fontSize) || 10; }
        function resize() {
            var r = sect.getBoundingClientRect();
            W = r.width; H = r.height;
            dpr = Math.min(window.devicePixelRatio || 1, 1.5);
            canvas.width = Math.round(W * dpr);
            canvas.height = Math.round(H * dpr);
            gl.viewport(0, 0, canvas.width, canvas.height);
            var u = rem() / 10;
            gl.uniform2f(U.u_res, W, H);
            gl.uniform1f(U.u_dpr, dpr);
            if (fit) {
                var c = Math.max(W / fit.w, H / fit.h); // 영상과 같은 object-fit: cover 배율
                gl.uniform2f(U.u_center, W / 2 + (fit.cx - fit.w / 2) * c, H / 2 + (fit.cy - fit.h / 2) * c);
                gl.uniform2f(U.u_half, fit.hx * c, fit.hy * c);
                gl.uniform2f(U.u_ga, fit.gax * c, fit.gay * c);
                gl.uniform2f(U.u_gb, fit.gbx * c, fit.gby * c);
                gl.uniform1f(U.u_eIdle, fit.e * c);
                gl.uniform1f(U.u_cc, fit.cc);
                gl.uniform2f(U.u_eT, fit.e0, fit.e1);
            } else {
                gl.uniform2f(U.u_center, W / 2, H / 2);
                gl.uniform2f(U.u_half, 519.13 * u, 542.83 * u);
                gl.uniform2f(U.u_ga, -202.7 * u, -428.0 * u);
                gl.uniform2f(U.u_gb, 178.3 * u, 353.0 * u);
                gl.uniform1f(U.u_eIdle, 60 * u);
                gl.uniform1f(U.u_cc, 1);
                gl.uniform2f(U.u_eT, 1, 1);
            }
            gl.uniform1f(U.u_eMin, Math.max(1.5, 4 * u));
            gl.uniform1f(U.u_eMax, 220 * u);
            gl.uniform1f(U.u_rad, 650 * u);
            request();
        }
        var target = { x: 0, y: 0, h: 0 }, cur = { x: 0, y: 0, h: 0 };
        var rafId = 0, last = 0, visible = true, first = true;
        function draw() {
            gl.uniform2f(U.u_mouse, cur.x, cur.y);
            gl.uniform1f(U.u_hover, cur.h);
            gl.clearColor(0, 0, 0, 0);
            gl.clear(gl.COLOR_BUFFER_BIT);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
        }
        function tick(now) {
            var dt = last ? Math.min((now - last) / 1000, 0.1) : 0.016;
            last = now;
            var km = 1 - Math.exp(-8 * dt), kh = 1 - Math.exp(-4 * dt);
            cur.x += (target.x - cur.x) * km;
            cur.y += (target.y - cur.y) * km;
            cur.h += (target.h - cur.h) * kh;
            draw();
            var moving = Math.abs(target.x - cur.x) > 0.3 || Math.abs(target.y - cur.y) > 0.3 || Math.abs(target.h - cur.h) > 0.002;
            if (moving && visible && !document.hidden && hover.matches && !reduced.matches) { rafId = requestAnimationFrame(tick); } else { rafId = 0; last = 0; }
        }
        function request() { if (!rafId && visible && !document.hidden && hover.matches && !reduced.matches) rafId = requestAnimationFrame(tick); }
        sect.addEventListener('pointermove', function (e) {
            if (e.pointerType === 'touch' || !hover.matches || reduced.matches) return;
            if (isReady && !isReady(sect)) return;
            var r = sect.getBoundingClientRect();
            target.x = e.clientX - r.left;
            target.y = e.clientY - r.top;
            target.h = 1;
            if (first) { cur.x = target.x; cur.y = target.y; first = false; }
            request();
        });
        sect.addEventListener('pointerleave', function () { target.h = 0; first = true; request(); });
        if ('IntersectionObserver' in window) {
            new IntersectionObserver(function (en) { visible = en[0].isIntersecting; request(); }).observe(sect);
        }
        if ('ResizeObserver' in window) { new ResizeObserver(resize).observe(sect); } else { window.addEventListener('resize', resize); }
        resize();
        sect.classList.add('is_gl');
        function syncAvailability() {
            if (rafId) cancelAnimationFrame(rafId);
            rafId = 0; last = 0; target.h = cur.h = 0; first = true;
            sect.classList.toggle('is_gl', hover.matches && !reduced.matches);
            request();
        }
        document.addEventListener('visibilitychange', syncAvailability);
        [hover, reduced].forEach(function (query) {
            if (query.addEventListener) query.addEventListener('change', syncAvailability);
            else query.addListener(syncAvailability);
        });
    }
    (function initKvVideoOnce() {
        var sect = document.querySelector('.ai_kv_sect');
        var box = sect && sect.querySelector('.bg_box');
        var video = box && box.querySelector('.bg_video');
        if (!video) return;
        var mobile = window.matchMedia('(max-width: 1240px)');
        var started = false, visible = false;
        function end() { box.classList.remove('is_playing'); sect.classList.add('is_ended'); }
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { end(); return; }
        video.muted = true;
        video.loop = false;
        video.addEventListener('playing', function () { box.classList.add('is_playing'); });
        video.addEventListener('ended', function () { if (!mobile.matches) end(); });
        video.addEventListener('error', end);
        var source = video.querySelector('source');
        if (source) source.addEventListener('error', end);
        function start() {
            if (started || mobile.matches) return;
            started = true;
            var p = video.play();
            if (p && p.catch) p.catch(end);
        }
        mobile.addEventListener('change', function () {
            if (mobile.matches) {
                if (video.ended) sect.classList.remove('is_ended');
            } else if (video.ended) {
                end();
            } else if (visible) {
                start();
            }
        });
        if ('IntersectionObserver' in window) {
            var io = new IntersectionObserver(function (entries) {
                visible = entries[0].isIntersecting && entries[0].intersectionRatio > 0;
                if (visible) start();
                if (started) io.disconnect();
            }, { threshold: [0, 0.01] });
            io.observe(sect);
        } else { visible = true; start(); }
    })();
    function initKvHoverBlur() {
        var sect = document.querySelector('.ai_kv_sect');
        if (!sect || !window.matchMedia) return;
        var box = sect.querySelector('.bg_box');
        var canvas = box && box.querySelector('.blur_canvas');
        var video = box && box.querySelector('.bg_video');
        var poster = box && box.querySelector('img');
        if (!canvas || !poster) return;
        var hover = window.matchMedia('(hover: hover) and (pointer: fine)');
        var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
        var mobile = window.matchMedia('(max-width: 1240px)'); // 1240 이하는 마우스를 따라다니는 블러를 쓰지 않는다(영상만)
        var gl = null, copyProgram = null, blurProgram = null, mixProgram = null, texture = null;
        var buffers = [], blurWidth = 0, blurHeight = 0;
        var linearBlur = false, blurType = null;
        var target = { x: 0, y: 0, h: 0 }, cur = { x: 0, y: 0, h: 0 };
        var rafId = 0, last = 0, first = true, visible = true, failed = false;
        var source = null, sourceTime = -1;
        function enabled() { return hover.matches && !reduced.matches && !mobile.matches && visible && !document.hidden && !failed && !sect.classList.contains('is_ended'); }
        function compile(type, code) {
            var shader = gl.createShader(type);
            gl.shaderSource(shader, code);
            gl.compileShader(shader);
            if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
            gl.deleteShader(shader);
            return null;
        }
        function createProgram(vertex, code, names) {
            var fragment = compile(gl.FRAGMENT_SHADER, 'precision highp float; varying vec2 v_uv;\n' + code);
            if (!fragment) throw new Error('KV fragment shader');
            var program = gl.createProgram();
            gl.attachShader(program, vertex);
            gl.attachShader(program, fragment);
            gl.bindAttribLocation(program, 0, 'a_pos');
            gl.linkProgram(program);
            gl.deleteShader(fragment);
            if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('KV shader program');
            var uniforms = {};
            names.forEach(function (name) { uniforms[name] = gl.getUniformLocation(program, name); });
            return { id: program, uniforms: uniforms };
        }
        function createTexture() {
            var result = gl.createTexture();
            gl.bindTexture(gl.TEXTURE_2D, result);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            return result;
        }
        function init() {
            if (gl) return true;
            gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: false });
            if (!gl) { failed = true; return false; }
            var halfFloat = gl.getExtension('OES_texture_half_float');
            linearBlur = !!(halfFloat && gl.getExtension('OES_texture_half_float_linear') && gl.getExtension('EXT_color_buffer_half_float'));
            blurType = linearBlur ? halfFloat.HALF_FLOAT_OES : gl.UNSIGNED_BYTE;
            var vertex = compile(gl.VERTEX_SHADER, 'attribute vec2 a_pos; varying vec2 v_uv; void main(){ v_uv = (a_pos + 1.0) * 0.5; gl_Position = vec4(a_pos, 0.0, 1.0); }');
            if (!vertex) { failed = true; return false; }
            copyProgram = createProgram(vertex, [
                'uniform sampler2D u_image; uniform vec2 u_crop; uniform float u_linear;',
                'void main(){',
                '  vec2 uv = (v_uv - 0.5) * u_crop + 0.5;',
                '  vec4 color = texture2D(u_image, uv);',
                '  gl_FragColor = vec4(mix(color.rgb, pow(color.rgb, vec3(2.2)), u_linear), color.a);',
                '}'
            ].join('\n'), ['u_image', 'u_crop', 'u_linear']);
            blurProgram = createProgram(vertex, [
                'uniform sampler2D u_image; uniform vec2 u_direction; uniform float u_weights[33];',
                'void main(){',
                '  vec4 color = texture2D(u_image, v_uv) * u_weights[0];',
                '  for (int i = 1; i <= 32; i++) {',
                '    vec2 offset = u_direction * float(i);',
                '    color += (texture2D(u_image, v_uv + offset) + texture2D(u_image, v_uv - offset)) * u_weights[i];',
                '  }',
                '  gl_FragColor = color;',
                '}'
            ].join('\n'), ['u_image', 'u_direction', 'u_weights[0]']);
            mixProgram = createProgram(vertex, [
                'uniform sampler2D u_video; uniform sampler2D u_blur;',
                'uniform vec2 u_size; uniform vec2 u_crop; uniform vec2 u_mouse;',
                'uniform float u_hover; uniform float u_radius; uniform float u_linear;',
                'void main(){',
                '  vec2 p = vec2(v_uv.x, 1.0 - v_uv.y) * u_size;',
                '  vec4 base = texture2D(u_video, (v_uv - 0.5) * u_crop + 0.5);',
                '  float influence = 1.0 - smoothstep(u_radius * 0.3, u_radius, distance(p, u_mouse));',
                '  vec3 blurred = max(texture2D(u_blur, v_uv).rgb, vec3(0.0));',
                '  blurred = mix(blurred, pow(blurred, vec3(1.0 / 2.2)), u_linear);',
                '  float w = influence * u_hover; vec3 glow = blurred * vec3(1.0, 0.82, 0.55) * 0.7; gl_FragColor = vec4(min(mix(base.rgb, blurred, w) + glow * w, vec3(1.0)), base.a);',
                '}'
            ].join('\n'), ['u_video', 'u_blur', 'u_size', 'u_crop', 'u_mouse', 'u_hover', 'u_radius', 'u_linear']);
            gl.deleteShader(vertex);
            var buffer = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
            gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
            gl.enableVertexAttribArray(0);
            gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
            texture = createTexture();
            gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
            for (var i = 0; i < 2; i++) {
                buffers.push({ texture: createTexture(), framebuffer: gl.createFramebuffer() });
            }
            return true;
        }
        function prepareBlur(rect, crop, unit) {
            gl.activeTexture(gl.TEXTURE0);
            var width = Math.max(1, Math.ceil(canvas.width / 16));
            var height = Math.max(1, Math.ceil(canvas.height / 16));
            if (width !== blurWidth || height !== blurHeight) {
                buffers.forEach(function (buffer) {
                    gl.bindTexture(gl.TEXTURE_2D, buffer.texture);
                    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, blurType, null);
                    gl.bindFramebuffer(gl.FRAMEBUFFER, buffer.framebuffer);
                    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, buffer.texture, 0);
                    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('KV blur framebuffer');
                });
                blurWidth = width;
                blurHeight = height;
            }
            gl.viewport(0, 0, width, height);
            gl.useProgram(copyProgram.id);
            gl.bindTexture(gl.TEXTURE_2D, texture);
            gl.uniform1i(copyProgram.uniforms.u_image, 0);
            gl.uniform2f(copyProgram.uniforms.u_crop, crop.x, crop.y);
            gl.uniform1f(copyProgram.uniforms.u_linear, linearBlur ? 1 : 0);
            gl.bindFramebuffer(gl.FRAMEBUFFER, buffers[0].framebuffer);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
            var sigma = Math.max(0.5, 110 * unit * width / rect.width);
            var weights = new Float32Array(33), total = 0;
            for (var i = 0; i <= 32; i++) {
                weights[i] = Math.exp(-i * i / (2 * sigma * sigma));
                total += weights[i] * (i === 0 ? 1 : 2);
            }
            for (var i = 0; i <= 32; i++) weights[i] /= total;
            gl.useProgram(blurProgram.id);
            gl.uniform1i(blurProgram.uniforms.u_image, 0);
            gl.uniform1fv(blurProgram.uniforms['u_weights[0]'], weights);
            gl.bindTexture(gl.TEXTURE_2D, buffers[0].texture);
            gl.uniform2f(blurProgram.uniforms.u_direction, 1 / width, 0);
            gl.bindFramebuffer(gl.FRAMEBUFFER, buffers[1].framebuffer);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
            gl.bindTexture(gl.TEXTURE_2D, buffers[1].texture);
            gl.uniform2f(blurProgram.uniforms.u_direction, 0, 1 / height);
            gl.bindFramebuffer(gl.FRAMEBUFFER, buffers[0].framebuffer);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
        }
        function render() {
            var frame = poster;
            var width = poster.naturalWidth;
            var height = poster.naturalHeight;
            if (!width || !height) return;
            var rect = sect.getBoundingClientRect();
            var dpr = Math.min(window.devicePixelRatio || 1, 1, 1920 / rect.width);
            var w = Math.round(rect.width * dpr), h = Math.round(rect.height * dpr);
            var resized = canvas.width !== w || canvas.height !== h;
            if (resized) {
                canvas.width = w;
                canvas.height = h;
            }
            var cover = Math.max(rect.width / width, rect.height / height);
            var crop = { x: rect.width / (width * cover), y: rect.height / (height * cover) };
            var unit = (parseFloat(getComputedStyle(document.documentElement).fontSize) || 10) / 10;
            var updated = source !== frame;
            if (updated) {
                gl.activeTexture(gl.TEXTURE0);
                gl.bindTexture(gl.TEXTURE_2D, texture);
                gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, frame);
                source = frame;
                sourceTime = 0;
            }
            if (updated || resized) prepareBlur(rect, crop, unit);
            gl.bindFramebuffer(gl.FRAMEBUFFER, null);
            gl.viewport(0, 0, w, h);
            gl.useProgram(mixProgram.id);
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, texture);
            gl.activeTexture(gl.TEXTURE1);
            gl.bindTexture(gl.TEXTURE_2D, buffers[0].texture);
            gl.uniform1i(mixProgram.uniforms.u_video, 0);
            gl.uniform1i(mixProgram.uniforms.u_blur, 1);
            gl.uniform2f(mixProgram.uniforms.u_size, rect.width, rect.height);
            gl.uniform2f(mixProgram.uniforms.u_crop, crop.x, crop.y);
            gl.uniform2f(mixProgram.uniforms.u_mouse, cur.x, cur.y);
            gl.uniform1f(mixProgram.uniforms.u_hover, cur.h);
            gl.uniform1f(mixProgram.uniforms.u_radius, 850 * unit);
            gl.uniform1f(mixProgram.uniforms.u_linear, linearBlur ? 1 : 0);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
            box.classList.add('is_hover');
        }
        function reset() {
            target.h = cur.h = 0;
            first = true;
            box.classList.remove('is_hover');
            if (rafId) cancelAnimationFrame(rafId);
            rafId = 0;
            last = 0;
        }
        function tick(now) {
            rafId = 0;
            if (!enabled()) { reset(); return; }
            var dt = last ? Math.min((now - last) / 1000, 0.1) : 0.016;
            last = now;
            var k = 1 - Math.exp(-8 * dt);
            cur.x += (target.x - cur.x) * k;
            cur.y += (target.y - cur.y) * k;
            cur.h += (target.h - cur.h) * (1 - Math.exp(-4 * dt));
            if (target.h === 0 && cur.h < 0.002) { reset(); return; }
            try { render(); } catch (error) { failed = true; reset(); return; }
            rafId = requestAnimationFrame(tick);
        }
        function move(event) {
            if (event.pointerType === 'touch' || !enabled()) { reset(); return; }
            try { if (!init()) return; } catch (error) { failed = true; reset(); return; }
            var rect = sect.getBoundingClientRect();
            target.x = event.clientX - rect.left;
            target.y = event.clientY - rect.top;
            target.h = 1;
            if (first) {
                cur.x = target.x;
                cur.y = target.y;
                first = false;
            }
            if (!rafId) rafId = requestAnimationFrame(tick);
        }
        sect.addEventListener('pointerenter', move);
        sect.addEventListener('pointermove', move);
        sect.addEventListener('pointerleave', function () { target.h = 0; first = true; });
        sect.addEventListener('pointercancel', reset);
        canvas.addEventListener('webglcontextlost', function () { failed = true; reset(); });
        window.addEventListener('blur', reset);
        window.addEventListener('resize', reset);
        window.addEventListener('scroll', reset, { passive: true });
        document.addEventListener('visibilitychange', reset);
        [hover, reduced, mobile].forEach(function (query) {
            if (query.addEventListener) query.addEventListener('change', reset);
            else query.addListener(reset);
        });
        if ('IntersectionObserver' in window) {
            new IntersectionObserver(function (entries) {
                visible = entries[0].isIntersecting;
                if (!visible) reset();
            }).observe(sect);
        }
    }
    (function () {
        var sect = document.querySelector(".ai_cms_sect");
        var geoList = document.querySelector(".ai_geo_sect .geo_list");
        if (!sect && !geoList && !document.querySelector(".ai_chat_sect object.ico")) return;
        var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
        var states = [];
        var observer = "IntersectionObserver" in window ? new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                var state = states.find(function (s) { return s.el === entry.target; });
                state.visible = entry.isIntersecting && entry.intersectionRatio >= 0.15;
                sync(state);
            });
        }, { threshold: [0, 0.15] }) : null;
        function sync(state) {
            if (!state.doc) return;
            var active = state.visible && !document.hidden && getComputedStyle(state.el).display !== "none";
            if (state.el.closest(".ai_geo_sect")) {
                active = active && geoList.classList.contains("active");
            } else if (state.el.classList.contains("visual")) {
                active = active && sect.classList.contains("is_in") && state.el.classList.contains("on");
            }
            var mode = reduced.matches || !observer ? "still" : active ? "play" : "pause";
            var animations = state.doc.getAnimations();
            if (state.mode === mode && animations.length === state.animations.length &&
                animations.every(function (animation, i) { return animation === state.animations[i]; })) return;
            state.loopToken = (state.loopToken || 0) + 1;
            state.mode = mode;
            state.animations = animations;
            animations.forEach(function (animation) {
                animation.pause();
                var duration = animation.effect.getComputedTiming().duration;
                animation.currentTime = mode === "still" && typeof duration === "number" ? Math.max(0, duration - 1) : 0;
                if (mode === "play") animation.play();
            });
            if (mode === "play" && state.loop) loop(state, animations, state.loopToken);
        }
        function loop(state, animations, token) {
            Promise.all(animations.map(function (animation) { return animation.finished.catch(function () { }); })).then(function () {
                if (token !== state.loopToken || state.mode !== "play") return;
                animations.forEach(function (animation) { animation.currentTime = 0; animation.play(); });
                loop(state, animations, token);
            });
        }
        function syncAll() { states.forEach(sync); }
        document.querySelectorAll(".ai_cms_sect object.visual, .ai_cms_sect object.step_visual, .ai_geo_sect object.visual, .ai_chat_sect object.ico").forEach(function (el) {
            var state = { el: el, loop: el.matches(".ai_chat_sect object.ico"), loopToken: 0, doc: null, visible: false, mode: "", animations: [] };
            states.push(state);
            function loaded() {
                var doc = el.contentDocument;
                if (!doc || !doc.getAnimations || !doc.documentElement || doc.documentElement.localName !== "svg") return;
                state.doc = doc;
                state.mode = "";
                sync(state);
            }
            el.addEventListener("load", loaded);
            loaded();
            if (observer) observer.observe(el);
        });
        var classes = new MutationObserver(syncAll);
        if (sect) classes.observe(sect, { attributes: true, attributeFilter: ["class"] });
        if (geoList) classes.observe(geoList, { attributes: true, attributeFilter: ["class"] });
        document.querySelectorAll(".ai_cms_sect object.visual").forEach(function (el) {
            classes.observe(el, { attributes: true, attributeFilter: ["class"] });
        });
        document.addEventListener("visibilitychange", syncAll);
        window.addEventListener("resize", syncAll);
        if (reduced.addEventListener) reduced.addEventListener("change", syncAll);
        else reduced.addListener(syncAll);
    })();
    (function () {
        var sect = document.querySelector(".ai_cms_sect");
        if (!sect) return;
        if (!window.gsap || !window.ScrollTrigger) { sect.classList.add("is_in"); return; }
        gsap.registerPlugin(ScrollTrigger);
        ScrollTrigger.matchMedia({
            "(min-width: 601px)": function () {
                var scroller = sect.querySelector(".cms_scroll");
                var items = sect.querySelectorAll(".txt_col .item");
                var visuals = sect.querySelectorAll(".visual");
                var box = sect.querySelector(".visual_box");
                var list = sect.querySelector(".txt_list");
                var inds = sect.querySelectorAll(".indicator"); // [prev, cur, next]
                var N = items.length;
                var DWELL = 800;
                var step = -1, locked = false, st = null;
                var lockTimer = 0, stoppedLenis = null;
                var userScrolled = false;
                function markScrolled() { userScrolled = true; }
                ["wheel", "touchstart", "keydown"].forEach(function (ev) {
                    window.addEventListener(ev, markScrolled, { passive: true, once: true });
                });
                function layout() {
                    if (!N) return;
                    if (window.innerWidth <= 1240) releaseLock();
                    apply(step < 0 ? 0 : step, true);
                }
                var lastShift = null;
                function apply(n, force) {
                    if (n === step && !force) return;
                    step = n;
                    var it = items[n];
                    var colH = list.parentNode.offsetHeight;
                    var shift = it.offsetTop - (colH - it.offsetHeight) / 2;
                    items.forEach(function (el, i) { el.classList.toggle("on", i === n); });
                    visuals.forEach(function (el, i) { el.classList.toggle("on", i === n); });
                    list.style.transform = "translateY(" + (-shift) + "px)";
                    var moved = (force || lastShift === null) ? 0 : shift - lastShift;
                    lastShift = shift;
                    moveIndicators(n, shift, moved);
                }
                var indAnims = [];
                var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
                function moveIndicators(n, shift, moved) {
                    indAnims.forEach(function (a) { a.cancel(); });
                    indAnims = [];
                    [n - 1, n, n + 1].forEach(function (idx, k) {
                        var bar = inds[k];
                        if (!bar) return;
                        var item = items[idx];
                        if (!item) { bar.style.opacity = "0"; return; }
                        var y = item.offsetTop - shift; // 목록 이동 뒤 그 항목의 위치(텍스트 열 기준)
                        bar.style.opacity = "";
                        bar.style.height = item.offsetHeight + "px";
                        bar.style.transform = "translateY(" + y + "px)";
                        if (moved && bar.animate && !reduceMotion) {
                            indAnims.push(bar.animate([
                                { transform: "translateY(" + (y - moved) + "px)" },
                                { transform: "translateY(" + y + "px)" }
                            ], { duration: 800, easing: "cubic-bezier(0.65, 0, 0.25, 1)" }));
                            var fade = null;
                            if (k === 1) fade = [{ opacity: 0 }, { opacity: 1 }];
                            else if ((k === 2 && moved > 0) || (k === 0 && moved < 0)) fade = [{ opacity: 1 }, { opacity: 0 }];
                            if (fade) indAnims.push(bar.animate(fade, { duration: 800, easing: "cubic-bezier(0.65, 0, 0.25, 1)" }));
                        }
                    });
                }
                function stepCenterY(n) { return st.start + (st.end - st.start) * (n + 0.5) / N; }
                function releaseLock() {
                    clearTimeout(lockTimer);
                    if (stoppedLenis) stoppedLenis.start();
                    if (locked) document.documentElement.classList.remove("scroll_none");
                    stoppedLenis = null;
                    if (locked) document.dispatchEvent(new CustomEvent("cms-scroll-lock", { detail: { locked: false } }));
                    locked = false;
                }
                function lockTo(n) {
                    locked = true;
                    document.dispatchEvent(new CustomEvent("cms-scroll-lock", { detail: { locked: true } }));
                    apply(n);
                    var y = stepCenterY(n);
                    var hasLenis = (typeof lenis !== "undefined") && lenis;
                    if (hasLenis) { lenis.scrollTo(y, { immediate: true, force: true }); lenis.stop(); stoppedLenis = lenis; }
                    else { window.scrollTo(0, y); document.documentElement.classList.add("scroll_none"); }
                    lockTimer = setTimeout(function () {
                        releaseLock();
                        if (st) {
                            var y2 = window.scrollY;
                            if (y2 > st.end && step < N - 1) lockTo(step + 1);
                            else if (y2 < st.start && step > 0 && !jumping()) lockTo(step - 1);
                            else if (y2 >= st.start && y2 <= st.end) onScroll(st);
                        }
                    }, DWELL);
                }
                function want(progress) { return Math.min(N - 1, Math.max(0, Math.floor(progress * N))); }
                function onScroll(self) {
                    if (locked) return;
                    if (reduceMotion || window.innerWidth <= 1240 || !userScrolled || !st) { apply(want(self.progress)); return; }
                    var d = want(self.progress);
                    if (d === step) return;
                    if (d < step) {
                        if (jumping()) { apply(d); return; }
                        lockTo(step - 1);
                        return;
                    }
                    lockTo(step + 1);
                }
                var jumpUntil = 0;
                function jumping() { return Date.now() < jumpUntil; }
                function onJumpClick(e) {
                    if (e.target.closest && e.target.closest(".page_top_btn, #footer .top_btn, .quick_wrap .quick_top")) {
                        jumpUntil = Date.now() + 2000;
                        releaseLock();
                    }
                }
                document.addEventListener("click", onJumpClick, true);
                layout();
                window.addEventListener("resize", layout);
                var resizeObserver = "ResizeObserver" in window ? new ResizeObserver(layout) : null;
                if (resizeObserver) resizeObserver.observe(box);
                ScrollTrigger.create({
                    trigger: scroller, start: "top 45%",
                    onEnter: function () { sect.classList.add("is_in"); }
                });
                st = ScrollTrigger.create({
                    trigger: scroller, start: "top top", end: "bottom bottom",
                    onUpdate: onScroll,
                    onLeave: function () {
                        if (reduceMotion || window.innerWidth <= 1240 || !userScrolled || !st) { apply(N - 1); return; }
                        if (!locked && step < N - 1) lockTo(step + 1);
                    },
                    onLeaveBack: function () {
                        if (reduceMotion || window.innerWidth <= 1240 || !userScrolled || !st || jumping()) { if (!locked) apply(0); return; }
                        if (!locked && step > 0) lockTo(step - 1);
                    }
                });
                return function () {
                    releaseLock();
                    indAnims.forEach(function (a) { a.cancel(); });
                    window.removeEventListener("resize", layout);
                    document.removeEventListener("click", onJumpClick, true);
                    ["wheel", "touchstart", "keydown"].forEach(function (ev) { window.removeEventListener(ev, markScrolled); });
                    if (resizeObserver) resizeObserver.disconnect();
                    list.style.removeProperty("transform");
                    inds.forEach(function (bar) {
                        bar.style.removeProperty("height");
                        bar.style.removeProperty("transform");
                        bar.style.removeProperty("opacity");
                    });
                };
            }
        });
    })();
    (function () {
        var wrap = document.querySelector('.cms_geo_wrap');
        if (!wrap || !window.gsap || !window.ScrollTrigger) return;
        var bg = wrap.querySelector('.cms_geo_bg');
        var cms = wrap.querySelector('.cms_wrap');
        var geo = wrap.querySelector('.ai_geo_sect');
        var textColor = getComputedStyle(document.documentElement).getPropertyValue('--black').trim();
        gsap.registerPlugin(ScrollTrigger);
        ScrollTrigger.saveStyles([bg, cms]);
        ScrollTrigger.matchMedia({
            '(prefers-reduced-motion: no-preference)': function () {
                wrap.classList.add('is_transition');
                gsap.set(bg, { opacity: 1 });
                gsap.set(cms, { color: '#fff' });
                var transition = gsap.timeline({ paused: true, defaults: { ease: 'power2.inOut' } })
                    .to(bg, { opacity: 0, duration: 0.8 }, 0)
                    .to(cms, { color: textColor, duration: 0.8 }, 0);
                var initialized = false;
                function playTransition(forward) {
                    transition.timeScale(window.innerHeight > window.innerWidth ? 2 : 1);
                    if (forward) transition.play();
                    else transition.reverse();
                }
                ScrollTrigger.create({
                    trigger: geo,
                    start: function () {
                        return window.innerHeight > window.innerWidth ? 'top 95%' : 'top bottom';
                    },
                    end: function () {
                        return window.innerHeight > window.innerWidth ? 'top 70%' : 'bottom top';
                    },
                    onEnter: function () { playTransition(true); },
                    onLeave: function () { playTransition(true); },
                    onEnterBack: function () { playTransition(true); },
                    onLeaveBack: function () { playTransition(false); },
                    onRefresh: function (self) {
                        if (!initialized) {
                            transition.progress(self.scroll() >= self.start ? 1 : 0).pause();
                            initialized = true;
                            return;
                        }
                        playTransition(self.scroll() >= self.start);
                    }
                });
                return function () {
                    transition.kill();
                    wrap.classList.remove('is_transition');
                };
            }
        });
    })();
    function initApproachCards() {
        var sect = document.querySelector('.ai_approach_sect');
        if (!sect) return;
        var slider = sect.querySelector('.approach_slider');
        var list = slider.querySelector('.card_list');
        var cards = Array.from(list.querySelectorAll('.card'));
        var boxes = cards.map(function (card) { return card.querySelector('.card_box'); });
        var mobile = window.matchMedia('(max-width: 600px)');
        var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
        var swiper = null, timeline = null, revealed = false, resizeFrame = 0;
        var layoutWidth = window.innerWidth;
        var canAnimate = !!window.gsap;
        function slideOffset() {
            return parseFloat(getComputedStyle(slider).getPropertyValue('--inPd')) || 0;
        }
        function finish() {
            if (timeline) { timeline.kill(); timeline = null; }
            slider.classList.remove('is_stacked', 'is_spreading');
            if (canAnimate) gsap.set(boxes, { clearProps: 'transform,transformOrigin' });
            if (swiper) swiper.allowTouchMove = true;
            if (!slider.classList.contains('is_ready')) {
                slider.classList.add('is_ready');
                slider.dispatchEvent(new Event('approachready', { bubbles: true }));
            }
        }
        function layout() {
            if (timeline) { revealed = true; finish(); }
            if (mobile.matches && window.Swiper) {
                if (!swiper) {
                    list.classList.add('swiper-wrapper');
                    cards.forEach(function (card) { card.classList.add('swiper-slide'); });
                    swiper = new Swiper(slider, {
                        slidesPerView: 'auto',
                        centeredSlides: true,
                        centeredSlidesBounds: true,
                        slidesOffsetBefore: slideOffset,
                        slidesOffsetAfter: slideOffset,
                        initialSlide: 1,
                        spaceBetween: 16,
                        speed: reduced.matches ? 0 : 600,
                        allowTouchMove: revealed || reduced.matches || !canAnimate
                    });
                } else {
                    swiper.params.speed = reduced.matches ? 0 : 600;
                    swiper.update();
                }
            } else if (swiper) {
                swiper.destroy(true, true);
                swiper = null;
                list.classList.remove('swiper-wrapper');
                cards.forEach(function (card) { card.classList.remove('swiper-slide'); });
            }
            if (revealed || reduced.matches || !canAnimate) {
                revealed = true;
                finish();
                return;
            }
            stack();
        }
        function stack() {
            gsap.set(boxes, { x: 0, rotation: 0 });
            var rect = slider.getBoundingClientRect();
            var center = rect.left + rect.width / 2;
            slider.classList.add('is_stacked');
            gsap.set(boxes, {
                x: function (i) {
                    var card = cards[i].getBoundingClientRect();
                    return center - card.left - card.width / 2;
                },
                transformOrigin: '50% 75%'
            });
        }
        function reveal() {
            if (revealed || !canAnimate || reduced.matches) return;
            revealed = true;
            slider.classList.add('is_spreading');
            timeline = gsap.timeline({ onComplete: finish })
                .to(boxes, { rotation: function (i) { return i * 5; }, duration: 0.45, ease: 'power1.out' })
                .to(boxes, { rotation: 0, duration: 0.45, ease: 'power1.out' }, '-=0.15')
                .to(boxes, { x: 0, duration: 0.3, ease: 'power1.out' });
        }
        function restack() {
            if (!revealed || !canAnimate || reduced.matches) return;
            if (timeline) { timeline.kill(); timeline = null; }
            revealed = false;
            slider.classList.remove('is_spreading');
            if (swiper) { swiper.allowTouchMove = false; swiper.slideTo(1, 0); }
            stack();
        }
        function scheduleLayout() {
            if (window.innerWidth === layoutWidth) return;
            layoutWidth = window.innerWidth;
            cancelAnimationFrame(resizeFrame);
            resizeFrame = requestAnimationFrame(function () { resizeFrame = 0; layout(); });
        }
        layout();
        window.addEventListener('resize', scheduleLayout);
        reduced.addEventListener('change', function () {
            if (reduced.matches) { revealed = true; finish(); }
            layout();
        });
        if ('IntersectionObserver' in window) {
            var observer = new IntersectionObserver(function (entries) {
                var entry = entries[0];
                var height = entry.boundingClientRect.height || 1;
                var viewport = entry.rootBounds ? entry.rootBounds.height : window.innerHeight;
                var threshold = Math.min(0.3, Math.min(1, viewport / height) * 0.95);
                if (entry.isIntersecting && entry.intersectionRatio >= threshold) reveal();
                else if (!entry.isIntersecting) restack();
            }, { threshold: [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.5, 0.75, 1] });
            observer.observe(slider);
        } else { reveal(); }
    }
    function initViewportVideos() {
        var videos = document.querySelectorAll('.ai_kv_sect .bg_video, .ai_approach_sect .card_video, .ai_chat_sect .card_video, .ai_visual_sect .card_video');
        if (!videos.length) return;
        var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
        var kvMobile = window.matchMedia('(max-width: 1240px)');
        var states = Array.from(videos).map(function (video) {
            video.muted = true;
            return { box: video.parentNode, target: video.closest('.chat_visual') || video.parentNode.parentNode, video: video, approach: video.closest('.approach_slider'), kv: !!video.closest('.ai_kv_sect'), visible: false, pending: false, failed: false };
        });
        function skip(state) { return state.kv && !kvMobile.matches; }
        function canPlay(state) {
            return state.visible && !document.hidden && !reduced.matches && !state.failed
                && (!state.approach || state.approach.classList.contains('is_ready'));
        }
        function sync(state) {
            if (skip(state)) return;
            if (!canPlay(state)) {
                state.video.pause();
                if (reduced.matches || state.failed) state.box.classList.remove('is_playing');
                return;
            }
            if (state.pending || !state.video.paused) return;
            state.pending = true;
            state.video.play().then(function () {
                state.pending = false;
                sync(state);
            }).catch(function (error) {
                state.pending = false;
                if (error.name !== 'AbortError') state.failed = true;
                state.box.classList.remove('is_playing');
                if (error.name === 'AbortError') sync(state);
            });
        }
        function syncAll() { states.forEach(sync); }
        states.forEach(function (state) {
            state.video.addEventListener('playing', function () {
                if (skip(state)) return;
                if (canPlay(state)) state.box.classList.add('is_playing');
                else state.video.pause();
            });
            function onError() {
                state.failed = true;
                sync(state);
            }
            state.video.addEventListener('error', onError);
            var srcEl = state.video.querySelector('source'); if (srcEl) srcEl.addEventListener('error', onError);
        });
        if ('IntersectionObserver' in window) {
            var observer = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    var state = states.find(function (item) { return item.target === entry.target; });
                    state.visible = entry.isIntersecting && (!state.target.classList.contains('ai_kv_sect') || entry.intersectionRatio > 0);
                    sync(state);
                });
            }, { threshold: [0, 0.01] });
            states.forEach(function (state) { observer.observe(state.target); });
        } else {
            function checkVisibility() {
                states.forEach(function (state) {
                    var rect = state.target.getBoundingClientRect();
                    state.visible = rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < window.innerHeight
                        && rect.right > 0 && rect.left < window.innerWidth;
                });
                syncAll();
            }
            window.addEventListener('scroll', checkVisibility, { passive: true });
            window.addEventListener('resize', checkVisibility);
            checkVisibility();
        }
        syncAll();
        document.addEventListener('approachready', syncAll);
        document.addEventListener('visibilitychange', syncAll);
        reduced.addEventListener('change', syncAll);
        kvMobile.addEventListener('change', syncAll);
    }
    function initRevealObservers() {
        document.querySelectorAll('.ai_visual_sect .work_link').forEach(function (link) {
            link.addEventListener('click', function (event) {
                if (link.getAttribute('href') === '#') event.preventDefault();
            });
        });
        initApproachCards();
        initViewportVideos();
        if (window.ComContObserver) {
            window.ComContObserver('.ai_geo_sect .geo_list', 0.2);
            window.ComContObserver('.ai_visual_sect .work_list', 0.2);
            window.ComContObserver('.ai_visual_sect .visual_banner', 0.3);
        } else {
            document.querySelectorAll('.ai_geo_sect .geo_list, .ai_visual_sect .work_list, .ai_visual_sect .visual_banner').forEach(function (el) { el.classList.add('active'); });
        }
    }
    if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', initRevealObservers); } else { initRevealObservers(); }
    (function () {
        var wrap = document.querySelector('.ai_core_sect');
        if (!wrap) return;
        var tabs = wrap.querySelectorAll('.core_tabs .tab');
        var panels = wrap.querySelectorAll('.core_panels .panel');
        var core = wrap.querySelector('.core_wrap');
        var panelArea = wrap.querySelector('.core_panels');
        var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
        var revealObserver = null;
        if ('IntersectionObserver' in window && !reduced.matches) {
            wrap.classList.add('is_core_motion');
            revealObserver = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    var height = entry.boundingClientRect.height || 1;
                    var viewport = entry.rootBounds ? entry.rootBounds.height : window.innerHeight;
                    var threshold = Math.min(0.2, Math.min(1, viewport / height) * 0.95);
                    if (entry.isIntersecting && entry.intersectionRatio >= threshold) {
                        entry.target.classList.add('is_in');
                        revealObserver.unobserve(entry.target);
                        if (entry.target === panelArea) syncVideos();
                    }
                });
            }, { threshold: [0, 0.05, 0.1, 0.15, 0.2, 0.5, 1] });
            revealObserver.observe(core);
            revealObserver.observe(panelArea);
        }
        var videos = Array.from(panels).map(function (panel) {
            var video = panel.querySelector('video');
            video.muted = true;
            return { panel: panel, video: video, pending: false, failed: false };
        });
        function canPlay(state) {
            if (state.panel.hidden || document.hidden || reduced.matches || state.failed) return false;
            if (wrap.classList.contains('is_core_motion') && !panelArea.classList.contains('is_in')) return false;
            var rect = state.video.getBoundingClientRect();
            return rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < window.innerHeight
                && rect.right > 0 && rect.left < window.innerWidth;
        }
        function syncVideo(state) {
            if (!canPlay(state)) {
                state.video.pause();
                if (reduced.matches || state.failed) state.video.parentNode.classList.remove('is_playing');
                return;
            }
            if (state.pending || !state.video.paused) return;
            state.pending = true;
            state.video.play().then(function () {
                state.pending = false;
                syncVideo(state);
            }).catch(function (error) {
                state.pending = false;
                if (error.name !== 'AbortError') state.failed = true;
                state.video.parentNode.classList.remove('is_playing');
                if (error.name === 'AbortError') syncVideo(state);
            });
        }
        function syncVideos() { videos.forEach(syncVideo); }
        videos.forEach(function (state) {
            state.video.parentNode.addEventListener('animationend', function (event) {
                if (event.target !== state.video.parentNode || event.animationName !== 'aiCoreIn') return;
                state.panel.classList.add('is_ready');
                syncVideo(state);
            });
            state.video.addEventListener('playing', function () {
                if (canPlay(state)) state.video.parentNode.classList.add('is_playing');
                else state.video.pause();
            });
            function onError() {
                state.failed = true;
                syncVideo(state);
            }
            state.video.addEventListener('error', onError);
            var srcEl = state.video.querySelector('source'); if (srcEl) srcEl.addEventListener('error', onError);
        });
        if ('IntersectionObserver' in window) {
            var observer = new IntersectionObserver(syncVideos);
            videos.forEach(function (state) { observer.observe(state.video); });
        } else {
            window.addEventListener('scroll', syncVideos, { passive: true });
            window.addEventListener('resize', syncVideos);
        }
        document.addEventListener('visibilitychange', syncVideos);
        reduced.addEventListener('change', function () {
            if (reduced.matches && revealObserver) {
                revealObserver.disconnect();
                wrap.classList.remove('is_core_motion');
                core.classList.add('is_in');
                panelArea.classList.add('is_in');
            }
            syncVideos();
        });
        syncVideos();
        function select(n, focus) {
            if (panels[n].classList.contains('on')) {
                if (focus) tabs[n].focus();
                return;
            }
            tabs.forEach(function (t, i) {
                var on = i === n;
                t.classList.toggle('on', on);
                t.setAttribute('aria-selected', on ? 'true' : 'false');
                t.tabIndex = on ? 0 : -1;
                if (on && focus) t.focus();
            });
            panels.forEach(function (p, i) {
                var on = i === n;
                p.classList.remove('is_ready');
                p.classList.toggle('on', on);
                p.hidden = !on;
            });
            syncVideos();
            if (window.ScrollTrigger) ScrollTrigger.refresh();
        }
        tabs.forEach(function (t, i) {
            t.addEventListener('click', function () { select(i); });
            t.addEventListener('keydown', function (e) {
                if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                    e.preventDefault();
                    select((i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length, true);
                }
            });
        });
    })();
    (function () {
        var scroller = document.querySelector('.ai_chat_sect .chat_scroll');
        if (!scroller || !window.matchMedia) return;
        var mini = window.matchMedia('(max-width: 600px)');
        var lastWidth = 0;
        function center() {
            if (!mini.matches) { lastWidth = 0; return; }
            if (scroller.clientWidth === lastWidth) return;
            lastWidth = scroller.clientWidth;
            scroller.scrollLeft = Math.max(0, (scroller.scrollWidth - scroller.clientWidth) / 2);
        }
        center();
        window.addEventListener('resize', center);
        window.addEventListener('load', function () { lastWidth = 0; center(); });
    })();
    (function () {
        var wrap = document.querySelector(".ai_transition_sect .card_wrap");
        if (!wrap || !window.matchMedia || !window.Swiper) return;
        var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
        var swiper = null, active = null, raf = 0, last = 0;
        var visible = !window.IntersectionObserver;
        var rem = 10, states = [];
        function measure() {
            rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 10;
            states = Array.from(wrap.querySelectorAll(".card")).map(function (li) {
                var s = { li: li, el: li.querySelector(".card_in"), height: 0, y: 0 };
                s.height = s.el.offsetHeight;
                s.y = s.height + 50 * rem;
                s.el.style.setProperty("--gy", s.y.toFixed(1) + "px");
                return s;
            });
        }
        function release() {
            if (active) active.li.classList.remove("on");
            active = null;
            sync();
        }
        function activate() {
            if (!swiper || swiper.destroyed) return;
            var slide = swiper.slides[swiper.activeIndex];
            states.forEach(function (s) {
                s.li.classList.toggle("on", s.li === slide);
                if (s.li === slide) {
                    active = s;
                    s.y = s.height + 4 * rem;
                    s.el.style.setProperty("--gy", s.y.toFixed(1) + "px");
                }
            });
            sync();
        }
        function sync() {
            var running = swiper && !swiper.destroyed && visible && !document.hidden && !reduced.matches;
            if (swiper && !swiper.destroyed) {
                if (running && !swiper.autoplay.running) swiper.autoplay.start();
                else if (!running && swiper.autoplay.running) swiper.autoplay.stop();
            }
            if (!running) {
                cancelAnimationFrame(raf);
                raf = 0;
                last = 0;
            } else if (!raf) {
                raf = requestAnimationFrame(tick);
            }
        }
        function tick(now) {
            var dt = last ? Math.min(now - last, 100) : 16;
            last = now;
            var k = 1 - Math.exp(-5 * dt / 1000);
            var moving = false;
            states.forEach(function (s) {
                var target = s.height + (s === active ? 4 : 50) * rem;
                if (Math.abs(target - s.y) > 0.3) {
                    s.y += (target - s.y) * k;
                    s.el.style.setProperty("--gy", s.y.toFixed(1) + "px");
                    moving = true;
                }
            });
            raf = moving ? requestAnimationFrame(tick) : 0;
            if (!moving) last = 0;
        }
        function spacing() { return parseFloat(getComputedStyle(wrap).columnGap) || 0; }
        function setup() {
            cancelAnimationFrame(raf);
            raf = 0;
            last = 0;
            if (swiper) { swiper.destroy(true, true); swiper = null; }
            wrap.querySelectorAll(".card").forEach(function (li) {
                li.classList.remove("on");
                li.querySelector(".card_in").style.removeProperty("--gy");
            });
            active = null;
            states = [];
            if (reduced.matches) return;
            swiper = new Swiper(wrap, {
                init: false,
                slidesPerView: "auto",
                slidesPerGroup: 1,
                centeredSlides: true,
                loop: true,
                loopedSlides: wrap.querySelectorAll(".card").length,
                spaceBetween: spacing(),
                speed: 800,
                autoplay: { delay: 1500, disableOnInteraction: false },
                on: {
                    init: function () { measure(); activate(); },
                    beforeResize: function () { this.params.spaceBetween = spacing(); },
                    resize: function () { measure(); activate(); },
                    sliderFirstMove: release,
                    transitionStart: activate,
                    transitionEnd: activate,
                    loopFix: function () {
                        if (this.animating) return;
                        wrap.classList.add("is_jump");
                        activate();
                        void wrap.offsetWidth;
                        wrap.classList.remove("is_jump");
                    }
                }
            });
            swiper.init();
            sync();
        }
        document.addEventListener("visibilitychange", sync);
        reduced.addEventListener("change", setup);
        if (window.IntersectionObserver) {
            new IntersectionObserver(function (entries) {
                visible = entries[0].isIntersecting;
                sync();
            }).observe(wrap);
        }
        setup();
    })();
    (function () {
        var sect = document.querySelector(".ai_art_sect");
        if (!sect || !window.gsap || !window.ScrollTrigger) return;
        gsap.registerPlugin(ScrollTrigger);
        ScrollTrigger.saveStyles(sect.querySelectorAll(".bg, .bg .art_media, .sticky_box, .stage > .main_in, .txt_layer, .art_card"));
        var VIDEO = 0.6; // 타임라인에서 영상(프레임 시퀀스) 구간 길이(나머지 효과 전체 = 1)
        var BLUR_LEAD = 0.3; // 배경 블러를 영상 끝보다 이만큼 먼저 시작(영상 구간의 25%)
        var seq = (function () {
            var canvas = sect.querySelector(".art_canvas");
            if (!canvas || !canvas.getContext) return null;
            var N = parseInt(canvas.getAttribute("data-frames"), 10) || 0;
            var srcTpl = canvas.getAttribute("data-src") || "";
            var ctx = canvas.getContext("2d");
            var imgs = [], cur = 0, drawn = -1, raf = 0, started = false;
            function ok(i) { var im = imgs[i]; return im && im.complete && im.naturalWidth > 0; }
            function nearest(i) {
                for (var d = 0; d < N; d++) {
                    if (i - d >= 0 && ok(i - d)) return i - d;
                    if (i + d < N && ok(i + d)) return i + d;
                }
                return -1;
            }
            function draw() {
                raf = 0;
                var k = nearest(cur);
                if (k < 0 || k === drawn || !canvas.width) return;
                var im = imgs[k], cw = canvas.width, ch = canvas.height;
                var s = Math.max(cw / im.naturalWidth, ch / im.naturalHeight); // object-fit: cover
                var w = im.naturalWidth * s, h = im.naturalHeight * s;
                ctx.drawImage(im, (cw - w) / 2, (ch - h) / 2, w, h);
                drawn = k;
                sect.classList.add("is_seq");
            }
            function queue() { if (!raf) raf = requestAnimationFrame(draw); }
            function resize() {
                var dpr = Math.min(window.devicePixelRatio || 1, 2);
                canvas.width = Math.round(canvas.clientWidth * dpr);
                canvas.height = Math.round(canvas.clientHeight * dpr);
                drawn = -1;
                queue();
            }
            function start() {
                if (started) return;
                started = true;
                for (var i = 0; i < N; i++) {
                    var im = new Image();
                    im.decoding = "async";
                    im.onload = queue;
                    im.src = srcTpl.replace("{n}", String(i + 1).padStart(4, "0"));
                    imgs[i] = im;
                }
                resize();
            }
            if ("IntersectionObserver" in window) {
                var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { start(); io.disconnect(); } }, { rootMargin: "200% 0px" });
                io.observe(sect);
            } else { start(); }
            if ("ResizeObserver" in window) new ResizeObserver(function () { if (started) resize(); }).observe(canvas);
            return {
                set: function (p) {
                    var i = Math.round(Math.min(1, Math.max(0, p)) * (N - 1));
                    if (i !== cur) { cur = i; queue(); }
                }
            };
        })();
        function syncSeq(self) { if (seq) seq.set(self.progress * (VIDEO + 1) / VIDEO); }
        function buildArt(mini) {
            sect.classList.add("is_art_motion");
            function syncCards(self) {
                sect.classList.toggle("is_art_active", self.progress > 0 && self.progress < 1);
            }
            var whiteTl = null, whiteOn = null;
            function syncWhite(self, instant) {
                if (!whiteTl) return;
                var on = self.progress >= (VIDEO + 0.8) / (VIDEO + 1);
                if (on === whiteOn) return;
                whiteOn = on;
                if (instant) whiteTl.progress(on ? 1 : 0).pause();
                else if (on) whiteTl.play(); else whiteTl.reverse();
            }
            var tl = gsap.timeline({
                defaults: { ease: "none" },
                scrollTrigger: {
                    trigger: sect.querySelector(".art_scroll"), start: "top top",
                    end: function () { return "+=" + sect.querySelector(".art_space").offsetHeight; },
                    scrub: 1, invalidateOnRefresh: true,
                    onRefreshInit: function () { sect.classList.remove("is_art_active"); },
                    onRefresh: function (self) { syncCards(self); syncSeq(self); syncWhite(self, whiteOn === null); },
                    onUpdate: function (self) { syncCards(self); syncSeq(self); syncWhite(self); }
                }
            });
            var remPx = function () { return parseFloat(getComputedStyle(document.documentElement).fontSize) || 10; };
            var stickyEl = sect.querySelector(".sticky_box");
            var lvh = function () { return (stickyEl && stickyEl.offsetHeight) || window.innerHeight; };
            tl.set({}, {}, VIDEO);
            tl.fromTo(sect.querySelectorAll(".bg .art_media"), { filter: "blur(0px)" }, { filter: function () { return "blur(" + (4 * remPx()) + "px)"; }, duration: 0.3 }, VIDEO - BLUR_LEAD);
            tl.fromTo(sect.querySelector(".txt_layer"), { opacity: 0, y: 100 }, { opacity: 0.5, y: 0, duration: 0.25, ease: "power2.out" }, VIDEO - 0.15);
            whiteTl = gsap.timeline({ paused: true, defaults: { duration: 0.6, ease: "power2.inOut" } })
                .to(sect.querySelector(".bg"), { opacity: 0 }, 0)
                .to(sect.querySelector(".sticky_box"), { backgroundColor: "#ffffff" }, 0);
            tl.set({}, {}, VIDEO + 1); // 타임라인 길이(진행률 기준)를 VIDEO + 1 로 유지
            var artCards = sect.querySelectorAll(".art_card");
            function cardTravel(card) {
                var sp = parseFloat(card.getAttribute("data-speed")) || 1;
                var distance = lvh() * 1.1 * sp;
                return window.innerWidth <= 768 ? Math.max(distance, card.offsetTop + card.offsetHeight + lvh() * 0.1) : distance;
            }
            function columnTravel(side) {
                var sp = parseFloat(artCards[side].getAttribute("data-speed")) || 1;
                var max = lvh() * 1.1 * sp;
                Array.prototype.forEach.call(artCards, function (c, i) {
                    if (i % 2 === side) max = Math.max(max, c.offsetTop + c.offsetHeight + lvh() * 0.1);
                });
                return max;
            }
            artCards.forEach(function (card, i) {
                function travel() {
                    if (window.innerWidth <= 600) return columnTravel(i % 2);
                    return cardTravel(card);
                }
                gsap.set(card, { y: travel, scale: 0.85 });
                tl.fromTo(card,
                    { y: travel, scale: 0.85 },
                    { y: function () { return -travel(); }, scale: 1, duration: 1, lazy: false }, VIDEO);
            });
            var visualList = sect.querySelector('.ai_visual_sect .work_list');
            var visualThumb = visualList && visualList.querySelector('.thumb');
            var stickyBox = sect.querySelector('.sticky_box');
            if (visualThumb) {
                gsap.to(sect.querySelector('.stage > .main_in'), {
                    y: function () { return -stickyBox.offsetHeight; },
                    ease: 'none',
                    scrollTrigger: {
                        trigger: visualList,
                        start: function () { return 'top+=' + (visualThumb.offsetHeight / 2) + ' center'; },
                        end: function () { return '+=' + stickyBox.offsetHeight; },
                        scrub: true,
                        invalidateOnRefresh: true
                    }
                });
            }
            syncCards(tl.scrollTrigger);
            return function () {
                sect.classList.remove("is_art_motion", "is_art_active");
                if (whiteTl) { whiteTl.progress(0).kill(); whiteTl = null; }
            };
        }
        ScrollTrigger.matchMedia({
            "(prefers-reduced-motion: no-preference) and (min-width: 601px)": function () { return buildArt(false); },
            "(prefers-reduced-motion: no-preference) and (max-width: 600px)": function () { return buildArt(true); }
        });
    })();
    (function () {
        var sect = document.querySelector('.ai_msg_sect');
        if (!sect || !window.gsap || !window.ScrollTrigger) return;
        gsap.registerPlugin(ScrollTrigger);
        ScrollTrigger.saveStyles(sect.querySelectorAll('.txt .line'));
        ScrollTrigger.matchMedia({
            '(prefers-reduced-motion: no-preference)': function () {
                var lines = sect.querySelectorAll('.txt .line');
                var remPx = function () { return parseFloat(getComputedStyle(document.documentElement).fontSize) || 10; };
                gsap.timeline({
                    scrollTrigger: { trigger: sect, start: 'top top', end: function () { return '+=' + window.innerHeight * 0.6; }, scrub: 0.6, invalidateOnRefresh: true }
                }).fromTo(lines,
                    { opacity: 0, y: function () { return remPx() * 8; }, filter: 'blur(10px)' },
                    { opacity: 1, y: 0, filter: 'blur(0px)', ease: 'none', stagger: 0.15 }
                );
            }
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
