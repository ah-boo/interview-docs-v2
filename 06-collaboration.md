# 협업 규칙 (반입 이후, 3명, `main` + 작업 브랜치, OpenCode)

> 다루는 것: 세 사람이 세 레포를 동시에 고칠 때 충돌을 줄이는 방법, API 명세를 바꾸는 절차, OpenCode를 쓰는 방법.

## 1. 전제

- 반입한 뒤에는 코드를 밖으로 다시 가져올 수 없다. 사내에서는 **OpenCode**로만 AI 도움을 받는다.
- 레포는 3개(frontend, backend, agent), 사람은 3명. 담당은 레포가 아니라 흐름(A·B·C)으로 나눈다. 세 명 모두 세 레포를 고친다([10-roadmap.md](10-roadmap.md) 4장).
- 길게 두는 브랜치는 `main` 하나다. 작업은 `main`에서 딴 작업 브랜치에서 하고 PR로 `main`에 합친다(2026-12-18 실제에 맞춰 고침. 앞에는 `dev` + `main` 과 화요일 태그로 적었는데, 네 레포에 태그를 만든 적이 없다). 2026-12-24 부터는 Agent 를 합치는 동안만 `dev` 를 두고, 작업 브랜치를 `dev` 에 먼저 모은 뒤 `main` 에 합친다.

## 2. 브랜치 규칙

```
작업 브랜치 ──PR, 일반 병합──▶ main
```

1. 길게 사는 브랜치는 `main` 하나다. `dev` 브랜치와 주간 태그는 쓰지 않는다.
2. 작업 브랜치는 `main`에서 따서 **하루 이틀 안에** PR로 `main`에 합친다. 이름은 무엇을 하는지 알 수 있게 짓는다(정해진 꼴은 없다. 한글 이름도 쓴다. 예: `경력-면접-바로가기-주소`).
   - 일반 병합으로 합친다(스쿼시하지 않는다). 작업 브랜치의 커밋들이 `main`에 그대로 남는다.
3. `main`에는 직접 커밋하지 않는다. PR로만 합친다.
   - 여러 레포에 걸친 작업은 레포마다 같은 이름의 작업 브랜치를 따고, 같은 때에 합친다. API 명세가 맞물려 있어 한 레포만 합치면 서로 안 맞는다.
4. `main`은 항상 빌드되고 테스트가 통과한다. 깨졌으면 새 작업보다 복구가 먼저다.
5. PR은 작게(리뷰어가 15분 안에 읽을 크기). 큰 기능은 여러 PR로 쪼갠다.
6. 덜 끝난 기능은 **화면에 연결하지 않은 채** 합친다. 오래 사는 작업 브랜치를 두지 않는다. 기능을 켜고 끄는 스위치(`VITE_FEATURE_…` · `app.features.…`)는 코드에 없다(frontend `docs/setup.md`).
   - frontend: 라우트·메뉴에 아직 연결하지 않음
   - agent: **우리가 고치지 않는다**(2026-12-30 사용자 결정. 우리 팀이 따로 만들어 합친 것을 그대로 쓴다). 맞지 않는 것은 backend · frontend · agent 의 `.env` 로 맞추고, 코드를 바꿔야 하면 agent 를 맡은 사람에게 말한다
7. 합치기 전에 레포의 확인 명령을 통과시킨다.
   | 레포 | 명령 |
   | --- | --- |
   | frontend | `npm run check` |
   | backend | `./gradlew build` |
   | agent | `pytest` |
8. 포맷만 바꾸는 변경, 파일 이동, 이름 바꾸기는 **기능 변경과 다른 PR**로 한다. 섞이면 충돌이 커진다.
9. 커밋 메시지(= PR 제목)는 `<영역>: <무엇을 왜>` 한 줄, 한국어. 예: `speaker: 되묻기 구간 규칙 추가`. 영역은 기능 폴더나 패키지 이름이다. API 명세를 바꾸면 앞에 `[API 변경]`을 붙인다. 일반 병합이라 작업 브랜치의 커밋 메시지가 그대로 `main`에 남는다. 커밋마다 이 꼴로 쓴다.
10. 리뷰는 1명, 영역이 다른 사람이 본다. API 명세를 바꾸는 PR은 세 명 모두 확인한다. 세 명이라 두 명의 승인을 요구하면 한 명이 자리를 비울 때 멈춘다.
11. PR에는 7번 확인 명령을 돌린 결과를 붙인다. API 명세를 건드렸으면 세 파일(원본과 frontend · backend 의 복사본)이 같은지 비교한 결과도 붙인다. 이 확인을 사내에서 자동으로 돌릴지는 배포 설정(config 레포) 방식을 본 뒤에 정한다.

아직 정하지 않은 것(A·B·C 담당, 확인을 자동으로 돌릴지, 공식 레포로 올리는 방식)은 [10-roadmap.md](10-roadmap.md) 7장에 있다.

## 3. 충돌이 나기 쉬운 곳과 피하는 법

코드는 기능 단위 폴더로 나뉘어 있어, 서로 다른 기능을 고치면 파일이 겹치지 않는다. backend 는 그 아래를 업무 → 계층(`controller` · `service` · `repository` · `mapper` · `entity` · `dto`)으로 더 나눈다(2026-12-23. backend `AGENTS.md` 3장. 어기면 빌드가 실패한다). 겹치는 곳은 아래 "등록 파일"들이다. 이 표는 각 레포 `AGENTS.md`의 목록과 같아야 한다. 한쪽을 고치면 다른 쪽도 고친다.

| 레포 | 여러 사람이 같이 건드리는 파일 | 규칙 |
| --- | --- | --- |
| frontend | `router/index.js`, `api/index.js`, `mocks/server.js`, `lib/labels.js`, `components/AppShell.vue` | 한 줄 추가만. 기존 줄의 순서·포맷을 바꾸지 않는다 |
| backend | `application.yml`, `build.gradle`, `SecurityConfig`, `LocalSeedRunner`, `db/oracle/schema.sql`, `AGENTS.md` | 다른 변경과 섞지 말고 작은 PR로 먼저 합친다. `application.yml`은 자기 기능의 `app.<feature>:` 블록만. `schema.sql`은 손으로 고치지 않고 다시 만든다 |
| agent | 모든 파일 | 고치지 않는다(2026-12-30). 새 판을 받으면 통째로 바꾼다 |
| frontend · backend | `docs/contract/api-contract.md` | 4장의 절차 |

그 밖의 습관:

- 아침에 `git pull --rebase`, 작업 중에도 하루 한 번 이상 `main`을 당겨 온다.
- 같은 기능 폴더를 두 사람이 동시에 고쳐야 하면 시작 전에 파일 단위로 나눠 말한다.
- 큰 리팩터링(폴더 구조 변경)은 미리 알리고 다른 PR이 없을 때 한 번에 한다.

## 4. API 명세를 바꾸는 절차

API 명세 원본은 이 폴더의 [03-api-contract.md](03-api-contract.md)다. frontend · backend 의 `docs/contract/api-contract.md`는 복사본이다. 복사본만 고치면 다른 레포와 어긋난다.

1. 바꾸려는 사람이 변경 내용을 짧게 공유한다: 무엇을, 왜, 바뀌는 JSON 예시(전·후), 어느 레포가 영향받는지.
2. 세 명이 합의한다. 합의 전에는 코드를 고치지 않는다.
3. 원본을 고치고, 같은 날 frontend · backend 의 복사본을 같은 내용으로 덮어쓴다(agent 레포에는 사본이 없다. 2026-12-30). **문서만 담은 PR**로 올리고 제목에 `[API 변경]`을 붙인다. 세 명 모두 확인하고, 세 파일이 같은지 비교한다. 문서가 먼저 합쳐져야 나머지 두 명이 그 약속을 보고 자기 쪽 작업을 시작할 수 있다.
4. 코드는 그 뒤에 레포마다 따로 올린다. 아래 순서를 지키면 세 레포의 코드가 같은 날 합쳐지지 않아도 된다.
   - **더하는 변경**(필드·경로·이벤트·오류 코드 추가): 어느 쪽이 먼저 나가도 되게 만든다. 받는 쪽은 그 값이 없어도 동작하고, 모르는 값이 와도 무시한다. 그래도 순서를 정해야 하면 내보내는 쪽이 먼저다.
   - **깨는 변경**(이름 변경, 삭제, 타입 변경, 필수화, 뜻 변경): 한 번에 바꾸지 않는다. 추가 → 옮기기 → 삭제 세 단계로 한다. 받는 쪽이 먼저 옛것과 새것을 모두 받게 하고, 그다음 보내는 쪽이 새것으로 바꾸고, 마지막에 옛것을 지운다.
   - **열거형 값 추가**는 깨질 수 있다. 받는 쪽이 모르는 값을 받아도 죽지 않는지 먼저 확인한다.

같은 내용이 frontend · backend 의 skill `change-api-contract`에 있고, 거기에 레포별 손댈 파일이 적혀 있다. 이 순서를 바꾸면 이 문서와 skill 두 개를 함께 고친다. agent 레포에는 API 명세 사본이 없다(2026-12-30). agent 와의 약속은 API 명세 18장이고, 그 레포의 코드가 정한 것을 옮겨 적은 것이다.

## 5. OpenCode 쓰는 법

### 5.1 준비돼 있는 것

| 파일 | 역할 |
| --- | --- |
| 레포 루트 `AGENTS.md` | OpenCode가 세션을 시작할 때 읽는 규칙. 스택, 금지 사항, 폴더 규칙, 명령어, 작업 순서 |
| `.opencode/skills/<이름>/SKILL.md` | 자주 하는 작업의 절차서. OpenCode가 설명(description)을 보고 맞는 것을 불러 쓴다 |
| `docs/` | 구조·설정·미확정 사항. skill과 AGENTS.md가 이 문서들을 가리킨다 |

### 5.2 skill 목록

| 레포 | skill | 쓰는 때 |
| --- | --- | --- |
| frontend | `add-screen` | 화면 추가 |
| | `add-api-call` | 백엔드 호출 추가(모의 서버 포함) |
| | `work-on-live-room` | 면접 방(실시간) 수정 |
| | `dsinterview-ui` | 이미 있는 화면 다듬기 · 검토 |
| backend | `add-api-endpoint` | 엔드포인트 추가 |
| | `add-entity-and-migration` | 테이블·컬럼 추가(Oracle 주의점) |
| | `find-db-column` | DB 표 · 칸을 쓰기 전에 뜻 찾기(약어 이름을 추측하지 않는다) |
| | `add-query-mapper` | 여러 표를 묶는 조회(MyBatis XML 매퍼) |
| | `add-candidate-source` | 엑셀 양식 변경(`newgrad-columns.yml`), 경력 통로(`experienced/sync/service/ExperiencedSource`): 채용 시스템의 뷰를 읽는 구현(`ViewExperiencedSource`)에 실제 뷰 · 칸 이름을 맞추기(받은 것은 아직 없다. backend `docs/experienced-view.md`) |
| agent | 없다 | 2026-12-30 에 agent 를 합치며 `AGENTS.md` · `docs/` · skill 이 없어졌다. 읽을 것은 `README.md` 하나다 |
| frontend · backend 공통 | `change-api-contract` | API 변경 |
| | `port-legacy-feature` | 기존 사내 코드의 기능 가져오기 ([07](07-legacy-porting-guide.md)) |
| | `dsinterview-skills` | 하려는 일에 맞는 skill 고르기 |

### 5.3 요청하는 요령

- **레포 루트에서 OpenCode를 연다.** 그래야 그 레포의 `AGENTS.md`와 skill이 잡힌다. 두 레포에 걸친 작업은 레포마다 따로 요청한다.
- 요청에 **무엇을, 어디에, 끝난 모습**을 적는다. 예: "면접자 목록에 '학교' 열을 더해 줘. API 명세의 Candidate 목록 항목에 `school`을 선택 필드로 더하고, mock도 맞추고, `npm run check`까지."
- API 명세가 바뀌는 일이면 요청에 그렇게 적는다("API 변경 포함"). OpenCode가 `change-api-contract` 절차를 따른다.
- 끝나면 **확인 명령을 돌린 결과**를 보여 달라고 한다. 통과하지 않은 변경은 합치지 않는다.
- 규칙이 반복해서 어겨지면 `AGENTS.md`에 한 줄을 더한다. 자주 하는 작업이 생기면 skill을 더한다(폴더 하나 + `SKILL.md`, 맨 위에 `name`과 `description`).

### 5.4 AGENTS.md와 skill을 고칠 때

- 이 파일들도 코드다. PR로 고치고 리뷰를 받는다.
- `AGENTS.md`는 짧게 유지한다(200줄 안쪽). 길어지는 설명은 `docs/`로 보내고 링크만 둔다.
- 코드 구조를 바꾸면 같은 PR에서 `AGENTS.md`·skill·`docs/`를 같이 고친다. 문서와 코드가 어긋나면 OpenCode가 틀린 곳을 고친다.

## 6. 문서를 두는 곳

| 내용 | 위치 |
| --- | --- |
| 한 레포 안의 구조·설정·실행 | 그 레포의 `docs/` |
| 세 레포에 걸친 것(범위, 전체 구조, API 명세 원본, 화자분리, 미확정 사항, 협업, 이식 가이드, 반입 체크리스트, 기능 후보, 일정, 팀원 가이드, 회의록(`minutes/`), 현업에 분명히 말할 것(12)) | 이 폴더(`docs/`). 외부에서는 별도 git 레포로 관리한다. 반입할 때는 문서 레포로 그대로 넣거나, 레포를 3개로 유지해야 하면 세 레포 중 하나(권장: backend)의 `docs/project/`로 옮기거나 사내 위키에 올린다 |
| 현업 확인이 필요한 것 | [05-open-questions.md](05-open-questions.md) + 각 레포의 `docs/open-questions.md` |
