/**
 * ============================================================================
 * Day 3-4: Night - ★ 장르 전환 ★
 * ============================================================================
 * 위화감 60%+. 글리치: BREAKING.
 * - 세아 메시지 폭격 (13분 6개 + CRITICAL: '창문 열어둔 거지?')
 * - ★ 기억 블리드 (데자뷔 질문들 → "전 학교가 진짜 있긴 했나?")
 * - ★ 스탯 라벨 크랙 (표면 레이어가 벗겨지며 호감도 아래의 위험도가 드러남)
 * - 벽의 글씨 (3AM 각성 이벤트, 꿈 아님 — "여기서 나가")
 * - 설화의 경고 (각성 상태, "5일이야", "기억해. 왼손.")
 * - 최종 선택 + 유령 텍스트 x2
 * BGM: night_calm.mp3 → (점점 느려짐) → tension.mp3
 * ============================================================================
 */
if (typeof SCENARIO === 'undefined') var SCENARIO = {};
if (!SCENARIO[3]) SCENARIO[3] = {};

Object.assign(SCENARIO[3], {

    // ══════════════════════════════════════
    //  자취방 - 귀가
    // ══════════════════════════════════════
    "day3_night_start": {
        background: "home",
        bgm: "night_calm.mp3",
        character: null,
        next: "day3_night_start_2"
    },
    "day3_night_start_2": {
        character: null,
        next: "day3_night_sea_msg"
    },

    // ══════════════════════════════════════
    //  세아의 메시지 폭격 (13분 6개 → CRITICAL 메시지)
    // ══════════════════════════════════════
    "day3_night_sea_msg": {
        character: null,
        sfx: "sfx_notification.mp3",
        unskippable: true,
        next: "day3_night_sea_msg_2"
    },
    "day3_night_sea_msg_2": {
        character: null,
        unskippable: true,
        next: "day3_night_sea_msg_3"
    },
    "day3_night_sea_msg_3": {
        character: null,
        messengerDelay: 800,
        unskippable: true,
        next: "day3_night_sea_msg_4"
    },
    "day3_night_sea_msg_4": {
        character: null,
        messengerDelay: 600,
        unskippable: true,
        next: "day3_night_sea_msg_5"
    },
    "day3_night_sea_msg_5": {
        character: null,
        messengerDelay: 500,
        unskippable: true,
        next: "day3_night_sea_msg_6"
    },
    "day3_night_sea_msg_6": {
        character: null,
        messengerDelay: 400,
        unskippable: true,
        next: "day3_night_sea_msg_7"
    },
    "day3_night_sea_msg_7": {
        vibrate: "message_buzz",
        sfx: "sfx_notification.mp3",
        messengerDelay: 1200,
        character: null,
        unskippable: true,
        next: "day3_night_sea_msg_8"
    },
    "day3_night_sea_msg_8": {
        vibrate: "message_buzz",
        sfx: "sfx_notification.mp3",
        messengerDelay: 1200,
        character: null,
        unskippable: true,
        next: "day3_night_sea_msg_9"
    },
    "day3_night_sea_msg_9": {
        character: null,
        unskippable: true,
        next: "day3_night_sea_msg_10"
    },
    "day3_night_sea_msg_10": {
        vibrate: "message_buzz",
        sfx: "sfx_notification.mp3",
        character: null,
        unskippable: true,
        next: "day3_night_sea_msg_11"
    },
    "day3_night_sea_msg_11": {
        vibrate: "message_buzz",
        sfx: "sfx_notification.mp3",
        character: null,
        unskippable: true,
        next: "day3_night_sea_msg_12"
    },
    // CRITICAL: 창문 메시지 — 세아가 밖에서 보고 있다
    "day3_night_sea_msg_12": {
        character: null,
        messengerDelay: 300,
        unskippable: true,
        next: "day3_night_sea_msg_13"
    },
    "day3_night_sea_msg_13": {
        character: null,
        glitch: { noise: true, noiseDuration: 200 },
        unskippable: true,
        next: "day3_night_sea_msg_14"
    },
    "day3_night_sea_msg_14": {
        character: null,
        unskippable: true,
        next: "day3_night_sea_msg_15"
    },
    "day3_night_sea_msg_15": {
        character: null,
        unskippable: true,
        next: "day3_night_sea_msg_16"
    },
    "day3_night_sea_msg_16": {
        character: null,
        unskippable: true,
        next: "day3_night_sea_msg_17"
    },
    "day3_night_sea_msg_17": {
        vibrate: "message_buzz",
        sfx: "sfx_notification.mp3",
        character: null,
        unskippable: true,
        next: "day3_night_bleed"
    },

    // ══════════════════════════════════════
    //  ★ 기억 블리드 — 장르 전환의 시작
    // ══════════════════════════════════════
    "day3_night_bleed": {
        background: "room_dark",
        character: null,
        branches: [
            { condition: "yuna_memory_card", next: "day3_night_bleed_2" }
        ],
        next: "day3_night_bleed_no_yuna_1"
    },
    "day3_night_bleed_2": {
        charOpacity: 0.45,
        character: "yuna_scared",
        next: "day3_night_bleed_3"
    },
    "day3_night_bleed_3": {
        character: null,
        next: "day3_night_bleed_4"
    },
    "day3_night_bleed_4": {
        character: null,
        next: "day3_night_bleed_5"
    },
    "day3_night_bleed_no_yuna_1": {
        character: null,
        next: "day3_night_bleed_no_yuna_2"
    },
    "day3_night_bleed_no_yuna_2": {
        character: null,
        next: "day3_night_bleed_no_yuna_3"
    },
    "day3_night_bleed_no_yuna_3": {
        character: null,
        next: "day3_night_bleed_5"
    },
    "day3_night_bleed_5": {
        bgm: "tension.mp3",
        character: null,
        glitch: { themeShift: "thriller" },
        vibrate: "danger",
        unskippable: true,
        setFlags: ["genre_shift"],
        next: "day3_night_bleed_6"
    },
    "day3_night_bleed_6": {
        character: null,
        next: "day3_night_bleed_7"
    },
    "day3_night_bleed_7": {
        character: null,
        next: "day3_night_bleed_7a"
    },
    "day3_night_bleed_7a": {
        character: null,
        next: "day3_night_bleed_8"
    },
    "day3_night_bleed_8": {
        character: null,
        next: "day3_night_bleed_9"
    },
    "day3_night_bleed_9": {
        charOpacity: 0.45,
        character: "seolhwa_quiet",
        next: "day3_night_bleed_10"
    },
    "day3_night_bleed_10": {
        character: null,
        next: "day3_night_bleed_10a"
    },
    "day3_night_bleed_10a": {
        character: null,
        next: "day3_night_bleed_11"
    },
    "day3_night_bleed_11": {
        character: null,
        next: "day3_night_bleed_12"
    },
    "day3_night_bleed_12": {
        character: null,
        next: "day3_night_bleed_13"
    },
    // CRITICAL: "전 학교가 진짜 있긴 했나?"
    "day3_night_bleed_13": {
        character: null,
        sfx: { file: "memory_reveal_stinger.mp3", volume: 0.72 },
        glitch: { screenShake: true, noise: true, noiseDuration: 300 },
        unskippable: true,
        next: "day3_night_bleed_14"
    },
    "day3_night_bleed_14": {
        character: null,
        next: "day3_night_bleed_15"
    },
    "day3_night_bleed_15": {
        character: null,
        next: "day3_night_stat_crack"
    },

    // ══════════════════════════════════════
    //  ★ 스탯 라벨 크랙 [UI 전환: 표면 레이어가 벗겨지며 아래의 진짜 인터페이스가 드러남.
    //     글리치/노이즈 없이, 마치 페인트가 벗겨지듯 조용하게.
    //     "시스템이 망가진 것"이 아니라 "시스템의 진짜 얼굴이 보이기 시작한 것"]
    // ══════════════════════════════════════
    "day3_night_stat_crack": {
        character: null,
        next: "day3_night_stat_crack_2"
    },
    "day3_night_stat_crack_2": {
        character: null,
        next: "day3_night_stat_crack_3"
    },
    "day3_night_stat_crack_3": {
        character: null,
        next: "day3_night_stat_crack_4"
    },
    "day3_night_stat_crack_4": {
        character: null,
        glitch: { peelStatLabel: true, revealDuration: 300 },
        unskippable: true,
        setFlags: ["stat_reveal"],
        next: "day3_night_stat_crack_4a"
    },
    "day3_night_stat_crack_4a": {
        character: null,
        next: "day3_night_stat_crack_5"
    },
    "day3_night_stat_crack_5": {
        character: null,
        next: "day3_night_stat_crack_6"
    },
    "day3_night_stat_crack_6": {
        character: null,
        next: "day3_night_wall"
    },

    // ══════════════════════════════════════
    //  벽의 글씨 — 꿈이 아닌 현실 (새벽 3시 각성)
    // ══════════════════════════════════════
    "day3_night_wall": {
        background: "room_dark",
        character: null,
        bgm: { fadeOut: 3000 },
        next: "day3_night_wall_2"
    },
    "day3_night_wall_2": {
        character: null,
        next: "day3_night_wall_3"
    },
    "day3_night_wall_3": {
        character: null,
        next: "day3_night_wall_4"
    },
    // "여기서 나가"
    "day3_night_wall_4": {
        character: null,
        sfx: "sfx_static.mp3",
        glitch: { screenShake: true, noise: true, noiseDuration: 500 },
        unskippable: true,
        next: "day3_night_wall_5"
    },
    "day3_night_wall_5": {
        character: null,
        next: "day3_night_wall_6"
    },
    "day3_night_wall_6": {
        noTimeFilter: true,
        background: "home",
        character: null,
        next: "day3_night_wall_7"
    },
    "day3_night_wall_7": {
        noTimeFilter: true,
        character: null,
        next: "day3_night_wall_8"
    },
    "day3_night_wall_8": {
        noTimeFilter: true,
        character: null,
        sfx: { file: "sfx_wall_scratch.mp3", volume: 0.55 },
        unskippable: true,
        next: "day3_night_wall_9"
    },
    "day3_night_wall_9": {
        noTimeFilter: true,
        character: null,
        next: "day3_night_wall_10"
    },
    "day3_night_wall_10": {
        noTimeFilter: true,
        character: null,
        sfx: { file: "sfx_wall_scratch.mp3", volume: 0.5 },
        unskippable: true,
        next: "day3_night_wall_11"
    },
    "day3_night_wall_11": {
        noTimeFilter: true,
        character: null,
        next: "day3_night_wall_12"
    },
    "day3_night_wall_12": {
        noTimeFilter: true,
        character: null,
        stopSfx: "sfx_static.mp3",
        next: "day3_xover_glitch_1"
    },

    // ══════════════════════════════════════
    //  ★ 크로스오버: 글리치 장면 (Cupid + NG+ 전용)
    //  1회차 본편에서는 설화의 핵심 진실을 흐리지 않도록 건너뜀
    // ══════════════════════════════════════
    "day3_xover_glitch_1": {
        condition: ["cupid_played", "new_game_plus"],
        fallback: "day3_night_seolhwa",
        background: "corridor_dark",
        character: null,
        glitch: {
            heavyGlitch: true,
            memoryFlash: {
                image: "assets/images/background/cg_gate_bloom.jpg",
                duration: 1700
            }
        },
        unskippable: true,
        next: "day3_xover_glitch_2"
    },
    "day3_xover_glitch_2": {
        character: "seolhwa_ghost",
        glitch: { noise: true, noiseDuration: 300 },
        unskippable: true,
        next: "day3_xover_glitch_3"
    },
    "day3_xover_glitch_3": {
        character: "seolhwa_ghost",
        typingSpeed: 100,
        unskippable: true,
        next: "day3_xover_glitch_4"
    },
    "day3_xover_glitch_4": {
        character: "seolhwa_ghost",
        unskippable: true,
        next: "day3_xover_glitch_5"
    },
    // 설화 사라짐
    "day3_xover_glitch_5": {
        character: null,
        glitch: { heavyGlitch: true },
        unskippable: true,
        next: "day3_xover_glitch_6"
    },
    "day3_xover_glitch_6": {
        noTimeFilter: true,
        background: "home",
        character: null,
        setFlags: ["xover_glitch_d3"],
        next: "day3_night_seolhwa"
    },

    // ══════════════════════════════════════
    //  설화의 경고 — 현실 (각성 상태, 환각/잔상)
    // ══════════════════════════════════════
    "day3_night_seolhwa": {
        noTimeFilter: true,
        background: "home",
        bgm: null,
        sfx: "sfx_whisper.mp3",
        character: null,
        glitch: { noise: true, noiseDuration: 300, temperatureDrop: true },
        unskippable: true,
        next: "day3_night_seolhwa_2"
    },
    "day3_night_seolhwa_2": {
        noTimeFilter: true,
        character: "seolhwa_fading",
        unskippable: true,
        next: "day3_night_seolhwa_3"
    },
    "day3_night_seolhwa_3": {
        noTimeFilter: true,
        character: "seolhwa_fading",
        unskippable: true,
        next: "day3_night_seolhwa_4"
    },
    "day3_night_seolhwa_4": {
        noTimeFilter: true,
        character: "seolhwa_fading",
        unskippable: true,
        next: "day3_night_seolhwa_4a"
    },
    "day3_night_seolhwa_4a": {
        noTimeFilter: true,
        character: "seolhwa_fading",
        unskippable: true,
        next: "day3_night_seolhwa_4b"
    },
    "day3_night_seolhwa_4b": {
        noTimeFilter: true,
        character: "seolhwa_fading",
        unskippable: true,
        next: "day3_night_seolhwa_5"
    },
    // "...5일이야."
    "day3_night_seolhwa_5": {
        noTimeFilter: true,
        character: "seolhwa_warning",
        charOpacity: 0.82,
        typingSpeed: 120,
        unskippable: true,
        stopSfx: ["sfx_whisper.mp3", "sfx_whisper_seolhwa.mp3"],
        // 바이노럴: 설화 목소리를 왼쪽 귀로 (이어폰 착용자만 효과 인지)
        glitch: { panSFX: "sfx_whisper_seolhwa", pan: -1 },
        next: "day3_night_seolhwa_6"
    },
    "day3_night_seolhwa_6": {
        noTimeFilter: true,
        character: "seolhwa_sad",
        charOpacity: 0.82,
        unskippable: true,
        next: "day3_night_seolhwa_6a"
    },
    "day3_night_seolhwa_6a": {
        noTimeFilter: true,
        character: "seolhwa_sad",
        charOpacity: 0.82,
        unskippable: true,
        next: "day3_night_seolhwa_7"
    },
    // "5일 안에... 여기서 나가야 해."
    "day3_night_seolhwa_7": {
        noTimeFilter: true,
        character: "seolhwa_warning",
        charOpacity: 0.82,
        typingSpeed: 150,
        unskippable: true,
        stopSfx: "sfx_whisper_seolhwa.mp3",
        glitch: { panSFX: "sfx_whisper_seolhwa", pan: -1 },
        next: "day3_night_seolhwa_7a"
    },
    "day3_night_seolhwa_7a": {
        noTimeFilter: true,
        character: "seolhwa_warning",
        charOpacity: 0.82,
        unskippable: true,
        next: "day3_night_seolhwa_8"
    },
    // "나처럼 되기 전에."
    "day3_night_seolhwa_8": {
        noTimeFilter: true,
        character: "seolhwa_warning",
        charOpacity: 0.82,
        typingSpeed: 150,
        unskippable: true,
        stopSfx: "sfx_whisper_seolhwa.mp3",
        glitch: { panSFX: "sfx_whisper_seolhwa", pan: -1 },
        next: "day3_night_seolhwa_9"
    },
    "day3_night_seolhwa_9": {
        noTimeFilter: true,
        character: "seolhwa_normal",
        charOpacity: 0.82,
        unskippable: true,
        next: "day3_night_seolhwa_10"
    },
    "day3_night_seolhwa_10": {
        noTimeFilter: true,
        character: "seolhwa_normal",
        charOpacity: 0.82,
        unskippable: true,
        next: "day3_night_seolhwa_11"
    },
    "day3_night_seolhwa_11": {
        noTimeFilter: true,
        character: "seolhwa_fading",
        unskippable: true,
        next: "day3_night_seolhwa_11a"
    },
    "day3_night_seolhwa_11a": {
        noTimeFilter: true,
        character: "seolhwa_fading",
        unskippable: true,
        next: "day3_night_seolhwa_12"
    },
    // "...기억해. 왼손."
    "day3_night_seolhwa_12": {
        noTimeFilter: true,
        character: "seolhwa_fading",
        typingSpeed: 200,
        unskippable: true,
        stopSfx: "sfx_whisper_seolhwa.mp3",
        // ghostText + silence + 바이노럴 왼쪽 속삭임 합성
        glitch: {
            ghostText: {
                ko: "\uC544\uC9C1 \uBCF4\uC9C0 \uB9C8",
                en: "Don't look yet.",
                ja: "Don't look yet.",
                es: "No mires todavia.",
                fr: "Ne regarde pas encore.",
                de: "Sieh noch nicht hin.",
                pt: "Nao olhe ainda.",
                zh: "现在还不要看。",
                "zh-tw": "現在還不要看。"
            },
            silence: true,
            panSFX: "sfx_whisper_seolhwa",
            pan: -1
        },
        next: "day3_night_seolhwa_13"
    },
    // 눈 깜빡 → 사라짐
    "day3_night_seolhwa_13": {
        noTimeFilter: true,
        character: null,
        stopSfx: "sfx_whisper_seolhwa.mp3",
        glitch: { heavyGlitch: true },
        unskippable: true,
        next: "day3_night_seolhwa_14"
    },
    "day3_night_seolhwa_14": {
        noTimeFilter: true,
        character: null,
        unskippable: true,
        next: "day3_night_seolhwa_15"
    },
    "day3_night_seolhwa_15": {
        noTimeFilter: true,
        character: null,
        unskippable: true,
        next: "day3_night_seolhwa_16"
    },
    "day3_night_seolhwa_16": {
        noTimeFilter: true,
        character: null,
        unskippable: true,
        next: "day3_night_seolhwa_17"
    },
    "day3_night_seolhwa_17": {
        noTimeFilter: true,
        character: null,
        unskippable: true,
        next: "day3_night_seolhwa_18"
    },
    "day3_night_seolhwa_18": {
        noTimeFilter: true,
        character: null,
        unskippable: true,
        next: "day3_night_choice"
    },

    // ══════════════════════════════════════
    //  최종 선택
    // ══════════════════════════════════════
    "day3_night_choice": {
        silentStats: true,
        character: null,
        vibrate: "danger",
        choices: [
            {
                next: "day3_night_investigate",
                setFlags: ["chose_investigate_d3"],
                stats: { yuna: { affinity: 8 }, sea: { affinity: 8 }, eunsu: { affinity: 8 }, seolhwa: { affinity: 5 } }
            },
            {
                next: "day3_night_deny",
                setFlags: ["complicit_route"],
                stats: { sea: { affinity: 5 }, eunsu: { affinity: -5 }, yuna: { affinity: -5 } }
            }
        ]
    },

    // 진실을 파헤친다
    "day3_night_investigate": {
        character: null,
        next: "day3_night_investigate_2"
    },
    "day3_night_investigate_2": {
        character: null,
        next: "day3_night_ft_nightmare"
    },

    // 모른 척한다
    "day3_night_deny": {
        character: null,
        next: "day3_night_deny_2"
    },
    "day3_night_deny_2": {
        character: null,
        next: "day3_night_deny_3"
    },
    "day3_night_deny_3": {
        character: null,
        glitch: { ghostText: "day3_night_ghost_ok", ghostDuration: 1500 },
        unskippable: true,
        next: "day3_night_deny_4"
    },
    "day3_night_deny_4": {
        character: null,
        glitch: { ghostText: "day3_night_ghost_run", ghostDuration: 1500, ghostDelay: 500 },
        unskippable: true,
        next: "day3_night_ft_nightmare"
    },

    // ══════════════════════════════════════
    //  악몽 시퀀스 (Day 3 종료 직전 — 장르 전환 트리거)
    //  MD 순서: 최종 선택 후 → 악몽 → 3일차 종료
    // ══════════════════════════════════════
    "day3_night_ft_nightmare": {
        background: "black",
        character: null,
        night: true,
        unskippable: true,
        next: "day3_night_ft_nightmare_2"
    },
    "day3_night_ft_nightmare_2": {
        background: "black",
        character: null,
        night: true,
        glitch: { noise: true, noiseDuration: 400 },
        unskippable: true,
        next: "day3_night_ft_nightmare_3"
    },
    "day3_night_ft_nightmare_3": {
        background: "black",
        character: null,
        night: true,
        unskippable: true,
        next: "day3_night_ft_nightmare_4"
    },
    "day3_night_ft_nightmare_4": {
        background: "black",
        character: null,
        night: true,
        glitch: { screenShake: true, shakeDuration: 250, noise: true, noiseDuration: 400 },
        unskippable: true,
        next: "day3_night_ft_nightmare_5"
    },
    "day3_night_ft_nightmare_5": {
        background: "black",
        character: null,
        night: true,
        glitch: { noise: true, noiseDuration: 300, temperatureDrop: true },
        unskippable: true,
        next: "day3_night_ft_nightmare_6"
    },
    "day3_night_ft_nightmare_6": {
        background: "black",
        character: null,
        night: true,
        glitch: { ghostText: "day3_night_ft_nightmare_ghost", ghostDuration: 1800 },
        unskippable: true,
        next: "day3_night_end"
    },

    // ══════════════════════════════════════
    //  Day 3 종료 — ★ GENRE SHIFT 트리거 ★
    // ══════════════════════════════════════
    "day3_night_end": {
        "background": "black",
        "bgm": null,
        "character": null,
        "triggerGenreShift": true,
        "glitch": {
            "appKill": true,
            "appKillDuration": 1200
        },
        "unskippable": true,
        "next": "day3_night_pressure_branch"
    }
});

// Expansion work order 2026-10-16
Object.assign(SCENARIO[3], {
    "day3_night_pressure_branch": {
        "branches": [
            {
                "affinityLeader": "sea",
                "next": "day3_night_pressure_sea_1"
            },
            {
                "affinityLeader": "eunsu",
                "next": "day3_night_pressure_eunsu_1"
            },
            {
                "affinityLeader": "riin",
                "next": "day3_night_pressure_riin_1"
            },
            {
                "affinityLeader": "yuna",
                "next": "day3_night_pressure_yuna_1"
            }
        ],
        "next": "day3_night_pressure_seolhwa_1"
    },
    "day3_night_pressure_seolhwa_1": {
        "background": "room_night",
        "character": null,
        "glitch": {
            "panSFX": "sfx_whisper_seolhwa",
            "pan": -0.85
        },
        "next": "day3_night_pressure_seolhwa_2"
    },
    "day3_night_pressure_seolhwa_2": {
        "background": "room_night",
        "character": null,
        "next": "day3_night_pressure_seolhwa_3"
    },
    "day3_night_pressure_seolhwa_3": {
        "background": "room_night",
        "character": null,
        "next": "day3_night_pressure_seolhwa_4"
    },
    "day3_night_pressure_seolhwa_4": {
        "background": "room_night",
        "character": null,
        "next": "day3_night_pressure_seolhwa_5"
    },
    "day3_night_pressure_seolhwa_5": {
        "background": "room_night",
        "character": null,
        "next": "day3_night_pressure_seolhwa_6"
    },
    "day3_night_pressure_seolhwa_6": {
        "background": "room_night",
        "character": null,
        "changeDay": 4,
        "changeSlot": "morning",
        "next": "day4_morning_start"
    },
    "day3_night_pressure_sea_1": {
        "background": "room_night",
        "character": null,
        "glitch": {
            "silence": true,
            "silenceDuration": 1800
        },
        "next": "day3_night_pressure_sea_2"
    },
    "day3_night_pressure_sea_2": {
        "background": "room_night",
        "character": null,
        "next": "day3_night_pressure_sea_3"
    },
    "day3_night_pressure_sea_3": {
        "background": "room_night",
        "character": null,
        "next": "day3_night_pressure_sea_4"
    },
    "day3_night_pressure_sea_4": {
        "background": "room_night",
        "character": null,
        "next": "day3_night_pressure_sea_5"
    },
    "day3_night_pressure_sea_5": {
        "background": "room_night",
        "character": null,
        "next": "day3_night_pressure_sea_6"
    },
    "day3_night_pressure_sea_6": {
        "background": "room_night",
        "character": null,
        "next": "day3_night_pressure_sea_7",
        "branches": [
            {
                "condition": "ignored_sea_msg",
                "next": "day3_history_callback_18"
            }
        ]
    },
    "day3_night_pressure_sea_7": {
        "background": "room_night",
        "character": null,
        "next": "day3_night_pressure_sea_8"
    },
    "day3_night_pressure_sea_8": {
        "background": "room_night",
        "character": null,
        "next": "day3_night_pressure_sea_9"
    },
    "day3_night_pressure_sea_9": {
        "background": "room_night",
        "character": null,
        "next": "day3_night_pressure_sea_10",
        "branches": [
            {
                "condition": "tried_kill_safety_app",
                "next": "day3_history_callback_19"
            }
        ]
    },
    "day3_night_pressure_sea_10": {
        "background": "room_night",
        "character": null,
        "next": "day3_night_pressure_sea_11"
    },
    "day3_night_pressure_sea_11": {
        "background": "room_night",
        "character": null,
        "next": "day3_night_pressure_sea_12"
    },
    "day3_night_pressure_sea_12": {
        "background": "room_night",
        "character": null,
        "changeDay": 4,
        "changeSlot": "morning",
        "next": "day4_morning_start"
    },
    "day3_night_pressure_eunsu_1": {
        "background": "room_night",
        "character": null,
        "sfx": "sfx_notification.mp3",
        "next": "day3_night_pressure_eunsu_2"
    },
    "day3_night_pressure_eunsu_2": {
        "background": "room_night",
        "character": null,
        "next": "day3_night_pressure_eunsu_3"
    },
    "day3_night_pressure_eunsu_3": {
        "background": "room_night",
        "character": null,
        "next": "day3_night_pressure_eunsu_4"
    },
    "day3_night_pressure_eunsu_4": {
        "background": "room_night",
        "character": null,
        "next": "day3_night_pressure_eunsu_5"
    },
    "day3_night_pressure_eunsu_5": {
        "background": "room_night",
        "character": null,
        "next": "day3_night_pressure_eunsu_6"
    },
    "day3_night_pressure_eunsu_6": {
        "background": "room_night",
        "character": null,
        "next": "day3_night_pressure_eunsu_7",
        "branches": [
            {
                "condition": "saw_eunsu_documents",
                "next": "day3_history_callback_20"
            }
        ]
    },
    "day3_night_pressure_eunsu_7": {
        "background": "room_night",
        "character": null,
        "next": "day3_night_pressure_eunsu_8"
    },
    "day3_night_pressure_eunsu_8": {
        "background": "room_night",
        "character": null,
        "next": "day3_night_pressure_eunsu_9"
    },
    "day3_night_pressure_eunsu_9": {
        "background": "room_night",
        "character": null,
        "next": "day3_night_pressure_eunsu_10",
        "branches": [
            {
                "condition": "found_old_building_nametags",
                "next": "day3_history_callback_21"
            }
        ]
    },
    "day3_night_pressure_eunsu_10": {
        "background": "room_night",
        "character": null,
        "next": "day3_night_pressure_eunsu_11"
    },
    "day3_night_pressure_eunsu_11": {
        "background": "room_night",
        "character": null,
        "next": "day3_night_pressure_eunsu_12"
    },
    "day3_night_pressure_eunsu_12": {
        "background": "room_night",
        "character": null,
        "changeDay": 4,
        "changeSlot": "morning",
        "next": "day4_morning_start"
    },
    "day3_night_pressure_riin_1": {
        "background": "room_night",
        "character": null,
        "glitch": {
            "drugBlur": true,
            "drugBlurDuration": 800
        },
        "next": "day3_night_pressure_riin_2"
    },
    "day3_night_pressure_riin_2": {
        "background": "room_night",
        "character": null,
        "next": "day3_night_pressure_riin_3"
    },
    "day3_night_pressure_riin_3": {
        "background": "room_night",
        "character": null,
        "next": "day3_night_pressure_riin_4"
    },
    "day3_night_pressure_riin_4": {
        "background": "room_night",
        "character": null,
        "next": "day3_night_pressure_riin_5",
        "branches": [
            {
                "condition": "saw_m13_ampoule",
                "next": "day3_history_callback_22"
            }
        ]
    },
    "day3_night_pressure_riin_5": {
        "background": "room_night",
        "character": null,
        "next": "day3_night_pressure_riin_6"
    },
    "day3_night_pressure_riin_6": {
        "background": "room_night",
        "character": null,
        "next": "day3_night_pressure_riin_7"
    },
    "day3_night_pressure_riin_7": {
        "background": "room_night",
        "character": null,
        "next": "day3_night_pressure_riin_8"
    },
    "day3_night_pressure_riin_8": {
        "background": "room_night",
        "character": null,
        "next": "day3_night_pressure_riin_9"
    },
    "day3_night_pressure_riin_9": {
        "background": "room_night",
        "character": null,
        "next": "day3_night_pressure_riin_10",
        "branches": [
            {
                "condition": "drank_riin_drink",
                "next": "day3_history_callback_23"
            }
        ]
    },
    "day3_night_pressure_riin_10": {
        "background": "room_night",
        "character": null,
        "next": "day3_night_pressure_riin_11"
    },
    "day3_night_pressure_riin_11": {
        "background": "room_night",
        "character": null,
        "next": "day3_night_pressure_riin_12"
    },
    "day3_night_pressure_riin_12": {
        "background": "room_night",
        "character": null,
        "changeDay": 4,
        "changeSlot": "morning",
        "next": "day4_morning_start"
    },
    "day3_night_pressure_yuna_1": {
        "background": "room_night",
        "character": null,
        "next": "day3_night_pressure_yuna_2"
    },
    "day3_night_pressure_yuna_2": {
        "background": "room_night",
        "character": null,
        "next": "day3_night_pressure_yuna_3"
    },
    "day3_night_pressure_yuna_3": {
        "background": "room_night",
        "character": null,
        "next": "day3_night_pressure_yuna_4",
        "branches": [
            {
                "condition": "yuna_sd_card_copy",
                "next": "day3_history_callback_24"
            }
        ]
    },
    "day3_night_pressure_yuna_4": {
        "background": "room_night",
        "character": null,
        "next": "day3_night_pressure_yuna_5"
    },
    "day3_night_pressure_yuna_5": {
        "background": "room_night",
        "character": null,
        "next": "day3_night_pressure_yuna_6"
    },
    "day3_night_pressure_yuna_6": {
        "background": "room_night",
        "character": null,
        "next": "day3_night_pressure_yuna_7"
    },
    "day3_night_pressure_yuna_7": {
        "background": "room_night",
        "character": null,
        "next": "day3_night_pressure_yuna_8"
    },
    "day3_night_pressure_yuna_8": {
        "background": "room_night",
        "character": null,
        "changeDay": 4,
        "changeSlot": "morning",
        "next": "day4_morning_start"
    },
    "day3_history_callback_18": {
        "character": null,
        "next": "day3_night_pressure_sea_7"
    },
    "day3_history_callback_19": {
        "character": null,
        "next": "day3_night_pressure_sea_10"
    },
    "day3_history_callback_20": {
        "character": null,
        "next": "day3_night_pressure_eunsu_7"
    },
    "day3_history_callback_21": {
        "character": null,
        "next": "day3_night_pressure_eunsu_10"
    },
    "day3_history_callback_22": {
        "character": null,
        "next": "day3_night_pressure_riin_5"
    },
    "day3_history_callback_23": {
        "character": null,
        "next": "day3_night_pressure_riin_10"
    },
    "day3_history_callback_24": {
        "character": null,
        "next": "day3_night_pressure_yuna_4"
    }
});
