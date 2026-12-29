# 반입 체크리스트

> 다루는 것: 외부에서 만든 세 레포를 사내로 들여갈 때 챙길 것, 들어간 뒤 사내 자원에 붙이는 순서.
>
> 한 번 들어가면 다시 꺼낼 수 없다. **반입 전에** 1장을 끝낸다.
>
> **기록(2026-11-29)**: 새 목업 v2 기준의 네 레포(`interview-frontend-v2` · `interview-backend-v2` · `interview-agent-v2` · `interview-docs-v2`)를 들여갈 준비를 했다. 1장의 확인 결과는 바로 아래 "2026-11-29 반입 전 확인 기록"에 있다. 사내에서 값을 넣을 설정은 3장의 "2026-11-29에 더한 것"에 있다.
>
> 앞의 기록(2026-11-19): 반입은 1주 차에 끝났다. 11/18 회의를 반영한 변경은 3주 차에 들여간다([10-roadmap.md](10-roadmap.md) 3장). 1장과 2장은 다음에 다시 들여갈 때를 위한 기록으로 둔다. 그 뒤에 바뀐 것은 주차별로 사내 레포에 올린다(2026-12-15 부터는 전체를 한 번에 옮긴다. [README.md](README.md) "사내 반영"). 지금 볼 것은 3장(사내 자원에 붙이기)이다.

## 2026-11-29 반입 전 확인 기록

1장의 항목을 2026-11-29에 확인한 결과다. 다시 들여갈 때는 이 장을 새로 적는다.

| 1장의 항목 | 결과 |
| --- | --- |
| 세 레포의 확인 명령 | 통과. frontend `npm run check`, backend `./gradlew build`(테스트 164건), agent `pytest` |
| 가짜 AI로 세 서비스를 함께 띄워 확인 | 일부만 했다. 아래 "함께 띄워 본 것" |
| API 문서 네 벌이 같은가 | 같다(2026-11-29에 맞췄다). 7 ~ 15장은 세 레포가 합의하기 전의 제안이다 |
| 이 문서 폴더를 함께 넣는다 | `interview-docs-v2` 레포로 따로 있다 |
| 실제 개인정보 · 외부 서비스 키 · 외부 주소 | 실제 개인정보와 실제 키는 없다. 개발용 기본 키 세 가지가 있다(아래). 회사를 알 수 있는 자료는 있다(아래 "들여가기 전에 정할 것") |
| 외부 전용 코드 | 없다. agent 의 provider 는 주소(`base_url`)를 꼭 받아야 돌고, 외부 서비스로 고정된 것이 없다 |
| 의존성 | 2026-11-29에 새로 넣은 패키지는 없다. 2026-11-30에 backend 에 API 문서 화면(Swagger UI)을 붙이면서 8개가 늘었다: `org.springdoc:springdoc-openapi-ui:1.7.0` 과 그것이 끌어오는 `springdoc-openapi-common` · `springdoc-openapi-webmvc-core` 1.7.0, `io.swagger.core.v3:swagger-annotations` · `swagger-core` · `swagger-models` 2.2.9, `org.webjars:swagger-ui:4.18.2`, `org.apache.commons:commons-lang3:3.12.0`. 사내 미러에 없으면 `build.gradle` 의 그 한 줄과 `apidocs` 패키지(파일 둘)를 지우면 된다. 사내 미러와의 대조는 사내에서 한다 |
| 오픈소스 라이선스 목록 | 뽑았다. 세 레포의 `docs/licenses.md` |

### 함께 띄워 본 것 (backend + agent 가짜 모델 + frontend, 이 PC)

- 본 것: 저녁 자동 생성의 상태(관리자만), 평가 항목이 들어 있는 것, 면접위원의 면접 목록이 자기 것만인 것과 남의 면접이 403 인 것, 조 편집을 옛 버전으로 저장하면 409 인 것, 신입 질문 다시 만들기(backend 가 agent 를 실제로 부르고 질문에 질문 유형 이름이 붙어 온다), 경력 면접위원의 질문만 다시 만들기, 화면의 신입 목록 · 면접 일정 · 시스템 상태.
- 보지 못한 것: "모두 다시 만들기"가 차례로 도는 것과 저녁 자동 생성이 실제로 만드는 것(이 PC 의 견본은 질문이 이미 다 만들어져 있어 대상이 없었다. backend 테스트로는 확인했다), 면접 방(마이크 · 받아 적기 · 꼬리 질문)과 면접 뒤의 리포트, 실제 엑셀 파일을 화면에서 올리는 것. **사내 PC 에서 2장의 "처음부터 끝까지"를 할 때 이것들을 본다.**

### 개발용 기본 키 (사내에서는 환경변수로 바꾼다)

| 값 | 어디 |
| --- | --- |
| 방 입장권 비밀키(`dev-room-ticket-secret-change-me-…`) | backend `application.yml`, agent `.env.example` · `app/settings/sections.py` |
| 내부 호출 키(`dev-internal-key`) | backend `application.yml`, agent `.env.example` · `app/settings/sections.py` |
| JWT 비밀키(`dev-jwt-secret-change-me-…`) | backend `application-local.yml`(local 에서만) |

backend 는 dev · prod 에서 환경변수만 받고 개발용 기본 키를 거부한다. agent 에는 그 검사가 없다([09-backlog.md](09-backlog.md)).

### 내부망에서 막혀 있을 수 있는 주소 (빌드 · 설치 때)

- backend `gradle/wrapper/gradle-wrapper.properties` 의 `services.gradle.org`(Gradle 7.5.1 배포본), `build.gradle` 의 `mavenCentral()`(`-PmavenRepoUrl` 로 사내 미러를 준다).
- frontend `package-lock.json` 의 `registry.npmjs.org`(사내 npm 미러로 바꿔 받는다).
- 실행 중에 부르는 외부 주소는 없다.

### 라이선스에서 눈여겨볼 것

- backend: LGPL(`hibernate-core`, `hibernate-commons-annotations`), EPL 또는 LGPL(`logback`), EPL-2.0(`aspectjweaver`, 테스트의 JUnit 5), MPL 또는 EPL(`h2`. local 과 테스트에서 쓴다), Oracle 무료 사용 조건(`ojdbc8`. 오픈소스가 아니다). AGPL · 단독 GPL 은 없다.
- agent: MPL-2.0(`certifi`, `orjson`). GPL 계열은 없다.
- frontend: 카피레프트 없음. 글꼴 Pretendard 는 OFL-1.1.
- 패키지가 스스로 적은 값(lockfile, POM, METADATA)을 옮긴 것이다. 라이선스 본문은 확인하지 않았다.

### 들여가기 전에 정할 것: 회사를 알 수 있는 자료

네 레포는 GitHub 에 공개되어 있다. 아래는 지어낸 견본이 아니라 실제 회사 · 실제 회의에서 온 것이다. 공개 레포에 둘지, 들여갈 때만 넣을지는 사람이 정한다(2026-11-29 점검에서 찾았고, 지우지 않았다).

- `confluence/DSInterview-architecture-v2.pptx`: 받은 PPT 를 틀로 써서 회사 로고 그림이 들어 있다.
- 현업 회의록과 인계 내용: `minutes/01-minutes-2026-11-11.md`, `minutes/02-minutes-2026-11-18.md`, `minutes/03-minutes-2026-11-25.md`, `minutes/04-notes-2026-11-26.md`. `05-open-questions.md`, `10-roadmap.md`, `12-feasibility.md` 에도 현업 질의와 일정이 있다.
- 회사를 특정하는 이름: 견본 데이터의 실제 회사 이름(frontend `src/mocks/newgrad.js`, `src/mocks/server.js`), 사내 모델 · 사내 서비스 · 사내 메신저의 이름(세 레포의 코드와 문서 곳곳).
- git 의 지난 커밋에는 지금 지워도 남는다.

## 2026-11-30 추가 확인 기록

11/29에 보지 못한 두 가지를 이 PC 에서 세 서비스(backend + agent 가짜 모델 + frontend)를 함께 띄워 봤다.

| 본 것 | 결과 |
| --- | --- |
| "모두 다시 만들기"가 차례로 도는가 | 된다. 지어낸 지원자 4명(면접 종류 둘씩 8건)을 올리고 눌렀다. 동시에 도는 것은 늘 1건이었고, 면접일이 가까운 지원자부터 5초쯤 간격으로 접수됐다(12/3 → 12/4 → 12/5 → 12/6). 다 접수하자 예약이 스스로 지워졌다 |
| 면접 방 | 된다. 방 열기 → 시작 → 입장권 → 받아 적기 8건(면접위원 · 지원자 구분) → 꼬리 질문 추천 4번 → 화면에서 꼬리 질문 채택, 내 메모 저장, 대화 펼치기 → 면접 종료 → 다시 받아 적은 내용으로 만든 AI 리포트 → 면접 후 화면. 메일은 꺼져 있어 "보내지 않음"으로 나온다 |

이렇게 봤다는 것을 알고 읽는다.

- **소리는 마이크가 아니라 Agent 의 합성 음성으로 넣었다**(agent `scripts/ws_demo_client.py`). 화면은 "듣기 전용"으로 붙어 받아 적은 말과 꼬리 질문이 뜨는 것을 봤다. 브라우저의 마이크로 말하는 것, 화면의 "면접 시작" 단추로 방을 시작하는 것, 질문 창은 보지 못했다. 사내 PC 에서 본다.
- 저녁 자동 생성이 밤에 스스로 도는 것은 보지 못했다(낮에 했다). 같은 차례 규칙을 쓰는 "모두 다시 만들기"로 봤다.
- 지어낸 지원자는 이름과 직군만 넣어서 질문이 5개 가운데 3개만 나왔고 화면에 "확인 필요"로 남았다(서로 거의 같은 질문이 겹침 검사에서 빠졌다). **같은 날 고쳤다**: 모자라면 Agent 가 모자란 만큼 한 번 더 만들고(우선순위가 높은 질문 유형부터), 그래도 모자라면 질문 유형에 적어 둔 대체 질문과 질문 예시를 우선순위 순으로 넣는다. 고친 뒤 같은 조건으로 5개가 나오는 것을 봤다. 사내 모델에서 실제로 채워지는지는 사내에서 본다.
- 지어낸 지원자 4명은 확인 뒤에 지웠다(이 PC 의 DB 를 올리기 전으로 되돌렸다). 면접 방을 돌린 경력 면접 한 건은 끝난 상태로 이 PC 의 DB 에 남아 있다.

**이번에 찾아 고친 것**: local 의 견본 날짜 옮기기(`seed/LocalSeedRunner`)가 신입 파일 · 경력 가져오기로 만든 면접의 날짜까지 옮겨, 서버를 다른 날 다시 띄우면 화면에는 "오늘 면접"인데 방을 시작하면 409(면접일이 아니다)가 났다. 이제 견본 면접만 옮긴다. local 프로파일에만 있는 코드라 사내 서버(dev · prod)와는 상관없다. 이미 어긋난 local DB 는 `data/` 폴더를 지우고 다시 띄우면 맞는다.

**이번에 찾아 고친 것 2**: 면접 후 화면과 메일의 AI 리포트에서 항목 제목이 `JOB_KNOWLEDGE` 같은 코드로 나왔다. Agent 가 리포트의 항목을 AI 평가의 항목에서 고르는데 그때 받는 것이 코드뿐이기 때문이다(사내 모델도 같은 것을 받는다). backend 가 화면과 메일에 내보낼 때 평가 항목의 한글 이름으로 바꾼다(`evaluation/CriterionNames`). 코드가 아닌 이름은 그대로 둔다.

**이번에 찾아 막아 둔 것**: 면접위원이 자기 면접의 날짜를 바꾸면(`PATCH /interviews/{id}`) 경력 · 신입 화면의 날짜는 그대로였다. 화면은 날짜를 올린 줄에서 읽기 때문이다. 현업의 답([05-open-questions.md](05-open-questions.md) 62번)을 받기 전까지, 파일 · 가져오기로 만든 면접의 날짜는 바꾸지 못하게 막았다(409 `INTERVIEW_SCHEDULE_FROM_FILE`). "바꿔도 된다"는 답이 오면 backend 설정 `app.interview.reschedule-from-file` 로 다시 열고, 62번에 적힌 곳을 같이 고친다. (2026-12-18: 이 설정과 `PATCH /interviews/{id}` 는 지금 코드에 없다. 옛 면접 API 를 2026-12-06 에 없애면서 함께 없어졌다.)

## 1. 반입 전 (외부에서)

### 코드와 문서

- [ ] 세 레포 각각 확인 명령 통과: frontend `npm run check`, backend `./gradlew build`, agent `pytest`
- [ ] fake AI로 처음부터 끝까지 한 번. 경력 채용의 시드 면접: 사전 리포트 → 면접 방(전사·꼬리질문) → 종료 → 리포트(핵심 검증사항 확인 결과 포함) → 대화 기록. 신입 채용: 시즌 만들기 → 지원자 파일 8종 · 일정 파일 2종 올리기 → 다시 만들기 → 조 면접 화면(신입은 방이 없어 전사와 리포트가 없다). Agent는 `BACKEND_MODE=http`로 띄운다
- [ ] 세 레포의 `docs/contract/api-contract.md`가 서로 같고 이 폴더의 `03-api-contract.md`와 같다
- [ ] 이 `docs/` 폴더(별도 git 레포)를 함께 넣는다. 사내 레포를 3개로 유지해야 하면 backend 레포의 `docs/project/`로 옮기거나 사내 위키에 올린다
- [ ] 레포에 실제 개인정보, 외부 서비스 키, 외부 주소가 없다(시드·모의 데이터는 모두 가상의 인물)
- [ ] 외부 전용 코드가 없다(외부 LLM 서비스용 provider 등). agent의 provider 목록 확인

### 의존성 (사내는 내부망이라 외부 접속에 제한이 있다)

인터넷이 아예 없는 것은 아니다(2026-11-30 사용자 확인). 패키지는 사내 미러를 거쳐 받는 것으로 알고 있지만 확실하지 않다(같은 날 사용자). 사내에서 가장 먼저 확인한다: 미러의 주소, 외부 저장소(npm · Maven · pip)에 바로 닿는지. 아래는 사내 미러에서 받는 것을 기준으로 적었다.

**미러와 견줄 목록**: [15-packages-2026-11-30.csv](15-packages-2026-11-30.csv). 세 레포가 받는 패키지와 버전 434건이다(frontend npm 230, backend Maven 141 + Gradle 플러그인 2 + Gradle 배포본 1, agent pip 60). "구분"이 실행인 것은 배포하는 것에 들어가고, 개발인 것은 빌드 · 테스트 때만 쓴다. 맨 오른쪽 칸에 미러에 있는지를 적으며 대조한다. 엑셀에서 바로 열린다. 패키지를 더하거나 버전을 바꾸면 이 파일도 다시 뽑는다(frontend `package-lock.json`, backend `./gradlew dependencies`, agent `requirements.lock.txt` 에서 뽑았다).

- [ ] **frontend**: `package-lock.json` 포함. 사내 npm 미러에 모든 패키지·버전이 있는지 목록으로 확인(`npm ls --all`). 글꼴(Pretendard)은 npm 패키지로 번들돼 있어 CDN이 필요 없다
- [ ] **backend**: Gradle wrapper(`gradlew`, `gradle/wrapper/`) 포함. 사내에서 Gradle 7.5.1 배포본을 받을 주소로 `gradle-wrapper.properties`의 `distributionUrl`을 바꿔야 할 수 있다. 의존성 목록(`./gradlew dependencies`)을 사내 Maven 미러와 대조
- [ ] **agent**: `requirements.txt`(고정 버전) 포함. 사내 pip 미러와는 간접 의존성까지 든 `requirements.lock.txt`로 대조한다(agent `docs/setup.md`). 무거운 패키지(torch 등)는 쓰지 않는다
- [ ] 사내 미러에 없는 것이 있으면 반입 전에 대체하거나 반입 신청 목록에 넣는다

### 반입 신청에 필요한 정보

- [ ] 세 레포의 오픈소스 라이선스 목록(패키지 관리 도구로 추출)
- [ ] 서버 자원 요청 근거: [02-architecture.md](02-architecture.md) 4장, agent `docs/concurrency.md`

## 2. 반입 직후 (사내, 아직 사내 자원에 붙이기 전)

- [ ] 세 레포를 사내 Git에 올린다. 반입한 코드가 `main`의 시작점이다. 작업 브랜치는 `main`에서 따고 PR로 `main`에 합친다([06-collaboration.md](06-collaboration.md) 2장)
- [ ] 세 `main`에 같은 시작 태그를 붙인다(예: `import-2026-11`). 나중에 "반입 때 상태"와 비교할 기준이 된다
- [ ] `main`에 직접 푸시하지 않기로 세 명이 확인한다. 사내 Git에 브랜치 보호 기능이 있으면 `main`에 걸고, 없으면 약속으로 지킨다(올리는 사람은 병합 담당 한 명)
- [ ] 각 레포 루트에서 OpenCode를 열어 `AGENTS.md`와 skill이 읽히는지 확인("이 레포의 skill 목록을 알려 줘")
- [ ] 사내 미러로 의존성 설치: `npm ci` / `./gradlew build` / `pip install -r requirements.txt`
- [ ] 경력 이력서(첨부파일) 처리는 사내에서 먼저 만든 것을 기반으로 한다. v2 의 가짜 추출기를 새로 채우지 않는다. 사내 것을 어디에 어떻게 옮길지는 사내 작업을 보고 정한다(옛 인수인계 문서 19번 6장. 2026-12-15 에 지웠고 git 기록에 있다)
- [ ] 경력 지원자를 처음 받기 전에 **최근 1년 안의 지원자 수**를 뷰에서 센다. 처음 받기는 그 전원의 첨부파일 · 사전 리포트 · 질문을 만든다. 많으면 `app.experienced.initial-window-days`(기본 365)를 줄인다. 한 번 성공하면 다음부터는 저절로 7일 범위다(설정을 바꾸거나 다시 띄울 필요가 없다).
- [ ] 경력 뷰와 우리 칸의 크기를 맞춘다. 받은 값이 우리 칸보다 길면 자르지 않고 그 받기 전체가 실패한다(`EXP_VALUE_TOO_LONG`. 실패 까닭에 지원자 · 칸 · 길이가 나온다).
- [ ] 경력 뷰에서 볼 것: 면접위원 뷰가 면접 키 하나로 빨리 찾아지는가(면접 일정마다 한 번씩 부른다), 지원동기 문항의 순서를 정하는 칸이 있는가(없으면 바뀐 것이 없어도 수정으로 볼 수 있다. 방향 미정). [05-open-questions.md](05-open-questions.md) 85번.
- [ ] 뷰 연결은 사내에 붙이기 전에 로컬에서 눌러 볼 수 있다: `./gradlew makeLocalRecruitDb` 로 두 번째 DB 를 만들고 `EXPERIENCED_SOURCE=view` 로 띄운다(backend `docs/experienced-view.md` 7장. H2 라 실제 Oracle 뷰의 이름 · 형 · 권한은 따로 본다).
- [ ] fake 설정 그대로 세 서비스를 띄워 1장의 "처음부터 끝까지"를 사내 PC에서 다시 확인

## 3. 사내 자원에 붙이기 (권장 순서)

한 번에 하나씩 바꾸고, 바꿀 때마다 처음부터 끝까지 돌려 본다. 표의 순서는 권장이고, 언제 하는지는 [10-roadmap.md](10-roadmap.md) 3장이 정한다(3~4주 차 DB·LLM, 5주 차 Whisper와 받은 데이터, 6~7주 차 AD SSO, 8주 차 KMS). 순서는 "위험이 작고 다른 것의 전제가 되는 것부터".

| 순서 | 붙일 것 | 레포 | 문서 | 확인할 것 |
| --- | --- | --- | --- | --- |
| 1 | Oracle | backend | `docs/database.md` | 스키마 생성(`db/oracle/reset-app-tables.sql` → `schema.sql` → `design-constraints.sql` 순서. 통째로 다시 만든다), 한글·CLOB 저장, 시퀀스 권한. 2026-12-17 부터 표 · 칸 이름이 명명 규칙(`ITV_…`. backend `docs/db-naming-rule.md`)이라 **처음 돌릴 때 볼 것**: ① 개발 DB(`DEV_` 접두사)에서 제약 · 인덱스 이름 16개가 31 ~ 34자다(Oracle 12.2 이상이어야 한다), ② 기본값을 거는 `ALTER TABLE … MODIFY (칸 DEFAULT 값)` 82개와 정규식 CHECK 가 실제 Oracle 에서 도는지, ③ 유니크가 없으므로 빈 DB 에는 서버 한 대만 먼저 띄운다(backend `docs/setup.md` 5장) |
| 2 | Redis(Sentinel) | backend, agent | 각 `docs/` | 토큰 저장, 방 이벤트가 agent 두 대 사이에 중계되는지, agent 두 대가 LLM 을 서로 기다려 하나씩 부르는지(`LLM_SERIAL=redis`) |
| 3 | 사내 LLM | agent | `docs/providers.md` | 주소·인증 헤더·모델 이름, 한국어 출력, JSON 형식 출력이 되는지, 응답 시간, 동시 호출 한도. 동시에 부르면 10분쯤 잠긴다(2026-12-24): `LLM_SERIAL` 을 켜고 잠기지 않는지, 잠김이 키 단위인지. 429 가 나면 `LLM_MIN_INTERVAL_S` 를 늘려 본다(2026-12-28) |
| 4 | 사내 Whisper large-v3 | agent | `docs/providers.md`, `docs/audio-pipeline.md` | 요청 형식(파일 형식, 필드 이름), 응답에 구간 시각·화자 정보가 있는지, 30초 음성의 처리 시간, 동시 호출 한도 |
| 5 | AD SSO (6~7주 차, [10-roadmap.md](10-roadmap.md)) | backend, frontend | 각 `docs/auth.md` | 사내에 일부 구현된 AD SSO 연동 코드를 참고한다. 로그인 흐름, 녹스아이디·이름·부서 매핑(사람은 녹스아이디로 찾고 이름 · 부서는 사내 `USERS` 에서 읽는다. SSO 가 넘기는 계정이 `USERS.KNOX_ID` 와 같은 값인지 확인한다), 관리자 권한을 주는 방법. 붙기 전까지는 임시 로그인 |
| 6 | 실제 엑셀(마스킹 샘플) | backend | `src/main/resources/newgrad-columns.yml` 머리말 | 컬럼 이름을 `newgrad-columns.yml`에 맞추기, 블라인드 컬럼 표시, DRM 해제본으로 올리기 |
| 7 | 블라인드·금지 질문 기준(현업 제공) | backend, agent | agent `docs/blind-rules.md` | 기준을 YAML에 반영, 검수 스크립트 |
| 8 | 배포(PaaS, 서비스별 config 레포를 거친 자동 배포) | 세 레포 + 각 config 레포 | 각 레포 `docs/setup.md` | config 레포에 넣을 빌드·실행 명령과 환경변수, HTTPS(마이크는 HTTPS에서만), WebSocket 프록시. 세 레포에는 CI/CD 파일이 없다 |
| 9 | 질문 유형 · 유형별 질문 · 우선순위(사내에 정리된 것이 있다. 2026-11-29 사용자 확인) | backend, agent, frontend | backend `docs/contract/api-contract.md`의 에이전트 관리 장 | 사내 정리본을 에이전트 관리의 질문 유형으로 옮긴다(유형, 질문 예시, 우선순위, 금지 질문). 목업의 견본(frontend `src/mocks/question-types.js`)은 화면을 보여 주려고 지어낸 것이라 쓰지 않는다. 에이전트 10개(신입 세 유형 · 경력 두 묶음에 면접 종류 둘씩. 2026-12-29 전에는 14개)는 서버가 처음 뜰 때 넣고 질문 유형은 빈 채로 시작하므로 화면에서 넣는다. 질문 유형 · 금지 질문은 요청에 싣지 않는다. Agent 가 만들 때 백엔드 조회(`GET /internal/v1/question-type-rules` · `/generation-settings`. API 명세 18.3)로 읽어 간다(2026-12-24) |

### 2026-11-29에 더한 것: 사내에서 값을 넣거나 정해야 하는 설정

코드는 들어 있고, 사내에서 값만 넣으면 되는 것들이다. 넣지 않으면 "넣지 않았을 때"처럼 돈다.

| 무엇 | 레포 | 넣는 곳 | 넣지 않았을 때 | 문서 |
| --- | --- | --- | --- | --- |
| LLM 키를 하나로 돌릴지 둘로 돌릴지 | agent | 환경변수(`.env` 만으로는 읽지 않는다. `uvicorn … --env-file .env` 로 띄우면 된다) `PROVIDERS__LLM__<역할>__OPTIONS__API_KEY_ENVS=LLM_API_KEY,LLM_API_KEY_2` 와 그 키 값 | 키 하나(`LLM_API_KEY`)로 돈다 | agent `docs/providers.md` "키 여러 개로 나눠 부르기" |
| 키마다 동시에 부르는 수 | agent | 환경변수(`.env` 만으로는 읽지 않는다. `uvicorn … --env-file .env` 로 띄우면 된다) `PROVIDERS__LLM__FAST__MAX_CONCURRENCY`, `PROVIDERS__LLM__QUALITY__MAX_CONCURRENCY` | 16, 4 로 돈다. 사내 호출 제한보다 크면 실패가 난다(키마다 1개씩이면 1). 아래 `LLM_SERIAL` 을 켰으면 1 로 줄이지 않는다(agent `docs/concurrency.md` 2장) | agent `docs/providers.md` |
| 새 Agent(사전 리포트 · 질문. 2026-12-24)가 백엔드에서 자료를 읽게 하기 | agent, backend | Agent 를 `BACKEND_MODE=http` · `BACKEND_BASE_URL` 로 띄우고 백엔드와 같은 키(`INTERNAL_API_KEY`)를 준다. 레포 맨 위 `prompts/` 폴더를 함께 배포한다 | 가짜 백엔드로 떠서 견본 지원자(`A-NEW-001` · `A-EXP-001`)만 되고 실제 지원자는 404 `NOT_FOUND` 로 실패한다 | agent `app/dsagent/README.md`, API 명세 18장 |
| LLM 을 한 번에 하나만 부르기(사내 LLM 은 동시에 부르면 잠긴다) | agent | `.env` 의 `LLM_SERIAL=redis`(서버가 하나뿐이면 `process`)와 Redis 주소 `STATE_REDIS_*`. 호출 간 최소 간격 `LLM_MIN_INTERVAL_S=1`(하나씩 불러도 잦으면 429 가 난다. 1초는 2026-12-28 사내 시험으로 정한 값이고, 429 가 잦으면 2 로 늘린다). 잠김이 키 단위로 확인되면 `LLM_SERIAL_PER=key` | 지금까지처럼 동시에 부른다(사전 리포트 4건, 스타일 5건) | agent `docs/concurrency.md` 2장, `docs/setup.md` 4장 |
| backend 가 agent 를 기다리는 시간(backend 는 서버마다 한 번에 하나씩 보내지만, 서버가 여러 대이거나 면접 방과 겹치면 줄을 선다) | backend | `app.agent.new-grad.briefing-seconds`, `app.agent.experienced.briefing-seconds`. 600 을 권한다 | 둘 다 300초. 모자라면 시간 초과로 실패하고 다시 시도해 줄이 더 길어진다 | agent `docs/concurrency.md` 2장, backend `docs/setup.md` 7장 |
| 대신 쓸 모델(주 모델이 실패하거나 느릴 때) | agent | 환경변수(`.env` 만으로는 읽지 않는다. `uvicorn … --env-file .env` 로 띄우면 된다) `PROVIDERS__LLM__<역할>__FALLBACK__*` 와 그 키. 면접 중에 넘어가게 하려면 `FAST` 역할에 적는다 | 넘어가지 않는다(실패하면 실패) | agent `docs/providers.md` "대신 쓸 모델" |
| 느림 기준(몇 초부터 느리다고 볼지) | agent | 환경변수(`.env` 만으로는 읽지 않는다. `uvicorn … --env-file .env` 로 띄우면 된다) `PROVIDERS__LLM__FAST__FAILOVER__SLOW_RATIO` 등. `LIVE_FOLLOWUP_TIMEOUT_S` 는 `.env` 에 적기만 해도 읽는다 | 꼬리 질문 6초 · 다듬기 2초 · 화자 판정 2초(임시 값) | agent `docs/providers.md` |
| 저녁 자동 생성의 시간과 동시 수 | backend | `application.yml` 의 `app.briefing.night.start` · `end` · `parallel`(키가 둘이면 2) | 21:00 ~ 06:00, 동시에 1개 | backend `docs/architecture.md` 5장 |
| 표 접두사(개발과 운영이 같은 DB 계정을 쓴다) | backend | dev · local 은 `DEV_` 가 기본(`DB_TABLE_PREFIX`). prod 는 넣지 않는다 | dev 인데 비우면 서버가 뜨지 않는다 | backend `docs/database.md` 3장. 개발 DB 의 스크립트는 `./gradlew generatePrefixedSchema` |
| 처음 관리자 | backend | 환경변수 `INITIAL_ADMINS`(Knox ID. 쉼표로 여럿). 사내 `USERS`(재직 · 휴직)에서 찾은 값으로 넣는다. 못 찾은 ID 는 넣지 않고 서버 로그에 경고를 남긴다(2026-12-19) | 개인 관리자 줄을 넣지 않는다 | backend `application.yml` 의 `app.permission`, `docs/inhouse-hr-tables.md` |
| 사내 사람 정보 읽기 | backend | 구현은 들어 있다(기본 `app.hr.mode=db`. 2026-12-18). 우리 표와 **같은 DB 계정**의 `USERS` · `DEPARTMENT` 를 읽기만 한다(우리 스크립트는 이 두 표를 만들거나 지우지 않는다). 운영은 이미 있는 표를 그대로 읽고, 개발 DB 는 `DEV_USERS` · `DEV_DEPARTMENT` 를 만들어(`./gradlew generatePrefixedSchema` 가 만든 `inhouse` 폴더) 데이터를 넣는다. 사람은 녹스아이디(`KNOX_ID`)로 찾고 재직(`STATUS` `0`) · 휴직(`3`)만 사람으로 본다. **먼저 확인할 것**: 같은 `KNOX_ID` 가 둘인 사람, `KNOX_ID` 가 빈 사람, 휴직 상태 값이 `3` 하나인지, `UPPER(KNOX_ID)` 조회 속도, 부서 권한이 하위 부서까지 가야 하는지(지금은 부서 코드가 정확히 같은 사람만), `KNOX_ID` 에 인덱스가 있는지, 녹스아이디가 다른 사람에게 다시 쓰이는지, 부서 코드에 `%` · `;` · `/` 가 든 것이 있는지, 채용 시스템의 채용담당자 · 면접위원에 퇴직자가 있는지(있으면 경력 받기가 멈춘다), 견본 경력 데이터를 쓸 때 견본 사람이 `DEV_USERS` 에 있는지 | 표가 없거나 칸이 다르면 dev · prod 서버가 뜨지 않는다. `app.hr.mode=fake`(견본)이면 prod 는 뜨지 않는다 | backend `docs/inhouse-hr-tables.md`(5 · 6장), `application.yml` 의 `app.hr` |
| 주기 작업의 잠금 표(2026-12-22) | backend | 구현은 들어 있다(ShedLock 4.48.0. 사내 기본 레포가 쓰는 `@SchedulerLock` 방식). 우리 표와 같은 DB 계정의 `SHEDLOCK` 을 쓴다(우리 스크립트는 이 표를 만들거나 지우지 않는다). 운영은 이미 있는 표를 쓰고, 개발 DB 는 `DEV_SHEDLOCK` 을 만든다(`./gradlew generatePrefixedSchema` 가 만든 `inhouse/shedlock.sql`. 개발과 운영이 표를 같이 쓰면 서로의 작업을 건너뛴다). 사내에서 볼 것: 기본 레포의 ShedLock 버전, 기본 레포에 이미 있는 잠금 설정(`@EnableSchedulerLock` · `LockProvider`)과 그 표 이름(한쪽만 남긴다), 표의 실제 칸 이름 · 종류 | 표가 없거나 칸이 다르면 dev · prod 서버가 뜨지 않는다 | backend `docs/database.md` 1장 "주기 작업의 잠금 표" |
| 백엔드 폴더 구조(2026-12-23) | backend | 업무 → 계층(`controller` · `service` · `repository` · `mapper` · `entity` · `dto`)으로 나눴다. 사내에서 볼 것: 기본 레포의 폴더 이름(`entity` · `mapper` · `repository` 를 무엇이라 부르는지, `vo` 를 따로 두는지. 우리는 `vo` 를 `dto` 에 합쳤다). 옮긴 파일이 많아 예전 구조 위에 덮어쓰면 옛 자리의 파일이 남으므로, 지난 `src/` 를 비우고 통째로 넣는다. **비우기 전에 사내에서 고치거나 더한 파일(설정 값, 채용 시스템 뷰의 조회 XML, 메일 · 글자 추출 구현 등)을 따로 두었다가** 새 자리에 다시 넣는다 | 옛 파일이 남으면 같은 클래스가 두 곳에 있어 서버가 뜨지 않거나 `PackageStructureTest` 가 실패한다. 폴더 이름을 바꾸면 이 테스트의 `LAYERS` 와 `AGENTS.md` 3장을 함께 고친다 | backend `AGENTS.md` 3장 |
| 경력 JD 넣기(2026-12-18) | backend | 표 `ITV_EXP_JD_MST` 에 JD(JD 고유코드, 사업부 · 대 · 중 · 소직무 코드와 이름, 담당업무 · 필요역량 · 우대역량)를 넣는다. 넣는 화면 · 연동이 없어 SQL 로 넣는다. 지원자의 코드 넷이 모두 같은 JD 만 맞는다 | 맞는 JD 가 없는 지원자는 지원부서 이름만으로 기술면접의 사전 리포트 · 질문을 만든다(JD 는 기술면접에만 쓴다) | backend `docs/database.md` 의 `ITV_EXP_JD_MST`, [05-open-questions.md](05-open-questions.md) 35 · 77번 |
| 신입 JD 넣기(2026-12-23) | backend | 표 `ITV_NEW_JD_MST` 에 공채 JD(지원부문 = 사업부, 지원직군 = 직무, 직무 소개 · 담당업무 · 추천 과목 · 필요역량 · 우대역량)를 넣는다. '26 하반기 자료 11건의 INSERT 문이 backend `db/newgrad-jd/newgrad-jd.sql` 에 있다(개발 DB 는 `python db/newgrad-jd/make_sql.py DEV_` 로 만든 판). 표의 줄을 모두 지우고 새로 넣으므로 최신 것만 남는다. DB 를 다시 만들 때마다 다시 넣는다. **먼저 확인할 것**: 기본사항 파일의 지원부문 · 지원직군에 실제로 오는 글자가 자료 표기(예 `메모리사업부` · `CTO_반도체연구소`)와 같은지. 다르면 md 의 제목을 고치고 다시 만든다. `TO_CLOB` · `SET DEFINE OFF` 는 실제 Oracle 에서 아직 돌려 보지 않았다 | 표가 비어 있으면 신입 기술면접(`JOB`)의 사전 리포트 · 질문이 JD 없이(지원직군 이름만으로) 만들어진다(2026-12-24 부터 Agent 가 JD 를 읽어 간다). 임원면접에는 JD 를 쓰지 않는다 | backend `db/newgrad-jd/README.md`, `docs/database.md` 의 `ITV_NEW_JD_MST`, [05-open-questions.md](05-open-questions.md) 90번 |
| 프롬프트 표(2026-12-23) | backend | 표 `ITV_PROMPT_MST`(AI 작업마다의 시스템 · 사용자 프롬프트)는 스키마를 만들 때 함께 생긴다. 새 Agent 의 기본 프롬프트 16건과 우리가 쓴 3건(면접 뒤 리포트의 총평 2026-12-25, 학력 · 경력 요약 2026-12-27, 신입 질문 2026-12-28)을 넣는다(2026-12-24): 개발 DB 는 `python db/prompt/make_sql.py DEV_` 로 만든 `prompt-DEV_.sql`, 운영은 `db/prompt/prompt.sql`. 표의 줄을 모두 지우고 새로 넣으므로 화면에서 프롬프트를 고치기 시작한 뒤에는 돌리지 않는다. Agent 는 이 표를 먼저 읽고 맞는 줄이 없으면 파일을 쓴다(2026-12-24. API 명세 18.3). 19건은 파일과 같은 글이라 **넣어도 결과는 같다**. 표의 글을 고치면 길어야 60초 뒤부터 고친 글이 쓰인다. 파일만 쓰게 하려면 Agent 에 `BACKEND_PROMPT_SOURCE=file` | Agent 에 든 파일의 프롬프트로 돈다(글이 같아 결과도 같다). 넣은 뒤에는 19건이 들어갔는지, Agent 로그에 프롬프트 조회 실패가 없는지 본다 | backend `db/prompt/README.md`, `docs/database.md` 의 `ITV_PROMPT_MST`, [05-open-questions.md](05-open-questions.md) 91번 |
| 경력 지원자 가져오기(채용 시스템의 뷰) | backend | 환경변수 `EXPERIENCED_SOURCE=view`, 접속 정보 `EXP_VIEW_DB_URL` · `EXP_VIEW_DB_USERNAME` · `EXP_VIEW_DB_PASSWORD`, 뷰 이름 `app.experienced.view.names.*`, 칸 이름은 `src/main/resources/recruit-view/ExperiencedViewQueryMapper.xml`, 첨부 원본은 `EXP_FILE_API_URL` · `EXP_FILE_API_KEY` | 견본으로 돈다. prod 는 뜨지 않는다. `view` 인데 값이 비면 서버가 뜨지 않고 무엇이 비었는지 알려 준다 | backend `docs/experienced-view.md` |
| 경력 첨부 글자 추출 | backend | 구현을 붙이고 `app.experienced.extractor` 를 그 값으로 | 견본으로 돈다. prod 는 뜨지 않는다 | backend `application.yml` 의 `app.experienced` |
| 글로벌인재채용에 알려 줄 바로가기 주소 규칙(2026-12-18) | frontend · backend | 면접위원: 면접 전 `/interviews/exp/{면접 종류 코드}/{지원자 번호}`, 면접 방은 끝에 `/room`, 면접 후는 끝에 `/review`. 관리자: `/experienced?applicant={지원자 번호}`(탭까지 고르려면 `&kind={면접 종류 코드}`). 앞에 사내 서비스 주소를 붙인다. **먼저 확인할 것**: 주소에 넣는 면접 종류 코드는 채용 시스템 뷰가 주는 코드 그대로다(기술면접 `TECH` · HR면접 `HR`. 2026-12-24 확정). 실제 뷰의 코드 값과 글로벌인재채용이 쓰는 값이 같은지 본다. 지원자 번호에 `/` · `?` · `#` 같은 글자가 있으면 주소에 넣을 때 인코딩해야 한다 | 주소를 열면 로그인(SSO) 뒤 그 화면이 뜬다. 아직 가져오지 않은 면접은 "아직 준비되지 않은 면접입니다" 안내가 뜬다 | [05-open-questions.md](05-open-questions.md) 78번, API 명세 12.2 |
| 글로벌인재포털 주소(경력 면접 후 화면의 바로가기) | frontend | `src/lib/links.js` 의 `GLOBAL_TALENT_PORTAL_URL`. 사내 주소라 사내 레포에서만 채운다 | 단추를 누르면 빈 창이 열린다 | frontend `docs/architecture.md`, [05-open-questions.md](05-open-questions.md) 73번 |
| 메일 보내기 | backend | 환경변수 `MAIL_MODE`(off · log · knox) | 보내지 않는다 | backend `docs/mail.md` |

사내 모델을 붙인 뒤 확인할 것(이 PC 에서는 가짜 모델과 외부의 실제 모델로 확인했다. 사내 모델로는 아니다):

- 질문 유형(에이전트 관리에서 정한 것)이 질문에 반영되는지, 질문마다 질문 유형 ID(`question_type_code`)가 설정한 질문 유형과 맞는지.
- 질문 전체를 만들 때 모델 호출이 신입 1 + 질문 스타일 수, 경력 2 + 질문 스타일 수인지(사전 리포트는 따로 부른다: 신입 4번, 경력 면접 종류마다 2번. 학력 · 경력 요약은 지원자마다 1번).
- 주 모델을 일부러 막았을 때 대신 쓸 모델로 넘어가고, 풀면 돌아오는지. 대신 쓸 모델이 같은 프롬프트로 형식에 맞는 답을 내는지.
- 저녁 자동 생성이 정한 시간에만, 정한 동시 수로 도는지(시스템 관리 > 시스템 상태의 "저녁 자동 생성").
- 신입의 "질문 n명 다시 만들기"가 한꺼번에 나가지 않고 차례로 도는지.
- 배정되지 않은 면접위원이 남의 면접 주소를 넣으면 403 인지.

Hub 담당과 현업에 물을 것은 [05-open-questions.md](05-open-questions.md) 62 ~ 65번이다.

### 3·4번(모델)을 붙인 뒤 꼭 재야 하는 것

fake로는 알 수 없는 값들이다. 결과에 따라 설정값과 서버 수가 정해진다.

- [ ] 말이 끝난 뒤 확정 전사가 화면에 뜨기까지의 시간(목표: 수 초 이내)
- [ ] 답변이 끝난 뒤 꼬리질문이 뜨기까지의 시간
- [ ] 방 20개를 동시에 돌렸을 때 위 두 값과 큐 깊이(agent `scripts/load_test.py`를 실제 provider로)
- [ ] 신입 보고서(`BRIEF`)가 1~2분 안에 나오는지(신입 실시간 기능을 열었을 때만 해당한다)
- [ ] 화자 판정 정확도: 실제(동의받은) 면접 녹음 몇 건으로 agent `scripts/eval_speaker.py` 방식의 측정
- [ ] 질문 자동 매칭의 정확도와 임계값

### 운영 전 보안 점검

- [ ] 모든 비밀값을 환경변수로 교체(JWT 키, `INTERNAL_API_KEY`, `ROOM_TICKET_SECRET`, DB·Redis 비밀번호, 모델 API 키, 채용 시스템 뷰의 `EXP_VIEW_DB_PASSWORD` 와 파일 API 의 `EXP_FILE_API_KEY`). 레포의 개발용 기본값이 운영에 남아 있지 않은지
- [ ] backend의 개발용 로그인(`/auth/dev-login`)이 운영 프로파일에서 닫혀 있는지
- [ ] agent의 내부 API(`/internal/v1`, `/new_grad/…`, `/experienced/…`)가 사내망 안에서 backend만 부를 수 있는지
- [ ] 개인정보 암호화(KMS) 적용. `_ENC` · `_HASH` 칸은 있고 비어 있다. 채우는 순서와 고칠 곳은 backend `docs/database.md` "개인정보 암호화를 붙일 때". 8주 차에 붙인다([10-roadmap.md](10-roadmap.md) 3장). 붙이기 전에 넣은 데이터는 지우고 다시 넣는다
- [ ] 사전 리포트 · 질문을 처음 실제 자료로 돌릴 때, 만든 질문을 금지 항목 검사(`/internal/v1/blind/check`)에 넣어 걸리는 것이 있는지 센다(들어오는 자료의 금지 항목은 Agent 가 가리고, 결과는 검사하지 않는다). 지원자 번호는 조회 키로 AI 지시문에 들어가며 그대로 두기로 했다(2026-12-29 사용자 결정). 사내 보안 기준에 걸리면 알린다([05-open-questions.md](05-open-questions.md) 92번)
- [ ] 사후 STT 실패 시 음성을 메모리에 30분 들고 있는 것이 괜찮은지 확인([05-open-questions.md](05-open-questions.md) 12번)
- [ ] 녹음 보관 정책 확정(기본: 보관 안 함)과 지원자 동의 문구

## 4. 현업에 받아야 하는 것

[05-open-questions.md](05-open-questions.md)에 질문 목록과 답에 따라 바꿀 위치가 있다. 반입 일정에 영향을 주는 것:

- 신입 면접 대상자 엑셀의 실제 포맷(마스킹 샘플). 11/11에 요청. 2026-11-19 현재 받은 기록이 없다
- 현업이 가진 직무별 면접 질문 목록의 형식(05의 1장 18번). 11/18 답: 경력 유형별 질문 가이드를 주기로 했다. 2026-11-29: 질문 유형과 유형별 질문, 우선순위는 사내에 정리되어 있다(3장 표의 9번). 사내 자료는 외부 레포에 옮겨 적지 않는다
- 화자 구분이 얼마나 맞아야 쓸 수 있는가(05의 1장 26번). 11/18 회의에서 답이 나오지 않았다
- 블라인드·금지 질문 기준
- 평가 항목과 채용 시스템 입력 화면 캡처. 11/18: 평가 의견란의 초안은 DS 전사 공통 양식의 항목에 맞추기로 했다. 양식은 아직 받지 못했다(05의 1장 9 · 33번). 11/25 회의에서 평가 기능을 빼기로 해 지금은 받을 필요가 없다
- Knox Teams 음성·자막 API 가능 여부. 12/2 회의에서 쓸 수 없다고 나왔다([minutes/05-minutes-2026-12-02.md](minutes/05-minutes-2026-12-02.md))
- 직무 면접과 인성 면접의 진행 방식(동시 / 차수). 11/18 회의에서도 답이 없었다(05의 1장 1번)
- 면접 방의 마이크 구성(한 대 / 지원자용·면접관용 분리). 11/18: 신입은 실시간 녹음을 하지 않기로 해 지금은 정할 필요가 없다(05의 1장 8번)
