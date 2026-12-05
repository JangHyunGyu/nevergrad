/**
 * ============================================================================
 * I18nManager.js - 다국어 텍스트 관리
 * ============================================================================
 *
 * [구조 설계 원칙 - Claude 유지보수 최적화]
 *
 * 시나리오(로직)와 텍스트(번역)를 완전 분리:
 *   scenario/day1_1_morning.js  → 분기, 배경, 스탯만 (텍스트 없음)
 *   i18n/ko/day1_morning.json   → 한국어 텍스트만
 *   i18n/en/day1_morning.json   → 영어 텍스트만
 *
 * scene ID가 곧 텍스트 키:
 *   시나리오: { "day1_opening": { next: "day1_opening_2" } }
 *   i18n:    { "day1_opening": { text: "..." } }
 *   speakers: { "day1_opening": "me" }
 *
 * 이 구조의 장점:
 *   - 로직 수정 시: scenario 파일만 봄 (텍스트 노이즈 없음)
 *   - 번역 작업 시: i18n 파일만 봄 (코드 노이즈 없음)
 *   - 디버깅 시: scene ID로 양쪽 즉시 특정 가능
 *   - 언어 추가 시: i18n/xx/ 폴더만 추가 (시나리오 수정 불필요)
 */

class I18nManager {
    // 언어 하위 디렉토리(/en/, /ja/ 등)에서 로드 시 상위 경로 보정
    

    constructor() {
        this.currentLang = 'ko';
        this.texts = {};       // { day1: { scene_id: { text, choices } }, day2: {...} }
        this.loaded = {};      // 로드 완료 추적
    }

    /**
     * 언어 설정
     */
    setLanguage(lang) {
        this.currentLang = lang;
        this.texts = {};
        this.loaded = {};
    }

    /**
     * 특정 Day의 텍스트 로드 (모든 시간대 파일 병합)
     * day1_morning.json + day1_lunch.json + day1_afterschool.json + day1_night.json → texts["day1"]
     * 비한국어 페이지의 번역 미완료 항목은 en 원문으로 폴백
     * @param {number} day - 1~5
     */
    async loadDay(day) {
        const key = `day${day}`;
        if (this.loaded[key]) return true;
        // 같은 Day를 동시에 두 번 로드하지 않도록 진행 중인 Promise 공유
        this._pending = this._pending || {};
        if (this._pending[key]) return this._pending[key];

        const run = async () => {
            const slots = ['_morning', '_lunch', '_afterschool', '_night'];
            const merged = {};
            const failed = [];

            // 일시적 네트워크 오류는 지수 백오프로 재시도. res.ok + JSON 파싱 성공일 때만 성공으로 본다.
            // (없는 경로가 200+HTML로 오는 SPA 폴백은 JSON 파싱 단계에서 실패로 잡힌다.)
            const loadFile = async (langCode, slot) => {
                const filename = `day${day}${slot}.json`;
                const url = `${I18nManager.BASE}assets/js/i18n/${langCode}/${filename}?v=20261124-audit-polish`;
                const maxAttempts = 3;
                for (let attempt = 1; attempt <= maxAttempts; attempt++) {
                    try {
                        const res = await fetch(url);
                        if (!res.ok) throw new Error(`HTTP ${res.status}`);
                        const data = await res.json();
                        if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('invalid JSON shape');
                        return data;
                    } catch (e) {
                        if (attempt === maxAttempts) {
                            console.warn(`[I18n] Failed to load ${langCode}/${filename}:`, e && e.message);
                            failed.push(`${langCode}/${filename}`);
                            return null;
                        }
                        await new Promise((r) => setTimeout(r, 300 * Math.pow(2, attempt - 1)));
                    }
                }
                return null;
            };

            // 비한국어 페이지에서 한국어 원문이 노출되지 않도록 en을 기본 폴백으로 사용
            const baseLang = this.currentLang === 'ko' ? 'ko' : 'en';
            if (baseLang !== this.currentLang) {
                const baseData = await Promise.all(slots.map((slot) => loadFile(baseLang, slot)));
                baseData.forEach((d) => { if (d) Object.assign(merged, d); });
            }

            // 대상 언어로 오버레이
            const langData = await Promise.all(slots.map((slot) => loadFile(this.currentLang, slot)));
            langData.forEach((d) => { if (d) Object.assign(merged, d); });

            // 받은 것까지는 즉시 사용하되, 실패가 있으면 loaded로 표시하지 않아 다음 호출에서 다시 시도한다.
            this.texts[key] = merged;
            if (failed.length === 0) {
                this.loaded[key] = true;
                return true;
            }
            this.failedFiles = Array.from(new Set([...(this.failedFiles || []), ...failed]));
            return false;
        };

        this._pending[key] = run().then(
            value => { delete this._pending[key]; return value; },
            err => { delete this._pending[key]; throw err; }
        );
        return this._pending[key];
    }

    /**
     * 모든 Day 텍스트 로드 (게임 시작 시)
     * 일부 파일이 끝내 실패하면 "다시 시도" 배너를 띄우고 false를 반환한다.
     * @returns {Promise<boolean>} 전부 성공했는지 여부
     */
    async loadAll() { var __oc0;
        this.failedFiles = [];
        const results = await Promise.all([1, 2, 3, 4, 5].map(d => this.loadDay(d)));
        const ok = results.every(Boolean);
        if (ok) { this._hideRetryBanner(); (((__oc0 = this.onRecovered) === null || __oc0 === void 0 ? void 0 : __oc0.call(this))); }
        else this._showRetryBanner();
        return ok;
    }

    _retryMessages() {
        return {
            ko: { msg: '일부 대사를 불러오지 못했어요. 네트워크를 확인해 주세요.', btn: '다시 시도' },
            en: { msg: 'Some text failed to load. Please check your connection.', btn: 'Retry' },
            ja: { msg: '一部のテキストを読み込めませんでした。通信環境を確認してください。', btn: '再試行' },
            es: { msg: 'No se pudo cargar parte del texto. Revisa tu conexión.', btn: 'Reintentar' },
            fr: { msg: 'Une partie du texte n’a pas pu être chargée. Vérifiez votre connexion.', btn: 'Réessayer' },
            de: { msg: 'Einige Texte konnten nicht geladen werden. Prüfe deine Verbindung.', btn: 'Erneut versuchen' },
            pt: { msg: 'Não foi possível carregar parte do texto. Verifique sua conexão.', btn: 'Tentar novamente' },
            zh: { msg: '部分台词加载失败。请检查网络连接。', btn: '重试' },
            'zh-tw': { msg: '部分台詞載入失敗，請檢查網路連線。', btn: '重試' }
        }[this.currentLang] || { msg: 'Some text failed to load.', btn: 'Retry' };
    }

    _showRetryBanner() {
        if (typeof document === 'undefined' || !document.body) return;
        if (document.getElementById('i18n-retry-banner')) return;
        const t = this._retryMessages();
        const banner = document.createElement('div');
        banner.id = 'i18n-retry-banner';
        banner.setAttribute('role', 'alert');
        banner.style.cssText = 'position:fixed;left:50%;bottom:1rem;transform:translateX(-50%);z-index:10000;'
            + 'display:flex;gap:.75rem;align-items:center;max-width:92vw;padding:.6rem .9rem;border-radius:.5rem;'
            + 'background:rgba(20,10,20,.94);color:#fff;font-size:.85rem;border:1px solid rgba(255,255,255,.35);';
        const span = document.createElement('span');
        span.textContent = t.msg;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = t.btn;
        btn.style.cssText = 'padding:.3rem .8rem;border-radius:.3rem;border:1px solid #fff;background:transparent;color:#fff;cursor:pointer;';
        btn.addEventListener('click', () => {
            btn.disabled = true;
            this.loadAll().then(
                value => { btn.disabled = false; return value; },
                err => { btn.disabled = false; throw err; }
            );
        });
        banner.append(span, btn);
        document.body.appendChild(banner);
    }

    _hideRetryBanner() { var __oc1;
        if (typeof document === 'undefined') return;
        (((__oc1 = document.getElementById('i18n-retry-banner')) === null || __oc1 === void 0 ? void 0 : __oc1.remove()));
    }

    /**
     * scene ID로 텍스트 가져오기
     * @param {string} sceneId - 예: "day1_opening"
     * @returns {{ text: string, choices?: string[] }}
     */
    get(sceneId) { var __oc2;
        // scene ID에서 day 번호 추출: "day1_opening" → "day1"
        const dayMatch = sceneId.match(/^day(\d)/);
        if (!dayMatch) return { text: "" };

        const dayKey = `day${dayMatch[1]}`;
        const entry = (((__oc2 = this.texts[dayKey]) === null || __oc2 === void 0 ? void 0 : __oc2[sceneId]));

        if (!entry) {
            console.warn(`[I18n] Missing text: ${this.currentLang}/${dayKey}.json → "${sceneId}"`);
            return { text: `[MISSING: ${sceneId}]` };
        }

        return entry;
    }

    /**
     * 텍스트 내 플레이스홀더 치환
     * {name} → 플레이어 이름
     */
    resolve(text, playerName, extraVars) {
        if (!text) return "";
        const fallback = I18nManager.DEFAULT_PLAYER_NAME[this.currentLang] || I18nManager.DEFAULT_PLAYER_NAME.en || "Transfer Student";
        let result = text
            .replace(/\{name\}/g, () => playerName || fallback)
            .replace(/\{name\?\}/g, () => playerName || fallback);
        // 추가 플레이스홀더 치환 ({14th_name}, {new_name} 등)
        if (extraVars) {
            for (const [key, val] of Object.entries(extraVars)) {
                result = result.replace(new RegExp(`\\{${key}\\}`, 'g'), () => val);
            }
        }
        return result;
    }

    

    /**
     * 특정 키가 존재하는지 확인 (디버깅용)
     */
    has(sceneId) { var __oc3;
        const dayMatch = sceneId.match(/^day(\d)/);
        if (!dayMatch) return false;
        const dayKey = `day${dayMatch[1]}`;
        return !!(((__oc3 = this.texts[dayKey]) === null || __oc3 === void 0 ? void 0 : __oc3[sceneId]));
    }

    /**
     * 누락된 키 목록 반환 (디버깅/QA용)
     * @param {string[]} sceneIds - 시나리오의 모든 scene ID
     */
    findMissing(sceneIds) {
        return sceneIds.filter(id => !this.has(id));
    }

    /**
     * 지원 언어 목록
     */
    

    /**
     * UI 텍스트 (버튼, 제목, 메타 등) — 언어별 정적 번역
     */
    

    getSpeakerName(speakerId, playerName) {
        if (!speakerId) return '';
        const names = globalThis.NEVERGRAD_SPEAKER_NAMES || {};
        const labels = names[this.currentLang] || names.en || {};
        const fallbackLabels = names.en || {};
        const label = labels[speakerId]
            || fallbackLabels[speakerId]
            || this.getCharacterName(speakerId);

        if (speakerId === 'me' || speakerId === 'me_watashi') return playerName || label;
        return label;
    }

    /**
     * Character display names used by language-neutral UI effects.
     */
    

    getCharacterName(charId) { var __oc4, __oc5, __oc6;
        if (!charId) return '';
        return (((__oc4 = I18nManager.CHARACTER_NAMES[this.currentLang]) === null || __oc4 === void 0 ? void 0 : __oc4[charId]))
            || (((__oc5 = I18nManager.CHARACTER_NAMES.en) === null || __oc5 === void 0 ? void 0 : __oc5[charId]))
            || (((__oc6 = CONFIG.CHAR_NAMES) === null || __oc6 === void 0 ? void 0 : __oc6[charId]))
            || charId;
    }

    

    getStatLabel(mode, charId) { var __oc7;
        const fallback = mode === CONFIG.STAT_MODES.THRILLER
            ? CONFIG.STAT_LABELS.thriller[charId]
            : CONFIG.STAT_LABELS.romance;
        const langTexts = I18nManager.STAT_LABEL_TEXTS[this.currentLang]
            || I18nManager.STAT_LABEL_TEXTS.en;

        if (mode === CONFIG.STAT_MODES.THRILLER && fallback) {
            const label = (((__oc7 = langTexts.thriller) === null || __oc7 === void 0 ? void 0 : __oc7[charId]))
                || I18nManager.STAT_LABEL_TEXTS.en.thriller[charId]
                || fallback.label;
            return { ...fallback, label };
        }

        return {
            ...fallback,
            primary: langTexts.romance || I18nManager.STAT_LABEL_TEXTS.en.romance
        };
    }

    /**
     * 현재 언어의 UI 텍스트 반환
     */
    getUI(key) { var __oc8, __oc9, __oc10;
        return (((__oc8 = I18nManager.UI[this.currentLang]) === null || __oc8 === void 0 ? void 0 : __oc8[key])) || (((__oc9 = I18nManager.UI.en) === null || __oc9 === void 0 ? void 0 : __oc9[key])) || (((__oc10 = I18nManager.UI.ko) === null || __oc10 === void 0 ? void 0 : __oc10[key])) || '';
    }
}
I18nManager.BASE = window.__NEVERGRAD_LANG__ ? '../' : '';
I18nManager.DEFAULT_PLAYER_NAME = {
        ko: "전학생", en: "Transfer Student", ja: "転校生",
        es: "Estudiante", fr: "Nouvel Élève", de: "Schüler",
        pt: "Estudante transferido",
        zh: "转学生",
        'zh-tw': "轉學生"
    };
I18nManager.LANGUAGES = {
        ko: { label: "한국어", flag: "🇰🇷" },
        en: { label: "English", flag: "🇺🇸" },
        ja: { label: "日本語", flag: "🇯🇵" },
        es: { label: "Español", flag: "🇪🇸" },
        fr: { label: "Français", flag: "🇫🇷" },
        de: { label: "Deutsch", flag: "🇩🇪" },
        pt: { label: "Português (Brasil)", flag: "🇧🇷" },
        zh: { label: "简体中文", flag: "🇨🇳" },
        'zh-tw': { label: "繁體中文", flag: "🇹🇼" }
    };
I18nManager.UI = {
        ko: {
            invalidPlayerName: "이름에는 특수문자나 한글 낱자 자음·모음을 사용할 수 없어요.",
            saveTemporary: '이 탭에만 저장했어요. 새로고침하거나 탭을 닫으면 사라져요.',
            saveFailed: '저장하지 못했어요. 다시 시도해 주세요.',
            title: "졸업하지 못한 교실", subtitle: "5일의 기록",
            metaTitle: "Nevergrad: 졸업하지 못한 교실 | 무료 웹 비주얼 노벨",
            metaDesc: "다운로드 없이 브라우저에서 바로 하는 무료 학원 미스터리 비주얼 노벨입니다. 5일 동안의 선택에 따라 다섯 히로인과의 관계와 일곱 가지 결말이 갈립니다. 9개 언어로 플레이할 수 있습니다.",
            newGame: "새 게임", continue: "이어하기", gallery: "갤러리", archiveServer: "연구소 서버",
            namePrompt: "이름은?", namePlaceholder: "이름을 입력하세요", start: "시작",
            save: "저장", load: "불러오기", settings: "설정", toTitle: "타이틀 화면", resume: "게임으로 돌아가기",
            menu: "메뉴", close: "닫기", advanceDialogue: "대사 진행", backlogTitle: "대사 기록",
            settingsBgm: "BGM 볼륨", settingsSfx: "효과음 볼륨", settingsTextSpeed: "텍스트 속도",
            settingsFullscreen: "전체 화면", settingsReset: "초기화", settingsOn: "ON", settingsOff: "OFF",
            ftPlaceholder: "대화를 입력하세요…", ftSend: "전송",
            dayFormat: "{day}일차 - {slot}",
            slots: { morning: "아침", lunch: "점심", afterschool: "방과 후", night: "밤" },
            galleryTitle: "엔딩 갤러리", galleryBack: "돌아가기", galleryProgress: "달성률",
            saveComplete: "저장 완료", loadFailed: "저장 데이터를 불러오지 못했어요.",
            slotAuto: "AUTO", slotEmpty: "빈 슬롯", slotOldFormat: "이전 저장",
            slotOverwrite: "덮어쓰시겠습니까?", slotYes: "예", slotNo: "아니오",
            binauralActivated: "🎧 바이노럴 모드 — 이어폰 권장",
            latenightAlone: "이 시간에 깨어 있는 건 나뿐일까.",
            headphoneHint: "이어폰을 끼면 더 잘 들릴 텐데.",
            timeDialogue: {
                lateNight:   "지금 {time}이야. 이 시간까지 깨어 있는 거야?",
                dawn:        "새벽 {time}. 밤새 여기 있었던 거야? 그렇게까지 해야 했어?",
                morning:     "{time}. 아침이네. 수업 시작할 시간이야.",
                lateMorning: "{time}. 수업 시간 아니야? 여기 있어도 되는 거야?",
                noon:        "{time}. 점심시간이네. 밥은 먹었어?",
                afternoon:   "{time}. 오후네. 방과 후까지 얼마 안 남았어.",
                sunset:      "{time}. 해가 지고 있어. 학교에 남아 있을 거야?",
                evening:     "{time}. 밤이 됐네. 학교가 조용해지겠네.",
                night:       "{time}. 늦었네. 여기 혼자 남아 있을 거야?"
            }
        },
        en: {
            invalidPlayerName: "Symbols and standalone Korean consonants or vowels are not allowed in names.",
            saveTemporary: 'Saved only in this tab. Reloading or closing it will lose this progress.',
            saveFailed: 'Could not save. Please try again.',
            title: "The Classroom That Never Graduates", subtitle: "Five-Day Record",
            metaTitle: "Nevergrad - Free Browser Visual Novel, No Download",
            metaDesc: "Play Nevergrad, a free school mystery visual novel in your browser with no download. Five days of choices, five heroines, seven endings, and multilingual support.",
            newGame: "New Game", continue: "Continue", gallery: "Gallery", archiveServer: "Institute Server",
            namePrompt: "What is your name?", namePlaceholder: "Enter your name", start: "Start",
            save: "Save", load: "Load", settings: "Settings", toTitle: "Title Screen", resume: "Resume",
            menu: "Menu", close: "Close", advanceDialogue: "Advance dialogue", backlogTitle: "Dialogue History",
            settingsBgm: "BGM Volume", settingsSfx: "SFX Volume", settingsTextSpeed: "Text Speed",
            settingsFullscreen: "Fullscreen", settingsReset: "Reset", settingsOn: "ON", settingsOff: "OFF",
            ftPlaceholder: "Type a message...", ftSend: "Send",
            dayFormat: "Day {day} - {slot}",
            slots: { morning: "Morning", lunch: "Lunch", afterschool: "After School", night: "Night" },
            galleryTitle: "Ending Gallery", galleryBack: "Back", galleryProgress: "Completion",
            saveComplete: "Saved", loadFailed: "Unable to load save data.",
            slotAuto: "AUTO", slotEmpty: "Empty Slot", slotOldFormat: "Legacy Save",
            slotOverwrite: "Overwrite this slot?", slotYes: "Yes", slotNo: "No",
            binauralActivated: "🎧 Binaural mode — headphones recommended",
            latenightAlone: "...Am I the only one awake at this hour?",
            headphoneHint: "...it'd be clearer with headphones.",
            timeDialogue: {
                lateNight:   "It's {time}... you're still awake at this hour?",
                dawn:        "It's {time} in the morning... did you stay up all night?",
                morning:     "{time}. A fine hour to start class.",
                lateMorning: "{time}... aren't you supposed to be in class?",
                noon:        "{time}. Lunch time. Have you eaten?",
                afternoon:   "{time}... afternoon already. Not long until school ends.",
                sunset:      "{time}. The sun is setting... you're staying at school?",
                evening:     "{time}... it's getting dark. The school gets quiet around this time.",
                night:       "It's {time}... late, isn't it? Aren't you scared being here alone?"
            }
        },
        ja: {
            invalidPlayerName: "名前に記号やハングルの子音・母音だけの文字は使えません。",
            saveTemporary: 'このタブ内にのみ保存しました。再読み込みやタブを閉じると進行状況が失われます。',
            saveFailed: '保存できませんでした。もう一度お試しください。',
            title: "卒業できない教室", subtitle: "5日間の記録",
            metaTitle: "Nevergrad - 無料ブラウザビジュアルノベル",
            metaDesc: "ダウンロード不要でブラウザからすぐ遊べる無料の学園ミステリー・ビジュアルノベル。5日間の選択、5人のヒロイン、7つのエンディング、9言語に対応。",
            newGame: "ニューゲーム", continue: "つづきから", gallery: "ギャラリー", archiveServer: "研究所サーバー",
            namePrompt: "あなたの名前は？", namePlaceholder: "名前を入力してください", start: "スタート",
            save: "セーブ", load: "ロード", settings: "設定", toTitle: "タイトルへ", resume: "戻る",
            menu: "メニュー", close: "閉じる", advanceDialogue: "台詞を進める", backlogTitle: "会話ログ",
            settingsBgm: "BGM 音量", settingsSfx: "効果音 音量", settingsTextSpeed: "テキスト速度",
            settingsFullscreen: "フルスクリーン", settingsReset: "リセット", settingsOn: "ON", settingsOff: "OFF",
            ftPlaceholder: "メッセージを入力...", ftSend: "送信",
            dayFormat: "{day}日目 - {slot}",
            slots: { morning: "朝", lunch: "昼休み", afterschool: "放課後", night: "夜" },
            galleryTitle: "エンディングギャラリー", galleryBack: "戻る", galleryProgress: "達成率",
            saveComplete: "保存完了", loadFailed: "セーブデータを読み込めません。",
            slotAuto: "AUTO", slotEmpty: "空きスロット", slotOldFormat: "旧セーブ",
            slotOverwrite: "上書きしますか？", slotYes: "はい", slotNo: "いいえ",
            binauralActivated: "🎧 バイノーラルモード — イヤホン推奨",
            latenightAlone: "……こんな時間に起きているのは、僕だけなのかな。",
            headphoneHint: "……イヤホンなら、もっとよく聞こえるのに。",
            timeDialogue: {
                lateNight:   "今{time}だよ……こんな時間まで起きてるの？",
                dawn:        "早朝{time}……徹夜したの？ そこまでして……",
                morning:     "{time}。朝だね。授業を始めるのにちょうどいい時間。",
                lateMorning: "{time}……授業中じゃないの？ ここにいていいの？",
                noon:        "{time}。昼休みだね。ご飯は食べた？",
                afternoon:   "{time}……もう午後だね。放課後まであと少し。",
                sunset:      "{time}。日が沈んでいく……学校に残るの？",
                evening:     "{time}……夜になってきたね。学校が静かになる時間。",
                night:       "{time}……遅い時間だね。一人でここにいて怖くないの？"
            }
        },
        es: {
            invalidPlayerName: "No se permiten símbolos ni consonantes o vocales coreanas sueltas en el nombre.",
            saveTemporary: 'Guardado solo en esta pestaña. Al recargarla o cerrarla se perderá el progreso.',
            saveFailed: 'No se pudo guardar. Inténtalo de nuevo.',
            title: "El Aula Sin Graduación", subtitle: "Registro de 5 Días",
            metaTitle: "Nevergrad - Visual Novel Gratis en Navegador",
            metaDesc: "Juega Nevergrad, una visual novel escolar de misterio gratis y sin descarga. Cinco días de decisiones, cinco heroínas, siete finales y soporte multilingüe.",
            newGame: "Nueva Partida", continue: "Continuar", gallery: "Galería", archiveServer: "Servidor del instituto",
            namePrompt: "¿Cuál es tu nombre?", namePlaceholder: "Ingresa tu nombre", start: "Iniciar",
            save: "Guardar", load: "Cargar", settings: "Ajustes", toTitle: "Título", resume: "Volver",
            menu: "Menú", close: "Cerrar", advanceDialogue: "Avanzar diálogo", backlogTitle: "Registro de diálogo",
            settingsBgm: "Volumen BGM", settingsSfx: "Volumen efectos", settingsTextSpeed: "Velocidad de texto",
            settingsFullscreen: "Pantalla completa", settingsReset: "Restablecer", settingsOn: "ON", settingsOff: "OFF",
            ftPlaceholder: "Escribe un mensaje...", ftSend: "Enviar",
            dayFormat: "Día {day} - {slot}",
            slots: { morning: "Mañana", lunch: "Almuerzo", afterschool: "Después de clases", night: "Noche" },
            galleryTitle: "Galería de Finales", galleryBack: "Volver", galleryProgress: "Progreso",
            saveComplete: "Guardado", loadFailed: "No se pudieron cargar los datos guardados.",
            slotAuto: "AUTO", slotEmpty: "Vacío", slotOldFormat: "Guardado anterior",
            slotOverwrite: "¿Sobrescribir?", slotYes: "Sí", slotNo: "No",
            binauralActivated: "🎧 Modo binaural — auriculares recomendados",
            latenightAlone: "...¿seré la única despierta a estas horas?",
            headphoneHint: "...se oiría mejor con auriculares.",
            timeDialogue: {
                lateNight:   "Son las {time}... ¿todavía despierto a esta hora?",
                dawn:        "{time} de la madrugada... ¿pasaste toda la noche?",
                morning:     "{time}. Es por la mañana. Hora perfecta para empezar clases.",
                lateMorning: "{time}... ¿no deberías estar en clase?",
                noon:        "{time}. Hora del almuerzo. ¿Has comido?",
                afternoon:   "{time}... ya es la tarde. Poco queda hasta el fin de clases.",
                sunset:      "{time}. Se está poniendo el sol... ¿vas a quedarte en la escuela?",
                evening:     "{time}... se está haciendo de noche. La escuela se queda en silencio.",
                night:       "{time}... es tarde. ¿No te da miedo estar aquí a solas?"
            }
        },
        fr: {
            invalidPlayerName: "Les symboles et les consonnes ou voyelles coréennes isolées ne sont pas autorisés dans le nom.",
            saveTemporary: 'Sauvegarde limitée à cet onglet. Le recharger ou le fermer effacera cette progression.',
            saveFailed: 'Échec de la sauvegarde. Réessayez.',
            title: "La classe sans diplôme", subtitle: "Journal de cinq jours",
            metaTitle: "Nevergrad : visual novel gratuit sur navigateur",
            metaDesc: "Jouez à Nevergrad, un visual novel scolaire mystérieux gratuit, sans téléchargement. Cinq jours de choix, cinq héroïnes, sept fins et une prise en charge multilingue.",
            newGame: "Nouvelle partie", continue: "Continuer", gallery: "Galerie", archiveServer: "Serveur de l'institut",
            namePrompt: "Quel est votre nom ?", namePlaceholder: "Entrez votre nom", start: "Commencer",
            save: "Sauvegarder", load: "Charger", settings: "Paramètres", toTitle: "Écran titre", resume: "Reprendre",
            menu: "Menu", close: "Fermer", advanceDialogue: "Continuer le dialogue", backlogTitle: "Historique des dialogues",
            settingsBgm: "Volume musique", settingsSfx: "Volume des effets", settingsTextSpeed: "Vitesse du texte",
            settingsFullscreen: "Plein écran", settingsReset: "Réinitialiser", settingsOn: "ON", settingsOff: "OFF",
            ftPlaceholder: "Écrivez un message...", ftSend: "Envoyer",
            dayFormat: "Jour {day} - {slot}",
            slots: { morning: "matin", lunch: "midi", afterschool: "après les cours", night: "nuit" },
            galleryTitle: "Galerie des fins", galleryBack: "Retour", galleryProgress: "Progression",
            saveComplete: "Sauvegardé", loadFailed: "Impossible de charger la sauvegarde.",
            slotAuto: "AUTO", slotEmpty: "Vide", slotOldFormat: "Ancienne sauvegarde",
            slotOverwrite: "Écraser ?", slotYes: "Oui", slotNo: "Non",
            binauralActivated: "🎧 Mode binaural — écouteurs recommandés",
            latenightAlone: "...suis-je la seule personne éveillée à cette heure-ci ?",
            headphoneHint: "...ce serait plus clair avec des écouteurs.",
            timeDialogue: {
                lateNight:   "Il est {time}... encore éveillé à cette heure ?",
                dawn:        "{time} du matin... t'as veillé toute la nuit ?",
                morning:     "{time}. C'est le matin. Heure idéale pour commencer les cours.",
                lateMorning: "{time}... t'es pas censé être en cours ?",
                noon:        "{time}. L'heure du déjeuner. T'as mangé ?",
                afternoon:   "{time}... déjà l'après-midi. Les cours finissent bientôt.",
                sunset:      "{time}. Le soleil se couche... tu restes à l'école ?",
                evening:     "{time}... il commence à faire nuit. L'école devient silencieuse.",
                night:       "{time}... il est tard. Tu n'as pas peur d'être seule ici ?"
            }
        },
        de: {
            invalidPlayerName: "Symbole und einzelne koreanische Konsonanten oder Vokale sind im Namen nicht erlaubt.",
            saveTemporary: 'Nur in diesem Tab gespeichert. Beim Neuladen oder Schließen geht dieser Fortschritt verloren.',
            saveFailed: 'Speichern fehlgeschlagen. Bitte erneut versuchen.',
            title: "Das Klassenzimmer ohne Abschluss", subtitle: "Fünf-Tage-Protokoll",
            metaTitle: "Nevergrad - Kostenlose Visual Novel im Browser",
            metaDesc: "Spiele Nevergrad, eine kostenlose Schulmystery-Visual-Novel ohne Download. Fünf Tage voller Entscheidungen, fünf Heldinnen, sieben Enden und Mehrsprachigkeit.",
            newGame: "Neues Spiel", continue: "Fortsetzen", gallery: "Galerie", archiveServer: "Institutsserver",
            namePrompt: "Wie heißt du?", namePlaceholder: "Namen eingeben", start: "Start",
            save: "Speichern", load: "Laden", settings: "Einstellungen", toTitle: "Titelbildschirm", resume: "Zurück",
            menu: "Menü", close: "Schließen", advanceDialogue: "Dialog fortsetzen", backlogTitle: "Dialogverlauf",
            settingsBgm: "BGM-Lautstärke", settingsSfx: "Soundeffekte", settingsTextSpeed: "Textgeschwindigkeit",
            settingsFullscreen: "Vollbild", settingsReset: "Zurücksetzen", settingsOn: "AN", settingsOff: "AUS",
            ftPlaceholder: "Nachricht eingeben...", ftSend: "Senden",
            dayFormat: "Tag {day} - {slot}",
            slots: { morning: "Morgen", lunch: "Mittag", afterschool: "Nach der Schule", night: "Nacht" },
            galleryTitle: "Galerie der Enden", galleryBack: "Zurück", galleryProgress: "Fortschritt",
            saveComplete: "Gespeichert", loadFailed: "Speicherdaten konnten nicht geladen werden.",
            slotAuto: "AUTO", slotEmpty: "Leer", slotOldFormat: "Alter Speicherstand",
            slotOverwrite: "Überschreiben?", slotYes: "Ja", slotNo: "Nein",
            binauralActivated: "🎧 Binauraler Modus — Kopfhörer empfohlen",
            latenightAlone: "...bin ich um diese Zeit als einzige wach.",
            headphoneHint: "...mit Kopfhörern würde es klarer klingen.",
            timeDialogue: {
                lateNight:   "Es ist {time}... noch wach um diese Zeit?",
                dawn:        "{time} morgens... hast du die ganze Nacht durchgemacht?",
                morning:     "{time}. Morgen. Perfekte Zeit für den Unterricht.",
                lateMorning: "{time}... solltest du nicht im Unterricht sein?",
                noon:        "{time}. Mittagspause. Hast du gegessen?",
                afternoon:   "{time}... schon Nachmittag. Nicht mehr lange bis Schulschluss.",
                sunset:      "{time}. Die Sonne geht unter... bleibst du in der Schule?",
                evening:     "{time}... es wird dunkel. Die Schule wird still um diese Zeit.",
                night:       "{time}... spät. Hast du keine Angst, allein hier zu sein?"
            }
        },
        pt: {
            invalidPlayerName: "Não são permitidos símbolos nem consoantes ou vogais coreanas isoladas no nome.",
            saveTemporary: 'Salvo apenas nesta aba. Recarregar ou fechar a aba apaga este progresso.',
            saveFailed: 'Não foi possível salvar. Tente novamente.',
            title: "A Sala de Aula Sem Formatura", subtitle: "Registro de 5 Dias",
            metaTitle: "Nevergrad - Visual Novel Grátis no Navegador",
            metaDesc: "Jogue Nevergrad, uma visual novel escolar de mistério grátis e sem download. Cinco dias de escolhas, cinco heroínas, sete finais e suporte multilíngue.",
            newGame: "Novo Jogo", continue: "Continuar", gallery: "Galeria", archiveServer: "Servidor do instituto",
            namePrompt: "Qual é o seu nome?", namePlaceholder: "Digite seu nome", start: "Começar",
            save: "Salvar", load: "Carregar", settings: "Configurações", toTitle: "Título", resume: "Voltar",
            menu: "Menu", close: "Fechar", advanceDialogue: "Avançar diálogo", backlogTitle: "Histórico de Diálogos",
            settingsBgm: "Volume BGM", settingsSfx: "Volume efeitos", settingsTextSpeed: "Velocidade do texto",
            settingsFullscreen: "Tela cheia", settingsReset: "Redefinir", settingsOn: "ON", settingsOff: "OFF",
            ftPlaceholder: "Digite uma mensagem...", ftSend: "Enviar",
            dayFormat: "Dia {day} - {slot}",
            slots: { morning: "Manhã", lunch: "Almoço", afterschool: "Depois da Aula", night: "Noite" },
            galleryTitle: "Galeria de Finais", galleryBack: "Voltar", galleryProgress: "Progresso",
            saveComplete: "Salvo", loadFailed: "Não foi possível carregar os dados salvos.",
            slotAuto: "AUTO", slotEmpty: "Slot vazio", slotOldFormat: "Save antigo",
            slotOverwrite: "Sobrescrever?", slotYes: "Sim", slotNo: "Não",
            binauralActivated: "🎧 Modo Binaural — Fones Recomendados",
            latenightAlone: "...será que sou a única pessoa acordada a esta hora.",
            headphoneHint: "...ficaria mais claro com fones de ouvido.",
            timeDialogue: {
                lateNight:   "Já são {time}... você ainda está acordado a esta hora?",
                dawn:        "{time} da manhã... passou a noite em claro?",
                morning:     "{time}. Manhã. Uma boa hora para começar a aula.",
                lateMorning: "{time}... você não deveria estar em aula?",
                noon:        "{time}. Hora do almoço. Você já comeu?",
                afternoon:   "{time}... já é de tarde. Falta pouco para as aulas acabarem.",
                sunset:      "{time}. O sol está se pondo... vai ficar na escola?",
                evening:     "{time}... está escurecendo. A escola fica silenciosa a esta hora.",
                night:       "{time}... está tarde. Não tem medo de ficar aqui sozinho?"
            }
        },
        zh: {
            invalidPlayerName: "名字不能包含特殊符号或单独的韩语辅音、元音。",
            saveTemporary: '仅保存在当前标签页中。刷新或关闭标签页会丢失此次进度。',
            saveFailed: '无法保存，请重试。',
            title: "无法毕业的教室", subtitle: "五天的记录",
            metaTitle: "Nevergrad - 免费网页视觉小说，无需下载",
            metaDesc: "免费学园悬疑视觉小说《Nevergrad：无法毕业的教室》，打开浏览器即可游玩，无需下载。五天的选择，五位女主角，七种结局，支持简体中文等九种语言。",
            newGame: "新游戏", continue: "继续", gallery: "图鉴", archiveServer: "研究所服务器",
            namePrompt: "你的名字是？", namePlaceholder: "请输入名字", start: "开始",
            save: "保存", load: "读取", settings: "设置", toTitle: "返回标题", resume: "返回游戏",
            menu: "菜单", close: "关闭", advanceDialogue: "推进对话", backlogTitle: "对话记录",
            settingsBgm: "BGM 音量", settingsSfx: "音效音量", settingsTextSpeed: "文字速度",
            settingsFullscreen: "全屏", settingsReset: "重置", settingsOn: "ON", settingsOff: "OFF",
            ftPlaceholder: "请输入对话……", ftSend: "发送",
            dayFormat: "第{day}天 - {slot}",
            slots: { morning: "早上", lunch: "午休", afterschool: "放学后", night: "夜晚" },
            galleryTitle: "结局图鉴", galleryBack: "返回", galleryProgress: "达成率",
            saveComplete: "保存完成", loadFailed: "无法读取存档数据。",
            slotAuto: "AUTO", slotEmpty: "空存档位", slotOldFormat: "旧存档",
            slotOverwrite: "要覆盖吗？", slotYes: "是", slotNo: "否",
            binauralActivated: "🎧 双耳模式 —— 建议佩戴耳机",
            latenightAlone: "这个时间还醒着的，只有我吗。",
            headphoneHint: "戴上耳机的话，应该能听得更清楚。",
            timeDialogue: {
                lateNight:   "现在是{time}。你到这个时间还醒着？",
                dawn:        "凌晨{time}。你在这里待了一整夜？何必做到这一步？",
                morning:     "{time}。早上了呢。正好是该上课的时间。",
                lateMorning: "{time}。不是上课时间吗？你在这里没关系吗？",
                noon:        "{time}。午休时间了。吃过饭了吗？",
                afternoon:   "{time}。下午了呢。离放学没多久了。",
                sunset:      "{time}。太阳快下山了。你要留在学校吗？",
                evening:     "{time}。天黑了呢。学校快要安静下来了。",
                night:       "{time}。很晚了呢。你要一个人留在这里吗？"
            }
        },
        'zh-tw': {
            invalidPlayerName: "名字不能包含特殊符號或單獨的韓語子音、母音。",
            saveTemporary: '僅儲存在目前分頁中。重新整理或關閉分頁將遺失這次進度。',
            saveFailed: '無法儲存，請重試。',
            title: "無法畢業的教室", subtitle: "五天的紀錄",
            metaTitle: "Nevergrad - 免費網頁視覺小說，無需下載",
            metaDesc: "免費學園懸疑視覺小說《Nevergrad：無法畢業的教室》，打開瀏覽器即可遊玩，無需下載。五天的選擇，五位女主角，七種結局，支援繁體中文等九種語言。",
            newGame: "新遊戲", continue: "繼續", gallery: "圖鑑", archiveServer: "研究所伺服器",
            namePrompt: "你的名字是？", namePlaceholder: "請輸入名字", start: "開始",
            save: "儲存", load: "讀取", settings: "設定", toTitle: "返回標題", resume: "返回遊戲",
            menu: "選單", close: "關閉", advanceDialogue: "推進對話", backlogTitle: "對話紀錄",
            settingsBgm: "BGM 音量", settingsSfx: "音效音量", settingsTextSpeed: "文字速度",
            settingsFullscreen: "全螢幕", settingsReset: "重設", settingsOn: "ON", settingsOff: "OFF",
            ftPlaceholder: "請輸入對話……", ftSend: "傳送",
            dayFormat: "第{day}天 - {slot}",
            slots: { morning: "早上", lunch: "午休", afterschool: "放學後", night: "夜晚" },
            galleryTitle: "結局圖鑑", galleryBack: "返回", galleryProgress: "達成率",
            saveComplete: "儲存完成", loadFailed: "無法讀取存檔資料。",
            slotAuto: "AUTO", slotEmpty: "空存檔位", slotOldFormat: "舊存檔",
            slotOverwrite: "要覆蓋嗎？", slotYes: "是", slotNo: "否",
            binauralActivated: "🎧 雙耳模式 —— 建議佩戴耳機",
            latenightAlone: "這個時間還醒著的，只有我嗎。",
            headphoneHint: "戴上耳機的話，應該能聽得更清楚。",
            timeDialogue: {
                lateNight:   "現在是{time}。你到這個時間還醒著？",
                dawn:        "凌晨{time}。你在這裡待了一整夜？何必做到這一步？",
                morning:     "{time}。早上了呢。正好是該上課的時間。",
                lateMorning: "{time}。不是上課時間嗎？你在這裡沒關係嗎？",
                noon:        "{time}。午休時間了。吃過飯了嗎？",
                afternoon:   "{time}。下午了呢。離放學沒多久了。",
                sunset:      "{time}。太陽快下山了。你要留在學校嗎？",
                evening:     "{time}。天黑了呢。學校快要安靜下來了。",
                night:       "{time}。很晚了呢。你要一個人留在這裡嗎？"
            }
        }
    };
I18nManager.CHARACTER_NAMES = {
        ko: {
            eunsu: "\ub2f4\uc784\uad50\uc0ac",
            riin: "\ubcf4\uac74\uad50\uc0ac",
            sea: "\ud55c\uc138\uc544",
            yuna: "\ucd5c\uc720\ub098",
            seolhwa: "\uc774\uc124\ud654",
            me: "\ub098",
            unknown: NEVERGRAD_TEXT_MARKERS.unknownName("ko")
        },
        en: {
            eunsu: "Homeroom Teacher",
            riin: "School Nurse",
            sea: "Han Sea",
            yuna: "Choi Yuna",
            seolhwa: "Lee Seolhwa",
            me: "Me",
            unknown: NEVERGRAD_TEXT_MARKERS.unknownName("en")
        },
        ja: {
            eunsu: "\u62c5\u4efb\u6559\u5e2b",
            riin: "\u4fdd\u5065\u6559\u5e2b",
            sea: "\u30cf\u30f3\u30fb\u30bb\u30a2",
            yuna: "\u30c1\u30a7\u30fb\u30e6\u30ca",
            seolhwa: "\u30a4\u30fb\u30bd\u30eb\u30d5\u30a1",
            me: "\u50d5",
            unknown: NEVERGRAD_TEXT_MARKERS.unknownName("ja")
        },
        es: {
            eunsu: "Profesora tutora",
            riin: "Enfermera escolar",
            sea: "Han Sea",
            yuna: "Choi Yuna",
            seolhwa: "Lee Seolhwa",
            me: "Yo",
            unknown: NEVERGRAD_TEXT_MARKERS.unknownName("es")
        },
        fr: {
            eunsu: "Professeure principale",
            riin: "Infirmière scolaire",
            sea: "Han Sea",
            yuna: "Choi Yuna",
            seolhwa: "Lee Seolhwa",
            me: "Moi",
            unknown: NEVERGRAD_TEXT_MARKERS.unknownName("fr")
        },
        de: {
            eunsu: "Klassenlehrerin",
            riin: "Schulkrankenschwester",
            sea: "Han Sea",
            yuna: "Choi Yuna",
            seolhwa: "Lee Seolhwa",
            me: "Ich",
            unknown: NEVERGRAD_TEXT_MARKERS.unknownName("de")
        },
        pt: {
            eunsu: "Professora orientadora",
            riin: "Enfermeira escolar",
            sea: "Han Sea",
            yuna: "Choi Yuna",
            seolhwa: "Lee Seolhwa",
            me: "Eu",
            unknown: NEVERGRAD_TEXT_MARKERS.unknownName("pt")
        },
        zh: {
            eunsu: "\u73ed\u4e3b\u4efb",
            riin: "\u4fdd\u5065\u8001\u5e08",
            sea: "\u97e9\u4e16\u96c5",
            yuna: "\u5d14\u7531\u5a1c",
            seolhwa: "\u674e\u96ea\u82b1",
            me: "\u6211",
            unknown: NEVERGRAD_TEXT_MARKERS.unknownName("zh")
        },
        'zh-tw': {
            eunsu: "班主任",
            riin: "保健老師",
            sea: "韓世雅",
            yuna: "崔由娜",
            seolhwa: "李雪花",
            me: "我",
            unknown: NEVERGRAD_TEXT_MARKERS.unknownName("zh-tw")
        }
    };
I18nManager.STAT_LABEL_TEXTS = {
        ko: {
            romance: "\ud638\uac10\ub3c4",
            thriller: {
                eunsu: "\uc704\ud5d8\ub3c4",
                sea: "\uc9d1\ucc29\ub3c4",
                riin: "\uc2e0\ub8b0\ub3c4",
                yuna: "\ud638\uac10\ub3c4",
                seolhwa: "\ub3d9\uae30\ud654"
            }
        },
        en: {
            romance: "Affinity",
            thriller: {
                eunsu: "Danger",
                sea: "Obsession",
                riin: "Trust",
                yuna: "Affinity",
                seolhwa: "Sync"
            }
        },
        ja: {
            romance: "\u597d\u611f\u5ea6",
            thriller: {
                eunsu: "\u5371\u967a\u5ea6",
                sea: "\u57f7\u7740\u5ea6",
                riin: "\u4fe1\u983c\u5ea6",
                yuna: "\u597d\u611f\u5ea6",
                seolhwa: "\u540c\u671f"
            }
        },
        es: {
            romance: "Afinidad",
            thriller: {
                eunsu: "Peligro",
                sea: "Obsesión",
                riin: "Confianza",
                yuna: "Afinidad",
                seolhwa: "Sincronía"
            }
        },
        fr: {
            romance: "Affinité",
            thriller: {
                eunsu: "Danger",
                sea: "Obsession",
                riin: "Confiance",
                yuna: "Affinité",
                seolhwa: "Synchronisation"
            }
        },
        de: {
            romance: "Zuneigung",
            thriller: {
                eunsu: "Gefahr",
                sea: "Besessenheit",
                riin: "Vertrauen",
                yuna: "Zuneigung",
                seolhwa: "Synchronisation"
            }
        },
        pt: {
            romance: "Afinidade",
            thriller: {
                eunsu: "Perigo",
                sea: "Obsessão",
                riin: "Confiança",
                yuna: "Afinidade",
                seolhwa: "Sincronia"
            }
        },
        zh: {
            romance: "\u597d\u611f\u5ea6",
            thriller: {
                eunsu: "\u5371\u9669\u5ea6",
                sea: "\u6267\u7740\u5ea6",
                riin: "\u4fe1\u8d56\u5ea6",
                yuna: "\u597d\u611f\u5ea6",
                seolhwa: "\u540c\u6b65\u7387"
            }
        },
        'zh-tw': {
            romance: "好感度",
            thriller: {
                eunsu: "危險度",
                sea: "執著度",
                riin: "信賴度",
                yuna: "好感度",
                seolhwa: "同步率"
            }
        }
    };
