# 면접 지원 서비스 온보딩 안내

새로 합류한 개발자가 코드 세 레포를 어디서부터 읽으면 되는지 정리한 문서다.
understand-anything 지식 그래프(`knowledge-graph.json`)와 업무 흐름 그래프(`domain-graph.json`)에서 뽑았다.
분석 기준은 2026-12-21 의 작업 폴더 상태다. 2026-12-23 에 백엔드의 폴더 자리와 나눈 컨트롤러만 새로 맞췄고, 그 밖에 뒤에 바뀐 코드는 들어 있지 않다.
다만 `agent/` 는 2026-12-30 에 우리 팀이 따로 만든 것으로 합쳐져, **이 문서의 agent 부분은 지금 코드에 맞게 손으로 고쳤다.** 두 JSON 그래프의 agent 노드 · 연결 · 투어는 바뀌기 앞의 것이다.

경로는 레포를 뺀 줄임말로 적었다: `backend/` = `interview-backend-v2`, `frontend/` = `interview-frontend-v2`, `agent/` = `interview-agent-v2`.

## 1. 무엇을 하는 제품인가

면접위원이 면접 전에 AI 가 만든 사전 리포트와 질문을 읽고, 질문 창을 띄워 면접을 진행하고, 경력 면접은 끝난 뒤 AI 리포트를 받는다. 관리자(채용 담당)는 지원자와 면접 일정을 넣는다.

| 트랙 | 방식 | 자료를 넣는 법 | 면접 중 |
|---|---|---|---|
| 신입 | 대면, 평가위원조(조) 단위 | 채용 시즌별로 엑셀 파일을 올린다 | 조 화면에서 질문 창을 띄우고 물은 질문을 표시한다 |
| 경력 | 화상, 지원자 한 명씩 | 채용 시스템에서 가져온다 | 면접 방에서 실시간 받아쓰기와 꼬리 질문 추천을 받는다 |

| 레포 | 기술 | 맡은 일 |
|---|---|---|
| `backend/` | Java 8, Spring Boot 2.7.5, JPA(쓰기) + MyBatis XML(읽기), Oracle | 화면용 REST API, 로그인·권한, 자료 적재, 생성 작업 실행, 저장 |
| `frontend/` | Vue 3, Vite, Tailwind CSS, Pinia | 관리자·면접위원 화면 |
| `agent/` | Python, FastAPI, LangGraph | 사전 리포트·질문·꼬리 질문·AI 리포트 생성, 받아쓰기, 면접 방 녹음 |

## 2. 세 서비스가 서로 부르는 방식

```mermaid
flowchart LR
  FE["화면 (frontend)<br/>src/api/index.js"]
  BE["백엔드 (backend)<br/>REST 컨트롤러"]
  AG["AI 에이전트 (agent)<br/>app/routes · app/live/websocket.py"]
  DB[("Oracle<br/>ITV_* 테이블 55개")]
  FE -- "REST /api/v1 (JWT)" --> BE
  BE -- "REST /new_grad · /experienced (X-API-Key)<br/>HttpAgentClient" --> AG
  AG -- "REST /internal/v1 (X-API-Key)<br/>app/backend.py" --> BE
  FE -- "WebSocket /experienced/live/{면접 키}<br/>(백엔드가 준 입장권으로 인증)" --> AG
  BE --> DB
```

- 화면은 `frontend/src/api/index.js` 의 함수로만 백엔드를 부른다. 경로 문자열은 이 파일에만 있다.
- 백엔드는 `HttpAgentClient` 로 에이전트의 REST 를 부른다. 모든 호출은 `AgentClient` 인터페이스를 거친다.
- 에이전트는 DB 에 직접 닿지 않는다. 만들 때 쓸 자료는 백엔드 조회(`AgentLookupController`)로 읽고, 면접 방의 자료와 저장은 `ExpInternalRoomController` 에 맡긴다. 둘 다 `agent/app/backend.py` 에 있다.
- 면접 방 화면만 에이전트에 WebSocket 으로 직접 붙는다. 주소와 입장권은 백엔드(`ExpRoomService`)가 준다.

## 3. 코드 구조 (레이어)

그래프의 노드 692개(파일 524, 엔드포인트 113, 테이블 55)를 아홉 레이어로 나눴다. 에이전트 두 레이어의 노드 수는 바뀌기 앞의 코드로 센 것이고, 들어 있는 것과 먼저 볼 파일은 지금 것이다.

| 레이어 | 노드 수 | 들어 있는 것 | 먼저 볼 파일 |
|---|---|---|---|
| 프론트엔드 화면(UI) | 92 | `src/features/*` 의 화면, `src/components` 공용 부품 | `features/interviewer/HomePage.vue`, `features/room/RoomPage.vue`, `components/Modal.vue` |
| 프론트엔드 상태 · API 연동 | 31 | `src/api`, 라우터, Pinia 스토어, `src/lib` | `api/index.js`, `router/index.js`, `stores/auth.js`, `lib/labels.js` |
| 백엔드 API · 인증 | 145 | 컨트롤러와 엔드포인트, 로그인·토큰, 공통 웹 처리 | `auth/service/SecurityConfig.java`, `auth/service/AuthService.java`, `newgrad/applicant/controller/NewGradApplicantController.java`, `experienced/applicant/controller/ExperiencedApplicantController.java` |
| 백엔드 업무 로직 | 181 | 트랙별 서비스, 자료 적재, 생성 작업, 에이전트 호출, 메일, 시스템 상태 | `newgrad/generation/service/NewGradGeneration.java`, `experienced/generation/service/ExpGeneration.java`, `agent/AgentClient.java`, `common/Times.java` |
| 백엔드 데이터 접근 | 78 | JPA 엔티티, MyBatis 매퍼 인터페이스와 XML | `experienced/schedule/entity/ExpInterviewSchedule.java`, `resources/mapper/**` |
| DB 스키마 | 56 | `db/oracle/schema.sql` 과 테이블 55개(경력 `ITV_EXP_*` 25, 신입 `ITV_NEW_*` 20, 공통 10) | `db/oracle/schema.sql` |
| AI 에이전트 API · 실시간 | 33 | REST 경로, 면접 방 WebSocket, 녹음과 말소리 구간 자르기, 면접 뒤 작업 | `app/routes/experienced.py`, `app/live/websocket.py`, `app/live/room.py` |
| AI 에이전트 코어 | 59 | LangGraph 그래프, 프롬프트, LLM · 음성 인식 호출, 백엔드 호출, 설정 | `app/graphs/experienced/pre_question.py`, `app/llm.py`, `app/prompts.py` |
| 설정 · 빌드 · 문서 | 17 | 레포별 설정 파일, 빌드 스크립트, README | `backend/src/main/resources/application.yml`, `agent/app/config.py` |

백엔드 패키지는 기능별이고 그 아래를 계층 폴더로 나눈다(`experienced` · `newgrad` 는 기능 → 업무 → 계층): `experienced`(경력), `newgrad`(신입), `agentconfig`(면접 종류별 AI 설정), `agent`(에이전트 호출), `auth`, `user`, `persona`(질문 스타일), `briefing`, `mail`, `systemstatus`, `scheduler`(주기 작업의 목록), `common`.

## 4. 알아 둘 규칙

코드 머리말과 요약에 적힌 것만 옮겼다.

- **쓰기는 JPA, 읽기는 MyBatis.** 화면 목록 같은 조회는 매퍼 인터페이스와 같은 이름의 XML 에 SQL 이 있다.
- **`schema.sql` 은 직접 고치지 않는다.** 엔티티에서 자동 생성된다. 엔티티를 고친 뒤 `generateOracleSchema` 로 다시 만든다.
- **인증이 두 갈래다.** 화면용 `/api/v1/**` 는 JWT, 에이전트가 부르는 `/internal/v1/**` 는 `X-API-Key`(필터는 `X-Internal-Key` 도 받는다).
- **역할은 둘이다.** 관리자(ADMIN)와 면접위원(INTERVIEWER). 면접위원 권한은 면접 일정에서 생긴다.
- **생성 작업은 요청 스레드 밖에서 돈다.** 줄을 "만드는 중"으로 넣고 트랜잭션이 끝난 뒤 스레드풀에서 에이전트를 부른다. 사전 리포트를 먼저 만들고 질문을 만든다.
- **블라인드.** 신입 엑셀은 열 표(`newgrad-columns.yml`)에 있는 열만 읽고 블라인드 열은 값을 읽지 않는다. 글 속의 금지 항목은 백엔드가 에이전트에 자료를 줄 때 가린다(`agentconfig/service/BlindFilter`. 기준은 `resources/blind_rules.yml`). 에이전트에는 블라인드가 없고, 모델이 낸 결과는 검사하지 않는다.
- **모델 호출은 한곳을 거친다.** LLM 은 `app/llm.py`(제한 시간, 재시도, 면접 전 · 뒤 호출의 동시 수), 음성 인식은 `app/stt.py` 다. 지시문은 백엔드의 프롬프트 표가 먼저고 없으면 `agent/prompts/` 의 파일이다.
- **에이전트 코드는 고치지 않는다.** 우리 팀이 따로 만들어 합친 것이라, 어긋나는 것은 백엔드와 화면이 맞춘다(2026-12-30). 한 대, 워커 하나로만 띄운다.
- **신입 자료는 채용 시즌에 속한다.** 시즌 상태는 READY → OPEN → CLOSED 로 바뀐다.
- **local 프로파일**은 Oracle · Redis · 에이전트 없이 H2 로 뜬다. 에이전트도 견본 백엔드로 바로 뜨지만, 실제로 만들려면 LLM · 음성 인식의 주소를 `.env` 에 넣어야 한다(각 README).

## 5. 읽는 순서 (13단계)

| # | 주제 | 볼 파일 |
|---|---|---|
| 1 | 제품 한눈에 보기 | `backend/README.md`, `frontend/README.md`, `agent/README.md` |
| 2 | 세 서비스의 시작점과 연결 | `backend/.../InterviewBackendApplication.java`, `frontend/src/main.js`, `agent/app/main.py`, `frontend/src/api/index.js`, `backend/.../agent/HttpAgentClient.java`, `agent/app/backend.py` |
| 3 | 로그인과 역할 | `auth/service/SecurityConfig.java`, `auth/service/AuthService.java`, `auth/service/JwtAuthenticationFilter.java`, `user/service/GrantService.java`, `frontend/src/stores/auth.js`, `frontend/src/router/index.js` |
| 4 | 신입 자료 올리기 | `newgrad/applicant/controller/NewGradApplicantController.java`, `newgrad/schedule/controller/NewGradScheduleController.java`, `newgrad/applicant/service/NewGradApplicantService.java`, `newgrad/applicant/service/ExcelNewGradFileReader.java`, `resources/newgrad-columns.yml`, `newgrad/schedule/service/NewGradScheduleService.java`, `frontend/src/features/newgrad/ApplicantsTab.vue` |
| 5 | 경력 자료 가져오기 | `experienced/sync/controller/ExperiencedSyncController.java`, `experienced/sync/service/ExperiencedSyncService.java`, `experienced/sync/service/ExperiencedSource.java`, `experienced/sync/service/ExpImporter.java`, `experienced/attachment/service/ExpAttachments.java`, `frontend/src/features/experienced/ApplicantsTab.vue` |
| 6 | 사전 리포트·질문 생성 작업 | `newgrad/generation/service/NewGradGeneration.java`, `newgrad/generation/service/NewGradGenerationRunner.java`, `experienced/generation/service/ExpGeneration.java`, `experienced/generation/service/ExpAutoGeneration.java`, `briefing/BriefingNightBatch.java`, `agent/AgentClient.java` |
| 7 | 에이전트의 그래프와 프롬프트 | `agent/app/routes/new_grad.py`, `app/routes/experienced.py`, `app/graphs/experienced/pre_report.py`, `app/graphs/experienced/pre_question.py`, `app/graphs/shared/steps.py`, `app/prompts.py`, `app/llm.py`, `agentconfig/service/BlindFilter.java` |
| 8 | 면접위원의 준비 화면 | `features/interviewer/HomePage.vue`, `GroupRoomPage.vue`, `PrepPage.vue`, `lib/floatWindow.js`, `newgrad/my/service/NewGradMyService.java`, `experienced/my/service/ExperiencedMyService.java` |
| 9 | 경력 면접 방 연결 | `features/room/RoomPage.vue`, `use-room.js`, `room-socket.js`, `use-microphone.js`, `agent/app/live/websocket.py`, `experienced/room/service/ExpRoomService.java` |
| 10 | 받아쓰기와 꼬리 질문 | `agent/app/live/room.py`, `app/live/audio.py`, `app/stt.py`, `app/graphs/experienced/live_turn.py`, `experienced/room/service/ExpRoomLookup.java`, `ExpRoomCallbacks.java` |
| 11 | 면접 후 AI 리포트 | `experienced/report/service/ExpReportWork.java`, `agent/app/jobs.py`, `app/graphs/experienced/evaluation_report.py`, `experienced/report/service/ExpMailWork.java`, `features/interviewer/ReviewPage.vue`, `components/AiReportView.vue` |
| 12 | 데이터 접근 방식 | `experienced/schedule/entity/ExpInterviewSchedule.java`, `experienced/common/service/ExpStore.java`, `experienced/schedule/mapper/ExperiencedScheduleQueryMapper.java` 와 같은 이름의 XML, `db/oracle/schema.sql`, `common/TablePrefixConfig.java` |
| 13 | 설정과 시스템 상태 | `resources/application.yml`, `application-local.yml`, `agent/app/config.py`, `agent/.env.example`, `systemstatus/service/SystemStatusService.java`, `components/SystemStatusChip.vue` |

백엔드 파일의 앞부분 `backend/src/main/java/com/interview/` 와 `backend/src/main/` 은 줄였다. 단계별 설명 글은 `knowledge-graph.json` 의 `tour` 에 있다(에이전트를 다룬 단계의 글은 바뀌기 앞의 코드 이야기다).

## 6. 업무 흐름 (domain-graph.json)

업무 영역 6개, 흐름 28개, 단계 175개다. 흐름마다 시작점(API 또는 예약 작업)을 적었다. 에이전트가 시작점인 줄은 지금 코드로 고쳐 적었다(JSON 은 그대로다).

**로그인·권한**
- 개발용 로그인과 토큰 발급 — `POST /api/v1/auth/dev-login`
- 요청 인증과 토큰 갱신 — `POST /api/v1/auth/refresh`
- 일정 기반 면접위원 권한 동기화 — `GET /api/v1/admin/users` (확인 필요: 사용자 목록을 읽을 때와 로그인할 때 동기화가 돈다는 `GrantService` 주석에 기댄 것)
- 관리자 추가와 역할 변경 — `POST /api/v1/admin/users`

**신입 채용 자료·일정 관리**
- 채용 시즌 등록 — `POST /api/v1/new-grad/seasons`
- 채용 시즌 상태 자동 전환과 마감 — `NewGradSeasonCloser` 예약 작업
- 지원자 정보 파일 올리기 — `POST /api/v1/new-grad/applicant-files`
- 면접 일정 파일 올리기와 조 묶기 — `POST /api/v1/new-grad/schedule-files`
- 조 편성 고치기 — `PUT /api/v1/new-grad/schedule/groups/{interviewType}/{code}`

**경력 채용 자료·일정 관리**
- 지원자 정보·면접 일정 가져오기 — `POST /api/v1/experienced/applicant-sync`
- 정해진 시각 자동 가져오기 — `ExpAutoSync` 예약 작업
- 첨부파일 다시 추출 — `POST /api/v1/experienced/applicants/{applicantId}/attachments/re-extract`
- 경력 면접 일정 보기 — `GET /api/v1/experienced/schedule`

**AI 사전 리포트·질문 생성**
- 사전 리포트 없는 신입 지원자 모두 만들기 — `POST /api/v1/new-grad/pre-interview-reports/regenerate-missing`
- 저녁 자동 생성 — `BriefingNightBatch` 예약 배치
- 확인 필요 질문 다시 만들기(즉시·예약) — `POST /api/v1/new-grad/questions/regenerate-check`
- 경력 사전 리포트·기본 질문 자동 생성 — `ExpAutoGeneration` (첨부파일 처리가 모두 끝났을 때)
- 에이전트 사전 리포트 그래프 실행 — `POST /new_grad/pre_report` · `POST /experienced/pre_report`

**면접 진행**
- 경력 면접 준비 — `GET /api/v1/me/experienced/interviews/{id}`
- 신입 조 면접(질문 창·물었음 표시) — `POST /api/v1/me/new-grad/seasons/{seasonId}/groups/{type}/{code}/enter`
- 경력 면접 방 열기와 실시간 연결 — `POST /api/v1/interviews/{id}/room`
- 실시간 받아쓰기 — `WEBSOCKET /experienced/live/{interview_id}`
- 실시간 꼬리 질문 추천과 채택 — `LiveRoom`(`app/live/room.py`)

**면접 후 AI 리포트·에이전트 설정·운영**
- 면접 종료 후 AI 리포트 만들기 — `POST /api/v1/rooms/{id}/end`
- 녹음을 다시 받아 적어 리포트 쓰기 — `POST /experienced/evaluation_report`
- AI 리포트 메일 발송 — `ExpMailWork`
- 면접 종류(에이전트) 추가와 AI 설정 — `POST /api/v1/agents`
- 시스템 상태 확인 — `GET /api/v1/system/status`

신입 관리자 API 는 `/api/v1/new-grad/...` 와 시즌을 지정하는 `/api/v1/new-grad/seasons/{seasonId}/...` 두 경로로 받는다.

흐름 그래프에 넣지 않은 것: 페르소나(질문 스타일) 관리, 경력의 고른 질문만 다시 만들기, 첨부파일 복구, 관리자 AI 리포트 목록. 요약만으로 시작점이나 순서를 확정할 수 없어 뺐다.

## 7. 조심해서 볼 곳

줄 수가 많은 파일이다. 고치기 전에 머리말 주석부터 읽는다.

| 파일 | 줄 수 | 맡은 일 |
|---|---|---|
| `backend/.../newgrad/generation/service/NewGradGeneration.java` | 1,815 | 신입 사전 리포트·질문 만들기 총괄, 다시 시도·실패 처리 |
| `backend/.../experienced/generation/service/ExpGeneration.java` | 1,798 | 경력 사전 리포트·면접 종류별 리포트·질문 묶음 만들기 |
| `backend/.../newgrad/applicant/service/NewGradApplicantService.java` | 1,214 | 신입 지원자 파일 8종 저장, 질문·사전 리포트 조회와 다시 만들기 |
| `backend/.../experienced/generation/service/ExpQuestions.java` | 1,044 | 경력 질문 생성 결과를 화면용 상태와 상세로 조립 |
| `backend/.../newgrad/schedule/service/NewGradScheduleService.java` | 974 | 신입 일정 파일 두 개와 평가위원조 조회·수정 |
| `backend/.../newgrad/generation/service/NewGradQuestions.java` | 888 | 신입 질문 생성 결과를 화면용 상태와 목록으로 조립 |
| `backend/.../experienced/common/service/ExpStore.java` | 723 | 경력 지원자 정보·첨부파일·일정 저장 계층 |
| `backend/.../experienced/attachment/service/ExpAttachments.java` | 712 | 경력 첨부파일 받기·글자 추출 |
| `frontend/src/features/room/RoomPage.vue` | 689 | 경력 면접 방 화면 |
| `frontend/src/features/newgrad/ScheduleTab.vue` | 533 | 신입 면접 일정 탭 |

여러 곳에서 쓰는 공용 파일(고치면 영향이 넓다): `common/Times.java`, `common/json/Json.java`, `common/ApiException.java`, `agentconfig/dto/Track.java`, `frontend/src/lib/labels.js`, `frontend/src/lib/format.js`, `frontend/src/stores/ui.js`, `agent/app/llm.py`, `agent/app/graphs/shared/steps.py`(에이전트는 읽기만 한다).

## 8. 이 문서의 한계

- 두 JSON 그래프는 2026-12-30 에 바뀐 에이전트를 담고 있지 않다. 에이전트를 볼 때는 그래프 말고 이 문서와 코드를 본다.
- 파일 단위 그래프다. 함수·클래스 단위 노드는 만들지 않았다.
- Spring Data 저장소 인터페이스(`*Repository.java`)와 조회 결과 행 클래스(`*Row.java`) 76개, 테스트, 목(mock), 시드·견본 데이터, 레포의 `docs/` 는 분석에서 뺐다.
- 파일 요약은 각 파일의 머리말 주석과 구조(클래스·메서드 이름, 경로)에서 만들었다. 본문 전체를 읽은 파일은 일부다.
- API 계약의 정본은 `03-api-contract.md`, 테이블 정의의 정본은 `20-db-erd.html` 과 백엔드 `docs/` 다. 이 문서와 다르면 그쪽이 맞다.
