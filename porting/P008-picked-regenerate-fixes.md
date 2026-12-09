# 이식 설명서 P008 — 고른 질문 다시 만들기의 겹침 · 멈춤 · 알림 고침 (12/10 점검)

> 이 문서는 외부(GitHub)에서 고친 것을 사내 레포로 옮기는 설명서다. 사내에서 OpenCode 에게 이 문서를 주고 "이 설명서대로 옮겨 줘"라고 시키면 된다.
> **사내 레포에는 외부 레포를 연결하지 않는다**(원격을 더하지 않고, 외부 레포를 받아 합치지 않는다). 변경분을 패치 파일로 내려받아 사내 레포 밖에 두고, 그 파일만 얹는다.
> 사람이 읽을 곳: 1장, 6장, 8장. OpenCode 가 따를 곳: 2 ~ 7장.

## 1. 무엇이 바뀌나

2026-12-10 점검에서 나온 P006(고른 질문 다시 만들기를 기다리지 않음)의 오류 넷을 고친다. 화면 모양과 API 명세는 바뀌지 않는다.

| # | 전 | 후 |
|---|---|---|
| H1 (높음, 신입) | 고른 질문을 다시 만드는 동안 지원자 팝업의 "면접 종류 없이 다시 만들기"(body `{}`), "확인이 필요한 지원자 모두 다시 만들기", 예약이 그 면접 종류를 또 접수했다. 나중에 끝난 통째 묶음이 지금 쓰는 것이 되어 **고른 질문 다시 만들기가 알림 없이 버려졌다** | 고른 질문을 다시 만드는 중(`partialRunning`)인 면접 종류는 건너뛴다. 그것밖에 없으면 409 `QUESTION_NOTHING`. 경력은 전부터 이렇게 했다 |
| M1 (중간) | 서버가 다시 뜨면 고른 질문 다시 만들기가 30분 동안 "만드는 중"이고 그 면접 종류는 409 `QUESTION_RUNNING` | 고른 질문 다시 만들기만 12분(`selected-stale-minutes`)이 지나면 멈춘 것으로 보고 실패로 적는다(앞의 질문을 그대로 보여 줌). 일반 만들기는 30분 그대로 |
| M2 (중간) | 시즌의 다른 지원자가 질문을 만드는 중이면 "사전 리포트 다시 만들기"를 누르자마자 "다시 만들었습니다" 알림. 사전 리포트가 실패해도 성공 알림. 고른 질문 다시 만들기가 끝날 때 "질문과 사전 리포트를 만들었습니다" 알림이 하나 더 뜸 | 사전 리포트는 열린 지원자만 보고 알리고, 실패면 실패 알림. 고른 질문 다시 만들기가 끝날 때는 그 알림 하나만 |
| M3 (중간) | 모의 서버(`npm run dev`)는 고른 질문을 다시 만드는 지원자를 "만드는 중"으로 세지 않았다 | 실제 서버와 같게 센다 |

- 12분으로 둔 까닭: 고른 질문 다시 만들기는 Agent 를 최대 두 번 부른다(질문 · 예상 꼬리질문). 경력의 제한 시간이 한 번에 5분(`app.agent.timeouts.experienced.briefing-seconds: 300`)이라 그보다 길어야 한다. 서버가 뜰 때 바로 실패로 적지 않은 것은, 서버가 여러 대이면 다른 서버가 만드는 중인 것까지 실패로 적게 되기 때문이다.
- 바뀌는 레포: **backend 코드**, **frontend 코드**. API 명세 · agent · DB 는 바뀌지 않는다. 설정 키가 하나 늘어난다(4.2).

## 2. 가져올 패치

| 순서 | 얹을 사내 레포 | 저장할 파일 이름 | 내려받을 주소 |
|---|---|---|---|
| 1 | backend | `P008-backend-1.patch` | `https://github.com/ah-boo/interview-backend-v2/commit/5cb7ea16fe66d710a1d164e4010f6756db115460.patch` |
| 2 | frontend | `P008-frontend-1.patch` | `https://github.com/ah-boo/interview-frontend-v2/commit/d1a48457183607f251b7287a0ec7e2c2d70ded35.patch` |

- 패치 1 의 제목: `applicant: 신입에서 고른 질문을 다시 만드는 동안 통째 다시 만들기가 겹치지 않게, 멈춘 고른 질문 다시 만들기는 12분에 실패로`
- 패치 2 의 제목: `applicant: 사전 리포트 · 고른 질문 다시 만들기의 알림이 틀린 때 뜨지 않게`
- **앞서 옮겨야 하는 설명서: P006**(고치는 대상이 P006 의 코드다). P007 도 먼저 옮겼으면 그 위에 얹는다. P006 없이 얹으면 frontend 패치 2 가 충돌한다(8장). backend 패치 1 은 P006 없이도 얹히지만 고칠 대상이 없다.

## 3. 옮기는 순서

### 3.1 패치 내려받기 (사내 레포 밖에)

```text
curl -L -o C:\porting\P008-backend-1.patch https://github.com/ah-boo/interview-backend-v2/commit/5cb7ea16fe66d710a1d164e4010f6756db115460.patch
curl -L -o C:\porting\P008-frontend-1.patch https://github.com/ah-boo/interview-frontend-v2/commit/d1a48457183607f251b7287a0ec7e2c2d70ded35.patch
```

- 첫 줄이 `From <2장의 주소에 있는 커밋 번호>` 로 시작하는지 본다.

### 3.2 얹기

명세가 바뀌지 않으므로 레포마다 코드 브랜치 하나다.

```text
(backend)
git switch dev
git pull
git switch -c fix/picked-regenerate-overlap
git am -3 C:\porting\P008-backend-1.patch

(frontend)
git switch dev
git pull
git switch -c fix/picked-regenerate-toasts
git am -3 C:\porting\P008-frontend-1.patch
```

- 배포 순서는 상관없다. 둘은 따로 동작한다. H1 이 가장 크므로 backend 를 먼저 올리는 것을 권한다.
- 운영 · 개발 서버의 설정 파일을 따로 두고 있으면 `selected-stale-minutes` 를 더한다(4.2). 더하지 않으면 코드의 기본값 12분이 쓰인다.

### 3.3 안 맞을 때

1. 충돌 표시가 생기면: 4장의 기준으로 그 파일을 고친 뒤 `git add <고친 파일>` → `git am --continue`.
2. 패치가 아예 안 맞으면(`patch does not apply` 등): `git am --abort` 로 되돌린 뒤 4장을 보고 손으로 옮긴다. 커밋 메시지는 패치 제목에 `(외부 <커밋 앞 7자리> 를 손으로 옮김)` 을 붙인다.

## 4. 파일별 내용과 충돌 났을 때의 기준

| 레포 | 파일 | 사내에서 고쳤을 가능성 | 충돌 나면 |
|---|---|---|---|
| backend | `newgrad/NewGradApplicantService.java` | 낮음 | 4.1 |
| backend | `newgrad/NewGradGeneration.java` · `experienced/ExpGeneration.java`, `NewGradProperties.java` · `ExperiencedProperties.java`, `application.yml` | 중간 (사내 설정 값을 바꿨을 수 있다) | 4.2 |
| backend | `NewGradGenerationTest.java` | 낮음 | 4.3 |
| frontend | `lib/question-check.js` | 낮음 | 4.4 |
| frontend | `mocks/server.js` | 낮음 | 4.5 |

(backend 경로는 `src/main/java/com/interview/` 아래, 테스트는 `src/test/java/com/interview/` 아래, 설정은 `src/main/resources/` 아래, frontend 경로는 `src/` 아래다.)

### 4.1 H1 — 신입 서비스

`NewGradApplicantService` 에서 `set.needsCheck() && set.generatable()` 로 고르는 세 곳에 `!set.inFlight()` 를 더한다.
- 면접 종류 없이 다시 만들기(`regenerate` 의 `interviewType` 이 빈 경우)
- 확인이 필요한 지원자 모두 다시 만들기의 수 세기
- 예약이 다음 대상을 고르는 곳(`!set.needsCheck() || !set.generatable() || set.inFlight()` 이면 건너뜀)

`ExperiencedApplicantService` 는 이미 이렇게 되어 있다. 같은 모양인지 본다.

### 4.2 M1 — 멈춘 줄 확인

- 두 `*Properties.Generation` 에 `selectedStaleMinutes = 12` 를 더한다.
- `application.yml` 의 `app.new-grad.generation` · `app.experienced.generation` 에 `selected-stale-minutes: 12`.
- 두 `*Generation.sweep()`: 만드는 중인 묶음을 "두 기준 가운데 늦은 때"보다 앞에 시도한 것으로 읽고, 줄마다 범위가 `SELECTED` 면 12분 기준, 아니면 `stale-minutes`(30분) 기준으로 멈춘 것인지 가린다. 멈춘 `SELECTED` 는 전처럼 다시 시도하지 않고 실패로 적는다.
- 사내에서 Agent 제한 시간(`briefing-seconds`)을 늘렸으면 `selected-stale-minutes` 를 "그 값 × 2 + 1분" 보다 크게 둔다.

### 4.3 backend 테스트

`NewGradGenerationTest.failuresAreRetriedOnTheSameRowAndThePreviousResultStaysVisible` 끝에 더한다: 브리핑 호출을 붙잡아 둔 채 고른 질문 다시 만들기를 접수하고, 지금 쓰는 묶음을 SHORT 로 바꾼 뒤 `{}` 를 보내 JOB 이 접수되지 않는지(409 이거나 JOB 이 계속 `partialRunning`), 끝난 뒤 고른 질문이 "다시 만듦"인지 본다. 고치기 전 코드에서는 이 검사가 실패한다.

### 4.4 M2 — `question-check.js`

- `detailQuestionRunning()`(열린 지원자의 면접 종류가 RUNNING · RETRY)을 새로 두고, `briefRunning()` 은 시즌 요약 대신 이것을 본다.
- `ownPartialOnly()`: 열린 지원자가 고른 질문만 다시 만드는 중이고 다른 만들기는 없다. `questionRunning()` 은 목록 요약의 `running` 에서 이 지원자 몫 1을 빼고 본다(서버는 그 지원자를 만드는 중으로 센다).
- 사전 리포트 다시 만들기가 끝났을 때 `briefInfo.status` 가 `FAILED` 면 "사전 리포트를 다시 만들지 못했습니다…"(실패 알림).

### 4.5 M3 — `mocks/server.js`

- `questionStateOf` 가 `partialRunning` 도 RUNNING 으로 센다.
- `needsCheck(s) && s.agent` 로 고르는 세 곳(면접 종류 없이 다시 만들기, 확인 필요 모두 다시 만들기, 예약)에 `&& !s.partialRunning`.
- `npm run dev`(가짜 서버)와 목업에서만 쓴다.

## 5. 확인

### 5.1 명령

```text
backend: ./gradlew build
frontend: npm run check
```

### 5.2 화면에서 눌러 볼 것

사내 backend + agent + frontend 를 띄우고 관리자로 로그인한다.

| # | 할 것 | 기대 결과 |
|---|---|---|
| 1 | 신입 › 지원자 · 질문 › 질문이 "개수 부족"이나 "대체 질문"인 지원자(면접일 전)의 팝업 › 질문 하나를 골라 다시 만들기 › 끝나기 전에 목록 줄의 "다시 만들기"(면접 종류를 고르지 않는 것) | 그 면접 종류는 접수되지 않는다(다른 것이 없으면 "다시 만들 질문이 없습니다") |
| 2 | 1 이 끝날 때까지 기다린다 | 고른 질문만 "다시 만듦". 통째로 바뀌지 않는다 |
| 3 | 시즌에 질문을 만드는 지원자가 있을 때(지원자 파일을 올린 직후 등), 다른 지원자의 팝업에서 "사전 리포트 다시 만들기" | 끝날 때까지 "만드는 중"이고, 끝난 뒤에 "다시 만들었습니다" 알림 |
| 4 | 고른 질문 다시 만들기를 하고 끝날 때까지 팝업을 열어 둔다 | 끝날 때 "고른 질문을 다시 만들었습니다…" 알림 하나만 |
| 5 | (가능하면) 고른 질문 다시 만들기를 접수한 직후 백엔드를 다시 띄우고 12분 남짓 기다린다 | 그 면접 종류가 "실패"(앞의 질문을 보여 줌)가 되고 다시 만들 수 있다 |

## 6. 되돌리기

- `dev` 에 합치기 전이면 작업 브랜치를 지운다. 합친 뒤면 `git revert <합친 커밋>`. 두 레포는 따로 되돌려도 된다.
- DB 변경이 없다. 설정 키 `selected-stale-minutes` 는 남아 있어도 해가 없다(코드가 읽지 않는다).

## 7. 옮긴 뒤 알려 줄 것

외부 작업자에게 아래를 알려 준다(파일 이름과 말로만. 사내 코드는 붙이지 않는다).

- 충돌 난 파일과, 사내 쪽에 무엇이 있어서 부딪쳤는지 한 줄씩
- 사내 Agent 제한 시간과 `selected-stale-minutes` 로 둔 값
- 5.2 에서 기대와 다른 번호
- 이 설명서에서 틀렸거나 모자랐던 것

## 8. 외부에서 확인한 범위

- 외부 PC 에서 backend `./gradlew build`, frontend `npm run check` 통과. H1 검사(4.3)는 고치기 전 코드에서 실패하고 고친 코드에서 통과하는 것을 봤다.
- 외부 로컬 가짜 서버(5174)에서 경력으로 5.2 의 4 를 봤다: 알림이 "…다시 만들기 시작했습니다"와 "고른 질문을 다시 만들었습니다…" 둘뿐이었다.
- 5.2 의 1 · 2 · 3 · 5 는 화면에서 보지 않았다(1 · 2 는 4.3 의 자동 검사로, 3 · 5 는 코드로만 봤다). M1 은 자동 검사가 없다.
- 3장 그대로 시험했다: GitHub 에서 외부 main 을 새로 받아 원격 연결을 끊은 레포를 "사내 레포"로 삼고, 패치를 레포 밖에 내려받아 `git am -3` 로 얹었다(Windows).
  - P003 → P007 을 얹은 레포에 P008: 두 패치가 충돌 없이 얹혔고, backend `./gradlew build` · frontend `npm run check` 가 통과했다.
  - P006 없이 P008 만: frontend 패치 2 가 충돌했다. backend 패치 1 은 얹혔다. **P006 을 먼저 옮긴다.**
  - 사내 레포에서 충돌이 날지는 사내 코드에 달려 있다.
