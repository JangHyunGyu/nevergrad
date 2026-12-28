/**
 * ============================================================================
 * GlitchSystem.js - 스릴러 연출 시스템
 * ============================================================================
 *
 * 미연시 → 스릴러 장르 전환의 핵심 연출 담당
 *
 * [연출 단계]
 * Level 0 (Day 1): 없음 - 완벽한 미연시
 * Level 1 (Day 2 오후): 미세한 위화감 - 선택지 깜빡임, BGM 미세 변조
 * Level 2 (Day 3): 불쾌한 골짜기 - 화면 노이즈, 텍스트 왜곡, 정적
 * Level 3 (Day 4): 장르 전환 - UI 색상 변환, 스탯 이름 변경, 강한 글리치
 * Level 4 (Day 5): 완전 붕괴 - 화면 깨짐, 강제 선택지, 공포 연출
 */

class GlitchSystem {
    constructor(lifecycle = null) {
        this.lifecycle = lifecycle || new LifecycleManager('glitch');
        this.effectLifecycle = this.lifecycle.createScope('effects');
        this.tabLifecycle = this.lifecycle.createScope('tab');
        this.overlay = document.getElementById('glitch-overlay');
        this.active = false;
    }

    _later(callback, delay) {
        return this.effectLifecycle.timeout(callback, delay);
    }

    _lang() {
        const raw = String(document.documentElement.lang || 'ko').trim().toLowerCase().replace(/_/g, '-');
        if (/^zh-(?:tw|hk|mo|hant)\b/.test(raw)) return 'zh-tw';
        return raw.startsWith('pt') ? 'pt' : raw.slice(0, 2);
    }

    _pickLocalized(map) {
        return map[this._lang()] || map.en || map.ko || '';
    }

    // ===== Level 1: 미세한 위화감 =====

    /**
     * 선택지가 0.1초간 다른 텍스트로 깜빡이는 연출
     * 예: [고백한다] → 0.1초 → [도망쳐] → [고맙다고 한다]
     */
    flickerChoice(buttonEl, hiddenText, finalText, options = {}) { var __oc0;
        const duration = Math.max(0, (((__oc0 = options.duration) !== null && __oc0 !== void 0 ? __oc0 : 100)));
        const original = buttonEl.textContent;
        const originalColor = buttonEl.style.color;
        buttonEl.textContent = hiddenText;
        if (options.color) buttonEl.style.color = options.color;
        buttonEl.classList.add('glitch-text');

        this._later(() => {
            buttonEl.textContent = finalText || original;
            buttonEl.style.color = originalColor;
            buttonEl.classList.remove('glitch-text');
        }, duration);
    }

    /**
     * BGM 재생 속도를 미세하게 변조 (0.98~1.02)
     */
    subtleAudioDistort(audioEl, duration = 2000) {
        if (!audioEl) return;
        const original = audioEl.playbackRate;
        audioEl.playbackRate = 0.97;

        this._later(() => {
            audioEl.playbackRate = original;
        }, duration);
    }

    // ===== Level 2: 불쾌한 골짜기 =====

    /**
     * BGM이 갑자기 뚝 끊기는 정적 연출
     */
    silenceDrop(audioEl, duration = 3000) {
        if (!audioEl) return;
        const vol = audioEl.volume;
        audioEl.volume = 0;

        return new Promise(resolve => {
            this._later(() => {
                audioEl.volume = vol;
                resolve();
            }, duration);
        });
    }

    /**
     * 대사 텍스트 일부가 깨지는 연출
     * "안녕하세요" → "안녕하&#$@요"
     */
    corruptText(text, intensity = 0.1) {
        const glitchChars = ['#', '$', '@', '?', '!', '&', '%', '̷', '̸', '̶'];
        const chars = [...text];

        for (let i = 0; i < chars.length; i++) {
            if (Math.random() < intensity && chars[i] !== ' ') {
                chars[i] = glitchChars[Math.floor(Math.random() * glitchChars.length)];
            }
        }
        return chars.join('');
    }

    /**
     * 화면에 짧은 노이즈/스캔라인 효과
     */
    screenNoise(duration = 300) { var __oc1, __oc2;
        if (window.NevergradPixiGlitch) window.NevergradPixiGlitch.pulseNoise(duration);
        if (!this.overlay) return;
        const animated = (((__oc2 = (__oc1 = window.NevergradMotion) === null || __oc1 === void 0 ? void 0 : __oc1.screenNoise) === null || __oc2 === void 0 ? void 0 : __oc2.call(__oc1, this.overlay, duration, false)));
        if (animated) return animated;

        this.overlay.classList.remove('hidden');
        this.overlay.classList.add('noise');

        return new Promise(resolve => {
            this._later(() => {
                this.overlay.classList.add('hidden');
                this.overlay.classList.remove('noise');
                resolve();
            }, duration);
        });
    }

    // ===== Level 3: 장르 전환 =====

    /**
     * UI 테마를 점진적으로 전환 (핑크 → 핏빛)
     * CSS custom properties를 transition으로 변경
     */
    shiftTheme(theme) {
        const colors = CONFIG.THEMES[theme];
        if (!colors) return;

        const root = document.documentElement;
        root.style.setProperty('--color-primary', colors.primary);
        root.style.setProperty('--color-secondary', colors.secondary);
        root.style.setProperty('--color-text', colors.text);
        root.style.setProperty('--color-dialogue-bg', colors.dialogueBg);
        root.style.setProperty('--color-accent', colors.accent);
    }

    /**
     * "호감도" 라벨이 깨지면서 "위험도"로 바뀌는 연출
     */
    async shatterStatLabel(statEl) {
        if (!statEl) return;

        // 1단계: 텍스트가 깨짐
        const original = statEl.textContent;
        for (let i = 0; i < 5; i++) {
            statEl.textContent = this.corruptText(original, 0.3 + i * 0.1);
            await this._sleep(100);
        }

        // 2단계: 화면 깜빡임
        await this.screenNoise(200);

        // 3단계: 새 라벨로 교체
        statEl.textContent = statEl.dataset.thrillerlabel || this._pickLocalized({
            ko: '위험도',
            en: 'Danger',
            ja: '危険度',
            es: 'Peligro',
            fr: 'Danger',
            de: 'Gefahr',
            pt: 'Perigo',
            zh: '危险度'
        ,
            'zh-tw': '危險度'
        });
        statEl.classList.add('stat-revealed');
    }

    /**
     * 캐릭터 이미지가 짧게 "다른 표정"으로 바뀌었다 돌아오는 연출
     * 웃고 있는 세아 → 0.1초간 얀데레 표정 → 다시 웃는 표정
     */
    expressionFlash(charImgEl, flashSrc, duration = 150) {
        if (!charImgEl) return;
        const original = charImgEl.src;
        charImgEl.src = flashSrc;

        this._later(() => {
            charImgEl.src = original;
        }, duration);
    }

    memoryFlash(flash) { var __oc3, __oc4;
        const config = typeof flash === 'string' ? { image: flash } : (flash || {});
        const image = config.image || config.background;
        if (!image) return;

        const gameScreen = document.getElementById('game-screen');
        if (!gameScreen) return;

        const duration = config.duration || 1000;
        const overlay = document.createElement('div');
        overlay.className = 'memory-flash-overlay';
        overlay.style.backgroundImage = `url('${this._assetUrl(image)}')`;
        if (config.className) overlay.classList.add(config.className);

        if (config.caption) {
            const caption = document.createElement('div');
            caption.className = 'memory-flash-caption';
            caption.textContent = config.caption;
            overlay.appendChild(caption);
        }

        gameScreen.appendChild(overlay);
        if ((((__oc4 = (__oc3 = window.NevergradMotion) === null || __oc3 === void 0 ? void 0 : __oc3.memoryFlash) === null || __oc4 === void 0 ? void 0 : __oc4.call(__oc3, overlay, duration)))) {
            return;
        }
        requestAnimationFrame(() => overlay.classList.add('visible'));

        this._later(() => {
            overlay.classList.remove('visible');
            overlay.classList.add('leaving');
            this._later(() => overlay.remove(), 220);
        }, duration);
    }

    _assetPath(src) {
        if (!src) return '';
        const normalized = String(src).replace(/^\.\//, '');
        if (/^(?:https?:|data:|blob:|\/)/.test(normalized) || normalized.startsWith('../')) {
            return normalized;
        }
        return (window.__NEVERGRAD_LANG__ ? '../' : '') + normalized;
    }

    _assetUrl(src) {
        return new URL(this._assetPath(src), document.baseURI).href;
    }

    // ===== Level 4: 완전 붕괴 =====

    /**
     * 전체 화면 강한 글리치 (흔들림 + 색수차 + 노이즈)
     */
    async heavyGlitch(duration = 1000) { var __oc5, __oc6, __oc7;
        if (window.NevergradPixiGlitch) window.NevergradPixiGlitch.pulseHeavy(duration);
        if (!this.overlay) return;
        const gameScreen = document.getElementById('game-screen');
        const animated = (((__oc6 = (__oc5 = window.NevergradMotion) === null || __oc5 === void 0 ? void 0 : __oc5.screenNoise) === null || __oc6 === void 0 ? void 0 : __oc6.call(__oc5, this.overlay, duration, true, gameScreen)));
        if (animated) return animated;
        this.overlay.classList.remove('hidden');
        this.overlay.classList.add('heavy-glitch');

        (((__oc7 = document.getElementById('game-screen')) === null || __oc7 === void 0 ? void 0 : __oc7.classList.add('screen-shake')));

        return new Promise(resolve => {
            this._later(() => { var __oc8;
                this.overlay.classList.add('hidden');
                this.overlay.classList.remove('heavy-glitch');
                (((__oc8 = document.getElementById('game-screen')) === null || __oc8 === void 0 ? void 0 : __oc8.classList.remove('screen-shake')));
                resolve();
            }, duration);
        });
    }

    /**
     * 대화창 밖에서 유령 텍스트가 떠오르는 연출
     */
    ghostText(text, x, y, duration = 2000) { var __oc9;
        const ghost = document.createElement('div');
        ghost.className = 'ghost-text';
        ghost.textContent = text;
        ghost.style.left = `${x}%`;
        ghost.style.top = `${y}%`;

        (((__oc9 = document.getElementById('game-screen')) === null || __oc9 === void 0 ? void 0 : __oc9.appendChild(ghost)));

        this._later(() => ghost.remove(), duration);
    }

    /**
     * Day 1~3 거울 상시 김 서림 (SCENARIO.md 5432)
     * 거울 씬 진입 시 호출, 씬 변경 시 자동 제거
     */
    showMirrorFog() { var __oc10;
        if (this._mirrorFogEl) return;
        const el = document.createElement('div');
        el.id = 'mirror-fog-overlay';
        el.className = 'mirror-fog-overlay';
        (((__oc10 = document.getElementById('game-screen')) === null || __oc10 === void 0 ? void 0 : __oc10.appendChild(el)));
        // next tick에 active 추가 (transition 트리거)
        requestAnimationFrame(() => el.classList.add('active'));
        this._mirrorFogEl = el;
    }

    hideMirrorFog() {
        if (!this._mirrorFogEl) return;
        const el = this._mirrorFogEl;
        this._mirrorFogEl = null;
        el.classList.remove('active');
        this._later(() => el.remove(), 800);
    }

    /**
     * 선택지가 강제로 하나만 남는 연출
     * 다른 선택지들이 하나씩 사라지거나 같은 텍스트로 바뀜
     */
    async forceChoice(buttons, forcedIndex) { var __oc11;
        const forcedText = (((__oc11 = buttons[forcedIndex]) === null || __oc11 === void 0 ? void 0 : __oc11.textContent));
        if (!forcedText) return;

        for (let i = 0; i < buttons.length; i++) {
            if (i !== forcedIndex) {
                await this._sleep(500);
                buttons[i].textContent = this.corruptText(buttons[i].textContent, 0.5);
                await this._sleep(300);
                buttons[i].textContent = forcedText;
                buttons[i].classList.add('forced-choice');
            }
        }
    }

    // ===== 약물 후유증 =====

    /**
     * 리인의 음료를 마신 뒤 발생하는 시야 흐림 + 짧은 블랙아웃
     * Day 4~5 타이머 선택지 직전에 발동하여 반응 시간을 실질적으로 감소
     */
    drugBlur(duration = 500) {
        if (window.NevergradPixiGlitch) window.NevergradPixiGlitch.pulseDrug(duration);
        if (!this.overlay) return;
        this.overlay.classList.remove('hidden');
        this.overlay.classList.add('drug-blur');

        return new Promise(resolve => {
            this._later(() => {
                this.overlay.classList.add('hidden');
                this.overlay.classList.remove('drug-blur');
                resolve();
            }, duration);
        });
    }

    // ===== 약물 텍스트 오염 =====

    /**
     * 내레이션 텍스트에 간헐적 Zalgo 노이즈 삽입
     * 핵심 대사(캐릭터 이름이 있는 대사)는 오염하지 않음
     */
    drugTextCorrupt(textEl, intensity = 0.05) {
        if (!textEl) return;
        const original = textEl.textContent;
        const zalgoChars = ['\u0300', '\u0301', '\u0302', '\u0303', '\u0304',
                           '\u0305', '\u0306', '\u0307', '\u0308', '\u030A',
                           '\u030B', '\u030C', '\u030D', '\u030E', '\u030F'];

        const chars = [...original];
        for (let i = 0; i < chars.length; i++) {
            if (Math.random() < intensity && chars[i] !== ' ' && chars[i] !== '*') {
                const numZalgo = Math.floor(Math.random() * 3) + 1;
                for (let j = 0; j < numZalgo; j++) {
                    chars[i] += zalgoChars[Math.floor(Math.random() * zalgoChars.length)];
                }
            }
        }

        textEl.textContent = chars.join('');
        textEl.classList.add('drug-text-corrupt');

        // 0.5초 후 원래 텍스트로 복구
        this._later(() => {
            textEl.textContent = original;
            textEl.classList.remove('drug-text-corrupt');
        }, 500);
    }

    /**
     * 선택지 버튼에 물결 효과 적용
     */
    choiceWave(buttons) {
        buttons.forEach((btn, i) => {
            btn.classList.add('choice-wave');
            btn.style.animationDelay = `${i * 0.3}s`;
        });
    }

    /**
     * 선택지 위장 — 1초간 다른 선택지 텍스트로 표시 후 복구
     */
    choiceDisguise(buttons) {
        if (buttons.length < 2) return;
        const targetIdx = Math.floor(Math.random() * buttons.length);
        const otherIdx = (targetIdx + 1) % buttons.length;
        const original = buttons[targetIdx].textContent;

        buttons[targetIdx].textContent = buttons[otherIdx].textContent;
        buttons[targetIdx].classList.add('choice-disguise');

        this._later(() => {
            buttons[targetIdx].textContent = original;
            buttons[targetIdx].classList.remove('choice-disguise');
        }, 1000);
    }

    // ===== 가짜 권한 모달 =====

    /**
     * 스마트폰 앱 권한 허용 모달을 표시하고 자동으로 '항상 허용' 클릭
     * Day 2 안전 앱 설치 장면에서 사용
     */
    showFakePermissionModal(appName = null) {
        const copy = this._pickLocalized({
            ko: {
                appName: '해돋이 안전 앱',
                title: '"{appName}" 앱이 기기의 위치 정보에 접근하도록 허용하시겠습니까?',
                desc: '앱을 사용하지 않을 때도 위치 정보에 접근합니다.',
                allow: '항상 허용',
                whileUsing: '앱 사용 중에만 허용',
                deny: '허용 안 함'
            },
            en: {
                appName: 'Student Safety',
                title: 'Allow "{appName}" to access this device\'s location?',
                desc: 'This app uses location even when you are not using it.',
                allow: 'Always Allow',
                whileUsing: 'Allow While Using App',
                deny: "Don't Allow"
            },
            ja: {
                appName: '学生安全',
                title: '"{appName}"がこの端末の位置情報へアクセスすることを許可しますか？',
                desc: 'このアプリは使用中でない間も位置情報を使用します。',
                allow: '常に許可',
                whileUsing: 'アプリ使用中のみ許可',
                deny: '許可しない'
            },
            es: {
                appName: 'Seguridad Estudiantil',
                title: '¿Permitir que "{appName}" acceda a la ubicación de este dispositivo?',
                desc: 'Esta app usa la ubicación incluso cuando no la estás usando.',
                allow: 'Permitir siempre',
                whileUsing: 'Permitir al usar la app',
                deny: 'No permitir'
            },
            fr: {
                appName: 'Sécurité Étudiante',
                title: 'Autoriser "{appName}" à accéder à la position de cet appareil ?',
                desc: "Cette application utilise la position même lorsque vous ne l'utilisez pas.",
                allow: 'Toujours autoriser',
                whileUsing: "Autoriser pendant l'utilisation",
                deny: 'Ne pas autoriser'
            },
            de: {
                appName: 'Schülersicherheit',
                title: 'Darf "{appName}" auf den Standort dieses Geräts zugreifen?',
                desc: 'Diese App verwendet den Standort auch dann, wenn du sie nicht benutzt.',
                allow: 'Immer erlauben',
                whileUsing: 'Beim Verwenden erlauben',
                deny: 'Nicht erlauben'
            },
            pt: {
                appName: 'Segurança Estudantil',
                title: 'Permitir que "{appName}" acesse a localização deste dispositivo?',
                desc: 'Este app usa a localização mesmo quando você não está usando.',
                allow: 'Permitir sempre',
                whileUsing: 'Permitir ao usar o app',
                deny: 'Não permitir'
            },
            zh: {
                appName: '学生安全',
                title: '是否允许“{appName}”App访问此设备的位置信息？',
                desc: '此App在不使用期间也会使用位置信息。',
                allow: '始终允许',
                whileUsing: '仅在使用App期间允许',
                deny: '不允许'
            }
        ,
            'zh-tw': {
                appName: '學生安全',
                title: '是否允許“{appName}”App訪問此裝置的位置資訊？',
                desc: '此App在不使用期間也會使用位置資訊。',
                allow: '始終允許',
                whileUsing: '僅在使用App期間允許',
                deny: '不允許'
            }
        });
        const displayName = appName || copy.appName;
        const modal = document.createElement('div');
        modal.className = 'fake-permission-modal';
        modal.innerHTML = `
            <div class="modal-title"></div>
            <div class="modal-desc"></div>
            <div class="modal-buttons">
                <button class="modal-btn allow"></button>
                <button class="modal-btn deny"></button>
                <button class="modal-btn deny"></button>
            </div>
        `;
        modal.querySelector('.modal-title').textContent = String(copy.title.replace('{appName}', displayName));
        modal.querySelector('.modal-desc').textContent = String(copy.desc);
        const btns = modal.querySelectorAll('.modal-btn');
        if (btns[0]) btns[0].textContent = String(copy.allow);
        if (btns[1]) btns[1].textContent = String(copy.whileUsing);
        if (btns[2]) btns[2].textContent = String(copy.deny);

        document.body.appendChild(modal);

        // 1.5초 후 자동으로 '항상 허용' 클릭
        this._later(() => {
            const allowBtn = modal.querySelector('.modal-btn.allow');
            if (allowBtn) {
                allowBtn.classList.add('auto-click');
                this._later(() => {
                    modal.style.animation = 'modal-appear 0.2s ease reverse forwards';
                    this._later(() => modal.remove(), 200);
                }, 400);
            }
        }, 1500);
    }

    // ===== 브라우저 메타 기믹 =====

    /**
     * 브라우저 탭 제목을 게임 진행 상태에 따라 변경
     * Day 3 밤 이후: 탭을 벗어나면 캐릭터가 인지하는 연출
     *
     * 사용법: glitchSystem.initTabGimmick(stateManager)
     * Day 3 밤 장르 전환 트리거 시 호출
     */
    initTabGimmick(state) {
        if (this._tabGimmickActive) return;
        this._tabGimmickActive = true;
        this._originalTitle = document.title;
        this._tabMessages = this._pickLocalized({
            ko: ['어디 가?', '보고 있어.', '{name}, 돌아와.', '도망칠 수 없어.', '나 두고 가지 마.', '왜 자꾸 다른 데 봐?'],
            en: ['Where are you going?', "...I'm watching.", '{name}, come back.', "You can't run.", "Don't leave me here.", 'Why do you keep looking away?'],
            ja: ['どこへ行くの？', '...見てるよ。', '{name}、戻ってきて。', '逃げられないよ。', '私を置いていかないで。', 'どうして何度もよそを見るの？'],
            es: ['¿A dónde vas?', '...Te estoy mirando.', '{name}, vuelve.', 'No puedes escapar.', 'No me dejes aquí.', '¿Por qué sigues mirando a otro lado?'],
            fr: ['Où vas-tu ?', '...Je te regarde.', '{name}, reviens.', 'Tu ne peux pas fuir.', 'Ne me laisse pas ici.', 'Pourquoi regardes-tu ailleurs ?'],
            de: ['Wohin gehst du?', '...Ich sehe dich.', '{name}, komm zurück.', 'Du kannst nicht weglaufen.', 'Lass mich nicht hier.', 'Warum siehst du immer wieder weg?'],
            pt: ['Para onde você vai?', '...Estou olhando.', '{name}, volte.', 'Você não pode fugir.', 'Não me deixe aqui.', 'Por que continua olhando para outro lugar?'],
            zh: ['你去哪儿？', '……我在看着你。', '{name}，回来。', '你逃不掉的。', '别丢下我。', '为什么总是看别处？']
        ,
            'zh-tw': ['你去哪裡？', '……我在看著你。', '{name}，回來。', '你逃不掉的。', '別丟下我。', '為什麼總是看別處？']
        });
        this._tabMsgIndex = 0;

        this._onVisibilityChange = () => {
            if (!this._tabGimmickActive) return;

            if (document.hidden) {
                // 탭을 떠날 때 — 메시지 순환
                const msg = this._tabMessages[this._tabMsgIndex % this._tabMessages.length];
                const name = ((state === null || state === void 0 ? void 0 : state.playerName)) || '';
                document.title = msg.replace('{name}', name);
                this._tabMsgIndex++;
            } else {
                // 탭으로 돌아올 때 — 잠깐 유지 후 복구
                this._later(() => {
                    document.title = this._originalTitle;
                }, 1500);
            }
        };
        this.tabLifecycle.listen(document, 'visibilitychange', this._onVisibilityChange);
    }

    /**
     * 탭 기믹 해제 (엔딩 도달 시)
     */
    stopTabGimmick() { var __oc12, __oc13;
        this._tabGimmickActive = false;
        document.title = this._originalTitle || this._pickLocalized({
            ko: '졸업하지 못한 교실',
            en: 'The Classroom That Never Graduates',
            ja: '卒業できない教室',
            es: 'El Aula Sin Graduación',
            fr: 'La classe sans diplôme',
            de: 'Das Klassenzimmer ohne Abschluss',
            pt: 'A Sala de Aula Sem Formatura',
            zh: '无法毕业的教室'
        ,
            'zh-tw': '無法畢業的教室'
        });
        (((__oc13 = (__oc12 = this.tabLifecycle) === null || __oc12 === void 0 ? void 0 : __oc12.dispose) === null || __oc13 === void 0 ? void 0 : __oc13.call(__oc12)));
        this.tabLifecycle = this.lifecycle.createScope('tab');
        this._onVisibilityChange = null;
    }

    resetSession() { var __oc14, __oc15, __oc16, __oc17;
        if (window.NevergradPixiGlitch) window.NevergradPixiGlitch.reset();
        (((__oc15 = (__oc14 = this.effectLifecycle) === null || __oc14 === void 0 ? void 0 : __oc14.dispose) === null || __oc15 === void 0 ? void 0 : __oc15.call(__oc14)));
        this.effectLifecycle = this.lifecycle.createScope('effects');
        this.stopTabGimmick();
        (((__oc16 = this.overlay) === null || __oc16 === void 0 ? void 0 : __oc16.classList.add('hidden')));
        (((__oc17 = this.overlay) === null || __oc17 === void 0 ? void 0 : __oc17.classList.remove('noise')));
        document.querySelectorAll('.glitch-ghost, .fake-permission-modal, .screen-noise-overlay, .early-escape-white, .skip-dejavu-text, #ng-plus-empty-frame')
            .forEach(element => element.remove());
        this.active = false;
    }

    dispose() { var __oc18, __oc19;
        this.resetSession();
        (((__oc19 = (__oc18 = this.lifecycle) === null || __oc18 === void 0 ? void 0 : __oc18.dispose) === null || __oc19 === void 0 ? void 0 : __oc19.call(__oc18)));
    }

    /**
     * 콘솔 이스터에그 — 설화의 숨겨진 메시지
     * 게임 시작 시 호출하면 개발자 도구 콘솔에 메시지가 남음
     *
     * Day별로 다른 메시지가 표시되며,
     * Day 3 이후부터 설화의 경고가 나타남
     */
    initConsoleEasterEgg(day) {
        // 기본 스타일
        const ghostStyle = 'color: #c8a2c8; font-size: 14px; font-style: italic; text-shadow: 0 0 5px #c8a2c8;';
        const warnStyle = 'color: #ff4444; font-size: 12px; font-weight: bold;';
        const dimStyle = 'color: #666; font-size: 11px;';
        const copy = this._pickLocalized({
            ko: {
                title: '졸업하지 못한 교실',
                watched: '\n누군가 이쪽을 보고 있다.',
                warningBox: '\n' +
                    '██████████████████████████████████████\n' +
                    '█                                    █\n' +
                    '█   도망쳐.                           █\n' +
                    '█   이 학교에서 나가.                   █\n' +
                    '█   닷새뿐이야.                        █\n' +
                    '█                                    █\n' +
                    '█               — 이설화              █\n' +
                    '█                                    █\n' +
                    '██████████████████████████████████████',
                protocol: '\n[경고] 피험자 #13 — 기억 재구성 프로토콜 진행 중',
                date: '처리 예정 시각: 5일차 23:00',
                exit: '\n구관 3층. 비상구. 그 길로 나가.',
                remember: '나를 기억해 줘.'
            },
            en: {
                title: 'The Classroom That Never Graduates',
                watched: '\n...Someone is watching this place.',
                warningBox: '\n' +
                    '██████████████████████████████████████\n' +
                    '█                                    █\n' +
                    '█   ...Run.                           █\n' +
                    '█   Get out of this school.           █\n' +
                    '█   Five days.                        █\n' +
                    '█                                    █\n' +
                    '█              - Lee Seolhwa          █\n' +
                    '█                                    █\n' +
                    '██████████████████████████████████████',
                protocol: '\n[WARNING] Subject #13 - memory reconstruction protocol in progress',
                date: 'Scheduled processing: Day 5 23:00',
                exit: '\nOld building, third floor. Emergency exit. ...Take that route.',
                remember: 'Remember me.'
            },
            ja: {
                title: '卒業できない教室',
                watched: '\n...誰かがここを見ている。',
                warningBox: '\n' +
                    '██████████████████████████████████████\n' +
                    '█                                    █\n' +
                    '█   ...逃げて。                       █\n' +
                    '█   この学校から出て。                 █\n' +
                    '█   5日間だよ。                       █\n' +
                    '█                                    █\n' +
                    '█              - イ・ソルファ          █\n' +
                    '█                                    █\n' +
                    '██████████████████████████████████████',
                protocol: '\n[警告] 被験者 #13 - 記憶再構成プロトコル進行中',
                date: '処理予定日: Day 5 23:00',
                exit: '\n旧校舎3階。非常口。...その道で出て。',
                remember: '私を覚えていて。'
            },
            es: {
                title: 'El Aula Sin Graduación',
                watched: '\n...Alguien está mirando este lugar.',
                warningBox: '\n' +
                    '██████████████████████████████████████\n' +
                    '█                                    █\n' +
                    '█   ...Corre.                         █\n' +
                    '█   Sal de esta escuela.              █\n' +
                    '█   Cinco días.                       █\n' +
                    '█                                    █\n' +
                    '█              - Lee Seolhwa          █\n' +
                    '█                                    █\n' +
                    '██████████████████████████████████████',
                protocol: '\n[ADVERTENCIA] Sujeto #13 - protocolo de reconstrucción de memoria en curso',
                date: 'Procesamiento programado: Day 5 23:00',
                exit: '\nEdificio antiguo, tercer piso. Salida de emergencia. ...Toma esa ruta.',
                remember: 'Recuérdame.'
            },
            fr: {
                title: 'La classe sans diplôme',
                watched: '\n...Quelqu’un observe cet endroit.',
                warningBox: '\n' +
                    '██████████████████████████████████████\n' +
                    '█                                    █\n' +
                    '█   ...Fuis.                          █\n' +
                    '█   Sors de cette école.              █\n' +
                    '█   Cinq jours.                       █\n' +
                    '█                                    █\n' +
                    '█              - Lee Seolhwa          █\n' +
                    '█                                    █\n' +
                    '██████████████████████████████████████',
                protocol: '\n[AVERTISSEMENT] Sujet #13 - protocole de reconstruction mémorielle en cours',
                date: 'Traitement prévu : Day 5 23:00',
                exit: '\nAncien bâtiment, troisième étage. Sortie de secours. ...Prends cette voie.',
                remember: 'Souviens-toi de moi.'
            },
            de: {
                title: 'Das Klassenzimmer ohne Abschluss',
                watched: '\n...Jemand beobachtet diesen Ort.',
                warningBox: '\n' +
                    '██████████████████████████████████████\n' +
                    '█                                    █\n' +
                    '█   ...Lauf.                          █\n' +
                    '█   Verlass diese Schule.             █\n' +
                    '█   Fünf Tage.                        █\n' +
                    '█                                    █\n' +
                    '█              - Lee Seolhwa          █\n' +
                    '█                                    █\n' +
                    '██████████████████████████████████████',
                protocol: '\n[WARNUNG] Subjekt #13 - Speicherrekonstruktionsprotokoll läuft',
                date: 'Geplante Verarbeitung: Day 5 23:00',
                exit: '\nAltes Gebäude, dritter Stock. Notausgang. ...Nimm diesen Weg.',
                remember: 'Erinnere dich an mich.'
            },
            pt: {
                title: 'A Sala de Aula Sem Formatura',
                watched: '\n...Alguém está observando este lugar.',
                warningBox: '\n' +
                    '██████████████████████████████████████\n' +
                    '█                                    █\n' +
                    '█   ...Corra.                         █\n' +
                    '█   Saia desta escola.                █\n' +
                    '█   Cinco dias.                       █\n' +
                    '█                                    █\n' +
                    '█              - Lee Seolhwa          █\n' +
                    '█                                    █\n' +
                    '██████████████████████████████████████',
                protocol: '\n[AVISO] Sujeito #13 - protocolo de reconstrução de memória em andamento',
                date: 'Processamento agendado: Day 5 23:00',
                exit: '\nPrédio antigo, terceiro andar. Saída de emergência. ...Siga por ali.',
                remember: 'Lembre-se de mim.'
            },
            zh: {
                title: '无法毕业的教室',
                watched: '\n有人正在看着这里。',
                warningBox: '\n' +
                    '██████████████████████████████████████\n' +
                    '█                                    █\n' +
                    '█   快逃。                            █\n' +
                    '█   离开这所学校。                     █\n' +
                    '█   只有五天。                        █\n' +
                    '█                                    █\n' +
                    '█               — 李雪花              █\n' +
                    '█                                    █\n' +
                    '██████████████████████████████████████',
                protocol: '\n[警告] 受试者 #13 — 记忆重构程序进行中',
                date: '预定处理时间：第5天 23:00',
                exit: '\n旧馆三楼。安全出口。从那条路出去。',
                remember: '请记住我。'
            }
        ,
            'zh-tw': {
                title: '無法畢業的教室',
                watched: '\n有人正在看著這裡。',
                warningBox: '\n' +
                    '██████████████████████████████████████\n' +
                    '█                                    █\n' +
                    '█   快逃。                            █\n' +
                    '█   離開這所學校。                     █\n' +
                    '█   只有五天。                        █\n' +
                    '█                                    █\n' +
                    '█               — 李雪花              █\n' +
                    '█                                    █\n' +
                    '██████████████████████████████████████',
                protocol: '\n[警告] 受試者 #13 — 記憶重構程式進行中',
                date: '預定處理時間：第5天 23:00',
                exit: '\n舊館三樓。安全出口。從那條路出去。',
                remember: '請記住我。'
            }
        });

        // 항상 표시되는 기본 메시지
        console.clear();
        console.log(`%c${copy.title}`, 'color: #ff6b9d; font-size: 20px; font-weight: bold;');
        console.log('%c© Project Nevergrad', dimStyle);

        if (day >= 2) {
            console.log(`%c${copy.watched}`, dimStyle);
        }

        if (day >= 3) {
            console.log(`%c${copy.warningBox}`, ghostStyle);
        }

        if (day >= 4) {
            console.log(`%c${copy.protocol}`, warnStyle);
            console.log(`%c${copy.date}`, warnStyle);
        }

        if (day >= 5) {
            console.log(`%c${copy.exit}`, ghostStyle);
            console.log(`%c${copy.remember}`, ghostStyle);
        }
    }

    // ===== 유틸 =====

    _sleep(ms) {
        return new Promise(resolve => this._later(resolve, ms));
    }
}
