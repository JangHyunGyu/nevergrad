if(typeof SCENARIO==='undefined')var SCENARIO={};if(!SCENARIO[3])SCENARIO[3]={};Object.assign(SCENARIO[3],{"day3_lunch_start":{background:"classroom",bgm:"daily_tense.mp3",character:null,branches:[{condition:"yuna_route_started",next:"day3_lunch_note_yuna"},{condition:"saw_yuna_pe",next:"day3_lunch_note_yuna_brief"}],next:"day3_lunch_note_unknown"},"day3_lunch_note_yuna":{character:null,next:"day3_lunch_note_yuna_2"},"day3_lunch_note_yuna_2":{character:null,next:"day3_lunch_choice"},"day3_lunch_note_yuna_brief":{character:null,next:"day3_lunch_note_yuna_brief_2"},"day3_lunch_note_yuna_brief_2":{character:null,next:"day3_lunch_choice"},"day3_lunch_note_unknown":{character:null,next:"day3_lunch_note_unknown_2"},"day3_lunch_note_unknown_2":{character:null,next:"day3_lunch_note_unknown_3"},"day3_lunch_note_unknown_3":{character:null,next:"day3_lunch_choice_no_yuna"},"day3_lunch_choice_no_yuna":{character:null,choices:[{next:"day3_lunch_sea_1",stats:{sea:{affinity:5}}},{next:"day3_lunch_riin_1",stats:{riin:{affinity:5}}},{next:"day3_lunch_alone_1",stats:{seolhwa:{affinity:5},sea:{affinity:-3}}}]},"day3_lunch_choice":{character:null,choices:[{next:"day3_lunch_rooftop_1",condition:"met_yuna",setFlags:["yuna_route_started"],stats:{yuna:{affinity:8},seolhwa:{affinity:3}}},{next:"day3_lunch_sea_1",stats:{sea:{affinity:5}}},{next:"day3_lunch_riin_1",stats:{riin:{affinity:5}}},{next:"day3_lunch_alone_1",stats:{seolhwa:{affinity:5},sea:{affinity:-3}}}]},"day3_lunch_rooftop_1":{background:"rooftop",sfx:"sfx_wind.mp3",character:"yuna_scared",next:"day3_lunch_rooftop_2"},"day3_lunch_rooftop_2":{character:"yuna_scared",next:"day3_lunch_rooftop_3"},"day3_lunch_rooftop_3":{character:"yuna_scared",next:"day3_lunch_rooftop_4",setFlags:["yuna_memory_card"]},"day3_lunch_rooftop_4":{character:"yuna_serious",next:"day3_lunch_rooftop_5"},"day3_lunch_rooftop_5":{character:"yuna_serious",next:"day3_lunch_rooftop_6"},"day3_lunch_rooftop_6":{character:"yuna_serious",next:"day3_lunch_rooftop_7"},"day3_lunch_rooftop_7":{character:"yuna_serious",next:"day3_lunch_rooftop_8"},"day3_lunch_rooftop_8":{character:"yuna_serious",next:"day3_lunch_rooftop_9"},"day3_lunch_rooftop_9":{character:"yuna_serious",next:"day3_lunch_rooftop_10"},"day3_lunch_rooftop_10":{character:"yuna_serious",next:"day3_lunch_rooftop_11"},"day3_lunch_rooftop_11":{character:"yuna_serious",next:"day3_lunch_rooftop_12"},"day3_lunch_rooftop_12":{character: "yuna_scared",unskippable:true,next:"day3_lunch_rooftop_13"},"day3_lunch_rooftop_13":{character: "yuna_scared",unskippable:true,next:"day3_lunch_rooftop_14"},"day3_lunch_rooftop_14":{character: "yuna_scared",unskippable:true,next:"day3_lunch_rooftop_15"},"day3_lunch_rooftop_15":{character: "yuna_scared",interaction:{type:"photo_deck",deck:"yuna_13"},unskippable:true,next:"day3_lunch_rooftop_16"},"day3_lunch_rooftop_16":{character: "yuna_desperate",unskippable:true,next:"day3_lunch_rooftop_17",glitch:{shake:true,shakeDuration:500}},"day3_lunch_rooftop_17":{character: "yuna_desperate",unskippable:true,next:"day3_lunch_rooftop_18",glitch:{noise:true,noiseDuration:400}},"day3_lunch_rooftop_18":{character: "yuna_determined",unskippable:true,next:"day3_lunch_rooftop_19",glitch:{noise:true,noiseDuration:500,shake:true,shakeDuration:500,ngPlusEmptyFrame:true,ngPlusEmptyFrameDuration:800}},"day3_lunch_rooftop_19":{character:"yuna_desperate",next:"day3_lunch_rooftop_20"},"day3_lunch_rooftop_20":{character:"yuna_desperate",next:"day3_lunch_rooftop_21"},"day3_lunch_rooftop_21":{character:"yuna_desperate",next:"day3_lunch_rooftop_22"},"day3_lunch_rooftop_22":{character:"yuna_desperate",next:"day3_lunch_rooftop_23"},"day3_lunch_rooftop_23":{character:"yuna_desperate",next:"day3_lunch_rooftop_24"},"day3_lunch_rooftop_24":{character:"yuna_desperate",typingSpeed:120,unskippable:true,next:"day3_lunch_rooftop_25"},"day3_lunch_rooftop_25":{character:"yuna_desperate",unskippable:true,next:"day3_lunch_rooftop_26"},"day3_lunch_rooftop_26":{character:"yuna_desperate",unskippable:true,next:"day3_lunch_rooftop_27"},"day3_lunch_rooftop_27":{character:"yuna_scared",unskippable:true,next:"day3_lunch_rooftop_28"},"day3_lunch_rooftop_28":{character:"yuna_scared",unskippable:true,next:"day3_lunch_rooftop_29"},"day3_lunch_rooftop_29":{character:"yuna_scared",unskippable:true,next:"day3_lunch_rooftop_30",setFlags:["yuna_sd_card_copy"]},"day3_lunch_rooftop_30":{character:"yuna_cry",unskippable:true,next:"day3_lunch_door_1"},"day3_lunch_door_1":{character:null,stopSfx:"sfx_wind.mp3",sfx:"sfx_door_slam.mp3",glitch:{noise:true,noiseDuration:300},unskippable:true,next:"day3_lunch_door_2"},"day3_lunch_door_2":{character:null,next:"day3_lunch_door_3"},"day3_lunch_door_3":{character:"yuna_scared",next:"day3_lunch_door_choice"},"day3_lunch_door_choice":{character:"yuna_scared",choices:[{next:"day3_lunch_door_bang",setFlags:["door_made_noise"],stats:{yuna:{affinity:-3},sea:{affinity:5},eunsu:{affinity:5}}},{next:"day3_lunch_door_wait",stats:{yuna:{affinity:5},sea:{affinity:-2}}}]},"day3_lunch_door_bang":{character:"yuna_scared",next:"day3_lunch_door_open"},"day3_lunch_door_wait":{character:"yuna_scared",next:"day3_lunch_door_open"},"day3_lunch_door_open":{background:"stairway",character:null,next:"day3_lunch_door_open_2"},"day3_lunch_door_open_2":{character:null,next:"day3_lunch_door_open_3"},"day3_lunch_door_open_3":{character:null,next:"day3_lunch_door_open_4"},"day3_lunch_door_open_4":{character:null,next:"day3_lunch_door_open_5"},"day3_lunch_door_open_5":{character:"yuna_scared",next:"day3_lunch_door_open_6"},"day3_lunch_door_open_6":{character:"yuna_scared",next:"day3_lunch_nametag_1"},"day3_lunch_nametag_1":{character:null,next:"day3_lunch_nametag_2"},"day3_lunch_nametag_2":{character:null,choices:[{next:"day3_lunch_door_open_7",stats:{yuna:{affinity:2}}},{next:"day3_lunch_door_open_7",stats:{eunsu:{affinity:-1}}},{next:"day3_lunch_door_open_7",stats:{seolhwa:{affinity:1}}}]},"day3_lunch_door_open_7":{character:null,next:"day3_lunch_door_open_8"},"day3_lunch_door_open_8":{background:"corridor",character:null,next:"day3_lunch_door_open_9"},"day3_lunch_door_open_9":{character:"yuna_scared",next:"day3_lunch_door_open_10"},"day3_lunch_door_open_10":{character:"yuna_scared",next:"day3_lunch_door_open_11"},"day3_lunch_door_open_11":{character:"yuna_scared",next:"day3_lunch_door_open_12"},"day3_lunch_door_open_12":{character:null,next:"day3_lunch_yuna_pocket_choice"},"day3_lunch_sea_1":{background:"classroom",character:"sea_smile",next:"day3_lunch_sea_2"},"day3_lunch_sea_2":{background:"cafeteria",character:"sea_smile",next:"day3_lunch_sea_3"},"day3_lunch_sea_3":{character:"sea_smile",background:"cafeteria",next:"day3_lunch_sea_4"},"day3_lunch_sea_4":{character:"sea_smile",next:"day3_lunch_sea_5"},"day3_lunch_sea_5":{character:"sea_smile",next:"day3_lunch_sea_6"},"day3_lunch_sea_6":{character:"sea_smile",choices:[{next:"day3_lunch_sea_7",stats:{sea:{affinity:-2},seolhwa:{affinity:1}}},{next:"day3_lunch_sea_7",stats:{sea:{affinity:3}}},{next:"day3_lunch_sea_7",stats:{sea:{affinity:1},eunsu:{affinity:-1}}}]},"day3_lunch_sea_7":{character:"sea_smile",next:"day3_lunch_sea_8"},"day3_lunch_sea_8":{character:"sea_smile",next:"day3_lunch_sea_9"},"day3_lunch_sea_9":{character:"sea_serious",next:"day3_lunch_sea_10"},"day3_lunch_sea_10":{character:"sea_serious",next:"day3_lunch_sea_11"},"day3_lunch_sea_11":{character:"sea_serious",next:"day3_lunch_sea_12"},"day3_lunch_sea_12":{character:"sea_serious",next:"day3_lunch_sea_13"},"day3_lunch_sea_13":{character:"sea_serious",next:"day3_lunch_sea_14"},"day3_lunch_sea_14":{character: "sea_stare",next:"day3_lunch_sea_15"},"day3_lunch_sea_15":{character: "sea_dark",next:"day3_lunch_sea_16"},"day3_lunch_sea_16":{character:"sea_smile",next:"day3_lunch_sea_17"},"day3_lunch_sea_17":{character: "sea_broken_smile",next:"day3_lunch_sea_tray_choice"},"day3_lunch_riin_1":{ setFlags: ["visited_riin_day3_lunch"], background:"nurse_office",character:"riin_neutral",branches:[{condition:"met_riin",next:"day3_lunch_riin_2"}],next:"day3_lunch_riin_first"},"day3_lunch_riin_first":{character:"riin_smile",setFlags:["met_riin"],next:"day3_lunch_riin_first_2"},"day3_lunch_riin_first_2":{character:"riin_smile",next:"day3_lunch_riin_3"},"day3_lunch_riin_2":{character:"riin_smile",next:"day3_lunch_riin_3"},"day3_lunch_riin_3":{character:"riin_smile",next:"day3_lunch_riin_4"},"day3_lunch_riin_4":{character:"riin_smile",next:"day3_lunch_riin_5"},"day3_lunch_riin_5":{character:"riin_smile",next:"day3_lunch_riin_6"},"day3_lunch_riin_6":{character: "riin_neutral",next:"day3_lunch_riin_7"},"day3_lunch_riin_7":{character: "riin_serious",next:"day3_lunch_riin_8"},"day3_lunch_riin_8":{character: "riin_strained_smile",next:"day3_lunch_riin_9"},"day3_lunch_riin_9":{character: "riin_strained_smile",next:"day3_lunch_riin_choice"},"day3_lunch_riin_choice":{character: "riin_strained_smile",choices:[{next:"day3_lunch_riin_drink_1",setFlags:["drank_riin_drink"],stats:{riin:{affinity:5}}},{next:"day3_lunch_riin_refuse_1",stats:{riin:{affinity:-3}}}]},"day3_lunch_riin_drink_1":{character: "riin_strained_smile",next:"day3_lunch_riin_drink_2"},"day3_lunch_riin_drink_2":{character: "riin_strained_smile",next:"day3_lunch_riin_drink_3"},"day3_lunch_riin_drink_3":{character: "riin_pain",next:"day3_lunch_riin_sink_choice"},"day3_lunch_riin_refuse_1":{character: "riin_startled",next:"day3_lunch_riin_refuse_2"},"day3_lunch_riin_refuse_2":{character: "riin_relief",next:"day3_lunch_riin_sink_choice"},"day3_lunch_alone_1":{background:"classroom",character:null,next:"day3_lunch_alone_2"},"day3_lunch_alone_2":{character:null,next:"day3_lunch_alone_3"},"day3_lunch_alone_3":{character:null,next:"day3_lunch_alone_4"},"day3_lunch_alone_4":{character:null,unskippable:true,next:"day3_lunch_alone_5",setFlags:["saw_seolhwa_desk_msg"],glitch:{shake:true,shakeDuration:300}},"day3_lunch_alone_5":{character:null,next:"day3_lunch_alone_6"},"day3_lunch_alone_6":{character:null,next:"day3_lunch_alone_7"},"day3_lunch_alone_7":{character:null,next:"day3_lunch_alone_8"},"day3_lunch_alone_8":{character:null,next:"day3_lunch_alone_chalk_choice"},"day3_lunch_end":{background:"classroom",character:null,changeSlot:"afterschool",next:"day3_after_start"}});
Object.assign(SCENARIO[3], {
"day3_lunch_yuna_pocket_choice": {
        character: null,
        choices: [
            { next: "day3_lunch_yuna_pkt_1", setFlags: ["checked_yuna_sd_mark"], stats: { yuna: { affinity: 3 } } },
            { next: "day3_lunch_yuna_pkt_5", stats: { seolhwa: { affinity: 2 } } }
        ]
    },
    "day3_lunch_yuna_pkt_1": { character: null, next: "day3_lunch_yuna_pkt_2" },
    "day3_lunch_yuna_pkt_2": { character: null, next: "day3_lunch_yuna_pkt_3" },
    "day3_lunch_yuna_pkt_3": { character: null, next: "day3_lunch_yuna_pkt_4" },
    "day3_lunch_yuna_pkt_4": { character: null, next: "day3_lunch_yuna_pkt_9"},
    "day3_lunch_yuna_pkt_5": { character: null, next: "day3_lunch_yuna_pkt_6" },
    "day3_lunch_yuna_pkt_6": { character: null, next: "day3_lunch_yuna_pkt_7" },
    "day3_lunch_yuna_pkt_7": { character: null, next: "day3_lunch_yuna_pkt_8" },
    "day3_lunch_yuna_pkt_8": { character: null, next: "day3_lunch_yuna_pkt_9" },
    "day3_lunch_yuna_pkt_9": { character: null, next: "day3_lunch_yuna_pkt_10" },
    "day3_lunch_yuna_pkt_10": { character: null, next: "day3_lunch_yuna_pkt_11" },
    "day3_lunch_yuna_pkt_11": { character: null, next: "day3_lunch_end" },

    "day3_lunch_sea_tray_choice": {
        character: "sea_smile",
        choices: [
            { next: "day3_lunch_sea_try_1", stats: { sea: { affinity: 2 } } },
            { next: "day3_lunch_sea_try_6", stats: { sea: { affinity: 3 } } }
        ]
    },
    "day3_lunch_sea_try_1": { character: "sea_normal", next: "day3_lunch_sea_try_2" },
    "day3_lunch_sea_try_2": { character: "sea_normal", next: "day3_lunch_sea_try_3" },
    "day3_lunch_sea_try_3": { character: "sea_smile", next: "day3_lunch_sea_try_4" },
    "day3_lunch_sea_try_4": { character: "sea_normal", next: "day3_lunch_sea_try_5" },
    "day3_lunch_sea_try_5": { character: "sea_serious", next: "day3_lunch_sea_try_11" },
    "day3_lunch_sea_try_6": { character: "sea_normal", next: "day3_lunch_sea_try_7" },
    "day3_lunch_sea_try_7": { character: "sea_normal", next: "day3_lunch_sea_try_8" },
    "day3_lunch_sea_try_8": { character: "sea_stare", next: "day3_lunch_sea_try_9" },
    "day3_lunch_sea_try_9": { character: "sea_normal", next: "day3_lunch_sea_try_10" },
    "day3_lunch_sea_try_10": { character: "sea_serious", next: "day3_lunch_sea_try_11" },
    "day3_lunch_sea_try_11": { character: null, next: "day3_lunch_end" },

    "day3_lunch_riin_sink_choice": {
        character: null,
        choices: [
            { next: "day3_lunch_riin_snk_1", stats: { seolhwa: { affinity: 2 } } },
            { next: "day3_lunch_riin_snk_4", setFlags: ["saw_riin_m_ampoule_cap"], stats: { seolhwa: { affinity: 3 } } }
        ]
    },
    "day3_lunch_riin_snk_1": { character: null, next: "day3_lunch_riin_snk_2" },
    "day3_lunch_riin_snk_2": { character: null, next: "day3_lunch_riin_snk_3" },
    "day3_lunch_riin_snk_3": { character: null, next: "day3_lunch_riin_snk_7" },
    "day3_lunch_riin_snk_4": { character: null, next: "day3_lunch_riin_snk_5" },
    "day3_lunch_riin_snk_5": { character: null, next: "day3_lunch_riin_snk_6" },
    "day3_lunch_riin_snk_6": { character: null, next: "day3_lunch_riin_snk_7" },
    "day3_lunch_riin_snk_7": { character: "riin_normal", next: "day3_lunch_riin_snk_8" },
    "day3_lunch_riin_snk_8": { character: "riin_gentle", next: "day3_lunch_riin_snk_9" },
    "day3_lunch_riin_snk_9": { character: "riin_gentle", next: "day3_lunch_riin_snk_10" },
    "day3_lunch_riin_snk_10": { character: "riin_smile", next: "day3_lunch_riin_snk_11" },
    "day3_lunch_riin_snk_11": { character: null, next: "day3_lunch_end" },

    "day3_lunch_alone_chalk_choice": {
        character: null,
        choices: [
            { next: "day3_lunch_alone_chk_1", setFlags: ["found_seolhwa_drawer_tally"], stats: { seolhwa: { affinity: 4 } } },
            { next: "day3_lunch_alone_chk_5", setFlags: ["saw_erased_rollbook_seolhwa"], stats: { seolhwa: { affinity: 3 } } }
        ]
    },
    "day3_lunch_alone_chk_1": { character: null, next: "day3_lunch_alone_chk_2" },
    "day3_lunch_alone_chk_2": { character: null, next: "day3_lunch_alone_chk_3" },
    "day3_lunch_alone_chk_3": { character: null, next: "day3_lunch_alone_chk_4" },
    "day3_lunch_alone_chk_4": { character: null, next: "day3_lunch_alone_chk_9"},
    "day3_lunch_alone_chk_5": { character: null, next: "day3_lunch_alone_chk_6" },
    "day3_lunch_alone_chk_6": { character: null, next: "day3_lunch_alone_chk_7" },
    "day3_lunch_alone_chk_7": { character: null, next: "day3_lunch_alone_chk_8" },
    "day3_lunch_alone_chk_8": { character: null, next: "day3_lunch_alone_chk_9" },
    "day3_lunch_alone_chk_9": { character: null, next: "day3_lunch_alone_chk_10" },
    "day3_lunch_alone_chk_10": { character: null, next: "day3_lunch_alone_chk_11" },
    "day3_lunch_alone_chk_11": { character: null, next: "day3_lunch_end" }
});
