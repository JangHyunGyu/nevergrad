/**
 * Day 2-4: Night - part A
 */
if (typeof SCENARIO === 'undefined') var SCENARIO = {};
if (!SCENARIO[2]) SCENARIO[2] = {};

Object.assign(SCENARIO[2], {
// ===== 연락 두절 =====
    "day2_night_start": {
        background: "room_night",
        bgm: "night_calm.mp3",
        character: null,
        night: true,
        next: "day2_night_phone_1"
    },
    "day2_night_phone_1": {
        character: null,
        night: true,
        next: "day2_night_phone_2"
    },
    "day2_night_phone_2": {
        character: null,
        night: true,
        next: "day2_night_phone_3"
    },
    "day2_night_phone_3": {
        character: null,
        night: true,
        next: "day2_night_phone_4"
    },
    "day2_night_phone_4": {
        character: null,
        night: true,
        next: "day2_night_phone_5"
    },
    "day2_night_phone_5": {
        character: null,
        night: true,
        sfx: "sfx_phone_vibrate.mp3",
        vibrate: "notification",
        next: "day2_night_phone_6"
    },
    "day2_night_phone_6": {
        messengerDelay: 2200,
        character: null,
        night: true,
        next: "day2_night_phone_7"
    },
    "day2_night_phone_7": {
        character: null,
        night: true,
        next: "day2_night_phone_8"
    },
    "day2_night_phone_8": {
        character: null,
        night: true,
        next: "day2_night_phone_9"
    },
    "day2_night_phone_9": {
        character: null,
        night: true,
        next: "day2_night_phone_10"
    },
    "day2_night_phone_10": {
        character: null,
        night: true,
        next: "day2_night_phone_11"
    },
    "day2_night_phone_11": {
        character: null,
        night: true,
        next: "day2_night_phone_12"
    },
    "day2_night_phone_12": {
        character: null,
        night: true,
        next: "day2_night_phone_13"
    },
    "day2_night_phone_13": {
        character: null,
        night: true,
        choices: [
            { next: "day2_night_ft_messenger" },
            { next: "day2_night_ft_groupchat", stats: { eunsu: { affinity: -1 } } },
            { next: "day2_night_ft_putdown", stats: { seolhwa: { affinity: 1 } } }
        ]
    },

    // ===== 민수에게 한 번 더 메시지 =====
    "day2_night_ft_messenger": {
        character: null,
        night: true,
        next: "day2_night_ft_messenger_2"
    },
    // 예전 단톡방 확인 → 읽음 수만 그대로, 그제야 민수에게 다시 보냄
    "day2_night_ft_groupchat": {
        character: null,
        night: true,
        next: "day2_night_ft_groupchat_2"
    },
    "day2_night_ft_groupchat_2": {
        character: null,
        night: true,
        next: "day2_night_ft_messenger"
    },
    // 휴대폰을 내려놓음 → 답장 없이 생각만 하고 세아 카톡으로
    "day2_night_ft_putdown": {
        character: null,
        night: true,
        next: "day2_night_ft_putdown_2"
    },
    "day2_night_ft_putdown_2": {
        character: null,
        night: true,
        next: "day2_night_sea_1"
    },
    "day2_night_ft_messenger_2": {
        character: null,
        night: true,
        next: "day2_night_ft_messenger_3"
    },
    "day2_night_ft_messenger_3": {
        messengerDelay: 2500,
        character: null,
        night: true,
        next: "day2_night_ft_messenger_4"
    },
    "day2_night_ft_messenger_4": {
        character: null,
        night: true,
        next: "day2_night_ft_messenger_5"
    },
    "day2_night_ft_messenger_5": {
        character: null,
        night: true,
        next: "day2_night_sea_1"
    },

    // ===== 세아와의 카톡 =====
    "day2_night_sea_1": {
        noTimeFilter: true,
        character: "sea_smile",
        charOpacity: 0.85,
        night: true,
        sfx: "sfx_phone_vibrate.mp3",
        next: "day2_night_sea_2"
    },
    "day2_night_sea_2": {
        noTimeFilter: true,
        character: "sea_smile",
        charOpacity: 0.85,
        night: true,
        messengerDelay: 1200,
        next: "day2_night_sea_3"
    },
    "day2_night_sea_3": {
        noTimeFilter: true,
        character: "sea_smile",
        charOpacity: 0.85,
        night: true,
        messengerDelay: 1200,
        next: "day2_night_sea_4"
    },
    "day2_night_sea_4": {
        noTimeFilter: true,
        character: "sea_smile",
        charOpacity: 0.85,
        night: true,
        next: "day2_night_sea_5"
    },
    "day2_night_sea_5": {
        noTimeFilter: true,
        character: "sea_smile",
        charOpacity: 0.85,
        night: true,
        messengerDelay: 1200,
        next: "day2_night_sea_6"
    },
    "day2_night_sea_6": {
        noTimeFilter: true,
        character: "sea_normal",
        charOpacity: 0.85,
        night: true,
        messengerDelay: 1200,
        next: "day2_night_sea_7"
    },
    "day2_night_sea_7": {
        noTimeFilter: true,
        character: "sea_normal",
        charOpacity: 0.85,
        night: true,
        next: "day2_night_sea_8"
    },
    "day2_night_sea_8": {
        noTimeFilter: true,
        character: "sea_normal",
        charOpacity: 0.85,
        night: true,
        messengerDelay: 1200,
        next: "day2_night_sea_promise_branch"
    },
    "day2_night_sea_promise_branch": {
        night: true,
        branches: [
            { condition: "day2_lunch_with_sea", next: "day2_night_sea_9" }
        ],
        next: "day2_night_sea_9_alt"
    },
    "day2_night_sea_9": {
        noTimeFilter: true,
        character: "sea_shy",
        charOpacity: 0.85,
        night: true,
        messengerDelay: 1200,
        next: "day2_night_sea_10"
    }
});

// Expansion work order 2026-10-16
Object.assign(SCENARIO[2], {
    "day2_night_drawer_1": {
        "night": true,
        "character": null,
        "next": "day2_night_drawer_2"
    },
    "day2_night_drawer_2": {
        "night": true,
        "character": null,
        "next": "day2_night_drawer_3",
        "branches": [
            {
                "condition": "tested_left_grip",
                "next": "day2_history_callback_8"
            }
        ]
    },
    "day2_night_drawer_3": {
        "night": true,
        "character": null,
        "next": "day2_night_drawer_4"
    },
    "day2_night_drawer_4": {
        "night": true,
        "character": null,
        "next": "day2_night_drawer_5"
    },
    "day2_night_drawer_5": {
        "night": true,
        "character": null,
        "next": "day2_night_drawer_6"
    },
    "day2_night_drawer_6": {
        "night": true,
        "character": null,
        "next": "day2_night_drawer_7"
    },
    "day2_night_drawer_7": {
        "night": true,
        "character": null,
        "next": "day2_night_drawer_8"
    },
    "day2_night_drawer_8": {
        "night": true,
        "character": null,
        "next": "day2_night_drawer_9"
    },
    "day2_night_drawer_9": {
        "night": true,
        "character": null,
        "next": "day2_night_drawer_choice"
    },
    "day2_night_drawer_choice": {
        "night": true,
        "choices": [
            {
                "next": "day2_night_drawer_light_1",
                "setFlags": [
                    "found_washed_note"
                ],
                "stats": {
                    "seolhwa": {
                        "affinity": 2
                    },
                    "yuna": {
                        "affinity": 1
                    }
                }
            },
            {
                "next": "day2_night_drawer_laundry_1",
                "stats": {
                    "eunsu": {
                        "affinity": 2
                    }
                }
            },
            {
                "next": "day2_night_drawer_bin_1",
                "stats": {
                    "sea": {
                        "affinity": 1
                    }
                }
            }
        ]
    },
    "day2_night_drawer_light_1": {
        "night": true,
        "character": null,
        "next": "day2_night_drawer_light_2"
    },
    "day2_night_drawer_light_2": {
        "night": true,
        "character": null,
        "next": "day2_night_drawer_light_3"
    },
    "day2_night_drawer_light_3": {
        "night": true,
        "character": null,
        "next": "day2_night_drawer_light_4"
    },
    "day2_night_drawer_light_4": {
        "night": true,
        "character": null,
        "next": "day2_night_drawer_light_5"
    },
    "day2_night_drawer_light_5": {
        "night": true,
        "character": null,
        "next": "day2_night_drawer_light_6"
    },
    "day2_night_drawer_light_6": {
        "night": true,
        "character": null,
        "next": "day2_night_drawer_light_7"
    },
    "day2_night_drawer_light_7": {
        "night": true,
        "character": null,
        "next": "day2_night_drawer_light_8"
    },
    "day2_night_drawer_light_8": {
        "night": true,
        "character": null,
        "next": "day2_night_drawer_light_9"
    },
    "day2_night_drawer_light_9": {
        "night": true,
        "character": null,
        "next": "day2_night_drawer_join_1"
    },
    "day2_night_drawer_laundry_1": {
        "night": true,
        "character": null,
        "next": "day2_night_drawer_laundry_2"
    },
    "day2_night_drawer_laundry_2": {
        "night": true,
        "character": null,
        "next": "day2_night_drawer_laundry_3"
    },
    "day2_night_drawer_laundry_3": {
        "night": true,
        "character": null,
        "next": "day2_night_drawer_laundry_4"
    },
    "day2_night_drawer_laundry_4": {
        "night": true,
        "character": null,
        "next": "day2_night_drawer_laundry_5"
    },
    "day2_night_drawer_laundry_5": {
        "night": true,
        "character": null,
        "next": "day2_night_drawer_laundry_6"
    },
    "day2_night_drawer_laundry_6": {
        "night": true,
        "character": null,
        "next": "day2_night_drawer_join_1"
    },
    "day2_night_drawer_bin_1": {
        "night": true,
        "character": null,
        "next": "day2_night_drawer_bin_2"
    },
    "day2_night_drawer_bin_2": {
        "night": true,
        "character": null,
        "next": "day2_night_drawer_bin_3"
    },
    "day2_night_drawer_bin_3": {
        "night": true,
        "character": null,
        "next": "day2_night_drawer_bin_4"
    },
    "day2_night_drawer_bin_4": {
        "night": true,
        "character": null,
        "next": "day2_night_drawer_join_1"
    },
    "day2_night_drawer_join_1": {
        "night": true,
        "character": null,
        "choices": [
            {
                "next": "day2_expansion_action_3_a"
            },
            {
                "next": "day2_expansion_action_3_b"
            },
            {
                "next": "day2_night_drawer_join_2"
            }
        ]
    },
    "day2_night_drawer_join_2": {
        "night": true,
        "character": null,
        "next": "day2_night_drawer_join_3",
        "branches": [
            {
                "condition": "ignored_sea_msg",
                "next": "day2_history_callback_9"
            }
        ]
    },
    "day2_night_drawer_join_3": {
        "night": true,
        "character": null,
        "next": "day2_night_drawer_join_4"
    },
    "day2_night_drawer_join_4": {
        "night": true,
        "character": null,
        "next": "day2_night_dream_1"
    },
    "day2_history_callback_8": {
        "night": true,
        "character": null,
        "next": "day2_night_drawer_3"
    },
    "day2_history_callback_9": {
        "night": true,
        "character": null,
        "next": "day2_night_drawer_join_3"
    },
    "day2_expansion_action_3_a": {
        "night": true,
        "character": null,
        "next": "day2_night_drawer_join_2"
    },
    "day2_expansion_action_3_b": {
        "night": true,
        "character": null,
        "next": "day2_night_drawer_join_2"
    }
});
