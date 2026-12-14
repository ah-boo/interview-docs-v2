# 이식 설명서 P021 — 신입 질문 탭 목록을 면접 종류별로(v9 목업 참고)

> 이 문서는 외부(GitHub)에서 고친 것을 사내 레포로 옮기는 설명서다. 사내에서 OpenCode 에게 이 문서를 주고 "이 설명서대로 옮겨 줘"라고 시키면 된다.
> **사내 레포에는 외부 레포를 연결하지 않는다**(원격을 더하지 않고, 외부 레포를 받아 합치지 않는다). 변경분을 패치 파일로 내려받아 사내 레포 밖에 두고, 그 파일만 얹는다.
> 규칙: [README.md](README.md). 사람이 읽을 곳: 1장, 6장, 8장. OpenCode 가 따를 곳: 2 ~ 7장.

## 1. 무엇이 바뀌나

신입 채용 시즌의 **질문 탭 목록**을 v9 목업의 질문 탭처럼 면접 종류(인성 면접 · 직무 면접)별로 보이게 바꾼다.
- 근거: 2026-12-14 사용자 "우선 질문 탭에 목록부터 수정을 하자. V9 목업을 좀 참고해줘".
- 사용자가 고른 것: 면접 종류 탭 + 표 열, 상태 요약 카드 셋, 오른쪽 카드 빼기, 줄 단추 · 지원부문 빼기. v9 의 "질문 생성" 창은 다음 단계로 미뤘다.
- 자리와 기능만 v9 에서 옮겼고, 색 · 선 · 너비 같은 모양은 개발 화면의 것을 쓴다.

| | 전 | 후 |
|---|---|---|
| 위쪽 | 숫자 줄(질문 확인 필요 · 지원자 · 질문 정상) | **면접 종류 탭**(면접 일정 탭과 같은 밑줄 탭. 대상 지원자 수, 확인할 것이 있으면 "확인 필요 n명"). 고른 것은 주소의 `?kind=` |
| 요약 | 오른쪽 "면접 질문" 카드(상태별 수, 밤 자동 생성 안내) | 고른 면접 종류의 **카드 셋**: 대상 지원자(질문 생성됨 · 미생성), 질문 상태 비율(막대 + 상태별 수 · %), 확인 필요 |
| 거르기 | 지원부문 · 검색 · "확인 필요만"(지원자 기준) | 검색 · "확인 필요만"(**고른 면접 종류**가 확인 필요인 지원자). 지원부문은 질문 탭에서 뺐다(지원자 탭은 그대로) |
| 표의 열 | 지원자 · 지원 직군 · 질문(면접 종류마다 배지) + 줄의 "다시 만들기" 단추 | 지원자 · 지원 직군 · **질문 상태 · 질문 수(만든 수 / 정한 수) · 만든 때 · 확인할 내용**(모두 고른 면접 종류의 것). 줄 단추는 뺐다(다시 만들기는 지원자 팝업에서) |
| 줄을 누르면 | 확인이 필요한 면접 종류부터 연 지원자 팝업 | **고른 면접 종류**를 연 지원자 팝업 |

전:

![전 - 질문 탭(실제 backend)](img/P021-question-tab-before.png)

후:

![후 - 질문 탭 인성 면접(실제 backend)](img/P021-question-tab.png)

- 바뀌는 레포: **넷 모두**.
  - API 명세(10.2): `GET /new-grad/applicants` 에 `interviewType` 인자, 응답에 `interviewKinds[]`, `questionSummary.generated`.
    - `interviewType` 을 주면 `questionState=CHECK` 가 그 면접 종류가 확인 필요인 지원자만 남긴다. 줄과 `questionSummary` 는 주지 않을 때와 같다.
    - `interviewKinds`: 면접 종류마다 `{ interviewType, name, total, ok, check, running, generated, byStatus, locked }`(시즌 전체, 거르기 전).
    - agent 레포는 API 명세 파일만 바뀐다.
  - backend: `NewGradApplicantList.list`(면접 종류마다 요약을 모으고 거르기), `NewGradApplicantService.list`(인자 하나 더한 것을 하나 더 둠), `NewGradController`.
  - frontend: `ApplicantsTab.vue`(질문 탭 쪽), 새 `QuestionKindStats.vue`(카드 셋), `ApplicantQuestionDialog.vue`(`initialType`), `api/index.js`(주석), 가짜 서버.
- **DB 변경 없음**.
- 그대로 두는 것:
  - 지원자 탭 목록(지원부문 고르기 · 상태 세 칸)은 바뀌지 않는다.
  - "질문 n명 다시 만들기" · 예약 줄 · 질문 엑셀 내려받기는 지금처럼 시즌 전체 · 모든 면접 종류다(면접 종류 하나만 다시 만들기 · 예약은 8장).
  - 공용 `QuestionStatusCard.vue` 는 경력 화면이 계속 쓴다(신입 질문 탭에서만 뺐다).

## 2. 가져올 패치

순서대로 얹는다. 각 레포에서 **API 명세 커밋이 먼저**, 코드 커밋이 다음이다.

| 순서 | 얹을 사내 레포 | 저장할 파일 이름 | 내려받을 주소 |
|---|---|---|---|
| 1 | backend | `P021-backend-1.patch` | `https://github.com/ah-boo/interview-backend-v2/commit/b3d45b0a0e7928728d5745a512fad9985fc0f835.patch` |
| 2 | backend | `P021-backend-2.patch` | `https://github.com/ah-boo/interview-backend-v2/commit/9c2403bd155f8bcb804c08f106d0eedca49fee7f.patch` |
| 3 | agent | `P021-agent-1.patch` | `https://github.com/ah-boo/interview-agent-v2/commit/4b50c42046f7cbf16373a3ca20a929cf228283b9.patch` |
| 4 | frontend | `P021-frontend-1.patch` | `https://github.com/ah-boo/interview-frontend-v2/commit/38e6929b4fa75893f1700e22e61c3be52220f72d.patch` |
| 5 | frontend | `P021-frontend-2.patch` | `https://github.com/ah-boo/interview-frontend-v2/commit/83b9aa392374bbc17fd0c270301f7f8e537ff8d7.patch` |

- 외부 커밋(외부 main): backend `b3d45b0` · `9c2403b`, agent `4b50c42`, frontend `38e6929` · `83b9aa3`.
- `-1` 은 `[API 변경] contract:` 커밋(API 명세 파일 하나), `-2` 는 코드 커밋이다. agent 는 명세 커밋 하나뿐이다. 문서 레포의 `03-api-contract.md` 도 같은 내용으로 바뀐다.
- 앞서 옮겨야 하는 설명서: **P020**.

## 3. 옮기는 순서

1. 패치 다섯 개를 `C:\porting\` 에 내려받는다(2장의 주소. `curl -L -o C:\porting\<파일 이름> <주소>`). 첫 줄이 `From <해시>` 인지 본다.
2. 레포마다 `git switch dev` → `git pull` → `git switch -c feat/new-grad-question-tab-by-kind` → `git am -3 C:\porting\P021-<레포>-1.patch [C:\porting\P021-<레포>-2.patch]`.
3. DB 변경은 없다.
4. backend → frontend 순서로 올린다(agent 는 명세 파일만 바뀌어 다시 올리지 않아도 된다).

**안 맞을 때**: 충돌 표시가 생기면 4장의 기준으로 고친 뒤 `git add <파일>` → `git am --continue`. 아예 안 맞으면 `git am --abort` 하고 4장을 보고 손으로 옮긴다(커밋 제목 끝에 `(외부 <해시> 를 손으로 옮김)`).

## 4. 파일별 내용과 충돌 났을 때의 기준

### backend

| 파일 | 사내에서 고쳤을 가능성 | 충돌 나면 |
|---|---|---|
| `newgrad/NewGradApplicantList.java` | 중간 | `list(…, questionState, interviewType, page, size)`. 지원자마다 질문 묶음을 돌 때 면접 종류마다 `KindSummary` 에 더하고, `interviewType` 이 있으면 `CHECK` 를 그 면접 종류의 묶음(만드는 중이 아니고 `needsCheck`)으로 거른다. `questionSummary` 에 `generated`(지금 쓰는 질문이 있는 묶음 수), 응답 끝에 `interviewKinds` |
| `newgrad/NewGradApplicantService.java` · `NewGradController.java` | 낮음 | `list` 에 `interviewType` 을 받는 것을 하나 더 둔다(옛 인자 차례는 그대로 두어 테스트가 쓴다). 컨트롤러는 `@RequestParam interviewType` |
| 테스트 `NewGradApiTest` | 낮음 | `questionsAreGeneratedOnRequestAndLockedFromTheInterviewDay` 안에 면접 종류 탭 확인을 더했다 |

### frontend

| 파일 | 충돌 나면 |
|---|---|
| `features/newgrad/ApplicantsTab.vue` | 질문 탭(`isQ`)만 바뀐다: `qKinds` · `kind`(`?kind=`, 없으면 첫 면접 종류) · `kindSum` · `kindQ(a)`. 목록 요청에 `interviewType`, 질문 탭에서는 지원부문을 보내지 않는다. 숫자 줄 · 오른쪽 카드 · 밤 자동 생성 읽기 · 줄 단추를 뺐다 |
| `features/newgrad/QuestionKindStats.vue`(새 파일) | 카드 셋. `interviewKinds` 한 줄을 받는다 |
| `components/ApplicantQuestionDialog.vue` | `initialType` 인자: 있으면 처음에 그 면접 종류를 연다 |
| `api/index.js` · `mocks/server.js` | 주석 · 가짜 서버(`kindSummaries`, `interviewType` 거르기) |

## 5. 확인

- backend: `./gradlew cleanTest build`.
- frontend: `npm run check`.
- 화면(신입 채용 시즌 → 질문 탭):
  - 면접 종류 탭 둘과 카드 셋이 보이는지, 탭을 바꾸면 주소에 `?kind=` 가 붙고 카드 · 표의 질문 상태 · 질문 수가 그 면접 종류의 것으로 바뀌는지.
  - "확인 필요만"을 누르면 고른 면접 종류가 확인 필요인 지원자만 남는지(면접일이 지난 지원자는 잠겨 세지 않는다).
  - 줄을 누르면 지원자 팝업이 고른 면접 종류로 열리는지.
  - 지원자 탭은 지원부문 고르기 · 상태 세 칸이 그대로인지.

## 6. 사람이 확인할 것

- 확인 필요 지원자가 있는 시즌에서 "확인 필요만"을 눌러 보았는가: 외부 PC 의 견본 시즌은 면접일이 모두 지나(12/15 기준) 확인 필요가 0 이라 화면에서는 눌러 보지 못했다. 같은 규칙은 backend 테스트가 확인한다.

## 7. OpenCode 에게

- 이 설명서에 없는 파일은 고치지 않는다. 사내에서 더한 코드는 지우지 않는다.
- 끝나면 5장의 확인을 돌리고 결과를 적는다.

## 8. 남은 일

- v9 의 "질문 생성" 창(면접 종류 하나만 지금 만들기 · 시각 예약). 이때 12/14 설계의 `regeneration_agent_id`(예약에 면접 종류의 에이전트를 함께 남기기)와 `regenerate-check {startAt?, interviewType?}` 을 함께 옮긴다.
