# 면접 지원 서비스 C4 구조도

> **2026-12-30**: agent 를 다른 팀이 만든 원본으로 바꿨다. 이 문서에서 agent 의 안쪽(폴더 · provider · Redis · `LLM_SERIAL` · 블라인드 규칙)과 agent 와 주고받는 경로는 그 앞의 모습이다. 지금 것은 [구조](../../02-architecture.md)와 [API 명세](../../03-api-contract.md) 18장을 본다.

> 다루는 것: 시스템 전체를 C4 모델의 세 단계(시스템 컨텍스트 → 컨테이너 → 컴포넌트)로 그린 그림과, 그림의 상자마다 맡은 일 · 코드 위치.
>
> 읽는 사람: 개발자. 업무 담당자는 1장(시스템 컨텍스트)과 2장(컨테이너)까지만 보아도 된다.
>
> 근거: `02-architecture.md`, 세 레포의 `docs/architecture.md` · `AGENTS.md`, 그리고 코드(`interview-backend-v2/src/main/java/com/interview/`, `interview-agent-v2/app/`, `interview-frontend-v2/src/`). 2026-12-21 의 코드 기준이고, 백엔드의 폴더와 컨트롤러 이름은 2026-12-23 의 폴더 나누기에 맞췄다.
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
| 사내 LLM | 요약 · 질문 · 꼬리 질문 · 리포트 생성. 기본 설정은 가짜 모델이고 실제 호출은 사내에서 확인한다 | 부르는 쪽: `interview-agent-v2/app/providers/`, 설정 `config/providers.yaml` |
| 사내 Whisper | 음성 → 글자(실시간, 면접 뒤 다시 받아 적기) | 부르는 쪽: `interview-agent-v2/app/providers/whisper_http.py` |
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
    ContainerDb(redis, "Redis", "Redis Sentinel. 설정으로 켠다", "백엔드의 refresh 토큰, Agent의 방 상태와 이벤트 중계")
    ContainerDb(fileStore, "첨부파일 저장소", "서버 폴더", "경력 첨부파일의 원본")
  }

  System_Ext(recruitSystem, "채용 시스템", "경력 지원자, 첨부파일, 일정")
  System_Ext(llm, "사내 LLM", "언어 모델")
  System_Ext(whisper, "사내 Whisper", "음성 인식 모델")
  System_Ext(knoxMail, "Knox 메일", "사내 메일. 연동 자리만 있음")

  Rel(admin, spa, "관리 화면을 쓴다", "HTTPS")
  Rel(interviewer, spa, "면접 화면을 쓴다", "HTTPS")
  Rel(spa, backend, "조회와 저장을 요청한다", "REST /api/v1, JWT")
  Rel(spa, agent, "음성을 보내고 이벤트를 받는다", "WebSocket /ws/v1/rooms, 방 입장권")
  Rel(backend, agent, "AI 작업을 요청한다", "REST /internal/v1 · /new_grad · /experienced, 서버 사이 키")
  Rel(agent, backend, "방 정보를 읽고 전사와 꼬리 질문 저장을 부탁한다. 사전 리포트 · 질문의 자료를 읽어 간다", "REST /internal/v1, 서버 사이 키")
  Rel(backend, oracle, "읽고 쓴다", "JPA 쓰기, MyBatis 조회")
  Rel(backend, redis, "refresh 토큰을 둔다", "Redis")
  Rel(backend, fileStore, "첨부파일 원본을 두고 읽는다", "파일")
  Rel(backend, recruitSystem, "지원자와 일정을 읽고 첨부파일을 받는다", "읽기 전용 뷰, 파일 API")
  Rel(backend, knoxMail, "리포트 메일을 보낸다", "미구현")
  Rel(agent, redis, "방 상태를 두고 이벤트를 중계한다", "Redis pub/sub")
  Rel(agent, llm, "글 생성을 요청한다", "HTTP, OpenAI 형식 가정")
  Rel(agent, whisper, "음성 인식을 요청한다", "HTTP")

  UpdateLayoutConfig($c4ShapeInRow="3", $c4BoundaryInRow="1")
```

| 요소 | 맡은 일 | 코드에서의 위치 |
| --- | --- | --- |
| 화면 SPA | 화면 표시, 마이크 수집(16kHz PCM16). 업무 규칙과 권한 판단은 하지 않는다. 백엔드 없이 도는 가짜 서버가 들어 있다 | `interview-frontend-v2/src/` (`features/`, `api/`, `router/`, `mocks/`), 마이크 `public/audio/pcm16-worklet.js` |
| 백엔드 API | DB 의 모든 읽기 · 쓰기, 로그인(JWT)과 권한, 신입 엑셀 파일 처리, 경력 지원자 · 일정 가져오기, 면접 방 · 리포트 · 메일의 상태, 오래 걸리는 AI 호출의 상태와 다시 시도. 모델 호출 · 프롬프트 · 음성 처리는 하지 않는다 | `interview-backend-v2/src/main/java/com/interview/`, 조회 SQL `src/main/resources/mapper/` |
| Agent 서비스 | 음성 인식, 받아 적은 말 다듬기, 화자 판정, 질문 맞추기, 사전 리포트 · 질문 · 꼬리 질문 · 리포트 생성, 블라인드 검사. DB 에 닿지 않고 사용자 인증도 하지 않는다(입장권 검증만) | `interview-agent-v2/app/`, 설정 `config/providers.yaml`, `config/blind_rules.yaml` |
| 업무 DB | 서비스의 모든 기록. 백엔드만 접근한다. 개발 · 로컬은 표 이름 앞에 `DEV_` 가 붙는다 | `interview-backend-v2/db/oracle/schema.sql`, `design-constraints.sql`, `docs/erd.md` |
| Redis | 백엔드: refresh 토큰(`app.token-store.type=redis` 일 때. 기본 구현은 메모리도 있다). Agent: 발화 번호, 마이크 잠금, 방 주인, 이벤트 · 명령 중계(메모리 구현도 있다). 실제 Redis 로는 검증하지 못했다(Agent `docs/architecture.md` 6장) | `auth/service/RedisTokenStore`, `interview-agent-v2/app/state/` |
| 첨부파일 저장소 | 경력 첨부파일 원본. DB 에는 넣지 않는다. 서버가 두 대면 같은 폴더를 보아야 한다 | `experienced/attachment/service/LocalAttachmentStore` (`app.experienced.attachment-dir`) |
| 채용 시스템 | 1장과 같다 | `experienced/sync/service/ViewExperiencedSource` |
| 사내 LLM · Whisper | 1장과 같다. Agent 만 부른다 | `interview-agent-v2/app/providers/` |
| Knox 메일 | 1장과 같다 | `mail/` |

통신 네 갈래를 한 번에 보면:

| 갈래 | 인증 | 내용 | API 명세(`03-api-contract.md`) |
| --- | --- | --- | --- |
| 화면 → 백엔드 | access 토큰(JWT) | 모든 조회 · 저장 | 2장, 7 ~ 17장 |
| 화면 → Agent | 백엔드가 발급한 방 입장권(JWT, 5분, 방 고정) | 음성 올리기, 실시간 이벤트 받기 | 3장 |
| 백엔드 → Agent | `X-Internal-Key`(18장 경로는 `X-API-Key`. 값은 같다) | 사전 리포트 · 질문 · 고른 것만 다시 만들기 · 질문 스타일별 글(`/new_grad/…` · `/experienced/…`), 리포트, 방 마무리, 상태 | 4장 · 18장 |
| Agent → 백엔드 | `X-Internal-Key`(18.3 조회는 `X-API-Key`) | 방 정보 읽기, 확정 전사 · 꼬리 질문 추천 · 다시 받아 적은 말 저장, 방에서 생긴 일, 사전 리포트 · 질문에 쓸 자료 조회(프롬프트 · 지원자 · 질문 유형 · JD · 생성 설정 · 질문 스타일) | 5장 · 18.3 |

- 음성만 화면에서 Agent 로 바로 간다(백엔드를 거치지 않는다). 이유는 `02-architecture.md` 1장.
- 신입 면접은 면접 방이 없어 "화면 → Agent" 와 "Agent → 백엔드" 갈래를 쓰지 않는다. 사전 리포트 · 질문 요청만 간다.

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
    Component(agentconfig, "agentconfig", "Spring MVC, JPA", "에이전트 관리. 면접 종류별 질문 유형과 생성, 꼬리 질문, 리포트 설정")
    Component(persona, "persona", "Spring MVC, JPA", "질문 스타일 관리")
    Component(newgrad, "newgrad", "Spring MVC, JPA, MyBatis, POI", "신입. 시즌, 지원자와 일정 파일, 조, 사전 리포트와 질문 만들기, 내 조 화면")
    Component(experienced, "experienced", "Spring MVC, JPA, MyBatis", "경력. 지원자와 일정 가져오기, 첨부파일, 사전 리포트와 질문, 면접 방, AI 리포트, 메일 작업")
    Component(briefing, "briefing", "Spring Scheduling", "신입 사전 리포트와 질문의 저녁 자동 생성")
    Component(systemstatus, "systemstatus", "Spring MVC", "시스템 상태와 AI 모델 보기. 읽기 전용")
    Component(agentClient, "agent", "RestTemplate", "Agent 호출 창구. HTTP 구현과 가짜 구현")
    Component(internal, "internal", "Servlet Filter, Controller", "서버 사이 키 검사와 새 Agent 가 읽는 조회")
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
  Rel(experienced, agentClient, "사전 리포트, 질문, 방 마무리, 리포트를 요청한다", "aiGenerationExecutor, aiJobExecutor")
  Rel(agentconfig, agentClient, "꼬리 질문 설정을 시험한다", "동기 호출")
  Rel(systemstatus, agentClient, "Agent 상태와 모델 목록을 읽는다", "health, stats")
  Rel(agentClient, agentSvc, "AI 작업을 요청한다", "REST /internal/v1 · /new_grad · /experienced, 서버 사이 키")

  Rel(agentSvc, internal, "방 정보 읽기와 저장을 부탁한다", "REST /internal/v1/rooms")
  Rel(internal, experienced, "키가 맞으면 콜백 컨트롤러로 넘긴다", "필터 체인")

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
| `agentconfig` | 에이전트 관리: 구분(신입 · 경력) × 유형 × 면접 종류마다 질문 유형, 질문 생성 설정, 꼬리 질문 추천 설정, 리포트 작성 설정. 면접 종류의 순서도 여기서 정한다 | `AgentConfigController`, `AgentConfigService`, `QuestionPrepService`, `FollowUpSettingService`, `ReportSettingService`, `Agent`, `InterviewType`, `Track`, `ApplicantSources` |
| `persona` | 질문 스타일(페르소나) 목록 · 추가 · 수정, 기본 다섯 가지 넣기, 사용 중 다섯 개 한도 | `PersonaController`, `PersonaService`, `Persona`, `PersonaInitializer`, `PersonaDefaults` |
| `newgrad` | 신입 공채: 채용 시즌, 지원자 파일 8종과 일정 파일 읽기(블라인드 열은 읽지 않음), 평가위원조, 사전 리포트 · 면접 종류별 리포트 · 질문 만들기와 다시 시도, 예약한 다시 만들기, 면접위원의 내 조 화면(물었음, 참석 · 접속 중) | 관리자: `NewGradApplicantController`, `NewGradQuestionController`, `NewGradScheduleController`, `NewGradSeasonController`, `NewGradApplicantService`, `NewGradScheduleService`, `ExcelNewGradFileReader`. 만들기: `NewGradGeneration`, `NewGradGenerationRunner`, `NewGradRegenPlanRunner`, `NewGradBriefFill`, `NewGradNightBatch`. 면접위원: `NewGradMyController`, `NewGradMyService`. 권한: `NewGradGrantSource` |
| `experienced` | 경력: 채용 시스템에서 지원자 · 일정 가져오기와 비교, 첨부파일 받기 · 글자 추출, 사전 리포트 · 질문 만들기, 면접 방(입장권, 시작 · 종료, 물었음, 꼬리 질문 채택), Agent 콜백 받기, 면접 뒤 AI 리포트 작업, 리포트 메일 작업 | 3.2 의 표 |
| `briefing` | 신입의 저녁 자동 생성(기본 21:00 ~ 06:00): 아직 만들지 않은 것을 면접일이 가까운 순서로, 정해진 동시 수만큼 접수 | `BriefingNightBatch`, `BriefingNightController`, `NightBatchSource` |
| `systemstatus` | 서비스 연결 상태, AI 리포트 작업 대기, 일별 면접 방 수, AI 모델 목록. 읽기 전용 | `SystemStatusController`, `SystemStatusService`, `AiModelController`, `AiModelService` |
| `agent` | Agent 를 부르는 한 곳. 요청 · 응답 모양(API 명세 4 · 18장)과 제한 시간. Agent 없이 개발할 때의 가짜 구현 | `AgentClient`, `HttpAgentClient`, `FakeAgentClient`, `dto/AgentDtos`, `dto/NewGradAgentDtos`, `dto/AgentLookupDtos` |
| `internal` | `/internal/v1/**` 의 서버 사이 키 검사(`X-Internal-Key` 또는 `X-API-Key`)와 새 Agent 가 사전 리포트 · 질문을 만들 때 읽는 조회 여섯(프롬프트 · 지원자 · 질문 유형 · JD · 생성 설정 · 질문 스타일). 방 콜백 컨트롤러는 `experienced` 에 있다 | `InternalKeyFilter`, `AgentLookupController` |
| `mail` | 메일을 보내는 창구. 무엇을 누구에게 보낼지와 발송 기록은 부르는 기능(`experienced.report.service.ExpMailWork`)이 정한다 | `MailSender`, `LogMailSender`, `KnoxMailSender`(자리), `MailMessage` |
| `common` | 모든 기능이 쓰는 바탕: 오류 응답, 목록 · 쪽 응답, 시각, 글자 ID 생성, JSON 변환기, 표 접두사(`DEV_`), AI 호출 스레드풀 `aiJobExecutor` · `aiGenerationExecutor`(사전 리포트 · 질문을 차례로 만든다), 접속 중 판정, 상태 확인(`/api/v1/health`). 기능 코드는 넣지 않는다 | `ApiException`, `web/GlobalExceptionHandler`, `web/PageResponse`, `Times`, `DatedIdGenerator`, `TablePrefixConfig`, `JobConfig`, `Presence`, `web/HealthController` |

그림에 넣지 않은 패키지:

| 패키지 | 맡은 일 | 코드에서의 위치 |
| --- | --- | --- |
| `apidocs` | API 문서 화면(Swagger UI) 설정. 켜져 있을 때만 뜬다 | `ApiDocsConfig` |
| `seed` | local 프로파일의 견본 데이터 넣기 | `LocalSeedRunner` |
| `scheduler` | 주기 작업 11개의 목록: 언제 도는지와 서버 두 대일 때의 잠금. 하는 일은 기능 쪽에 있다 | `Schedules` |

- 모든 기능 패키지가 `common` 을 쓰고, 화면에서 오는 요청은 모두 `auth` 의 JWT 검사를 거친다. 선이 너무 많아져 그림에는 그리지 않았다.
- `persona` 패키지는 `agent` 패키지의 요청 타입(`AgentDtos`)만 가져다 쓴다(`PersonaParts`: 질문 스타일을 Agent 요청에 싣는 모양으로 바꾼다). Agent 를 직접 부르지는 않아 선을 그리지 않았다.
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
    Component(callbackApi, "Agent 콜백", "ExpInternalRoomController, ExpRoomCallbacks", "방 정보 주기, 전사와 추천 저장, 다시 받아 적은 말로 교체")
    Component(sync, "가져오기", "ExperiencedSyncService, ExpImporter, ExpAutoSync", "지원자 정보 받기와 면접 일정 받기. 단추와 매일 19:30")
    Component(source, "채용 시스템 통로", "ExperiencedSource", "견본 구현과 뷰 구현을 설정으로 고른다")
    Component(attachments, "첨부파일", "ExpAttachments, AttachmentExtractor", "원본 받기, 글자 추출, 멈춘 작업 되돌리기")
    Component(schedules, "면접 일정", "ExpInterviewSchedules, ExpSchedule", "일정과 면접위원 갱신, 에이전트 맞추기")
    Component(generation, "사전 리포트와 질문 만들기", "ExpGeneration, ExpAutoGeneration", "상태와 다시 시도를 표에 두고 만든다")
    Component(reportWork, "면접 뒤 AI 리포트", "ExpReportWork", "PENDING 줄을 가져가 리포트를 만든다. 다시 시도 포함")
    Component(mailWork, "리포트 메일", "ExpMailWork", "보정본 리포트가 저장되면 면접위원마다 보낸다")
    Component(access, "방 권한", "ExpRoomAccess", "그 면접의 면접위원만 통과")
  }

  Rel(spa, adminApi, "경력 관리 화면", "REST /api/v1/experienced")
  Rel(spa, myApi, "내 면접 화면", "REST /api/v1/me/experienced")
  Rel(spa, roomApi, "면접 방 화면", "REST /api/v1/interviews, /rooms")
  Rel(agentSvc, callbackApi, "방 정보 읽기와 저장 부탁", "REST /internal/v1/rooms")

  Rel(adminApi, sync, "지원자 정보 가져오기를 시작한다", "POST /applicant-sync")
  Rel(adminApi, generation, "다시 만들기를 접수한다", "메서드 호출")
  Rel(sync, source, "지원자와 일정을 읽는다", "인터페이스")
  Rel(source, recruitSystem, "뷰를 읽고 파일을 받는다", "뷰 전용 연결, 파일 API")
  Rel(sync, attachments, "첨부파일 받기와 추출을 맡긴다", "추출 전용 스레드풀")
  Rel(sync, schedules, "받은 일정으로 갱신한다", "메서드 호출")
  Rel(attachments, fileStore, "원본을 둔다", "AttachmentStore")
  Rel(attachments, generation, "추출이 끝나면 만들기를 시작한다", "ExpAutoGeneration")
  Rel(generation, agentSvc, "사전 리포트, 질문, 말투 바꾸기를 요청한다", "AgentClient")
  Rel(roomApi, access, "면접위원인지 확인한다", "메서드 호출")
  Rel(myApi, access, "면접위원인지 확인한다", "메서드 호출")
  Rel(roomApi, reportWork, "방을 끝내면 리포트 줄을 넣는다", "PENDING")
  Rel(callbackApi, reportWork, "다시 받아 적은 말이 오면 리포트를 다시 만들게 한다", "PENDING")
  Rel(reportWork, agentSvc, "방 마무리와 리포트를 요청한다", "AgentClient")
  Rel(reportWork, mailWork, "보정본 리포트 저장 뒤 메일을 맡긴다", "메서드 호출")
  Rel(generation, oracle, "리포트와 질문 묶음을 쓴다", "JPA")
  Rel(reportWork, oracle, "리포트 줄의 상태를 고친다", "JPA")
  Rel(callbackApi, oracle, "전사와 추천을 쓴다", "JPA")

  UpdateLayoutConfig($c4ShapeInRow="4", $c4BoundaryInRow="1")
```

| 요소 | 맡은 일 | 코드에서의 위치(`experienced/`) |
| --- | --- | --- |
| 관리자 API | 지원자 · 질문 · 면접 일정 · AI 리포트 목록, 지원자 한 명, 사전 리포트 · 질문 다시 만들기, 첨부파일 다시 추출. 관리자 전용 | `ExperiencedApplicantController`, `ExperiencedSyncController`, `ExperiencedScheduleController`, `ExperiencedApplicantService`, `ExperiencedScheduleService`, 조회 매퍼 `Experienced*QueryMapper` + `resources/mapper/experienced/` |
| 면접위원 API | 내 면접 목록 · 하나(사전 리포트, 질문, 리포트, 대화 기록), 면접 종류 코드 + 지원자 번호로 면접 키 찾기, 접속 중 알리기 | `ExperiencedMyController`, `ExperiencedMyService`, `ExperiencedMyQueryMapper` |
| 면접 방 API | 방 열기(참석 남기기), 입장권 발급(JWT 5분 + Agent 주소), 시작 · 종료, 면접위원마다의 질문 목록 · 물었음 · 꼬리 질문 채택 | `ExpRoomController`, `ExpRoomService`, `ExpRoomQuestions` |
| Agent 콜백 | Agent 가 부르는 내부 API: 방 정보(context), 확정 전사 저장, 꼬리 질문 추천 저장, 다시 받아 적은 말로 전체 교체, 방에서 생긴 일(events) | `ExpInternalRoomController`, `ExpRoomCallbacks` (인증은 `internal/InternalKeyFilter`) |
| 가져오기 | 지원자 정보 받기(없으면 새로, 달라졌으면 지우고 새로)와 면접 일정 받기. 둘은 따로 성공 · 실패하고 기록이 남는다. 관리자 단추와 매일 19:30 자동 | `ExperiencedSyncService`, `ExpImporter`, `ExpAutoSync`, `ExpCompare`, `ExpImports` |
| 채용 시스템 통로 | 지원자 · 일정을 읽는 교체 지점. `app.experienced.source=fake\|view` | `ExperiencedSource`, `FakeExperiencedSource`, `ViewExperiencedSource`, `ExperiencedViewDb`, `ExperiencedViewQueryMapper`, `ExperiencedFileApiClient`, `ExperiencedSourceGuard` |
| 첨부파일 | 원본을 받아 저장소에 두고 글자를 뽑는다. 실제 추출기는 이 레포에 없고 견본 구현만 있다 | `ExpAttachments`, `AttachmentStore`(`LocalAttachmentStore`), `AttachmentExtractor`(`FakeAttachmentExtractor`), `ExpExtractRecovery` |
| 면접 일정 | 일정 한 줄이 면접 하나(면접 키 `EIV…`). 가져올 때마다 일정 · 면접위원을 갱신하고 유형 + 면접 종류 코드로 에이전트를 맞춘다 | `ExpInterviewSchedules`, `ExpSchedule`, `ExpInterviewSchedule`, `ExpInterviewScheduleInterviewer` |
| 사전 리포트와 질문 만들기 | 학력 · 경력 요약(지원자마다 한 번) → 면접 종류마다 사전 리포트(핵심 이력 · 확인할 점) → 질문(질문 스타일마다 말투만 바꾼 글 포함). 2026-12-24 부터 새 Agent 경로다. 상태 · 다시 시도를 자기 표에 둔다 | `ExpGeneration`, `ExpGenerationRunner`, `ExpAutoGeneration`, `ExpBrief`, `ExpQuestions`, `ExpJobDescriptions` |
| 면접 뒤 AI 리포트 | 방을 끝내면 생기는 리포트 줄을 가져가 방 마무리 → 리포트(실시간 전사 기준) → 다시 받아 적은 말이 오면 보정본 리포트. 실패하면 다시 시도 | `ExpReportWork`, `ExpInterviewReport` |
| 리포트 메일 | 보정본 리포트가 저장되면 면접위원마다 발송 줄을 넣고 보낸다(메일이 켜져 있을 때) | `ExpMailWork`, `ExpMailDelivery` |
| 방 권한 | 그 면접(일정)의 면접위원만 통과. 관리자도 면접위원이 아니면 403 | `ExpRoomAccess` |

---

## 4. 컴포넌트 - Agent 서비스 (3단계)

폴더 하나가 기능 하나다. 위치는 모두 `interview-agent-v2/app/` 아래다. 의존 방향은 `api` · `live` → `graphs` → `prompts` · `providers` · `blind` 이고, 아래 폴더가 위 폴더를 가져다 쓰지 않는다.

```mermaid
C4Component
  title 컴포넌트 - Agent 서비스 (app 폴더)

  Container(backend, "백엔드 API", "Spring Boot", "기록의 주인")
  Container(spa, "화면 SPA", "Vue 3", "면접 방 화면")
  ContainerDb(redis, "Redis", "설정으로 켠다", "방 상태, 이벤트 중계")
  System_Ext(llm, "사내 LLM", "언어 모델")
  System_Ext(whisper, "사내 Whisper", "음성 인식 모델")

  Container_Boundary(agent, "Agent 서비스  app") {
    Component(api, "api", "FastAPI router", "내부 REST. 키 검사와 오류 형식")
    Component(live, "live", "WebSocket, asyncio", "방 파이프라인. 입장권 검증, 꼬리 질문 시점, 면접 뒤 다시 받아 적기")
    Component(graphs, "graphs", "LangGraph", "AI 작업 그래프 4종과 GraphRunner")
    Component(dsagent, "dsagent", "FastAPI router, LangGraph", "사전 리포트 · 질문(/new_grad · /experienced). 자료는 백엔드에서 읽는다")
    Component(prompts, "prompts", "Python", "작업별 지시문")
    Component(providers, "providers", "httpx", "모델 창구. 동시 수 제한, 제한 시간, 재시도, 차단기, 대신 쓸 모델")
    Component(blind, "blind", "규칙 필터", "금지 항목. 사전 리포트 · 질문의 입력을 거르고, 면접 중 · 면접 뒤 리포트의 출력을 검사한다")
    Component(audio, "audio", "numpy", "말소리 구간 자르기와 방 음성 보관")
    Component(speaker, "speaker", "판정 체인", "면접관과 지원자 가운데 누가 말했는지 판정")
    Component(matching, "matching", "TF-IDF, 임베딩", "준비된 질문과 한 말의 유사도")
    Component(state, "state", "memory 또는 redis", "방 상태와 이벤트, 명령 중계")
    Component(backendClient, "backend", "httpx", "백엔드 호출과 저장 재시도 큐")
  }

  Rel(backend, api, "AI 작업을 요청한다", "REST /internal/v1, X-Internal-Key")
  Rel(backend, dsagent, "사전 리포트 · 질문을 요청한다", "REST /new_grad · /experienced, X-API-Key")
  Rel(dsagent, backend, "지원자 · 질문 유형 · JD · 설정 · 질문 스타일을 읽는다", "REST /internal/v1, X-API-Key")
  Rel(spa, live, "음성을 보내고 이벤트를 받는다", "WebSocket /ws/v1/rooms, 입장권")

  Rel(api, graphs, "리포트 · 평가를 만든다", "GraphRunner")
  Rel(api, live, "방을 마무리한다", "RoomManager.finalize")
  Rel(live, audio, "음성을 모으고 말소리 구간으로 자른다", "AudioStore, SpeechChunker")
  Rel(live, providers, "잘린 음성을 글자로 바꾼다", "STTProvider")
  Rel(live, graphs, "문장을 다듬고 꼬리 질문을 만든다", "GraphRunner")
  Rel(live, speaker, "화자를 판정한다", "SpeakerChain")
  Rel(live, matching, "면접관 말을 준비된 질문과 맞춘다", "QuestionMatcher")
  Rel(live, state, "발화 번호, 마이크 잠금, 이벤트 방송", "RoomStateStore, EventBus")
  Rel(live, backendClient, "방 정보를 읽고 저장을 맡긴다", "BackendClient, BackendOutbox")
  Rel(graphs, prompts, "지시문을 만든다", "build 함수")
  Rel(graphs, providers, "모델을 부른다", "LLMProvider")
  Rel(graphs, blind, "출력을 검사한다", "BlindFilter")
  Rel(dsagent, blind, "받은 지원자 자료를 거른다", "BlindFilter")
  Rel(graphs, matching, "겹치는 질문을 뺀다", "유사도")
  Rel(speaker, providers, "규칙으로 못 정하면 모델에 묻는다", "LlmJudge")
  Rel(speaker, matching, "질문과 맞는 말이면 면접관으로 본다", "QuestionMatchJudge")
  Rel(matching, providers, "임베딩을 쓴다. 설정했을 때", "EmbeddingProvider")

  Rel(providers, llm, "글 생성을 요청한다", "HTTP, OpenAI 형식 가정")
  Rel(providers, whisper, "음성 인식을 요청한다", "HTTP")
  Rel(state, redis, "방 상태를 두고 이벤트를 중계한다", "INCR, SET NX, pub/sub")
  Rel(backendClient, backend, "전사, 꼬리 질문, 다시 받아 적은 말 저장", "REST /internal/v1/rooms, X-Internal-Key")

  UpdateLayoutConfig($c4ShapeInRow="4", $c4BoundaryInRow="1")
```

| 요소(폴더) | 맡은 일 | 코드에서의 위치(주요 타입 · 파일) |
| --- | --- | --- |
| `api` | 백엔드가 부르는 내부 REST: `POST /internal/v1/reports`, `/evaluations`(백엔드는 2026-12-06 부터 부르지 않음), `/follow-ups/test`, `/rooms/{roomId}/finalize`, `/blind/check`, `GET /internal/v1/stats`, `GET /health`. 상태가 없다 | `api/internal.py`(`router`, `health_router`), `api/errors.py`(`ApiError`) |
| `live` | 면접 방 하나의 실시간 처리: WebSocket 받기와 입장권 검증, 음성 → 임시 글자 → 다듬기 + 화자 판정 → 확정 전사 → 질문 맞추기 → 저장 → 꼬리 질문. 방 마무리와 면접 뒤 다시 받아 적기(사후 STT) | `live/ws.py`, `ticket.py`, `manager.py`(`RoomManager`), `session.py`(`RoomSession`), `hub.py`(`LocalHub`), `followups.py`(`FollowUpScheduler`), `post_stt.py` |
| `graphs` | LangGraph 그래프 4종(사전 리포트 · 질문은 2026-12-24 부터 `dsagent` 가 만든다. `/new_grad/…` · `/experienced/…`): 문장 다듬기(refine), 면접 중 꼬리 질문(followup), 평가(evaluation), 리포트(report). `api` 와 `live` 는 `GraphRunner` 만 부른다 | `graphs/runner.py`(`GraphRunner`), `refine.py`, `followup.py`, `evaluation.py`, `report.py`, `structured.py`(`call_structured`) |
| `prompts` | 작업별 지시문(작업 이름 · 판). 입력은 `tag()` 로 감싼다 | `prompts/live.py`, `report.py`, `evaluation.py`, `common.py`(사전 리포트 · 질문 · 면접 뒤 리포트의 지시문은 백엔드의 프롬프트 표가 먼저이고, 없으면 레포 맨 위 `prompts/` 폴더) |
| `providers` | 모델을 부르는 유일한 길. 역할별 모델(빠른 LLM · 품질 LLM · 실시간 STT · 사후 STT · 임베딩)을 설정 파일로 고른다. 프로세스 전역 동시 호출 제한, 제한 시간, 재시도, 연속 실패 차단기, 대신 쓸 모델, 키 여러 개 돌려 쓰기, LLM 을 한 번에 하나만 부르는 문(`LLM_SERIAL`. 서버가 여럿이면 Redis 잠금)과 호출 간 최소 간격(`LLM_MIN_INTERVAL_S`). 기본은 가짜 구현 | `providers/base.py`(`LLMProvider`, `STTProvider`, `EmbeddingProvider`), `registry.py`(`ProviderSet`), `openai_compatible.py`, `openai_http.py`, `whisper_http.py`, `failover.py`, `keypool.py`, `serial.py`, `stt_filter.py`, `fake_llm.py`, `fake_stt.py` |
| `blind` | 금지 항목(성별, 가족 등) 규칙. 모델이 낸 글을 내보내기 전에 검사한다(면접 중 꼬리 질문, 면접 뒤 리포트). 사전 리포트 · 질문(`dsagent`)은 지원자 자료를 받을 때 거르고(2026-12-29. `dsagent/blind_guard.py`) 만든 글은 검사하지 않는다 | `blind/filter.py`(`BlindFilter`), `rules.py`(`BlindRules`), 규칙 `config/blind_rules.yaml` |
| `audio` | 말소리 구간 찾기(VAD), 청크로 자르기, 방 전체 음성 보관(기본은 메모리. 파일 저장 구현은 꺼져 있다) | `audio/chunker.py`(`SpeechChunker`), `vad.py`(`EnergyVad`), `store.py`(`AudioStore`, `MemoryAudioStore`, `FileAudioStore`) |
| `speaker` | 화자 판정 체인: 사람이 지정한 값 → 채널 → 질문과 맞는가 → 규칙 → 모델 순으로 묻는다(순서는 설정) | `speaker/chain.py`(`SpeakerChain`, `ManualJudge`, `ChannelJudge`, `QuestionMatchJudge`, `LlmJudge`), `rules.py`(`RuleJudge`) |
| `matching` | 면접관이 한 말과 준비된 질문 · 제안한 꼬리 질문의 유사도, 겹치는 질문 찾기 | `matching/matcher.py`(`QuestionMatcher`), `tfidf.py`(`NgramTfidfIndex`) |
| `state` | 여러 인스턴스가 같아야 하는 값(발화 번호, 마이크 잠금, 방 주인)과 이벤트 · 명령 중계. 메모리 구현과 Redis 구현 | `state/room_store.py`(`RoomStateStore`), `event_bus.py`(`EventBus`), `factory.py` |
| `backend` | 백엔드 내부 API 호출(방 정보 읽기, 전사 · 꼬리 질문 · 다시 받아 적은 말 저장, 방에서 생긴 일)과 실패 때 다시 보내는 큐. 가짜 구현이 기본값 | `backend/client.py`(`BackendClient`, `HttpBackendClient`, `FakeBackendClient`), `outbox.py`(`BackendOutbox`) |

그림에 넣지 않은 것:

| 폴더 · 파일 | 맡은 일 | 코드에서의 위치 |
| --- | --- | --- |
| `container.py` | 위의 객체를 한 곳에서 조립한다 | `app/container.py`(`Container`) |
| `main.py` | FastAPI 앱을 만들고 라우터 여섯(상태 확인, 내부 REST, WebSocket, 신입 · 경력의 새 Agent, 학력 · 경력 요약)을 붙인다 | `app/main.py` |
| `schemas` | API 명세의 타입(JSON 은 camelCase) | `app/schemas/internal.py`, `backend.py`, `ws.py`, `common.py`, `report.py` |
| `settings` | 섹션별 설정(환경변수) | `app/settings/sections.py` |
| `demo` | 가짜 구현이 쓰는 대본 · 견본 · 합성 음성 | `app/demo/` |

- `live` 도 `BlindFilter` 를 받아 쓴다(`live/deps.py` 의 `LiveDeps.blind`). 선을 줄이려고 그림에는 `graphs` → `blind` 만 그렸다.
- 실시간 이벤트는 `live` 의 방 주인 인스턴스 → `state` 의 `EventBus` → 각 인스턴스의 `LocalHub` → 화면 순으로 간다.

---

## 5. 그림과 실제가 다를 수 있는 곳

| 항목 | 지금 상태 | 근거 |
| --- | --- | --- |
| 사내 LLM · Whisper 실제 호출 | 가짜 구현으로만 확인했다. 실제 호출은 사내에서 확인한다 | Agent `AGENTS.md` 9장 |
| Redis | 구현은 있으나 실제 Redis 로 검증하지 못했다 | Agent `docs/architecture.md` 6장 |
| 채용 시스템의 뷰 · 파일 API | 뷰 이름 · 칸 · API 모양은 가정이다. 기본 설정은 견본 | 백엔드 `docs/experienced-view.md`, `02-architecture.md` 3장 |
| Knox 메일 | 자리만 있다. 기본은 보내지 않는다 | 백엔드 `docs/mail.md` |
| AD SSO | 미구현. 개발용 로그인만 돈다 | 백엔드 `docs/auth.md` |
| 경력 첨부파일의 실제 글자 추출기 | 이 레포에 없다(견본 구현만). 사내 것을 옮겨 오기로 했다 | 백엔드 `AGENTS.md` 4장 |
| Knox Teams 음성 입력 | 미확정 | `02-architecture.md` 3장 |
