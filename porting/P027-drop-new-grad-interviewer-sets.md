# 이식 설명서 P027 — 신입 면접위원 질문 묶음 정리(줄 지움 · 칸 없앰)

> 이 문서는 외부(GitHub)에서 고친 것을 사내 레포로 옮기는 설명서다. 사내에서 OpenCode 에게 이 문서를 주고 "이 설명서대로 옮겨 줘"라고 시키면 된다.
> **사내 레포에는 외부 레포를 연결하지 않는다**(원격을 더하지 않고, 외부 레포를 받아 합치지 않는다). 변경분을 패치 파일로 내려받아 사내 레포 밖에 두고, 그 파일만 얹는다.
> 규칙: [README.md](README.md). 사람이 읽을 곳: 1장, 6장, 8장. OpenCode 가 따를 곳: 2 ~ 7장.

## 1. 무엇이 바뀌나

P026 에서 면접위원의 신입 질문 다시 만들기를 없앴다. 그때 만들어 둔 **면접위원 묶음**(`new_grad_question_set.creator_kind = 'INTERVIEWER'`)은 화면에만 안 보이고 DB 에 남아 있었다. 이번에 그 줄과 칸을 정리한다.
- 근거: 2026-12-15 사용자 "면접위원 묶음 정리" → 답 "줄 지우고 칸도 없앰(권장)". 문서 레포 `29-question-detail-v9-plan-2026-12-15.md` 5-6.
- 12/14 DB 설계(목업 레포 `docs/20261214`) 4.1 의 `new_grad_question_set` 에는 만든 쪽 · 면접위원 사번 칸이 없다. 이번에는 면접위원 사번 칸만 없애고 `creator_kind` 는 `DEFAULT` · `PERSONA` 로 남겼다.

| | 전(P026) | 후 |
|---|---|---|
| 면접위원 묶음 줄 · 그 질문 · 그 물었음 표시 | DB 에 남음(화면에는 안 보임) | **지움**(되돌릴 수 없음) |
| `new_grad_question_set.interviewer_employee_number` | 있음 | 없음 |
| CHECK `check_3` · `check_4` | `DEFAULT` · `INTERVIEWER` · `PERSONA`, 면접위원 사번 규칙 | `DEFAULT` · `PERSONA`, check_4 없음 |
| 지금 쓰는 묶음 유니크 인덱스 | 면접위원 사번 칸 포함 | 뺌 |
| 페르소나 지우기 막기(`PERSONA_IN_USE`) | 신입 · 경력의 면접위원 묶음 | **경력만**(신입 페르소나 묶음은 막지 않는다) |

- 바뀌는 레포: **backend · frontend** + 문서 + **DB 변경 있음**. agent 는 API 명세 복사본만.
  - API 명세: 2.12 "반영 상태"의 `PERSONA_IN_USE` 한 줄(경력만).
  - backend: `NewGradQuestionSet`(`CREATOR_INTERVIEWER` · 사번 칸 지움), `NewGradGeneration`(면접위원 사번 비교 · 기본 묶음의 페르소나 갈래 지움), `NewGradAskedMarks`(주석), `PersonaRepository` · `PersonaService`(`countNewGradInterviewerSetsOf` 지움), 설계 SQL · md, `schema.sql` · `design-constraints.sql`, `docs/database.md`, 변경 SQL, 테스트 셋.
  - frontend: 가짜 서버(페르소나 지우기 막기는 경력만, 쓰지 않는 상태 지움).

## 2. 가져올 패치

순서대로 얹는다. 각 레포에서 **API 명세 커밋이 먼저**, 코드 커밋이 다음이다.

| 순서 | 얹을 사내 레포 | 저장할 파일 이름 | 내려받을 주소 |
|---|---|---|---|
| 1 | backend | `P027-backend-1.patch` | `https://github.com/ah-boo/interview-backend-v2/commit/2397ab5248e9e599ede5db5acf21eec14a099abd.patch` |
| 2 | backend | `P027-backend-2.patch` | `https://github.com/ah-boo/interview-backend-v2/commit/1a5fd03280ff76e09070f19d5eb779b59956c831.patch` |
| 3 | agent | `P027-agent-1.patch` | `https://github.com/ah-boo/interview-agent-v2/commit/a2b9873243a58b01c7ddd538a5199c51b6ff0454.patch` |
| 4 | frontend | `P027-frontend-1.patch` | `https://github.com/ah-boo/interview-frontend-v2/commit/6f03ada88043e4e46acb8062984781a3fefbff40.patch` |
| 5 | frontend | `P027-frontend-2.patch` | `https://github.com/ah-boo/interview-frontend-v2/commit/28f7e867f6b39816671491997744e848287deaaf.patch` |

- 외부 커밋(외부 main): backend `2397ab5` · `1a5fd03`, agent `a2b9873`, frontend `6f03ada` · `28f7e86`.
- `-1` 은 `[API 변경] contract:` 커밋(API 명세 파일 하나), `-2` 는 코드 커밋이다. 문서 레포의 `03-api-contract.md` 도 같은 내용으로 바뀐다.
- 앞서 옮겨야 하는 설명서: **P026**(면접위원 다시 만들기 없앰. 이것을 먼저 올려야 면접위원 묶음이 새로 생기지 않는다).

## 3. 옮기는 순서

1. 패치 다섯 개를 `C:\porting\` 에 내려받는다(2장의 주소. `curl -L -o C:\porting\<파일 이름> <주소>`). 첫 줄이 `From <해시>` 인지 본다.
2. 레포마다 `git switch dev` → `git pull` → `git switch -c chore/drop-new-grad-interviewer-sets` → `git am -3 C:\porting\P027-<레포>-1.patch [C:\porting\P027-<레포>-2.patch]`.
3. **DB 변경(개발 DB → 운영 DB 순서, backend 를 올리기 전에)**:
   - **되돌릴 수 없다.** 기록이 필요하면 먼저 `new_grad_question_set`(`creator_kind = 'INTERVIEWER'`), 그 묶음의 `new_grad_question`, 그 질문의 `new_grad_question_asked_mark` 를 내보내 둔다.
   - 파일: backend 레포 `db/oracle/changes/20261215_drop_new_grad_interviewer_sets.sql`
   - 개발 DB 는 파일 안의 `prefix := ''` 를 `'DEV_'` 로 바꿔 돌린다. 운영 DB 는 빈 값 그대로.
   - 돌린 뒤 "물었음 표시 지움: n줄", "질문 지움: n줄", "면접위원 묶음 지움: n줄", "제약 지움: …CHECK_4", "제약 바꿈: …CHECK_3", "인덱스 바꿈: …CURRENT_UNIQUE", "칸 지움: …INTERVIEWER_EMPLOYEE_NUMBER" 가 보이는지 본다. 다시 돌리면 지우는 것은 0줄 · "(건너뜀)", 바꾸는 것은 다시 "바꿈"이다.
   - [DB-CHANGES.md](DB-CHANGES.md) 의 P027 줄 "사내 적용" 칸을 채운다.
4. **backend → frontend** 순서로 올린다.

**안 맞을 때**: 충돌 표시가 생기면 4장의 기준으로 고친 뒤 `git add <파일>` → `git am --continue`. 아예 안 맞으면 `git am --abort` 하고 4장을 보고 손으로 옮긴다(커밋 제목 끝에 `(외부 <해시> 를 손으로 옮김)`).

## 4. 파일별 내용과 충돌 났을 때의 기준

### backend

| 파일 | 충돌 나면 |
|---|---|
| `newgrad/NewGradQuestionSet.java` | `CREATOR_INTERVIEWER` 와 `interviewerEmployeeNumber` 칸을 지운다. 사내 코드가 이것을 부르면 그 갈래도 지운다(면접위원 묶음은 더 없다) |
| `newgrad/NewGradGeneration.java` | `finish` 에서 앞 줄을 내릴 때 면접위원 사번 비교를 뺀다. `prepare` 는 늘 `PersonaParts.agent(null)`(기본 묶음만 지난다), `Prepared.personaId` · `same` 지움 |
| `persona/PersonaRepository.java` · `PersonaService.java` | `countNewGradInterviewerSetsOf` 지움. 지우기 막기는 `countExperiencedInterviewerSetsOf` 만 |
| `newgrad/NewGradAskedMarks.java` | 주석만 |
| `docs/db-v2/20261204/new-grad-generation-db.sql` · `.md`, `db/oracle/schema.sql` · `design-constraints.sql`, `docs/database.md`, `db/oracle/changes/20261215_drop_new_grad_interviewer_sets.sql` | 충돌 나면 외부 것을 쓴 뒤 `./gradlew generateOracleSchema generateDesignConstraints` |
| 테스트 `AgentUsageTest` · `NewGradRetryClaimTest`(묶음을 `DEFAULT` 로), `PersonaDeleteGuardTest`(신입 면접위원 묶음 테스트 지움) | 사내 테스트가 신입 면접위원 묶음을 만들면 `DEFAULT` 로 바꾸거나 지운다 |

### frontend

| 파일 | 충돌 나면 |
|---|---|
| `mocks/server.js` | `db.ngMyQuestions` · `ngMyRounds` 와 시즌 키에서 지움, 페르소나 지우기의 `inUse` 는 `expMyQuestions` 만 |

## 5. 확인

- backend: `./gradlew cleanTest build`. frontend: `npm run check`.
- DB: `SELECT COUNT(*) FROM new_grad_question_set WHERE creator_kind <> 'DEFAULT' AND creator_kind <> 'PERSONA'` 가 0, `interviewer_employee_number` 칸이 없는지.
- 화면: 신입 조 준비 · 조 면접이 그대로 열리고(P026 과 같다), 관리자 > 페르소나에서 신입 질문에만 쓰인 페르소나를 지울 수 있는지(경력 면접위원이 그 페르소나로 다시 만든 질문이 있으면 여전히 막힌다).

## 6. 사람이 확인할 것

- **지운 줄은 돌아오지 않는다.** 이미 면접을 마친 조에서 면접위원이 다시 만든 질문 · 물었음 표시를 기록으로 남겨야 하면 3장의 내보내기를 먼저 한다.
- 외부 PC 에 Oracle 이 없어 변경 SQL 을 실제 Oracle 에서 돌려 보지 못했다. 개발 DB 에서 먼저 돌린다. 유니크 인덱스를 지우고 다시 만드는 사이에는 backend 를 내려 둔다.
- 외부 로컬(H2)에는 면접위원 묶음이 없어 칸만 지웠다.

## 7. OpenCode 에게

- 이 설명서에 없는 파일은 고치지 않는다. 사내에서 더한 코드는 지우지 않는다.
- 끝나면 5장의 확인을 돌리고 결과를 적는다.

## 8. 남은 일

- `creator_kind` 칸까지 없애 설계와 똑같이 할지(`persona_id` 만으로 기본 · 페르소나 묶음을 가린다. 코드가 많이 바뀐다).
- 경력의 면접위원 묶음은 그대로다(경력은 면접위원 다시 만들기가 남아 있다).
