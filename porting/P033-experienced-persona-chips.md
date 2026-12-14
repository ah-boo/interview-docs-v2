# 이식 설명서 P033 — 경력 사전 리포트 · 면접 방의 페르소나 칩, 면접위원의 경력 질문 다시 만들기 없앰(E4-1)

> 이 문서는 외부(GitHub)에서 고친 것을 사내 레포로 옮기는 설명서다. 사내에서 OpenCode 에게 이 문서를 주고 "이 설명서대로 옮겨 줘"라고 시키면 된다.
> **사내 레포에는 외부 레포를 연결하지 않는다**(원격을 더하지 않고, 외부 레포를 받아 합치지 않는다). 변경분을 패치 파일로 내려받아 사내 레포 밖에 두고, 그 파일만 얹는다.
> 규칙: [README.md](README.md). 사람이 읽을 곳: 1장, 6장, 8장. OpenCode 가 따를 곳: 2 ~ 7장.

## 1. 무엇이 바뀌나

면접위원의 경력 **사전 리포트(면접 전) · 면접 방** 화면에 페르소나 칩(기본 · 전통형 · …)을 둔다. 칩을 누르면 P032 에서 서버가 미리 만든 그 페르소나의 질문(말투만 바꾼 것)을 본다. 대신 면접위원이 경력 질문을 **다시 만들기 · 처음 질문으로**를 없앤다. 신입 P026 과 같다.
- 근거: 2026-12-15 사용자 "경력도 신입과 동일한 구조" → E1 ~ E3(P030 ~ P032) 다음 "E4 진행". E4 는 신입 P026 · P027 · P028 처럼 셋으로 나눈다. 이 설명서가 첫째(DB 변경 없음)다.
- 신입 P026 의 결정을 그대로 따른다: 앞에 면접위원이 다시 만든 질문(면접위원 묶음)과 그 물었음 표시는 **DB 줄은 두고 화면에서만 안 보인다**. 고른 칩은 브라우저에 기억한다.
- 경력만의 것 — **면접 방**: 칩을 골라도 질문 **id 는 기본 질문 그대로이고 글만** 바뀐다. 경력 면접 방은 물었음 · 꼬리 질문 채택 · Agent 의 질문 맞추기(메인 면접위원의 목록)가 질문 id 로 돌기 때문이다. 그 페르소나의 질문이 없으면(만드는 중 · 실패 · 쓰지 않는 페르소나) 오류 없이 기본 글이다(면접 중에 막히지 않게).

| | 전(P032) | 후 |
|---|---|---|
| 사전 리포트(면접 전) | 질문마다 체크 칸, "고른 질문 다시 만들기" → 페르소나 고르기 창, "처음 질문으로" 띠, 다시 만든 질문의 배지 | 체크 칸 · 단추 · 창 · 띠 · 배지 없음. 준비된 질문 머리 아래에 **페르소나 칩**. 읽기만 |
| 면접 방 | 내가 다시 만든 질문이 있으면 그 질문(면접위원마다 다름) | 모든 면접위원이 **기본 질문**. 칩은 질문 칸 위(질문 창을 띄우면 그 창). 칩을 바꾸면 글만 다시 읽는다 |
| 고른 칩 | - | DB 에 두지 않고 브라우저(localStorage `iv-experienced-persona`)에 기억한다. 사전 리포트 → 면접 방, 다른 면접에도 그대로. 신입과 따로 |
| 경로 | `POST /me/experienced/interviews/{id}/questions/regenerate` · `…/questions/reset` | 없음(404). 질문은 관리자 화면에서만 다시 만든다 |
| 면접 하나 응답 | `regen` · `defaultRenewed` · 질문의 `regenerated` · `persona` · `followRegenerated` · `followPersonas` | `?personaId=`, `personas[]` · `personaId` · `personaStale`. `regen` 늘 null, `defaultRenewed` 늘 false, 질문의 다시 만든 칸 없음 |
| 면접 방 질문 | `GET /interviews/{id}/questions` | `?personaId=` 를 받는다(글만 바뀜) |
| 앞에 만든 면접위원 묶음 | 화면 · 면접 방에 보임 | DB 에 지난 기록으로 남고 보이지 않는다(지우지 않는다. 지우는 것은 E4-2). 페르소나 지우기 막기(`PERSONA_IN_USE`)는 그대로 그 묶음을 센다 |

- 바뀌는 레포: **backend · frontend** + 문서. **DB 변경 없음**(agent 는 API 명세 복사본만).
  - API 명세: 12.2(면접 하나 `?personaId=`, 칩, 다시 만들기 · 처음 질문으로 없앰), 12.3, 17(질문 목록 `?personaId=`, 질문 목록은 모든 면접위원이 기본 질문).
  - backend: `ExperiencedMyController` · `ExperiencedMyService`(읽기에 칩, 다시 만들기 · 처음 질문으로 없앰), `ExpGeneration`(`generateForInterviewer` 둘 · `retireInterviewerSets` 지움), `ExpQuestions`(`markMine` 지움), `ExpRoomQuestions`(`setOf` 는 기본 묶음만, `personaTexts`, `list(…, personaId)`), `ExpRoomService` · `ExpRoomController`(`?personaId=`).
  - frontend: `features/interviewer/PrepPage.vue`, `experiencedPersona.js`(새 파일), `PersonaChips.vue`(설명만), `features/room/RoomPage.vue` · `use-room.js`, `api/index.js`, 가짜 서버. `RegenBand.vue` · `RegenerateDialog.vue` 지움(쓰는 곳이 없어졌다). `AGENTS.md` · `docs/architecture.md` 의 화면 표.

## 2. 가져올 패치

순서대로 얹는다. 각 레포에서 **API 명세 커밋이 먼저**, 코드 커밋이 다음이다.

| 순서 | 얹을 사내 레포 | 저장할 파일 이름 | 내려받을 주소 |
|---|---|---|---|
| 1 | backend | `P033-backend-1.patch` | https://github.com/ah-boo/interview-backend-v2/commit/29b60d33a628083008120caacada142a3a2fdfb2.patch |
| 2 | backend | `P033-backend-2.patch` | https://github.com/ah-boo/interview-backend-v2/commit/10d39d38cd1ca93ea67d0c771a3bba86127d3880.patch |
| 3 | agent | `P033-agent-1.patch` | https://github.com/ah-boo/interview-agent-v2/commit/eec68ace81a5663ece31c14368d2f67cc44f106f.patch |
| 4 | frontend | `P033-frontend-1.patch` | https://github.com/ah-boo/interview-frontend-v2/commit/a11b7fb9ae079b3edc287476aa5cc7e39a26cc12.patch |
| 5 | frontend | `P033-frontend-2.patch` | https://github.com/ah-boo/interview-frontend-v2/commit/ee90f8686f815e96904998dd12ce9703b3f524da.patch |

- 외부 커밋(외부 main): backend `29b60d3` · `10d39d3`, agent `eec68ac`, frontend `a11b7fb` · `ee90f86`, docs `b69acfc` · `e41ece3`
- `-1` 은 `[API 변경] contract:` 커밋(API 명세 파일 하나), `-2` 는 코드 커밋이다. agent 는 API 명세만 바뀐다. 문서 레포의 `03-api-contract.md` 도 같은 내용으로 바뀐다.
- 앞서 옮겨야 하는 설명서: **P026**(`PersonaChips.vue`), **P032**(경력 페르소나 묶음과 `ExpQuestions.putPersonas`).

## 3. 옮기는 순서

1. 패치 다섯 개를 `C:\porting\` 에 내려받는다(2장의 주소. `curl -L -o C:\porting\<파일 이름> <주소>`). 첫 줄이 `From <해시>` 인지 본다.
2. 레포마다 `git switch dev` → `git pull` → `git switch -c feat/experienced-persona-chips` → `git am -3 C:\porting\P033-<레포>-1.patch [C:\porting\P033-<레포>-2.patch]`.
3. DB 변경은 없다([DB-CHANGES.md](DB-CHANGES.md) 의 P033 줄).
4. **backend → frontend** 순서로 한 번에 올린다(backend 만 먼저 올라가면 앞 화면의 "고른 질문 다시 만들기"가 404 로 실패한다).

**안 맞을 때**: 충돌 표시가 생기면 4장의 기준으로 고친 뒤 `git add <파일>` → `git am --continue`. 아예 안 맞으면 `git am --abort` 하고 4장을 보고 손으로 옮긴다(커밋 제목 끝에 `(외부 <해시> 를 손으로 옮김)`).

## 4. 파일별 내용과 충돌 났을 때의 기준

### backend

| 파일 | 충돌 나면 |
|---|---|
| `docs/contract/api-contract.md` | 외부 것을 쓴다(네 레포가 같아야 한다) |
| `experienced/ExperiencedMyService.java` | 외부 것을 기준으로: `interview(id, personaId, user)` → `view` 뒤 `putPersonas`(관리자 상세의 `ExpQuestions.putPersonas` 를 면접 하나에 맞춰 부른다), `view` 는 늘 기본 질문 · `regen` null · `defaultRenewed` false, `decorate`(baseText · rewritten). `regenerate` · `regeneratePicked` · `reset` · `mySets` · `regenView` · `personaBriefs` 는 없다. 사내에서 이 클래스에 더한 것은 남긴다 |
| `experienced/ExperiencedMyController.java` | `GET /interviews/{id}` 에 `personaId`, 두 POST 경로 없음 |
| `experienced/ExpGeneration.java` | `generateForInterviewer`(두 개) · `retireInterviewerSets` 만 지운다. 묶음을 만드는 안쪽(`run` · `runSelected` 의 면접위원 갈래)은 E4-2 에서 정리한다 |
| `experienced/ExpQuestions.java` | `markMine` 만 지운다 |
| `experienced/ExpRoomQuestions.java` | `setOf` 는 지금 쓰는 기본 묶음만(사번을 보지 않는다), `personaTexts` 와 `list(iv, room, employeeNo, personaId)` 를 더한다. 준비된 질문 · 예상 꼬리 질문의 `text` 만 바꾼다 |
| `experienced/ExpRoomService.java` · `ExpRoomController.java` | 질문 목록에 `personaId`(없거나 모르는 페르소나면 기본 글. 오류로 두지 않는다) |
| 테스트 `ExperiencedMyApiTest` | 외부 것을 쓴다: 다시 만들기 대신 칩 · 면접 방의 글 바꾸기를 본다, 관리자의 고른 질문 다시 만들기는 그대로 |

### frontend

| 파일 | 충돌 나면 |
|---|---|
| `src/features/interviewer/PrepPage.vue` | 외부 것을 기준으로: 칩(`PersonaChips`), `read()` 가 `myApi.experiencedInterview(id, personaId)`, 지우거나 끈 페르소나면 기본으로. 체크 칸 · 다시 만들기 · 띠 · 창 없음 |
| `src/features/interviewer/experiencedPersona.js` | 새 파일 |
| `src/features/room/use-room.js` | `useRoom(interviewId, personaId)`, `remember` · `restyle`, 서버가 돌려준 질문 한 줄에 고른 글을 다시 입힌다(`styleOf`) |
| `src/features/room/RoomPage.vue` | 칩(질문 칸 위), 제목 아래 줄의 "페르소나 …", 칩에 없는 페르소나면 기본으로 |
| `src/api/index.js` | `experiencedInterview(id, personaId)`, `interviewApi.questions(id, personaId)`, 다시 만들기 · 처음 질문으로 지움 |
| `src/mocks/server.js` | 경력 면접 하나에 `withPersonas`, 면접 방 질문에 `expRoomRewrite`, 두 경로와 `my…` 도우미 지움 |
| `src/features/interviewer/RegenBand.vue` · `RegenerateDialog.vue` | 지운다(사내에서 다른 곳이 쓰면 남긴다) |

## 5. 확인

- backend: `./gradlew cleanTest build`. frontend: `npm run check`, `npm run check:docs`.
- 화면(면접일이 아직 오지 않은 경력 면접): 사전 리포트에서 칩을 누르면 질문이 그 말투로 바뀐다. 면접 방에 들어가면 같은 칩이 골라져 있고 질문도 같은 말투다. 칩을 "기본"으로 바꾸면 기본 글로 돌아오고, 물었음 표시는 그대로다.
- 같은 면접의 다른 면접위원은 자기 칩을 따로 고른다.

## 6. 사람이 확인할 것

- 외부에서는 backend 테스트(`ExperiencedMyApiTest`: 칩 · `?personaId=` · 면접 방의 같은 id · 다른 면접위원은 기본 글)와 가짜 서버 화면(사전 리포트에서 "상황 가정형"을 고르면 질문 글이 바뀌고, 면접 방에도 같은 칩 · 같은 말투, "기본"으로 돌리면 기본 글)으로 확인했다. 실제 Agent 와 붙인 면접 방(마이크 · 실시간 추천)에서는 확인하지 못했다.
- 면접 방의 Agent 는 기본 글을 본다(메인 면접위원의 목록). 면접위원이 페르소나 말투로 물어도 뜻이 같아 질문 맞추기가 대개 되지만, 사내 모델에서 맞추기가 떨어지는지 본다.
- 앞에 면접위원이 다시 만든 질문이 있던 면접은 그 질문 대신 기본 질문이 보인다. 그 질문에 한 물었음 표시는 화면에서 사라진다(DB 에는 남는다).

## 7. OpenCode 에게

- 이 설명서에 없는 파일은 고치지 않는다. 사내에서 더한 코드는 지우지 않는다.
- 끝나면 5장의 확인을 돌리고 결과를 적는다.

## 8. 남은 일

- **E4-2(정할 것)**: 경력 면접위원 묶음 · 그 질문 · 물었음 표시를 지우고 `interviewer_employee_number` 칸을 없앨지(신입 P027 과 같이. 되돌릴 수 없다). 지우면 `PERSONA_IN_USE` 도 없어진다.
- **E4-3(정할 것)**: 경력 질문 묶음의 `creator_kind` 를 없애고 `default_question_set_id` 로 가를지(신입 P028).
- 경력 관리자 지원자 팝업에 질문 펼치기 · 칩을 둘지(P031 · P032 의 남은 일).
