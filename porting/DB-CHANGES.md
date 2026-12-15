# 사내 DB 변경 기록 (P012 ~)

이식 단계마다 사내 DB에 **더하거나 지운 것만** 순서대로 적는다(2026-12-14 사용자 결정 "수정 단계에서 삭제 되고, 추가 된 것 들만 디비에 적용할 수 있게"). 규칙은 [README.md](README.md) 3장.

- 사내 DB는 위에서부터 차례로 적용한다. 건너뛰지 않는다. "사내 적용" 칸은 사내에서 돌린 뒤 채운다(개발 DB · 운영 DB 따로).
- SQL 은 backend 레포 `db/oracle/changes/` 에 있다. 한 파일에 `prefix` 변수가 있어 운영(빈 값) · 개발(`DEV_`) DB 에 같이 쓴다. 다시 돌려도 된다.
- 순서: SQL → 그 단계의 backend 올리기(dev/prod 는 `ddl-auto=validate` 라 SQL 이 먼저다).
- 기준점: 2026-12-14 외부 main(backend `278e9cb`)의 `schema.sql` + `design-constraints.sql` 로 만든 DB. 그 전의 변경 SQL(`20261206` ~ `20261211`)은 P001 ~ P011 때 적용한 것으로 본다.
- DB가 꼬였을 때만 비상용 `db/oracle/reset-app-tables.sql`(앱 표 · 시퀀스 모두 지움 → `schema.sql` → `design-constraints.sql`)을 쓴다. 데이터가 모두 사라진다.

| 단계 | 날짜 | 변경 SQL | 더함 | 지움 | 바뀜 · 값 채우기 | 사내 적용(개발 / 운영) |
|---|---|---|---|---|---|---|
| P012 | 2026-12-14 | `20261214_season_applicant_type.sql` | `new_grad_recruitment.applicant_type` VARCHAR2(30 CHAR) NOT NULL | - | 이미 있는 시즌: 지원자 유형이 하나면 그 값, 아니면 `OPEN` | - / - |
| P013 | 2026-12-14 | 없음(frontend 만) | - | - | - | 필요 없음 |
| P014 | 2026-12-14 | 없음(API · 화면만) | - | - | - | 필요 없음 |
| P015 | 2026-12-14 | 없음(frontend 만) | - | - | - | 필요 없음 |
| P016 | 2026-12-14 | 없음(frontend 만) | - | - | - | 필요 없음 |
| P017 | 2026-12-14 | `20261214_new_grad_kind_report_check_point.sql` | 표 `new_grad_interview_kind_report` · `new_grad_check_point`, 칸 `new_grad_question_set.kind_report_id` · `new_grad_question.check_point_id` VARCHAR2(20 CHAR), CHECK 16 · 유니크 3 · 외래 키 7 · 인덱스 7 | - | 이미 있는 질문은 두 칸이 NULL(값 채우기 없음) | - / - |
| P018 | 2026-12-14 | `20261214_agent_question_type_rank.sql` | `question_type.sort_order` · `priority_rank` NUMBER(10) NOT NULL, `group_name` VARCHAR2(50 CHAR), `purpose` VARCHAR2(200 CHAR), `is_fill_only` VARCHAR2(1 CHAR) DEFAULT 'N' NOT NULL, CHECK `question_type_check_8` · `_9`, 인덱스 `question_type_agent_id_sort_order_index` · `agent_applicant_type_index` | `question_type.priority_order`, `agent.sort_order`(+ `agent_check_5`), `question_generation_setting` 의 `question_setting_updated_by/_at` · `banned_question_updated_by/_at`, 인덱스 둘 | `sort_order` · `priority_rank` = 옛 `priority_order`, `is_fill_only` = N. `question_type_check_6` 은 `sort_order >= 1` 로 다시 | - / - |
| P019 | 2026-12-14 | 없음(backend 만. 질문의 우선순위 값을 순위로 저장) | - | - | - | 필요 없음 |
| P020 | 2026-12-14 | `20261214_drop_new_grad_applicant_type.sql` | - | `new_grad_applicant.applicant_type`(지원자의 유형은 시즌의 유형), 코드 그룹 `NEW_GRAD_APPLICANT_TYPE_RULE` | 지우기 전에 시즌의 유형과 다른 지원자를 시즌별로 적는다(바꾸지 않음) | - / - |
| P021 | 2026-12-14 | 없음(신입 질문 탭 목록을 면접 종류별로. API 응답만 늘어남) | - | - | - | 필요 없음 |
| P022 | 2026-12-15 | 없음(frontend 만. 신입 질문 탭의 지원자 팝업을 "질문 상세"로) | - | - | - | 필요 없음 |
| P023 | 2026-12-15 | 없음(frontend 만. 질문 상세의 질문 카드를 펼치면 선정 근거) | - | - | - | 필요 없음 |
| P024 | 2026-12-15 | `20261215_new_grad_question_v9_fields.sql` | `new_grad_question.first_question_score` NUMBER(3), `expected_answer_types` · `evaluation_guide` VARCHAR2(400 CHAR), CHECK `new_grad_question_check_7` | - | 지금 있는 질문은 NULL(다시 만들면 채워짐) | - / - |
| P025 | 2026-12-15 | `20261215_new_grad_persona_sets.sql` | `new_grad_question_set.default_question_set_id` VARCHAR2(20 CHAR) + 외래 키 · 인덱스 · CHECK `new_grad_question_set_check_17`; `new_grad_question.default_question_id` VARCHAR2(20 CHAR) + 외래 키 · 인덱스 · CHECK `new_grad_question_check_8` | - | 바뀜: `new_grad_question_set_check_3`(`creator_kind` 에 `PERSONA`) · `check_4`, 유니크 인덱스 `new_grad_question_set_current_unique`(끝에 페르소나). 지금 있는 줄은 그대로 | - / - |
| P026 | 2026-12-15 | 없음(면접위원 화면의 페르소나 칩. 앞에 면접위원이 다시 만든 질문 묶음 · 물었음 표시는 지우지 않고 화면에서만 안 보인다) | - | - | - | 필요 없음 |
| P027 | 2026-12-15 | `20261215_drop_new_grad_interviewer_sets.sql` | - | `new_grad_question_set.interviewer_employee_number`, CHECK `new_grad_question_set_check_4`; 바꿈 CHECK `check_3`(`DEFAULT` · `PERSONA`), 유니크 인덱스 `new_grad_question_set_current_unique`(면접위원 사번 칸 뺌) | **`creator_kind = 'INTERVIEWER'` 묶음 · 그 질문 · 그 물었음 표시 줄을 지운다(되돌릴 수 없음)**. 필요하면 먼저 내보낸다 | - / - |
| P028 | 2026-12-15 | `20261215_drop_new_grad_creator_kind.sql` | - | `new_grad_question_set.creator_kind`, CHECK `new_grad_question_set_check_3` | 바꿈 CHECK `check_16`(`default_question_set_id IS NULL`) · `check_17`(`default_question_set_id IS NULL OR persona_id IS NOT NULL`), 유니크 인덱스 `new_grad_question_set_current_unique`(끝을 `default_question_set_id` 기준으로). 지우기 전에 만든 쪽과 `default_question_set_id` 가 맞는지 확인(어긋나면 멈춤). 줄 값은 바꾸지 않음 | - / - |
| P029 | 2026-12-15 | `20261215_new_grad_prompt_version_drop_cause.sql` | `new_grad_pre_interview_report.prompt_version` · `new_grad_question_set.prompt_version` VARCHAR2(30 CHAR) | `needs_regeneration_cause`(사전 리포트 · 면접 종류별 리포트 · 질문 묶음), CHECK `new_grad_pre_interview_report_check_8` · `check_11`, `new_grad_interview_kind_report_check_8` · `check_11`, `new_grad_question_set_check_13` | 바꿈 CHECK `new_grad_question_set_check_16`(`needs_regeneration = 'N' OR default_question_set_id IS NULL`). 지금 있는 줄의 `prompt_version` 은 NULL | - / - |
| P030 | 2026-12-15 | `20261215_experienced_kind_report_check_point.sql` | 새 표 `experienced_interview_kind_report`(EKR) · `experienced_check_point`(ECP), `experienced_pre_interview_report.prompt_version` · `experienced_question_set.prompt_version` VARCHAR2(30 CHAR), `experienced_question_set.kind_report_id` · `experienced_question.check_point_id` VARCHAR2(20 CHAR) | - | CHECK 13개 · 유니크 3개 · 외래 키 6개 · 인덱스 7개(이름은 `exp_` 로 시작). 지금 있는 줄의 새 칸은 NULL | - / - |
| P031 | 2026-12-15 | `20261215_experienced_question_v9_fields.sql` | `experienced_question.first_question_score` NUMBER(3) · `expected_answer_types` · `evaluation_guide` VARCHAR2(400 CHAR) | - | CHECK `exp_question_check_7`(0 ~ 100). 지금 있는 줄은 NULL | - / - |
| P032 | 2026-12-15 | `20261215_experienced_persona_sets.sql` | `experienced_question_set.default_question_set_id` · `experienced_question.default_question_id` VARCHAR2(20 CHAR) | - | 바꿈 CHECK `exp_question_set_check_3`(PERSONA 더함) · `check_4`, 더함 `exp_question_set_check_14` · `exp_question_check_8`, 외래 키 둘 · 인덱스 둘, 바꿈 유니크 인덱스 `exp_question_set_current_unique`(끝에 페르소나 묶음의 페르소나). 지금 있는 줄은 그대로 | - / - |
| P033 | 2026-12-15 | 없음(경력 면접위원 화면의 페르소나 칩. 앞에 면접위원이 다시 만든 경력 질문 묶음 · 물었음 표시는 지우지 않고 화면에서만 안 보인다) | - |
| P034 | 2026-12-15 | `20261215_drop_experienced_interviewer_sets.sql` | - | `experienced_question_set.interviewer_employee_number` | 지움(줄. 되돌릴 수 없음): INTERVIEWER 묶음 · 그 질문 · 물었음 표시, 이을 곳 없는 예상 꼬리 질문 추천 · 채택 · 표시. 면접 방 기록은 원래 질문으로 다시 잇는다. 지움 CHECK `exp_question_set_check_4`, 바꿈 `check_3`(DEFAULT · PERSONA) · 유니크 인덱스 `exp_question_set_current_unique`(사번 뺌) | - / - |
| P035 | 2026-12-15 | `20261215_drop_experienced_creator_kind.sql` | - | `experienced_question_set.creator_kind`, CHECK `exp_question_set_check_3` | 바꿈 `check_14`(default_question_set_id 가 있으면 persona_id 도) · 유니크 인덱스 `exp_question_set_current_unique`(끝을 default_question_set_id 로 가름). 줄은 지우지 않음(P034 다음에 돌림) | - / - |
| P036 | 2026-12-15 | `20261215_experienced_design_catch_up.sql` | `experienced_follow_up_recommendation.ai_model_name` · `prompt_version`, `experienced_interview_report.prompt_version` | `experienced_applicant.import_id`, 외래 키 `exp_applicant_import_id_foreign_key`, 인덱스 `exp_applicant_import_id_index` | - | - / - |
| P037 | 2026-12-15 | `20261215_question_generated_set.sql` | `new_grad_question.generated_question_set_id` · `experienced_question.generated_question_set_id`(NOT NULL), 외래 키 · 인덱스 · `check_9` 둘씩 | - | 값 채우기: 옮겨 적지 않은 줄은 자기 묶음, 옮겨 적은 줄은 바탕 줄의 값(copied_from 을 거슬러 올라감) | - / - |
| P038 | 2026-12-15 | 없음(문서만) | - | - | - | 필요 없음 |
| P039 | 2026-12-15 | 없음(문서 · 문서 스크립트만) | - | - | - | 필요 없음 |
