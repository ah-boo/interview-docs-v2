# 현재 구조 (구현된 그대로)

> 다루는 것: 면접 지원 서비스의 세 서비스(화면 · 백엔드 · Agent)가 **지금 코드로 어떻게 만들어져 있는가**. 목표 설계나 개선 제안, 평가는 담지 않는다.
>
> 읽는 사람: 개발자와 현업 담당자. 코드 이름 옆에 하는 일을 함께 적었다.

## 0. 이 문서의 기준

| 항목 | 값 |
| --- | --- |
| 살펴본 날 | 2026-12-21. 백엔드의 폴더와 클래스 자리는 2026-12-23 의 폴더 나누기에 맞춰 고쳤다. **Agent 와, Agent 에 닿는 백엔드 · 화면 코드는 2026-12-30 에 다시 봤다**(그날 Agent 를 우리 팀이 따로 만든 것으로 합쳤다) |
| `interview-backend-v2` | HEAD `3937ae8`(12-21), Agent 에 닿는 곳은 `874155e`(12-30) |
| `interview-agent-v2` | HEAD `15f33db`(12-30) |
| `interview-docs-v2` | HEAD `31d9b1d`(12-21), 공통 문서 02 · 03 은 `5e7aae5`(12-30) |
| `interview-frontend-v2` | HEAD `729ad1d`(12-21. 파일을 읽은 뒤에 판을 확인했다. 읽는 동안 다른 작업의 커밋이 진행 중이었다), 면접 방(`features/room/`)과 리포트 화면은 `52b2d74`(12-30) |
| 원격 저장소 주소 | 적지 않음(공개 문서) |

근거의 종류를 줄마다 적는다.

| 표시 | 뜻 |
| --- | --- |
| **[코드]** | 코드 · 설정 파일에서 직접 본 것 |
| **[문서]** | 레포의 문서에 적혀 있는 것(코드로 다시 확인하지 않은 것) |
| **[추정]** | 코드와 문서를 이어서 판단한 것 |
| **[모름]** | 레포에 근거가 없는 것. 사내 운영 환경에서 확인해야 한다 |

살펴본 범위: 백엔드 · 화면 레포의 `AGENTS.md` · `docs/architecture.md`, 공통 문서 `02-architecture.md` · `03-api-contract.md` · `01-scope.md`, 백엔드 `build.gradle` · `application*.yml` · `@Scheduled` 로 도는 일 전부 · 패키지 사이의 `import`, Agent 의 `README.md` · `.env.example` 과 `app/` 의 `main.py` · `config.py` · `backend.py` · `llm.py` · `stt.py` · `jobs.py` · `prompts.py` · `routes/` · `live/` · `graphs/experienced/live_turn.py` · `evaluation_report.py`, 프론트 `src/api/http.js` · `src/features/room/`. 그 밖의 파일은 읽지 않았다. 읽지 않은 곳에 무엇이 "없다"고 말하지 않는다.

그림은 [diagrams.md](diagrams.md), 이미 내려진 결정의 기록은 [decisions/](decisions/) 에 있다.

## 1. 한눈에

- 서비스는 셋이다. **화면**(`interview-frontend-v2`, Vue 3), **백엔드**(`interview-backend-v2`, Java 8 · Spring Boot 2.7.5), **Agent**(`interview-agent-v2`, Python · FastAPI · LangGraph).
- **DB 에 쓰는 것은 백엔드뿐**이다. Agent 는 DB 에 닿지 않고, 읽을 것과 저장할 것은 백엔드의 내부 API 로 주고받는다.
- **AI(모델 호출 · 음성 처리)는 Agent 만** 한다. Agent 는 우리 팀이 따로 만들어 합친 것을 한 줄도 고치지 않고 쓰고, 어긋나는 것은 백엔드와 화면이 맞춘다(2026-12-30).
- 화면은 백엔드에 REST 로, **면접 방의 음성과 실시간 이벤트만 Agent 에 WebSocket 으로 직접** 붙는다.
- 두 흐름이 있다. **신입**(대면 · 조 단위. 면접 방과 녹음이 없다)과 **경력**(화상 · 한 명씩. 면접 방, 받아 적기, 면접 뒤 AI 리포트가 있다).

## 2. 사람과 바깥 시스템

| 누구 · 무엇 | 하는 일 | 근거 |
| --- | --- | --- |
| 관리자(채용 담당자) | 신입 지원자 · 일정 파일 올리기, 경력 지원자 불러오기, 에이전트 · 질문 스타일 · 권한 관리 | **[문서]** frontend `docs/architecture.md` "화면의 묶음" |
| 면접위원 | 사전 리포트 · 질문 읽기, 경력 면접 방 진행, 면접 뒤 AI 리포트 보기 | **[문서]** 같은 곳 |
| 채용 시스템(경력) | 지원자 정보 · 첨부파일 · 면접 일정의 원천. 읽기 전용 뷰와 파일 API 로 읽는다. 뷰 · 칸 · API 의 모양은 아직 지어낸 것 | **[코드]** backend `experienced/sync/service/ViewExperiencedSource` · `ExperiencedViewDb` · `ExperiencedFileApiClient`, `application.yml` 의 `app.experienced.view.*` · `EXP_FILE_API_URL`. **[문서]** backend `docs/experienced-view.md` |
| 사내 사람 · 부서 표(`USERS` · `DEPARTMENT`) | 이름 · 부서 · 메일 주소를 읽는다(읽기만) | **[문서]** backend `AGENTS.md` 4장 `user.service.PersonDirectory`(`app.hr.mode`) |
| 사내 LLM, Whisper | 요약 · 질문 · 리포트 생성, 음성 받아 적기. 주소 · 키 · 모델 이름을 `.env` 에 넣어야 하고(기본은 비어 있다) 가짜 모델은 없다 | **[코드]** agent `app/config.py`(`LLM_*` · `STT_*`), `app/llm.py`, `app/stt.py` |
| 사내 메일(Knox) | 리포트 메일 보내기. 구현은 자리만 있고 기본은 끔 | **[코드]** `application.yml` `MAIL_MODE:off`. **[문서]** backend `docs/mail.md` |
| 로그인(AD SSO) | 사내 로그인. 아직 구현되지 않음(개발용 로그인만 있다) | **[문서]** backend `docs/architecture.md` 3장 `AdSsoAuthProvider`(미구현) |

## 3. 세 서비스와 경계

| 서비스 | 맡는 것 | 맡지 않는 것 | 근거 |
| --- | --- | --- | --- |
| 화면 `interview-frontend-v2` | 화면, 마이크 수집(16kHz PCM16), 표시. 서버 상태를 전역에 쌓지 않고 열 때 읽고 다시 읽는다 | 업무 규칙, 권한 판단(실제 검사는 백엔드) | **[문서]** frontend `docs/architecture.md`. **[코드]** `src/api/http.js`, `src/features/room/room-socket.js`, `public/audio/pcm16-worklet.js` |
| 백엔드 `interview-backend-v2` | DB 의 모든 읽기 · 쓰기, 인증 · 권한, 엑셀 처리, 신입 시즌 · 조, 경력 면접 방 · 리포트 · 메일의 상태, 프롬프트 표, 지원자 자료의 블라인드, 주기 작업 | 모델 호출, 음성 처리 | **[문서]** docs `02-architecture.md` 1장, backend `AGENTS.md` 9장 |
| Agent `interview-agent-v2` | 받아 적기(STT), 녹음 쌓기, 문장 다듬기, 화자 판정, 질문 맞추기, 사전 리포트 · 질문 · 꼬리 질문 · 면접 뒤 리포트 생성 | DB 접근, 사용자 인증(방 입장권도 백엔드에 물어본다), 블라인드(백엔드가 가려서 준다) | **[코드]** `app/main.py`, `app/routes/`, `app/live/` |

### 3.1 백엔드의 안쪽 (업무 → 계층)

업무 폴더(기능 패키지) 아래를 계층 폴더(`controller` · `service` · `repository` · `mapper` · `entity` · `dto`)로 나눈다(2026-12-23). 큰 두 패키지 `experienced` · `newgrad` 는 그 사이에 업무 폴더가 한 단계 더 있다(예: `experienced/schedule/controller/`). 파일이 없는 폴더는 만들지 않는다. 이 규칙은 테스트 `tools/PackageStructureTest` 가 검사해, 어기면 빌드가 실패한다. **[문서]** backend `AGENTS.md` 3장. 실제 폴더는 `src/main/java/com/interview/` 아래 15개다 **[코드]**.

`experienced` 의 업무 폴더: `applicant` · `attachment` · `sync` · `schedule` · `generation` · `room` · `report` · `my` · `common`. `newgrad`: `applicant` · `season` · `schedule` · `generation` · `my` · `common`. `agentconfig` · `auth` · `persona` · `systemstatus` · `user` 는 바로 아래에 계층 폴더를 둔다. 나머지 패키지는 작거나 공통이라 나누지 않았다.

| 패키지 | 하는 일 |
| --- | --- |
| `newgrad` | 관리자 > 신입: 채용 시즌, 지원자 · 일정 파일, 조, 사전 리포트 · 질문 만들기, 면접위원의 조 화면 |
| `experienced` | 관리자 > 경력: 채용 시스템에서 불러오기, 첨부파일, 일정, 사전 리포트 · 질문, 면접 방, Agent 가 면접 하나에 대해 읽고 저장하는 것, 면접 뒤 AI 리포트, 리포트 메일 |
| `agentconfig` | 에이전트 관리(면접 종류마다 질문 유형, 생성 설정, 꼬리 질문 추천, 리포트 작성 설정), 프롬프트 표 읽기(`PromptService`), Agent 에 줄 지원자 자료의 블라인드(`BlindFilter`) |
| `persona` | 질문 스타일(페르소나) |
| `briefing` | 신입 질문 · 사전 리포트의 저녁 자동 생성 |
| `agent` | Agent 를 부르는 창구(`AgentClient`: 실제 HTTP · 가짜) |
| `internal` | Agent 가 백엔드를 부를 때의 인증(`X-API-Key` 또는 `X-Internal-Key`)과 Agent 가 읽는 조회(`AgentLookupController`) |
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

우리 팀이 따로 만들어 합친 것 그대로다(2026-12-30). 경로 하나가 LangGraph 그래프 하나를 돌리고, 신입과 경력의 경로가 나뉘어 있다. 부르는 방향은 `routes` · `live` → `graphs` → `llm` · `stt` · `backend` 이고, `llm` 이 `prompts` 에서 지시문을 고른다. **[코드]**

| 폴더 · 파일 | 하는 일 |
| --- | --- |
| `app/routes/` | 백엔드가 부르는 REST. `new_grad.py` · `experienced.py`(신입 · 경력), `admin.py`(`POST /prompts/refresh`. 백엔드는 부르지 않는다), `auth.py`(`X-API-Key` 확인) |
| `app/graphs/` | 그래프. `new_grad/` · `experienced/`(사전 리포트, 질문. 경력은 면접 중 말 처리 `live_turn.py` · 면접 뒤 리포트 `evaluation_report.py` 도), `shared/`(함께 쓰는 단계, 질문 스타일별 글, 한 건 다시 만들기) |
| `app/live/` | 경력 면접 방. `websocket.py`(연결과 메시지), `room.py`(방 하나의 처리 순서와 상태), `audio.py`(녹음 쌓기, 말소리 구간 자르기) |
| `app/llm.py` · `app/stt.py` | LLM · Whisper 를 부르는 한 곳씩. 면접 전 · 뒤의 LLM 호출은 `BATCH_LLM_CONCURRENCY` 개까지만 함께 나가고, 면접 중 호출은 바로 나간다 |
| `app/prompts.py` + `prompts/` | 지시문 고르기: 백엔드의 프롬프트 표 → 없으면 레포의 파일 17건. 표에서 읽은 것은 60초 기억한다 |
| `app/backend.py` | 백엔드 조회 · 저장. 함수 하나가 경로 하나다. `USE_MOCK_BACKEND=true`(기본)면 `mock_backend.py` 의 견본을 쓴다 |
| `app/jobs.py` | 면접 뒤 리포트 작업의 접수와 상태(메모리) |
| `app/config.py` · `app/schemas/` | `.env` 설정 / 주고받는 값과 LLM 답의 모양 |

### 3.3 화면의 안쪽

`features/<기능>/` 의 화면 → `api/index.js` → `api/http.js` → 백엔드(또는 가짜 서버 `mocks/server.js`). 면접 방만 `features/room/room-socket.js` 로 Agent 에 붙는다. **[문서]** frontend `docs/architecture.md` "층". `VITE_API_MODE` 의 기본값은 `mock` 이다 **[코드]** `src/api/http.js`.

## 4. 데이터의 주인

| 데이터 | 주인 | 어디에 | 근거 |
| --- | --- | --- | --- |
| 지원자, 일정, 사전 리포트, 질문, 면접 방, 받아 적은 말, AI 리포트, 메일 발송 기록, 권한, 에이전트 설정 | 백엔드 | Oracle(운영). 로컬 · 테스트는 H2 Oracle 호환 모드. 정본은 `db/oracle/schema.sql` · `db/oracle/design-constraints.sql` | **[문서]** backend `AGENTS.md` 1 · 2장. **[코드]** `build.gradle`(`ojdbc8`, `h2`) |
| 로그인 refresh 토큰 | 백엔드 | 메모리 또는 Redis(`app.token-store.type`). 운영 설정은 Redis Sentinel | **[코드]** `application.yml`, `application-prod.yml` |
| 경력 첨부파일 원본 | 백엔드 | 서버의 폴더 하나(`app.experienced.attachment-dir`). DB 에 넣지 않는다 | **[문서]** backend `AGENTS.md` 4장 `AttachmentStore` |
| 진행 중인 방의 상태(발화 번호, 마이크를 맡은 단말, 대화 문맥) | Agent | 프로세스의 메모리. 그 방의 연결이 모두 끊기면 사라진다. 그래서 Agent 는 한 대, 워커 하나로만 띄운다 | **[코드]** agent `app/live/room.py` |
| 면접 뒤 리포트 작업의 상태 | Agent | 프로세스의 메모리. 다시 켜면 사라지고 백엔드가 다시 맡긴다 | **[코드]** agent `app/jobs.py`, backend `agent/HttpAgentClient.createReport` |
| 방의 녹음 | Agent | 그 서버의 디스크(`AUDIO_DIR/<면접 키>.pcm`). **지우는 코드가 없다** | **[코드]** agent `app/live/audio.py` |
| 프롬프트 | 백엔드(표 `ITV_PROMPT_MST`), 없으면 Agent 의 파일 | 표는 `db/prompt/prompt.sql` 로 넣는다 | **[코드]** backend `agentconfig/service/PromptService`, agent `app/prompts.py` |
| 지원자 원본 정보(경력) | 채용 시스템 | 백엔드가 읽어 와 자기 표에 저장한다 | **[문서]** backend `docs/architecture.md` 5장 |
| 사람 이름 · 부서 · 메일 | 사내 표 | 백엔드는 녹스아이디만 저장하고 나머지는 읽어서 보인다 | **[문서]** backend `AGENTS.md` 4장 |

블라인드 항목(성별, 생년월일, 가족, 주소 등)은 저장하지 않는다. 신입은 `newgrad-columns.yml` 의 `blind` 열을 읽지 않고, 경력은 받은 블라인드 항목을 저장하지 않는다. 글 속에 든 금지 항목은 백엔드가 Agent 에 자료를 줄 때 가린다(`BlindFilter`. 2026-12-30). **[문서]** backend `docs/architecture.md` 7장

## 5. 세 서비스가 말하는 길

| 누가 → 누구 | 방식 | 인증 | 경로 | 근거 |
| --- | --- | --- | --- | --- |
| 화면 → 백엔드 | REST | access 토큰(JWT) | `/api/v1/**` | **[코드]** `src/api/http.js`. **[문서]** API 명세 2장 |
| 화면 → Agent | WebSocket(음성은 올리고 이벤트는 받는다) | 백엔드가 준 방 입장권(JWT, 5분, 방 고정) | `/experienced/live/{면접 키}` | **[코드]** agent `app/live/websocket.py`, front `room-socket.js`. **[문서]** API 명세 18.6 |
| 백엔드 → Agent | REST | `X-API-Key` | 사전 리포트 · 질문은 `/new_grad/…` · `/experienced/…` 다섯씩(`pre_report`, `pre_questions`, `regenerate_question`, `regenerate_follow_up`, `persona_questions`). 면접 뒤 리포트는 `/experienced/evaluation_report`(202 작업)와 `…/jobs/{job_id}`. 상태는 `/health`(키 없음) | **[코드]** backend `agent/HttpAgentClient`, agent `app/main.py` · `app/routes/` |
| Agent → 백엔드 | REST(면접 하나) | `X-API-Key` | `/internal/v1/interviews/{면접 키}/ticket/verify`, `/live-context`, `/utterances`, `/follow-ups`, `/report-context` | **[코드]** agent `app/backend.py`, backend `experienced/room/controller/ExpInternalRoomController`, `internal/InternalKeyFilter` |
| Agent → 백엔드 | REST(조회) | `X-API-Key` | `/internal/v1/prompts/{task}`, `/applicants/{id}`, `/applicants/{id}/pre-report`, `/question-type-rules`, `/jobs/{jobId}/jd`, `/generation-settings`, `/personas`, `/follow-up-guidelines`, `/report-guidelines` | **[코드]** agent `app/backend.py`, backend `internal/AgentLookupController` |

- Agent 주소는 화면이 설정으로 갖지 않는다. 백엔드의 `POST /rooms/{id}/ticket` 이 입장권과 함께 준다. **[문서]** frontend `AGENTS.md`
- 백엔드는 두 헤더 `X-API-Key` · `X-Internal-Key` 를 다 받는다. Agent 는 `SERVICE_API_KEY` 가 비어 있으면 키를 검사하지 않는다(꼭 넣는다). **[코드]** `InternalKeyFilter`, agent `app/routes/auth.py`
- 메시지의 모양은 API 명세 한 파일이 정한다. 원본은 `interview-docs-v2/03-api-contract.md`, 백엔드 · 화면 레포의 `docs/contract/api-contract.md` 는 복사본이다(Agent 레포에는 2026-12-30 부터 복사본이 없다). 2026-12-30 에 세 파일의 SHA-256 이 같았다. **[코드]** → [결정 0004](decisions/0004-single-api-contract-copied.md)
- 서비스끼리 메시지 큐는 쓰지 않는다(읽은 범위에서 본 것은 REST · WebSocket 뿐이다. Agent 는 Redis 를 쓰지 않는다). **[추정]**

## 6. 뒤에서 도는 일

백엔드는 `common/JobConfig` 가 스케줄링(`@EnableScheduling`)과 AI 작업 스레드풀 `aiJobExecutor` 와 사전 리포트 · 질문 전용 줄 `aiGenerationExecutor`(한 번에 하나. 2026-12-25)를 켠다. 뒤에서 도는 일은 아래 11개다. `@Scheduled` 는 `scheduler/Schedules` 한 파일에만 있고(메서드 9개. 15초마다 도는 신입 접수 셋을 한 메서드가 부른다), 하는 일은 표의 클래스에 있다. **[코드]**

| 일 | 클래스 | 도는 때 | 하는 일 |
| --- | --- | --- | --- |
| **신입 저녁 자동 생성** | `briefing/BriefingNightBatch`(대상은 `newgrad/generation/service/NewGradNightBatch`) | 15초마다 살핀다(`app.new-grad.regen-plan.poll-millis`. 2026-12-22 부터 예약 · n명 만들기 다음 차례로 본다). 접수는 기본 21:00 ~ 06:00 | 아직 만든 적 없는 사전 리포트 · 질문(정보가 바뀐 것, 질문 스타일 묶음이 빠진 것 포함)을 면접일이 가까운 것부터 접수한다. 동시 수는 `parallel`(1 로 둔다). 방금 끝난 것이 실패면 기본 10분 쉰다 **[문서]** backend `docs/architecture.md` 5장 |
| 신입 사전 리포트 · 질문 만들기 | `newgrad/generation/service/NewGradGenerationRunner` | 30초마다 | 자기 표의 상태(만드는 중 · 다시 시도 · 실패)로 돈다. Agent 호출은 트랜잭션 밖 |
| 신입 예약한 "모두 다시 만들기" | `newgrad/generation/service/NewGradRegenPlanRunner` | 15초마다 | 표 `ITV_NEW_REGEN_SCHD` 의 예약(시즌 × 면접 종류)을 차례로 접수 |
| 신입 "사전 리포트가 없는 지원자 모두 만들기" | `newgrad/generation/service/NewGradBriefFill` | 15초마다 | 한 명씩 차례로 접수. 접수할 목록은 서버 메모리에만 있다(서버 한 대 기준) **[문서]** |
| **신입 시즌 상태 바꾸기** | `newgrad/season/service/NewGradSeasonCloser` | 매일 00:10(`app.new-grad.auto-close-cron`), 서버가 뜬 직후에도 한 번 | 면접 날짜에 맞춰 시즌 상태를 바꾸고(`autoClose`), 면접 종료일 + 30일이 지난 시즌을 지운 것으로 표시한다(`autoDelete`) **[코드]** |
| **경력 지원자 불러오기** | `experienced/sync/service/ExpAutoSync` | 매일 19:30(`app.experienced.auto-sync-cron`) | 관리자가 "지원자 정보 가져오기"를 누른 것과 같다. 지원자 정보 받기와 면접 일정 받기가 차례로 돌고 따로 성공 · 실패한다 **[코드]** cron, **[문서]** 나머지 |
| 경력 사전 리포트 · 질문 만들기 | `experienced/generation/service/ExpGenerationRunner` | 30초마다 | 첨부파일이 끝나면 저녁을 기다리지 않고 만든다(`app.experienced.generate-on-sync`) **[문서]** |
| 경력 멈춘 첨부파일 되돌리기 | `experienced/attachment/service/ExpExtractRecovery` | 5분마다 | 받기 · 글자 추출이 멈춘 첨부파일을 되돌린다 |
| **경력 면접 뒤 AI 리포트** | `experienced/report/service/ExpReportWork` | 방을 끝낸 커밋 직후, 그리고 30초마다 | 7장 참고 |
| 경력 리포트 메일 | `experienced/report/service/ExpMailWork` | 30초마다 | 메일 줄(`ITV_EXP_MAIL_SEND`)을 보낸다(메일이 켜져 있을 때) |
| 권한 만료 | `user/service/PermissionInitializer` | 10분마다 | 기한이 지난 권한 정리(자세한 규칙은 읽지 않음) **[코드]** 주기만 |

Agent 쪽에서 뒤에서 도는 일은 방마다의 작업자 하나(말소리 구간을 순서대로 처리)와 꼬리 질문을 기다리는 타이머, 면접 뒤 리포트 작업이다. **[코드]** agent `app/live/room.py`, `app/jobs.py`

## 7. 중요한 흐름

### 7.1 면접 전: 사전 리포트와 질문

- 신입: 관리자가 파일을 올린다 → 백엔드가 줄을 검사하고 블라인드 열을 버린다 → 저녁 자동 생성(또는 화면의 다시 만들기)이 Agent `POST /new_grad/pre_report` · `pre_questions` 를 부른다(Agent 가 백엔드의 조회로 자료를 읽어 간다) → 결과를 백엔드가 저장한다.
- 경력: 불러오기(단추 또는 매일 19:30) → 첨부파일 받기 · 글자 추출 → Agent `POST /experienced/pre_report` · `pre_questions`(자료는 Agent 가 읽어 간다) → 저장.
- 만드는 순서: 면접 종류별 사전 리포트(핵심 이력 + 검증해야 할 내용) → 기본 질문 → 사용 중인 질문 스타일마다 말투만 바꾼 묶음(질문과 함께 온다. 빠진 것은 `persona_questions`).
- 질문 수는 신입은 질문 유형의 순위 묶음마다(1 ~ 10), 경력은 면접 종류 하나의 전체(1 ~ 20)다(처음 5). 최대 수의 70% 를 넘지 못하면 `SHORT` 다(신입은 전체 합계로 센다).
- 사전 리포트 화면의 "학력 · 경력"은 AI 가 줄인 글이 아니라 올린(받은) 줄을 그대로 보인다(2026-12-30).
- 화면은 표의 상태를 15초마다 다시 읽는다(`lib/poll.js`).

**[문서]** docs `02-architecture.md` 2장, backend `docs/architecture.md` 5장, frontend `docs/architecture.md`

### 7.2 면접 중 (경력만)

방 만들기 → 입장권 받기 → 시작 → 화면이 Agent 에 WebSocket 으로 음성을 보낸다 → Agent 가 백엔드에 입장권을 확인하고, 방이 없으면 방에 쓸 자료를 읽어 방을 연다 → 음성을 파일에 쌓으면서 말소리 구간으로 잘라 말 하나씩 처리한다.

1. Whisper 로 받아 적는다(`transcript.partial`).
2. LLM 이 문장을 다듬고 화자를 정한다. 화자를 고정해 두었으면 그 값을 쓴다.
3. 면접위원의 말이면 LLM 을 한 번 더 불러 아직 묻지 않은 준비된 질문 · 떠 있는 추천과 맞춘다. 확신도 0.8 이상이면 물은 것으로 두고(`question.matched` · `followup.matched`), 0.5 이상이면 화면이 "이 질문을 하셨나요?"를 묻고(`question.candidate`), 맞는 것이 없으면 준비하지 않은 질문으로 본다(`question.impromptu`).
4. 확정한 말을 화면에 보내고(`transcript.final`) 백엔드에 저장한다.
5. 지원자의 답 뒤에 2.5초 동안 새 말이 없고 답이 40자 이상이면 꼬리 질문을 추천한다(`followup.suggested`). "지금 만들기"는 기다리지 않는다.

준비된 질문을 물은 것으로 표시하면 면접 전에 만든 예상 꼬리 질문은 백엔드와 화면이 추천으로 올린다. 백엔드 저장이 실패해도 면접은 계속되지만 다시 보내지는 않는다(로그만 남긴다). 모두 나갔다 다시 들어오면 새 방이라 발화 번호를 1부터 다시 세고, 백엔드가 앞의 말을 0 이하로 옮긴다. 마이크를 맡은 단말이 끊긴 것을 알려 주는 이벤트가 없어, 듣기 전용 화면은 1분 동안 받아 적은 말이 없으면 "이어 받기"를 보인다.

**[코드]** agent `app/live/websocket.py` · `room.py`, `app/graphs/experienced/live_turn.py`, backend `experienced/room/service/ExpRoomLookup` · `ExpRoomCallbacks` · `ExpRoomService.mark`, frontend `features/room/use-room.js`

### 7.3 면접 뒤: AI 리포트 (경력만)

1. 면접위원이 방을 끝낸다(`POST /rooms/{ERM}/end`). 백엔드가 리포트 줄을 `PENDING` 으로 넣는다(실시간 기능을 쓰지 않는 면접이면 `SKIPPED`).
2. `ExpReportWork` 가 줄을 가져가 `RUNNING` 으로 바꾸고, 면접 키만 보내 Agent `POST /experienced/evaluation_report` 에 맡긴다(202 와 작업 번호).
3. Agent 가 백엔드에서 면접 기록 · 리포트 작성 설정 · 저장해 둔 사전 리포트를 읽고, 녹음 전체를 60초씩 다시 받아 적고, LLM 으로 화자를 나눈 뒤 리포트를 쓴다. 면접 중에 받아 적은 말은 쓰지 않는다(사람이 고친 화자와 물은 질문만 참고한다).
4. 백엔드는 5초마다 작업의 상태를 물어본다(3600초까지). 끝나면 다시 받아 적은 대화(`source=POST`)와 리포트를 한 트랜잭션에 저장하고, `ExpMailWork` 가 면접위원마다 메일 줄을 넣는다(메일이 켜져 있을 때).
5. 실패하면 `RETRY`(기본 3번, 300초 뒤), 다 실패하면 `FAILED`. 녹음이 없거나 말이 없으면 다시 해도 같아 바로 `FAILED` 다.
6. 녹음은 Agent 서버의 디스크에 남는다. 지우는 일은 서버 운영에서 정한다.

**[코드]** backend `experienced/report/service/ExpReportWork`(`createReport` · `saveDialogue` · `mailWork.request`), `agent/HttpAgentClient.createReport`, agent `app/graphs/experienced/evaluation_report.py`(`load_data → transcribe → split_speakers → write_report`) · `app/jobs.py`. **[문서]** 상태 이름과 실패 규칙은 backend `docs/architecture.md` 4장. 그림은 [diagrams.md](diagrams.md) 3번.

리포트 내용에는 지원자 점수나 합격 여부 칸이 없다(`ReportContent`: 리포트 항목마다 잘한 점 · 미흡한 점 · 답변 인용 · 판단 불가, 확인할 점의 확인 결과와 인용. 총평 · 종합 의견 · 다음에 확인할 점과 확인 결과의 설명은 2026-12-30 앞에 만든 리포트에만 있다). `checkResults.status` 는 지원자를 평가하는 값이 아니라고 명세에 적혀 있다. **[문서]** API 명세 4.2 → [결정 0003](decisions/0003-evaluation-stays-in-recruiting-system.md)

## 8. 두루 걸친 것

| 주제 | 지금의 모습 | 근거 |
| --- | --- | --- |
| 인증 | 화면 ↔ 백엔드는 JWT. `/api/v1/health` · `/api/v1/auth/**` 만 인증 없음. 로그인은 개발용만 있다 | **[문서]** backend `docs/architecture.md` 6장 |
| 권한 | 관리자 전용은 컨트롤러의 `@PreAuthorize`. 경력 면접 방은 그 면접의 면접위원만(`ExpRoomAccess`). 관리자도 면접위원이 아니면 403 | **[문서]** 같은 곳 |
| 서비스 사이 인증 | 두 방향 모두 `X-API-Key`(값은 같다). 방 입장권은 백엔드가 만들고 백엔드가 확인한다(Agent 가 `ticket/verify` 로 물어본다) | **[코드]** `InternalKeyFilter`, `application.yml` `INTERNAL_API_KEY`, agent `app/backend.py` · `app/routes/auth.py`(`SERVICE_API_KEY`) |
| 비밀값 | 환경변수로만 넣는다. 백엔드는 local 이 아닌 프로파일에서 개발용 기본 키를 거부한다(`SecretsGuard`). Agent 에는 그 검사가 아직 없다 | **[문서]** docs `02-architecture.md` 5장 |
| 블라인드 | 백엔드가 저장 단계에서 버리고(`BlindFieldTest` 가 검사한다), Agent 에 지원자 자료를 줄 때 금지 칸을 지우고 금지 항목이 든 문장을 가린다(`BlindFilter`, `blind_rules.yml`. 2026-12-30). AI 가 쓴 결과는 검사하지 않고, 면접 대화는 가리지 않고 AI 에 간다 | **[문서]** backend `docs/architecture.md` 7장, API 명세 18장 |
| 개인정보 암호화 | 아직 적용하지 않았다. 암호문 · 해시 칸(`_ENC` · `_HASH`)만 비워 둔 채 있다 | **[문서]** docs `02-architecture.md` 5장 |
| 오류 모양 | 백엔드 응답은 `{ code, message, details }`. 화면은 `ApiError` 로 통일하고 401 은 refresh 를 한 번 시도한다 | **[문서]** backend `AGENTS.md` 3장, frontend `docs/architecture.md` |
| 오래 걸리는 AI 호출 | 요청 스레드에서 하지 않는다. 그 기능의 표에 상태를 두고 스레드풀에서 트랜잭션 밖으로 부르고, 저장만 트랜잭션으로 묶는다 | **[문서]** backend `AGENTS.md` 5장 |
| 모델 장애 | 호출마다 제한 시간(`LLM_TIMEOUT_SEC` 120초)을 두고 `LLM_MAX_RETRIES`(2)번 더 해 본 뒤 실패로 둔다. 음성 인식은 다시 시도하지 않는다. 면접 전 · 뒤의 LLM 호출은 `BATCH_LLM_CONCURRENCY` 개까지만 함께 나가고 면접 중 호출이 도는 동안 20초까지 비켜 준다. 면접 중 호출은 방마다 바로 나간다. 한 줄로 세우는 문, 429 를 받으면 쉬는 장치, 대신 쓸 모델은 없다. 사내 LLM 은 동시에 부르면 잠기므로 사내에서 켜기 전에 정해야 한다 | **[코드]** agent `app/llm.py`, `app/stt.py`, `app/config.py`. **[문서]** docs `02-architecture.md` 4장 |
| 환경 나누기 | 프로파일 `local`(H2 · 견본) · `dev` · `prod`. 개발 · 로컬은 표 이름 앞에 `DEV_`(`app.db.table-prefix`) | **[코드]** `application-*.yml`. **[문서]** backend `AGENTS.md` 2장 |
| 바꿔 끼우는 곳 | 인터페이스 + 설정값(Agent 호출, 토큰 저장, 로그인, 사람 정보, 경력 원천, 메일, 첨부파일 추출). 모델은 Agent `.env` 의 주소만 바꾼다 | **[문서]** docs `02-architecture.md` 3장 |
| 시각 | 업무 시간대 `Asia/Seoul`(`app.time-zone`) | **[코드]** `application.yml` |
| 상태 확인 | 백엔드 `/api/v1/health`, Agent `/health`(떠 있는지, LLM · 음성 인식의 주소를 넣었는지. 실제로 불러 보지는 않는다). 시스템 상태 화면이 이를 읽는다 | **[코드]** `HttpAgentClient`, `common/web/HealthController` |
| 로그 | Agent 의 로그 수준은 INFO 다. 지원자 자료 · 전사를 적는 줄은 없지만, 모델 호출이 실패한 까닭은 그대로 남긴다. 그 글에 모델의 답이 섞일 수 있다 **[추정]** | **[코드]** agent `app/main.py`, `app/llm.py` |
| 검증 | 백엔드 `./gradlew build`(JUnit 5), Agent `pytest`, 화면 `npm run check`(린트 · 문서 검사 · 목업 빌드. 단위 테스트 없음) | **[문서]** 백엔드 · 화면의 `AGENTS.md`, agent `README.md` |

## 9. 실행과 배포

| 항목 | 내용 | 근거 |
| --- | --- | --- |
| 로컬 포트 | 백엔드 8080, Agent 8000, 화면 5173 | **[문서]** docs `02-architecture.md` 6장 |
| 로컬 실행 | 백엔드 `./gradlew bootRun`(H2 · 견본), Agent `uvicorn app.main:app`(기본은 견본 백엔드. 모델 주소를 넣어야 만든다), 화면 `npm run dev`(가짜 서버) 또는 `npm run dev:api` | **[문서]** 같은 곳 |
| 운영 DB · Redis | Oracle, Redis Sentinel 을 쓰도록 운영 프로파일이 적혀 있다 | **[코드]** `application-prod.yml` |
| 여러 대 띄우기 | 백엔드는 대체로 상태가 없다. 예외: `NewGradBriefFill` 의 접수 목록은 서버 한 대의 메모리에 있고, 주기 작업은 2026-12-22 에 점검해 다섯 작업에 잠금(표 `SHEDLOCK`)을 걸었다(실제로 두 대를 띄워 본 적은 없다). Agent 는 늘릴 수 없다: 방 상태 · 리포트 작업이 메모리에, 녹음이 그 서버의 디스크에 있어 한 대(워커 하나)만 띄운다 | **[문서]** docs `02-architecture.md` 4장, agent `README.md` "알아 둘 점" |
| 배포 단위 · 서버 수 · 망 구성 · 로드밸런서 | **[모름]** 세 레포에서 컨테이너 설정 파일, 배포 파이프라인 파일을 찾지 못했다 | 파일 검색 결과 |
| 사내 LLM · Whisper 의 실제 속도와 호출 한도 | **[모름]** 사내에서 다시 재야 한다고 문서에 적혀 있다 | **[문서]** docs `02-architecture.md` 4장 |

## 10. 문서와 코드가 다르거나 확인이 필요한 곳

- `common` 패키지가 `agent` 를 가져다 쓴다(3.1). 문서의 규칙과 다르다.
- 공통 문서 `02-architecture.md` 의 구성 그림은 백엔드 → Oracle 을 "JPA" 로만 적었다. 지금은 조회에 MyBatis 도 쓴다(같은 문서의 본문에는 적혀 있다).
- 채용 시스템 뷰 · 파일 API 의 실제 모양, 사내 로그인, 사내 메일, 실제 Redis(백엔드의 토큰), 사내 LLM · Whisper 호출은 레포 안에서 확인할 수 없다. **확인 필요**
- 화면 레포는 파일을 읽은 뒤에 판(HEAD `729ad1d`)을 확인했다. 읽는 사이에 커밋이 있었을 수 있어, 화면 부분은 읽은 때의 파일 기준이다.
- 이 문서가 낡는 때: 서비스 사이 경로(API 명세 17 · 18장), `scheduler/Schedules`, 패키지 구성, `application*.yml` 의 교체 설정이 바뀔 때.
