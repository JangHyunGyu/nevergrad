/**
 * PixiGlitchLayer.js - PixiJS 8 WebGL 공포/글리치 셰이더 + GPU 파티클 오버레이
 * 기존 DOM/CSS 글리치(#glitch-overlay) 아래 레이어(z-index: 53)에서
 * 색수차 슬라이스, VHS 헤드스위치 노이즈, 필름 스크래치/번 플래시, 심장박동 핏빛 비네트,
 * 2옥타브 냉기 서리, 약물 터널 왜곡 및 GPU 공포 파티클(재/불씨/서리결정/글리치 파편)을 합성
 */
(function (global) {
    'use strict';

    const LEVEL_TARGETS = {
        NONE: { noise: 0, scanline: 0, tear: 0, vignette: 0 },
        SUBTLE: { noise: 0.06, scanline: 0.08, tear: 0, vignette: 0 },
        UNSETTLING: { noise: 0.11, scanline: 0.16, tear: 0.08, vignette: 0 },
        BREAKING: { noise: 0.17, scanline: 0.24, tear: 0.20, vignette: 0.24 },
        NIGHTMARE: { noise: 0.24, scanline: 0.34, tear: 0.34, vignette: 0.54 },
    };

    const PARTICLE_POOL_MAX = 44;

    const HORROR_FRAGMENT_SHADER = `
in vec2 vTextureCoord;
out vec4 finalColor;

uniform sampler2D uTexture;
uniform float uTime;
uniform float uResX;
uniform float uResY;
uniform float uNoise;
uniform float uScanline;
uniform float uTear;
uniform float uRedVignette;
uniform float uColdFrost;
uniform float uDrugWave;
uniform float uCrossSplit;
uniform float uFlash;
uniform float uOpacity;

float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
}

float hash11(float p) {
    p = fract(p * 0.1031);
    p *= p + 33.33;
    p *= p + p;
    return fract(p);
}

void main(void) {
    float mask = texture(uTexture, vTextureCoord).a;
    vec2 res = max(vec2(uResX, uResY), vec2(1.0));
    vec2 uv = clamp(gl_FragCoord.xy / res, vec2(0.0), vec2(1.0));

    // 약물 왜곡 시 UV 흔들림
    vec2 wUv = uv;
    if (uDrugWave > 0.001) {
        wUv.x += sin(uv.y * 18.0 + uTime * 5.2) * 0.013 * uDrugWave;
        wUv.y += cos(uv.x * 14.0 - uTime * 4.1) * 0.008 * uDrugWave;
    }

    vec2 centered = (wUv - 0.5) * vec2(1.32, 1.08);
    float dist = length(centered);
    // 하단 대사창 영역(uv.y < 0.32)에서는 글리치 바·노이즈를 완화해 대사 가독성 보존
    float dlgGuard = mix(0.24, 1.0, smoothstep(0.08, 0.34, uv.y));

    vec3 col = vec3(0.0);
    float alpha = 0.0;

    // 1. 아날로그 필름 그레인 + 정적 노이즈 + 세로 필름 헤어라인 스크래치
    if (uNoise > 0.001) {
        float tStep = floor(uTime * 24.0);
        float grain = hash12(floor(gl_FragCoord.xy * 0.65) + vec2(tStep * 17.3, tStep * 9.1));
        float snow = smoothstep(0.87, 1.0, grain);
        float baseGrain = (grain * 0.26 + snow * 0.78) * mix(0.42, 1.0, dlgGuard);
        vec3 grainTint = mix(vec3(0.84, 0.88, 0.96), vec3(0.95, 0.24, 0.32), clamp(uRedVignette, 0.0, 1.0) * 0.55);
        col += grainTint * baseGrain * uNoise;
        alpha += baseGrain * uNoise * 0.36;

        // BREAKING/NIGHTMARE 이상에서 간헐적 아날로그 세로 필름 스크래치
        if (uNoise > 0.14) {
            float scratchCol = floor(gl_FragCoord.x * 0.5);
            float scratchTick = floor(uTime * 9.0);
            float sRnd = hash11(scratchCol * 23.1 + scratchTick * 11.7);
            if (sRnd > 0.9965) {
                float sAlpha = (uNoise - 0.12) * 0.75 * dlgGuard;
                col += vec3(0.85, 0.72, 0.78) * sAlpha;
                alpha += sAlpha * 0.65;
            }
        }
    }

    // 2. CRT 스캔라인 + 롤링 VHS 트래킹 바 + 상/하단 2.5% 헤드스위치 떨림
    if (uScanline > 0.001) {
        float scan = 0.5 + 0.5 * sin(gl_FragCoord.y * 1.75);
        float rollY = fract(uTime * 0.14);
        float trackingBand = exp(-pow((wUv.y - rollY) * 18.0, 2.0));
        float headBand = step(uv.y, 0.024) + step(0.976, uv.y);
        float headStatic = headBand * hash12(vec2(floor(gl_FragCoord.x * 0.25), floor(uTime * 30.0))) * 0.24 * uScanline;
        float scanAlpha = scan * 0.13 * uScanline + trackingBand * 0.18 * uScanline * dlgGuard + headStatic;
        vec3 barColor = mix(vec3(0.06, 0.04, 0.08), vec3(0.75, 0.16, 0.28), trackingBand * 0.65);
        col += barColor * (0.55 + trackingBand * 0.65) + vec3(0.7, 0.78, 0.9) * headStatic;
        alpha += scanAlpha;
    }

    // 3. 불규칙한 미세 VHS 수평 찢김 + 색수차 라인
    float tearPower = max(uTear, uCrossSplit);
    if (tearPower > 0.001) {
        float sliceTick = floor(uTime * 18.0);
        float bandId = floor(gl_FragCoord.y * 0.14);
        float rnd = hash11(bandId * 19.7 + sliceTick * 7.31);
        float threshold = 1.0 - clamp(tearPower * 0.30, 0.015, 0.42);
        if (rnd > threshold) {
            float segStart = hash11(bandId * 5.3 + sliceTick * 3.1) * 0.65;
            float segLen = 0.18 + hash11(bandId * 11.1 + sliceTick * 2.7) * 0.52;
            float inSeg = step(segStart, wUv.x) * step(wUv.x, segStart + segLen);
            float thinLine = 0.45 + 0.55 * step(0.55, fract(gl_FragCoord.y * 0.25));
            vec3 chroma = hash11(rnd * 43.1) < 0.5
                ? vec3(0.18, 0.88, 1.0)
                : vec3(1.0, 0.14, 0.34);
            float barAlpha = inSeg * thinLine * dlgGuard * (0.16 + 0.36 * tearPower);
            col += chroma * barAlpha;
            alpha += barAlpha * 0.58;
        }
    }

    // 4. Day 4~5 이단 심장박동(Lub-Dub) 핏빛 비네트
    if (uRedVignette > 0.001) {
        float lub = pow(max(0.0, sin(uTime * 2.4)), 6.0);
        float dub = 0.55 * pow(max(0.0, sin(uTime * 2.4 + 0.44)), 8.0);
        float pulse = 0.74 + 0.26 * clamp(lub + dub, 0.0, 1.0);
        float edgeMask = smoothstep(0.30, 0.94, dist);
        float vAlpha = edgeMask * clamp(uRedVignette, 0.0, 1.0) * 0.76 * pulse;
        vec3 bloodCol = mix(vec3(0.14, 0.0, 0.02), vec3(0.66, 0.02, 0.08), smoothstep(0.42, 0.92, dist));
        col += bloodCol * vAlpha;
        alpha = max(alpha, vAlpha);
    }

    // 5. Day 3 밤 2옥타브 결정형 냉기 서리 비네트
    if (uColdFrost > 0.001) {
        float n1 = hash12(floor(gl_FragCoord.xy * 0.22) + vec2(floor(uTime * 2.5), 0.0));
        float n2 = hash12(floor(gl_FragCoord.xy * 0.07) + vec2(0.0, floor(uTime * 1.4)));
        float frostPattern = n1 * 0.55 + n2 * 0.45;
        float frostMask = smoothstep(0.26, 0.92, dist + (n2 - 0.5) * 0.08);
        float fAlpha = frostMask * clamp(uColdFrost, 0.0, 1.0) * (0.56 + 0.28 * frostPattern);
        vec3 iceCol = mix(vec3(0.12, 0.40, 0.72), vec3(0.68, 0.92, 1.0), frostPattern * 0.72);
        col += iceCol * fAlpha;
        alpha = max(alpha, fAlpha * 0.86);
    }

    // 6. 약물 후유증 동심원 터널 비네트 & 보라빛 왜곡 파동
    if (uDrugWave > 0.001) {
        float ring = 0.5 + 0.5 * sin(dist * 15.0 - uTime * 7.8);
        float tunnel = smoothstep(0.18, 0.88, dist);
        float dAlpha = tunnel * clamp(uDrugWave, 0.0, 1.0) * (0.48 + 0.24 * ring);
        vec3 drugCol = mix(vec3(0.22, 0.04, 0.36), vec3(0.62, 0.08, 0.30), ring);
        col += drugCol * dAlpha;
        alpha = max(alpha, dAlpha * 0.85);
    }

    // 7. 필름 번 / 글리치 플래시 스파이크
    if (uFlash > 0.001) {
        vec3 flashCol = mix(vec3(1.0, 0.92, 0.94), vec3(1.0, 0.25, 0.38), clamp(uRedVignette, 0.0, 1.0) * 0.6);
        float fSpike = clamp(uFlash, 0.0, 1.0) * 0.55;
        col += flashCol * fSpike;
        alpha = max(alpha, fSpike);
    }

    float outAlpha = clamp(alpha * uOpacity * mask, 0.0, 0.88);
    vec3 outColor = clamp(col, vec3(0.0), vec3(1.0)) * outAlpha;
    finalColor = vec4(outColor, outAlpha);
}
`;

    function clamp(v, min, max) {
        return Math.max(min, Math.min(max, v));
    }

    function prefersReducedMotion() {
        return !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
    }

    function drawParticleTexture(width, height, paintFn) {
        const c = global.document.createElement('canvas');
        c.width = width;
        c.height = height;
        const ctx = c.getContext('2d');
        if (ctx) paintFn(ctx, width, height);
        return global.PIXI.Texture.from(c);
    }

    class PixiGlitchLayer {
        constructor() {
            this.app = null;
            this.canvas = null;
            this.quad = null;
            this.particleLayer = null;
            this.filter = null;
            this.uniforms = null;
            this.initialized = false;
            this.initPromise = null;
            this.failed = false;
            this.destroyed = false;
            this.contextLost = false;

            this.screenActive = false;
            this.level = 'NONE';
            this.redVignette = false;
            this.day5Noise = false;

            this.bursts = {
                noiseUntil: 0,
                noiseDuration: 300,
                heavyUntil: 0,
                heavyDuration: 1000,
                drugUntil: 0,
                drugDuration: 600,
                coldUntil: 0,
                coldDuration: 2000,
                crossUntil: 0,
                crossDuration: 550,
                flashUntil: 0,
                flashDuration: 180,
            };

            this.current = {
                noise: 0,
                scanline: 0,
                tear: 0,
                redVignette: 0,
                coldFrost: 0,
                drugWave: 0,
                crossSplit: 0,
                flash: 0,
                opacity: 0,
            };

            this.pTextures = { ash: null, ember: null, frost: null, shard: null };
            this._particles = [];
            this._particleSprites = [];
            this._particlesActiveCount = 0;

            this._rafId = 0;
            this._lastTs = 0;
            this._startTs = 0;
            this._resizeRaf = 0;
            this._boundResize = null;
        }

        _hasDesiredEffect(now) {
            if (!this.screenActive) return false;
            if (prefersReducedMotion()) return false;
            if (this.level !== 'NONE') return true;
            if (this.redVignette || this.day5Noise) return true;
            return now < this.bursts.noiseUntil
                || now < this.bursts.heavyUntil
                || now < this.bursts.drugUntil
                || now < this.bursts.coldUntil
                || now < this.bursts.crossUntil
                || now < this.bursts.flashUntil;
        }

        _ensureCanvasMounted() {
            if (this.canvas && this.canvas.parentNode) return this.canvas;
            const gameScreen = global.document && global.document.getElementById('game-screen');
            if (!gameScreen) return null;

            let canvas = global.document.getElementById('pixi-glitch-canvas');
            if (!canvas) {
                canvas = global.document.createElement('canvas');
                canvas.id = 'pixi-glitch-canvas';
                canvas.className = 'pixi-glitch-layer';
                canvas.setAttribute('aria-hidden', 'true');
                const overlay = global.document.getElementById('glitch-overlay');
                if (overlay && overlay.parentNode === gameScreen) {
                    gameScreen.insertBefore(canvas, overlay);
                } else {
                    gameScreen.appendChild(canvas);
                }
            }
            this.canvas = canvas;
            return canvas;
        }

        _buildParticlePool(app) {
            const PIXI = global.PIXI;
            this.pTextures.ash = drawParticleTexture(20, 20, (ctx, w, h) => {
                const grad = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
                grad.addColorStop(0, 'rgba(235, 225, 232, 0.85)');
                grad.addColorStop(0.6, 'rgba(180, 165, 175, 0.35)');
                grad.addColorStop(1, 'rgba(120, 110, 120, 0)');
                ctx.fillStyle = grad;
                ctx.fillRect(0, 0, w, h);
            });
            this.pTextures.ember = drawParticleTexture(24, 24, (ctx, w, h) => {
                const grad = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
                grad.addColorStop(0, 'rgba(255, 195, 160, 0.95)');
                grad.addColorStop(0.45, 'rgba(255, 56, 82, 0.55)');
                grad.addColorStop(1, 'rgba(160, 10, 24, 0)');
                ctx.fillStyle = grad;
                ctx.fillRect(0, 0, w, h);
            });
            this.pTextures.frost = drawParticleTexture(28, 28, (ctx, w, h) => {
                const cx = w / 2;
                const cy = h / 2;
                const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, cx);
                grad.addColorStop(0, 'rgba(235, 250, 255, 0.92)');
                grad.addColorStop(0.5, 'rgba(140, 215, 255, 0.45)');
                grad.addColorStop(1, 'rgba(110, 195, 255, 0)');
                ctx.fillStyle = grad;
                ctx.fillRect(0, 0, w, h);
                ctx.strokeStyle = 'rgba(240, 252, 255, 0.85)';
                ctx.lineWidth = 1.4;
                for (let a = 0; a < 3; a++) {
                    const ang = (Math.PI * a) / 3;
                    ctx.beginPath();
                    ctx.moveTo(cx - Math.cos(ang) * 8, cy - Math.sin(ang) * 8);
                    ctx.lineTo(cx + Math.cos(ang) * 8, cy + Math.sin(ang) * 8);
                    ctx.stroke();
                }
            });
            this.pTextures.shard = drawParticleTexture(64, 8, (ctx, w, h) => {
                const grad = ctx.createLinearGradient(0, 0, w, 0);
                grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
                grad.addColorStop(0.25, 'rgba(255, 255, 255, 0.90)');
                grad.addColorStop(0.75, 'rgba(255, 255, 255, 0.90)');
                grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
                ctx.fillStyle = grad;
                ctx.fillRect(0, 1, w, h - 2);
            });

            this.particleLayer = new PIXI.Container();
            app.stage.addChild(this.particleLayer);

            this._particles = [];
            this._particleSprites = [];
            for (let i = 0; i < PARTICLE_POOL_MAX; i++) {
                const sp = new PIXI.Sprite(this.pTextures.ash);
                sp.anchor.set(0.5);
                sp.visible = false;
                this.particleLayer.addChild(sp);
                this._particleSprites.push(sp);
                this._particles.push({
                    active: false, kind: 'ash',
                    x: 0, y: 0, vx: 0, vy: 0,
                    w: 8, h: 8, rot: 0, vr: 0,
                    age: 0, max: 2, tint: 0xffffff, maxAlpha: 0.5,
                });
            }
        }

        async _ensureInit() {
            if (this.destroyed || this.failed) return false;
            if (this.initialized) return true;
            if (this.initPromise) return this.initPromise;

            const PIXI = global.PIXI;
            if (!PIXI || !PIXI.Application || !PIXI.GlProgram || !PIXI.Filter || !PIXI.UniformGroup) {
                return false;
            }
            const canvas = this._ensureCanvasMounted();
            if (!canvas) return false;

            this.initPromise = (async () => {
                try {
                    const width = Math.max(1, global.innerWidth || 1280);
                    const height = Math.max(1, global.innerHeight || 720);
                    const resolution = Math.min(global.devicePixelRatio || 1, 1.5);

                    const app = new PIXI.Application();
                    await app.init({
                        canvas,
                        width,
                        height,
                        resolution,
                        autoDensity: false,
                        backgroundAlpha: 0,
                        antialias: false,
                        autoStart: false,
                        preference: 'webgl',
                        powerPreference: 'low-power',
                    });
                    if (this.destroyed) {
                        try { app.destroy(false, { children: true }); } catch (_) {}
                        return false;
                    }
                    if (app.ticker) app.ticker.stop();

                    const glProgram = PIXI.GlProgram.from({
                        vertex: PIXI.defaultFilterVert,
                        fragment: HORROR_FRAGMENT_SHADER,
                        name: 'nevergrad-horror-filter',
                    });
                    const horrorUniforms = new PIXI.UniformGroup({
                        uTime: { value: 0, type: 'f32' },
                        uResX: { value: width * resolution, type: 'f32' },
                        uResY: { value: height * resolution, type: 'f32' },
                        uNoise: { value: 0, type: 'f32' },
                        uScanline: { value: 0, type: 'f32' },
                        uTear: { value: 0, type: 'f32' },
                        uRedVignette: { value: 0, type: 'f32' },
                        uColdFrost: { value: 0, type: 'f32' },
                        uDrugWave: { value: 0, type: 'f32' },
                        uCrossSplit: { value: 0, type: 'f32' },
                        uFlash: { value: 0, type: 'f32' },
                        uOpacity: { value: 0, type: 'f32' },
                    });
                    const filter = new PIXI.Filter({
                        glProgram,
                        resources: { horrorUniforms },
                    });

                    const quad = new PIXI.Sprite(PIXI.Texture.WHITE);
                    quad.position.set(0, 0);
                    quad.width = width;
                    quad.height = height;
                    quad.filters = [filter];
                    app.stage.addChild(quad);

                    this._buildParticlePool(app);

                    canvas.dataset.renderer = 'pixi8';
                    this.app = app;
                    this.quad = quad;
                    this.filter = filter;
                    this.uniforms = horrorUniforms.uniforms;
                    this.initialized = true;
                    this._startTs = performance.now();

                    canvas.addEventListener('webglcontextlost', (e) => {
                        if (e && typeof e.preventDefault === 'function') e.preventDefault();
                        this.contextLost = true;
                        this._stopLoop();
                    }, false);
                    canvas.addEventListener('webglcontextrestored', () => {
                        this.contextLost = false;
                        this._wake();
                    }, false);

                    if (!this._boundResize) {
                        this._boundResize = () => {
                            if (this._resizeRaf) return;
                            this._resizeRaf = global.requestAnimationFrame(() => {
                                this._resizeRaf = 0;
                                this._handleResize();
                            });
                        };
                        global.addEventListener('resize', this._boundResize);
                    }
                    return true;
                } catch (err) {
                    this.failed = true;
                    if (global.console && global.console.warn) {
                        global.console.warn('[PixiGlitchLayer] WebGL 초기화 실패 — CSS 폴백 유지:', err && err.message ? err.message : err);
                    }
                    return false;
                } finally {
                    this.initPromise = null;
                }
            })();

            return this.initPromise;
        }

        _handleResize() {
            if (!this.initialized || !this.app || !this.quad || this.destroyed) return;
            const width = Math.max(1, global.innerWidth || 1280);
            const height = Math.max(1, global.innerHeight || 720);
            const resolution = Math.min(global.devicePixelRatio || 1, 1.5);
            this.app.renderer.resolution = resolution;
            this.app.renderer.resize(width, height);
            this.quad.width = width;
            this.quad.height = height;
            if (this.uniforms) {
                this.uniforms.uResX = width * resolution;
                this.uniforms.uResY = height * resolution;
            }
            if (this._rafId) {
                this.app.renderer.render(this.app.stage);
            }
        }

        _setCanvasActive(visible) {
            if (!this.canvas) return;
            this.canvas.classList.toggle('active', !!visible);
        }

        _stopLoop() {
            if (this._rafId && typeof global.cancelAnimationFrame === 'function') {
                global.cancelAnimationFrame(this._rafId);
            }
            this._rafId = 0;
            this._lastTs = 0;
        }

        _wake() {
            if (this.destroyed || this.failed || prefersReducedMotion()) return;
            if (!this._hasDesiredEffect(performance.now())) return;
            if (!this.initialized) {
                this._ensureInit().then((ok) => {
                    if (ok && this._hasDesiredEffect(performance.now())) {
                        this._startLoop();
                    }
                });
                return;
            }
            this._startLoop();
        }

        _startLoop() {
            if (this._rafId || !this.initialized || this.destroyed || this.contextLost) return;
            if (typeof global.requestAnimationFrame !== 'function') return;
            this._lastTs = performance.now();
            const tick = (ts) => {
                this._rafId = 0;
                if (this.destroyed || !this.initialized || this.contextLost) return;
                const keepAlive = this._stepAndRender(ts);
                if (keepAlive) {
                    this._rafId = global.requestAnimationFrame(tick);
                } else {
                    this._setCanvasActive(false);
                }
            };
            this._rafId = global.requestAnimationFrame(tick);
        }

        _burstStrength(until, duration, now) {
            if (now >= until || duration <= 0) return 0;
            const remaining = until - now;
            return clamp(remaining / duration, 0, 1);
        }

        _spawnParticle(kind, W, H) {
            let slot = null;
            for (let i = 0; i < this._particles.length; i++) {
                if (!this._particles[i].active) { slot = this._particles[i]; break; }
            }
            if (!slot) return;

            slot.active = true;
            slot.kind = kind;
            slot.age = 0;

            // 화면 가장자리/상단에 배치해 하단 대사창 중앙 가독성 유지
            const edgeLeft = Math.random() < 0.5;
            const sideX = edgeLeft ? Math.random() * W * 0.24 : W * (0.76 + Math.random() * 0.24);
            const upperY = Math.random() * H * 0.66;

            if (kind === 'frost') {
                slot.x = Math.random() < 0.65 ? sideX : Math.random() * W;
                slot.y = Math.random() * H * 0.72;
                slot.vx = (Math.random() - 0.5) * 26;
                slot.vy = 16 + Math.random() * 24;
                const s = 10 + Math.random() * 14;
                slot.w = s;
                slot.h = s;
                slot.rot = Math.random() * Math.PI;
                slot.vr = (Math.random() - 0.5) * 1.4;
                slot.max = 1.6 + Math.random() * 1.4;
                slot.tint = 0xb8ecff;
                slot.maxAlpha = 0.62;
            } else if (kind === 'ember') {
                slot.x = sideX;
                slot.y = H * (0.28 + Math.random() * 0.66);
                slot.vx = (Math.random() - 0.5) * 18;
                slot.vy = -(22 + Math.random() * 32);
                const s = 8 + Math.random() * 11;
                slot.w = s;
                slot.h = s;
                slot.rot = 0;
                slot.vr = 0;
                slot.max = 1.5 + Math.random() * 1.3;
                slot.tint = 0xff4662;
                slot.maxAlpha = 0.70;
            } else if (kind === 'shard') {
                slot.x = Math.random() < 0.7 ? sideX : Math.random() * W;
                slot.y = upperY;
                slot.vx = (Math.random() < 0.5 ? -1 : 1) * (40 + Math.random() * 90);
                slot.vy = (Math.random() - 0.5) * 10;
                slot.w = 28 + Math.random() * 54;
                slot.h = 3 + Math.random() * 4;
                slot.rot = 0;
                slot.vr = 0;
                slot.max = 0.22 + Math.random() * 0.24;
                slot.tint = Math.random() < 0.5 ? 0x35e8ff : 0xff2856;
                slot.maxAlpha = 0.68;
            } else {
                // ash
                slot.x = Math.random() < 0.6 ? sideX : Math.random() * W;
                slot.y = H * (0.15 + Math.random() * 0.72);
                slot.vx = (Math.random() - 0.5) * 16;
                slot.vy = -(10 + Math.random() * 18);
                const s = 6 + Math.random() * 9;
                slot.w = s;
                slot.h = s;
                slot.rot = 0;
                slot.vr = 0;
                slot.max = 2.0 + Math.random() * 1.8;
                slot.tint = 0xd6cad6;
                slot.maxAlpha = 0.42;
            }
        }

        _scatterBurstShards(count = 10) {
            if (!this.initialized || !this.app) return;
            const W = this.app.screen.width || 1280;
            const H = this.app.screen.height || 720;
            for (let i = 0; i < count; i++) {
                this._spawnParticle('shard', W, H);
            }
        }

        _updateParticles(dt, active) {
            const W = this.app.screen.width || 1280;
            const H = this.app.screen.height || 720;
            const c = this.current;

            if (active) {
                if (c.coldFrost > 0.08 && Math.random() < dt * 11 * c.coldFrost) {
                    this._spawnParticle('frost', W, H);
                }
                if ((c.redVignette > 0.16 || this.level === 'BREAKING' || this.level === 'NIGHTMARE') && Math.random() < dt * 8) {
                    this._spawnParticle(Math.random() < 0.55 ? 'ember' : 'ash', W, H);
                }
                if ((this.day5Noise || this.level === 'NIGHTMARE') && Math.random() < dt * 5.5) {
                    this._spawnParticle('shard', W, H);
                }
                if (Math.max(c.tear, c.crossSplit) > 0.25 && Math.random() < dt * 14) {
                    this._spawnParticle('shard', W, H);
                }
            }

            let alive = 0;
            for (let i = 0; i < this._particles.length; i++) {
                const p = this._particles[i];
                const sp = this._particleSprites[i];
                if (!p.active) {
                    sp.visible = false;
                    continue;
                }
                p.age += dt;
                if (p.age >= p.max || !active) {
                    p.active = false;
                    sp.visible = false;
                    continue;
                }
                p.x += p.vx * dt;
                p.y += p.vy * dt;
                p.rot += p.vr * dt;
                const t = p.age / p.max;
                const env = t < 0.2 ? (t / 0.2) : (1 - (t - 0.2) / 0.8);
                const tex = this.pTextures[p.kind] || this.pTextures.ash;
                if (sp.texture !== tex) sp.texture = tex;
                sp.blendMode = (p.kind === 'frost' || p.kind === 'ember' || p.kind === 'shard') ? 'add' : 'normal';
                sp.position.set(p.x, p.y);
                sp.width = p.w;
                sp.height = p.h;
                sp.rotation = p.rot;
                sp.tint = p.tint;
                sp.alpha = clamp(env * p.maxAlpha, 0, 1);
                sp.visible = true;
                alive++;
            }
            this._particlesActiveCount = alive;
        }

        _stepAndRender(now) {
            const rawDt = this._lastTs ? (now - this._lastTs) : 16.666;
            this._lastTs = now;
            const dt = Math.min(0.05, Math.max(0.001, rawDt / 1000));
            const lerp = clamp(dt * 12, 0.08, 1);

            const lvl = LEVEL_TARGETS[this.level] || LEVEL_TARGETS.NONE;
            const bNoise = this._burstStrength(this.bursts.noiseUntil, this.bursts.noiseDuration, now);
            const bHeavy = this._burstStrength(this.bursts.heavyUntil, this.bursts.heavyDuration, now);
            const bDrug = this._burstStrength(this.bursts.drugUntil, this.bursts.drugDuration, now);
            const bCold = this._burstStrength(this.bursts.coldUntil, this.bursts.coldDuration, now);
            const bCross = this._burstStrength(this.bursts.crossUntil, this.bursts.crossDuration, now);
            const bFlash = this._burstStrength(this.bursts.flashUntil, this.bursts.flashDuration, now);

            const active = this.screenActive && !prefersReducedMotion();
            const targetNoise = active
                ? Math.max(lvl.noise, this.day5Noise ? 0.22 : 0, bNoise * 0.45, bHeavy * 0.65)
                : 0;
            const targetScanline = active
                ? Math.max(lvl.scanline, this.day5Noise ? 0.34 : 0, bNoise * 0.40, bHeavy * 0.65)
                : 0;
            const targetTear = active
                ? Math.max(lvl.tear, bNoise * 0.35, bHeavy * 0.85)
                : 0;
            const targetVignette = active
                ? Math.max(lvl.vignette, this.redVignette ? 0.74 : 0, bHeavy * 0.48)
                : 0;
            const targetCold = active ? bCold * 0.88 : 0;
            const targetDrug = active ? bDrug * 0.90 : 0;
            const targetCross = active ? bCross * 0.95 : 0;
            const targetFlash = active ? bFlash * 0.90 : 0;
            const anyTarget = this._hasDesiredEffect(now) ? 1 : 0;

            const c = this.current;
            c.noise += (targetNoise - c.noise) * lerp;
            c.scanline += (targetScanline - c.scanline) * lerp;
            c.tear += (targetTear - c.tear) * lerp;
            c.redVignette += (targetVignette - c.redVignette) * lerp;
            c.coldFrost += (targetCold - c.coldFrost) * lerp;
            c.drugWave += (targetDrug - c.drugWave) * lerp;
            c.crossSplit += (targetCross - c.crossSplit) * lerp;
            c.flash += (targetFlash - c.flash) * clamp(dt * 24, 0.2, 1);
            c.opacity += (anyTarget - c.opacity) * lerp;

            this._updateParticles(dt, active);

            const u = this.uniforms;
            u.uTime = (now - this._startTs) * 0.001;
            u.uResX = this.app.renderer.width;
            u.uResY = this.app.renderer.height;
            u.uNoise = c.noise;
            u.uScanline = c.scanline;
            u.uTear = c.tear;
            u.uRedVignette = c.redVignette;
            u.uColdFrost = c.coldFrost;
            u.uDrugWave = c.drugWave;
            u.uCrossSplit = c.crossSplit;
            u.uFlash = c.flash;
            u.uOpacity = c.opacity;

            const stillVisible = anyTarget > 0 || c.opacity > 0.01 || this._particlesActiveCount > 0;
            this._setCanvasActive(stillVisible);
            if (stillVisible) {
                this.app.renderer.render(this.app.stage);
            }
            return stillVisible;
        }

        setScreenActive(active) {
            this.screenActive = !!active;
            if (!this.screenActive) {
                this._stopLoop();
                for (let i = 0; i < this._particles.length; i++) {
                    this._particles[i].active = false;
                    if (this._particleSprites[i]) this._particleSprites[i].visible = false;
                }
                this._particlesActiveCount = 0;
                this._setCanvasActive(false);
            } else if (this._hasDesiredEffect(performance.now())) {
                this._wake();
            }
        }

        setLevel(level) {
            if (!Object.prototype.hasOwnProperty.call(LEVEL_TARGETS, level)) return;
            this.level = level;
            this._wake();
        }

        setRedVignette(enabled) {
            this.redVignette = !!enabled;
            this._wake();
        }

        setDay5Noise(enabled) {
            this.day5Noise = !!enabled;
            this._wake();
        }

        pulseNoise(duration = 300) {
            const d = Math.max(80, Number(duration) || 300);
            this.bursts.noiseDuration = d;
            this.bursts.noiseUntil = Math.max(this.bursts.noiseUntil, performance.now() + d);
            this._wake();
        }

        pulseHeavy(duration = 1000) {
            const d = Math.max(120, Number(duration) || 1000);
            this.bursts.heavyDuration = d;
            this.bursts.heavyUntil = Math.max(this.bursts.heavyUntil, performance.now() + d);
            this.pulseFlash(Math.min(220, d * 0.25));
            this._scatterBurstShards(10);
            this._wake();
        }

        pulseDrug(duration = 600) {
            const d = Math.max(120, Number(duration) || 600);
            this.bursts.drugDuration = d;
            this.bursts.drugUntil = Math.max(this.bursts.drugUntil, performance.now() + d);
            this._wake();
        }

        pulseTemperatureDrop(duration = 2000) {
            const d = Math.max(200, Number(duration) || 2000);
            this.bursts.coldDuration = d;
            this.bursts.coldUntil = Math.max(this.bursts.coldUntil, performance.now() + d);
            this._wake();
        }

        pulseCrossGlitch(duration = 550) {
            const d = Math.max(120, Number(duration) || 550);
            this.bursts.crossDuration = d;
            this.bursts.crossUntil = Math.max(this.bursts.crossUntil, performance.now() + d);
            this.pulseFlash(160);
            this._scatterBurstShards(8);
            this._wake();
        }

        pulseFlash(duration = 180) {
            const d = Math.max(60, Number(duration) || 180);
            this.bursts.flashDuration = d;
            this.bursts.flashUntil = Math.max(this.bursts.flashUntil, performance.now() + d);
            this._wake();
        }

        reset() {
            this.level = 'NONE';
            this.redVignette = false;
            this.day5Noise = false;
            this.bursts.noiseUntil = 0;
            this.bursts.heavyUntil = 0;
            this.bursts.drugUntil = 0;
            this.bursts.coldUntil = 0;
            this.bursts.crossUntil = 0;
            this.bursts.flashUntil = 0;
            Object.keys(this.current).forEach((k) => { this.current[k] = 0; });
            for (let i = 0; i < this._particles.length; i++) {
                this._particles[i].active = false;
                if (this._particleSprites[i]) this._particleSprites[i].visible = false;
            }
            this._particlesActiveCount = 0;
            this._stopLoop();
            this._setCanvasActive(false);
        }

        destroy() {
            this.destroyed = true;
            this.reset();
            if (this._resizeRaf && typeof global.cancelAnimationFrame === 'function') {
                global.cancelAnimationFrame(this._resizeRaf);
                this._resizeRaf = 0;
            }
            if (this._boundResize) {
                global.removeEventListener('resize', this._boundResize);
                this._boundResize = null;
            }
            if (this.app) {
                try { this.app.destroy(false, { children: true, texture: true }); } catch (_) {}
                this.app = null;
            }
            if (this.canvas && this.canvas.parentNode) {
                this.canvas.parentNode.removeChild(this.canvas);
            }
            this.canvas = null;
            this.quad = null;
            this.particleLayer = null;
            this.filter = null;
            this.uniforms = null;
            this.initialized = false;
        }

        getState() {
            return {
                initialized: this.initialized,
                active: !!(this.canvas && this.canvas.classList.contains('active')),
                renderer: this.initialized ? 'pixi8' : (this.failed ? 'none' : 'pending'),
                level: this.level,
                redVignette: this.redVignette,
                day5Noise: this.day5Noise,
                screenActive: this.screenActive,
                opacity: this.current.opacity,
                particlesActive: this._particlesActiveCount,
                uniforms: { ...this.current },
            };
        }
    }

    global.PixiGlitchLayer = PixiGlitchLayer;
    global.NevergradPixiGlitch = new PixiGlitchLayer();
})(window);
