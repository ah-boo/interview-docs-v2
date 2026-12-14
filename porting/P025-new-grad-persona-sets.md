# 이식 설명서 P025 — 신입 페르소나 묶음 미리 만들기 + 질문 상세의 페르소나 칩

> 이 문서는 외부(GitHub)에서 고친 것을 사내 레포로 옮기는 설명서다. 사내에서 OpenCode 에게 이 문서를 주고 "이 설명서대로 옮겨 줘"라고 시키면 된다.
> **사내 레포에는 외부 레포를 연결하지 않는다**(원격을 더하지 않고, 외부 레포를 받아 합치지 않는다). 변경분을 패치 파일로 내려받아 사내 레포 밖에 두고, 그 파일만 얹는다.
> 규칙: [README.md](README.md). 사람이 읽을 곳: 1장, 6장, 8장. OpenCode 가 따를 곳: 2 ~ 7장.

## 1. 무엇이 바뀌나

신입 기본 질문이 만들어지면, 사용 중인 페르소나마다 **같은 질문의 말투만 바꾼 묶음**(페르소나 묶음)을 서버가 미리 만든다. 관리자는 질문 탭의 "질문 상세"에서 **페르소나 칩**(기본 · 전통형 · …)을 눌러 그 말투의 질문을 본다.
- 근거: 2026-12-15 사용자 "2-C 계획부터" → 문서 레포 `29-question-detail-v9-plan-2026-12-15.md` 5절. 정한 것: 면접위원의 신입 질문 다시 만들기는 **설계대로 없앤다**(C-5, 이 단계에서는 아직), 페르소나 질문은 **말투만 바꾸기**, 기본 질문은 **페르소나 없이**, 범위는 **C-1 ~ C-4 한 번에**.
- 12/14 DB 설계(목업 레포 `docs/20261214`) 6-2 의 3, 6-3 의 1, 6-4 의 1을 따른다. 화면은 자리와 기능만 옮겼고 모양은 개발 화면의 것을 쓴다.

| | 전(P024) | 후 |
|---|---|---|
| 기본 질문 묶음 | 사용 중인 첫 페르소나의 말투로 만들고 `persona_id` 에 적음 | **페르소나 없이** 만든다(`persona_id` NULL) |
| 페르소나 질문 | 면접위원이 조 준비에서 다시 만들 때만(처음부터 다시) | 기본 묶음이 끝나면 페르소나마다 **말투만 바꾼 묶음**을 자동으로(질문 수 · 순서 · 유형 · 확인할 점 · 지수가 같고 줄마다 짝인 기본 질문을 가리킨다) |
| 고른 질문만 다시 만들기 | 기본 묶음만 | 페르소나 묶음도 따라 만든다: 다시 만든 질문만 말투를 바꾸고 나머지는 앞 페르소나 묶음에서 옮겨 적는다 |
| 저녁 자동 생성 | 기본 질문만 | 만들 기본 질문이 없으면, 지금 기본 질문에 없는 페르소나 묶음(새로 켠 페르소나 · 이 기능 전에 만든 질문)만 만든다 |
| 질문 상세 | - | "페르소나: 기본 · 전통형 · …" 칩. 만드는 중 · 실패 · 없음 표시. 페르소나 질문은 보기만(고르기 · 다시 만들기는 "기본"에서) |
| 면접위원 화면 | 질문의 `defaultPersona` = 첫 페르소나 | `defaultPersona` 늘 null. 그 밖은 그대로(C-5 에서 바꾼다) |

![후 - 질문 상세에서 "행동 탐색형" 칩을 고른 모습(가짜 서버)](img/P025-persona-chips.png)

- 바뀌는 레포: **넷 모두** + **DB 변경 있음**.
  - API 명세: 4.1.2 새 경로 `POST /internal/v1/briefings/restyle`, 10.1 · 10.2 지원자 한 명 `?personaId=` · `interviews[].personas[]` · `personaId` · `personaStale` · `note` · 질문의 `defaultQuestionId`, 10.3 "페르소나 묶음" 규칙, 12.1 `defaultPersona` 늘 null.
  - agent: 스키마(`RestyleRequest` 등), 프롬프트 `briefing.restyle` v1, 그래프 `app/graphs/restyle.py`(모델 `llm.fast`), 경로, fake 응답, 테스트, 문서.
  - backend: 엔티티 칸 둘 · `CREATOR_PERSONA`, `RestyleDtos` · `AgentClient.restyle`, `NewGradGeneration`(페르소나 묶음 만들기 · 다시 시도 · 지금 쓰는 줄), 저녁 자동 생성, 상세 API, 설계 문서 · `schema.sql` · `design-constraints.sql` · 변경 SQL, 테스트.
  - frontend: `ApplicantQuestionDialog`(칩 · `personaLoader`), `ApplicantsTab`, `api/index.js`, 가짜 서버.
- 비용: 페르소나가 다섯이면 지원자 × 면접 종류마다 짧은 LLM 호출이 다섯 번 더 든다(6장).

## 2. 가져올 패치

순서대로 얹는다. 각 레포에서 **API 명세 커밋이 먼저**, 코드 커밋이 다음이다.

| 순서 | 얹을 사내 레포 | 저장할 파일 이름 | 내려받을 주소 |
|---|---|---|---|
| 1 | backend | `P025-backend-1.patch` | `https://github.com/ah-boo/interview-backend-v2/commit/469a0374200ccff7887f286f21234f8976634702.patch` |
| 2 | backend | `P025-backend-2.patch` | `https://github.com/ah-boo/interview-backend-v2/commit/bc9e77efbbea10d29542328393b535e384853a0c.patch` |
| 3 | agent | `P025-agent-1.patch` | `https://github.com/ah-boo/interview-agent-v2/commit/19ccfa2c2d90bb5b54c24bf891355482f24f8339.patch` |
| 4 | agent | `P025-agent-2.patch` | `https://github.com/ah-boo/interview-agent-v2/commit/7d09c1c2b2ce4b8f9b7f788cd1bedefd52fdbeaf.patch` |
| 5 | frontend | `P025-frontend-1.patch` | `https://github.com/ah-boo/interview-frontend-v2/commit/8715b35e823b56d43fe617a87b849d050bb7f0a1.patch` |
| 6 | frontend | `P025-frontend-2.patch` | `https://github.com/ah-boo/interview-frontend-v2/commit/bacfd4d6f564349c229c26abd372619d46f453e3.patch` |

- 외부 커밋(외부 main): backend `469a037` · `bc9e77e`, agent `19ccfa2` · `7d09c1c`, frontend `8715b35` · `bacfd4d`.
- `-1` 은 `[API 변경] contract:` 커밋(API 명세 파일 하나), `-2` 는 코드 커밋이다. 문서 레포의 `03-api-contract.md` 도 같은 내용으로 바뀐다.
- 앞서 옮겨야 하는 설명서: **P024**(질문 세 칸. 페르소나 줄이 그대로 옮겨 적는다).

## 3. 옮기는 순서

1. 패치 여섯 개를 `C:\porting\` 에 내려받는다(2장의 주소. `curl -L -o C:\porting\<파일 이름> <주소>`). 첫 줄이 `From <해시>` 인지 본다.
2. 레포마다 `git switch dev` → `git pull` → `git switch -c feat/new-grad-persona-sets` → `git am -3 C:\porting\P025-<레포>-1.patch C:\porting\P025-<레포>-2.patch`.
3. **DB 변경(개발 DB → 운영 DB 순서, backend 를 올리기 전에)**:
   - 파일: backend 레포 `db/oracle/changes/20261215_new_grad_persona_sets.sql`
   - 개발 DB 는 파일 안의 `prefix := ''` 를 `'DEV_'` 로 바꿔 돌린다. 운영 DB 는 빈 값 그대로.
   - 돌린 뒤 "칸 더함: …DEFAULT_QUESTION_SET_ID" · "…DEFAULT_QUESTION_ID", "제약 바꿈: …CHECK_3" · "…CHECK_4", "제약 더함: …CHECK_17" · "…CHECK_8" 과 외래 키 둘, "인덱스 바꿈: …CURRENT_UNIQUE" 와 "인덱스 더함" 둘이 보이는지 본다. 다시 돌리면 더하는 것은 "(건너뜀)", 바꾸는 것은 다시 "바꿈"이다.
   - [DB-CHANGES.md](DB-CHANGES.md) 의 P025 줄 "사내 적용" 칸을 채운다.
4. **agent → backend → frontend** 순서로 올린다. agent 를 먼저 올리지 않으면 페르소나 묶음이 404 로 실패하고(다시 시도 뒤 실패로 남는다), 기본 질문은 그대로 만들어진다.
5. 올린 뒤 이미 만든 질문의 페르소나 묶음은 **저녁 자동 생성**이 만든다(만들 기본 질문이 없을 때). 바로 보고 싶으면 그 지원자의 질문을 다시 만든다.

**안 맞을 때**: 충돌 표시가 생기면 4장의 기준으로 고친 뒤 `git add <파일>` → `git am --continue`. 아예 안 맞으면 `git am --abort` 하고 4장을 보고 손으로 옮긴다(커밋 제목 끝에 `(외부 <해시> 를 손으로 옮김)`).

## 4. 파일별 내용과 충돌 났을 때의 기준

### agent

| 파일 | 충돌 나면 |
|---|---|
| `app/schemas/internal.py` | `RestyleQuestion` · `RestyleRequest`(persona 필수, 질문 1 ~ 50) · `RestyleItem` · `RestyleResponse` 를 4.2 앞에 |
| `app/prompts/briefing.py` | `RESTYLE_TASK` · `RESTYLE_VERSION`, 파일 끝의 `_RESTYLE` · `build_restyle`. 지원자 자료는 넣지 않는다 |
| `app/graphs/restyle.py`(새 파일) · `app/graphs/runner.py` · `app/api/internal.py` | 그래프(바꾸기 → 검사), `GraphRunner.restyle`(`llm.fast`), 경로(`RestyleFailed` → 502 `RESTYLE_FAILED`) |
| `app/providers/fake_responses_more.py` · `tests/test_restyle.py`(새 파일) | fake 응답(앞의 `[이름] ` 표시를 이 페르소나 표시로), 테스트 셋. 확인할 점 질문의 fake 문장을 다섯 가지로 돌려 쓴다(`_CHECK_TEMPLATES`. 한 문장만 쓰면 페르소나 표시가 없어진 뒤 서로 너무 비슷해 겹친 질문으로 빠졌다. fake 만의 일) |
| `AGENTS.md` · `README.md` · `docs/architecture.md` · `docs/prompts.md` | 한 줄씩 |

### backend

| 파일 | 충돌 나면 |
|---|---|
| `newgrad/NewGradQuestionSet.java` · `NewGradQuestion.java` | `CREATOR_PERSONA` · `isPersonaSet()` · `default_question_set_id`, `default_question_id` 와 인덱스. P024 때처럼 **`is_fallback` 위의 `@Convert` 가 떨어지지 않았는지** 본다 |
| `agent/dto/RestyleDtos.java`(새 파일) · `AgentClient` · `HttpAgentClient` · `FakeAgentClient` | `restyle(...)` |
| `newgrad/NewGradGeneration.java` | ① `prepare` 에서 기본 묶음은 페르소나 없이 ② `finish` 끝에서 기본 묶음이면 `startPersonaSets` ③ `executeSet` 에서 페르소나 묶음이면 `runPersona` ④ "페르소나 묶음" 절 통째(`startPersonaSets` ~ `enabledPersonaIds`) ⑤ `sweep` 의 멈춘 줄: 페르소나 묶음은 다시 시도 ⑥ `activeCount` 에 페르소나 묶음 |
| `newgrad/NewGradApplicantService.java` | `nearestMissingPersonas` · `missingPersonas`, `pendingCount` 에 셈, 상세 `detail(…, personaId)`, `personaService` 필드 |
| `newgrad/NewGradQuestions.java` · `NewGradController.java` · `NewGradMyService.java` | `putPersonas`, 질문 줄의 `defaultQuestionId`, `?personaId=`, 면접위원의 `defaultPersona` null |
| `docs/db-v2/20261204/new-grad-generation-db.sql` · `.md`, `db/oracle/schema.sql` · `design-constraints.sql`, `db/oracle/changes/20261215_new_grad_persona_sets.sql` | 충돌 나면 외부 것을 쓴 뒤 `./gradlew generateOracleSchema generateDesignConstraints` |
| 테스트 `NewGradGenerationTest`(새 테스트 하나) · `NewGradApplicantListMixedDataTest`(질문 묶음을 고치는 줄에 `CREATOR_KIND = 'DEFAULT'`) | 사내 테스트가 질문 묶음 줄을 통째로 고치면 같은 조건을 더한다(페르소나 묶음은 `needs_regeneration` 을 켤 수 없다) |

### frontend

| 파일 | 충돌 나면 |
|---|---|
| `components/ApplicantQuestionDialog.vue` | `personaLoader` prop, `persona` · `chips` · `viewQuestions` · `loadPersona` · `pickPersona`, `pickable` 에 `!persona`, 정렬 줄 위의 칩 줄과 안내 줄 |
| `features/newgrad/ApplicantsTab.vue` · `api/index.js` | `:persona-loader`, `newGradApi.applicant(no, personaId)` |
| `mocks/server.js` | `withPersonas` 와 상세 경로 |

## 5. 확인

- agent: `python -m pytest`. backend: `./gradlew cleanTest build`. frontend: `npm run check`.
- 화면(면접일이 아직 오지 않은 신입 지원자의 질문을 새로 만든 뒤 → 질문 탭 → 줄 누르기):
  - 질문이 다 만들어지고 조금 뒤 "페르소나" 줄의 칩이 모두 "만드는 중" 없이 보이는지(사용 중인 페르소나 수만큼).
  - 칩을 누르면 같은 수 · 같은 순서의 질문이 그 말투로 보이고, 고르기 칸이 없는지. "기본"을 누르면 돌아오는지.
  - 질문 하나만 골라 다시 만든 뒤 페르소나 칩을 보면, 다시 만든 질문만 바뀌고 나머지 말투는 그대로인지.
  - 페르소나를 하나 새로 켜면 그 칩이 "없음"이고, 저녁 자동 생성(또는 그 지원자의 질문 다시 만들기) 뒤 채워지는지.
- DB: 기본 묶음(`creator_kind = 'DEFAULT'`)의 새 줄은 `persona_id` 가 NULL 이고, `creator_kind = 'PERSONA'` 줄은 `default_question_set_id` 가 있는지.

## 6. 사람이 확인할 것

- **비용과 시간**: 페르소나 다섯이면 지원자 × 면접 종류마다 LLM 호출이 다섯 번 더 든다(신입 450명 × 2 면접 종류면 하룻밤 4,500번. 말투만 바꾸는 짧은 일이고 `llm.fast` 를 쓴다). 저녁 자동 생성의 동시 수 · 시간대가 넉넉한지 사내 모델로 본다. 페르소나 묶음도 "만드는 중" 수에 들어간다.
- 사내 LLM 이 질문 수 · 꼬리질문 수를 맞춰 돌려주는지(맞추지 못하면 그 페르소나 묶음은 다시 시도 뒤 실패로 남는다). 외부에서는 fake 모델로만 확인했다.
- DB 변경 SQL 은 외부 PC 에 Oracle 이 없어 실제로 돌려 보지 못했다. 개발 DB 에서 먼저 돌린다. 유니크 인덱스를 지우고 다시 만드는 사이에는 backend 를 내려 둔다.

## 7. OpenCode 에게

- 이 설명서에 없는 파일은 고치지 않는다. 사내에서 더한 코드는 지우지 않는다.
- 끝나면 5장의 확인을 돌리고 결과를 적는다.

## 8. 남은 일

- C-5: 면접위원 화면(조 준비 · 조 면접)에 칩, 면접위원의 신입 질문 다시 만들기 · 처음 질문으로 · 그 경로와 오류 없애기, 물었음 표시를 기본 질문에 붙이기. 문서 레포 `29-question-detail-v9-plan-2026-12-15.md` 5절.
- 페르소나 묶음이 실패했을 때 관리자가 따로 다시 만들게 할지(지금은 기본 질문을 다시 만들면 따라 만든다).
