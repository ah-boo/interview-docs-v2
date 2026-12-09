# 이식 설명서 P004 — 경력도 예상 꼬리 질문을 늘 만든다

> 이 문서는 외부(GitHub)에서 고친 것을 사내 레포로 옮기는 설명서다. 사내에서 OpenCode 에게 이 문서를 주고 "이 설명서대로 옮겨 줘"라고 시키면 된다.
> **사내 레포에는 외부 레포를 연결하지 않는다**(원격을 더하지 않고, 외부 레포를 받아 합치지 않는다). 변경분을 패치 파일로 내려받아 사내 레포 밖에 두고, 그 파일만 얹는다.
> 사람이 읽을 곳: 1장, 6장, 8장. OpenCode 가 따를 곳: 2 ~ 7장.

## 1. 무엇이 바뀌나

| 화면 | 전 | 후 |
|---|---|---|
| 관리자 › 경력 › 지원자 팝업의 질문, 면접위원 › 경력 면접 전 · 면접 방 | 면접 AI 사용 여부가 Y 인 면접 종류(경력은 처음부터 모두 Y)는 질문만 있고 **예상 꼬리 질문이 없음** | 질문마다 에이전트의 "예상 꼬리 질문 수"(처음 값 2)만큼 예상 꼬리 질문이 붙음 |

- 까닭: 백엔드가 "면접 중에 실시간 꼬리 질문 추천이 있으면 예상 꼬리 질문은 필요 없다"며 면접 AI 를 쓰지 않는 면접 종류에만 예상 꼬리 질문을 요청했다. 목업은 면접 AI 사용 여부와 상관없이 늘 만든다. 에이전트 화면에는 "예상 꼬리 질문 2개"로 보이는데 실제로는 만들지 않아 앞뒤가 맞지 않았다.
- 2026-12-09 사용자 결정 "목업대로 늘 만들기".
- 신입은 원래 늘 만들었다. 바뀌지 않는다.
- **이미 만든 질문에는 붙지 않는다.** 질문을 다시 만들 때부터 붙는다(면접일이 지나 잠긴 질문은 그대로).
- 바뀌는 레포: **API 명세(세 레포 복사본)**, **backend 코드**. frontend · agent 코드와 DB 는 바뀌지 않는다(agent 는 이미 이 값을 받아 처리하고, 화면은 이미 예상 꼬리 질문을 보여 준다).

## 2. 가져올 패치

| 순서 | 얹을 사내 레포 | 저장할 파일 이름 | 내려받을 주소 |
|---|---|---|---|
| 1 | backend | `P004-backend-1.patch` | `https://github.com/ah-boo/interview-backend-v2/commit/6944e6a1724a58ea686b393c2c66e8d4d9d8b60c.patch` |
| 2 | backend | `P004-backend-2.patch` | `https://github.com/ah-boo/interview-backend-v2/commit/b7bd891fdcce1113aa1507dbd46f6ed18fb53620.patch` |
| 3 | frontend | `P004-frontend-1.patch` | `https://github.com/ah-boo/interview-frontend-v2/commit/eb3a0a5e8cb8d3e8378a2101c5fda43edac8272c.patch` |
| 4 | agent | `P004-agent-1.patch` | `https://github.com/ah-boo/interview-agent-v2/commit/b9512b687c2e4a1476f92bf0e4ad754d14306499.patch` |

- 패치 1 · 3 · 4 의 제목(같다): `[API 변경] contract: 경력도 예상 꼬리 질문을 늘 만든다(predictedFollowUps 를 면접 AI 사용 여부와 상관없이 보냄)`. `docs/contract/api-contract.md` 한 파일, 한 문단만 바뀐다.
- 패치 2 의 제목: `experienced: 면접 AI 를 쓰는 면접 종류도 예상 꼬리 질문을 늘 함께 만든다`
- 사내 공통 문서의 API 명세 원본(`03-api-contract.md`)도 같은 문단을 같은 글로 고친다(4.1).
- **앞서 옮겨야 하는 설명서: P003.** 패치 2 는 P003 이 `docs/database.md` 에 넣은 문장을 고친다. P003 을 옮기지 않았으면 패치 2 를 얹을 때 `docs/database.md` 만 충돌한다 → 사내 것을 그대로 둔다: `git checkout --ours docs/database.md` → `git add docs/database.md` → `git am --continue`(외부에서 시험해 봤다. 나머지 두 파일은 그대로 얹힌다).

## 3. 옮기는 순서

### 3.1 패치 내려받기 (사내 레포 밖에)

```text
curl -L -o C:\porting\P004-backend-1.patch https://github.com/ah-boo/interview-backend-v2/commit/6944e6a1724a58ea686b393c2c66e8d4d9d8b60c.patch
curl -L -o C:\porting\P004-backend-2.patch https://github.com/ah-boo/interview-backend-v2/commit/b7bd891fdcce1113aa1507dbd46f6ed18fb53620.patch
curl -L -o C:\porting\P004-frontend-1.patch https://github.com/ah-boo/interview-frontend-v2/commit/eb3a0a5e8cb8d3e8378a2101c5fda43edac8272c.patch
curl -L -o C:\porting\P004-agent-1.patch https://github.com/ah-boo/interview-agent-v2/commit/b9512b687c2e4a1476f92bf0e4ad754d14306499.patch
```

- 첫 줄이 `From <2장의 주소에 있는 커밋 번호>` 로 시작하는지 본다.

### 3.2 얹기

API 명세는 문서만 담은 PR 로 먼저 합친다(AGENTS.md 6장). 그래서 레포마다 명세 브랜치와 코드 브랜치를 나눈다.

backend:

```text
git switch dev
git pull
git switch -c docs/contract-predicted-follow-ups
git am -3 C:\porting\P004-backend-1.patch
(이 브랜치로 [API 변경] PR 을 올려 dev 에 합친 뒤)
git switch dev
git pull
git switch -c feat/experienced-predicted-follow-ups
git am -3 C:\porting\P004-backend-2.patch
```

frontend · agent: 각 레포에서 `git switch dev` → `git pull` → `git switch -c docs/contract-predicted-follow-ups` → `git am -3 C:\porting\P004-frontend-1.patch`(agent 는 `P004-agent-1.patch`). 이 둘은 코드 브랜치가 없다.

### 3.3 안 맞을 때

1. 충돌 표시가 생기면: 4장의 기준으로 그 파일을 고친 뒤 `git add <고친 파일>` → `git am --continue`.
2. 패치가 아예 안 맞으면(`patch does not apply` 등): `git am --abort` 로 되돌린 뒤 4장을 보고 손으로 옮긴다. 커밋 메시지는 패치 제목에 `(외부 <커밋 앞 7자리> 를 손으로 옮김)` 을 붙인다.

## 4. 파일별 내용과 충돌 났을 때의 기준

| 레포 | 파일 | 사내에서 고쳤을 가능성 | 충돌 나면 |
|---|---|---|---|
| 세 레포 | `docs/contract/api-contract.md` | 중간 (사내에서 명세를 고쳤을 수 있다) | 4.1 |
| backend | `src/main/java/com/interview/experienced/ExpGeneration.java` | 낮음 ~ 중간 (사내 모델에 맞춰 질문 만들기를 고쳤을 수 있다) | 4.2 |
| backend | `src/test/java/com/interview/experienced/ExperiencedApiTest.java` | 낮음 | 4.3 |
| backend | `docs/database.md` | 중간 | 4.4 |

### 4.1 API 명세 (네 곳 모두 같은 글로)

Agent 로 보내는 질문 만들기 요청 설명에서 `predictedFollowUps` 줄의 앞 두 문장을 바꾼다. 뒤 문장("Agent는 그 수만큼 …", "백엔드는 이것을 …")은 그대로.

- 전: `` - `predictedFollowUps`: 질문마다 미리 만들 예상 꼬리질문의 수. 백엔드는 실시간 기능을 쓰지 않는 면접(`liveEnabled: false`)에서 3을 보내고, 그 밖에는 보내지 않는다. ``
- 후: `` - `predictedFollowUps`: 질문마다 미리 만들 예상 꼬리질문의 수. 백엔드는 그 면접 종류(에이전트)의 질문 생성 설정 "예상 꼬리 질문 수"(`maxFollowUps`, 0~4)를 늘 보낸다. 실시간 꼬리 질문 추천을 쓰는 면접(`liveEnabled: true`)도 같다(2026-12-09 사용자 결정 "목업대로 늘 만들기". 그전에는 실시간 기능을 쓰지 않는 면접에서만 보냈다). ``

세 레포의 복사본이 같은 내용인지 파일 비교로 확인한다.

### 4.2 `ExpGeneration.java`

질문 만들기 요청을 꾸미는 곳(`request.setQuestionCount(...)` 바로 다음)의

```java
// 실시간 기능을 쓰지 않는 면접 종류는 면접 중에 꼬리 질문 추천이 없으므로 예상 꼬리 질문을 함께 만든다
if (!agent.isLiveEnabled()) {
    request.setPredictedFollowUps(Integer.valueOf(Math.max(0, agent.getMaxFollowUps())));
}
```

를 조건 없이 바꾼다.

```java
// 예상 꼬리 질문은 면접 AI 사용 여부와 상관없이 에이전트의 "예상 꼬리 질문 수"만큼 늘 함께 만든다
// (2026-12-09 사용자 결정 "목업대로 늘 만들기". 그전에는 실시간 꼬리 질문 추천이 없는 면접 종류에서만 만들었다)
request.setPredictedFollowUps(Integer.valueOf(Math.max(0, agent.getMaxFollowUps())));
```

신입(`NewGradGeneration.java`)은 이미 조건 없이 보낸다. 손대지 않는다.

### 4.3 `ExperiencedApiTest.java`

가져온 지원자의 직무 질문을 보는 곳(`job.get("agent").get("track")` 를 보는 줄 다음)에 두 줄을 더한다.

```java
assertThat(job.get("agent").get("liveEnabled").asBoolean()).isTrue();
assertThat(job.get("questions").get(0).get("followUps").size()).as("예상 꼬리 질문 수").isEqualTo(2);
```

사내에서 경력 에이전트의 처음 값(면접 AI 사용 여부, 예상 꼬리 질문 수)을 바꿨으면 기대값을 그에 맞춘다.

### 4.4 `docs/database.md`

P003 이 넣은 두 문장에서 줄여 쓴 파일 이름 `-dev.sql` 을 고친다(`DocsReferenceTest` 가 문서에 적힌 파일 이름이 실제로 있는지 본다).

- 변경 SQL 목록: `` `-dev.sql` `` → `` `20261209_experienced_report_items-dev.sql` ``
- `generatePrefixedSchema` 설명 끝: `` `DEV_` 를 붙인 `-dev.sql` 을 따로 둔다 `` → `` `DEV_` 를 붙인 판(파일 이름 끝 -dev)을 따로 둔다 ``

**P003 을 옮긴 사내 레포는 이것을 옮기지 않으면 `./gradlew build` 가 `DocsReferenceTest` 에서 실패한다.**

## 5. 확인

### 5.1 명령

```text
backend: ./gradlew build
```

frontend · agent 는 문서만 바뀌므로 명령이 필요 없다.

### 5.2 화면에서 눌러 볼 것

사내 backend + agent 를 띄우고 관리자로 로그인한다.

| # | 할 것 | 기대 결과 |
|---|---|---|
| 1 | 경력 › 지원자 · 질문 › 면접일이 아직 오지 않은 지원자를 연다 › 직무 면접 › "전체 다시 만들기" | 다시 만든 질문마다 "예상 꼬리 1 · 2"가 붙는다(에이전트의 예상 꼬리 질문 수가 2일 때) |
| 2 | 에이전트 관리 › 경력 › 그 면접 종류 › 질문 준비 › 예상 꼬리 질문 수를 0 으로 저장하고 1 을 다시 한다 | 예상 꼬리 질문이 붙지 않는다(확인한 뒤 2 로 돌려 둔다) |
| 3 | 면접위원 › 경력 › 1 의 면접 › 면접 전 | 질문 아래에 예상 꼬리 질문이 보인다 |
| 4 | 신입 지원자 하나의 질문을 다시 만든다 | 전처럼 예상 꼬리 질문이 붙는다 |

## 6. 되돌리기

- 코드: `dev` 에 합치기 전이면 작업 브랜치를 지운다. 합친 뒤면 `git revert <합친 커밋>`. 명세도 되돌릴 때는 명세 PR 도 revert 해 네 곳을 같게 맞춘다.
- DB 변경이 없다. 이미 예상 꼬리 질문이 붙어 만들어진 질문은 되돌린 뒤에도 남는다(다시 만들면 없어진다).

## 7. 옮긴 뒤 알려 줄 것

외부 작업자에게 아래를 알려 준다(파일 이름과 말로만. 사내 코드는 붙이지 않는다).

- 충돌 난 파일과, 사내 쪽에 무엇이 있어서 부딪쳤는지 한 줄씩
- 사내 실제 모델에서 예상 꼬리 질문이 잘 나오는지(형식 오류로 빠지는지). agent 는 꼬리 질문을 만들지 못해도 질문은 그대로 돌려주고 로그에 경고만 남긴다
- 5.2 에서 기대와 다른 번호
- 이 설명서에서 틀렸거나 모자랐던 것

## 8. 외부에서 확인한 범위

- 외부 PC 에서 backend `./gradlew build` 통과(새 검사 포함).
- 외부 로컬(backend + agent 가짜 모델)에서 5.2 의 1 을 봤다: 면접 AI 를 쓰는 경력 직무 면접의 질문 5개 모두에 예상 꼬리 질문이 2개씩 붙었고, 관리자 지원자 팝업에 보였다. 2 · 3 · 4 는 보지 않았다(4 는 코드가 바뀌지 않았다).
- 실제 모델에서는 보지 못했다. 예상 꼬리 질문을 만드는 모델 호출이 경력에서도 한 번씩 늘어난다(질문 묶음마다 한 번).
- 3장 그대로 시험했다: GitHub 에서 외부 main 을 새로 받아 원격 연결을 끊은 레포를 "사내 레포"로 삼고, 패치를 레포 밖에 내려받아 `git am -3` 로 얹었다(Windows).
  - P003 → P004 순서: backend 세 패치, frontend · agent 한 패치씩 모두 충돌 없이 얹혔다. 세 레포의 명세 복사본이 같은 내용이 됐다.
  - P003 없이 P004 만: 패치 2 에서 `docs/database.md` 만 충돌했고, 2장의 방법(`--ours`)으로 넘기니 코드 두 파일만 바뀌었다.
  - 사내 레포에서 충돌이 날지는 사내 코드에 달려 있다.
