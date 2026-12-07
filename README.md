# DSInterview — 프로젝트 문서

서비스 이름은 **DSInterview**다(면접 지원 서비스). 화면 이름과 디자인 방향은 frontend `docs/ui-guide.md`에 있다.

세 레포(frontend, backend, agent)에 걸친 문서다. 한 레포 안의 구조·설정·실행은 그 레포의 `docs/`에 있다.

```
interview/
  docs/                 ← 여기 (세 레포 공통)
  interview-frontend/   Vue 3 · JavaScript · Vite 4            화면
  interview-backend/    Java 8 · Spring Boot 2.7.5 · JPA       기록의 주인, 인증, 엑셀
                        (여러 표를 묶는 조회만 MyBatis)
  interview-agent/      Python · FastAPI · LangChain/LangGraph  AI, 음성
```

## 읽는 순서

| 순서 | 문서 | 내용 |
| --- | --- | --- |
| 맨 먼저 | [19-handoff-2026-11-30.md](19-handoff-2026-11-30.md) | 인수인계(2026-11-30): 지금 상태, 임시로 열어 둔 것, 확인하지 못한 것, 왜 그렇게 만들었는지, 사내 작업과 합치는 순서, 다음에 할 일 |
| 먼저 | [11-team-guide.md](11-team-guide.md) | 팀원 가이드: 새로 합류한 사람이 첫 주에 알아야 할 것 한 장. 첫날 할 일, 매일·매주의 흐름, 꼭 지킬 것, 막혔을 때 볼 곳 |
| 1 | [01-scope.md](01-scope.md) | 무엇을 만드는가. 신입/경력 차이, 면접 전·중·후 단계별 범위, 과제와 기존 시스템의 경계 |
| 2 | [02-architecture.md](02-architecture.md) | 세 레포의 역할과 연결, 교체 지점 표, 동시 20개 방 대응, 보안 |
| 3 | [03-api-contract.md](03-api-contract.md) | REST · WebSocket · 내부 API의 정확한 모양(원본) |
| 4 | [04-speaker-separation.md](04-speaker-separation.md) | Whisper에 화자분리가 없을 때의 대응책과 측정 결과 |
| 5 | [05-open-questions.md](05-open-questions.md) | 현업 확인이 필요한 것, 가정으로 만든 것, 답이 오면 바꿀 위치 |
| 6 | [06-collaboration.md](06-collaboration.md) | 3명 브랜치 규칙(`dev` + `main`), API 변경 절차, OpenCode 사용법과 skill 목록 |
| 7 | [07-legacy-porting-guide.md](07-legacy-porting-guide.md) | 기존 사내 코드(Python + Vue)의 기능을 가져오는 절차, 기능 대응표 |
| 8 | [08-import-checklist.md](08-import-checklist.md) | 반입 전·후 체크리스트, 사내 자원에 붙이는 순서 |
| 9 | [09-backlog.md](09-backlog.md) | 기능 후보 목록: 면접관·현업 입장에서 더 필요한 것, 우선순위 |
| 10 | [10-roadmap.md](10-roadmap.md) | 개발 일정: 1단계의 범위와 끝나는 날짜(2027-01-15), 2 · 3단계(안), 보안에서 할 일, 주별 목표와 세 명의 담당, 받아야 하는 자료와 확인하는 주, 일정을 바꾸는 방법. 매주 바뀐다 |
| 맨 먼저 | [mockup/dsinterview-mockup-v2.html](mockup/dsinterview-mockup-v2.html) | 목업(서버 없이 여는 HTML 한 파일. 가짜 데이터로 돈다). 2026-11-30에 frontend `faa1915` 로 만든 것이다. 화면 코드를 고치면 frontend 에서 `npm run build:mockup` 으로 새로 만들어 이 파일을 바꾼다 |
| 맨 먼저 | [23-mockup-diff-2026-11-30.md](23-mockup-diff-2026-11-30.md) | 2026-11-27에 받은 새 목업과 지금 화면의 차이: 새로 넣은 것, 다르게 만든 것, 아직 실제로 되지 않는 것, 정하지 않은 것 |
| 4 | [24-voice-capture-2026-12-01.md](24-voice-capture-2026-12-01.md) | 경력 화상 면접에서 음성을 받는 방법(안, 2026-12-01): 사내 음성 인식의 상황, 지원자 목소리를 면접위원 노트북의 브라우저 소리 공유로 받는 흐름 그림, 화자 구분, Whisper가 지어내는 글을 막는 방법과 따로 떼어 둔 파일, v2에서 고칠 곳, 확인할 것. 만들지 않았다 |
| 3 | [25-db-design-2026-12-02.md](25-db-design-2026-12-02.md) | DB 구조 점검과 바꿀 안(2026-12-02): 지금 DB 구조와 외래 키가 없는 것의 확인 결과, 신입 엑셀 10종(지원자 8종 + 일정 2종)을 저장하는 두 안(JSON 한 덩어리와 10종을 모두 표로 나누기)의 전체 그림 · 시나리오 · ERD, 조 매핑과 사전 질문 생성, 면접위원마다 다른 질문과 페르소나의 두 안, 로그인과 권한, 정해야 하는 것. 바꿀 안은 만들지 않았다. 그 뒤의 설계(2026-12-04)와 구현은 backend `docs/db-v2/20261204/`에 있다 |
| 10 | [20-wbs-2026-11-30.xlsx](20-wbs-2026-11-30.xlsx) | WBS(엑셀, 2026-11-30): 1단계의 일 117건(이미 만든 것 43건, 남은 일 74건)을 대 · 중 · 소 3단계로 나눈 표. 주별 간트 막대, 담당자 · 진척률 · 실제 일자 · 공수 칸(비어 있다)이 있다. 남은 일의 주와 자리는 제안이다 |
| 10 | [20-wbs-2026-11-30.html](20-wbs-2026-11-30.html) | WBS 를 웹 화면으로 보는 파일(보기 전용, 서버 없이 연다). 주별로 남은 일의 양, 진척, 작업마다의 일정 막대. 고치는 것은 엑셀 파일에서 한다 |
| 08 | [22-packages-2026-11-30.csv](22-packages-2026-11-30.csv) | 세 레포가 받는 패키지와 버전 431건(엑셀로 연다). 사내 미러에 있는지 대조하는 용도 |
| 회의 | [21-meeting-questions-2026-12-02.md](21-meeting-questions-2026-12-02.md) | 12/2 회의에서 물을 것 한 장: 받을 자료 2건, 답을 받고 싶은 것 5건, 협의할 것 3건(05번 문서의 59 ~ 69번에서 뽑았다) |
| 회의 | [13-minutes-2026-11-11.md](13-minutes-2026-11-11.md) | 11/11 현업 회의록: 과제 범위, 필요한 데이터, 위험, 현업 희망 일정. 11/18에 바뀐 것을 표로 붙였다 |
| 회의 | [14-minutes-2026-11-18.md](14-minutes-2026-11-18.md) | 11/18 현업 회의록: 목업에 대한 의견, 정한 방향(경력 위주, 신입은 실시간 잠금), 각자 할 일. 11/25 회의에서 바뀐 것은 16번에 있다 |
| 회의 | [16-minutes-2026-11-25.md](16-minutes-2026-11-25.md) | 11/25 현업 회의록: 용어(지원자, 면접위원), 평가 기능 제외, 방 단위의 매핑, 사업부 권한, 여러 페르소나, 메일 발송. 화면의 용어와 평가 제외만 먼저 반영했다(17의 6장). 12/2 회의에서 바뀐 것은 26번에 있다 |
| 회의 | [26-minutes-2026-12-02.md](26-minutes-2026-12-02.md) | 12/2 현업 회의록(5차): Knox Teams API 사용 불가, 일정 파일의 인성/직무 토글, 신입 사업부별 진행과 DB 이력, 보고서 화면의 글린포 평가표와 바로가기, 개별 질문 재생성 검토, 확인할 것 5건, 각자 할 일. **지금 기준이다.** 받은 회의록을 그대로 옮겼다 |
| 정리 | [17-notes-2026-11-26.md](17-notes-2026-11-26.md) | 11/26 작업 정리: 사내 작업의 인계 내용과 설계 원칙, 방 배치를 이해한 방식과 화면 구상, 경력 이력서에서 정보 뽑기, 가리기, 지금 목업에 먼저 반영한 것 |
| 회의 | [15-feasibility.md](15-feasibility.md) | 현업에 분명히 말할 것: 어려운 것, 조건이 붙는 것, 아직 판단할 수 없는 것. 회의에 가져가는 자료다 |
| 도구 | [18-claude-skills.md](18-claude-skills.md) | Claude Code 스킬 안내: 화면, 코드 검토, 문서·산출물, 작업 환경 설정에 쓸 만한 스킬과 부르는 방법, 이 프로젝트에 맞지 않는 스킬 |
| 자료 | [confluence/README.md](confluence/README.md) | 사내 컨플루언스에 올릴 자료: 시스템 구성 5장, 처리 흐름·구조 15장. 항목마다 한 줄 설명과 그림 한 장 |

## 처음 온 사람

[11-team-guide.md](11-team-guide.md)에 첫 주에 알아야 할 것이 한 장으로 있다. 요약하면:

1. 01, 02를 읽는다.
2. 맡을 레포의 `README.md` → `AGENTS.md` → `docs/setup.md` 순으로 읽고 로컬에서 띄운다.
3. 세 서비스를 함께 띄워 한 바퀴 돌려 본다(02의 6장).
4. 06의 규칙을 읽고 첫 PR을 낸다.

문서에 나오는 "과제 담당자"는 이 과제를 맡아 현업과 이야기하는 사람이다(문서에서 결정의 출처로 쓴다).

## 레포별 문서

| 레포 | 먼저 볼 것 | 그 밖 |
| --- | --- | --- |
| frontend | `README.md`, `AGENTS.md` | `docs/architecture.md`, `realtime-room.md`, `ui-guide.md`, `setup.md`, `auth.md`, `open-questions.md`, `licenses.md` |
| backend | `README.md`, `AGENTS.md` | `docs/architecture.md`, `setup.md`, `database.md`, `erd.md`, `db-v2/`, `auth.md`, `mail.md`, `open-questions.md`, `licenses.md` |
| agent | `README.md`, `AGENTS.md` | `docs/architecture.md`, `setup.md`, `providers.md`, `audio-pipeline.md`, `speaker-separation.md`, `concurrency.md`, `blind-rules.md`, `prompts.md`, `open-questions.md`, `licenses.md` |

세 레포 모두 `docs/contract/api-contract.md`(API 명세 복사본)와 `.opencode/skills/`(OpenCode용 작업 절차)가 있다.

## 지금 상태

- 반입은 1주 차에 끝났다. 그 뒤에 바뀐 것은 주차별로 사내 레포에 올린다.
- 11/18 · 11/25 · 12/2 현업 회의의 결정은 API 명세와 세 레포에 반영했다. 지금 기준 회의록은 26번이다. 1단계 개발은 2027-01-15에 끝내는 것이 목표다(10).
- **fake AI**(가짜 LLM·STT)로 전체 흐름이 돈다. 실제 사내 LLM·Whisper·Oracle·Redis Sentinel·AD SSO는 사내에서 설정을 바꿔 붙인다(08). 경력 지원자 가져오기 · 첨부 글자 추출 · 사내 사람 정보도 견본 구현이다(prod 에서는 견본이면 서버가 뜨지 않는다).
- 개인정보 암호화(KMS)는 아직 없다. 적용 방식이 나오면 8주 차에 붙인다(10).
- AI 결과의 **품질**은 실제 모델을 붙인 뒤에 검증한다. fake는 모양과 흐름만 맞춘다.
- 현업 시연은 서버 없이 여는 목업 한 파일([mockup/dsinterview-mockup-v2.html](mockup/dsinterview-mockup-v2.html))로 한다. 주차별 목업은 v2에서 없앴다.
