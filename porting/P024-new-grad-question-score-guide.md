# 이식 설명서 P024 — 신입 질문에 첫 질문 지수 · 예상 답변 유형 · 평가 가이드(v9 목업 참고)

> 이 문서는 외부(GitHub)에서 고친 것을 사내 레포로 옮기는 설명서다. 사내에서 OpenCode 에게 이 문서를 주고 "이 설명서대로 옮겨 줘"라고 시키면 된다.
> **사내 레포에는 외부 레포를 연결하지 않는다**(원격을 더하지 않고, 외부 레포를 받아 합치지 않는다). 변경분을 패치 파일로 내려받아 사내 레포 밖에 두고, 그 파일만 얹는다.
> 규칙: [README.md](README.md). 사람이 읽을 곳: 1장, 6장, 8장. OpenCode 가 따를 곳: 2 ~ 7장.

## 1. 무엇이 바뀌나

AI 가 신입 질문을 만들 때 질문마다 **첫 질문 지수**(0 ~ 100), **예상 답변 유형**, **평가 가이드**를 함께 만들고, 신입 질문 탭의 "질문 상세"(P022 · P023)에서 펼쳐 보인다. 질문을 첫 질문 지수 순으로도 볼 수 있다.
- 근거: 2026-12-15 사용자 "2-B 시작"(문서 레포 `29-question-detail-v9-plan-2026-12-15.md` 의 2-B). 정한 것: 두 목록은 **줄바꿈 글 칸**, 보이는 곳은 **신입 · 관리자 질문 상세만**.
- 자리와 기능만 v9 에서 옮겼고, 모양은 개발 화면의 것을 쓴다.

| | 전(P023) | 후 |
|---|---|---|
| AI(확인할 점에서 질문 만들기) | 질문 · 의도 | + `firstScore` · `answerTypes`(2 ~ 3개) · `guide`(2 ~ 3개). 프롬프트 `briefing.check_questions` v2 |
| DB `new_grad_question` | - | `first_question_score` NUMBER(3), `expected_answer_types` · `evaluation_guide` VARCHAR2(400 CHAR)(줄바꿈으로 이음), CHECK 0 ~ 100 |
| 질문 상세의 질문 카드 | 메타 줄: 유형 · 우선순위. 펼치면 선정 근거 · 우선순위 · 참고한 정보 | 메타 줄에 "첫 질문 지수 n". 펼치면 + 첫 질문 지수(막대) · 예상 답변 유형(배지) · 평가 가이드(체크 줄) |
| 정렬 | - | 질문이 둘 이상이고 지수가 있으면 "정렬: 우선순위 순 / 첫 질문 지수 순"(화면에서만. 번호는 그대로) |

![후 - 첫 질문 지수 순으로 보고 첫 카드를 펼친 모습(가짜 서버)](img/P024-question-fields.png)

- 바뀌는 레포: **넷 모두** + **DB 변경 있음**.
  - API 명세: 4.1 응답 `questions[]` 와 10.2 상세 `interviews[].questions[]` 에 `firstScore` · `answerTypes` · `guide`. 확인할 점에서 만든 준비된 질문만 채우고, 그 밖에는 `null` · `[]`.
  - agent: 스키마(`GeneratedQuestion` 세 칸), 프롬프트 v2, 그래프에서 지수 0 ~ 100 정수로(숫자가 아니면 null), 줄 정리(빈 줄 · 겹친 줄 · 블라인드 금지 항목 빼고 넷까지, 40 · 80자), fake 응답, 테스트.
  - backend: `AgentDtos.GeneratedQuestion` 세 칸, `NewGradQuestion` 칸 셋, 저장(`addGenerated`, 대체 질문은 비움) · 고른 질문만 다시 만들 때 옮겨 적기(`copyOf`), 상세 출력, `FakeAgentClient`, 설계 문서 · `schema.sql` · `design-constraints.sql`, 테스트.
  - frontend: `PreparedQuestionList`(펼친 칸 · 메타 줄), `ApplicantQuestionDialog`(정렬), 가짜 서버.
- 그대로 두는 것: 경력 질문 · 면접위원 화면(면접위원 경로의 질문 줄에도 세 칸이 오지만 화면은 보이지 않는다). 이미 만든 질문은 값이 없다(다시 만들면 생긴다).

## 2. 가져올 패치

순서대로 얹는다. 각 레포에서 **API 명세 커밋이 먼저**, 코드 커밋이 다음이다.

| 순서 | 얹을 사내 레포 | 저장할 파일 이름 | 내려받을 주소 |
|---|---|---|---|
| 1 | backend | `P024-backend-1.patch` | `https://github.com/ah-boo/interview-backend-v2/commit/3689ba9042f8307c77a72422c4db189ce11c4436.patch` |
| 2 | backend | `P024-backend-2.patch` | `https://github.com/ah-boo/interview-backend-v2/commit/d525142781606d1527743caea8a6f9d0da42fb97.patch` |
| 3 | agent | `P024-agent-1.patch` | `https://github.com/ah-boo/interview-agent-v2/commit/742dccb0a6e78a0ad362aac6a9a32e245fc704cf.patch` |
| 4 | agent | `P024-agent-2.patch` | `https://github.com/ah-boo/interview-agent-v2/commit/4ae91fcd9d7225c73f333a0b98644c38132ea312.patch` |
| 5 | frontend | `P024-frontend-1.patch` | `https://github.com/ah-boo/interview-frontend-v2/commit/ccfd2e019bad0a6bfc8a6c46c4b7b4c61c6d9d59.patch` |
| 6 | frontend | `P024-frontend-2.patch` | `https://github.com/ah-boo/interview-frontend-v2/commit/89adae6b574f38614107c7a8a496a373baa12681.patch` |

- 외부 커밋(외부 main): backend `3689ba9` · `d525142`, agent `742dccb` · `4ae91fc`, frontend `ccfd2e0` · `89adae6`.
- `-1` 은 `[API 변경] contract:` 커밋(API 명세 파일 하나), `-2` 는 코드 커밋이다. 문서 레포의 `03-api-contract.md` 도 같은 내용으로 바뀐다.
- 앞서 옮겨야 하는 설명서: **P023**, 그리고 확인할 점에서 질문을 만드는 **P017 · P018**.

## 3. 옮기는 순서

1. 패치 여섯 개를 `C:\porting\` 에 내려받는다(2장의 주소. `curl -L -o C:\porting\<파일 이름> <주소>`). 첫 줄이 `From <해시>` 인지 본다.
2. 레포마다 `git switch dev` → `git pull` → `git switch -c feat/new-grad-question-score-guide` → `git am -3 C:\porting\P024-<레포>-1.patch C:\porting\P024-<레포>-2.patch`.
3. **DB 변경(개발 DB → 운영 DB 순서, backend 를 올리기 전에)**:
   - 파일: backend 레포 `db/oracle/changes/20261215_new_grad_question_v9_fields.sql`
   - 개발 DB 는 파일 안의 `prefix := ''` 를 `'DEV_'` 로 바꿔 돌린다. 운영 DB 는 빈 값 그대로.
   - 돌린 뒤 "칸 더함: …FIRST_QUESTION_SCORE" 등 셋과 "제약 더함: …NEW_GRAD_QUESTION_CHECK_7" 이 보이는지 본다. 다시 돌리면 "(건너뜀)" 이다.
   - [DB-CHANGES.md](DB-CHANGES.md) 의 P024 줄 "사내 적용" 칸을 채운다.
4. agent → backend → frontend 순서로 올린다. agent 를 먼저 올리지 않으면 새 칸은 비어 있을 뿐 오류는 없다(backend 는 없는 칸을 null 로 받는다).

**안 맞을 때**: 충돌 표시가 생기면 4장의 기준으로 고친 뒤 `git add <파일>` → `git am --continue`. 아예 안 맞으면 `git am --abort` 하고 4장을 보고 손으로 옮긴다(커밋 제목 끝에 `(외부 <해시> 를 손으로 옮김)`).

## 4. 파일별 내용과 충돌 났을 때의 기준

### agent

| 파일 | 충돌 나면 |
|---|---|
| `app/schemas/internal.py` | `GeneratedQuestion` 에 `first_score` · `answer_types` · `guide`(기본 None · []) |
| `app/prompts/briefing_kind.py` | `CHECK_QUESTIONS_VERSION = "v2"`, `_CHECK_QUESTIONS` 에 세 칸의 규칙 세 줄과 형식. 사내에서 프롬프트를 고쳤으면 규칙 세 줄과 형식만 더한다 |
| `app/graphs/briefing_kind.py` | `_CheckQuestion` 세 칸(`first_score` 는 `Any`: 숫자가 아니어도 질문 전체를 버리지 않는다), `_score` · `_lines`, `check_questions` 에서 넣기 |
| `app/providers/fake_responses_more.py` · `tests/test_briefing_kind.py` · `tests/test_api_backend.py` | fake 응답의 세 칸, 새 테스트 둘, 명세 모양 테스트 |

### backend

| 파일 | 충돌 나면 |
|---|---|
| `newgrad/NewGradQuestion.java` | 칸 셋. **`is_fallback` 위의 `@Convert(converter = YnConverter.class)` 가 `is_fallback` 바로 위에 남아 있는지** 본다(떨어지면 Y/N 이 숫자 칸이 되어 생성이 멈춘다) |
| `newgrad/NewGradGeneration.java` | `addGenerated` 에서 대체 질문이 아닐 때 세 칸 넣기(지수는 0 ~ 100 으로 자름), `copyOf` 에서 옮겨 적기 |
| `newgrad/NewGradQuestions.java` | 상세의 질문 줄에 `firstScore` · `answerTypes` · `guide`, `joinLines`(줄바꿈으로 잇기, 400자 넘는 줄은 뺌) · `putLines` |
| `agent/dto/AgentDtos.java` · `agent/FakeAgentClient.java` | DTO 세 칸, 가짜 Agent 의 값 |
| `docs/db-v2/20261204/new-grad-generation-db.sql` · `.md`, `db/oracle/schema.sql` · `design-constraints.sql`, `db/oracle/changes/20261215_new_grad_question_v9_fields.sql` | 설계 · 다시 만든 것 · 변경 SQL. 충돌 나면 외부 것을 쓴 뒤 `./gradlew generateOracleSchema generateDesignConstraints` |
| 테스트 `NewGradGenerationTest` · 새 `NewGradQuestionLinesTest` | 세 칸 확인, 줄 잇기 규칙 |

### frontend

| 파일 | 충돌 나면 |
|---|---|
| `components/PreparedQuestionList.vue` | `expandable` 일 때만: 메타 줄 "첫 질문 지수 n", 펼친 칸에 지수 막대 · 예상 답변 유형 배지 · 평가 가이드 체크 줄(값이 없으면 그 줄을 그리지 않음) |
| `components/ApplicantQuestionDialog.vue` | `sortBy` · `canSort` · `shownQuestions` 와 정렬 단추 줄(`questionsOnly` 일 때만) |
| `mocks/server.js` | 상세 질문에 세 칸(`MOCK_ANSWER_TYPES` · `MOCK_GUIDE`, 지수는 질문 글로 정함) |

## 5. 확인

- agent: `python -m pytest`. backend: `./gradlew cleanTest build`. frontend: `npm run check`.
- 화면(면접일이 아직 오지 않은 신입 지원자의 질문을 새로 만든 뒤 → 질문 탭 → 줄 누르기):
  - 카드 메타 줄에 "첫 질문 지수 n" 이 보이는지, 펼치면 지수 막대 · 예상 답변 유형 · 평가 가이드가 보이는지.
  - "첫 질문 지수 순"을 누르면 지수가 높은 질문이 위로 오고 번호는 그대로인지. "우선순위 순"으로 돌아오는지.
  - 질문 하나만 골라 다시 만들면 고르지 않은 질문의 세 값이 그대로인지.
  - 예전에 만든 질문(값 없음)은 그 줄이 없고 정렬 단추도 없는지.

## 6. 사람이 확인할 것

- 사내 LLM 이 세 칸을 잘 채우는지(외부에서는 fake 모델로만 확인했다). 지수가 비면 정렬 단추가 숨는다.
- DB 변경 SQL 은 외부 PC 에 Oracle 이 없어 실제로 돌려 보지 못했다. 개발 DB 에서 먼저 돌린다.

## 7. OpenCode 에게

- 이 설명서에 없는 파일은 고치지 않는다. 사내에서 더한 코드는 지우지 않는다.
- 끝나면 5장의 확인을 돌리고 결과를 적는다.

## 8. 남은 일

- 문서 레포 `29-question-detail-v9-plan-2026-12-15.md` 의 2-C(페르소나 묶음 미리 만들기 + 칩).
- v9 의 "질문 생성" 창과 `regeneration_agent_id`.
