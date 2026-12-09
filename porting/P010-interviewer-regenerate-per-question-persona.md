# 이식 설명서 P010 — 면접위원의 고른 질문 다시 만들기를 질문별 페르소나로 (목업 2026-12-09)

> 이 문서는 외부(GitHub)에서 고친 것을 사내 레포로 옮기는 설명서다. 사내에서 OpenCode 에게 이 문서를 주고 "이 설명서대로 옮겨 줘"라고 시키면 된다.
> **사내 레포에는 외부 레포를 연결하지 않는다**(원격을 더하지 않고, 외부 레포를 받아 합치지 않는다). 변경분을 패치 파일로 내려받아 사내 레포 밖에 두고, 그 파일만 얹는다.
> 사람이 읽을 곳: 1장, 6장, 8장. OpenCode 가 따를 곳: 2 ~ 7장.

## 1. 무엇이 바뀌나

면접위원 › 신입 › 조 준비와 면접위원 › 경력 › 사전 리포트(면접 전)의 "질문 다시 만들기"를 목업(2026-12-09 "질문별로 페르소나를 적용")과 같게 바꾼다. 2026-12-10 사용자 결정: "목업대로 옮겨".

| # | 전 | 후 |
|---|---|---|
| 1 | 머리에 "질문 다시 만들기" 단추(모두 새로 만들기. 페르소나 + 이유 · 직접 쓰기 팝업) | 단추가 없다. 모두 바꾸려면 "전체 선택" 뒤 "고른 질문 다시 만들기" |
| 2 | "고른 질문 다시 만들기"는 한 줄로 한 번 더 묻고, 지금 적용된 페르소나로 만든다 | 페르소나를 고르는 팝업이 뜬다. 첫 칸은 "페르소나 없이". 하나를 골라야 만들 수 있다 |
| 3 | 예상 꼬리 질문만 고르면 409(경력 화면에는 체크 칸이 보였는데 서버가 받지 않았다. 신입 화면에는 체크 칸이 없었다) | 예상 꼬리 질문만 골라 다시 만들 수 있다(`질문 id#f순번`. 관리자의 지원자 팝업과 같은 규칙) |
| 4 | 페르소나는 묶음 전체에 하나(위쪽 띠의 배지) | 질문마다, 예상 꼬리 질문마다 그 페르소나의 배지. 페르소나 없이 만들었으면 "다시 만듦". 신입 조 면접 화면에도 보인다 |
| 5 | 띠: 페르소나 배지 · 이유 · 만든 때 · n번째 | 띠: "질문 n개 · 꼬리 질문 n개 · 마지막 시각" |
| 6 | "다시 만듦"은 마지막에 바꾼 질문에만 | 뒤에 다른 질문을 다시 만들어도 남는다 |
| 7 | 다시 만드는 이유 · 직접 쓰기 | 뺐다(저장하지 않았고 질문에도 반영되지 않았다) |

- **옮기지 않은 것**: 경력 면접 방(면접 중)의 질문별 페르소나 배지. 목업에는 있다.
- 바뀌는 레포: **API 명세(세 레포 복사본과 공통 문서 원본)**, **backend 코드**, **frontend 코드**. agent 코드 · DB 는 바뀌지 않는다(꼬리 질문만 다시 만드는 Agent 4.1.1 이 이미 페르소나를 받는다. 질문마다의 페르소나는 표에 칸을 늘리지 않고 구한다. 4.2).
- `questionIds` 없이 보내는 요청(모두 다시 만들기)은 서버가 여전히 받는다. 화면은 쓰지 않는다.

## 2. 가져올 패치

| 순서 | 얹을 사내 레포 | 저장할 파일 이름 | 내려받을 주소 |
|---|---|---|---|
| 1 | backend | `P010-backend-1.patch` | `https://github.com/ah-boo/interview-backend-v2/commit/b5aa52c8f196c1eaf762b9a6d62dcd4e9230c076.patch` |
| 2 | backend | `P010-backend-2.patch` | `https://github.com/ah-boo/interview-backend-v2/commit/f97a2520ded1aff83eee7bd251bd516d7d8b9f2e.patch` |
| 3 | frontend | `P010-frontend-1.patch` | `https://github.com/ah-boo/interview-frontend-v2/commit/b6a07738311acef1fd076baa53b54d709f4d9933.patch` |
| 4 | frontend | `P010-frontend-2.patch` | `https://github.com/ah-boo/interview-frontend-v2/commit/e77119ada416fdc51d4b0d8c5a71820efde93189.patch` |
| 5 | agent | `P010-agent-1.patch` | `https://github.com/ah-boo/interview-agent-v2/commit/fef35ba87d5147c45b63aa582e8d45fe321fafa3.patch` |

- 패치 1 · 3 · 5 의 제목(같다): `[API 변경] contract: 면접위원의 고른 질문 다시 만들기에 질문별 페르소나 · 예상 꼬리 질문 고르기(12.1 · 12.2 의 personaId, "질문 id#f순번", questions[].persona · followPersonas, regen.mains · follows)`. `docs/contract/api-contract.md` 한 파일만 바뀐다.
- 패치 2 의 제목: `interviewer: 고른 질문 다시 만들기를 질문별 페르소나로, 예상 꼬리 질문만 고르기도 받음`
- 패치 4 의 제목: `interviewer: 사전 준비의 다시 만들기를 목업처럼 질문별 페르소나로(페르소나 팝업 · 꼬리 질문 고르기 · 질문마다 배지)`
- 사내 공통 문서의 API 명세 원본(`03-api-contract.md`)도 같은 글로 고친다(4.1).
- **앞서 옮겨야 하는 설명서: P003 ~ P009.** 명세의 같은 절과 `NewGradQuestions` · `ExpQuestions` · `PreparedQuestionList.vue` 의 P006 ~ P009 줄 위에 얹는다.

## 3. 옮기는 순서

### 3.1 패치 내려받기 (사내 레포 밖에)

```text
curl -L -o C:\porting\P010-backend-1.patch https://github.com/ah-boo/interview-backend-v2/commit/b5aa52c8f196c1eaf762b9a6d62dcd4e9230c076.patch
curl -L -o C:\porting\P010-backend-2.patch https://github.com/ah-boo/interview-backend-v2/commit/f97a2520ded1aff83eee7bd251bd516d7d8b9f2e.patch
curl -L -o C:\porting\P010-frontend-1.patch https://github.com/ah-boo/interview-frontend-v2/commit/b6a07738311acef1fd076baa53b54d709f4d9933.patch
curl -L -o C:\porting\P010-frontend-2.patch https://github.com/ah-boo/interview-frontend-v2/commit/e77119ada416fdc51d4b0d8c5a71820efde93189.patch
curl -L -o C:\porting\P010-agent-1.patch https://github.com/ah-boo/interview-agent-v2/commit/fef35ba87d5147c45b63aa582e8d45fe321fafa3.patch
```

- 첫 줄이 `From <2장의 주소에 있는 커밋 번호>` 로 시작하는지 본다.

### 3.2 얹기

API 명세는 문서만 담은 PR 로 먼저 합친다(AGENTS.md 6장). 레포마다 명세 브랜치와 코드 브랜치를 나눈다.

```text
(backend)
git switch dev
git pull
git switch -c docs/contract-interviewer-regen-persona
git am -3 --keep-non-patch C:\porting\P010-backend-1.patch
(이 브랜치로 [API 변경] PR 을 올려 dev 에 합친 뒤)
git switch dev
git pull
git switch -c feat/interviewer-regen-per-question-persona
git am -3 C:\porting\P010-backend-2.patch
```

- **`--keep-non-patch` 를 꼭 붙인다(명세 패치).** 없으면 `git am` 이 제목 앞의 `[API 변경]` 을 지운다(P003 ~ P009 의 명령에는 이 옵션이 없었다. 그때 얹은 명세 커밋의 제목에 `[API 변경]` 이 빠져 있으면 PR 제목에 손으로 붙인다).

frontend: 같은 방법으로 `P010-frontend-1.patch`(명세 브랜치) → 합친 뒤 `P010-frontend-2.patch`(코드 브랜치).

agent: `git switch dev` → `git pull` → `git switch -c docs/contract-interviewer-regen-persona` → `git am -3 --keep-non-patch C:\porting\P010-agent-1.patch`. 코드 브랜치가 없다.

**배포 순서: backend 를 먼저, frontend 를 뒤에.** 새 frontend 는 예상 꼬리 질문 키(`#f`)를 보내고 응답의 `persona` · `regen.mains` 를 읽는다. 옛 backend 에서는 꼬리 질문 고르기가 409 가 되고 배지와 띠의 수가 비어 보인다. 반대로 새 backend + 옛 frontend 는 그대로 동작한다.

### 3.3 안 맞을 때

1. 충돌 표시가 생기면: 4장의 기준으로 그 파일을 고친 뒤 `git add <고친 파일>` → `git am --continue`.
2. 패치가 아예 안 맞으면(`patch does not apply` 등): `git am --abort` 로 되돌린 뒤 4장을 보고 손으로 옮긴다. 커밋 메시지는 패치 제목에 `(외부 <커밋 앞 7자리> 를 손으로 옮김)` 을 붙인다.

## 4. 파일별 내용과 충돌 났을 때의 기준

| 레포 | 파일 | 사내에서 고쳤을 가능성 | 충돌 나면 |
|---|---|---|---|
| 세 레포 | `docs/contract/api-contract.md` | 낮음 | 4.1 |
| backend | `newgrad/NewGradQuestions.java` · `experienced/ExpQuestions.java` | 낮음 | 4.2 |
| backend | `newgrad/NewGradMyService.java` · `experienced/ExperiencedMyService.java` | 중간 | 4.3 |
| backend | `newgrad/NewGradGeneration.java` · `experienced/ExpGeneration.java` | 낮음 | 4.3 |
| backend | `NewGradMyApiTest.java` · `ExperiencedMyApiTest.java` | 낮음 | 4.4 |
| frontend | `components/PersonaBadge.vue`(새 파일), `components/PreparedQuestionList.vue` | 낮음 | 4.5 |
| frontend | `features/interviewer/RegenerateDialog.vue` · `RegenBand.vue` | 낮음 | 4.6 |
| frontend | `features/interviewer/GroupPrepPage.vue` · `PrepPage.vue` · `GroupRoomPage.vue` | 중간 | 4.7 |
| frontend | `mocks/server.js`, `AGENTS.md` | 중간 | 4.8 |

(backend 경로는 `src/main/java/com/interview/` 아래, 테스트는 `src/test/java/com/interview/` 아래, frontend 경로는 `src/` 아래다.)

### 4.1 API 명세 (네 곳 모두 같은 글로)

- **12.1 · 12.2 응답** `questions[]` 에 `persona`(`{ id, name, tone }` 또는 `null`), `followRegenerated[]`, `followPersonas[]` 를 더한다. `regenerated` 는 "내가 다시 만든 질문"이고 뒤에 다른 질문을 다시 만들어도 남는다.
- **`regen`**: `{ at, round, mains, follows, personaId, personaName, personaTone, reasons[], note }`. `mains` 는 다시 만든 질문 수, `follows` 는 따로 다시 만든 꼬리 질문 수.
- **요청**: `{ interviewType, questionIds[], personaId }`(경력은 `interviewType` 없음). 고른 것은 요청의 `personaId` 로 만든다(`null` 이면 페르소나 없이). `questionIds` 에 `질문 id#f순번`(0부터)을 받는다. 모르는 id · 순번은 409 `QUESTION_CHANGED`, 쓸 수 없는 페르소나는 400.
- `reasons` · `note` 는 화면에서 뺐다(보내도 무시).
- 4.1.1 에 면접위원 쪽(12.1 · 12.2)에서도 쓴다는 한 문장.

세 레포의 복사본과 원본이 같은 내용인지 파일 비교로 확인한다.

### 4.2 backend — 질문마다의 표시와 페르소나 (`markMine`)

`NewGradQuestions` · `ExpQuestions` 끝에 `markMine(items, questionSetId, personaOf)` 를 더한다.

- 질문 줄의 `copiedFromQuestionId` 를 거슬러 올라가(최대 50번) 그 줄이 처음 만들어진 묶음을 찾는다.
- 그 묶음이 면접위원의 묶음이면 `regenerated` 는 `true`, 그 묶음의 `personaId` 가 그 질문의 `persona` 다. 기본 묶음이면 `false` · `null`.
- 예상 꼬리 질문도 같은 방법으로 `followRegenerated[]` · `followPersonas[]`. 부모 질문과 처음 묶음이 다른 꼬리 질문의 수가 `follows` 다.
- **표에 칸을 늘리지 않는다.** 사내에서 질문 줄에 페르소나 칸을 이미 두었다면 그것을 쓰고 이 함수는 얹지 않는다(7장에 알려 준다).

### 4.3 backend — 서비스

- `regeneratePicked(…, picked, personaId, user)`: 고른 것을 `validPicks` 로 확인하고(관리자 쪽 P007 과 같은 함수) 요청의 페르소나로 만든다. 앞에는 지금 적용된 페르소나를 썼다.
- 페르소나 확인(400)을 고른 것 처리 앞으로 옮긴다.
- 조회: 내 묶음 · 기본 묶음 모두 `markMine` 을 거치고, `regenView` 에 `mains` · `follows` 를 더한다. `personaBriefs()` 는 쓸 수 없게 된 페르소나를 `null` 로 돌려준다.
- `NewGradGeneration.generateForInterviewer` · `ExpGeneration.runSelected` 의 `finally` 에 `followUpResults.remove(setId)` 한 줄(꼬리 질문 결과를 남기지 않는다).

### 4.4 backend 테스트

- `#f99` → 409, 쓸 수 없는 페르소나 → 400.
- 꼬리 질문 하나만 페르소나로 다시 만들기: 그 칸만 `followRegenerated` · `followPersonas`, `regen.follows` 는 1.
- 질문 하나를 페르소나로: 그 질문의 `persona` 와 꼬리 질문 모두의 `followPersonas`.
- 앞서 다시 만든 질문은 뒤의 다시 만들기 뒤에도 `regenerated` 가 `true`(전의 검사는 `false` 를 기대했다. 바꾼다).

### 4.5 frontend — 배지와 공용 목록

- `PersonaBadge.vue`: `persona: { name, tone }` 를 페르소나 배지 색으로 그린다. **색 · 모양은 사내의 페르소나 배지를 따른다.**
- `PreparedQuestionList.vue`: `q.persona` 가 있으면 질문 유형 배지 앞에 배지, "다시 만듦"은 `q.regenerated && !q.persona` 일 때만. 꼬리 질문은 "예상 꼬리 n" 뒤에 `followPersonas[i]` 배지, 없고 `followRegenerated[i]` 면 "다시 만듦".

### 4.6 frontend — 팝업과 띠

- `RegenerateDialog.vue`: 제목 "고른 질문 다시 만들기". props `applicantName, pickedLabel, personas, others, busy`. 첫 칸 "페르소나 없이" + 사용 중인 페르소나. 고르기 전에는 "다시 만들기"가 잠긴다. `submit` 은 `{ personaId }`(없이는 `null`). 이유 · 직접 쓰기를 뺀다.
- `RegenBand.vue`: 페르소나 배지와 이유를 빼고 `regen.mains` · `follows` · `at` 으로 "질문 n개 · 꼬리 질문 n개 · 마지막 시각".

### 4.7 frontend — 화면

- `GroupPrepPage.vue` · `PrepPage.vue`: 머리의 "질문 다시 만들기" 단추, 한 번 더 묻는 줄(`confirmingPick`), `regeneratePicked` 를 없앤다. "고른 질문 다시 만들기"가 팝업을 열고, `regenerate({ personaId })` 가 `{ interviewType, questionIds, personaId }` 를 보낸다. 고른 것은 "질문 n개 · 꼬리 질문 n개"(`pickedLabel`)로 보인다. 409 `QUESTION_CHANGED` 면 새로 읽는다.
- `GroupPrepPage.vue` 는 목록을 직접 그린다: 꼬리 질문마다 체크 칸(질문을 고르면 함께 체크되고 끌 수 없다)과 배지를 더한다.
- `GroupRoomPage.vue`: 질문과 꼬리 질문에 배지만 더한다(읽기만).
- 사내에서 이 화면들을 고쳤다면 사내 것을 바탕으로 위 동작만 옮긴다. 색 · 선 · 너비 같은 겉모양은 사내 것을 따른다.

### 4.8 frontend — 모의 서버 · AGENTS.md

- `mocks/server.js`: 면접위원 다시 만들기 두 경로를 같은 규칙으로 맞췄다(`applyMyPicks` 등). 사내에서 모의 서버를 쓰지 않으면 이 파일의 충돌은 사내 것을 남긴다.
- `AGENTS.md`: 공용 컴포넌트 목록에 `PersonaBadge` 를 더한 한 줄. 충돌하면 그 이름만 더한다.

## 5. 확인

### 5.1 명령

```text
backend: ./gradlew build
frontend: npm run check
```

agent 는 명세만 바뀌므로 명령이 필요 없다.

### 5.2 화면에서 눌러 볼 것

사내 backend + agent + frontend 를 띄우고 면접위원으로 로그인한다. 면접일이 아직 오지 않은 조(신입)와 면접(경력)에서 한다. 사용 중인 페르소나가 하나 이상 있어야 한다.

| # | 할 것 | 기대 결과 |
|---|---|---|
| 1 | 신입 › 조 준비를 연다 | 머리에 "질문 다시 만들기" 단추가 없다. 질문과 꼬리 질문마다 체크 칸 |
| 2 | 질문 하나와 다른 질문의 꼬리 질문 하나를 고른다 | "질문 1개 · 꼬리 질문 n개 골랐습니다"(n 은 고른 질문의 꼬리 질문 수 + 1) |
| 3 | "고른 질문 다시 만들기" | 팝업. 아무것도 고르지 않아 "다시 만들기"가 잠겨 있다 |
| 4 | 페르소나 하나를 골라 "다시 만들기" | 고른 질문과 그 꼬리 질문, 따로 고른 꼬리 질문에 그 페르소나 배지. 띠에 "질문 1개 · 꼬리 질문 1개 · 마지막 …" |
| 5 | 다른 질문을 골라 "페르소나 없이"로 다시 만든다 | 그 질문에 "다시 만듦". 4의 배지는 그대로 남는다 |
| 6 | 같은 조의 다른 면접위원으로 본다 | 처음 질문이 그대로다 |
| 7 | 조 면접에 들어간다 | 4 · 5의 배지가 질문에 보인다 |
| 8 | "처음 질문으로" | 배지와 띠가 없어진다 |
| 9 | 경력 › 사전 리포트에서 2 ~ 5 · 8 을 한다 | 같다 |

## 6. 되돌리기

- `dev` 에 합치기 전이면 작업 브랜치를 지운다. 합친 뒤면 `git revert <합친 커밋>`. 명세도 되돌릴 때는 명세 PR 도 revert 해 네 곳을 같게 맞춘다.
- frontend 만 되돌려도 된다(새 backend + 옛 frontend 는 동작한다). backend 만 되돌리면 꼬리 질문 고르기가 409 가 된다.
- DB 변경이 없다. 이미 다시 만든 질문은 되돌린 뒤에도 그대로 보인다(배지만 사라진다).

## 7. 옮긴 뒤 알려 줄 것

외부 작업자에게 아래를 알려 준다(파일 이름과 말로만. 사내 코드는 붙이지 않는다).

- 충돌 난 파일과, 사내 쪽에 무엇이 있어서 부딪쳤는지 한 줄씩
- 5.2 에서 기대와 다른 번호
- 사내에서 질문 줄에 페르소나를 따로 저장하고 있는지(4.2)
- 사내 실제 모델에서 페르소나를 달리해 만든 질문의 말투가 눈에 띄게 다른지
- 이 설명서에서 틀렸거나 모자랐던 것

## 8. 외부에서 확인한 범위

- 외부 PC 에서 backend `./gradlew build`, frontend `npm run check` 통과.
- 외부 로컬 가짜 서버(5174)의 신입 조 준비에서 5.2 의 1 ~ 4 를 봤다.
- 외부 로컬 실제 backend(가짜 모델)의 경력 면접에서 API 로: 질문 하나를 페르소나로 다시 만들기, 꼬리 질문 하나만 페르소나 없이 다시 만들기, 바뀐 id 의 409, 처음 질문으로.
- **화면에서 보지 못한 것**: 경력 사전 리포트 화면(5.2 의 9), 실제 backend 에 붙인 신입 조 준비(시험 자료의 조가 모두 면접일이 지났다), 5.2 의 5 ~ 8. 5 · 6 · 8 은 자동 검사로 봤다.
- 3장 그대로 시험했다: 원격 연결을 끊은 레포(외부 main 에 P003 → P009 를 얹은 것)를 "사내 레포"로 삼고, 패치를 레포 밖에 두고 `git am -3` 로 얹었다(Windows).
  - 다섯 패치가 충돌 없이 얹혔고, 세 레포의 명세 복사본이 원본과 같은 내용이 됐다. backend `./gradlew build`, frontend `npm run check` 가 통과했다.
  - `--keep-non-patch` 로 얹으면 제목의 `[API 변경]` 이 남는 것을 봤다.
  - 사내 레포에서 충돌이 날지는 사내 코드에 달려 있다.
