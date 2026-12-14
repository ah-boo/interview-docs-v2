# 이식 설명서 P014 — 신입 지원자 탭: 지원자 상태 세 칸, "올라온 정보" · "지원자 파일" 카드 · 유형 셀렉트 · 유형 열 지움

> 이 문서는 외부(GitHub)에서 고친 것을 사내 레포로 옮기는 설명서다. 사내에서 OpenCode 에게 이 문서를 주고 "이 설명서대로 옮겨 줘"라고 시키면 된다.
> **사내 레포에는 외부 레포를 연결하지 않는다**(원격을 더하지 않고, 외부 레포를 받아 합치지 않는다). 변경분을 패치 파일로 내려받아 사내 레포 밖에 두고, 그 파일만 얹는다.
> 규칙: [README.md](README.md). 사람이 읽을 곳: 1장, 6장, 8장. OpenCode 가 따를 곳: 2 ~ 7장.

## 1. 무엇이 바뀌나

관리자 › 신입 › 채용 시즌 › **지원자 탭**의 목록. 근거: 목업 2026-12-14 사용자 결정 "지원자 목록은 지원자의 상태를 보여주도록 수정하자 / 올라온 정보는 삭제하고 / 리포트 생성 유무, 질문 생성 유무, 면접 일정 유무", "Y/N보다는 생성/미생성 같은 텍스트로", "지원자 파일 설명 박스는 그냥 지우자"(목업 커밋 `f658ab4`).

| | 전 | 후 |
|---|---|---|
| 지원자 탭 목록 열 | 지원자 · 유형 · 지원 직군 · 전공계열 · **올라온 정보** | 지원자 · 지원 직군 · 전공계열 · **사전 리포트 · 질문 · 면접 일정** |
| 질문 탭 목록 열 | 지원자 · 유형 · 지원 직군 · 질문 | 지원자 · 지원 직군 · 질문 |
| 사전 리포트 칸 | - | 있음 · 만드는 중 · 실패 · 만들기 전 |
| 질문 칸 | - | 정상 · 확인 필요 · 만드는 중 · 만들기 전(모든 면접 종류가 만들기 전일 때) · **실패**(면접일이 지나 잠겼는데 정상이 아닌 면접 종류가 있을 때). 마우스를 올리면 "인성 정상 · 직무 실패"처럼 |
| 면접 일정 칸 | - | 있음 · 일부 없음 · 없음. 마우스를 올리면 "인성 12.11 (금) · 직무 일정 없음"처럼 |
| 오른쪽 "지원자 파일" 카드 | 있음 | **지움**. 목록이 폭을 다 쓴다. 빠진 파일 · 기본사항 없음 · 접수번호가 안 맞는 줄은 목록 위 경고 줄에 그대로 |
| 목록 위 "유형 전체" 셀렉트 | 있음(지원자 · 질문 탭) | **지움**(2026-12-14 사용자 지시 "유형 selet 박스는 빼자"). 거르기는 지원부문 · 검색(질문 탭은 + 확인 필요만) |
| "유형" 열 | 있음(두 탭) | **지움**(같은 날 "목록에서도 빼자"). 시즌을 만들 때 유형을 하나 고르므로(P012) 시즌 안에서는 모두 같다 |
| 질문 탭 오른쪽 카드 자리 | 1100px 이상이면 목록 옆(P013) | **1024px** 이상이면 목록 옆(목업과 같다. 유형 열이 빠져 1024 에서도 넘치지 않는다) |

- 바뀌는 레포: **API 명세(네 레포) · backend · frontend**. agent 는 명세 파일만.
- API: 신입 지원자 목록(`GET /new-grad/seasons/{id}/applicants`)의 줄에 `briefState` · `scheduleState` · `schedules[]` 를 **더한다**. 지운 칸은 없다(`counts` 는 그대로 온다. 화면이 안 쓸 뿐).
- **DB 변경 없음**(이미 있는 사전 리포트 표 · 지원자 일정 표에서 센다. 돌릴 SQL 이 없다).
- 질문 탭은 유형 셀렉트가 빠지는 것만 바뀐다. 면접 일정 탭 · 지원자 팝업은 바뀌지 않는다.
- API 의 `applicantType` 쿼리는 그대로 둔다(화면이 보내지 않을 뿐. 명세는 바꾸지 않는다).
- 목업과 다른 곳(일부러):
  - 질문 칸에 **"실패"** 를 더했다(2026-12-14 사용자 결정 "1번으로"). 서버의 `questionState` 는 잠긴 것을 확인 필요에서 빼서 `OK` 를 주는데, 목업처럼 그대로 보이면 실패한 지원자가 "정상"으로 보인다. 화면이 `questionState` 가 `OK` 이고 쓰다가 끈 것이 아닌 면접 종류 가운데 `status` 가 `OK` 가 아닌 것이 있으면 "실패"로 보인다(API 는 바꾸지 않는다).
  - 사전 리포트에 **"실패"** 를 더했다. 목업은 질문으로 미루어 세지만 개발은 사전 리포트 표를 본다(만들지 못했고 지금 쓰는 리포트가 없을 때).

## 2. 가져올 패치

| 순서 | 얹을 사내 레포 | 저장할 파일 이름 | 내려받을 주소 |
|---|---|---|---|
| 1 | backend | `P014-contract-backend.patch` | `https://github.com/ah-boo/interview-backend-v2/commit/bb43f07dcc8e905860091bfada6377e6a0f6d7b8.patch` |
| 2 | frontend | `P014-contract-frontend.patch` | `https://github.com/ah-boo/interview-frontend-v2/commit/ce9ec74a53fc23cfca73cdacad7a7dc16b4d2a57.patch` |
| 3 | agent | `P014-contract-agent.patch` | `https://github.com/ah-boo/interview-agent-v2/commit/ac86f3383bd568b17b82115a11c605a58b1b40f6.patch` |
| 4 | backend | `P014-backend-1.patch` | `https://github.com/ah-boo/interview-backend-v2/commit/6392288bebed6a47153e487499825ce19de5e03a.patch` |
| 5 | frontend | `P014-frontend-1.patch` | `https://github.com/ah-boo/interview-frontend-v2/commit/31d3da417fda5d0f3b2084f88c3b6c7cd3da25f3.patch` |

- 1 ~ 3 제목: `[API 변경] contract: 신입 지원자 목록 줄에 지원자 상태(briefState · scheduleState · schedules)를 더한다`
- 4 제목: `newgrad: 지원자 목록 줄에 사전 리포트 · 면접 일정 상태를 더한다`
- 5 제목: `newgrad: 지원자 탭에 지원자 상태 세 칸을 넣고 "올라온 정보" 칸 · "지원자 파일" 카드 · 유형 셀렉트와 열을 지운다`
- 외부 커밋(외부 main): 명세 backend `bb43f07` · frontend `ce9ec74` · agent `ac86f33`, backend `6392288`, frontend `31d3da4`.
- 화면 전후: [img/P014-before-applicants.png](img/P014-before-applicants.png) → [img/P014-after-applicants.png](img/P014-after-applicants.png), [img/P014-before-questions.png](img/P014-before-questions.png) → [img/P014-after-questions.png](img/P014-after-questions.png)
- 앞서 옮겨야 하는 설명서: **P013**(5번이 같은 `ApplicantsTab.vue` 를 고친다).

## 3. 옮기는 순서

```text
curl -L -o C:\porting\P014-contract-backend.patch https://github.com/ah-boo/interview-backend-v2/commit/bb43f07dcc8e905860091bfada6377e6a0f6d7b8.patch
curl -L -o C:\porting\P014-contract-frontend.patch https://github.com/ah-boo/interview-frontend-v2/commit/ce9ec74a53fc23cfca73cdacad7a7dc16b4d2a57.patch
curl -L -o C:\porting\P014-contract-agent.patch https://github.com/ah-boo/interview-agent-v2/commit/ac86f3383bd568b17b82115a11c605a58b1b40f6.patch
curl -L -o C:\porting\P014-backend-1.patch https://github.com/ah-boo/interview-backend-v2/commit/6392288bebed6a47153e487499825ce19de5e03a.patch
curl -L -o C:\porting\P014-frontend-1.patch https://github.com/ah-boo/interview-frontend-v2/commit/31d3da417fda5d0f3b2084f88c3b6c7cd3da25f3.patch
```

파일마다 첫 줄이 `From <그 해시>` 로 시작하는지 본다. 레포마다(`dev` 에서 새 가지 `feat/applicant-status`):

| 레포 | 얹을 것(순서대로) |
|---|---|
| backend | `git am -3 C:\porting\P014-contract-backend.patch` → `git am -3 C:\porting\P014-backend-1.patch` |
| frontend | `git am -3 C:\porting\P014-contract-frontend.patch` → `git am -3 C:\porting\P014-frontend-1.patch` |
| agent | `git am -3 C:\porting\P014-contract-agent.patch` |

**DB 변경**: 없음.

**올리는 순서**: backend 를 먼저 올린다(새 칸이 없는 옛 backend 와 새 frontend 가 만나면 세 칸이 빈 배지로 보인다).

**안 맞을 때**: 충돌 표시가 생기면 4장의 기준으로 고친 뒤 `git add <파일>` → `git am --continue`. 아예 안 맞으면 `git am --abort` 하고 4장을 보고 손으로 옮긴다(커밋 제목 끝에 `(외부 <해시> 를 손으로 옮김)`).

## 4. 파일별 내용과 충돌 났을 때의 기준

| 파일 | 사내에서 고쳤을 가능성 | 충돌 나면 |
|---|---|---|
| `docs/contract/api-contract.md`(docs 레포는 `03-api-contract.md`) | 낮음 | 10.2 목록 예시 JSON 에 `briefState` · `scheduleState` · `schedules` 와 "지원자 상태" 설명 셋. 지원자 한 명 응답의 `applicant` 설명에 세 칸을 뺀다는 말 |
| backend `newgrad/NewGradApplicantList.java` | 낮음 | 화면에 보일 쪽 지원자로 `questions.context(data, 접수번호들)` 를 읽고 줄마다 `putStates(...)`. `putStates`: briefState = 최근 리포트가 만드는 중이면 RUNNING, 지금 쓰는 리포트가 있으면 READY, 최근이 FAILED 면 FAILED, 아니면 NONE. schedules = 면접 종류(질문 묶음)마다 `scheduledDate`. scheduleState = ALL · PARTIAL · NONE |
| backend `newgrad/NewGradStore.java` | 낮음 | `Snapshot.scheduledDate(접수번호, 면접 종류)`: 그 면접 종류의 지원자 일정 날짜만(다른 종류로 대신하지 않음) |
| backend `NewGradSeasonScheduleTest.java` | 낮음 | 목록의 `schedules` · `scheduleState`(ALL · PARTIAL) 검사 |
| frontend `src/lib/labels.js` | 낮음 | `BRIEF_STATE` · `APPLICANT_QUESTION_STATE`(`FAILED` '실패' 포함) · `SCHEDULE_STATE`(글과 색) |
| frontend `src/features/newgrad/ApplicantsTab.vue` | 중간 | "올라온 정보" 열(`infoOf` · `infoSummary`)을 지우고 `stateCells` 세 칸(글 배지 + `title`). 지원자 탭에서 "지원자 파일" 카드와 `CardHead` · `CircleOff` 가져오기를 지운다. 그리드는 질문 탭에서만 두 칸(`isQ ? 'min-[1100px]:grid-cols-[minmax(0,1fr)_380px]' : ''`). 목록 밑 안내 글. 유형 셀렉트: `type` ref · `TYPE_TABS` · `<select v-model="type">` 를 지우고, 목록 읽기에서 `applicantType` 을 빼고, `watch` · 빈 화면 조건에서 `type` 을 뺀다. 유형 열: `<th>유형</th>` · `typeName(a.applicantType)` 칸과 `useNewGradTypes` 가져오기를 지운다. 그리드는 `lg:grid-cols-[minmax(0,1fr)_380px]`(질문 탭만). 사내에서 열을 더했다면 1024 에서 표가 넘치지 않는지 본다 |
| frontend `src/mocks/server.js` | 낮음 | `ngApplicantState`: 가짜 서버의 목록 줄에 세 칸 |

## 5. 확인

### 5.1 명령

- backend: `./gradlew cleanTest build`
- frontend: `npm run check`

### 5.2 화면에서 눌러 볼 것

1. 관리자 › 신입 › 지원자가 있는 시즌 › 지원자 탭. 열이 지원자 · 유형 · 지원 직군 · 전공계열 · 사전 리포트 · 질문 · 면접 일정이고 "올라온 정보"가 없다. 오른쪽 "지원자 파일" 카드가 없고 목록이 폭을 다 쓴다.
2. 세 칸이 점 있는 글 배지다. 질문 · 면접 일정 칸에 마우스를 올리면 면접 종류마다의 내용이 나온다.
3. 면접일이 지나 잠겼고 질문을 만들지 못한 지원자는 질문 칸이 "실패"(빨강)다("정상"이 아니다).
   인성 면접 일정만 올린 지원자는 면접 일정 "일부 없음", 둘 다 올린 지원자는 "있음".
4. 두 탭 모두 목록 위에 "유형 전체" 셀렉트가 없고 "지원부문 전체" · 검색만 있다. "유형" 열도 없다.
   화면 폭 1024: 질문 탭의 오른쪽 "면접 질문" 카드가 목록 옆에 있고 표가 넘치지 않는다.
5. 질문 탭은 그 밖에 전과 같다(오른쪽 "면접 질문" 카드가 있다).

## 6. 되돌리기

레포마다 `git revert`(frontend → backend → 명세 순서). DB 는 바뀌지 않았다.

## 7. 옮긴 뒤 알려 줄 것

- 손으로 옮긴 파일이 있었는지
- 사내 데이터에서 세 칸이 실제 상태와 맞게 보이는지(특히 사전 리포트 "실패")

## 8. 외부에서 확인한 범위

- backend `cleanTest build` 통과, frontend `npm run check` 통과.
- 로컬 backend(H2) + frontend 로 5.2 의 1 · 3 · 4 · 5 를 확인했다(Agent 가 꺼져 있어 사전 리포트는 모두 "실패"로 보였다).
