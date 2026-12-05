/* iOS < 13.4 compatibility polyfills */
(function () {
  'use strict';
  var root = typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : (typeof window !== 'undefined' ? window : this));
  if (!root || root.__archerIos12CompatApplied) return;
  if (typeof globalThis === 'undefined') {
    try { root.globalThis = root; } catch (_e) {}
  }
  function def(obj, key, val) {
    if (!obj || typeof obj[key] === 'function') return;
    try {
      Object.defineProperty(obj, key, { value: val, writable: true, configurable: true });
    } catch (_e) {
      try { obj[key] = val; } catch (_e2) {}
    }
  }
  def(Object, 'hasOwn', function (obj, prop) {
    if (obj == null) throw new TypeError('Cannot convert undefined or null to object');
    return Object.prototype.hasOwnProperty.call(Object(obj), prop);
  });
  def(Object, 'fromEntries', function (entries) {
    var out = {};
    if (entries == null) throw new TypeError("Object.fromEntries requires an iterable");
    if (typeof Symbol === 'function' && Symbol.iterator && typeof entries[Symbol.iterator] === 'function') {
      var it = entries[Symbol.iterator]();
      var step;
      while (!(step = it.next()).done) {
        var pair = step.value;
        if (!pair || (typeof pair !== 'object' && typeof pair !== 'function')) throw new TypeError('Iterator value is not an entry object');
        out[pair[0]] = pair[1];
      }
      return out;
    }
    for (var i = 0; i < entries.length; i++) {
      out[entries[i][0]] = entries[i][1];
    }
    return out;
  });
  function atHelper(len, n) {
    var i = Number(n);
    i = i !== i ? 0 : (i < 0 ? Math.ceil(i) : Math.floor(i));
    if (i < 0) i += len;
    return (i < 0 || i >= len) ? -1 : i;
  }
  def(Array.prototype, 'at', function (n) {
    if (this == null) throw new TypeError("Array.prototype.at called on null or undefined");
    var list = Object(this);
    var k = atHelper(list.length >>> 0, n);
    return k < 0 ? undefined : list[k];
  });
  def(String.prototype, 'at', function (n) {
    if (this == null) throw new TypeError("String.prototype.at called on null or undefined");
    var s = String(this);
    var k = atHelper(s.length, n);
    return k < 0 ? undefined : s.charAt(k);
  });
  def(Array.prototype, 'findLastIndex', function (predicate, thisArg) {
    if (this == null) throw new TypeError("Array.prototype.findLastIndex called on null or undefined");
    if (typeof predicate !== 'function') throw new TypeError('predicate must be a function');
    var list = Object(this);
    for (var i = (list.length >>> 0) - 1; i >= 0; i--) {
      if (predicate.call(thisArg, list[i], i, list)) return i;
    }
    return -1;
  });
  def(Array.prototype, 'findLast', function (predicate, thisArg) {
    if (this == null) throw new TypeError("Array.prototype.findLast called on null or undefined");
    if (typeof predicate !== 'function') throw new TypeError('predicate must be a function');
    var list = Object(this);
    for (var i = (list.length >>> 0) - 1; i >= 0; i--) {
      if (predicate.call(thisArg, list[i], i, list)) return list[i];
    }
    return undefined;
  });
  def(String.prototype, 'replaceAll', function (search, replacement) {
    if (this == null) throw new TypeError("String.prototype.replaceAll called on null or undefined");
    var str = String(this);
    if (search instanceof RegExp) {
      if (!search.global) throw new TypeError('replaceAll must be called with a global RegExp');
      return str.replace(search, replacement);
    }
    var needle = String(search);
    var isFn = typeof replacement === 'function';
    var repStr = isFn ? null : String(replacement);
    var hasDollar = !isFn && repStr.indexOf("$") !== -1;
    function subst(idx) {
      if (!hasDollar) return repStr;
      var outR = "";
      for (var k = 0; k < repStr.length; k++) {
        if (repStr.charAt(k) === "$" && k + 1 < repStr.length) {
          var ch = repStr.charAt(k + 1);
          if (ch === "$") { outR += "$"; k++; continue; }
          if (ch === "&") { outR += needle; k++; continue; }
          if (ch === "`") { outR += str.slice(0, idx); k++; continue; }
          if (ch === "'") { outR += str.slice(idx + needle.length); k++; continue; }
        }
        outR += repStr.charAt(k);
      }
      return outR;
    }
    var out = "";
    var pos = 0;
    if (needle.length === 0) {
      for (var i = 0; i <= str.length; i++) {
        var piece = isFn ? String(replacement("", i, str)) : subst(i);
        out += piece + (i < str.length ? str.charAt(i) : "");
      }
      return out;
    }
    while (true) {
      var idx = str.indexOf(needle, pos);
      if (idx === -1) return out + str.slice(pos);
      var val = isFn ? String(replacement(needle, idx, str)) : subst(idx);
      out += str.slice(pos, idx) + val;
      pos = idx + needle.length;
    }
  });
  def(String.prototype, 'matchAll', function (regexp) {
    if (this == null) throw new TypeError("String.prototype.matchAll called on null or undefined");
    var str = String(this);
    var re;
    if (regexp instanceof RegExp) {
      if (!regexp.global) throw new TypeError('matchAll must be called with a global RegExp');
      re = new RegExp(regexp.source, regexp.flags);
      re.lastIndex = regexp.lastIndex;
    } else {
      re = new RegExp(regexp, 'g');
    }
    var iter = {
      next: function () {
        var m = re.exec(str);
        if (!m) return { value: undefined, done: true };
        if (m[0] === '') re.lastIndex = re.lastIndex + 1;
        return { value: m, done: false };
      }
    };
    if (typeof Symbol === 'function' && Symbol.iterator) {
      iter[Symbol.iterator] = function () { return this; };
    }
    return iter;
  });
  if (typeof Promise === 'function') {
    def(Promise, 'allSettled', function (promises) {
      var list = Array.from(promises);
      if (!list.length) return Promise.resolve([]);
      return new Promise(function (resolve) {
        var results = new Array(list.length);
        var remaining = list.length;
        function done(i, item) {
          results[i] = item;
          remaining -= 1;
          if (remaining === 0) resolve(results);
        }
        for (var i = 0; i < list.length; i++) {
          (function (idx) {
            Promise.resolve(list[idx]).then(
              function (value) { done(idx, { status: 'fulfilled', value: value }); },
              function (reason) { done(idx, { status: 'rejected', reason: reason }); }
            );
          })(i);
        }
      });
    });
    def(Promise, 'any', function (promises) {
      var list = Array.from(promises);
      return new Promise(function (resolve, reject) {
        if (!list.length) {
          var emptyErr = new Error('All promises were rejected');
          emptyErr.name = 'AggregateError'; emptyErr.errors = [];
          reject(emptyErr); return;
        }
        var errors = new Array(list.length);
        var remaining = list.length;
        for (var i = 0; i < list.length; i++) {
          (function (idx) {
            Promise.resolve(list[idx]).then(resolve, function (err) {
              errors[idx] = err;
              remaining -= 1;
              if (remaining === 0) {
                var agg = new Error('All promises were rejected');
                agg.name = 'AggregateError'; agg.errors = errors;
                reject(agg);
              }
            });
          })(i);
        }
      });
    });
    def(Promise.prototype, 'finally', function (onFinally) {
      var P = this.constructor || Promise;
      if (typeof onFinally !== 'function') return this.then(onFinally, onFinally);
      return this.then(
        function (value) { return P.resolve(onFinally()).then(function () { return value; }); },
        function (reason) { return P.resolve(onFinally()).then(function () { throw reason; }); }
      );
    });
  }
  if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout !== 'function' && typeof AbortController === 'function') {
    def(AbortSignal, 'timeout', function (ms) {
      var controller = new AbortController();
      setTimeout(function () {
        try {
          controller.abort(typeof DOMException === 'function' ? new DOMException('The operation was aborted due to timeout', 'TimeoutError') : undefined);
        } catch (_e) {
          controller.abort();
        }
      }, Number(ms) || 0);
      return controller.signal;
    });
  }
  if (typeof root.crypto !== 'undefined' && typeof root.crypto.randomUUID !== 'function' && typeof root.crypto.getRandomValues === 'function') {
    def(root.crypto, 'randomUUID', function () {
      var b = new Uint8Array(16);
      root.crypto.getRandomValues(b);
      b[6] = (b[6] & 0x0f) | 0x40;
      b[8] = (b[8] & 0x3f) | 0x80;
      var hex = [];
      for (var i = 0; i < 16; i++) {
        hex.push((b[i] < 16 ? '0' : '') + b[i].toString(16));
      }
      return hex.slice(0, 4).join('') + '-' + hex.slice(4, 6).join('') + '-' + hex.slice(6, 8).join('') + '-' + hex.slice(8, 10).join('') + '-' + hex.slice(10, 16).join('');
    });
  }
  try { root.__archerIos12CompatApplied = true; } catch (_e) {}
})();
/**
 * ============================================================================
 * config.js - Nevergrad: 졸업하지 못한 교실 - 게임 설정
 * ============================================================================
 */

const NEVERGRAD_TEXT_MARKERS = (typeof globalThis !== 'undefined' && globalThis.NEVERGRAD_TEXT_MARKERS) || Object.freeze({
    unknownName(lang = 'ko') {
        const labels = {
            ko: '미상',
            en: 'Unknown',
            ja: '不明',
            es: 'Desconocido',
            fr: 'Inconnu',
            de: 'Unbekannt',
            pt: 'Desconhecido',
            zh: '未知',
            'zh-tw': '未知'
        };
        return labels[lang] || labels.en;
    },

    lockedTitle(lang = 'ko') {
        const labels = {
            ko: '미해금',
            en: 'Locked',
            ja: '未解放',
            es: 'Bloqueado',
            fr: 'Verrouillé',
            de: 'Gesperrt',
            pt: 'Bloqueado',
            zh: '未解锁',
            'zh-tw': '未解鎖'
        };
        return labels[lang] || labels.en;
    },

    corruptedRecord(lang = 'ko') {
        const labels = {
            ko: '기록 손상',
            en: 'Record Corrupted',
            ja: '記録破損',
            es: 'Registro dañado',
            fr: 'Dossier corrompu',
            de: 'Datensatz beschädigt',
            pt: 'Registro corrompido',
            zh: '记录损坏',
            'zh-tw': '紀錄損毀'
        };
        return labels[lang] || labels.en;
    },

    corruptedPlaceholder(length = 3) {
        return '?'.repeat(Math.max(1, Number(length) || 3));
    }
});

if (typeof globalThis !== 'undefined') {
    globalThis.NEVERGRAD_TEXT_MARKERS = NEVERGRAD_TEXT_MARKERS;
}

const CONFIG = {
    // ===== 게임 기본 설정 =====
    TITLE: "졸업하지 못한 교실",
    SUBTITLE: "5일의 기록",
    VERSION: "0.1.4",

    // Save migration for the retired duplicate Day 5 confrontation.
    SCENE_ALIASES: {
        "day5_lunch_eunsu_1": "day5_after_confront_1",
        "day5_lunch_eunsu_2": "day5_after_confront_2",
        "day5_lunch_eunsu_3": "day5_after_confront_2",
        "day5_lunch_eunsu_4": "day5_after_confront_2",
        "day5_lunch_eunsu_5": "day5_after_confront_3",
        "day5_lunch_eunsu_6": "day5_after_confront_4",
        "day5_lunch_eunsu_7": "day5_after_confront_5",
        "day5_lunch_eunsu_8": "day5_after_confront_6",
        "day5_lunch_eunsu_9": "day5_after_confront_8",
        "day5_lunch_eunsu_10": "day5_after_confront_8",
        "day5_lunch_eunsu_11": "day5_after_confront_9",
        "day5_lunch_eunsu_12": "day5_after_confront_10",
        "day5_lunch_eunsu_13": "day5_after_confront_11",
        "day5_lunch_eunsu_14": "day5_after_confront_12",
        "day5_lunch_eunsu_15": "day5_after_confront_13",
        "day5_lunch_eunsu_16": "day5_after_confront_13",
        "day5_lunch_eunsu_17": "day5_after_confront_14",
        "day5_lunch_eunsu_18": "day5_after_confront_15",
        "day5_lunch_eunsu_19": "day5_after_confront_16",
        "day5_lunch_eunsu_20": "day5_after_confront_17",
        "day5_lunch_eunsu_21": "day5_after_confront_18",
        "day5_lunch_eunsu_22": "day5_after_confront_18",
        "day5_lunch_eunsu_23": "day5_after_confront_19",
        "day5_lunch_eunsu_24": "day5_after_confront_observe",
        "day5_lunch_eunsu_25": "day5_after_confront_19",
        "day5_lunch_eunsu_26": "day5_after_confront_19",
        "day5_lunch_eunsu_27": "day5_after_confront_19",
        "day5_lunch_eunsu_28": "day5_after_confront_19",
        "day5_lunch_eunsu_29": "day5_after_confront_19",
        "day5_lunch_eunsu_30": "day5_after_confront_19",
        "day5_lunch_eunsu_31": "day5_after_confront_19",
        "day5_lunch_eunsu_32": "day5_after_confront_20",
        "day5_lunch_eunsu_final": "day5_after_final_choice",
        "day5_lunch_final_true": "day5_after_true_1",
        "day5_lunch_final_forget": "day5_after_forget_1",
        "day5_lunch_final_resist": "day5_after_resist_1",
        "day5_lunch_final_ghost": "day5_after_ghost_1"
    },

    // ===== API =====
    API_ENDPOINT: "https://chatbot-api.yama5993.workers.dev/",
    APP_TYPE: "nevergrad",

    // ===== 타이핑 속도 (ms per char) =====
    TYPING_SPEED: 30,
    TYPING_SPEED_FAST: 10,

    // ===== 일수 =====
    TOTAL_DAYS: 5,
    TIME_SLOTS: ["morning", "lunch", "afterschool", "night"],
    TIME_SLOT_NAMES: {
        morning: "아침",
        lunch: "점심",
        afterschool: "방과 후",
        night: "밤"
    },

    // ===== 캐릭터 ID =====
    CHARACTERS: {
        EUNSU: "eunsu",       // 박은수 - 담임교사
        RIIN: "riin",         // 강리인 - 보건교사
        SEA: "sea",           // 한세아 - 반장
        YUNA: "yuna",         // 최유나 - 사진부
        SEOLHWA: "seolhwa"    // 이설화 - 신비로운 소녀
    },

    // ===== 캐릭터 표시 이름 =====
    // 기본 표시 이름 (직함). 호감도 이벤트 후 CHAR_REAL_NAMES로 전환
    CHAR_NAMES: {
        eunsu: "담임교사",
        riin: "보건교사",
        sea: "한세아",
        yuna: "최유나",
        seolhwa: "이설화",
        me: "나",
        unknown: NEVERGRAD_TEXT_MARKERS.unknownName('ko')
    },

    // 이름 공개 후 전환되는 실명
    CHAR_REAL_NAMES: {
        eunsu: "은수",
        riin: "리인"
    },

    // ===== 캐릭터 표정 매핑 =====
    EXPRESSIONS: {
        eunsu: {
            normal: "assets/images/characters/eunsu_normal.webp",
            smile: "assets/images/characters/eunsu_smile.webp",
            gentle: "assets/images/characters/eunsu_gentle.webp",
            warm: "assets/images/characters/eunsu_warm.webp",
            serious: "assets/images/characters/eunsu_serious.webp",
            cold: "assets/images/characters/eunsu_cold.webp",
            dark: "assets/images/characters/eunsu_dark.webp",
            obsessed: "assets/images/characters/eunsu_obsessed.webp",
            angry: "assets/images/characters/eunsu_angry.webp",
            shy: "assets/images/characters/eunsu_shy.webp",
            close: "assets/images/characters/eunsu_close.webp",
            writing: "assets/images/characters/eunsu_writing.webp",
            pa: "assets/images/characters/eunsu_normal.webp",         // alias: PA 방송 (음성만)
            shaking: "assets/images/characters/eunsu_shaking_v2.webp",   // 떨리는 상태
            shocked: "assets/images/characters/eunsu_cold.webp",      // alias: 충격받은 상태
            crying: "assets/images/characters/eunsu_crying_v2.webp",      // 울먹이는 상태
            syringe: "assets/images/characters/eunsu_syringe.webp"
        },
        riin: {
            normal: "assets/images/characters/riin_normal.webp",
            smile: "assets/images/characters/riin_smile.webp",
            gentle: "assets/images/characters/riin_gentle.webp",
            cold: "assets/images/characters/riin_cold.webp",
            dark: "assets/images/characters/riin_dark.webp",
            neutral: "assets/images/characters/riin_neutral.webp",
            serious: "assets/images/characters/riin_serious.webp",
            startled: "assets/images/characters/riin_startled.webp",
            strained_smile: "assets/images/characters/riin_strained_smile.webp",
            close: "assets/images/characters/riin_close.webp",
            pleased: "assets/images/characters/riin_pleased.webp",
            seductive: "assets/images/characters/riin_seductive.webp",
            casual: "assets/images/characters/riin_casual.webp",
            casual_pain: "assets/images/characters/riin_casual_pain.webp",
            casual_relief: "assets/images/characters/riin_casual_relief.webp",
            pain: "assets/images/characters/riin_pain_v2.webp",          // 고통/죄책감
            relief: "assets/images/characters/riin_relief_v2.webp",       // 안도
            syringe: "assets/images/characters/riin_syringe.webp",
            casual_syringe: "assets/images/characters/riin_casual_syringe.webp"
        },
        sea: {
            normal: "assets/images/characters/sea_normal.webp",
            smile: "assets/images/characters/sea_smile.webp",
            serious: "assets/images/characters/sea_serious.webp",
            stare: "assets/images/characters/sea_stare.webp",
            sad: "assets/images/characters/sea_sad.webp",
            hurt: "assets/images/characters/sea_hurt.webp",
            cry: "assets/images/characters/sea_cry.webp",
            yandere: "assets/images/characters/sea_yandere.webp",
            angry: "assets/images/characters/sea_angry.webp",
            dark: "assets/images/characters/sea_dark.webp",
            shy: "assets/images/characters/sea_shy.webp",
            cold: "assets/images/characters/sea_serious.webp",        // alias: 차가운 표정
            vulnerable: "assets/images/characters/sea_vulnerable.webp",
            broken_smile: "assets/images/characters/sea_broken_smile.webp"
        },
        yuna: {
            normal: "assets/images/characters/yuna_normal.webp",
            smile: "assets/images/characters/yuna_smile.webp",
            shy: "assets/images/characters/yuna_shy.webp",
            scared: "assets/images/characters/yuna_scared.webp",
            cry: "assets/images/characters/yuna_cry.webp",
            weak: "assets/images/characters/yuna_weak.webp",
            determined: "assets/images/characters/yuna_determined.webp",
            serious: "assets/images/characters/yuna_serious.webp",
            desperate: "assets/images/characters/yuna_desperate.webp",
            injured_determined: "assets/images/characters/yuna_injured_determined.webp",
            cautious: "assets/images/characters/yuna_scared.webp",    // alias: 경계하는 상태
            worried: "assets/images/characters/yuna_scared.webp",      // alias: 걱정하는 상태
            bound: "assets/images/characters/yuna_bound.webp"
        },
        seolhwa: {
            normal: "assets/images/characters/seolhwa_normal.webp",
            smile: "assets/images/characters/seolhwa_smile.webp",
            sad: "assets/images/characters/seolhwa_sad.webp",
            fade: "assets/images/characters/seolhwa_fade.webp",
            fading: "assets/images/characters/seolhwa_fade.webp",     // alias: 사라지는 중
            ghost: "assets/images/characters/seolhwa_ghost.webp",
            quiet: "assets/images/characters/seolhwa_quiet.webp",
            warning: "assets/images/characters/seolhwa_warning.webp",
            wet: "assets/images/characters/seolhwa_wet.webp"
        },
        classmate: {
            default: null  // 급우: 전용 이미지 없음, 엔진에서 null 처리
        }
    },

    // ===== 배경 이미지 =====
    // 같은 장소의 시간대 변형은 CSS 필터/오버레이로 처리 (setTimeOfDay)
    // 기본 이미지(낮)만 준비 → morning/sunset/night/dawn/dark/rain 자동 적용
    // 구도/장소 자체가 다른 것만 별도 이미지
    BACKGROUNDS: {
        cg_cycle07_seolhwa: 'assets/images/cg/cg_seolhwa_cycle07_rain.webp',
        cg_cycle12_yuna: 'assets/images/cg/cg_yuna_darkroom_film.webp',
        ending_cage_eunsu: 'assets/images/cg/ending_cage_eunsu_desk.webp',
        ending_complicit_monitors: 'assets/images/cg/ending_complicit_monitors.webp',
        closeup_m13_ampoule: 'assets/images/background/closeup_m13_ampoule_tray.webp',
        closeup_rooftop_etching: 'assets/images/background/closeup_rooftop_etching.webp',
        // 학교 내부
        classroom: "assets/images/background/classroom.webp",
        photo_club_room: "assets/images/background/photo_club_room.webp",
        classroom_empty: "assets/images/background/classroom_empty.webp",  // 구조 다름
        hallway: "assets/images/background/hallway.webp",
        corridor: "assets/images/background/corridor.webp",
        stairway: "assets/images/background/stairway.webp",
        rooftop: "assets/images/background/rooftop.webp",
        nurse_office: "assets/images/background/nurse_office.webp",
        teacher_office: "assets/images/background/teacher_office.webp",
        faculty_office: "assets/images/background/faculty_office.webp",
        gym: "assets/images/background/gym.webp",
        library: "assets/images/background/library.webp",
        old_building: "assets/images/background/old_building.webp",
        basement: "assets/images/background/basement.webp",
        // CSS 시간대 변형 (기본 이미지 재사용 + setTimeOfDay 호출)
        corridor_dark: "assets/images/background/corridor_dark.webp",     // 어두운 복도 (고유)
        room_morning: "assets/images/background/room_morning.webp",
        school_gate_evening: "assets/images/background/school_gate.webp", // school_gate + sunset
        // 학교 외부 (구도가 고유한 것)
        garden: "assets/images/background/garden.webp",
        school_gate: "assets/images/background/school_gate.webp",
        school_night: "assets/images/background/school_night.webp",      // 외부에서 본 밤 학교 (고유)
        school_dark: "assets/images/background/school_dark.webp",        // 내부 칠흑 복도 (고유)
        school_dawn: "assets/images/background/school_dawn.webp",        // 새벽 안개 속 학교 (고유)
        sunset_outside: "assets/images/background/sunset_outside.webp",  // 언덕 파노라마 (고유)
        street: "assets/images/background/street.webp",
        outside_school: "assets/images/background/outside_school.webp",
        exit_door: "assets/images/background/exit_door.webp",
        cherry_blossom: "assets/images/background/cherry_blossom.webp",
        night_rain: "assets/images/background/night_rain.webp",          // 도시 거리 비 (고유)
        // 자취방
        home: "assets/images/background/home.webp",
        room_night: "assets/images/background/room_night.webp",        // 스탠드+폰빛 고유 구도
        bathroom: "assets/images/background/bathroom_night.webp",
        bathroom_night: "assets/images/background/bathroom_night.webp",
        // 특수
        black: "assets/images/background/black.webp",
        white: "assets/images/background/white.webp",
        // 물증 클로즈업
        closeup_safety_app: "assets/images/background/closeup_safety_app.webp",
        closeup_white_envelope: "assets/images/background/closeup_white_envelope.webp",
        closeup_fingernails: "assets/images/background/closeup_fingernails.webp",
        closeup_sd_card: "assets/images/background/closeup_sd_card.webp",
        closeup_attendance_book: "assets/images/background/closeup_attendance_book.webp",
        closeup_subject_ledger: "assets/images/background/closeup_subject_ledger.webp",
        closeup_fogged_mirror: "assets/images/background/closeup_fogged_mirror.webp",
        closeup_cctv_led: "assets/images/background/closeup_cctv_led.webp",
        closeup_wall_scratches: "assets/images/background/closeup_wall_scratches.webp",
        closeup_desk_underside_scratches: "assets/images/background/closeup_desk_underside_scratches.webp",
        // 학교 내부 (추가)
        playground: "assets/images/background/playground.webp",
        student_council: "assets/images/background/student_council.webp",
        cafeteria: "assets/images/background/cafeteria.webp",
        old_building_corridor: "assets/images/background/old_building_corridor.webp",
        old_basement_door: "assets/images/background/old_basement_door.webp",
        corridor_old: "assets/images/background/corridor_old.webp",
        corridor_main: "assets/images/background/corridor.webp",            // 본관 복도 (corridor 재사용)
        corridor_emergency: "assets/images/background/emergency_corridor.webp",
        locked_corridor_junction: "assets/images/background/locked_corridor_junction.webp",
        old_infirmary: "assets/images/background/old_infirmary.webp",
        cg_riin_two_pills: "assets/images/background/cg_riin_two_pills_casual.webp",
        cg_gate_bloom: "assets/images/background/cg_gate_bloom.webp",
        old_stairway: "assets/images/background/old_stairway.webp",
        old_corridor_dark: "assets/images/background/old_corridor_dark.webp",
        hidden_service_passage: "assets/images/background/hidden_service_passage.webp",
        underground_lab: "assets/images/background/underground_lab.webp",
        basement_records_room: "assets/images/background/basement_records_room.webp",
        // 학교 외부 (추가)
        school_back: "assets/images/background/school_back.webp",
        street_morning: "assets/images/background/street_morning.webp",
        school_gate_dark: "assets/images/background/school_gate_dark.webp",
        school_gate_morning: "assets/images/background/school_gate_morning.webp",
        school_fence_dawn: "assets/images/background/school_fence_dawn.webp",
        // 자취방 (추가)
        room_dark: "assets/images/background/room_dark.webp",
        apartment_entry_morning: "assets/images/background/apartment_entry_morning.webp",
        // 엔딩 전용
        emergency_exit: "assets/images/background/emergency_exit.webp",
        emergency_stair_night: "assets/images/background/emergency_stair_night.webp",
        classroom_afternoon: "assets/images/background/classroom_afternoon.webp",
        new_classroom: "assets/images/background/new_classroom.webp",
        news_article: "assets/images/background/news_article.webp",
        dawn_road: "assets/images/background/dawn_road.webp",
        new_place: "assets/images/background/new_place.webp",
        lab_documents: "assets/images/evidence/day5_lab_documents.webp",
        ending_true: "assets/images/cg/ending_true_new_classroom.webp",
        ending_true_dawn: "assets/images/cg/ending_true_dawn_gate.webp",
        ending_escape: "assets/images/cg/ending_escape_rain.webp",
        ending_cage: "assets/images/cg/ending_cage_classroom.webp",
        ending_ghost: "assets/images/cg/ending_ghost_classroom.webp",
        ending_forget: "assets/images/cg/ending_forget_empty_seat.webp",
        ending_resist: "assets/images/cg/ending_resist_records.webp",
        ending_complicit: "assets/images/cg/ending_complicit_signature.webp",
        ending_cage_sea: "assets/images/cg/ending_cage_sea_lunch.webp",
        office: "assets/images/background/teacher_office.webp"              // 사무실 (교무실 재사용)
    },

    EVIDENCE_IMAGES: {
        yuna_photo: "assets/images/evidence/yuna_photo_evidence.png",
        player_photo: "assets/images/evidence/player_yuna_camera_photo_anime.png",
        player_mirror: "assets/images/evidence/player_mirror_reflection_anime.png",
        player_face: "assets/images/evidence/player_face_portrait_anime.png",
        locker_camera: "assets/images/evidence/locker_hidden_camera.png",
        lab_documents: "assets/images/evidence/day5_lab_documents.png"
    },

    SUBJECT_FACE_IMAGES: {
        1: "assets/images/evidence/subjects_anime/subject_01.png",
        2: "assets/images/evidence/subjects_anime/subject_02.png",
        3: "assets/images/evidence/subjects_anime/subject_03.png",
        4: "assets/images/evidence/subjects_anime/subject_04.png",
        5: "assets/images/evidence/subjects_anime/subject_05.png",
        6: "assets/images/evidence/subjects_anime/subject_06.png",
        7: "assets/images/evidence/subjects_anime/subject_07_long_hair.png",
        8: "assets/images/evidence/subjects_anime/subject_08.png",
        9: "assets/images/evidence/subjects_anime/subject_09.png",
        10: "assets/images/evidence/subjects_anime/subject_10.png",
        11: "assets/images/evidence/subjects_anime/subject_11.png",
        12: "assets/images/evidence/subjects_anime/subject_12.png",
        13: "assets/images/evidence/subjects_anime/subject_13.png"
    },

    // ===== 스탯 시스템 =====
    // Phase 1~2 (Day 1~3 오전): "호감도"로 표시 (순수 미연시)
    // Phase 3 (Day 3 밤~): "신뢰도 / 위험도"로 전환
    STAT_MODES: {
        ROMANCE: "romance",     // 호감도 (위장)
        THRILLER: "thriller"    // 신뢰도 + 위험도 (본색)
    },

    STAT_LABELS: {
        romance: {
            primary: "호감도",
            icon: "♡"
        },
        thriller: {
            // Day 4+에서 캐릭터별 다른 라벨로 표시
            eunsu:   { label: "위험도",  icon: "⚠" },
            sea:     { label: "집착도",  icon: "⚠" },
            riin:    { label: "신뢰도",  icon: "♦" },
            yuna:    { label: "호감도",  icon: "♡" },
            seolhwa: { label: "동기화",  icon: "☆" }
        }
    },

    // 스탯 범위
    STAT_MIN: -100,
    STAT_MAX: 100,

    // ===== 장르 전환 트리거 =====
    // Day 3 밤 시나리오 도달 시 전환
    GENRE_SHIFT_SCENE: "day3_night_stat_crack_4",

    // ===== 글리치 연출 강도 레벨 =====
    GLITCH_LEVELS: {
        NONE: 0,        // Day 1 전체
        SUBTLE: 1,      // Day 2 오후 (아주 미세한 위화감)
        UNSETTLING: 2,  // Day 3 (불쾌한 골짜기)
        BREAKING: 3,    // Day 4 (장르 전환)
        NIGHTMARE: 4    // Day 5 (완전 붕괴)
    },

    // ===== UI 테마 =====
    THEMES: {
        romance: {
            primary: "#FFB7C5",       // 벚꽃 핑크
            secondary: "#FFF0F5",
            text: "#4A3040",
            dialogueBg: "rgba(255, 240, 245, 0.92)",
            accent: "#FF69B4"
        },
        transition: {
            primary: "#C8A0B0",       // 탁해지는 핑크
            secondary: "#E8D8E0",
            text: "#3A2030",
            dialogueBg: "rgba(232, 216, 224, 0.90)",
            accent: "#B04060"
        },
        thriller: {
            primary: "#8B0000",       // 핏빛
            secondary: "#1A0A0A",
            text: "#D0C0C0",
            dialogueBg: "rgba(26, 10, 10, 0.95)",
            accent: "#FF2020"
        }
    }
};

// ===== 초기 캐릭터 스탯 =====
// affinity 하나로 통합 — Day 1~3은 "호감도", Day 4+는 캐릭터별 라벨 전환
const INITIAL_STATS = {
    eunsu:   { affinity: 10 },   // 처음부터 은근한 호감
    riin:    { affinity: 5 },
    sea:     { affinity: 15 },   // 처음엔 가장 가까움
    yuna:    { affinity: 5 },    // 유일한 아군 후보
    seolhwa: { affinity: 0 }     // 미지수
};
