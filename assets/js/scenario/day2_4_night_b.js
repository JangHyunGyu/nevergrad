/**
 * Day 2-4: Night - part B
 */
if (typeof SCENARIO === 'undefined') var SCENARIO = {};
if (!SCENARIO[2]) SCENARIO[2] = {};

Object.assign(SCENARIO[2], {
"day2_night_sea_9_alt": {
        noTimeFilter: true,
        character: "sea_normal",
        charOpacity: 0.85,
        night: true,
        messengerDelay: 1200,
        next: "day2_night_sea_13"
    },
    "day2_night_sea_10": {
        noTimeFilter: true,
        character: "sea_normal",
        charOpacity: 0.85,
        night: true,
        next: "day2_night_sea_11"
    },
    "day2_night_sea_11": {
        noTimeFilter: true,
        character: "sea_smile",
        charOpacity: 0.85,
        night: true,
        messengerDelay: 1200,
        next: "day2_night_sea_12"
    },
    "day2_night_sea_12": {
        noTimeFilter: true,
        character: "sea_smile",
        charOpacity: 0.85,
        night: true,
        messengerDelay: 1200,
        next: "day2_night_sea_13"
    },
    "day2_night_sea_13": {
        noTimeFilter: true,
        character: "sea_smile",
        charOpacity: 0.85,
        night: true,
        next: "day2_night_sea_14"
    },

    // ===== 폰 내려놓기 — 은수 선생님 메시지 =====
    "day2_night_sea_14": {
        character: null,
        night: true,
        sfx: "sfx_phone_vibrate.mp3",
        vibrate: "notification",
        next: "day2_night_sea_14a"
    },
    "day2_night_sea_14a": {
        character: null,
        night: true,
        next: "day2_night_eunsu_1"
    },
    "day2_night_eunsu_1": {
        noTimeFilter: true,
        character: "eunsu_smile",
        charOpacity: 0.85,
        night: true,
        messengerDelay: 1200,
        next: "day2_night_eunsu_2"
    },
    "day2_night_eunsu_2": {
        noTimeFilter: true,
        character: "eunsu_gentle",
        charOpacity: 0.85,
        night: true,
        messengerDelay: 1200,
        next: "day2_night_eunsu_3"
    },
    "day2_night_eunsu_3": {
        noTimeFilter: true,
        character: "eunsu_warm",
        charOpacity: 0.85,
        night: true,
        next: "day2_night_eunsu_4"
    },
    "day2_night_eunsu_4": {
        noTimeFilter: true,
        character: "eunsu_warm",
        charOpacity: 0.85,
        night: true,
        messengerDelay: 800,
        next: "day2_night_eunsu_5"
    },
    "day2_night_eunsu_5": {
        character: null,
        night: true,
        next: "day2_night_flash_1"
    },

    // ===== 잠들기 전 — 데자뷔 플래시 (MEMORY LEAK) =====
    "day2_night_flash_1": {
        character: null,
        night: true,
        next: "day2_night_flash_2"
    },
    "day2_night_flash_2": {
        background: "corridor_dark",
        character: null,
        rain: true,
        sfx: "sfx_rain_loop.mp3",
        glitch: { noise: true, noiseDuration: 300 },
        next: "day2_night_flash_3"
    },
    "day2_night_flash_3": {
        character: null,
        rain: true,
        next: "day2_night_flash_4"
    },
    "day2_night_flash_4": {
        character: null,
        rain: true,
        next: "day2_night_flash_5"
    },
    "day2_night_flash_5": {
        background: "room_night",
        character: null,
        night: true,
        sfx: "sfx_heartbeat_fast.mp3",
        stopSfx: "sfx_rain_loop.mp3",
        glitch: { noise: true, noiseDuration: 500 },
        unskippable: true,
        next: "day2_night_flash_6"
    },
    "day2_night_flash_6": {
        character: null,
        night: true,
        next: "day2_night_flash_7"
    },
    "day2_night_flash_7": {
        character: null,
        night: true,
        next: "day2_night_flash_8"
    },

    // ── 주인공 능동성: 데자뷔에 불안 → 스스로 학교 검색 ──
    "day2_night_flash_8": {
        character: null,
        night: true,
        next: "day2_night_search_1"
    },
    "day2_night_search_1": {
        character: null,
        night: true,
        stopSfx: "sfx_heartbeat_fast.mp3",
        next: "day2_night_search_2"
    },
    "day2_night_search_2": {
        character: null,
        night: true,
        next: "day2_night_search_3"
    },
    "day2_night_search_3": {
        character: null,
        night: true,
        next: "day2_night_search_4"
    },
    "day2_night_search_4": {
        character: null,
        night: true,
        next: "day2_night_search_5"
    },
    "day2_night_search_5": {
        "character": null,
        "night": true,
        "next": "day2_night_drawer_1"
    },

    // ===== 설화의 꿈 =====
    "day2_night_dream_1": {
        background: "black",
        bgm: null,
        sfx: "sfx_heartbeat.mp3",
        character: null,
        night: true,
        unskippable: true,
        next: "day2_night_dream_2"
    },
    "day2_night_dream_2": {
        character: null,
        background: "classroom_empty",
        night: true,
        next: "day2_night_dream_3"
    },
    "day2_night_dream_3": {
        character: null,
        night: true,
        next: "day2_night_dream_4"
    },
    "day2_night_dream_4": {
        character: null,
        night: true,
        next: "day2_night_dream_5"
    },
    "day2_night_dream_5": {
        character: null,
        night: true,
        next: "day2_night_dream_6"
    },
    "day2_night_dream_6": {
        character: "seolhwa_smile",
        charOpacity: 0.78,
        night: true,
        setFlags: ["dream_seolhwa_day2"],
        next: "day2_night_dream_7"
    },
    "day2_night_dream_7": {
        character: "seolhwa_sad",
        charOpacity: 0.78,
        night: true,
        next: "day2_night_dream_7a"
    },
    "day2_night_dream_7a": {
        character: "seolhwa_fade",
        charOpacity: 0.55,
        night: true,
        glitch: { noise: true, noiseDuration: 500 },
        next: "day2_night_dream_8"
    },
    "day2_night_dream_8": {
        character: null,
        night: true,
        glitch: { noise: true, noiseDuration: 800 },
        next: "day2_night_dream_9"
    },
    "day2_night_dream_9": {
        background: "black",
        character: null,
        night: true,
        next: "day2_night_wake_1"
    },

    // ===== 기상 =====
    "day2_night_wake_1": {
        background: "room_morning",
        character: null,
        dawn: true,
        next: "day2_night_wake_2"
    },
    "day2_night_wake_2": {
        character: "seolhwa_fade",
        charOpacity: 0.35,
        dawn: true,
        next: "day2_night_wake_3"
    },
    "day2_night_wake_3": {
        character: null,
        dawn: true,
        // SCENARIO.md: Day 2 밤 핸드폰 알림 글리치 (0.3초 — 8~12% 위화감, 스포일러 없음)
        glitch: {
            phoneFlash: true,
            phoneFlashText: {
                ko: "[\ud574\ub3cb\uc774 \uc548\uc804 \uc571] \uc57c\uac04 \uc704\uce58 \ud655\uc778 \uc644\ub8cc \u2014 \uc218\uba74 \uc0c1\ud0dc \uac10\uc9c0",
                en: "[Haedoji Safety App] Night check-in complete — sleep state detected",
                ja: "[\u30d8\u30c9\u30b8\u5b89\u5168\u30a2\u30d7\u30ea] \u591c\u9593\u4f4d\u7f6e\u78ba\u8a8d\u5b8c\u4e86 \u2014 \u7761\u7720\u72b6\u614b\u691c\u77e5",
                es: "[App de Seguridad Haedoji] Registro nocturno completo — estado de sue\u00f1o detectado",
                fr: "[App S\u00e9curit\u00e9 Haedoji] Contr\u00f4le nocturne termin\u00e9 — \u00e9tat de sommeil d\u00e9tect\u00e9",
                de: "[Haedoji Sicherheits-App] Nacht-Check abgeschlossen — Schlafzustand erkannt",
                pt: "[App de Seguran\u00e7a Haedoji] Verifica\u00e7\u00e3o noturna conclu\u00edda — estado de sono detectado",
                zh: "[\u65e5\u51fa\u667a\u6167\u6821\u56ed \u5b66\u751f\u5b89\u5168App] \u591c\u95f4\u4f4d\u7f6e\u5df2\u786e\u8ba4 \u2014 \u68c0\u6d4b\u5230\u7761\u7720\u72b6\u6001",
                'zh-tw': "[\u65e5\u51fa\u667a\u6167\u6821\u5712 \u5b78\u751f\u5b89\u5168App] \u591c\u9593\u4f4d\u7f6e\u5df2\u78ba\u8a8d \u2014 \u6aa2\u6e2c\u5230\u7761\u7720\u72c0\u614b"
            },
            phoneFlashDuration: 300
        },
        next: "day2_night_end"
    },

    // ===== 2일차 종료 =====
    "day2_night_end": {
        background: "black",
        character: null,
        night: true,
        stopSfx: true,
        changeDay: 3,
        changeSlot: "morning",
        next: "day3_morning_start"
    }
});
