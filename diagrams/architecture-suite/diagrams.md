# 구조 그림 (지금 상태)

> **2026-12-30**: agent 를 다른 팀이 만든 원본으로 바꿨다. 이 문서에서 agent 의 안쪽(폴더 · provider · Redis · `LLM_SERIAL` · 블라인드 규칙)과 agent 와 주고받는 경로는 그 앞의 모습이다. 지금 것은 [구조](../../02-architecture.md)와 [API 명세](../../03-api-contract.md) 18장을 본다.

> 다루는 것: 면접 지원 서비스의 **지금 구현된 구조**를 그림 셋으로 보인다. 목표 설계가 아니다.
>
> 읽는 사람: 개발자와 현업 담당자. 살펴본 날: 2026-12-21. 기준 판과 근거 표시는 [current-architecture.md](current-architecture.md) 0장과 같다.

| # | 그림 | 답하는 질문 |
| --- | --- | --- |
| 1 | 실행 구성 | 무엇이 떠 있고, 누가 누구에게 어떤 방식으로 말하는가 |
| 2 | 백엔드 패키지 의존 | 백엔드의 기능 묶음이 서로 무엇에 기대는가 |
| 3 | AI 리포트의 데이터 흐름 | 경력 면접이 끝난 뒤 리포트가 어떻게 만들어지는가 |

공통 범례

| 표시 | 뜻 |
| --- | --- |
| 실선 화살표 | 코드 · 설정에서 확인한 호출. 글자는 방식과 주고받는 것 |
| 점선 화살표 | 설정으로 켜야 쓰이거나(기본은 꺼짐 · 가짜 구현), 구현이 자리만 있는 연결 |
| 둥근 원통 | 저장소 |
| 묶음 상자 | 한 레포(한 서비스) 또는 바깥 시스템의 묶음. 서버 대수나 망 구분을 뜻하지 않는다 |

## 1. 실행 구성 (지금 상태)

- 종류: 실행 시점의 구성(논리 단위). 서버 대수 · 망 · 로드밸런서는 레포에 근거가 없어 그리지 않았다(**모름**).

```mermaid
flowchart LR
    admin["관리자<br/>(채용 담당자)"]
    interviewer["면접위원"]

    subgraph FE["화면 interview-frontend-v2"]
        spa["브라우저 화면<br/>Vue 3"]
        mic["마이크 수집<br/>16kHz PCM16"]
    end

    subgraph BE["백엔드 interview-backend-v2"]
        api["업무 API<br/>Spring Boot 2.7.5 · Java 8"]
        jobs["주기 작업 · AI 작업 스레드풀<br/>JobConfig"]
    end

    subgraph AG["Agent interview-agent-v2"]
        rest["내부 REST<br/>app/api · app/dsagent/routes"]
        live["면접 방 파이프라인<br/>app/live"]
        graphs["LangGraph 그래프<br/>app/graphs · app/dsagent/graphs"]
    end

    oracle[("Oracle<br/>업무 DB")]
    redisBe[("Redis<br/>refresh 토큰")]
    files[("서버 폴더<br/>경력 첨부파일 원본")]
    redisAg[("Redis<br/>방 상태 · 이벤트 중계")]

    subgraph EXT["바깥 시스템"]
        recruit["채용 시스템<br/>읽기 전용 뷰 · 파일 API"]
        hr["사내 사람 · 부서 표<br/>USERS · DEPARTMENT"]
        llm["사내 LLM"]
        stt["Whisper<br/>받아 적기 모델"]
        mail["사내 메일<br/>Knox"]
    end

    admin --> spa
    interviewer --> spa
    spa -->|"REST /api/v1 · JWT"| api
    mic -->|"WebSocket /ws/v1/rooms/{roomId}<br/>방 입장권 · 음성 올림, 이벤트 받음"| live

    api -->|"JPA 쓰기 · MyBatis 조회"| oracle
    jobs -->|"상태 줄 읽고 고치기"| oracle
    api -.->|"refresh 토큰<br/>운영 설정에서 Redis"| redisBe
    api -->|"첨부파일 원본 저장"| files
    api -->|"사람 이름 · 부서 읽기"| hr
    jobs -.->|"지원자 · 일정 · 첨부파일 읽기<br/>기본은 견본"| recruit
    jobs -.->|"리포트 메일<br/>기본은 끔"| mail

    jobs -->|"REST /new_grad · /experienced(사전 리포트 · 질문)<br/>/internal/v1(리포트 · 방 마무리)"| rest
    live -->|"REST /internal/v1/rooms · X-Internal-Key<br/>방 정보 읽기, 받아 적은 말 · 꼬리 질문 저장"| api
    rest -->|"REST /internal/v1 · X-API-Key<br/>사전 리포트 · 질문 자료 조회"| api

    rest --> graphs
    live --> graphs
    graphs -.->|"요약 · 질문 · 리포트 생성<br/>기본은 가짜 구현"| llm
    live -.->|"음성 받아 적기<br/>기본은 가짜 구현"| stt
    live -.->|"방 상태 · 이벤트<br/>기본은 메모리"| redisAg
```

근거

| 연결 | 근거 |
| --- | --- |
| 화면 → 백엔드 | frontend `src/api/http.js`(`VITE_API_BASE_URL`), API 명세 2장 |
| 화면 → Agent | frontend `src/features/room/room-socket.js`, agent `app/live/ws.py` 의 `/ws/v1/rooms/{room_id}` |
| 백엔드 → Agent | backend `agent/HttpAgentClient`, agent `app/api/internal.py` · `app/dsagent/routes/` |
| Agent → 백엔드 | agent `app/backend/client.py`, backend `experienced/room/controller/ExpInternalRoomController`, `internal/InternalKeyFilter`. 조회는 agent `app/dsagent/backend.py`, backend `internal/AgentLookupController` |
| 백엔드 → Oracle | backend `build.gradle`(`ojdbc8`, MyBatis 2.3.2), `AGENTS.md` 2.1절 |
| 백엔드 → Redis | `application-prod.yml`(`token-store.type: redis`, Sentinel) |
| 백엔드 → 채용 시스템 | backend `experienced/sync/service/ViewExperiencedSource` · `ExperiencedViewDb` · `ExperiencedFileApiClient`(`app.experienced.source=fake\|view`) |
| 백엔드 → 사내 사람 표 | backend `AGENTS.md` 4장 `user.service.PersonDirectory`(`app.hr.mode`) |
| 백엔드 → 메일 | `application.yml` `MAIL_MODE:off`, backend `mail/` |
| Agent → 모델 | agent `config/providers.yaml`(기본 `impl: fake`), `app/providers/` |
| Agent → Redis | agent `app/state/`, agent `docs/architecture.md` 6장(실제 Redis 로는 검증하지 못했다고 적혀 있다) |

그리지 않은 것: 사내 로그인(AD SSO)은 구현되지 않아 뺐다.

## 2. 백엔드 패키지 의존 (지금 상태)

- 종류: 구성 요소 의존 그림. `src/main/java/com/interview/<패키지>` 안의 `import com.interview.<다른 패키지>` 를 모아 그렸다(2026-12-21, HEAD `3937ae8`. 2026-12-28 에 다시 뽑아 Agent 가 읽는 조회(`internal`)를 더했다. 업무 폴더 안의 계층 폴더는 그리지 않는다).
- 화살표 `A --> B` 는 "A 가 B 의 클래스를 가져다 쓴다"는 뜻이다.
- 읽기 쉽게 **`common`(공통 도구)과 `auth`(로그인 · 보안)로 가는 화살표는 뺐다.** 빠진 것은 그림 아래 표에 있다.

```mermaid
flowchart TB
    subgraph FEATURE["업무 기능"]
        newgrad["newgrad<br/>신입: 시즌 · 파일 · 조 · 질문"]
        experienced["experienced<br/>경력: 불러오기 · 방 · 리포트 · 메일"]
        briefing["briefing<br/>신입 저녁 자동 생성"]
        persona["persona<br/>질문 스타일"]
        agentconfig["agentconfig<br/>에이전트 관리"]
        systemstatus["systemstatus<br/>시스템 상태"]
    end

    subgraph EDGE["바깥과 닿는 곳"]
        agent["agent<br/>Agent 호출 창구"]
        mail["mail<br/>메일 보내기"]
        internal["internal<br/>Agent 콜백 인증 · Agent 가 읽는 조회"]
    end

    subgraph BASE["바탕"]
        user["user<br/>사람 정보 · 권한"]
        auth["auth<br/>로그인 · 토큰"]
        common["common<br/>오류 · 시각 · 스레드풀"]
        scheduler["scheduler<br/>주기 작업의 목록"]
        seed["seed<br/>로컬 견본"]
        apidocs["apidocs<br/>API 문서 화면"]
    end

    newgrad --> agent
    newgrad --> agentconfig
    newgrad --> briefing
    newgrad --> persona
    newgrad --> user

    experienced --> agent
    experienced --> agentconfig
    experienced --> mail
    experienced --> persona
    experienced --> user

    systemstatus --> agent
    systemstatus --> experienced

    persona --> agent
    agentconfig --> agent
    agent --> agentconfig
    agentconfig --> user
    user --> agentconfig
    agent --> internal

    auth --> user
    auth --> internal
    internal --> auth
    internal --> agent
    internal --> agentconfig
    internal --> experienced
    internal --> newgrad
    internal --> persona
    seed --> agentconfig
    scheduler --> briefing
    scheduler --> experienced
    scheduler --> newgrad
    scheduler --> user
    common --> agent
```

그림에서 뺀 화살표(모두 코드에 있다)

| 가는 곳 | 가져다 쓰는 패키지 |
| --- | --- |
| `common` | `agent`, `agentconfig`, `auth`, `briefing`, `experienced`, `internal`, `newgrad`, `persona`, `seed`, `systemstatus`, `user` |
| `auth` | `agent`, `agentconfig`, `experienced`, `newgrad`, `persona`, `user` |

읽는 법

- `newgrad` 와 `experienced` 는 서로를 가져다 쓰지 않는다.
- 서로 마주 보는 화살표가 있다: `agent` ↔ `agentconfig`, `agent` ↔ `internal`, `agentconfig` ↔ `user`, `auth` ↔ `internal`, `auth` ↔ `user`(`user` → `auth` 는 위 표).
- `common --> agent` 는 `common/web/HealthController` 가 `agent.AgentClient` 를 쓰는 한 곳이다.
- `mail` 과 `apidocs` 는 다른 패키지를 가져다 쓰지 않는다.
- 이 그림은 `import` 만 본 것이다. 설정으로 이어지는 실행 시점의 연결(예: `GrantSource` 구현을 `user` 가 모아 읽는 것)은 화살표 방향과 다를 수 있다.

## 3. AI 리포트의 데이터 흐름 (지금 상태, 경력 면접만)

- 종류: 순서 그림. 신입은 면접 방이 없어 이 흐름을 타지 않는다.
- 리포트는 두 번 만들어진다. 먼저 면접 중에 받아 적은 말로(`LIVE`), 그 뒤 방 전체 음성을 다시 받아 적은 말로(`REFINED`).

```mermaid
sequenceDiagram
    autonumber
    actor IV as 면접위원
    participant FE as 화면
    participant BE as 백엔드 ExpRoomService
    participant RW as 백엔드 ExpReportWork
    participant DB as Oracle
    participant AG as Agent
    participant M as 모델 LLM · Whisper
    participant MW as 백엔드 ExpMailWork

    IV->>FE: 면접 종료를 누른다
    FE->>BE: POST /rooms/{ERM}/end
    BE->>DB: 방 LIVE → ENDED, 리포트 줄 PENDING
    Note over BE,DB: 실시간 기능을 쓰지 않는 면접이면 SKIPPED 로 두고 여기서 끝난다

    RW->>DB: 줄을 가져간다 PENDING → RUNNING
    Note over RW: 커밋 직후 스레드풀에서, 또는 30초마다 주기 작업으로
    RW->>AG: POST /internal/v1/rooms/{roomId}/finalize
    AG-->>RW: 202 남은 음성 처리 끝, 다시 받아 적기 시작
    Note over RW,AG: 마무리가 실패해도 지금까지 받아 적은 말로 진행한다

    RW->>AG: POST /internal/v1/reports (basis LIVE, 받아 적은 말, 확인할 점)
    AG->>M: 리포트 그래프가 LLM 을 부른다
    M-->>AG: 리포트 내용
    AG-->>RW: content, model
    RW->>DB: 리포트 저장 (LIVE)
    Note over RW,DB: 실패하면 RETRY, 다 실패하면 FAILED

    par 뒤에서 다시 받아 적기
        AG->>M: 방 전체 음성을 Whisper 로 다시 받아 적는다
        M-->>AG: 다시 받아 적은 말
    end
    AG->>BE: PUT /internal/v1/rooms/{roomId}/refined-transcript
    BE->>DB: 전사 통째로 교체, 리포트 줄 다시 PENDING
    Note over AG: 끝나면 음성을 지운다 (기본 설정은 메모리에만 둔다)

    RW->>DB: 줄을 가져간다 PENDING → RUNNING
    RW->>AG: POST /internal/v1/reports (basis REFINED)
    AG->>M: 리포트 그래프가 LLM 을 부른다
    M-->>AG: 리포트 내용
    AG-->>RW: content, model
    RW->>DB: 리포트 저장 (REFINED)
    RW->>MW: 메일 요청
    MW->>DB: 면접위원마다 메일 줄 넣기
    Note over MW: 메일이 켜져 있을 때만 보낸다 (기본은 끔)

    FE->>BE: 리포트 상태를 다시 읽는다
    BE-->>FE: AI 리포트
```

근거

| 단계 | 근거 |
| --- | --- |
| 1 ~ 3 | backend `docs/architecture.md` 4장 "면접 후"(`POST /rooms/{ERM}/end`, `ITV_EXP_INTV_RPT`) |
| 4 ~ 5, 7 ~ 11 | backend `experienced/report/service/ExpReportWork`(`afterCommit`, `scheduler/Schedules` 가 `app.experienced.report.poll-millis` 마다 부름, `agentClient.finalizeRoom`, `agentClient.createReport`, `ReportBasis.LIVE` · `REFINED`) |
| 6 | agent `app/api/internal.py` `POST /rooms/{room_id}/finalize`(202), agent `docs/architecture.md` 5장 |
| 8 ~ 9 | agent `app/graphs/report.py`(`brief` 또는 `overview → body` → `finalize`) |
| 12 ~ 15 | agent `app/live/post_stt.py`, `app/backend/client.py`(`PUT /rooms/{room_id}/refined-transcript`), backend `experienced/room/controller/ExpInternalRoomController` · `experienced/room/service/ExpRoomCallbacks.replaceRefined` |
| 16 ~ 21 | backend `experienced/report/service/ExpReportWork`(`refined` 일 때 `mailWork.request`) |
| 22 ~ 23 | backend `experienced/report/service/ExpMailWork`(표 `ITV_EXP_MAIL_SEND`), `application.yml` `MAIL_MODE:off` |
| 24 ~ 25 | frontend `lib/poll.js`, `features/interviewer/ReviewPage.vue` |

리포트 내용(`ReportContent`)에는 지원자 점수 · 합격 여부 칸이 없다(API 명세 4.3). 관련 결정은 [decisions/0003](decisions/0003-evaluation-stays-in-recruiting-system.md).

## 확인한 것과 확인하지 못한 것

- 그림의 연결은 위 근거 표의 코드 · 문서와 하나씩 맞춰 보았다.
- Mermaid 문법은 스크립트로 기계 검사만 했다(묶음 상자의 열고 닫음, 따옴표 짝, 화살표가 가리키는 이름이 모두 정의돼 있는지, 순서 그림의 참여자 이름). **실제로 그려 보지는 못했다**(이 PC 에 Mermaid 렌더러가 없고 새로 설치하지 않았다). 글자가 겹치는지 같은 보기 좋음은 확인되지 않았다.
- 서버 대수, 망 구분, 실제 사내 연결(채용 시스템, 모델, 메일, Redis)은 레포에 근거가 없어 **모름**이다.
