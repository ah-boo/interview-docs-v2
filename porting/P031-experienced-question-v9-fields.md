# 이식 설명서 P031 — 경력 질문에 첫 질문 지수 · 예상 답변 유형 · 평가 가이드(E2)

> 이 문서는 외부(GitHub)에서 고친 것을 사내 레포로 옮기는 설명서다. 사내에서 OpenCode 에게 이 문서를 주고 "이 설명서대로 옮겨 줘"라고 시키면 된다.
> **사내 레포에는 외부 레포를 연결하지 않는다**(원격을 더하지 않고, 외부 레포를 받아 합치지 않는다). 변경분을 패치 파일로 내려받아 사내 레포 밖에 두고, 그 파일만 얹는다.
> 규칙: [README.md](README.md). 사람이 읽을 곳: 1장, 6장, 8장. OpenCode 가 따를 곳: 2 ~ 7장.

## 1. 무엇이 바뀌나

경력 질문에 신입(P024)과 같은 v9 칸 셋을 더한다: 첫 질문 지수(`first_question_score` NUMBER(3), 0 ~ 100), 예상 답변 유형(`expected_answer_types`), 평가 가이드(`evaluation_guide`. 둘 다 VARCHAR2(400 CHAR), 줄바꿈으로 이음).
- 근거: 2026-12-15 사용자 "경력도 신입과 동일한 구조" → E1(P030) 다음 "E2 진행".
- 확인할 점에서 만든 준비된 질문에만 채운다(대체 · 꼬리 질문은 NULL). 고른 질문만 다시 만들면 옮겨 온 질문은 앞의 값을 그대로 가진다. 지금 있는 줄은 NULL(다시 만들면 채워진다).
- **agent 는 바뀌지 않는다**: P017 · P024 의 질문 만들기(`checkPoints` 를 실은 요청)가 이미 세 칸을 돌려준다(track 과 상관없음).
- **API**(11.2 · 12.2): 경력 지원자 상세와 면접위원 경로의 질문에 `firstScore` · `answerTypes` · `guide`(신입 10.2 와 같은 모양). `defaultQuestionId` 는 경력에 아직 없다(E3).
- 신입 쪽은 동작이 같다: 줄 잇기 도우미를 `common/TextLines` 로 옮기고 `NewGradQuestions.joinLines` 는 그것을 부른다.
- **화면은 바뀌지 않는다**: 질문 카드를 펼쳐 이 칸들과 선정 근거를 보이는 것은 신입 질문 탭의 질문 상세뿐이다(`ApplicantQuestionDialog` 의 `questionsOnly`). 경력 화면에 보일지는 8장.
- 바뀌는 레포: **backend** + **frontend**(목 서버만) + 문서 + **DB 변경 있음** + **API 명세 변경 있음**.

## 2. 가져올 패치

순서대로 얹는다. 각 레포에서 **API 명세 커밋이 먼저**, 코드 커밋이 다음이다.

| 순서 | 얹을 사내 레포 | 저장할 파일 이름 | 내려받을 주소 |
|---|---|---|---|
| 1 | backend | `P031-backend-1.patch` | `https://github.com/ah-boo/interview-backend-v2/commit/d26528fb835d4b4442641dd5c4fddfce2a79a20a.patch` |
| 2 | backend | `P031-backend-2.patch` | `https://github.com/ah-boo/interview-backend-v2/commit/906f58729f83bb0c4637233f8f601a65bf765ce0.patch` |
| 3 | agent | `P031-agent-1.patch` | `https://github.com/ah-boo/interview-agent-v2/commit/d106208317205e0df320a6e9fadf0520bb0015f0.patch` |
| 4 | frontend | `P031-frontend-1.patch` | `https://github.com/ah-boo/interview-frontend-v2/commit/c32ea19d9b5f05e762f676819731dcf336fc8626.patch` |
| 5 | frontend | `P031-frontend-2.patch` | `https://github.com/ah-boo/interview-frontend-v2/commit/5504b3307e72c66948551875516a5caf80bfad66.patch` |

- 외부 커밋(외부 main): backend `d26528f` · `906f587`, agent `d106208`, frontend `c32ea19` · `5504b33`.
- `-1` 은 `[API 변경] contract:` 커밋(API 명세 파일 하나), `-2` 는 코드 커밋이다. agent 는 API 명세만 바뀐다. 문서 레포의 `03-api-contract.md` 도 같은 내용으로 바뀐다.
- 앞서 옮겨야 하는 설명서: **P030**(같은 `ExpGeneration` · `ExpQuestions` · `ExpGenerationTest`, 같은 목 서버 줄).

## 3. 옮기는 순서

1. 패치를 `C:\porting\` 에 내려받는다(2장의 주소. `curl -L -o C:\porting\<파일 이름> <주소>`). 첫 줄이 `From <해시>` 인지 본다.
2. 각 레포에서 `git switch dev` → `git pull` → `git switch -c feat/experienced-question-v9` → 그 레포의 패치를 순서대로 `git am -3 C:\porting\<파일>`.
3. **DB 변경(개발 DB → 운영 DB 순서, backend 를 올리기 전에)**:
   - 파일: backend 레포 `db/oracle/changes/20261215_experienced_question_v9_fields.sql`
   - 개발 DB 는 파일 안의 `prefix := ''` 를 `'DEV_'` 로 바꿔 돌린다. 운영 DB 는 빈 값 그대로.
   - 돌린 뒤 "칸 더함: …FIRST_QUESTION_SCORE" · "…EXPECTED_ANSWER_TYPES" · "…EVALUATION_GUIDE", "제약 더함: …EXP_QUESTION_CHECK_7" 이 보이는지 본다. 다시 돌리면 모두 "건너뜀"이다.
   - [DB-CHANGES.md](DB-CHANGES.md) 의 P031 줄 "사내 적용" 칸을 채운다.
4. backend 를 올린다. **SQL 을 먼저 돌려야 한다**(ddl-auto=validate).

**안 맞을 때**: 충돌 표시가 생기면 4장의 기준으로 고친 뒤 `git add <파일>` → `git am --continue`. 아예 안 맞으면 `git am --abort` 하고 4장을 보고 손으로 옮긴다(커밋 제목 끝에 `(외부 <해시> 를 손으로 옮김)`).

## 4. 파일별 내용과 충돌 났을 때의 기준

| 파일 | 충돌 나면 |
|---|---|
| `docs/contract/api-contract.md` | 외부 것을 쓴다(네 레포가 같아야 한다) |
| `common/TextLines.java`(새 파일) | 외부 것을 쓴다 |
| `newgrad/NewGradQuestions.java` | `putLines` · `joinLines` 가 `TextLines` 를 부르게만 바꾼다 |
| `experienced/ExpQuestion.java` | `referenced_information` 다음에 칸 셋(`@Convert` 가 붙은 `is_fallback` 앞. 끼우다 `@Convert` 가 밀려나지 않게) |
| `experienced/ExpGeneration.java` | 결과를 적을 때 대체 질문이 아니면 세 칸(지수는 0 ~ 100 으로 자름, 글은 `TextLines.join(…, 400)`), `copyOf` 에서 세 칸 옮겨 적기 |
| `experienced/ExpQuestions.java` | 질문 줄에 `firstScore`(없으면 null) · `answerTypes` · `guide`(없으면 []) |
| `docs/db-v2/20261204/experienced-db.sql` · `.md`, `db/oracle/schema.sql` · `design-constraints.sql`, 변경 SQL | 충돌 나면 외부 것을 쓴 뒤 `./gradlew generateOracleSchema generateDesignConstraints` |
| 테스트 `ExpGenerationTest` | 외부 것을 쓴다 |
| frontend `src/mocks/server.js` | `kindExtra` 를 신입 · 경력 상세와 면접위원 경력 질문에 함께 쓴다 |

## 5. 확인

- backend: `./gradlew cleanTest build`.
- frontend: `npm run check`, `npm run check:docs`.
- DB: 경력 지원자 하나에서 질문을 다시 만든 뒤 확인할 점과 이어진 질문(`check_point_id` 있음)의 세 칸이 채워졌는지. 대체 · 꼬리 질문은 NULL 인지.
- API: `GET /experienced/applicants/{id}` 의 `interviews[].questions[]` 에 `firstScore` · `answerTypes` · `guide` 가 오는지.

## 6. 사람이 확인할 것

- 외부 PC 에 Oracle 이 없어 변경 SQL 을 실제 Oracle 에서 돌려 보지 못했다. 개발 DB 에서 먼저 돌린다.
- 외부에서는 로컬(H2)에서 backend + agent 서버(LLM 은 fake)로 확인했다: 견본 경력 지원자 하나의 질문을 다시 만들자 면접 종류 둘의 질문 6개 모두 지수(81 · 70 · 59) · 예상 답변 유형 3개 · 평가 가이드 2줄이 왔다. 실제 사내 LLM 의 값은 사내에서 본다.

## 7. OpenCode 에게

- 이 설명서에 없는 파일은 고치지 않는다. 사내에서 더한 코드는 지우지 않는다.
- 끝나면 5장의 확인을 돌리고 결과를 적는다.

## 8. 남은 일

- **경력 화면에 보이기(정할 것)**: 지금 경력 화면(관리자 경력 > 지원자의 질문 팝업, 면접위원 경력 준비 화면)은 질문 카드를 펼치지 않아 선정 근거 · 지수 · 답변 유형 · 가이드가 보이지 않는다. 신입은 2026-12-15 "신입 · 관리자 질문 상세만"으로 정했다.
- E3: 경력 페르소나 묶음(신입 P025, `defaultQuestionId`).
- E4: 경력 면접위원 칩(신입 P026), 면접위원 묶음 · `creator_kind` · `interviewer_employee_number` 정리(신입 P027 · P028).
