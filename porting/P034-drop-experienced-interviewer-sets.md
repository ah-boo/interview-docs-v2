# 이식 설명서 P034 — 경력 면접위원 질문 묶음 정리(줄 지움 · 칸 없앰. E4-2)

> 이 문서는 외부(GitHub)에서 고친 것을 사내 레포로 옮기는 설명서다. 사내에서 OpenCode 에게 이 문서를 주고 "이 설명서대로 옮겨 줘"라고 시키면 된다.
> **사내 레포에는 외부 레포를 연결하지 않는다**(원격을 더하지 않고, 외부 레포를 받아 합치지 않는다). 변경분을 패치 파일로 내려받아 사내 레포 밖에 두고, 그 파일만 얹는다.
> 규칙: [README.md](README.md). 사람이 읽을 곳: 1장, 6장, 8장. OpenCode 가 따를 곳: 2 ~ 7장.

## 1. 무엇이 바뀌나

P033 에서 면접위원의 경력 질문 다시 만들기를 없앤 뒤 DB 에 남은 **경력 면접위원 묶음**(면접위원이 다시 만든 질문)과 그 칸을 정리한다. 신입 P027 과 같다.
- 근거: 2026-12-15 사용자 답 "줄을 지우고 칸도 없앰(신입과 같음)".
- **되돌릴 수 없다**: 면접위원 묶음 · 그 질문 · 그 질문에 한 물었음 표시를 지운다. 필요하면 돌리기 전에 표를 내보내 둔다(3장).
- 경력만의 것 — **면접 방 기록**: 받아 적은 말(`experienced_interview_utterance.question_id`)과 꼬리 질문 추천(`experienced_follow_up_recommendation.question_id` · `prepared_question_id`)이 면접위원 묶음의 질문을 가리킬 수 있다(그 면접위원이 메인 면접위원이었던 면접).
  - 그 칸은 지우기 전에 **옮겨 적은 원래 질문**(고른 질문만 다시 만들면 그대로 둔 질문은 바탕 묶음의 질문을 `copied_from_question_id` 로 가리킨다)으로 다시 잇는다.
  - 이을 곳이 없으면(면접위원이 새로 만든 질문) `question_id` 는 비운다. 추천한 예상 꼬리 질문(`prepared_question_id`, 비울 수 없다)이면 **그 추천과 그 채택 · 물었음 표시를 지운다**.
- `PERSONA_IN_USE` 가 없어진다: 페르소나 지우기를 막던 것은 경력 면접위원 묶음뿐이었다. 이제 어느 페르소나든 지울 수 있다(지우면 칩에서 빠진다).

| | 전(P033) | 후 |
|---|---|---|
| `experienced_question_set` | `creator_kind` DEFAULT · INTERVIEWER · PERSONA, `interviewer_employee_number`, check_4(사번 규칙), 지금 쓰는 묶음 인덱스에 사번 | INTERVIEWER 줄 없음, 칸 · check_4 없음, check_3 = DEFAULT · PERSONA, 인덱스에서 사번 뺌 |
| 면접위원 묶음의 질문 · 물었음 표시 | 남아 있지만 보이지 않음 | 지움 |
| 면접 방 기록이 가리키던 그 질문 | - | 원래 질문으로 다시 이음, 없으면 비움(예상 꼬리 질문 추천이면 추천 · 채택 · 표시를 지움) |
| 페르소나 지우기 | 면접위원이 그 페르소나로 다시 만든 경력 질문이 있으면 409 `PERSONA_IN_USE` | 막지 않는다 |
| 화면 · API | - | 페르소나 지우기 확인 창의 글만 바뀐다. 그 밖은 P033 과 같다 |

- 바뀌는 레포: **backend** + **frontend**(가짜 서버 · 페르소나 지우기 확인 글) + 문서 + **DB 변경 있음** + **API 명세 변경 있음**(2.12 `PERSONA_IN_USE`, 11.3, 12.1 · 12.2 의 "DB 에 남는다" 바로잡음).

## 2. 가져올 패치

순서대로 얹는다. 각 레포에서 **API 명세 커밋이 먼저**, 코드 커밋이 다음이다.

| 순서 | 얹을 사내 레포 | 저장할 파일 이름 | 내려받을 주소 |
|---|---|---|---|
| 1 | backend | `P034-backend-1.patch` | https://github.com/ah-boo/interview-backend-v2/commit/f42a044eac7b0d1e322b063832781665c3935cf5.patch |
| 2 | backend | `P034-backend-2.patch` | https://github.com/ah-boo/interview-backend-v2/commit/01389d5ff8a9072a16645f7c8694622b43fca931.patch |
| 3 | agent | `P034-agent-1.patch` | https://github.com/ah-boo/interview-agent-v2/commit/c8c00a7404f1a89115a46ba526fab5d321031430.patch |
| 4 | frontend | `P034-frontend-1.patch` | https://github.com/ah-boo/interview-frontend-v2/commit/4b376e1137be93d419ac110d642046ab4830622d.patch |
| 5 | frontend | `P034-frontend-2.patch` | https://github.com/ah-boo/interview-frontend-v2/commit/1405b12f9c6443aaa991772c729d8073a207b8eb.patch |

- 외부 커밋(외부 main): backend `f42a044` · `01389d5`, agent `c8c00a7`, frontend `4b376e1` · `1405b12`, docs `81336b5` · `6cc1d59`
- `-1` 은 `[API 변경] contract:` 커밋(API 명세 파일 하나), `-2` 는 코드 커밋이다. agent 는 API 명세만 바뀐다. 문서 레포의 `03-api-contract.md` 도 같은 내용으로 바뀐다.
- 앞서 옮겨야 하는 설명서: **P033**(면접위원의 경력 질문 다시 만들기를 없앰. 이것이 먼저 올라가 있어야 새 면접위원 묶음이 생기지 않는다).

## 3. 옮기는 순서

1. 패치 다섯 개를 `C:\porting\` 에 내려받는다(2장의 주소. `curl -L -o C:\porting\<파일 이름> <주소>`). 첫 줄이 `From <해시>` 인지 본다.
2. 레포마다 `git switch dev` → `git pull` → `git switch -c feat/drop-experienced-interviewer-sets` → 그 레포의 패치를 순서대로 `git am -3 C:\porting\<파일>`.
3. **DB 변경(개발 DB → 운영 DB 순서, backend 를 내려 둔 채로)**:
   - 돌리기 전에 여섯 표를 내보내 둔다(되돌릴 수 없다): `experienced_question_set`, `experienced_question`, `experienced_question_asked_mark`, `experienced_interview_utterance`, `experienced_follow_up_recommendation`, `experienced_follow_up_adoption`.
   - 파일: backend 레포 `db/oracle/changes/20261215_drop_experienced_interviewer_sets.sql`. 개발 DB 는 파일 안의 `prefix := ''` 를 `'DEV_'` 로 바꿔 돌린다. 운영 DB 는 빈 값 그대로.
   - 돌린 뒤 "다시 이음: … n줄" 셋, "… 비움" 둘, "… 지움" 여섯, "제약 지움: …EXP_QUESTION_SET_CHECK_4", "제약 바꿈: …CHECK_3", "인덱스 바꿈: …EXP_QUESTION_SET_CURRENT_UNIQUE", "칸 지움: …INTERVIEWER_EMPLOYEE_NUMBER" 가 보이는지 본다. 지운 줄 수를 [DB-CHANGES.md](DB-CHANGES.md) 의 P034 줄 "사내 적용" 칸에 적는다.
   - 다시 돌리면 지울 줄이 없어 0줄, 칸은 "(건너뜀)" 이다.
4. **backend → frontend** 순서로 올린다.

**안 맞을 때**: 충돌 표시가 생기면 4장의 기준으로 고친 뒤 `git add <파일>` → `git am --continue`. 아예 안 맞으면 `git am --abort` 하고 4장을 보고 손으로 옮긴다(커밋 제목 끝에 `(외부 <해시> 를 손으로 옮김)`).

## 4. 파일별 내용과 충돌 났을 때의 기준

| 파일 | 충돌 나면 |
|---|---|
| `docs/contract/api-contract.md` | 외부 것을 쓴다(네 레포가 같아야 한다) |
| `experienced/ExpQuestionSet.java` | `CREATOR_INTERVIEWER` · `interviewerEmployeeNumber` 칸을 지운다. 칸 위의 다른 `@Column` 이 떨어지지 않았는지 본다 |
| `experienced/ExpGeneration.java` | `prepare` 는 늘 페르소나 없이(`PersonaParts.agent(null)`), `Prepared.personaId` · `finish` 의 `setPersonaId` · 사번 비교 · `same()` 지움 |
| `persona/PersonaRepository.java` · `PersonaService.java` | `countExperiencedInterviewerSetsOf` 와 `delete` 의 `PERSONA_IN_USE` 지움 |
| `docs/db-v2/20261204/experienced-db.sql` · `.md`, `db/oracle/schema.sql` · `design-constraints.sql`, 변경 SQL | 충돌 나면 외부 것을 쓴 뒤 `./gradlew generateOracleSchema generateDesignConstraints` |
| 테스트 `PersonaDeleteGuardTest` · `AgentUsageTest` · `ExpRetryClaimTest` | 면접위원 묶음 대신 기본 묶음. 막히는 지우기 테스트는 없앴다 |
| frontend `src/mocks/server.js` · `src/api/index.js` · `src/features/personas/PersonaDialog.vue` | 가짜 서버의 `expMyQuestions` · `PERSONA_IN_USE` 지움, 지우기 확인 창 글 |

## 5. 확인

- backend: `./gradlew cleanTest build`. frontend: `npm run check`, `npm run check:docs`.
- DB: `SELECT COUNT(*) FROM experienced_question_set WHERE creator_kind = 'INTERVIEWER'` 가 0, `interviewer_employee_number` 칸이 없다.
- 끝난 경력 면접 하나의 면접 방 기록(받아 적은 말 · 꼬리 질문)과 AI 리포트가 그대로 열리는지 본다.

## 6. 사람이 확인할 것

- **지운 것은 돌아오지 않는다**: 면접위원이 다시 만든 경력 질문과 그 물었음 표시, 이을 곳이 없던 예상 꼬리 질문 추천과 그 채택 · 표시. 이미 만든 AI 리포트 · 메일은 그대로다(리포트는 만들 때 읽은 것을 저장해 둔다). 다만 그 면접의 보정 전사가 뒤에 들어와 리포트를 다시 만들면 지운 질문은 빠진 채로 센다.
- 외부에서는 로컬 H2 에 면접위원 묶음이 없어 칸만 손으로 지웠다. 변경 SQL 은 외부 PC 에 Oracle 이 없어 실제로 돌려 보지 못했다. 개발 DB 에서 먼저 돌리고 줄 수를 본다.

## 7. OpenCode 에게

- 이 설명서에 없는 파일은 고치지 않는다. 사내에서 더한 코드는 지우지 않는다.
- 변경 SQL 은 사람이 돌린다(OpenCode 는 돌리지 않는다).
- 끝나면 5장의 확인을 돌리고 결과를 적는다.

## 8. 남은 일

- **E4-3**: 경력 질문 묶음의 `creator_kind` 칸을 없애고 `default_question_set_id` 로 기본 · 페르소나 묶음을 가른다(신입 P028). [P035](P035-drop-experienced-creator-kind.md) 로 옮긴다.
