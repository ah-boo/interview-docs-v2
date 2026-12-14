# 이식 설명서 P020 — 신입 지원자 올리기를 12/14 설계로: 유형은 시즌이, 다시 올리면 통째로

> 이 문서는 외부(GitHub)에서 고친 것을 사내 레포로 옮기는 설명서다. 사내에서 OpenCode 에게 이 문서를 주고 "이 설명서대로 옮겨 줘"라고 시키면 된다.
> **사내 레포에는 외부 레포를 연결하지 않는다**(원격을 더하지 않고, 외부 레포를 받아 합치지 않는다). 변경분을 패치 파일로 내려받아 사내 레포 밖에 두고, 그 파일만 얹는다.
> 규칙: [README.md](README.md). 사람이 읽을 곳: 1장, 6장, 8장. OpenCode 가 따를 곳: 2 ~ 7장.

## 1. 무엇이 바뀌나

신입 지원자 파일 · 면접 일정 파일 올리기를 12/14 DB 설계(목업 레포 `docs/20261214/new-grad-applicant.md` · `new-grad-schedule.md` · `codes.md` 4번)와 12/14 목업에 맞춘다.
- 근거: 2026-12-14 신입 DB 확인에서 찾은 차이. 사용자가 "시작하기"로 정했다.
- 설계 쪽 근거: 담당자 확인 "올리는 파일이 다른 유형의 파일인지 확인할 수가 없어".

| | 전(12/04 규칙) | 후(12/14 설계) |
|---|---|---|
| 지원자의 유형 | 기본사항 파일의 "유형" 값(공채 · 인턴 · 장학생). 알 수 없는 값이면 400 `APPLICANT_TYPE_INVALID` | **채용 시즌의 유형**(시즌을 만들 때 고른 것, P012). 파일의 "유형" 열은 읽지 않고 거르거나 거절하지 않는다 |
| 지원자 파일 다시 올리기 | 파일에 든 유형의 지원자 줄만 바꾸고 다른 유형의 줄은 그대로(`keptOtherRows`). 유형을 골라 올리기(`applicantType`) | 그 정보의 줄 **전체**를 새 파일로 바꾼다(기본사항에 없는 접수번호의 줄도). 면접일이 지난 지원자만 그대로(`kept`) |
| 올리는 순서 | 기본사항 먼저(409 `APPLICANT_BASIC_FIRST`) | **어느 파일이든 먼저** 올릴 수 있다. 기본사항에 없는 접수번호의 줄은 `orphanRows` 로 센다 |
| 일정 파일 다시 올리기 | 파일에 든 지원자 유형의 줄만(`APPLICANT_TYPE_MISMATCH`) | 그 시즌 · 그 면접 종류 · 그 파일의 줄 **전체**. 면접일이 지난 조만 그대로(`keptGroups`) |
| 올리기 창 | "파일의 유형 값을 읽어 그 유형 지원자의 줄만 바꿉니다" 안내, 결과 "n행 바꿈 · 전체 n행" | 맨 위 한 줄 "이 채용 시즌은 (유형) 시즌입니다. 올린 지원자는 모두 (유형)으로 보고, (유형) 에이전트로 질문을 만듭니다." 결과 "n행 올림" |
| DB | `new_grad_applicant.applicant_type` NOT NULL, 코드 그룹 `NEW_GRAD_APPLICANT_TYPE_RULE` | 둘 다 **지움** |

![후 - 인턴 시즌의 지원자 파일 올리기(실제 backend)](img/P020-upload-dialog.png)

- 바뀌는 레포: **넷 모두**.
  - API 명세(10장): `POST …/applicant-files` · `…/schedule-files` 에서 `applicantType` 인자와 응답의 `applicantType` · `applicantTypes` · `keptOtherRows` 를 없앴다.
    - 오류 `APPLICANT_BASIC_FIRST` · `APPLICANT_TYPE_INVALID` · `APPLICANT_TYPE_MISMATCH` 도 없앴다.
    - 10.3 의 다시 올리기 규칙을 바꿨다. 10.4 의 시즌 `applicantTypes` 는 지원자가 있으면 `[시즌의 유형]` 이다.
    - agent 레포는 API 명세 파일만 바뀐다.
  - backend:
    - 올리기 규칙: `NewGradApplicantService.upload/replace`, `NewGradScheduleService.upload/applySeats/applyMembers`.
    - 지원자 줄의 유형을 시즌의 유형으로 넣는다: `NewGradStore.Snapshot`.
    - 유형 칸 · 열 · 코드 그룹을 없앴다.
  - frontend: 올리기 두 창의 안내 · 결과 줄, 지원자 창 맨 위 한 줄(시즌의 유형), 가짜 서버.
- **DB 변경 있음**: `db/oracle/changes/20261214_drop_new_grad_applicant_type.sql`(칸 하나 · 코드 그룹 하나 지움). 아래 3장 순서대로 **backend 보다 먼저** 돌린다.
  - 칸이 남아 있으면 NOT NULL 이라 새 backend 로 기본사항을 넣을 때 실패한다.
- 그대로 두는 것:
  - 지원자 목록 · 상세 · 면접위원 화면 응답의 `applicantType`(값이 시즌의 유형이 될 뿐 모양은 같다).
  - 목록의 `?applicantType=` 거르기(화면은 보내지 않는다).
  - 질문 · 사전 리포트는 지원자의 유형 + 면접 종류의 에이전트로 만든다. 이제 그 유형이 시즌의 유형이다.
  - 기본 시즌의 "준비 중 → 진행 중"은 지금처럼 기본사항을 처음 올릴 때다.
- 아직 옮기지 않은 12/14 차이: 다시 만들기 예약의 `regeneration_agent_id`(8장).

## 2. 가져올 패치

순서대로 얹는다. 각 레포에서 **API 명세 커밋이 먼저**, 코드 커밋이 다음이다.

| 순서 | 얹을 사내 레포 | 저장할 파일 이름 | 내려받을 주소 |
|---|---|---|---|
| 1 | backend | `P020-backend-1.patch` | `https://github.com/ah-boo/interview-backend-v2/commit/0600643e67d2f721efc1101708da1ca3ef0c51fb.patch` |
| 2 | backend | `P020-backend-2.patch` | `https://github.com/ah-boo/interview-backend-v2/commit/82b505af45fb2b88a0bbe20fd4a3fb8b0861e8ee.patch` |
| 3 | agent | `P020-agent-1.patch` | `https://github.com/ah-boo/interview-agent-v2/commit/103578656b58d2e02b87d87060a87b3956184d07.patch` |
| 4 | frontend | `P020-frontend-1.patch` | `https://github.com/ah-boo/interview-frontend-v2/commit/7646fbefac8c6357f35866ba432ede7f33836909.patch` |
| 5 | frontend | `P020-frontend-2.patch` | `https://github.com/ah-boo/interview-frontend-v2/commit/2ef2e0dc290748f00bd449be274e48073c3b1914.patch` |

- 외부 커밋(외부 main): backend `0600643` · `82b505a`, agent `1035786`, frontend `7646fbe` · `2ef2e0d`.
- `-1` 은 `[API 변경] contract:` 커밋(API 명세 파일 하나), `-2` 는 코드 커밋이다. agent 는 명세 커밋 하나뿐이다. 문서 레포의 `03-api-contract.md` 도 같은 내용으로 바뀐다.
- 앞서 옮겨야 하는 설명서: **P012**(시즌의 유형 칸 `new_grad_recruitment.applicant_type`), **P019**.

## 3. 옮기는 순서

1. 패치 다섯 개를 `C:\porting\` 에 내려받는다(2장의 주소. `curl -L -o C:\porting\<파일 이름> <주소>`). 첫 줄이 `From <해시>` 인지 본다.
2. 레포마다 `git switch dev` → `git pull` → `git switch -c feat/new-grad-upload-season-type` → `git am -3 C:\porting\P020-<레포>-1.patch [C:\porting\P020-<레포>-2.patch]`.
3. **DB 변경(개발 DB → 운영 DB 순서, backend 를 올리기 전에)**:
   - 파일: backend 레포 `db/oracle/changes/20261214_drop_new_grad_applicant_type.sql`
   - 개발 DB 는 파일 안의 `prefix := ''` 를 `'DEV_'` 로 바꿔 돌린다. 운영 DB 는 빈 값 그대로.
   - **돌리기 전에 본다**: 출력 맨 앞에 "시즌의 유형(…)과 다른 지원자 n명: 시즌 ID 이름" 줄이 나오면, 그 시즌의 지원자는 지운 뒤 시즌의 유형으로 보인다.
     - 시즌의 유형을 바꿔야 하면 칸을 지우기 전에 사람이 `new_grad_recruitment.applicant_type` 을 UPDATE 한다(화면에서는 바꿀 수 없다).
     - 칸을 지우기 전에 보려면 SQL 의 1번 SELECT 만 따로 돌린다.
   - 돌린 뒤 "칸 지움: …NEW_GRAD_APPLICANT.APPLICANT_TYPE" 과 "코드 그룹 … 지움: 그룹 1줄" 이 보이는지 본다. 다시 돌리면 "칸 없음(건너뜀)" 과 "그룹 0줄" 이다.
   - [DB-CHANGES.md](DB-CHANGES.md) 의 P020 줄 "사내 적용" 칸을 채운다.
4. backend → frontend 순서로 올린다(agent 는 명세 파일만 바뀌어 다시 올리지 않아도 된다).

**안 맞을 때**: 충돌 표시가 생기면 4장의 기준으로 고친 뒤 `git add <파일>` → `git am --continue`. 아예 안 맞으면 `git am --abort` 하고 4장을 보고 손으로 옮긴다(커밋 제목 끝에 `(외부 <해시> 를 손으로 옮김)`).

## 4. 파일별 내용과 충돌 났을 때의 기준

### backend

| 파일 | 사내에서 고쳤을 가능성 | 충돌 나면 |
|---|---|---|
| `newgrad/NewGradApplicantService.java` | 중간 | `upload(seasonId, table, file, user)`: 유형 맞추기 · 기본사항 먼저 검사를 뺐다. `replace` 는 그 정보의 앞 줄을 모두 지우고(면접일이 지난 지원자만 남김) 남긴 수를 돌려준다. 응답에서 `applicantType` · `applicantTypes` · `keptOtherRows` 를 뺐다 |
| `newgrad/NewGradScheduleService.java` | 중간 | `upload(seasonId, fileKind, interviewType, file, user)`. `applySeats` · `applyMembers` 는 유형 검사 없이 그 칸 전체를 바꾸고(지난 조만 남김) 남긴 조 수를 돌려준다. `Applied` · `typeOf` 를 없앴다 |
| `newgrad/NewGradStore.java` | 낮음 | `Snapshot` 이 시즌의 유형을 들고, 지원자 줄을 읽을 때 `applicant_type` 에 그 값을 넣는다(`typeOf(season)`) |
| `newgrad/NewGradTypes.java` | 낮음 | `chosen` · `normalize` · `code` · `label` · 다른 이름 표를 지웠다. `of(row)` 는 줄의 값(시즌의 유형)을 그대로 읽는다 |
| `newgrad/NewGradApplicant.java` · `NewGradApplicantRefRow.java` · `mapper/newgrad/NewGradScheduleQueryMapper.xml` · `newgrad-columns.yml` | 낮음 | 유형 칸 · 열을 없앴다. 사내에서 열 표(`newgrad-columns.yml`)를 고쳤으면 `applicant_type` 줄만 지운다 |
| `newgrad/NewGradController.java` · `NewGradSeed.java` · `NewGradRecruitment.java` | 낮음 | `applicantType` 인자 없앰, 견본에서 유형 값 없앰, 주석 |
| `resources/code/code-defaults.tsv` | 낮음 | `NEW_GRAD_APPLICANT_TYPE_RULE` 줄을 지우고 `APPLICANT_TYPE` 의 "쓰는 칸"을 `new_grad_recruitment.applicant_type` 으로 |
| 테스트 `NewGradUploadReplaceTest` · `NewGradScheduleUploadReplaceTest`(이름 바꿈) · `NewGradApiTest` · `NewGradSeasonTest` · `CodeApiTest` | 낮음 | 새 규칙의 테스트. 유형별 올리기 테스트는 없앴다 |
| `db/oracle/schema.sql` · `docs/db-v2/20261204/new-grad-db.sql` · `system-db.sql` · `codes.md` · `system-db.md` | 낮음 | 다시 만든 것 · 설계 기록. 설계 SQL 에 `new_grad_recruitment.applicant_type` 도 적었다(P012 때 빠진 것). 충돌 나면 외부 것을 쓴 뒤 `./gradlew generateOracleSchema generateDesignConstraints` |

### frontend

| 파일 | 충돌 나면 |
|---|---|
| `features/newgrad/ExcelUploadDialog.vue` | `byFileType` 을 없애고 `lead`(맨 위 한 줄)를 더한다. 결과 줄은 "n행 올림" 하나 |
| `features/newgrad/ApplicantsTab.vue` | 창에 `lead`(시즌의 유형, `withRo`)를 넘기고 유형 안내 줄을 뺀다 |
| `features/newgrad/ScheduleUploadDialog.vue` · `ScheduleTab.vue` · `api/index.js` | 안내 글 · 주석만 |
| `mocks/server.js` · `mocks/codes.js` | 가짜 서버 올리기 규칙(시즌의 유형 · 통째로), 코드 그룹 하나 지움 |

## 5. 확인

- backend: `./gradlew cleanTest build`(208개. 새 테스트 `NewGradUploadReplaceTest` 셋, `uploadingAScheduleFileAgainReplacesTheWholeFile`).
- frontend: `npm run check`.
- 화면(인턴 시즌을 하나 만들어):
  - 지원자 파일 올리기 창 맨 위에 "이 채용 시즌은 인턴 시즌입니다…" 가 보이는지.
  - 학력 파일을 기본사항보다 먼저 올려도 받는지.
  - 유형 값이 공채인 기본사항을 올려도 목록 · 상세에 인턴으로 보이는지.
  - 기본사항을 두 명으로 다시 올리면 목록이 그 두 명만 남는지.

## 6. 사람이 확인할 것

- DB 변경 SQL 은 외부 PC 에 Oracle 이 없어 실제로 돌려 보지 못했다(로컬 H2 에는 같은 일을 해 보았다). 개발 DB 에서 먼저 돌린다.
- 3장 3의 "시즌의 유형과 다른 지원자" 줄. 그런 시즌의 질문 · 사전 리포트는 이미 만든 것은 그대로다. 다시 만들면 시즌의 유형 에이전트로 만든다.

## 7. OpenCode 에게

- 이 설명서에 없는 파일은 고치지 않는다. 사내에서 더한 코드는 지우지 않는다.
- 끝나면 5장의 확인을 돌리고 결과를 적는다.

## 8. 남은 일

- 12/14 설계의 다시 만들기 예약 `regeneration_agent_id`(시즌의 "모두 다시 만들기" 예약에 에이전트를 함께 남기기).
