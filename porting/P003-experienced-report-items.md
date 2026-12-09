# 이식 설명서 P003 — 경력 에이전트의 리포트 항목 견본 (다 묶음)

> 이 문서는 외부(GitHub)에서 고친 것을 사내 레포로 옮기는 설명서다. 사내에서 OpenCode 에게 이 문서를 주고 "이 설명서대로 옮겨 줘"라고 시키면 된다.
> **사내 레포에는 외부 레포를 연결하지 않는다**(원격을 더하지 않고, 외부 레포를 받아 합치지 않는다). 변경분을 패치 파일로 내려받아 사내 레포 밖에 두고, 그 파일만 얹는다.
> 사람이 읽을 곳: 1장, 3.4(DB), 6장, 8장. OpenCode 가 따를 곳: 2 ~ 7장. **DB 에 SQL 을 돌리는 것(3.4)은 사람이 한다.**

## 1. 무엇이 바뀌나

경력 에이전트(면접 종류)의 리포트 항목 견본을 사용자가 알려 준 항목으로 바꾼다. 리포트 항목은 AI 리포트를 나누는 기준이고, 경력 면접위원이 면접 후 평가를 적는 항목이기도 하다. 신입은 그대로다.

| 면접 종류 | 전 | 후 |
|---|---|---|
| 경력 · 직무 면접 (`JOB`) | Job Description · 보유역량 FIT | 보유 역량 및 업무 경험 및 성과 · 보유기술/자격증/외국어 · 조직적응 · 종합의견 |
| 경력 · 인성 면접 (`PERSONALITY`) | 협업과 소통 · 이직 동기 · 조직 적응 | 직무 및 경력에 대한 이해 · 성격/문화적 적합성/열정/소통 · 지식/경험/창의성 · 종합의견 |

두 군데를 바꾼다.

1. **처음 값(코드)**: 새로 설치할 때, 면접 종류를 더할 때, "기본값으로 되돌리기"를 누를 때 들어가는 값.
2. **이미 만든 DB**: 이미 들어가 있는 경력 에이전트 8개(유형 넷 × 인성 · 직무)의 리포트 항목. 코드만 바꾸면 이 줄들은 옛 항목 그대로 남는다. 그래서 변경 SQL 을 한 번 돌린다.

- 근거: 목업 커밋 `76ff600`(2026-12-09). 이름은 사용자가 알려 준 그대로, 기준(설명) 글은 목업이 붙인 것이다.
- 바뀌는 레포: **backend**(처음 값 · 변경 SQL · 테스트 · 문서), **frontend**(모의 데이터만. 화면 코드는 그대로). agent · API 명세 · 표 구조는 바뀌지 않는다. DB 는 **데이터만** 바뀐다.

## 2. 가져올 패치

| 순서 | 얹을 사내 레포 | 저장할 파일 이름 | 내려받을 주소 |
|---|---|---|---|
| 1 | backend | `P003-backend-1.patch` | `https://github.com/ah-boo/interview-backend-v2/commit/459f6387f4dfcbd297ab50109ecc4aa4a1d1a55c.patch` |
| 2 | frontend | `P003-frontend-1.patch` | `https://github.com/ah-boo/interview-frontend-v2/commit/100bc28e941ac7854a915fd2d326fb597d4f4fc0.patch` |

- 패치 1 의 제목: `agentconfig: 경력 에이전트의 리포트 항목 견본을 면접 종류에 맞춰 바꾼다(다 묶음)`
- 패치 2 의 제목: `mocks: 경력 에이전트의 리포트 항목 견본과 AI 리포트 견본 글을 목업과 같게 바꾼다(다 묶음)`
- 외부 커밋: backend `459f638`, frontend `100bc28` (외부 레포의 브랜치 `목업설계-비교계획`)
- 앞서 옮겨야 하는 설명서: 없음. P001 · P002 와 고치는 파일이 겹치지 않는다. 두 패치도 서로 독립이라 어느 쪽을 먼저 얹어도 된다

## 3. 옮기는 순서

### 3.1 패치 내려받기 (사내 레포 밖에)

2장의 주소에서 파일을 받아 **사내 레포 밖의 폴더**에 2장의 이름으로 둔다. 예: `C:\porting\`.

```text
curl -L -o C:\porting\P003-backend-1.patch https://github.com/ah-boo/interview-backend-v2/commit/459f6387f4dfcbd297ab50109ecc4aa4a1d1a55c.patch
curl -L -o C:\porting\P003-frontend-1.patch https://github.com/ah-boo/interview-frontend-v2/commit/100bc28e941ac7854a915fd2d326fb597d4f4fc0.patch
```

- 브라우저로 주소를 열어 "다른 이름으로 저장"해도 된다.
- 첫 줄이 `From 459f638…` · `From 100bc28…` 로 시작하는지 본다.

### 3.2 사내 backend 레포에 얹기

```text
git switch dev
git pull
git switch -c feat/experienced-report-items
git am -3 C:\porting\P003-backend-1.patch
```

### 3.3 사내 frontend 레포에 얹기

```text
git switch dev
git pull
git switch -c feat/experienced-report-items
git am -3 C:\porting\P003-frontend-1.patch
```

**안 맞을 때**(두 레포 같다):

1. 충돌 표시가 생기면: 4장의 기준으로 그 파일을 고친 뒤 `git add <고친 파일>` → `git am --continue`.
2. 패치가 아예 안 맞으면(`patch does not apply` 등): `git am --abort` 로 되돌린 뒤 4장을 보고 손으로 옮긴다. 커밋 메시지는 패치 제목에 `(외부 459f638 을 손으로 옮김)`(frontend 는 `100bc28`)을 붙인다.

끝나면 5.1(명령)을 돌린다. 3.4 는 그 다음이다.

### 3.4 이미 만든 DB 바꾸기 (사람이 한다)

변경 SQL 두 파일이 패치 1 에 들어 있다. 하는 일은 같고 표 이름의 접두사만 다르다.

| 파일 | 어느 DB 에 |
|---|---|
| `db/oracle/changes/20261209_experienced_report_items-dev.sql` | 개발 DB(표 이름이 `DEV_` 로 시작) |
| `db/oracle/changes/20261209_experienced_report_items.sql` | 운영 DB(접두사 없음) |

`./gradlew generatePrefixedSchema` 가 만든 판(`build/db/oracle-prefixed/changes/…`)은 **쓰지 않는다**. 그 도구는 표를 만드는 문장의 이름만 바꾸고 `SELECT` · `UPDATE` · `INSERT` 안의 표 이름은 바꾸지 않아서, 그 판은 운영 표를 건드린다.

순서:

1. **개발 DB 먼저.** 새 코드를 개발 서버에 올린 뒤 `-dev.sql` 을 SQL*Plus 또는 SQL Developer(스크립트 실행, F5)로 돌린다. 끝에 `/` 가 있는 PL/SQL 블록 하나다.
2. 출력(DBMS_OUTPUT)을 본다. 기대: `바꾼 에이전트 8개, 건너뛴 에이전트 0개`.
   - "건너뜀(항목이 옛 견본과 다름): AGT… JOB" 같은 줄이 나오면 그 에이전트는 누군가 리포트 항목을 고쳐 저장한 것이다. SQL 은 그 에이전트를 건드리지 않는다. 사람이 판단해 화면(에이전트 관리 › 그 면접 종류 › 리포트 작성 › 되돌리기 → 기본값 → 저장)에서 바꾸거나 그대로 둔다.
   - 바꾼 수가 0 이고 건너뛴 것도 0 이면 경력 에이전트가 없거나 이미 바뀐 것이다.
3. 5.2 를 개발 서버에서 확인한다.
4. **운영은 운영 배포 때.** 새 코드를 운영에 올린 뒤 접두사 없는 파일을 돌리고 2 처럼 출력을 본다.

알아 둘 것:

- **다시 돌려도 된다.** 이미 바뀐 에이전트는 옛 견본과 같지 않아 건너뛴다(건너뜀 줄이 나온다).
- **옛 항목은 지우지 않는다.** 지움 표시(`is_deleted = 'Y'`)하고 새 줄을 넣는다. 경력 면접 평가(`experienced_interview_evaluation`)가 옛 항목 ID 를 가리키고 이름 · 순서를 따로 들고 있어서, **이미 적은 평가와 이미 만든 AI 리포트는 옛 항목 그대로 남는다.** 이 뒤에 만드는 것부터 새 항목이다.
- 새 줄의 등록 · 수정 사번은 `SYSTEM` 이다. 리포트 작성 탭의 "마지막 저장"은 건드리지 않는다.
- 한 번에 커밋한다(블록 끝의 `COMMIT`). 중간에 오류가 나면 Oracle 이 그 블록을 되돌린다.
- 코드를 올리기 전에 돌려도 망가지지는 않는다. 다만 그 사이에 누가 옛 코드로 "기본값으로 되돌리기"를 누르면 옛 항목이 다시 들어간다. 그래서 코드 → SQL 순서를 권한다.

## 4. 파일별 내용과 충돌 났을 때의 기준

| 레포 | 파일 | 사내에서 고쳤을 가능성 | 충돌 나면 |
|---|---|---|---|
| backend | `src/main/java/com/interview/agentconfig/AgentConfigDefaults.java` | 낮음 ~ 중간 (사내 평가 항목을 이미 넣었을 수 있다) | 4.1 |
| backend | `src/test/java/com/interview/agentconfig/AgentConfigApiTest.java` | 낮음 | 4.2 |
| backend | `db/oracle/changes/20261209_experienced_report_items.sql` · `-dev.sql` (새 파일) | 없음 | 그대로 둔다 |
| backend | `docs/database.md` | 중간 (사내에서 DB 문서를 고쳤을 수 있다) | 4.3 |
| frontend | `src/mocks/data.js` | 낮음 | 4.4 |
| frontend | `src/mocks/experienced.js` | 낮음 | 4.4 |

### 4.1 `AgentConfigDefaults.java`

`reportItems(Track track, String kindCode)` 안에서 경력 두 갈래만 바꾼다. 신입 두 갈래는 건드리지 않는다.

- 첫 갈래 `if (KIND_JOB.equals(kindCode) && track == Track.EXPERIENCED)`: 두 줄(Job Description · 보유역량 FIT)을 아래 네 줄로.
  ```java
  items.add(new String[] { "보유 역량 및 업무 경험 및 성과", "보유한 역량과 업무 경험, 성과를 구체적인 사례와 결과로 설명하는가" });
  items.add(new String[] { "보유기술/자격증/외국어", "직무에 필요한 기술 · 자격증 · 외국어를 실제로 쓴 수준이 확인되는가" });
  items.add(new String[] { "조직적응", "새 조직의 방식에 맞추고 구성원과 함께 일한 경험이 있는가" });
  items.add(new String[] { "종합의견", "직무 면접 전체를 종합한 의견" });
  ```
- 셋째 갈래 `else if (track == Track.EXPERIENCED)`: 세 줄(협업과 소통 · 이직 동기 · 조직 적응)을 아래 네 줄로.
  ```java
  items.add(new String[] { "직무 및 경력에 대한 이해", "지원한 직무를 정확히 알고 자신의 경력과 이어서 설명하는가" });
  items.add(new String[] { "성격/문화적 적합성/열정/소통", "성격과 일하는 방식이 조직과 맞고, 일에 대한 열정과 소통하는 방식이 드러나는가" });
  items.add(new String[] { "지식/경험/창의성", "가진 지식과 경험을 새로운 문제에 자기 방식으로 적용한 사례가 있는가" });
  items.add(new String[] { "종합의견", "인성 면접 전체를 종합한 의견" });
  ```
- **사내에서 이미 다른 항목(실제 글로벌인재포털 항목 등)을 넣었으면 바꾸지 않고 사람에게 묻는다.** 그때는 3.4 의 SQL 도 돌리지 않는다(SQL 의 새 항목이 이 파일과 같아야 한다).

### 4.2 `AgentConfigApiTest.java`

경력 리포트 항목 수와 이름을 보는 다섯 곳이다. 4.1 을 옮기면 다음이 맞아야 한다.

- 처음 넣은 에이전트 목록의 `reportItemCount`: 경력 4, 신입 3 (`experienced ? 4 : 3`)
- 저장한 적 없는 경력 직무 면접에서 복사: 항목 4개, 0번 "보유 역량 및 업무 경험 및 성과", 1번 "보유기술/자격증/외국어"
- `reportSettingHasDefaultsUntilSaved`: 경력 인성(새로 더한 면접 종류) 항목 4개, 1번 "성격/문화적 적합성/열정/소통", 기본값 비교 반복도 4번
- 같은 테스트의 경력 직무: 항목 4개, 0번 "보유 역량 및 업무 경험 및 성과", 3번 "종합의견"

사내에서 이 테스트를 고쳤으면 위 기대값만 맞춰 준다.

### 4.3 `docs/database.md`

두 문장을 더한 것이다. 충돌 나면 사내 문장을 살리고 아래 뜻만 덧붙인다.

- 변경 SQL 목록에 `20261209_experienced_report_items.sql` · `-dev.sql`(경력 에이전트의 리포트 항목을 새 견본으로. 데이터만 바꾼다)
- `generatePrefixedSchema` 설명 끝에: 이 도구는 `SELECT` · `UPDATE` · `INSERT` 안의 이름은 바꾸지 않으니, 데이터를 바꾸는 변경 SQL 은 `-dev.sql` 을 따로 둔다

### 4.4 frontend 모의 데이터

화면 코드가 아니라 `npm run dev`(모의 서버)에서만 쓰는 값이다.

- `src/mocks/data.js` 의 `reportDefault`: 4.1 과 같은 이름 · 설명으로 경력 두 갈래를 바꾼다. 위 주석도 2026-12-09 내용으로.
- `src/mocks/experienced.js` 의 `REPORT_ITEM_TEXT`: 키 `'Job Description'` · `'보유역량 FIT'` · `'이직 동기'` · `'조직 적응'` 을 빼고, 새 항목 이름 일곱 개(종합의견은 하나)의 견본 글을 넣는다. 충돌 나면 외부 패치 쪽 블록을 통째로 쓴다. 신입이 쓰는 `'직무 역량'` · `'문제 해결'` · `'협업과 소통'` 은 남긴다.

## 5. 확인

### 5.1 명령

```text
backend:  ./gradlew build
frontend: npm run check
```

### 5.2 화면에서 눌러 볼 것

관리자로 로그인한다. frontend 는 모의 데이터(`npm run dev`)로 1 · 2 를 먼저 보고, 3.4 를 돌린 뒤 사내 backend 에 붙여(`npm run dev:api`) 1 ~ 4 를 본다.

| # | 할 것 | 기대 결과 |
|---|---|---|
| 1 | 에이전트 관리 › 경력 › 기업경력 | 인성 면접 · 직무 면접 카드 모두 "리포트 항목 4개" |
| 2 | 1 의 직무 면접 › 리포트 작성 | 항목 네 줄: 보유 역량 및 업무 경험 및 성과 · 보유기술/자격증/외국어 · 조직적응 · 종합의견 |
| 3 | 1 의 인성 면접 › 리포트 작성 | 직무 및 경력에 대한 이해 · 성격/문화적 적합성/열정/소통 · 지식/경험/창의성 · 종합의견 |
| 4 | 에이전트 관리 › 신입 › 공채 › 직무 면접 › 리포트 작성 | 그대로 직무 역량 · 문제 해결 · 협업과 소통 |

DB 에서 바로 보려면(개발 DB):

```sql
SELECT a.applicant_type, a.interview_kind_code, r.sort_order, r.item_name
  FROM DEV_agent a JOIN DEV_report_item r ON r.agent_id = a.agent_id AND r.is_deleted = 'N'
 WHERE a.track = 'EXPERIENCED' AND a.is_deleted = 'N'
 ORDER BY a.applicant_type, a.interview_kind_code, r.sort_order;
```

## 6. 되돌리기

- 코드: `dev` 에 합치기 전이면 작업 브랜치를 지운다. 합친 뒤면 `git revert <합친 커밋>`.
- DB: SQL 이 지움 표시만 했으므로 되살릴 수 있다. 가장 쉬운 길은 화면(리포트 작성)에서 옛 항목 이름을 다시 넣어 저장하는 것이다. SQL 로 되돌려야 하면 그 에이전트의 새 줄(`created_by = 'SYSTEM'` 이고 2026-12-09 뒤에 만든 줄)을 지움 표시하고, 옛 줄의 `is_deleted` 를 `'N'` 으로 돌린다. 이 경우는 외부 작업자에게 먼저 묻는다.

## 7. 옮긴 뒤 알려 줄 것

외부 작업자에게 아래를 알려 준다(파일 이름과 말로만. 사내 코드 · 데이터는 붙이지 않는다).

- 충돌 난 파일과, 사내 쪽에 무엇이 있어서 부딪쳤는지 한 줄씩
- 3.4 의 출력 두 번(개발 · 운영): "바꾼 에이전트 N개, 건너뛴 에이전트 M개". 건너뛴 게 있으면 몇 개인지와 어떻게 했는지
- SQL 을 돌릴 때 난 오류 문구(있으면)
- 5.2 에서 기대와 다른 번호
- 이 설명서에서 틀렸거나 모자랐던 것

## 8. 외부에서 확인한 범위

- 외부 PC 에서 backend `./gradlew build`(테스트 209개) · frontend `npm run check` 통과.
- 외부 로컬 DB(H2, `DEV_` 접두사)에 **같은 일을 하는 H2 용 문장**으로 바꿔 봤다: 경력 에이전트 8개가 바뀌고, 두 번째 돌리면 0개. 실제 backend 에 붙인 화면에서 5.2 의 1 · 2 를 봤다.
- **실제 Oracle 에서는 두 SQL 을 돌려 보지 못했다**(외부 PC 에 Oracle 이 없다). PL/SQL 문법은 눈으로만 봤다. 그래서 3.4 는 개발 DB 먼저다.
- 3장 그대로 시험했다: GitHub 에서 외부 main 을 새로 받아 원격 연결을 끊은 레포를 "사내 레포"로 삼고(P001 · P002 를 얹지 않은 상태), 패치를 레포 밖에 내려받아 `git am -3` 로 얹었다(Windows). 사내 레포에서 충돌이 날지는 사내 코드에 달려 있다.
