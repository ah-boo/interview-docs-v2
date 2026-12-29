# 전체 구조

> 다루는 것: 세 레포가 무엇을 맡고 어떻게 이어지는가, 교체 지점, 동시 20개 방을 어떻게 받는가.
>
> 메시지의 정확한 모양은 [03-api-contract.md](03-api-contract.md).
>
> 2026-11-18 회의로 바뀐 것(경력 우선, 신입은 실시간 기능을 쓰지 않음, 면접 종류는 직무 · 인성, 페르소나, 시스템 상태)과 반영 상태는 [01-scope.md](01-scope.md) 6장에 있다. 세 서비스의 경계와 통신 방식은 그대로다. 실시간 기능을 쓰지 않는 면접은 아래 "면접 중"과 "면접 후"의 흐름을 타지 않는다(방을 열고 닫기만 한다).

## 1. 구성

```
┌────────────────────┐   REST /api/v1 (JWT)    ┌────────────────────────┐   JPA    ┌─────────┐
│ interview-frontend │ ──────────────────────▶ │ interview-backend      │ ───────▶ │ Oracle  │
│ Vue 3 · JS · Vite 4│                         │ Java 8 · Spring 2.7.5  │          └─────────┘
│                    │                         │ 기록의 주인, 인증, 엑셀 │ ───────▶ Redis (토큰)      
│                    │                         └───────┬────────▲───────┘
│                    │              내부 REST          │        │ 내부 REST (콜백)
│                    │              X-Internal-Key     ▼        │
│                    │   WebSocket (방 입장권)  ┌────────────────────────┐
│                    │ ──────────────────────▶ │ interview-agent        │ ───────▶ 사내 LLM (DS API Hub)
└────────────────────┘   오디오 ↑ / 이벤트 ↓    │ Python · FastAPI       │ ───────▶ Whisper large-v3
                                               │ LangChain / LangGraph  │ ───────▶ Redis (방 상태, 이벤트 중계)
                                               └────────────────────────┘
```

| 레포 | 맡는 것 | 맡지 않는 것 |
| --- | --- | --- |
| frontend | 화면, 마이크 수집, 표시 | 업무 규칙, 권한 판단 |
| backend | DB의 모든 읽기·쓰기, 인증·권한, 엑셀 처리, 신입 시즌 · 조, 경력 면접 · 방 · 리포트 · 메일의 상태 | 모델 호출, 프롬프트, 오디오 처리 |
| agent | STT, 전사 다듬기, 화자 판정, 질문 매칭, 요약·질문·꼬리질문·평가·보고서 생성, 블라인드 검사 | DB 접근, 사용자 인증(입장권 검증만) |

경계의 이유:

- **backend가 DB를 독점**해야 DB 교체(H2 → Oracle)와 개인정보 통제가 한 레포에서 끝난다. 쓰기는 JPA, 여러 표를 묶는 조회는 MyBatis다(2026-12-04). 개발과 운영이 같은 DB 계정을 써서 개발 · 로컬의 표 이름 앞에는 `DEV_` 가 붙는다(2026-12-07. backend `docs/database.md` 3장).
- **agent가 AI를 독점**해야 모델 교체가 한 레포에서 끝나고, Python 생태계(LangGraph)를 그대로 쓴다.
- 오디오만 예외로 **브라우저 → agent 직접**이다. 20개 방의 오디오를 Java를 거쳐 중계하면 지연과 부하만 는다. 대신 backend가 발급한 5분짜리 입장권으로만 붙을 수 있다.

## 2. 데이터가 흐르는 길

### 면접 전

```
신입: 지원자 파일 8종 + 일정 파일 2종 ─▶ backend newgrad ─▶ 행 검증 · 블라인드 열 제거 ─▶ 조 계산
      ─▶ 저녁 자동 생성(또는 다시 만들기) ─▶ agent /new_grad/pre_report · /new_grad/career_summary · /new_grad/pre_questions
         (agent 가 backend 의 /internal/v1 조회로 지원자 정보 · 질문 유형 · JD · 설정을 읽어 간다) ─▶ 사전 리포트 · 질문 저장
경력: 채용 시스템(뷰. 기본은 견본) ─▶ backend experienced 지원자 정보 받기 ─▶ 첨부 글자 추출
      ─▶ agent /experienced/career_summary · /experienced/pre_report · /experienced/pre_questions
         (신입과 같이 agent 가 backend 의 /internal/v1 조회로 읽어 간다) ─▶ 사전 리포트 · 질문 저장
      채용 시스템 ─▶ backend experienced 면접 일정 받기 ─▶ 일정 맞추기(지원자 × 면접 종류)
```

신입 · 경력 모두 2026-12-24 부터 새 Agent 경로를 쓴다: backend 는 지원자 pk(신입은 시즌 ID:접수번호, 경력은 지원자 번호)와 유형만 보내고, agent 가 필요한 자료와 프롬프트(프롬프트 표에 없으면 agent 의 파일)를 backend 에서 읽어 사전 리포트(핵심 이력 · 검증해야 할 내용)와 질문(선정 근거 · 예상 꼬리 질문 · 평가 가이드 · 질문 스타일별 글)을 만든다. 경력은 사전 리포트를 면접 종류마다 따로 만들고 질문에 첫 질문 지수가 붙는다. backend 가 자료를 모아 보내던 옛 경로(`/internal/v1/briefings` 아래 셋)는 2026-12-24 에 지웠다. 자세한 것은 [03-api-contract.md](03-api-contract.md) 18장에 있다.

경력의 두 받기는 따로 돈다(2026-12-17). 관리자가 단추를 누를 때와 매일 19:30(`app.experienced.auto-sync-cron`)에 차례로 돌고 따로 성공 · 실패한다. 사전 리포트와 질문은 면접 일정이 없어도 만든다.

### 면접 중

```
마이크 ─PCM16 16kHz─▶ agent ─▶ 말소리 구간으로 자름 ─▶ Whisper ─▶ (partial 이벤트)
                               ─▶ LLM 다듬기 ─▶ 화자 판정 ─▶ (final 이벤트) ─▶ backend에 저장
                               ─▶ 면접관 말이면 준비된 질문·제안한 꼬리질문과 매칭 ─▶ (question.matched / followup.matched 이벤트)
                               ─▶ 준비된 질문이 물어지면 면접 전에 만든 예상 꼬리질문을 먼저 추천(모델 없이. 경력, 2026-12-24) ─▶ (followup 이벤트) ─▶ backend에 저장
                               ─▶ 지원자 답이 끝나면 꼬리질문(지금 질문 · 확인할 점을 함께 본다) ─▶ (followup 이벤트) ─▶ backend에 저장
```

### 면접 후

```
종료 ─▶ backend 리포트 줄(PENDING) ─▶ agent finalize ─▶ 받아 적은 말로 리포트 (LIVE)
        (뒤에서) 방 전체 음성 사후 STT ─▶ backend 콜백 ─▶ 전사 교체 ─▶ 리포트 다시 (REFINED)
        ─▶ 면접위원에게 메일(켜져 있을 때) ─▶ 음성 폐기
```

## 3. 교체 지점

| 바꾸려는 것 | 손대는 곳 | 방법 |
| --- | --- | --- |
| LLM | agent `config/providers.yaml` | `impl`과 주소·모델 이름을 바꾼다. 형식이 다르면 provider 한 파일 추가 |
| STT(Whisper) | agent `config/providers.yaml`, `app/providers/`(`whisper_http.py`) | 위와 같음. DS API Hub 규격은 어댑터 한 파일 |
| DB | backend `application-<profile>.yml` | 프로파일 전환. 엔티티·쿼리는 그대로 |
| Redis (단일 ↔ Sentinel) | backend·agent 설정 | 설정만 |
| 인증(개발용 ↔ AD SSO) | backend `auth`, frontend 로그인 화면 | `AuthProvider` 구현 추가 |
| 경력 지원자 · 일정 통로(견본 ↔ 채용 시스템의 읽기 전용 DB 테이블) | backend `experienced/sync/service/ExperiencedSource`(`app.experienced.source`) | 설정을 바꾼다(`EXPERIENCED_SOURCE=view`). 뷰를 읽는 구현 `ViewExperiencedSource` 가 있다(2026-12-09). 사내에서는 접속 정보 · 뷰 이름(`app.experienced.view.names.*`) · 조회 XML 의 칸 이름 · 파일 API 를 맞춘다(backend `docs/experienced-view.md`). 채용 시스템에서 받은 것은 아직 없어 이름은 지어낸 것이다 |
| 첨부파일 글자 추출(견본 ↔ 실제 추출기) | backend `experienced/attachment/service/AttachmentExtractor`(`app.experienced.extractor`) | 구현 추가 |
| 사내 사람 정보(사내 USERS · DEPARTMENT ↔ 견본) | backend `user/service/PersonDirectory`(`app.hr.mode`. 기본 `db` = 사내 표 읽기. 2026-12-18) | 설정만. 사내 표는 우리 표와 같은 DB 계정에 있어야 한다(backend `docs/inhouse-hr-tables.md`) |
| 메일(끔 ↔ 로그 ↔ Knox 메일) | backend `mail/MailSender`(`MAIL_MODE`) | 설정. Knox 메일은 `mail/KnoxMailSender`를 사내에서 채운다 |
| 엑셀 컬럼(신입 지원자 · 일정 파일) | backend `newgrad-columns.yml` | 설정만 |
| 블라인드·금지 질문 기준 | backend `newgrad-columns.yml`(컬럼), agent `config/blind_rules.yaml`(주제·표현) | 설정만 |
| 녹음 보관(안 함 ↔ 보관) | agent `audio.retention`, `audio.store` | 설정. 파일 저장 구현이 들어 있음(기본 꺼짐) |
| 화자 판정 방식 | agent `app/speaker/` | 판정기 추가·순서 변경 |
| 음성 입력(브라우저 마이크 ↔ Knox Teams) | agent 오디오 입력, frontend `audioOwner` | 미확정. Knox가 전사를 주면 STT 단계를 건너뛰는 입력을 더한다 |

## 4. 동시 20개 이상의 방 (신입 공채의 실시간 기능을 열었을 때)

| 걱정 | 대응 |
| --- | --- |
| Whisper·LLM API가 한꺼번에 몰림 | agent가 프로세스 전역 동시 호출 수를 제한하고 방마다 큐를 둔다. 밀리면 임시 글자(partial)를 건너뛰고 확정 전사를 우선한다 |
| 사내 LLM 을 동시에 부르면 10분쯤 잠김(2026-12-24 사내 확인) | agent 의 `LLM_SERIAL` 을 켜면 모든 LLM 호출이 문 하나를 지나 한 번에 하나만 나간다. agent 가 여러 대면 Redis 잠금으로 서버끼리도 차례를 지킨다(`redis`). 하나씩 불러도 잦으면 429 가 나므로(2026-12-28) `LLM_MIN_INTERVAL_S`(초)로 호출 사이를 띄운다. 그만큼 느려지므로 backend 가 agent 를 기다리는 시간을 올린다. 설명과 잰 시간은 agent `docs/concurrency.md` 2장 |
| LLM 다듬기가 늦음 | 제한 시간을 넘으면 다듬지 않은 문장을 그대로 확정한다. 면접 흐름이 멈추지 않는 것이 우선 |
| agent 한 대로 부족 | 방 상태와 이벤트 중계가 Redis에 있어 agent를 여러 대 띄울 수 있다(LLM 을 한 번에 하나만 부르는 잠금도 Redis 에 둔다). 한 방의 오디오 소켓은 한 대에 붙고, 같은 방의 다른 단말은 어느 대에 붙어도 이벤트를 받는다 |
| 사후 STT가 몰림(면접이 같은 시각에 끝남) | 사후 STT는 실시간보다 낮은 우선순위의 별도 제한으로 돈다. 초안 보고서는 사후 STT를 기다리지 않는다 |
| Whisper·LLM이 죽음 | 연속 3번 실패하면 그 모델을 30초 동안 부르지 않고 바로 실패로 처리한다(죽은 모델을 기다리느라 큐가 밀리지 않게). 30초 뒤 한 번만 시험 호출해 되면 다시 연다. LLM 의 429(호출이 너무 잦다)는 실패로 세지 않고 쉬었다가 다시 부른다(2026-12-28). 화면에는 무엇이 멈췄고 무엇을 계속 쓸 수 있는지 안내가 뜬다. 음성은 계속 받아 두어 사후 STT가 채운다 (agent `docs/providers.md`, frontend `docs/realtime-room.md`) |
| 사후 STT 실패 | 음성을 바로 버리지 않고 기본 30분 동안 들고 1분마다 다시 시도한다. 그 안에 안 되면 버리고 실패를 알린다. 30분이라는 값은 현업·보안 확인이 필요하다([05-open-questions.md](05-open-questions.md) 12번) |
| 방 음성의 메모리 | 16kHz PCM16은 분당 약 1.9MB. 30분 방 20개면 약 1.2GB. 방당 상한을 두고 넘으면 오래된 구간부터 버린다 |
| 보고서 1~2분 | 신입은 사전 리포트 한 번에 모델을 네 번, 학력 · 경력 요약에 한 번, 질문 한 번에 1 + 질문 스타일 수만큼 부른다(2026-12-24 새 Agent). backend가 한 번에 하나씩 만들고(2026-12-25) 제한 시간(기본 300초)을 건다. 사내 모델이 느리면 늘린다 |
| DB 쓰기 | 전사는 발화 단위 묶음 저장. backend는 무상태라 여러 대로 늘릴 수 있다. 예외(2026-12-16): 신입의 "사전 리포트 · 질문 n명 만들기"는 누른 것을 서버 한 대의 메모리에 적어 한 대 기준이고, 주기 작업은 두 대 기준으로 점검한 적이 없다([09-backlog.md](09-backlog.md) 5장의 "백엔드 주기 작업을 서버 여러 대 기준으로"). 하루 한 번 도는 두 작업(경력 지원자 정보 가져오기 19:30 · 신입 채용 시즌 자동 마감 00:10)과 신입 접수 세 작업(저녁 자동 생성 · 예약 · 사전 리포트가 없는 지원자)은 잠금 표 `SHEDLOCK` 으로 서버가 여러 대여도 한 번에 한 대만 돈다(2026-12-22. ShedLock. backend `docs/architecture.md` 5장 "주기 작업의 잠금") |

실제 수치(지연, 큐 깊이, 증설 기준)는 agent 레포 `docs/concurrency.md`에 부하 테스트 결과와 함께 있다. **사내 Whisper·LLM의 실제 처리 속도와 동시 호출 한도는 사내에서 다시 재야 한다**([08-import-checklist.md](08-import-checklist.md)).

## 5. 보안과 개인정보

- 블라인드 컬럼은 backend가 저장 단계에서 버린다. agent는 블라인드 제외본만 받는다(사전 리포트 · 질문은 agent 가 백엔드 조회로 읽어 가고, 지원자 번호는 조회 키다). agent는 면접 중 · 면접 뒤 리포트의 출력을 금지 주제 규칙으로 한 번 더 검사한다. **사전 리포트 · 질문 경로는 agent 가 지원자 자료를 받을 때 금지 칸을 지우고 금지 항목이 든 문장을 가린다(2026-12-29)**. 모델 호출부는 호출만 한다(사용자 결정): 출력은 다시 검사하지 않고, 지원자 번호가 든 pk 는 AI 지시문에 들어간다(그대로 두기로 했다. 2026-12-29 사용자 결정).
- 음성은 agent 밖으로 나가는 곳이 사내 Whisper뿐이다. 기본 설정에서 디스크에 쓰지 않는다.
- 서비스 간 호출은 `X-Internal-Key`(18장의 새 Agent 경로와 조회는 `X-API-Key`. 값은 같다), 브라우저 → agent는 방 입장권(JWT, 5분, 방 id 고정).
- 비밀값(JWT 키, 내부 키, 모델 API 키, DB 비밀번호)은 환경변수로만 넣는다. 레포의 기본값은 개발용이다. 백엔드는 local 이 아닌 프로파일(dev · prod)에서 개발용 기본 키를 거부하고(`SecretsGuard`), Agent에는 그 검사가 아직 없다.
- 조회 범위, 조회 기록, 보관 · 삭제처럼 아직 하지 않은 보안 일은 [10-roadmap.md](10-roadmap.md) 3장의 "보안에서 할 일"에 모아 두었다.
- 운영 DB의 개인정보 암호화(KMS)는 아직 적용하지 않았다. 사람 이름 · 지도교수 · 메일 주소 옆에 암호문(`_ENC`) · 해시(`_HASH`) 칸만 비워 둔 채 만들어 두었다(2026-12-17). 값을 채우고 평문 칸을 지우는 일은 사내에서 한다(고칠 곳: backend `docs/database.md` "개인정보 암호화를 붙일 때". 일정은 [10-roadmap.md](10-roadmap.md) 8주 차).

## 6. 포트와 실행 순서 (로컬)

| 서비스 | 포트 | 실행 |
| --- | --- | --- |
| backend | 8080 | `./gradlew bootRun` (프로파일 `local`: H2, 시드 데이터) |
| agent | 8000 | `.venv/Scripts/python -m uvicorn app.main:app --port 8000` (fake provider). 백엔드와 함께 띄울 때는 환경변수 `BACKEND_MODE=http`를 준다. 기본값은 가짜 백엔드라, 그대로 띄우면 전사와 꼬리질문이 백엔드에 저장되지 않고, 사전 리포트 · 질문도 Agent 의 견본 지원자만 된다(agent `docs/setup.md` 3장) |
| frontend | 5173 | `npm run dev:api` (또는 백엔드 없이 `npm run dev`) |
