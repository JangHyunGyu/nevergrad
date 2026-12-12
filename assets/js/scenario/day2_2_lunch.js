/**
 * ============================================================================
 * Day 2-2: Lunch - 점심시간의 네 갈래
 * ============================================================================
 * 4 route choices: 세아/유나/리인/옥상
 * - 세아: 도시락 (치킨가스, 꽃당근, 미니김밥), 주말 약속, 이어폰 공유
 * - 유나: 도서관 사진, 고양이 도토리, "이 학교에 전에 온 적 있어요?" 복선
 * - 리인: 건강검진, 꿈 질문, 카모마일 차, "사람이 너무 좋으면 불안" 고백
 * - 옥상: 은수 통화 목격 ("안정적입니다... 5일 안으로")
 * ============================================================================
 */

if (typeof SCENARIO === 'undefined') var SCENARIO = {};
if (!SCENARIO[2]) SCENARIO[2] = {};

Object.assign(SCENARIO[2], {

    // ===== 점심 시작 & 선택지 =====
    "day2_lunch_start": {
        background: "classroom",
        character: null,
        next: "day2_lunch_choice"
    },
    "day2_lunch_choice": {
        character: null,
        choices: [
            { next: "day2_lunch_sea_1", setFlags: ["day2_lunch_with_sea"], stats: { sea: { affinity: 5 } } },
            { next: "day2_lunch_yuna_1", condition: "met_yuna", setFlags: ["yuna_route_started"], stats: { yuna: { affinity: 5 } } },
            { next: "day2_lunch_riin_1", condition: "met_riin", stats: { riin: { affinity: 5 } } },
            { next: "day2_lunch_rooftop_1", stats: { eunsu: { affinity: 3 }, sea: { affinity: -2 } } }
        ]
    },

    // ===== Route A: 세아 — 도시락 (sea_1 ~ sea_25) =====
    "day2_lunch_sea_1": {
        background: "classroom",
        character: "sea_normal",
        next: "day2_lunch_sea_2"
    },
    "day2_lunch_sea_2": {
        character: "sea_normal",
        next: "day2_lunch_sea_3"
    },
    "day2_lunch_sea_3": {
        character: "sea_smile",
        next: "day2_lunch_sea_4"
    },
    "day2_lunch_sea_4": {
        character: "sea_smile",
        next: "day2_lunch_sea_5"
    },
    "day2_lunch_sea_5": {
        character: "sea_normal",
        next: "day2_lunch_sea_6"
    },
    "day2_lunch_sea_6": {
        character: "sea_normal",
        next: "day2_lunch_sea_7"
    },
    "day2_lunch_sea_7": {
        character: "sea_sad",
        next: "day2_lunch_sea_8"
    },
    "day2_lunch_sea_8": {
        character: "sea_sad",
        next: "day2_lunch_sea_9"
    },
    "day2_lunch_sea_9": {
        character: "sea_sad",
        next: "day2_lunch_sea_10"
    },
    "day2_lunch_sea_10": {
        character: "sea_normal",
        next: "day2_lunch_sea_11"
    },
    "day2_lunch_sea_11": {
        character: "sea_smile",
        next: "day2_lunch_sea_12"
    },
    "day2_lunch_sea_12": {
        character: "sea_smile",
        next: "day2_lunch_sea_carrot_1"
    },
    "day2_lunch_sea_13": {
        character: "sea_normal",
        next: "day2_lunch_sea_14"
    },
    "day2_lunch_sea_14": {
        character: "sea_normal",
        next: "day2_lunch_sea_15"
    },
    "day2_lunch_sea_15": {
        character: "sea_normal",
        next: "day2_lunch_sea_16"
    },
    "day2_lunch_sea_16": {
        character: "sea_normal",
        next: "day2_lunch_sea_17"
    },
    "day2_lunch_sea_17": {
        character: "sea_smile",
        next: "day2_lunch_sea_18"
    },
    "day2_lunch_sea_18": {
        character: "sea_smile",
        next: "day2_lunch_sea_19"
    },
    "day2_lunch_sea_19": {
        character: "sea_shy",
        next: "day2_lunch_sea_20"
    },
    "day2_lunch_sea_20": {
        character: "sea_shy",
        next: "day2_lunch_sea_21"
    },
    "day2_lunch_sea_21": {
        character: "sea_normal",
        next: "day2_lunch_sea_22"
    },
    "day2_lunch_sea_22": {
        character: "sea_serious",
        next: "day2_lunch_sea_23"
    },
    "day2_lunch_sea_23": {
        character: "sea_normal",
        next: "day2_lunch_sea_24"
    },
    "day2_lunch_sea_24": {
        character: "sea_normal",
        next: "day2_lunch_sea_25"
    },
    "day2_lunch_sea_25": {
        character: "sea_smile",
        next: "day2_lunch_sea_ticket_choice"
    },

    // ===== Route B: 유나 — 도서관 (yuna_1 ~ yuna_24) =====
    "day2_lunch_yuna_1": {
        background: "library",
        character: "yuna_shy",
        next: "day2_lunch_yuna_2"
    },
    "day2_lunch_yuna_2": {
        character: "yuna_smile",
        next: "day2_lunch_yuna_3"
    },
    "day2_lunch_yuna_3": {
        character: "yuna_shy",
        // SCENARIO.md 5502: NG+ 시 유나가 "이건 제가 찍은 게 아닌데요?" 0.9초 유령
        glitch: {
            ngPlusGhostText: {
                ko: "\uc774\uac74 \uc81c\uac00 \ucc0d\uc740 \uac8c \uc544\ub2cc\ub370\uc694?",
                en: "...I didn't take this photo, though?",
                ja: "...\u3053\u308c\u3001\u79c1\u304c\u64ae\u3063\u305f\u3082\u306e\u3058\u3083\u306a\u3044\u3067\u3059\u3051\u3069?",
                es: "...Pero yo no tome esta foto.",
                fr: "...Pourtant, ce n'est pas moi qui ai pris cette photo.",
                de: "...Dieses Foto habe ich aber nicht gemacht.",
                pt: "...Mas nao fui eu que tirei esta foto.",
                zh: "这不是我拍的吧？",
                "zh-tw": "這不是我拍的吧？"
            },
            ghostDuration: 900,
            ghostY: 65
        },
        next: "day2_lunch_yuna_4"
    },
    "day2_lunch_yuna_4": {
        character: "yuna_shy",
        next: "day2_lunch_yuna_5"
    },
    "day2_lunch_yuna_5": {
        character: "yuna_normal",
        next: "day2_lunch_yuna_6"
    },
    "day2_lunch_yuna_6": {
        character: "yuna_normal",
        next: "day2_lunch_yuna_7"
    },
    "day2_lunch_yuna_7": {
        character: "yuna_normal",
        next: "day2_lunch_yuna_8"
    },
    "day2_lunch_yuna_8": {
        character: "yuna_smile",
        next: "day2_lunch_yuna_9"
    },
    "day2_lunch_yuna_9": {
        character: "yuna_normal",
        next: "day2_lunch_yuna_10"
    },
    "day2_lunch_yuna_10": {
        character: "yuna_normal",
        next: "day2_lunch_yuna_11"
    },
    "day2_lunch_yuna_11": {
        character: "yuna_shy",
        next: "day2_lunch_yuna_12"
    },
    "day2_lunch_yuna_12": {
        character: "yuna_normal",
        next: "day2_lunch_yuna_13"
    },
    "day2_lunch_yuna_13": {
        character: "yuna_normal",
        next: "day2_lunch_yuna_14"
    },
    "day2_lunch_yuna_14": {
        character: "yuna_serious",
        next: "day2_lunch_yuna_15"
    },
    "day2_lunch_yuna_15": {
        character: "yuna_serious",
        next: "day2_lunch_yuna_16"
    },
    "day2_lunch_yuna_16": {
        character: "yuna_serious",
        next: "day2_lunch_yuna_17"
    },
    "day2_lunch_yuna_17": {
        character: "yuna_normal",
        next: "day2_lunch_yuna_18"
    },
    "day2_lunch_yuna_18": {
        character: "yuna_normal",
        next: "day2_lunch_yuna_19"
    },
    "day2_lunch_yuna_19": {
        character: "yuna_shy",
        next: "day2_lunch_yuna_20"
    },
    "day2_lunch_yuna_20": {
        character: "yuna_serious",
        next: "day2_lunch_yuna_21"
    },
    "day2_lunch_yuna_21": {
        character: "yuna_normal",
        next: "day2_lunch_yuna_22"
    },
    "day2_lunch_yuna_22": {
        character: "yuna_normal",
        next: "day2_lunch_yuna_23"
    },
    "day2_lunch_yuna_23": {
        character: "yuna_normal",
        next: "day2_lunch_yuna_24"
    },
    "day2_lunch_yuna_24": {
        character: "yuna_shy",
        next: "day2_lunch_yuna_map_choice"
    },

    // ===== Route C: 리인 — 건강검진 (riin_1 ~ riin_29) =====
    "day2_lunch_riin_1": {
        background: "nurse_office",
        character: "riin_gentle",
        next: "day2_lunch_riin_2"
    },
    "day2_lunch_riin_2": {
        character: "riin_gentle",
        next: "day2_lunch_riin_3"
    },
    "day2_lunch_riin_3": {
        character: "riin_smile",
        next: "day2_lunch_riin_4"
    },
    "day2_lunch_riin_4": {
        character: "riin_smile",
        next: "day2_lunch_riin_5"
    },
    "day2_lunch_riin_5": {
        character: "riin_normal",
        next: "day2_lunch_riin_6"
    },
    "day2_lunch_riin_6": {
        character: "riin_normal",
        next: "day2_lunch_riin_7"
    },
    "day2_lunch_riin_7": {
        character: "riin_serious",
        next: "day2_lunch_riin_8"
    },
    "day2_lunch_riin_8": {
        character: "riin_normal",
        next: "day2_lunch_riin_9"
    },
    "day2_lunch_riin_9": {
        character: "riin_normal",
        next: "day2_lunch_riin_10"
    },
    "day2_lunch_riin_10": {
        character: "riin_normal",
        next: "day2_lunch_riin_11"
    },
    "day2_lunch_riin_11": {
        character: "riin_normal",
        next: "day2_lunch_riin_12"
    },
    "day2_lunch_riin_12": {
        character: "riin_normal",
        next: "day2_lunch_riin_13"
    },
    "day2_lunch_riin_13": {
        character: "riin_serious",
        next: "day2_lunch_riin_14"
    },
    "day2_lunch_riin_14": {
        character: "riin_serious",
        next: "day2_lunch_riin_15"
    },
    "day2_lunch_riin_15": {
        character: "riin_normal",
        next: "day2_lunch_riin_16"
    },
    "day2_lunch_riin_16": {
        character: "riin_gentle",
        next: "day2_lunch_riin_17"
    },
    "day2_lunch_riin_17": {
        character: "riin_gentle",
        next: "day2_lunch_riin_18"
    },
    "day2_lunch_riin_18": {
        character: "riin_gentle",
        next: "day2_lunch_riin_cup_1"
    },
    "day2_lunch_riin_19": {
        character: "riin_smile",
        next: "day2_lunch_riin_20"
    },
    "day2_lunch_riin_20": {
        character: "riin_smile",
        next: "day2_lunch_riin_21"
    },
    "day2_lunch_riin_21": {
        character: "riin_smile",
        next: "day2_lunch_riin_22"
    },
    "day2_lunch_riin_22": {
        character: "riin_smile",
        next: "day2_lunch_riin_23"
    },
    "day2_lunch_riin_23": {
        character: "riin_smile",
        next: "day2_lunch_riin_24"
    },
    "day2_lunch_riin_24": {
        character: "riin_normal",
        next: "day2_lunch_riin_25"
    },
    "day2_lunch_riin_25": {
        character: "riin_normal",
        next: "day2_lunch_riin_26"
    },
    "day2_lunch_riin_26": {
        character: "riin_normal",
        next: "day2_lunch_riin_27"
    },
    "day2_lunch_riin_27": {
        character: "riin_strained_smile",
        next: "day2_lunch_riin_28"
    },
    "day2_lunch_riin_28": {
        character: "riin_gentle",
        next: "day2_lunch_riin_29"
    },
    "day2_lunch_riin_29": {
        character: "riin_gentle",
        next: "day2_lunch_riin_pulse_choice"
    },

    // ===== Route D: 옥상 — 은수의 통화 목격 (rooftop_1 ~ rooftop_11) =====
    "day2_lunch_rooftop_1": {
        background: "stairway",
        character: null,
        next: "day2_lunch_rooftop_2"
    },
    "day2_lunch_rooftop_2": {
        character: "eunsu_serious",
        next: "day2_lunch_rooftop_3"
    },
    "day2_lunch_rooftop_3": {
        character: "eunsu_normal",
        next: "day2_lunch_rooftop_4"
    },
    "day2_lunch_rooftop_4": {
        character: "eunsu_warm",
        next: "day2_lunch_rooftop_5"
    },
    "day2_lunch_rooftop_5": {
        character: "eunsu_warm",
        next: "day2_lunch_rooftop_6"
    },
    "day2_lunch_rooftop_6": {
        character: "eunsu_gentle",
        next: "day2_lunch_rooftop_7"
    },
    "day2_lunch_rooftop_7": {
        character: "eunsu_gentle",
        next: "day2_lunch_rooftop_8"
    },
    "day2_lunch_rooftop_8": {
        character: null,
        background: "rooftop",
        next: "day2_lunch_rooftop_9"
    },
    "day2_lunch_rooftop_9": {
        character: null,
        next: "day2_lunch_rooftop_9a"
    },
    "day2_lunch_rooftop_9a": {
        character: null,
        next: "day2_lunch_rooftop_10"
    },
    "day2_lunch_rooftop_10": {
        character: null,
        next: "day2_lunch_rooftop_10a"
    },
    "day2_lunch_rooftop_10a": {
        character: null,
        next: "day2_lunch_rooftop_10b"
    },
    "day2_lunch_rooftop_10b": {
        character: null,
        next: "day2_lunch_rooftop_11"
    },
    "day2_lunch_rooftop_11": {
        character: null,
        next: "day2_lunch_rooftop_step_choice"
    },

    // ===== 점심 종료 =====
    "day2_lunch_end": {
        background: "classroom",
        character: null,
        changeSlot: "afterschool",
        next: "day2_after_start"
    },
    "day2_lunch_sea_carrot_1": {
        character: "sea_smile",
        next: "day2_lunch_sea_carrot_2"
    },
    "day2_lunch_sea_carrot_2": {
        character: "sea_smile",
        next: "day2_lunch_sea_carrot_3"
    },
    "day2_lunch_sea_carrot_3": {
        character: "sea_smile",
        next: "day2_lunch_sea_carrot_4"
    },
    "day2_lunch_sea_carrot_4": {
        character: "sea_smile",
        next: "day2_lunch_sea_13"
    },
    "day2_lunch_riin_cup_1": {
        character: "riin_gentle",
        next: "day2_lunch_riin_cup_2"
    },
    "day2_lunch_riin_cup_2": {
        character: "riin_gentle",
        next: "day2_lunch_riin_cup_3"
    },
    "day2_lunch_riin_cup_3": {
        character: "riin_gentle",
        next: "day2_lunch_riin_19"
    }
});

Object.assign(SCENARIO[2], {
"day2_lunch_sea_ticket_choice": {
        character: "sea_smile",
        choices: [
            { next: "day2_lunch_sea_tkt_1", stats: { sea: { affinity: 3 } } },
            { next: "day2_lunch_sea_tkt_8", setFlags: ["saw_sea_playlist_dates"], stats: { sea: { affinity: 1 }, seolhwa: { affinity: 2 } } }
        ]
    },
    "day2_lunch_sea_tkt_1": { character: "sea_normal", next: "day2_lunch_sea_tkt_2" },
    "day2_lunch_sea_tkt_2": { character: "sea_serious", next: "day2_lunch_sea_tkt_3" },
    "day2_lunch_sea_tkt_3": { character: "sea_smile", next: "day2_lunch_sea_tkt_4" },
    "day2_lunch_sea_tkt_4": { character: "sea_smile", next: "day2_lunch_sea_tkt_5" },
    "day2_lunch_sea_tkt_5": { character: "sea_smile", next: "day2_lunch_sea_tkt_6" },
    "day2_lunch_sea_tkt_6": { character: "sea_normal", next: "day2_lunch_sea_tkt_7" },
    "day2_lunch_sea_tkt_7": { character: "sea_smile", next: "day2_lunch_sea_tkt_13" },
    "day2_lunch_sea_tkt_8": { character: "sea_normal", next: "day2_lunch_sea_tkt_9" },
    "day2_lunch_sea_tkt_9": { character: "sea_serious", next: "day2_lunch_sea_tkt_10" },
    "day2_lunch_sea_tkt_10": { character: "sea_normal", next: "day2_lunch_sea_tkt_11" },
    "day2_lunch_sea_tkt_11": { character: "sea_normal", next: "day2_lunch_sea_tkt_12" },
    "day2_lunch_sea_tkt_12": { character: "sea_smile", next: "day2_lunch_sea_tkt_13" },
    "day2_lunch_sea_tkt_13": { character: "sea_smile", next: "day2_lunch_end" },

    "day2_lunch_yuna_map_choice": {
        character: "yuna_normal",
        choices: [
            { next: "day2_lunch_yuna_map_1", setFlags: ["saw_yuna_double_shadow"], stats: { yuna: { affinity: 2 }, seolhwa: { affinity: 2 } } },
            { next: "day2_lunch_yuna_map_8", setFlags: ["learned_old_building_darkroom"], stats: { yuna: { affinity: 4 } } }
        ]
    },
    "day2_lunch_yuna_map_1": { character: "yuna_normal", next: "day2_lunch_yuna_map_2" },
    "day2_lunch_yuna_map_2": { character: "yuna_scared", next: "day2_lunch_yuna_map_3" },
    "day2_lunch_yuna_map_3": { character: "yuna_normal", next: "day2_lunch_yuna_map_4" },
    "day2_lunch_yuna_map_4": { character: "yuna_scared", next: "day2_lunch_yuna_map_5" },
    "day2_lunch_yuna_map_5": { character: "yuna_shy", next: "day2_lunch_yuna_map_6" },
    "day2_lunch_yuna_map_6": { character: "yuna_normal", next: "day2_lunch_yuna_map_7" },
    "day2_lunch_yuna_map_7": { character: "yuna_shy", next: "day2_lunch_yuna_map_12" },
    "day2_lunch_yuna_map_8": { character: "yuna_normal", next: "day2_lunch_yuna_map_9" },
    "day2_lunch_yuna_map_9": { character: "yuna_normal", next: "day2_lunch_yuna_map_10" },
    "day2_lunch_yuna_map_10": { character: "yuna_normal", next: "day2_lunch_yuna_map_11" },
    "day2_lunch_yuna_map_11": { character: "yuna_serious", next: "day2_lunch_yuna_map_12" },
    "day2_lunch_yuna_map_12": { character: "yuna_normal", next: "day2_lunch_yuna_map_13" },
    "day2_lunch_yuna_map_13": { character: "yuna_smile", next: "day2_lunch_end" },

    "day2_lunch_riin_pulse_choice": {
        character: "riin_gentle",
        choices: [
            { next: "day2_lunch_riin_pls_1", setFlags: ["saw_duplicate_health_chart"], stats: { riin: { affinity: 1 }, seolhwa: { affinity: 2 } } },
            { next: "day2_lunch_riin_pls_8", stats: { riin: { affinity: 3 } } }
        ]
    },
    "day2_lunch_riin_pls_1": { character: "riin_normal", next: "day2_lunch_riin_pls_2" },
    "day2_lunch_riin_pls_2": { character: "riin_normal", next: "day2_lunch_riin_pls_3" },
    "day2_lunch_riin_pls_3": { character: "riin_strained_smile", next: "day2_lunch_riin_pls_4" },
    "day2_lunch_riin_pls_4": { character: "riin_gentle", next: "day2_lunch_riin_pls_5" },
    "day2_lunch_riin_pls_5": { character: "riin_normal", next: "day2_lunch_riin_pls_6" },
    "day2_lunch_riin_pls_6": { character: "riin_strained_smile", next: "day2_lunch_riin_pls_7" },
    "day2_lunch_riin_pls_7": { character: "riin_gentle", next: "day2_lunch_riin_pls_13" },
    "day2_lunch_riin_pls_8": { character: "riin_normal", next: "day2_lunch_riin_pls_9" },
    "day2_lunch_riin_pls_9": { character: "riin_serious", next: "day2_lunch_riin_pls_10" },
    "day2_lunch_riin_pls_10": { character: "riin_serious", next: "day2_lunch_riin_pls_11" },
    "day2_lunch_riin_pls_11": { character: "riin_normal", next: "day2_lunch_riin_pls_12" },
    "day2_lunch_riin_pls_12": { character: "riin_gentle", next: "day2_lunch_riin_pls_13" },
    "day2_lunch_riin_pls_13": { character: "riin_gentle", next: "day2_lunch_end" },

    "day2_lunch_rooftop_step_choice": {
        character: null,
        choices: [
            { next: "day2_lunch_rooftop_stp_1", stats: { seolhwa: { affinity: 3 } } },
            { next: "day2_lunch_rooftop_stp_7", setFlags: ["found_cycle13_sticker"], stats: { eunsu: { affinity: 2 }, seolhwa: { affinity: 2 } } }
        ]
    },
    "day2_lunch_rooftop_stp_1": { character: null, next: "day2_lunch_rooftop_stp_2" },
    "day2_lunch_rooftop_stp_2": { character: null, next: "day2_lunch_rooftop_stp_3" },
    "day2_lunch_rooftop_stp_3": { character: null, next: "day2_lunch_rooftop_stp_4" },
    "day2_lunch_rooftop_stp_4": { character: null, next: "day2_lunch_rooftop_stp_5" },
    "day2_lunch_rooftop_stp_5": { character: null, next: "day2_lunch_rooftop_stp_6" },
    "day2_lunch_rooftop_stp_6": { character: null, next: "day2_lunch_rooftop_stp_13" },
    "day2_lunch_rooftop_stp_7": { background: "stairway", character: null, next: "day2_lunch_rooftop_stp_8" },
    "day2_lunch_rooftop_stp_8": { character: null, next: "day2_lunch_rooftop_stp_9" },
    "day2_lunch_rooftop_stp_9": { character: null, next: "day2_lunch_rooftop_stp_10" },
    "day2_lunch_rooftop_stp_10": { character: null, next: "day2_lunch_rooftop_stp_11" },
    "day2_lunch_rooftop_stp_11": { character: null, next: "day2_lunch_rooftop_stp_12" },
    "day2_lunch_rooftop_stp_12": { character: null, next: "day2_lunch_rooftop_stp_13" },
    "day2_lunch_rooftop_stp_13": { background: "corridor", character: null, next: "day2_lunch_end" }
});
