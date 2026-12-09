# 이식 설명서 P006 — 고른 질문 다시 만들기를 기다리지 않는다("다시 만드는 중")

> 이 문서는 외부(GitHub)에서 고친 것을 사내 레포로 옮기는 설명서다. 사내에서 OpenCode 에게 이 문서를 주고 "이 설명서대로 옮겨 줘"라고 시키면 된다.
> **사내 레포에는 외부 레포를 연결하지 않는다**(원격을 더하지 않고, 외부 레포를 받아 합치지 않는다). 변경분을 패치 파일로 내려받아 사내 레포 밖에 두고, 그 파일만 얹는다.
> 사람이 읽을 곳: 1장, 6장, 8장. OpenCode 가 따를 곳: 2 ~ 7장.

## 1. 무엇이 바뀌나

관리자 › 신입 · 경력 › 지원자 · 질문 › 지원자 팝업 › 질문을 골라 "고른 질문 다시 만들기"(목업 `6a205c7` 에 맞춤).

| | 전 | 후 |
|---|---|---|
| 누른 뒤 | 서버가 요청 안에서 Agent 를 불러 다 만들 때까지 기다림. 단추가 "다시 만드는 중…"으로 멈춰 있음 | 서버가 접수만 하고 바로 돌려줌 |
| 만드는 동안 | (기다림) | 앞의 질문이 그대로 보이고 "고른 질문을 다시 만드는 중입니다. 끝나면 저절로 바뀝니다." 한 줄. 고른 질문에 "다시 만드는 중" 배지. 체크 칸은 잠시 없어짐. 팝업을 닫거나 다른 지원자로 넘겨도 됨 |
| 끝나면 | 응답으로 바뀐 질문 | 5초마다 다시 읽어 바뀐 질문("다시 만듦")을 보이고 "고른 질문을 다시 만들었습니다…" 알림 |
| 못 만들면 | 502 `REGEN_FAILED` 오류 알림 | 그 면접 종류가 "실패"(앞의 질문을 보여 줌)가 되고 실패 알림 |

- 까닭: 사내 실제 모델이 느리면 요청이 수십 초 멈춰 보이고, 요청 제한 시간에 걸릴 수 있다.
- 2026-12-09 사용자 결정: "5번 부터 하자"(라 묶음 5번).
- **바뀌지 않는 것**: 면접위원 화면의 "내 질문 다시 만들기"(고른 질문 포함)는 지금처럼 요청 안에서 만든다. 4번(예상 꼬리 질문만 골라 다시 만들기)은 아직 없다.
- 팝업을 닫았다 다시 열면 어느 질문을 골랐는지는 보이지 않고 위의 한 줄만 보인다(서버가 그 정보를 주지 않는다).
- 바뀌는 레포: **API 명세(세 레포 복사본과 공통 문서 원본)**, **backend 코드**, **frontend 코드**. agent 코드와 DB 는 바뀌지 않는다.

## 2. 가져올 패치

| 순서 | 얹을 사내 레포 | 저장할 파일 이름 | 내려받을 주소 |
|---|---|---|---|
| 1 | backend | `P006-backend-1.patch` | `https://github.com/ah-boo/interview-backend-v2/commit/24c753cb6b5b96f9a1bdde9ed98254b9a9bd9ea5.patch` |
| 2 | backend | `P006-backend-2.patch` | `https://github.com/ah-boo/interview-backend-v2/commit/9522e02795d50ec7aa09aeb8d336e7c87e74f1b4.patch` |
| 3 | frontend | `P006-frontend-1.patch` | `https://github.com/ah-boo/interview-frontend-v2/commit/60bc56defcfe06a9fe933b50658d7b3d274ca617.patch` |
| 4 | frontend | `P006-frontend-2.patch` | `https://github.com/ah-boo/interview-frontend-v2/commit/9e1800e44c296ff77a1a44a86d53639521d423b8.patch` |
| 5 | agent | `P006-agent-1.patch` | `https://github.com/ah-boo/interview-agent-v2/commit/ab31ecef095d5db66ea9bab7093fb63e65738755.patch` |

- 패치 1 · 3 · 5 의 제목(같다): `[API 변경] contract: 고른 질문만 다시 만들기를 기다리지 않는다(interviews[].partialRunning, 관리자 팝업의 REGEN_FAILED 없앰)`. `docs/contract/api-contract.md` 한 파일만 바뀐다.
- 패치 2 의 제목: `applicant: 고른 질문만 다시 만들기를 다른 스레드에서 돌리고 바로 돌려준다`
- 패치 4 의 제목: `applicant: 고른 질문 다시 만들기를 기다리지 않고 "다시 만드는 중"으로 보임`
- 사내 공통 문서의 API 명세 원본(`03-api-contract.md`)도 같은 글로 고친다(4.1).
- **앞서 옮겨야 하는 설명서: P005.** P005 가 고친 명세 문단과 팝업 · `question-check.js` · `mocks/server.js` 의 같은 줄을 이어서 고친다. P005 없이 얹으면 명세 세 곳과 frontend 패치 4 가 충돌한다(8장). backend 패치 2 는 P005 없이도 얹힌다.

## 3. 옮기는 순서

### 3.1 패치 내려받기 (사내 레포 밖에)

```text
curl -L -o C:\porting\P006-backend-1.patch https://github.com/ah-boo/interview-backend-v2/commit/24c753cb6b5b96f9a1bdde9ed98254b9a9bd9ea5.patch
curl -L -o C:\porting\P006-backend-2.patch https://github.com/ah-boo/interview-backend-v2/commit/9522e02795d50ec7aa09aeb8d336e7c87e74f1b4.patch
curl -L -o C:\porting\P006-frontend-1.patch https://github.com/ah-boo/interview-frontend-v2/commit/60bc56defcfe06a9fe933b50658d7b3d274ca617.patch
curl -L -o C:\porting\P006-frontend-2.patch https://github.com/ah-boo/interview-frontend-v2/commit/9e1800e44c296ff77a1a44a86d53639521d423b8.patch
curl -L -o C:\porting\P006-agent-1.patch https://github.com/ah-boo/interview-agent-v2/commit/ab31ecef095d5db66ea9bab7093fb63e65738755.patch
```

- 첫 줄이 `From <2장의 주소에 있는 커밋 번호>` 로 시작하는지 본다.

### 3.2 얹기

API 명세는 문서만 담은 PR 로 먼저 합친다(AGENTS.md 6장). 그래서 레포마다 명세 브랜치와 코드 브랜치를 나눈다.

backend:

```text
git switch dev
git pull
git switch -c docs/contract-picked-regenerate-background
git am -3 C:\porting\P006-backend-1.patch
(이 브랜치로 [API 변경] PR 을 올려 dev 에 합친 뒤)
git switch dev
git pull
git switch -c feat/picked-regenerate-background
git am -3 C:\porting\P006-backend-2.patch
```

frontend: 같은 방법으로 `P006-frontend-1.patch`(명세 브랜치) → 합친 뒤 `P006-frontend-2.patch`(코드 브랜치).

agent: `git switch dev` → `git pull` → `git switch -c docs/contract-picked-regenerate-background` → `git am -3 C:\porting\P006-agent-1.patch`. 코드 브랜치가 없다.

**백엔드와 화면을 같은 날 배포한다.** 백엔드만 먼저 올라가면 예전 화면은 응답을 "끝난 모습"으로 알고 "다시 만들었습니다"를 바로 띄운다(실제로는 몇 초 뒤에 바뀐다). 화면만 먼저 올라가면 예전처럼 기다린 뒤에 바뀌므로 문제는 없다. 그래서 순서를 정해야 하면 **화면을 먼저** 올린다.

### 3.3 안 맞을 때

1. 충돌 표시가 생기면: 4장의 기준으로 그 파일을 고친 뒤 `git add <고친 파일>` → `git am --continue`.
2. 패치가 아예 안 맞으면(`patch does not apply` 등): `git am --abort` 로 되돌린 뒤 4장을 보고 손으로 옮긴다. 커밋 메시지는 패치 제목에 `(외부 <커밋 앞 7자리> 를 손으로 옮김)` 을 붙인다.

## 4. 파일별 내용과 충돌 났을 때의 기준

| 레포 | 파일 | 사내에서 고쳤을 가능성 | 충돌 나면 |
|---|---|---|---|
| 세 레포 | `docs/contract/api-contract.md` | 중간 | 4.1 |
| backend | `newgrad/NewGradGeneration.java` · `NewGradGenerationRunner.java`, `experienced/ExpGeneration.java` · `ExpGenerationRunner.java` | 중간 (사내 모델 호출 · 스레드풀을 고쳤을 수 있다) | 4.2 |
| backend | `newgrad/NewGradQuestions.java` · `experienced/ExpQuestions.java` | 낮음 ~ 중간 | 4.3 |
| backend | `newgrad/NewGradApplicantService.java` · `experienced/ExperiencedApplicantService.java` | 낮음 | 4.4 |
| backend | `NewGradApiTest.java` · `ExperiencedMyApiTest.java` | 낮음 | 4.5 |
| frontend | `components/ApplicantQuestionDialog.vue` · `components/PreparedQuestionList.vue` | 중간 | 4.6 |
| frontend | `lib/question-check.js` | 낮음 | 4.7 |
| frontend | `mocks/server.js` | 낮음 | 4.8 |

(backend 경로는 `src/main/java/com/interview/` 아래, 테스트는 `src/test/java/com/interview/` 아래, frontend 경로는 `src/` 아래다.)

### 4.1 API 명세 (네 곳 모두 같은 글로)

- 10.2 질문 상태 설명의 `showingPrevious` 줄 다음에 `partialRunning`(2026-12-09 더함. 지원자 팝업의 `interviews[]` 에만): 고른 질문만 다시 만드는 중. 그동안 `status` · `questions[]` 는 지금 쓰는 질문의 것. 어느 질문을 골랐는지는 주지 않는다(화면이 기억한다).
- 10.3 "고른 질문만 다시 만들기"의 "요청 안에서 Agent 를 부르고 … 끝난 모습을 돌려준다" 줄을 바꾼다: 기다리지 않고 접수한 뒤의 지원자 팝업을 돌려준다(`partialRunning: true`, 앞의 질문 그대로, `RUNNING` 이 아님). 다 만들면 새 묶음이 지금 쓰는 것이 되고 `partialRunning` 이 `false`. `round` 는 접수할 때 1 오른다. 만드는 동안 그 면접 종류의 다시 만들기는 409 `QUESTION_RUNNING`, 사전 리포트만 다시 만들기는 막지 않는다.
- 10.3 · 11.3 의 "가져올 것이 없으면 502 `REGEN_FAILED`" 줄: 만들지 못하면 그 면접 종류가 `FAILED` · `showingPrevious: true` 가 되고 앞의 질문이 그대로 쓰인다(다시 시도하지 않는다).
- 11.3 경력: "10.3 과 같다. 다 만들면 우리 면접의 질문으로도 옮겨 적는다".
- 10.3 · 11.3 오류 표의 `REGEN_FAILED` 줄: "2026-12-09 부터 쓰지 않는다"로 바꾼다. **12장(면접위원)의 `REGEN_FAILED` 는 그대로 둔다.**

세 레포의 복사본과 원본이 같은 내용인지 파일 비교로 확인한다.

### 4.2 backend 질문 만들기 (신입 · 경력 같은 모양)

- `regenerateSelectedDefault(...)`: 묶음(만드는 중, 범위 `SELECTED`, `lastAttemptedAt` = 지금)을 저장하고, 고른 질문 ID 를 메모리(`selections`)에 둔 뒤 `runner.runSelected(setId)` 로 맡기고 바로 돌아온다. 맡기지 못하면(스레드풀이 가득) 그 묶음을 실패로 적는다.
- `executeSelected(setId)`: 다른 스레드에서 `run(setId, false)` 를 돌린다. 예외가 나면 실패로 적고, 끝나면 `working` · `selections` 에서 지운다. 실패로 적는 일은 `failSelected` 하나로 모았다.
- `prepare()`: 범위가 `SELECTED` 인 묶음은 만드는 중인 사전 리포트를 기다리지 않는다(지금 쓰는 리포트로 만든다. 전에는 기다리다 멈출 수 있었다).
- `kickWaitingSets()`: 사전 리포트가 끝났을 때 돌리는 "기다리던 묶음"에서 `SELECTED` 를 뺀다.
- `sweep()`: 멈춘 `SELECTED` 묶음은 다시 시도하지 않고 실패로 적는다(고른 질문 ID 가 메모리에만 있어 서버가 다시 뜨면 없다).
- `*GenerationRunner.java`: `@Async(JobConfig.EXECUTOR) runSelected(setId)` 를 더한다. 질문 만들기와 같은 스레드풀이다.
- 사내에서 스레드풀 크기 · 모델 호출 방식을 바꿨으면 그대로 두고, 위의 흐름만 맞춘다. **서버가 여러 대**여도 동작한다(만드는 중인지는 DB 의 묶음 상태로 본다). 다만 서버가 멈추면 그 묶음은 멈춘 줄 확인(`stale-minutes` 뒤)에서 실패가 된다.

### 4.3 backend 질문 상태 (`NewGradQuestions` · `ExpQuestions`)

- `QSet` 에 `partialRunning` 을 더하고 `inFlight()` 가 그것도 본다(그동안 통째 · 고른 질문 다시 만들기, 저녁 자동 생성이 건너뛴다).
- 상태를 정하는 곳: 가장 최근 묶음이 `RUNNING` 이고 범위가 `SELECTED` 이며 지금 쓰는 묶음이 있으면 `partialRunning = true`, `status` · `reason` 은 지금 쓰는 묶음의 것.
- `detail(QSet)` 에 `partialRunning` 을 넣는다.

### 4.4 backend 서비스

`regeneratePicked(...)` 에서 "다 만든 묶음이 아니면 502 `REGEN_FAILED`" 를 지우고, 시작만 한 뒤 지원자 팝업을 돌려준다. 검사(400 `VALIDATION`, 409 `QUESTION_CHANGED` · `QUESTION_RUNNING` · 잠김)는 그대로다.

### 4.5 backend 테스트

- `NewGradApiTest`: 고른 질문 다시 만들기의 응답이 `OK` 이고 질문 수가 그대로인지 본 뒤, `partialRunning` 이 풀리고 고른 질문이 "다시 만듦"이 될 때까지 기다린다.
- `ExperiencedMyApiTest` 의 관리자 부분: 같은 방식으로 기다린 뒤 면접위원 쪽으로 옮겨 적혔는지 본다.
- 테스트들은 DB 를 같이 쓴다. 같은 지원자의 질문을 바꾸는 검사를 다른 테스트 클래스에 더하면 순서에 따라 깨진다(외부에서 겪었다).

### 4.6 `ApplicantQuestionDialog.vue` · `PreparedQuestionList.vue`

- 팝업: `runningPicks`(면접 종류 → 고른 질문 id. 지원자가 바뀌면 비운다), `partialRunning`, `partialIds`. 고르기 · 통째 다시 만들기 단추 · `briefChanged` 줄은 `partialRunning` 동안 감춘다. 생성 결과 줄에 "고른 질문을 다시 만드는 중입니다. 끝나면 저절로 바뀝니다.".
- 목록: `runningIds` prop. 그 질문에 "다시 만드는 중" 배지(아니면 전처럼 "다시 만듦").
- 색 · 선 같은 겉모양은 사내 것을 따른다.

### 4.7 `question-check.js`

- `partialRunning()`(열린 지원자의 면접 종류 가운데 하나라도) 동안 5초마다 다시 읽는다. 끝나면 실패(`FAILED` 이고 `showingPrevious`)면 실패 알림, 아니면 "고른 질문을 다시 만들었습니다…" 알림.
- 누른 직후 알림은 "고른 질문 n개를 다시 만들기 시작했습니다. 끝나면 저절로 바뀝니다.".
- 다른 지원자를 열면 끝남 알림을 띄우지 않는다.

### 4.8 `mocks/server.js`

`partialJobs`(3초 뒤에 끝남), `questionSet()` 이 끝난 것을 지금 쓰는 질문으로 옮기고 `partialRunning` 을 붙인다. 만드는 동안 다시 만들기는 409. 두 경로의 `await wait(1200)` 을 뺐다. `npm run dev`(가짜 서버)와 목업에서만 쓴다.

## 5. 확인

### 5.1 명령

```text
backend: ./gradlew build
frontend: npm run check
```

agent 는 문서만 바뀌므로 명령이 필요 없다.

### 5.2 화면에서 눌러 볼 것

사내 backend + agent + frontend 를 띄우고 관리자로 로그인한다.

| # | 할 것 | 기대 결과 |
|---|---|---|
| 1 | 경력 › 지원자 · 질문 › 면접일이 아직 오지 않은 지원자 › 정상인 면접 종류 › 질문 하나를 골라 "고른 질문 다시 만들기" › "다시 만들기" | 바로 돌아오고, 앞의 질문이 그대로 보인 채 "고른 질문을 다시 만드는 중입니다" 한 줄과 고른 질문의 "다시 만드는 중" 배지 |
| 2 | 1 이 끝날 때까지 기다린다 | 고른 질문만 바뀌고 "다시 만듦", 알림. 나머지 질문은 그대로 |
| 3 | 1 을 다시 하고, 만드는 동안 팝업을 닫았다 다시 연다 | 위의 한 줄만 보이고(배지 없음), 끝나면 바뀐다 |
| 4 | 1 을 다시 하고, 만드는 동안 다른 지원자로 넘긴다 | 넘긴 지원자는 그대로이고 엉뚱한 알림이 없다 |
| 5 | 신입에서 1 · 2 | 같다 |
| 6 | (가능하면) Agent 를 끄고 1 | 잠시 뒤 그 면접 종류가 "실패"(앞의 질문을 보여 줌)와 실패 알림 |

## 6. 되돌리기

- 코드: `dev` 에 합치기 전이면 작업 브랜치를 지운다. 합친 뒤면 `git revert <합친 커밋>`. 명세도 되돌릴 때는 명세 PR 도 revert 해 네 곳을 같게 맞춘다.
- 백엔드와 화면을 함께 되돌린다(3.2 의 배포 순서와 같은 까닭).
- DB 변경이 없다. 되돌리기 전에 만들어진 질문은 그대로 남는다.

## 7. 옮긴 뒤 알려 줄 것

외부 작업자에게 아래를 알려 준다(파일 이름과 말로만. 사내 코드는 붙이지 않는다).

- 충돌 난 파일과, 사내 쪽에 무엇이 있어서 부딪쳤는지 한 줄씩
- 사내 실제 모델에서 고른 질문 다시 만들기가 끝나기까지 걸린 시간
- 5.2 에서 기대와 다른 번호
- 이 설명서에서 틀렸거나 모자랐던 것

## 8. 외부에서 확인한 범위

- 외부 PC 에서 backend `./gradlew build`(새 검사 포함), frontend `npm run check` 통과.
- 외부 로컬 가짜 서버(5174)에서 경력으로 5.2 의 1 · 2 를 봤다.
- 외부 로컬 backend + agent(가짜 모델)에서 경력으로 봤다: 응답이 0.1초 만에 왔고 `partialRunning: true` · 앞의 질문 그대로였다. 만드는 동안 한 번 더 보내면 409 `QUESTION_RUNNING`. 끝난 뒤 고른 질문만 바뀌고(`regenerated: true`) 나머지는 그대로였다. 신입은 자동 테스트로만 봤다. 5.2 의 3 · 4 · 6 은 보지 않았다.
- 3장 그대로 시험했다: GitHub 에서 외부 main 을 새로 받아 원격 연결을 끊은 레포를 "사내 레포"로 삼고, 패치를 레포 밖에 내려받아 `git am -3` 로 얹었다(Windows).
  - P003 → P004 → P005 → P006 순서: 모든 패치가 충돌 없이 얹혔고, 세 레포의 명세 복사본이 같은 내용이 됐다. 그 backend 에서 `./gradlew build` 가 통과했다.
  - P005 없이 P006 만: 명세 패치 셋(같은 문단을 P005 가 고쳤다)과 frontend 패치 4(`ApplicantQuestionDialog.vue` · `question-check.js` · `mocks/server.js`)가 충돌했다. backend 패치 2 는 얹혔다. **P005 를 먼저 옮긴다.**
  - 사내 레포에서 충돌이 날지는 사내 코드에 달려 있다.
