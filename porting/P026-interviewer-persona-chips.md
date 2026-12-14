# 이식 설명서 P026 — 면접위원 조 준비 · 조 면접의 페르소나 칩, 면접위원의 신입 질문 다시 만들기 없앰

> 이 문서는 외부(GitHub)에서 고친 것을 사내 레포로 옮기는 설명서다. 사내에서 OpenCode 에게 이 문서를 주고 "이 설명서대로 옮겨 줘"라고 시키면 된다.
> **사내 레포에는 외부 레포를 연결하지 않는다**(원격을 더하지 않고, 외부 레포를 받아 합치지 않는다). 변경분을 패치 파일로 내려받아 사내 레포 밖에 두고, 그 파일만 얹는다.
> 규칙: [README.md](README.md). 사람이 읽을 곳: 1장, 6장, 8장. OpenCode 가 따를 곳: 2 ~ 7장.

## 1. 무엇이 바뀌나

면접위원의 신입 **조 준비 · 조 면접** 화면에 관리자 질문 상세와 같은 **페르소나 칩**(기본 · 전통형 · …)을 둔다. 칩을 누르면 P025 에서 서버가 미리 만든 그 페르소나의 질문(말투만 바꾼 것)을 본다. 대신 면접위원이 신입 질문을 **다시 만드는 기능을 없앤다**.
- 근거: 2026-12-15 사용자 "C-5 시작" → 문서 레포 `29-question-detail-v9-plan-2026-12-15.md` 5-5. 앞서 정한 것: 면접위원의 신입 질문 다시 만들기는 **설계대로 없앤다**(5-3 의 1).
- 이번에 정한 것(2026-12-15 사용자 답): 앞에 면접위원이 다시 만든 질문과 그 질문에 한 물었음 표시는 **DB 줄은 두고 화면에서만 안 보인다**. 물었음 표시는 **지금처럼 언제나** 받는다(12/14 설계 6-4 의 "면접 당일부터"는 두지 않는다).
- 12/14 DB 설계(목업 레포 `docs/20261214`) 6-4 를 따른다. 화면은 자리와 기능만 옮겼고 모양은 개발 화면의 것(관리자 질문 상세의 칩)을 쓴다.

| | 전(P025) | 후 |
|---|---|---|
| 조 준비 | 질문마다 체크 칸, "고른 질문 다시 만들기" → 페르소나 고르기 창, "처음 질문으로" 띠, 다시 만든 질문의 배지 | 체크 칸 · 단추 · 창 · 띠 · 배지 없음. 질문 칸에 **페르소나 칩**. 읽기만 |
| 조 면접 | 내가 다시 만든 질문이면 그 질문과 띠 · 배지 | 기본 질문(또는 고른 칩의 질문). 칩은 조 준비와 같다 |
| 고른 칩 | - | DB 에 두지 않고 브라우저(localStorage)에 기억한다. 조 준비 → 조 면접, 다른 지원자 · 다른 조에도 그대로 |
| 물었음 표시 | 지금 내게 보이는 질문(내 묶음, 없으면 기본 묶음)에 | **늘 기본 질문에**. 페르소나 질문에 표시해도 짝인 기본 질문에 붙어서 칩을 바꿔도 그대로 보인다 |
| 경로 | `POST /me/new-grad/…/questions/regenerate` · `…/questions/reset` | 없음(404). 질문은 관리자 화면에서만 다시 만든다. 경력은 그대로 |
| 앞에 만든 면접위원 묶음 | 화면에 보임 | DB 에 지난 기록으로 남고 화면에는 안 보인다(지우지 않는다) |

![후 - 조 준비에서 "행동 탐색형" 칩을 고른 모습(가짜 서버)](img/P026-interviewer-persona-chips.png)

- 바뀌는 레포: **backend · frontend** + 문서. **DB 변경 없음**(agent 는 API 명세 복사본만).
  - API 명세: 12.1 지원자 한 명 `?personaId=` · `interviews[].personas[]` · `personaId` · `personaStale`, `regen` 늘 null, 질문의 다시 만든 칸(`regenerated` · `persona` · `followRegenerated` · `followPersonas`) 없앰, 다시 만들기 · 처음 질문으로 경로 없앰, 물었음 표시는 기본 질문에. 12.3 의 신입 오류(`GROUP_CLOSED` 없앰, `REGEN_NO_AGENT` · `REGEN_FAILED` 는 경력만).
  - backend: `NewGradMyController` · `NewGradMyService`(읽기에 칩, 다시 만들기 · 처음 질문으로 없앰, 물었음 표시를 기본 질문에), `NewGradGeneration`(`generateForInterviewer` · `retireInterviewerSets` 지움), `NewGradQuestions`(`markMine` 지움, `putPersonas` 가 앞의 `note` 를 덮지 않게), 테스트 `NewGradMyApiTest`.
  - frontend: `features/interviewer/PersonaChips.vue`(새 파일), `useNewGradGroup.js`, `GroupPrepPage.vue`, `GroupRoomPage.vue`, `api/index.js`, 가짜 서버.

## 2. 가져올 패치

순서대로 얹는다. 각 레포에서 **API 명세 커밋이 먼저**, 코드 커밋이 다음이다.

| 순서 | 얹을 사내 레포 | 저장할 파일 이름 | 내려받을 주소 |
|---|---|---|---|
| 1 | backend | `P026-backend-1.patch` | `https://github.com/ah-boo/interview-backend-v2/commit/406fba01b861bcb8677dbd82cef018746f30c39a.patch` |
| 2 | backend | `P026-backend-2.patch` | `https://github.com/ah-boo/interview-backend-v2/commit/8f7f195d0a275000acbbc473d99869009252e7d9.patch` |
| 3 | agent | `P026-agent-1.patch` | `https://github.com/ah-boo/interview-agent-v2/commit/b708ffee3fdc12d00b5904da9cad0ca56355e255.patch` |
| 4 | frontend | `P026-frontend-1.patch` | `https://github.com/ah-boo/interview-frontend-v2/commit/374de1f069fbd3af32dc09e918609043b66e07e8.patch` |
| 5 | frontend | `P026-frontend-2.patch` | `https://github.com/ah-boo/interview-frontend-v2/commit/60ab7dbf8e97341fa86800b8d4899baa3fde2a6f.patch` |

- 외부 커밋(외부 main): backend `406fba0` · `8f7f195`, agent `b708ffe`, frontend `374de1f` · `60ab7db`.
- `-1` 은 `[API 변경] contract:` 커밋(API 명세 파일 하나), `-2` 는 코드 커밋이다. agent 는 API 명세만 바뀐다. 문서 레포의 `03-api-contract.md` 도 같은 내용으로 바뀐다.
- 앞서 옮겨야 하는 설명서: **P025**(페르소나 묶음과 상세 API 의 `putPersonas`).

## 3. 옮기는 순서

1. 패치 다섯 개를 `C:\porting\` 에 내려받는다(2장의 주소. `curl -L -o C:\porting\<파일 이름> <주소>`). 첫 줄이 `From <해시>` 인지 본다.
2. 레포마다 `git switch dev` → `git pull` → `git switch -c feat/interviewer-persona-chips` → `git am -3 C:\porting\P026-<레포>-1.patch [C:\porting\P026-<레포>-2.patch]`.
3. DB 변경은 없다([DB-CHANGES.md](DB-CHANGES.md) 의 P026 줄).
4. **backend → frontend** 순서로 올린다(backend 만 먼저 올라가면 앞 화면의 "고른 질문 다시 만들기"가 404 로 실패한다. 그 사이 쓰지 않게 한 번에 올린다).

**안 맞을 때**: 충돌 표시가 생기면 4장의 기준으로 고친 뒤 `git add <파일>` → `git am --continue`. 아예 안 맞으면 `git am --abort` 하고 4장을 보고 손으로 옮긴다(커밋 제목 끝에 `(외부 <해시> 를 손으로 옮김)`).

## 4. 파일별 내용과 충돌 났을 때의 기준

### backend

| 파일 | 충돌 나면 |
|---|---|
| `newgrad/NewGradMyController.java` | `regenerate` · `reset` 매핑 지움. `applicant` 에 `@RequestParam(required = false) String personaId` |
| `newgrad/NewGradMyService.java` | `applicant(…, personaId, user)` → 페르소나 확인(`requireAvailable`) 뒤 `view(…, personaId)`. `view` 는 늘 기본 묶음의 질문, `regen` null, 끝에서 `questions.putPersonas(...)`. `mySets` · `regenView` · `personaBriefs` · `regenerate` · `reset` · `dropAsked` · `pick` 지움. `markAsked` 는 받은 id 가 기본 질문이 아니면 그 줄의 `default_question_id` 로 바꿔 본다. `shownSetId(set)` 은 기본 묶음만. 필드 `setRepository` · `generation` 지움 |
| `newgrad/NewGradGeneration.java` | `generateForInterviewer`(둘) · `retireInterviewerSets` 지움. 사내에서 부르는 곳이 남았으면 그곳을 먼저 본다 |
| `newgrad/NewGradQuestions.java` | `markMine` 지움. `putPersonas` 에서 `note` 가 이미 있으면 덮지 않는다(면접위원 화면의 "만들기 전" 까닭이 지워지지 않게) |
| `test/.../NewGradMyApiTest.java` | 다시 만들기 부분을 "페르소나 칩 · 페르소나 질문 id 로 한 표시가 기본 질문에 붙는다"로 바꿨다. 사내 테스트가 면접위원 다시 만들기 경로를 부르면 같은 식으로 바꾼다 |

### frontend

| 파일 | 충돌 나면 |
|---|---|
| `features/interviewer/PersonaChips.vue`(새 파일) | 관리자 질문 상세의 칩과 같은 모양 |
| `features/interviewer/useNewGradGroup.js` | `personaId`(localStorage `iv-new-grad-persona`) · `chips` · `pickPersona`, `loadDetail` 이 `personaId` 를 보낸다. 기억한 페르소나가 없어졌으면(404 · 400) 기본으로. `setDetail` 지움 |
| `features/interviewer/GroupPrepPage.vue` | 다시 만들기 스크립트 · 체크 칸 · `RegenerateDialog` · `RegenBand` · `PersonaBadge` 지움, 칩 줄과 "앞의 기본 질문으로 만든 말투" 줄 |
| `features/interviewer/GroupRoomPage.vue` | `RegenBand` · `PersonaBadge` 지움, 칩 줄, 표시의 열쇠와 보내는 id 를 `q.defaultQuestionId || q.id` 로 |
| `api/index.js` · `mocks/server.js` | `newGradGroupApplicant(…, personaId)`, `regenerateNewGradQuestions` · `resetNewGradQuestions` 지움. 가짜 서버의 두 경로 지움, `ngApplicantView` 를 `withPersonas` 로 감쌈 |

- `RegenerateDialog.vue` · `RegenBand.vue` 는 **지우지 않는다**(경력 사전 리포트 `PrepPage.vue` 가 쓴다).

## 5. 확인

- backend: `./gradlew cleanTest build`. frontend: `npm run check`.
- 화면(면접위원으로 로그인 → 신입 면접 → 조 준비. 그 지원자의 질문과 페르소나 질문이 만들어져 있어야 한다):
  - 질문 칸에 "페르소나: 기본 · …" 칩이 있고, 질문 체크 칸 · "고른 질문 다시 만들기" · "처음 질문으로"가 없는지.
  - 칩을 누르면 같은 수 · 같은 순서의 질문이 그 말투로 보이는지. 다른 지원자로 넘기거나 "조 면접 입장" 뒤에도 같은 칩이 골라져 있는지.
  - 조 면접에서 페르소나 칩을 고른 채 질문을 "물었음"으로 체크한 뒤 "기본"을 누르면 같은 질문이 체크된 채인지(반대도).
  - 앞에 면접위원이 다시 만든 질문이 있던 지원자는 기본 질문이 보이는지.

## 6. 사람이 확인할 것

- 앞에 면접위원이 다시 만든 질문에 한 물었음 표시는 화면에 나오지 않는다(줄은 남는다). 이미 면접을 마친 조라면 그 표시가 기록으로 필요한지 본다.
- 앞에 면접위원이 다시 만든 묶음이 남아 있으므로, 그때 고른 페르소나는 여전히 지울 수 없다(`PERSONA_IN_USE`. 끄기는 된다).
- 고른 칩은 브라우저마다 따로다(다른 PC 에서는 "기본"부터).

## 7. OpenCode 에게

- 이 설명서에 없는 파일은 고치지 않는다. 사내에서 더한 코드는 지우지 않는다.
- 끝나면 5장의 확인을 돌리고 결과를 적는다.

## 8. 남은 일

- 앞의 면접위원 묶음(`creator_kind = 'INTERVIEWER'`)과 그 물었음 표시를 지울지(지금은 둔다). 지우면 `PERSONA_IN_USE` 도 풀린다.
- 페르소나 묶음이 실패했을 때 관리자가 따로 다시 만들게 할지(P025 에서 이어짐).
