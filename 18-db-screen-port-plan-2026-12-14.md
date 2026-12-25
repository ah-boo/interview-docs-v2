# 28. DB · 화면 변경 계획 — 12/14 설계와 개발의 차이, 사내 이식 단위 (2026-12-14)

> 기준 설계: 목업 레포 `ah-boo/interview-mockup` main 의 `docs/20261214/`(세션 "목업 디비 재설계", 2026-12-14). 화면은 같은 레포의 `feature-20261214` 브랜치 목업.
> 개발 기준: 네 레포 main(2026-12-14, backend `278e9cb` · frontend `49c2f0e` · agent `f207ec3` · docs `bb5b2ef`). 작업 브랜치는 네 레포 모두 `디비변경-화면변경`.
> 사내 이식: 2026-12-15 부터 단위별 이식 설명서를 쓰지 않고 전체를 한 번에 옮긴다(옛 설명서 P012 ~ P039 는 지웠다. git 기록에 남아 있다). 아래 표의 P 번호는 기록으로 남긴다.

## 진행 상태(2026-12-15)

실제 이식 번호는 아래 표의 "이식 단위(안)"과 다르다(사용자가 고른 순서대로 매겼다).

| 파트 | 상태 | 이식 |
|---|---|---|
| ① 공통 규칙 · 시스템 · 코드 | 일부: 코드 관리 메뉴와 코드 그룹 · 코드 표를 없앴다(2026-12-15 협의. 지원자 유형 · 배지 색은 백엔드 enum(`ApplicantType` · `BadgeColor`)으로, 화면 이름은 `lib/labels.js`). `permission` 표는 그대로. 같은 날 질문 은행 표 · `agent.has_been_enabled` · `follow_up_setting.use_persona_tone` 도 없앴다(목업 세션 `docs/20261215/dev-db-review.md` 1절 2 · 4 · 6번) | - |
| ② 페르소나 | 끝: `PERSONA_IN_USE` 는 없앴다(면접위원 묶음이 없어져 막을 것이 없다). 2026-12-15 사용 중 다섯 한도(사용자 결정: 추가 · 수정 창은 막지 않고 사용 안 함으로 저장하고 안내, 스위치로 켤 때만 409 `PERSONA_LIMIT`), 고칠 때 `updatedAt` 을 견주는 409 `PERSONA_CHANGED`, 낡은 안내문. DB 는 `is_enabled` 칸 설명만 | P034 · 12/15 |
| ③ 에이전트 | 끝: 한 화면, 질문 유형 순위 묶음 · 확인하려는 것 · 모자랄 때만, "우선순위 n"을 유형 순위로. 2026-12-15 사용자 지시로 "실제 지원자로 테스트"(API 명세 7장 테스트 경로 · `testedRule` · `question_type.tested_target_rule` · Agent rule-test)를 없앴다. 같은 날 화면 기준 점검 1~4: 신입 면접 AI 스위치 숨김(서버도 막음), 이름 · 코드 고치기 창, 질문 유형 · 생성 설정 탭 따로 저장, 가져오기도 저장 줄로(`POST question-types/import` 없앰). DB 는 `agent.is_ai_enabled` 칸 설명만. 남은 것: 질문 예시 읽는 법(리포트 작성 설정은 2026-12-25 부터 AI 리포트에 쓰인다) | P018 · P019 · 12/15 |
| ④ 신입 지원자 · 일정 | 끝: 시즌 유형(만들 때 고름, 지원자 유형 = 시즌 유형), 시즌 화면 세 탭, 지원자 탭 상태 칸 · 지원자 상세, 다시 올리면 통째로. 2026-12-15 사용자 결정: 시즌 등록 팝업에서 연도 · 반기와 이름 미리 채우기를 없앴다(DB 칸 `recruitment_year` · `recruitment_half` 도. 12/14 설계와 달라짐). 같은 날 마감일 = 마지막 면접일 · 마감일 + 30일 뒤 자동 삭제, 이어서 마감일 칸을 면접 시작일 · 종료일로 바꾸고 상태를 면접 날짜로 정함(면접 준비 · 면접 진행 · 마감. "진행 중이 되는 때"는 이것으로 풀림). 목록의 "앞으로 면접할 지원자 수"는 보이지 않기로 정함(2026-12-15 사용자 "너무 많은 정보를 보여주는 것도 불편해". 마감 · 지우기 확인 창에서만 쓴다). 목록은 끝 | P012 ~ P016 · P020 · 12/15 |
| ⑤ 신입 리포트 · 질문 | 끝: 면접 종류별 리포트 · 확인할 점, 질문 탭 목록 · 질문 상세(v9), 첫 질문 지수 등, 페르소나 묶음 · 칩, 면접위원 다시 만들기 · 묶음 · `creator_kind` 없앰, `prompt_version` | P017 · P021 ~ P029 |
| ⑥ 경력 지원자 | 끝: `import_id` 지움 | P036 |
| ⑦ 경력 리포트 · 질문 | 끝(⑤와 같은 구조). 설계의 "페르소나를 질문 줄로"는 하지 않고 페르소나 묶음으로 했다. 질문 줄의 `generated_question_set_id` 는 넣었다 | P030 ~ P035 · P037 |
| ⑧ 경력 면접 방 · 리포트 | 일부: 추천 `ai_model_name` · `prompt_version`, 리포트 `prompt_version`(P036). 물었음 표시 키, `raw_text` 필수, `ROOM_NOT_STARTED`, 면접 후 "대화 기록" 탭은 하지 않음 | P036 |

- 남은 설계 차이(칸): 신입 질문의 다시 만들기 예약 칸(v9 "질문 생성" 창과 함께), 뜻 모르는 신입 파일 항목 6개(사내에 물음). 제약 · 인덱스는 아직 설계와 견주지 않았다.

## 0. 한눈에

| 순서 | 파트 | 크기 | DB | 화면 | agent | 이식 단위(안) |
|---|---|---|---|---|---|---|
| ① | 0 공통 규칙 · 1 시스템 · 코드 | 작음 | `permission` 표 지움, 코드 그룹 둘 뺌 · `PERMISSION` 더함 | 코드 관리 409 안내, 권한 이름을 코드에서 읽음 | - | P012 |
| ② | 3 페르소나 | 작음 | 없음 | 한도 · 409 안내 | - | P013 |
| ③ | 2 에이전트 | 큼 | `agent` 칸 둘 지움, 생성 설정 칸 넷 지움, `question_type` 칸 나눔 · 셋 더함 | 목록 + 상세 → 한 화면, 탭마다 저장 | 순위 묶음 · 모자랄 때만 | P014(DB · backend · 명세), P015(화면), P016(agent) |
| ④ | 4 신입 지원자 · 5 신입 일정 | 중간 | 유형을 지원자 → 시즌으로 | 시즌 만들 때 유형 고르기, 목록 상태 칸 | - | P017 |
| ⑤ | 6 신입 리포트 · 질문 | 큼 | 리포트 공통 줄 · 종류 줄, `new_grad_check_point` 새로, 면접위원 묶음 없앰 → 페르소나 묶음 | 지원자 상세(확인할 점 + 질문), 면접위원 페르소나 칩 | 그래프 새로(확인할 점 · 질문 · 말투 바꾸기) | P018(DB · backend · 명세), P019(agent), P020(화면) |
| ⑥ | 7 경력 지원자 | 작음 | `import_id` 지움 | 없음 | - | P021 |
| ⑦ | 8 경력 리포트 · 질문 | 큼 | ⑤와 같은 모양, `experienced_check_point` 새로, 페르소나를 묶음 → 질문 줄로 | 확인할 점 아래 질문, 기본 페르소나 안내 지움 | ⑤의 그래프를 함께 씀 | P022(DB · backend · 명세), P023(화면) |
| ⑧ | 9 경력 면접 방 | 작음 | 모델 · 지시문 판 칸, 물었음 표시 키 | 면접 후 "대화 기록" 탭 | 콜백에 모델 · 판 | P024 |

- 순서는 앞 파트가 뒤 파트의 바탕이 되게 잡았다(③의 질문 유형 칸을 ⑤ · ⑦이 쓴다).
- 공통 규칙 B4(AI가 만든 줄마다 `prompt_version`)는 따로 단위를 두지 않고, 그 표를 바꾸는 단위(⑤ · ⑦ · ⑧)에서 함께 한다.
- 각 파트에서 "같음"으로 확인한 것: 시퀀스 넷과 ID 모양, 끝 다섯 칸, `permission_assignment` · `question_bank` · 코드 표 · `persona` 칸, 신입 지원자 표 아홉과 일정 표 셋의 칸, 경력 지원자 표 열하나의 칸, 경력 면접 방 표 대부분의 칸, 코드 그룹 27개의 값.

## 1. DB를 사내에 적용하는 방법

**2026-12-15 바뀐 결정**: 사용자 "디비도 많이 변했으니깐 전체 삭제 후 저장할꺼야". 사내 DB 는 `reset-app-tables.sql` → `schema.sql` → `design-constraints.sql` → 앱 실행 순서로 통째로 다시 만든다(데이터가 사라진다). 아래 단계별 변경 SQL 방식은 그 전의 기록이다.

2026-12-14 결정(같은 날 바꿈): 처음에는 "사내 DB는 지워도 되니 단위마다 통째로 다시 만든다"로 정했다가, P012 를 옮기면서 사용자가 "디비를 전체 다 다시 생성하는건 비효율 적인거 같아 · 수정 단계에서 삭제 되고, 추가 된 것 들만 디비에 적용할 수 있게"로 바꿨다.

- **단위마다 그 단위에서 더하거나 지운 것만 적용한다.** 변경 SQL 하나(backend `db/oracle/changes/YYYYMMDD_설명.sql`, `prefix` 변수로 운영 · 개발 같이)를 그 단위의 backend 커밋에 넣는다. 다시 돌려도 되게 쓰고, 필수 칸은 더함 → 값 채우기 → NOT NULL 순서.
- **이름 있는 제약 · 인덱스를 지울 때**: 사내 DB에 `design-constraints.sql` 이 실제로 들어갔는지, 제약 이름이 같은지 외부에서 알 수 없다. 그래서 지우는 SQL 은 이름을 박지 않고 `user_constraints` · `user_cons_columns` · `user_ind_columns` 에서 그 칸에 걸린 것을 찾아 지운다.
- **비상용**: DB 가 꼬였을 때만 `reset-app-tables.sql` 로 통째로 다시 만든다(데이터가 사라진다).
- 이 PC에는 Oracle 이 없다. 모든 SQL은 사내 개발 스키마에서 먼저 돌려 본다.
- **준비할 것:** `design-constraints.sql` 은 backend `docs/db-v2/20261204/` 의 설계 SQL에서 만든다(`./gradlew generateDesignConstraints`). 12/14 설계(`docs/20261214/`)에는 문서만 있고 SQL 파일이 없다. 그래서 CHECK · 외래 키 · 함수 유니크는 (가) 설계 세션에 12/14 판 SQL을 받아 `docs/db-v2/20261214/` 로 옮기거나, (나) 단위마다 문서를 보고 손으로 더한다. 정할 것 11.

## 2. 파트별 차이

판정: 고침 / 새로 / 지움 / 유지. 크기: 작음 · 중간 · 큼. 경로는 각 레포 기준.

### ① 0 공통 규칙 · 1 시스템 · 코드 (P012)

| 층 | 무엇 | 개발 지금 | 12/14 | 판정 |
|---|---|---|---|---|
| DB | `permission` 표 | 있음(`user/Permission.java`) | 없앰. `permission_assignment.permission_code` 는 `CHECK IN ('ADMIN','INTERVIEWER')` | 지움 |
| DB 처음 값 | 코드 그룹 `NEW_GRAD_APPLICANT_TYPE_RULE` · `NEW_GRAD_INTERVIEW_KIND` | 있음(`resources/code/code-defaults.tsv:19-22`) | 뺌 | 지움 |
| DB 처음 값 | 코드 그룹 `PERMISSION`(ADMIN 관리자 · INTERVIEWER 면접위원) | 없음 | 더함 | 새로 |
| DB 처음 값 | 그룹 설명 `APPLICANT_TYPE` · `GENERATION_CAUSE` · `REPORT_GENERATION_STATUS` · `QUESTION_RESULT` | 옛 칸 이름 | 새 칸 이름 | 고침 |
| backend | 관리자 바꾸기를 한 줄로 세우는 잠금 | `permission` ADMIN 줄 `FOR UPDATE`(`PermissionService.java:54-58`) | 표가 없음 | 고침(다른 잠금) |
| backend · 명세 | 코드 고치기 · 순서 바꾸기에 `updatedAt`, 다르면 409 `CODE_CHANGED` | 없음 | 있음 | 새로 |
| backend | `CodeDto.updatedAt` | SYSTEM 줄은 null | 늘 값 | 고침 |
| frontend | 권한 이름 | `lib/labels.js:225-228` 에 적어 둠 | 코드 `PERMISSION` 에서 읽음 | 고침 |
| frontend | 코드 관리 409 안내, 면접 종류 이름(`INTERVIEW_TYPE`) | 없음 · 코드 그룹에서 읽음 | 있음 · 에이전트 이름에서 읽음(④와 함께) | 새로 · 고침 |

### ② 3 페르소나 (P013)

DB 칸 · 처음 값은 같다.

| 층 | 무엇 | 개발 지금 | 12/14 | 판정 |
|---|---|---|---|---|
| backend · 명세 | 사용 중 다섯까지, 넘으면 409 `PERSONA_LIMIT` | 없음 | 있음 | 새로 → 12/15 함(추가 · 수정 창은 사용 안 함으로 저장, 스위치만 409) |
| backend · 명세 | 고칠 때 `updatedAt`, 다르면 409 `PERSONA_CHANGED` | 없음(`PersonaDtos` 에 `updatedAt` 없음) | 있음 | 새로 → 12/15 함 |
| backend | 지우기 막기 `PERSONA_IN_USE` 범위 | 면접위원 묶음 모두 셈 | 신입은 검사 안 함, 경력은 지금 쓰는 · 만드는 중 묶음의 질문 줄 | 고침(⑦ 뒤에 맞춤) |
| backend | 저장 알림 "저장한 뒤에 만드는 질문부터 적용됩니다." | 없음 | 있음 | 새로 |
| frontend | 한도 · 409 안내 | 없음 | 있음 | 새로 → 12/15 함 |

### ③ 2 에이전트 (P014 · P015 · P016)

| 층 | 무엇 | 개발 지금 | 12/14 | 판정 | 크기 |
|---|---|---|---|---|---|
| DB | `agent.sort_order` · `has_been_enabled` | 있음 | 없앰. `agent_id` 순, 쓰인 곳은 그때 셈 | 지움 | 중간 |
| DB | `agent` 코드 · 이름 유니크 | (유형, 코드/이름) | (구분, 유형, 코드/이름) | 고침 | 작음 |
| DB | `question_generation_setting` 저장 칸 넷 | 있음 | 없앰(끝 다섯 칸으로) | 지움 | 작음 |
| DB | `question_type.priority_order` | 하나 | `sort_order`(보이는 순서) + `priority_rank`(같은 수 = 같은 묶음) | 고침 | 중간 |
| DB | `question_type.group_name` · `purpose` · `is_fill_only` | 없음 | 더함 | 새로 | 작음 |
| backend · 명세 | 탭마다 `updatedAt`, 다르면 409 `AGENT_SETTING_CHANGED` | 리포트만 줄 잠금 | 생성 설정 · 꼬리 · 리포트 · 질문 유형 · 순서 | 새로 | 중간 |
| backend · 명세 | 순서 저장 `POST …/order` | `{ids}` | `{ids, ranks}` | 고침 | 중간 |
| backend · 명세 | 질문 유형 가져오기 `POST …/import` | 있음 | 목업은 없앰(화면이 추가로 저장) | 정할 것 3 | 작음 |
| backend · 명세 | Agent 응답의 `order` · `everUsed` | DB 칸에서 | 칸이 없어짐 | 정할 것 4 | 작음 |
| backend | 질문 만들 때 넘기는 질문 유형 | 순위 · 확인하려는 것 · 모자랄 때만 없음 | 넘김 | 고침 | 중간 |
| agent | 순위 묶음, 모자랄 때만, 확인하려는 것 | "앞일수록 먼저"만(`app/prompts/briefing.py:68`) | 같은 순위는 같은 우선, 모자랄 때만은 모자랄 때, 확인하려는 것을 지시문에 | 고침 · 새로 | 중간 |
| frontend | 화면 구성 | `AgentListPage` + `AgentDetailPage` | 한 화면 `AgentPage`(구분 → 유형 칩 → 면접 종류 탭 → 하위 탭), `/agent/:id` 는 넘겨줌 | 고침 | 큼 |
| frontend | 질문 준비 탭 | `AgentPrepTab` + 4단계 팝업 | 왼쪽 순위 묶음(▲▼ · 묶기 · 떼기) + 오른쪽 `QuestionTypeForm`, 생성 설정은 탭 따로 | 고침 | 큼 |
| frontend | 저장 방식 | 동작마다 바로 | 면접 종류 줄은 바로, 탭 안은 아래 저장 줄로 한 번에(목업 `75e99af`) | 새로 | 중간 |

### ④ 4 신입 지원자 · 5 신입 일정 (P017)

| 층 | 무엇 | 개발 지금 | 12/14 | 판정 | 크기 |
|---|---|---|---|---|---|
| DB | `new_grad_recruitment.applicant_type` | 없음 | 필수, 만든 뒤 안 바꿈 | 새로 | 작음 |
| DB | `new_grad_applicant.applicant_type` | 있음 | 없앰(시즌에서 읽음) | 지움 | 작음 |
| backend · 명세 | 시즌 만들기 `applicantType`, 400 `SEASON_TYPE_INVALID` · 목록은 유형 하나 | 없음 · `applicantTypes[]` | 있음 · `applicantType` | 새로 · 고침 | 작음 |
| backend | 유형 판정, `APPLICANT_TYPE_INVALID` · `_MISMATCH` · `APPLICANT_BASIC_FIRST` | 있음 | 없앰 | 지움 | 중간 |
| backend | 지원자 · 일정 다시 올리기 범위 | 파일에 든 유형만 | 그 시즌 · 그 정보(일정은 그 면접 종류) 전체, 면접일 지난 것은 그대로 | 고침 | 중간 |
| backend | 시즌 지우기 | 시즌만 | 지원자 · 일정 · 질문도 함께 지움 표시 | 고침 | 중간 |
| backend | 마감일 | 마지막 면접일 + 3일 | 마지막 면접일 다음 날 | 12/15 함(정할 것 6. 마감일 = 마지막 면접일, + 30일 뒤 자동 삭제) | 작음 |
| backend | 면접 종류 이름 | 코드에 적음(`NewGradKinds`) | 에이전트 `interview_kind_name` | 고침 | 작음 |
| 명세 | 시즌 없는 `/new-grad/…` 옛 경로, 종류 없는 `PUT /schedule/groups/{code}` | 있음 | 없음 | 지움 | 작음 |
| 명세 | 지원자 목록의 상태 칸(사전 리포트 · 일정 · 질문) | 없음 | 있음 | 새로 | 중간 |
| frontend | 시즌 만들기 팝업 유형 고르기, `useNewGradTypes.js` · 유형 안내, 목록 상태 칸 | 없음 · 있음 · 없음 | 있음 · 없앰 · 있음 | 새로 · 지움 · 새로 | 중간 |

### ⑤ 6 신입 리포트 · 질문 (P018 · P019 · P020)

| 층 | 무엇 | 개발 지금 | 12/14 | 판정 | 크기 |
|---|---|---|---|---|---|
| DB | 사전 리포트 `agent_id`(NULL = 공통 줄) · `prompt_version`, 지금 쓰는 줄 유니크에 `agent_id` | 지원자당 한 줄 | 공통 줄 + 면접 종류 줄 | 새로 · 고침 | 큼 |
| DB | 사전 리포트 `needs_regeneration_cause` | 있음 | 없앰 | 지움 | 작음 |
| DB | 본문 모양 | `{headline, points, checks, history, excluded}` | 공통 `{headline, history}`, 종류 `{items[질문 유형마다 summary · sources]}` | 고침 | 중간 |
| DB | `new_grad_check_point` | 없음(리포트 본문 `checks`) | 새 표, 질문 유형마다 하나 | 새로 | 중간 |
| DB | 질문 묶음 `creator_kind` · `interviewer_employee_number` | 있음(면접위원 묶음) | 없앰 → 페르소나 묶음(`persona_id` + `default_question_set_id`) | 지움 · 새로 | 큼 |
| DB | 질문 묶음 `pre_interview_report_id` | 하나 | `common_report_id` + `kind_report_id` | 고침 | 중간 |
| DB | 질문 묶음 `prompt_version` · `needs_regeneration_cause` | 없음 · 있음 | 있음 · 없음 | 새로 · 지움 | 작음 |
| DB | 질문 `check_point_id` · `default_question_id` · `generated_question_set_id`, `question_type_priority` | 없음 · 있음 | 있음 · 없음 | 새로 · 지움 | 중간 |
| DB | 시즌 `regeneration_agent_id`(면접 종류 하나만 예약) | 없음 | 있음 | 새로 | 작음 |
| backend | 만드는 순서 | 리포트 → 질문(JD/RESUME 나눠 한 번에) | 공통 → 종류 줄 → 확인할 점 → 순위 묶음 순 질문 → 꼬리 질문 → 페르소나 묶음(말투만) | 고침 | 큼 |
| backend | 잠금 | 면접일 된 종류가 있으면 전체 `BRIEF_LOCKED` | 줄마다(공통 = 가장 이른 면접일, 종류 = 그 면접일) | 고침 | 중간 |
| backend | 저녁 자동 생성 | 리포트 · 기본 묶음 | + 빠진 페르소나 묶음, 순서 공통 → 종류 → 기본 → 페르소나 | 고침 | 중간 |
| backend · 명세 | 예약 `regenerate-check` | `{startAt}`, 시작한 뒤에도 남음 | `{startAt?, interviewType?}`, 시작할 때 비움 | 고침 | 작음 |
| backend · 명세 | 오류 | `QUESTION_LOCKED` · `QUESTION_RUNNING` 등 | `REGEN_LOCKED`(임시) · `GENERATION_RUNNING` | 고침 | 작음 |
| backend · 명세 | 면접위원 다시 만들기 `…/questions/regenerate` · `…/reset` | 있음 | 없앰. 면접위원은 페르소나 칩만 고름 | 지움 | 중간 |
| backend | 물었음 표시 | 보이는 질문에, 면접일 전에도 | 기본 질문(`default_question_id`)에, 면접일 당일부터(`ASKED_NOT_TODAY` 임시) | 고침 | 중간 |
| agent | 그래프 | `briefing.py` 하나, 페르소나는 만들 때 각도 · 표현 | 공통 요약 · 질문 유형별 사실 요약 · 확인할 점 · 확인할 점 → 질문 · 페르소나 말투 바꾸기 | 새로 | 큼 |
| frontend | `BriefCard` · 지원자 팝업 | 리포트 한 장, 질문 목록 | 공통 + 종류별 요약, 확인할 점 아래 질문(목업 `ApplicantDetailDialog`) | 고침 | 중간 |
| frontend | `GroupPrepPage` · `GroupRoomPage` | 고른 질문 다시 만들기, `RegenerateDialog` · `RegenBand` · 질문마다 배지 | 페르소나 칩, 다시 만들기 UI 없앰, 면접일 전 물었음 막음 | 고침 · 지움 | 중간 |
| frontend | `RegenerateAllDialog` | 면접 종류 안 고름 | 면접 종류 탭, 하나만 예약 | 고침 | 작음 |

### ⑥ 7 경력 지원자 (P021)

| 층 | 무엇 | 개발 지금 | 12/14 | 판정 |
|---|---|---|---|---|
| DB | `experienced_applicant.import_id` | 필수, 외래 키 · 인덱스 | 없앰(불러오기 결과의 `NEW` 줄로 찾음) | 지움 |
| backend | 불러오기가 지원자 줄에 `import_id` 를 넣음 | 넣음 | 안 넣음 | 고침 |

나머지 칸 · 규칙 · 화면(일정은 보기만)은 같다.

### ⑦ 8 경력 리포트 · 질문 (P022 · P023)

⑤와 같은 모양이고, 경력만 다른 것만 적는다.

| 층 | 무엇 | 개발 지금 | 12/14 | 판정 | 크기 |
|---|---|---|---|---|---|
| DB | 사전 리포트 `agent_id` · `prompt_version` · `IS JSON`, 지금 쓰는 줄 유니크 | 지원자당 한 줄 | 공통 줄 + 종류 줄 | 새로 · 고침 | 큼 |
| DB | `experienced_check_point` | 없음 | 새 표 | 새로 | 중간 |
| DB | 질문 묶음 `persona_id` | 묶음에 | 질문 줄로 옮김 | 지움 | 중간 |
| DB | 질문 묶음 `pre_interview_report_id` → `common_report_id` + `kind_report_id`, `prompt_version` | | | 고침 · 새로 | 중간 |
| DB | 질문 묶음 CHECK: 면접위원 묶음은 늘 `SELECTED` | 없음 | 있음 | 새로 | 작음 |
| DB | 질문 `persona_id` · `check_point_id` · `generated_question_set_id`, `question_type_priority` | 없음 · 있음 | 있음 · 없음 | 새로 · 지움 | 중간 |
| backend | 만드는 순서 · 잠금 · 목록 줄 다시 만들기 | 지원자당 리포트 한 번 | ⑤와 같음 | 고침 | 큼 |
| backend | 면접위원 다시 만들기 | `questionIds` 없으면 ALL, 페르소나는 묶음에 | 늘 SELECTED, 페르소나는 질문 줄에 | 고침 | 중간 |
| backend · 명세 | 오류 `QUESTION_RUNNING` · `QUESTION_LOCKED` | 있음 | `GENERATION_RUNNING` · `REGEN_LOCKED`(임시) | 고침 | 작음 |
| frontend | 확인할 점 아래 질문(`PreparedQuestionList`), 리포트 카드, `PrepPage` 의 "기본 페르소나의 말투" 안내 | 없음 · 한 장 · 있음 | 있음 · 공통 + 종류 · 없앰 | 새로 · 고침 · 지움 | 중간 |

### ⑧ 9 경력 면접 방 · 리포트 (P024)

| 층 | 무엇 | 개발 지금 | 12/14 | 판정 |
|---|---|---|---|---|
| DB | 꼬리 질문 추천 `ai_model_name` · `prompt_version`, AI 리포트 `prompt_version` | 없음 | 있음 | 새로 |
| DB | 물었음 표시의 따로 ID(`asked_mark_id`, EAM) | 기본 키 | 없앰. (질문, 사번) · (추천, 사번)이 키 | 지움 |
| DB | 받아 적은 말 `raw_text` | NULL 허용 | 필수 | 고침 |
| backend · 명세 | 방 시작 전 물었음 표시 409 `ROOM_NOT_STARTED` | 막지 않음 | 막음 | 새로 |
| backend | "처음 질문으로" 때 그 면접위원의 물었음 표시 지우기 | 안 지움 | 지움 | 고침 |
| agent | 추천 · 리포트 응답에 모델 · 지시문 판 | 모델만 / 없음 | 둘 다 | 새로 |
| 명세 · frontend | 면접 후 화면 "대화 기록" 탭(`transcript`) | 없음 | 있음(목업. 메일 칸 삭제 · 포털 바로가기는 이미 함) | 새로 |

## 3. 정할 것

조사에서 나온, 설계에 답이 없거나 설계 · 목업 · 개발이 서로 다른 것이다. 해당 단위를 시작하기 전에 정한다.

| # | 단위 | 무엇 | 선택지 |
|---|---|---|---|
| 1 | P012 | 관리자 바꾸기 잠금 | `permission` 표가 없어진다. 처음 관리자 줄을 잠근다 / Oracle `DBMS_LOCK` / 잠금 없이 마지막 관리자 검사만 |
| 2 | P012 | 순서 바꾸기와 그룹 수정 칸 | 설계 system.md 2.3("순서를 바꾸면 그룹 줄 수정 칸을 바꾼다")과 4.3("그룹 수정 칸은 등록과 같다")이 다르다 |
| 3 | P014 | 질문 유형 가져오기 API | **정함(2026-12-15)**: 지웠다. 화면이 "새로 추가"로 붙였다가 저장할 때 만든다 |
| 4 | P014 | 응답의 `order` · `everUsed` | 셈으로 내려 준다 / 뺀다(목업 화면은 아직 쓴다) |
| 5 | P014 | 생성 설정 저장 둘(`question-ban` · `question-setting`) | 하나로 합친다 / 둘이면 두 번째가 409 에 걸리지 않게 화면이 새 `updatedAt` 을 받아 보낸다 |
| 6 | P017 | 마감일 | **정함(2026-12-15)**: 마감일 칸을 면접 시작일 · 종료일로 바꿈. 종료일 다음 날 자동 마감, 종료일 + 30일 뒤 자동 삭제(시즌 줄만). 직접 마감하면 상태만 바뀜 |
| 7 | P014 | 경력 리포트 항목 처음 값 | 설계 agent.md 5절은 12/03 값, 목업과 개발은 12/09 값(4개씩). 설계 문서가 낡은 것으로 보인다 → 설계 세션에 알림 |
| 8 | P018 · P022 | 오류 코드 `REGEN_LOCKED` · `ASKED_NOT_TODAY` | 설계에 "(임시)" |
| 9 | P022 | 기본 묶음 질문의 `persona_id` | NULL / 기본 페르소나 ID |
| 10 | P014 | 같은 순위 묶음 안의 차례 | AI가 정한다 / 코드가 정한다 |
| 11 | P012 전 | 12/14 판 제약(CHECK · 외래 키 · 함수 유니크)의 출처 | 설계 세션에 12/14 판 SQL을 받는다 / 단위마다 문서를 보고 손으로 더한다(1장) |
| 12 | 에이전트(12/15 화면 점검 A) | 질문 예시(`question_type.question_examples`)를 읽는 법 | 아래 "12/15 에이전트 관리에서 보류한 두 가지" A |
| 13 | 에이전트(12/15 화면 점검 B) | 리포트 작성 설정을 AI 리포트에 쓰나 | 아래 "12/15 에이전트 관리에서 보류한 두 가지" B |

### 12/15 에이전트 관리에서 보류한 두 가지

2026-12-15 에이전트 관리 화면 점검에서 나왔다. 사용자: "A와 B는 조금 더 생각해 봐야겠다. 기록을 해줘." 아직 아무것도 고치지 않았다.

**A. 질문 예시를 읽는 법이 화면과 AI 가 다르다(버그로 보임)** (아래는 2026-12-15 의 기록이다. 2026-12-24 에 새 Agent 로 바뀌면서 아래의 두 파일 `briefing.py` · `briefing_kind.py` 는 없어졌고, 예시로 모자란 질문을 채우는 일도 없다. 지금은 예시를 질문 유형과 함께 AI 에 자료로 넘기기만 하고, 읽는 법은 여전히 프롬프트에 없다)

- 화면 도움말과 처음 데이터(backend `src/main/resources/seed/question-types.json`)는 "첫 줄은 질문, 다음 줄부터는 예상 꼬리 질문"이다.
- AI(agent `app/graphs/briefing.py` 의 `_example_lines`, 마무리 단계)는 만든 질문이 최대 질문 수보다 모자라면, 대체 질문 다음에 질문 예시를 **줄마다 질문 하나**로 보고 채운다(출처 "질문 유형의 질문 예시"). 그래서 꼬리 질문으로 적은 줄(예: "그 방식에 반대한 사람은 없었나요?")이 앞 질문 없이 본 질문으로 들어갈 수 있다.
- 처음 데이터에 안내 글만 적힌 예시("(직무별 필수 지식 목록에서 지원직군에 맞는 항목을 골라 질문을 만듭니다)")도 질문으로 들어갈 수 있어 보인다(확인하지 않음).
- 프롬프트(`app/prompts/briefing.py` · `briefing_kind.py`)는 "examples 의 결을 참고한다"고만 하고 읽는 법은 적지 않았다.
- 제안한 권장안: AI 는 첫 줄만 본 질문으로 채우고 나머지 줄은 그 질문의 예상 꼬리 질문으로 붙인다. 프롬프트에도 읽는 법을 적는다. 바뀌는 곳은 Agent 코드 · 테스트, DB 는 칸 설명만, API 명세는 그대로.
- 다른 길: 화면 안내를 "한 줄에 질문 하나"로 바꾸고 처음 데이터의 예시를 고친다.

**B. 리포트 작성 설정이 AI 리포트에 쓰이지 않는다** (2026-12-25 에 (가)로 풀었다: 백엔드가 설정을 보내고 Agent 가 리포트 항목마다 쓴다. API 명세 4.3. 아래는 그때의 기록이다)

- 리포트 작성 탭(`report_setting` · `report_item`)은 리포트 항목마다 "잘 드러난 부분 · 미흡했던 부분 · 근거 인용 · 확인되지 않은 부분"을 지침대로 쓰는 리포트를 보여 준다(오른쪽 "리포트 예시").
- 실제 경력 AI 리포트는 모양이 정해져 있다(agent `app/prompts/report.py`): 총평 · 강점 · 우려 · 중요한 문답, 상세는 역량별 분석(AI 가 역량 3~6개를 스스로 고름) · 이력 검증 · 다음 차수 확인점.
- 백엔드(`ExpReportWork.request`)는 리포트 항목 · 정리할 내용(`include_*`) · 작성 지침을 Agent 에 보내지 않는다. Agent 의 리포트 요청(`ReportRequest`)에도 받을 칸이 없다.
- 저장된 값을 쓰는 곳은 경력 면접위원의 평가 글(리포트 항목마다 적는 칸) 하나였다. **2026-12-16 에 평가 글을 없애 지금은 쓰는 곳이 없다**(설정 화면에서 저장하고 읽기만 한다). 그래서 아래 (나) · (다)의 "평가 글의 항목"이라는 뜻도 없어졌다. 다시 정해야 한다.
- 2026-12-16 에 리포트에 더한 "핵심 검증사항 확인 결과"는 사전 리포트의 확인할 점에서 나오고 이 설정과는 상관이 없다.
- 선택지:
  - (가) 연결: 백엔드가 항목 · 정리할 내용 · 지침을 보내고, AI 는 역량별 분석을 리포트 항목마다 쓴다. 리포트 화면도 맞춘다. 백엔드 · Agent · 프런트 · 내부 API 명세가 바뀌는 큰 일. DB 는 그대로.
  - (나) 안내만 맞춤: 리포트 작성 탭에 "지금은 면접위원 평가 글의 항목으로만 쓰이고 AI 리포트 연결은 뒤에 한다"고 적고, "리포트 예시"를 그에 맞게 고친다. 작은 일.
  - (다) 리포트 작성 탭을 "평가 항목" 탭으로 줄이고 정리할 내용 · 지침을 뺀다(DB 칸도 빠진다).

데이터를 옮기지 않기로 해서(1장) "옛 리포트 본문 · 옛 물었음 표시 · 한 시즌에 섞인 유형을 어떻게 옮기나"는 정할 필요가 없어졌다.

### 12/15 확인할 점 표를 리포트의 JSON 칸으로 옮김(사용자 결정)

- 표 `new_grad_check_point` · `experienced_check_point` 와 질문의 `check_point_id` 를 지웠다. 요약과 확인할 점은 면접 종류별 리포트 줄의 JSON 칸 둘 `summary_items` · `check_points` 에 둔다(신입 · 경력 같게).
- 질문의 확인할 점은 묶음의 `kind_report_id` 가 가리키는 리포트에서 질문 유형이 같은 것을 쓴다(대체 질문 · 꼬리 질문은 없다). 화면 응답(`kindSummary` · `questions[].checkPoint`)의 모양은 그대로다.
- 위 ⑤ · ⑦ 표의 `*_check_point` 줄은 그때의 계획이다.
- 같은 날 질문 표 점검: 질문의 `generated_question_set_id`(읽는 곳이 없고 `copied_from_question_id` 로 찾을 수 있다)와 `referenced_information`(AI 가 주지 않아 늘 비어 있다)을 지웠다(신입 · 경력). 화면의 `basis` 는 그대로 빈 목록이다. 물었음 표시의 등록아이디 설명을 "표시한 면접위원의 사번"으로 고쳤다. 페르소나 질문의 물었음 표시는 이미 짝인 기본 질문에 붙는다(고칠 것 없음).
- 질문과 꼬리 질문은 표를 나누지 않는다(사용자 결정: 물었음 표시 · 페르소나 짝 · 옮겨 적기가 둘을 같이 다룬다). 대신 CHECK `*_question_check_10` 으로 꼬리 질문은 준비된 질문 칸 7개가 비어 있게 한다.

## 4. 확인하지 못한 것

- 사내 DB가 어떤 판의 `schema.sql` 로 만들어졌는지, `design-constraints.sql` 을 돌렸는지 모른다(1장의 다시 만들기를 고른 까닭).
- 목업과 개발의 큰 화면 파일(신입 지원자 탭 · 면접 방 · 일정 탭 · 리포트 탭 · 면접 후 화면)은 줄 수만 셌다. 단위를 시작할 때 한 줄씩 다시 본다.
- 목업 가짜 서버의 응답 세부(`mocks/newgrad.js` · `server.js`)와 `NewGradRegenPlanRunner` · `BriefingNightBatch` 의 대상 · 순서 세부.
- 목업에도 아직 반영되지 않은 설계가 있다(리포트 공통 + 종류 요약, 신입 면접위원 페르소나 칩, 코드 견본의 `PERMISSION`). 이것은 설계 문서를 따르고, 화면은 개발에서 처음 만든다.
