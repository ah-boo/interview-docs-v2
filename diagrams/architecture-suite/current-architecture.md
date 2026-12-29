# 현재 구조 (구현된 그대로)

> 다루는 것: 면접 지원 서비스의 세 서비스(화면 · 백엔드 · Agent)가 **지금 코드로 어떻게 만들어져 있는가**. 목표 설계나 개선 제안, 평가는 담지 않는다.
>
> 읽는 사람: 개발자와 현업 담당자. 코드 이름 옆에 하는 일을 함께 적었다.

## 0. 이 문서의 기준

| 항목 | 값 |
| --- | --- |
| 살펴본 날 | 2026-12-21. 백엔드의 폴더와 클래스 자리는 2026-12-23 의 폴더 나누기에 맞춰 고쳤다 |
| `interview-backend-v2` | HEAD `3937ae8`. 추적되지 않는 폴더 `build-check/` 가 하나 있다(그 밖의 변경 없음) |
| `interview-agent-v2` | HEAD `3b1b57a`. 변경 없음 |
| `interview-docs-v2` | HEAD `31d9b1d` |
| `interview-frontend-v2` | HEAD `729ad1d`. 변경 없음(파일을 읽은 뒤에 판을 확인했다. 읽는 동안 다른 작업의 커밋이 진행 중이었다) |
| 원격 저장소 주소 | 적지 않음(공개 문서) |

근거의 종류를 줄마다 적는다.

| 표시 | 뜻 |
| --- | --- |
| **[코드]** | 코드 · 설정 파일에서 직접 본 것 |
| **[문서]** | 레포의 문서에 적혀 있는 것(코드로 다시 확인하지 않은 것) |
| **[추정]** | 코드와 문서를 이어서 판단한 것 |
| **[모름]** | 레포에 근거가 없는 것. 사내 운영 환경에서 확인해야 한다 |

살펴본 범위: 세 레포의 `AGENTS.md` · `docs/architecture.md`, 공통 문서 `02-architecture.md` · `03-api-contract.md` · `01-scope.md`, 백엔드 `build.gradle` · `application*.yml` · `@Scheduled` 로 도는 일 전부 · 패키지 사이의 `import`, Agent `app/api/internal.py` · `app/live/ws.py` · `app/backend/client.py` · `app/graphs/report.py` · `config/providers.yaml`, 프론트 `src/api/http.js` · `src/features/room/room-socket.js`. 그 밖의 파일은 읽지 않았다. 읽지 않은 곳에 무엇이 "없다"고 말하지 않는다.

그림은 [diagrams.md](diagrams.md), 이미 내려진 결정의 기록은 [decisions/](decisions/) 에 있다.

## 1. 한눈에

- 서비스는 셋이다. **화면**(`interview-frontend-v2`, Vue 3), **백엔드**(`interview-backend-v2`, Java 8 · Spring Boot 2.7.5), **Agent**(`interview-agent-v2`, Python · FastAPI · LangGraph).
- **DB 에 쓰는 것은 백엔드뿐**이다. Agent 는 DB 에 닿지 않고, 저장할 것은 백엔드의 내부 API 로 보낸다.
- **AI(모델 호출 · 지시문 · 음성 처리)는 Agent 만** 한다.
- 화면은 백엔드에 REST 로, **면접 방의 음성과 실시간 이벤트만 Agent 에 WebSocket 으로 직접** 붙는다.
- 두 흐름이 있다. **신입**(대면 · 조 단위. 면접 방과 녹음이 없다)과 **경력**(화상 · 한 명씩. 면접 방, 받아 적기, 면접 뒤 AI 리포트가 있다).

## 2. 사람과 바깥 시스템

| 누구 · 무엇 | 하는 일 | 근거 |
| --- | --- | --- |
| 관리자(채용 담당자) | 신입 지원자 · 일정 파일 올리기, 경력 지원자 불러오기, 에이전트 · 질문 스타일 · 권한 관리 | **[문서]** frontend `docs/architecture.md` "화면의 묶음" |
| 면접위원 | 사전 리포트 · 질문 읽기, 경력 면접 방 진행, 면접 뒤 AI 리포트 보기 | **[문서]** 같은 곳 |
| 채용 시스템(경력) | 지원자 정보 · 첨부파일 · 면접 일정의 원천. 읽기 전용 뷰와 파일 API 로 읽는다. 뷰 · 칸 · API 의 모양은 아직 지어낸 것 | **[코드]** backend `experienced/sync/service/ViewExperiencedSource` · `ExperiencedViewDb` · `ExperiencedFileApiClient`, `application.yml` 의 `app.experienced.view.*` · `EXP_FILE_API_URL`. **[문서]** backend `docs/experienced-view.md` |
| 사내 사람 · 부서 표(`USERS` · `DEPARTMENT`) | 이름 · 부서 · 메일 주소를 읽는다(읽기만) | **[문서]** backend `AGENTS.md` 4장 `user.service.PersonDirectory`(`app.hr.mode`) |
| 사내 LLM, Whisper | 요약 · 질문 · 리포트 생성, 음성 받아 적기. 레포의 기본 설정은 가짜 구현(`impl: fake`) | **[코드]** agent `config/providers.yaml`, `app/providers/` |
| 사내 메일(Knox) | 리포트 메일 보내기. 구현은 자리만 있고 기본은 끔 | **[코드]** `application.yml` `MAIL_MODE:off`. **[문서]** backend `docs/mail.md` |
| 로그인(AD SSO) | 사내 로그인. 아직 구현되지 않음(개발용 로그인만 있다) | **[문서]** backend `docs/architecture.md` 3장 `AdSsoAuthProvider`(미구현) |

## 3. 세 서비스와 경계

| 서비스 | 맡는 것 | 맡지 않는 것 | 근거 |
| --- | --- | --- | --- |
| 화면 `interview-frontend-v2` | 화면, 마이크 수집(16kHz PCM16), 표시. 서버 상태를 전역에 쌓지 않고 열 때 읽고 다시 읽는다 | 업무 규칙, 권한 판단(실제 검사는 백엔드) | **[문서]** frontend `docs/architecture.md`. **[코드]** `src/api/http.js`, `src/features/room/room-socket.js`, `public/audio/pcm16-worklet.js` |
| 백엔드 `interview-backend-v2` | DB 의 모든 읽기 · 쓰기, 인증 · 권한, 엑셀 처리, 신입 시즌 · 조, 경력 면접 방 · 리포트 · 메일의 상태, 주기 작업 | 모델 호출, 지시문, 음성 처리 | **[문서]** docs `02-architecture.md` 1장, backend `AGENTS.md` 9장 |
| Agent `interview-agent-v2` | 받아 적기(STT), 문장 다듬기, 화자 판정, 질문 맞추기, 요약 · 질문 · 꼬리 질문 · 리포트 생성, 블라인드 검사 | DB 접근, 사용자 인증(방 입장권 검증만) | **[문서]** agent `AGENTS.md` 2장. **[코드]** `app/api/internal.py`, `app/live/ws.py` |

### 3.1 백엔드의 안쪽 (업무 → 계층)

업무 폴더(기능 패키지) 아래를 계층 폴더(`controller` · `service` · `repository` · `mapper` · `entity` · `dto`)로 나눈다(2026-12-23). 큰 두 패키지 `experienced` · `newgrad` 는 그 사이에 업무 폴더가 한 단계 더 있다(예: `experienced/schedule/controller/`). 파일이 없는 폴더는 만들지 않는다. 이 규칙은 테스트 `tools/PackageStructureTest` 가 검사해, 어기면 빌드가 실패한다. **[문서]** backend `AGENTS.md` 3장. 실제 폴더는 `src/main/java/com/interview/` 아래 15개다 **[코드]**.

`experienced` 의 업무 폴더: `applicant` · `attachment` · `sync` · `schedule` · `generation` · `room` · `report` · `my` · `common`. `newgrad`: `applicant` · `season` · `schedule` · `generation` · `my` · `common`. `agentconfig` · `auth` · `persona` · `systemstatus` · `user` 는 바로 아래에 계층 폴더를 둔다. 나머지 패키지는 작거나 공통이라 나누지 않았다.

| 패키지 | 하는 일 |
| --- | --- |
| `newgrad` | 관리자 > 신입: 채용 시즌, 지원자 · 일정 파일, 조, 사전 리포트 · 질문 만들기, 면접위원의 조 화면 |
| `experienced` | 관리자 > 경력: 채용 시스템에서 불러오기, 첨부파일, 일정, 사전 리포트 · 질문, 면접 방, Agent 콜백, 면접 뒤 AI 리포트, 리포트 메일 |
| `agentconfig` | 에이전트 관리(면접 종류마다 질문 유형, 생성 설정, 꼬리 질문 추천, 리포트 작성 설정) |
| `persona` | 질문 스타일(페르소나) |
| `briefing` | 신입 질문 · 사전 리포트의 저녁 자동 생성 |
| `agent` | Agent 를 부르는 창구(`AgentClient`: 실제 HTTP · 가짜) |
| `internal` | Agent 가 백엔드를 부를 때의 인증(`X-Internal-Key` 또는 `X-API-Key`)과 새 Agent 가 읽는 조회(`AgentLookupController`) |
| `auth` · `user` | 로그인 · 토큰 · 보안 설정 / 사람 정보 · 권한 |
| `mail` | 메일 보내는 곳(끔 · 로그 · Knox) |
| `systemstatus` | 시스템 상태 · AI 모델 보기(읽기 전용) |
| `common` | 오류 · 목록 응답, 시각, JSON 변환, 표 접두사, AI 작업 스레드풀(`JobConfig`) |
| `scheduler` | 주기 작업 11개의 목록(언제 도는지와 잠금). 하는 일은 기능 쪽에 있다 |
| `apidocs` · `seed` | API 문서 화면 설정 / 로컬 견본 데이터 |

패키지 사이의 의존은 [diagrams.md](diagrams.md) 2번 그림에 있다(`import` 문에서 뽑은 것).

- 엔티티끼리는 JPA 연관(`@ManyToOne`)을 걸지 않고 id 로만 가리킨다. **[문서]** backend `AGENTS.md` 2장
- 쓰기는 JPA, 여러 표를 묶는 조회는 MyBatis XML 매퍼다. 매퍼 XML 은 `src/main/resources/mapper/experienced/` 4개, `mapper/newgrad/` 4개, 채용 시스템 뷰용은 `recruit-view/` 에 따로 있다. **[코드]** → [결정 0001](decisions/0001-jpa-write-mybatis-read.md)
- 문서와 코드가 다른 곳 하나: `AGENTS.md` 는 `common` 에 기능 코드를 넣지 않는다고 하지만, `common/web/HealthController` 가 `agent.AgentClient` 를 가져다 쓴다. **[코드]** (사실만 적는다)

### 3.2 Agent 의 안쪽

기능 단위 폴더다. 객체는 `app/container.py` 한 곳에서 조립한다. 의존 방향은 `api` · `live` → `graphs` → `prompts` · `providers` · `blind`. **[문서]** agent `AGENTS.md` 3장

| 폴더 | 하는 일 |
| --- | --- |
| `app/api/` | 백엔드가 부르는 내부 REST |
| `app/live/` | 면접 방의 WebSocket, 방 파이프라인, 꼬리 질문 시점, 면접 뒤 다시 받아 적기 |
| `app/dsagent/` | 새 Agent 에서 들여온 사전 리포트 · 질문과, 우리가 더한 학력 · 경력 요약 |
| `app/graphs/` · `app/prompts/` | LangGraph 그래프(다듬기, 꼬리 질문, 평가, 면접 뒤 리포트)와 지시문 |
| `app/providers/` | 모델 창구(LLM · STT), 동시 호출 제한 · 차단기 · 대신 쓸 모델 · LLM 을 한 번에 하나만, 정한 간격을 두고 부르는 문(`LLM_SERIAL` · `LLM_MIN_INTERVAL_S`) |
| `app/blind/` | 금지 항목 규칙과 필터 |
| `app/audio/` · `app/speaker/` · `app/matching/` | 말소리 구간 자르기 · 음성 보관 / 화자 판정 / 질문 유사도 |
| `app/state/` | 방 상태와 이벤트 중계(메모리 또는 Redis) |
| `app/backend/` | 백엔드 호출과 다시 시도 큐 |

### 3.3 화면의 안쪽

`features/<기능>/` 의 화면 → `api/index.js` → `api/http.js` → 백엔드(또는 가짜 서버 `mocks/server.js`). 면접 방만 `features/room/room-socket.js` 로 Agent 에 붙는다. **[문서]** frontend `docs/architecture.md` "층". `VITE_API_MODE` 의 기본값은 `mock` 이다 **[코드]** `src/api/http.js`.

## 4. 데이터의 주인

| 데이터 | 주인 | 어디에 | 근거 |
| --- | --- | --- | --- |
| 지원자, 일정, 사전 리포트, 질문, 면접 방, 받아 적은 말, AI 리포트, 메일 발송 기록, 권한, 에이전트 설정 | 백엔드 | Oracle(운영). 로컬 · 테스트는 H2 Oracle 호환 모드. 정본은 `db/oracle/schema.sql` · `db/oracle/design-constraints.sql` | **[문서]** backend `AGENTS.md` 1 · 2장. **[코드]** `build.gradle`(`ojdbc8`, `h2`) |
| 로그인 refresh 토큰 | 백엔드 | 메모리 또는 Redis(`app.token-store.type`). 운영 설정은 Redis Sentinel | **[코드]** `application.yml`, `application-prod.yml` |
| 경력 첨부파일 원본 | 백엔드 | 서버의 폴더 하나(`app.experienced.attachment-dir`). DB 에 넣지 않는다 | **[문서]** backend `AGENTS.md` 4장 `AttachmentStore` |
| 진행 중인 방의 상태(발화 번호, 마이크 잠금, 방 주인) | Agent | 메모리 또는 Redis(`ia:room:{id}:*`) | **[문서]** agent `docs/architecture.md` 6장 |
| 방의 음성과 대화 문맥 | Agent | 방을 맡은 인스턴스의 메모리. 기본 설정은 디스크에 쓰지 않는다(`retention = MEMORY_ONLY`) | **[코드]** agent `app/settings/sections.py`. **[문서]** agent `AGENTS.md` 2장 |
| 지원자 원본 정보(경력) | 채용 시스템 | 백엔드가 읽어 와 자기 표에 저장한다 | **[문서]** backend `docs/architecture.md` 5장 |
| 사람 이름 · 부서 · 메일 | 사내 표 | 백엔드는 녹스아이디만 저장하고 나머지는 읽어서 보인다 | **[문서]** backend `AGENTS.md` 4장 |

블라인드 항목(성별, 생년월일, 가족, 주소 등)은 저장하지 않는다. 신입은 `newgrad-columns.yml` 의 `blind` 열을 읽지 않고, 경력은 받은 블라인드 항목을 저장하지 않는다. **[문서]** backend `docs/architecture.md` 7장

## 5. 세 서비스가 말하는 길

| 누가 → 누구 | 방식 | 인증 | 경로 | 근거 |
| --- | --- | --- | --- | --- |
| 화면 → 백엔드 | REST | access 토큰(JWT) | `/api/v1/**` | **[코드]** `src/api/http.js`. **[문서]** API 명세 2장 |
| 화면 → Agent | WebSocket(음성은 올리고 이벤트는 받는다) | 백엔드가 준 방 입장권(JWT, 5분, 방 고정) | `/ws/v1/rooms/{roomId}` | **[코드]** agent `app/live/ws.py`, front `room-socket.js`. **[문서]** API 명세 3장 |
| 백엔드 → Agent | REST | `X-Internal-Key` | `/internal/v1/reports`, `/follow-ups/test`, `/rooms/{roomId}/finalize`, `/stats`, `/health`. 사전 리포트 · 질문은 `/new_grad/…` · `/experienced/…` 다섯 경로씩(헤더 `X-API-Key`. 2026-12-24. 옛 `/briefings` 아래 셋은 지웠다)과 학력 · 경력 요약 `career_summary` 하나씩(2026-12-27) | **[코드]** backend `agent/HttpAgentClient`, agent `app/api/internal.py` · `app/dsagent/routes/` |
| Agent → 백엔드 | REST(콜백) | `X-Internal-Key` | `/internal/v1/rooms/{roomId}/context`, `/utterances`, `/follow-ups`, `/refined-transcript`, `/events` | **[코드]** agent `app/backend/client.py`, backend `experienced/room/controller/ExpInternalRoomController`, `internal/InternalKeyFilter` |
| Agent → 백엔드 | REST(조회. 2026-12-24) | `X-API-Key` | `/internal/v1/prompts/{task}`, `/applicants/{id}`, `/question-type-rules`, `/jobs/{jobId}/jd`, `/generation-settings`, `/personas` | **[코드]** agent `app/dsagent/backend.py`, backend `internal/AgentLookupController` |

- Agent 주소는 화면이 설정으로 갖지 않는다. 백엔드의 `POST /rooms/{id}/ticket` 이 입장권과 함께 준다. **[문서]** frontend `AGENTS.md`
- `/internal/v1/evaluations` 경로와 그래프는 Agent 와 `HttpAgentClient` 에 남아 있지만, 백엔드의 다른 패키지에서 부르는 곳을 찾지 못했다. **[코드]** (문서: 2026-12-06 부터 부르지 않는다)
- 메시지의 모양은 API 명세 한 파일이 정한다. 원본은 `interview-docs-v2/03-api-contract.md`, 세 레포의 `docs/contract/api-contract.md` 는 복사본이다. 살펴본 날 네 파일의 SHA-256 이 같았다. **[코드]** → [결정 0004](decisions/0004-single-api-contract-copied.md)
- 서비스끼리 메시지 큐는 쓰지 않는다(읽은 범위에서 본 것은 REST · WebSocket 과, Agent 인스턴스끼리의 Redis pub/sub 뿐이다). **[추정]**

## 6. 뒤에서 도는 일

백엔드는 `common/JobConfig` 가 스케줄링(`@EnableScheduling`)과 AI 작업 스레드풀 `aiJobExecutor` 와 사전 리포트 · 질문 전용 줄 `aiGenerationExecutor`(한 번에 하나. 2026-12-25)를 켠다. 뒤에서 도는 일은 아래 10개다(2026-12-29: 사전 리포트 · 질문 만들기는 생성 요청 표 `ITV_GEN_REQ` 에 줄을 서고 `aiGenerationExecutor` 는 그 줄을 꺼내 돌린다). `@Scheduled` 는 `scheduler/Schedules` 한 파일에만 있고(메서드 10개), 하는 일은 표의 클래스에 있다. **[코드]**

| 일 | 클래스 | 도는 때 | 하는 일 |
| --- | --- | --- | --- |
| **신입 저녁 자동 생성** | `briefing/BriefingNightBatch`(대상은 `newgrad/generation/service/NewGradNightBatch`) | 15초마다 살핀다(`app.new-grad.regen-plan.poll-millis`). 도는 때는 기본 21:00 ~ 06:00 | 아직 만든 적 없는 사전 리포트 · 질문이 있는 지원자를 생성 요청 줄에 한 명씩 세운다(2026-12-29. 지원자 파일을 올릴 때도 세운다). 줄을 꺼내는 곳이 면접일이 가까운 지원자부터 돌린다. 방금 끝난 것이 실패면 기본 10분 쉰다 **[문서]** backend `docs/architecture.md` 5장 |
| 신입 사전 리포트 · 질문 만들기 | `newgrad/generation/service/NewGradGenerationRunner` | 30초마다 | 자기 표의 상태(만드는 중 · 다시 시도 · 실패)로 돈다. Agent 호출은 트랜잭션 밖 |
| **생성 요청 줄**(2026-12-29) | `briefing/GenRequestDispatcher`(줄을 세우는 곳은 `briefing/GenRequests`) | 줄을 넣으면 바로, 그 뒤 15초마다(`app.jobs.request-poll-millis`) | 표 `ITV_GEN_REQ` 에서 시작 일시가 된 줄을 하나씩 꺼내 돌린다(이미 시작한 지원자의 남은 것을 먼저 끝내고, 그다음은 우선순위대로: 한 명을 누른 것 → 여러 명 · 예약 → 서버가 스스로. 신입 · 경력을 번갈아). 신입의 예약한 "모두 다시 만들기" · "사전 리포트가 없는 지원자 모두 만들기"와 경력의 자동 생성이 모두 이 줄에 선다(앞의 `NewGradRegenPlanRunner` · 표 `ITV_NEW_REGEN_SCHD` · 서버 메모리의 목록은 없앴다) |
| **신입 시즌 상태 바꾸기** | `newgrad/season/service/NewGradSeasonCloser` | 매일 00:10(`app.new-grad.auto-close-cron`), 서버가 뜬 직후에도 한 번 | 면접 날짜에 맞춰 시즌 상태를 바꾸고(`autoClose`), 면접 종료일 + 30일이 지난 시즌을 지운 것으로 표시한다(`autoDelete`) **[코드]** |
| **경력 지원자 불러오기** | `experienced/sync/service/ExpAutoSync` | 매일 19:30(`app.experienced.auto-sync-cron`) | 관리자가 "지원자 정보 가져오기"를 누른 것과 같다. 지원자 정보 받기와 면접 일정 받기가 차례로 돌고 따로 성공 · 실패한다 **[코드]** cron, **[문서]** 나머지 |
| 경력 사전 리포트 · 질문 만들기 | `experienced/generation/service/ExpGenerationRunner` | 30초마다 | 다시 시도할 때가 된 줄 · 멈춘 줄을 본다. 서버가 스스로 가져온 것은 자동 생성 시간대(21:00 ~ 06:00)에 생성 요청 줄에서 한 명씩 만든다(2026-12-29. 앞에는 저녁을 기다리지 않고 바로 만들었다). 사람이 누른 것은 바로 줄에 선다(`app.experienced.generate-on-sync`) **[문서]** |
| 경력 멈춘 첨부파일 되돌리기 | `experienced/attachment/service/ExpExtractRecovery` | 5분마다 | 받기 · 글자 추출이 멈춘 첨부파일을 되돌린다 |
| **경력 면접 뒤 AI 리포트** | `experienced/report/service/ExpReportWork` | 방을 끝낸 커밋 직후, 그리고 30초마다 | 7장 참고 |
| 경력 리포트 메일 | `experienced/report/service/ExpMailWork` | 30초마다 | 메일 줄(`ITV_EXP_MAIL_SEND`)을 보낸다(메일이 켜져 있을 때) |
| 권한 만료 | `user/service/PermissionInitializer` | 10분마다 | 기한이 지난 권한 정리(자세한 규칙은 읽지 않음) **[코드]** 주기만 |

Agent 쪽에서 뒤에서 도는 일은 방마다의 작업자 둘(받아 적기 단계, 확정 단계), 면접 뒤 다시 받아 적기(사후 STT), 백엔드 저장 다시 시도 큐다. **[문서]** agent `docs/architecture.md` 4 · 5 · 7장

## 7. 중요한 흐름

### 7.1 면접 전: 사전 리포트와 질문

- 신입: 관리자가 파일을 올린다 → 백엔드가 줄을 검사하고 블라인드 열을 버린다 → 저녁 자동 생성(또는 화면의 다시 만들기)이 Agent `POST /new_grad/career_summary` · `pre_report` · `pre_questions` 를 부른다(Agent 가 백엔드의 조회로 자료를 읽어 간다) → 결과를 백엔드가 저장한다.
- 경력: 불러오기(단추 또는 매일 19:30) → 첨부파일 받기 · 글자 추출 → Agent `POST /experienced/career_summary` · `pre_report` · `pre_questions`(자료는 Agent 가 읽어 간다) → 저장.
- 만드는 순서: 면접 종류별 사전 리포트(핵심 이력 + 검증해야 할 내용) → 기본 질문 → 사용 중인 질문 스타일마다 말투만 바꾼 묶음(질문과 함께 온다. 빠진 것은 `persona_questions`).
- 화면은 표의 상태를 15초마다 다시 읽는다(`lib/poll.js`).

**[문서]** docs `02-architecture.md` 2장, backend `docs/architecture.md` 5장, frontend `docs/architecture.md`

### 7.2 면접 중 (경력만)

방 만들기 → 입장권 받기 → 시작 → 화면이 Agent 에 WebSocket 으로 음성을 보낸다 → Agent 가 받아 적고, 다듬고, 화자를 판정해 이벤트로 돌려준다 → 확정된 말과 꼬리 질문 추천을 백엔드에 저장을 부탁한다. 백엔드 저장이 실패해도 면접은 계속된다(다시 시도 큐, 6회).

**[문서]** backend `docs/architecture.md` 4장, agent `docs/architecture.md` 4 · 7장

### 7.3 면접 뒤: AI 리포트 (경력만)

1. 면접위원이 방을 끝낸다(`POST /rooms/{ERM}/end`). 백엔드가 리포트 줄을 `PENDING` 으로 넣는다(실시간 기능을 쓰지 않는 면접이면 `SKIPPED`).
2. `ExpReportWork` 가 줄을 가져가 `RUNNING` 으로 바꾸고, 처음 시도에서 Agent 에 방 마무리(`finalize`)를 부른다. 마무리가 실패해도 지금까지 받아 적은 말로 진행한다.
3. Agent `POST /internal/v1/reports`(받아 적은 말 기준 `LIVE`, 사전 리포트의 확인할 점 포함)로 리포트를 만들어 저장한다. 실패하면 `RETRY`, 다 실패하면 `FAILED`.
4. 그동안 Agent 는 방 전체 음성을 다시 받아 적어 `PUT …/refined-transcript` 로 보낸다. 백엔드는 전사를 통째로 바꾸고 리포트 줄을 다시 `PENDING` 으로 둔다.
5. 다시 받아 적은 말 기준(`REFINED`)으로 리포트를 다시 만든다. 저장되면 `ExpMailWork` 가 면접위원마다 메일 줄을 넣는다.
6. Agent 는 음성을 지운다(다시 받아 적기에 실패하면 기본 30분 붙잡고 다시 시도한 뒤 지운다).

**[코드]** backend `experienced/report/service/ExpReportWork`(`finalizeRoom` · `createReport` · `ReportBasis` · `mailWork.request`), agent `app/graphs/report.py`(`brief`(짧은 것) 또는 `overview → body` → `finalize`). **[문서]** 상태 이름과 실패 규칙은 backend `docs/architecture.md` 4장, agent `docs/architecture.md` 5장. 그림은 [diagrams.md](diagrams.md) 3번.

리포트 내용에는 지원자 점수나 합격 여부 칸이 없다(`ReportContent`: 총평, 강점, 우려, 다음에 확인할 점, 리포트 항목별 정리, 확인할 점의 결과. 문답 요약 · 이력 확인 · 위험 칸은 2026-12-25 부터 비어 있다). `checkResults.status` 는 지원자를 평가하는 값이 아니라고 명세에 적혀 있다. **[문서]** API 명세 4.3 → [결정 0003](decisions/0003-evaluation-stays-in-recruiting-system.md)

## 8. 두루 걸친 것

| 주제 | 지금의 모습 | 근거 |
| --- | --- | --- |
| 인증 | 화면 ↔ 백엔드는 JWT. `/api/v1/health` · `/api/v1/auth/**` 만 인증 없음. 로그인은 개발용만 있다 | **[문서]** backend `docs/architecture.md` 6장 |
| 권한 | 관리자 전용은 컨트롤러의 `@PreAuthorize`. 경력 면접 방은 그 면접의 면접위원만(`ExpRoomAccess`). 관리자도 면접위원이 아니면 403 | **[문서]** 같은 곳 |
| 서비스 사이 인증 | `X-Internal-Key` 또는 `X-API-Key`(양쪽 방향. 값은 같다), 방 입장권 비밀키 공유 | **[코드]** `InternalKeyFilter`, `application.yml` `INTERNAL_API_KEY` |
| 비밀값 | 환경변수로만 넣는다. 백엔드는 local 이 아닌 프로파일에서 개발용 기본 키를 거부한다(`SecretsGuard`). Agent 에는 그 검사가 아직 없다 | **[문서]** docs `02-architecture.md` 5장 |
| 블라인드 | 백엔드가 저장 단계에서 버리고, Agent 가 입력을 거르고 출력을 한 번 더 검사한다. `BlindFieldTest` 가 검사한다 | **[문서]** backend `docs/architecture.md` 7장, agent `AGENTS.md` 2장 |
| 개인정보 암호화 | 아직 적용하지 않았다. 암호문 · 해시 칸(`_ENC` · `_HASH`)만 비워 둔 채 있다 | **[문서]** docs `02-architecture.md` 5장 |
| 오류 모양 | 백엔드 응답은 `{ code, message, details }`. 화면은 `ApiError` 로 통일하고 401 은 refresh 를 한 번 시도한다 | **[문서]** backend `AGENTS.md` 3장, frontend `docs/architecture.md` |
| 오래 걸리는 AI 호출 | 요청 스레드에서 하지 않는다. 그 기능의 표에 상태를 두고 스레드풀에서 트랜잭션 밖으로 부르고, 저장만 트랜잭션으로 묶는다 | **[문서]** backend `AGENTS.md` 5장 |
| 모델 장애 | 연속 실패한 모델을 잠시 부르지 않는 차단기, 대신 쓸 모델, 프로세스 전역 동시 호출 제한. 사내 LLM 은 동시에 부르면 잠겨, 켜면 서버를 통틀어 한 번에 하나만, 간격을 두고 부른다(`LLM_SERIAL` · `LLM_MIN_INTERVAL_S`). LLM 의 429 는 실패로 세지 않고 쉬었다가 다시 부른다(agent `docs/concurrency.md` 2장) | **[문서]** agent `AGENTS.md` 9장, `docs/architecture.md` 4 · 7장 |
| 환경 나누기 | 프로파일 `local`(H2 · 견본) · `dev` · `prod`. 개발 · 로컬은 표 이름 앞에 `DEV_`(`app.db.table-prefix`) | **[코드]** `application-*.yml`. **[문서]** backend `AGENTS.md` 2장 |
| 바꿔 끼우는 곳 | 인터페이스 + 설정값(Agent 호출, 토큰 저장, 로그인, 사람 정보, 경력 원천, 메일, 첨부파일 추출, 모델) | **[문서]** docs `02-architecture.md` 3장 |
| 시각 | 업무 시간대 `Asia/Seoul`(`app.time-zone`) | **[코드]** `application.yml` |
| 상태 확인 | 백엔드 `/api/v1/health`, Agent `/health` · `/internal/v1/stats`. 시스템 상태 화면이 이를 읽는다 | **[코드]** `HttpAgentClient`, `common/web/HealthController` |
| 로그 | Agent 는 지원자 자료 · 전사를 로그에 길게 남기지 않는다(방 번호 · 순번 · 길이 · 오류만) | **[문서]** agent `AGENTS.md` 2장 |
| 검증 | 백엔드 `./gradlew build`(JUnit 5), Agent `pytest`, 화면 `npm run check`(린트 · 문서 검사 · 목업 빌드. 단위 테스트 없음) | **[문서]** 세 레포의 `AGENTS.md` |

## 9. 실행과 배포

| 항목 | 내용 | 근거 |
| --- | --- | --- |
| 로컬 포트 | 백엔드 8080, Agent 8000, 화면 5173 | **[문서]** docs `02-architecture.md` 6장 |
| 로컬 실행 | 백엔드 `./gradlew bootRun`(H2 · 견본), Agent `uvicorn app.main:app`(가짜 모델), 화면 `npm run dev`(가짜 서버) 또는 `npm run dev:api` | **[문서]** 같은 곳 |
| 운영 DB · Redis | Oracle, Redis Sentinel 을 쓰도록 운영 프로파일이 적혀 있다 | **[코드]** `application-prod.yml` |
| 여러 대 띄우기 | 백엔드는 대체로 상태가 없다. 예외: `NewGradBriefFill` 의 접수 목록은 서버 한 대의 메모리에 있고, 주기 작업은 두 대 기준으로 점검한 적이 없다. Agent 는 방 상태 · 이벤트를 Redis 로 중계하게 만들어져 있으나 실제 Redis 로는 검증하지 못했다 | **[문서]** docs `02-architecture.md` 4장, agent `docs/architecture.md` 6장 |
| 배포 단위 · 서버 수 · 망 구성 · 로드밸런서 | **[모름]** 세 레포에서 컨테이너 설정 파일, 배포 파이프라인 파일을 찾지 못했다 | 파일 검색 결과 |
| 사내 LLM · Whisper 의 실제 속도와 호출 한도 | **[모름]** 사내에서 다시 재야 한다고 문서에 적혀 있다 | **[문서]** docs `02-architecture.md` 4장 |

## 10. 문서와 코드가 다르거나 확인이 필요한 곳

- `common` 패키지가 `agent` 를 가져다 쓴다(3.1). 문서의 규칙과 다르다.
- 공통 문서 `02-architecture.md` 의 구성 그림은 백엔드 → Oracle 을 "JPA" 로만 적었다. 지금은 조회에 MyBatis 도 쓴다(같은 문서의 본문에는 적혀 있다).
- 채용 시스템 뷰 · 파일 API 의 실제 모양, 사내 로그인, 사내 메일, 실제 Redis, 실제 모델 호출은 레포 안에서 확인할 수 없다. **확인 필요**
- 화면 레포는 파일을 읽은 뒤에 판(HEAD `729ad1d`)을 확인했다. 읽는 사이에 커밋이 있었을 수 있어, 화면 부분은 읽은 때의 파일 기준이다.
- 이 문서가 낡는 때: 서비스 사이 경로(API 명세 3 · 4 · 5장), `scheduler/Schedules`, 패키지 구성, `application*.yml` 의 교체 설정이 바뀔 때.
