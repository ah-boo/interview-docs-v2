# 이식 설명서 P012 — 신입 채용 시즌 등록 팝업에 유형 고르기

> 이 문서는 외부(GitHub)에서 고친 것을 사내 레포로 옮기는 설명서다. 사내에서 OpenCode 에게 이 문서를 주고 "이 설명서대로 옮겨 줘"라고 시키면 된다.
> **사내 레포에는 외부 레포를 연결하지 않는다**(원격을 더하지 않고, 외부 레포를 받아 합치지 않는다). 변경분을 패치 파일로 내려받아 사내 레포 밖에 두고, 그 파일만 얹는다.
> 규칙: [README.md](README.md). 사람이 읽을 곳: 1장, 6장, 8장. OpenCode 가 따를 곳: 2 ~ 7장.

## 1. 무엇이 바뀌나

관리자 › 신입 › "채용 시즌 등록" 팝업에서 **유형**을 하나 고른다. 근거: 목업 2026-12-14 사용자 결정 "채용 시즌 등록 팝업에 유형을 등록할 수 있게" · "중복선택이 불가하게"(목업 커밋 `e9b0ab8` 의 팝업 부분), 설계 `docs/20261214/new-grad-applicant.md` 4.1.

| | 전 | 후 |
|---|---|---|
| 팝업 | 연도 · 상반기/하반기 · 이름 | 상반기/하반기 아래에 **유형** 묶음 단추(공채 · 인턴 · 장학생 가운데 하나). 처음 값은 첫 유형 |
| 이름 채우기 | "2027년 상반기 신입 채용" | "2027년 상반기 신입 인턴 채용"(유형을 넣음. 고쳐 써도 된다) |
| 유형 목록 | - | 코드 관리의 "유형"(`APPLICANT_TYPE`) 신입 코드의 이름 · 순서. 사용을 끈 유형은 나오지 않는다 |
| API | `POST /new-grad/seasons` body `{ name, year, half }` | `{ name, year, half, applicantType }`. 없거나 신입 유형이 아니거나 사용을 끈 유형이면 400 `SEASON_TYPE_INVALID`. 시즌 응답에 `applicantType` |
| DB | - | `new_grad_recruitment.applicant_type` VARCHAR2(30) NOT NULL(CHECK 없음. 코드로 검사) |
| 기본 시즌(서버가 만듦) | - | 유형 `OPEN`(설정 `app.new-grad.default-season-type`) |

- 바뀌는 레포: **네 레포의 API 명세**, **backend**, **frontend**. agent 는 명세 복사본만 바뀐다.
- **DB 변경(3.5)**: 더함 `new_grad_recruitment.applicant_type` 칸 하나. 지움 없음. 데이터는 그대로이고, 이미 있는 시즌의 유형은 SQL 이 채운다.
- **하지 않은 것(다음 변경)**: 시즌의 유형을 지원자 모두의 유형으로 쓰기, 시즌 목록 · 머리에 유형 보이기, 지원자 목록의 유형 셀렉트 · 열 빼기, 파일 올리기의 유형 안내 · 유형 판정 없애기, 지원자 표의 `applicant_type` 칸 지우기. 지금은 시즌에 적어 두기만 하고, 지원자의 유형은 전처럼 기본사항 파일의 값이다.

## 2. 가져올 패치

| 순서 | 얹을 사내 레포 | 저장할 파일 이름 | 내려받을 주소 |
|---|---|---|---|
| 1 | backend | `P012-backend-1.patch` | `https://github.com/ah-boo/interview-backend-v2/commit/932e3d2ab3e593792e3628251ffd08f7382f1c66.patch` |
| 2 | frontend | `P012-frontend-1.patch` | `https://github.com/ah-boo/interview-frontend-v2/commit/4e37f342266a2849776c84e4179693f123905d02.patch` |
| 3 | agent | `P012-agent-1.patch` | `https://github.com/ah-boo/interview-agent-v2/commit/a166314763b926205a85f4516f426b8f0cecb7bd.patch` |
| 4 | backend | `P012-backend-2.patch` | `https://github.com/ah-boo/interview-backend-v2/commit/1afd5bde85b35750d7677c12b85e80ce849c82a8.patch` |
| 5 | frontend | `P012-frontend-2.patch` | `https://github.com/ah-boo/interview-frontend-v2/commit/e040d6d327a651f97a451ceffe78547cf8a778ee.patch` |
| 6 | backend | `P012-backend-3.patch` | `https://github.com/ah-boo/interview-backend-v2/commit/cfdea3faee1f3fa2645084b0ae58b12ab7236d37.patch` |

- 패치 1 ~ 3 의 제목(같다): `[API 변경] contract: 신입 채용 시즌에 유형(applicantType)을 더한다`. 명세 파일 하나만 바뀐다.
- 패치 4 의 제목: `newgrad: 채용 시즌을 만들 때 유형을 하나 고르게 한다`
- 패치 5 의 제목: `newgrad: 채용 시즌 등록 팝업에 유형 고르기를 더한다`
- 패치 6 의 제목: `db: 채용 시즌 유형 칸을 이미 있는 DB 에 더하는 변경 SQL`(2026-12-14 에 DB 적용 방법을 "다시 만들기"에서 "바뀐 것만"으로 바꾸며 더함. 변경 SQL 과 `docs/database.md` 만 바뀐다)
- 외부 커밋: backend `932e3d2` · `1afd5bd`, frontend `4e37f34` · `e040d6d`, agent `a166314`(모두 외부 main). 그 바로 앞은 외부 main backend `278e9cb` · frontend `49c2f0e` · agent `f207ec3`.
- 앞서 옮겨야 하는 설명서: 없음(P001 ~ P011 은 옮김).

## 3. 옮기는 순서

### 3.1 패치 내려받기 (사내 레포 밖에)

```text
curl -L -o C:\porting\P012-backend-1.patch https://github.com/ah-boo/interview-backend-v2/commit/932e3d2ab3e593792e3628251ffd08f7382f1c66.patch
curl -L -o C:\porting\P012-frontend-1.patch https://github.com/ah-boo/interview-frontend-v2/commit/4e37f342266a2849776c84e4179693f123905d02.patch
curl -L -o C:\porting\P012-agent-1.patch https://github.com/ah-boo/interview-agent-v2/commit/a166314763b926205a85f4516f426b8f0cecb7bd.patch
curl -L -o C:\porting\P012-backend-2.patch https://github.com/ah-boo/interview-backend-v2/commit/1afd5bde85b35750d7677c12b85e80ce849c82a8.patch
curl -L -o C:\porting\P012-frontend-2.patch https://github.com/ah-boo/interview-frontend-v2/commit/e040d6d327a651f97a451ceffe78547cf8a778ee.patch
curl -L -o C:\porting\P012-backend-3.patch https://github.com/ah-boo/interview-backend-v2/commit/cfdea3faee1f3fa2645084b0ae58b12ab7236d37.patch
```

첫 줄이 `From <2장의 해시>` 로 시작하는지 본다.

### 3.2 명세 (backend · frontend · agent 레포)

레포마다:

```text
git switch dev
git pull
git switch -c feat/season-type
git am -3 --keep-non-patch C:\porting\P012-<레포>-1.patch
```

`--keep-non-patch` 를 빼면 제목의 `[API 변경]` 이 지워진다.

### 3.3 backend

같은 브랜치에서 `git am -3 C:\porting\P012-backend-2.patch` → `git am -3 C:\porting\P012-backend-3.patch`.

### 3.4 frontend

같은 브랜치에서 `git am -3 C:\porting\P012-frontend-2.patch`.

**안 맞을 때**(모든 레포 같다):

1. 충돌 표시가 생기면 4장의 기준으로 고친 뒤 `git add <파일>` → `git am --continue`.
2. 아예 안 맞으면(`patch does not apply`) `git am --abort` 하고 4장을 보고 손으로 옮긴다. 커밋 제목 끝에 `(외부 <해시> 를 손으로 옮김)` 을 붙인다.

끝나면 5.1 을 돌린다.

### 3.5 DB 변경 (사람이 한다)

| 더함 | 지움 | 바뀜 |
|---|---|---|
| `new_grad_recruitment.applicant_type` VARCHAR2(30 CHAR) NOT NULL(CHECK 없음) | 없음 | 없음(다른 표 · 코드 · 인덱스 그대로) |

dev/prod 는 `ddl-auto=validate` 라 이 칸이 없으면 새 backend 가 뜨지 않는다. **새 backend 를 올리기 전에** 돌린다. 개발 DB 먼저, 운영은 운영 배포 때.

1. `db/oracle/changes/20261214_season_applicant_type.sql`(패치 6 에 든다)을 연다. 개발 DB 면 `prefix VARCHAR2(10) := '';` 를 `'DEV_'` 로 바꾼다.
2. SQL*Plus 또는 SQL Developer(스크립트 실행, F5)로 돌린다. 하는 일: 칸을 NULL 허용으로 더함 → 이미 있는 시즌의 값을 채움 → NOT NULL 로 바꿈.
3. 출력을 본다.
   - `칸 더함: …APPLICANT_TYPE` (이미 있으면 `칸 있음(건너뜀)`)
   - `지원자 유형으로 채운 시즌 n개, OPEN 으로 넣은 시즌 m개`: 시즌의 지원자가 모두 한 유형이면 그 유형, 지원자가 없거나 유형이 섞였으면 `OPEN`.
   - `OPEN 으로 넣음(…): <시즌 ID> <이름>` 줄이 있으면, 그 시즌이 공채가 아니어야 할 때 사람이 `UPDATE <접두사>new_grad_recruitment SET applicant_type = 'INTERN' WHERE recruitment_id = '…'` 로 고친다(화면에서는 유형을 바꿀 수 없다).
   - `NOT NULL 로 바꿈`
4. 새 backend 를 올리고 띄운다.

- 다시 돌려도 된다(있는 칸 · 찬 값은 건너뛴다). 데이터를 지우지 않는다.
- 외부 PC 에 Oracle 이 없어 이 SQL 은 실제 Oracle 에서 돌려 보지 못했다. 개발 스키마에서 처음 돌려 본다.
- 비상용 `db/oracle/reset-app-tables.sql`(패치 4 에 든다. 앱 표 · 시퀀스를 모두 지움)은 이 단계에서 쓰지 않는다. DB 가 꼬였을 때만 쓴다([README.md](README.md) 3장).

## 4. 파일별 내용과 충돌 났을 때의 기준

| 레포 | 파일 | 사내에서 고쳤을 가능성 | 충돌 나면 |
|---|---|---|---|
| 셋 다 | `docs/contract/api-contract.md` | 낮음 | 10.4 절의 네 곳(POST 줄 body, 예시 JSON 의 `applicantType`, `applicantType` 설명 줄, 오류 표의 `SEASON_TYPE_INVALID`)만 살린다 |
| backend | `newgrad/NewGradRecruitment.java` | 낮음 | `half` 다음에 `applicantType` 칸(`applicant_type`, 30, NOT NULL) |
| backend | `newgrad/NewGradSeasonService.java` | 낮음 | `create` 에서 반기 검사 다음에 `types.selectable(applicantType)` 검사(400 `SEASON_TYPE_INVALID` "유형을 골라 주세요."), `setApplicantType`, `view` 에 `applicantType` |
| backend | `newgrad/NewGradTypeSource.java` | 낮음 | `selectable(code)`: `APPLICANT_TYPE` 의 사용 중인 코드 가운데 추가 내용 1 이 `NEW_GRAD` 인 것 |
| backend | `newgrad/NewGradSeasons.java` · `NewGradProperties.java` · `application.yml` | 중간(사내 설정) | 기본 시즌에 `defaultSeasonType`(기본 `OPEN`). 사내 `application.yml` 에 다른 값이 있으면 그대로 두고 `default-season-type: OPEN` 한 줄만 더한다 |
| backend | `db/oracle/schema.sql` | 낮음 | 손으로 고치지 않는다. 엔티티를 옮긴 뒤 `./gradlew generateOracleSchema` |
| backend | `db/oracle/reset-app-tables.sql`(새 파일, 비상용) | 없음 | 그대로. 사내에서 더한 앱 표가 있으면 목록에 더한다 |
| backend | `db/oracle/changes/20261214_season_applicant_type.sql`(새 파일, 패치 6) | 없음 | 그대로 |
| backend | `docs/database.md` | 중간 | `new_grad_recruitment` 줄의 유형 설명, "바뀐 것만 적용" · "비상용 다시 만들기" 문단, `changes/` 목록 |
| backend | 테스트(`NewGradSeasonTest` 등 7개) | 낮음 | 시즌을 만드는 곳마다 `applicantType: "OPEN"`. `NewGradSeasonTest.seasonTakesOneEnabledNewGradType`, `OracleSchemaTest.resetScriptCoversEverySchemaObject` 새로 |
| frontend | `features/newgrad/SeasonCreateDialog.vue` | 낮음 | 유형 묶음 단추(`TYPES`, `applicantType`), 이름 채우기에 유형, 안 고르면 "유형을 골라 주세요.", 보낼 때 `applicantType` |
| frontend | `mocks/server.js` | 낮음 | `createSeason` 의 유형 검사, 견본 시즌 셋의 `applicantType: 'OPEN'`, `seasonSummary` 의 `applicantType` |

## 5. 확인

### 5.1 명령

- backend: `./gradlew cleanTest build`
- frontend: `npm run check`

### 5.2 화면에서 눌러 볼 것

1. 관리자로 신입 화면 › "채용 시즌 등록". 상반기 · 하반기 아래에 유형(공채 · 인턴 · 장학생)이 있고 공채가 골라져 있다.
2. 인턴을 누르면 이름이 "… 신입 인턴 채용"으로 바뀐다. 이름을 직접 고친 뒤에는 유형을 바꿔도 이름이 그대로다.
3. 등록하면 그 시즌 화면으로 간다. 주소창의 시즌 ID 로 `GET /api/v1/new-grad/seasons/{id}` 를 보면 `"applicantType": "INTERN"`.
4. 코드 관리 › 유형에서 장학생의 사용을 끄면 팝업에 장학생이 나오지 않는다(다시 켠다).

외부에서 3 은 실제 backend(로컬 H2)로, 1 · 2 는 화면에서 확인했다.

## 6. 되돌리기

- 코드: 브랜치를 지우거나 `git revert` 한다.
- DB: 옛 코드는 이 칸을 모르는데 NOT NULL 이라 옛 코드로 시즌을 만들면 실패한다. 옛 코드로 돌아가면 `ALTER TABLE <접두사>new_grad_recruitment DROP COLUMN applicant_type` 을 돌린다(시즌의 유형 값이 사라진다).

## 7. 옮긴 뒤 알려 줄 것

- 3.5 의 출력(채운 시즌 수, OPEN 으로 넣은 시즌)과 오류가 있었는지
- 손으로 옮긴 파일이 있었는지

## 8. 외부에서 확인한 범위

- backend `./gradlew cleanTest build` 통과(새 시험: 유형 없음 · 경력 유형 · 모르는 값 · 사용을 끈 유형 → 400, 인턴 → 저장 · 응답, 지우기 스크립트가 schema.sql 의 표 · 시퀀스를 모두 담음).
- frontend `npm run check` 통과.
- 로컬 H2(새로 만든 DB)로 backend + frontend 를 띄워 팝업에서 인턴 시즌을 등록하고 응답의 `applicantType` 을 확인했다. 유형 없이 보내면 400 `SEASON_TYPE_INVALID`.
- 변경 SQL(3.5)은 Oracle 에서 돌려 보지 못했다. 접두사 도구(`generatePrefixedSchema`)가 이 파일을 바꾸지 않는 것만 확인했다(개발 DB 는 `prefix` 변수로).
