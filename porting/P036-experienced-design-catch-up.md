# 이식 설명서 P036 — 경력 표를 12/14 설계에 맞추기(받은 불러오기 칸 지움, 모델 · 지시문 판 칸 더함)

> 이 문서는 외부(GitHub)에서 고친 것을 사내 레포로 옮기는 설명서다. 사내에서 OpenCode 에게 이 문서를 주고 "이 설명서대로 옮겨 줘"라고 시키면 된다.
> **사내 레포에는 외부 레포를 연결하지 않는다**(원격을 더하지 않고, 외부 레포를 받아 합치지 않는다). 변경분을 패치 파일로 내려받아 사내 레포 밖에 두고, 그 파일만 얹는다.
> 규칙: [README.md](README.md). 사람이 읽을 곳: 1장, 6장, 8장. OpenCode 가 따를 곳: 2 ~ 7장.

## 1. 무엇이 바뀌나

12/14 설계와 지금 백엔드를 칸 단위로 견주어 남은 차이 가운데 경력의 작은 것 셋을 맞춘다(2026-12-15 사용자 "1번": 작은 것부터 맞추기).

| 표 | 전 | 후 | 근거(12/14 설계) |
|---|---|---|---|
| `experienced_applicant` | `import_id`(받은 불러오기, NOT NULL) · 그 외래 키 · 인덱스 | 지움 | 7번 2절 2번: 어느 불러오기에서 받았는지는 불러오기 결과의 `NEW` 줄에 있다 |
| `experienced_follow_up_recommendation` | - | `ai_model_name`, `prompt_version` 더함 | 9번 공통 규칙 B4: AI 가 만든 줄에 모델 · 지시문 판 |
| `experienced_interview_report` | `ai_model_name` 만 | `prompt_version` 더함 | 같음 |

- 꼬리 질문 추천의 모델 이름은 **Agent 가 저장 요청에 `model` 을 보내야** 알 수 있어 API 명세가 바뀐다(선택 칸 하나. `POST /internal/v1/rooms/{roomId}/follow-ups`). Agent 는 `llm.fast` 의 모델 이름을 보낸다.
- 지시문 판은 다른 AI 작업처럼 서버 글자다: 추천 `follow-up-v1`, AI 리포트 `interview-report-v1`. 앞의 줄은 비어 있다.
- 화면 · 화면 API 는 바뀌지 않는다.
- 바뀌는 레포: **backend** + **agent** + 문서 + **DB 변경 있음** + **API 명세 변경 있음**(Agent → 백엔드 저장 요청에 선택 칸 `model`). frontend 는 API 명세 파일만 바뀐다.

## 2. 가져올 패치

순서대로 얹는다. 각 레포에서 **API 명세 커밋이 먼저**, 코드 커밋이 다음이다.

| 순서 | 얹을 사내 레포 | 저장할 파일 이름 | 내려받을 주소 |
|---|---|---|---|
| 1 | backend | `P036-backend-1.patch` | https://github.com/ah-boo/interview-backend-v2/commit/187ce6806bfe78ff451a6de312eb11cb2cf96f82.patch |
| 2 | backend | `P036-backend-2.patch` | https://github.com/ah-boo/interview-backend-v2/commit/a767f37a4223350cb04128fd7444329f62d8fb73.patch |
| 3 | agent | `P036-agent-1.patch` | https://github.com/ah-boo/interview-agent-v2/commit/266a2948dd9ea3dbdee699aeab8b3424c0d9d1ca.patch |
| 4 | agent | `P036-agent-2.patch` | https://github.com/ah-boo/interview-agent-v2/commit/480b788956097e32106d6e560afc01e6fe645e06.patch |
| 5 | frontend | `P036-frontend-1.patch` | https://github.com/ah-boo/interview-frontend-v2/commit/13fa7f6975582dfcaf726070096c8fc29eec8cf4.patch |

- 외부 커밋(외부 main): backend `187ce68` · `a767f37`, agent `266a294` · `480b788`, frontend `13fa7f6`, docs `4cd439e` · `b08b7cf`
- `-1` 은 `[API 변경] contract:` 커밋(API 명세 파일 하나), `-2` 는 코드 커밋이다. frontend 는 API 명세만 바뀐다. 문서 레포의 `03-api-contract.md` 도 같은 내용으로 바뀐다.
- 앞서 옮겨야 하는 설명서: **P035**.

## 3. 옮기는 순서

1. 패치 다섯 개를 `C:\porting\` 에 내려받는다(2장의 주소. `curl -L -o C:\porting\<파일 이름> <주소>`). 첫 줄이 `From <해시>` 인지 본다.
2. 레포마다 `git switch dev` → `git pull` → `git switch -c feat/experienced-design-catch-up` → 그 레포의 패치를 순서대로 `git am -3 C:\porting\<파일>`.
3. **DB 변경(개발 DB → 운영 DB 순서, backend 를 내려 둔 채로)**:
   - 파일: backend 레포 `db/oracle/changes/20261215_experienced_design_catch_up.sql`. 개발 DB 는 파일 안의 `prefix := ''` 를 `'DEV_'` 로 바꿔 돌린다. 운영 DB 는 빈 값 그대로.
   - 돌린 뒤 "제약 지움: …EXP_APPLICANT_IMPORT_ID_FOREIGN_KEY", "인덱스 지움: …EXP_APPLICANT_IMPORT_ID_INDEX", "칸 지움: …EXPERIENCED_APPLICANT.IMPORT_ID", "칸 더함" 셋이 보이는지 본다. [DB-CHANGES.md](DB-CHANGES.md) 의 P036 줄 "사내 적용" 칸에 적는다.
   - 다시 돌리면 모두 "(건너뜀)" 이다.
4. **backend → agent** 순서로 올린다. **새 backend 는 `import_id` 에 값을 넣지 않으므로, 칸이 남아 있으면(NOT NULL) 지원자를 불러올 때 실패한다**: 3을 먼저 한다. Agent 를 먼저 올려도 된다(백엔드는 모르는 칸을 무시한다).

**안 맞을 때**: 충돌 표시가 생기면 4장의 기준으로 고친 뒤 `git add <파일>` → `git am --continue`. 아예 안 맞으면 `git am --abort` 하고 4장을 보고 손으로 옮긴다(커밋 제목 끝에 `(외부 <해시> 를 손으로 옮김)`).

## 4. 파일별 내용과 충돌 났을 때의 기준

| 파일 | 충돌 나면 |
|---|---|
| `docs/contract/api-contract.md` | 외부 것을 쓴다(네 레포가 같아야 한다) |
| backend `experienced/ExpApplicant.java` · `ExpStore.java` · `ExpImporter.java` | `importId` 칸 · 인덱스 지움, `ExpStore.add` 의 첫 인자 지움 |
| backend `experienced/ExpFollowUpRecommendation.java` · `ExpRoomCallbacks.java` · `ExpInternalRoomController.java` | 칸 둘, `PROMPT_FOLLOW_UP`, `FollowUpsRequest.model`, `saveFollowUps(…, model)` |
| backend `experienced/ExpInterviewReport.java` · `ExpReportWork.java` | `promptVersion` 칸, `PROMPT_REPORT` 를 성공할 때 넣는다 |
| backend 설계 SQL · md, `schema.sql` · `design-constraints.sql`, `docs/database.md` · `docs/erd.md`, 변경 SQL | 충돌 나면 외부 것을 쓴 뒤 `./gradlew generateOracleSchema generateDesignConstraints` |
| backend 테스트 `ExperiencedImportTest` · `ExpRoomWritesTest` | 받은 불러오기는 불러오기 결과의 NEW 줄로 찾는다, 추천의 모델 · 판을 본다 |
| agent `app/schemas/backend.py` · `app/live/followups.py`, 테스트 `test_ws.py` · `test_api_backend.py` | `FollowUpsRequest.model`(선택), 보낼 때 `providers.llm_fast.model` |

## 5. 확인

- backend: `./gradlew cleanTest build`. agent: `python -m pytest`.
- DB: `experienced_applicant` 에 `import_id` 칸이 없고, 추천 표에 `ai_model_name` · `prompt_version`, AI 리포트 표에 `prompt_version` 이 있다.
- 지원자 정보 가져오기가 되는지, 면접 방에서 꼬리 질문 추천이 저장되는지(추천 줄의 `ai_model_name` 이 Agent 의 `llm.fast` 모델 이름인지) 본다.

## 6. 사람이 확인할 것

- `import_id` 를 지우면 값은 돌아오지 않는다. 다만 같은 내용이 불러오기 결과(`experienced_applicant_import_result`)의 `NEW` 줄에 있다.
- 외부에서는 로컬 H2 를 손으로 고쳤다(칸 지움 · 더함). 변경 SQL 은 외부 PC 에 Oracle 이 없어 실제로 돌려 보지 못했다. 개발 DB 에서 먼저 돌린다.
- 실제 Agent 와 이은 면접 방에서는 확인하지 못했다(테스트와 가짜 Agent 로 확인).

## 7. OpenCode 에게

- 이 설명서에 없는 파일은 고치지 않는다. 사내에서 더한 코드는 지우지 않는다.
- 변경 SQL 은 사람이 돌린다(OpenCode 는 돌리지 않는다).
- 끝나면 5장의 확인을 돌리고 결과를 적는다.

## 8. 남은 일(12/14 설계와 남은 차이)

- 경력 사전 리포트의 `agent_id`, 경력 질문의 `persona_id`, 신입 · 경력 질문의 `generated_question_set_id`.
- 신입 질문의 다시 만들기 예약 칸(`regeneration_agent_id` 등): v9 "질문 생성" 창과 함께.
- 뜻을 모르는 신입 파일 항목 6개(사내에 물음).
