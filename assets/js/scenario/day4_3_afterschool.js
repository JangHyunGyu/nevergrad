if(typeof SCENARIO==='undefined')var SCENARIO={};if(!SCENARIO[4])SCENARIO[4]={};Object.assign(SCENARIO[4],{"day4_after_start":{background:"classroom",bgm:"tension.mp3",character:null,unskippable:true,next:"day4_after_start_2"},"day4_after_start_2":{character:null,next:"day4_after_start_3"},"day4_after_start_3":{character:null,next:"day4_xover_yuna_1"},"day4_xover_yuna_1":{ charOpacity: 0.72, condition:["cupid_played","new_game_plus","met_yuna"],fallback:"day4_xover_yuna_skip",background:"corridor",character:"yuna_cautious",next:"day4_xover_yuna_2"},"day4_xover_yuna_2":{ character: "yuna_serious", charOpacity: 0.72,next:"day4_xover_yuna_3"},"day4_xover_yuna_3":{ character: "yuna_serious", charOpacity: 0.72,next:"day4_xover_yuna_4"},"day4_xover_yuna_4":{ character: "yuna_serious", charOpacity: 0.72,next:"day4_xover_yuna_5"},"day4_xover_yuna_5":{ character: "yuna_serious", charOpacity: 0.72,next:"day4_xover_yuna_6"},"day4_xover_yuna_6":{ character: "yuna_scared", charOpacity: 0.72,sfx:"sfx_page_turn.mp3",next:"day4_xover_yuna_7"},"day4_xover_yuna_7":{ charOpacity: 0.72, character:"yuna_determined",next:"day4_xover_yuna_8"},"day4_xover_yuna_8":{ charOpacity: 0.72, character:"yuna_determined",next:"day4_xover_yuna_9"},"day4_xover_yuna_9":{ charOpacity: 0.72, character:"yuna_determined",sfx:"sfx_camera_shutter.mp3",next:"day4_xover_yuna_10"},"day4_xover_yuna_10":{character:null,glitch:{noise:true,noiseDuration:200,memoryFlash:{image:"assets/images/background/cg_gate_bloom.webp",duration:1600}},unskippable:true,setFlags:["xover_yuna_d4"],next:"day4_after_choice"},"day4_xover_yuna_skip":{background:"corridor",branches:[{condition:"met_yuna",next:"day4_xover_yuna_skip_met"}],character:null,next:"day4_after_choice"},"day4_xover_yuna_skip_met":{background:"corridor",character:null,next:"day4_xover_yuna_skip_2"},"day4_xover_yuna_skip_2":{character:null,next:"day4_xover_yuna_skip_3"},"day4_xover_yuna_skip_3":{character:null,next:"day4_after_choice"},"day4_after_choice":{character:null,choices:[{next:"day4_after_sea_route",stats:{sea:{affinity:10}}},{next:"day4_after_eunsu_route",stats:{eunsu:{affinity:10}}},{next:"day4_after_riin_route",stats:{riin:{affinity:10}},condition:"met_riin"}]},"day4_after_sea_route":{background:"student_council",bgm:"sea_obsession.mp3",character:"sea_smile",next:"day4_after_sea_2"},"day4_after_sea_2":{
        "character": "sea_stare",
        "next": "day4_after_sea_3"
    },"day4_after_sea_3":{ character: "sea_broken_smile", next:"day4_after_sea_4"},"day4_after_sea_4":{branches:[{condition:"photographed_rooftop_mark",next:"day4_after_sea_evidence_menu"},{condition:"tried_kill_safety_app",next:"day4_after_sea_evidence_menu"}],character:"sea_sad",next:"day4_after_sea_5"},"day4_after_sea_5":{character:"sea_sad",next:"day4_after_sea_6"},"day4_after_sea_6":{character:"sea_serious",next:"day4_after_sea_7"},"day4_after_sea_7":{character:"sea_stare",next:"day4_after_sea_8"},"day4_after_sea_8":{character:"sea_serious",next:"day4_after_sea_9"},"day4_after_sea_9":{character:"sea_serious",next:"day4_after_sea_10"},"day4_after_sea_10":{character:"sea_serious",next:"day4_after_sea_11"},"day4_after_sea_11":{character:"sea_serious",next:"day4_after_sea_force"},"day4_after_sea_force":{character:"sea_serious",glitch:{forceChoice:0,duplicateChoice:true},unskippable:true,choices:[{next:"day4_after_sea_accept",stats:{sea:{affinity:10}}},{next:"day4_after_sea_accept",stats:{sea:{affinity:10}}}]},"day4_after_sea_accept":{character:"sea_serious",next:"day4_after_sea_accept_2"},"day4_after_sea_accept_2":{ character: "sea_yandere", next:"day4_after_sea_accept_3"},"day4_after_sea_accept_3":{ character: "sea_dark", next:"day4_after_sea_confess_1"},"day4_after_sea_confess_1":{character:"sea_sad",unskippable:true,next:"day4_after_sea_confess_2"},"day4_after_sea_confess_2":{character:"sea_sad",next:"day4_after_sea_confess_3"},"day4_after_sea_confess_3":{character:"sea_sad",unskippable:true,next:"day4_after_sea_confess_4"},"day4_after_sea_confess_4":{character:"sea_cry",unskippable:true,next:"day4_after_sea_confess_5"},"day4_after_sea_confess_5":{character:"sea_cry",unskippable:true,next:"day4_after_sea_confess_6"},"day4_after_sea_confess_6":{character:"sea_cry",unskippable:true,next:"day4_after_sea_confess_7"},"day4_after_sea_confess_7":{character:"sea_cry",unskippable:true,next:"day4_after_sea_confess_8"},"day4_after_sea_confess_8":{character:"sea_cry",unskippable:true,next:"day4_after_sea_confess_9"},"day4_after_sea_confess_9":{character:"sea_cry",unskippable:true,next:"day4_after_sea_confess_10"},"day4_after_sea_confess_10":{character:"sea_broken_smile",unskippable:true,next:"day4_after_sea_12loop"},"day4_after_sea_12loop":{ character: "sea_vulnerable", unskippable:true,next:"day4_after_sea_12loop_2"},"day4_after_sea_12loop_2":{ character: "sea_vulnerable", next:"day4_after_sea_12loop_3"},"day4_after_sea_12loop_3":{ character: "sea_yandere", unskippable:true,next:"day4_after_sea_12loop_4"},"day4_after_sea_12loop_4":{ character: "sea_hurt", unskippable:true,next:"day4_after_sea_12loop_5"},"day4_after_sea_12loop_5":{character:"sea_sad",next:"day4_after_sea_12loop_6"},"day4_after_sea_12loop_6":{character:"sea_cry",unskippable:true,next:"day4_after_sea_12loop_7"},"day4_after_sea_12loop_7":{character:"sea_cry",next:"day4_after_sea_12loop_8"},"day4_after_sea_12loop_8":{ character: "sea_hurt", unskippable:true,next:"day4_after_sea_12loop_9"},"day4_after_sea_12loop_9":{character:"sea_cry",unskippable:true,next:"day4_after_sea_12loop_10"},"day4_after_sea_12loop_10":{character:"sea_cry",next:"day4_after_sea_12loop_11"},"day4_after_sea_12loop_11":{character:"sea_cry",unskippable:true,next:"day4_after_sea_12loop_12"},"day4_after_sea_12loop_12":{character:"sea_cry",next:"day4_after_sea_12loop_13"},"day4_after_sea_12loop_13":{ character: "sea_broken_smile", unskippable:true,next:"day4_after_sea_12loop_14"},"day4_after_sea_12loop_14":{character:"sea_broken_smile",unskippable:true,glitch:{noise:true},next:"day4_after_ft_sea_pre",setFlags:["sea_12loop_confession"]},"day4_after_ft_sea_pre":{character:"sea_cry",unskippable:true,next:"day4_after_ft_sea"},"day4_after_ft_sea":{character:"sea_cry",unskippable:true,next:"day4_after_ft_sea_choice"},"day4_after_ft_sea_choice":{character:"sea_cry",choices:[{next:"day4_after_ft_sea_apologize",stats:{sea:{affinity:5}}},{next:"day4_after_ft_sea_ask",stats:{sea:{affinity:8}}},{next:"day4_after_ft_sea_promise",stats:{sea:{affinity:10}},setFlags:["sea_13th_promise"]}]},"day4_after_ft_sea_apologize":{character:"sea_cry",unskippable:true,next:"day4_after_ft_sea_quiet"},"day4_after_ft_sea_ask":{ character: "sea_vulnerable", unskippable:true,next:"day4_after_ft_sea_quiet"},"day4_after_ft_sea_promise":{ character: "sea_hurt", unskippable:true,next:"day4_after_ft_sea_quiet"},"day4_after_ft_sea_quiet":{character:"sea_sad",unskippable:true,next:"day4_after_ft_sea_post"},"day4_after_ft_sea_post":{character:"sea_sad",next:"day4_after_end"},"day4_after_eunsu_route":{ background: "faculty_office", bgm:"eunsu_theme.mp3",character:null,next:"day4_after_eunsu_2"},"day4_after_eunsu_2":{
        "branches": [
            { condition: "found_yuna_camera", next: "day4_after_eunsu_evidence_menu" },
            { condition: "saw_eunsu_key", next: "day4_after_eunsu_evidence_menu" },
            { condition: "saw_riin_syringe", next: "day4_after_eunsu_evidence_menu" }
        ],
        "character": "eunsu_serious",
        "next": "day4_after_eunsu_3"
    },"day4_after_eunsu_3":{character:"eunsu_serious",unskippable:true,next:"day4_after_eunsu_4"},"day4_after_eunsu_4":{character:"eunsu_serious",unskippable:true,next:"day4_after_eunsu_4a"},"day4_after_eunsu_4a":{character:"eunsu_serious",next:"day4_after_eunsu_5"},"day4_after_eunsu_5":{character:"eunsu_serious",next:"day4_after_eunsu_6"},"day4_after_eunsu_6":{character:"eunsu_serious",unskippable:true,next:"day4_after_eunsu_7"},"day4_after_eunsu_7":{character:"eunsu_serious",unskippable:true,next:"day4_after_eunsu_8"},"day4_after_eunsu_8":{character:"eunsu_serious",next:"day4_after_eunsu_9"},"day4_after_eunsu_9":{character:"eunsu_gentle",unskippable:true,next:"day4_after_eunsu_10"},"day4_after_eunsu_10":{ character: "eunsu_serious", unskippable:true,next:"day4_after_eunsu_11"},"day4_after_eunsu_11":{ character: "eunsu_cold", unskippable:true,next:"day4_after_eunsu_12"},"day4_after_eunsu_12":{ character: "eunsu_dark", next:"day4_after_eunsu_13"},"day4_after_eunsu_13":{ character: "eunsu_obsessed", unskippable:true,next:"day4_after_eunsu_14"},"day4_after_eunsu_14":{ character: "eunsu_close", unskippable:true,next:"day4_after_eunsu_15"},"day4_after_eunsu_15":{ character: "eunsu_obsessed", unskippable:true,glitch:{heavyGlitch:true},next:"day4_after_end",setFlags:["eunsu_confession_d4"]},"day4_after_riin_route":{background:"nurse_office",bgm:"riin_theme.mp3",character:null,next:"day4_after_riin_2"},"day4_after_riin_2":{ character: "riin_startled", next:"day4_after_riin_3"},"day4_after_riin_3":{ character: "riin_startled", next:"day4_after_riin_4"},"day4_after_riin_4":{ character: "riin_strained_smile", next:"day4_after_riin_5"},"day4_after_riin_5":{ character: "riin_strained_smile", next:"day4_after_riin_5a"},"day4_after_riin_5a":{ character: "riin_strained_smile", next:"day4_after_riin_5b"},"day4_after_riin_5b":{ character: "riin_serious", next:"day4_after_riin_6"},"day4_after_riin_6":{ character: "riin_serious", next:"day4_after_riin_7"},"day4_after_riin_7":{ character: "riin_serious", next:"day4_after_riin_8"},"day4_after_riin_8":{ character: "riin_cold", next:"day4_after_riin_9"},"day4_after_riin_9":{ character: "riin_dark", next:"day4_after_riin_10"},"day4_after_riin_10":{character:"riin_cold",unskippable:true,next:"day4_after_riin_11"},"day4_after_riin_11":{character:"riin_cold",unskippable:true,next:"day4_after_riin_12"},"day4_after_riin_12":{character:"riin_cold",unskippable:true,next:"day4_after_riin_15"},"day4_after_riin_15":{character:"riin_cold",unskippable:true,next:"day4_after_riin_16"},"day4_after_riin_16":{ character: "riin_pain", unskippable:true,next:"day4_after_riin_17"},"day4_after_riin_17":{ character: "riin_pain", unskippable:true,next:"day4_after_riin_18"},"day4_after_riin_18":{ character: "riin_pain", unskippable:true,next:"day4_after_riin_19"},"day4_after_riin_19":{character:"riin_cold",next:"day4_after_riin_20"},"day4_after_riin_20":{character:"riin_cold",next:"day4_after_riin_21"},"day4_after_riin_21":{character:"riin_cold",unskippable:true,next:"day4_after_riin_22"},"day4_after_riin_22":{character:"riin_serious",unskippable:true,next:"day4_after_riin_23"},"day4_after_riin_23":{character:"riin_serious",unskippable:true,next:"day4_after_riin_24"},"day4_after_riin_24":{character:"riin_serious",unskippable:true,next:"day4_after_riin_25"},"day4_after_riin_25":{character:"riin_serious",unskippable:true,next:"day4_after_riin_26"},"day4_after_riin_26":{character:"riin_pain",next:"day4_after_riin_27"},"day4_after_riin_27":{character:"riin_pain",unskippable:true,next:"day4_after_end",setFlags:["riin_rebel_reveal"]},"day4_after_end":{background:"school_gate_dark",character:null,changeSlot:"night",unskippable:true,next:"day4_night_start"}});
// Expansion work order 2026-10-16
Object.assign(SCENARIO[4], {
    "day4_after_eunsu_evidence_menu": {
        "choices": [
            {
                "next": "day4_after_eunsu_evidence_0_1",
                "condition": "found_yuna_camera"
            },
            {
                "next": "day4_after_eunsu_evidence_1_1",
                "condition": "saw_eunsu_key"
            },
            {
                "next": "day4_after_eunsu_evidence_2_1",
                "condition": "saw_riin_syringe"
            },
            {
                "next": "day4_after_eunsu_3"
            }
        ]
    },
    "day4_after_eunsu_evidence_0_1": {
        "character": "eunsu_serious",
        "next": "day4_after_eunsu_evidence_0_2"
    },
    "day4_after_eunsu_evidence_0_2": {
        "character": "eunsu_cold",
        "next": "day4_after_eunsu_evidence_0_3"
    },
    "day4_after_eunsu_evidence_0_3": {
        "character": "eunsu_cold",
        "next": "day4_after_eunsu_evidence_0_4"
    },
    "day4_after_eunsu_evidence_0_4": {
        "character": "eunsu_cold",
        "next": "day4_after_eunsu_evidence_0_5"
    },
    "day4_after_eunsu_evidence_0_5": {
        "character": "eunsu_cold",
        "next": "day4_after_eunsu_evidence_0_6"
    },
    "day4_after_eunsu_evidence_0_6": {
        "character": "eunsu_cold",
        "next": "day4_after_eunsu_followup_0"
    },
    "day4_after_eunsu_evidence_1_1": {
        "character": "eunsu_cold",
        "next": "day4_after_eunsu_evidence_1_2"
    },
    "day4_after_eunsu_evidence_1_2": {
        "character": "eunsu_cold",
        "next": "day4_after_eunsu_evidence_1_3"
    },
    "day4_after_eunsu_evidence_1_3": {
        "character": "eunsu_cold",
        "next": "day4_after_eunsu_evidence_1_4"
    },
    "day4_after_eunsu_evidence_1_4": {
        "character": "eunsu_cold",
        "next": "day4_after_eunsu_evidence_1_5"
    },
    "day4_after_eunsu_evidence_1_5": {
        "character": "eunsu_serious",
        "next": "day4_after_eunsu_evidence_1_6"
    },
    "day4_after_eunsu_evidence_1_6": {
        "character": "eunsu_cold",
        "next": "day4_after_eunsu_followup_1"
    },
    "day4_after_eunsu_evidence_2_1": {
        "character": "eunsu_cold",
        "next": "day4_after_eunsu_evidence_2_2"
    },
    "day4_after_eunsu_evidence_2_2": {
        "character": "eunsu_close",
        "next": "day4_after_eunsu_evidence_2_3"
    },
    "day4_after_eunsu_evidence_2_3": {
        "character": "eunsu_cold",
        "next": "day4_after_eunsu_evidence_2_4"
    },
    "day4_after_eunsu_evidence_2_4": {
        "character": "eunsu_cold",
        "next": "day4_after_eunsu_evidence_2_5"
    },
    "day4_after_eunsu_evidence_2_5": {
        "character": "eunsu_cold",
        "next": "day4_after_eunsu_evidence_2_6"
    },
    "day4_after_eunsu_evidence_2_6": {
        "character": "eunsu_cold",
        "next": "day4_after_eunsu_followup_2"
    },
    "day4_after_eunsu_followup_0": {
        "choices": [
            {
                "next": "day4_after_eunsu_followup_0_write_1",
                "setFlags": [
                    "noted_found_yuna_camera"
                ],
                "stats": {
                    "seolhwa": {
                        "affinity": 1
                    }
                }
            },
            {
                "next": "day4_after_eunsu_followup_0_press_1",
                "stats": {
                    "eunsu": {
                        "affinity": -1
                    }
                }
            },
            {
                "next": "day4_after_eunsu_3"
            }
        ]
    },
    "day4_after_eunsu_followup_0_write_1": {
        "character": "eunsu_cold",
        "next": "day4_after_eunsu_followup_0_write_2"
    },
    "day4_after_eunsu_followup_0_write_2": {
        "character": "eunsu_cold",
        "next": "day4_after_eunsu_3"
    },
    "day4_after_eunsu_followup_0_press_1": {
        "character": "eunsu_dark",
        "next": "day4_after_eunsu_followup_0_press_2"
    },
    "day4_after_eunsu_followup_0_press_2": {
        "character": "eunsu_cold",
        "next": "day4_after_eunsu_3"
    },
    "day4_after_eunsu_followup_1": {
        "choices": [
            {
                "next": "day4_after_eunsu_followup_1_write_1",
                "setFlags": [
                    "noted_saw_eunsu_key"
                ],
                "stats": {
                    "seolhwa": {
                        "affinity": 1
                    }
                }
            },
            {
                "next": "day4_after_eunsu_followup_1_press_1",
                "stats": {
                    "eunsu": {
                        "affinity": -1
                    }
                }
            },
            {
                "next": "day4_after_eunsu_3"
            }
        ]
    },
    "day4_after_eunsu_followup_1_write_1": {
        "character": "eunsu_cold",
        "next": "day4_after_eunsu_followup_1_write_2"
    },
    "day4_after_eunsu_followup_1_write_2": {
        "character": "eunsu_cold",
        "next": "day4_after_eunsu_3"
    },
    "day4_after_eunsu_followup_1_press_1": {
        "character": "eunsu_dark",
        "next": "day4_after_eunsu_followup_1_press_2"
    },
    "day4_after_eunsu_followup_1_press_2": {
        "character": "eunsu_cold",
        "next": "day4_after_eunsu_3"
    },
    "day4_after_eunsu_followup_2": {
        "choices": [
            {
                "next": "day4_after_eunsu_followup_2_write_1",
                "setFlags": [
                    "noted_saw_riin_syringe"
                ],
                "stats": {
                    "seolhwa": {
                        "affinity": 1
                    }
                }
            },
            {
                "next": "day4_after_eunsu_followup_2_press_1",
                "stats": {
                    "eunsu": {
                        "affinity": -1
                    }
                }
            },
            {
                "next": "day4_after_eunsu_3"
            }
        ]
    },
    "day4_after_eunsu_followup_2_write_1": {
        "character": "eunsu_cold",
        "next": "day4_after_eunsu_followup_2_write_2"
    },
    "day4_after_eunsu_followup_2_write_2": {
        "character": "eunsu_cold",
        "next": "day4_after_eunsu_3"
    },
    "day4_after_eunsu_followup_2_press_1": {
        "character": "eunsu_dark",
        "next": "day4_after_eunsu_followup_2_press_2"
    },
    "day4_after_eunsu_followup_2_press_2": {
        "character": "eunsu_cold",
        "next": "day4_after_eunsu_3"
    },
    "day4_after_sea_evidence_menu": {
        "choices": [
            {
                "next": "day4_after_sea_evidence_0_1",
                "condition": "photographed_rooftop_mark"
            },
            {
                "next": "day4_after_sea_evidence_1_1",
                "condition": "tried_kill_safety_app"
            },
            {
                "next": "day4_after_sea_5"
            }
        ]
    },
    "day4_after_sea_evidence_0_1": {
        "character": "sea_angry",
        "next": "day4_after_sea_evidence_0_2"
    },
    "day4_after_sea_evidence_0_2": {
        "character": "sea_serious",
        "next": "day4_after_sea_evidence_0_3"
    },
    "day4_after_sea_evidence_0_3": {
        "character": "sea_serious",
        "next": "day4_after_sea_evidence_0_4"
    },
    "day4_after_sea_evidence_0_4": {
        "character": "sea_hurt",
        "next": "day4_after_sea_evidence_0_5"
    },
    "day4_after_sea_evidence_0_5": {
        "character": "sea_broken_smile",
        "next": "day4_after_sea_evidence_0_6"
    },
    "day4_after_sea_evidence_0_6": {
        "character": "sea_vulnerable",
        "next": "day4_after_sea_followup_0"
    },
    "day4_after_sea_evidence_1_1": {
        "character": "sea_serious",
        "next": "day4_after_sea_evidence_1_2"
    },
    "day4_after_sea_evidence_1_2": {
        "character": "sea_hurt",
        "next": "day4_after_sea_evidence_1_3"
    },
    "day4_after_sea_evidence_1_3": {
        "character": "sea_serious",
        "next": "day4_after_sea_evidence_1_4"
    },
    "day4_after_sea_evidence_1_4": {
        "character": "sea_serious",
        "next": "day4_after_sea_evidence_1_5"
    },
    "day4_after_sea_evidence_1_5": {
        "character": "sea_serious",
        "next": "day4_after_sea_evidence_1_6"
    },
    "day4_after_sea_evidence_1_6": {
        "character": "sea_vulnerable",
        "next": "day4_after_sea_followup_1"
    },
    "day4_after_sea_followup_0": {
        "choices": [
            {
                "next": "day4_after_sea_followup_0_write_1",
                "setFlags": [
                    "noted_found_seolhwa_mark"
                ],
                "stats": {
                    "seolhwa": {
                        "affinity": 1
                    }
                }
            },
            {
                "next": "day4_after_sea_followup_0_press_1",
                "stats": {
                    "sea": {
                        "affinity": -1
                    }
                }
            },
            {
                "next": "day4_after_sea_5"
            }
        ]
    },
    "day4_after_sea_followup_0_write_1": {
        "character": "sea_stare",
        "next": "day4_after_sea_followup_0_write_2"
    },
    "day4_after_sea_followup_0_write_2": {
        "character": "sea_stare",
        "next": "day4_after_sea_5"
    },
    "day4_after_sea_followup_0_press_1": {
        "character": "sea_broken_smile",
        "next": "day4_after_sea_followup_0_press_2"
    },
    "day4_after_sea_followup_0_press_2": {
        "character": "sea_broken_smile",
        "next": "day4_after_sea_5"
    },
    "day4_after_sea_followup_1": {
        "choices": [
            {
                "next": "day4_after_sea_followup_1_write_1",
                "setFlags": [
                    "noted_tried_kill_safety_app"
                ],
                "stats": {
                    "seolhwa": {
                        "affinity": 1
                    }
                }
            },
            {
                "next": "day4_after_sea_followup_1_press_1",
                "stats": {
                    "sea": {
                        "affinity": -1
                    }
                }
            },
            {
                "next": "day4_after_sea_5"
            }
        ]
    },
    "day4_after_sea_followup_1_write_1": {
        "character": "sea_stare",
        "next": "day4_after_sea_followup_1_write_2"
    },
    "day4_after_sea_followup_1_write_2": {
        "character": "sea_stare",
        "next": "day4_after_sea_5"
    },
    "day4_after_sea_followup_1_press_1": {
        "character": "sea_broken_smile",
        "next": "day4_after_sea_followup_1_press_2"
    },
    "day4_after_sea_followup_1_press_2": {
        "character": "sea_broken_smile",
        "next": "day4_after_sea_5"
    }
});
