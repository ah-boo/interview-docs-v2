# 이식 설명서 P018 — 에이전트 관리 한 화면, 질문 유형 순위 묶음 · 확인하려는 것 · 모자랄 때만

> 이 문서는 외부(GitHub)에서 고친 것을 사내 레포로 옮기는 설명서다. 사내에서 OpenCode 에게 이 문서를 주고 "이 설명서대로 옮겨 줘"라고 시키면 된다.
> **사내 레포에는 외부 레포를 연결하지 않는다**(원격을 더하지 않고, 외부 레포를 받아 합치지 않는다). 변경분을 패치 파일로 내려받아 사내 레포 밖에 두고, 그 파일만 얹는다.
> 규칙: [README.md](README.md). 사람이 읽을 곳: 1장, 6장, 8장. OpenCode 가 따를 곳: 2 ~ 7장.

## 1. 무엇이 바뀌나

에이전트 관리를 참고 목업(v9 · 목업 레포 12/14)의 한 화면으로 바꾸고, 질문 유형에 12/14 DB 설계(목업 `docs/20261214/agent.md`)의 값 넷을 더한다. 근거: 2026-12-14 사용자 결정.

- "먼저 에이전트 관리 부분을 수정하는게 맞겠어. 그래야지 다른데 사용할때 문제가 없을꺼 같아."
- 차이 목록을 보고 "1번 전부": 한 화면, 지원자 정보 항목 패널, 질문 유형 새 값, DB 정리, 생성 흐름 반영.

| | 전 | 후 |
|---|---|---|
| 화면 | 목록 페이지 → 상세 페이지(머리 + 탭) | 한 화면: 구분(신입 · 경력) → 유형 칩 → 면접 종류 탭 → 아래 탭(질문 유형 · 생성 설정 · 꼬리 질문 · 리포트) |
| 질문 유형 고치기 | 대화 상자 | 왼쪽 우선순위 목록 + 가운데 폼 + 오른쪽 지원자 정보 항목 패널(누르면 커서 자리에 「지원자 정보.항목」), 아래 저장 막대 |
| 우선순위 | 한 줄에 한 순위 | **순위 묶음**: "위와 묶기 · 떼기"로 같은 순위에 여럿. 묶음 이름(예 경험 심층형) |
| 질문 유형 새 값 | - | 확인하려는 것(purpose), 순위(rank), 묶음 이름(group), 모자랄 때만(onlyFill) |
| 질문 고르는 차례(신입 확인할 점) | 질문 유형 순서 | 모자랄 때만이 아닌 것을 순위 순으로(같은 순위 안에서는 지원서와 관련이 큰 것부터), 모자랄 때만은 맨 뒤. 확인할 점은 purpose 를 보고 쓴다 |
| 모자랄 때 | (규칙 글) "그래도 모자라면 더 만들어 채웁니다" | "그래도 모자라면 모자란 채로 둡니다(확인할 점 하나에 질문 하나)" |
| 옛 주소 `/agent/{id}` | 상세 페이지 | `/agent?id=…&sub=…` 로 넘긴다(즐겨찾기 깨지지 않음) |

![전 - 목록 페이지](img/P018-before-list.png)
![후 - 신입 · 공채 인성 면접 v9 견본(실제 backend)](img/P018-v9-newgrad-personality.png)
![후 - 경력 · 기업경력 인성 면접 v9 견본(실제 backend. 2순위 "경험 심층형" 6개)](img/P018-v9-career-personality.png)
![후 - 순위 묶음 · 모자랄 때만을 손으로 고친 모습(실제 backend)](img/P018-api-types.png)
![후 - 생성 설정(실제 backend. 마지막 저장)](img/P018-api-setting.png)
![후 - 생성 설정(가짜 서버)](img/P018-after-setting.png)

- 바뀌는 레포: **넷 모두**.
  - API 명세: 4.1(`questionSetting.types[]` 에 purpose · rank · group · onlyFill, 확인할 점 차례), 7절(질문 유형 값 넷, 순서 저장의 `ranks`, 검사 · 길이, `Agent.order` 셈)
  - backend: 질문 유형 · 에이전트 · 생성 설정 엔티티, 순서 · 순위 저장, 묶음 이름 맞추기, 확인할 점 저장 차례
  - agent: 질문 유형 설정 값 넷, 확인할 점 · 질문 지시문, 확인할 점 차례
  - frontend: 한 화면 에이전트 관리, 가짜 서버
- **DB 변경 있음**: `db/oracle/changes/20261214_agent_question_type_rank.sql`(칸 다섯 더함, 칸 여섯 지움). 아래 3장 순서대로 backend 보다 먼저 돌린다.
- **견본 데이터(로컬 · 가짜 서버)를 v9 로**(2026-12-14 사용자 "샘플 데이터를 v9 기준으로 만들자"): 참고 목업 v9 의 질문 유형 데이터와 같다.
  - 신입 인성(공채 · 인턴 · 장학생 같음) 5개: 1 필수 확인 · 2 자기소개서 연계형 · 3 이력 확인형 · 4 주요 경험 확인형 · 5 취미 · 특기 확인형(모자랄 때만).
  - 신입 직무 2개: 1 직무 필수 지식 검증형(모든 지원자) · 2 학업 · 연구 · 프로젝트 경험 검증형.
  - 경력 인성(네 유형 같음) 18개: 1 필수 확인 사항 · 2 경험 심층형 6개 · 3 이력 확인형 11개.
  - 경력 직무는 전과 같다(v9 와 같음. 확인하려는 것은 v9 처럼 비어 있다).
  - backend 는 `local` 프로필에서 `app.seed.question-types: true` 이고 질문 유형 표가 비어 있을 때만 `src/main/resources/seed/question-types.json` 을 넣는다(`LocalSeedRunner`). 테스트(`application-test.yml`)는 false. 표에 바로 쓰지 않고 화면과 같은 검사(`QuestionPrepService.addType` → `order`)를 거친다. 검사에 걸린 에이전트는 넣지 않고 경고만 남긴다(`LocalSeedRunnerTest`). **사내 개발 · 운영 DB 에는 넣지 않는다.**
  - v9 의 "직무 필수 지식 목록"(knowledge 표시)은 화면이 없어 옮기지 않았다.
- 그대로 두는 것:
  - API 응답 모양(`Agent.order` · `everUsed` · `banAt` · `savedAt` 은 그대로 온다. 값을 셈하는 곳만 바뀜).
  - 경력의 질문 만들기(옛 흐름)는 지시문에 순위 · 모자랄 때만 규칙만 더했다.
- 12/14 DB 설계와 다른 점:
  - **`agent.has_been_enabled` 는 남긴다.** 신입 질문 · 경력 일정 화면이 "한 번이라도 쓴 면접 종류"를 보이는 데 쓴다(`NewGradQuestions` · `ExpQuestions` · `ExpSchedule` · `ExpScheduleList`).
  - v9 의 "첫 질문 추천" 은 넣지 않았다(규칙 글에서도 뺌).
  - 면접 종류 이름 고치기 · 코드 · 지우기는 면접 종류 막대에 그대로 둔다(개발 화면 유지).

## 2. 가져올 패치

순서대로 얹는다. 각 레포에서 **API 명세 커밋이 먼저**, 코드 커밋이 다음이다.

| 순서 | 얹을 사내 레포 | 저장할 파일 이름 | 내려받을 주소 |
|---|---|---|---|
| 1 | backend | `P018-backend-1.patch` | `https://github.com/ah-boo/interview-backend-v2/commit/d752a0fabac4b69a080ca9a4af5bd87186a0460a.patch` |
| 2 | backend | `P018-backend-2.patch` | `https://github.com/ah-boo/interview-backend-v2/commit/9244558eda02c97ba737250d0f9003517c4ae809.patch` |
| 3 | agent | `P018-agent-1.patch` | `https://github.com/ah-boo/interview-agent-v2/commit/58fa403bbb32aa2d42161aab628efc3ab644816b.patch` |
| 4 | agent | `P018-agent-2.patch` | `https://github.com/ah-boo/interview-agent-v2/commit/9a74a862ef5524db33e57d0ad56e12424ebda86b.patch` |
| 5 | frontend | `P018-frontend-1.patch` | `https://github.com/ah-boo/interview-frontend-v2/commit/b6c957e1510f1be696bbd12df48e3d689b6a595f.patch` |
| 6 | frontend | `P018-frontend-2.patch` | `https://github.com/ah-boo/interview-frontend-v2/commit/5a4dccbf85328cfe1718259c19f0d02cbeb83ff0.patch` |

- 외부 커밋(외부 main): backend `d752a0f` · `9244558`, agent `58fa403` · `9a74a86`, frontend `b6c957e` · `5a4dccb`.
- `-1` 은 `[API 변경] contract:` 커밋(API 명세 파일 하나), `-2` 는 코드 커밋이다. 문서 레포의 `03-api-contract.md` 도 같은 내용으로 바뀐다.
- 앞서 옮겨야 하는 설명서: **P017**(같은 `NewGradGeneration.java` · `FakeAgentClient.java` · `briefing_kind.py`).

## 3. 옮기는 순서

1. 패치 여섯 개를 `C:\porting\` 에 내려받는다(2장의 주소. `curl -L -o C:\porting\<파일 이름> <주소>`). 첫 줄이 `From <해시>` 인지 본다.
2. 레포마다 `git switch dev` → `git pull` → `git switch -c feat/agent-one-screen` → `git am -3 C:\porting\P018-<레포>-1.patch C:\porting\P018-<레포>-2.patch`.
3. **DB 변경(개발 DB → 운영 DB 순서, backend 를 올리기 전에)**:
   - 파일: backend 레포 `db/oracle/changes/20261214_agent_question_type_rank.sql`
   - 개발 DB 는 파일 안의 `prefix := ''` 를 `'DEV_'` 로 바꿔 돌린다. 운영 DB 는 빈 값 그대로.
   - 돌린 뒤 출력에 "칸 더함"(다섯) · "칸 지움"(여섯) · "제약 더함"(셋) · "인덱스 더함"(둘)이 보이는지 본다. 다시 돌리면 아무것도 하지 않는다.
   - "알림: 면접 종류 n개의 차례가 바뀝니다" 가 나오면, 에이전트 관리에서 면접 종류 탭 차례를 본다(이제 더한 순서 = 에이전트 ID 순이다).
   - [DB-CHANGES.md](DB-CHANGES.md) 의 P018 줄 "사내 적용" 칸을 채운다.
4. agent → backend → frontend 순서로 올린다. agent 가 옛 판이어도 새 값 넷을 모르는 채로 넘어간다(그 경우 확인할 점 차례는 backend 가 순위 · 모자랄 때만으로 다시 둔다).

**안 맞을 때**: 충돌 표시가 생기면 4장의 기준으로 고친 뒤 `git add <파일>` → `git am --continue`. 아예 안 맞으면 `git am --abort` 하고 4장을 보고 손으로 옮긴다(커밋 제목 끝에 `(외부 <해시> 를 손으로 옮김)`).

## 4. 파일별 내용과 충돌 났을 때의 기준

### backend

| 파일 | 사내에서 고쳤을 가능성 | 충돌 나면 |
|---|---|---|
| `agentconfig/QuestionType.java` | 낮음 | `priority_order` → `sort_order` · `priority_rank` · `group_name` · `purpose` · `is_fill_only`, 인덱스 `question_type_agent_id_sort_order_index` |
| `agentconfig/Agent.java` · `AgentRepository.java` · `Agents.java` · `AgentConfigDefaults.java` | 낮음 | `sort_order` 를 없애고 유형 안의 순서는 에이전트 ID 순. 찾기 메서드 `findByApplicantTypeAndDeletedFalseOrderByIdAsc` |
| `agentconfig/QuestionGenerationSetting.java` | 낮음 | 저장 칸 넷 없앰, `isUntouched()`(수정아이디가 SYSTEM) |
| `agentconfig/QuestionPrepService.java` | 중간 | 더하기 · 가져오기는 맨 아래 새 순위, 순서 저장의 `ranks` 검사와 묶음 이름 맞추기, 지우기 뒤 순서 · 순위 다시 매기기, 고친 줄의 묶음 이름을 같은 순위에 적기, `findFor` 에 값 넷 |
| `agentconfig/AgentConfigService.java` · `AgentConfigDtos.java` · `agent/dto/AgentDtos.java` | 낮음 | `Agent.order` 셈, DTO 값 넷 |
| `newgrad/NewGradGeneration.java` | 중간 | `saveKindReport` 가 확인할 점을 Agent 가 준 차례로 저장(확인할 점 없는 칸은 뒤) |
| `agent/FakeAgentClient.java` · `seed/LocalSeedRunner.java` · `resources/seed/question-types.json` · `application-local.yml` · 테스트 `application-test.yml` | 낮음 | 가짜 확인할 점 차례, 찾기 메서드 이름, 로컬 견본 질문 유형(v9). 사내에서 로컬 견본을 고쳤으면 사내 것을 남긴다 |
| `db/oracle/schema.sql` · `design-constraints.sql` · `docs/db-v2/20261204/agent-db.sql` · `docs/erd.md` | 낮음 | 다시 만든 것. 충돌 나면 외부 것을 쓴 뒤 `./gradlew generateOracleSchema generateDesignConstraints` |

### agent

| 파일 | 충돌 나면 |
|---|---|
| `app/schemas/internal.py` | `QuestionTypeSetting` 에 `purpose` · `rank` · `group` · `only_fill` 만 더한다 |
| `app/prompts/briefing.py` · `briefing_kind.py` | 질문 유형 규칙 · 확인할 점 규칙에 순위 · 모자랄 때만 · purpose 줄을 더한다 |
| `app/graphs/briefing_kind.py` | `_pick_order` 더함, `check_points` · `questions` 가 그 차례를 쓴다 |

### frontend

| 파일 | 충돌 나면 |
|---|---|
| `features/agent/AgentPage.vue` · `AgentKindBar.vue` · `AgentQuestionTab.vue` · `QuestionTypeForm.vue` · `SaveBar.vue` | 새 파일 |
| `features/agent/AgentListPage.vue` · `AgentDetailPage.vue` · `AgentHead.vue` · `AgentPrepTab.vue` · `QuestionTypeDialog.vue` | 지운다. 사내에서 고친 것이 있으면 새 파일의 같은 자리에 옮긴다 |
| `router/index.js` | `/agent` 는 `AgentPage`, `/agent/:id` 는 넘기기 |
| `lib/unsaved.js` · `api/index.js` · `mocks/*` | `allow(to)` 선택값, `orderQuestionTypes(id, ids, ranks)`, 가짜 서버 규칙, `mocks/question-types.js` 의 v9 견본 |

## 5. 확인

- backend: `./gradlew cleanTest build`(새 테스트 `questionTypesHaveRankGroupsPurposeAndFillOnly`, 생성 테스트의 모자랄 때만 차례).
- agent: `pytest`(새 테스트 `test_check_points_follow_rank_groups_and_fill_only`).
- frontend: `npm run check`.
- 화면: 에이전트 관리 → 신입 · 공채 → 인성 면접 → 질문 유형에서 "위와 묶기" → 저장 → 다시 열어 같은 순위로 보이는지. 생성 설정 저장 뒤 "마지막 저장" 이 보이는지.

## 6. 사람이 확인할 것

- DB 변경 SQL 은 외부 PC 에 Oracle 이 없어 실제로 돌려 보지 못했다. 개발 DB 에서 먼저 돌린다.
- 면접 종류 탭 차례가 바뀌었는지(3장 3의 알림).

## 7. OpenCode 에게

- 이 설명서에 없는 파일은 고치지 않는다. 사내에서 더한 코드는 지우지 않는다.
- 끝나면 5장의 확인을 돌리고 결과를 적는다.

## 8. 남은 일

- 신입 페르소나별 질문(생성 4단계 ④).
- 경력의 질문 만들기를 확인할 점 흐름으로 바꿀지(지금은 옛 흐름 + 순위 규칙).
