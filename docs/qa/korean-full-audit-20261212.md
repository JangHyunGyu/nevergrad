# Nevergrad 한국어 전수 감사 및 자연어 교정 기록 (`2026-12-12`)

## 1. 감사 범위 (Scope)
- **시나리오 본문 & 선택지**: Day 1~Day 5 전체 20개 한국어 JSON (`assets/js/i18n/ko/day{1..5}_{morning,lunch,afterschool,night}.json`, 총 3,355키, 3,342씬, 282선택지) 전수 점검 후 총 **519건 내외** 수정.
- **엔진·UI·오버레이·부록 텍스트**:
  - `assets/js/cage_end_pool.js` (한국어 풀 65항목, 비감금 유나·오탈자·어색한 연어 교정)
  - `assets/js/modules/GallerySystem.js` (RESIST/ESCAPE 엔딩 설명 및 확장 CG 6종 한국어 라벨 교정)
  - `assets/js/modules/GameEngine.js` (TRUE/ESCAPE 엔딩 에피그래프 교정, `saAppTitle` 통일)
  - `assets/js/scenario/speakers.js` (Day 3·Day 4 누락 `"me"` 화자 36종 보완)
  - `assets/js/modules/GlitchSystemAdvanced.js`, `SaveManager.js`, `MetaHorrorSystem.js`, `DeviceGimmickSystem.js` (`한울`→`해돋이`, `#12 임서율`→`이준호`, 3년 날짜 통일)

---

## 2. `im-not-ai` (`humanize-korean` v2.5.3) 진단·정규화·게이트 결과
- **대상 입력**: 수정된 한국어 시나리오 코퍼스 (`01_input.txt` / `final.md`, 총 27,213자) vs 변경 전 원본 (`00_before_all.txt`)
- **사전 정량 진단 (`prepare_monolith_input.py`)**:
  - `risk_band`: `low` (`risk_score: 1`)
  - `double_passive_count`: `0` / `by_passive_count`: `0` / `have_make_literal_count`: `0` / `double_particle_count`: `0` / `pronoun_density`: `0.000`
  - `lexical_diversity_ttr`: `0.558` / `hanja_nominalizer_density`: `0.002`
- **결정적 복원·게이트 (`restore_modality.py`, `strip_injected_commas.py`, `lexical_layer.py restore`, `verify_gates.py`)**:
  - `restore_modality.py`: 서법 소실 복원 0문장 (보류 4건은 신규 서술/구조 통합 문장 확인 완료)
  - `strip_injected_commas.py`: 주입 쉼표 제거 이상 없음 (0)
  - `lexical_layer.py restore`: 되돌림 1건 (단, `[어휘 점검]`의 `쥐다`, `모서리`, `문틈` 등은 필통·카메라·문틀·거울 등 실물 묘사에 한정 유지)
  - `verify_gates.py`:
    - `P0 문자율`: `30.4%` (대규모 개연성·연속성·AI투 전면 교정에 따른 의도적 개편)
    - `P3 golden 수치`: 신규 등장 `['04', '10', '19', '28', '40']` 및 통합 제거 `['00', '22', '23', '58']` — 모두 실제 타임라인·기록 일관화 수정(`내선 04`, `#10 송예준 (4/19)`, `#11 — 4/28`, `새벽 4시 40분` / 허구 `00:00` 및 모순 `22:58`·`23시` 제거)으로 확인됨.
    - `P5 서법 소실`: **`0문장`** (`OK`).

---

## 3. 독립 한국어 검수 서브에이전트 (`Independent Korean Copy Reviewer`) 최종 감사
- **검수 범위**: 수정분 516개 키 + 인접 미수정 문맥(`prev`/`next`) + `cage_end_pool.js` + `GallerySystem.js` + `GameEngine.js`
- **주요 지적 27건 전수 반영 내역**:
  1. `day1_after_eunsu_file_9`: 앞뒤(`file_choice`, `file_8`, `file_10`)의 `탁상시계` 통일에 맞춰 `벽시계` → `탁상시계` 교정.
  2. `day1_lunch_yuna_lens_11`: 다음 씬(`모르겠어요. 뒤돌아봤을 땐...`)과 호응하도록 질문 `"누가 앉아 있었는데?"` 복원 및 시점 오류 해소.
  3. `day2_morning_pen_4`: 3개 선택지(볼펜/샤프/건네받기) 모두와 호응하도록 `"필통에서 고른... 다시 고쳐 쥐는"` → `"필통 안쪽에 놓인 검은 볼펜을 집어 드는 순간"` 교정.
  4. `day2_morning_pen_eunsu_7`: 동선 모순(`교무실 가는 길에`) → `"출석부에 끼워 둔 작은 견출지"` 교정.
  5. `day2_lunch_rooftop_9a`: `단팥빵`으로 식사 소품 통일(`삼각김밥` 잔재 제거).
  6. `day2_broadcast_5` / `day4_night_save_glitch_7` / `day3_after_riin_drink_5`: `DialogueSystem.js` 행별 `*...*` 파싱 규칙에 맞춰 다문단 이탤릭 분리 및 누락 개행 `*` 복구.
  7. `day3_lunch_rooftop_6~7`: `다시 넘겼다`→`차분히 살펴봤다`, `다음 사진`→`두 번째 사진` 시점 일치.
  8. `day3_history_callback_17`: 중첩 관형절(`물었던 걸`) → `"묻던 얘기를 꺼내자"` 개선.
  9. `day4_morning_start_3`: 아침 기상 맥락에 맞게 펜/종이 서술을 벽 글씨 손끝 확인으로 일치, 오탈자(`패일`→`파일`) 교정.
  10. `day4_night_truth_eunsu_1`: 한국어 지문 내 영문 병기(`(Edina Foundation)`) 제거.
  11. `day5_morning_rescue_2 / 3 / 3_unknown / 7`: 결박 즉시 해제 흐름·중복 동작 제거 및 유나의 반말 이탈(`3학년 선배였구나`) → **`2학년 선배셨군요`** 교정.
  12. `day5_after_caught_resist_4`: `지렛대를 내리치자` → `레버를 내리자`, 후속 버클 해제(`resist_6`)와 호응하도록 `스르르 풀렸다` → `한결 느슨해졌다`.
  13. `day5_ending_true_27_sea` / `cage_sea_close_3` / `archive_cycle12_18`: 기사 하단 사진→실제 거리 동행 흐름 복원, `교실`→`학생회실` 통일, 1~7차 암실 사본 구분.
  14. 띄어쓰기(`목마르면`, `반찬통`, `가방끈`, `문틈으로`, `사진부실`)·AI 번역투(`폐부 깊숙이`→`가슴 깊이`, `절대 졸업하지 않는`→`끝내 졸업할 수 없는`, `일곱 번째마다`→`일곱 번째 줄만`) 10+건 일괄 교정.

---

## 4. 주요 개연성·문체 개선 전후 비교 (Representative Before → After)
| 위치 | 개선 전 (Before) | 개선 후 (After) | 개선 사유 |
|---|---|---|---|
| `day2_lunch_riin_12` | `어제 꿈을 꾸긴 했어요. 깨고 나니 베개가 좀 축축했어요.` | `꿈을 꾼 것 같기도 한데 기억이 잘 안 나요. 새벽에 현관 쪽에서 딸깍 소리가 나서 잠깐 깼던 것만 생각나요.` | Day 1 밤에 없던 복도 꿈/종소리 기상 날조 제거, 실제 Day 1 현관 열쇠 소리와 연동 |
| `day2_after_seolhwa_trc_2~3` | `*마른 보도블록 틈새에 하얀 분필 조각 하나가... 손끝에 하얀 가루가 묻어났다.*` | `*바람에 떨어진 벚꽃 잎이 보도블록 위로 소복이 깔려 있었다. 유독 사람이 서 있던 자리만큼은 밟히거나 밀린 꽃잎 하나 없이 그대로였다.*` | 비초자연(신경학적 환각) 세계관 정본 준수 — 물리적 유령 분필 제거 |
| `day3_morning_class_resume_3` | `수업 시작할게요. 오늘은 적어 둔 걸 지우지 말고 그대로 두세요.` | `수업 시작하자. 오늘은 필기한 거 지우지 말고 그대로 둬.` | 박은수 담임 반말 어조 일관화 |
| `day3_lunch_alone_chk_2~3` | `짧은 작대기 열두 개였다. / 열두 번. 서랍 안쪽에도 세어놨어.` | `짧은 작대기 일곱 개. 일곱 번째 줄만 유독 깊게 패어 있다. / 일곱 번째. 여기서 끊겨 있어.` | 7회차 영구 폐기 정본 준수 + 점심 미방문 루트 숫자 12 스포일러 제거 |
| `day3_night_pressure_sea_9` | `*통화 종료를 누르자 문밖에서도 진동이 뚝 멎었다.*` | `*통화 종료를 누르자 문 너머에서 짧은 종료음이 희미하게 들렸다. 바로 문밖에 서 있었다.*` | 통화 중 진동 물리 오류 교정 |
| `day4_night_mirror_collapse_9` | `*설화가 앉은 쪽 타일에 손을 댔다. 다른 곳보다 유독 차갑다.*` | `*설화가 앉은 쪽 타일에 손을 댔다. 체온은 어디에도 없고, 다른 바닥과 똑같이 차갑다.*` | 유령 냉기 묘사 제거(비초자연 정본 준수) |
| `day5_after_final_choice` | `*글자가 번져 가운데 한 줄만 또렷하다. ... 위아래 두 줄은 끝내 흐릿하다.*` | `*시야 가장자리가 붉게 번진다. 귓속에 은수 선생님의 목소리만 또렷하게 울린다. '다 잊으면 편해져.'*` | 선택지 UI 배치 직접 언급(메타 누수) 및 시간선(`22:58`) 충돌 제거 |
| `day5_morning_rescue_3_unknown` | `누구예요? 학생이에요? 아… 3학년 선배였구나.` | `누구예요? 학생이에요? 아… 2학년 선배셨군요.` | 유나 존댓말 이탈 및 학년 오기 교정 |
