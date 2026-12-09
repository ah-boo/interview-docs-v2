# 이식 설명서 P005 — 지원자 팝업에서 사전 리포트만 다시 만들기, "전체 다시 만들기" 없앰

> 이 문서는 외부(GitHub)에서 고친 것을 사내 레포로 옮기는 설명서다. 사내에서 OpenCode 에게 이 문서를 주고 "이 설명서대로 옮겨 줘"라고 시키면 된다.
> **사내 레포에는 외부 레포를 연결하지 않는다**(원격을 더하지 않고, 외부 레포를 받아 합치지 않는다). 변경분을 패치 파일로 내려받아 사내 레포 밖에 두고, 그 파일만 얹는다.
> 사람이 읽을 곳: 1장, 6장, 8장. OpenCode 가 따를 곳: 2 ~ 7장.

## 1. 무엇이 바뀌나

관리자 › 신입 · 경력 › 지원자 · 질문 › 지원자 팝업(목업 `6a205c7` 에 맞춤).

| 곳 | 전 | 후 |
|---|---|---|
| 사전 리포트 카드 머리 | 다시 만든 때만 적힘 | **"사전 리포트 다시 만들기"** 단추. 누르면 "사전 리포트를 새로 만듭니다. 질문은 그대로 둡니다. 되돌릴 수 없습니다."로 한 번 더 묻는다. 만드는 동안 "만드는 중"과 빈 틀, 끝나면 "사전 리포트를 다시 만들었습니다. 질문은 그대로입니다." 알림 |
| 같은 자리, 잠겼을 때 | — | 질문이 잠긴 면접 종류가 하나라도 있거나(면접일부터) 면접일이 지난 지원자 · 마감한 시즌이면 단추 대신 "잠김"(마우스를 올리면 면접일) |
| 질문 쪽 위 | 사전 리포트를 따로 만든 적이 없어 안내 없음 | 사전 리포트만 다시 만든 뒤에는 그 면접 종류에 "사전 리포트를 다시 만들기 전에 만든 질문입니다. 새 사전 리포트로 만들려면 전체 선택 뒤 고른 질문 다시 만들기를 눌러 주세요." |
| 질문 생성 결과 줄의 단추 | 늘 "전체 다시 만들기"(사전 리포트도 함께 다시 만든다고 안내) | **"전체 다시 만들기" 없음.** 질문이 없으면 "질문 만들기", 확인이 필요하면(개수 부족 · 대체 질문 · 실패) "질문 다시 만들기". 정상이면 체크 칸으로 골라 다시 만든다 |
| 문구 | "사전 리포트도 함께 다시 만듭니다" | 확인 줄 · 안내 · 전체 선택 확인 모두 "사전 리포트는 그대로 둡니다" |

- 2026-12-09 사용자 결정: "1번 방식으로 하자"(라 묶음 1 · 2 · 3 · 6번). 4번(꼬리 질문만 고르기) · 5번(고른 질문 다시 만들기를 기다리지 않기)은 나중에 따로 한다.
- 백엔드는 원래도 팝업에서 면접 종류의 질문을 만들 때 사전 리포트를 새로 만들지 않았다(없거나 "다시 만들 것"일 때만 함께). 화면 글만 틀려 있었다.
- **바뀌지 않는 것**: 목록 줄의 "다시 만들기", "확인 필요 모두 다시 만들기", 경력의 다시 추출 뒤 자동 다시 만들기. 목업은 줄 · 한꺼번에 다시 만들기가 사전 리포트도 늘 함께 만들지만, 사내는 지금처럼 필요할 때만 함께 만든다.
- 바뀌는 레포: **API 명세(세 레포 복사본과 공통 문서 원본)**, **backend 코드**, **frontend 코드**. agent 코드와 DB 는 바뀌지 않는다(사전 리포트 표에 이미 있는 "만든 까닭" 값 `MANUAL` 을 쓴다).

## 2. 가져올 패치

| 순서 | 얹을 사내 레포 | 저장할 파일 이름 | 내려받을 주소 |
|---|---|---|---|
| 1 | backend | `P005-backend-1.patch` | `https://github.com/ah-boo/interview-backend-v2/commit/7e9a662eb40f7507d967e4b622b415cc1f19afc3.patch` |
| 2 | backend | `P005-backend-2.patch` | `https://github.com/ah-boo/interview-backend-v2/commit/be28e8db065b9665a5a280d41fb67948bf4d061d.patch` |
| 3 | frontend | `P005-frontend-1.patch` | `https://github.com/ah-boo/interview-frontend-v2/commit/f59efa015d64db5193d42457453d1a676aae2d53.patch` |
| 4 | frontend | `P005-frontend-2.patch` | `https://github.com/ah-boo/interview-frontend-v2/commit/d99ffc4c8df344ef2c94f8df1bf20ce07d6f6953.patch` |
| 5 | agent | `P005-agent-1.patch` | `https://github.com/ah-boo/interview-agent-v2/commit/fdcdf679ba72f4df83eadfda0808f18c3e2e377e.patch` |

- 패치 1 · 3 · 5 의 제목(같다): `[API 변경] contract: 사전 리포트만 다시 만들기(pre-interview-report/regenerate, BRIEF_LOCKED · BRIEF_RUNNING, briefInfo.locked · lockedDate, interviews[].briefChanged)`. `docs/contract/api-contract.md` 한 파일만 바뀐다.
- 패치 2 의 제목: `applicant: 지원자 팝업에서 사전 리포트만 다시 만들기`
- 패치 4 의 제목: `applicant: 지원자 팝업에 사전 리포트 다시 만들기, 전체 다시 만들기 없앰`
- 사내 공통 문서의 API 명세 원본(`03-api-contract.md`)도 같은 글로 고친다(4.1).
- 앞서 옮겨야 하는 설명서: 없다. P003 · P004 를 옮겼든 안 옮겼든 얹힌다(8장).

## 3. 옮기는 순서

### 3.1 패치 내려받기 (사내 레포 밖에)

```text
curl -L -o C:\porting\P005-backend-1.patch https://github.com/ah-boo/interview-backend-v2/commit/7e9a662eb40f7507d967e4b622b415cc1f19afc3.patch
curl -L -o C:\porting\P005-backend-2.patch https://github.com/ah-boo/interview-backend-v2/commit/be28e8db065b9665a5a280d41fb67948bf4d061d.patch
curl -L -o C:\porting\P005-frontend-1.patch https://github.com/ah-boo/interview-frontend-v2/commit/f59efa015d64db5193d42457453d1a676aae2d53.patch
curl -L -o C:\porting\P005-frontend-2.patch https://github.com/ah-boo/interview-frontend-v2/commit/d99ffc4c8df344ef2c94f8df1bf20ce07d6f6953.patch
curl -L -o C:\porting\P005-agent-1.patch https://github.com/ah-boo/interview-agent-v2/commit/fdcdf679ba72f4df83eadfda0808f18c3e2e377e.patch
```

- 첫 줄이 `From <2장의 주소에 있는 커밋 번호>` 로 시작하는지 본다.

### 3.2 얹기

API 명세는 문서만 담은 PR 로 먼저 합친다(AGENTS.md 6장). 그래서 레포마다 명세 브랜치와 코드 브랜치를 나눈다.

backend:

```text
git switch dev
git pull
git switch -c docs/contract-brief-only-regenerate
git am -3 C:\porting\P005-backend-1.patch
(이 브랜치로 [API 변경] PR 을 올려 dev 에 합친 뒤)
git switch dev
git pull
git switch -c feat/applicant-brief-only-regenerate
git am -3 C:\porting\P005-backend-2.patch
```

frontend: 같은 방법으로 `P005-frontend-1.patch`(명세 브랜치) → 합친 뒤 `P005-frontend-2.patch`(코드 브랜치).

agent: `git switch dev` → `git pull` → `git switch -c docs/contract-brief-only-regenerate` → `git am -3 C:\porting\P005-agent-1.patch`. 코드 브랜치가 없다.

**백엔드를 먼저 배포한다.** 화면만 먼저 올라가면 "사전 리포트 다시 만들기"가 404 를 받는다.

### 3.3 안 맞을 때

1. 충돌 표시가 생기면: 4장의 기준으로 그 파일을 고친 뒤 `git add <고친 파일>` → `git am --continue`.
2. 패치가 아예 안 맞으면(`patch does not apply` 등): `git am --abort` 로 되돌린 뒤 4장을 보고 손으로 옮긴다. 커밋 메시지는 패치 제목에 `(외부 <커밋 앞 7자리> 를 손으로 옮김)` 을 붙인다.

## 4. 파일별 내용과 충돌 났을 때의 기준

| 레포 | 파일 | 사내에서 고쳤을 가능성 | 충돌 나면 |
|---|---|---|---|
| 세 레포 | `docs/contract/api-contract.md` | 중간 | 4.1 |
| backend | `newgrad/NewGradQuestions.java` · `NewGradGeneration.java` · `NewGradApplicantService.java` · `NewGradController.java` | 낮음 ~ 중간 | 4.2 |
| backend | `experienced/ExpQuestions.java` · `ExperiencedApplicantService.java` · `ExperiencedController.java` | 낮음 ~ 중간 | 4.3 |
| backend | `NewGradApiTest.java` · `ExperiencedApiTest.java` | 낮음 | 4.4 |
| frontend | `components/BriefCard.vue` | 낮음 | 4.5 |
| frontend | `components/ApplicantQuestionDialog.vue` | 중간 (사내에서 팝업 글을 고쳤을 수 있다) | 4.6 |
| frontend | `lib/question-check.js` · `api/index.js` · `features/newgrad/ApplicantsTab.vue` · `features/experienced/ApplicantsTab.vue` | 낮음 | 4.7 |
| frontend | `mocks/server.js` | 낮음 | 4.8 |

(backend 경로는 `src/main/java/com/interview/` 아래, 테스트는 `src/test/java/com/interview/` 아래, frontend 경로는 `src/` 아래다.)

### 4.1 API 명세 (네 곳 모두 같은 글로)

- 10.3 신입 경로 표: `/new-grad/applicants/{applicantNo}/questions/regenerate` 줄 아래에 `POST /new-grad/applicants/{applicantNo}/pre-interview-report/regenerate` — 사전 리포트만 다시 만들기(질문은 그대로), body 없음.
- 10.2 지원자 팝업 설명:
  - `briefInfo.regeneratedAt · regeneratedBy` 는 질문을 다시 만든 것과 사전 리포트만 다시 만든 것 가운데 늦은 쪽.
  - 새 필드 `briefInfo.locked`(질문이 잠긴 면접 종류가 하나라도 있으면, 마감한 시즌도 true) · `lockedDate`(잠긴 면접 종류 가운데 가장 이른 면접일, 없으면 null).
  - 새 필드 `interviews[].briefChanged`(지금 쓰는 사전 리포트가 화면에서 따로 다시 만든 것이고 그 면접 종류의 질문이 그 리포트로 만든 것이 아니면 true).
- 10.3 규칙에 "사전 리포트만 다시 만들기" 문단: 응답은 접수한 뒤의 지원자 팝업(`briefInfo.status` 가 `RUNNING`). 잠겼으면 409 `BRIEF_LOCKED`, 만드는 중이면 409 `BRIEF_RUNNING`, 마감한 시즌이면 409 `SEASON_CLOSED`. 팝업에서 면접 종류의 질문을 만들 때 사전 리포트는 없거나 "다시 만들 것"일 때만 함께 만든다.
- 10.3 오류 표에 `BRIEF_LOCKED` · `BRIEF_RUNNING` 두 줄.
- 11장 경력: 같은 경로(`/experienced/applicants/{applicantId}/pre-interview-report/regenerate`), 같은 필드 · 규칙 · 오류. 경력은 면접일이 지난 지원자(`applicant.closed`)도 잠긴다. 경로 표의 `questions/regenerate` 설명을 "질문 다시 만들기(지금 쓰는 사전 리포트가 없으면 사전 리포트도)"로 고친다(전에는 "질문과 사전 리포트 다시 만들기"라고 틀리게 적혀 있었다).

세 레포의 복사본과 원본이 같은 내용인지 파일 비교로 확인한다.

### 4.2 backend 신입

- `NewGradQuestions.java`
  - `Reports` 에 `lastManual`(만든 까닭이 `CAUSE_MANUAL` 인 사전 리포트 가운데 가장 늦은 것)을 더하고, 리포트를 훑는 곳에서 채운다.
  - `Ctx` 에 사번 → 이름을 찾는 `nameOf(employeeNo)` 를 더한다(없으면 빈 글).
- `NewGradGeneration.java`: `startReport(recruitmentId, applicantNo, who)` — 사전 리포트 한 건을 만든 까닭 `MANUAL` 로 새로 만들어 저장하고, 커밋 뒤에 만들기를 시작한다. 질문 묶음은 건드리지 않는다.
- `NewGradApplicantService.java`
  - `detail()`: `regeneratedAt · regeneratedBy` 에 `reports.lastManual` 도 견준다. `briefInfo.locked = 시즌 마감 || 잠긴 면접 종류가 있음`, `lockedDate` = 잠긴 면접 종류의 가장 이른 면접일. 면접 종류마다 `briefChanged`.
  - `regenerateBrief(seasonId, applicantNo, user)`(`@Transactional`): 시즌 쓰기 가능 확인 → 잠긴 면접 종류가 있으면 409 `BRIEF_LOCKED` → 가장 늦은 리포트가 만드는 중이면 409 `BRIEF_RUNNING` → `startReport` → 지원자 팝업을 돌려준다.
- `NewGradController.java`: `@PostMapping("/applicants/{applicantNo}/pre-interview-report/regenerate")`.

### 4.3 backend 경력

- `ExpQuestions.java`: `submitReport(applicantId, who)` — 이미 있던 `generation.startReport(applicantId, who, ExpQuestionSet.CAUSE_MANUAL)` 를 부른다.
- `ExperiencedApplicantService.java`
  - `detail()`: `briefInfo.locked = 면접일이 지난 지원자 || 잠긴 면접 종류가 있음`, `lockedDate`, 면접 종류마다 `briefChanged`.
  - `regenerateBrief(applicantId, user)`(`@Transactional`): 위와 같은 순서(시즌 확인 없음).
- `ExperiencedController.java`: `@PostMapping("/applicants/{applicantId}/pre-interview-report/regenerate")`.

권한은 두 컨트롤러가 이미 가진 관리자 검사를 그대로 따른다.

### 4.4 backend 테스트

- `NewGradApiTest`: 고른 질문 다시 만들기 확인 다음에, 잠기지 않은 지원자는 `locked` false · `briefChanged` false, 오늘 면접인 지원자는 `lockedDate` 가 오늘이고 409 `BRIEF_LOCKED`, 사전 리포트만 다시 만든 뒤 질문 id · `round` 가 그대로이고 `briefChanged` true, `regeneratedBy` 가 누른 사람.
- `ExperiencedApiTest`: 같은 확인을 경력 지원자로(면접일이 지난 지원자도 `BRIEF_LOCKED`).
- 테스트 지원자 번호 · 이름을 사내에서 바꿨으면 기대값을 맞춘다.

### 4.5 `BriefCard.vue`

카드 머리의 오른쪽 글을 `<slot name="side">` 로 감싸고(없으면 전처럼 `side` 글), 머리 바로 아래에 `<slot name="notice" />` 를 둔다. 이미 있던 `loading` prop 을 팝업이 쓴다. 다른 화면은 바뀌지 않는다.

### 4.6 `ApplicantQuestionDialog.vue`

- `emit` 에 `regenerate-brief`.
- `briefRunning`(`briefInfo.status` 가 RUNNING · PENDING · RETRY), `briefLocked`(`applicant.closed` 또는 `briefInfo.locked`), `confirmingBrief`, `regenerateBrief()`(처음 누르면 묻고, 두 번째에 emit).
- `BriefCard` 에 `:loading="briefRunning"` 과 `#side`(상태 글 · "잠김" · "사전 리포트 다시 만들기"), `#notice`(묻는 줄).
- `wholeRegen = 질문이 없거나 check` 일 때만 질문 쪽 단추를 보이고, 이름은 질문이 있으면 "질문 다시 만들기".
- 문구 넷: 지우고 다시 만들기 확인 · `briefChanged` 줄 · 아래 안내 · 전체 선택 확인(1장 표).
- 사내에서 팝업 글을 고쳤다면 사내 글을 두고, 1장 표의 뜻(사전 리포트는 그대로)만 맞춘다. 색 · 선 같은 겉모양은 사내 것을 따른다.

### 4.7 `question-check.js` · `api/index.js` · 두 `ApplicantsTab.vue`

- `api/index.js`: `newGradApi.regenerateBrief(applicantNo)` · `experiencedApi.regenerateBrief(applicantId)`.
- `question-check.js`: `regenerateBrief()` 를 더하고 돌려준다. 사전 리포트만 만드는 중이면 5초마다 다시 읽고, 끝나면 알림. 팝업의 질문 만들기가 끝났을 때의 알림은 "질문을 만들었습니다"(줄 · 한꺼번에는 전처럼 "질문과 사전 리포트를").
- 두 탭: `useQuestionCheck` 에 `regenerateBrief` 를 넘기고 팝업에 `@regenerate-brief="regenerateBrief"`.

### 4.8 `mocks/server.js`

`briefJobs`(4초 뒤에 끝남), `briefRedo` 가 그것도 보게, `withBriefLock()`(locked · lockedDate · briefChanged), 두 경로. `npm run dev`(가짜 서버)와 목업에서만 쓴다.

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
| 1 | 경력 › 지원자 · 질문 › 면접일이 아직 오지 않은 지원자를 연다 | 사전 리포트 카드 머리에 "사전 리포트 다시 만들기", 정상인 면접 종류에는 "전체 다시 만들기"가 없다 |
| 2 | "사전 리포트 다시 만들기" › "다시 만들기" | 카드가 "만드는 중"과 빈 틀 → 끝나면 다시 만든 때가 적히고 알림이 뜬다. 질문은 그대로이고, 면접 종류마다 "사전 리포트를 다시 만들기 전에 만든 질문입니다" 줄이 보인다 |
| 3 | 2 의 면접 종류에서 전체 선택 › 고른 질문 다시 만들기 | 확인 줄이 "질문 n개와 그 예상 꼬리 질문을 모두 새로 만듭니다. 사전 리포트는 그대로 둡니다…". 끝나면 2 의 안내 줄이 사라진다 |
| 4 | 면접일이 오늘이거나 지난 지원자를 연다 | 단추 대신 "잠김". 마우스를 올리면 면접일 |
| 5 | 신입에서 1 ~ 4 를 한 번 더 | 같다. 마감한 시즌의 지원자는 "잠김" |
| 6 | 질문이 없는 면접 종류 / 확인이 필요한 면접 종류 | "질문 만들기" / "질문 다시 만들기"가 보이고, 묻는 줄에 "사전 리포트는 그대로 둡니다" |

## 6. 되돌리기

- 코드: `dev` 에 합치기 전이면 작업 브랜치를 지운다. 합친 뒤면 `git revert <합친 커밋>`. 명세도 되돌릴 때는 명세 PR 도 revert 해 네 곳을 같게 맞춘다.
- 화면만 되돌리면 "전체 다시 만들기"가 돌아온다(이때 그 단추의 문구는 원래 틀려 있던 "사전 리포트도 함께"로 돌아간다).
- DB 변경이 없다. 화면에서 다시 만든 사전 리포트는 되돌린 뒤에도 지금 쓰는 리포트로 남는다.

## 7. 옮긴 뒤 알려 줄 것

외부 작업자에게 아래를 알려 준다(파일 이름과 말로만. 사내 코드는 붙이지 않는다).

- 충돌 난 파일과, 사내 쪽에 무엇이 있어서 부딪쳤는지 한 줄씩
- 사내 실제 모델에서 사전 리포트만 다시 만들 때 걸린 시간과 실패 여부
- 5.2 에서 기대와 다른 번호
- 이 설명서에서 틀렸거나 모자랐던 것

## 8. 외부에서 확인한 범위

- 외부 PC 에서 backend `./gradlew build`(새 검사 포함), frontend `npm run check` 통과.
- 외부 로컬 가짜 서버(5174)에서 경력으로 5.2 의 1 · 2 · 3 을 봤다(빈 틀, 끝난 알림, 안내 줄이 생기고 전체 선택 뒤 다시 만들면 사라짐).
- 외부 로컬 backend + agent(가짜 모델)에서 경력으로 봤다: 면접일이 지난 지원자는 409 `BRIEF_LOCKED`, 만드는 중에 한 번 더 누르면 409 `BRIEF_RUNNING`, 끝난 뒤 질문 id 가 그대로이고 두 면접 종류 모두 `briefChanged` true. 신입은 자동 테스트로만 봤고 화면에서는 보지 않았다(5.2 의 5).
- 3장 그대로 시험했다: GitHub 에서 외부 main 을 새로 받아 원격 연결을 끊은 레포를 "사내 레포"로 삼고, 패치를 레포 밖에 내려받아 `git am -3` 로 얹었다(Windows).
  - P003 → P004 → P005 순서: 모든 패치가 충돌 없이 얹혔고, 세 레포의 명세 복사본이 같은 내용이 됐다.
  - P003 · P004 없이 P005 만: 다섯 패치 모두 충돌 없이 얹혔다. 그 backend 에서 `./gradlew build` 가 통과했다(P003 · P004 와 서로 기대지 않는다).
  - 사내 레포에서 충돌이 날지는 사내 코드에 달려 있다.
