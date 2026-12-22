/**
 * FX soft-lock fix: signature pad hint, progress feedback, lower threshold, window pointer-up.
 * Low B: after pad completes, advance once into the next beat (do not leave player stuck needing an extra click).
 * Marker: __nevergradFxPatchedV3
 */
(function () {
    if (typeof GlitchSystemAdvanced === 'undefined') return;
    if (GlitchSystemAdvanced.prototype._showSignaturePad &&
        GlitchSystemAdvanced.prototype._showSignaturePad.__nevergradFxPatchedV3) return;

    GlitchSystemAdvanced.prototype._showSignaturePad = function (onComplete) {
        const container = document.createElement('div');
        container.className = 'signature-pad-container';

        const paper = document.createElement('div');
        paper.className = 'signature-pad-paper';

        const label = document.createElement('div');
        label.className = 'signature-pad-label';
        const rawLang = String(document.documentElement.lang || 'ko').trim().toLowerCase().replace(/_/g, '-');
        const lang = /^zh-(?:tw|hk|mo|hant)\b/.test(rawLang) ? 'zh-tw' : rawLang.startsWith('pt') ? 'pt' : rawLang.slice(0, 2);
        const labels = {
            ko: '서명',
            en: 'Signature',
            ja: '署名',
            es: 'Firma',
            fr: 'Signature',
            de: 'Unterschrift',
            pt: 'Assinatura',
            zh: '签名'
        ,
            'zh-tw': '簽名'
        };
        label.textContent = labels[lang] || labels.en;

        const hint = document.createElement('div');
        hint.className = 'signature-pad-hint';
        const hintTexts = {
            ko: '아래 선 위에 손가락이나 마우스로 서명해 주세요',
            en: 'Draw your signature on the line with finger or mouse',
            ja: '線の上に指またはマウスで署名してください',
            es: 'Firma sobre la línea con el dedo o el ratón',
            fr: 'Signez sur la ligne avec le doigt ou la souris',
            de: 'Unterschreiben Sie auf der Linie mit Finger oder Maus',
            pt: 'Assine sobre a linha com o dedo ou o mouse',
            zh: '请用手指或鼠标在下方的线上签名'
        ,
            'zh-tw': '請用手指或滑鼠在下方的線上簽名'
        };
        const baseHint = hintTexts[lang] || hintTexts.en;
        hint.textContent = baseHint;

        const progress = document.createElement('div');
        progress.className = 'signature-pad-progress';
        progress.setAttribute('aria-hidden', 'true');

        const line = document.createElement('div');
        line.className = 'signature-pad-line';

        const canvas = document.createElement('canvas');
        canvas.className = 'signature-pad-canvas';

        paper.appendChild(label);
        paper.appendChild(hint);
        paper.appendChild(progress);
        paper.appendChild(canvas);
        paper.appendChild(line);
        container.appendChild(paper);
        document.body.appendChild(container);

        let strokeSnapshot = null;
        const resize = () => {
            const rect = canvas.getBoundingClientRect();
            if (rect.width < 2 || rect.height < 2) return;
            try {
                strokeSnapshot = canvas.width ? canvas.toDataURL() : strokeSnapshot;
            } catch (_) {}
            canvas.width = rect.width;
            canvas.height = rect.height;
            ctx.strokeStyle = '#1a1a1a';
            ctx.lineWidth = 2.2;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            if (strokeSnapshot) {
                const img = new Image();
                img.onload = () => {
                    try { ctx.drawImage(img, 0, 0, canvas.width, canvas.height); } catch (_) {}
                };
                img.src = strokeSnapshot;
            }
        };
        const ctx = canvas.getContext('2d');
        resize();
        window.addEventListener('resize', resize);

        ctx.strokeStyle = '#1a1a1a';
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        let drawing = false;
        let last = null;
        let drawnPixels = 0;
        let completed = false;
        let lastBucket = -1;
        const threshold = Math.max(90, canvas.width * 0.18);

        const toLocal = (clientX, clientY) => {
            const rect = canvas.getBoundingClientRect();
            return { x: clientX - rect.left, y: clientY - rect.top };
        };

        const progressTexts = {
            ko: { signing: (p) => `서명 중… ${p}%`, almost: '거의 완료…', ok: '확인' },
            en: { signing: (p) => `Signing… ${p}%`, almost: 'Almost done…', ok: 'OK' },
            ja: { signing: (p) => `署名中… ${p}%`, almost: 'もう少し…', ok: '確認' },
            es: { signing: (p) => `Firmando… ${p}%`, almost: 'Casi listo…', ok: 'Listo' },
            fr: { signing: (p) => `Signature… ${p}%`, almost: 'Presque fini…', ok: 'OK' },
            de: { signing: (p) => `Unterschreiben… ${p}%`, almost: 'Fast fertig…', ok: 'OK' },
            pt: { signing: (p) => `Assinando… ${p}%`, almost: 'Quase pronto…', ok: 'OK' },
            zh: { signing: (p) => `签名中… ${p}%`, almost: '快完成了…', ok: '确认' }
        ,
            'zh-tw': { signing: (p) => `簽名中… ${p}%`, almost: '快完成了…', ok: '確認' }
        };
        const pText = progressTexts[lang] || progressTexts.en;

        const updateProgress = () => {
            const ratio = Math.min(1, drawnPixels / Math.max(1, threshold));
            progress.style.setProperty('--sig-progress', String(ratio));
            const bucket = Math.floor(ratio * 8);
            if (bucket === lastBucket) return;
            lastBucket = bucket;
            if (ratio < 0.12) {
                hint.textContent = baseHint;
            } else if (ratio < 0.85) {
                hint.textContent = pText.signing(Math.round(ratio * 100));
            } else {
                hint.textContent = pText.almost;
            }
        };

        let doneTimer1 = null;
        let doneTimer2 = null;
        const endStroke = () => { drawing = false; };
        const cleanupListeners = () => {
            if (doneTimer1) { clearTimeout(doneTimer1); doneTimer1 = null; }
            if (doneTimer2) { clearTimeout(doneTimer2); doneTimer2 = null; }
            window.removeEventListener('resize', resize);
            window.removeEventListener('mouseup', endStroke);
            window.removeEventListener('touchend', endStroke);
            container.remove();
            if (this._signaturePadCleanup === cleanupListeners) this._signaturePadCleanup = null;
        };
        this._signaturePadCleanup = cleanupListeners;

        const beginStroke = (x, y) => {
            drawing = true;
            last = { x, y };
            ctx.beginPath();
            ctx.moveTo(x, y);
        };
        const extendStroke = (x, y) => {
            if (!drawing || completed) return;
            ctx.lineTo(x, y);
            ctx.stroke();
            const dx = x - last.x, dy = y - last.y;
            drawnPixels += Math.sqrt(dx * dx + dy * dy);
            last = { x, y };
            updateProgress();
            if (drawnPixels > threshold && !completed) {
                completed = true;
                hint.textContent = pText.ok;
                doneTimer1 = setTimeout(() => {
                    container.classList.add('signature-pad-done');
                    doneTimer2 = setTimeout(() => {
                        cleanupListeners();
                        if (onComplete) onComplete();
                    }, 400);
                }, 180);
            }
        };

        canvas.addEventListener('mousedown', (e) => {
            const p = toLocal(e.clientX, e.clientY);
            beginStroke(p.x, p.y);
        });
        canvas.addEventListener('mousemove', (e) => {
            if (!drawing) return;
            const p = toLocal(e.clientX, e.clientY);
            extendStroke(p.x, p.y);
        });
        canvas.addEventListener('mouseup', endStroke);
        canvas.addEventListener('mouseleave', endStroke);
        window.addEventListener('mouseup', endStroke);

        canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const t = e.touches[0];
            const p = toLocal(t.clientX, t.clientY);
            beginStroke(p.x, p.y);
        }, { passive: false });
        canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
            if (!drawing) return;
            const t = e.touches[0];
            const p = toLocal(t.clientX, t.clientY);
            extendStroke(p.x, p.y);
        }, { passive: false });
        canvas.addEventListener('touchend', endStroke);
        window.addEventListener('touchend', endStroke);
    };
    GlitchSystemAdvanced.prototype._showSignaturePad.__nevergradFxPatchedV3 = true;

    // Low B: completing the pad must proceed into the intended next beat.
    // Keep requireSignature click-lock until done; then advance once and briefly
    // re-lock so a trailing pointer-up/ghost click cannot double-advance.
    GlitchSystemAdvanced.prototype.startSignaturePad = function (opts = {}) { var __oc0, __oc1;
        if (document.querySelector('.signature-pad-container')) return;
        const engine = this.engine;
        if (opts.requireSignature && engine) {
            if (engine._clickLockTimer) {
                clearTimeout(engine._clickLockTimer);
                engine._clickLockTimer = null;
            }
            engine._clickLocked = true;
        }
        (((__oc1 = (__oc0 = engine === null || engine === void 0 ? void 0 : engine.metaHorror) === null || __oc0 === void 0 ? void 0 : __oc0.setScreenshotContext) === null || __oc1 === void 0 ? void 0 : __oc1.call(__oc0, 'complicit_sign')));
        this._showSignaturePad(() => { var __oc2, __oc3, __oc4, __oc5;
            (((__oc3 = (__oc2 = engine === null || engine === void 0 ? void 0 : engine.deviceGimmick) === null || __oc2 === void 0 ? void 0 : __oc2.vibrate) === null || __oc3 === void 0 ? void 0 : __oc3.call(__oc2, 'complicit_sign')));
            (((__oc4 = engine === null || engine === void 0 ? void 0 : engine._vibrateVisual) === null || __oc4 === void 0 ? void 0 : __oc4.call(engine, 'complicit_sign')));
            if (!engine) return;
            if (engine._clickLockTimer) {
                clearTimeout(engine._clickLockTimer);
                engine._clickLockTimer = null;
            }
            engine._clickLocked = true;
            try {
                (((__oc5 = engine._advanceScene) === null || __oc5 === void 0 ? void 0 : __oc5.call(engine)));
            } catch (_) { /* non-fatal */ }
            engine._clickLockTimer = setTimeout(() => {
                engine._clickLocked = false;
            }, 450);
        });
    };
    GlitchSystemAdvanced.prototype.startSignaturePad.__nevergradFxPatchedV3 = true;
})();
