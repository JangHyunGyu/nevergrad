/**
 * Day 5-4: Night - ★ ENDINGS ★
 *
 * 엔딩 분류 (7 endings):
 * A. TRUE END     - "졸업" — 증거 확보 + 유나 구출 + 비상구 탈출
 * B. ESCAPE END   - "도주" — 유나 구출 후 바로 탈출 (증거 불충분)
 * C. RESIST END   - "반항" — "같이 나가요, 선생님" 선택
 * D. CAGE END     - "새장" — "여기 남을게요" 선택 (은수/세아 변형)
 * E. FORGET END   - "망각" — "기억을 지워주세요" 선택
 * F. GHOST END    - "잔상" — 타이머 초과 → 설화 개입
 * G. COMPLICIT END - "공범" — 순응 기록 + 은수 호감도 50 이상 + Day 5의 명시적 동의
 */
if (typeof SCENARIO === 'undefined') var SCENARIO = {};
if (!SCENARIO[5]) SCENARIO[5] = {};

Object.assign(SCENARIO[5], {

    "day5_night_start": {
        skipTextFlags: ["route_true","route_escape","route_resist","route_forget","route_ghost","route_complicit","ending_bridge_true_done","ending_bridge_resist_done","ending_bridge_forget_done","ending_bridge_ghost_done","ending_bridge_true_farewell","caught_by_sea","caught_by_riin","stayed_with_sea","forced_forget","ghost_guided"],
        background: "black",
        bgm: null,
        character: null,
        stopSfx: true,
        clearFlags: ["high_eunsu_affinity", "high_sea_affinity", "high_seolhwa_affinity", "complicit_ready"],
        unskippable: true,
        next: "day5_night_affinity_check"
    },

    // ── 호감도 → 플래그 변환 (COMPLICIT END 조건) ──
    "day5_night_affinity_check": {
        character: null,
        affinityChar: "eunsu",
        affinityBranches: [
            { minAffinity: 50, next: "day5_night_set_high_affinity" },
            { minAffinity: -100, next: "day5_night_sea_affinity_check" }
        ]
    },
    "day5_night_set_high_affinity": {
        character: null,
        setFlags: ["high_eunsu_affinity"],
        next: "day5_night_sea_affinity_check"
    },
    "day5_night_sea_affinity_check": {
        character: null,
        affinityChar: "sea",
        affinityBranches: [
            { minAffinity: 50, next: "day5_night_set_high_sea_affinity" },
            { minAffinity: -100, next: "day5_night_seolhwa_affinity_check" }
        ]
    },
    "day5_night_set_high_sea_affinity": {
        character: null,
        setFlags: ["high_sea_affinity"],
        next: "day5_night_seolhwa_affinity_check"
    },
    "day5_night_complicit_eval": {
        "character": null,
        "branches": [
            {
                "condition": "route_complicit",
                "next": "day5_night_set_complicit_ready"
            }
        ],
        "next": "day5_night_routing"
    },
    "day5_night_set_complicit_ready": {
        character: null,
        setFlags: ["complicit_ready"],
        next: "day5_night_routing"
    },

    // ── 엔딩 라우터 ──
    "day5_night_routing": {
        "character": null,
        "branches": [
            {
                "condition": [
                    "stayed_with_sea"
                ],
                "next": "day5_ending_cage_sea_1"
            },
            {
                "condition": [
                    "stayed_with_eunsu"
                ],
                "next": "day5_ending_cage_eunsu_1"
            },
            {
                "condition": [
                    "route_complicit"
                ],
                "next": "day5_ending_complicit_1"
            },
            {
                "condition": [
                    "route_escape"
                ],
                "next": "day5_ending_escape_1"
            },
            {
                "condition": [
                    "forced_forget"
                ],
                "next": "day5_ending_forget_forced_1"
            },
            {
                "condition": [
                    "ghost_guided"
                ],
                "next": "day5_ending_ghost_guided_1"
            },
            {
                "condition": [
                    "ending_bridge_true_done"
                ],
                "next": "day5_ending_true_19"
            },
            {
                "condition": [
                    "ending_bridge_resist_done"
                ],
                "next": "day5_ending_resist_22"
            },
            {
                "condition": [
                    "ending_bridge_forget_done"
                ],
                "next": "day5_ending_forget_14"
            },
            {
                "condition": [
                    "ending_bridge_ghost_done"
                ],
                "next": "day5_ending_ghost_17"
            },
            {
                "condition": [
                    "route_true",
                    "has_evidence"
                ],
                "next": "day5_ending_true_1"
            },
            {
                "condition": [
                    "route_resist"
                ],
                "next": "day5_ending_resist_1"
            },
            {
                "condition": [
                    "route_forget"
                ],
                "next": "day5_ending_forget_1"
            },
            {
                "condition": [
                    "route_ghost"
                ],
                "next": "day5_ending_ghost_1"
            },
            {
                "condition": [
                    "broke_through_eunsu",
                    "escape_with_yuna",
                    "has_evidence"
                ],
                "next": "day5_ending_true_1"
            },
            {
                "condition": [
                    "broke_through_eunsu",
                    "escape_with_yuna"
                ],
                "next": "day5_ending_escape_1"
            },
            {
                "condition": [
                    "chose_together"
                ],
                "next": "day5_ending_resist_1"
            },
            {
                "condition": [
                    "chose_forget"
                ],
                "next": "day5_ending_forget_1"
            },
            {
                "condition": [
                    "timer_expired"
                ],
                "next": "day5_ending_ghost_1"
            },
            {
                "condition": [],
                "next": "day5_ending_forget_1"
            }
        ]
    },

    // ── 붙잡힘 후 강제 망각 진입 ──
    "day5_ending_forget_forced_1": {
        background: "basement",
        bgm: null,
        character: null,
        unskippable: true,
        next: "day5_ending_forget_forced_2"
    },
    "day5_ending_forget_forced_2": {
        character: "riin_pain",
        unskippable: true,
        next: "day5_ending_forget_forced_3"
    },
    "day5_ending_forget_forced_3": {
        character: "riin_pain",
        unskippable: true,
        next: "day5_ending_forget_forced_4"
    },
    "day5_ending_forget_forced_4": {
        character: null,
        unskippable: true,
        next: "day5_ending_forget_10"
    },

    // ── 붙잡힘 후 설화가 밀어 올린 탈출 ──
    "day5_ending_ghost_guided_1": {
        background: "emergency_exit",
        bgm: "ending_ghost.mp3",
        character: null,
        unskippable: true,
        next: "day5_ending_ghost_guided_2"
    },
    "day5_ending_ghost_guided_2": {
        character: "seolhwa_fading",
        unskippable: true,
        next: "day5_ending_ghost_guided_3"
    },
    "day5_ending_ghost_guided_3": {
        character: null,
        unskippable: true,
        next: "day5_ending_ghost_guided_4"
    },
    "day5_ending_ghost_guided_4": {
        character: "seolhwa_fading",
        unskippable: true,
        next: "day5_ending_ghost_guided_5"
    },
    "day5_ending_ghost_guided_5": {
        character: null,
        unskippable: true,
        next: "day5_ending_ghost_17"
    },

    // ══════════════════════════════════════════
    // A. TRUE END — "졸업"
    // ══════════════════════════════════════════
    "day5_ending_true_1": {
        background: "corridor_emergency",
        bgm: "ending_hope.mp3",
        character: "eunsu_syringe",
        unskippable: true,
        next: "day5_ending_true_2"
    },
    "day5_ending_true_2": {
        character: "eunsu_syringe",
        unskippable: true,
        next: "day5_ending_true_3"
    },
    "day5_ending_true_3": {
        character: "eunsu_syringe",
        unskippable: true,
        next: "day5_ending_true_4"
    },
    "day5_ending_true_4": {
        character: null,
        unskippable: true,
        next: "day5_ending_true_5"
    },
    "day5_ending_true_5": {
        background: "emergency_stair_night",
        character: null,
        unskippable: true,
        next: "day5_ending_true_6"
    },
    "day5_ending_true_6": {
        character: null,
        background: "emergency_stair_night",
        unskippable: true,
        next: "day5_ending_true_7"
    },
    "day5_ending_true_7": {
        character: "seolhwa_fading",
        next: "day5_ending_true_8"
    },
    "day5_ending_true_8": {
        character: "seolhwa_fading",
        unskippable: true,
        next: "day5_ending_true_9"
    },
    "day5_ending_true_9": {
        character: null,
        unskippable: true,
        next: "day5_ending_true_10"
    },
    "day5_ending_true_10": {
        character: "seolhwa_sad",
        charOpacity: 0.9,
        unskippable: true,
        next: "day5_ending_true_11"
    },
    "day5_ending_true_11": {
        charOpacity: 0.45,
        character: "seolhwa_smile",
        unskippable: true,
        next: "day5_ending_true_12"
    },
    "day5_ending_true_12": {
        character: "seolhwa_sad",
        charOpacity: 0.9,
        unskippable: true,
        next: "day5_ending_true_13"
    },
    "day5_ending_true_13": {
        character: "seolhwa_sad",
        charOpacity: 0.9,
        unskippable: true,
        next: "day5_ending_true_14"
    },
    "day5_ending_true_14": {
        character: "seolhwa_fading",
        unskippable: true,
        next: "day5_ending_true_14a"
    },
    // 문 안쪽의 은수와 문 밖의 주인공·유나를 분리한다.
    "day5_ending_true_14a": {
        "character": null,
        "unskippable": true,
        "next": "day5_ending_true_14b"
    },
    // 설화는 주인공에게만 보인다.
    "day5_ending_true_14b": {
        "character": null,
        "unskippable": true,
        "next": "day5_ending_true_15"
    },
    "day5_ending_true_15": {
        timeOfDay: "night",
        character: "seolhwa_sad",
        charOpacity: 0.9,
        next: "day5_ending_true_voice_check"
    },
    "day5_ending_true_16": {
        character: "seolhwa_smile",
        timeOfDay: "night",
        charOpacity: 0.9,
        next: "day5_ending_true_17"
    },
    "day5_ending_true_17": {
        timeOfDay: "night",
        character: null,
        branches: [{ condition: "ending_bridge_true_farewell", next: "day5_after_true_12" }],
        next: "day5_ending_true_18"
    },
    "day5_ending_true_18": {
        timeOfDay: "night",
        character: null,
        next: "day5_ending_true_19"
    },
    "day5_ending_true_19": {
        timeOfDay: "night",
        background: "emergency_stair_night",
        bgm: "ending_hope.mp3",
        character: null,
        unskippable: true,
        next: "day5_ending_true_20"
    },
    "day5_ending_true_20": {
        timeOfDay: "night",
        character: null,
        next: "day5_ending_true_21"
    },
    "day5_ending_true_21": {
        timeOfDay: "night",
        character: null,
        next: "day5_ending_true_21a"
    },
    "day5_ending_true_21a": {
        timeOfDay: "night",
        character: null,
        glitch: { noise: true, noiseDuration: 300 },
        unskippable: true,
        next: "day5_ending_true_22"
    },
    "day5_ending_true_22": {
        character: "yuna_weak",
        timeOfDay: "night",
        next: "day5_ending_true_23"
    },
    "day5_ending_true_23": {
        character: "yuna_weak",
        timeOfDay: "night",
        next: "day5_ending_true_24"
    },
    // ── 에필로그 / 3개월 후 ──
    "day5_ending_true_24": {
        character: "yuna_injured_determined",
        timeOfDay: "night",
        background: "emergency_stair_night",
        fadeOut: false,
        unskippable: true,
        next: "day5_ending_true_25"
    },
    "day5_ending_true_25": {
        character: "yuna_determined",
        timeOfDay: "night",
        background: "emergency_stair_night",
        unskippable: true,
        next: "day5_ending_true_26"
    },
    "day5_ending_true_26": {
        timeOfDay: null,
        background: "news_article",
        character: null,
        unskippable: true,
        next: "day5_ending_true_27"
    },
    "day5_ending_true_27": {
        timeOfDay: null,
        character: null,
        unskippable: true,
        next: "day5_ending_true_riin_check"
    },
    "day5_ending_true_28": {
        character: null,
        background: "ending_true",
        unskippable: true,
        next: "day5_ending_true_29"
    },
    "day5_ending_true_29": {
        timeOfDay: null,
        character: null,
        next: "day5_ending_true_30"
    },
    "day5_ending_true_30": {
        timeOfDay: null,
        character: null,
        next: "day5_ending_true_memory_check"
    },
    "day5_ending_true_31": {
        timeOfDay: null,
        character: null,
        next: "day5_ending_true_32"
    },
    "day5_ending_true_32": {
        timeOfDay: null,
        character: null,
        next: "day5_ending_true_title"
    },
    "day5_ending_true_title": {
        timeOfDay: null,
        background: "ending_true_dawn",
        character: null,
        endingTitle: "TRUE END",
        endingSubtitle: "day5_ending_true_subtitle",
        unskippable: true,
        metaEffect: "graduationSlots",
        glitch: { endingCreditSaveUI: "TRUE" },
        next: "day5_postcredit_1"
    },

    // ══════════════════════════════════════════
    // ★ 보너스/NG+ 전용: 연구소 서버 파일
    // TRUE END 직후 자동 재생 금지. 감정선은 이사회 포스트크레딧에서 종료한다.
    // Cupid 플레이어: cycle_01.zip [정상] + PREVIEW 선택지
    // 비플레이어: cycle_01.zip [손상됨]
    // ══════════════════════════════════════════
    "day5_xover_server_1": {
        background: "black",
        bgm: null,
        character: null,
        unskippable: true,
        setFlags: ["postgame_bonus_server"],
        typingSpeed: 40,
        next: "day5_xover_server_2"
    },
    "day5_xover_server_2": {
        character: null,
        typingSpeed: 40,
        next: "day5_xover_server_3"
    },
    // 분기: Cupid 플레이 여부에 따라 cycle_01 상태 다름
    "day5_xover_server_3": {
        character: null,
        condition: "cupid_played",
        fallback: "day5_xover_server_3_damaged",
        typingSpeed: 40,
        next: "day5_xover_server_4"
    },
    // Cupid 비플레이어: cycle_01 [손상됨]
    "day5_xover_server_3_damaged": {
        character: null,
        typingSpeed: 40,
        next: "day5_xover_server_preview_choice"
    },
    // Cupid 플레이어: cycle_01 [정상] → PREVIEW 선택지
    "day5_xover_server_4": {
        character: null,
        typingSpeed: 40,
        next: "day5_xover_server_preview_choice"
    },
    "day5_xover_server_preview_choice": {
        "character": null,
        "choices": [
            {
                "next": "day5_xover_preview_1"
            },
            {
                "next": "day5_archive_cycle07_1"
            },
            {
                "next": "day5_archive_cycle12_1"
            },
            {
                "next": "day5_xover_server_end"
            }
        ]
    },
    // PREVIEW 실행 — Cupid Day 1 오프닝 연출
    "day5_xover_preview_1": {
        timeOfDay: "morning",
        background: "cherry_blossom",
        bgm: "spring_bright.mp3",
        character: null,
        unskippable: true,
        next: "day5_xover_preview_2"
    },
    "day5_xover_preview_2": {
        timeOfDay: "morning",
        character: null,
        next: "day5_xover_preview_3"
    },
    "day5_xover_preview_3": {
        timeOfDay: "morning",
        character: null,
        next: "day5_xover_preview_4"
    },
    "day5_xover_preview_4": {
        timeOfDay: "morning",
        character: null,
        next: "day5_xover_preview_heroine"
    },
    // ★ Cupid 공략 히로인 표시 (cupid_heroine별 분기)
    "day5_xover_preview_heroine": {
        character: null,
        dynamicData: true,
        typingSpeed: 30,
        next: "day5_xover_preview_5"
    },
    // cycle_01 표시 + 페이드아웃
    "day5_xover_preview_5": {
        timeOfDay: "morning",
        character: null,
        glitch: { noise: true, noiseDuration: 500 },
        unskippable: true,
        setFlags: ["xover_preview_played"],
        next: "day5_xover_server_preview_choice"
    },
    "day5_xover_server_end": {
        background: "black",
        bgm: null,
        character: null,
        unskippable: true,
        next: "day5_observer_1"
    },

    // ── 포스트 크레딧 ──
    "day5_postcredit_1": {
        background: "black",
        bgm: null,
        character: null,
        glitch: { noise: true },
        typingSpeed: 80,
        unskippable: true,
        next: "day5_postcredit_2"
    },
    "day5_postcredit_2": {
        character: null,
        next: "day5_postcredit_3"
    },
    "day5_postcredit_3": {
        character: null,
        typingSpeed: 60,
        next: "day5_postcredit_4"
    },
    "day5_postcredit_4": {
        character: null,
        next: "day5_postcredit_5"
    },
    "day5_postcredit_5": {
        character: null,
        next: "day5_postcredit_6"
    },
    "day5_postcredit_6": {
        character: null,
        next: "day5_postcredit_7"
    },
    "day5_postcredit_7": {
        character: null,
        glitch: { heavyGlitch: true },
        typingSpeed: 100,
        unskippable: true,
        next: "day5_postcredit_8"
    },
    "day5_postcredit_8": {
        character: null,
        next: "day5_postcredit_end"
    },
    "day5_postcredit_end": {
        character: null,
        branches: [
            { condition: "postgame_bonus_server", next: "day5_xover_server_1" },
            { condition: "postgame_bonus_log", next: "day5_observer_1" }
        ],
        next: null
    },

    // ══════════════════════════════════════════
    // ★ 보너스/NG+ 전용 플레이 로그 분석
    // ══════════════════════════════════════════
    "day5_observer_1": {
        background: "black",
        bgm: null,
        character: null,
        unskippable: true,
        setFlags: ["postgame_bonus_log"],
        typingSpeed: 80,
        next: "day5_observer_2"
    },
    "day5_observer_2": {
        character: null,
        autoAdvance: true,
        autoAdvanceDelay: 3000,
        next: "day5_observer_3"
    },
    "day5_observer_3": {
        character: null,
        typingSpeed: 100,
        next: "day5_observer_4"
    },
    "day5_observer_4": {
        textPace: "document",
        character: null,
        monospace: true,
        typingSpeed: 30,
        next: "day5_observer_5"
    },
    "day5_observer_5": {
        textPace: "document",
        character: null,
        next: "day5_observer_6"
    },
    "day5_observer_6": {
        textPace: "document",
        character: null,
        monospace: true,
        typingSpeed: 20,
        dynamicData: true,
        next: "day5_observer_7"
    },
    "day5_observer_7": {
        textPace: "document",
        character: null,
        autoAdvance: true,
        autoAdvanceDelay: 2000,
        next: "day5_observer_8"
    },
    "day5_observer_8": {
        textPace: "document",
        character: null,
        monospace: true,
        typingSpeed: 25,
        dynamicData: true,
        next: "day5_observer_cupid_check"
    },
    // ★ Cupid + NG+ 플레이어에게만 추가 행 노출 (보너스 레이어)
    "day5_observer_cupid_check": {
        character: null,
        condition: ["cupid_played", "new_game_plus"],
        fallback: "day5_observer_9",
        next: "day5_observer_cupid_extra"
    },
    "day5_observer_cupid_extra": {
        character: null,
        monospace: true,
        typingSpeed: 25,
        dynamicData: true,
        autoAdvance: true,
        autoAdvanceDelay: 6000,
        next: "day5_observer_9"
    },
    "day5_observer_9": {
        character: null,
        autoAdvance: true,
        autoAdvanceDelay: 5000,
        next: "day5_observer_10"
    },
    "day5_observer_10": {
        character: null,
        typingSpeed: 100,
        next: "day5_observer_11"
    },
    "day5_observer_11": {
        character: null,
        choices: [
            // 종료 씬: next가 없으므로 returnToTitle로 타이틀 복귀 오버레이를 띄운다 (검은 화면 데드엔드 방지)
            { next: null, returnToTitle: true, setFlags: ["observer_graduated"] },
            { next: null, returnToTitle: true, setFlags: ["observer_stayed"] }
        ]
    },

    // ══════════════════════════════════════════
    // B. ESCAPE END — "도주"
    // ══════════════════════════════════════════
    "day5_ending_escape_1": {
        character: "yuna_weak",
        background: "school_fence_dawn",
        bgm: "ending_melancholy.mp3",
        unskippable: true,
        next: "day5_ending_escape_2"
    },
    "day5_ending_escape_2": {
        timeOfDay: "dawn",
        character: null,
        next: "day5_ending_escape_3"
    },
    "day5_ending_escape_3": {
        timeOfDay: "dawn",
        character: null,
        next: "day5_ending_escape_4"
    },
    "day5_ending_escape_4": {
        character: "yuna_scared",
        timeOfDay: "dawn",
        next: "day5_ending_escape_5"
    },
    "day5_ending_escape_5": {
        timeOfDay: "dawn",
        character: null,
        next: "day5_ending_escape_6"
    },
    "day5_ending_escape_6": {
        character: null,
        background: "dawn_road",
        next: "day5_ending_escape_7"
    },
    "day5_ending_escape_7": {
        timeOfDay: "dawn",
        character: null,
        next: "day5_ending_escape_8"
    },
    "day5_ending_escape_8": {
        timeOfDay: "dawn",
        character: null,
        next: "day5_ending_escape_9"
    },
    "day5_ending_escape_9": {
        timeOfDay: "dawn",
        character: "yuna_normal",
        next: "day5_ending_escape_10"
    },
    "day5_ending_escape_10": {
        timeOfDay: "dawn",
        character: null,
        next: "day5_ending_escape_11"
    },
    "day5_ending_escape_11": {
        timeOfDay: "dawn",
        character: null,
        next: "day5_ending_escape_12"
    },
    "day5_ending_escape_12": {
        timeOfDay: "dawn",
        character: null,
        glitch: { noise: true },
        unskippable: true,
        next: "day5_ending_escape_13"
    },
    // ── 에필로그 ──
    "day5_ending_escape_13": {
        character: null,
        background: "ending_escape",
        fadeIn: true,
        unskippable: true,
        next: "day5_ending_escape_riin_check"
    },
    "day5_ending_escape_14": {
        timeOfDay: null,
        character: null,
        next: "day5_ending_escape_15"
    },
    "day5_ending_escape_15": {
        "timeOfDay": null,
        "character": null,
        "next": "day5_ending_escape_epilogue_1"
    },
    "day5_ending_escape_title": {
        timeOfDay: null,
        background: "ending_escape",
        character: null,
        endingTitle: "ESCAPE END",
        endingSubtitle: "day5_ending_escape_subtitle",
        unskippable: true,
        metaEffect: "escapeSlot",
        glitch: { endingCreditSaveUI: "ESCAPE" },
        next: null
    },

    // ══════════════════════════════════════════
    // C. RESIST END — "반항"
    // ══════════════════════════════════════════
    "day5_ending_resist_1": {
        character: "eunsu_shocked",
        background: "corridor_emergency",
        bgm: "ending_bittersweet.mp3",
        unskippable: true,
        next: "day5_ending_resist_2"
    },
    "day5_ending_resist_2": {
        character: null,
        next: "day5_ending_resist_3"
    },
    "day5_ending_resist_3": {
        character: "eunsu_serious",
        next: "day5_ending_resist_4"
    },
    "day5_ending_resist_4": {
        character: "eunsu_serious",
        next: "day5_ending_resist_5"
    },
    "day5_ending_resist_5": {
        character: "eunsu_serious",
        next: "day5_ending_resist_6"
    },
    "day5_ending_resist_6": {
        character: null,
        next: "day5_ending_resist_7"
    },
    "day5_ending_resist_7": {
        characters: { center: "eunsu_shaking", right: "seolhwa_fading" },
        character: null,
        unskippable: true,
        next: "day5_ending_resist_8"
    },
    "day5_ending_resist_8": {
        character: "seolhwa_fading",
        unskippable: true,
        next: "day5_ending_resist_9"
    },
    "day5_ending_resist_9": {
        character: "eunsu_shaking",
        unskippable: true,
        next: "day5_ending_resist_10"
    },
    "day5_ending_resist_10": {
        character: "eunsu_shaking",
        unskippable: true,
        next: "day5_ending_resist_11"
    },
    "day5_ending_resist_11": {
        "character": "eunsu_shaking",
        "next": "day5_ending_resist_12"
    },
    "day5_ending_resist_12": {
        "character": "eunsu_shaking",
        "next": "day5_ending_resist_13"
    },
    "day5_ending_resist_13": {
        "character": "eunsu_shaking",
        "next": "day5_ending_resist_14"
    },
    "day5_ending_resist_14": {
        character: "eunsu_shaking",
        next: "day5_ending_resist_15"
    },
    "day5_ending_resist_15": {
        character: "eunsu_shaking",
        next: "day5_ending_resist_16"
    },
    "day5_ending_resist_16": {
        character: null,
        next: "day5_ending_resist_17"
    },
    "day5_ending_resist_17": {
        character: "eunsu_shaking",
        next: "day5_ending_resist_18"
    },
    "day5_ending_resist_18": {
        character: "eunsu_crying",
        unskippable: true,
        next: "day5_ending_resist_18a"
    },
    "day5_ending_resist_18a": {
        character: "eunsu_shaking",
        next: "day5_ending_resist_18b"
    },
    "day5_ending_resist_18b": {
        character: "eunsu_shaking",
        next: "day5_ending_resist_18c"
    },
    "day5_ending_resist_18c": {
        character: "eunsu_crying",
        next: "day5_ending_resist_18d"
    },
    "day5_ending_resist_18d": {
        character: "eunsu_crying",
        next: "day5_ending_resist_19"
    },
    "day5_ending_resist_19": {
        character: "eunsu_crying",
        next: "day5_ending_resist_20"
    },
    "day5_ending_resist_20": {
        character: "eunsu_crying",
        next: "day5_ending_resist_21"
    },
    "day5_ending_resist_21": {
        character: null,
        next: "day5_ending_resist_22"
    },
    "day5_ending_resist_22": {
        background: "ending_resist",
        bgm: "ending_bittersweet.mp3",
        character: null,
        unskippable: true,
        next: "day5_ending_resist_23"
    },
    "day5_ending_resist_23": {
        timeOfDay: null,
        character: null,
        next: "day5_ending_resist_24"
    },
    "day5_ending_resist_24": {
        "timeOfDay": null,
        "background": "faculty_office",
        "character": null,
        "next": "day5_ending_resist_epilogue_1"
    },
    "day5_ending_resist_title": {
        timeOfDay: null,
        background: "ending_resist",
        character: null,
        endingTitle: "RESIST END",
        endingSubtitle: "day5_ending_resist_subtitle",
        unskippable: true,
        metaEffect: "resistSlot",
        glitch: { endingCreditSaveUI: "RESIST" },
        next: null
    },

    // ══════════════════════════════════════════
    // D. CAGE END — "새장" (은수 변형)
    // ══════════════════════════════════════════
    "day5_ending_cage_eunsu_1": {
        character: "eunsu_gentle",
        background: "classroom",
        bgm: "ending_dark.mp3",
        sfx: "sfx_door_slam.mp3",
        unskippable: true,
        next: "day5_ending_cage_eunsu_2"
    },
    "day5_ending_cage_eunsu_2": {
        character: "eunsu_close",
        next: "day5_ending_cage_eunsu_3"
    },
    "day5_ending_cage_eunsu_3": {
        character: "eunsu_smile",
        next: "day5_ending_cage_eunsu_4"
    },
    "day5_ending_cage_eunsu_4": {
        character: "eunsu_smile",
        next: "day5_ending_cage_eunsu_5"
    },
    "day5_ending_cage_eunsu_5": {
        character: null,
        fadeOut: true,
        unskippable: true,
        next: "day5_ending_cage_eunsu_6"
    },
    "day5_ending_cage_eunsu_6": {
        character: null,
        background: "classroom_afternoon",
        unskippable: true,
        next: "day5_ending_cage_eunsu_7"
    },
    "day5_ending_cage_eunsu_7": {
        timeOfDay: "sunset",
        character: null,
        next: "day5_ending_cage_eunsu_8"
    },
    "day5_ending_cage_eunsu_8": {
        timeOfDay: "sunset",
        character: null,
        next: "day5_ending_cage_eunsu_9"
    },
    "day5_ending_cage_eunsu_9": {
        timeOfDay: "sunset",
        character: null,
        next: "day5_ending_cage_eunsu_10"
    },
    "day5_ending_cage_eunsu_10": {
        timeOfDay: "sunset",
        character: null,
        next: "day5_ending_cage_eunsu_11"
    },
    "day5_ending_cage_eunsu_11": {
        "timeOfDay": "sunset",
        "character": null,
        "next": "day5_ending_cage_eunsu_epilogue_1"
    },
    // ── CAGE END — "새장" (세아 변형) ──
    "day5_ending_cage_sea_1": {
        character: "sea_vulnerable",
        background: "corridor",
        bgm: "ending_dark.mp3",
        unskippable: true,
        next: "day5_ending_cage_sea_2"
    },
    "day5_ending_cage_sea_2": {
        character: "sea_hurt",
        next: "day5_ending_cage_sea_3"
    },
    "day5_ending_cage_sea_3": {
        character: "sea_broken_smile",
        next: "day5_ending_cage_sea_4"
    },
    "day5_ending_cage_sea_4": {
        character: "sea_cry",
        next: "day5_ending_cage_sea_5"
    },
    "day5_ending_cage_sea_5": {
        character: null,
        fadeOut: true,
        unskippable: true,
        next: "day5_ending_cage_sea_6"
    },
    "day5_ending_cage_sea_6": {
        background: "ending_cage_sea",
        character: null,
        unskippable: true,
        next: "day5_ending_cage_sea_7"
    },
    "day5_ending_cage_sea_7": {
        timeOfDay: null,
        background: "ending_cage_sea",
        character: null,
        next: "day5_ending_cage_sea_8"
    },
    "day5_ending_cage_sea_8": {
        timeOfDay: null,
        background: "ending_cage_sea",
        character: null,
        next: "day5_ending_cage_sea_9"
    },
    "day5_ending_cage_sea_9": {
        "timeOfDay": null,
        "background": "ending_cage_sea",
        "character": null,
        "next": "day5_ending_cage_sea_epilogue_1"
    },
    // ── CAGE END 공통 타이틀 + 루프 ──
    // 게임이 끝나지 않는다. 엔딩 크레딧이 뜨지 않는다.
    // 화면이 어두워졌다 밝아지며 "Day 1"이 반복된다.
    "day5_ending_cage_title": {
        timeOfDay: null,
        background: "ending_cage",
        character: null,
        endingTitle: "CAGE END",
        endingSubtitle: "day5_ending_cage_subtitle",
        unskippable: true,
        glitch: { endingCreditSaveUI: "CAGE" },
        next: "day5_cage_loop"
    },
    "day5_cage_loop": {
        timeOfDay: "morning",
        background: "classroom",
        bgm: "spring_bright.mp3",
        character: null,
        cageLoop: true,
        // ── 메타 연출 강화 ──
        // 2nd repeat: subtle changes
        //   - 세아 대사 타이밍 0.1초 빨라짐
        //   - 은수 미소 longer duration
        //   - 설화 자리에 빈 교복 (주인 없는)
        // 3rd repeat: 0.5초간 텍스트 플래시
        //   "처리 기록: 피험자 잔류 확인. 내부 체류 지속."
        // 5th repeat: 은수가 카메라/플레이어를 정면으로 본다
        //   "...아직 보고 계시네요." → 화면 꺼짐
        cageRepeatEffects: {
            2: {
                seaDialogTimingOffset: -100,
                eunsuSmileDurationMultiplier: 1.5,
                seolhwaSeatOverride: "empty_uniform"
            },
            3: {
                flashText: {
                    ko: "처리 기록: 피험자 잔류 확인. 내부 체류 지속.",
                    en: "Processing record: subject containment confirmed. Internal stay continuing.",
                    ja: "処理記録: 被験者の残留を確認。内部滞在を継続。",
                    es: "Registro de proceso: permanencia del sujeto confirmada. Estancia interna continua.",
                    fr: "Journal de traitement : maintien du sujet confirme. Sejour interne en cours.",
                    de: "Verarbeitungsprotokoll: Verbleib des Subjekts bestaetigt. Interner Aufenthalt wird fortgesetzt.",
                    pt: "Registro de processamento: permanencia do sujeito confirmada. Estadia interna continua.",
                    zh: "处理记录：确认受试者滞留。持续在内部停留。",
                    "zh-tw": "處理紀錄：確認受試者滯留。持續在內部停留。"
                },
                flashDuration: 500
            },
            5: {
                eunsuBreaksFourthWall: true,
                eunsuLine: {
                    ko: "아직 보고 계시네요.",
                    en: "...You are still watching.",
                    ja: "...まだ見ているんですね。",
                    es: "...Todavia estas mirando.",
                    fr: "...Vous regardez encore.",
                    de: "...Sie sehen immer noch zu.",
                    pt: "...Voce ainda esta assistindo.",
                    zh: "您还在看着呢。",
                    "zh-tw": "您還在看著呢。"
                },
                screenBlackout: true
            }
        },
        // ── 세아 변형 (CAGE 세아 루트) ──
        // 매 반복마다 도시락 반찬이 줄어든다
        // 5th repeat: 빈 도시락통
        //   "...이번에도 안 나갔네."
        //   "당신도 안 보내주는 거예요?"
        seaCageVariants: {
            lunchboxDegrade: true,
            5: {
                emptyLunchbox: true,
                seaLines: [
                    {
                        ko: "이번에도 안 나갔네.",
                        en: "...You did not leave this time either.",
                        ja: "...今回も出ていかなかったね。",
                        es: "...Esta vez tampoco saliste.",
                        fr: "...Tu n'es pas parti cette fois non plus.",
                        de: "...Diesmal bist du auch nicht gegangen.",
                        pt: "...Voce tambem nao foi embora desta vez.",
                        zh: "这次你也没有离开呢。",
                        "zh-tw": "這次你也沒有離開呢。"
                    },
                    {
                        ko: "이번에도 못 나가게 할 거예요?",
                        en: "Are you not letting them go either?",
                        ja: "あなたも行かせてくれないの?",
                        es: "Tu tampoco los vas a dejar ir?",
                        fr: "Toi non plus, tu ne les laisses pas partir ?",
                        de: "Laesst du sie auch nicht gehen?",
                        pt: "Voce tambem nao vai deixar ir?",
                        zh: "这次也不打算放他们走吗？",
                        "zh-tw": "這次也不打算放他們走嗎？"
                    }
                ]
            }
        }
    },

    // ══════════════════════════════════════════
    // E. FORGET END — "망각"
    // ══════════════════════════════════════════
    "day5_ending_forget_1": {
        background: "emergency_exit",
        bgm: null,
        character: null,
        unskippable: true,
        next: "day5_ending_forget_2"
    },
    "day5_ending_forget_2": {
        character: "eunsu_syringe",
        next: "day5_ending_forget_3"
    },
    "day5_ending_forget_3": {
        character: "eunsu_cold",
        next: "day5_ending_forget_4"
    },
    "day5_ending_forget_4": {
        character: null,
        next: "day5_ending_forget_5"
    },
    "day5_ending_forget_5": {
        character: null,
        next: "day5_ending_forget_6"
    },
    "day5_ending_forget_6": {
        character: null,
        next: "day5_ending_forget_7"
    },
    "day5_ending_forget_7": {
        character: "eunsu_shaking",
        next: "day5_ending_forget_8"
    },
    "day5_ending_forget_8": {
        character: "eunsu_crying",
        next: "day5_ending_forget_9"
    },
    "day5_ending_forget_9": {
        character: null,
        next: "day5_ending_forget_10"
    },
    "day5_ending_forget_10": {
        character: "seolhwa_fading",
        next: "day5_ending_forget_11"
    },
    "day5_ending_forget_11": {
        character: "seolhwa_fading",
        next: "day5_ending_forget_12"
    },
    "day5_ending_forget_12": {
        character: "seolhwa_fading",
        glitch: { heavyGlitch: true },
        unskippable: true,
        next: "day5_ending_forget_13"
    },
    // ── 화이트아웃 후 새 아침 ──
    "day5_ending_forget_13": {
        timeOfDay: null,
        character: null,
        background: "white",
        fadeOut: true,
        unskippable: true,
        next: "day5_ending_forget_14"
    },
    "day5_ending_forget_14": {
        "character": null,
        "background": "room_morning",
        "bgm": "morning_peaceful.mp3",
        "unskippable": true,
        "next": "day5_ending_forget_15"
    },
    "day5_ending_forget_15": {
        timeOfDay: "morning",
        background: "room_morning",
        character: null,
        next: "day5_ending_forget_16"
    },
    "day5_ending_forget_16": {
        character: null,
        next: "day5_ending_forget_17"
    },
    "day5_ending_forget_17": {
        character: null,
        next: "day5_ending_forget_18"
    },
    "day5_ending_forget_18": {
        character: null,
        next: "day5_ending_forget_19"
    },
    "day5_ending_forget_19": {
        timeOfDay: "morning",
        background: "school_gate",
        character: "eunsu_smile",
        unskippable: true,
        next: "day5_ending_forget_20"
    },
    "day5_ending_forget_20": {
        timeOfDay: "morning",
        character: "eunsu_smile",
        next: "day5_ending_forget_21"
    },
    "day5_ending_forget_21": {
        timeOfDay: "morning",
        character: "eunsu_smile",
        next: "day5_ending_forget_22"
    },
    "day5_ending_forget_22": {
        timeOfDay: "morning",
        character: "eunsu_smile",
        background: "school_gate",
        unskippable: true,
        next: "day5_ending_forget_sea_branch"
    },
    // ── 세아 호감도 MAX 분기 ──
    "day5_ending_forget_sea_branch": {
        character: null,
        affinityChar: "sea",
        affinityBranches: [
            { minAffinity: 50, next: "day5_ending_forget_sea_1" },
            { minAffinity: -100, next: "day5_ending_forget_epilogue_1" }
        ]
    },
    "day5_ending_forget_sea_1": {
        timeOfDay: "morning",
        background: "school_gate",
        character: "sea_smile",
        unskippable: true,
        next: "day5_ending_forget_sea_2"
    },
    "day5_ending_forget_sea_2": {
        timeOfDay: "morning",
        character: "sea_smile",
        next: "day5_ending_forget_sea_3"
    },
    "day5_ending_forget_sea_3": {
        timeOfDay: "morning",
        character: null,
        next: "day5_ending_forget_epilogue_1"
    },
    "day5_ending_forget_title": {
        timeOfDay: null,
        background: "ending_forget",
        character: null,
        endingTitle: "FORGET END",
        endingSubtitle: "day5_ending_forget_subtitle",
        unskippable: true,
        metaEffect: "forgetSlot",
        glitch: { endingCreditSaveUI: "FORGET" },
        next: null
    },

    // ══════════════════════════════════════════
    // F. GHOST END — "잔상"
    // ══════════════════════════════════════════
    "day5_ending_ghost_1": {
        background: "emergency_exit",
        bgm: "ending_ghost.mp3",
        sfx: "sfx_whisper.mp3",
        character: null,
        unskippable: true,
        glitch: { heavyGlitch: true },
        next: "day5_ending_ghost_2"
    },
    "day5_ending_ghost_2": {
        character: "eunsu_obsessed",
        unskippable: true,
        next: "day5_ending_ghost_3"
    },
    "day5_ending_ghost_3": {
        character: "seolhwa_fading",
        unskippable: true,
        next: "day5_ending_ghost_4"
    },
    "day5_ending_ghost_4": {
        character: "seolhwa_fading",
        unskippable: true,
        next: "day5_ending_ghost_5"
    },
    "day5_ending_ghost_5": {
        character: "seolhwa_fading",
        unskippable: true,
        next: "day5_ending_ghost_6"
    },
    "day5_ending_ghost_6": {
        character: "seolhwa_fading",
        unskippable: true,
        next: "day5_ending_ghost_7"
    },
    "day5_ending_ghost_7": {
        character: "seolhwa_fading",
        unskippable: true,
        next: "day5_ending_ghost_8"
    },
    "day5_ending_ghost_8": {
        character: "seolhwa_fading",
        unskippable: true,
        next: "day5_ending_ghost_9"
    },
    "day5_ending_ghost_9": {
        character: "seolhwa_fading",
        unskippable: true,
        next: "day5_ending_ghost_10"
    },
    "day5_ending_ghost_10": {
        character: "seolhwa_fading",
        unskippable: true,
        next: "day5_ending_ghost_11"
    },
    "day5_ending_ghost_11": {
        character: null,
        unskippable: true,
        next: "day5_ending_ghost_12"
    },
    "day5_ending_ghost_12": {
        character: null,
        unskippable: true,
        next: "day5_ending_ghost_13"
    },
    "day5_ending_ghost_13": {
        charOpacity: 0.45,
        background: "emergency_stair_night",
        character: "seolhwa_smile",
        unskippable: true,
        next: "day5_ending_ghost_14"
    },
    "day5_ending_ghost_14": {
        character: "seolhwa_fading",
        unskippable: true,
        next: "day5_ending_ghost_15"
    },
    "day5_ending_ghost_15": {
        character: null,
        unskippable: true,
        next: "day5_ending_ghost_16"
    },
    // ── 에필로그 ──
    "day5_ending_ghost_16": {
        character: null,
        background: "school_night",
        bgm: "ending_melancholy.mp3",
        stopSfx: "sfx_whisper.mp3",
        unskippable: true,
        next: "day5_ending_ghost_17"
    },
    "day5_ending_ghost_17": {
        background: "ending_ghost",
        bgm: "ending_melancholy.mp3",
        character: null,
        unskippable: true,
        next: "day5_ending_ghost_18"
    },
    "day5_ending_ghost_18": {
        timeOfDay: null,
        character: null,
        next: "day5_ending_ghost_19"
    },
    "day5_ending_ghost_19": {
        timeOfDay: null,
        character: null,
        next: "day5_ending_ghost_20"
    },
    "day5_ending_ghost_20": {
        timeOfDay: null,
        character: null,
        next: "day5_ending_ghost_21"
    },
    "day5_ending_ghost_21": {
        timeOfDay: null,
        character: null,
        next: "day5_ending_ghost_22"
    },
    "day5_ending_ghost_22": {
        "timeOfDay": null,
        "character": null,
        "next": "day5_ending_ghost_epilogue_1"
    },
    "day5_ending_ghost_title": {
        timeOfDay: null,
        background: "ending_ghost",
        character: null,
        endingTitle: "GHOST END",
        endingSubtitle: "day5_ending_ghost_subtitle",
        unskippable: true,
        metaEffect: "ghostSlot",
        glitch: { endingCreditSaveUI: "GHOST" },
        next: null
    },

    // ══════════════════════════════════════════
    // G. COMPLICIT END — "공범" (숨겨진 엔딩)
    // ══════════════════════════════════════════
    "day5_ending_complicit_1": {
        character: "eunsu_cold",
        background: "office",
        bgm: "ending_dark.mp3",
        unskippable: true,
        next: "day5_ending_complicit_2"
    },
    "day5_ending_complicit_2": {
        character: "eunsu_cold",
        next: "day5_ending_complicit_3"
    },
    "day5_ending_complicit_3": {
        character: "eunsu_cold",
        next: "day5_ending_complicit_4"
    },
    "day5_ending_complicit_4": {
        character: null,
        next: "day5_ending_complicit_5"
    },
    "day5_ending_complicit_5": {
        character: null,
        next: "day5_ending_complicit_6"
    },
    "day5_ending_complicit_6": {
        character: "eunsu_dark",
        next: "day5_ending_complicit_7"
    },
    "day5_ending_complicit_7": {
        character: "eunsu_smile",
        next: "day5_ending_complicit_8"
    },
    "day5_ending_complicit_8": {
        character: null,
        autoAdvance: true,
        next: "day5_ending_complicit_8a"
    },
    "day5_ending_complicit_8a": {
        character: null,
        next: "day5_ending_complicit_8b"
    },
    "day5_ending_complicit_8b": {
        character: null,
        next: "day5_ending_complicit_sign"
    },
    // ★ 서명 인터랙션 — 유저가 직접 드래그/터치로 서명해야 진행
    // SCENARIO.md 5608: 짧고 날카로운 단일 진동 0.1초 (돌이킬 수 없음의 촉감)
    // SCENARIO.md 5640: 스크린샷 감지 '반응 없음' — 기록을 허용한다
    "day5_ending_complicit_sign": {
        character: null,
        unskippable: true,
        glitch: { requireSignature: true },
        next: "day5_ending_complicit_9"
    },
    "day5_ending_complicit_9": {
        background: "ending_complicit",
        character: null,
        next: "day5_ending_complicit_10"
    },
    "day5_ending_complicit_10": {
        timeOfDay: null,
        character: null,
        next: "day5_ending_complicit_11"
    },
    "day5_ending_complicit_11": {
        timeOfDay: null,
        character: null,
        fadeOut: true,
        unskippable: true,
        next: "day5_ending_complicit_12"
    },
    // ── 에필로그 ──
    "day5_ending_complicit_12": {
        timeOfDay: "morning",
        background: "school_gate_morning",
        bgm: null,
        character: null,
        unskippable: true,
        next: "day5_ending_complicit_13"
    },
    "day5_ending_complicit_13": {
        timeOfDay: "morning",
        character: null,
        next: "day5_ending_complicit_14"
    },
    "day5_ending_complicit_14": {
        timeOfDay: "morning",
        character: null,
        next: "day5_ending_complicit_15"
    },
    "day5_ending_complicit_15": {
        timeOfDay: "morning",
        character: null,
        next: "day5_ending_complicit_16"
    },
    "day5_ending_complicit_16": {
        timeOfDay: "morning",
        character: null,
        next: "day5_ending_complicit_17"
    },
    "day5_ending_complicit_17": {
        character: "eunsu_obsessed",
        timeOfDay: "morning",
        characters: { left: "eunsu_normal", right: "seolhwa_quiet" },
        background: "corridor",
        next: "day5_ending_complicit_18"
    },
    "day5_ending_complicit_18": {
        "timeOfDay": "morning",
        "character": null,
        "next": "day5_ending_complicit_epilogue_1"
    },
    "day5_ending_complicit_title": {
        timeOfDay: null,
        background: "ending_complicit",
        character: null,
        endingTitle: "COMPLICIT END",
        endingSubtitle: "day5_ending_complicit_subtitle",
        unskippable: true,
        glitch: {
            textReplace: {
                ko: { from: "졸업하지 못한 교실", to: "졸업시키지 않는 교실" },
                en: { from: "The Classroom That Never Graduates", to: "The Classroom That Refuses Graduation" },
                ja: { from: "卒業できない教室", to: "卒業させない教室" },
                es: { from: "El Aula Sin Graduación", to: "El aula que no deja graduarse" },
                fr: { from: "La classe sans diplôme", to: "La classe qui refuse le diplome" },
                de: { from: "Das Klassenzimmer ohne Abschluss", to: "Das Klassenzimmer, das keinen Abschluss erlaubt" },
                pt: { from: "A Sala de Aula Sem Formatura", to: "A sala que recusa a formatura" },
                zh: { from: "无法毕业的教室", to: "不让人毕业的教室" },
                "zh-tw": { from: "無法畢業的教室", to: "不讓人畢業的教室" }
            },
            endingCreditSaveUI: "COMPLICIT"
        },
        metaEffect: "complicitSlot",
        next: null
    },
    "day5_night_seolhwa_affinity_check": {
        "affinityChar": "seolhwa",
        "affinityBranches": [
            {
                "minAffinity": 25,
                "next": "day5_night_set_high_seolhwa_affinity"
            },
            {
                "minAffinity": -100,
                "next": "day5_night_complicit_eval"
            }
        ]
    },
    "day5_night_set_high_seolhwa_affinity": {
        "autoAdvance": true,
        "next": "day5_night_complicit_eval",
        "setFlags": [
            "high_seolhwa_affinity"
        ]
    },
    "day5_ending_true_voice_check": {
        "affinityChar": "seolhwa",
        "affinityBranches": [
            {
                "minAffinity": 25,
                "next": "day5_ending_true_16_clear_intro"
            },
            {
                "minAffinity": -100,
                "next": "day5_ending_true_16"
            }
        ]
    },
    "day5_ending_true_16_clear_intro": {
        "character": null,
        "next": "day5_ending_true_16_clear",
        "setFlags": [
            "high_seolhwa_affinity"
        ]
    },
    "day5_ending_true_16_clear": {
        "character": "seolhwa_smile",
        "next": "day5_ending_true_17",
        "charOpacity": 0.9,
        "voicePreset": "seolhwa_clear"
    },
    "day5_ending_true_riin_check": {
        "autoAdvance": true,
        "next": "day5_ending_true_sea_check",
        "branches": [
            {
                "condition": "riin_companion",
                "next": "day5_ending_true_27_riin"
            }
        ]
    },
    "day5_ending_true_27_riin": {
        "timeOfDay": null,
        "character": null,
        "next": "day5_ending_true_27_riin_2"
    },
    "day5_ending_true_27_riin_2": {
        "timeOfDay": null,
        "character": null,
        "next": "day5_ending_true_sea_check"
    },
    "day5_ending_true_sea_check": {
        "autoAdvance": true,
        "next": "day5_ending_true_28",
        "branches": [
            {
                "condition": "sea_companion",
                "next": "day5_ending_true_27_sea"
            }
        ]
    },
    "day5_ending_true_27_sea": {
        "timeOfDay": null,
        "background": "street",
        "character": null,
        "next": "day5_ending_true_27_sea_2"
    },
    "day5_ending_true_27_sea_2": {
        "timeOfDay": null,
        "background": "street",
        "character": "sea_smile",
        "next": "day5_ending_true_28"
    },
    "day5_ending_true_memory_check": {
        "autoAdvance": true,
        "next": "day5_ending_true_31",
        "branches": [
            {
                "condition": "high_seolhwa_affinity",
                "next": "day5_ending_true_30_memory"
            }
        ]
    },
    "day5_ending_true_30_memory": {
        "timeOfDay": null,
        "character": null,
        "next": "day5_ending_true_31"
    },
    "day5_ending_escape_riin_check": {
        "autoAdvance": true,
        "next": "day5_ending_escape_sea_check",
        "branches": [
            {
                "condition": "riin_companion",
                "next": "day5_ending_escape_riin"
            }
        ]
    },
    "day5_ending_escape_riin": {
        "character": null,
        "next": "day5_ending_escape_riin_after_1"
    },
    "day5_ending_escape_sea_check": {
        "autoAdvance": true,
        "next": "day5_ending_escape_14",
        "branches": [
            {
                "condition": "sea_companion",
                "next": "day5_ending_escape_sea"
            }
        ]
    },
    "day5_ending_escape_sea": {
        "character": null,
        "next": "day5_ending_escape_sea_after_1"
    }
});

// Expansion work order 2026-10-16
Object.assign(SCENARIO[5], {
    "day5_ending_cage_sea_epilogue_1": {
        "background": "ending_cage_sea",
        "character": null,
        "next": "day5_ending_cage_sea_epilogue_2"
    },
    "day5_ending_cage_sea_epilogue_2": {
        "background": "ending_cage_sea",
        "character": null,
        "next": "day5_ending_cage_sea_epilogue_3"
    },
    "day5_ending_cage_sea_epilogue_3": {
        "background": "ending_cage_sea",
        "character": null,
        "next": "day5_ending_cage_sea_epilogue_4"
    },
    "day5_ending_cage_sea_epilogue_4": {
        "background": "ending_cage_sea",
        "character": null,
        "next": "day5_ending_cage_sea_epilogue_5"
    },
    "day5_ending_cage_sea_epilogue_5": {
        "background": "ending_cage_sea",
        "character": null,
        "next": "day5_ending_cage_sea_epilogue_6"
    },
    "day5_ending_cage_sea_epilogue_6": {
        "background": "ending_cage_sea",
        "character": null,
        "next": "day5_ending_cage_sea_epilogue_7"
    },
    "day5_ending_cage_sea_epilogue_7": {
        "background": "ending_cage_sea",
        "character": null,
        "next": "day5_ending_cage_sea_epilogue_8"
    },
    "day5_ending_cage_sea_epilogue_8": {
        "background": "ending_cage_sea",
        "character": null,
        "next": "day5_ending_cage_sea_epilogue_9"
    },
    "day5_ending_cage_sea_epilogue_9": {
        "background": "ending_cage_sea",
        "character": null,
        "next": "day5_ending_cage_sea_epilogue_10"
    },
    "day5_ending_cage_sea_epilogue_10": {
        "background": "ending_cage_sea",
        "character": null,
        "next": "day5_ending_cage_sea_epilogue_11"
    },
    "day5_ending_cage_sea_epilogue_11": {
        "background": "ending_cage_sea",
        "character": null,
        "next": "day5_ending_cage_sea_epilogue_12"
    },
    "day5_ending_cage_sea_epilogue_12": {
        "background": "ending_cage_sea",
        "character": null,
        "next": "day5_ending_cage_sea_inside_choice"
    },
    "day5_ending_cage_sea_inside_choice": {
        timeOfDay: null,
        background: "ending_cage_sea",
        "choices": [
            {
                "next": "day5_ending_cage_sea_window_1"
            },
            {
                "next": "day5_ending_cage_sea_hand_1"
            }
        ]
    },
    "day5_ending_cage_sea_window_1": {
        "background": "ending_cage_sea",
        "character": null,
        "next": "day5_ending_cage_sea_window_2"
    },
    "day5_ending_cage_sea_window_2": {
        "background": "ending_cage_sea",
        "character": null,
        "next": "day5_ending_cage_sea_window_3"
    },
    "day5_ending_cage_sea_window_3": {
        "background": "ending_cage_sea",
        "character": null,
        "next": "day5_ending_cage_sea_window_4"
    },
    "day5_ending_cage_sea_window_4": {
        "background": "ending_cage_sea",
        "character": null,
        "next": "day5_ending_cage_sea_window_5"
    },
    "day5_ending_cage_sea_window_5": {
        "background": "ending_cage_sea",
        "character": null,
        "next": "day5_ending_cage_sea_close_1"
    },
    "day5_ending_cage_sea_hand_1": {
        "background": "ending_cage_sea",
        "character": null,
        "next": "day5_ending_cage_sea_hand_2"
    },
    "day5_ending_cage_sea_hand_2": {
        "background": "ending_cage_sea",
        "character": null,
        "next": "day5_ending_cage_sea_hand_3"
    },
    "day5_ending_cage_sea_hand_3": {
        "background": "ending_cage_sea",
        "character": null,
        "next": "day5_ending_cage_sea_hand_4"
    },
    "day5_ending_cage_sea_hand_4": {
        "background": "ending_cage_sea",
        "character": null,
        "next": "day5_ending_cage_sea_hand_5"
    },
    "day5_ending_cage_sea_hand_5": {
        "background": "ending_cage_sea",
        "character": null,
        "next": "day5_ending_cage_sea_close_1"
    },
    "day5_ending_cage_sea_close_1": {
        "background": "ending_cage_sea",
        "character": null,
        "next": "day5_ending_cage_sea_close_2"
    },
    "day5_ending_cage_sea_close_2": {
        "background": "ending_cage_sea",
        "character": null,
        "next": "day5_ending_cage_sea_close_3"
    },
    "day5_ending_cage_sea_close_3": {
        "background": "ending_cage_sea",
        "character": null,
        "next": "day5_ending_cage_title"
    },
    "day5_ending_cage_eunsu_epilogue_1": {
        "character": "eunsu_obsessed",
        "timeOfDay": "sunset",
        "background": "classroom_afternoon",
        "next": "day5_ending_cage_eunsu_epilogue_2"
    },
    "day5_ending_cage_eunsu_epilogue_2": {
        "character": "eunsu_obsessed",
        "timeOfDay": "sunset",
        "background": "classroom_afternoon",
        "next": "day5_ending_cage_eunsu_epilogue_3"
    },
    "day5_ending_cage_eunsu_epilogue_3": {
        "character": "eunsu_obsessed",
        "timeOfDay": "sunset",
        "background": "classroom_afternoon",
        "next": "day5_ending_cage_eunsu_epilogue_4"
    },
    "day5_ending_cage_eunsu_epilogue_4": {
        "timeOfDay": "sunset",
        "background": "classroom_afternoon",
        "character": "eunsu_gentle",
        "next": "day5_ending_cage_eunsu_epilogue_5"
    },
    "day5_ending_cage_eunsu_epilogue_5": {
        "character": "eunsu_dark",
        "timeOfDay": "sunset",
        "background": "classroom_afternoon",
        "next": "day5_ending_cage_eunsu_epilogue_6"
    },
    "day5_ending_cage_eunsu_epilogue_6": {
        "character": "eunsu_dark",
        "timeOfDay": "sunset",
        "background": "classroom_afternoon",
        "next": "day5_ending_cage_eunsu_epilogue_7"
    },
    "day5_ending_cage_eunsu_epilogue_7": {
        "character": "eunsu_dark",
        "timeOfDay": "sunset",
        "background": "classroom_afternoon",
        "next": "day5_ending_cage_eunsu_epilogue_8"
    },
    "day5_ending_cage_eunsu_epilogue_8": {
        "character": "eunsu_dark",
        "timeOfDay": "sunset",
        "background": "classroom_afternoon",
        "next": "day5_ending_cage_eunsu_epilogue_9"
    },
    "day5_ending_cage_eunsu_epilogue_9": {
        "background": "ending_cage_eunsu",
        "character": null,
        "next": "day5_ending_cage_eunsu_epilogue_10"
    },
    "day5_ending_cage_eunsu_epilogue_10": {
        "background": "ending_cage_eunsu",
        "character": null,
        "next": "day5_ending_cage_eunsu_epilogue_11"
    },
    "day5_ending_cage_eunsu_epilogue_11": {
        "background": "ending_cage_eunsu",
        "character": null,
        "next": "day5_ending_cage_eunsu_epilogue_12"
    },
    "day5_ending_cage_eunsu_epilogue_12": {
        "background": "ending_cage_eunsu",
        "character": null,
        "next": "day5_ending_cage_eunsu_epilogue_13"
    },
    "day5_ending_cage_eunsu_epilogue_13": {
        "background": "ending_cage_eunsu",
        "character": null,
        "next": "day5_ending_cage_eunsu_epilogue_14"
    },
    "day5_ending_cage_eunsu_epilogue_14": {
        "background": "ending_cage_eunsu",
        "character": null,
        "next": "day5_ending_cage_eunsu_epilogue_15"
    },
    "day5_ending_cage_eunsu_epilogue_15": {
        "background": "ending_cage_eunsu",
        "character": null,
        "next": "day5_ending_cage_eunsu_epilogue_16"
    },
    "day5_ending_cage_eunsu_epilogue_16": {
        "background": "ending_cage_eunsu",
        "character": null,
        "next": "day5_ending_cage_eunsu_epilogue_17"
    },
    "day5_ending_cage_eunsu_epilogue_17": {
        "background": "ending_cage_eunsu",
        "character": null,
        "next": "day5_ending_cage_eunsu_epilogue_18"
    },
    "day5_ending_cage_eunsu_epilogue_18": {
        "background": "ending_cage_eunsu",
        "character": null,
        "next": "day5_ending_cage_eunsu_epilogue_19"
    },
    "day5_ending_cage_eunsu_epilogue_19": {
        "background": "ending_cage_eunsu",
        "character": null,
        "next": "day5_ending_cage_eunsu_epilogue_20"
    },
    "day5_ending_cage_eunsu_epilogue_20": {
        "background": "ending_cage_eunsu",
        "character": null,
        "next": "day5_ending_cage_eunsu_epilogue_21"
    },
    "day5_ending_cage_eunsu_epilogue_21": {
        "background": "ending_cage_eunsu",
        "character": null,
        "next": "day5_ending_cage_eunsu_epilogue_22"
    },
    "day5_ending_cage_eunsu_epilogue_22": {
        "background": "ending_cage_eunsu",
        "character": null,
        "next": "day5_ending_cage_eunsu_epilogue_23"
    },
    "day5_ending_cage_eunsu_epilogue_23": {
        "background": "ending_cage_eunsu",
        "character": null,
        "next": "day5_ending_cage_eunsu_epilogue_24"
    },
    "day5_ending_cage_eunsu_epilogue_24": {
        "background": "ending_cage_eunsu",
        "character": null,
        "next": "day5_ending_cage_eunsu_epilogue_25"
    },
    "day5_ending_cage_eunsu_epilogue_25": {
        "background": "ending_cage_eunsu",
        "character": null,
        "next": "day5_ending_cage_eunsu_epilogue_26"
    },
    "day5_ending_cage_eunsu_epilogue_26": {
        "background": "ending_cage_eunsu",
        "character": null,
        "next": "day5_ending_cage_eunsu_epilogue_27"
    },
    "day5_ending_cage_eunsu_epilogue_27": {
        "background": "ending_cage_eunsu",
        "character": null,
        "next": "day5_ending_cage_title"
    },
    "day5_ending_escape_epilogue_1": {
        "timeOfDay": null,
        "background": "street",
        "character": "yuna_weak",
        "next": "day5_ending_escape_epilogue_2"
    },
    "day5_ending_escape_epilogue_2": {
        "timeOfDay": null,
        "background": "street",
        "character": "yuna_weak",
        "next": "day5_ending_escape_epilogue_3"
    },
    "day5_ending_escape_epilogue_3": {
        "timeOfDay": null,
        "background": "street",
        "character": "yuna_weak",
        "next": "day5_ending_escape_epilogue_4"
    },
    "day5_ending_escape_epilogue_4": {
        "character": "yuna_scared",
        "timeOfDay": null,
        "background": "street",
        "next": "day5_ending_escape_epilogue_5"
    },
    "day5_ending_escape_epilogue_5": {
        "character": "yuna_serious",
        "timeOfDay": null,
        "background": "street",
        "next": "day5_ending_escape_epilogue_6"
    },
    "day5_ending_escape_epilogue_6": {
        "timeOfDay": null,
        "background": "street",
        "character": "yuna_normal",
        "next": "day5_ending_escape_epilogue_7"
    },
    "day5_ending_escape_epilogue_7": {
        "timeOfDay": null,
        "background": "apartment_entry_morning",
        "character": "yuna_normal",
        "next": "day5_ending_escape_epilogue_8"
    },
    "day5_ending_escape_epilogue_8": {
        "character": "yuna_scared",
        "timeOfDay": null,
        "background": "apartment_entry_morning",
        "next": "day5_ending_escape_epilogue_9"
    },
    "day5_ending_escape_epilogue_9": {
        "timeOfDay": null,
        "background": "apartment_entry_morning",
        "character": "yuna_scared",
        "next": "day5_ending_escape_epilogue_10"
    },
    "day5_ending_escape_epilogue_10": {
        "timeOfDay": null,
        "background": "apartment_entry_morning",
        "character": "yuna_scared",
        "next": "day5_ending_escape_epilogue_11"
    },
    "day5_ending_escape_epilogue_11": {
        "timeOfDay": null,
        "background": "apartment_entry_morning",
        "character": "yuna_scared",
        "next": "day5_ending_escape_epilogue_12"
    },
    "day5_ending_escape_epilogue_12": {
        "timeOfDay": null,
        "background": "apartment_entry_morning",
        "character": "yuna_scared",
        "next": "day5_ending_escape_epilogue_13"
    },
    "day5_ending_escape_epilogue_13": {
        "timeOfDay": null,
        "background": "home",
        "character": "yuna_normal",
        "next": "day5_ending_escape_epilogue_14"
    },
    "day5_ending_escape_epilogue_14": {
        "timeOfDay": null,
        "background": "home",
        "character": "yuna_normal",
        "next": "day5_ending_escape_epilogue_15"
    },
    "day5_ending_escape_epilogue_15": {
        "timeOfDay": null,
        "background": "home",
        "character": "yuna_normal",
        "next": "day5_ending_escape_epilogue_16"
    },
    "day5_ending_escape_epilogue_16": {
        "timeOfDay": null,
        "background": "home",
        "character": "yuna_normal",
        "next": "day5_ending_escape_epilogue_17"
    },
    "day5_ending_escape_epilogue_17": {
        "timeOfDay": null,
        "background": "home",
        "character": "yuna_normal",
        "next": "day5_ending_escape_epilogue_18",
        "branches": [
            {
                "condition": "found_washed_note",
                "next": "day5_history_callback_37"
            }
        ]
    },
    "day5_ending_escape_epilogue_18": {
        "timeOfDay": null,
        "background": "home",
        "character": "yuna_normal",
        "next": "day5_ending_escape_epilogue_19"
    },
    "day5_ending_escape_epilogue_19": {
        "timeOfDay": null,
        "background": "home",
        "character": "yuna_normal",
        "next": "day5_ending_escape_epilogue_20"
    },
    "day5_ending_escape_epilogue_20": {
        "timeOfDay": null,
        "background": "home",
        "character": "yuna_normal",
        "next": "day5_ending_escape_epilogue_21"
    },
    "day5_ending_escape_epilogue_21": {
        "timeOfDay": null,
        "background": "home",
        "character": "yuna_normal",
        "next": "day5_ending_escape_epilogue_22"
    },
    "day5_ending_escape_epilogue_22": {
        "timeOfDay": null,
        "background": "home",
        "character": "yuna_normal",
        "next": "day5_ending_escape_epilogue_23"
    },
    "day5_ending_escape_epilogue_23": {
        "timeOfDay": null,
        "background": "home",
        "character": "yuna_normal",
        "next": "day5_ending_escape_epilogue_24"
    },
    "day5_ending_escape_epilogue_24": {
        "timeOfDay": null,
        "background": "home",
        "character": "yuna_normal",
        "choices": [
            {
                "next": "day5_expansion_action_10_a"
            },
            {
                "next": "day5_expansion_action_10_b"
            },
            {
                "next": "day5_ending_escape_epilogue_25"
            }
        ]
    },
    "day5_ending_escape_epilogue_25": {
        "timeOfDay": null,
        "background": "home",
        "character": "yuna_normal",
        "next": "day5_ending_escape_epilogue_26"
    },
    "day5_ending_escape_epilogue_26": {
        "timeOfDay": null,
        "background": "home",
        "character": "yuna_smile",
        "next": "day5_ending_escape_epilogue_27"
    },
    "day5_ending_escape_epilogue_27": {
        "timeOfDay": null,
        "background": "home",
        "character": "yuna_smile",
        "next": "day5_ending_escape_epilogue_28"
    },
    "day5_ending_escape_epilogue_28": {
        "timeOfDay": null,
        "background": "home",
        "character": "yuna_smile",
        "next": "day5_ending_escape_epilogue_29"
    },
    "day5_ending_escape_epilogue_29": {
        "timeOfDay": null,
        "background": "home",
        "character": "yuna_smile",
        "next": "day5_ending_escape_epilogue_30"
    },
    "day5_ending_escape_epilogue_30": {
        "timeOfDay": null,
        "background": "new_place",
        "character": "yuna_smile",
        "next": "day5_ending_escape_title"
    },
    "day5_ending_escape_riin_after_1": {
        "timeOfDay": null,
        "character": null,
        "next": "day5_ending_escape_riin_after_2"
    },
    "day5_ending_escape_riin_after_2": {
        "timeOfDay": null,
        "character": null,
        "next": "day5_ending_escape_riin_after_3"
    },
    "day5_ending_escape_riin_after_3": {
        "timeOfDay": null,
        "character": null,
        "next": "day5_ending_escape_riin_after_4"
    },
    "day5_ending_escape_riin_after_4": {
        "timeOfDay": null,
        "character": null,
        "next": "day5_ending_escape_riin_after_5"
    },
    "day5_ending_escape_riin_after_5": {
        "timeOfDay": null,
        "character": null,
        "next": "day5_ending_escape_riin_after_6"
    },
    "day5_ending_escape_riin_after_6": {
        "timeOfDay": null,
        "character": null,
        "next": "day5_ending_escape_riin_after_7"
    },
    "day5_ending_escape_riin_after_7": {
        "timeOfDay": null,
        "character": null,
        "next": "day5_ending_escape_riin_after_8"
    },
    "day5_ending_escape_riin_after_8": {
        "timeOfDay": null,
        "character": null,
        "next": "day5_ending_escape_riin_after_9"
    },
    "day5_ending_escape_riin_after_9": {
        "timeOfDay": null,
        "character": null,
        "next": "day5_ending_escape_sea_check"
    },
    "day5_ending_escape_sea_after_1": {
        "timeOfDay": null,
        "character": null,
        "next": "day5_ending_escape_sea_after_2"
    },
    "day5_ending_escape_sea_after_2": {
        "timeOfDay": null,
        "character": null,
        "next": "day5_ending_escape_sea_after_3"
    },
    "day5_ending_escape_sea_after_3": {
        "timeOfDay": null,
        "character": null,
        "next": "day5_ending_escape_sea_after_4"
    },
    "day5_ending_escape_sea_after_4": {
        "timeOfDay": null,
        "character": null,
        "next": "day5_ending_escape_sea_after_5"
    },
    "day5_ending_escape_sea_after_5": {
        "timeOfDay": null,
        "character": null,
        "next": "day5_ending_escape_sea_after_6"
    },
    "day5_ending_escape_sea_after_6": {
        "timeOfDay": null,
        "character": null,
        "next": "day5_ending_escape_sea_after_7"
    },
    "day5_ending_escape_sea_after_7": {
        "timeOfDay": null,
        "character": null,
        "next": "day5_ending_escape_sea_after_8"
    },
    "day5_ending_escape_sea_after_8": {
        "timeOfDay": null,
        "character": null,
        "next": "day5_ending_escape_sea_after_9"
    },
    "day5_ending_escape_sea_after_9": {
        "timeOfDay": null,
        "character": null,
        "next": "day5_ending_escape_14"
    },
    "day5_ending_resist_epilogue_1": {
        "timeOfDay": "dawn",
        "background": "dawn_road",
        "character": "eunsu_serious",
        "next": "day5_ending_resist_epilogue_2"
    },
    "day5_ending_resist_epilogue_2": {
        "timeOfDay": "dawn",
        "background": "dawn_road",
        "character": "eunsu_serious",
        "next": "day5_ending_resist_epilogue_3"
    },
    "day5_ending_resist_epilogue_3": {
        "timeOfDay": "dawn",
        "background": "dawn_road",
        "character": "eunsu_serious",
        "next": "day5_ending_resist_epilogue_4"
    },
    "day5_ending_resist_epilogue_4": {
        "timeOfDay": "dawn",
        "background": "dawn_road",
        "character": "eunsu_crying",
        "next": "day5_ending_resist_epilogue_5"
    },
    "day5_ending_resist_epilogue_5": {
        "timeOfDay": "dawn",
        "background": "dawn_road",
        "character": "eunsu_crying",
        "next": "day5_ending_resist_epilogue_6"
    },
    "day5_ending_resist_epilogue_6": {
        "timeOfDay": "dawn",
        "background": "dawn_road",
        "character": "eunsu_crying",
        "next": "day5_ending_resist_epilogue_7"
    },
    "day5_ending_resist_epilogue_7": {
        "timeOfDay": "dawn",
        "background": "dawn_road",
        "character": "eunsu_crying",
        "next": "day5_ending_resist_epilogue_8"
    },
    "day5_ending_resist_epilogue_8": {
        "timeOfDay": "dawn",
        "background": "dawn_road",
        "character": "eunsu_crying",
        "next": "day5_ending_resist_epilogue_9"
    },
    "day5_ending_resist_epilogue_9": {
        "timeOfDay": "dawn",
        "background": "dawn_road",
        "character": "eunsu_crying",
        "next": "day5_ending_resist_epilogue_10"
    },
    "day5_ending_resist_epilogue_10": {
        "timeOfDay": "dawn",
        "background": "dawn_road",
        "character": "eunsu_crying",
        "next": "day5_ending_resist_epilogue_11"
    },
    "day5_ending_resist_epilogue_11": {
        "timeOfDay": "dawn",
        "background": "dawn_road",
        "character": "eunsu_crying",
        "next": "day5_ending_resist_epilogue_12"
    },
    "day5_ending_resist_epilogue_12": {
        "timeOfDay": "dawn",
        "background": "dawn_road",
        "character": "eunsu_crying",
        "next": "day5_ending_resist_epilogue_13"
    },
    "day5_ending_resist_epilogue_13": {
        "timeOfDay": "dawn",
        "background": "dawn_road",
        "character": "eunsu_crying",
        "next": "day5_ending_resist_epilogue_14"
    },
    "day5_ending_resist_epilogue_14": {
        "timeOfDay": "dawn",
        "background": "dawn_road",
        "character": "eunsu_crying",
        "next": "day5_ending_resist_epilogue_15"
    },
    "day5_ending_resist_epilogue_15": {
        "timeOfDay": "dawn",
        "background": "dawn_road",
        "character": "eunsu_shaking",
        "next": "day5_ending_resist_epilogue_16"
    },
    "day5_ending_resist_epilogue_16": {
        "timeOfDay": "dawn",
        "background": "dawn_road",
        "character": "eunsu_shaking",
        "next": "day5_ending_resist_epilogue_17"
    },
    "day5_ending_resist_epilogue_17": {
        "timeOfDay": "dawn",
        "background": "dawn_road",
        "character": "eunsu_shaking",
        "next": "day5_ending_resist_epilogue_18"
    },
    "day5_ending_resist_epilogue_18": {
        "timeOfDay": "dawn",
        "background": "dawn_road",
        "character": "eunsu_shaking",
        "next": "day5_ending_resist_epilogue_19"
    },
    "day5_ending_resist_epilogue_19": {
        "timeOfDay": "dawn",
        "background": "dawn_road",
        "character": "eunsu_serious",
        "next": "day5_ending_resist_epilogue_20"
    },
    "day5_ending_resist_epilogue_20": {
        "timeOfDay": "dawn",
        "background": "dawn_road",
        "character": "eunsu_serious",
        "next": "day5_ending_resist_epilogue_21"
    },
    "day5_ending_resist_epilogue_21": {
        "timeOfDay": "dawn",
        "background": "dawn_road",
        "character": "eunsu_serious",
        "next": "day5_ending_resist_epilogue_22"
    },
    "day5_ending_resist_epilogue_22": {
        "timeOfDay": "dawn",
        "background": "dawn_road",
        "character": "eunsu_serious",
        "next": "day5_ending_resist_epilogue_23"
    },
    "day5_ending_resist_epilogue_23": {
        "timeOfDay": "dawn",
        "background": "dawn_road",
        "character": "eunsu_serious",
        "next": "day5_ending_resist_epilogue_24"
    },
    "day5_ending_resist_epilogue_24": {
        "timeOfDay": "dawn",
        "background": "dawn_road",
        "character": "eunsu_serious",
        "next": "day5_ending_resist_epilogue_25"
    },
    "day5_ending_resist_epilogue_25": {
        "timeOfDay": "dawn",
        "background": "dawn_road",
        "character": "eunsu_serious",
        "next": "day5_ending_resist_epilogue_26"
    },
    "day5_ending_resist_epilogue_26": {
        "timeOfDay": "dawn",
        "background": "dawn_road",
        "character": "eunsu_serious",
        "next": "day5_ending_resist_title"
    },
    "day5_ending_forget_epilogue_1": {
        "timeOfDay": null,
        "background": "school_gate_morning",
        "character": null,
        "next": "day5_ending_forget_epilogue_2"
    },
    "day5_ending_forget_epilogue_2": {
        "branches": [{ condition: "high_sea_affinity", next: "day5_ending_forget_epilogue_5" }],
        "timeOfDay": null,
        "background": "school_gate_morning",
        "character": null,
        "next": "day5_ending_forget_epilogue_3"
    },
    "day5_ending_forget_epilogue_3": {
        "timeOfDay": "morning",
        "background": "hallway",
        "character": "sea_smile",
        "next": "day5_ending_forget_epilogue_4"
    },
    "day5_ending_forget_epilogue_4": {
        "timeOfDay": "morning",
        "background": "hallway",
        "character": "sea_smile",
        "next": "day5_ending_forget_epilogue_5"
    },
    "day5_ending_forget_epilogue_5": {
        "timeOfDay": "morning",
        "background": "hallway",
        "character": "sea_smile",
        "next": "day5_ending_forget_epilogue_6",
        "glitch": {
            "memoryFlash": {
                "background": "cg_cycle07_seolhwa",
                "duration": 450
            }
        }
    },
    "day5_ending_forget_epilogue_6": {
        "timeOfDay": "morning",
        "background": "hallway",
        "character": "sea_smile",
        "next": "day5_ending_forget_epilogue_7"
    },
    "day5_ending_forget_epilogue_7": {
        "character": "yuna_scared",
        "timeOfDay": "morning",
        "background": "corridor",
        "next": "day5_ending_forget_epilogue_8"
    },
    "day5_ending_forget_epilogue_8": {
        "character": "yuna_serious",
        "timeOfDay": "morning",
        "background": "corridor",
        "next": "day5_ending_forget_epilogue_9"
    },
    "day5_ending_forget_epilogue_9": {
        "character": "yuna_serious",
        "timeOfDay": "morning",
        "background": "corridor",
        "next": "day5_ending_forget_epilogue_10",
        "glitch": {
            "memoryFlash": {
                "background": "cg_cycle12_yuna",
                "duration": 450
            }
        }
    },
    "day5_ending_forget_epilogue_10": {
        "character": "riin_startled",
        "timeOfDay": "morning",
        "background": "corridor",
        "next": "day5_ending_forget_epilogue_11"
    },
    "day5_ending_forget_epilogue_11": {
        "character": "riin_pain",
        "timeOfDay": "morning",
        "background": "corridor",
        "next": "day5_ending_forget_epilogue_12"
    },
    "day5_ending_forget_epilogue_12": {
        "character": "riin_pain",
        "timeOfDay": "morning",
        "background": "corridor",
        "next": "day5_ending_forget_epilogue_13",
        "glitch": {
            "memoryFlash": {
                "background": "cg_cycle07_seolhwa",
                "duration": 450
            }
        }
    },
    "day5_ending_forget_epilogue_13": {
        "timeOfDay": "morning",
        "background": "classroom",
        "character": "eunsu_smile",
        "next": "day5_ending_forget_epilogue_14"
    },
    "day5_ending_forget_epilogue_14": {
        "timeOfDay": "morning",
        "background": "classroom",
        "character": "eunsu_smile",
        "next": "day5_ending_forget_epilogue_15"
    },
    "day5_ending_forget_epilogue_15": {
        "timeOfDay": "morning",
        "background": "classroom",
        "character": null,
        "next": "day5_ending_forget_epilogue_16",
        "glitch": {
            "memoryFlash": {
                "background": "cg_cycle12_yuna",
                "duration": 450
            }
        }
    },
    "day5_ending_forget_epilogue_16": {
        "timeOfDay": "morning",
        "background": "classroom",
        "character": null,
        "next": "day5_ending_forget_epilogue_17"
    },
    "day5_ending_forget_epilogue_17": {
        "timeOfDay": "morning",
        "background": "classroom",
        "character": null,
        "next": "day5_ending_forget_epilogue_18"
    },
    "day5_ending_forget_epilogue_18": {
        "timeOfDay": "morning",
        "background": "classroom",
        "character": null,
        "next": "day5_ending_forget_epilogue_19"
    },
    "day5_ending_forget_epilogue_19": {
        "timeOfDay": "morning",
        "background": "classroom",
        "character": "sea_smile",
        "next": "day5_ending_forget_epilogue_20"
    },
    "day5_ending_forget_epilogue_20": {
        "timeOfDay": "morning",
        "background": "classroom",
        "character": null,
        "next": "day5_ending_forget_epilogue_21"
    },
    "day5_ending_forget_epilogue_21": {
        "timeOfDay": "morning",
        "background": "classroom",
        "character": "eunsu_smile",
        "next": "day5_ending_forget_epilogue_22"
    },
    "day5_ending_forget_epilogue_22": {
        "timeOfDay": "morning",
        "background": "classroom",
        "character": "eunsu_smile",
        "next": "day5_ending_forget_epilogue_23"
    },
    "day5_ending_forget_epilogue_23": {
        "timeOfDay": "morning",
        "background": "classroom",
        "character": null,
        "next": "day5_ending_forget_epilogue_24"
    },
    "day5_ending_forget_epilogue_24": {
        "timeOfDay": "morning",
        "background": "classroom",
        "character": "sea_smile",
        "next": "day5_ending_forget_epilogue_25"
    },
    "day5_ending_forget_epilogue_25": {
        "timeOfDay": "morning",
        "background": "classroom",
        "character": null,
        "next": "day5_ending_forget_title"
    },
    "day5_ending_ghost_epilogue_1": {
        "charOpacity": 0.9,
        "timeOfDay": "dawn",
        "background": "emergency_stair_night",
        "character": "seolhwa_normal",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_ending_ghost_epilogue_2"
    },
    "day5_ending_ghost_epilogue_2": {
        "charOpacity": 0.9,
        "timeOfDay": "dawn",
        "background": "emergency_stair_night",
        "character": "seolhwa_normal",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_ending_ghost_epilogue_3"
    },
    "day5_ending_ghost_epilogue_3": {
        "charOpacity": 0.9,
        "timeOfDay": "dawn",
        "background": "emergency_stair_night",
        "character": "seolhwa_normal",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_ending_ghost_epilogue_4"
    },
    "day5_ending_ghost_epilogue_4": {
        "charOpacity": 0.9,
        "timeOfDay": "dawn",
        "background": "emergency_stair_night",
        "character": "seolhwa_normal",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_ending_ghost_epilogue_5"
    },
    "day5_ending_ghost_epilogue_5": {
        "timeOfDay": "dawn",
        "background": "emergency_stair_night",
        "character": "seolhwa_fading",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_ending_ghost_epilogue_6"
    },
    "day5_ending_ghost_epilogue_6": {
        "timeOfDay": "dawn",
        "background": "emergency_stair_night",
        "character": "seolhwa_fading",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_ending_ghost_epilogue_7"
    },
    "day5_ending_ghost_epilogue_7": {
        "timeOfDay": "dawn",
        "background": "emergency_stair_night",
        "character": "seolhwa_fading",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_ending_ghost_epilogue_8"
    },
    "day5_ending_ghost_epilogue_8": {
        "timeOfDay": "dawn",
        "background": "emergency_stair_night",
        "character": "seolhwa_fading",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_ending_ghost_epilogue_9",
        "glitch": {
            "memoryFlash": {
                "background": "cg_cycle07_seolhwa",
                "duration": 450
            }
        }
    },
    "day5_ending_ghost_epilogue_9": {
        "timeOfDay": "dawn",
        "background": "emergency_stair_night",
        "character": "seolhwa_fading",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_ending_ghost_epilogue_10"
    },
    "day5_ending_ghost_epilogue_10": {
        "timeOfDay": "dawn",
        "background": "emergency_stair_night",
        "character": "seolhwa_fading",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_ending_ghost_epilogue_11"
    },
    "day5_ending_ghost_epilogue_11": {
        "charOpacity": 0.45,
        "timeOfDay": "dawn",
        "background": "emergency_stair_night",
        "character": "seolhwa_smile",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_ending_ghost_epilogue_12",
        "glitch": {
            "memoryFlash": {
                "background": "cg_cycle07_seolhwa",
                "duration": 450
            }
        }
    },
    "day5_ending_ghost_epilogue_12": {
        "charOpacity": 0.45,
        "timeOfDay": "dawn",
        "background": "emergency_stair_night",
        "character": "seolhwa_smile",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_ending_ghost_epilogue_13"
    },
    "day5_ending_ghost_epilogue_13": {
        "charOpacity": 0.45,
        "timeOfDay": "dawn",
        "background": "emergency_stair_night",
        "character": "seolhwa_smile",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_ending_ghost_epilogue_14"
    },
    "day5_ending_ghost_epilogue_14": {
        "charOpacity": 0.45,
        "timeOfDay": "dawn",
        "background": "emergency_stair_night",
        "character": "seolhwa_smile",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_ending_ghost_epilogue_15"
    },
    "day5_ending_ghost_epilogue_15": {
        "timeOfDay": "dawn",
        "background": "emergency_stair_night",
        "character": null,
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_ending_ghost_epilogue_16"
    },
    "day5_ending_ghost_epilogue_16": {
        "timeOfDay": "dawn",
        "background": "dawn_road",
        "character": null,
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_ending_ghost_epilogue_17"
    },
    "day5_ending_ghost_epilogue_17": {
        "timeOfDay": null,
        "background": "street_morning",
        "character": null,
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_ending_ghost_epilogue_18"
    },
    "day5_ending_ghost_epilogue_18": {
        "timeOfDay": null,
        "background": "street_morning",
        "character": null,
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_ending_ghost_epilogue_19"
    },
    "day5_ending_ghost_epilogue_19": {
        "timeOfDay": null,
        "background": "street_morning",
        "character": null,
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_ending_ghost_epilogue_20",
        "branches": [
            {
                "condition": "deduced_full_truth",
                "next": "day5_history_callback_38"
            }
        ]
    },
    "day5_ending_ghost_epilogue_20": {
        "timeOfDay": null,
        "background": "street_morning",
        "character": null,
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_ending_ghost_epilogue_21"
    },
    "day5_ending_ghost_epilogue_21": {
        "timeOfDay": null,
        "background": "street_morning",
        "character": null,
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_ending_ghost_epilogue_22"
    },
    "day5_ending_ghost_epilogue_22": {
        "timeOfDay": null,
        "background": "street_morning",
        "character": null,
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_ending_ghost_epilogue_23"
    },
    "day5_ending_ghost_epilogue_23": {
        "timeOfDay": null,
        "background": "street_morning",
        "character": null,
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_ending_ghost_epilogue_24"
    },
    "day5_ending_ghost_epilogue_24": {
        "timeOfDay": null,
        "background": "street_morning",
        "character": null,
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_ending_ghost_epilogue_25"
    },
    "day5_ending_ghost_epilogue_25": {
        "timeOfDay": null,
        "background": "street_morning",
        "character": null,
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_ending_ghost_title"
    },
    "day5_ending_complicit_epilogue_1": {
        "background": "ending_complicit_monitors",
        "character": null,
        "bgm": "complicit_cold_pulse.mp3",
        "next": "day5_ending_complicit_epilogue_2"
    },
    "day5_ending_complicit_epilogue_2": {
        "background": "ending_complicit_monitors",
        "character": null,
        "bgm": "complicit_cold_pulse.mp3",
        "next": "day5_ending_complicit_epilogue_3"
    },
    "day5_ending_complicit_epilogue_3": {
        "background": "ending_complicit_monitors",
        "character": null,
        "bgm": "complicit_cold_pulse.mp3",
        "next": "day5_ending_complicit_epilogue_4"
    },
    "day5_ending_complicit_epilogue_4": {
        "background": "ending_complicit_monitors",
        "character": null,
        "bgm": "complicit_cold_pulse.mp3",
        "next": "day5_ending_complicit_epilogue_5"
    },
    "day5_ending_complicit_epilogue_5": {
        "background": "ending_complicit_monitors",
        "character": null,
        "bgm": "complicit_cold_pulse.mp3",
        "next": "day5_ending_complicit_epilogue_6",
        "glitch": {
            "memoryFlash": {
                "background": "cg_cycle07_seolhwa",
                "duration": 450
            }
        }
    },
    "day5_ending_complicit_epilogue_6": {
        "background": "ending_complicit_monitors",
        "character": null,
        "bgm": "complicit_cold_pulse.mp3",
        "next": "day5_ending_complicit_epilogue_7"
    },
    "day5_ending_complicit_epilogue_7": {
        "background": "ending_complicit_monitors",
        "character": null,
        "bgm": "complicit_cold_pulse.mp3",
        "next": "day5_ending_complicit_epilogue_8"
    },
    "day5_ending_complicit_epilogue_8": {
        "background": "ending_complicit_monitors",
        "character": null,
        "bgm": "complicit_cold_pulse.mp3",
        "next": "day5_ending_complicit_epilogue_9"
    },
    "day5_ending_complicit_epilogue_9": {
        "background": "ending_complicit_monitors",
        "character": null,
        "bgm": "complicit_cold_pulse.mp3",
        "next": "day5_ending_complicit_epilogue_10"
    },
    "day5_ending_complicit_epilogue_10": {
        "background": "ending_complicit_monitors",
        "character": null,
        "bgm": "complicit_cold_pulse.mp3",
        "next": "day5_ending_complicit_epilogue_11"
    },
    "day5_ending_complicit_epilogue_11": {
        "background": "ending_complicit_monitors",
        "character": null,
        "bgm": "complicit_cold_pulse.mp3",
        "next": "day5_ending_complicit_epilogue_12",
        "branches": [
            {
                "condition": "deduced_full_truth",
                "next": "day5_history_callback_39"
            }
        ]
    },
    "day5_ending_complicit_epilogue_12": {
        "background": "ending_complicit_monitors",
        "character": null,
        "bgm": "complicit_cold_pulse.mp3",
        "next": "day5_ending_complicit_control_choice"
    },
    "day5_ending_complicit_control_choice": {
        timeOfDay: null,
        background: "ending_complicit_monitors",
        "choices": [
            {
                "next": "day5_ending_complicit_low_1",
                "setFlags": [
                    "complicit_reduced_dose"
                ]
            },
            {
                "next": "day5_ending_complicit_same_1",
                "setFlags": [
                    "complicit_kept_dose"
                ]
            },
            {
                "next": "day5_ending_complicit_high_1",
                "setFlags": [
                    "complicit_increased_dose"
                ]
            }
        ]
    },
    "day5_ending_complicit_low_1": {
        "background": "ending_complicit_monitors",
        "character": null,
        "next": "day5_ending_complicit_low_2"
    },
    "day5_ending_complicit_low_2": {
        "background": "ending_complicit_monitors",
        "character": null,
        "next": "day5_ending_complicit_low_3"
    },
    "day5_ending_complicit_low_3": {
        "background": "ending_complicit_monitors",
        "character": null,
        "next": "day5_ending_complicit_low_4"
    },
    "day5_ending_complicit_low_4": {
        "background": "ending_complicit_monitors",
        "character": null,
        "next": "day5_ending_complicit_low_5"
    },
    "day5_ending_complicit_low_5": {
        "background": "ending_complicit_monitors",
        "character": null,
        "next": "day5_ending_complicit_close_1"
    },
    "day5_ending_complicit_same_1": {
        "background": "ending_complicit_monitors",
        "character": null,
        "next": "day5_ending_complicit_same_2"
    },
    "day5_ending_complicit_same_2": {
        "background": "ending_complicit_monitors",
        "character": null,
        "next": "day5_ending_complicit_same_3"
    },
    "day5_ending_complicit_same_3": {
        "background": "ending_complicit_monitors",
        "character": null,
        "next": "day5_ending_complicit_same_4"
    },
    "day5_ending_complicit_same_4": {
        "background": "ending_complicit_monitors",
        "character": null,
        "next": "day5_ending_complicit_same_5"
    },
    "day5_ending_complicit_same_5": {
        "background": "ending_complicit_monitors",
        "character": null,
        "next": "day5_ending_complicit_close_1"
    },
    "day5_ending_complicit_high_1": {
        "background": "ending_complicit_monitors",
        "character": null,
        "next": "day5_ending_complicit_high_2"
    },
    "day5_ending_complicit_high_2": {
        "background": "ending_complicit_monitors",
        "character": null,
        "next": "day5_ending_complicit_high_3"
    },
    "day5_ending_complicit_high_3": {
        "background": "ending_complicit_monitors",
        "character": null,
        "next": "day5_ending_complicit_high_4"
    },
    "day5_ending_complicit_high_4": {
        "background": "ending_complicit_monitors",
        "character": null,
        "next": "day5_ending_complicit_high_5"
    },
    "day5_ending_complicit_high_5": {
        "background": "ending_complicit_monitors",
        "character": null,
        "next": "day5_ending_complicit_close_1"
    },
    "day5_ending_complicit_close_1": {
        "background": "ending_complicit_monitors",
        "character": null,
        "next": "day5_ending_complicit_close_2"
    },
    "day5_ending_complicit_close_2": {
        "background": "ending_complicit_monitors",
        "character": null,
        "next": "day5_ending_complicit_close_3"
    },
    "day5_ending_complicit_close_3": {
        "background": "ending_complicit_monitors",
        "character": null,
        "next": "day5_ending_complicit_close_4"
    },
    "day5_ending_complicit_close_4": {
        "background": "ending_complicit_monitors",
        "character": null,
        "next": "day5_ending_complicit_close_5"
    },
    "day5_ending_complicit_close_5": {
        "background": "ending_complicit_monitors",
        "character": null,
        "next": "day5_ending_complicit_title"
    },
    "day5_archive_cycle07_1": {
        "background": "old_building_corridor",
        "character": null,
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_2",
        "charOpacity": 1
    },
    "day5_archive_cycle07_2": {
        "background": "old_building_corridor",
        "character": null,
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_3",
        "charOpacity": 1
    },
    "day5_archive_cycle07_3": {
        "background": "old_building_corridor",
        "character": "seolhwa_normal",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_4",
        "charOpacity": 1
    },
    "day5_archive_cycle07_4": {
        "background": "old_building_corridor",
        "character": "seolhwa_normal",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_5",
        "charOpacity": 1
    },
    "day5_archive_cycle07_5": {
        "timeOfDay": "dark",
        "background": "basement_records_room",
        "character": "seolhwa_normal",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_6",
        "charOpacity": 1
    },
    "day5_archive_cycle07_6": {
        "timeOfDay": "dark",
        "background": "basement_records_room",
        "character": "seolhwa_normal",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_7",
        "charOpacity": 1
    },
    "day5_archive_cycle07_7": {
        "timeOfDay": "dark",
        "background": "basement_records_room",
        "character": "seolhwa_normal",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_8",
        "charOpacity": 1
    },
    "day5_archive_cycle07_8": {
        "timeOfDay": "dark",
        "background": "basement_records_room",
        "character": "seolhwa_normal",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_9",
        "charOpacity": 1
    },
    "day5_archive_cycle07_9": {
        "timeOfDay": "dark",
        "background": "basement_records_room",
        "character": "seolhwa_normal",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_10",
        "charOpacity": 1
    },
    "day5_archive_cycle07_10": {
        "timeOfDay": "dark",
        "background": "basement_records_room",
        "character": "seolhwa_normal",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_11",
        "charOpacity": 1
    },
    "day5_archive_cycle07_11": {
        "timeOfDay": "dark",
        "background": "basement_records_room",
        "character": "seolhwa_normal",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_12",
        "charOpacity": 1
    },
    "day5_archive_cycle07_12": {
        "timeOfDay": "dark",
        "background": "basement_records_room",
        "character": "seolhwa_normal",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_13",
        "charOpacity": 1
    },
    "day5_archive_cycle07_13": {
        "character": "seolhwa_warning",
        "timeOfDay": "dark",
        "background": "basement_records_room",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_14",
        "charOpacity": 1
    },
    "day5_archive_cycle07_14": {
        "character": "seolhwa_warning",
        "timeOfDay": "dark",
        "background": "basement_records_room",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_15",
        "charOpacity": 1
    },
    "day5_archive_cycle07_15": {
        "character": "seolhwa_warning",
        "timeOfDay": "dark",
        "background": "basement_records_room",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_16",
        "charOpacity": 1
    },
    "day5_archive_cycle07_16": {
        "character": "seolhwa_warning",
        "timeOfDay": "dark",
        "background": "basement_records_room",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_17",
        "charOpacity": 1
    },
    "day5_archive_cycle07_17": {
        "character": "seolhwa_warning",
        "timeOfDay": "dark",
        "background": "basement_records_room",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_18",
        "charOpacity": 1
    },
    "day5_archive_cycle07_18": {
        "character": "seolhwa_warning",
        "timeOfDay": "dark",
        "background": "basement_records_room",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_19",
        "charOpacity": 1
    },
    "day5_archive_cycle07_19": {
        "character": "seolhwa_sad",
        "timeOfDay": "dark",
        "background": "basement_records_room",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_20",
        "charOpacity": 1
    },
    "day5_archive_cycle07_20": {
        "character": "seolhwa_sad",
        "timeOfDay": "dark",
        "background": "basement_records_room",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_21",
        "charOpacity": 1
    },
    "day5_archive_cycle07_21": {
        "character": "seolhwa_sad",
        "timeOfDay": "dark",
        "background": "basement_records_room",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_22",
        "charOpacity": 1
    },
    "day5_archive_cycle07_22": {
        "character": "seolhwa_sad",
        "timeOfDay": "dark",
        "background": "basement_records_room",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_23",
        "charOpacity": 1
    },
    "day5_archive_cycle07_23": {
        "character": "seolhwa_sad",
        "timeOfDay": "dark",
        "background": "basement_records_room",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_24",
        "charOpacity": 1
    },
    "day5_archive_cycle07_24": {
        "character": "seolhwa_sad",
        "timeOfDay": "dark",
        "background": "basement_records_room",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_25",
        "charOpacity": 1
    },
    "day5_archive_cycle07_25": {
        "timeOfDay": "dark",
        "background": "basement_records_room",
        "character": "seolhwa_warning",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_26",
        "charOpacity": 1
    },
    "day5_archive_cycle07_26": {
        "timeOfDay": "dark",
        "background": "basement_records_room",
        "character": "seolhwa_warning",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_27",
        "charOpacity": 1
    },
    "day5_archive_cycle07_27": {
        "timeOfDay": "dark",
        "background": "basement_records_room",
        "character": "seolhwa_warning",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_28",
        "charOpacity": 1,
        "glitch": {
            "chaseFootsteps": {
                "fromPan": -0.9,
                "toPan": 0.9,
                "steps": 8,
                "interval": 220
            }
        }
    },
    "day5_archive_cycle07_28": {
        "timeOfDay": "dark",
        "background": "basement_records_room",
        "character": "seolhwa_warning",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_29",
        "charOpacity": 1
    },
    "day5_archive_cycle07_29": {
        "timeOfDay": "dark",
        "background": "basement_records_room",
        "character": "seolhwa_warning",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_30",
        "charOpacity": 1
    },
    "day5_archive_cycle07_30": {
        "timeOfDay": "dark",
        "background": "basement_records_room",
        "character": "seolhwa_warning",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_31",
        "charOpacity": 1
    },
    "day5_archive_cycle07_31": {
        "timeOfDay": "dark",
        "background": "basement_records_room",
        "character": "seolhwa_warning",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_32",
        "charOpacity": 1
    },
    "day5_archive_cycle07_32": {
        "background": "old_stairway",
        "character": "seolhwa_warning",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_33",
        "charOpacity": 1
    },
    "day5_archive_cycle07_33": {
        "background": "old_stairway",
        "character": "seolhwa_warning",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_34",
        "charOpacity": 1
    },
    "day5_archive_cycle07_34": {
        "background": "old_stairway",
        "character": "seolhwa_warning",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_35",
        "charOpacity": 1
    },
    "day5_archive_cycle07_35": {
        "character": "seolhwa_warning",
        "background": "emergency_exit",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_36",
        "charOpacity": 1,
        "rain": true,
        "sfx": {
            "file": "sfx_rain_loop.mp3",
            "loop": true
        }
    },
    "day5_archive_cycle07_36": {
        "character": "seolhwa_warning",
        "background": "emergency_exit",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_37",
        "charOpacity": 1,
        "rain": true
    },
    "day5_archive_cycle07_37": {
        "character": "seolhwa_warning",
        "background": "emergency_exit",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_38",
        "charOpacity": 1,
        "rain": true
    },
    "day5_archive_cycle07_38": {
        "character": "seolhwa_warning",
        "background": "emergency_exit",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_39",
        "charOpacity": 1,
        "rain": true
    },
    "day5_archive_cycle07_39": {
        "background": "emergency_exit",
        "character": "seolhwa_wet",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_40",
        "charOpacity": 1,
        "rain": true
    },
    "day5_archive_cycle07_40": {
        "background": "emergency_exit",
        "character": "seolhwa_wet",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_41",
        "charOpacity": 1,
        "rain": true,
        "glitch": {
            "chaseFootsteps": {
                "fromPan": -0.9,
                "toPan": 0.9,
                "steps": 8,
                "interval": 220
            }
        }
    },
    "day5_archive_cycle07_41": {
        characters: { left: "seolhwa_wet", right: "eunsu_cold" },
        "background": "emergency_exit",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_42",
        "charOpacity": 1,
        "rain": true
    },
    "day5_archive_cycle07_42": {
        characters: { left: "seolhwa_wet", right: "eunsu_cold" },
        "background": "emergency_exit",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_43",
        "charOpacity": 1,
        "rain": true
    },
    "day5_archive_cycle07_43": {
        characters: { left: "seolhwa_wet", right: "eunsu_cold" },
        "background": "emergency_exit",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_44",
        "charOpacity": 1,
        "rain": true
    },
    "day5_archive_cycle07_44": {
        characters: { left: "seolhwa_wet", right: "eunsu_cold" },
        "background": "emergency_exit",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_45",
        "charOpacity": 1,
        "rain": true
    },
    "day5_archive_cycle07_45": {
        characters: { left: "seolhwa_wet", right: "eunsu_cold" },
        "background": "emergency_exit",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_46",
        "charOpacity": 1,
        "rain": true
    },
    "day5_archive_cycle07_46": {
        characters: { left: "seolhwa_wet", right: "eunsu_cold" },
        "background": "emergency_exit",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_47",
        "charOpacity": 1,
        "rain": true
    },
    "day5_archive_cycle07_47": {
        characters: { left: "seolhwa_wet", right: "eunsu_cold" },
        "background": "emergency_exit",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_48",
        "charOpacity": 1,
        "rain": true
    },
    "day5_archive_cycle07_48": {
        characters: { left: "seolhwa_wet", right: "eunsu_cold" },
        "background": "emergency_exit",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_49",
        "charOpacity": 1,
        "rain": true
    },
    "day5_archive_cycle07_49": {
        "background": "emergency_exit",
        "character": "seolhwa_wet",
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_50",
        "charOpacity": 1,
        "rain": true
    },
    "day5_archive_cycle07_50": {
        "timeOfDay": null,
        "background": "cg_cycle07_seolhwa",
        "character": null,
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_51",
        "charOpacity": 1
    },
    "day5_archive_cycle07_51": {
        "timeOfDay": null,
        "background": "cg_cycle07_seolhwa",
        "character": null,
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_52",
        "charOpacity": 1,
        "glitch": {
            "panSFX": "sfx_whisper_seolhwa",
            "pan": -0.85
        }
    },
    "day5_archive_cycle07_52": {
        "timeOfDay": null,
        "background": "cg_cycle07_seolhwa",
        "character": null,
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_53",
        "charOpacity": 1
    },
    "day5_archive_cycle07_53": {
        "timeOfDay": null,
        "background": "cg_cycle07_seolhwa",
        "character": null,
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_54",
        "charOpacity": 1,
        "glitch": {
            "panSFX": "sfx_whisper_seolhwa",
            "pan": -0.85
        }
    },
    "day5_archive_cycle07_54": {
        "timeOfDay": null,
        "background": "cg_cycle07_seolhwa",
        "character": null,
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_55",
        "charOpacity": 1
    },
    "day5_archive_cycle07_55": {
        "timeOfDay": null,
        "background": "cg_cycle07_seolhwa",
        "character": null,
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_56",
        "charOpacity": 1
    },
    "day5_archive_cycle07_56": {
        "timeOfDay": null,
        "background": "cg_cycle07_seolhwa",
        "character": null,
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_57",
        "charOpacity": 1,
        "glitch": {
            "chaseFootsteps": {
                "fromPan": -0.9,
                "toPan": 0.9,
                "steps": 8,
                "interval": 220
            }
        }
    },
    "day5_archive_cycle07_57": {
        "timeOfDay": null,
        "background": "cg_cycle07_seolhwa",
        "character": null,
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_58",
        "charOpacity": 1,
        "glitch": {
            "panSFX": "sfx_whisper_seolhwa",
            "pan": -0.85
        }
    },
    "day5_archive_cycle07_58": {
        "timeOfDay": null,
        "background": "cg_cycle07_seolhwa",
        "character": null,
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_59",
        "charOpacity": 1
    },
    "day5_archive_cycle07_59": {
        "rain": true,
        "background": "emergency_exit",
        "character": null,
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_60",
        "charOpacity": 1
    },
    "day5_archive_cycle07_60": {
        "rain": true,
        "background": "emergency_exit",
        "character": null,
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_61",
        "charOpacity": 1,
        "glitch": {
            "chaseFootsteps": {
                "fromPan": -0.9,
                "toPan": 0.9,
                "steps": 8,
                "interval": 220
            }
        }
    },
    "day5_archive_cycle07_61": {
        "rain": true,
        "background": "emergency_exit",
        "character": null,
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_62",
        "charOpacity": 1
    },
    "day5_archive_cycle07_62": {
        "rain": true,
        "background": "emergency_exit",
        "character": null,
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_63",
        "charOpacity": 1
    },
    "day5_archive_cycle07_63": {
        "rain": true,
        "background": "emergency_exit",
        "character": null,
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_64",
        "charOpacity": 1
    },
    "day5_archive_cycle07_64": {
        "rain": true,
        "background": "emergency_exit",
        "character": null,
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_65",
        "charOpacity": 1,
        "glitch": {
            "panSFX": "sfx_whisper_seolhwa",
            "pan": -0.85
        }
    },
    "day5_archive_cycle07_65": {
        "rain": true,
        "background": "emergency_exit",
        "character": null,
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_66",
        "charOpacity": 1
    },
    "day5_archive_cycle07_66": {
        "rain": true,
        "background": "emergency_exit",
        "character": null,
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_67",
        "charOpacity": 1
    },
    "day5_archive_cycle07_67": {
        "rain": true,
        "background": "emergency_exit",
        "character": null,
        "bgm": "cycle07_elegy.mp3",
        "next": "day5_archive_cycle07_68",
        "charOpacity": 1
    },
    "day5_archive_cycle07_68": {
        "background": "black",
        "character": null,
        "bgm": "seolhwa_theme_broken.mp3",
        "next": "day5_archive_cycle07_69",
        "charOpacity": 1,
        "stopSfx": true
    },
    "day5_archive_cycle07_69": {
        "background": "black",
        "character": null,
        "bgm": "seolhwa_theme_broken.mp3",
        "next": "day5_archive_cycle07_70",
        "charOpacity": 1
    },
    "day5_archive_cycle07_70": {
        "background": "black",
        "character": null,
        "bgm": "seolhwa_theme_broken.mp3",
        "next": "day5_archive_cycle07_71",
        "charOpacity": 1,
        "glitch": {
            "panSFX": "sfx_whisper_seolhwa",
            "pan": -0.85
        }
    },
    "day5_archive_cycle07_71": {
        "background": "black",
        "character": null,
        "bgm": "seolhwa_theme_broken.mp3",
        "next": "day5_archive_cycle07_72",
        "charOpacity": 1
    },
    "day5_archive_cycle07_72": {
        "background": "black",
        "character": null,
        "bgm": "seolhwa_theme_broken.mp3",
        "next": "day5_archive_cycle07_73",
        "charOpacity": 1
    },
    "day5_archive_cycle07_73": {
        "background": "black",
        "character": null,
        "bgm": "seolhwa_theme_broken.mp3",
        "next": "day5_archive_cycle07_74",
        "charOpacity": 1
    },
    "day5_archive_cycle07_74": {
        "background": "black",
        "character": null,
        "bgm": "seolhwa_theme_broken.mp3",
        "next": "day5_archive_cycle07_75",
        "charOpacity": 1
    },
    "day5_archive_cycle07_75": {
        "background": "black",
        "character": null,
        "bgm": null,
        "next": "day5_xover_server_4",
        "charOpacity": 1
    },
    "day5_archive_cycle12_1": {
        "timeOfDay": null,
        "background": "photo_club_room",
        "character": "yuna_normal",
        "bgm": "yuna_theme.mp3",
        "next": "day5_archive_cycle12_2"
    },
    "day5_archive_cycle12_2": {
        "timeOfDay": null,
        "background": "photo_club_room",
        "character": "yuna_normal",
        "bgm": "yuna_theme.mp3",
        "next": "day5_archive_cycle12_3"
    },
    "day5_archive_cycle12_3": {
        "timeOfDay": null,
        "background": "photo_club_room",
        "character": "yuna_normal",
        "bgm": "yuna_theme.mp3",
        "next": "day5_archive_cycle12_4"
    },
    "day5_archive_cycle12_4": {
        "timeOfDay": null,
        "background": "photo_club_room",
        "character": "yuna_normal",
        "bgm": "yuna_theme.mp3",
        "next": "day5_archive_cycle12_5"
    },
    "day5_archive_cycle12_5": {
        "timeOfDay": null,
        "background": "photo_club_room",
        "character": "yuna_normal",
        "bgm": "yuna_theme.mp3",
        "next": "day5_archive_cycle12_6"
    },
    "day5_archive_cycle12_6": {
        "timeOfDay": null,
        "background": "photo_club_room",
        "character": "yuna_normal",
        "bgm": "yuna_theme.mp3",
        "next": "day5_archive_cycle12_7"
    },
    "day5_archive_cycle12_7": {
        "timeOfDay": null,
        "background": "photo_club_room",
        "character": "yuna_normal",
        "bgm": "yuna_theme.mp3",
        "next": "day5_archive_cycle12_8"
    },
    "day5_archive_cycle12_8": {
        "timeOfDay": null,
        "background": "photo_club_room",
        "character": "yuna_normal",
        "bgm": "yuna_theme.mp3",
        "next": "day5_archive_cycle12_9"
    },
    "day5_archive_cycle12_9": {
        "timeOfDay": null,
        "background": "photo_club_room",
        "character": "yuna_normal",
        "bgm": "yuna_theme.mp3",
        "next": "day5_archive_cycle12_10"
    },
    "day5_archive_cycle12_10": {
        "timeOfDay": null,
        "background": "photo_club_room",
        "character": "yuna_normal",
        "bgm": "yuna_theme.mp3",
        "next": "day5_archive_cycle12_11"
    },
    "day5_archive_cycle12_11": {
        "timeOfDay": null,
        "background": "photo_club_room",
        "character": "yuna_normal",
        "bgm": "yuna_theme.mp3",
        "next": "day5_archive_cycle12_12"
    },
    "day5_archive_cycle12_12": {
        "character": "yuna_serious",
        "timeOfDay": null,
        "background": "photo_club_room",
        "bgm": "yuna_theme.mp3",
        "next": "day5_archive_cycle12_13"
    },
    "day5_archive_cycle12_13": {
        "character": "yuna_serious",
        "timeOfDay": null,
        "background": "photo_club_room",
        "bgm": "yuna_theme.mp3",
        "next": "day5_archive_cycle12_14"
    },
    "day5_archive_cycle12_14": {
        "character": "yuna_serious",
        "timeOfDay": null,
        "background": "photo_club_room",
        "bgm": "yuna_theme.mp3",
        "next": "day5_archive_cycle12_15"
    },
    "day5_archive_cycle12_15": {
        "timeOfDay": null,
        "background": "photo_club_room",
        "character": "yuna_scared",
        "bgm": "yuna_theme.mp3",
        "next": "day5_archive_cycle12_16"
    },
    "day5_archive_cycle12_16": {
        "timeOfDay": null,
        "background": "photo_club_room",
        "character": "yuna_scared",
        "bgm": "yuna_theme.mp3",
        "next": "day5_archive_cycle12_17"
    },
    "day5_archive_cycle12_17": {
        "timeOfDay": null,
        "background": "photo_club_room",
        "character": "yuna_scared",
        "bgm": "yuna_theme.mp3",
        "next": "day5_archive_cycle12_18"
    },
    "day5_archive_cycle12_18": {
        "timeOfDay": null,
        "background": "photo_club_room",
        "character": "yuna_serious",
        "bgm": "yuna_theme.mp3",
        "next": "day5_archive_cycle12_19"
    },
    "day5_archive_cycle12_19": {
        "timeOfDay": null,
        "background": "photo_club_room",
        "character": "yuna_serious",
        "bgm": "yuna_theme.mp3",
        "next": "day5_archive_cycle12_20"
    },
    "day5_archive_cycle12_20": {
        "timeOfDay": null,
        "background": "photo_club_room",
        "character": "yuna_serious",
        "bgm": "yuna_theme.mp3",
        "next": "day5_archive_cycle12_21"
    },
    "day5_archive_cycle12_21": {
        "timeOfDay": null,
        "background": "photo_club_room",
        "character": "yuna_serious",
        "bgm": "yuna_theme.mp3",
        "next": "day5_archive_cycle12_22"
    },
    "day5_archive_cycle12_22": {
        "timeOfDay": null,
        "background": "photo_club_room",
        "character": "yuna_serious",
        "bgm": "yuna_theme.mp3",
        "next": "day5_archive_cycle12_23"
    },
    "day5_archive_cycle12_23": {
        "timeOfDay": null,
        "background": "photo_club_room",
        "character": "yuna_serious",
        "bgm": "yuna_theme.mp3",
        "next": "day5_archive_cycle12_24"
    },
    "day5_archive_cycle12_24": {
        "timeOfDay": null,
        "background": "photo_club_room",
        "character": "yuna_scared",
        "bgm": "yuna_theme.mp3",
        "next": "day5_archive_cycle12_25"
    },
    "day5_archive_cycle12_25": {
        "timeOfDay": null,
        "background": "photo_club_room",
        "character": "yuna_scared",
        "bgm": "yuna_theme.mp3",
        "next": "day5_archive_cycle12_26"
    },
    "day5_archive_cycle12_26": {
        "timeOfDay": null,
        "background": "corridor",
        "character": "yuna_scared",
        "bgm": "tension_night.mp3",
        "next": "day5_archive_cycle12_27"
    },
    "day5_archive_cycle12_27": {
        "timeOfDay": null,
        "background": "corridor",
        "character": "yuna_scared",
        "bgm": "tension_night.mp3",
        "next": "day5_archive_cycle12_28"
    },
    "day5_archive_cycle12_28": {
        "timeOfDay": null,
        "background": "corridor",
        "character": "yuna_scared",
        "bgm": "tension_night.mp3",
        "next": "day5_archive_cycle12_29"
    },
    "day5_archive_cycle12_29": {
        "timeOfDay": null,
        "background": "nurse_office",
        "character": "riin_pain",
        "bgm": "tension_night.mp3",
        "next": "day5_archive_cycle12_30"
    },
    "day5_archive_cycle12_30": {
        "timeOfDay": null,
        "background": "nurse_office",
        "character": "riin_pain",
        "bgm": "tension_night.mp3",
        "next": "day5_archive_cycle12_31"
    },
    "day5_archive_cycle12_31": {
        "timeOfDay": null,
        "background": "nurse_office",
        "character": "riin_pain",
        "bgm": "tension_night.mp3",
        "next": "day5_archive_cycle12_32"
    },
    "day5_archive_cycle12_32": {
        "timeOfDay": null,
        "background": "nurse_office",
        "character": "riin_pain",
        "bgm": "tension_night.mp3",
        "next": "day5_archive_cycle12_33"
    },
    "day5_archive_cycle12_33": {
        "timeOfDay": null,
        "background": "nurse_office",
        "character": "riin_pain",
        "bgm": "tension_night.mp3",
        "next": "day5_archive_cycle12_34"
    },
    "day5_archive_cycle12_34": {
        "timeOfDay": null,
        "background": "nurse_office",
        "character": "riin_startled",
        "bgm": "tension_night.mp3",
        "next": "day5_archive_cycle12_35"
    },
    "day5_archive_cycle12_35": {
        "timeOfDay": null,
        "background": "nurse_office",
        "character": "riin_startled",
        "bgm": "tension_night.mp3",
        "next": "day5_archive_cycle12_36"
    },
    "day5_archive_cycle12_36": {
        "timeOfDay": null,
        "background": "nurse_office",
        "character": "riin_startled",
        "bgm": "tension_night.mp3",
        "next": "day5_archive_cycle12_37"
    },
    "day5_archive_cycle12_37": {
        "timeOfDay": null,
        "background": "nurse_office",
        "character": "riin_pain",
        "bgm": "tension_night.mp3",
        "next": "day5_archive_cycle12_38"
    },
    "day5_archive_cycle12_38": {
        "timeOfDay": null,
        "background": "nurse_office",
        "character": "riin_pain",
        "bgm": "tension_night.mp3",
        "next": "day5_archive_cycle12_39"
    },
    "day5_archive_cycle12_39": {
        "timeOfDay": null,
        "background": "nurse_office",
        "character": "riin_pain",
        "bgm": "tension_night.mp3",
        "next": "day5_archive_cycle12_40",
        "glitch": {
            "drugBlur": true,
            "drugBlurDuration": 800
        }
    },
    "day5_archive_cycle12_40": {
        "timeOfDay": null,
        "background": "corridor_old",
        "character": null,
        "bgm": "tension_night.mp3",
        "next": "day5_archive_cycle12_41",
        "glitch": {
            "drugBlur": true,
            "drugBlurDuration": 800
        }
    },
    "day5_archive_cycle12_41": {
        "background": "corridor_dark",
        "character": "yuna_scared",
        "bgm": "tension_night.mp3",
        "next": "day5_archive_cycle12_42"
    },
    "day5_archive_cycle12_42": {
        "background": "corridor_dark",
        "character": "yuna_scared",
        "bgm": "tension_night.mp3",
        "next": "day5_archive_cycle12_43"
    },
    "day5_archive_cycle12_43": {
        "background": "corridor_dark",
        "character": "yuna_scared",
        "bgm": "tension_night.mp3",
        "next": "day5_archive_cycle12_44"
    },
    "day5_archive_cycle12_44": {
        "background": "corridor_dark",
        "character": "yuna_scared",
        "bgm": "tension_night.mp3",
        "next": "day5_archive_cycle12_45"
    },
    "day5_archive_cycle12_45": {
        "background": "cg_cycle12_yuna",
        "character": null,
        "bgm": "tension_night.mp3",
        "next": "day5_archive_cycle12_46"
    },
    "day5_archive_cycle12_46": {
        "background": "cg_cycle12_yuna",
        "character": null,
        "bgm": "tension_night.mp3",
        "next": "day5_archive_cycle12_47"
    },
    "day5_archive_cycle12_47": {
        "background": "cg_cycle12_yuna",
        "character": null,
        "bgm": "tension_night.mp3",
        "next": "day5_archive_cycle12_48"
    },
    "day5_archive_cycle12_48": {
        "background": "cg_cycle12_yuna",
        "character": null,
        "bgm": "tension_night.mp3",
        "next": "day5_archive_cycle12_49",
        "glitch": {
            "drugBlur": true,
            "drugBlurDuration": 800
        }
    },
    "day5_archive_cycle12_49": {
        "background": "cg_cycle12_yuna",
        "character": null,
        "bgm": "tension_night.mp3",
        "next": "day5_archive_cycle12_50"
    },
    "day5_archive_cycle12_50": {
        "background": "cg_cycle12_yuna",
        "character": null,
        "bgm": "tension_night.mp3",
        "next": "day5_archive_cycle12_51"
    },
    "day5_archive_cycle12_51": {
        "background": "cg_cycle12_yuna",
        "character": null,
        "bgm": "tension_night.mp3",
        "next": "day5_archive_cycle12_52"
    },
    "day5_archive_cycle12_52": {
        "background": "cg_cycle12_yuna",
        "character": null,
        "bgm": "tension_night.mp3",
        "next": "day5_archive_cycle12_53"
    },
    "day5_archive_cycle12_53": {
        "background": "cg_cycle12_yuna",
        "character": null,
        "bgm": "tension_night.mp3",
        "next": "day5_archive_cycle12_54"
    },
    "day5_archive_cycle12_54": {
        "background": "cg_cycle12_yuna",
        "character": null,
        "bgm": "tension_night.mp3",
        "next": "day5_archive_cycle12_55"
    },
    "day5_archive_cycle12_55": {
        "background": "cg_cycle12_yuna",
        "character": null,
        "bgm": "tension_night.mp3",
        "next": "day5_archive_cycle12_56",
        "glitch": {
            "drugBlur": true,
            "drugBlurDuration": 800
        }
    },
    "day5_archive_cycle12_56": {
        "background": "cg_cycle12_yuna",
        "character": null,
        "bgm": "tension_night.mp3",
        "next": "day5_archive_cycle12_57"
    },
    "day5_archive_cycle12_57": {
        "background": "cg_cycle12_yuna",
        "character": null,
        "bgm": "tension_night.mp3",
        "next": "day5_archive_cycle12_58"
    },
    "day5_archive_cycle12_58": {
        "background": "cg_cycle12_yuna",
        "character": null,
        "bgm": "tension_night.mp3",
        "next": "day5_archive_cycle12_59"
    },
    "day5_archive_cycle12_59": {
        "background": "cg_cycle12_yuna",
        "character": null,
        "bgm": "tension_night.mp3",
        "next": "day5_archive_cycle12_60"
    },
    "day5_archive_cycle12_60": {
        "background": "cg_cycle12_yuna",
        "character": null,
        "bgm": "tension_night.mp3",
        "next": "day5_archive_cycle12_61"
    },
    "day5_archive_cycle12_61": {
        "background": "cg_cycle12_yuna",
        "character": null,
        "bgm": "tension_night.mp3",
        "next": "day5_archive_cycle12_62",
        "glitch": {
            "drugBlur": true,
            "drugBlurDuration": 800
        }
    },
    "day5_archive_cycle12_62": {
        "background": "cg_cycle12_yuna",
        "character": null,
        "bgm": "tension_night.mp3",
        "next": "day5_archive_cycle12_63"
    },
    "day5_archive_cycle12_63": {
        "background": "cg_cycle12_yuna",
        "character": null,
        "bgm": "tension_night.mp3",
        "next": "day5_archive_cycle12_64"
    },
    "day5_archive_cycle12_64": {
        "background": "cg_cycle12_yuna",
        "character": null,
        "bgm": "tension_night.mp3",
        "next": "day5_archive_cycle12_65"
    },
    "day5_archive_cycle12_65": {
        "background": "cg_cycle12_yuna",
        "character": null,
        "bgm": "tension_night.mp3",
        "next": "day5_archive_cycle12_66",
        "glitch": {
            "drugBlur": true,
            "drugBlurDuration": 800
        }
    },
    "day5_archive_cycle12_66": {
        "background": "cg_cycle12_yuna",
        "character": null,
        "bgm": "tension_night.mp3",
        "next": "day5_archive_cycle12_67"
    },
    "day5_archive_cycle12_67": {
        "background": "cg_cycle12_yuna",
        "character": null,
        "bgm": "tension_night.mp3",
        "next": "day5_archive_cycle12_68"
    },
    "day5_archive_cycle12_68": {
        "background": "cg_cycle12_yuna",
        "character": null,
        "bgm": "tension_night.mp3",
        "next": "day5_archive_cycle12_69"
    },
    "day5_archive_cycle12_69": {
        "background": "cg_cycle12_yuna",
        "character": null,
        "bgm": "tension_night.mp3",
        "next": "day5_archive_cycle12_70"
    },
    "day5_archive_cycle12_70": {
        "background": "corridor_dark",
        "character": "eunsu_cold",
        "bgm": "tension_night.mp3",
        "next": "day5_archive_cycle12_71"
    },
    "day5_archive_cycle12_71": {
        "background": "corridor_dark",
        "character": "eunsu_cold",
        "bgm": "tension_night.mp3",
        "next": "day5_archive_cycle12_72"
    },
    "day5_archive_cycle12_72": {
        "background": "corridor_dark",
        "character": "eunsu_cold",
        "bgm": "tension_night.mp3",
        "next": "day5_archive_cycle12_73"
    },
    "day5_archive_cycle12_73": {
        "background": "corridor_dark",
        "character": "eunsu_cold",
        "bgm": "tension_night.mp3",
        "next": "day5_archive_cycle12_74"
    },
    "day5_archive_cycle12_74": {
        "background": "corridor_dark",
        "character": null,
        "bgm": "tension_night.mp3",
        "next": "day5_archive_cycle12_75"
    },
    "day5_archive_cycle12_75": {
        "background": "black",
        "character": null,
        "bgm": null,
        "next": "day5_archive_cycle12_76"
    },
    "day5_archive_cycle12_76": {
        "background": "black",
        "character": null,
        "bgm": null,
        "next": "day5_xover_server_4"
    },
    "day5_history_callback_37": {
        "timeOfDay": null,
        "background": "home",
        "character": "yuna_normal",
        "next": "day5_ending_escape_epilogue_18"
    },
    "day5_history_callback_38": {
        "timeOfDay": null,
        "character": null,
        "next": "day5_ending_ghost_epilogue_20"
    },
    "day5_history_callback_39": {
        "timeOfDay": null,
        "background": "ending_complicit_monitors",
        "character": null,
        "next": "day5_ending_complicit_epilogue_12"
    },
    "day5_expansion_action_10_a": {
        "timeOfDay": null,
        "background": "home",
        "character": "yuna_normal",
        "next": "day5_ending_escape_epilogue_25"
    },
    "day5_expansion_action_10_b": {
        "timeOfDay": null,
        "background": "home",
        "character": "yuna_normal",
        "next": "day5_ending_escape_epilogue_25"
    }
});
