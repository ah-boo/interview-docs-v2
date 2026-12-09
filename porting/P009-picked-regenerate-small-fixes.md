# 이식 설명서 P009 — 고른 질문 다시 만들기의 작은 고침 다섯 가지 (12/10 점검 L1 ~ L6)

> 이 문서는 외부(GitHub)에서 고친 것을 사내 레포로 옮기는 설명서다. 사내에서 OpenCode 에게 이 문서를 주고 "이 설명서대로 옮겨 줘"라고 시키면 된다.
> **사내 레포에는 외부 레포를 연결하지 않는다**(원격을 더하지 않고, 외부 레포를 받아 합치지 않는다). 변경분을 패치 파일로 내려받아 사내 레포 밖에 두고, 그 파일만 얹는다.
> 사람이 읽을 곳: 1장, 6장, 8장. OpenCode 가 따를 곳: 2 ~ 7장.

## 1. 무엇이 바뀌나

2026-12-10 점검의 낮음 항목 여섯 가운데 다섯을 고친다(관리자 › 신입 · 경력 › 지원자 팝업). 2026-12-10 사용자 결정: "권장대로 진행".

| # | 전 | 후 |
|---|---|---|
| L1 | 질문과 다른 질문의 꼬리 질문을 함께 골랐는데 꼬리 질문을 만들지 못하면, 옛 글이 그대로 남은 채 "다시 만들었습니다" | 끝날 때 고른 것 가운데 새로 만들지 못한 것이 있으면 "…다시 만들었지만 꼬리 질문 n개는 만들지 못해 그대로 둡니다" 실패 알림 |
| L2 | 고른 질문 다시 만들기가 실패하면(앞의 질문을 보여 줌) 체크 칸이 없어져 통째 다시 만들기만 남음 | 앞의 질문을 보여 주는 실패 상태에서도 고를 수 있다(서버는 전부터 받았다) |
| L3 | 사전 리포트를 다시 만드는 동안(다시 시도를 기다리는 몇 분 포함) 지금 리포트가 로딩 표시로 가려짐 | 지금 리포트를 그대로 보이고 카드 머리에 "만드는 중" · "다시 시도합니다". 처음 만들 때만 로딩 표시 |
| L5 | 꼬리 질문만 다시 만들어도 끝날 때 "고른 질문을 다시 만들었습니다" | 시작 알림과 같게 "고른 질문 n개 · 꼬리 질문 m개를 다시 만들었습니다…" |
| L6 | 사전 리포트만 다시 만든 뒤 꼬리 질문 하나만 다시 만들어도 "사전 리포트를 다시 만들기 전에 만든 질문" 경고(`briefChanged`)가 사라짐 | 고른 것만 다시 만든 묶음은 앞의 묶음의 경고를 이어받는다. 통째로(또는 질문을 모두 골라) 다시 만들 때까지 남는다 |

- **고치지 않은 것 L4**: 관리자 둘이 거의 같은 때 누르면 만드는 묶음이 둘 생길 수 있다(전부터 있던 문제, 아주 드묾). 공통 문서 27의 9절에 적어 두었다.
- 바뀌는 레포: **API 명세(세 레포 복사본과 공통 문서 원본. L6 의 한 문장)**, **backend 코드**, **frontend 코드**. agent 코드 · DB 는 바뀌지 않는다.

## 2. 가져올 패치

| 순서 | 얹을 사내 레포 | 저장할 파일 이름 | 내려받을 주소 |
|---|---|---|---|
| 1 | backend | `P009-backend-1.patch` | `https://github.com/ah-boo/interview-backend-v2/commit/420e711c603319a8bf709c7aab0a759fb0ef2201.patch` |
| 2 | backend | `P009-backend-2.patch` | `https://github.com/ah-boo/interview-backend-v2/commit/f50888fbdfb53659f50dfa019f476c81c1970f53.patch` |
| 3 | frontend | `P009-frontend-1.patch` | `https://github.com/ah-boo/interview-frontend-v2/commit/7219761046e976df038095b885bb031724f8437e.patch` |
| 4 | frontend | `P009-frontend-2.patch` | `https://github.com/ah-boo/interview-frontend-v2/commit/21ce632027f2b28b092032771e46173e7d63767f.patch` |
| 5 | agent | `P009-agent-1.patch` | `https://github.com/ah-boo/interview-agent-v2/commit/ca44e8660968afbc764bba9381a075ca3d061ad7.patch` |

- 패치 1 · 3 · 5 의 제목(같다): `[API 변경] contract: 고른 질문만 다시 만든 묶음의 briefChanged 는 앞의 묶음을 따른다`. `docs/contract/api-contract.md` 한 파일만 바뀐다.
- 패치 2 의 제목: `applicant: 고른 질문만 다시 만든 묶음은 사전 리포트 경고(briefChanged)를 앞의 묶음에서 이어받음`
- 패치 4 의 제목: `applicant: 고른 질문 다시 만들기의 끝 알림 · 실패 뒤 고르기 · 사전 리포트 다시 만드는 중 보이기`
- 사내 공통 문서의 API 명세 원본(`03-api-contract.md`)도 같은 글로 고친다(4.1).
- **앞서 옮겨야 하는 설명서: P005 ~ P008.** 고치는 곳이 P005(`briefChanged`), P006(고른 질문 다시 만들기), P007(꼬리 질문 고르기), P008(알림)의 줄이다. 그것 없이 얹으면 다섯 패치 모두 충돌한다(8장).

## 3. 옮기는 순서

### 3.1 패치 내려받기 (사내 레포 밖에)

```text
curl -L -o C:\porting\P009-backend-1.patch https://github.com/ah-boo/interview-backend-v2/commit/420e711c603319a8bf709c7aab0a759fb0ef2201.patch
curl -L -o C:\porting\P009-backend-2.patch https://github.com/ah-boo/interview-backend-v2/commit/f50888fbdfb53659f50dfa019f476c81c1970f53.patch
curl -L -o C:\porting\P009-frontend-1.patch https://github.com/ah-boo/interview-frontend-v2/commit/7219761046e976df038095b885bb031724f8437e.patch
curl -L -o C:\porting\P009-frontend-2.patch https://github.com/ah-boo/interview-frontend-v2/commit/21ce632027f2b28b092032771e46173e7d63767f.patch
curl -L -o C:\porting\P009-agent-1.patch https://github.com/ah-boo/interview-agent-v2/commit/ca44e8660968afbc764bba9381a075ca3d061ad7.patch
```

- 첫 줄이 `From <2장의 주소에 있는 커밋 번호>` 로 시작하는지 본다.

### 3.2 얹기

API 명세는 문서만 담은 PR 로 먼저 합친다(AGENTS.md 6장). 레포마다 명세 브랜치와 코드 브랜치를 나눈다.

```text
(backend)
git switch dev
git pull
git switch -c docs/contract-brief-changed-picked
git am -3 C:\porting\P009-backend-1.patch
(이 브랜치로 [API 변경] PR 을 올려 dev 에 합친 뒤)
git switch dev
git pull
git switch -c fix/picked-regenerate-small
git am -3 C:\porting\P009-backend-2.patch
```

frontend: 같은 방법으로 `P009-frontend-1.patch`(명세 브랜치) → 합친 뒤 `P009-frontend-2.patch`(코드 브랜치).

agent: `git switch dev` → `git pull` → `git switch -c docs/contract-brief-changed-picked` → `git am -3 C:\porting\P009-agent-1.patch`. 코드 브랜치가 없다.

배포 순서는 상관없다. backend 와 frontend 는 따로 동작한다.

### 3.3 안 맞을 때

1. 충돌 표시가 생기면: 4장의 기준으로 그 파일을 고친 뒤 `git add <고친 파일>` → `git am --continue`.
2. 패치가 아예 안 맞으면(`patch does not apply` 등): `git am --abort` 로 되돌린 뒤 4장을 보고 손으로 옮긴다. 커밋 메시지는 패치 제목에 `(외부 <커밋 앞 7자리> 를 손으로 옮김)` 을 붙인다.

## 4. 파일별 내용과 충돌 났을 때의 기준

| 레포 | 파일 | 사내에서 고쳤을 가능성 | 충돌 나면 |
|---|---|---|---|
| 세 레포 | `docs/contract/api-contract.md` | 낮음 | 4.1 |
| backend | `newgrad/NewGradQuestions.java` · `experienced/ExpQuestions.java`, `NewGradApplicantService.java` · `ExperiencedApplicantService.java` | 낮음 | 4.2 |
| backend | `NewGradApiTest.java` | 낮음 | 4.3 |
| frontend | `lib/question-check.js` | 낮음 | 4.4 |
| frontend | `components/ApplicantQuestionDialog.vue` | 중간 | 4.5 |

(backend 경로는 `src/main/java/com/interview/` 아래, 테스트는 `src/test/java/com/interview/` 아래, frontend 경로는 `src/` 아래다.)

### 4.1 API 명세 (네 곳 모두 같은 글로)

10.2 의 `interviews[].briefChanged` 문단 끝 문장 "질문을 다시 만들면(고른 질문만 다시 만들기 포함) 그 묶음은 지금 리포트로 만든 것이 되어 `false` 다." 를 바꾼다: 통째로 다시 만들면 `false`, 고른 질문(또는 예상 꼬리 질문)만 다시 만들면 고르지 않은 것을 앞의 묶음에서 옮겨 오므로 앞의 묶음을 따른다(2026-12-10 바뀜), 질문을 모두 골라 다시 만든 것은 통째와 같다. 11.3 의 경력 문장은 "10.2 와 같은 뜻"이라 그대로다.

세 레포의 복사본과 원본이 같은 내용인지 파일 비교로 확인한다.

### 4.2 backend — L6

- `NewGradQuestions` · `ExpQuestions` 끝에 `questionsReportId(set)` 와 `hasCopied(questionSetId)` 를 더한다: 범위가 `SELECTED` 이고 바탕 묶음이 있으며 옮겨 적은 줄(`copiedFromQuestionId`)이 있으면 바탕 묶음으로 거슬러 올라가, 그렇지 않은 첫 묶음의 `preInterviewReportId` 를 돌려준다(최대 50번).
- 두 서비스의 `briefChanged` 계산에서 `set.current.getPreInterviewReportId()` 를 `questions.questionsReportId(set.current)` 로 바꾼다.
- 지원자 팝업을 열 때 질문 줄을 한 번 더 읽는다(고른 질문만 다시 만든 묶음일 때만. 지원자 한 명이라 부담은 작다).

### 4.3 backend 테스트

`NewGradApiTest` 의 사전 리포트만 다시 만들기 검사 다음에: `briefChanged` 가 `true` 인 채 첫 질문의 `#f0` 만 다시 만들고, 끝난 뒤에도 `briefChanged` 가 `true` 인지 본다. 고치기 전 코드에서는 이 검사가 실패한다.

### 4.4 `question-check.js` — L1 · L5

- `splitPicks` · `pickedWhat`(고른 것을 "질문 n개 · 꼬리 질문 m개"로), `lastPicks`(마지막으로 건 고른 질문 다시 만들기. 팝업을 다시 열면 지운다), `partialDoneToast()`.
- 끝났을 때: 고른 질문 수보다 `regenerated` 인 질문이 적거나, 고른 꼬리 질문의 `followRegenerated[i]` 가 `false` 면 실패 알림. 아니면 "고른 … 를 다시 만들었습니다…". 팝업을 다시 열어 고른 것을 모르면 전의 글.

### 4.5 `ApplicantQuestionDialog.vue` — L2 · L3

- `pickable`: 상태가 `OK` · `SHORT` · `FALLBACK` 이거나, `FAILED` 이면서 `showingPrevious` 일 때.
- `BriefCard` 의 `loading`: `briefRunning && !detail.briefInfo?.generatedAt`(지금 쓰는 리포트가 없을 때만).
- 색 · 선 같은 겉모양은 사내 것을 따른다.

## 5. 확인

### 5.1 명령

```text
backend: ./gradlew build
frontend: npm run check
```

agent 는 명세만 바뀌므로 명령이 필요 없다.

### 5.2 화면에서 눌러 볼 것

사내 backend + agent + frontend 를 띄우고 관리자로 로그인한다. 면접일이 아직 오지 않은 지원자의 팝업에서 한다.

| # | 할 것 | 기대 결과 |
|---|---|---|
| 1 | 꼬리 질문 하나만 골라 다시 만들고 끝날 때까지 기다린다 | 끝 알림이 "고른 꼬리 질문 1개를 다시 만들었습니다…" |
| 2 | "사전 리포트 다시 만들기" › "다시 만들기" | 만드는 동안 지금 리포트가 그대로 보이고 머리에 "만드는 중" |
| 3 | 2 가 끝난 뒤(질문 위에 "사전 리포트를 다시 만들기 전에 만든 질문" 경고) 꼬리 질문 하나만 다시 만든다 | 끝난 뒤에도 경고가 남는다. 통째로 다시 만들면 사라진다 |
| 4 | (가능하면) Agent 를 끄고 고른 질문 다시 만들기 › 실패 | 앞의 질문이 보이고 체크 칸이 남아 다시 고를 수 있다 |
| 5 | (가능하면) 질문 하나와 다른 질문의 꼬리 질문을 골라, 꼬리 질문 만들기만 실패하게 한다 | "…꼬리 질문 1개는 만들지 못해 그대로 둡니다" 실패 알림 |

## 6. 되돌리기

- `dev` 에 합치기 전이면 작업 브랜치를 지운다. 합친 뒤면 `git revert <합친 커밋>`. 명세도 되돌릴 때는 명세 PR 도 revert 해 네 곳을 같게 맞춘다.
- DB 변경이 없다.

## 7. 옮긴 뒤 알려 줄 것

외부 작업자에게 아래를 알려 준다(파일 이름과 말로만. 사내 코드는 붙이지 않는다).

- 충돌 난 파일과, 사내 쪽에 무엇이 있어서 부딪쳤는지 한 줄씩
- 5.2 에서 기대와 다른 번호
- 사내 실제 모델에서 5.2 의 5(일부만 실패)를 본 적이 있는지
- 이 설명서에서 틀렸거나 모자랐던 것

## 8. 외부에서 확인한 범위

- 외부 PC 에서 backend `./gradlew build`, frontend `npm run check` 통과. L6 검사(4.3)는 고치기 전 코드에서 실패하고 고친 코드에서 통과하는 것을 봤다.
- 외부 로컬 가짜 서버(5174)에서 경력으로 5.2 의 1 · 2 를 봤다.
- 5.2 의 3 은 자동 검사로만, 4 · 5 는 코드로만 봤다(L1 · L2 는 화면에서 재현하지 못했다).
- 3장 그대로 시험했다: GitHub 에서 외부 main 을 새로 받아 원격 연결을 끊은 레포를 "사내 레포"로 삼고, 패치를 레포 밖에 내려받아 `git am -3` 로 얹었다(Windows).
  - P003 → P008 을 얹은 레포에 P009: 다섯 패치가 충돌 없이 얹혔고, 세 레포의 명세 복사본이 같은 내용이 됐다. backend `./gradlew build`, agent pytest, frontend `npm run check` 가 통과했다.
  - main 에 P009 만: 다섯 패치 모두 충돌했다. **P005 ~ P008 을 먼저 옮긴다.**
  - 사내 레포에서 충돌이 날지는 사내 코드에 달려 있다.
