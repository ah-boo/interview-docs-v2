# 이식 설명서 P030 — 경력도 면접 종류별 리포트(요약 + 확인할 점)로 질문 만들기(E1)

> 이 문서는 외부(GitHub)에서 고친 것을 사내 레포로 옮기는 설명서다. 사내에서 OpenCode 에게 이 문서를 주고 "이 설명서대로 옮겨 줘"라고 시키면 된다.
> **사내 레포에는 외부 레포를 연결하지 않는다**(원격을 더하지 않고, 외부 레포를 받아 합치지 않는다). 변경분을 패치 파일로 내려받아 사내 레포 밖에 두고, 그 파일만 얹는다.
> 규칙: [README.md](README.md). 사람이 읽을 곳: 1장, 6장, 8장. OpenCode 가 따를 곳: 2 ~ 7장.

## 1. 무엇이 바뀌나

경력 사전 리포트 · 질문 만들기를 신입(P017)과 같은 순서로 바꾼다: **공통 사전 리포트 → 면접 종류별 리포트(질문 유형마다 요약 한 칸 + 확인할 점 하나) → 질문(확인할 점 하나에서 하나)**.
- 근거: 2026-12-15 사용자 "경력도 신입과 동일한 구조를 이용할꺼야" → 제안한 네 단계(E1 ~ E4) 가운데 "E1부터 진행".
- 경력에만 있는 표(지원자 · 불러오기 · 첨부파일 · 일정 · 면접 방, 사전 리포트 × 첨부파일)는 그대로다.

| 표 | 바뀜 |
|---|---|
| `experienced_interview_kind_report`(새 표) | 지원자 × 면접 종류(에이전트)마다 한 번 만든 것. ID `EKR…`(시퀀스 `experienced_sequence`). 상태 · 시도 · 지금 쓰는 줄은 사전 리포트와 같다. 쓴 공통 리포트, `prompt_version`(`kind-report-v1`), 만든 까닭(`FIRST` · `ATTACHMENT_CHANGED` · `MANUAL`) |
| `experienced_check_point`(새 표) | 그 리포트의 칸: 질문 유형 하나의 요약(`summary` · `sources`)과 확인할 점(`title` · `content`). ID `ECP…`(시퀀스 `question_sequence`) |
| `experienced_pre_interview_report` | 칸 `prompt_version` 더함(`common-report-v1`) |
| `experienced_question_set` | 칸 `kind_report_id`(외래 키) · `prompt_version`(`questions-v1`) 더함 |
| `experienced_question` | 칸 `check_point_id`(외래 키) 더함. 확인할 점에서 만든 준비된 질문만 채운다(꼬리 · 대체 질문은 NULL) |

- **언제 만드나**: 기본 질문을 만들 때 그 면접 종류의 리포트가 없거나, 공통 사전 리포트를 새로 만드는 중이면(처음 · 다시 추출 · 사전 리포트만 다시 만들기) 함께 만든다. 질문만 다시 만들 때는 지금 것을 그대로 쓴다. 끝내 실패하면 질문은 확인할 점 없이 앞의 방식으로 만든다.
- **신입과 다른 점**: 채용 시즌 칸이 없고, "다시 만들 것"(`needs_regeneration`) 칸이 없다(경력은 첨부파일이 바뀌면 바로 다시 만든다). 만든 까닭은 `ATTACHMENT_CHANGED`.
- **API**(API 명세 4.1 · 11.2 · 11.3 · 12.2): 경력 지원자 상세의 `interviews[].kindSummary`, `questions[].checkPoint` 가 나온다(신입 10.2 와 같은 모양). 이 날짜 전에 만든 질문은 `checkPoint` null, `kindSummary.status` `NONE`. 사전 리포트만 다시 만들기는 면접 종류별 리포트를 만드는 동안에도 `BRIEF_RUNNING`. 첫 질문 지수 · 예상 답변 유형 · 평가 가이드는 경력에 아직 없다.
- **agent 는 바뀌지 않는다**: 신입이 쓰는 `KIND_SUMMARY` · `CHECK_POINTS` · 요청 `checkPoints` 를 `track: EXPERIENCED` 로 부른다.
- **화면**: 바뀌지 않는다. 질문 카드를 펼쳐 선정 근거(`checkPoint`)를 보이는 것은 신입 질문 탭의 질문 상세뿐이라(`questionsOnly`), 경력 화면에는 아직 보이지 않는다(2026-12-15 P031 때 바로잡음. 처음에는 "이미 보인다"고 잘못 적었다). 경력 지원자 상세에 면접 종류별 요약 칸(신입 ②/③)을 두는 것도 이번에 하지 않았다(8장).
- 바뀌는 레포: **backend** + **frontend**(목 서버만) + 문서 + **DB 변경 있음** + **API 명세 변경 있음**.

## 2. 가져올 패치

순서대로 얹는다. 각 레포에서 **API 명세 커밋이 먼저**, 코드 커밋이 다음이다.

| 순서 | 얹을 사내 레포 | 저장할 파일 이름 | 내려받을 주소 |
|---|---|---|---|
| 1 | backend | `P030-backend-1.patch` | `https://github.com/ah-boo/interview-backend-v2/commit/03f9a0f4749838af7efe1989504bccfb8423d6ad.patch` |
| 2 | backend | `P030-backend-2.patch` | `https://github.com/ah-boo/interview-backend-v2/commit/63b8d50e1aa77c03370b8ed43b49e806c681cc4e.patch` |
| 3 | agent | `P030-agent-1.patch` | `https://github.com/ah-boo/interview-agent-v2/commit/0228db145adf4a1fba79ef452e74bf778e9306bd.patch` |
| 4 | frontend | `P030-frontend-1.patch` | `https://github.com/ah-boo/interview-frontend-v2/commit/8f1beca51dad3e5c8ea319c25c2b522f32cf6593.patch` |
| 5 | frontend | `P030-frontend-2.patch` | `https://github.com/ah-boo/interview-frontend-v2/commit/081caa029a5fbc648e7d3b3e486bbdf1a1e2a2ef.patch` |

- 외부 커밋(외부 main): backend `03f9a0f` · `63b8d50`, agent `0228db1`, frontend `8f1beca` · `081caa0`.
- `-1` 은 `[API 변경] contract:` 커밋(API 명세 파일 하나), `-2` 는 코드 커밋이다. agent 는 API 명세만 바뀐다. 문서 레포의 `03-api-contract.md` 도 같은 내용으로 바뀐다(사내 문서 레포가 있으면 같이 옮긴다).
- 앞서 옮겨야 하는 설명서: **P029**(같은 `api-contract.md`, 같은 변경 SQL 순서).

## 3. 옮기는 순서

1. 패치를 `C:\porting\` 에 내려받는다(2장의 주소. `curl -L -o C:\porting\<파일 이름> <주소>`). 첫 줄이 `From <해시>` 인지 본다.
2. 각 레포에서 `git switch dev` → `git pull` → `git switch -c feat/experienced-kind-report` → 그 레포의 패치를 순서대로 `git am -3 C:\porting\<파일>`.
3. **DB 변경(개발 DB → 운영 DB 순서, backend 를 올리기 전에)**:
   - 파일: backend 레포 `db/oracle/changes/20261215_experienced_kind_report_check_point.sql`
   - 개발 DB 는 파일 안의 `prefix := ''` 를 `'DEV_'` 로 바꿔 돌린다. 운영 DB 는 빈 값 그대로.
   - 돌린 뒤 "표 만듦: …EXPERIENCED_INTERVIEW_KIND_REPORT" · "…EXPERIENCED_CHECK_POINT", "칸 더함: …PROMPT_VERSION"(둘) · "…KIND_REPORT_ID" · "…CHECK_POINT_ID", "제약 더함" · "인덱스 더함" 줄이 보이는지 본다. 다시 돌리면 모두 "건너뜀"이다.
   - [DB-CHANGES.md](DB-CHANGES.md) 의 P030 줄 "사내 적용" 칸을 채운다.
4. backend 를 올린다. **SQL 을 먼저 돌려야 한다**: 새 표 · 칸이 없으면 새 backend 가 뜨지 않는다(ddl-auto=validate).

**안 맞을 때**: 충돌 표시가 생기면 4장의 기준으로 고친 뒤 `git add <파일>` → `git am --continue`. 아예 안 맞으면 `git am --abort` 하고 4장을 보고 손으로 옮긴다(커밋 제목 끝에 `(외부 <해시> 를 손으로 옮김)`).

## 4. 파일별 내용과 충돌 났을 때의 기준

| 파일 | 충돌 나면 |
|---|---|
| `docs/contract/api-contract.md` | 외부 것을 쓴다(네 레포가 같아야 한다) |
| `experienced/ExpKindReport.java` · `ExpKindReportRepository.java` · `ExpCheckPoint.java` · `ExpCheckPointRepository.java`(새 파일) | 외부 것을 쓴다. 신입 `NewGradKindReport` · `NewGradCheckPoint` 와 같은 모양이고 시즌 칸 · `needs_regeneration` 이 없다 |
| `experienced/ExpPreInterviewReport.java` · `ExpQuestionSet.java` · `ExpQuestion.java` | `promptVersion` · `kindReportId` · `checkPointId` 칸만 더한다 |
| `experienced/ExpGeneration.java` · `ExpGenerationRunner.java` | 면접 종류별 리포트 만들기(`ensureKind` · `kickKind` · `executeKind` · `failKind` · `kindRequest` · `saveKindItems`), 질문 요청에 확인할 점, 결과에 `kindReportId` · `promptVersion` · `checkPointId`, `sweep` 이 멈춘 · 다시 시도할 리포트도 돈다. 사내에서 고친 곳이 있으면 그것을 남기고 이 흐름을 더한다 |
| `experienced/ExpQuestions.java` · `ExperiencedApplicantService.java` | 상세의 `kindSummary` · `checkPoint`, 상태 · `briefChanged` · `BRIEF_RUNNING` 에 면접 종류별 리포트를 함께 본다 |
| `docs/db-v2/20261204/experienced-db.sql` · `.md`, `db/oracle/schema.sql` · `design-constraints.sql`, `reset-app-tables.sql`, 변경 SQL, `docs/database.md` | 충돌 나면 외부 것을 쓴 뒤 `./gradlew generateOracleSchema generateDesignConstraints` |
| 테스트 `ExpGenerationTest`(새 테스트) · `TablePrefixContextTest`(표 58개) · `DataMultiplier` | 외부 것을 쓴다 |
| frontend `src/mocks/server.js` | 경력 상세에도 `withKindSummary` 를 쓰고(지수 · 예상 답변 · 가이드는 신입만), 면접위원 질문에 `checkPoint` |

## 5. 확인

- backend: `./gradlew cleanTest build`.
- frontend: `npm run check`, `npm run check:docs`.
- API: 경력 지원자 하나에서 "사전 리포트 다시 만들기" → 끝나면 "질문 다시 만들기". `GET /experienced/applicants/{id}` 의 `kindSummary` · `questions[].checkPoint` 가 채워지는지(화면에는 아직 보이지 않는다).
- DB: 새로 만든 질문 묶음의 `kind_report_id` · `prompt_version`, 질문의 `check_point_id` 가 채워졌는지. 면접 종류별 리포트가 (지원자, 면접 종류)마다 지금 쓰는 줄 하나인지.

## 6. 사람이 확인할 것

- 외부 PC 에 Oracle 이 없어 변경 SQL 을 실제 Oracle 에서 돌려 보지 못했다. 개발 DB 에서 먼저 돌린다.
- 외부에서는 로컬(H2)에서 backend + agent 서버(LLM 은 fake)로 확인했다: 경력 견본 지원자 하나에서 사전 리포트만 다시 만들기 → 면접 종류 둘의 리포트(`kind-report-v1`, 칸 18개 · 8개, 만든 까닭 `MANUAL`)가 생기고 질문은 그대로(`briefChanged` true) → 질문 다시 만들기 → 묶음마다 `kind_report_id` · `questions-v1`, 질문 5개가 확인할 점과 이어졌다. 실제 사내 LLM 의 글은 사내에서 본다.
- 질문 유형이 적은 면접 종류는 확인할 점 하나에서 질문 하나라 목표 수를 못 채우고 "모자람"(SHORT)으로 끝날 수 있다(신입과 같다).

## 7. OpenCode 에게

- 이 설명서에 없는 파일은 고치지 않는다. 사내에서 더한 코드는 지우지 않는다.
- 끝나면 5장의 확인을 돌리고 결과를 적는다.

## 8. 남은 일

- E2: 질문의 v9 칸(첫 질문 지수 · 예상 답변 유형 · 평가 가이드 · `default_question_id`)을 경력에도.
- E3: 경력 페르소나 묶음(신입 P025).
- E4: 경력 면접위원 칩(신입 P026), 면접위원 묶음 · `creator_kind` · `interviewer_employee_number` 정리(신입 P027 · P028).
- 경력 지원자 상세 화면에 면접 종류별 요약 칸(신입 ApplicantDetailDialog 의 ②/③)을 둘지는 목업을 보고 정한다.
