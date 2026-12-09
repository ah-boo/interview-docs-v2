# 이식 설명서 P007 — 예상 꼬리 질문만 골라 다시 만들기

> 이 문서는 외부(GitHub)에서 고친 것을 사내 레포로 옮기는 설명서다. 사내에서 OpenCode 에게 이 문서를 주고 "이 설명서대로 옮겨 줘"라고 시키면 된다.
> **사내 레포에는 외부 레포를 연결하지 않는다**(원격을 더하지 않고, 외부 레포를 받아 합치지 않는다). 변경분을 패치 파일로 내려받아 사내 레포 밖에 두고, 그 파일만 얹는다.
> 사람이 읽을 곳: 1장, 6장, 8장. OpenCode 가 따를 곳: 2 ~ 7장.

## 1. 무엇이 바뀌나

관리자 › 신입 · 경력 › 지원자 · 질문 › 지원자 팝업 › 질문 목록(목업 `6a205c7` 에 맞춤).

| | 전 | 후 |
|---|---|---|
| 고를 수 있는 것 | 질문만. 고른 질문은 그 예상 꼬리 질문도 함께 새로 만듦 | 질문과 **예상 꼬리 질문 하나하나**. 질문을 고르면 그 꼬리 질문 칸은 저절로 체크되고 끌 수 없음 |
| 꼬리 질문만 골랐을 때 | (못 고름) | 고른 꼬리 질문만 새 글로 바뀜. 질문과 고르지 않은 꼬리 질문, 사전 리포트는 그대로 |
| 고른 수 | "질문 n개 골랐습니다" | "질문 n개 · 꼬리 질문 m개 골랐습니다"(질문을 고른 꼬리 질문은 세지 않음) |
| 만드는 동안 · 끝난 뒤 | 질문에 "다시 만드는 중" · "다시 만듦" | 꼬리 질문에도 "예상 꼬리 n을 다시 만드는 중입니다" 줄 · "다시 만듦" 표시 |

- 2026-12-09 사용자 결정: "4번도 진행하자"(라 묶음 4번).
- 고르는 값: 질문은 질문 id, 꼬리 질문은 `"질문 id#f순번"`(순번은 그 질문의 `followUps[]` 에서 0부터). 같은 `questionIds` 배열에 넣는다.
- 꼬리 질문은 Agent 의 새 경로 `POST /internal/v1/briefings/follow-ups`(명세 4.1.1)로 만든다. 지원자 자료 · 페르소나는 질문 만들기와 같은 것을 보내고, 그대로 둘 꼬리 질문(`keep`)과 겹치지 않게 고른 수만큼 만든다. 모델은 사전 리포트의 예상 꼬리질문과 같다(`llm.quality`, 작업 `briefing.follow_ups_again`).
- **바뀌지 않는 것**: 면접위원 화면의 "내 질문 다시 만들기"는 `#f` 를 받지 않는다(409 그대로). 통째 다시 만들기와 사전 리포트만 다시 만들기도 그대로다.
- 바뀌는 레포: **API 명세(세 레포 복사본과 공통 문서 원본)**, **agent 코드**, **backend 코드**, **frontend 코드**. DB 는 바뀌지 않는다(새로 만든 꼬리 질문은 옮겨 적은 표시 `copiedFromQuestionId` 가 비어 있는 줄로 구분한다).

## 2. 가져올 패치

| 순서 | 얹을 사내 레포 | 저장할 파일 이름 | 내려받을 주소 |
|---|---|---|---|
| 1 | backend | `P007-backend-1.patch` | `https://github.com/ah-boo/interview-backend-v2/commit/98bb992e91c901fc734a0ae3252ddd0d535a241f.patch` |
| 2 | backend | `P007-backend-2.patch` | `https://github.com/ah-boo/interview-backend-v2/commit/5ce86a49150dc4e090ff2a9261aae2a6b12157e1.patch` |
| 3 | frontend | `P007-frontend-1.patch` | `https://github.com/ah-boo/interview-frontend-v2/commit/ec61301b2f53adf086e0c9cfb7f115c48eba5bc3.patch` |
| 4 | frontend | `P007-frontend-2.patch` | `https://github.com/ah-boo/interview-frontend-v2/commit/d8d9474992c59262de32b6630e3131f26833c7b0.patch` |
| 5 | agent | `P007-agent-1.patch` | `https://github.com/ah-boo/interview-agent-v2/commit/805ccfef71a59f235dc24c8697cb720ffa1efb06.patch` |
| 6 | agent | `P007-agent-2.patch` | `https://github.com/ah-boo/interview-agent-v2/commit/dd1ed8017361eadc4ec4d7f64211cc021b78dbca.patch` |

- 패치 1 · 3 · 5 의 제목(같다): `[API 변경] contract: 고른 예상 꼬리 질문만 다시 만들기(questionIds 의 "질문 id#f순번", questions[].followRegenerated, Agent 4.1.1 briefings/follow-ups)`. `docs/contract/api-contract.md` 한 파일만 바뀐다.
- 패치 2 의 제목: `applicant: 고른 예상 꼬리 질문만 다시 만들기`
- 패치 4 의 제목: `applicant: 지원자 팝업에서 예상 꼬리 질문도 골라 다시 만들기`
- 패치 6 의 제목: `briefing: 고른 예상 꼬리질문만 다시 만들기(POST /internal/v1/briefings/follow-ups)`
- 사내 공통 문서의 API 명세 원본(`03-api-contract.md`)도 같은 글로 고친다(4.1).
- **앞서 옮겨야 하는 설명서: P006**(그 앞의 P005 포함). P006 이 만든 "다른 스레드에서 고른 질문 다시 만들기"(`executeSelected` · `selections` · `partialRunning` · `runningIds`) 위에 꼬리 질문을 얹는다. P006 없이 얹으면 명세 세 곳과 backend 패치 2, frontend 패치 4 가 충돌한다(8장). agent 패치 6 은 P006 없이도 얹힌다.

## 3. 옮기는 순서

### 3.1 패치 내려받기 (사내 레포 밖에)

```text
curl -L -o C:\porting\P007-backend-1.patch https://github.com/ah-boo/interview-backend-v2/commit/98bb992e91c901fc734a0ae3252ddd0d535a241f.patch
curl -L -o C:\porting\P007-backend-2.patch https://github.com/ah-boo/interview-backend-v2/commit/5ce86a49150dc4e090ff2a9261aae2a6b12157e1.patch
curl -L -o C:\porting\P007-frontend-1.patch https://github.com/ah-boo/interview-frontend-v2/commit/ec61301b2f53adf086e0c9cfb7f115c48eba5bc3.patch
curl -L -o C:\porting\P007-frontend-2.patch https://github.com/ah-boo/interview-frontend-v2/commit/d8d9474992c59262de32b6630e3131f26833c7b0.patch
curl -L -o C:\porting\P007-agent-1.patch https://github.com/ah-boo/interview-agent-v2/commit/805ccfef71a59f235dc24c8697cb720ffa1efb06.patch
curl -L -o C:\porting\P007-agent-2.patch https://github.com/ah-boo/interview-agent-v2/commit/dd1ed8017361eadc4ec4d7f64211cc021b78dbca.patch
```

- 첫 줄이 `From <2장의 주소에 있는 커밋 번호>` 로 시작하는지 본다.

### 3.2 얹기

API 명세는 문서만 담은 PR 로 먼저 합친다(AGENTS.md 6장). 그래서 레포마다 명세 브랜치와 코드 브랜치를 나눈다.

backend:

```text
git switch dev
git pull
git switch -c docs/contract-picked-follow-ups
git am -3 C:\porting\P007-backend-1.patch
(이 브랜치로 [API 변경] PR 을 올려 dev 에 합친 뒤)
git switch dev
git pull
git switch -c feat/picked-follow-ups
git am -3 C:\porting\P007-backend-2.patch
```

frontend: 같은 방법으로 `P007-frontend-1.patch`(명세 브랜치) → 합친 뒤 `P007-frontend-2.patch`(코드 브랜치).

agent: 같은 방법으로 `P007-agent-1.patch`(명세 브랜치) → 합친 뒤 `P007-agent-2.patch`(코드 브랜치).

**배포 순서: agent → backend → frontend.**
- backend 가 먼저 올라가고 agent 가 예전이면, 꼬리 질문만 고른 요청이 Agent 의 404 로 실패해 그 면접 종류가 "실패"(앞의 질문을 보여 줌)가 된다. 질문만 고르는 것은 문제없다.
- frontend 가 먼저 올라가고 backend 가 예전이면, 꼬리 질문을 고른 요청이 409 `QUESTION_CHANGED`("질문이 바뀌었습니다")로 거절된다. 질문만 고르는 것은 문제없다.

### 3.3 안 맞을 때

1. 충돌 표시가 생기면: 4장의 기준으로 그 파일을 고친 뒤 `git add <고친 파일>` → `git am --continue`.
2. 패치가 아예 안 맞으면(`patch does not apply` 등): `git am --abort` 로 되돌린 뒤 4장을 보고 손으로 옮긴다. 커밋 메시지는 패치 제목에 `(외부 <커밋 앞 7자리> 를 손으로 옮김)` 을 붙인다.

## 4. 파일별 내용과 충돌 났을 때의 기준

| 레포 | 파일 | 사내에서 고쳤을 가능성 | 충돌 나면 |
|---|---|---|---|
| 세 레포 | `docs/contract/api-contract.md` | 중간 | 4.1 |
| agent | `app/schemas/internal.py`, `app/prompts/briefing.py`, `app/graphs/follow_ups_again.py`(새 파일), `app/graphs/runner.py`, `app/api/internal.py` | 중간 (사내 모델에 맞춰 프롬프트를 고쳤을 수 있다) | 4.2 |
| agent | `app/providers/fake_responses_more.py`(새 파일), `app/providers/fake_llm.py`, `tests/test_follow_ups_again.py`(새 파일), `docs/prompts.md` | 낮음 | 4.3 |
| backend | `agent/AgentClient.java` · `HttpAgentClient.java` · `FakeAgentClient.java`, `agent/dto/FollowUpRedoDtos.java`(새 파일) | 중간 (사내 Agent 호출 방식을 고쳤을 수 있다) | 4.4 |
| backend | `newgrad/NewGradGeneration.java` · `experienced/ExpGeneration.java` | 중간 | 4.5 |
| backend | `newgrad/NewGradQuestions.java` · `experienced/ExpQuestions.java`, `NewGradApplicantService.java` · `ExperiencedApplicantService.java` | 낮음 ~ 중간 | 4.6 |
| backend | `NewGradApiTest.java` | 낮음 | 4.7 |
| frontend | `components/PreparedQuestionList.vue` · `components/ApplicantQuestionDialog.vue` | 중간 | 4.8 |
| frontend | `lib/question-check.js`, `mocks/server.js` | 낮음 | 4.9 |

(backend 경로는 `src/main/java/com/interview/` 아래, 테스트는 `src/test/java/com/interview/` 아래, frontend 경로는 `src/` 아래다.)

### 4.1 API 명세 (네 곳 모두 같은 글로)

- 4장 경로 표의 `/internal/v1/briefings` 줄 다음에 `POST /internal/v1/briefings/follow-ups`(고른 예상 꼬리질문만 다시 만들기. 4.1.1) 줄.
- 4.2 앞에 4.1.1 절을 새로 둔다: 요청 `{ track, interviewType, jobTitle, candidate{profile}, persona?, questions:[{ text, intent, keep[], count }] }`, 응답 `{ questions:[{ followUps[] }], model }`(요청과 같은 순서 · 같은 수, 모자라거나 빈 배열일 수 있음, 모델 실패도 빈 배열로 200), 모델 `llm.quality` · 작업 `briefing.follow_ups_again`, 오류 401 · 400 `VALIDATION_FAILED`.
- 10.3 · 11.3 "고른 질문만 다시 만들기"의 "고른 질문(과 그 질문의 예상 꼬리 질문)만 새로 만들고 …" 문장 뒤에 `"질문 id#f순번"` 규칙과 `questions[].followRegenerated[]` 를 더한다.
- 10.3 · 11.3 의 "예상 꼬리 질문만 고르는 것은 받지 않는다(같은 409)." 를 "`"질문 id#f순번"` 의 질문이 지금 질문이 아니거나 그런 순번의 꼬리 질문이 없어도 같은 409 다." 로 바꾼다. **12장(면접위원)은 그대로 둔다.**

세 레포의 복사본과 원본이 같은 내용인지 파일 비교로 확인한다.

### 4.2 agent 새 작업

- 스키마: `FollowUpRedoQuestion`(text 1~2000자, intent, keep 최대 10, count 1~10), `FollowUpRedoRequest`(questions 1~50), `FollowUpRedoItem`, `FollowUpRedoResponse`.
- 프롬프트: `FOLLOW_UPS_AGAIN_TASK = "briefing.follow_ups_again"`, 버전 `v1`, `build_follow_ups_again(...)`. 페르소나 규칙은 사전 리포트의 예상 꼬리질문(`_FOLLOW_UPS_PERSONA_RULE`)을 같이 쓴다. 사내에서 `briefing.follow_ups` 프롬프트를 사내 모델에 맞게 고쳤으면 새 프롬프트도 같은 방향으로 고친다.
- 그래프 `follow_ups_again.py`: 블라인드 걸러내기 → 한 번 부르기(형식이 틀리면 빈 목록) → 질문마다 count 까지, 금지 항목 · 원래 질문 · keep · 이미 고른 것과 비슷한 것(`pair_similarity >= 0.9`)은 뺌.
- `runner.py` 에 `follow_ups_again()`, `internal.py` 에 경로. 모델 역할은 `llm.quality`(사전 리포트와 같은 설정을 쓴다. `config/providers.yaml` 을 고칠 것은 없다).

### 4.3 agent 가짜 응답 · 테스트 · 문서

- `fake_responses.py` 가 400줄을 넘어 새 가짜 응답은 `fake_responses_more.py` 에 두고, `fake_llm.py` 가 그 모듈을 읽어 등록한다(import 한 줄).
- `tests/test_follow_ups_again.py`: 가짜 모델로 수 · keep 피하기, 걸러내기, 모델 실패, REST 모양 · 인증 · 검증.
- `docs/prompts.md` 의 프롬프트 표에 `briefing.follow_ups_again` 줄.

### 4.4 backend Agent 호출

- `AgentClient.regenerateFollowUps(FollowUpRedoDtos.Request)`. `HttpAgentClient` 는 `/internal/v1/briefings/follow-ups` 를 질문 만들기와 같은 제한 시간(`timeouts(track).briefingSeconds`)으로 부른다. `FakeAgentClient` 는 count 만큼 정해 둔 글을 돌려준다.
- 사내에서 Agent 호출(인증 머리글, 제한 시간, 재시도)을 바꿨으면 그 방식을 그대로 따른다.

### 4.5 backend 질문 만들기 (신입 · 경력 같은 모양)

- `followUpResults`(묶음 → 바탕 질문 ID → 새 꼬리 질문 글)를 `selections` 옆에 두고, `executeSelected` 의 finally 에서 지운다.
- `run()`: 고른 것에 질문이 없으면(`hasMainPick` 이 false) 질문 만들기(`createBriefing`)를 부르지 않는다. 꼬리 질문을 골랐으면(`hasFollowUpPick`) `redoFollowUps()` 로 Agent 4.1.1 을 한 번 부른다: 질문을 고르지 않은 부모만, keep = 고르지 않은 형제, count = 고른 수. 실패하면 경고 로그만 남기고 빈 결과로 둔다.
- `saveSelected()`: 고르지 않은 질문을 옮겨 적을 때, 고른 꼬리 질문(`질문 ID#f순번`)은 받은 새 글로 새 줄을 만들고(옮겨 적은 표시 없음) `made` 를 센다. 받은 글이 모자라면 그대로 옮겨 적는다. 아무것도 새로 만들지 못하면 전처럼 실패로 적는다.

### 4.6 backend 질문 상태 · 서비스

- `NewGradQuestions` · `ExpQuestions` 의 질문 목록 만들기: 꼬리 질문마다 옮겨 적지 않은 것인지 모아 `followRegenerated[]` 로 낸다(고른 질문만 다시 만든 묶음에서만 true 가 있다).
- `validPicks(questionSetId, picked)`: 질문 id 는 그 묶음의 질문인지, `#f` 는 부모가 있고 순번이 꼬리 질문 수보다 작은지 본다.
- 두 서비스의 `regeneratePicked` 검사에서 `topIds(...).containsAll(picked)` 를 `validPicks(...)` 로 바꾼다. 면접위원 쪽 검사는 바꾸지 않는다.

### 4.7 backend 테스트

`NewGradApiTest` 의 고른 질문 다시 만들기 다음에: 없는 순번(`#f9`)은 409 `QUESTION_CHANGED`, `#f1` 만 골라 다시 만들면 질문 · 꼬리 1 은 그대로이고 꼬리 2 만 바뀌며 `followRegenerated` 가 `[false, true]`. 그 뒤의 사전 리포트만 다시 만들기 검사는 `round` 가 4, 비교할 질문 id 가 새 묶음의 것이 된다. 경력은 같은 코드라 자동 테스트를 더하지 않았다(테스트 클래스끼리 DB 를 같이 써 순서에 따라 깨지는 것을 피했다. P006 4.5).

### 4.8 `PreparedQuestionList.vue` · `ApplicantQuestionDialog.vue`

- 목록: 꼬리 질문 줄에 체크 칸(`fKey(q, i)` = `"id#fi"`), `toggle` 은 질문을 고를 때 그 꼬리 질문을 따로 고른 것을 지운다, `toggleFollow`, `followRunning`(질문이나 그 꼬리 질문이 `runningIds` 에 있으면 "다시 만드는 중" 줄), `followRegenerated[i]` 면 "다시 만듦" 표시.
- 팝업: `pickedMains` · `pickedFollows` · `pickedLabel`, `allPicked` 는 질문 기준. 확인 문구를 "질문을 골랐을 때"와 "꼬리 질문만 골랐을 때"로 나눈다.
- 색 · 선 같은 겉모양은 사내 것을 따른다.

### 4.9 `question-check.js` · `mocks/server.js`

- 누른 직후 알림: "고른 질문 n개 · 꼬리 질문 m개를 다시 만들기 시작했습니다…".
- 모의 서버: `#f` 확인(없으면 409), 꼬리 질문만 고른 질문은 정해 둔 글로 그 꼬리 질문만 바꾸고 `followRegenerated` 를 채운다. `npm run dev`(가짜 서버)와 목업에서만 쓴다.

## 5. 확인

### 5.1 명령

```text
agent: .venv/Scripts/python -m pytest
backend: ./gradlew build
frontend: npm run check
```

### 5.2 화면에서 눌러 볼 것

사내 backend + agent + frontend 를 띄우고 관리자로 로그인한다. 예상 꼬리 질문은 면접 AI(실시간 기능)를 쓰지 않는 면접 종류에만 있다.

| # | 할 것 | 기대 결과 |
|---|---|---|
| 1 | 경력 › 지원자 · 질문 › 면접일이 아직 오지 않은 지원자 › 예상 꼬리 질문이 있는 면접 종류 | 꼬리 질문마다 체크 칸 |
| 2 | 1번 질문을 고른다 | 그 꼬리 질문 칸이 저절로 체크되고 끌 수 없다. "질문 1개 골랐습니다" |
| 3 | 1번 질문을 풀고, 2번 질문의 예상 꼬리 2만 고른다 › "고른 질문 다시 만들기" › "다시 만들기" | "꼬리 질문 1개 골랐습니다", 확인 문구가 "고른 꼬리 질문 1개를 새로 만듭니다…", 그 줄에 "예상 꼬리 2를 다시 만드는 중입니다" |
| 4 | 3 이 끝날 때까지 기다린다 | 그 꼬리 질문만 바뀌고 "다시 만듦". 질문 · 다른 꼬리 질문 · 다른 질문은 그대로 |
| 5 | 질문 하나와 다른 질문의 꼬리 질문 하나를 함께 골라 다시 만든다 | "질문 1개 · 꼬리 질문 1개", 끝나면 고른 질문(과 그 꼬리 질문 모두)과 고른 꼬리 질문만 "다시 만듦" |
| 6 | 신입에서 3 · 4 | 같다 |
| 7 | 면접위원으로 로그인해 내 질문 다시 만들기 | 꼬리 질문 칸이 없고 전처럼 동작 |

## 6. 되돌리기

- 코드: `dev` 에 합치기 전이면 작업 브랜치를 지운다. 합친 뒤면 `git revert <합친 커밋>`. 명세도 되돌릴 때는 명세 PR 도 revert 해 네 곳을 같게 맞춘다.
- frontend 를 먼저, 그다음 backend, 마지막에 agent 를 되돌린다(3.2 배포 순서의 반대).
- DB 변경이 없다. 되돌리기 전에 새로 만든 꼬리 질문은 그대로 남는다("다시 만듦" 표시만 사라진다).

## 7. 옮긴 뒤 알려 줄 것

외부 작업자에게 아래를 알려 준다(파일 이름과 말로만. 사내 코드는 붙이지 않는다).

- 충돌 난 파일과, 사내 쪽에 무엇이 있어서 부딪쳤는지 한 줄씩
- 사내 실제 모델에서 꼬리 질문만 다시 만들기가 끝나기까지 걸린 시간, 새 꼬리 질문이 그대로 둔 것과 겹치거나 빠진 일이 있었는지
- 5.2 에서 기대와 다른 번호
- 이 설명서에서 틀렸거나 모자랐던 것

## 8. 외부에서 확인한 범위

- 외부 PC 에서 agent pytest(새 테스트 포함), backend `./gradlew build`(새 검사 포함), frontend `npm run check` 통과.
- 외부 로컬 가짜 서버(5174)에서 경력으로 5.2 의 1 · 3 · 4 를 봤다.
- 외부 로컬 backend + agent(가짜 모델)에서는 보지 못했다: 그날 날짜에 잠기지 않은 경력 지원자에게 예상 꼬리 질문이 없었다. 신입은 자동 테스트(backend 가짜 Agent)로, Agent 경로는 agent 자동 테스트로만 봤다. 5.2 의 2 · 5 · 6 · 7 은 보지 않았다.
- 3장 그대로 시험했다: GitHub 에서 외부 main 을 새로 받아 원격 연결을 끊은 레포를 "사내 레포"로 삼고, 패치를 레포 밖에 내려받아 `git am -3` 로 얹었다(Windows).
  - P003 → P004 → P005 → P006 → P007 순서: 모든 패치가 충돌 없이 얹혔고, 세 레포의 명세 복사본이 같은 내용이 됐다. 그 레포들에서 agent pytest, backend `./gradlew build`, frontend `npm run check` 가 통과했다.
  - P006 없이 P007 만: 명세 패치 셋, backend 패치 2, frontend 패치 4 가 충돌했다. agent 패치 6 은 얹혔다. **P006(과 그 앞의 P005)을 먼저 옮긴다.**
  - 사내 레포에서 충돌이 날지는 사내 코드에 달려 있다.
