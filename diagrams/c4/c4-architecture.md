# 면접 지원 서비스 C4 구조도

> 다루는 것: 시스템 전체를 C4 모델의 세 단계(시스템 컨텍스트 → 컨테이너 → 컴포넌트)로 그린 그림과, 그림의 상자마다 맡은 일 · 코드 위치.
>
> 읽는 사람: 개발자. 업무 담당자는 1장(시스템 컨텍스트)과 2장(컨테이너)까지만 보아도 된다.
>
> 근거: `02-architecture.md`, 백엔드 · 화면 레포의 `docs/architecture.md` · `AGENTS.md`, Agent 레포의 `README.md`, 그리고 코드(`interview-backend-v2/src/main/java/com/interview/`, `interview-agent-v2/app/`, `interview-frontend-v2/src/`). 2026-12-21 의 코드 기준이고, 백엔드의 폴더와 컨트롤러 이름은 2026-12-23 의 폴더 나누기에 맞췄다. Agent 와 그것에 닿는 곳은 2026-12-30 의 코드다(우리 팀이 따로 만든 것으로 합쳤다).
>
> 그림은 Mermaid 의 C4 문법이다. Mermaid 를 그려 주는 뷰어(GitHub, VS Code 의 Mermaid 미리보기 등)에서 보인다.

## 그림 읽는 법

| 표시 | 뜻 |
| --- | --- |
| 사람 모양 | 서비스를 쓰는 사람 |
| 파란 상자 | 우리가 만드는 것(시스템 · 컨테이너 · 컴포넌트) |
| 회색 상자 | 우리 밖의 것(사내의 다른 시스템) |
| 원통 | 데이터를 두는 곳 |
| 점선 테두리 | 묶음의 경계(시스템 · 컨테이너) |
| 화살표 | 부르는 쪽 → 불리는 쪽. 글은 무엇을 하는지, 대괄호는 통신 방식 |

단계가 내려갈수록 한 상자의 안을 들여다본다: 1장의 "면접 지원 서비스" 상자 안이 2장이고, 2장의 "백엔드 API" · "Agent 서비스" 상자 안이 3장 · 4장이다.

---

## 1. 시스템 컨텍스트 (1단계)

누가 쓰고, 어떤 사내 시스템과 이어지는가.

```mermaid
C4Context
  title 시스템 컨텍스트 - 면접 지원 서비스

  Person(admin, "관리자", "채용 담당자. 지원자와 면접 일정을 넣고 AI 설정을 관리한다")
  Person(interviewer, "면접위원", "사전 리포트와 질문을 읽고 면접을 진행한다")

  System(interviewSystem, "면접 지원 서비스", "면접 전 사전 리포트와 질문, 면접 중 받아 적기와 꼬리 질문, 면접 후 AI 리포트")

  System_Ext(recruitSystem, "채용 시스템", "경력 지원자 정보, 첨부파일, 면접 일정의 원천")
  System_Ext(hrTables, "사내 사람 · 부서 정보", "사내 표 USERS, DEPARTMENT")
  System_Ext(llm, "사내 LLM", "요약, 질문, 꼬리 질문, 리포트를 만드는 언어 모델")
  System_Ext(whisper, "사내 Whisper", "음성을 글자로 바꾸는 모델. DS API Hub")
  System_Ext(knoxMail, "Knox 메일", "사내 메일. 연동 자리만 있음")
  System_Ext(adSso, "AD SSO", "사내 로그인. 미구현")

  Rel(admin, interviewSystem, "지원자 파일과 일정을 올리고 설정을 관리한다", "브라우저")
  Rel(interviewer, interviewSystem, "리포트와 질문을 보고 면접 방을 쓴다", "브라우저, 마이크")
  Rel(interviewSystem, recruitSystem, "경력 지원자와 일정을 읽는다", "읽기 전용 뷰, 파일 API")
  Rel(interviewSystem, hrTables, "이름, 부서, 메일 주소를 읽는다", "SQL 읽기")
  Rel(interviewSystem, llm, "글 생성을 요청한다", "HTTP")
  Rel(interviewSystem, whisper, "음성 인식을 요청한다", "HTTP")
  Rel(interviewSystem, knoxMail, "면접위원에게 리포트 메일을 보낸다", "미구현")
  Rel(interviewSystem, adSso, "로그인을 맡긴다", "미구현")

  UpdateLayoutConfig($c4ShapeInRow="3", $c4BoundaryInRow="1")
```

| 요소 | 맡은 일 | 코드에서의 위치 |
| --- | --- | --- |
| 관리자 | 신입: 시즌마다 지원자 파일 8종과 면접 일정 파일을 올린다. 경력: 채용 시스템에서 지원자 · 일정을 가져온다. 에이전트(면접 종류별 AI 설정), 질문 스타일(페르소나), 사용자 권한, 시스템 상태를 관리한다 | 화면 `interview-frontend-v2/src/features/newgrad/`, `experienced/`, `agent/`, `personas/`, `admin/` |
| 면접위원 | 신입: 내 조의 지원자 사전 리포트 · 질문을 보고 물은 질문을 표시한다. 경력: 면접 전 준비 → 면접 방(받아 적기, 꼬리 질문) → 면접 후 AI 리포트 | 화면 `interview-frontend-v2/src/features/interviewer/`, `room/` |
| 면접 지원 서비스 | 이 문서가 다루는 전체. 레포 셋(화면 · 백엔드 · Agent)과 DB | `interview-frontend-v2`, `interview-backend-v2`, `interview-agent-v2` |
| 채용 시스템 | 경력 지원자 정보 · 첨부파일 원본 · 면접 일정의 원천. 기본 설정은 견본(`fake`)이고, 뷰 이름 · 칸 · 파일 API 모양은 사내에서 맞춘다 | 읽는 쪽: `experienced/sync/service/ViewExperiencedSource`, `ExperiencedViewDb`, `ExperiencedFileApiClient`, `src/main/resources/recruit-view/` |
| 사내 사람 · 부서 정보 | 사람 이름 · 부서 · 메일 주소. 우리 표와 같은 DB 계정에 있는 사내 표를 읽기만 한다 | 읽는 쪽: `user/service/DbPersonDirectory`, `user/entity/HrUser` · `HrDepartment` |
| 사내 LLM | 요약 · 질문 · 꼬리 질문 · 리포트 생성. 주소 · 키 · 모델 이름을 넣어야 돈다(기본은 빈 값, 가짜 모델은 없다). 사내 LLM 호출은 사내에서 확인한다 | 부르는 쪽: `interview-agent-v2/app/llm.py`, 설정 `app/config.py`(`.env` 의 `LLM_*`) |
| 사내 Whisper | 음성 → 글자(실시간, 면접 뒤 다시 받아 적기) | 부르는 쪽: `interview-agent-v2/app/stt.py`(`.env` 의 `STT_*`) |
| Knox 메일 | 경력 면접 리포트를 면접위원에게 보낸다. 지금은 꺼짐(`off`) 또는 로그만(`log`)이고 실제 발송 구현은 자리만 있다 | `mail/KnoxMailSender`(자리), `mail/LogMailSender` |
| AD SSO | 사내 로그인. 지금은 개발용 로그인만 돈다 | `auth/service/AdSsoAuthProvider`(자리), `auth/service/DevLoginAuthProvider` |

- 경력 화상 면접의 음성을 Knox Teams 에서 받을지는 정해지지 않았다(확인 필요. `02-architecture.md` 3장). 지금은 브라우저가 음성을 보낸다.

---

## 2. 컨테이너 (2단계)

따로 띄우는 프로그램과 저장소, 그 사이의 통신.

```mermaid
C4Container
  title 컨테이너 - 면접 지원 서비스

  Person(admin, "관리자", "채용 담당자")
  Person(interviewer, "면접위원", "면접을 진행하는 사람")

  System_Boundary(interviewSystem, "면접 지원 서비스") {
    Container(spa, "화면 SPA", "Vue 3, Vite, Tailwind", "관리자와 면접위원의 화면. 마이크 소리를 모아 보낸다")
    Container(backend, "백엔드 API", "Java 8, Spring Boot 2.7.5", "기록의 주인. 인증과 권한, 파일 처리, 업무 규칙, AI 작업 상태")
    Container(agent, "Agent 서비스", "Python, FastAPI, LangGraph", "AI와 음성. 요약, 질문, 받아 적기, 화자 판정, 꼬리 질문, 리포트")
    ContainerDb(oracle, "업무 DB", "Oracle. 로컬과 테스트는 H2", "지원자, 일정, 질문, 리포트, 받아 적은 말, 설정")
    ContainerDb(redis, "Redis", "Redis Sentinel. 설정으로 켠다", "백엔드의 refresh 토큰")
    ContainerDb(fileStore, "첨부파일 저장소", "서버 폴더", "경력 첨부파일의 원본")
    ContainerDb(audioStore, "녹음 저장소", "Agent 서버 폴더", "경력 면접 방의 녹음. 지우는 코드가 없다")
  }

  System_Ext(recruitSystem, "채용 시스템", "경력 지원자, 첨부파일, 일정")
  System_Ext(llm, "사내 LLM", "언어 모델")
  System_Ext(whisper, "사내 Whisper", "음성 인식 모델")
  System_Ext(knoxMail, "Knox 메일", "사내 메일. 연동 자리만 있음")

  Rel(admin, spa, "관리 화면을 쓴다", "HTTPS")
  Rel(interviewer, spa, "면접 화면을 쓴다", "HTTPS")
  Rel(spa, backend, "조회와 저장을 요청한다", "REST /api/v1, JWT")
  Rel(spa, agent, "음성을 보내고 이벤트를 받는다", "WebSocket /experienced/live, 방 입장권")
  Rel(backend, agent, "AI 작업을 요청한다", "REST /new_grad · /experienced, 서버 사이 키")
  Rel(agent, backend, "입장권을 확인하고, 만들 때 쓸 자료를 읽고, 전사와 꼬리 질문을 저장한다", "REST /internal/v1, 서버 사이 키")
  Rel(backend, oracle, "읽고 쓴다", "JPA 쓰기, MyBatis 조회")
  Rel(backend, redis, "refresh 토큰을 둔다", "Redis")
  Rel(backend, fileStore, "첨부파일 원본을 두고 읽는다", "파일")
  Rel(backend, recruitSystem, "지원자와 일정을 읽고 첨부파일을 받는다", "읽기 전용 뷰, 파일 API")
  Rel(backend, knoxMail, "리포트 메일을 보낸다", "미구현")
  Rel(agent, audioStore, "방 녹음을 쌓고, 면접 뒤 리포트 때 읽는다", "파일")
  Rel(agent, llm, "글 생성을 요청한다", "HTTP, OpenAI 형식")
  Rel(agent, whisper, "음성 인식을 요청한다", "HTTP")

  UpdateLayoutConfig($c4ShapeInRow="3", $c4BoundaryInRow="1")
```

| 요소 | 맡은 일 | 코드에서의 위치 |
| --- | --- | --- |
| 화면 SPA | 화면 표시, 마이크 수집(16kHz PCM16). 업무 규칙과 권한 판단은 하지 않는다. 백엔드 없이 도는 가짜 서버가 들어 있다 | `interview-frontend-v2/src/` (`features/`, `api/`, `router/`, `mocks/`), 마이크 `public/audio/pcm16-worklet.js` |
| 백엔드 API | DB 의 모든 읽기 · 쓰기, 로그인(JWT)과 권한, 신입 엑셀 파일 처리, 경력 지원자 · 일정 가져오기, 면접 방 · 리포트 · 메일의 상태, 오래 걸리는 AI 호출의 상태와 다시 시도, 프롬프트 표, Agent 에 줄 지원자 자료의 블라인드. 모델 호출 · 음성 처리는 하지 않는다 | `interview-backend-v2/src/main/java/com/interview/`, 조회 SQL `src/main/resources/mapper/` |
| Agent 서비스 | 음성 인식, 받아 적은 말 다듬기, 화자 판정, 질문 맞추기, 사전 리포트 · 질문 · 꼬리 질문 · 리포트 생성, 방 녹음 쌓기. DB 에 닿지 않고 사용자 인증도 하지 않는다(입장권은 백엔드에 물어본다). 한 대(워커 하나)만 띄운다 | `interview-agent-v2/app/`, 지시문 `prompts/`, 설정 `app/config.py`(`.env`) |
| 업무 DB | 서비스의 모든 기록. 백엔드만 접근한다. 개발 · 로컬은 표 이름 앞에 `DEV_` 가 붙는다 | `interview-backend-v2/db/oracle/schema.sql`, `design-constraints.sql`, `docs/erd.md` |
| Redis | 백엔드의 refresh 토큰(`app.token-store.type=redis` 일 때. 기본은 메모리). Agent 는 Redis 를 쓰지 않는다 | `auth/service/RedisTokenStore` |
| 첨부파일 저장소 | 경력 첨부파일 원본. DB 에는 넣지 않는다. 서버가 두 대면 같은 폴더를 보아야 한다 | `experienced/attachment/service/LocalAttachmentStore` (`app.experienced.attachment-dir`) |
| 녹음 저장소 | 경력 면접 방의 음성을 면접 키마다 파일 하나로 쌓는다. 면접 뒤 리포트가 이 파일을 처음부터 다시 받아 적는다. 지우는 코드가 없어 지우는 일은 서버 운영에서 정한다 | `interview-agent-v2/app/live/audio.py` (`AUDIO_DIR`) |
| 채용 시스템 | 1장과 같다 | `experienced/sync/service/ViewExperiencedSource` |
| 사내 LLM · Whisper | 1장과 같다. Agent 만 부른다 | `interview-agent-v2/app/llm.py`, `app/stt.py` |
| Knox 메일 | 1장과 같다 | `mail/` |

통신 네 갈래를 한 번에 보면:

| 갈래 | 인증 | 내용 | API 명세(`03-api-contract.md`) |
| --- | --- | --- | --- |
| 화면 → 백엔드 | access 토큰(JWT) | 모든 조회 · 저장 | 2장, 7 ~ 17장 |
| 화면 → Agent | 백엔드가 발급한 방 입장권(JWT, 5분, 방 고정) | 음성 올리기, 실시간 이벤트 받기 | 18.6 |
| 백엔드 → Agent | `X-API-Key` | 사전 리포트 · 질문 · 고른 것만 다시 만들기 · 질문 스타일별 글(`/new_grad/…` · `/experienced/…`), 면접 뒤 리포트(`/experienced/evaluation_report`), 상태 | 18장 |
| Agent → 백엔드 | `X-API-Key` | 입장권 확인, 방 자료 읽기, 확정 전사 · 꼬리 질문 추천 저장, 리포트에 쓸 면접 기록 읽기, 만들 때 쓸 자료 조회(프롬프트 · 지원자 · 질문 유형 · JD · 생성 설정 · 질문 스타일 · 꼬리 질문 지침 · 리포트 지침 · 저장한 사전 리포트) | 18.3 · 18.6 |

- 음성만 화면에서 Agent 로 바로 간다(백엔드를 거치지 않는다). 이유는 `02-architecture.md` 1장.
- 신입 면접은 면접 방이 없어 "화면 → Agent" 갈래를 쓰지 않는다. 사전 리포트 · 질문 요청과, 그때 Agent 가 자료를 읽는 조회만 오간다.

---

## 3. 컴포넌트 - 백엔드 API (3단계)

패키지 하나가 기능 하나다. 업무 폴더(기능 패키지) 아래를 계층 폴더(`controller` · `service` · `repository` · `mapper` · `entity` · `dto`)로 나눈다(2026-12-23). 큰 두 패키지 `experienced` · `newgrad` 는 그 사이에 업무 폴더가 한 단계 더 있다(예: `experienced/schedule/controller/`). 위치는 모두 `interview-backend-v2/src/main/java/com/interview/` 아래다.

### 3.1 패키지 전체

```mermaid
C4Component
  title 컴포넌트 - 백엔드 API (패키지 단위)

  Container(spa, "화면 SPA", "Vue 3", "관리자와 면접위원의 화면")
  Container(agentSvc, "Agent 서비스", "FastAPI", "AI와 음성")
  ContainerDb(oracle, "업무 DB", "Oracle", "모든 기록")
  System_Ext(recruitSystem, "채용 시스템", "경력 지원자, 일정")

  Container_Boundary(backend, "백엔드 API  com.interview") {
    Component(auth, "auth", "Spring Security, JWT", "로그인, 토큰 발급과 검사, 비밀값 점검")
    Component(user, "user", "Spring MVC, JPA", "사람 찾기, 관리자 권한, 면접위원 권한 계산")
    Component(agentconfig, "agentconfig", "Spring MVC, JPA", "에이전트 관리. 면접 종류별 질문 유형과 생성, 꼬리 질문, 리포트 설정, 프롬프트 표, 블라인드")
    Component(persona, "persona", "Spring MVC, JPA", "질문 스타일 관리")
    Component(newgrad, "newgrad", "Spring MVC, JPA, MyBatis, POI", "신입. 시즌, 지원자와 일정 파일, 조, 사전 리포트와 질문 만들기, 내 조 화면")
    Component(experienced, "experienced", "Spring MVC, JPA, MyBatis", "경력. 지원자와 일정 가져오기, 첨부파일, 사전 리포트와 질문, 면접 방, AI 리포트, 메일 작업")
    Component(briefing, "briefing", "Spring Scheduling", "신입 사전 리포트와 질문의 저녁 자동 생성")
    Component(systemstatus, "systemstatus", "Spring MVC", "시스템 상태와 AI 모델 보기. 읽기 전용")
    Component(agentClient, "agent", "RestTemplate", "Agent 호출 창구. HTTP 구현과 가짜 구현")
    Component(internal, "internal", "Servlet Filter, Controller", "서버 사이 키 검사와 Agent 가 읽는 조회")
    Component(mail, "mail", "인터페이스", "메일 보내기 창구. 로그 구현과 Knox 자리")
    Component(common, "common", "Spring", "오류와 목록 응답, 시각, ID 생성, 표 접두사, AI 작업 스레드풀")
  }

  Rel(spa, auth, "로그인하고 토큰을 갱신한다", "REST /api/v1/auth")
  Rel(spa, newgrad, "신입 관리와 내 조 화면", "REST /api/v1/new-grad, /me/new-grad")
  Rel(spa, experienced, "경력 관리, 내 면접, 면접 방", "REST /api/v1/experienced, /me/experienced, /rooms")
  Rel(spa, agentconfig, "에이전트 설정을 고친다", "REST /api/v1/agents")
  Rel(spa, persona, "질문 스타일을 읽고 고친다", "REST /api/v1/personas, /admin/personas")
  Rel(spa, user, "관리자와 부서 권한을 관리한다", "REST /api/v1/admin/users, /admin/departments")
  Rel(spa, systemstatus, "상태를 읽는다", "REST /api/v1/system/status, /admin/models")
  Rel(spa, briefing, "저녁 자동 생성 현황을 본다", "REST /api/v1/admin/night-batch")

  Rel(newgrad, agentClient, "사전 리포트와 질문을 만든다", "aiGenerationExecutor")
  Rel(experienced, agentClient, "사전 리포트, 질문, 면접 뒤 리포트를 요청한다", "aiGenerationExecutor, aiJobExecutor")
  Rel(systemstatus, agentClient, "Agent 상태를 읽는다", "health")
  Rel(agentClient, agentSvc, "AI 작업을 요청한다", "REST /new_grad · /experienced, 서버 사이 키")

  Rel(agentSvc, internal, "만들 자료와 방 자료를 읽고 저장을 부탁한다", "REST /internal/v1")
  Rel(internal, experienced, "키가 맞으면 면접 방 컨트롤러로 넘긴다", "필터 체인")

  Rel(briefing, newgrad, "만들 대상을 받아 차례로 접수한다", "NightBatchSource")
  Rel(newgrad, agentconfig, "면접 종류와 질문 설정을 읽는다", "서비스 호출")
  Rel(experienced, agentconfig, "면접 종류와 질문, 리포트 설정을 읽는다", "서비스 호출")
  Rel(newgrad, persona, "사용 중인 질문 스타일을 읽는다", "서비스 호출")
  Rel(experienced, persona, "사용 중인 질문 스타일을 읽는다", "서비스 호출")
  Rel(user, newgrad, "조의 면접위원과 면접일을 읽는다", "GrantSource")
  Rel(user, experienced, "면접 일정의 면접위원과 면접일을 읽는다", "GrantSource")
  Rel(systemstatus, experienced, "리포트 작업과 방 수 집계를 읽는다", "서비스 호출")
  Rel(experienced, mail, "리포트 메일을 보낸다", "MailSender")
  Rel(auth, user, "로그인한 사람과 역할을 확인한다", "서비스 호출")

  Rel(newgrad, oracle, "ITV_NEW 표를 읽고 쓴다", "JPA, MyBatis")
  Rel(experienced, oracle, "ITV_EXP 표를 읽고 쓴다", "JPA, MyBatis")
  Rel(agentconfig, oracle, "에이전트 설정 표를 읽고 쓴다", "JPA")
  Rel(user, oracle, "권한 표를 쓰고 사내 USERS, DEPARTMENT를 읽는다", "JPA")
  Rel(experienced, recruitSystem, "지원자와 일정을 읽고 첨부파일을 받는다", "뷰 전용 연결, 파일 API")

  UpdateLayoutConfig($c4ShapeInRow="4", $c4BoundaryInRow="1")
```

| 요소(패키지) | 맡은 일 | 코드에서의 위치(주요 클래스) |
| --- | --- | --- |
| `auth` | 로그인(개발용. AD SSO 는 자리), access · refresh 토큰, 요청마다 JWT 검사, 보안 설정, local 이 아닌 프로파일에서 개발용 기본 키 거부 | `SecurityConfig`, `JwtAuthenticationFilter`, `JwtTokenService`, `AuthService`, `AuthProvider`(`DevLoginAuthProvider`, `AdSsoAuthProvider`), `TokenStore`(`InMemoryTokenStore`, `RedisTokenStore`), `SecretsGuard` |
| `user` | 사내 사람 · 부서 읽기, 관리자 권한 주기 · 빼기, 면접위원 권한을 면접 일정에서 계산 | `PersonDirectory`(`DbPersonDirectory`, `FakePersonDirectory`), `PermissionService`, `GrantService`, `GrantSource`, `AdminUserController`, `AdminDepartmentController` |
| `agentconfig` | 에이전트 관리: 구분(신입 · 경력) × 유형 × 면접 종류마다 질문 유형, 질문 생성 설정, 꼬리 질문 추천 설정, 리포트 작성 설정. 면접 종류의 순서도 여기서 정한다. 프롬프트 표를 읽어 주고, Agent 에 줄 지원자 자료에서 금지 항목 · 이름 · 학교명 · 연락처를 가린다(2026-12-30) | `AgentConfigController`, `AgentConfigService`, `QuestionPrepService`, `FollowUpSettingService`, `ReportSettingService`, `PromptService`, `BlindFilter`, `ProfileMask`, `Agent`, `InterviewType`, `Track`, `ApplicantSources` |
| `persona` | 질문 스타일(페르소나) 목록 · 추가 · 수정, 기본 다섯 가지 넣기, 사용 중 다섯 개 한도 | `PersonaController`, `PersonaService`, `Persona`, `PersonaInitializer`, `PersonaDefaults` |
| `newgrad` | 신입 공채: 채용 시즌, 지원자 파일 8종과 일정 파일 읽기(블라인드 열은 읽지 않음), 평가위원조, 사전 리포트 · 면접 종류별 리포트 · 질문 만들기와 다시 시도, 예약한 다시 만들기, 면접위원의 내 조 화면(물었음, 참석 · 접속 중) | 관리자: `NewGradApplicantController`, `NewGradQuestionController`, `NewGradScheduleController`, `NewGradSeasonController`, `NewGradApplicantService`, `NewGradScheduleService`, `ExcelNewGradFileReader`. 만들기: `NewGradGeneration`, `NewGradGenerationRunner`, `NewGradRegenPlanRunner`, `NewGradBriefFill`, `NewGradNightBatch`. 면접위원: `NewGradMyController`, `NewGradMyService`. 권한: `NewGradGrantSource` |
| `experienced` | 경력: 채용 시스템에서 지원자 · 일정 가져오기와 비교, 첨부파일 받기 · 글자 추출, 사전 리포트 · 질문 만들기, 면접 방(입장권, 시작 · 종료, 물었음, 꼬리 질문 채택), Agent 가 방 하나에 대해 읽고 저장하는 것, 면접 뒤 AI 리포트 작업, 리포트 메일 작업 | 3.2 의 표 |
| `briefing` | 신입의 저녁 자동 생성(기본 21:00 ~ 06:00): 아직 만들지 않은 것 · 정보가 바뀐 것 · 질문 스타일 묶음이 빠진 것을 면접일이 가까운 순서로, 정해진 동시 수만큼 접수 | `BriefingNightBatch`, `BriefingNightController`, `NightBatchSource` |
| `systemstatus` | 서비스 연결 상태, AI 리포트 작업 대기, 일별 면접 방 수, AI 모델 목록(지금 Agent 는 모델 목록을 주지 않아 비어 있다). 읽기 전용 | `SystemStatusController`, `SystemStatusService`, `AiModelController`, `AiModelService` |
| `agent` | Agent 를 부르는 한 곳. 요청 · 응답 모양(API 명세 18장)과 제한 시간. Agent 없이 개발할 때의 가짜 구현 | `AgentClient`, `HttpAgentClient`, `FakeAgentClient`, `dto/AgentDtos`, `dto/NewGradAgentDtos`, `dto/AgentLookupDtos` |
| `internal` | `/internal/v1/**` 의 서버 사이 키 검사(`X-API-Key` 또는 `X-Internal-Key`)와 Agent 가 만들 때 읽는 조회(프롬프트 · 지원자 · 질문 유형 · JD · 생성 설정 · 질문 스타일 · 꼬리 질문 지침 · 리포트 지침 · 저장한 사전 리포트). 면접 하나에 대한 것(`/internal/v1/interviews/…`)의 컨트롤러는 `experienced` 에 있다 | `InternalKeyFilter`, `AgentLookupController` |
| `mail` | 메일을 보내는 창구. 무엇을 누구에게 보낼지와 발송 기록은 부르는 기능(`experienced.report.service.ExpMailWork`)이 정한다 | `MailSender`, `LogMailSender`, `KnoxMailSender`(자리), `MailMessage` |
| `common` | 모든 기능이 쓰는 바탕: 오류 응답, 목록 · 쪽 응답, 시각, 글자 ID 생성, JSON 변환기, 표 접두사(`DEV_`), AI 호출 스레드풀 `aiJobExecutor` · `aiGenerationExecutor`(사전 리포트 · 질문을 차례로 만든다), 접속 중 판정, 상태 확인(`/api/v1/health`). 기능 코드는 넣지 않는다 | `ApiException`, `web/GlobalExceptionHandler`, `web/PageResponse`, `Times`, `DatedIdGenerator`, `TablePrefixConfig`, `JobConfig`, `Presence`, `web/HealthController` |

그림에 넣지 않은 패키지:

| 패키지 | 맡은 일 | 코드에서의 위치 |
| --- | --- | --- |
| `apidocs` | API 문서 화면(Swagger UI) 설정. 켜져 있을 때만 뜬다 | `ApiDocsConfig` |
| `seed` | local 프로파일의 견본 데이터 넣기 | `LocalSeedRunner` |
| `scheduler` | 주기 작업 11개의 목록: 언제 도는지와 서버 두 대일 때의 잠금. 하는 일은 기능 쪽에 있다 | `Schedules` |

- 모든 기능 패키지가 `common` 을 쓰고, 화면에서 오는 요청은 모두 `auth` 의 JWT 검사를 거친다. 선이 너무 많아져 그림에는 그리지 않았다.
- `persona` · `agentconfig` 패키지는 `agent` 패키지의 타입(`AgentLookupDtos`: Agent 가 읽어 가는 모양)만 가져다 쓴다. Agent 를 직접 부르지는 않아 선을 그리지 않았다.
- 엔티티끼리는 JPA 연관을 걸지 않고 ID 로만 가리킨다. 다른 기능의 데이터는 그 기능의 service 로 읽는다(`AGENTS.md` 3장).

### 3.2 `experienced` 패키지 안 (가장 큰 패키지)

경력 트랙은 면접 전 · 중 · 후가 모두 이 패키지에 있다. 클래스 묶음으로 나눠 그렸다. 실제 폴더는 업무(`applicant` · `attachment` · `sync` · `schedule` · `generation` · `room` · `report` · `my` · `common`) → 계층 순이다.

```mermaid
C4Component
  title 컴포넌트 - 백엔드 experienced 패키지

  Container(spa, "화면 SPA", "Vue 3", "관리자와 면접위원의 화면")
  Container(agentSvc, "Agent 서비스", "FastAPI", "AI와 음성")
  ContainerDb(oracle, "업무 DB", "Oracle", "ITV_EXP 표")
  ContainerDb(fileStore, "첨부파일 저장소", "서버 폴더", "첨부파일 원본")
  System_Ext(recruitSystem, "채용 시스템", "경력 지원자, 일정")

  Container_Boundary(experienced, "experienced 패키지") {
    Component(adminApi, "관리자 API", "ExperiencedApplicant · Sync · ScheduleController", "지원자, 질문, 일정, AI 리포트 목록과 다시 만들기")
    Component(myApi, "면접위원 API", "ExperiencedMyController", "내 면접 목록과 하나, 면접 키 찾기, 접속 중 알리기")
    Component(roomApi, "면접 방 API", "ExpRoomController, ExpRoomService", "방 열기, 입장권, 시작과 종료, 물었음, 꼬리 질문 채택")
    Component(callbackApi, "Agent 가 부르는 면접 API", "ExpInternalRoomController, ExpRoomLookup, ExpRoomCallbacks", "입장권 확인, 방과 리포트의 자료 주기, 전사와 추천 저장")
    Component(sync, "가져오기", "ExperiencedSyncService, ExpImporter, ExpAutoSync", "지원자 정보 받기와 면접 일정 받기. 단추와 매일 19:30")
    Component(source, "채용 시스템 통로", "ExperiencedSource", "견본 구현과 뷰 구현을 설정으로 고른다")
    Component(attachments, "첨부파일", "ExpAttachments, AttachmentExtractor", "원본 받기, 글자 추출, 멈춘 작업 되돌리기")
    Component(schedules, "면접 일정", "ExpInterviewSchedules, ExpSchedule", "일정과 면접위원 갱신, 에이전트 맞추기")
    Component(generation, "사전 리포트와 질문 만들기", "ExpGeneration, ExpAutoGeneration", "상태와 다시 시도를 표에 두고 만든다")
    Component(reportWork, "면접 뒤 AI 리포트", "ExpReportWork", "PENDING 줄을 가져가 Agent 에 맡기고, 대화와 리포트를 저장한다. 다시 시도 포함")
    Component(mailWork, "리포트 메일", "ExpMailWork", "리포트가 저장되면 면접위원마다 보낸다")
    Component(access, "방 권한", "ExpRoomAccess", "그 면접의 면접위원만 통과")
  }

  Rel(spa, adminApi, "경력 관리 화면", "REST /api/v1/experienced")
  Rel(spa, myApi, "내 면접 화면", "REST /api/v1/me/experienced")
  Rel(spa, roomApi, "면접 방 화면", "REST /api/v1/interviews, /rooms")
  Rel(agentSvc, callbackApi, "입장권 확인, 자료 읽기, 저장 부탁", "REST /internal/v1/interviews")

  Rel(adminApi, sync, "지원자 정보 가져오기를 시작한다", "POST /applicant-sync")
  Rel(adminApi, generation, "다시 만들기를 접수한다", "메서드 호출")
  Rel(sync, source, "지원자와 일정을 읽는다", "인터페이스")
  Rel(source, recruitSystem, "뷰를 읽고 파일을 받는다", "뷰 전용 연결, 파일 API")
  Rel(sync, attachments, "첨부파일 받기와 추출을 맡긴다", "추출 전용 스레드풀")
  Rel(sync, schedules, "받은 일정으로 갱신한다", "메서드 호출")
  Rel(attachments, fileStore, "원본을 둔다", "AttachmentStore")
  Rel(attachments, generation, "추출이 끝나면 만들기를 시작한다", "ExpAutoGeneration")
  Rel(generation, agentSvc, "사전 리포트, 질문, 질문 스타일별 글을 요청한다", "AgentClient")
  Rel(roomApi, access, "면접위원인지 확인한다", "메서드 호출")
  Rel(myApi, access, "면접위원인지 확인한다", "메서드 호출")
  Rel(roomApi, reportWork, "방을 끝내면 리포트 줄을 넣는다", "PENDING")
  Rel(reportWork, agentSvc, "리포트를 맡기고 끝났는지 물어본다", "AgentClient")
  Rel(reportWork, mailWork, "리포트를 저장하며 메일 줄을 넣는다", "메서드 호출")
  Rel(generation, oracle, "리포트와 질문 묶음을 쓴다", "JPA")
  Rel(reportWork, oracle, "리포트와 다시 받아 적은 대화를 쓴다", "JPA")
  Rel(callbackApi, oracle, "전사와 추천을 쓴다", "JPA")

  UpdateLayoutConfig($c4ShapeInRow="4", $c4BoundaryInRow="1")
```

| 요소 | 맡은 일 | 코드에서의 위치(`experienced/`) |
| --- | --- | --- |
| 관리자 API | 지원자 · 질문 · 면접 일정 · AI 리포트 목록, 지원자 한 명, 사전 리포트 · 질문 다시 만들기, 첨부파일 다시 추출. 관리자 전용 | `ExperiencedApplicantController`, `ExperiencedSyncController`, `ExperiencedScheduleController`, `ExperiencedApplicantService`, `ExperiencedScheduleService`, 조회 매퍼 `Experienced*QueryMapper` + `resources/mapper/experienced/` |
| 면접위원 API | 내 면접 목록 · 하나(사전 리포트, 질문, 리포트, 대화 기록), 면접 종류 코드 + 지원자 번호로 면접 키 찾기, 접속 중 알리기 | `ExperiencedMyController`, `ExperiencedMyService`, `ExperiencedMyQueryMapper` |
| 면접 방 API | 방 열기(참석 남기기), 입장권 발급(JWT 5분 + Agent 주소), 시작 · 종료, 면접위원마다의 질문 목록 · 물었음 · 꼬리 질문 채택 | `ExpRoomController`, `ExpRoomService`, `ExpRoomQuestions` |
| Agent 가 부르는 면접 API | `/internal/v1/interviews/{면접 키}/…`: 입장권 확인, 방에 쓸 자료(live-context), 확정 전사 저장, 꼬리 질문 추천 저장, 면접 뒤 리포트에 쓸 기록(report-context) | `ExpInternalRoomController`, `ExpRoomLookup`(읽기), `ExpRoomCallbacks`(저장) (인증은 `internal/InternalKeyFilter`) |
| 가져오기 | 지원자 정보 받기(없으면 새로, 달라졌으면 지우고 새로)와 면접 일정 받기. 둘은 따로 성공 · 실패하고 기록이 남는다. 관리자 단추와 매일 19:30 자동 | `ExperiencedSyncService`, `ExpImporter`, `ExpAutoSync`, `ExpCompare`, `ExpImports` |
| 채용 시스템 통로 | 지원자 · 일정을 읽는 교체 지점. `app.experienced.source=fake\|view` | `ExperiencedSource`, `FakeExperiencedSource`, `ViewExperiencedSource`, `ExperiencedViewDb`, `ExperiencedViewQueryMapper`, `ExperiencedFileApiClient`, `ExperiencedSourceGuard` |
| 첨부파일 | 원본을 받아 저장소에 두고 글자를 뽑는다. 실제 추출기는 이 레포에 없고 견본 구현만 있다 | `ExpAttachments`, `AttachmentStore`(`LocalAttachmentStore`), `AttachmentExtractor`(`FakeAttachmentExtractor`), `ExpExtractRecovery` |
| 면접 일정 | 일정 한 줄이 면접 하나(면접 키 `EIV…`). 가져올 때마다 일정 · 면접위원을 갱신하고 유형 + 면접 종류 코드로 에이전트를 맞춘다 | `ExpInterviewSchedules`, `ExpSchedule`, `ExpInterviewSchedule`, `ExpInterviewScheduleInterviewer` |
| 사전 리포트와 질문 만들기 | 면접 종류마다 사전 리포트(핵심 이력 · 확인할 점) → 질문(질문 스타일별 글 포함). 학력 · 경력은 받은 줄을 그대로 보인다(AI 를 부르지 않는다. 2026-12-30). 상태 · 다시 시도를 자기 표에 둔다 | `ExpGeneration`, `ExpGenerationRunner`, `ExpAutoGeneration`, `ExpBrief`, `ExpQuestions`, `ExpJobDescriptions` |
| 면접 뒤 AI 리포트 | 방을 끝내면 생기는 리포트 줄을 가져가 Agent 에 맡기고, 끝나면 다시 받아 적은 대화와 리포트를 함께 저장한다. 실패하면 다시 시도(녹음이 없으면 바로 실패) | `ExpReportWork`, `ExpInterviewReport` |
| 리포트 메일 | 리포트가 저장되면 면접위원마다 발송 줄을 넣고 보낸다(메일이 켜져 있을 때) | `ExpMailWork`, `ExpMailDelivery` |
| 방 권한 | 그 면접(일정)의 면접위원만 통과. 관리자도 면접위원이 아니면 403 | `ExpRoomAccess` |

---

## 4. 컴포넌트 - Agent 서비스 (3단계)

우리 팀이 따로 만들어 합친 것 그대로다(2026-12-30). 위치는 모두 `interview-agent-v2/app/` 아래다. 경로 하나가 그래프 하나를 돌리고, 신입과 경력의 경로가 나뉘어 있다. 부르는 방향은 `routes` · `live` → `graphs` → `llm` · `stt` · `backend` 이고, `llm` 이 `prompts` 에서 지시문을 고른다.

```mermaid
C4Component
  title 컴포넌트 - Agent 서비스 (app 폴더)

  Container(backend, "백엔드 API", "Spring Boot", "기록의 주인")
  Container(spa, "화면 SPA", "Vue 3", "면접 방 화면")
  ContainerDb(audioStore, "녹음 저장소", "서버 폴더", "방 녹음")
  System_Ext(llm, "사내 LLM", "언어 모델")
  System_Ext(whisper, "사내 Whisper", "음성 인식 모델")

  Container_Boundary(agent, "Agent 서비스  app") {
    Component(routes, "routes", "FastAPI router", "신입 · 경력 REST 와 키 검사")
    Component(live, "live", "WebSocket, asyncio", "경력 면접 방. 연결, 녹음, 말소리 구간 자르기, 말 하나씩 처리")
    Component(jobs, "jobs", "asyncio", "면접 뒤 리포트 작업의 접수와 상태. 메모리")
    Component(graphs, "graphs", "LangGraph", "사전 리포트, 질문, 다시 만들기, 면접 중 말 처리, 면접 뒤 리포트")
    Component(prompts, "prompts", "Jinja2", "지시문 고르기. 백엔드의 표, 없으면 파일")
    Component(llmMod, "llm", "LangChain", "LLM 을 부르는 한 곳. 면접 전 · 뒤 호출의 동시 수 제한")
    Component(sttMod, "stt", "httpx", "Whisper 를 부르는 한 곳")
    Component(backendClient, "backend", "httpx", "백엔드 조회와 저장. 견본 백엔드로 바꿀 수 있다")
  }

  Rel(backend, routes, "AI 작업을 요청한다", "REST /new_grad · /experienced, X-API-Key")
  Rel(spa, live, "음성을 보내고 이벤트를 받는다", "WebSocket /experienced/live, 입장권")

  Rel(routes, graphs, "사전 리포트와 질문을 만든다", "그래프 실행")
  Rel(routes, jobs, "면접 뒤 리포트를 맡긴다", "202 와 작업 번호")
  Rel(jobs, graphs, "리포트를 만든다", "그래프 실행")
  Rel(live, audioStore, "음성을 쌓는다", "파일")
  Rel(live, sttMod, "잘린 음성을 글자로 바꾼다", "함수 호출")
  Rel(live, graphs, "다듬기, 화자, 질문 맞추기, 꼬리 질문", "live_turn")
  Rel(live, backendClient, "입장권 확인, 방 자료 읽기, 전사와 추천 저장", "함수 호출")
  Rel(graphs, llmMod, "모델을 부른다", "정해진 모양의 답")
  Rel(graphs, sttMod, "녹음 전체를 다시 받아 적는다", "면접 뒤 리포트")
  Rel(graphs, audioStore, "녹음을 읽는다", "파일")
  Rel(graphs, backendClient, "지원자, 설정, 질문 스타일을 읽는다", "함수 호출")
  Rel(llmMod, prompts, "지시문을 고른다", "작업 이름")
  Rel(prompts, backendClient, "프롬프트 표를 읽는다", "60초 기억")

  Rel(llmMod, llm, "글 생성을 요청한다", "HTTP, OpenAI 형식")
  Rel(sttMod, whisper, "음성 인식을 요청한다", "HTTP")
  Rel(backendClient, backend, "조회와 저장", "REST /internal/v1, X-API-Key")

  UpdateLayoutConfig($c4ShapeInRow="4", $c4BoundaryInRow="1")
```

| 요소(폴더 · 파일) | 맡은 일 | 코드에서의 위치(주요 타입 · 파일) |
| --- | --- | --- |
| `routes` | 백엔드가 부르는 REST. 신입 · 경력에 다섯씩(`pre_report`, `pre_questions`, `regenerate_question`, `regenerate_follow_up`, `persona_questions`), 경력의 면접 뒤 리포트(`evaluation_report` 와 작업 상태), `POST /prompts/refresh`(백엔드는 부르지 않는다). `GET /health` 는 `main.py` 에 있다. `X-API-Key` 를 검사한다(`SERVICE_API_KEY` 가 비면 검사하지 않는다) | `routes/new_grad.py`, `experienced.py`, `admin.py`, `auth.py` |
| `live` | 경력 면접 방 하나의 실시간 처리: 입장권 확인(백엔드에 묻는다) → 녹음 쌓기 → 말소리 구간 자르기(소리 크기, 0.7초 침묵, 최대 15초) → 받아 적기 → 다듬기와 화자 → 면접위원의 말이면 준비된 질문 · 추천과 맞추기 → 확정 전사와 저장 → 지원자 답 뒤 2.5초 조용하고 40자 이상이면 꼬리 질문. 마이크는 방마다 단말 하나. 모두 나가면 방의 상태가 사라진다 | `live/websocket.py`, `room.py`(`LiveRoom`), `audio.py`(`Segmenter`) |
| `jobs` | 면접 뒤 리포트를 뒤에서 돌리고 상태를 기억한다. 메모리라 다시 켜면 사라진다(백엔드가 다시 맡긴다) | `jobs.py` |
| `graphs` | LangGraph 그래프. 신입 · 경력마다 사전 리포트와 질문, 경력의 면접 중 말 처리와 면접 뒤 리포트(`load_data → transcribe → split_speakers → write_report`). 함께 쓰는 단계 · 질문 스타일별 글 · 한 건 다시 만들기는 `shared` | `graphs/new_grad/`(`pre_report.py`, `pre_question.py`), `graphs/experienced/`(같은 둘과 `live_turn.py`, `evaluation_report.py`), `graphs/shared/`(`steps.py`, `persona.py`, `regenerate.py`) |
| `prompts` | 작업 12개의 지시문을 고른다: 백엔드의 프롬프트 표(`ITV_PROMPT_MST`)가 먼저, 없으면 레포 맨 위 `prompts/` 의 파일(16건). 읽은 표는 60초 기억한다 | `prompts.py` |
| `llm` | LLM 을 부르는 한 곳. 모델은 하나다. 면접 전 · 뒤 호출은 `BATCH_LLM_CONCURRENCY`(2)개까지만 함께 나가고 면접 중 호출이 도는 동안 20초까지 비켜 준다. 면접 중 호출은 바로 나간다. 제한 120초, 다시 시도 2번 | `llm.py` |
| `stt` | Whisper 를 부르는 한 곳. 다시 시도하지 않는다 | `stt.py` |
| `backend` | 백엔드 내부 API. 함수 하나가 경로 하나다. `USE_MOCK_BACKEND=true`(기본)면 레포의 견본을 쓴다 | `backend.py`, `mock_backend.py` |

그림에 넣지 않은 것:

| 폴더 · 파일 | 맡은 일 | 코드에서의 위치 |
| --- | --- | --- |
| `main.py` | FastAPI 앱을 만들고 경로 · WebSocket · `/health` · 오류 처리를 붙인다 | `app/main.py` |
| `schemas` | 주고받는 값과 LLM 답의 모양 | `app/schemas/api.py`, `backend_data.py`, `llm_output.py`, `common.py` |
| `config.py` | `.env` 설정 | `app/config.py` |
| `domain.py` · `errors.py` | 신입 · 경력과 면접 종류 이름, 오류 코드 | `app/domain.py`, `app/errors.py` |
| `check_connections.py` | LLM · Whisper · 백엔드가 이어지는지 손으로 확인하는 도구 | `app/check_connections.py` |

- 블라인드는 Agent 에 없다. 백엔드가 자료를 줄 때 가린다(3.1 의 `agentconfig`).
- 실시간 이벤트는 그 방의 `LiveRoom` 이 붙어 있는 화면마다 바로 보낸다. 방의 상태가 메모리에만 있어 Agent 는 한 대만 띄운다.

---

## 5. 그림과 실제가 다를 수 있는 곳

| 항목 | 지금 상태 | 근거 |
| --- | --- | --- |
| 사내 LLM · Whisper 실제 호출 | 외부 모델로만 확인했다. 사내 모델은 사내에서 확인한다. 사내 LLM 은 동시에 부르면 잠기는데, 한 줄로 세우는 장치가 지금 Agent 에 없다 | `02-architecture.md` 4장 |
| Redis(백엔드의 토큰) | 구현은 있다. 실제 Redis 로 확인했는지는 문서에 없다(확인 필요) | 백엔드 `auth/service/RedisTokenStore` |
| 채용 시스템의 뷰 · 파일 API | 뷰 이름 · 칸 · API 모양은 가정이다. 기본 설정은 견본 | 백엔드 `docs/experienced-view.md`, `02-architecture.md` 3장 |
| Knox 메일 | 자리만 있다. 기본은 보내지 않는다 | 백엔드 `docs/mail.md` |
| AD SSO | 미구현. 개발용 로그인만 돈다 | 백엔드 `docs/auth.md` |
| 경력 첨부파일의 실제 글자 추출기 | 이 레포에 없다(견본 구현만). 사내 것을 옮겨 오기로 했다 | 백엔드 `AGENTS.md` 4장 |
| Knox Teams 음성 입력 | 미확정 | `02-architecture.md` 3장 |
