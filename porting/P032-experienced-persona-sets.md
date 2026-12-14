# 이식 설명서 P032 — 경력 페르소나 묶음 미리 만들기(E3)

> 이 문서는 외부(GitHub)에서 고친 것을 사내 레포로 옮기는 설명서다. 사내에서 OpenCode 에게 이 문서를 주고 "이 설명서대로 옮겨 줘"라고 시키면 된다.
> **사내 레포에는 외부 레포를 연결하지 않는다**(원격을 더하지 않고, 외부 레포를 받아 합치지 않는다). 변경분을 패치 파일로 내려받아 사내 레포 밖에 두고, 그 파일만 얹는다.
> 규칙: [README.md](README.md). 사람이 읽을 곳: 1장, 6장, 8장. OpenCode 가 따를 곳: 2 ~ 7장.

## 1. 무엇이 바뀌나

경력 기본 질문이 만들어지면, 사용 중인 페르소나마다 **같은 질문의 말투만 바꾼 묶음**(페르소나 묶음)을 서버가 미리 만든다. 신입 P025 와 같은 구조다.
- 근거: 2026-12-15 사용자 "경력도 신입과 동일한 구조" → E1(P030) · E2(P031) 다음 "E3 진행".
- 정한 것(2026-12-15 사용자): 경력에는 신입의 "저녁 자동 생성"이 없으므로, 이미 만든 질문 · 새로 켠 페르소나의 빠진 페르소나 묶음은 **불러오기 때** 채운다.
- 신입 P025 의 결정을 그대로 따른다: 기본 질문은 **페르소나 없이**, 페르소나 질문은 **말투만 바꾸기**(agent `/briefings/restyle`, `track: EXPERIENCED`).

| | 전(P031) | 후 |
|---|---|---|
| 기본 질문 묶음 | 사용 중인 첫 페르소나의 말투로 만들고 `persona_id` 에 적음 | **페르소나 없이** 만든다(`persona_id` NULL) |
| 페르소나 질문 | 없음(면접위원이 다시 만들 때만 고른 페르소나로) | 기본 묶음이 끝나면 페르소나마다 말투만 바꾼 묶음(`creator_kind = 'PERSONA'`)을 자동으로. 질문 수 · 순서 · 유형 · 확인할 점 · 지수가 같고 줄마다 짝인 기본 질문(`default_question_id`)을 가리킨다 |
| 고른 질문만 다시 만들기 | 기본 묶음만 | 페르소나 묶음도 따라 만든다: 다시 만든 질문만 말투를 바꾸고 나머지는 앞 페르소나 묶음에서 옮겨 적는다 |
| 불러오기(`applicant-sync`) | 새 지원자 · 다시 추출만 | 잠기지 않은 면접의 지금 쓰는 기본 묶음에 빠진 페르소나 묶음(새로 켠 페르소나 · 이 기능 전에 만든 질문)도 만든다. 만들다 실패한 것은 다시 고르지 않는다 |
| 지원자 상세 API | - | `?personaId=`, `interviews[].personas[]` · `personaId` · `personaStale` · `note`, 질문의 `defaultQuestionId`(신입 10.2 와 같다) |
| 면접위원 화면 | `defaultPersona` = 기본 묶음을 만든 페르소나 | 새로 만든 기본 질문이면 `null`. 면접위원의 다시 만들기 · 면접위원 묶음은 그대로(E4) |

- **화면은 바뀌지 않는다**: 페르소나 칩(`ApplicantQuestionDialog`)은 신입 질문 탭의 질문 상세(`questionsOnly`)에서만 보인다. 경력 지원자 팝업에 칩을 둘지는 "경력 화면"(8장)과 함께 정한다. API 와 가짜 서버는 준비했다.
- **agent 는 바뀌지 않는다**(P025 의 `/briefings/restyle` 을 그대로 쓴다).
- **함께 고친 버그(P030 에서 생김)**: 면접 종류별 리포트가 사전 리포트를 기다리기로 한 순간에 사전 리포트가 끝나면, 다시 돌리는 코드에 닿지 않아 그 리포트와 기본 질문이 "만드는 중"으로 멈췄다(멈춘 줄 확인이 몇 분 뒤 살린다). `ExpGeneration.executeKind` 의 다시 돌리기를 `finally` 안으로 옮겼다. 페르소나 묶음으로 일이 늘자 테스트에서 드러났다.
- 바뀌는 레포: **backend** + **frontend**(api · 가짜 서버만) + 문서 + **DB 변경 있음** + **API 명세 변경 있음**.
- 비용: 페르소나가 다섯이면 지원자 × 면접 종류마다 짧은 LLM 호출이 다섯 번 더 든다(6장).

## 2. 가져올 패치

순서대로 얹는다. 각 레포에서 **API 명세 커밋이 먼저**, 코드 커밋이 다음이다.

| 순서 | 얹을 사내 레포 | 저장할 파일 이름 | 내려받을 주소 |
|---|---|---|---|
| 1 | backend | `P032-backend-1.patch` | https://github.com/ah-boo/interview-backend-v2/commit/7c2fa93d3b11bbeb096691a52191f8eb97926188.patch |
| 2 | backend | `P032-backend-2.patch` | https://github.com/ah-boo/interview-backend-v2/commit/67dde3598e1c53d1febed173eaeed732755bb202.patch |
| 3 | agent | `P032-agent-1.patch` | https://github.com/ah-boo/interview-agent-v2/commit/a228f0dbfb089ced9b80b140527cd6f49db80aa8.patch |
| 4 | frontend | `P032-frontend-1.patch` | https://github.com/ah-boo/interview-frontend-v2/commit/1ac687ddb5295a1023817bbb7597b8c1e9092409.patch |
| 5 | frontend | `P032-frontend-2.patch` | https://github.com/ah-boo/interview-frontend-v2/commit/2895b5c807e548edc884ddf51155ecaa7113d0eb.patch |

- `-1` 은 `[API 변경] contract:` 커밋(API 명세 파일 하나), `-2` 는 코드 커밋이다. agent 는 API 명세만 바뀐다. 문서 레포의 `03-api-contract.md` 도 같은 내용으로 바뀐다.
- 외부 커밋(외부 main): backend `7c2fa93` · `67dde35`, agent `a228f0d`, frontend `1ac687d` · `2895b5c`, docs `a63dce5` · `ab84153`
- 앞서 옮겨야 하는 설명서: **P025**(agent `/briefings/restyle`, `RestyleDtos`), **P031**(같은 `ExpGeneration` · `ExpQuestions` · `ExpGenerationTest`).

## 3. 옮기는 순서

1. 패치를 `C:\porting\` 에 내려받는다(2장의 주소. `curl -L -o C:\porting\<파일 이름> <주소>`). 첫 줄이 `From <해시>` 인지 본다.
2. 각 레포에서 `git switch dev` → `git pull` → `git switch -c feat/experienced-persona-sets` → 그 레포의 패치를 순서대로 `git am -3 C:\porting\<파일>`.
3. **DB 변경(개발 DB → 운영 DB 순서, backend 를 올리기 전에. backend 를 내려 둔 채로)**:
   - 파일: backend 레포 `db/oracle/changes/20261215_experienced_persona_sets.sql`
   - 개발 DB 는 파일 안의 `prefix := ''` 를 `'DEV_'` 로 바꿔 돌린다. 운영 DB 는 빈 값 그대로.
   - 돌린 뒤 "칸 더함: …DEFAULT_QUESTION_SET_ID" · "…DEFAULT_QUESTION_ID", "제약 바꿈: …EXP_QUESTION_SET_CHECK_3" · "…CHECK_4", "제약 더함: …EXP_QUESTION_SET_CHECK_14" · "…EXP_QUESTION_CHECK_8" 과 외래 키 둘, "인덱스 바꿈: …EXP_QUESTION_SET_CURRENT_UNIQUE" 와 "인덱스 더함" 둘이 보이는지 본다. 다시 돌리면 더하는 것은 "(건너뜀)", 바꾸는 것은 다시 "바꿈"이다.
   - [DB-CHANGES.md](DB-CHANGES.md) 의 P032 줄 "사내 적용" 칸을 채운다.
4. **agent(P025 가 올라가 있어야 한다) → backend → frontend** 순서로 올린다. agent 에 `/briefings/restyle` 이 없으면 페르소나 묶음이 404 로 실패하고(다시 시도 뒤 실패로 남는다), 기본 질문은 그대로 만들어진다.
5. 올린 뒤 이미 만든 경력 질문의 페르소나 묶음은 **다음 불러오기** 때 만들어진다. 바로 보고 싶으면 그 지원자의 질문을 다시 만든다.

**안 맞을 때**: 충돌 표시가 생기면 4장의 기준으로 고친 뒤 `git add <파일>` → `git am --continue`. 아예 안 맞으면 `git am --abort` 하고 4장을 보고 손으로 옮긴다(커밋 제목 끝에 `(외부 <해시> 를 손으로 옮김)`).

## 4. 파일별 내용과 충돌 났을 때의 기준

| 파일 | 충돌 나면 |
|---|---|
| `docs/contract/api-contract.md` | 외부 것을 쓴다(네 레포가 같아야 한다) |
| `experienced/ExpQuestionSet.java` · `ExpQuestion.java` | `CREATOR_PERSONA` · `isPersonaSet()` · `default_question_set_id`, `default_question_id` 와 인덱스. `is_fallback` 위의 `@Convert` 가 떨어지지 않았는지 본다 |
| `experienced/ExpGeneration.java` | ⓪ `executeKind` 의 `finally` 안 다시 돌리기(위 버그) ① `prepare` 에서 기본 묶음은 페르소나 없이 ② `finish` 끝에서 기본 묶음이면 `startPersonaSets` ③ `executeSet` 에서 페르소나 묶음이면 `runPersona` ④ "페르소나 묶음" 절 통째(`startPersonaSets` ~ `enabledPersonaIds`, 신입 P025 의 같은 절과 같고 시즌 칸이 없다) ⑤ `sweep` 의 멈춘 줄: 페르소나 묶음은 다시 시도 |
| `experienced/ExpAutoGeneration.java` · `ExpImporter.java` | `ensure(…, fillPersonas)`: 불러오기에서만 `true`. `fillPersonas(set)` |
| `experienced/ExpQuestions.java` · `ExperiencedApplicantService.java` · `ExperiencedController.java` | `putPersonas`, 질문 줄의 `defaultQuestionId`, `detail(applicantId, personaId)`, `?personaId=` |
| `docs/db-v2/20261204/experienced-db.sql` · `.md`, `db/oracle/schema.sql` · `design-constraints.sql`, 변경 SQL | 충돌 나면 외부 것을 쓴 뒤 `./gradlew generateOracleSchema generateDesignConstraints` |
| 테스트 `ExpGenerationTest`(새 테스트) · `ExpApplicantListMixedDataTest`(질문 묶음을 고치는 줄에 `CREATOR_KIND = 'DEFAULT'`) | 사내 테스트가 질문 묶음 줄을 통째로 복사 · 고치면 같은 조건을 더한다(페르소나 묶음은 기본 묶음을 가리켜야 한다) |
| frontend `src/api/index.js` · `src/mocks/server.js` | `experiencedApi.applicant(id, personaId)`, 경력 상세 경로에 `withPersonas` |

## 5. 확인

- backend: `./gradlew cleanTest build`. frontend: `npm run check`, `npm run check:docs`.
- API(면접일이 아직 오지 않은 경력 지원자의 질문을 다시 만든 뒤): `GET /experienced/applicants/{id}` 의 `interviews[].personas[]` 가 사용 중인 페르소나 수만큼이고 모두 `READY` 인지. `?personaId=<그 페르소나>` 의 질문이 같은 수 · 같은 순서이고 `defaultQuestionId` 가 기본 질문을 가리키는지.
- 페르소나를 하나 새로 켠 뒤 불러오기를 누르면 그 칩이 `NONE` → `READY` 가 되는지.
- DB: 기본 묶음(`creator_kind = 'DEFAULT'`)의 새 줄은 `persona_id` 가 NULL 이고, `creator_kind = 'PERSONA'` 줄은 `default_question_set_id` 가 있는지.

## 6. 사람이 확인할 것

- **비용과 시간**: 페르소나 다섯이면 지원자 × 면접 종류마다 LLM 호출이 다섯 번 더 든다. 불러오기 한 번에 빠진 묶음이 한꺼번에 들어가므로(이 기능을 처음 올린 뒤의 첫 불러오기가 가장 많다) 동시 수 · 대기열이 넉넉한지 사내 모델로 본다. 페르소나 묶음은 기본 질문과 같은 대기열을 쓴다.
- 외부에서는 로컬(H2)에서 backend + agent 서버(LLM 은 fake)로 확인했다: 견본 경력 지원자 하나의 질문을 다시 만들자 면접 종류 둘 모두 페르소나 칩 다섯이 `READY`, 기본 질문은 페르소나 표시 없이, 페르소나 질문은 같은 확인할 점 · 지수에 `defaultQuestionId` 가 짝인 기본 질문이었다.
- DB 변경 SQL 은 외부 PC 에 Oracle 이 없어 실제로 돌려 보지 못했다. 개발 DB 에서 먼저 돌린다. 유니크 인덱스를 지우고 다시 만드는 사이에는 backend 를 내려 둔다.

## 7. OpenCode 에게

- 이 설명서에 없는 파일은 고치지 않는다. 사내에서 더한 코드는 지우지 않는다.
- 끝나면 5장의 확인을 돌리고 결과를 적는다.

## 8. 남은 일

- **경력 화면(정할 것)**: 경력 지원자 팝업에 질문 펼치기(선정 근거 · 지수 · 답변 유형 · 가이드)와 페르소나 칩을 둘지. 지금은 신입 질문 탭에서만 보인다.
- E4: 경력 면접위원 칩(신입 P026), 면접위원 묶음 · `creator_kind` · `interviewer_employee_number` 정리(신입 P027 · P028).
