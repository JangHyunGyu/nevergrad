/**
 * ============================================================================
 * DeviceGimmickSystem.js - 디바이스별 공포 기믹 시스템
 * ============================================================================
 *
 * PC와 모바일 환경에 따라 다른 공포 연출 제공
 *
 * [PC 전용]
 * - 마우스 호버 추적: 선택지 위에서 망설인 시간을 캐릭터가 인지
 * - 도지 버튼: 커서에서 도망치는 버튼 (Day 5 열린 감옥)
 * - 커서 감속: CSS cursor:wait + 움직임 지연 (Day 5)
 *
 * [모바일 전용]
 * - 진동 패턴: 공포 장면별 맞춤 진동
 * - 빈 영역 터치 감지: NPC가 "왜 자꾸 쓸데없는 데 터치해?"라고 반응
 * - 롱프레스: 탈출 버튼 장시간 누르기 (Day 5)
 * - 가짜 긴급 알림: iOS/Android 스타일 fake alert
 * - 화면 균열 효과: 화면이 깨지는 CSS + 진동
 *
 * [공통]
 * - 배터리 잔량 참조 대사: "배터리 N%밖에 안 남았네..."
 * - 실시간 시간 참조 대사: "이 시간에 아직 깨어있어?"
 */

class DeviceGimmickSystem {
    /**
     * @param {GameEngine} engine - 메인 게임 엔진 참조
     */
    constructor(engine) {
        /** @type {GameEngine} */
        this.engine = engine;

        /** @type {boolean} 모바일 디바이스 여부 */
        this.isMobile = /Android|iPhone|iPad|iPod|webOS|BlackBerry|IEMobile|Opera Mini/i.test(
            navigator.userAgent
        );

        /** @type {boolean} 진동 API 지원 여부 */
        this.vibrationSupported = 'vibrate' in navigator;

        /** @type {boolean} Battery API 지원 여부 */
        this.batterySupported = 'getBattery' in navigator;

        /** @type {number|null} 현재 배터리 잔량 (0~100) */
        this.batteryLevel = null;

        /** @type {{startTime: number, choiceIndex: number, duration: number}} 호버 추적 데이터 */
        this.hoverTracker = { startTime: 0, choiceIndex: -1, duration: 0 };

        /** @type {number} 빈 영역 터치 횟수 */
        this.emptyTouchCount = 0;

        /** @type {Function[]} 정리할 이벤트 리스너 목록 */
        this._cleanupFns = [];

        /** @type {HTMLElement|null} 커서 감속용 오버레이 */
        this._slowdownOverlay = null;

        /** @type {boolean} 커서 감속 활성 여부 */
        this._cursorSlowdownActive = false;

        /** @type {number|null} 롱프레스 타이머 ID */
        this._longPressTimer = null;
    }

    _lang() { var __oc0, __oc1;
        return (((__oc1 = (__oc0 = this.engine) === null || __oc0 === void 0 ? void 0 : __oc0.i18n) === null || __oc1 === void 0 ? void 0 : __oc1.currentLang)) || 'ko';
    }

    _pickLocalized(map) {
        if (!map || typeof map !== 'object' || Array.isArray(map)) return map || '';
        const lang = this._lang();
        return map[lang] || map.en || map.ko || '';
    }

    // =========================================================================
    // 진동 패턴 사전
    // =========================================================================

    /** @type {Object.<string, number[]>} 상황별 진동 패턴 (ms 단위) */
    static get VIBRATION_PATTERNS() {
        return {
            /** 메시지 수신 진동 */
            message_buzz: [100, 50, 100, 50, 300],
            /** 메시지 폭주 (Day 4+ 세아 메시지 연타) */
            message_frenzy: [50, 30, 50, 30, 50, 30, 50, 30],
            /** 스탯 균열 (호감도→위험도 전환 시) */
            stat_crack: [50],
            /** 주사 바늘 접촉 (리인 보건실 장면) */
            needle_touch: [1500],
            /** 타이머 틱 (시간 제한 선택지) */
            timer_tick: [100],
            /** 지하 진동 (구관 지하 탐색) */
            underground: [200, 100, 50, 100, 200],
            /** 심장 박동 (공포 절정) */
            heartbeat: [100, 100, 300, 500],
            /** 마비 (약물 효과 발동) */
            paralysis: Array(20).fill(0).flatMap(() => [100, 50]),
            /** 충격 (갑작스러운 이벤트) */
            impact: [300],
            /** 최종 주사 (Day 5 클라이맥스) */
            final_needle: [2000],
            /** 탈출 안도 (진동 정지 = 해방감) */
            escape_relief: [],
            /** 문 저항 (멀티터치 도어 열기 시 에스컬레이션 진동) */
            door_resistance: [100, 50, 200, 50, 400, 50, 800, 50, 1200],
            /** 그립 변화 감지 (디바이스 잡는 방식 변경 시) */
            grip_change: [200, 100, 200],
            /** 알림 수신 (메시지/폰 알림) */
            notification: [100, 50, 100],
            /** 위험 감지 (스릴러 전환, 반전 장면) */
            danger: [300, 100, 300, 100, 600],
            /** 추격전 (빠른 연속 진동) */
            chase: [80, 40, 80, 40, 80, 40, 80, 40, 80, 40, 80, 40],
            /** 거울 스와이프 심장박동 — 간격 점점 좁아짐 (SCENARIO.md 5163) */
            mirror_heartbeat: [100, 800, 100, 600, 100, 400, 100, 300, 100, 200, 100, 100, 100, 80, 100, 60, 100],
            /** 거울 13명 얼굴 오버레이 — 0.4초 간격 13회 (SCENARIO.md 5168) */
            mirror_13faces: Array(13).fill(0).flatMap(() => [100, 300]),
            /** COMPLICIT 서명란 터치 — 짧고 날카로운 단일 0.1초 (SCENARIO.md 5608) */
            complicit_sign: [100],
            /** Day 5 20초 카운트다운 — 1초→0.5초→0.3초 점진적 (SCENARIO.md 5165) */
            countdown_20s: [
                // 1초 간격 (0~10초)
                ...Array(10).fill(0).flatMap(() => [100, 900]),
                // 0.5초 간격 (10~15초)
                ...Array(10).fill(0).flatMap(() => [100, 400]),
                // 0.3초 간격 (15~20초)
                ...Array(16).fill(0).flatMap(() => [100, 200])
            ]
        };
    }

    // =========================================================================
    // 초기화
    // =========================================================================

    /**
     * 시스템 초기화 — 배터리 모니터링 시작, 디바이스별 트래킹 설정
     * @returns {Promise<void>}
     */
    async init() {
        // 배터리 잔량 모니터링
        if (this.batterySupported) {
            try {
                const battery = await navigator.getBattery();
                this.batteryLevel = Math.round(battery.level * 100);
                const onLevelChange = () => {
                    this.batteryLevel = Math.round(battery.level * 100);
                };
                battery.addEventListener('levelchange', onLevelChange);
                this._cleanupFns.push(() => {
                    battery.removeEventListener('levelchange', onLevelChange);
                });
            } catch (e) {
                // Battery API 미지원 환경 무시
            }
        }

        // 디바이스별 입력 트래킹 초기화
        if (this.isMobile) {
            this._initTouchTracking();
        } else {
            this._initMouseTracking();
        }
    }

    // =========================================================================
    // 진동
    // =========================================================================

    /**
     * 진동 패턴 실행 (모바일 전용)
     * @param {string|number[]} pattern - 패턴 이름(VIBRATION_PATTERNS 키) 또는 직접 배열
     * @returns {boolean} 진동 실행 성공 여부
     */
    vibrate(pattern) {
        if (!this.isMobile || !this.vibrationSupported) return false;

        const resolvedPattern = typeof pattern === 'string'
            ? DeviceGimmickSystem.VIBRATION_PATTERNS[pattern]
            : pattern;

        if (!resolvedPattern) return false;

        // escape_relief: 빈 배열 → 진동 정지
        if (resolvedPattern.length === 0) {
            navigator.vibrate(0);
            return true;
        }

        return navigator.vibrate(resolvedPattern);
    }

    // =========================================================================
    // PC: 마우스 호버 추적
    // =========================================================================

    /**
     * 선택지 버튼 위에서의 마우스 호버 시간을 추적
     * "N초 망설였잖아" 대사 생성에 사용
     * @private
     */
    _initMouseTracking() {
        const onMouseOver = (e) => {
            const btn = e.target.closest('.choice-btn');
            if (!btn) return;

            const panel = btn.closest('#choice-panel');
            if (!panel) return;

            const buttons = Array.from(panel.querySelectorAll('.choice-btn'));
            const index = buttons.indexOf(btn);

            this.hoverTracker.startTime = Date.now();
            this.hoverTracker.choiceIndex = index;
        };

        const onMouseOut = (e) => {
            const btn = e.target.closest('.choice-btn');
            if (!btn) return;

            if (this.hoverTracker.startTime > 0) {
                const elapsed = Date.now() - this.hoverTracker.startTime;
                // 가장 오래 머문 시간을 기록
                if (elapsed > this.hoverTracker.duration) {
                    this.hoverTracker.duration = elapsed;
                }
            }
            this.hoverTracker.startTime = 0;
        };

        document.addEventListener('mouseover', onMouseOver);
        document.addEventListener('mouseout', onMouseOut);

        this._cleanupFns.push(() => {
            document.removeEventListener('mouseover', onMouseOver);
            document.removeEventListener('mouseout', onMouseOut);
        });
    }

    /**
     * 호버 추적 보고서 반환 — 캐릭터 반응 대사 생성용
     * @returns {{ choiceIndex: number, durationSec: number, message: string }}
     */
    getHoverReport() {
        // 아직 호버 중이면 현재까지의 시간 계산
        let duration = this.hoverTracker.duration;
        if (this.hoverTracker.startTime > 0) {
            const current = Date.now() - this.hoverTracker.startTime;
            if (current > duration) duration = current;
        }

        const sec = Math.round(duration / 1000);
        let message = '';
        const messages = this._pickLocalized({
            ko: {
                long: `${sec}\ucd08\ub098 \ub9dd\uc124\uc600\ub124. \uc774\uc720\uac00 \ubb50\uc57c?`,
                medium: `${sec}\ucd08. \uaf64 \ub9dd\uc124\uc600\ub124.`,
                short: `\uc7a0\uae50 \ub9dd\uc124\uc600\uc9c0? \ub2e4 \ubd24\uc5b4.`
            },
            en: {
                long: `You hesitated for ${sec} seconds... thinking that hard?`,
                medium: `${sec} seconds... that was quite a pause.`,
                short: `You hesitated for a moment, didn't you? I saw it.`
            },
            ja: {
                long: `${sec}秒も迷ったね...そんなに悩んだんだ？`,
                medium: `${sec}秒...けっこう迷ったね。`,
                short: `少し迷ったでしょ？ 見てたよ。`
            },
            es: {
                long: `Dudaste ${sec} segundos... ¿tanto lo pensaste?`,
                medium: `${sec} segundos... fue una pausa larga.`,
                short: `Dudaste un momento, ¿verdad? Lo vi.`
            },
            fr: {
                long: `Tu as hésité ${sec} secondes... tu y as tant réfléchi ?`,
                medium: `${sec} secondes... c’était une vraie pause.`,
                short: `Tu as hésité un instant, non ? Je l’ai vu.`
            },
            de: {
                long: `Du hast ${sec} Sekunden gezögert... musstest du so lange nachdenken?`,
                medium: `${sec} Sekunden... das war eine deutliche Pause.`,
                short: `Du hast kurz gezögert, oder? Ich habe es gesehen.`
            },
            pt: {
                long: `Você hesitou por ${sec} segundos... pensou tanto assim?`,
                medium: `${sec} segundos... foi uma boa pausa.`,
                short: `Você hesitou um instante, não foi? Eu vi.`
            },
            zh: {
                long: `你发了${sec}秒的呆呢。在想什么？`,
                medium: `${sec}秒。发呆挺久的嘛。`,
                short: `刚才愣了一下吧？我都看见了。`
            }
        ,
            'zh-tw': {
                long: `你發了${sec}秒的呆呢。在想什麼？`,
                medium: `${sec}秒。發呆挺久的嘛。`,
                short: `剛才愣了一下吧？我都看見了。`
            }
        });

        if (sec >= 10) {
            message = messages.long;
        } else if (sec >= 5) {
            message = messages.medium;
        } else if (sec >= 3) {
            message = messages.short;
        }

        return {
            choiceIndex: this.hoverTracker.choiceIndex,
            durationSec: sec,
            message
        };
    }

    /**
     * 호버 추적 데이터 초기화
     */
    resetHoverTracker() {
        this.hoverTracker = { startTime: 0, choiceIndex: -1, duration: 0 };
    }

    // =========================================================================
    // 모바일: 터치 패턴 분석
    // =========================================================================

    /**
     * 빈 영역 터치를 감지하여 NPC 반응 트리거
     * @private
     */
    _initTouchTracking() {
        const onTouch = (e) => {
            const target = e.target;

            // 인터랙티브 요소가 아닌 빈 영역 터치
            const isInteractive = target.closest(
                'button, .choice-btn, a, input, textarea, #dialogue-box, .modal-btn'
            );

            if (!isInteractive) {
                this.emptyTouchCount++;
            }
        };

        document.addEventListener('touchstart', onTouch, { passive: true });
        this._cleanupFns.push(() => {
            document.removeEventListener('touchstart', onTouch);
        });
    }

    /**
     * 빈 영역 터치 횟수 반환 — NPC 반응 대사 트리거용
     * @returns {number}
     */
    getEmptyTouchCount() {
        return this.emptyTouchCount;
    }

    /**
     * 빈 영역 터치 횟수 초기화
     */
    resetTouchCount() {
        this.emptyTouchCount = 0;
    }

    // =========================================================================
    // 도지 버튼 시스템 (Day 5 열린 감옥)
    // =========================================================================

    /**
     * 커서/탭에서 도망치는 버튼 설정
     * PC: 마우스가 접근하면 CSS transform으로 이동
     * 모바일: 탭하면 랜덤 위치로 이동
     *
     * @param {HTMLElement} buttonEl - 도지할 버튼 요소
     * @param {number} maxAttempts - 최대 도지 횟수 (초과 시 onFail 호출)
     * @param {Function} onFail - 최대 시도 초과 시 콜백 (버튼 비활성화)
     */
    setupDodgeButton(buttonEl, maxAttempts = 5, onFail = null) {
        if (!buttonEl) return;

        let attempts = 0;
        const parent = buttonEl.parentElement;
        if (!parent) return;

        const parentRect = () => parent.getBoundingClientRect();

        /**
         * 버튼을 랜덤 위치로 이동
         * @private
         */
        const dodgeMove = () => {
            attempts++;

            if (attempts >= maxAttempts) {
                // 최대 시도 초과 — 버튼 제거 또는 비활성화
                buttonEl.style.transition = 'opacity 0.3s ease';
                buttonEl.style.opacity = '0';
                setTimeout(() => {
                    buttonEl.style.display = 'none';
                    if (onFail) onFail();
                }, 300);
                return;
            }

            const pr = parentRect();
            const btnW = buttonEl.offsetWidth;
            const btnH = buttonEl.offsetHeight;

            // 부모 영역 내 랜덤 위치 계산
            const maxX = Math.max(0, pr.width - btnW - 20);
            const maxY = Math.max(0, pr.height - btnH - 20);
            const newX = Math.floor(Math.random() * maxX) + 10;
            const newY = Math.floor(Math.random() * maxY) + 10;

            buttonEl.style.position = 'absolute';
            buttonEl.style.transition = 'transform 0.15s ease-out';
            buttonEl.style.transform = `translate(${newX}px, ${newY}px)`;

            // 모바일 진동
            this.vibrate('stat_crack');
        };

        if (this.isMobile) {
            // 모바일: 탭하면 도망
            const onTouchStart = (e) => {
                e.preventDefault();
                dodgeMove();
            };
            buttonEl.addEventListener('touchstart', onTouchStart);
            this._cleanupFns.push(() => {
                buttonEl.removeEventListener('touchstart', onTouchStart);
            });
        } else {
            // PC: 마우스 접근 시 도망
            const onMouseEnter = () => {
                dodgeMove();
            };
            buttonEl.addEventListener('mouseenter', onMouseEnter);
            this._cleanupFns.push(() => {
                buttonEl.removeEventListener('mouseenter', onMouseEnter);
            });
        }
    }

    // =========================================================================
    // 롱프레스 시스템 (모바일 Day 5 탈출)
    // =========================================================================

    /**
     * 버튼 장시간 누르기 설정 — 탈출 장면에서 사용
     * 지정 시간 이상 누르면 성공, 중간에 떼면 실패
     *
     * @param {HTMLElement} buttonEl - 롱프레스 대상 버튼
     * @param {number} duration - 필요한 누름 시간 (ms)
     * @param {Function} onSuccess - 성공 시 콜백
     * @param {Function} onFail - 실패 시 콜백
     */
    setupLongPress(buttonEl, duration = 3000, onSuccess = null, onFail = null) {
        if (!buttonEl) return;

        let pressStartTime = 0;
        let progressEl = null;
        let animFrame = null;

        // 프로그레스 바 생성
        progressEl = document.createElement('div');
        progressEl.style.cssText = `
            position: absolute;
            bottom: 0;
            left: 0;
            height: 3px;
            background: linear-gradient(90deg, #ff4444, #ff8888);
            width: 0%;
            transition: none;
            border-radius: 0 0 4px 4px;
        `;
        buttonEl.style.position = 'relative';
        buttonEl.style.overflow = 'hidden';
        buttonEl.appendChild(progressEl);

        /**
         * 프로그레스 업데이트
         * @private
         */
        const updateProgress = () => {
            if (pressStartTime === 0) return;

            const elapsed = Date.now() - pressStartTime;
            const progress = Math.min(100, (elapsed / duration) * 100);
            progressEl.style.width = `${progress}%`;

            if (elapsed >= duration) {
                // 성공
                pressStartTime = 0;
                this.vibrate('escape_relief');
                progressEl.style.background = 'linear-gradient(90deg, #44ff44, #88ff88)';
                if (onSuccess) onSuccess();
                return;
            }

            // 심장 박동 진동 (1초 간격)
            if (elapsed > 0 && elapsed % 1000 < 50) {
                this.vibrate('heartbeat');
            }

            animFrame = requestAnimationFrame(updateProgress);
        };

        const onStart = (e) => {
            e.preventDefault();
            pressStartTime = Date.now();
            progressEl.style.width = '0%';
            progressEl.style.background = 'linear-gradient(90deg, #ff4444, #ff8888)';
            animFrame = requestAnimationFrame(updateProgress);
        };

        const onEnd = () => {
            if (pressStartTime === 0) return;

            const elapsed = Date.now() - pressStartTime;
            pressStartTime = 0;

            if (animFrame) {
                cancelAnimationFrame(animFrame);
                animFrame = null;
            }

            // 프로그레스 리셋
            progressEl.style.width = '0%';

            if (elapsed < duration) {
                // 실패 — 중간에 손 뗌
                this.vibrate('impact');
                if (onFail) onFail();
            }
        };

        // 터치 + 마우스 양쪽 지원
        buttonEl.addEventListener('touchstart', onStart, { passive: false });
        buttonEl.addEventListener('touchend', onEnd);
        buttonEl.addEventListener('touchcancel', onEnd);
        buttonEl.addEventListener('mousedown', onStart);
        buttonEl.addEventListener('mouseup', onEnd);
        buttonEl.addEventListener('mouseleave', onEnd);

        this._cleanupFns.push(() => {
            buttonEl.removeEventListener('touchstart', onStart);
            buttonEl.removeEventListener('touchend', onEnd);
            buttonEl.removeEventListener('touchcancel', onEnd);
            buttonEl.removeEventListener('mousedown', onStart);
            buttonEl.removeEventListener('mouseup', onEnd);
            buttonEl.removeEventListener('mouseleave', onEnd);
            if (animFrame) cancelAnimationFrame(animFrame);
            if (progressEl && progressEl.parentNode) {
                progressEl.parentNode.removeChild(progressEl);
            }
        });
    }

    // =========================================================================
    // 배터리 인식 대사
    // =========================================================================

    /**
     * 실제 배터리 잔량을 참조하는 대사 반환
     * Battery API 미지원 시 null 반환
     *
     * @returns {string|null}
     */
    getBatteryDialogue() {
        if (this.batteryLevel === null) return null;

        const level = this.batteryLevel;
        const lines = this._pickLocalized({
            ko: {
                critical: `\ubc30\ud130\ub9ac ${level}%. \uace7 \uaebc\uc9c0\uaca0\ub124. \uadf8\ub7fc \ub098\ub3c4 \uc0ac\ub77c\uc9c0\ub294 \uac70\uc57c?`,
                low: `\ubc30\ud130\ub9ac ${level}%\ubc16\uc5d0 \uc548 \ub0a8\uc558\uc5b4. \uc11c\ub458\ub7ec\uc57c \ud558\uc9c0 \uc54a\uc744\uae4c?`,
                uneasy: `\ubc30\ud130\ub9ac ${level}%. \uc5bc\ub9c8 \uc548 \ub0a8\uc558\uc5b4.`,
                mid: `\ubc30\ud130\ub9ac ${level}%. \uc544\uc9c1 \uc2dc\uac04\uc740 \uc788\uc5b4. \uc544\ub9c8\ub3c4.`,
                full: `\ubc30\ud130\ub9ac ${level}%. \ucda9\uc804\ud574 \ub193\uace0 \uc654\uad6c\ub098. \uc624\ub798 \uc788\uc744 \uc0dd\uac01\uc774\uc57c?`,
                high: `\ubc30\ud130\ub9ac ${level}%. \uc5ec\uc720 \uc788\ub124. \ucc9c\ucc9c\ud788 \ud574\ub3c4 \ub3fc.`,
                default: `\ubc30\ud130\ub9ac ${level}%. \ub124 \ud734\ub300\ud3f0 \uc0c1\ud0dc\ub3c4 \ub2e4 \ubcf4\uace0 \uc788\uc5b4.`
            },
            en: {
                critical: `Battery ${level}%... it will shut off soon. Will I disappear too?`,
                low: `Only ${level}% battery left. Shouldn't you hurry?`,
                uneasy: `Battery ${level}%... doesn't that make you a little nervous?`,
                mid: `Battery ${level}%. There is still time... probably.`,
                full: `Battery ${level}%... you came prepared. Planning to stay a while?`,
                high: `Battery ${level}%. Plenty left. Take your time.`,
                default: `Battery ${level}%... I know your phone's condition.`
            },
            ja: {
                critical: `バッテリー ${level}%...もうすぐ切れそう。私も消えるの？`,
                low: `バッテリーは ${level}% しか残ってない。急いだ方がいいんじゃない？`,
                uneasy: `バッテリー ${level}%...少し不安にならない？`,
                mid: `バッテリー ${level}%。まだ時間はある...たぶん。`,
                full: `バッテリー ${level}%...準備してきたんだね。長くいるつもり？`,
                high: `バッテリー ${level}%。余裕があるね。ゆっくりでいいよ。`,
                default: `バッテリー ${level}%...あなたのスマホの状態、知ってるよ。`
            },
            es: {
                critical: `Batería ${level}%... se apagará pronto. ¿Yo también desapareceré?`,
                low: `Solo queda ${level}% de batería. ¿No deberías darte prisa?`,
                uneasy: `Batería ${level}%... ¿no te pone un poco nervioso?`,
                mid: `Batería ${level}%. Todavía hay tiempo... probablemente.`,
                full: `Batería ${level}%... viniste preparado. ¿Planeas quedarte un rato?`,
                high: `Batería ${level}%. Queda bastante. Tómate tu tiempo.`,
                default: `Batería ${level}%... conozco el estado de tu teléfono.`
            },
            fr: {
                critical: `Batterie ${level}%... elle va bientôt s’éteindre. Est-ce que je vais disparaître aussi ?`,
                low: `Il ne reste que ${level}% de batterie. Tu ne devrais pas te dépêcher ?`,
                uneasy: `Batterie ${level}%... ça ne te rend pas un peu nerveux ?`,
                mid: `Batterie ${level}%. Il reste encore du temps... probablement.`,
                full: `Batterie ${level}%... tu es venu préparé. Tu comptes rester longtemps ?`,
                high: `Batterie ${level}%. Il en reste beaucoup. Prends ton temps.`,
                default: `Batterie ${level}%... je connais l’état de ton téléphone.`
            },
            de: {
                critical: `Akku ${level}%... bald schaltet es sich aus. Verschwinde ich dann auch?`,
                low: `Nur noch ${level}% Akku. Solltest du dich nicht beeilen?`,
                uneasy: `Akku ${level}%... macht dich das nicht etwas nervös?`,
                mid: `Akku ${level}%. Es bleibt noch Zeit... wahrscheinlich.`,
                full: `Akku ${level}%... du bist vorbereitet. Willst du länger bleiben?`,
                high: `Akku ${level}%. Genug übrig. Lass dir Zeit.`,
                default: `Akku ${level}%... ich kenne den Zustand deines Handys.`
            },
            pt: {
                critical: `Bateria ${level}%... vai desligar logo. Eu também vou desaparecer?`,
                low: `Só resta ${level}% de bateria. Você não deveria se apressar?`,
                uneasy: `Bateria ${level}%... isso não deixa você um pouco nervoso?`,
                mid: `Bateria ${level}%. Ainda há tempo... provavelmente.`,
                full: `Bateria ${level}%... você veio preparado. Pretende ficar um tempo?`,
                high: `Bateria ${level}%. Tem bastante. Pode ir com calma.`,
                default: `Bateria ${level}%... eu sei o estado do seu telefone.`
            },
            zh: {
                critical: `电量${level}%。马上就要关机了。那我也会消失吗？`,
                low: `电量只剩${level}%了。不用赶紧吗？`,
                uneasy: `电量${level}%。没剩多少了。`,
                mid: `电量${level}%。还有时间。大概吧。`,
                full: `电量${level}%。你是充好电才来的啊。打算待很久吗？`,
                high: `电量${level}%。还很充裕。慢慢来也没关系。`,
                default: `电量${level}%。你手机是什么状态，我都知道。`
            }
        ,
            'zh-tw': {
                critical: `電量${level}%。馬上就要關機了。那我也會消失嗎？`,
                low: `電量只剩${level}%了。不用趕緊嗎？`,
                uneasy: `電量${level}%。沒剩多少了。`,
                mid: `電量${level}%。還有時間。大概吧。`,
                full: `電量${level}%。你是充好電才來的啊。打算待很久嗎？`,
                high: `電量${level}%。還很充裕。慢慢來也沒關係。`,
                default: `電量${level}%。你手機是什麼狀態，我都知道。`
            }
        });

        if (level <= 5) {
            return lines.critical;
        }
        if (level <= 15) {
            return lines.low;
        }
        if (level <= 30) {
            return lines.uneasy;
        }
        if (level <= 50) {
            return lines.mid;
        }
        if (level >= 95) {
            return lines.full;
        }
        if (level >= 80) {
            return lines.high;
        }

        return lines.default;
    }

    // =========================================================================
    // 시간 인식 대사
    // =========================================================================

    /**
     * 현재 실제 시각을 참조하는 대사 반환 (i18n 6개 언어 지원)
     * 시간대별 템플릿은 I18nManager.UI.timeDialogue에 있고,
     * {time} 플레이스홀더에 "3시 24분" / "3:24" 같은 지역화된 표기가 치환된다.
     *
     * @returns {string}
     */
    getTimeDialogue() { var __oc2, __oc3, __oc4, __oc5, __oc6;
        const now = new Date();
        const hour = now.getHours();
        const minute = now.getMinutes();
        const lang = (((__oc3 = (__oc2 = this.engine) === null || __oc2 === void 0 ? void 0 : __oc2.i18n) === null || __oc3 === void 0 ? void 0 : __oc3.currentLang)) || 'ko';
        const pad2 = (n) => String(n).padStart(2, '0');
        const timeStr = (lang === 'ko')
            ? `${hour}시 ${minute}분`
            : (lang === 'ja')
                ? `${hour}時${minute}分`
                : (lang === 'zh')
                    ? `${hour}点${pad2(minute)}分`
                    : (lang === 'zh-tw')
                        ? `${hour}點${pad2(minute)}分`
                        : `${hour}:${pad2(minute)}`;

        const bucket =
            (hour >= 0 && hour < 4) ? 'lateNight' :
            (hour >= 4 && hour < 6) ? 'dawn' :
            (hour >= 6 && hour < 9) ? 'morning' :
            (hour >= 9 && hour < 12) ? 'lateMorning' :
            (hour >= 12 && hour < 14) ? 'noon' :
            (hour >= 14 && hour < 17) ? 'afternoon' :
            (hour >= 17 && hour < 19) ? 'sunset' :
            (hour >= 19 && hour < 22) ? 'evening' :
            'night';

        const templates = (((__oc6 = (__oc5 = (__oc4 = this.engine) === null || __oc4 === void 0 ? void 0 : __oc4.i18n) === null || __oc5 === void 0 ? void 0 : __oc5.getUI) === null || __oc6 === void 0 ? void 0 : __oc6.call(__oc5, 'timeDialogue'))) || {};
        const template = templates[bucket] || templates.night || `${timeStr}...`;
        return template.replace('{time}', timeStr);
    }

    /**
     * 유저 입력에서 시간 관련 키워드 감지 (6언어 지원)
     * FreeTalkSystem이 API 호출 전 먼저 이 메서드로 단축 응답 가능.
     * @param {string} text - 유저 입력
     * @returns {boolean}
     */
    isTimeQuery(text) {
        if (!text) return false;
        // 8개 언어 시각 질문 감지용 정규식: 한·일·중 문자열 직접 매칭 및 영·유럽어 시각 키워드 매칭
        const rx = /시간|몇\s*시|지금\s*몇|何時|いま何|几点|时间|時間|\btime\b|\bclock\b|\bhour\b|\bhora\b|\bhoras\b|\bque horas\b|\bheure\b|\bquelle heure\b|\buhrzeit\b|\bwie spät\b|\buhr\b/i;
        return rx.test(text);
    }

    // =========================================================================
    // 가짜 OS 알림 (모바일 전용)
    // =========================================================================

    /**
     * iOS/Android 스타일의 가짜 긴급 알림 표시
     * 게임 내 연출용으로, 실제 시스템 알림이 아님
     *
     * @param {string} message - 알림 본문
     * @param {number} [duration=4000] - 표시 시간 (ms)
     */
    showFakeEmergencyAlert(message, duration = 4000) {
        const alert = document.createElement('div');
        alert.style.cssText = `
            position: fixed;
            top: 0;
            left: 50%;
            transform: translateX(-50%) translateY(-100%);
            width: 92%;
            max-width: 400px;
            background: rgba(30, 30, 30, 0.97);
            color: #fff;
            border-radius: 0 0 14px 14px;
            padding: 16px 20px;
            z-index: 200;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
            box-shadow: 0 4px 20px rgba(0,0,0,0.5);
            transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
        `;

        const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);
        const labels = this._pickLocalized({
            ko: { ios: "\uae34\uae09 \uc54c\ub9bc", android: "\uae34\uae09\uc7ac\ub09c\ubb38\uc790", now: "\uc9c0\uae08" },
            en: { ios: "Emergency Alert", android: "Emergency Alert", now: "now" },
            ja: { ios: "\u7dca\u6025\u901a\u77e5", android: "\u7dca\u6025\u901f\u5831", now: "\u4eca" },
            es: { ios: "Alerta de emergencia", android: "Alerta de emergencia", now: "ahora" },
            fr: { ios: "Alerte d'urgence", android: "Alerte d'urgence", now: "maintenant" },
            de: { ios: "Notfallwarnung", android: "Notfallwarnung", now: "jetzt" },
            pt: { ios: "Alerta de emergência", android: "Alerta de emergência", now: "agora" },
            zh: { ios: "紧急通知", android: "紧急警报", now: "现在" }
        ,
            'zh-tw': { ios: "緊急通知", android: "緊急警報", now: "現在" }
        });

        alert.innerHTML = `
            <div style="display:flex; align-items:center; gap:10px; margin-bottom:8px;">
                <div style="
                    width:28px; height:28px; border-radius:6px;
                    background: ${isIOS ? '#ff3b30' : '#f44336'};
                    display:flex; align-items:center; justify-content:center;
                    font-size:16px; font-weight:bold; color:#fff;
                ">!</div>
                <div class="alert-label-text" style="font-weight:600; font-size:0.9rem;"></div>
                <div class="alert-now-text" style="margin-left:auto; font-size:0.75rem; color:#888;"></div>
            </div>
            <div class="alert-message-text" style="font-size:0.85rem; line-height:1.4; color:#ddd;"></div>
        `;
        alert.querySelector('.alert-label-text').textContent = isIOS ? labels.ios : labels.android;
        alert.querySelector('.alert-now-text').textContent = labels.now;
        alert.querySelector('.alert-message-text').textContent = String(message ?? '');

        document.body.appendChild(alert);

        // 슬라이드 인
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                alert.style.transform = 'translateX(-50%) translateY(0)';
            });
        });

        // 진동
        this.vibrate('message_buzz');

        // 자동 닫기
        setTimeout(() => {
            alert.style.transform = 'translateX(-50%) translateY(-100%)';
            setTimeout(() => alert.remove(), 400);
        }, duration);
    }

    /**
     * Day 3 밤 앱 강제 종료 후 자동 재실행 (SCENARIO.md 5425)
     * 화면 검은색 페이드아웃 → 1초 대기 → 페이드인 복귀
     * "도망칠 수 없다" 메타 연출
     */
    async simulateAppKill(duration = 1000) {
        const overlay = document.createElement('div');
        overlay.style.cssText = `
            position: fixed;
            top: 0; left: 0;
            width: 100%; height: 100%;
            background: #000;
            z-index: 9999;
            opacity: 0;
            transition: opacity 250ms ease-in;
            pointer-events: auto;
        `;
        document.body.appendChild(overlay);

        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        overlay.style.opacity = '1';

        await new Promise(r => setTimeout(r, 250));

        // "앱이 종료됨" 짧은 표시
        const killText = document.createElement('div');
        killText.style.cssText = `
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            color: rgba(255, 255, 255, 0.35);
            font-family: monospace;
            font-size: 0.82rem;
            letter-spacing: 2px;
        `;
        killText.textContent = this._pickLocalized({
            ko: "[\ud574\ub3cb\uc774 \uc548\uc804 \uc571 \uc7ac\uc2dc\uc791 \uc911\u2026]",
            en: "[Restarting Haedoji Safety App...]",
            ja: "[\u30d8\u30c9\u30b8\u5b89\u5168\u30a2\u30d7\u30ea\u3092\u518d\u8d77\u52d5\u4e2d\u2026\u2026]",
            es: "[Reiniciando App de Seguridad Haedoji...]",
            fr: "[Redémarrage de l'app Sécurité Haedoji...]",
            de: "[Haedoji Sicherheits-App wird neu gestartet...]",
            pt: "[Reiniciando App de Segurança Haedoji...]",
            zh: "[学生安全App 重新启动中……]"
        ,
            'zh-tw': "[學生安全App 重新啟動中……]"
        });
        overlay.appendChild(killText);

        await new Promise(r => setTimeout(r, duration));

        // 재실행 — 페이드 아웃
        overlay.style.transition = 'opacity 400ms ease-out';
        overlay.style.opacity = '0';

        await new Promise(r => setTimeout(r, 400));
        overlay.remove();
    }

    /**
     * Day 2 밤 핸드폰 알림 글리치 (SCENARIO.md 5424)
     * 0.3초간 내부 시스템 문구가 알림처럼 노출되었다 사라짐
     */
    flashPhoneNotification(text = null, duration = 300) {
        const displayText = text || this._pickLocalized({
            ko: "[\ud574\ub3cb\uc774 \uc548\uc804 \uc571] \ubaa8\ub2c8\ud130\ub9c1 \uc2dc\uc791 \uc911\u2026",
            en: "[Haedoji Safety App] Monitoring active...",
            ja: "[\u30d8\u30c9\u30b8\u5b89\u5168\u30a2\u30d7\u30ea] \u30e2\u30cb\u30bf\u30ea\u30f3\u30b0\u6709\u52b9\u5316\u4e2d\u2026\u2026",
            es: "[App de Seguridad Haedoji] Monitoreo activo...",
            fr: "[App Sécurité Haedoji] Surveillance active...",
            de: "[Haedoji Sicherheits-App] Überwachung aktiv...",
            pt: "[App de Segurança Haedoji] Monitoramento ativo...",
            zh: "[学生安全App] 监测已启动……"
        ,
            'zh-tw': "[學生安全App] 監測已啟動……"
        });
        const el = document.createElement('div');
        el.className = 'phone-flash-notification';
        el.style.cssText = `
            position: fixed;
            top: 16px;
            left: 50%;
            transform: translateX(-50%) translateY(-120%);
            width: 88%;
            max-width: 380px;
            background: linear-gradient(135deg, rgba(40, 44, 52, 0.96), rgba(20, 22, 28, 0.96));
            color: #d8dcea;
            border: 1px solid rgba(180, 80, 80, 0.5);
            border-radius: 12px;
            padding: 10px 14px;
            z-index: 220;
            font-family: -apple-system, "Segoe UI", sans-serif;
            font-size: 0.78rem;
            box-shadow: 0 2px 18px rgba(80, 0, 0, 0.35);
            transition: transform 140ms cubic-bezier(0.2, 0.9, 0.3, 1.1);
            filter: hue-rotate(350deg);
        `;
        el.innerHTML = `
            <div style="display:flex; align-items:center; gap:8px;">
                <div style="width:16px;height:16px;border-radius:4px;background:#902020;"></div>
                <span class="banner-display-text" style="font-weight:600;"></span>
            </div>
        `;
        el.querySelector('.banner-display-text').textContent = String(displayText ?? '');
        document.body.appendChild(el);

        requestAnimationFrame(() => {
            el.style.transform = 'translateX(-50%) translateY(0)';
        });

        setTimeout(() => {
            el.style.transform = 'translateX(-50%) translateY(-120%)';
            setTimeout(() => el.remove(), 180);
        }, duration);
    }

    /**
     * 화면 균열 효과 표시 + 진동
     * 화면 위에 균열 이미지/CSS를 오버레이
     *
     * @param {number} [duration=3000] - 균열 표시 시간 (ms)
     */
    showFakeCrackEffect(duration = 3000) {
        const crack = document.createElement('div');
        crack.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            z-index: 150;
            pointer-events: none;
            animation: crack-appear 0.1s ease-out forwards;
        `;

        // SVG 기반 균열 패턴
        crack.innerHTML = `
            <svg viewBox="0 0 400 800" style="width:100%;height:100%;opacity:0.7;">
                <defs>
                    <filter id="crack-glow">
                        <feGaussianBlur stdDeviation="1" result="blur"/>
                        <feComposite in="SourceGraphic" in2="blur" operator="over"/>
                    </filter>
                </defs>
                <g filter="url(#crack-glow)" stroke="#fff" stroke-width="1.5" fill="none" opacity="0.8">
                    <path d="M200,0 L195,80 L210,160 L180,250 L205,320 L190,400
                             L210,480 L185,560 L200,650 L195,750 L200,800"/>
                    <path d="M195,80 L150,120 L130,110"/>
                    <path d="M210,160 L260,200 L280,195"/>
                    <path d="M180,250 L120,280 L100,270"/>
                    <path d="M205,320 L250,360 L270,350"/>
                    <path d="M190,400 L140,430 L110,420"/>
                    <path d="M210,480 L260,510 L290,505"/>
                    <path d="M185,560 L130,590 L105,580"/>
                </g>
                <g stroke="rgba(255,255,255,0.15)" stroke-width="8" fill="none">
                    <path d="M200,0 L195,80 L210,160 L180,250 L205,320 L190,400
                             L210,480 L185,560 L200,650 L195,750 L200,800"/>
                </g>
            </svg>
        `;

        // 균열 출현 애니메이션 주입
        const style = document.createElement('style');
        style.textContent = `
            @keyframes crack-appear {
                0% { opacity: 0; }
                50% { opacity: 1; }
                100% { opacity: 0.9; }
            }
        `;
        document.head.appendChild(style);
        document.body.appendChild(crack);

        // 충격 진동
        this.vibrate('impact');

        // 지정 시간 후 제거
        setTimeout(() => {
            crack.style.transition = 'opacity 0.5s ease';
            crack.style.opacity = '0';
            setTimeout(() => {
                crack.remove();
                style.remove();
            }, 500);
        }, duration);
    }

    // =========================================================================
    // 커서 감속 (PC Day 5)
    // =========================================================================

    /**
     * 커서를 느려지게 만드는 효과 활성화
     * CSS cursor:wait + 마우스 이동에 지연 효과 적용
     */
    enableCursorSlowdown() {
        if (this.isMobile || this._cursorSlowdownActive) return;
        this._cursorSlowdownActive = true;

        // CSS cursor 변경
        document.body.style.cursor = 'wait';

        // 마우스 이동 지연 효과 — 반투명 추적 커서 오버레이
        this._slowdownOverlay = document.createElement('div');
        this._slowdownOverlay.style.cssText = `
            position: fixed;
            width: 20px;
            height: 20px;
            border-radius: 50%;
            background: rgba(139, 0, 0, 0.3);
            border: 1px solid rgba(139, 0, 0, 0.5);
            pointer-events: none;
            z-index: 9999;
            transition: left 0.3s ease-out, top 0.3s ease-out;
            transform: translate(-50%, -50%);
        `;
        document.body.appendChild(this._slowdownOverlay);

        this._cursorSlowdownHandler = (e) => {
            if (this._slowdownOverlay) {
                // transition으로 지연된 위치 추적 → "무겁다" 느낌
                this._slowdownOverlay.style.left = `${e.clientX}px`;
                this._slowdownOverlay.style.top = `${e.clientY}px`;
            }
        };

        document.addEventListener('mousemove', this._cursorSlowdownHandler);
        this._cleanupFns.push(() => {
            this.disableCursorSlowdown();
        });
    }

    /**
     * 커서 감속 효과 비활성화
     */
    disableCursorSlowdown() {
        if (!this._cursorSlowdownActive) return;
        this._cursorSlowdownActive = false;

        document.body.style.cursor = '';

        if (this._cursorSlowdownHandler) {
            document.removeEventListener('mousemove', this._cursorSlowdownHandler);
            this._cursorSlowdownHandler = null;
        }

        if (this._slowdownOverlay) {
            this._slowdownOverlay.remove();
            this._slowdownOverlay = null;
        }
    }

    // =========================================================================
    // 가로 모드 전용 기믹 (모바일)
    // =========================================================================

    /**
     * 가로 모드(landscape) 전환 감지 및 캐릭터 반응 오버레이 표시
     * Day 1~3: 일반적인 "가로로 회전해주세요" 안내
     * Day 4: 은수 클로즈업 + 적색 경고 텍스트
     * Day 5: 세아 클로즈업 + 집착 대사 + 진동
     *
     * @param {number} day - 현재 게임 일차 (1~5)
     */
    setupOrientationHijack(day) {
        if (!this.isMobile) return;
        this._orientationHijackDay = day;

        const prompt = document.getElementById('rotate-prompt');
        if (!prompt) return;

        const isPortrait = () => { var __oc7, __oc8; return (
(
            (((__oc8 = (__oc7 = screen.orientation) === null || __oc7 === void 0 ? void 0 : __oc7.type) === null || __oc8 === void 0 ? void 0 : __oc8.includes('portrait'))) ||
            window.innerHeight > window.innerWidth
        )
); };

        const getNormalText = () => this._pickLocalized({
            ko: "\ud654\uba74\uc744 \uac00\ub85c\ub85c \ub3cc\ub824 \uc8fc\uc138\uc694",
            en: "Please rotate your device",
            ja: "\u753b\u9762\u3092\u6a2a\u5411\u304d\u306b\u3057\u3066\u304f\u3060\u3055\u3044",
            es: "Gira tu dispositivo",
            fr: "Tournez votre appareil",
            de: "Bitte drehe dein Gerät",
            pt: "Gire seu dispositivo",
            zh: "请将屏幕横过来"
        ,
            'zh-tw': "請將螢幕橫過來"
        });

        const renderPrompt = () => { var __oc9;
            const portrait = isPortrait();
            const gameActive = !!(((__oc9 = document.getElementById('game-screen')) === null || __oc9 === void 0 ? void 0 : __oc9.classList.contains('active')));
            const shouldShow = portrait && !document.querySelector('#cross-world');
            const normalText = getNormalText();
            const eunsuText = this._pickLocalized({
                ko: "\uc5b4\ub51c \ubcf4\ub294 \uac70\uc57c?<br>\ub2e4\uc2dc \ub611\ubc14\ub85c \ub4e4\uc5b4.",
                en: "Where are you looking?<br>Hold it properly again.",
                ja: "\u3069\u3053\u3092\u898b\u3066\u3044\u308b\u306e\uff1f<br>\u3082\u3046\u4e00\u5ea6\u307e\u3063\u3059\u3050\u6301\u3063\u3066\u3002",
                es: "¿Adónde miras?<br>Sujétalo bien otra vez.",
                fr: "Où regardes-tu ?<br>Tiens-le droit.",
                de: "Wohin schaust du?<br>Halte es wieder gerade.",
                pt: "Para onde você está olhando?<br>Segure direito de novo.",
                zh: "你在看哪儿？<br>重新拿稳。"
            ,
                'zh-tw': "你在看哪裡？<br>重新拿穩。"
            });
            const seaText = this._pickLocalized({
                ko: "\ub3c4\ub9dd\uce58\ub824\uace0?<br>\ub098 \ub450\uace0?",
                en: "Trying to run?<br>Leaving me behind?",
                ja: "\u9003\u3052\u308b\u3064\u3082\u308a?<br>\u79c1\u3092\u7f6e\u3044\u3066?",
                es: "¿Intentas huir?<br>¿Dejándome atrás?",
                fr: "Tu essaies de fuir ?<br>En me laissant ?",
                de: "Willst du weglaufen?<br>Ohne mich?",
                pt: "Tentando fugir?<br>Me deixando para trás?",
                zh: "想逃？<br>丢下我吗？"
            ,
                'zh-tw': "想逃？<br>丟下我嗎？"
            });

            prompt.className = 'rotate-prompt';
            prompt.style.display = shouldShow ? 'flex' : 'none';
            if (!shouldShow) {
                this._orientationPromptVisible = false;
                return;
            }

            if (!gameActive || this._orientationHijackDay <= 3) {
                prompt.classList.add('orientation-hijack', 'normal');
                prompt.innerHTML = `
                    <div class="orient-icon"></div>
                    <div class="orient-text"></div>
                `;
                prompt.querySelector('.orient-text').textContent = String(normalText ?? '');
            } else if (this._orientationHijackDay === 4) {
                prompt.classList.add('orientation-hijack', 'hijack-eunsu');
                prompt.innerHTML = `
                    <div class="hijack-face">👁️</div>
                    <div class="hijack-text"></div>
                `;
                prompt.querySelector('.hijack-text').textContent = String(eunsuText ?? '');
            } else {
                prompt.classList.add('orientation-hijack', 'hijack-sea');
                prompt.innerHTML = `
                    <div class="hijack-face">🖤</div>
                    <div class="hijack-text"></div>
                `;
                prompt.querySelector('.hijack-text').textContent = String(seaText ?? '');
                if (!this._orientationPromptVisible) {
                    this.vibrate([500]);
                }
            }

            this._orientationPromptVisible = true;
        };

        if (!this._orientationHijackBound) {
            this._orientationHijackBound = true;
            this._orientationHijackHandler = renderPrompt;
            window.addEventListener('orientationchange', this._orientationHijackHandler);
            window.addEventListener('resize', this._orientationHijackHandler);

            this._cleanupFns.push(() => {
                window.removeEventListener('orientationchange', this._orientationHijackHandler);
                window.removeEventListener('resize', this._orientationHijackHandler);
                prompt.style.display = '';
                prompt.className = 'rotate-prompt';
                prompt.innerHTML = `
                    <div class="rotate-icon">📱</div>
                    <div class="rotate-text"></div>
                `;
                prompt.querySelector('.rotate-text').textContent = String(getNormalText() ?? '');
                this._orientationHijackBound = false;
                this._orientationHijackHandler = null;
                this._orientationPromptVisible = false;
            });
        }

        renderPrompt();
    }

    /**
     * 두 엄지 동시 터치로 문 열기 기믹
     * 화면 양쪽 끝을 양 엄지로 동시에 누르고 유지하면 프로그레스 바가 차오름
     * 진동 패턴이 점점 강해지며, 중간에 떼면 리셋
     *
     * @param {HTMLElement} containerEl - 터치 영역을 포함하는 컨테이너 요소
     * @param {number} [duration=5000] - 성공까지 필요한 유지 시간 (ms)
     * @param {Function} [onSuccess] - 성공 시 콜백
     * @param {Function} [onFail] - 실패(중간에 손 뗌) 시 콜백
     */
    setupMultiTouchDoor(containerEl, duration = 5000, onSuccess = null, onFail = null) {
        if (!containerEl) return;

        /** @type {number} 화면 너비의 60% — 양 엄지 최소 간격 */
        const minDistance = window.innerWidth * 0.6;

        /** @type {Map<number, Touch>} 활성 터치를 identifier로 추적 */
        const activeTouches = new Map();

        /** @type {number} 양 엄지 동시 터치 시작 시각 */
        let holdStartTime = 0;

        /** @type {number|null} 프로그레스 애니메이션 프레임 ID */
        let animFrame = null;

        /** @type {number|null} 진동 반복 인터벌 ID */
        let vibrationInterval = null;

        // 프로그레스 바 UI 생성
        const progressContainer = document.createElement('div');
        progressContainer.style.cssText = `
            position: absolute;
            bottom: 20px;
            left: 50%;
            transform: translateX(-50%);
            width: 80%;
            max-width: 400px;
            height: 8px;
            background: rgba(255, 255, 255, 0.1);
            border-radius: 4px;
            overflow: hidden;
            opacity: 0;
            transition: opacity 0.3s ease;
        `;

        const progressBar = document.createElement('div');
        progressBar.style.cssText = `
            width: 0%;
            height: 100%;
            background: linear-gradient(90deg, #ff4444, #ff8888, #ffaaaa);
            border-radius: 4px;
            transition: none;
        `;
        progressContainer.appendChild(progressBar);

        containerEl.style.position = containerEl.style.position || 'relative';
        containerEl.appendChild(progressContainer);

        /**
         * 프로그레스 및 진동 업데이트
         * @private
         */
        const updateProgress = () => {
            if (holdStartTime === 0) return;

            const elapsed = Date.now() - holdStartTime;
            const progress = Math.min(100, (elapsed / duration) * 100);
            progressBar.style.width = `${progress}%`;

            if (elapsed >= duration) {
                // 성공
                holdStartTime = 0;
                stopVibrationLoop();
                this.vibrate('escape_relief');
                progressBar.style.background = 'linear-gradient(90deg, #44ff44, #88ff88)';
                if (onSuccess) onSuccess();
                return;
            }

            animFrame = requestAnimationFrame(updateProgress);
        };

        /**
         * 에스컬레이션 진동 루프 시작
         * @private
         */
        const startVibrationLoop = () => {
            // 즉시 첫 진동
            this.vibrate('door_resistance');
            vibrationInterval = setInterval(() => {
                this.vibrate('door_resistance');
            }, 2600); // door_resistance 패턴 총 길이 ≈ 2550ms
        };

        /**
         * 진동 루프 정지
         * @private
         */
        const stopVibrationLoop = () => {
            if (vibrationInterval !== null) {
                clearInterval(vibrationInterval);
                vibrationInterval = null;
            }
            this.vibrate('escape_relief'); // 진동 정지
        };

        /**
         * 프로그레스 리셋
         * @private
         */
        const resetProgress = () => {
            holdStartTime = 0;
            if (animFrame) {
                cancelAnimationFrame(animFrame);
                animFrame = null;
            }
            stopVibrationLoop();
            progressBar.style.width = '0%';
            progressBar.style.background = 'linear-gradient(90deg, #ff4444, #ff8888, #ffaaaa)';
            progressContainer.style.opacity = '0';
        };

        /**
         * 두 터치 간 거리 확인 후 홀드 시작/유지 판별
         * @private
         */
        const evaluateTouches = () => {
            if (activeTouches.size < 2) {
                // 엄지가 떨어졌으면 리셋
                if (holdStartTime > 0) {
                    resetProgress();
                    this.vibrate('impact');
                    if (onFail) onFail();
                }
                return;
            }

            // 두 터치 포인트의 X 좌표 간 거리 계산
            const touches = Array.from(activeTouches.values());
            const distance = Math.abs(touches[0].clientX - touches[1].clientX);

            if (distance >= minDistance) {
                // 양 엄지 조건 충족 — 홀드 시작 또는 유지
                if (holdStartTime === 0) {
                    holdStartTime = Date.now();
                    progressContainer.style.opacity = '1';
                    startVibrationLoop();
                    animFrame = requestAnimationFrame(updateProgress);
                }
            } else {
                // 거리 부족 — 리셋
                if (holdStartTime > 0) {
                    resetProgress();
                    this.vibrate('impact');
                    if (onFail) onFail();
                }
            }
        };

        // 터치 이벤트 핸들러
        const onTouchStart = (e) => {
            for (const touch of e.changedTouches) {
                activeTouches.set(touch.identifier, touch);
            }
            evaluateTouches();
        };

        const onTouchMove = (e) => {
            for (const touch of e.changedTouches) {
                if (activeTouches.has(touch.identifier)) {
                    activeTouches.set(touch.identifier, touch);
                }
            }
            evaluateTouches();
        };

        const onTouchEnd = (e) => {
            for (const touch of e.changedTouches) {
                activeTouches.delete(touch.identifier);
            }
            evaluateTouches();
        };

        containerEl.addEventListener('touchstart', onTouchStart, { passive: true });
        containerEl.addEventListener('touchmove', onTouchMove, { passive: true });
        containerEl.addEventListener('touchend', onTouchEnd);
        containerEl.addEventListener('touchcancel', onTouchEnd);

        // 정리 함수 등록
        this._cleanupFns.push(() => {
            containerEl.removeEventListener('touchstart', onTouchStart);
            containerEl.removeEventListener('touchmove', onTouchMove);
            containerEl.removeEventListener('touchend', onTouchEnd);
            containerEl.removeEventListener('touchcancel', onTouchEnd);
            resetProgress();
            if (progressContainer.parentNode) {
                progressContainer.parentNode.removeChild(progressContainer);
            }
        });
    }

    /**
     * 주변 시야 영역에 유령 이미지를 페이드인/페이드아웃으로 표시
     * 가로 모드에서 화면 가장자리에 나타나는 공포 연출용
     *
     * @param {'left'|'right'} side - 표시 위치 (왼쪽 또는 오른쪽 가장자리)
     * @param {number} duration - 전체 애니메이션 시간 (ms), 페이드인 절반 + 페이드아웃 절반
     * @param {number} opacity - 최대 불투명도 (0~1)
     * @param {string} imageUrl - 유령 이미지 URL
     */
    showPeripheralGhost(side, duration, opacity, imageUrl) {
        const ghost = document.createElement('div');

        // 좌/우 위치 결정
        const positionCSS = side === 'left'
            ? 'left: 2%;'
            : 'right: 2%;';

        ghost.style.cssText = `
            position: fixed;
            ${positionCSS}
            top: 30%;
            width: 80px;
            height: 120px;
            background-image: url(${imageUrl});
            background-size: contain;
            background-repeat: no-repeat;
            background-position: center;
            opacity: 0;
            z-index: 250;
            pointer-events: none;
            transition: opacity ${duration / 2}ms ease-in;
        `;

        document.body.appendChild(ghost);

        // 페이드인
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                ghost.style.opacity = String(opacity);
            });
        });

        // 페이드아웃 후 제거
        setTimeout(() => {
            ghost.style.transition = `opacity ${duration / 2}ms ease-out`;
            ghost.style.opacity = '0';

            setTimeout(() => {
                ghost.remove();
            }, duration / 2);
        }, duration / 2);
    }

    /**
     * 엄지 적대적 배치 — 선택지 버튼을 엄지 접근성에 따라 의도적으로 배치
     * 쉬운 선택(easyBtn)은 오른쪽 하단(엄지 도달 쉬움)에 크게,
     * 어려운 선택(hardBtn)은 왼쪽 상단(엄지 데드존)에 작게 배치
     * 추가로 디바이스 흔들림(그립 변경)을 감지하여 콜백 트리거
     *
     * @param {HTMLElement} easyBtn - 쉬운(함정) 선택지 버튼
     * @param {HTMLElement} hardBtn - 어려운(올바른) 선택지 버튼
     */
    setupThumbHostilePlacement(easyBtn, hardBtn) {
        if (!easyBtn || !hardBtn) return;

        // easyBtn: 오른쪽 하단 — 엄지 도달 용이 영역
        easyBtn.style.cssText += `
            position: fixed;
            bottom: 15%;
            right: 8%;
            font-size: 1.2rem;
            padding: 16px 32px;
            z-index: 100;
        `;

        // hardBtn: 왼쪽 상단 — 엄지 데드존
        hardBtn.style.cssText += `
            position: fixed;
            top: 8%;
            left: 5%;
            font-size: 0.75rem;
            padding: 6px 12px;
            z-index: 100;
        `;

        // 디바이스 흔들림(그립 변경) 감지
        if (this.isMobile && window.DeviceMotionEvent) {
            /** @type {boolean} 이미 트리거되었는지 여부 (중복 방지) */
            let gripTriggered = false;

            const onDeviceMotion = (e) => {
                if (gripTriggered) return;

                const acc = e.acceleration || e.accelerationIncludingGravity;
                if (!acc) return;

                const magnitude = Math.sqrt(
                    (acc.x || 0) ** 2 +
                    (acc.y || 0) ** 2 +
                    (acc.z || 0) ** 2
                );

                // 가속도 크기 15 이상 = 그립 변경 감지
                if (magnitude > 15) {
                    gripTriggered = true;
                    this.vibrate('grip_change');

                    // 버튼 위치를 일시적으로 교란 — 한층 더 혼란 유발
                    easyBtn.style.transition = 'all 0.3s ease';
                    hardBtn.style.transition = 'all 0.3s ease';
                    easyBtn.style.transform = `translate(${Math.random() * 20 - 10}px, ${Math.random() * 20 - 10}px)`;
                    hardBtn.style.transform = `translate(${Math.random() * 20 - 10}px, ${Math.random() * 20 - 10}px)`;

                    // 1초 후 원위치
                    setTimeout(() => {
                        easyBtn.style.transform = '';
                        hardBtn.style.transform = '';
                        // 재감지 허용
                        setTimeout(() => { gripTriggered = false; }, 2000);
                    }, 1000);
                }
            };

            window.addEventListener('devicemotion', onDeviceMotion);
            this._cleanupFns.push(() => {
                window.removeEventListener('devicemotion', onDeviceMotion);
            });
        }
    }

    // =========================================================================
    // Day 5 카운트다운 진동 동기화 (SCENARIO.md 5165)
    // =========================================================================

    /**
     * 20초 카운트다운과 동기화된 점진적 진동
     * 1초 간격 → 0.5초 → 0.3초
     *
     * @param {number} [totalMs=20000] - 전체 카운트다운 시간 (ms)
     * @returns {{ stop: Function }} 중단 핸들
     */
    startCountdownVibration(totalMs = 20000) {
        if (!this.isMobile || !this.vibrationSupported) return { stop: () => {} };

        let elapsed = 0;
        let stopped = false;

        const tick = () => {
            if (stopped) return;
            if (elapsed >= totalMs) return;

            navigator.vibrate(100);

            let interval;
            const progress = elapsed / totalMs;
            if (progress < 0.5) {
                interval = 1000; // 1초 간격
            } else if (progress < 0.75) {
                interval = 500;  // 0.5초 간격
            } else {
                interval = 300;  // 0.3초 간격
            }

            elapsed += interval;
            this._countdownTimer = setTimeout(tick, interval);
        };

        tick();

        return {
            stop: () => {
                stopped = true;
                if (this._countdownTimer) {
                    clearTimeout(this._countdownTimer);
                    this._countdownTimer = null;
                }
                navigator.vibrate(0);
            }
        };
    }

    // =========================================================================
    // 정리
    // =========================================================================

    /**
     * 모든 리스너 및 효과 정리
     */
    destroy() {
        // cleanup 콜백 하나가 실패해도 나머지 정리(진동 정지 등)는 계속 진행
        this._cleanupFns.forEach((fn) => {
            try { fn(); } catch (e) { console.warn('[DeviceGimmick] cleanup failed', e); }
        });
        this._cleanupFns = [];

        this.disableCursorSlowdown();

        if (this._longPressTimer) {
            clearTimeout(this._longPressTimer);
            this._longPressTimer = null;
        }

        if (this._countdownTimer) {
            clearTimeout(this._countdownTimer);
            this._countdownTimer = null;
        }

        this.hoverTracker = { startTime: 0, choiceIndex: -1, duration: 0 };
        this.emptyTouchCount = 0;

        // 진동 정지
        if (this.vibrationSupported) {
            navigator.vibrate(0);
        }
    }

    /** GameEngine.dispose()가 호출하는 이름 — destroy()의 별칭 */
    dispose() {
        this.destroy();
    }
}

window.DeviceGimmickSystem = DeviceGimmickSystem;
