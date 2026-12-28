/**
 * ============================================================================
 * GameEngine.js - 메인 게임 엔진
 * ============================================================================
 *
 * 모든 모듈을 조율하는 중앙 컨트롤러
 *
 * [i18n 구조]
 * - 시나리오 파일: 로직만 (배경, 분기, 스탯)
 * - i18n 파일: 텍스트만 (이름, 대사, 선택지)
 * - scene ID가 양쪽을 연결하는 키
 */

/**
 * 사용자 설정(BGM/SFX 볼륨, 텍스트 속도)을 localStorage에 영속화.
 * AudioManager / CONFIG.TYPING_SPEED 와 직접 연결.
 */
class SettingsManager {
    constructor(audio) {
        this.audio = audio;
        this.STORAGE_KEY = 'nevergrad:settings:v1';
        this.defaults = { volBgm: 0.5, volSfx: 0.8, textSpeed: 30 };
        this.values = { ...this.defaults };
        try {
            const raw = localStorage.getItem(this.STORAGE_KEY);
            if (raw) Object.assign(this.values, JSON.parse(raw));
        } catch (_) { /* 손상된 데이터는 기본값 사용 */ }
    }
    apply() { var __oc0;
        if ((((__oc0 = this.audio) === null || __oc0 === void 0 ? void 0 : __oc0.setVolume))) {
            this.audio.setVolume('bgm', this.values.volBgm);
            this.audio.setVolume('sfx', this.values.volSfx);
        }
        if (typeof CONFIG !== 'undefined') {
            CONFIG.TYPING_SPEED = this.values.textSpeed;
        }
    }
    set(key, value) {
        this.values[key] = value;
        try { localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.values)); }
        catch (_) {}
        this.apply();
    }
    reset() {
        this.values = { ...this.defaults };
        try { localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.values)); }
        catch (_) {}
        this.apply();
    }
}

class GameEngine {
    constructor(lifecycle = null) {
        const LifecycleCtor = globalThis.LifecycleManager;
        if (!lifecycle && typeof LifecycleCtor !== 'function') {
            throw new ReferenceError(
                'LifecycleManager is not defined on globalThis; ensure LifecycleManager.js loaded before GameEngine boot'
            );
        }
        this.lifecycle = lifecycle || new LifecycleCtor('game');
        this.runLifecycle = this.lifecycle.createScope('run');
        this.sceneLifecycle = this.runLifecycle.createScope('scene');
        this.state = new StateManager();
        this.save = new SaveManager(this.state);
        this.i18n = new I18nManager();
        this.renderer = new SceneRenderer();
        this.audio = new AudioManager(this.lifecycle.createScope('audio'));
        this.dialogue = new DialogueSystem();
        this.dialogue.audio = this.audio;
        this.dialogue.isPaused = () => this._isGameplayPaused();
        this.renderer.onBackgroundChange = src => { this.state.currentBackground = src; };
        this.choices = new ChoiceSystem(this);
        this.choiceAdvanced = typeof ChoiceSystemAdvanced !== 'undefined'
            ? new ChoiceSystemAdvanced(this)
            : null;
        this.glitch = new GlitchSystem(this.lifecycle.createScope('glitch'));

        this.currentSceneData = null;
        this.isTransitioning = false;
        this._clickLocked = false;
        this._effectClickLockToken = null;

        // Quick menu state
        this.isAutoMode = false;
        this.isSkipMode = false;
        this._autoTimer = null;
        this._autoAdvanceTimer = null;
        this._skipTimer = null;

        // Backlog
        this.backlog = [];
        this._overlayReturnFocus = new Map();

        // CAGE END 상태
        this._cageMode = false;
        this._cageClickCount = 0;
        this._cagePool = [];
        this._cageRepeatEffects = {};
        this._cageSeaVariants = {};
        this._cagePoolIndex = 0;
        this._cageExitBtn = null;
    }

    async init() {
        // 오디오 시스템 초기화
        this.audio.init();
        this.renderer.audio = this.audio;

        // 사용자 설정 로드 + AudioManager·CONFIG.TYPING_SPEED 적용
        this.settings = new SettingsManager(this.audio);
        this.settings.apply();

        // 언어 감지: 명시적 쿼리 → 언어별 셸 → 문서 언어 → 브라우저 언어.
        // 루트 문서는 한국어 셸이므로 브라우저 locale이 UI를 임의로 바꾸면 안 된다.
        const urlLang = new URLSearchParams(location.search).get('lang');
        const requestedLang = urlLang
            || window.__NEVERGRAD_LANG__
            || document.documentElement.lang
            || navigator.language
            || 'ko';
        const rawLang = String(requestedLang).trim().toLowerCase().replace(/_/g, '-');
        const lang = /^zh-(?:tw|hk|mo|hant)\b/.test(rawLang)
            ? 'zh-tw'
            : rawLang.startsWith('pt')
                ? 'pt'
                : rawLang.slice(0, 2);
        const supported = Object.keys(I18nManager.LANGUAGES);
        this.i18n.setLanguage(supported.includes(lang) ? lang : 'ko');

        // 텍스트 로드
        await this.i18n.loadAll();
        this.i18n.onRecovered = () => { var __oc1;
            if (!this._waitingForText || !this.currentSceneData) return;
            if (!(((__oc1 = document.getElementById('game-screen')) === null || __oc1 === void 0 ? void 0 : __oc1.classList.contains('active')))) return;
            this._loadScene(this.state.currentScene);
        };

        // HTML lang 속성 및 UI 텍스트 동적 적용
        this._applyUILocale();

        this._bindTitleScreen();
        this._bindGameScreen();
        this._bindPauseMenu();
        this._bindSettings();
        this._bindQuickMenu();
        this._bindBacklog();
        this._bindOverlayKeyboard();

        const continueBtn = document.getElementById('btn-continue');
        if (continueBtn) continueBtn.disabled = !this.save.hasSaveData();
    }

    /**
     * UI 텍스트를 현재 언어로 적용 (HTML lang, title, meta, 버튼 등)
     */
    _applyUILocale() { var __oc2;
        const ui = (key) => this.i18n.getUI(key);

        // <html lang>
        document.documentElement.lang = this.i18n.currentLang === 'zh-tw'
            ? 'zh-TW'
            : this.i18n.currentLang === 'zh'
                ? 'zh-CN'
                : this.i18n.currentLang;

        // <title>, <meta description>
        document.title = ui('metaTitle');
        const metaDesc = document.querySelector('meta[name="description"]');
        if (metaDesc) metaDesc.content = ui('metaDesc');

        // 타이틀 화면
        const titleEl = document.querySelector('.title-text');
        const subtitleEl = document.querySelector('.title-subtitle');
        if (titleEl) titleEl.textContent = ui('title');
        if (subtitleEl) subtitleEl.textContent = ui('subtitle');

        // 백로그 타이틀
        const backlogTitle = document.querySelector('.backlog-title');
        if (backlogTitle) backlogTitle.textContent = ui('backlogTitle') || 'Backlog';

        // 메뉴 버튼
        const btnMap = {
            'btn-new-game': 'newGame', 'btn-continue': 'continue', 'btn-gallery': 'gallery',
            'btn-start': 'start', 'btn-save': 'save', 'btn-load': 'load',
            'btn-backlog': 'backlogTitle',
            'btn-settings': 'settings', 'btn-title': 'toTitle', 'btn-resume': 'resume',
            'ft-send': 'ftSend',
            'settings-title': 'settings',
            'settings-bgm-label': 'settingsBgm', 'settings-sfx-label': 'settingsSfx',
            'settings-text-speed-label': 'settingsTextSpeed',
            'settings-fullscreen-label': 'settingsFullscreen',
            'settings-reset': 'settingsReset'
        };
        for (const [id, key] of Object.entries(btnMap)) {
            const el = document.getElementById(id);
            if (el) el.textContent = ui(key);
        }

        const dialogueBox = document.getElementById('dialogue-box');
        if (dialogueBox) dialogueBox.setAttribute('aria-label', ui('advanceDialogue'));
        const pauseMenu = document.getElementById('pause-menu');
        if (pauseMenu) pauseMenu.setAttribute('aria-label', ui('menu'));
        for (const id of ['settings-close', 'backlog-close', 'sl-close']) {
            (((__oc2 = document.getElementById(id)) === null || __oc2 === void 0 ? void 0 : __oc2.setAttribute('aria-label', ui('close'))));
        }
        // 풀스크린 토글 ON/OFF 라벨은 현재 상태에 따라
        if (typeof this._refreshFullscreenLabel === 'function') this._refreshFullscreenLabel();

        // 이름 입력 화면
        const namePrompt = document.querySelector('.name-prompt');
        const nameInput = document.getElementById('player-name-input');
        if (namePrompt) namePrompt.textContent = ui('namePrompt');
        if (nameInput) nameInput.placeholder = ui('namePlaceholder');

        // 갤러리 화면
        const galleryTitle = document.querySelector('.gallery-title');
        const galleryBack = document.getElementById('gallery-back');
        const galleryProgressLabel = document.querySelector('.gallery-progress-label');
        if (galleryTitle) galleryTitle.textContent = ui('galleryTitle');
        if (galleryBack) galleryBack.textContent = ui('galleryBack');
        if (galleryProgressLabel) galleryProgressLabel.textContent = ui('galleryProgress');
    }

    // ===== Title Screen =====

    _bindTitleScreen() { var __oc3, __oc4;
        this._rememberNevergradIfPlayed();
        // NG+ 타이틀 화면 변조 (SCENARIO.md 5002-5012)
        if (this.glitchAdvanced && this.save.isNewGamePlus()) {
            this.glitchAdvanced.applyNGPlusTitleCorruption(this.save);
            this.glitchAdvanced.applyNGPlusTitleBGM(this.audio);
        }

        (((__oc3 = document.getElementById('btn-new-game')) === null || __oc3 === void 0 ? void 0 : __oc3.addEventListener('click', () => {
        var __oc203;
        (((__oc203 = this.audio) === null || __oc203 === void 0 ? void 0 : __oc203.playUIClick()));
        // 모바일 풀스크린 진입 (유저 제스처 필요)
        const fullscreen = typeof requestMobileFullscreen === 'function' ? requestMobileFullscreen() : null;
        const input = document.getElementById('player-name-input');
        const focusName = () => {
            var __oc204;
            if (!(((__oc204 = document.getElementById('name-screen')) === null || __oc204 === void 0 ? void 0 : __oc204.classList.contains('active'))))
                return;
            const active = document.activeElement;
            if (active === document.body || active === input || ((active === null || active === void 0 ? void 0 : active.id)) === 'btn-new-game')
                ((input === null || input === void 0 ? void 0 : input.focus({ preventScroll: true })));
        };
        this._showScreen('name-screen', focusName);
        if (input && !input.value && this._crossingName)
            input.value = this._crossingName;
        focusName();
        Promise.resolve(fullscreen).then(focusName, () => { });
        this._attachNameScreenKBAvoidance();
    })));

        (((__oc4 = document.getElementById('btn-continue')) === null || __oc4 === void 0 ? void 0 : __oc4.addEventListener('click', async () => {
        var __oc204;
        (((__oc204 = this.audio) === null || __oc204 === void 0 ? void 0 : __oc204.playUIClick()));
        // 모바일 풀스크린 진입 (유저 제스처 필요)
        if (typeof requestMobileFullscreen === 'function')
            requestMobileFullscreen();
        this._prepareNewRun();
        if (!this.save.load()) {
            const continueBtn = document.getElementById('btn-continue');
            if (continueBtn)
                continueBtn.disabled = true;
            this.showSaveToast(this.i18n.getUI('loadFailed') || 'Unable to load save data');
            return;
        }
        this.state.resumeRun();
        this._restorePresentation();
        this._endingReached = false;
        this._applyCrossoverFlags();
        if (this.save.isNewGamePlus()) {
            this.state.setFlag('new_game_plus');
            const prevChoco = this.save.getPreviousChoice && this.save.getPreviousChoice('day1_choco_choice');
            if (prevChoco && prevChoco.index === 2) this.state.setFlag('chose_strawberry');
        }
        this.glitch.initConsoleEasterEgg(this.state.currentDay);
        if (this.state.currentDay >= 4)
            this.glitch.initTabGimmick(this.state);
        // 이미지 프리로드 후 게임 화면 표시
        if (this._preloadImages) {
            await this._preloadImages('game-screen', this.state.currentScene);
        }
        else {
            this._showScreen('game-screen');
        }
        this._loadScene(this.state.currentScene);
    })));

        const nameInput = document.getElementById('player-name-input');
        const startButton = document.getElementById('btn-start');

        if (nameInput) {
            nameInput.required = true;
            nameInput.autocomplete = 'nickname';
            nameInput.enterKeyHint = 'go';
            nameInput.setAttribute('aria-required', 'true');
            nameInput.addEventListener('input', () => {
                nameInput.removeAttribute('aria-invalid');
            });
            nameInput.addEventListener('keydown', event => {
                if (event.key !== 'Enter' || event.repeat || event.isComposing) return;
                event.preventDefault();
                ((startButton === null || startButton === void 0 ? void 0 : startButton.click()));
            });
        }

        ((startButton === null || startButton === void 0 ? void 0 : startButton.addEventListener('click', async () => {
        var __oc205;
        (((__oc205 = this.audio) === null || __oc205 === void 0 ? void 0 : __oc205.playUIClick()));
        const name = ((nameInput === null || nameInput === void 0 ? void 0 : nameInput.value.normalize('NFC').trim()));
        if (!this._validPlayerName(name)) {
            ((nameInput === null || nameInput === void 0 ? void 0 : nameInput.setAttribute('aria-invalid', 'true')));
            window.alert(this.i18n.getUI('invalidPlayerName'));
            ((nameInput === null || nameInput === void 0 ? void 0 : nameInput.focus()));
            return;
        }
        this._detachNameScreenKBAvoidance();
        this._prepareNewRun();
        this.state.startNewRun();
        this.state.playerName = this._sanitizeName(name);
        this.state.currentDay = 1;
        this.state.currentSlot = "morning";
        this.state.currentScene = "day1_opening_1";
        this._endingReached = false;
        this._applyCrossoverFlags();
        if (this.save.isNewGamePlus()) {
            this.state.setFlag('new_game_plus');
            const prevChoco = this.save.getPreviousChoice && this.save.getPreviousChoice('day1_choco_choice');
            if (prevChoco && prevChoco.index === 2) this.state.setFlag('chose_strawberry');
        }
        this.glitch.initConsoleEasterEgg(1);
        // 이미지 프리로드 후 게임 화면 표시
        if (this._preloadImages) {
            await this._preloadImages('game-screen', 'day1_opening_1');
        }
        else {
            this._showScreen('game-screen');
        }
        this._loadScene("day1_opening_1");
    })));

        this._bindArchiveButton();
    }

    _redirectToCupidGate(nextSceneId = null, options = {}) { var __oc5, __oc6, __oc7;
        try {
            if (typeof screen !== 'undefined' && screen.orientation && typeof screen.orientation.unlock === 'function') {
                screen.orientation.unlock();
            }
        } catch (_) {}
        const lang = (((__oc5 = this.i18n) === null || __oc5 === void 0 ? void 0 : __oc5.currentLang)) || 'ko';
        const page = {
            ko: '/',
            en: '/index-en',
            ja: '/index-ja',
            es: '/index-es',
            fr: '/index-fr',
            de: '/index-de',
            pt: '/index-pt',
            zh: '/index-zh',
            'zh-tw': '/index-zh-tw'
        }[lang] || '/';
        const targetUrl = `https://cupid.archerlab.dev${page}?gate=1`;
        this._stopAuto();
        this._stopSkip();
        if (options && options.immediate && window.CrossWorld && typeof window.CrossWorld.departSequence === 'function') {
            window.CrossWorld.departSequence({
                world: 'cupid',
                lang,
                name: this.state.playerName,
                url: targetUrl,
                frames: [
                    { image: resolveNevergradAssetUrl('assets/images/background/cg_riin_two_pills_casual.webp'), captionIndex: 19, fx: 'bloom' },
                    { image: resolveNevergradAssetUrl('assets/images/background/cross_to_cupid.webp'), captionIndex: 20, fx: 'bloom' },
                    { image: resolveNevergradAssetUrl('assets/images/background/cg_gate_bloom.webp'), captionIndex: 21 }
                ],
                save: () => {
                    try {
                        if (this.state && typeof this.state.setFlags === 'function') {
                            this.state.setFlags(['caught_by_riin', 'crossed_to_cupid']);
                        }
                        if (this.state) {
                            this.state.currentScene = nextSceneId || 'day5_lunch_end';
                            this.state.currentSlot = 'lunch';
                        }
                        this._markNevergradPlayed();
                        return this.save.save();
                    } catch (_) {
                        return false;
                    }
                },
                onLeave: () => { var __oc8, __oc9; return (
((__oc9 = (__oc8 = this.audio) === null || __oc8 === void 0 ? void 0 : __oc8.stopBGM) === null || __oc9 === void 0 ? void 0 : __oc9.call(__oc8))
); },
                onBeat: index => {
                    if (index === 1) this._crackleAndBuzz();
                }
            });
            return;
        }
        const crossingBGM = (((__oc7 = (__oc6 = this.audio) === null || __oc6 === void 0 ? void 0 : __oc6.getCurrentBGM) === null || __oc7 === void 0 ? void 0 : __oc7.call(__oc6)));
        if (!window.CrossWorld || typeof window.CrossWorld.show !== 'function') return;
        window.CrossWorld.show({
            departure: true, world: 'cupid', lang,
            image: resolveNevergradAssetUrl('assets/images/background/cg_gate_bloom.webp'),
            name: this.state.playerName,
            url: targetUrl,
            save: () => { this._markNevergradPlayed(); return this.save.save(); },
            onLeave: () => { var __oc8, __oc9; return (
((__oc9 = (__oc8 = this.audio) === null || __oc8 === void 0 ? void 0 : __oc8.stopBGM) === null || __oc9 === void 0 ? void 0 : __oc9.call(__oc8))
); },
            onReturn: () => { var __oc10, __oc11; return (
crossingBGM ? (((__oc11 = (__oc10 = this.audio) === null || __oc10 === void 0 ? void 0 : __oc10.playBGM) === null || __oc11 === void 0 ? void 0 : __oc11.call(__oc10, crossingBGM))) : undefined
); },
            onBack: () => { var __oc12;
                (((__oc12 = document.getElementById('dialogue-box')) === null || __oc12 === void 0 ? void 0 : __oc12.focus()));
                if (nextSceneId) this._loadScene(nextSceneId);
            }
        });
    }

    _pulseCrossGlitch(sceneId) { var __oc13;
        const screen = document.getElementById('bg-layer');
        if (!screen) return;
        const hit = sceneId === 'day5_lunch_pills_pink_2';
        screen.classList.remove('cross-glitch');
        if (!hit || (((__oc13 = window.matchMedia) === null || __oc13 === void 0 ? void 0 : __oc13.call(window, '(prefers-reduced-motion: reduce)').matches))) return;
        void screen.offsetWidth;
        screen.classList.add('cross-glitch');
        if (window.NevergradPixiGlitch) window.NevergradPixiGlitch.pulseCrossGlitch(550);
        this._crackleAndBuzz();
    }

    _crackleAndBuzz() { var __oc14, __oc15, __oc16, __oc17, __oc18;
        if ((((__oc14 = window.matchMedia) === null || __oc14 === void 0 ? void 0 : __oc14.call(window, '(prefers-reduced-motion: reduce)').matches))) return;
        try { (((__oc16 = (__oc15 = this.audio) === null || __oc15 === void 0 ? void 0 : __oc15.playStaticCrackle) === null || __oc16 === void 0 ? void 0 : __oc16.call(__oc15))); } catch (_) {}
        (((__oc18 = (__oc17 = this.deviceGimmick) === null || __oc17 === void 0 ? void 0 : __oc17.vibrate) === null || __oc18 === void 0 ? void 0 : __oc18.call(__oc17, [35, 40, 65])));
    }

    _markNevergradPlayed() {
        try {
            const host = location.hostname || '';
            const domain = (host === 'archerlab.dev' || host.endsWith('.archerlab.dev')) ? '; Domain=.archerlab.dev' : '';
            const secure = location.protocol === 'https:' ? '; Secure' : '';
            document.cookie = `nevergrad_played=1; Path=/; Max-Age=31536000; SameSite=Lax${domain}${secure}`;
        } catch (_) {}
    }

    _rememberNevergradIfPlayed() { var __oc19, __oc20, __oc21, __oc22;
        const meta = (((__oc20 = (__oc19 = this.save) === null || __oc19 === void 0 ? void 0 : __oc19.getMeta) === null || __oc20 === void 0 ? void 0 : __oc20.call(__oc19)));
        if ((((__oc22 = (__oc21 = this.save) === null || __oc21 === void 0 ? void 0 : __oc21.hasSaveData) === null || __oc22 === void 0 ? void 0 : __oc22.call(__oc21))) || (meta && meta.playCount > 0)) {
            this._markNevergradPlayed();
        }
    }

    _applyCrossoverFlags() { var __oc23, __oc24, __oc25, __oc26, __oc27;
        if (!(((__oc24 = (__oc23 = this.crossover) === null || __oc23 === void 0 ? void 0 : __oc23.hasPlayedCupid) === null || __oc24 === void 0 ? void 0 : __oc24.call(__oc23)))) return;
        this.state.setFlag('cupid_played');
        const heroine = (((__oc27 = (__oc26 = (__oc25 = this.crossover).getData) === null || __oc26 === void 0 ? void 0 : __oc26.call(__oc25)) === null || __oc27 === void 0 ? void 0 : __oc27.heroine));
        if (heroine) this.state.setFlag(`cupid_heroine_${heroine}`);
    }

    _bindArchiveButton() { var __oc28, __oc29, __oc30, __oc31;
        const meta = (((__oc29 = (__oc28 = this.save) === null || __oc28 === void 0 ? void 0 : __oc28.getMeta) === null || __oc29 === void 0 ? void 0 : __oc29.call(__oc28)));
        const unlocked = Array.isArray(meta?.endingsSeen)
            ? meta.endingsSeen.length > 0
            : Boolean(((__oc30 = this.save) === null || __oc30 === void 0 ? void 0 : __oc30.hasSeenEnding) && ['TRUE', 'ESCAPE', 'CAGE', 'COMPLICIT'].some(type => this.save.hasSeenEnding(type)));
        if (!unlocked) return;
        const menu = document.querySelector('#title-screen .title-menu');
        if (!menu) return;
        let btn = document.getElementById('btn-archive');
        const label = (((__oc31 = (__oc30 = this.i18n) === null || __oc30 === void 0 ? void 0 : __oc30.getUI) === null || __oc31 === void 0 ? void 0 : __oc31.call(__oc30, 'archiveServer'))) || 'Institute Server';
        if (!btn) {
            btn = document.createElement('button');
            btn.id = 'btn-archive';
            btn.type = 'button';
            btn.className = 'menu-btn';
            const gallery = document.getElementById('btn-gallery');
            if (gallery && gallery.parentElement === menu) gallery.insertAdjacentElement('afterend', btn);
            else menu.appendChild(btn);
            btn.addEventListener('click', () => {
                this._startArchive();
            });
        }
        btn.textContent = label;
    }

    async _startArchive() { var __oc32, __oc33, __oc34;
        (((__oc32 = this.audio) === null || __oc32 === void 0 ? void 0 : __oc32.playUIClick()));
        if (typeof requestMobileFullscreen === 'function') requestMobileFullscreen();
        this._prepareNewRun();
        this._archiveMode = true;
        if (!this.save.load()) this.state.startNewRun();
        this.state.currentDay = 5;
        this.state.currentSlot = 'night';
        this._endingReached = false;
        this._applyCrossoverFlags();
        this.state.setFlag('new_game_plus');
        (((__oc34 = (__oc33 = this.glitch) === null || __oc33 === void 0 ? void 0 : __oc33.initConsoleEasterEgg) === null || __oc34 === void 0 ? void 0 : __oc34.call(__oc33, 5)));
        if (this._preloadImages) {
            await this._preloadImages('game-screen', 'day5_xover_server_1');
        } else {
            this._showScreen('game-screen');
        }
        this._loadScene('day5_xover_server_1');
    }

    _prepareNewRun() { var __oc35, __oc36, __oc37, __oc38, __oc39, __oc40, __oc41, __oc42, __oc43, __oc44, __oc45, __oc46, __oc47, __oc48, __oc49, __oc50, __oc51, __oc52, __oc53, __oc54, __oc55, __oc56, __oc57, __oc58, __oc59, __oc60, __oc61, __oc62, __oc63, __oc64, __oc65, __oc66, __oc67, __oc68, __oc69, __oc70, __oc71, __oc72, __oc73, __oc74;
        (((__oc36 = (__oc35 = this.renderer) === null || __oc35 === void 0 ? void 0 : __oc35.cgTransition) === null || __oc36 === void 0 ? void 0 : __oc36.cancel()));
        this._waitingForCG = false;
        this._archiveMode = false;
        this._waitingForText = false;
        this._pendingDuplicateChoice = false;
        this._pendingForceChoice = null;
        this._pendingFlickerChoice = null;
        (((__oc38 = (__oc37 = this.dialogue) === null || __oc37 === void 0 ? void 0 : __oc37.cancel) === null || __oc38 === void 0 ? void 0 : __oc38.call(__oc37)));
        (((__oc40 = (__oc39 = this.glitch) === null || __oc39 === void 0 ? void 0 : __oc39.shiftTheme) === null || __oc40 === void 0 ? void 0 : __oc40.call(__oc39, 'romance')));
        this._currentBackgroundKey = null;
        document.querySelectorAll('.ending-title-overlay').forEach(el => el.remove());
        (((__oc41 = document.getElementById('quick-menu')) === null || __oc41 === void 0 ? void 0 : __oc41.classList.remove('cage-hidden')));
        (((__oc43 = (__oc42 = this.sceneLifecycle) === null || __oc42 === void 0 ? void 0 : __oc42.dispose) === null || __oc43 === void 0 ? void 0 : __oc43.call(__oc42)));
        (((__oc45 = (__oc44 = this.runLifecycle) === null || __oc44 === void 0 ? void 0 : __oc44.dispose) === null || __oc45 === void 0 ? void 0 : __oc45.call(__oc44)));
        this.runLifecycle = this.lifecycle.createScope('run');
        this.sceneLifecycle = this.runLifecycle.createScope('scene');
        (((__oc47 = (__oc46 = this.audio) === null || __oc46 === void 0 ? void 0 : __oc46.resetSession) === null || __oc47 === void 0 ? void 0 : __oc47.call(__oc46)));
        (((__oc49 = (__oc48 = this.glitch) === null || __oc48 === void 0 ? void 0 : __oc48.resetSession) === null || __oc49 === void 0 ? void 0 : __oc49.call(__oc48)));
        this._stopAuto();
        this._stopSkip();
        clearTimeout(this._autoAdvanceTimer);
        clearTimeout(this._clickLockTimer);
        this._autoAdvanceTimer = null;
        this._clickLockTimer = null;
        this._clickLocked = false;
        this._effectClickLockToken = null;

        (((__oc51 = (__oc50 = this.choices) === null || __oc50 === void 0 ? void 0 : __oc50.hide) === null || __oc51 === void 0 ? void 0 : __oc51.call(__oc50)));
        (((__oc53 = (__oc52 = this.choiceAdvanced) === null || __oc52 === void 0 ? void 0 : __oc52.reset) === null || __oc53 === void 0 ? void 0 : __oc53.call(__oc52)));
        (((__oc55 = (__oc54 = this.glitch) === null || __oc54 === void 0 ? void 0 : __oc54.stopTabGimmick) === null || __oc55 === void 0 ? void 0 : __oc55.call(__oc54)));
        (((__oc57 = (__oc56 = this.glitchAdvanced) === null || __oc56 === void 0 ? void 0 : __oc56.clearAll) === null || __oc57 === void 0 ? void 0 : __oc57.call(__oc56)));
        (((__oc59 = (__oc58 = this.renderer) === null || __oc58 === void 0 ? void 0 : __oc58.clearOverlays) === null || __oc59 === void 0 ? void 0 : __oc59.call(__oc58)));
        (((__oc61 = (__oc60 = this.renderer) === null || __oc60 === void 0 ? void 0 : __oc60.clearMediaOverlay) === null || __oc61 === void 0 ? void 0 : __oc61.call(__oc60)));
        (((__oc63 = (__oc62 = this.renderer) === null || __oc62 === void 0 ? void 0 : __oc62.clearCharacters) === null || __oc63 === void 0 ? void 0 : __oc63.call(__oc62)));
        (((__oc65 = (__oc64 = this.renderer) === null || __oc64 === void 0 ? void 0 : __oc64.setSilhouette) === null || __oc65 === void 0 ? void 0 : __oc65.call(__oc64, false)));
        (((__oc67 = (__oc66 = this.audio) === null || __oc66 === void 0 ? void 0 : __oc66.stopBGM) === null || __oc67 === void 0 ? void 0 : __oc67.call(__oc66, 0)));
        (((__oc69 = (__oc68 = this.audio) === null || __oc68 === void 0 ? void 0 : __oc68.stopSFX) === null || __oc69 === void 0 ? void 0 : __oc69.call(__oc68, null, 0)));
        (((__oc71 = (__oc70 = this.audio) === null || __oc70 === void 0 ? void 0 : __oc70.stopAmbient) === null || __oc71 === void 0 ? void 0 : __oc71.call(__oc70, 0)));

        this.currentSceneData = null;
        this.backlog = [];
        this._endingReached = false;
        this._cageMode = false;
        this._cageClickCount = 0;
        this._cagePool = [];
        this._cageRepeatEffects = {};
        this._cageSeaVariants = {};
        this._cagePoolIndex = 0;
        (((__oc73 = (__oc72 = this._cageExitBtn) === null || __oc72 === void 0 ? void 0 : __oc72.remove) === null || __oc73 === void 0 ? void 0 : __oc73.call(__oc72)));
        this._cageExitBtn = null;

        (((__oc74 = document.body) === null || __oc74 === void 0 ? void 0 : __oc74.classList.remove('ending-credit-mode')));
        const statEl = document.getElementById('stat-display');
        ((statEl === null || statEl === void 0 ? void 0 : statEl.classList.remove('stat-revealed', 'stat-peeling')));
    }

    async startGalleryReplay(sceneId) { var __oc75, __oc77, __oc78, __oc79, __oc80;
        if (this.isGalleryReplay || !(((__oc75 = SCENARIO[5]) === null || __oc75 === void 0 ? void 0 : __oc75[sceneId]))) return false;
        const snapshot = {
            state: this.state.serialize(),
            backlog: this.backlog.slice(),
            archiveMode: this._archiveMode,
            disabled: ['btn-save', 'btn-load'].map(id => { var __oc76; return (
[id, (((__oc76 = document.getElementById(id)) === null || __oc76 === void 0 ? void 0 : __oc76.disabled))]
); })
        };
        (((__oc77 = this.gallery) === null || __oc77 === void 0 ? void 0 : __oc77._closeModal()));
        (((__oc78 = this.gallery) === null || __oc78 === void 0 ? void 0 : __oc78._stopBgmPreview()));
        this._prepareNewRun();
        this._galleryReplaySnapshot = snapshot;
        this.isGalleryReplay = true;
        this.save.readOnly = true;
        this._archiveMode = true;
        this.state.currentDay = 5;
        this.state.currentSlot = 'night';
        this.state.mode = CONFIG.STAT_MODES.THRILLER;
        (((__oc80 = (__oc79 = this.glitch) === null || __oc79 === void 0 ? void 0 : __oc79.shiftTheme) === null || __oc80 === void 0 ? void 0 : __oc80.call(__oc79, 'thriller')));
        for (const [id] of snapshot.disabled) {
            const button = document.getElementById(id);
            if (button) button.disabled = true;
        }
        try {
            await this.i18n.loadDay(5);
            if (!this.isGalleryReplay) return false;
            if (this._preloadImages) await this._preloadImages('game-screen', sceneId);
            else this._showScreen('game-screen');
            if (!this.isGalleryReplay) return false;
            this._loadScene(sceneId);
            return true;
        } catch (error) {
            this._finishGalleryReplay();
            console.error('[Gallery replay] Unable to start scene:', sceneId, error);
            return false;
        }
    }

    _finishGalleryReplay() { var __oc81, __oc82, __oc83, __oc84;
        if (!this.isGalleryReplay) return;
        const snapshot = this._galleryReplaySnapshot;
        this._prepareNewRun();
        this.state.deserialize(snapshot.state);
        this.state.pauseRun();
        this.backlog = snapshot.backlog;
        this._archiveMode = snapshot.archiveMode;
        this.isGalleryReplay = false;
        this.save.readOnly = false;
        this._galleryReplaySnapshot = null;
        for (const [id, disabled] of snapshot.disabled) {
            const button = document.getElementById(id);
            if (button) button.disabled = !!disabled;
        }
        (((__oc82 = (__oc81 = this.glitch) === null || __oc81 === void 0 ? void 0 : __oc81.shiftTheme) === null || __oc82 === void 0 ? void 0 : __oc82.call(__oc81, snapshot.state.currentTheme || snapshot.state.mode)));
        (((__oc84 = (__oc83 = this.glitchAdvanced) === null || __oc83 === void 0 ? void 0 : __oc83.disableDay5NoiseFilter) === null || __oc84 === void 0 ? void 0 : __oc84.call(__oc83)));
        this.gallery.open();
    }

    // ===== Game Screen =====

    _bindGameScreen() { var __oc90;
        const dialogueBox = document.getElementById('dialogue-box');
        const advanceDialogue = () => { var __oc85, __oc86, __oc87, __oc88, __oc89;
            if ((((__oc86 = (__oc85 = this.renderer) === null || __oc85 === void 0 ? void 0 : __oc85.cgTransition) === null || __oc86 === void 0 ? void 0 : __oc86.active)) || this._waitingForCG) return;
            if (this._clickLocked) return;
            if ((((__oc88 = (__oc87 = this.dialogue).isAdvanceCoolingDown) === null || __oc88 === void 0 ? void 0 : __oc88.call(__oc87)))) return;
            (((__oc89 = this.audio) === null || __oc89 === void 0 ? void 0 : __oc89.playUIDialogueAdvance()));

            if (this.dialogue.isTyping) {
                if (this._isEndingScene(this.state.currentScene)) return;
                this.dialogue.skipTyping();
                return;
            }

            this._advanceScene();
        };

        ((dialogueBox === null || dialogueBox === void 0 ? void 0 : dialogueBox.addEventListener('click', advanceDialogue)));
        // 대사창 밖(배경·캐릭터 영역)을 눌러도 대사가 넘어가게 한다. 버튼·선택지·기믹 오버레이는 제외.
        const tapLayers = '#bg-layer, #bg-overlay, #media-overlay, #char-layer, #glitch-overlay';
        (((__oc90 = document.getElementById('game-screen')) === null || __oc90 === void 0 ? void 0 : __oc90.addEventListener('click', (event) => {
        const target = event.target;
        if (!(target instanceof Element))
            return;
        if (target.id !== 'game-screen' && !target.closest(tapLayers))
            return;
        advanceDialogue();
    })));
        ((dialogueBox === null || dialogueBox === void 0 ? void 0 : dialogueBox.addEventListener('keydown', (event) => {
        if (event.repeat || (event.key !== 'Enter' && event.key !== ' '))
            return;
        event.preventDefault();
        advanceDialogue();
    })));

        // btn-menu removed — replaced by quick menu
    }

    _bindPauseMenu() { var __oc91, __oc92, __oc93, __oc94, __oc95, __oc96;
        (((__oc91 = document.getElementById('btn-resume')) === null || __oc91 === void 0 ? void 0 : __oc91.addEventListener('click', () => {
        var __oc291;
        (((__oc291 = this.audio) === null || __oc291 === void 0 ? void 0 : __oc291.playUIMenuClose()));
        this._hideOverlay('pause-menu');
    })));

        (((__oc92 = document.getElementById('btn-save')) === null || __oc92 === void 0 ? void 0 : __oc92.addEventListener('click', () => {
        var __oc292;
        (((__oc292 = this.audio) === null || __oc292 === void 0 ? void 0 : __oc292.playUIClick()));
        this._hideOverlay('pause-menu', false);
        this._openSlotSelector('save');
    })));

        (((__oc93 = document.getElementById('btn-load')) === null || __oc93 === void 0 ? void 0 : __oc93.addEventListener('click', () => {
        var __oc293;
        (((__oc293 = this.audio) === null || __oc293 === void 0 ? void 0 : __oc293.playUIClick()));
        this._hideOverlay('pause-menu', false);
        this._openSlotSelector('load');
    })));

        (((__oc94 = document.getElementById('btn-backlog')) === null || __oc94 === void 0 ? void 0 : __oc94.addEventListener('click', () => {
        var __oc294;
        (((__oc294 = this.audio) === null || __oc294 === void 0 ? void 0 : __oc294.playUIClick()));
        this._hideOverlay('pause-menu', false);
        this._renderBacklog();
        this._showOverlay('backlog-panel', 'qm-menu');
    })));

        (((__oc95 = document.getElementById('btn-settings')) === null || __oc95 === void 0 ? void 0 : __oc95.addEventListener('click', () => {
        var __oc295;
        (((__oc295 = this.audio) === null || __oc295 === void 0 ? void 0 : __oc295.playUIClick()));
        this._hideOverlay('pause-menu', false);
        this._openSettings();
    })));

        (((__oc96 = document.getElementById('btn-title')) === null || __oc96 === void 0 ? void 0 : __oc96.addEventListener('click', () => {
        var __oc296;
        (((__oc296 = this.audio) === null || __oc296 === void 0 ? void 0 : __oc296.playUIClick()));
        this._hideOverlay('pause-menu', false);
        this._showScreen('title-screen');
    })));
    }

    // ===== Settings Overlay =====

    /**
     * 슬라이더 값(0~100) ↔ TYPING_SPEED(ms) 변환.
     * slider 0 = 100ms(느림), slider 100 = 1ms(즉시), 기본 30ms = slider 70.
     */
    _sliderToTypingSpeed(s) {
        const v = Math.max(0, Math.min(100, Number(s) || 0));
        return Math.max(1, Math.round(100 - v));
    }
    _typingSpeedToSlider(ms) {
        const v = Math.max(1, Math.min(100, Number(ms) || 30));
        return 100 - v;
    }

    _bindSettings() { var __oc97, __oc98, __oc99;
        (((__oc97 = document.getElementById('settings-close')) === null || __oc97 === void 0 ? void 0 : __oc97.addEventListener('click', () => {
        var __oc297, __oc298;
        (((__oc298 = (__oc297 = this.audio) === null || __oc297 === void 0 ? void 0 : __oc297.playUIMenuClose) === null || __oc298 === void 0 ? void 0 : __oc298.call(__oc297)));
        this._hideOverlay('settings-overlay');
    })));

        const bgm = document.getElementById('settings-bgm');
        const bgmVal = document.getElementById('settings-bgm-value');
        ((bgm === null || bgm === void 0 ? void 0 : bgm.addEventListener('input', (e) => {
        const v = parseInt(e.target.value, 10);
        this.settings.set('volBgm', v / 100);
        if (bgmVal)
            bgmVal.textContent = v + '%';
    })));

        const sfx = document.getElementById('settings-sfx');
        const sfxVal = document.getElementById('settings-sfx-value');
        ((sfx === null || sfx === void 0 ? void 0 : sfx.addEventListener('input', (e) => {
        const v = parseInt(e.target.value, 10);
        this.settings.set('volSfx', v / 100);
        if (sfxVal)
            sfxVal.textContent = v + '%';
    })));

        const ts = document.getElementById('settings-text-speed');
        const tsVal = document.getElementById('settings-text-speed-value');
        ((ts === null || ts === void 0 ? void 0 : ts.addEventListener('input', (e) => {
        const v = parseInt(e.target.value, 10);
        this.settings.set('textSpeed', this._sliderToTypingSpeed(v));
        if (tsVal)
            tsVal.textContent = v + '%';
    })));

        (((__oc98 = document.getElementById('settings-fullscreen-toggle')) === null || __oc98 === void 0 ? void 0 : __oc98.addEventListener('click', () => {
        var __oc298, __oc299, __oc300;
        (((__oc299 = (__oc298 = this.audio) === null || __oc298 === void 0 ? void 0 : __oc298.playUIClick) === null || __oc299 === void 0 ? void 0 : __oc299.call(__oc298)));
        (((__oc300 = window.ArcherImmersive) === null || __oc300 === void 0 ? void 0 : __oc300.toggle().then(() => this._refreshFullscreenLabel())));
    })));

        (((__oc99 = document.getElementById('settings-reset')) === null || __oc99 === void 0 ? void 0 : __oc99.addEventListener('click', () => {
        var __oc299, __oc300;
        (((__oc300 = (__oc299 = this.audio) === null || __oc299 === void 0 ? void 0 : __oc299.playUIClick) === null || __oc300 === void 0 ? void 0 : __oc300.call(__oc299)));
        this.settings.reset();
        this._populateSettingsOverlay();
    })));

        // 풀스크린 상태가 외부 변경(ESC 등)으로 바뀔 때 라벨 동기화
        this.lifecycle.listen(document, 'fullscreenchange', () => this._refreshFullscreenLabel());
        this.lifecycle.listen(document, 'webkitfullscreenchange', () => this._refreshFullscreenLabel());
    }

    _openSettings() {
        this._populateSettingsOverlay();
        this._showOverlay('settings-overlay', 'qm-menu');
    }

    _populateSettingsOverlay() { var __oc100, __oc101, __oc102, __oc103;
        const v = (((__oc100 = this.settings) === null || __oc100 === void 0 ? void 0 : __oc100.values));
        if (!v) return;
        const bgmPct = Math.round((((__oc101 = v.volBgm) !== null && __oc101 !== void 0 ? __oc101 : 0.5)) * 100);
        const sfxPct = Math.round((((__oc102 = v.volSfx) !== null && __oc102 !== void 0 ? __oc102 : 0.8)) * 100);
        const tsSlider = this._typingSpeedToSlider((((__oc103 = v.textSpeed) !== null && __oc103 !== void 0 ? __oc103 : 30)));

        const set = (id, prop, val) => { const el = document.getElementById(id); if (el) el[prop] = val; };
        set('settings-bgm', 'value', String(bgmPct));
        set('settings-bgm-value', 'textContent', bgmPct + '%');
        set('settings-sfx', 'value', String(sfxPct));
        set('settings-sfx-value', 'textContent', sfxPct + '%');
        set('settings-text-speed', 'value', String(tsSlider));
        set('settings-text-speed-value', 'textContent', tsSlider + '%');

        this._refreshFullscreenLabel();
    }

    _refreshFullscreenLabel() {
        const btn = document.getElementById('settings-fullscreen-toggle');
        if (!btn) return;
        const immersive = window.ArcherImmersive;
        const inFs = Boolean(((immersive === null || immersive === void 0 ? void 0 : immersive.isFullscreen())) || ((immersive === null || immersive === void 0 ? void 0 : immersive.isStandalone())));
        btn.disabled = Boolean(((immersive === null || immersive === void 0 ? void 0 : immersive.isStandalone())) && !((immersive === null || immersive === void 0 ? void 0 : immersive.isFullscreen()))) || !((immersive === null || immersive === void 0 ? void 0 : immersive.supported()));
        btn.setAttribute('aria-pressed', String(inFs));
        const ui = (k) => { var __oc104, __oc105; return (
(((__oc105 = (__oc104 = this.i18n) === null || __oc104 === void 0 ? void 0 : __oc104.getUI) === null || __oc105 === void 0 ? void 0 : __oc105.call(__oc104, k))) || k
); };
        btn.textContent = inFs ? ui('settingsOn') : ui('settingsOff');
        btn.classList.toggle('is-on', inFs);
    }

    // ===== Scene Management =====

    _loadScene(sceneId) { var __oc106, __oc107, __oc108, __oc109, __oc110, __oc111, __oc112, __oc113, __oc114, __oc115, __oc116, __oc117, __oc118, __oc119, __oc120, __oc121, __oc122, __oc123, __oc124, __oc125, __oc126, __oc127, __oc128, __oc129, __oc135, __oc136, __oc137, __oc138, __oc139, __oc140, __oc141, __oc142, __oc143, __oc144;
        (((__oc107 = (__oc106 = this.renderer) === null || __oc106 === void 0 ? void 0 : __oc106.cgTransition) === null || __oc107 === void 0 ? void 0 : __oc107.cancel()));
        this._waitingForCG = false;
        // Retired duplicate scenes remain valid save locations, but resume the canonical scene.
        sceneId = (((__oc108 = CONFIG.SCENE_ALIASES) === null || __oc108 === void 0 ? void 0 : __oc108[sceneId])) || sceneId;
        if ((sceneId === 'day5_lunch_pills_2' || /^day5_lunch_pills_pink_/.test(sceneId))
            && ((this.state && typeof this.state.hasFlag === 'function' && this.state.hasFlag('crossed_to_cupid'))
                || (window.CrossWorld && typeof window.CrossWorld.hasRecentDeparture === 'function' && window.CrossWorld.hasRecentDeparture('cupid')))) {
            sceneId = 'day5_lunch_end';
        }
        if (/^day5_lunch_pills_(?:0|1|ask)$/.test(sceneId)
            && window.CrossWorld && typeof window.CrossWorld.preload === 'function') {
            window.CrossWorld.preload([
                resolveNevergradAssetUrl('assets/images/background/cg_riin_two_pills_casual.webp'),
                resolveNevergradAssetUrl('assets/images/background/cross_to_cupid.webp'),
                resolveNevergradAssetUrl('assets/images/background/cg_gate_bloom.webp')
            ]);
        }
        (((__oc110 = (__oc109 = this.dialogue).cancel) === null || __oc110 === void 0 ? void 0 : __oc110.call(__oc109)));
        this._waitingForText = false;
        this._markNevergradPlayed();
        (((__oc112 = (__oc111 = this.sceneLifecycle) === null || __oc111 === void 0 ? void 0 : __oc111.dispose) === null || __oc112 === void 0 ? void 0 : __oc112.call(__oc111)));
        this.sceneLifecycle = this.runLifecycle.createScope(`scene:${sceneId}`);
        clearTimeout(this._autoAdvanceTimer);

        // 씬 ID 접두사로 slot 자동 추론 (HUD 시간대 불일치 방지)
        const slotMatch = /^day\d_(morning|lunch|after|afterschool|night)_/.exec(sceneId);
        if (slotMatch) {
            this.state.currentSlot = slotMatch[1] === 'after' ? 'afterschool' : slotMatch[1];
        }

        // NG+ 기시감 텍스트: SKIP 버튼 제거됨 → 씬 진입 시 자동 표시
        // (SCENARIO.md 5467-5477 "스킵 시스템 변조" 기믹을 일반 플레이에서도 체험)
        if (this.glitchAdvanced && (((__oc113 = this.save) === null || __oc113 === void 0 ? void 0 : __oc113.isNewGamePlus()))) {
            this.glitchAdvanced.checkSkipDejaVu(sceneId, this.save);
        }

        // Resolve presentation and scene effects before writing the autosave.
        this.state.currentScene = sceneId;

        // 거울 fog 상시 연출: 다음 씬이 mirrorFog 포함 안 하면 제거
        const nextScene = (((__oc114 = SCENARIO[this.state.currentDay]) === null || __oc114 === void 0 ? void 0 : __oc114[sceneId]));
        this._pulseCrossGlitch(sceneId);
        if ((((__oc115 = this.glitch) === null || __oc115 === void 0 ? void 0 : __oc115._mirrorFogEl)) && !(((__oc116 = nextScene === null || nextScene === void 0 ? void 0 : nextScene.glitch) === null || __oc116 === void 0 ? void 0 : __oc116.mirrorFog))) {
            this.glitch.hideMirrorFog();
        }

        const day = this.state.currentDay;
        const dayScenario = SCENARIO[day];
        let scene = ((dayScenario === null || dayScenario === void 0 ? void 0 : dayScenario[sceneId]));

        if (!scene) {
            console.error(`[GameEngine] Scene not found: day${day}.${sceneId}`);
            return;
        }

        // Scene-level condition: if not met, try fallback → _alt variant → walk to next sibling
        while (scene.condition && !this._checkCondition(scene.condition)) {
            // fallback 프로퍼티가 있으면 해당 씬으로 이동
            if (scene.fallback && dayScenario[scene.fallback]) {
                sceneId = scene.fallback;
                scene = dayScenario[sceneId];
                break;
            }
            const alt = dayScenario[sceneId + '_alt'];
            if (alt) {
                sceneId = sceneId + '_alt';
                scene = alt;
                break;
            }
            const keys = Object.keys(dayScenario);
            const idx = keys.indexOf(sceneId);
            if (idx < 0 || idx + 1 >= keys.length) break;
            sceneId = keys[idx + 1];
            scene = dayScenario[sceneId];
        }

        this.state.currentScene = sceneId;
        this.currentSceneData = scene;
        this._applySceneDirectives(sceneId, scene);

        if ((((__oc117 = this.deviceGimmick) === null || __oc117 === void 0 ? void 0 : __oc117.setupOrientationHijack))) {
            this.deviceGimmick.setupOrientationHijack(this.state.currentDay);
        }

        // 배경
        const handoffFade = sceneId === 'day5_lunch_pills_1' || sceneId === 'day5_lunch_pills_pink_2';
        this.renderer._crossfadeMs = handoffFade ? 1800 : 0;
        let backgroundReady;
        if (scene.background) {
            this._currentBackgroundKey = scene.background;
            const bgPath = CONFIG.BACKGROUNDS[scene.background] || scene.background;
            backgroundReady = this.renderer.setBackground(bgPath, { instant: scene.cgTransition === false });
            if (scene.background !== 'cg_riin_two_pills' && scene.background !== 'cg_gate_bloom') {
                (((__oc119 = (__oc118 = this.gallery) === null || __oc118 === void 0 ? void 0 : __oc118.unlockCGByPath) === null || __oc119 === void 0 ? void 0 : __oc119.call(__oc118, bgPath)));
            }
        } else if (/^day5_ending_true_2[6-7]$/.test(sceneId)) {
            this._currentBackgroundKey = 'news_article';
            backgroundReady = this.renderer.setBackground(CONFIG.BACKGROUNDS.news_article);
        } else if (/^day5_morning_true_([2-9]|1[0-9]|2[0-7])$/.test(sceneId)) {
            this._currentBackgroundKey = 'lab_documents';
            backgroundReady = this.renderer.setBackground(CONFIG.BACKGROUNDS.lab_documents);
        }

        // 오버레이
        this.renderer.setTimeOfDay(this._resolveSceneTimeOfDay(sceneId, scene));

        // 캐릭터 (키 기반: "sea_smile" → CONFIG.EXPRESSIONS에서 경로 조회)
        // character/characters가 명시된 경우만 변경, 없으면 이전 상태 유지
        // character: null 로 명시하면 캐릭터 퇴장
        // charOpacity: 0~1 — 캐릭터를 반투명으로 표시
        // charOpacities: { center: 0.9 } — 다중 캐릭터 장면의 위치/표정별 투명도
        // 전환 중 빠른 클릭 방지 (300ms 잠금)
        if ('character' in scene || 'characters' in scene) {
            this._clickLocked = true;
            clearTimeout(this._clickLockTimer);
            this._clickLockTimer = setTimeout(() => { this._clickLocked = false; }, 300);
            const opacityFor = (position, key) => {
                const opacities = scene.charOpacities;
                if (opacities && typeof opacities === 'object') {
                    if (Object.prototype.hasOwnProperty.call(opacities, position)) return opacities[position];
                    if (key && Object.prototype.hasOwnProperty.call(opacities, key)) return opacities[key];
                }
                return scene.charOpacity;
            };
            if (scene.character === null && !scene.characters) {
                // 명시적 null — 캐릭터 퇴장
                this.renderer.clearCharacters();
            } else {
                if (scene.character) {
                    (((__oc121 = (__oc120 = this.gallery) === null || __oc120 === void 0 ? void 0 : __oc120.unlockCharacterExpression) === null || __oc121 === void 0 ? void 0 : __oc121.call(__oc120, scene.character)));
                    this.renderer.setCharacter('center', this._resolveCharImage(scene.character), opacityFor('center', scene.character));
                }
                if (scene.characters) {
                    for (const [pos, key] of Object.entries(scene.characters)) {
                        if (key) {
                            (((__oc123 = (__oc122 = this.gallery) === null || __oc122 === void 0 ? void 0 : __oc122.unlockCharacterExpression) === null || __oc123 === void 0 ? void 0 : __oc123.call(__oc122, key)));
                            this.renderer.setCharacter(pos, this._resolveCharImage(key), opacityFor(pos, key));
                        }
                    }
                }
            }
        }

        if (handoffFade) {
            this._clickLocked = true;
            clearTimeout(this._clickLockTimer);
            this._clickLockTimer = setTimeout(() => { this._clickLocked = false; }, 1800);
        }

        if (scene.silhouette) this.renderer.setSilhouette(true);

        // BGM
        if (typeof scene.bgm === 'string') {
            (((__oc125 = (__oc124 = this.gallery) === null || __oc124 === void 0 ? void 0 : __oc124.unlockBGM) === null || __oc125 === void 0 ? void 0 : __oc125.call(__oc124, scene.bgm)));
            this.renderer.playBGM(scene.bgm);
            this.state.currentBGM = scene.bgm;
        } else if (scene.bgm && typeof scene.bgm === 'object') {
            // { fadeOut: ms } → BGM 정지 with fade
            const fadeOut = (scene.bgm.fadeOut || 1000) / 1000;
            (((__oc126 = this.audio) === null || __oc126 === void 0 ? void 0 : __oc126.stopBGM(fadeOut)));
            this.state.currentBGM = null;
        } else if (scene.bgm === null) {
            (((__oc127 = this.audio) === null || __oc127 === void 0 ? void 0 : __oc127.stopBGM(1.0)));
            this.state.currentBGM = null;
        } else if (this.state.currentBGM && (((__oc129 = (__oc128 = this.audio) === null || __oc128 === void 0 ? void 0 : __oc128.getCurrentBGM) === null || __oc129 === void 0 ? void 0 : __oc129.call(__oc128))) !== this.state.currentBGM) {
            // 세이브에서 mid-scene 로드 시 BGM 복원
            // (씬에 bgm 필드가 없고, AudioManager에 재생 중인 BGM이 state와 다르면 = 페이지 새로고침/이어하기)
            this.renderer.playBGM(this.state.currentBGM);
        }

        // SFX 정지 (활성 sfx를 페이드아웃) — 캐릭터 등장/씬 전환 시 잔여 발자국 등 차단용
        // true: 전체 정지 / 문자열: 해당 파일만 정지 / 객체: { file, fadeOut } / 배열: 여러 정지 지시
        if (scene.stopSfx) {
            const stopList = Array.isArray(scene.stopSfx) ? scene.stopSfx : [scene.stopSfx];
            stopList.forEach(stop => { var __oc130, __oc131, __oc132, __oc133, __oc134;
                if (stop === true) {
                    (((__oc130 = this.audio) === null || __oc130 === void 0 ? void 0 : __oc130.stopSFX(null, 0.5)));
                } else if (typeof stop === 'string') {
                    (((__oc131 = this.audio) === null || __oc131 === void 0 ? void 0 : __oc131.stopSFX(stop, 0.5)));
                } else if (typeof stop === 'object') {
                    (((__oc132 = this.audio) === null || __oc132 === void 0 ? void 0 : __oc132.stopSFX((__oc133 = stop.file) !== null && __oc133 !== void 0 ? __oc133 : null, (__oc134 = stop.fadeOut) !== null && __oc134 !== void 0 ? __oc134 : 0.5)));
                }
            });
        }

        // SFX
        if (scene.sfx) {
            const sfxList = Array.isArray(scene.sfx) ? scene.sfx : [scene.sfx];
            sfxList.forEach(s => {
                if (typeof s === 'string') {
                    this.audio.playSFX(s);
                } else if (s && s.file) {
                    this.audio.playSFX(s.file, {
                        volume: s.volume,
                        playbackRate: s.playbackRate,
                        loop: s.loop,
                        trimStart: s.trimStart,
                        trimEnd: s.trimEnd
                    });
                }
            });
        }

        // 플래그
        if (scene.setFlag) this.state.setFlag(scene.setFlag);
        if (scene.setFlags) this.state.setFlags(scene.setFlags);
        if (scene.clearFlags) scene.clearFlags.forEach(f => this.state.clearFlag(f));
        if (scene.reward) this.state.applySceneReward(scene.reward);

        // 스탯: 일반 씬의 stats는 무시 (선택지 결과에서만 변경)
        // scene.stats는 기존 호환용으로 남겨두되 적용하지 않음

        // 증거
        if (scene.evidence) this.state.addEvidence(scene.evidence);

        // 지속 오버레이(adminPanel/mirrorReflection/mirrorWipe) 경계 정리
        this._cleanupPersistentOverlays(sceneId, scene);

        // 글리치
        if (scene.glitch) this._handleGlitch(scene.glitch);

        // 실시간 시계 연동 (SCENARIO.md 5652-5658)
        // 자정~새벽 3시 Day 4~5 복도 진입 시 단 1회 팬텀 지문
        this._checkLatenightGimmick(sceneId);

        // 이어폰 미감지 — 거울 씬 직전 팬텀 힌트 (SCENARIO.md 5623)
        this._checkHeadphoneHint(sceneId);

        // 디바이스 기믹: 진동 + PC용 시각 효과
        if (scene.vibrate) {
            if (this.deviceGimmick) this.deviceGimmick.vibrate(scene.vibrate);
            this._vibrateVisual(scene.vibrate);
        }

        // 디바이스 기믹: 가짜 푸시 알림
        if (scene.pushNotif && this.deviceGimmick) {
            const msg = scene.pushNotif.body || scene.pushNotif.title || '';
            this.deviceGimmick.showFakeEmergencyAlert(msg, scene.pushNotif.duration || 4000);
        }

        // 엔딩 타이틀
        if (!this._archiveMode && !this.isGalleryReplay) this._saveProgress();
        if (scene.endingTitle) {
            this._showEndingTitle(scene.endingTitle, scene.endingSubtitle);
            // 갤러리: 엔딩 달성 기록
            if (this.gallery) this.gallery.unlockEnding(scene.endingTitle);
            // 세이브 메타: playCount / endingsSeen / lastEnding 기록
            //   "TRUE END" → "TRUE" 로 정규화 (SaveManager.recordEnding 규약)
            //   엔딩 씬 자동저장 → 이어하기로 같은 씬에 재진입해도 playCount가 반복 증가하지 않도록
            //   런당 1회만 기록한다 (플래그는 세이브에 함께 저장됨).
            if (this.save && !this.isGalleryReplay && !this.state.hasFlag('ending_recorded')) {
                const endingKey = scene.endingTitle.replace(/\s*END\s*$/i, '').trim().toUpperCase();
                this.save.recordEnding(endingKey);
                this.state.setFlag('ending_recorded');
                if (!this._archiveMode) this.save.save();
            }
            // 앱 아이콘 변이 재평가 (COMPLICIT → thirteen, 1회차 후 → red 등)
            if (this.favicon) {
                this.favicon.sync({
                    saveMeta: (((__oc136 = (__oc135 = this.save) === null || __oc135 === void 0 ? void 0 : __oc135.getMeta) === null || __oc136 === void 0 ? void 0 : __oc136.call(__oc135))),
                    state: this.state
                });
            }
        }

        // CAGE END 무한 루프 진입
        if (scene.cageLoop) {
            if (this.isGalleryReplay) {
                this._showEndingTitle('', null);
                return;
            }
            this._enterCageMode();
            return;
        }

        // Day 5 노이즈 필터 (SCENARIO.md 3408)
        if (this.state.currentDay >= 5 && this.glitchAdvanced) {
            this.glitchAdvanced.enableDay5NoiseFilter();
        }

        // 스크린샷 감지 컨텍스트 업데이트
        if (this.metaHorror) {
            if (sceneId.includes('save_slot') || sceneId.includes('day4_night_save')) {
                this.metaHorror.setScreenshotContext('save_slot');
            } else if (sceneId.includes('mirror_13') || sceneId.includes('mirror_2nd') || sceneId.includes('mirror_overlay') || (((__oc137 = scene === null || scene === void 0 ? void 0 : scene.glitch) === null || __oc137 === void 0 ? void 0 : __oc137.photoOverlay))) {
                this.metaHorror.setScreenshotContext('mirror_13faces');
            } else if (sceneId.includes('day5_docs') || sceneId.includes('day5_basement')) {
                this.metaHorror.setScreenshotContext('day5_docs');
            } else if (sceneId.includes('complicit_sign')) {
                this.metaHorror.setScreenshotContext('complicit_sign');
            } else {
                this.metaHorror.setScreenshotContext(null);
            }
        }

        // ===== i18n에서 텍스트 가져오기 =====
        const t = this.i18n.get(sceneId);
        this._waitingForText = !this.i18n.has(sceneId) || !!(scene.choices && !Array.isArray(t.choices));
        const name = this._resolveSpeakerName(sceneId);
        const extraVars = this._buildSceneVars(sceneId, scene);
        const skipSlotText = (((__oc138 = scene.skipTextFlags) === null || __oc138 === void 0 ? void 0 : __oc138.some(flag => this.state.hasFlag(flag))));
        const text = skipSlotText ? '' : this.i18n.resolve(t.text, this.state.playerName, extraVars);
        (((__oc140 = (__oc139 = this.renderer).setMediaOverlay) === null || __oc140 === void 0 ? void 0 : __oc140.call(__oc139, this._buildSceneMediaOverlay(sceneId, scene, t, text, extraVars))));

        this._updateHUD();

        // NG+ 대사 미세 왜곡 (SCENARIO.md 5049-5062)
        if (this.glitchAdvanced && this.save.isNewGamePlus()) {
            const textEl = document.getElementById('dialogue-text');
            this.glitchAdvanced.applyDialogueDistortion(sceneId, textEl, this.save);
        }

        // 타이핑 옵션 (공포 연출: 느린 텍스트, 스킵 불가)
        const typeOpts = {};
        const speakerId = (((__oc141 = globalThis.SCENARIO_SPEAKERS) === null || __oc141 === void 0 ? void 0 : __oc141[sceneId])) || '';
        typeOpts.charId = scene.textPace === 'document' || scene.monospace
            ? 'system' : speakerId.replace(/_full$/, '');
        typeOpts.genreShift = this.state.hasFlag('genre_shift');
        typeOpts.day = this.state.currentDay;
        typeOpts.silentTyping = !!((((__oc142 = scene.glitch) === null || __oc142 === void 0 ? void 0 : __oc142.silence)) || (((__oc143 = scene.glitch) === null || __oc143 === void 0 ? void 0 : __oc143.silenceAll)));
        if (scene.typingSpeed !== undefined) typeOpts.typingSpeed = scene.typingSpeed;
        if (scene.voicePreset) typeOpts.voicePreset = scene.voicePreset;
        if (scene.textPace) typeOpts.textPace = scene.textPace;
        if (scene.typingPause) typeOpts.typingPause = scene.typingPause;
        if (scene.unskippable || this._isEndingScene(sceneId)) typeOpts.unskippable = true;
        if (scene.messengerDelay) typeOpts.messengerDelay = scene.messengerDelay;

        // 타이핑 메서드 선택: 메신저 모드("..." 인디케이터 후 메시지) vs 일반
        const typeFn = scene.messengerDelay
            ? (n, t, cb, o) => this.dialogue.typeMessenger(n, t, cb, o)
            : (n, t, cb, o) => this.dialogue.type(n, t, cb, o);

        // 백로그 기록
        if (text) this._addToBacklog(name, text);

        // 선택지가 표시되면 Auto/Skip 중지
        const stopAutoOnChoices = () => {
            this._stopAuto();
            this._stopSkip();
        };

        const presentDialogue = () => {
        // 선택지
        if (this._shouldAutoAdvanceSilentScene(scene, text)) {
            this._queueAutoAdvance(scene, skipSlotText ? 0 : undefined);
            return;
        }

        if (scene.choices) {
            const choiceLabels = (t.choices || []).map(
                l => this.i18n.resolve(l, this.state.playerName, extraVars)
            );
            typeFn(name, text, () => {
                stopAutoOnChoices();
                if (this._waitingForText) return;
                if (scene.timedChoice) {
                    this._showTimedChoices(scene, choiceLabels);
                } else {
                    this._showChoices(scene.choices, choiceLabels);
                }
            }, typeOpts);
        }
        // Scene interaction
        else if (scene.interaction) {
            typeFn(name, text, () => {
                stopAutoOnChoices();
                this._startSceneInteraction(scene.interaction);
            }, typeOpts);
        }
        // 일반 대사
        else {
            typeFn(name, text, scene.autoAdvance ? () => this._queueAutoAdvance(scene) : null, typeOpts);
        }
        };
        if ((((__oc144 = this.renderer.cgTransition) === null || __oc144 === void 0 ? void 0 : __oc144.active))) {
            this._waitingForCG = true;
            const scope = this.sceneLifecycle;
            Promise.resolve(backgroundReady).then(scope.guard(() => {
                this._waitingForCG = false;
                presentDialogue();
            }));
        } else {
            presentDialogue();
        }
    }

    _applySceneDirectives(sceneId, scene) { var __oc145, __oc146, __oc147, __oc148, __oc149, __oc150, __oc151, __oc152, __oc153, __oc154, __oc155, __oc156, __oc157, __oc158;
        if (!scene) return;

        if (scene.setMode) {
            const mode = (((__oc145 = CONFIG.STAT_MODES) === null || __oc145 === void 0 ? void 0 : __oc145[scene.setMode])) || String(scene.setMode).toLowerCase();
            this.state.mode = mode;
            this.state.setTheme(mode);
            (((__oc147 = (__oc146 = this.glitch).shiftTheme) === null || __oc147 === void 0 ? void 0 : __oc147.call(__oc146, mode)));
        }

        if (scene.glitchLevel !== undefined) {
            const rawLevel = scene.glitchLevel;
            const level = typeof rawLevel === 'string'
                ? (((__oc148 = CONFIG.GLITCH_LEVELS) === null || __oc148 === void 0 ? void 0 : __oc148[rawLevel]))
                : rawLevel;
            if (level !== undefined) (((__oc150 = (__oc149 = this.state).setGlitchLevel) === null || __oc150 === void 0 ? void 0 : __oc150.call(__oc149, level)));
        }

        if (scene.dejavu) {
            (((__oc152 = (__oc151 = this.state).setFlag) === null || __oc152 === void 0 ? void 0 : __oc152.call(__oc151, `dejavu_${sceneId}`)));
            const isD1First = this.state.currentDay === 1 && !(this.save && this.save.isNewGamePlus());
            if (!isD1First) {
                (((__oc154 = (__oc153 = this.glitch).screenNoise) === null || __oc154 === void 0 ? void 0 : __oc154.call(__oc153, 120)));
            }
        }

        if ((((__oc155 = scene.bgm_fade) === null || __oc155 === void 0 ? void 0 : __oc155.to))) {
            (((__oc157 = (__oc156 = this.gallery) === null || __oc156 === void 0 ? void 0 : __oc156.unlockBGM) === null || __oc157 === void 0 ? void 0 : __oc157.call(__oc156, scene.bgm_fade.to)));
            this.renderer.playBGM(scene.bgm_fade.to);
            this.state.currentBGM = scene.bgm_fade.to;
        }

        if (scene.fadeIn) this._playSceneFade('in', scene.fadeDuration || 700);
        if (scene.fadeOut) this._playSceneFade('out', scene.fadeDuration || 700);

        if (scene.metaEffect && !(((__oc158 = scene.glitch) === null || __oc158 === void 0 ? void 0 : __oc158.endingCreditSaveUI))) {
            this._handleMetaEffect(scene.metaEffect);
        }
    }

    _resolveSceneTimeOfDay(sceneId, scene) { var __oc159;
        if (!scene || scene.noTimeFilter || scene.timeOfDay === false || scene.timeOfDay === null) {
            return null;
        }

        if (typeof scene.timeOfDay === 'string') {
            return scene.timeOfDay || null;
        }

        const backgroundKey = scene.background
            ? String(scene.background)
            : (this._currentBackgroundKey || '');
        const stateBg = this.state && this.state.currentBackground ? String(this.state.currentBackground) : '';
        const backgroundPath = backgroundKey
            ? ((((__oc159 = CONFIG.BACKGROUNDS) === null || __oc159 === void 0 ? void 0 : __oc159[backgroundKey])) || backgroundKey)
            : stateBg;

        if (this._isTimeFilterExemptBackground(backgroundPath)) {
            return null;
        }

        if (scene.dark) return 'dark';
        if (scene.dawn) return 'dawn';
        if (scene.rain) return 'rain';
        if (scene.night) return 'night';
        if (scene.sunset) return 'sunset';
        if (scene.morning) return 'morning';

        const effectiveKey = backgroundKey || (stateBg ? stateBg.split('/').pop().replace(/\.[a-z0-9]+(?:[?#].*)?$/i, '') : '');
        const backgroundTime = this._timeOfDayFromBackground(effectiveKey);
        if (backgroundTime) return backgroundTime;

        const slot = this._slotFromSceneId(sceneId) || this.state.currentSlot;
        return this._timeOfDayFromSlot(slot);
    }

    _slotFromSceneId(sceneId) { var __oc160;
        return (((__oc160 = /^day\d_(morning|lunch|afterschool|night)_/.exec(sceneId || '')) === null || __oc160 === void 0 ? void 0 : __oc160[1])) || null;
    }

    _timeOfDayFromSlot(slot) {
        const slotMap = {
            morning: 'morning',
            lunch: null,
            afterschool: 'sunset',
            night: 'night'
        };
        return Object.prototype.hasOwnProperty.call(slotMap, slot) ? slotMap[slot] : null;
    }

    _timeOfDayFromBackground(backgroundKey) {
        if (!backgroundKey) return null;
        const key = String(backgroundKey).toLowerCase();
        if (/(^|_)dark($|_)/.test(key)) return 'dark';
        if (/(^|_)dawn($|_)/.test(key)) return 'dawn';
        if (/(^|_)rain($|_)/.test(key)) return 'rain';
        if (/(^|_)night($|_)/.test(key)) return 'night';
        if (/(^|_)(sunset|evening|afternoon)($|_)/.test(key)) return 'sunset';
        if (/(^|_)morning($|_)/.test(key)) return 'morning';
        return null;
    }

    _isTimeFilterExemptBackground(backgroundPath) {
        const path = String(backgroundPath || '').replace(/\\/g, '/').toLowerCase();
        return path.includes('/images/cg/')
            || path.includes('/images/evidence/')
            || /\/background\/(?:black|white|news_article|cg_riin_two_pills_casual|cg_gate_bloom)\.(?:png|webp|jpe?g)(?:[?#]|$)/.test(path);
    }

    _buildSceneMediaOverlay(sceneId, scene, t, resolvedText, extraVars) { var __oc161;
        if (!sceneId || !(((__oc161 = this.renderer) === null || __oc161 === void 0 ? void 0 : __oc161.setMediaOverlay))) return null;

        if (scene.background === 'news_article' || /^day5_ending_true_2[6-7]$/.test(sceneId)) {
            return this._buildNewsArticleMedia(extraVars);
        }

        const labMediaScene = scene.background === 'lab_documents'
            || /^day5_morning_true_([1-9]|1[0-3]|1[6-9]|2[0-7])$/.test(sceneId);
        if (labMediaScene && !scene.character) {
            return this._buildLabDocumentMedia(sceneId, resolvedText);
        }

        const safetyAppScene = scene.background === 'closeup_safety_app'
            || /^day4_(morning_commute_[2-6]|night_save_glitch_[2-5]|night_truth_sea_[1-4])$/.test(sceneId);
        if (safetyAppScene && !scene.character) {
            return this._buildSafetyAppMedia(sceneId, resolvedText, extraVars);
        }

        return null;
    }

    _mediaLocale() { var __oc162;
        const lang = (((__oc162 = this.i18n) === null || __oc162 === void 0 ? void 0 : __oc162.currentLang)) || 'ko';
        const copy = {
            ko: {
                newsSource: 'NEVERGRAD TIMES', newsMeta: '3개월 후 · 사회', live: '속보',
                investigation: '탐사보도', related: '관련 보도', chart: '피해 신고 추이',
                evidence: '확보된 증거', witness: '주요 제보자 기록',
                newsBadges: ['비인가 시설', '임상시험', '기억장애'],
                org: 'EDINA FOUNDATION', stamp: '대외비', fileId: 'NVG-13 / FINAL',
                reportTitle: '프로젝트 네버그라드 최종 보고서', sideLabel: '피험자 신원 자료',
                note: '관찰 기록과 투약 기록 대조 중', footer: '스캔 판독 신뢰도',
                cycle: '주기', subject1: '김도진', subject7: '김태호', done: '처리 완료',
                anomaly: '이설화 접촉 / 탈출 공모', active: '진행 중',
                saAppTitle: '해돋이 스마트 캠퍼스 · 안전 앱', saLogTitle: '알림 기록',
                saAttendanceCheck: '등교 상태 확인', saNoRecord: '해당 시각 기록 없음',
                saHiddenProfile: '숨김 관리자 프로필', saDeletePrompt: '앱을 삭제하시겠습니까?',
                saPermissionDenied: '권한이 없습니다.', saAdminPanel: '관리자 패널 · 열람 전용',
                saSeaAttachment: '스캔 첨부 · 한세아 메모', saEditHistory: '취향 항목 · 수정 12회',
                saUnknownMark: '[모름 / 공란]', saStatusActive: '프로필 사용 중'
            },
            en: {
                newsSource: 'NEVERGRAD TIMES', newsMeta: '3 months later · Society', live: 'LIVE',
                investigation: 'Investigation', related: 'Related reports', chart: 'Victim reports',
                evidence: 'Evidence secured', witness: 'Key witness record',
                newsBadges: ['Unlicensed facility', 'Clinical trials', 'Memory disorders'],
                org: 'EDINA FOUNDATION', stamp: 'CONFIDENTIAL', fileId: 'NVG-13 / FINAL',
                reportTitle: 'Project Nevergrad Final Report', sideLabel: 'Subject identity package',
                note: 'Cross-checking observation logs and dosage records', footer: 'Scan confidence',
                cycle: 'Cycle', subject1: 'Kim Dojin', subject7: 'Kim Taeho', done: 'Processed',
                anomaly: 'Seolhwa contact / escape conspiracy', active: 'Active',
                saAppTitle: 'Haedoji Smart Campus · Safety App', saLogTitle: 'Notification Log',
                saAttendanceCheck: 'School attendance status check', saNoRecord: 'No entry at this timestamp',
                saHiddenProfile: 'Hidden Admin Profile', saDeletePrompt: 'Uninstall this app?',
                saPermissionDenied: 'Permission denied.', saAdminPanel: 'ADMIN PANEL · READ ONLY',
                saSeaAttachment: 'Attached Scan · Sea\'s Note', saEditHistory: 'Preference field · 12 edits',
                saUnknownMark: '[Unknown / Blank]', saStatusActive: 'Profile Active'
            },
            ja: {
                newsSource: 'NEVERGRAD TIMES', newsMeta: '3か月後 · 社会', live: '速報',
                investigation: '調査報道', related: '関連報道', chart: '被害申告の推移',
                evidence: '確保済み証拠', witness: '主要通報者記録',
                newsBadges: ['無認可施設', '臨床試験', '記憶障害'],
                org: 'EDINA FOUNDATION', stamp: '機密', fileId: 'NVG-13 / FINAL',
                reportTitle: 'プロジェクト・ネバーグラード 最終報告書', sideLabel: '被験者IDパッケージ',
                note: '観察記録と投薬記録を照合中', footer: 'スキャン信頼度',
                cycle: '周回', subject1: 'キム・ドジン', subject7: 'キム・テホ', done: '処理完了',
                anomaly: 'イ・ソルファ接触 / 脱出共謀', active: '進行中',
                saAppTitle: 'ヘドジ・スマートキャンパス · 安全アプリ', saLogTitle: '通知履歴',
                saAttendanceCheck: '登校状況確認', saNoRecord: '該当時刻の記録なし',
                saHiddenProfile: '非表示管理者プロファイル', saDeletePrompt: 'アプリを削除しますか？',
                saPermissionDenied: '権限がありません。', saAdminPanel: '管理パネル · 閲覧専用',
                saSeaAttachment: '添付スキャン · セアのメモ', saEditHistory: '好み欄 · 修正12回',
                saUnknownMark: '[不明 / 空欄]', saStatusActive: 'プロファイル有効'
            },
            es: {
                newsSource: 'NEVERGRAD TIMES', newsMeta: '3 meses después · Sociedad', live: 'DIRECTO',
                investigation: 'Investigación', related: 'Informes relacionados', chart: 'Reportes de víctimas',
                evidence: 'Pruebas aseguradas', witness: 'Registro de testigo clave',
                newsBadges: ['Instalación no autorizada', 'Ensayos clínicos', 'Trastornos de memoria'],
                org: 'FUNDACIÓN EDINA', stamp: 'CONFIDENCIAL', fileId: 'NVG-13 / FINAL',
                reportTitle: 'Proyecto Nevergrad — Informe Final', sideLabel: 'Paquete de identidad del sujeto',
                note: 'Cotejando registros de observación y dosificación', footer: 'Confianza del escaneo',
                cycle: 'Ciclo', subject1: 'Kim Dojin', subject7: 'Kim Taeho', done: 'Procesado',
                anomaly: 'Contacto con Seolhwa / plan de fuga', active: 'Activo',
                saAppTitle: 'Campus Inteligente Haedoji · Seguridad', saLogTitle: 'Historial de notificaciones',
                saAttendanceCheck: 'Control de asistencia escolar', saNoRecord: 'Sin registro en esa hora',
                saHiddenProfile: 'Perfil de administrador oculto', saDeletePrompt: '¿Desinstalar esta aplicación?',
                saPermissionDenied: 'Permiso denegado.', saAdminPanel: 'PANEL ADMIN · SOLO LECTURA',
                saSeaAttachment: 'Escaneo adjunto · Nota de Sea', saEditHistory: 'Preferencia · 12 ediciones',
                saUnknownMark: '[No sé / Vacío]', saStatusActive: 'Perfil activo'
            },
            fr: {
                newsSource: 'NEVERGRAD TIMES', newsMeta: '3 mois plus tard · Société', live: 'DIRECT',
                investigation: 'Enquête', related: 'Articles liés', chart: 'Signalements de victimes',
                evidence: 'Preuves sécurisées', witness: 'Dossier du témoin clé',
                newsBadges: ['Site non agréé', 'Essais cliniques', 'Troubles de mémoire'],
                org: 'FONDATION EDINA', stamp: 'CONFIDENTIEL', fileId: 'NVG-13 / FINAL',
                reportTitle: 'Projet Nevergrad — Rapport Final', sideLabel: "Paquet d'identité du sujet",
                note: "Vérification croisée des observations et des dosages", footer: 'Fiabilité du scan',
                cycle: 'Cycle', subject1: 'Kim Dojin', subject7: 'Kim Taeho', done: 'Traité',
                anomaly: 'Contact avec Seolhwa / complot de fuite', active: 'Actif',
                saAppTitle: 'Campus Intelligent Haedoji · Sécurité', saLogTitle: 'Historique des notifications',
                saAttendanceCheck: 'Contrôle de présence scolaire', saNoRecord: 'Aucune entrée à cette heure',
                saHiddenProfile: 'Profil administrateur masqué', saDeletePrompt: 'Désinstaller cette application ?',
                saPermissionDenied: 'Autorisation refusée.', saAdminPanel: 'PANNEAU ADMIN · LECTURE SEULE',
                saSeaAttachment: 'Scan joint · Note de Sea', saEditHistory: 'Préférence · 12 révisions',
                saUnknownMark: '[Inconnu / Vide]', saStatusActive: 'Profil actif'
            },
            de: {
                newsSource: 'NEVERGRAD TIMES', newsMeta: '3 Monate später · Gesellschaft', live: 'LIVE',
                investigation: 'Recherche', related: 'Verwandte Berichte', chart: 'Opfermeldungen',
                evidence: 'Beweise gesichert', witness: 'Schlüsselzeugenakte',
                newsBadges: ['Nicht genehmigte Anlage', 'Klinische Versuche', 'Gedächtnisstörungen'],
                org: 'EDINA-STIFTUNG', stamp: 'VERTRAULICH', fileId: 'NVG-13 / FINAL',
                reportTitle: 'Projekt Nevergrad — Abschlussbericht', sideLabel: 'Identitätspaket des Subjekts',
                note: 'Abgleich von Beobachtungs- und Dosierungsprotokollen', footer: 'Scan-Verlässlichkeit',
                cycle: 'Zyklus', subject1: 'Kim Dojin', subject7: 'Kim Taeho', done: 'Abgeschlossen',
                anomaly: 'Kontakt mit Seolhwa / Fluchtplan', active: 'Aktiv',
                saAppTitle: 'Haedoji Smart Campus · Sicherheits-App', saLogTitle: 'Benachrichtigungsverlauf',
                saAttendanceCheck: 'Schulanwesenheitsprüfung', saNoRecord: 'Kein Eintrag zu dieser Uhrzeit',
                saHiddenProfile: 'Verstecktes Admin-Profil', saDeletePrompt: 'App deinstallieren?',
                saPermissionDenied: 'Berechtigung verweigert.', saAdminPanel: 'ADMIN-PANEL · NUR LESEN',
                saSeaAttachment: 'Angehängter Scan · Seas Notiz', saEditHistory: 'Präferenzfeld · 12 Änderungen',
                saUnknownMark: '[Unbekannt / Leer]', saStatusActive: 'Profil aktiv'
            },
            pt: {
                newsSource: 'NEVERGRAD TIMES', newsMeta: '3 meses depois · Sociedade', live: 'AO VIVO',
                investigation: 'Investigação', related: 'Reportagens relacionadas', chart: 'Relatos de vítimas',
                evidence: 'Provas asseguradas', witness: 'Registro da testemunha-chave',
                newsBadges: ['Instalação não autorizada', 'Ensaios clínicos', 'Distúrbios de memória'],
                org: 'FUNDAÇÃO EDINA', stamp: 'CONFIDENCIAL', fileId: 'NVG-13 / FINAL',
                reportTitle: 'Projeto Nevergrad — Relatório Final', sideLabel: 'Pacote de identidade do sujeito',
                note: 'Cruzando registros de observação e dosagem', footer: 'Confiança da varredura',
                cycle: 'Ciclo', subject1: 'Kim Dojin', subject7: 'Kim Taeho', done: 'Processado',
                anomaly: 'Contato com Seolhwa / plano de fuga', active: 'Ativo',
                saAppTitle: 'Campus Inteligente Haedoji · Segurança', saLogTitle: 'Histórico de notificações',
                saAttendanceCheck: 'Verificação de presença escolar', saNoRecord: 'Sem registro nesse horário',
                saHiddenProfile: 'Perfil de administrador oculto', saDeletePrompt: 'Desinstalar este aplicativo?',
                saPermissionDenied: 'Permissão negada.', saAdminPanel: 'PAINEL ADMIN · SOMENTE LEITURA',
                saSeaAttachment: 'Digitalização anexa · Nota de Sea', saEditHistory: 'Preferência · 12 edições',
                saUnknownMark: '[Não sei / Vazio]', saStatusActive: 'Perfil ativo'
            },
            zh: {
                newsSource: 'NEVERGRAD TIMES', newsMeta: '三个月后 · 社会', live: '快讯',
                investigation: '深度调查', related: '相关报道', chart: '受害申报趋势',
                evidence: '已获取的证据', witness: '主要举报人记录',
                newsBadges: ['无证设施', '临床试验', '记忆障碍'],
                org: 'EDINA FOUNDATION', stamp: '机密', fileId: 'NVG-13 / FINAL',
                reportTitle: 'Nevergrad 项目最终报告', sideLabel: '受试者身份资料',
                note: '正在比对观察记录与用药记录', footer: '扫描识别可信度',
                cycle: '周期', subject1: '金道镇', subject7: '金泰浩', done: '处理完毕',
                anomaly: '李雪花接触 / 共谋逃脱', active: '进行中',
                saAppTitle: '日出智慧校园 · 安全应用', saLogTitle: '通知记录',
                saAttendanceCheck: '到校状态确认', saNoRecord: '该时段无记录',
                saHiddenProfile: '隐藏管理员配置文件', saDeletePrompt: '确定要卸载此应用吗？',
                saPermissionDenied: '没有权限。', saAdminPanel: '管理面板 · 仅限查看',
                saSeaAttachment: '扫描附件 · 世雅的笔记', saEditHistory: '偏好栏位 · 修改 12 次',
                saUnknownMark: '[未知 / 留空]', saStatusActive: '配置文件已启用'
            }
        ,
            'zh-tw': {
                newsSource: 'NEVERGRAD TIMES', newsMeta: '三個月後 · 社會', live: '快訊',
                investigation: '深度調查', related: '相關報道', chart: '受害申報趨勢',
                evidence: '已獲取的證據', witness: '主要舉報人記錄',
                newsBadges: ['無證設施', '臨床試驗', '記憶障礙'],
                org: 'EDINA FOUNDATION', stamp: '機密', fileId: 'NVG-13 / FINAL',
                reportTitle: 'Nevergrad 專案最終報告', sideLabel: '受試者身份資料',
                note: '正在比對觀察記錄與用藥記錄', footer: '掃描識別可信度',
                cycle: '週期', subject1: '金道鎮', subject7: '金泰浩', done: '處理完畢',
                anomaly: '李雪花接觸 / 共謀逃脫', active: '進行中',
                saAppTitle: '日出智慧校園 · 安全應用', saLogTitle: '通知記錄',
                saAttendanceCheck: '到校狀態確認', saNoRecord: '該時段無記錄',
                saHiddenProfile: '隱藏管理員配置檔案', saDeletePrompt: '確定要解除安裝此應用嗎？',
                saPermissionDenied: '沒有許可權。', saAdminPanel: '管理面板 · 僅限檢視',
                saSeaAttachment: '掃描附件 · 世雅的筆記', saEditHistory: '偏好欄位 · 修改 12 次',
                saUnknownMark: '[未知 / 留空]', saStatusActive: '配置檔案已啟用'
            }
        };
        return copy[lang] || copy.en;
    }

    _stripVNMarkup(text) {
        return String(text || '')
            .trim()
            .replace(/^\*{1,3}/, '')
            .replace(/\*{1,3}$/, '')
            .trim();
    }

    _extractOuterQuote(text) {
        const s = this._stripVNMarkup(text);
        const pairs = [['『', '』'], ['「', '」'], ['“', '”'], ['"', '"'], ["'", "'"]];
        for (const [open, close] of pairs) {
            const start = s.indexOf(open);
            const end = s.lastIndexOf(close);
            if (start >= 0 && end > start) {
                return s.slice(start + open.length, end).replace(/["'』」]\s+["'『「]/g, ' / ').trim();
            }
        }
        return s;
    }

    _buildNewsArticleMedia(extraVars) {
        const copy = this._mediaLocale();
        const headlineRaw = this.i18n.resolve(this.i18n.get('day5_ending_true_26').text, this.state.playerName, extraVars);
        const deckRaw = this.i18n.resolve(this.i18n.get('day5_ending_true_27').text, this.state.playerName, extraVars);
        const deck = this._extractOuterQuote(deckRaw);

        return {
            type: 'newsArticle',
            source: copy.newsSource,
            meta: copy.newsMeta,
            live: copy.live,
            kicker: copy.investigation,
            headline: this._extractOuterQuote(headlineRaw),
            deck,
            badges: copy.newsBadges,
            cardLabel: copy.evidence,
            cardNumber: '#13',
            cardCaption: copy.witness,
            relatedTitle: copy.related,
            related: deck.split(/\s+\/\s+|'\s+'/).filter(Boolean).slice(0, 2),
            chartTitle: copy.chart,
            chart: [18, 31, 58, 94],
            url: 'nevergrad.local/investigation/facility-13'
        };
    }

    _buildLabDocumentMedia(sceneId, resolvedText) { var __oc163;
        const copy = this._mediaLocale();
        const playerName = (((__oc163 = this.state) === null || __oc163 === void 0 ? void 0 : __oc163.playerName)) || '{name}';
        const sceneNo = Number((sceneId.match(/_(\d+)$/) || [])[1] || 1);

        const raw = String(resolvedText || '').trim();
        const isDocumentQuote = /^\*+\s*['"`「『“]/.test(raw);
        const excerpt = isDocumentQuote ? this._stripVNMarkup(raw) : '';

        return {
            type: 'labDossier',
            variant: sceneNo >= 5 ? 'table' : (sceneNo >= 3 ? 'report' : 'intake'),
            org: copy.org,
            stamp: copy.stamp,
            fileId: copy.fileId,
            title: copy.reportTitle,
            excerpt,
            sideLabel: copy.sideLabel,
            subject: '#13',
            note: copy.note,
            footer: `${copy.footer} ${Math.min(98, 48 + sceneNo * 9)}%`,
            scan: 48 + sceneNo * 9,
            rows: [
                { cycle: `${copy.cycle} #1`, name: copy.subject1, status: copy.done },
                { cycle: `${copy.cycle} #7`, name: copy.subject7, status: copy.anomaly, tone: 'warning' },
                { cycle: `${copy.cycle} #13`, name: playerName, status: copy.active, tone: 'active' }
            ]
        };
    }

    _buildSafetyAppMedia(sceneId, resolvedText, extraVars) { var __oc163b;
        const copy = this._mediaLocale();
        const playerName = (((__oc163b = this.state) === null || __oc163b === void 0 ? void 0 : __oc163b.playerName)) || (extraVars && extraVars.name) || 'Player';
        const getSceneQuote = (id) => { var __sg;
            const raw = (((__sg = this.i18n) === null || __sg === void 0 ? void 0 : __sg.get(id)) && __sg.get(id).text) || '';
            return this._extractOuterQuote(this.i18n.resolve(raw, playerName, extraVars));
        };

        let variant = 'normal';
        let alertTitle = copy.saAppTitle;
        let alertBody = '';
        let badge = copy.saStatusActive;
        let statusTone = 'normal';
        let items = [];

        if (sceneId === 'day4_morning_commute_2') {
            variant = 'glitch';
            statusTone = 'danger';
            badge = 'SUBJECT #1—';
            alertBody = getSceneQuote('day4_morning_commute_2');
        } else if (sceneId === 'day4_morning_commute_3') {
            variant = 'normal';
            alertBody = getSceneQuote('day4_morning_commute_3');
        } else if (sceneId === 'day4_morning_commute_4') {
            variant = 'log';
            alertTitle = copy.saLogTitle;
            items = [
                { time: '08:13', label: '---', muted: true },
                { time: '08:14', label: copy.saAttendanceCheck, muted: false }
            ];
        } else if (sceneId === 'day4_morning_commute_5') {
            variant = 'admin-badge';
            statusTone = 'warning';
            badge = copy.saHiddenProfile;
            alertBody = copy.saStatusActive;
        } else if (sceneId === 'day4_morning_commute_6') {
            variant = 'delete-denied';
            statusTone = 'danger';
            badge = copy.saHiddenProfile;
            alertTitle = copy.saDeletePrompt;
            alertBody = copy.saPermissionDenied;
        } else if (sceneId === 'day4_night_save_glitch_2') {
            variant = 'night-alert';
            alertBody = getSceneQuote('day4_night_save_glitch_3');
        } else if (sceneId === 'day4_night_save_glitch_3') {
            variant = 'night-glitch';
            statusTone = 'danger';
            badge = 'SYNC #13';
            alertBody = getSceneQuote('day4_night_save_glitch_3');
        } else if (sceneId === 'day4_night_save_glitch_4') {
            variant = 'night-log';
            alertTitle = copy.saLogTitle;
            items = [
                { time: '23:41', label: copy.saNoRecord, muted: true }
            ];
        } else if (sceneId === 'day4_night_save_glitch_5') {
            variant = 'night-glitch';
            statusTone = 'danger';
            badge = 'NEVERGRAD';
            alertBody = this._stripVNMarkup(resolvedText);
        } else {
            variant = 'admin-panel';
            statusTone = 'danger';
            badge = copy.saAdminPanel;
            alertTitle = copy.saSeaAttachment;
            alertBody = this._stripVNMarkup(resolvedText);
            items = [
                { time: '#01–#12', label: copy.saEditHistory, muted: false },
                { time: 'NOTE', label: copy.saUnknownMark, muted: true }
            ];
        }

        return {
            type: 'safetyApp',
            variant,
            appTitle: copy.saAppTitle,
            alertTitle,
            alertBody,
            badge,
            statusTone,
            items
        };
    }

    _handleMetaEffect(effect) { var __oc164;
        const endingMap = {
            graduationSlots: 'TRUE',
            escapeSlot: 'ESCAPE',
            resistSlot: 'RESIST',
            forgetSlot: 'FORGET',
            ghostSlot: 'GHOST',
            complicitSlot: 'COMPLICIT'
        };
        const endingKey = endingMap[effect];
        if (!endingKey || !this.glitchAdvanced) return;

        (((__oc164 = document.body) === null || __oc164 === void 0 ? void 0 : __oc164.classList.add('ending-credit-mode')));
        this.glitchAdvanced.showEndingCreditSaveUI(
            this.save,
            this.state.playerName || 'Player',
            endingKey
        );
    }

    _playSceneFade(direction, duration = 700) {
        const screen = document.getElementById('game-screen') || document.body;
        if (!screen) return;

        const overlay = document.createElement('div');
        overlay.className = `scene-fade-overlay scene-fade-${direction}`;
        Object.assign(overlay.style, {
            position: 'fixed',
            inset: '0',
            background: '#000',
            opacity: direction === 'in' ? '1' : '0',
            pointerEvents: 'none',
            transition: `opacity ${duration}ms ease`,
            zIndex: '9998'
        });
        screen.appendChild(overlay);

        requestAnimationFrame(() => {
            overlay.style.opacity = direction === 'in' ? '0' : '1';
        });

        setTimeout(() => overlay.remove(), duration + 120);
    }

    _shouldAutoAdvanceSilentScene(scene, text) {
        if (text) return false;
        if (scene.choices || scene.interaction) return false;
        if (scene.endingTitle || scene.cageLoop) return false;
        return Boolean(
            scene.autoAdvance ||
            scene.next ||
            scene.branches ||
            scene.affinityBranches ||
            scene.changeDay ||
            scene.changeSlot
        );
    }

    _queueAutoAdvance(scene, delayOverride) {
        clearTimeout(this._autoAdvanceTimer);
        const delay = typeof delayOverride === 'number'
            ? delayOverride
            : (typeof scene.autoAdvanceDelay === 'number' ? scene.autoAdvanceDelay : (scene.autoAdvance ? 0 : 120));

        this._autoAdvanceTimer = this.sceneLifecycle.timeout(() => {
            if (this.currentSceneData !== scene || this._endingReached) return;
            if (this._isGameplayPaused()) { this._queueAutoAdvance(scene, 100); return; }
            this._advanceScene();
        }, Math.max(0, delay));
    }

    _advanceScene() { var __oc165, __oc166, __oc167, __oc168;
        if ((((__oc166 = (__oc165 = this.renderer) === null || __oc165 === void 0 ? void 0 : __oc165.cgTransition) === null || __oc166 === void 0 ? void 0 : __oc166.active)) || this._waitingForCG) return;
        if (this._waitingForText || this._isGameplayPaused()) return;
        // CAGE END 모드에서는 무한 루프 텍스트 출력
        if (this._cageMode) {
            this._cageAdvance();
            return;
        }

        if (!this.currentSceneData) return;
        if (this._endingReached) return;
        const scene = this.currentSceneData;

        if (this.isGalleryReplay && /^day5_archive_cycle(?:07_75|12_76)$/.test(this.state.currentScene)) {
            this._finishGalleryReplay();
            return;
        }

        if (scene.redirect === 'cupid-gate') {
            this._redirectToCupidGate(scene.next || null);
            return;
        }

        if (scene.branches) {
            const next = this._resolveBranch(scene.branches);
            if (next) { this._loadScene(next); return; }
        }

        if (scene.affinityBranches) {
            const next = this._resolveAffinityBranch(scene);
            if (next) { this._loadScene(next); return; }
        }

        // 장르 전환 트리거 — 상태 전환 + 브라우저 탭 기믹 활성화 + 앱 아이콘 금 간 방패로
        if (scene.triggerGenreShift) {
            if (this.state && typeof this.state.triggerGenreShift === 'function') {
                this.state.triggerGenreShift();
            }
            this.glitch.initTabGimmick(this.state);
            if (this.favicon) {
                this.favicon.sync({
                    saveMeta: (((__oc168 = (__oc167 = this.save) === null || __oc167 === void 0 ? void 0 : __oc167.getMeta) === null || __oc168 === void 0 ? void 0 : __oc168.call(__oc167))),
                    state: this.state
                });
            }
        }

        // 날짜 변경 (day1_night_end → day2_morning_start 등)
        if (scene.changeDay) {
            this.state.currentDay = scene.changeDay;
            // 콘솔 이스터에그 — Day별 설화 메시지 업데이트
            this.glitch.initConsoleEasterEgg(scene.changeDay);

            // 푸시 알림 스케줄링 (SCENARIO.md 5140-5153)
            if (this.metaHorror) {
                this.metaHorror.scheduleExitNotification(
                    scene.changeDay,
                    this.save.isNewGamePlus(),
                    this.save.getMeta().lastEnding
                );
            }

            // Day 5 노이즈 필터 활성화
            if (scene.changeDay >= 5 && this.glitchAdvanced) {
                this.glitchAdvanced.enableDay5NoiseFilter();
            }
        }
        if (scene.changeSlot) {
            this.state.currentSlot = scene.changeSlot;
        }

        if (scene.next) this._loadScene(scene.next);
        else if (this._isEndingScene(this.state.currentScene) && !scene.choices && !scene.interaction) {
            this._showEndingTitle('', null);
        }
    }

    // ===== Choices =====

    _showChoices(choices, labels) { var __oc173, __oc174, __oc175;
        const scope = this.sceneLifecycle;
        const panel = document.getElementById('choice-panel');
        if (!panel) return;

        panel.innerHTML = '';
        panel.classList.remove('hidden');
        let choiceSelected = false;
        let visibleChoiceIdx = 0;

        choices.forEach((choice, choiceIdx) => { var __oc169;
            if (choice.condition && !this._checkCondition(choice.condition)) return;
            if (choice.excludeCondition && this.state.hasFlag(choice.excludeCondition)) return;

            const btn = document.createElement('button');
            btn.className = 'choice-btn';
            const label = ((labels === null || labels === void 0 ? void 0 : labels[choiceIdx])) || ((((__oc169 = this.i18n) === null || __oc169 === void 0 ? void 0 : __oc169.currentLang)) === 'ko' ? `선택 ${choiceIdx + 1}` : `Choice ${choiceIdx + 1}`);
            const displayedIndex = visibleChoiceIdx++;
            btn.textContent = label;

            // 시차(stagger) 애니메이션: 각 버튼이 80ms 간격으로 순차 등장
            btn.style.animationDelay = `${displayedIndex * 80}ms`;

            // 글리치: 선택지 깜빡임
            if (choice.glitchFlicker) {
                setTimeout(() => {
                    this.glitch.flickerChoice(btn, choice.glitchFlicker, btn.textContent, {
                        duration: choice.glitchDuration,
                        color: choice.glitchColor
                    });
                }, choice.glitchDelay || 1500);
            }

            btn.addEventListener('click', () => { var __oc170, __oc171, __oc172;
                if (choiceSelected) return;
                choiceSelected = true;
                (((__oc170 = this.audio) === null || __oc170 === void 0 ? void 0 : __oc170.playUIChoiceSelect()));
                this._recordChoiceTelemetry(
                    this.state.currentScene,
                    choice,
                    label,
                    displayedIndex
                );
                const completeChoice = scope.guard(() => {
                    panel.classList.add('hidden');
                    if (choice.stats) {
                        for (const [charId, changes] of Object.entries(choice.stats)) {
                            for (const [stat, val] of Object.entries(changes)) {
                                this.state.changeStat(charId, stat, val);
                                var __oc_ss;
                                if (stat === 'affinity' && val !== 0 && !((__oc_ss = this.currentSceneData) === null || __oc_ss === void 0 ? void 0 : __oc_ss.silentStats)) {
                                    this._playStatChangeFX(stat, val, charId);
                                }
                            }
                        }
                    }
                    if (choice.setFlags) this.state.setFlags(choice.setFlags);
                    if (choice.redirect === 'cupid-gate' && choice.immediateCross) {
                        this._redirectToCupidGate('day5_lunch_end', { immediate: true });
                        return;
                    }
                    if (choice.next) this._loadScene(choice.next);
                    else if (choice.returnToTitle) this._showEndingTitle('', null);
                });
                if ((((__oc172 = (__oc171 = window.NevergradMotion) === null || __oc171 === void 0 ? void 0 : __oc171.choiceSelect) === null || __oc172 === void 0 ? void 0 : __oc172.call(__oc171, btn, panel, completeChoice)))) {
                    return;
                }
                completeChoice();
            });

            panel.appendChild(btn);
        });

        // NG+ 선택지 스테이닝 (SCENARIO.md 5036-5047)
        if (this.glitchAdvanced && this.save.isNewGamePlus()) {
            const btns = Array.from(panel.querySelectorAll('.choice-btn'));
            this.glitchAdvanced.applyChoiceStaining(btns, this.state.currentScene, this.save);
        }

        // 씬 글리치에서 예약된 duplicateChoice (SCENARIO.md 5435)
        // 두 번째 선택지가 첫 번째와 같은 텍스트로 변조됨 — "선택 불가" 절망감
        if (this._pendingDuplicateChoice) {
            this._pendingDuplicateChoice = false;
            const btns = panel.querySelectorAll('.choice-btn');
            if (btns.length >= 2) {
                const firstText = btns[0].textContent;
                setTimeout(() => {
                    btns[1].textContent = firstText;
                    btns[1].classList.add('glitch-text');
                    setTimeout(() => btns[1].classList.remove('glitch-text'), 500);
                }, 1200);
            }
        }

        // 씬 글리치에서 예약된 forceChoice 처리
        if (typeof this._pendingForceChoice === 'number') {
            const forcedIdx = this._pendingForceChoice;
            this._pendingForceChoice = null;
            const buttons = panel.querySelectorAll('.choice-btn');
            if (buttons.length > 0) {
                this.glitch.forceChoice(Array.from(buttons), forcedIdx);
            }
        }

        // 씬 글리치에서 예약된 flickerChoice 처리
        if (this._pendingFlickerChoice) {
            const { index, text, duration, color } = this._pendingFlickerChoice;
            this._pendingFlickerChoice = null;
            const buttons = panel.querySelectorAll('.choice-btn');
            const btn = buttons[index];
            if (btn) {
                const flickerLabel = this._resolveEffectText(text);
                setTimeout(() => {
                    this.glitch.flickerChoice(btn, flickerLabel, btn.textContent, { duration, color });
                }, 1500);
            }
        }

        // 📌 렌파이 스타일 연타 방지: 마지막 버튼 애니메이션 완료 후 클릭 활성화
        const allBtns = panel.querySelectorAll('.choice-btn');
        const reducedMotion = (((__oc173 = window.matchMedia) === null || __oc173 === void 0 ? void 0 : __oc173.call(window, '(prefers-reduced-motion: reduce)').matches));
        if (!reducedMotion && (((__oc175 = (__oc174 = window.NevergradMotion) === null || __oc174 === void 0 ? void 0 : __oc174.choicesIn) === null || __oc175 === void 0 ? void 0 : __oc175.call(__oc174, panel, Array.from(allBtns))))) {
            return;
        }
        const totalDelay = reducedMotion ? 0 : (allBtns.length - 1) * 80 + 1500;
        setTimeout(() => {
            const buttons = panel.querySelectorAll('.choice-btn');
            if (buttons) {
                buttons.forEach(b => b.classList.add('choice-ready'));
            }
        }, totalDelay);
    }

    // ===== Timed Choices (Day 4~5 타이머 선택지) =====

    /**
     * 타이머 선택지 표시 — 약물 패널티(drank_riin_drink) 시 타이머 감산
     */
    _showTimedChoices(scene, labels) {
        const scope = this.sceneLifecycle;
        let timeMs = scene.timedChoice;

        // 약물 패널티: 리인 음료를 마셨으면 Day 4+ 타이머 -2초
        if (this.state.hasFlag('drank_riin_drink') && this.state.currentDay >= 4) {
            timeMs = Math.max(2000, timeMs - 2000);
        }

        // 약물 시야 흐림: 타이머 시작 직전 블랙아웃
        const startChoices = () => { var __oc176;
            if (scope.disposed || this.currentSceneData !== scene) return;
            const startedAt = Date.now();
            if ((((__oc176 = this.choiceAdvanced) === null || __oc176 === void 0 ? void 0 : __oc176.showTimedChoice))) {
                this.choiceAdvanced.showTimedChoice(labels, timeMs, -1, { skipDrugPenalty: true })
                    .then(scope.guard((idx) => { var __oc177; return (
this._handleTimedResult(
                        scene,
                        idx,
                        labels,
                        timeMs,
                        (((__oc177 = this.choiceAdvanced.elapsedMs) !== null && __oc177 !== void 0 ? __oc177 : (Date.now() - startedAt)))
                    )
); }));
                return;
            }

            this.choices.showTimedChoices(
                scene.choices,
                labels,
                Math.round(timeMs / 1000),
                -1, // timeout sentinel
                scope.guard((idx) => this._handleTimedResult(
                    scene,
                    idx,
                    labels,
                    timeMs,
                    Date.now() - startedAt
                ))
            );
        };

        if (this.state.hasFlag('drank_riin_drink') && this.state.currentDay >= 4) {
            this.glitch.drugBlur(500).then(startChoices);
        } else {
            startChoices();
        }
    }

    /**
     * 타이머 선택지 결과 처리
     */
    _handleTimedResult(scene, idx, labels = [], timeMs = scene.timedChoice, elapsedMs = 0) { var __oc178;
        // 타임아웃 (idx < 0 또는 범위 초과)
        if (idx < 0 || idx >= scene.choices.length) {
            this.state.recordTimedChoice(this.state.currentScene, timeMs, elapsedMs, true);
            if (scene.timeoutFlags) this.state.setFlags(scene.timeoutFlags);
            if (scene.timeoutNext) {
                this._loadScene(scene.timeoutNext);
            }
            return;
        }

        // 정상 선택
        const choice = scene.choices[idx];
        if (!choice) return;

        this._recordChoiceTelemetry(
            this.state.currentScene,
            choice,
            ((labels === null || labels === void 0 ? void 0 : labels[idx])) || ((((__oc178 = this.i18n) === null || __oc178 === void 0 ? void 0 : __oc178.currentLang)) === 'ko' ? `선택 ${idx + 1}` : `Choice ${idx + 1}`),
            idx,
            { timed: true, timeMs, elapsedMs, timedOut: false }
        );

        if (choice.stats) {
            for (const [charId, changes] of Object.entries(choice.stats)) {
                for (const [stat, val] of Object.entries(changes)) {
                    this.state.changeStat(charId, stat, val);
                    if (stat === 'affinity' && val !== 0) {
                        this._playStatChangeFX(stat, val, charId);
                    }
                }
            }
        }
        if (choice.setFlags) this.state.setFlags(choice.setFlags);
        if (choice.next) this._loadScene(choice.next);
    }

    _startSceneInteraction(interaction) { var __oc179, __oc180;
        if (!interaction) return;

        this._stopAuto();
        this._stopSkip();
        this._clickLocked = true;
        if (this._clickLockTimer) {
            clearTimeout(this._clickLockTimer);
            this._clickLockTimer = null;
        }

        const finish = this.sceneLifecycle.guard(() => this._finishSceneInteraction(interaction));

        if (interaction.type === 'photo_deck' && (((__oc179 = this.glitchAdvanced) === null || __oc179 === void 0 ? void 0 : __oc179.showPhotoDeck))) {
            this.glitchAdvanced.showPhotoDeck({
                deck: interaction.deck,
                onComplete: finish
            });
            return;
        }

        if (interaction.type === 'locker_search' && (((__oc180 = this.glitchAdvanced) === null || __oc180 === void 0 ? void 0 : __oc180.showLockerSearch))) {
            this.glitchAdvanced.showLockerSearch({
                search: interaction.search,
                onComplete: finish
            });
            return;
        }

        finish();
    }

    _finishSceneInteraction(interaction) {
        this._clickLocked = false;

        if (((interaction === null || interaction === void 0 ? void 0 : interaction.setFlags))) this.state.setFlags(interaction.setFlags);
        if (((interaction === null || interaction === void 0 ? void 0 : interaction.evidence))) {
            const added = this.state.addEvidence(interaction.evidence);
            if (added) this._showEvidenceToast(interaction.evidence);
        }
        if (((interaction === null || interaction === void 0 ? void 0 : interaction.next))) this._loadScene(interaction.next);
    }

    _showEvidenceToast(evidence) { var __oc181, __oc182, __oc183;
        const existing = document.querySelector('#evidence-toast');
        if (existing) existing.remove();

        const toast = document.createElement('div');
        toast.id = 'evidence-toast';
        toast.className = 'save-toast evidence-toast';
        const lang = (((__oc181 = this.i18n) === null || __oc181 === void 0 ? void 0 : __oc181.currentLang)) || 'ko';
        const labels = {
            ko: '증거 확보',
            en: 'Evidence secured',
            ja: '証拠を確保',
            es: 'Prueba asegurada',
            fr: 'Preuve sécurisée',
            de: 'Beweis gesichert',
            pt: 'Prova assegurada',
            zh: '获得证据'
        ,
            'zh-tw': '獲得證據'
        };
        const name = ((evidence === null || evidence === void 0 ? void 0 : evidence.name)) ? `: ${evidence.name}` : '';
        toast.textContent = `${labels[lang] || labels.en}${name}`;
        document.body.appendChild(toast);

        if ((((__oc183 = (__oc182 = window.NevergradMotion) === null || __oc182 === void 0 ? void 0 : __oc182.toast) === null || __oc183 === void 0 ? void 0 : __oc183.call(__oc182, toast, 2200, () => toast.remove())))) {
            return;
        }

        requestAnimationFrame(() => toast.classList.add('save-toast-visible'));
        setTimeout(() => {
            toast.classList.remove('save-toast-visible');
            toast.classList.add('save-toast-hiding');
            setTimeout(() => toast.remove(), 400);
        }, 2200);
    }

    _recordChoiceTelemetry(sceneId, choice, label, displayedIndex, options = {}) {
        this.save.recordChoice(sceneId, displayedIndex, label);

        const routeKey = this._detectRouteSelection(((choice === null || choice === void 0 ? void 0 : choice.next)));
        if (routeKey) {
            this.state.recordRouteSelection(routeKey);
        }

        if (((choice === null || choice === void 0 ? void 0 : choice.next)) && /(?:^|_)seolhwa(?:_|$)/.test(choice.next)) {
            this.state.recordSeolhwaAttempt();
        }

        if (options.timed) {
            this.state.recordTimedChoice(
                sceneId,
                options.timeMs,
                options.elapsedMs,
                !!options.timedOut
            );
        }
    }

    _detectRouteSelection(nextSceneId) {
        if (!nextSceneId || typeof nextSceneId !== 'string') return null;
        if (/(?:^|_)sea(?:_|$)/.test(nextSceneId)) return 'sea';
        if (/(?:^|_)yuna(?:_|$)/.test(nextSceneId)) return 'yuna';
        if (/(?:^|_)riin(?:_|$)/.test(nextSceneId)) return 'riin';
        if (/(?:^|_)eunsu(?:_|$)/.test(nextSceneId)) return 'eunsu';
        if (/(?:^|_)(alone|home)(?:_|$)/.test(nextSceneId)) return 'alone';
        return null;
    }

    // ===== Branch Resolution =====

    _resolveBranch(branches) {
        for (const b of branches) {
            if (b.affinityLeader && this.state.getAffinityLeader() !== b.affinityLeader) continue;
            if (b.condition && !this._checkCondition(b.condition)) continue;
            if (b.excludeCondition && this.state.hasFlag(b.excludeCondition)) continue;
            return b.next;
        }
        return null;
    }

    /**
     * condition이 문자열이면 단일 플래그, 배열이면 모두 충족 확인
     */
    _checkCondition(cond) {
        if (Array.isArray(cond)) return cond.every(c => this.state.hasFlag(c));
        return this.state.hasFlag(cond);
    }

    _resolveAffinityBranch(scene) {
        const charId = scene.affinityChar;
        if (!charId) return null;
        const aff = this.state.getDisplayAffinity(charId);
        const sorted = [...(scene.affinityBranches || [])].sort((a, b) => b.minAffinity - a.minAffinity);
        for (const b of sorted) {
            if (aff >= b.minAffinity) return b.next;
        }
        return null;
    }

    // ===== Character Image Resolution =====

    /**
     * "sea_smile" → CONFIG.EXPRESSIONS.sea.smile 경로로 변환
     */
    _resolveCharImage(key) { var __oc184;
        if (!key || key.includes('/')) return key; // 이미 경로면 그대로
        const idx = key.indexOf('_');
        if (idx === -1) return key;
        const charId = key.substring(0, idx);
        const expression = key.substring(idx + 1);
        return (((__oc184 = CONFIG.EXPRESSIONS[charId]) === null || __oc184 === void 0 ? void 0 : __oc184[expression])) || key;
    }

    // ===== Glitch =====

    /**
     * 장면 경계에서 지속 오버레이를 정리한다.
     * - adminPanel: save_glitch 구간에서만 표시, mirror 진입 시 제거
     * - mirrorReflection: mirror_hit1 구간에서만 표시
     * - mirrorWipe/photoOverlay: 각각 해당 씬을 벗어나면 제거
     */
    /**
     * SCENARIO.md 5652-5658: 실시간 시계 연동 — 단 하나의 시간 기믹
     * 자정~새벽 3시(로컬 시간) 사이에 Day 4~5 복도 씬에 진입하면
     * 1회만 팬텀 지문을 띄운다. 세션당 1회, 재진입 재표시 없음.
     * @private
     */
    _checkLatenightGimmick(sceneId) { var __oc185;
        if (!this.glitchAdvanced) return;
        // 이미 표시됨 → 스킵
        if (this.state.hasFlag('latenight_shown')) return;
        // Inherited backgrounds count too; scene IDs describe story time, not location.
        if (![4, 5].includes(this.state.currentDay) || this._isEndingScene(sceneId)) return;
        const background = this.state.currentBackground || '';
        if (!/(?:^|\/)[^/]*(?:corridor|hallway)[^/]*\.(?:webp|png|jpe?g)(?:[?#]|$)/i.test(background)) return;
        // 로컬 시간 체크
        const hour = new Date().getHours();
        if (hour < 0 || hour >= 3) return;

        this.state.setFlag('latenight_shown');
        const text = (((__oc185 = this.i18n) === null || __oc185 === void 0 ? void 0 : __oc185.getUI('latenightAlone'))) ||
            '\uC774 \uC2DC\uAC04\uC5D0 \uAE68\uC5B4 \uC788\uB294 \uAC74 \uB098\ubfd0\uC77C\uAE4C.';
        // 화면 중앙 위쪽에 2.8초간 팬텀 텍스트
        this.glitchAdvanced.showGhostText(text, 50, 22, 2800);
    }

    /**
     * SCENARIO.md 5623: 이어폰 미감지 시 거울 씬 직전 팬텀 힌트
     * "이어폰을 끼면 더 잘 들릴 텐데." 0.5초 노출.
     * day4_night_save_glitch_20 (거울 진입 직전 씬)에서 단 1회.
     * @private
     */
    _checkHeadphoneHint(sceneId) { var __oc186, __oc187, __oc188;
        if (!this.glitchAdvanced) return;
        if (sceneId !== 'day4_night_save_glitch_20') return;
        if (this.state.hasFlag('headphone_hint_shown')) return;
        // 바이노럴 활성 상태면 이어폰 착용 중 → 힌트 불필요
        if ((((__oc187 = (__oc186 = this.audio) === null || __oc186 === void 0 ? void 0 : __oc186.isBinauralActive) === null || __oc187 === void 0 ? void 0 : __oc187.call(__oc186)))) return;

        this.state.setFlag('headphone_hint_shown');
        const text = (((__oc188 = this.i18n) === null || __oc188 === void 0 ? void 0 : __oc188.getUI('headphoneHint'))) ||
            '\uC774\uC5B4\uD3F0\uC744 \uB07C\uBA74 \uB354 \uC798 \uB4E4\uB9B4 \uD150\uB370.';
        this.glitchAdvanced.showGhostText(text, 50, 78, 500);
    }

    _cleanupPersistentOverlays(sceneId, scene) { var __oc189, __oc190, __oc191, __oc192;
        if (!this.glitchAdvanced) return;
        const g = ((scene === null || scene === void 0 ? void 0 : scene.glitch)) || {};
        const inSaveGlitch = /^day4_night_save_glitch_(?:[7-9]|1[0-8])$/.test(sceneId);
        if (!inSaveGlitch && !g.adminPanel) {
            this.glitchAdvanced.hideAdminPanel();
        }
        const inMirrorHit1 = /day4_night_(mirror_hit1|deduction_)/.test(sceneId);
        if (!inMirrorHit1 && !g.mirrorReflection) {
            this.glitchAdvanced.hideMirrorReflection();
        }
        const inMirrorSwipe = /day4_night_mirror_swipe/.test(sceneId);
        if (!inMirrorSwipe && !g.mirrorWipe) {
            (((__oc190 = (__oc189 = this.glitchAdvanced)._teardownMirrorWipe) === null || __oc190 === void 0 ? void 0 : __oc190.call(__oc189)));
        }
        if (!g.photoOverlay && !/mirror_hit2|mirror_overlay/.test(sceneId)) {
            this.glitchAdvanced.hidePhotoOverlay();
        }
        // 서명 패드: 전용 씬 밖에서는 즉시 제거
        if (sceneId !== 'day5_ending_complicit_sign' && !g.requireSignature) {
            (((__oc192 = (__oc191 = this.glitchAdvanced).hideSignaturePad) === null || __oc192 === void 0 ? void 0 : __oc192.call(__oc191)));
        }
    }

    _handleGlitch(g) { var __oc193, __oc194, __oc195, __oc196, __oc197, __oc198, __oc199, __oc200, __oc201, __oc202, __oc203, __oc204, __oc205, __oc206, __oc207;
        if (!g) return;
        if (typeof g === 'string') {
            this._handleNamedGlitch(g);
            return;
        }
        if (g.type === 'flicker') this.glitch.screenNoise(g.duration || g.flickerDuration || 240);
        if (g.noise) this.glitch.screenNoise(g.noiseDuration);
        if (g.screenFlash) this._screenFlash(g.flashDuration || 120);
        if (g.memoryFlash) {
            const flash = this._normalizeMemoryFlash(g.memoryFlash);
            this.glitch.memoryFlash(flash);
            const flashed = String(flash.image || '');
            if (flashed.includes('cg_gate_bloom') || flashed.includes('cupid_heroine_memory') || flashed.includes('/crossover/')) {
                this._crackleAndBuzz();
            }
        }
        if (g.corruptText) this._corruptDialogueText(g);
        if (g.mirrorReveal) this._showMirrorReveal(g.mirrorReveal);
        if (g.drugBlur) (((__oc194 = (__oc193 = this.glitch).drugBlur) === null || __oc194 === void 0 ? void 0 : __oc194.call(__oc193, g.drugBlurDuration || 700)));
        if (g.borderPulse) this._pulseDialogueBorder(g.borderPulseDuration || 1200);
        if (g.textReplace) this._applyTitleTextReplace(g.textReplace);
        if (g.silence) {
            // AudioManager 우선, 폴백: 레거시 HTML5 Audio
            if ((((__oc195 = this.audio) === null || __oc195 === void 0 ? void 0 : __oc195.ctx))) {
                this.audio.silenceDrop(g.silenceDuration);
            } else {
                this.glitch.silenceDrop(this.renderer.bgmAudio, g.silenceDuration);
            }
        }
        if (g.themeShift) { this.state.setTheme(g.themeShift); this.glitch.shiftTheme(g.themeShift); }
        if (g.heavy || g.heavyGlitch) this.glitch.heavyGlitch(g.heavyDuration);
        if (g.ghostText) {
            if ((((__oc196 = this.state) === null || __oc196 === void 0 ? void 0 : __oc196.currentScene)) === 'day1_xover_seolhwa_1') this._crackleAndBuzz();
            const showGhostText = () => this.glitch.ghostText(
                this._resolveEffectText(g.ghostText),
                g.ghostX || 50,
                g.ghostY || 30,
                g.ghostDuration || 2000
            );
            if (g.ghostDelay) {
                setTimeout(showGhostText, g.ghostDelay);
            } else {
                showGhostText();
            }
        }
        if (g.ngPlusGhostText && (((__oc197 = this.save) === null || __oc197 === void 0 ? void 0 : __oc197.isNewGamePlus()))) {
            this.glitch.ghostText(
                this._resolveEffectText(g.ngPlusGhostText),
                g.ghostX || 50,
                g.ghostY || 60,
                g.ghostDuration || 500
            );
        }
        if (g.mirrorFog) {
            this.glitch.showMirrorFog();
        }
        if (g.endingCreditSaveUI && this.glitchAdvanced) {
            this.glitchAdvanced.showEndingCreditSaveUI(
                this.save,
                this.state.playerName || (((__oc199 = (__oc198 = this.i18n) === null || __oc198 === void 0 ? void 0 : __oc198.getCharacterName) === null || __oc199 === void 0 ? void 0 : __oc199.call(__oc198, 'me'))) || 'Player',
                g.endingCreditSaveUI
            );
        }
        if (g.expressionFlash) {
            this.glitch.expressionFlash(
                document.getElementById('char-center'), g.expressionFlash, g.flashDuration
            );
        }
        if (g.screenShake || g.shake) {
            const gameScreen = document.getElementById('game-screen');
            if (gameScreen) {
                gameScreen.classList.add('screen-shake');
                setTimeout(() => gameScreen.classList.remove('screen-shake'), g.shakeDuration || 500);
            }
        }
        if (g.shatterStatLabel) {
            const statEl = document.getElementById('stat-display');
            if (statEl) this.glitch.shatterStatLabel(statEl);
        }
        if (typeof g.forceChoice === 'number') {
            this._pendingForceChoice = g.forceChoice;
        }
        if (g.duplicateChoice) {
            this._pendingDuplicateChoice = true;
        }
        if (g.phoneFlash && this.deviceGimmick) {
            const phoneFlashText = this._resolveEffectText(g.phoneFlashText);
            this.deviceGimmick.flashPhoneNotification(
                phoneFlashText,
                g.phoneFlashDuration || 300
            );
        }
        if (g.appKill && this.deviceGimmick) {
            this.deviceGimmick.simulateAppKill(g.appKillDuration || 1000);
        }
        if (g.ngPlusEmptyFrame && this.glitchAdvanced && (((__oc200 = this.save) === null || __oc200 === void 0 ? void 0 : __oc200.isNewGamePlus()))) {
            this.glitchAdvanced.show14thEmptyFrame(g.ngPlusEmptyFrameDuration || 800);
        }
        if (g.earlyEscape && this.glitchAdvanced) {
            this.glitchAdvanced.playEarlyEscapeSequence();
        }
        if (typeof g.flickerChoice === 'number') {
            this._pendingFlickerChoice = {
                index: g.flickerChoice,
                text: g.flickerText,
                duration: g.flickerDuration || 100,
                color: g.flickerColor
            };
        }

        // ── Day 3 밤: '호감도' → '위험도' 라벨 벗겨내기
        if (g.peelStatLabel && this.glitchAdvanced) {
            this.glitchAdvanced.peelStatLabel(g.revealDuration);
        }

        // ── Day 3 밤: 온도 하강 (푸른 색조 + 서리)
        if (g.temperatureDrop && this.glitchAdvanced) {
            this.glitchAdvanced.temperatureDrop(g.temperatureDuration);
        }

        // ── Day 4 밤: 안전앱 어드민 패널 (13명 피험자 목록)
        if (g.adminPanel && this.glitchAdvanced) {
            this.glitchAdvanced.showAdminPanel(g.subjects || []);
        }

        // ── Day 4 밤: BGM까지 완전 음소거 (거울 스와이프 직전)
        if (g.silenceAll) {
            if ((((__oc201 = this.audio) === null || __oc201 === void 0 ? void 0 : __oc201.ctx))) {
                if ((g.silenceDuration || 0) > 0) this.audio.silenceDrop(g.silenceDuration);
                else {
                    if (typeof this.audio.stopBGM === 'function') this.audio.stopBGM(0);
                    if (typeof this.audio.stopAmbient === 'function') this.audio.stopAmbient(0);
                }
            }
            if ((((__oc202 = this.renderer) === null || __oc202 === void 0 ? void 0 : __oc202.bgmAudio))) {
                try { this.renderer.bgmAudio.pause(); } catch (_) {}
            }
        }

        // ── Day 4 밤: 인터랙티브 거울 닦기 (마우스/터치 스와이프)
        if (g.mirrorWipe && this.glitchAdvanced) {
            this.glitchAdvanced.startMirrorWipe({
                requireSwipe: g.requireSwipe === true,
                silenceAll: g.silenceAll === true,
                threshold: g.swipeThreshold,
                verticalSpan: g.swipeVerticalSpan
            });
        }

        // ── Day 4 밤: 거울 속에 특정 캐릭터 미반사 (설화)
        if (g.mirrorReflection && this.glitchAdvanced) {
            this.glitchAdvanced.showMirrorReflection(g.characterAbsentInMirror);
        }

        // ── Day 4 밤: 13장 증명사진 오버레이 + 관리 시스템 라벨
        if (g.photoOverlay && this.glitchAdvanced) {
            const token = Symbol('photoOverlay');
            this._effectClickLockToken = token;
            this._clickLocked = true;
            if (this._clickLockTimer) {
                clearTimeout(this._clickLockTimer);
                this._clickLockTimer = null;
            }
            (((__oc204 = (__oc203 = this.metaHorror) === null || __oc203 === void 0 ? void 0 : __oc203.setScreenshotContext) === null || __oc204 === void 0 ? void 0 : __oc204.call(__oc203, 'mirror_13faces')));
            Promise.resolve(this.glitchAdvanced.showPhotoOverlay({
                photoSequence: g.photoSequence || [],
                photoInterval: g.photoInterval,
                overlayText: g.overlayText,
                overlayFadeDuration: g.overlayFadeDuration
            })).catch(err => {
                console.error('[GameEngine] photoOverlay failed:', err);
            }).then(() => {
                if (this._effectClickLockToken === token) {
                    this._effectClickLockToken = null;
                    this._clickLocked = false;
                }
            });
        }

        // ── COMPLICIT 서명 패드 (SCENARIO.md 5608)
        if (g.requireSignature && this.glitchAdvanced) {
            this.glitchAdvanced.startSignaturePad({ requireSignature: true });
        }

        // ── Day 5 추격전 발소리 좌→우 스윕 (SCENARIO.md 5622)
        // g.chaseFootsteps: { fromPan, toPan, steps, interval } 또는 true
        if (g.chaseFootsteps && (((__oc205 = this.audio) === null || __oc205 === void 0 ? void 0 : __oc205.playFootstepsPanSweep))) {
            const opts = (typeof g.chaseFootsteps === 'object') ? g.chaseFootsteps : {};
            this.audio.playFootstepsPanSweep(opts);
        }

        // ── 바이노럴 패닝 SFX (SCENARIO.md 5616~5630)
        // 이어폰/헤드폰 연결 시에만 패닝 적용, 모노 출력이면 중앙 재생
        // g.panSFX: "sfx_whisper_seolhwa" 같은 SFX 키(또는 파일명)
        // g.pan: -1(왼쪽) ~ 1(오른쪽), 기본 -1 (설화 속삭임 규약)
        if (g.panSFX && this.audio) {
            const pan = (typeof g.pan === 'number') ? g.pan : -1;
            const effectivePan = (((__oc207 = (__oc206 = this.audio).isBinauralActive) === null || __oc207 === void 0 ? void 0 : __oc207.call(__oc206))) ? pan : 0;
            try {
                this.audio.playSFXPanned(g.panSFX, effectivePan);
            } catch (_) {
                // SFX 누락은 치명적이지 않음
            }
        }
    }

    _normalizeMemoryFlash(flash) { var __oc209, __oc210, __oc211, __oc212;
        const config = typeof flash === 'string' ? { image: flash } : { ...(flash || {}) };
        const resolveImage = (value) => { var __oc208; return (
(((__oc208 = CONFIG.BACKGROUNDS) === null || __oc208 === void 0 ? void 0 : __oc208[value])) || value
); };

        if (config.background && !config.image) {
            config.image = resolveImage(config.background);
        } else if (config.image) {
            config.image = resolveImage(config.image);
        }

        if ((((__oc209 = this.state) === null || __oc209 === void 0 ? void 0 : __oc209.currentScene)) === 'day4_xover_yuna_10' && (((__oc212 = (__oc211 = (__oc210 = this.crossover) === null || __oc210 === void 0 ? void 0 : __oc210.getData) === null || __oc211 === void 0 ? void 0 : __oc211.call(__oc210)) === null || __oc212 === void 0 ? void 0 : __oc212.heroine)) === 'seoyeon') {
            config.image = 'assets/images/crossover/cupid_heroine_memory.png';
        }
        if (!config.duration) config.duration = 1000;
        return config;
    }

    _handleNamedGlitch(name) { var __oc213, __oc214, __oc215, __oc216, __oc217, __oc218, __oc219, __oc220, __oc221, __oc222, __oc223, __oc224;
        (((__oc214 = (__oc213 = this.state).setFlag) === null || __oc214 === void 0 ? void 0 : __oc214.call(__oc213, `glitch_${name}`)));
        const isD1First = this.state && this.state.currentDay === 1 && !(this.save && this.save.isNewGamePlus());

        if (name === 'deja_vu_direction' || name === 'deja_vu_desk') {
            if (!isD1First) {
                (((__oc216 = (__oc215 = this.glitch).screenNoise) === null || __oc216 === void 0 ? void 0 : __oc216.call(__oc215, 160)));
                (((__oc218 = (__oc217 = this.glitch).ghostText) === null || __oc218 === void 0 ? void 0 : __oc218.call(__oc217, '...', 50, 28, 450)));
            }
            return;
        }

        if (name === 'loop_truth') {
            if (!isD1First) {
                (((__oc220 = (__oc219 = this.glitch).screenNoise) === null || __oc220 === void 0 ? void 0 : __oc220.call(__oc219, 80)));
            }
            if ((((__oc222 = (__oc221 = this.save) === null || __oc221 === void 0 ? void 0 : __oc221.isNewGamePlus) === null || __oc222 === void 0 ? void 0 : __oc222.call(__oc221)))) {
                (((__oc224 = (__oc223 = this.glitch).ghostText) === null || __oc224 === void 0 ? void 0 : __oc224.call(__oc223, '...', 50, 72, 350)));
            }
        }
    }

    _screenFlash(duration = 120) {
        if (window.NevergradPixiGlitch) {
            window.NevergradPixiGlitch.pulseFlash(duration);
        }
        const flash = document.createElement('div');
        flash.className = 'screen-flash-overlay';
        Object.assign(flash.style, {
            position: 'fixed',
            inset: '0',
            background: '#fff',
            opacity: '0.85',
            pointerEvents: 'none',
            transition: `opacity ${duration}ms ease-out`,
            zIndex: '9999'
        });
        document.body.appendChild(flash);
        requestAnimationFrame(() => { flash.style.opacity = '0'; });
        setTimeout(() => flash.remove(), duration + 80);
    }

    _blackoutScreen(duration = 500) {
        const blackout = document.createElement('div');
        blackout.className = 'screen-blackout-overlay';
        Object.assign(blackout.style, {
            position: 'fixed',
            inset: '0',
            background: '#000',
            opacity: '0',
            pointerEvents: 'none',
            transition: 'opacity 120ms ease',
            zIndex: '9999'
        });
        document.body.appendChild(blackout);
        requestAnimationFrame(() => { blackout.style.opacity = '1'; });
        setTimeout(() => { blackout.style.opacity = '0'; }, duration);
        setTimeout(() => blackout.remove(), duration + 180);
    }

    _corruptDialogueText(g) {
        const duration = g.corruptDuration || 360;
        const indices = Array.isArray(g.corruptIndices) ? new Set(g.corruptIndices) : null;
        const corruptOnce = () => {
            const textEl = document.getElementById('dialogue-text');
            const original = ((textEl === null || textEl === void 0 ? void 0 : textEl.textContent)) || '';
            if (!textEl || !original) return false;

            const chars = original.split('');
            const noisy = chars.map((ch, idx) => {
                if (ch.trim() === '') return ch;
                if (indices && !indices.has(idx)) return ch;
                if (!indices && Math.random() > 0.22) return ch;
                return '█';
            }).join('');

            textEl.textContent = noisy;
            setTimeout(() => {
                if (textEl.textContent === noisy) textEl.textContent = original;
            }, duration);
            return true;
        };

        setTimeout(() => {
            if (!corruptOnce()) setTimeout(corruptOnce, 300);
        }, 120);
    }

    _showMirrorReveal(stage) { var __oc225, __oc226, __oc227, __oc228;
        (((__oc226 = (__oc225 = this.glitchAdvanced) === null || __oc225 === void 0 ? void 0 : __oc225.showMirrorPlayerReveal) === null || __oc226 === void 0 ? void 0 : __oc226.call(__oc225, stage)));
        (((__oc228 = (__oc227 = this.glitch).screenNoise) === null || __oc228 === void 0 ? void 0 : __oc228.call(__oc227, 120)));
    }

    _pulseDialogueBorder(duration = 1200) {
        const box = document.querySelector('.dialogue-box, #dialogue-box');
        if (!box) return;
        box.classList.add('dialogue-border-pulse');
        setTimeout(() => box.classList.remove('dialogue-border-pulse'), duration);
    }

    _applyTitleTextReplace(replace) {
        replace = this._pickLocalizedValue(replace);
        if (!((replace === null || replace === void 0 ? void 0 : replace.to))) return;
        const titleEl = document.querySelector('.title-text');
        if (titleEl && (!replace.from || titleEl.textContent.includes(replace.from))) {
            titleEl.textContent = replace.to;
            titleEl.classList.add('title-text-corrupted');
        }
        document.title = replace.to;
    }

    // ===== Ending Title =====

    _showEndingTitle(title, subtitleKey) { var __oc229, __oc230, __oc231, __oc232, __oc233, __oc234, __oc236;
        (((__oc230 = (__oc229 = this.sceneLifecycle) === null || __oc229 === void 0 ? void 0 : __oc229.clear) === null || __oc230 === void 0 ? void 0 : __oc230.call(__oc229)));
        this._autoAdvanceTimer = null;
        document.querySelectorAll('.ending-title-overlay').forEach(el => el.remove());

        const overlay = document.createElement('div');
        overlay.className = 'ending-title-overlay';

        const endingKey = title
            ? String(title).replace(/\s*END\s*$/i, '').trim().toLowerCase()
            : '';
        if (endingKey) {
            overlay.dataset.ending = endingKey;
        }

        const next = title ? (((__oc232 = this.currentSceneData) === null || __oc232 === void 0 ? void 0 : __oc232.next)) : null;

        // 타이틀 복귀 버튼
        const returnBtn = document.createElement('button');
        returnBtn.className = 'ending-return-btn';
        returnBtn.textContent = (((__oc234 = (__oc233 = this.i18n) === null || __oc233 === void 0 ? void 0 : __oc233.getUI) === null || __oc234 === void 0 ? void 0 : __oc234.call(__oc233, next ? 'continue' : 'toTitle'))) || (next ? 'Continue' : 'Title');
        returnBtn.addEventListener('click', () => { var __oc235;
            overlay.remove();
            (((__oc235 = this.glitchAdvanced) === null || __oc235 === void 0 ? void 0 : __oc235.disableDay5NoiseFilter()));
            if (next) {
                this._endingReached = false;
                this._loadScene(next);
            } else if (this.isGalleryReplay) this._finishGalleryReplay();
            else this._showScreen('title-screen');
        });

        if (title) {
            const card = document.createElement('div');
            card.className = 'ending-card';
            const meta = this._getEndingCardMeta(endingKey);

            if (meta && meta.eyebrow) {
                const eyebrowEl = document.createElement('div');
                eyebrowEl.className = 'ending-eyebrow';
                eyebrowEl.textContent = meta.eyebrow;
                card.appendChild(eyebrowEl);
            }

            const titleEl = document.createElement('div');
            titleEl.className = 'ending-title';
            titleEl.textContent = title;
            card.appendChild(titleEl);

            const dividerEl = document.createElement('div');
            dividerEl.className = 'ending-divider';
            dividerEl.setAttribute('aria-hidden', 'true');
            card.appendChild(dividerEl);

            if (subtitleKey) {
                const subtitleText = (((__oc231 = this.i18n.get(subtitleKey)) === null || __oc231 === void 0 ? void 0 : __oc231.text)) || '';
                if (subtitleText) {
                    const subEl = document.createElement('div');
                    subEl.className = 'ending-subtitle';
                    subEl.textContent = subtitleText;
                    card.appendChild(subEl);
                }
            }

            if (meta && meta.epigraph) {
                const epigraphEl = document.createElement('p');
                epigraphEl.className = 'ending-epigraph';
                epigraphEl.textContent = meta.epigraph;
                card.appendChild(epigraphEl);
            }

            card.appendChild(returnBtn);
            overlay.appendChild(card);
        } else {
            overlay.appendChild(returnBtn);
        }

        (((__oc236 = document.getElementById('game-screen')) === null || __oc236 === void 0 ? void 0 : __oc236.appendChild(overlay)));

        // 탭 기믹 해제
        this.glitch.stopTabGimmick();

        // 엔딩 도달 — 대화창 클릭 무효화
        this._endingReached = true;
    }

    _getEndingCardMeta(endingKey) {
        const lang = (this.i18n && this.i18n.currentLang) || 'ko';
        const indexMap = {
            'true': '01 / 07',
            'escape': '02 / 07',
            'resist': '03 / 07',
            'cage': '04 / 07',
            'forget': '05 / 07',
            'ghost': '06 / 07',
            'complicit': '07 / 07'
        };
        const epigraphs = {
            'true': {
                ko: '열세 번의 봄 끝에 마침내 학교를 걸어 나왔다.',
                en: 'After thirteen springs suspended in glass, I finally walked out of the school.',
                ja: '十三度目の春の果てに、ようやく学校の外へ踏み出した。',
                es: 'Tras trece primaveras detenidas, al fin salí de la escuela.',
                fr: 'Après treize printemps figés, j\'ai enfin quitté l\'école.',
                de: 'Nach dreizehn angehaltenen Frühlingen habe ich endlich die Schule verlassen.',
                pt: 'Após treze primaveras suspensas, enfim saí da escola.',
                zh: '经历十三个停滞的春天后，终于走出了那所学校。',
                'zh-tw': '經歷十三個停滯的春天後，終於走出了那所學校。'
            },
            'escape': {
                ko: '빗줄기 너머 낯선 새벽 공기가 가슴 깊이 스며든다.',
                en: 'Beyond the rain, unfamiliar dawn air fills our lungs for the first time.',
                ja: '雨の向こうで、見知らぬ夜明けの空気が肺の奥まで満ちていく。',
                es: 'Más allá de la lluvia, un aire nuevo de madrugada nos llena el pecho.',
                fr: 'Au-delà de la pluie, un air d\'aube inconnu nous emplit la poitrine.',
                de: 'Hinter dem Regen strömt zum ersten Mal fremde Morgenluft in die Lungen.',
                pt: 'Além da chuva, o ar desconhecido da madrugada entra fundo nos pulmões.',
                zh: '穿过雨幕后，陌生而清冽的黎明空气第一次涌入胸腔。'
            ,
                'zh-tw': '穿過雨幕後，陌生而清冽的黎明空氣第一次湧入胸腔。'
            },
            'resist': {
                ko: '서명이 남은 기록 위에서도 끝내 지워지지 않은 이름들이 있었다.',
                en: 'Even over the signed records, there were names that refused to be erased.',
                ja: '署名が残された記録の上にも、最後まで消されなかった名前があった。',
                es: 'Incluso sobre los registros firmados, hubo nombres que se negaron a borrarse.',
                fr: 'Même par-dessus les dossiers signés, des noms ont refusé d\'être effacés.',
                de: 'Selbst über den unterzeichneten Akten blieben Namen bestehen, die sich nicht löschen ließen.',
                pt: 'Mesmo sobre os registros assinados, havia nomes que se recusaram a ser apagados.',
                zh: '即便在留有签名的档案之上，仍有一些名字始终未被抹去。'
            ,
                'zh-tw': '即便在留有簽名的檔案之上，仍有一些名字始終未被抹去。'
            },
            'cage': {
                ko: '완벽한 봄날은 창문을 닫아 둔 교실 안에서 영원히 멈춰 있다.',
                en: 'A flawless spring afternoon stays locked forever behind the closed classroom windows.',
                ja: '完璧な春の午後は、窓を閉ざした教室の中で永遠に止まっている。',
                es: 'Una primavera perfecta permanece detenida para siempre tras las ventanas cerradas del aula.',
                fr: 'Un printemps parfait reste figé pour toujours derrière les fenêtres closes de la classe.',
                de: 'Ein makelloser Frühling bleibt für immer hinter den verschlossenen Klassenfenstern gefangen.',
                pt: 'Uma primavera perfeita permanece imóvel para sempre atrás das janelas fechadas da sala.',
                zh: '完美的春日午后，被永远定格在紧闭窗户的教室里。'
            ,
                'zh-tw': '完美的春日午後，被永遠定格在緊閉窗戶的教室裡。'
            },
            'forget': {
                ko: '빈자리의 온기만 희미하게 남은 채 아무 일도 없었다는 듯 종이 울렸다.',
                en: 'Only the faint warmth of an empty desk lingers as the bell rings like nothing happened.',
                ja: '空席のぬくもりだけをかすかに残し、何もなかったかのようにチャイムが鳴った。',
                es: 'Solo queda la tibia huella de un pupitre vacío mientras el timbre suena como si nada.',
                fr: 'Seule demeure la tiédeur d\'un bureau vide tandis que la cloche sonne comme si de rien n\'était.',
                de: 'Nur die schwache Wärme eines leeren Platzes bleibt zurück, als die Glocke wieder läutet.',
                pt: 'Resta apenas o calor tênue de uma carteira vazia enquanto o sinal toca como se nada tivesse acontecido.',
                zh: '只剩空座上一丝微弱的余温，下课铃却像什么都没发生过一样响了起来。'
            ,
                'zh-tw': '只剩空座上一絲微弱的餘溫，下課鈴卻像什麼都沒發生過一樣響了起來。'
            },
            'ghost': {
                ko: '이름은 흐려졌어도 왼손이 기억한 길 끝에는 바깥 공기가 있었다.',
                en: 'Even as the name faded, the air outside waited at the end of the path my left hand remembered.',
                ja: '名前は薄れても、左手が覚えている道の先には外の空気があった。',
                es: 'Aunque el nombre se desvaneció, al final del camino que recordaba mi mano izquierda estaba el aire libre.',
                fr: 'Même si le nom s\'effaçait, l\'air du dehors attendait au bout du chemin que ma main gauche connaissait.',
                de: 'Selbst als der Name verblasste, wartete am Ende des Weges, den meine linke Hand kannte, die Luft draußen.',
                pt: 'Mesmo com o nome desbotando, o ar de fora esperava no fim do caminho que minha mão esquerda lembrava.',
                zh: '即便名字逐渐模糊，左手记得的那条路尽头，依然有外面的空气。'
            ,
                'zh-tw': '即便名字逐漸模糊，左手記得的那條路盡頭，依然有外面的空氣。'
            },
            'complicit': {
                ko: '모니터 불빛 아래 다음 전학생의 이름이 명단 맨 아랫줄에 적혔다.',
                en: 'Beneath the monitor glow, the next transfer student’s name takes the bottom line.',
                ja: 'モニターの明かりの下、次の転校生の名前が名簿の一番下に書き加えられた。',
                es: 'Bajo la luz del monitor, el nombre del próximo estudiante queda inscrito en la última fila.',
                fr: 'Sous la lueur des écrans, le nom du prochain élève s\'inscrit déjà au bas de la liste.',
                de: 'Im Schein der Monitore steht schon der Name des nächsten Neuzugangs in der letzten Zeile.',
                pt: 'Sob a luz dos monitores, o nome do próximo aluno transferido ocupa a última linha da lista.',
                zh: '在显示器冷光下，下一名转学生的名字被填进了名单最末一行。'
            ,
                'zh-tw': '在顯示器冷光下，下一名轉學生的名字被填進了名單最末一行。'
            }
        };
        const num = indexMap[endingKey] || '';
        const epiMap = epigraphs[endingKey];
        if (!num && !epiMap) return null;
        return {
            eyebrow: num ? `ENDING ${num}` : '',
            epigraph: epiMap ? (epiMap[lang] || epiMap.en || epiMap.ko || '') : ''
        };
    }

    dispose() { var __oc237, __oc238, __oc239, __oc240, __oc241, __oc242, __oc243, __oc244, __oc245, __oc246, __oc247, __oc248;
        this._stopAuto();
        this._stopSkip();
        (((__oc238 = (__oc237 = this.audio) === null || __oc237 === void 0 ? void 0 : __oc237.dispose) === null || __oc238 === void 0 ? void 0 : __oc238.call(__oc237)));
        (((__oc240 = (__oc239 = this.glitch) === null || __oc239 === void 0 ? void 0 : __oc239.dispose) === null || __oc240 === void 0 ? void 0 : __oc240.call(__oc239)));
        (((__oc242 = (__oc241 = this.glitchAdvanced) === null || __oc241 === void 0 ? void 0 : __oc241.clearAll) === null || __oc242 === void 0 ? void 0 : __oc242.call(__oc241)));
        if (window.NevergradPixiGlitch) window.NevergradPixiGlitch.destroy();
        (((__oc244 = (__oc243 = this.deviceGimmick) === null || __oc243 === void 0 ? void 0 : __oc243.dispose) === null || __oc244 === void 0 ? void 0 : __oc244.call(__oc243)));
        (((__oc246 = (__oc245 = this.metaHorror) === null || __oc245 === void 0 ? void 0 : __oc245.dispose) === null || __oc246 === void 0 ? void 0 : __oc246.call(__oc245)));
        (((__oc248 = (__oc247 = this.lifecycle) === null || __oc247 === void 0 ? void 0 : __oc247.dispose) === null || __oc248 === void 0 ? void 0 : __oc248.call(__oc247)));
    }

    // ===== Text =====

    _resolveSpeakerName(sceneId) { var __oc249, __oc250, __oc251;
        const speakerId = (((__oc249 = globalThis.SCENARIO_SPEAKERS) === null || __oc249 === void 0 ? void 0 : __oc249[sceneId]));
        if (!speakerId) return '';
        return (((__oc251 = (__oc250 = this.i18n) === null || __oc250 === void 0 ? void 0 : __oc250.getSpeakerName) === null || __oc251 === void 0 ? void 0 : __oc251.call(__oc250, speakerId, this.state.playerName))) || speakerId;
    }

    _pickLocalizedValue(value) { var __oc252;
        if (!value || typeof value !== 'object' || Array.isArray(value)) return value;
        const lang = (((__oc252 = this.i18n) === null || __oc252 === void 0 ? void 0 : __oc252.currentLang)) || 'ko';
        return value[lang] || value.en || value.ko || '';
    }

    _resolveEffectText(value, extraVars) { var __oc253, __oc254, __oc255, __oc256;
        const picked = this._pickLocalizedValue(value);
        if (picked === true || picked == null) return '';
        const raw = String(picked);
        const localized = (((__oc255 = (__oc254 = (__oc253 = this.i18n) === null || __oc253 === void 0 ? void 0 : __oc253.get) === null || __oc254 === void 0 ? void 0 : __oc254.call(__oc253, raw)) === null || __oc255 === void 0 ? void 0 : __oc255.text)) || raw;
        return (((__oc256 = this.i18n) === null || __oc256 === void 0 ? void 0 : __oc256.resolve))
            ? this.i18n.resolve(localized, this.state.playerName, extraVars)
            : localized.replace(/\{name\}/g, this.state.playerName || '');
    }

    _buildSceneVars(sceneId, scene) {
        const futureName = this._getFutureSubjectName();
        const vars = {
            new_name: futureName,
            '14th_name': futureName
        };

        if (((scene === null || scene === void 0 ? void 0 : scene.dynamicData)) || sceneId.startsWith('day5_observer_')) {
            Object.assign(vars, this._buildObserverVars());
        }

        return vars;
    }

    _getFutureSubjectName() { var __oc257;
        const koPool = [
            '강하준', '김시온', '박도윤', '서이안',
            '윤태오', '이현우', '정민재', '최도현'
        ];
        const enPool = [
            'Kang Hajun', 'Kim Sion', 'Park Doyun', 'Seo Ian',
            'Yoon Taeo', 'Lee Hyunwoo', 'Jung Minjae', 'Choi Dohyun'
        ];
        const jaPool = [
            'カン・ハジュン', 'キム・シオン', 'パク・ドユン', 'ソ・イアン',
            'ユン・テオ', 'イ・ヒョヌ', 'チョン・ミンジェ', 'チェ・ドヒョン'
        ];
        const zhPool = [
            '姜河俊', '金时温', '朴道允', '徐伊安',
            '尹泰晤', '李贤宇', '郑敏宰', '崔道贤'
        ];
        const zhTwPool = [
            '姜河俊', '金時溫', '朴道允', '徐伊安',
            '尹泰晤', '李賢宇', '鄭敏宰', '崔道賢'
        ];
        const seedSource = this.state.playerName || 'NEVERGRAD';
        const seed = [...seedSource].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
        const picked = this.state.getGeneratedName('14th_name', () => koPool[seed % koPool.length]);
        this.state.getGeneratedName('new_name', () => picked);
        const lang = (((__oc257 = this.i18n) === null || __oc257 === void 0 ? void 0 : __oc257.currentLang)) || 'ko';
        if (lang === 'ko') return picked;
        const idx = koPool.indexOf(picked);
        if (idx < 0) return picked;
        if (lang === 'ja') return jaPool[idx];
        if (lang === 'zh') return zhPool[idx];
        if (lang === 'zh-tw') return zhTwPool[idx];
        return enPool[idx];
    }

    _buildObserverVars() { var __oc258, __oc259, __oc260, __oc261;
        const analytics = this.state.analytics || {};
        const hasEvidence =
            this.state.hasFlag('has_evidence') ||
            this.state.hasFlag('yuna_memory_card') ||
            this.state.hasFlag('yuna_sd_card_copy') ||
            this.state.hasFlag('evidence_subject_ledger') ||
            this.state.hasFlag('found_photo_fragment') ||
            this.state.hasFlag('found_yuna_camera') ||
            (Array.isArray(this.state.evidence) && this.state.evidence.length > 0);

        const xover = (((__oc259 = (__oc258 = this.crossover) === null || __oc258 === void 0 ? void 0 : __oc258.getData) === null || __oc259 === void 0 ? void 0 : __oc259.call(__oc258))) || {};
        return {
            play_time: this._formatPlayTime(this.state.getTotalPlayMs()),
            route_data: String((((__oc260 = analytics.routeSelections) === null || __oc260 === void 0 ? void 0 : __oc260.sea)) || 0),
            met_yuna: this._formatBinaryStatus(this.state.hasFlag('met_yuna')),
            riin_visits: String(analytics.riinVisits || (((__oc261 = analytics.routeSelections) === null || __oc261 === void 0 ? void 0 : __oc261.riin)) || 0),
            seolhwa_attempts: String(analytics.seolhwaAttempts || 0),
            evidence_data: this._formatEvidenceStatus(hasEvidence),
            timer_data: this._formatTimedChoice(analytics.lastTimedChoice),
            cupid_heroine: this._formatCupidHeroine(xover.heroine),
            cupid_compliance: xover.compliance != null ? `${xover.compliance}%` : '—'
        };
    }

    _formatCupidHeroine(heroineId) {
        if (!heroineId) return '—';
        const lang = this.i18n.currentLang || 'ko';
        const map = {
            ko: { seoyeon: '서연', dain: '다인', yuna: '유나', teacher: '담임선생님', nurse: '보건선생님', haeun: '하은', jiwoo: '지우' },
            en: { seoyeon: 'Seoyeon', dain: 'Dain', yuna: 'Yuna', teacher: 'Homeroom Teacher', nurse: 'School Nurse', haeun: 'Haeun', jiwoo: 'Jiwoo' },
            ja: { seoyeon: 'ソヨン', dain: 'ダイン', yuna: 'ユナ', teacher: '担任の先生', nurse: '保健室の先生', haeun: 'ハウン', jiwoo: 'ジウ' },
            es: { seoyeon: 'Seoyeon', dain: 'Dain', yuna: 'Yuna', teacher: 'Profesora', nurse: 'Enfermera escolar', haeun: 'Haeun', jiwoo: 'Jiwoo' },
            fr: { seoyeon: 'Seoyeon', dain: 'Dain', yuna: 'Yuna', teacher: 'Professeure', nurse: 'Infirmière scolaire', haeun: 'Haeun', jiwoo: 'Jiwoo' },
            de: { seoyeon: 'Seoyeon', dain: 'Dain', yuna: 'Yuna', teacher: 'Klassenlehrerin', nurse: 'Schulkrankenschwester', haeun: 'Haeun', jiwoo: 'Jiwoo' },
            pt: { seoyeon: 'Seoyeon', dain: 'Dain', yuna: 'Yuna', teacher: 'Professora', nurse: 'Enfermeira escolar', haeun: 'Haeun', jiwoo: 'Jiwoo' },
            zh: { seoyeon: '书妍', dain: '多因', yuna: '由娜', teacher: '班主任', nurse: '保健老师', haeun: '夏恩', jiwoo: '智雨' }
        ,
            'zh-tw': { seoyeon: '書妍', dain: '多因', yuna: '由娜', teacher: '班主任', nurse: '保健老師', haeun: '夏恩', jiwoo: '智雨' }
        };
        return (map[lang] || map.en)[heroineId] || heroineId;
    }

    _formatPlayTime(totalMs) {
        const totalSec = Math.max(0, Math.floor((totalMs || 0) / 1000));
        const hours = Math.floor(totalSec / 3600);
        const minutes = Math.floor((totalSec % 3600) / 60);
        const seconds = totalSec % 60;
        return [
            String(hours).padStart(2, '0'),
            String(minutes).padStart(2, '0'),
            String(seconds).padStart(2, '0')
        ].join(':');
    }

    _formatBinaryStatus(value) {
        const lang = this.i18n.currentLang || 'ko';
        const labels = {
            ko: value ? '예' : '아니오',
            en: value ? 'Yes' : 'No',
            ja: value ? 'あり' : 'なし',
            es: value ? 'Sí' : 'No',
            fr: value ? 'Oui' : 'Non',
            de: value ? 'Ja' : 'Nein',
            pt: value ? 'Sim' : 'Não',
            zh: value ? '是' : '否'
        ,
            'zh-tw': value ? '是' : '否'
        };
        return labels[lang] || labels.en;
    }

    _formatEvidenceStatus(value) {
        const lang = this.i18n.currentLang || 'ko';
        const labels = {
            ko: value ? '확보' : '미확보',
            en: value ? 'Secured' : 'Missing',
            ja: value ? '確保' : '未確保',
            es: value ? 'Asegurada' : 'No asegurada',
            fr: value ? 'Sécurisées' : 'Aucune',
            de: value ? 'Gesichert' : 'Nicht gesichert',
            pt: value ? 'Assegurada' : 'Ausente',
            zh: value ? '已确保' : '未确保'
        ,
            'zh-tw': value ? '已確保' : '未確保'
        };
        return labels[lang] || labels.en;
    }

    _formatTimedChoice(record) {
        const lang = this.i18n.currentLang || 'ko';
        if (!record) {
            const empty = {
                ko: '기록 없음',
                en: 'No record',
                ja: '記録なし',
                es: 'Sin registro',
                fr: 'Aucune donnée',
                de: 'Kein Eintrag',
                pt: 'Sem registro',
                zh: '无记录'
            ,
                'zh-tw': '無記錄'
            };
            return empty[lang] || empty.en;
        }

        const elapsedSec = ((record.elapsedMs || 0) / 1000).toFixed(1);
        const limitSec = Math.round((record.timeLimitMs || 0) / 1000);
        if (record.timedOut) {
            const timeout = {
                ko: `시간 초과 (${limitSec}초 제한)`,
                en: `Timed out (${limitSec}s limit)`,
                ja: `時間切れ（${limitSec}秒制限）`,
                es: `Tiempo agotado (${limitSec}s)`,
                fr: `Temps écoulé (${limitSec}s)`,
                de: `Zeit abgelaufen (${limitSec}s)`,
                pt: `Tempo esgotado (${limitSec}s)`,
                zh: `超时（限时${limitSec}秒）`
            ,
                'zh-tw': `超時（限時${limitSec}秒）`
            };
            return timeout[lang] || timeout.en;
        }

        const values = {
            ko: `${elapsedSec}초 / ${limitSec}초`,
            en: `${elapsedSec}s / ${limitSec}s`,
            ja: `${elapsedSec}秒 / ${limitSec}秒`,
            es: `${elapsedSec}s / ${limitSec}s`,
            fr: `${elapsedSec}s / ${limitSec}s`,
            de: `${elapsedSec}s / ${limitSec}s`,
            pt: `${elapsedSec}s / ${limitSec}s`,
            zh: `${elapsedSec}秒 / ${limitSec}秒`
        ,
            'zh-tw': `${elapsedSec}秒 / ${limitSec}秒`
        };
        return values[lang] || values.en;
    }

    // ===== HUD =====

    _updateHUD() {
        const dayEl = document.getElementById('day-display');
        if (!dayEl) return;
        const slots = this.i18n.getUI('slots') || {};
        const slotName = slots[this.state.currentSlot] || CONFIG.TIME_SLOT_NAMES[this.state.currentSlot] || "";
        const fmt = this.i18n.getUI('dayFormat') || "Day {day} - {slot}";
        dayEl.textContent = fmt.replace('{day}', this.state.currentDay).replace('{slot}', slotName);

        this._updateStatDisplay();
    }

    /**
     * 스탯 표시 UI 업데이트
     * - romance 모드: 현재 대화 캐릭터의 호감도 (♥)
     * - thriller 모드: 신뢰도(◈) / 위험도(⚠)
     */
    _updateStatDisplay() { var __oc262, __oc263, __oc264;
        const statEl = document.getElementById('stat-display');
        if (!statEl) return;

        // peelStatLabel 애니메이션 진행 중엔 덮어쓰지 않는다
        // (async 함수가 구성해둔 peel-layer/base 구조를 보호)
        if (statEl.classList.contains('stat-peeling')) return;

        // 최초 표시 시 hidden → stat-hidden으로 전환 (CSS 트랜지션 활성화)
        if (statEl.classList.contains('hidden')) {
            statEl.classList.remove('hidden');
            statEl.classList.add('stat-hidden');
        }

        const isRevealed = statEl.classList.contains('stat-revealed');

        // 현재 씬에서 대화 중인 캐릭터 파악
        const charKey = (((__oc262 = this.currentSceneData) === null || __oc262 === void 0 ? void 0 : __oc262.character));
        let charId = null;
        if (charKey && typeof charKey === 'string') {
            const idx = charKey.indexOf('_');
            charId = idx > 0 ? charKey.substring(0, idx) : charKey;
        }

        // 캐릭터가 없으면 (나레이션 등) 스탯 숨김
        // 단, peelStatLabel로 이미 '위험도'가 드러난 상태에서는 라벨을 계속 노출한다
        // (장르 전환의 시각적 앵커를 뺏기지 않도록)
        if (!charId || !this.state.stats[charId]) {
            if (!isRevealed) statEl.classList.add('stat-hidden');
            return;
        }

        statEl.classList.remove('stat-hidden');

        const aff = this.state.getDisplayAffinity(charId);
        const charLabel = (((__oc264 = (__oc263 = this.i18n) === null || __oc263 === void 0 ? void 0 : __oc263.getStatLabel) === null || __oc264 === void 0 ? void 0 : __oc264.call(__oc263, this.state.mode, charId)))
            || this.state.getCharLabel(charId);

        let newText;
        if (this.state.mode === CONFIG.STAT_MODES.ROMANCE) {
            // Day 1~3: "♡ 호감도 X"
            newText = `${charLabel.icon} ${charLabel.primary} ${aff}`;
        } else {
            // Day 4+: 캐릭터별 라벨 (위험도/집착도/신뢰도/호감도/동기화)
            newText = `${charLabel.icon} ${charLabel.label} ${aff}`;
        }

        if (statEl.textContent !== newText) {
            statEl.textContent = newText;
            statEl.classList.remove('stat-bump');
            void statEl.offsetWidth; // reflow
            statEl.classList.add('stat-bump');
        }
    }

    // ===== Stat Change Effects =====

    _charIdFromExpressionKey(key) {
        if (!key || typeof key !== 'string') return null;
        const idx = key.indexOf('_');
        return idx > 0 ? key.slice(0, idx) : key;
    }

    _findCharacterPosition(charId) {
        if (!charId || !this.currentSceneData) return null;
        const targetId = String(charId);
        const scene = this.currentSceneData;

        if (this._charIdFromExpressionKey(scene.character) === targetId) return 'center';

        if (scene.characters && typeof scene.characters === 'object') {
            for (const [position, key] of Object.entries(scene.characters)) {
                if (this._charIdFromExpressionKey(key) === targetId) return position;
            }
        }

        return null;
    }

    _getCharacterSpriteForStatFX(charId) {
        if (!charId) return null;
        const targetId = String(charId);
        const sprites = Array.from(document.querySelectorAll('#char-layer .character-sprite'));
        const visibleMatches = sprites
            .filter((el) => {
                if (!((el === null || el === void 0 ? void 0 : el.getAttribute('src')))) return false;
                if (el.dataset.characterId !== targetId) return false;
                const style = window.getComputedStyle(el);
                if (style.display === 'none' || style.visibility === 'hidden') return false;
                const opacity = Number.parseFloat(style.opacity || '1');
                if (Number.isFinite(opacity) && opacity <= 0.05) return false;
                const rect = el.getBoundingClientRect();
                return rect.width > 0 && rect.height > 0;
            })
            .sort((a, b) => {
                const aStyle = window.getComputedStyle(a);
                const bStyle = window.getComputedStyle(b);
                const aRect = a.getBoundingClientRect();
                const bRect = b.getBoundingClientRect();
                const aScore = (Number.parseFloat(aStyle.opacity || '1') || 1) * aRect.width * aRect.height;
                const bScore = (Number.parseFloat(bStyle.opacity || '1') || 1) * bRect.width * bRect.height;
                return bScore - aScore;
            });

        if (visibleMatches[0]) return visibleMatches[0];

        const fallbackPosition = this._findCharacterPosition(targetId);
        if (!fallbackPosition) return null;

        return document.getElementById(`char-${fallbackPosition}`);
    }

    _getStatFXScale() { var __oc265, __oc266, __oc267;
        const gameScreen = document.getElementById('game-screen');
        const rect = (((__oc265 = gameScreen === null || gameScreen === void 0 ? void 0 : gameScreen.getBoundingClientRect) === null || __oc265 === void 0 ? void 0 : __oc265.call(gameScreen)));
        const width = ((rect === null || rect === void 0 ? void 0 : rect.width)) || window.innerWidth || (((__oc266 = document.documentElement) === null || __oc266 === void 0 ? void 0 : __oc266.clientWidth)) || 1280;
        const height = ((rect === null || rect === void 0 ? void 0 : rect.height)) || window.innerHeight || (((__oc267 = document.documentElement) === null || __oc267 === void 0 ? void 0 : __oc267.clientHeight)) || 720;
        const longEdge = Math.max(width, height);
        return Math.min(Math.max(longEdge / 900, 0.95), 1.85);
    }

    _captureStatFXAnchor(charId) {
        const gameScreen = document.getElementById('game-screen');
        const sprite = this._getCharacterSpriteForStatFX(charId);
        if (!gameScreen || !sprite) return null;

        const gameRect = gameScreen.getBoundingClientRect();
        const spriteRect = sprite.getBoundingClientRect();
        if (!gameRect.width || !gameRect.height || !spriteRect.width || !spriteRect.height) return null;

        const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
        const x = clamp(
            spriteRect.left + (spriteRect.width / 2) - gameRect.left,
            32,
            gameRect.width - 32
        );
        const y = clamp(
            spriteRect.top + (spriteRect.height * 0.18) - gameRect.top,
            52,
            Math.max(52, gameRect.height - 190)
        );

        return { x, y, width: spriteRect.width, charId };
    }

    /**
     * 호감도 변화 시 효과음 + 시각 이펙트 (Cupid 스타일)
     * @param {string} stat - 스탯 종류 ('affinity')
     * @param {number} val - 변화량 (양수: 증가, 음수: 감소)
     */
    _playStatChangeFX(stat, val, charId) {
        // 큐에 추가하여 순차 재생 (겹침 방지)
        if (!this._statFXQueue) this._statFXQueue = [];
        this._statFXQueue.push({ val, charId, anchor: this._captureStatFXAnchor(charId) });
        if (this._statFXQueue.length === 1) this._processStatFXQueue();
    }

    _processStatFXQueue() { var __oc268, __oc269;
        if (!(((__oc268 = this._statFXQueue) === null || __oc268 === void 0 ? void 0 : __oc268.length))) return;
        const { val, charId, anchor } = this._statFXQueue[0];

        // 효과음
        if ((((__oc269 = this.audio) === null || __oc269 === void 0 ? void 0 : __oc269.ctx))) {
            this.audio.playSFX(val > 0 ? 'affinity_up.mp3' : 'affinity_down.mp3', { forceFile: true });
        }

        // 시각 이펙트
        this._showStatChangePopup(val, charId, anchor);
        if (val > 0) this._showHeartEffect(anchor);

        this._statFXQueue.shift();
        if (this._statFXQueue.length > 0) {
            setTimeout(() => this._processStatFXQueue(), 600);
        }
    }

    /**
     * 스탯 증감 팝업 표시 (+5, -3 등)
     * stat-display 옆에 짧게 표시되었다 사라짐
     * @param {number} val - 변화량
     */
    _showStatChangePopup(val, charId, anchor) { var __oc270, __oc271, __oc272, __oc273;
        const gameScreen = document.getElementById('game-screen');
        if (!gameScreen) return;

        // 캐릭터 이름 가져오기
        const charName = (((__oc271 = (__oc270 = this.i18n) === null || __oc270 === void 0 ? void 0 : __oc270.getSpeakerName) === null || __oc271 === void 0 ? void 0 : __oc271.call(__oc270, charId, this.state.playerName)))
            || (((__oc273 = (__oc272 = this.i18n) === null || __oc272 === void 0 ? void 0 : __oc272.getCharacterName) === null || __oc273 === void 0 ? void 0 : __oc273.call(__oc272, charId)))
            || (charId ? (CONFIG.CHAR_NAMES[charId] || charId) : '');
        const label = this.state.getCharLabel(charId);
        const icon = ((label === null || label === void 0 ? void 0 : label.icon)) || '♡';

        const popup = document.createElement('div');
        popup.className = 'stat-change-popup';
        const fxScale = this._getStatFXScale();
        popup.style.setProperty('--stat-font-size', `${Math.round(19.2 * fxScale)}px`);
        popup.style.setProperty('--stat-rise-small', `${Math.round(8 * fxScale)}px`);
        popup.style.setProperty('--stat-rise-medium', `${Math.round(12 * fxScale)}px`);
        popup.style.setProperty('--stat-rise-large', `${Math.round(20 * fxScale)}px`);
        popup.style.setProperty('--stat-rise-end', `${Math.round(35 * fxScale)}px`);
        this._activeStatPopups = (this._activeStatPopups || []).filter(el => el.isConnected);
        const anchorX = anchor ? anchor.x : null;
        const stackGap = Math.round(34 * fxScale);
        const anchorCollisionWidth = Math.round(150 * fxScale);
        const occupiedSlots = new Set(this._activeStatPopups
            .filter(el => anchorX == null || Math.abs(Number(el.dataset.statPopupX || -9999) - anchorX) < anchorCollisionWidth)
            .map(el => Number(el.dataset.statPopupSlot)));
        let slot = 0;
        while (occupiedSlots.has(slot) && slot < 5) slot++;
        popup.style.setProperty('--stat-popup-offset', `${slot * stackGap}px`);
        popup.dataset.statPopupSlot = String(slot);
        if (anchor) {
            popup.classList.add('stat-change-anchored');
            popup.style.left = `${anchor.x}px`;
            popup.style.top = `${anchor.y}px`;
            popup.dataset.statPopupX = String(anchor.x);
            popup.dataset.statPopupChar = charId || '';
        }

        if (val > 0) {
            popup.textContent = `${charName} ${icon} +${val}`;
            popup.classList.add('stat-change-up');
        } else {
            popup.textContent = `${charName} ${icon} ${val}`;
            popup.classList.add('stat-change-down');
        }

        gameScreen.appendChild(popup);
        this._activeStatPopups.push(popup);

        // 애니메이션 후 제거 (1.5초)
        setTimeout(() => {
            popup.remove();
            this._activeStatPopups = (this._activeStatPopups || []).filter(el => el.isConnected);
        }, 1500);
    }

    /**
     * 하트 이펙트 — 호감도 증가 시 화면에 하트 파티클
     */
    _showHeartEffect(anchor) {
        const gameScreen = document.getElementById('game-screen');
        if (!gameScreen) return;

        const container = document.createElement('div');
        container.className = 'heart-effect-container';
        const fxScale = this._getStatFXScale();
        container.style.setProperty('--heart-rise-small', `${-Math.round(10 * fxScale)}px`);
        container.style.setProperty('--heart-rise-medium', `${-Math.round(40 * fxScale)}px`);
        container.style.setProperty('--heart-rise-end', `${-Math.round(80 * fxScale)}px`);
        if (anchor) {
            container.classList.add('heart-effect-anchored');
            container.style.setProperty('--heart-anchor-x', `${anchor.x}px`);
            container.style.setProperty('--heart-anchor-y', `${anchor.y}px`);
        }
        gameScreen.appendChild(container);

        // 5개 하트 파티클 생성
        for (let i = 0; i < 5; i++) {
            const heart = document.createElement('div');
            heart.className = 'heart-particle';
            heart.textContent = '\u2665'; // ♥
            if (anchor) {
                const spread = Math.max(34 * fxScale, Math.min(86 * fxScale, (anchor.width || 120) * 0.16));
                heart.style.left = `${(Math.random() - 0.5) * spread}px`;
                heart.style.top = `${(Math.random() - 0.5) * 24 * fxScale}px`;
            } else {
                heart.style.left = `${40 + Math.random() * 20}%`;
            }
            heart.style.animationDelay = `${i * 0.1}s`;
            heart.style.setProperty('--heart-size', `${(0.8 + Math.random() * 0.8) * fxScale}rem`);
            container.appendChild(heart);
        }

        // 컨테이너 정리 (2초)
        setTimeout(() => container.remove(), 2000);
    }

    /**
     * 진동 패턴에 맞는 CSS 시각 효과 (PC에서도 진동 느낌 전달)
     */
    _vibrateVisual(pattern) {
        const gameScreen = document.getElementById('game-screen');
        if (!gameScreen) return;

        // 패턴별 CSS 클래스 매핑
        const visualMap = {
            notification: 'vfx-buzz',
            message_buzz: 'vfx-buzz',
            message_frenzy: 'vfx-shake-heavy',
            heartbeat: 'vfx-pulse',
            danger: 'vfx-shake',
            chase: 'vfx-shake-heavy',
            impact: 'vfx-impact',
            stat_crack: 'vfx-crack',
            needle_touch: 'vfx-pulse',
            underground: 'vfx-rumble',
            paralysis: 'vfx-shake-heavy',
            final_needle: 'vfx-impact',
            door_resistance: 'vfx-rumble',
            timer_tick: 'vfx-buzz',
            grip_change: 'vfx-buzz',
            escape_relief: null
        };

        const cls = visualMap[pattern] || 'vfx-shake';
        if (!cls) return;

        gameScreen.classList.remove('vfx-buzz', 'vfx-shake', 'vfx-shake-heavy', 'vfx-pulse', 'vfx-impact', 'vfx-crack', 'vfx-rumble');
        void gameScreen.offsetWidth;
        gameScreen.classList.add(cls);

        // 애니메이션 종료 후 클래스 제거
        const durations = {
            'vfx-buzz': 200,
            'vfx-shake': 400,
            'vfx-shake-heavy': 800,
            'vfx-pulse': 1000,
            'vfx-impact': 300,
            'vfx-crack': 500,
            'vfx-rumble': 600
        };
        setTimeout(() => gameScreen.classList.remove(cls), durations[cls] || 500);
    }

    // ===== Save Toast =====

    /**
     * 저장 완료 토스트 메시지 표시 (1.5초 후 사라짐)
     */
    showSaveToast(message = null) { var __oc274, __oc275;
        // 기존 토스트 제거
        const existing = document.getElementById('save-toast');
        if (existing) existing.remove();

        const toast = document.createElement('div');
        toast.id = 'save-toast';
        toast.className = 'save-toast';
        toast.textContent = message || this.i18n.getUI('saveComplete') || '\uC800\uC7A5 \uC644\uB8CC';

        document.body.appendChild(toast);

        if ((((__oc275 = (__oc274 = window.NevergradMotion) === null || __oc274 === void 0 ? void 0 : __oc274.toast) === null || __oc275 === void 0 ? void 0 : __oc275.call(__oc274, toast, 1500, () => toast.remove())))) {
            return;
        }

        // 강제 리플로우 후 visible 추가 (페이드인)
        requestAnimationFrame(() => {
            toast.classList.add('save-toast-visible');
        });

        // 1.5초 후 페이드아웃 → 제거
        setTimeout(() => {
            toast.classList.remove('save-toast-visible');
            toast.classList.add('save-toast-hiding');
            setTimeout(() => toast.remove(), 400);
        }, 1500);
    }

    /**
     * 플레이어 이름 입력값 살균 (XSS 방지)
     */
    _validPlayerName(value) {
        const name = String(value || '').normalize('NFC').trim();
        return !/[\u1100-\u11ff\u3130-\u318f\ua960-\ua97f\ud7b0-\ud7ff\uffa0-\uffdc]/u.test(name)
            && /^[\p{L}\p{Nd}][\p{L}\p{M}\p{Nd} ]*$/u.test(name);
    }

    _sanitizeName(name) {
        // 원문 그대로 저장한다 (제어문자·연속 공백만 정리).
        // HTML 이스케이프는 innerHTML 싱크(DialogueSystem._formatText, 세이브 슬롯 글리치 UI 등)에서만 수행하고,
        // textContent 싱크(화자명, 저장 슬롯 라벨, 탭 제목, 백로그)에는 원문이 그대로 표시된다.
        return String(name == null ? '' : name)
            .replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028\u2029\ufeff]/g, '')
            .replace(/\s+/g, ' ')
            .trim();
    }

    // ===== Save/Load Slot Selector =====

    /**
     * 슬롯 선택 UI 열기
     * @param {'save'|'load'} mode
     */
    _openSlotSelector(mode) {
        if (this.isGalleryReplay) return;
        this._slotMode = mode;
        const overlay = document.getElementById('sl-overlay');
        const title = document.getElementById('sl-title');
        const slotsEl = document.getElementById('sl-slots');
        if (!overlay || !slotsEl) return;

        // 타이틀 설정
        if (title) {
            title.textContent = mode === 'save'
                ? (this.i18n.getUI('save') || 'Save')
                : (this.i18n.getUI('load') || 'Load');
        }

        // 모드 클래스
        overlay.classList.remove('sl-load-mode');
        if (mode === 'load') overlay.classList.add('sl-load-mode');

        // 슬롯 렌더링
        this._renderSlots(slotsEl, mode);

        // 닫기 버튼
        const closeBtn = document.getElementById('sl-close');
        if (closeBtn) {
            if (this._slCloseHandler) {
                closeBtn.removeEventListener('click', this._slCloseHandler);
            }
            this._slCloseHandler = () => { var __oc276;
                (((__oc276 = this.audio) === null || __oc276 === void 0 ? void 0 : __oc276.playUIMenuClose()));
                this._hideOverlay('sl-overlay');
                if (this._slCloseHandler) {
                    closeBtn.removeEventListener('click', this._slCloseHandler);
                    this._slCloseHandler = null;
                }
            };
            closeBtn.addEventListener('click', this._slCloseHandler);
        }

        this._showOverlay('sl-overlay', 'qm-menu');
    }

    /**
     * 슬롯 목록 렌더링
     */
    _renderSlots(container, mode) {
        container.innerHTML = '';
        const slots = this.save.getAllSlotInfo();
        const ui = (k) => this.i18n.getUI(k);
        const slotNames = this.i18n.getUI('slots') || {};

        for (let i = 0; i <= this.save.MAX_SLOTS; i++) {
            const info = slots[i];
            const el = document.createElement('div');
            el.className = 'sl-slot' + (i === 0 ? ' sl-slot-auto' : '') + (!info ? ' sl-empty' : '');

            const numEl = document.createElement('div');
            numEl.className = 'sl-slot-num';
            numEl.textContent = i === 0 ? (ui('slotAuto') || 'AUTO') : `${i}`;

            const infoEl = document.createElement('div');
            infoEl.className = 'sl-slot-info';

            if (info) {
                const nameEl = document.createElement('div');
                nameEl.className = 'sl-slot-name';
                const dayText = `Day ${info.currentDay}`;
                const slotLabel = slotNames[info.currentSlot] || info.currentSlot || '';
                const displayName = info.playerName || NEVERGRAD_TEXT_MARKERS.unknownName(this.i18n.currentLang);
                nameEl.textContent = `${displayName} — ${dayText} ${slotLabel}`;

                const detailEl = document.createElement('div');
                detailEl.className = 'sl-slot-detail';
                detailEl.textContent = info.timestamp
                    ? new Date(info.timestamp).toLocaleString()
                    : (ui('slotOldFormat') || '');

                infoEl.appendChild(nameEl);
                infoEl.appendChild(detailEl);
            } else {
                const emptyEl = document.createElement('div');
                emptyEl.className = 'sl-slot-empty-label';
                emptyEl.textContent = ui('slotEmpty') || 'Empty slot';
                infoEl.appendChild(emptyEl);
            }

            el.appendChild(numEl);
            el.appendChild(infoEl);

            // Slots are custom cards rather than native buttons because saved
            // entries can also contain a delete button. Expose equivalent
            // keyboard semantics so save/load is not pointer-only.
            el.setAttribute('role', 'button');
            el.tabIndex = 0;

            // 삭제 버튼 (수동 슬롯 + 데이터 있을 때 + save 모드)
            if (i > 0 && info && mode === 'save') {
                const delBtn = document.createElement('button');
                delBtn.className = 'sl-delete';
                delBtn.textContent = '✕';
                delBtn.addEventListener('click', (e) => { var __oc277;
                    e.stopPropagation();
                    (((__oc277 = this.audio) === null || __oc277 === void 0 ? void 0 : __oc277.playUIClick()));
                    this.save.deleteSlot(i);
                    this._renderSlots(container, mode);
                });
                el.appendChild(delBtn);
            }

            // 클릭 핸들러
            const selectSlot = () => this._onSlotClick(i, info, mode, container);
            el.addEventListener('click', selectSlot);
            el.addEventListener('keydown', (event) => {
                if (event.target !== el) return;
                if (event.key !== 'Enter' && event.key !== ' ') return;
                event.preventDefault();
                selectSlot();
            });

            container.appendChild(el);
        }
    }

    /**
     * 슬롯 클릭 처리
     */
    _onSlotClick(slotIndex, info, mode, container) { var __oc278, __oc279, __oc280;
        (((__oc278 = this.audio) === null || __oc278 === void 0 ? void 0 : __oc278.playUIClick()));

        if (mode === 'save') {
            // 자동저장 슬롯(0)에도 수동 저장 가능
            if (info) {
                // 덮어쓰기 확인
                this._showSlotConfirm(slotIndex, container);
            } else {
                this._saveToSlotAndClose(slotIndex);
                (((__oc279 = this.audio) === null || __oc279 === void 0 ? void 0 : __oc279.playUISaveConfirm()));
            }
        } else {
            // load 모드
            if (!info) return; // 빈 슬롯은 무시
            this._prepareNewRun();
            if (this.save.loadFromSlot(slotIndex)) {
                (((__oc280 = this.audio) === null || __oc280 === void 0 ? void 0 : __oc280.playUILoadConfirm()));
                this.state.resumeRun();
                this._restorePresentation();
                this._endingReached = false;
                this._applyCrossoverFlags();
                if (this.save.isNewGamePlus()) this.state.setFlag('new_game_plus');
                this.glitch.initConsoleEasterEgg(this.state.currentDay);
                if (this.state.currentDay >= 4) this.glitch.initTabGimmick(this.state);
                this._hideOverlay('sl-overlay');
                this._loadScene(this.state.currentScene);
            }
        }
    }

    /**
     * 덮어쓰기 확인 UI
     */
    _showSlotConfirm(slotIndex, container) {
        // 기존 확인 UI 제거
        container.querySelectorAll('.sl-confirm').forEach(c => c.remove());

        const slotEl = container.children[slotIndex];
        if (!slotEl) return;

        const confirm = document.createElement('div');
        confirm.className = 'sl-confirm';

        const text = document.createElement('span');
        text.className = 'sl-confirm-text';
        text.textContent = this.i18n.getUI('slotOverwrite') || 'Overwrite this slot?';

        const yesBtn = document.createElement('button');
        yesBtn.className = 'sl-confirm-btn';
        yesBtn.textContent = this.i18n.getUI('slotYes') || 'Yes';
        yesBtn.addEventListener('click', (e) => { var __oc281;
            e.stopPropagation();
            (((__oc281 = this.audio) === null || __oc281 === void 0 ? void 0 : __oc281.playUISaveConfirm()));
            this._saveToSlotAndClose(slotIndex);
        });

        const noBtn = document.createElement('button');
        noBtn.className = 'sl-confirm-btn sl-cancel';
        noBtn.textContent = this.i18n.getUI('slotNo') || 'No';
        noBtn.addEventListener('click', (e) => { var __oc282;
            e.stopPropagation();
            (((__oc282 = this.audio) === null || __oc282 === void 0 ? void 0 : __oc282.playUIClick()));
            confirm.remove();
        });

        confirm.appendChild(text);
        confirm.appendChild(yesBtn);
        confirm.appendChild(noBtn);
        slotEl.appendChild(confirm);
    }

    /**
     * 슬롯에 저장 후 UI 닫기
     */
    _saveToSlotAndClose(slotIndex) {
        const ok = this.save.saveToSlot(slotIndex);
        this._hideOverlay('sl-overlay');
        if (ok) {
            this.showSaveToast();
        } else this.showSaveToast(this.i18n.getUI(this.save.lastSaveStatus === 'memory' ? 'saveTemporary' : 'saveFailed'));
    }

    _saveProgress() {
        if (this.isGalleryReplay) return;
        const persisted = this.save.save();
        if (persisted) this._storageWarningShown = false;
        else if (!this._storageWarningShown) {
            this._storageWarningShown = true;
            this.showSaveToast(this.i18n.getUI(this.save.lastSaveStatus === 'memory' ? 'saveTemporary' : 'saveFailed'));
        }
        return persisted;
    }

    _restorePresentation() { var __oc283;
        this.glitch.shiftTheme(this.state.currentTheme);
        let background = this.state.currentBackground;
        // Legacy slots did not store inherited backgrounds. Walk incoming scene edges.
        if (!background) {
            const scenes = Object.values(SCENARIO).flatMap(day => Object.entries(day));
            const byId = new Map(scenes), visited = new Set();
            let frontier = [this.state.currentScene];
            while (frontier.length && !background) {
                const next = [];
                for (const id of frontier) {
                    if (visited.has(id)) continue;
                    visited.add(id);
                    const scene = byId.get(id);
                    if (((scene === null || scene === void 0 ? void 0 : scene.background))) { background = CONFIG.BACKGROUNDS[scene.background] || scene.background; break; }
                    for (const [parentId, parent] of scenes) {
                        if (parent.condition && !this._checkCondition(parent.condition)) continue;
                        const edges = [parent.next, parent.timeoutNext, parent.fallback, (((__oc283 = parent.interaction) === null || __oc283 === void 0 ? void 0 : __oc283.next)),
                            ...(parent.choices || []).map(c => c.next), ...(parent.branches || []).map(c => c.next),
                            ...(parent.affinityBranches || []).map(c => c.next)];
                        if (edges.includes(id) && !visited.has(parentId)) next.push(parentId);
                    }
                }
                frontier = next;
            }
        }
        if (background) {
            const entries = (typeof CONFIG !== 'undefined' && CONFIG.BACKGROUNDS) ? Object.entries(CONFIG.BACKGROUNDS) : [];
            const matched = entries.find((pair) => pair[1] === background);
            this._currentBackgroundKey = matched ? matched[0] : '';
            this.renderer.setBackground(background);
        }
    }

    _isGameplayPaused() { var __oc284;
        return !(((__oc284 = document.getElementById('game-screen')) === null || __oc284 === void 0 ? void 0 : __oc284.classList.contains('active')))
            || ['pause-menu', 'sl-overlay', 'settings-overlay', 'backlog-panel']
                .some(id => { var __oc285; return (
((__oc285 = document.getElementById(id)) === null || __oc285 === void 0 ? void 0 : __oc285.classList.contains('active'))
); });
    }

    // ===== Screen =====

    _showScreen(id, onShown) { var __oc286, __oc287, __oc288, __oc289, __oc290;
        if (id === 'title-screen' && this.isGalleryReplay) {
            this._finishGalleryReplay();
            return;
        }
        if (id === 'title-screen') this._prepareNewRun();
        document.querySelectorAll('.screen').forEach(s => {
            s.classList.remove('active');
            s.classList.add('hidden');
        });
        const el = document.getElementById(id);
        if (el) { el.classList.remove('hidden'); el.classList.add('active'); }
        const shown = () => { if (((el === null || el === void 0 ? void 0 : el.classList.contains('active')))) ((onShown === null || onShown === void 0 ? void 0 : onShown())); };
        if (!(((__oc287 = (__oc286 = window.NevergradMotion) === null || __oc286 === void 0 ? void 0 : __oc286.screenEnter) === null || __oc287 === void 0 ? void 0 : __oc287.call(__oc286, el, shown)))) shown();

        if (id === 'game-screen') {
            this.state.resumeRun();
        } else {
            this.state.pauseRun();
        }
        if (window.NevergradPixiGlitch) {
            window.NevergradPixiGlitch.setScreenActive(id === 'game-screen');
        }

        if ((((__oc288 = this.deviceGimmick) === null || __oc288 === void 0 ? void 0 : __oc288.setupOrientationHijack))) {
            this.deviceGimmick.setupOrientationHijack(this.state.currentDay);
        }

        // GA 가상 페이지뷰 전송
        if (typeof window.sendGAPageView === 'function') {
            window.sendGAPageView(id);
        }

        // 타이틀 복귀 시 이어하기 버튼 상태 갱신
        if (id === 'title-screen') {
            this._archiveMode = false;
            const btn = document.getElementById('btn-continue');
            if (btn) btn.disabled = !this.save.hasSaveData();
            (((__oc289 = this._bindArchiveButton) === null || __oc289 === void 0 ? void 0 : __oc289.call(this)));
            (((__oc290 = window.playNevergradTitleIntro) === null || __oc290 === void 0 ? void 0 : __oc290.call(window)));
        }
    }

    // 모바일: 이름 입력 화면 가상 키보드 회피
    _attachNameScreenKBAvoidance() {
        if (!window.visualViewport) return;
        this._detachNameScreenKBAvoidance();
        const ns = document.getElementById('name-screen');
        if (!ns) return;
        this._nameScreenVVH = () => {
            const vv = window.visualViewport;
            ns.style.height = vv.height + 'px';
            ns.style.top = vv.offsetTop + 'px';
        };
        window.visualViewport.addEventListener('resize', this._nameScreenVVH);
    }
    _detachNameScreenKBAvoidance() {
        if (this._nameScreenVVH && window.visualViewport) {
            window.visualViewport.removeEventListener('resize', this._nameScreenVVH);
            this._nameScreenVVH = null;
        }
        const ns = document.getElementById('name-screen');
        if (ns) { ns.style.height = ''; ns.style.top = ''; }
    }

    _showOverlay(id, returnFocusId = null) { var __oc291, __oc292, __oc293;
        const el = document.getElementById(id);
        if (el) {
            const activeElement = returnFocusId
                ? document.getElementById(returnFocusId)
                : document.activeElement;
            if (activeElement instanceof HTMLElement && !el.contains(activeElement)) {
                this._overlayReturnFocus.set(id, activeElement);
            }
            el.classList.remove('hidden');
            el.classList.add('active');
            if ((((__oc291 = document.getElementById('game-screen')) === null || __oc291 === void 0 ? void 0 : __oc291.classList.contains('active')))) this.state.pauseRun();
            (((__oc293 = (__oc292 = window.NevergradMotion) === null || __oc292 === void 0 ? void 0 : __oc292.overlayEnter) === null || __oc293 === void 0 ? void 0 : __oc293.call(__oc292, el)));
            requestAnimationFrame(() => { var __oc294;
                (((__oc294 = el.querySelector('button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), [tabindex="0"]')) === null || __oc294 === void 0 ? void 0 : __oc294.focus({ preventScroll: true })));
            });
        }
    }

    _hideOverlay(id, restoreFocus = true) { var __oc295, __oc296;
        const el = document.getElementById(id);
        if (el) {
            const finish = () => {
                el.classList.add('hidden');
                el.classList.remove('active');
                if (!this._isGameplayPaused()) this.state.resumeRun();
                const returnFocus = this._overlayReturnFocus.get(id);
                this._overlayReturnFocus.delete(id);
                if (restoreFocus && ((returnFocus === null || returnFocus === void 0 ? void 0 : returnFocus.isConnected))) returnFocus.focus({ preventScroll: true });
            };
            if ((((__oc296 = (__oc295 = window.NevergradMotion) === null || __oc295 === void 0 ? void 0 : __oc295.overlayExit) === null || __oc296 === void 0 ? void 0 : __oc296.call(__oc295, el, finish)))) {
                return;
            }
            finish();
        }
    }

    _bindOverlayKeyboard() {
        this.lifecycle.listen(document, 'keydown', (event) => { var __oc298;
            if (event.key !== 'Escape') return;
            const activeOverlay = [
                ['settings-overlay', 'settings-close'],
                ['sl-overlay', 'sl-close'],
                ['backlog-panel', 'backlog-close'],
                ['pause-menu', 'btn-resume']
            ].find(([overlayId]) => { var __oc297; return (
((__oc297 = document.getElementById(overlayId)) === null || __oc297 === void 0 ? void 0 : __oc297.classList.contains('active'))
); });
            if (!activeOverlay) return;
            event.preventDefault();
            (((__oc298 = document.getElementById(activeOverlay[1])) === null || __oc298 === void 0 ? void 0 : __oc298.click()));
        });
    }

    // ===== Quick Menu =====

    _bindQuickMenu() { var __oc299;
        // AUTO / SKIP은 제거됨. 대사 기록과 저장·불러오기는 MENU에서 접근.
        // NG+ 기시감 텍스트는 _loadScene 진입 시 자동 표시.
        (((__oc299 = document.getElementById('qm-menu')) === null || __oc299 === void 0 ? void 0 : __oc299.addEventListener('click', () => {
        var __oc499;
        (((__oc499 = this.audio) === null || __oc499 === void 0 ? void 0 : __oc499.playUIMenuOpen()));
        this._showOverlay('pause-menu');
    })));
    }
    // AUTO / SKIP 모드는 UI에서 제거됨. 관련 stub들은 호환성 위해 유지.
    _stopAuto() { this.isAutoMode = false; clearTimeout(this._autoTimer); this._autoTimer = null; }
    _stopSkip() { this.isSkipMode = false; clearTimeout(this._skipTimer); this._skipTimer = null; }

    // ===== Backlog =====

    _bindBacklog() { var __oc300, __oc301;
        (((__oc300 = document.getElementById('backlog-close')) === null || __oc300 === void 0 ? void 0 : __oc300.addEventListener('click', () => {
        var __oc500;
        (((__oc500 = this.audio) === null || __oc500 === void 0 ? void 0 : __oc500.playUIMenuClose()));
        this._hideOverlay('backlog-panel');
    })));

        // Click outside to close
        (((__oc301 = document.getElementById('backlog-panel')) === null || __oc301 === void 0 ? void 0 : __oc301.addEventListener('click', (e) => {
        if (e.target.id === 'backlog-panel') {
            this._hideOverlay('backlog-panel');
        }
    })));
    }

    _addToBacklog(name, text) {
        this.backlog.push({ name, text });
        // Keep max 100 entries
        if (this.backlog.length > 100) this.backlog.shift();
        this._renderBacklog();
    }

    _renderBacklog() {
        const container = document.getElementById('backlog-content');
        if (!container) return;

        container.innerHTML = '';
        for (const entry of this.backlog) {
            const div = document.createElement('div');
            div.className = 'backlog-entry';

            if (entry.name) {
                const nameEl = document.createElement('div');
                nameEl.className = 'backlog-entry-name';
                nameEl.textContent = entry.name;
                div.appendChild(nameEl);
            }

            const textEl = document.createElement('div');
            textEl.className = 'backlog-entry-text';
            // 마크다운 마커 제거 (** → bold, * → italic → 순수 텍스트로)
            const cleanText = entry.text.replace(/\*\*(.+?)\*\*/g, '$1').replace(/\*(.+?)\*/g, '$1');
            textEl.textContent = cleanText;
            div.appendChild(textEl);

            container.appendChild(div);
        }

        container.scrollTop = container.scrollHeight;
    }

    // ===== CAGE END — 무한 루프 새장 =====

    /**
     * CAGE END 모드 진입.
     * Day 1의 밝은 교실로 되돌리고, 퀵 메뉴를 숨기고, 무한 루프 시작.
     *
     * 구조:
     * - 0~30 클릭: 평화로운 문장만 반복
     * - 30~50: 글리치가 미세하게 섞임
     * - 50~58: 설화의 목소리 등장
     * - 60: 화면 구석에 탈출 버튼 서서히 등장
     */
    _enterCageMode() { var __oc302, __oc303, __oc304, __oc305;
        this._cageMode = true;
        this._cageClickCount = 0;
        this._cageRepeatEffects = (((__oc302 = this.currentSceneData) === null || __oc302 === void 0 ? void 0 : __oc302.cageRepeatEffects)) || {};
        this._cageSeaVariants = (((__oc303 = this.currentSceneData) === null || __oc303 === void 0 ? void 0 : __oc303.seaCageVariants)) || {};

        // 문장 풀 셔플
        const lang = this.i18n.currentLang || 'ko';
        const pool = (typeof CAGE_END_POOL !== 'undefined' && CAGE_END_POOL[lang])
            ? CAGE_END_POOL[lang]
            : (typeof CAGE_END_POOL !== 'undefined' ? CAGE_END_POOL.ko : []);
        this._cagePool = this._shuffleArray([...pool]);
        this._cagePoolIndex = 0;

        // Day 1 분위기로 복원
        this.renderer.setBackground(CONFIG.BACKGROUNDS.classroom);
        this.renderer.clearOverlays();
        this.renderer.clearCharacters();
        this.renderer.playBGM('spring_bright.mp3');

        // 글리치 테마를 로맨스로 복원
        (((__oc305 = (__oc304 = this.glitch).shiftTheme) === null || __oc305 === void 0 ? void 0 : __oc305.call(__oc304, 'romance')));

        // 퀵 메뉴 숨기기
        const qm = document.getElementById('quick-menu');
        if (qm) qm.classList.add('cage-hidden');

        // HUD 변경 — "행복한 교실"
        const dayEl = document.getElementById('day-display');
        if (dayEl) dayEl.textContent = this._getCageHudText();

        // Auto/Skip 중지
        this._stopAuto();
        this._stopSkip();

        // 메타 공포: 탭 제목 변경
        if (this.metaHorror) {
            this.metaHorror.deactivate();
            document.title = this._getCageTabTitle();
        }

        // 첫 문장 표시
        this._cageAdvance();
    }

    /**
     * CAGE END 모드에서 클릭 시 다음 문장 출력.
     * 클릭 수에 따라 글리치, 설화 목소리, 탈출 버튼 등장.
     */
    _isEndingScene(sceneId) {
        if (!sceneId) return false;
        return sceneId.startsWith('day5_ending_')
            || sceneId.startsWith('day5_postcredit')
            || sceneId.startsWith('day5_xover_')
            || sceneId.startsWith('day5_observer_')
            || sceneId.startsWith('day5_lunch_pills_');
    }

    _cageAdvance() { var __oc306, __oc307;
        if (this.dialogue.isTyping) return;

        this._cageClickCount++;
        const count = this._cageClickCount;
        if (this._applyCageRepeatEffects(count)) return;

        // 30~50: 가끔 글리치
        if (count > 30 && count <= 50 && Math.random() < 0.25) {
            (((__oc307 = (__oc306 = this.glitch).screenNoise) === null || __oc307 === void 0 ? void 0 : __oc307.call(__oc306, 200)));
        }

        // 50~58: 설화 목소리 (5번 중 랜덤)
        if (count > 50 && count <= 58 && Math.random() < 0.4) {
            this._cageSeolhwaWhisper();
            return;
        }

        // 59: 마지막 설화 메시지
        if (count === 59) {
            this._cageSeolhwaFinal();
            return;
        }

        // 60: 탈출 버튼 등장 + 일반 문장 계속
        if (count === 60) {
            this._cageShowExitButton();
        }

        // 문장 풀에서 다음 문장 선택
        const text = this._getNextCageText();
        const isNarration = text.startsWith('*') && text.endsWith('*');
        const display = isNarration ? text.slice(1, -1) : text;

        this.dialogue.type('', `*${display}*`, null, {
            typingSpeed: CONFIG.TYPING_SPEED
        });
    }

    _showMetaFlash(text, duration = 700, x = 50, y = 42) { var __oc308, __oc309, __oc310;
        if (!text) return;
        if ((((__oc308 = this.glitchAdvanced) === null || __oc308 === void 0 ? void 0 : __oc308.showGhostText))) {
            this.glitchAdvanced.showGhostText(text, x, y, duration);
        } else {
            (((__oc310 = (__oc309 = this.glitch).ghostText) === null || __oc310 === void 0 ? void 0 : __oc310.call(__oc309, text, x, y, duration)));
        }
    }

    _applyCageRepeatEffects(count) { var __oc311, __oc312, __oc313, __oc314, __oc315, __oc316, __oc317;
        const isSeaCage = Boolean(this.state && typeof this.state.hasFlag === 'function' && this.state.hasFlag('stayed_with_sea'));
        const cycle = count >= 10 && count % 10 === 0 ? Math.floor(count / 10) : 0;
        const effect = cycle ? (((__oc311 = this._cageRepeatEffects) === null || __oc311 === void 0 ? void 0 : __oc311[cycle])) : null;
        const seaVariant = (isSeaCage && cycle) ? (((__oc312 = this._cageSeaVariants) === null || __oc312 === void 0 ? void 0 : __oc312[cycle])) : null;
        const degradeSeaLunchbox = isSeaCage && (((__oc313 = this._cageSeaVariants) === null || __oc313 === void 0 ? void 0 : __oc313.lunchboxDegrade)) && count > 1 && count % 10 === 0;

        if (!effect && !seaVariant && !degradeSeaLunchbox) return false;

        if (degradeSeaLunchbox) {
            (((__oc315 = (__oc314 = this.glitch).screenNoise) === null || __oc315 === void 0 ? void 0 : __oc315.call(__oc314, 120)));
        }

        if (((effect === null || effect === void 0 ? void 0 : effect.flashText))) {
            this._showMetaFlash(this._pickLocalizedValue(effect.flashText), effect.flashDuration || 700);
        }

        if (((effect === null || effect === void 0 ? void 0 : effect.screenBlackout)) || ((seaVariant === null || seaVariant === void 0 ? void 0 : seaVariant.emptyLunchbox))) {
            this._blackoutScreen(((effect === null || effect === void 0 ? void 0 : effect.screenBlackout)) ? 520 : 260);
        }

        if (Array.isArray(((seaVariant === null || seaVariant === void 0 ? void 0 : seaVariant.seaLines)))) {
            seaVariant.seaLines.slice(0, 2).forEach((line, idx) => {
                setTimeout(() => this._showMetaFlash(this._pickLocalizedValue(line), 1200, 50, 58 + idx * 8), idx * 450);
            });
        }

        if (((effect === null || effect === void 0 ? void 0 : effect.eunsuBreaksFourthWall)) && !isSeaCage) {
            const img = (((__oc316 = CONFIG.EXPRESSIONS.eunsu) === null || __oc316 === void 0 ? void 0 : __oc316.obsessed)) || (((__oc317 = CONFIG.EXPRESSIONS.eunsu) === null || __oc317 === void 0 ? void 0 : __oc317.normal));
            if (img) this.renderer.setCharacter('center', img);

            const eunsuLine = this._pickLocalizedValue(effect.eunsuLine) || '...';
            this.dialogue.type('', `*${eunsuLine}*`, () => {
                setTimeout(() => this.renderer.clearCharacters(), 1600);
            }, { typingSpeed: 70, unskippable: true });
            return true;
        }

        return false;
    }

    /**
     * CAGE END 설화 속삭임 (50~58 클릭)
     */
    _cageSeolhwaWhisper() { var __oc318, __oc319, __oc320;
        const whispers = this._getCageSeolhwaTexts();
        const idx = Math.floor(Math.random() * whispers.length);

        // 글리치 효과
        (((__oc319 = (__oc318 = this.glitch).screenNoise) === null || __oc319 === void 0 ? void 0 : __oc319.call(__oc318, 300)));

        // 캐릭터 잠깐 표시
        this.renderer.setCharacter('center', (((__oc320 = CONFIG.EXPRESSIONS.seolhwa) === null || __oc320 === void 0 ? void 0 : __oc320.fade)));

        this.dialogue.type('', `*${whispers[idx]}*`, () => {
            // 1.5초 후 캐릭터 사라짐
            setTimeout(() => {
                this.renderer.clearCharacters();
            }, 1500);
        }, { typingSpeed: 60, unskippable: true });
    }

    /**
     * CAGE END 설화 마지막 메시지 (59 클릭)
     */
    _cageSeolhwaFinal() { var __oc321, __oc322, __oc323;
        (((__oc322 = (__oc321 = this.glitch).heavyGlitch) === null || __oc322 === void 0 ? void 0 : __oc322.call(__oc321, 500)));
        this.renderer.setCharacter('center', (((__oc323 = CONFIG.EXPRESSIONS.seolhwa) === null || __oc323 === void 0 ? void 0 : __oc323.fade)));

        const finalText = this._getCageSeolhwaFinal();

        this.dialogue.type('', `*${finalText}*`, () => {
            setTimeout(() => {
                this.renderer.clearCharacters();
            }, 2000);
        }, { typingSpeed: 80, unskippable: true });
    }

    /**
     * CAGE END 탈출 버튼 표시 (60 클릭)
     * 작고 희미하게 시작하여 서서히 밝아지는 [X] 버튼
     */
    _cageShowExitButton() { var __oc324, __oc325;
        if (this._cageExitBtn) return;

        const gameScreen = document.getElementById('game-screen');
        if (!gameScreen) return;

        const btn = document.createElement('button');
        btn.className = 'cage-exit-btn';
        btn.textContent = '×';
        btn.title = this._getCageExitTooltip();

        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            this._exitCageMode();
        });

        gameScreen.appendChild(btn);
        this._cageExitBtn = btn;

        if ((((__oc325 = (__oc324 = window.NevergradMotion) === null || __oc324 === void 0 ? void 0 : __oc324.cageExit) === null || __oc325 === void 0 ? void 0 : __oc325.call(__oc324, btn)))) {
            return;
        }

        // 서서히 나타남 (CSS transition)
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                btn.classList.add('cage-exit-visible');
            });
        });
    }

    /**
     * CAGE END 모드에서 탈출. 타이틀 화면으로 복귀.
     */
    _exitCageMode() { var __oc326, __oc327, __oc328, __oc329;
        this._cageMode = false;
        this._cageClickCount = 0;
        this._cageRepeatEffects = {};
        this._cageSeaVariants = {};
        this._cagePool = [];

        // 탈출 버튼 제거
        if (this._cageExitBtn) {
            (((__oc327 = (__oc326 = window.NevergradMotion) === null || __oc326 === void 0 ? void 0 : __oc326.kill) === null || __oc327 === void 0 ? void 0 : __oc327.call(__oc326, this._cageExitBtn)));
            this._cageExitBtn.remove();
            this._cageExitBtn = null;
        }

        // 퀵 메뉴 복원
        const qm = document.getElementById('quick-menu');
        if (qm) qm.classList.remove('cage-hidden');

        // 탭 제목 복원
        if (this.metaHorror) {
            document.title = this.metaHorror.originalTitle;
        }

        // 글리치 연출 후 타이틀로
        (((__oc329 = (__oc328 = this.glitch).heavyGlitch) === null || __oc329 === void 0 ? void 0 : __oc329.call(__oc328, 800)));
        setTimeout(() => {
            this._showScreen('title-screen');
        }, 1000);
    }

    /**
     * CAGE END 문장 풀에서 다음 문장 반환
     * 풀 끝에 도달하면 재셔플
     */
    _getNextCageText() {
        if (this._cagePoolIndex >= this._cagePool.length) {
            this._cagePool = this._shuffleArray(this._cagePool);
            this._cagePoolIndex = 0;
        }
        return this._cagePool[this._cagePoolIndex++];
    }

    /**
     * Fisher-Yates 셔플
     */
    _shuffleArray(arr) {
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    }

    // ── CAGE END i18n 텍스트 ──

    _getCageHudText() {
        const map = {
            ko: '행복한 교실', en: 'Happy Classroom', ja: '幸せな教室',
            es: 'Aula Feliz', fr: 'Classe heureuse', de: 'Glückliches Klassenzimmer',
            pt: 'Sala de Aula Feliz',
            zh: '幸福的教室'
        ,
            'zh-tw': '幸福的教室'
        };
        return map[this.i18n.currentLang] || map.en;
    }

    _getCageTabTitle() {
        const map = {
            ko: '졸업하지 못한 교실 — 행복한 매일',
            en: 'The Classroom — Happy Every Day',
            ja: '卒業できない教室 — 幸せな毎日',
            es: 'El Aula — Feliz Cada Día',
            fr: 'La classe — des jours heureux',
            de: 'Das Klassenzimmer — Glücklich Jeden Tag',
            pt: 'A Sala de Aula — Feliz Todos os Dias',
            zh: '无法毕业的教室 — 幸福的每一天'
        ,
            'zh-tw': '無法畢業的教室 — 幸福的每一天'
        };
        return map[this.i18n.currentLang] || map.en;
    }

    _getCageSeolhwaTexts() {
        const map = {
            ko: ['여기서 나가.', '이건 진짜가 아니야.', '기억해. 너는 열세 번째야.', '눈을 떠.', '나 기억나?'],
            en: ['...Get out of here.', 'This isn\'t real.', 'Remember. You are the 13th.', 'Open your eyes.', '...Do you remember me?'],
            ja: ['…ここから出て。', 'これは本物じゃない。', '思い出して。あなたは13番目。', '目を覚まして。', '…私を覚えてる？'],
            es: ['...Sal de aquí.', 'Esto no es real.', 'Recuerda. Eres el 13°.', 'Abre los ojos.', '...¿Me recuerdas?'],
            fr: ['...Sors d\'ici.', 'Ce n\'est pas réel.', 'Souviens-toi. Tu es le 13e.', 'Ouvre les yeux.', '...Tu te souviens de moi ?'],
            de: ['...Geh hier raus.', 'Das ist nicht echt.', 'Erinnere dich. Du bist der 13.', 'Öffne die Augen.', '...Erinnerst du dich an mich?'],
            pt: ['...Saia daqui.', 'Isto não é real.', 'Lembre-se. Você é o 13º.', 'Abra os olhos.', '...Você se lembra de mim?'],
            zh: ['离开这里。', '这不是真的。', '想起来。你是第十三个。', '睁开眼睛。', '你还记得我吗？']
        ,
            'zh-tw': ['離開這裡。', '這不是真的。', '想起來。你是第十三個。', '睜開眼睛。', '你還記得我嗎？']
        };
        return map[this.i18n.currentLang] || map.en;
    }

    _getCageSeolhwaFinal() {
        const map = {
            ko: '시야 오른쪽 위를 봐. 아직 닫히지 않은 틈이 있어.',
            en: 'Look to the top right of your vision. There’s a gap that hasn’t closed yet.',
            ja: '視界の右上を見て。まだ閉じていない隙間がある。',
            es: 'Mira arriba a la derecha de tu vista. Queda una rendija sin cerrar.',
            fr: 'Regarde en haut à droite de ton champ de vision. Il reste une faille ouverte.',
            de: 'Schau oben rechts in dein Blickfeld. Dort ist noch ein Spalt offen.',
            pt: 'Olhe no canto superior direito da sua visão. Ainda há uma fresta aberta.',
            zh: '看视野的右上角。那里还有一道没关上的缝隙。'
        ,
            'zh-tw': '看視野的右上角。那裡還有一道沒關上的縫隙。'
        };
        return map[this.i18n.currentLang] || map.en;
    }

    _getCageExitTooltip() {
        const map = {
            ko: '나가기', en: 'Exit', ja: '出る',
            es: 'Salir', fr: 'Sortir', de: 'Raus', pt: 'Sair', zh: '离开'
        , 'zh-tw': '離開'
        };
        return map[this.i18n.currentLang] || map.en;
    }
}
