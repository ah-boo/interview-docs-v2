# 팀원 가이드

> 다루는 것: 이 프로젝트를 처음 받은 사람이 알아야 할 것을 한 장으로 모았다. 무엇을 만드는지, 지금 어디까지 됐는지, 첫날 할 일, 자리마다 먼저 할 일, 매일·매주의 흐름, 꼭 지킬 것, 막혔을 때 볼 곳.
>
> **2026-11-30에 0 · 2 · 3 · 8 · 9장을 다시 썼다.** 2026-11-27에 받은 새 목업(v2)을 기준으로 화면과 서버를 다시 만들었고, 11/25 회의의 결정(평가 기능 제외, 지원자 · 면접위원이라는 말, 신입은 조 단위, 여러 페르소나, 메일)이 들어가 있다. 지금 상태는 [README.md](README.md)의 "지금 상태"와 [18-db-screen-port-plan-2026-12-14.md](18-db-screen-port-plan-2026-12-14.md) 맨 앞에 있다. 11/30 인수인계 문서(19번)는 2026-12-15 에 지웠다(git 기록에 있다).
>
> 4 ~ 7장(자리, 매일 · 매주의 흐름, 꼭 지킬 것)은 2026-11-19에 쓴 것이다(5 · 6장의 브랜치 규칙만 2026-12-18 실제에 맞춰 고침: `dev` 브랜치와 주간 태그는 쓰지 않는다). 4장의 "이번 주 · 다음 주" 표는 그때의 것이라 [10-roadmap.md](10-roadmap.md)를 본다. 여기는 요약이고 규칙의 원본은 각 문서에 있다. 이 문서와 원본이 다르면 원본이 맞다.

## 0. 처음 모여서 같이 볼 순서

1. [README.md](README.md)의 "지금 상태"와 [18-db-screen-port-plan-2026-12-14.md](18-db-screen-port-plan-2026-12-14.md) 맨 앞의 진행 상태를 같이 읽는다.
2. 목업을 연다(3장 4번). 관리자로 신입(지원자 · 질문, 면접 일정)과 경력을 보고, 면접위원으로 신입 조 면접과 경력 면접 한 건을 면접 전 → 중 → 후로 따라가 본다.
3. 이 문서의 1장과 2장을 읽는다: 무엇을 만들고, 어디까지 됐고, 무엇이 안 됐는가.
4. [minutes/03-minutes-2026-11-25.md](minutes/03-minutes-2026-11-25.md)와 [minutes/05-minutes-2026-12-02.md](minutes/05-minutes-2026-12-02.md), [minutes/06-minutes-2026-12-10.md](minutes/06-minutes-2026-12-10.md), [minutes/07-minutes-2026-12-16.md](minutes/07-minutes-2026-12-16.md), [minutes/08-minutes-2026-12-21.md](minutes/08-minutes-2026-12-21.md)를 읽는다. 지금 방향의 근거다(12/21 회의록이 지금 기준이다).
5. [10-roadmap.md](10-roadmap.md)의 2장(1단계 범위)과 3장(주별 일정, 받아야 하는 자료)을 본다.
6. 자리(A·B·C)를 정한다(4장).
7. 각자 3장대로 로컬에서 띄운다.

## 1. 한눈에

- **만드는 것**: DSInterview. 면접관이 면접 **전**에 지원자를 파악하고, 면접 **중**에 질문과 꼬리질문을 보며 진행하고, 면접 **후**에 평가와 보고서를 정리하도록 돕는 웹 서비스다. 합격 여부는 사람이 정하고 AI의 결과는 모두 참고용이다. → [01-scope.md](01-scope.md)
- **방향(11/18 회의)**: 경력 채용(화상 면접)을 먼저 만든다. 신입(대면 면접)은 녹음과 실시간 꼬리질문을 쓰지 않고, 미리 만든 질문과 예상 꼬리질문만 준다. 면접 종류는 신입도 경력도 두 가지다(신입은 직무 면접 · 인성 면접, 경력은 기술면접 · HR면접. 2026-12-17 이름 바꿈). → [minutes/02-minutes-2026-11-18.md](minutes/02-minutes-2026-11-18.md)
- **레포 세 개**

  | 레포 | 맡는 것 | 스택 |
  | --- | --- | --- |
  | `interview-frontend` | 화면, 마이크 수집 | Vue 3, JavaScript, Vite 4, Tailwind 3 |
  | `interview-backend` | DB의 모든 읽기·쓰기, 인증·권한, 엑셀, 상태 관리. 폴더는 업무 → 계층 순(예: `experienced/schedule/controller`) | Java 8, Spring Boot 2.7.5, JPA(쓰기) · MyBatis(여러 표 조회), Oracle |
  | `interview-agent` | AI와 음성(사전 리포트 · 질문, 전사, 화자 구분, 꼬리질문, 평가, 보고서) | Python 3.12, FastAPI, LangGraph |

  외부에서는 새 목업 기준으로 다시 만든 것을 `interview-frontend-v2` · `interview-backend-v2` · `interview-agent-v2` · `interview-docs-v2` 라는 이름으로 올렸다. 이 문서에서 frontend · backend · agent 라고 적은 것은 이 레포들이다.

  경계는 두 줄로 기억한다: **DB는 backend만 만진다. AI는 agent만 부른다.** → [02-architecture.md](02-architecture.md)
- **API 명세**: 세 레포가 서로 주고받는 주소와 값의 이름·모양을 적은 문서다([03-api-contract.md](03-api-contract.md)). 화면, 백엔드, agent를 따로 만들어도 맞물리는 것은 모두가 이 문서대로 만들기 때문이다. 원본 하나와 세 레포의 복사본(`docs/contract/api-contract.md`)이 있고 네 개가 항상 같아야 한다. 파일 이름과 skill 이름에는 예전 이름인 contract가 남아 있다.
- **일정**: 1차(1단계) 개발은 2027-01-22에 끝낸다(2단계를 시작하는 날은 정하지 않았다). 2월 중에 경력 채용에 오픈해 실제 면접에 쓸 예정이라, 보안과 운영 준비가 그 전에 끝나야 한다. 12/18까지 현업의 확인이 필요한 일을 끝내고, 12/24에 기능 구현을 마감한다. 매주 수요일에 현업 회의가 있다. → [10-roadmap.md](10-roadmap.md)

## 2. 지금 어디까지 됐나 (2026-11-30)

전부 외부 개발 환경에서 확인한 것이다. AI 는 **가짜 AI(fake)** 가 기본이고, 외부의 실제 모델로도 흐름을 봤다(2026-12-25. 받아 적기는 가짜뿐이다). 사내 DB, 사내 LLM·Whisper, AD SSO, 개인정보 암호화는 아직 붙이지 않았다. AI 결과의 품질은 사내 모델을 붙인 뒤에 본다.

| 묶음 | 된 것 | 안 된 것 |
| --- | --- | --- |
| 관리자 신입 | 채용 시즌(만들기 · 마감 · 자동 마감), 지원자 파일 8종과 면접 일정 파일 2종 올리기(유형은 기본사항의 채용차수로 지원자마다 정해진다. 일정 파일은 면접 차수마다 온 파일을 여러 개 넣고 파일마다 면접 종류를 고른다. 2026-12-21), 지원자 목록과 질문 확인, 다시 만들기(한 명은 바로, 여러 명은 차례로 또는 시각을 정해), 질문 엑셀 내려받기, 면접 일정과 조 고치기 | 고객 양식의 실제 엑셀로 올려 본 적이 없다. 유형마다 파일이 따로 오는지 모른다(05의 61번. 섞여 와도 받는다). 일정 파일의 조 이름은 차수마다 겹치지 않는다고 보고 같은 이름은 한 조로 합친다(05의 89번. 2026-12-22 사용자 확인). 시즌이 끝난 뒤 자료를 지우는 기능이 없다(69번) |
| 관리자 경력 | 지원자 정보 가져오기, 첨부파일 글자 추출, 면접 일정 보기, 리포트와 메일 상태, 주소로 지원자 상세 바로 열기(`/experienced?applicant=`. 2026-12-18) | 채용 시스템의 뷰를 읽는 구현은 있다(2026-12-09. 뷰 · 칸 이름은 지어낸 것이고 기본은 견본. backend `docs/experienced-view.md`). 글자 추출은 견본을 주는 가짜 구현이다(실제 추출기가 없다). 경력 이력서 처리는 사내에서 만든 것(여러 형식의 파일 → 파일마다 정규식 블라인드 → LLM)을 기반으로 한다. 리포트 메일은 꺼 두었다(59번) |
| 면접위원 | 신입 조 면접(사전 리포트, 질문과 예상 꼬리 질문, 질문 창), 경력 면접 전 · 중 · 후(AI 리포트의 핵심 검증사항 확인 결과 · 대화 기록), 페르소나 선택 상자와 질문 상세 팝업(2026-12-23), 글로벌인재포털 바로가기, 경력 면접 화면의 바로가기 주소(면접 종류 코드 + 지원자 번호. 2026-12-18) | 실제 화상 회의의 소리를 받아 본 적이 없다. 질문 창을 어떤 창으로 할지 정해지지 않았다(60번). 면접일이 지난 조는 볼 수만 있고 질문 창을 띄우지 않는다. 글로벌인재포털 주소가 비어 있다(73번). 바로가기 주소에 넣을 면접 종류 코드의 실제 값과 SSO 를 잇는 방법이 남았다(78번) |
| 에이전트 관리 | 유형과 면접 종류, 질문 유형(우선순위 · 대상 조건 · 금지 질문) · 질문 생성 설정, 꼬리 질문 추천, 리포트 작성 설정 | 들어 있는 내용은 지어낸 견본이다(사내에 정리된 것으로 바꾼다). 리포트 작성 설정은 경력의 면접 뒤 AI 리포트가 그대로 따른다(2026-12-25) |
| 시스템 관리 | 사용자와 권한, 시스템 상태(AI 모델 보기 · 저녁 자동 생성 포함 한 화면)(코드 관리 · 질문 은행은 2026-12-15 에 없앴다). 관리자는 머리줄의 "관리자 \| 면접위원" 버튼으로 면접위원 화면을 연다 | 사람 정보는 사내 USERS · DEPARTMENT 를 읽는다(`app.hr.mode` 기본 `db`. 견본으로 띄우려면 `HR_MODE=fake`). 실제 사내 표로는 아직 확인하지 못했다. 처음 관리자는 `INITIAL_ADMINS`로 넣는다. AI 모델은 화면에서 바꿀 수 없다 |
| 서버 뒤쪽 | 신입 질문의 저녁 자동 생성(21:00 ~ 06:00), 면접위원은 자기 면접만 조회, 조 고치기의 동시 저장 막기 | 서버 두 대로 띄워 본 적이 없다 |
| Agent | 사전 리포트와 질문(새 Agent `app/dsagent/`. 지원자 정보 · 질문 유형 · JD · 생성 설정 · 질문 스타일을 백엔드에서 읽어 만든다. 2026-12-24), 실시간 전사 · 화자 판정 · 꼬리 질문, 평가, 리포트, 대신 쓸 모델(실패하거나 느릴 때), 키 여러 개로 나눠 부르기, LLM 을 한 번에 하나만 부르기(`LLM_SERIAL`) | 신입 사전 리포트 · 질문은 사내 LLM 으로 돌려 봤고, 동시에 부르면 10분쯤 잠겨 한 번에 하나만 부르는 설정을 넣었다(2026-12-24. 사내에서 켜 보는 것은 아직). 그 밖은 사내 모델로 해 본 것이 없다. 호출 제한의 수를 모른다(64번). 페르소나를 질문에 반영하는 것과 예상 꼬리 질문 만들기는 2026-11-30에 넣었다(2026-12-24 · 25 에 외부의 실제 모델로도 돌려 봤다. 글의 품질은 보지 않았고 사내 LLM 으로는 신입만 돌려 봤다). 지원자 유형을 질문에 반영하는 것, 면접 중 꼬리 질문의 페르소나는 2026-12-06에 넣었다(가짜 모델로 봤고, 면접 방의 흐름은 2026-12-24 에 외부의 실제 모델로도 돌려 봤다) |
| 확인 | frontend `npm run check`, backend 테스트 351건, agent 테스트 302건(2026-12-29). 세 서비스를 함께 띄운 확인 일부 | Oracle, Redis, 리눅스 서버에서 돌려 본 적이 없다. 면접 방은 2026-12-24 에 붙여서 돌려 봤다. "차례로 도는 것"은 보지 못했다([08-import-checklist.md](08-import-checklist.md)의 "2026-11-29 반입 전 확인 기록") |

- 정하지 못한 것은 [05-open-questions.md](05-open-questions.md), 남은 일은 [09-backlog.md](09-backlog.md).
- 현업의 답을 기다리는 것은 [05-open-questions.md](05-open-questions.md)(다음 회의에 가져갈 것은 59 ~ 63번, 66 ~ 69번. Hub 담당에게는 64 · 65번), 현업에 어렵다고 말할 것은 [12-feasibility.md](12-feasibility.md).
- 사내에는 2026-12-15 부터 전체를 한 번에 옮기고, 사내 DB 는 지운 뒤 통째로 다시 만든다(backend `docs/database.md`).
- DB 의 표 · 칸 이름은 명명 규칙을 따른다(2026-12-17. backend `docs/db-naming-rule.md`): 대문자 + 약어 + 종류 끝말(`ITV_NEW_APLCNT_MST`, `REG_DT`). 이름은 지어내지 않고 약어 사전(backend `db/naming/abbreviations.tsv`)에서 찾고, 유니크(UK)는 쓰지 않는다. Java 필드 이름과 API 응답은 풀어 쓴 영어 그대로다.
- 사람 이름 · 메일 · 전화번호 · 주민번호 · 계좌번호 · 생일 칸을 만들 때는 `_ENC`(암호문) · `_HASH`(해시) 칸을 함께 만든다(2026-12-17. 빠지면 backend 빌드가 실패한다). 지금은 비워 두고 평문 칸으로 개발한다. 암호화는 사내에서 붙인다.

## 3. 첫날 할 일

1. [01-scope.md](01-scope.md)와 [02-architecture.md](02-architecture.md)를 읽는다(각 10분).
2. 주로 맡을 레포의 `README.md` → `AGENTS.md` → `docs/setup.md` 순으로 읽고 로컬에서 띄운다.

   | 레포 | 띄우기 | 확인 명령(합치기 전에 통과) |
   | --- | --- | --- |
   | frontend | `npm ci` 뒤 `npm run dev` (백엔드 없이 모의 데이터) | `npm run check` |
   | backend | `./gradlew bootRun` (H2 + 시드 데이터, 8080). Agent 없이 AI 작업까지 보려면 `AGENT_MODE=fake ./gradlew bootRun` | `./gradlew build` |
   | agent | 처음 한 번 `python -m venv .venv` → `.venv/Scripts/python -m pip install -r requirements-dev.txt`. 그다음 `.venv/Scripts/python -m uvicorn app.main:app --port 8000` (fake 모델). 리눅스는 `.venv/bin/python` | `.venv/Scripts/python -m pytest` |

3. 세 서비스를 함께 띄워 한 바퀴 돌려 본다: 백엔드 → agent → 프런트(`npm run dev:api`).
   - **Agent는 환경변수 `BACKEND_MODE=http`로 띄운다.** 기본값은 가짜 백엔드라, 그대로 띄우면 면접 방은 열리지만 전사와 꼬리질문이 백엔드에 저장되지 않는다(agent `docs/setup.md` 3장). 사전 리포트 · 질문도 Agent 의 견본 지원자(`A-NEW-001` · `A-EXP-001`)만 되고 백엔드의 지원자는 실패한다.
   - 로그인은 임시 로그인이다. 견본 Knox ID 는 backend `docs/setup.md`에 있다.
   - **전사와 리포트까지 보려면 면접위원(E1002)으로 들어가 경력의 견본 면접으로 간다**: 사전 리포트 → 면접 방 → 종료 → 리포트.
   - 신입은 관리자(E1001)로 지원자 파일과 면접 일정 파일을 올리고(견본 파일 넣기), 지원자 한 명의 "다시 만들기"로 질문을 만든 뒤, 면접위원으로 조 면접을 본다. 신입은 방이 없어 전사와 리포트가 없다(실시간 기능은 에이전트 관리에서 에이전트마다 켜고 끈다).
   - 신입의 질문은 올린다고 바로 만들어지지 않는다. 21:00 ~ 06:00에 저녁 자동 생성이 만든다(backend `docs/setup.md` 7장). 낮에 보려면 "다시 만들기"를 누르거나 `app.briefing.night.start` · `end` 를 바꿔 띄운다.
   - 예전에 띄운 적이 있어 backend에 `data/` 폴더가 남아 있으면 지우고 다시 띄운다(표와 열이 바뀌었다. 2026-12-07 부터 로컬의 표 이름 앞에 `DEV_` 가 붙는다. backend `docs/setup.md`).
4. 목업을 열어 본다: 문서 폴더의 [mockup/dsinterview-mockup-v2.html](mockup/dsinterview-mockup-v2.html)을 더블클릭해 연다(2026-12-30에 만든 것). 화면 코드를 고친 뒤의 것은 frontend 에서 `npm run build:mockup` 을 돌리면 레포의 위 폴더에 `dsinterview-mockup-v2.html` 로 생긴다. 현업 회의에서 보여 주는 화면이 이것이다(서버 없이 가짜 데이터로 돈다).
   - 목업의 가짜 서버는 실제 서버와 다른 곳이 있다(예약을 적어만 둔다 등).
5. 레포 루트에서 OpenCode를 열고 "이 레포의 skill 목록을 알려 줘"라고 물어 `AGENTS.md`와 skill이 읽히는지 본다.
6. [06-collaboration.md](06-collaboration.md)를 읽고 작은 것 하나를 골라 첫 PR을 낸다.

## 4. 누가 무엇을

레포가 아니라 흐름으로 나눈다. 세 명 모두 세 레포를 고친다.

| 자리 | 맡는 흐름 | 주로 고치는 곳 | 겸하는 역할 |
| --- | --- | --- | --- |
| A | 데이터와 운영(등록, 매칭 파일, 채용 시스템 연결, 일정, 관리 화면) | 백엔드, 관리 화면 | 병합 담당 |
| B | AI와 실시간(전사, 화자, 꼬리질문, 보고서) | Agent, 면접 방 | AI 품질 담당 |
| C | 면접관 화면과 평가(준비, 평가, 보고서 화면) | 프런트엔드, 평가 쪽 백엔드 | 현업 소통·시연 담당 |

자리마다 먼저 할 일이다. 주별 전체는 [10-roadmap.md](10-roadmap.md) 3장에 있다.

| 자리 | 3주 차(~11/20. 그때 적은 것) | 4주 차(11/23~27. 그때 적은 것) | 먼저 읽을 것 |
| --- | --- | --- | --- |
| A | 11/18 반영분을 사내 레포에 올리기. Oracle에 스키마 올리기(새 표와 열 포함), Redis 연결 | Oracle·Redis로 전체 흐름 확인. 임시 로그인. 면접 대상자 엑셀 샘플을 받으면 올려 보기. 보안 7 · 9 · 13번: 사내 개발 서버의 키를 환경변수로, 임시 로그인을 열면 접속할 수 있는 곳 제한, HTTPS와 WebSocket 설정 확인([10-roadmap.md](10-roadmap.md) 3장의 "보안에서 할 일") | backend `docs/database.md`, [08-import-checklist.md](08-import-checklist.md) 3장 |
| B | 사내 LLM·Whisper에 접속되는지 확인. Agent 문서를 11/18 반영 상태로 맞추기. agent 테스트 돌리기 | 사내 LLM으로 사전 리포트 만들기. Agent에 면접자 유형 반영, 면접 중 꼬리질문에 페르소나 반영(예상 꼬리질문과 면접 전 질문의 페르소나는 2026-11-30에 만들었다. 사내 모델로 확인한다). 보안 7 · 8 · 10번: Agent에 개발용 기본 키 검사, API 문서 화면 끄기, 사내 AI에 자료를 보내도 되는지 확인([10-roadmap.md](10-roadmap.md) 3장의 "보안에서 할 일") | agent `docs/providers.md`, `docs/prompts.md`, `docs/open-questions.md`, API 명세 4.1 |
| C | 4주 차 목업 확인. 1단계 범위 자료와 [12-feasibility.md](12-feasibility.md) 다듬기. 현업에 받을 자료 다시 요청 | 11/25 회의 시연과 1단계 범위 합의. 회의 의견을 [09-backlog.md](09-backlog.md)에 적기 | frontend `docs/setup.md`, [05-open-questions.md](05-open-questions.md) |

- 리뷰는 영역이 다른 사람이 본다. → [10-roadmap.md](10-roadmap.md) 4장
- 받을 자료가 와야 시작할 수 있는 일이 많다(신입 엑셀·매칭 파일, 경력 DB 테이블, 평가 양식, 질문 가이드, 용어집). 무엇을 누구에게 받는지와 오지 않았을 때의 대안은 [10-roadmap.md](10-roadmap.md) 3장의 "받아야 하는 자료"와 [12-feasibility.md](12-feasibility.md) 2장에 있다. 오기 전에는 가상 데이터로 만든다.

## 5. 매일의 흐름

```
main에서 작업 브랜치를 딴다 → 고친다 → 확인 명령 통과 → PR → 리뷰 → main에 일반 병합
```

- 아침에 `git pull --rebase`로 `main`을 당겨 온다.
- 작업 브랜치 이름은 무엇을 하는지 알 수 있게 짓는다(정해진 꼴은 없다. 예: `경력-면접-바로가기-주소`). **하루 이틀 안에** 합친다. 오래 들고 있지 않는다.
- PR은 작게 낸다(리뷰하는 사람이 15분 안에 읽을 크기). 포맷 바꾸기·파일 이동은 기능 변경과 다른 PR로 낸다.
- PR 제목(= 커밋 메시지)은 `<영역>: <무엇을 왜>` 한 줄, 한국어. 예: `speaker: 되묻기 구간 규칙 추가`. API 명세를 바꾸면 앞에 `[API 변경]`.
- PR에 확인 명령을 돌린 결과를 붙인다. API 명세를 건드렸으면 네 파일이 같은지 비교한 결과도 붙인다.
- 리뷰는 1명, 영역이 다른 사람이 본다. API 명세를 바꾸는 PR은 세 명 모두 확인한다.
- `main`에는 직접 커밋하지 않는다. PR로만 합친다.
- `main`이 깨졌으면 새 작업보다 복구가 먼저다.
- 덜 끝난 기능은 화면에 연결하지 않은 채 합친다. → [06-collaboration.md](06-collaboration.md) 2장

`dev` 브랜치는 두지 않는다. 외부의 네 레포는 작업 브랜치를 PR로 `main`에 바로 합친다.

## 6. 매주의 흐름

| 요일 | 하는 일 |
| --- | --- |
| 월 | 지난 회의의 의견을 후보에서 골라 이번 주 할 일을 정한다. 받아야 하는 자료가 왔는지 본다 |
| 화 | 오전에 합치기 마감. 세 서비스를 띄워 통합 확인. 여러 레포에 걸친 작업은 같은 때에 합친다(주간 태그는 붙이지 않는다). 큰 변경은 이날 합치지 않는다 |
| 수 | 현업 회의. 목업(한 파일)으로 시연하고, 사내 연결 결과는 개발 서버에서 보여 준다. 나온 의견은 받아 적고 그 자리에서 날짜를 약속하지 않는다. 어려운 것은 그 자리에서 어렵다고 말한다([12-feasibility.md](12-feasibility.md)) |
| 목·금 | 개발 |

현업 의견과 작업 중에 나온 아이디어는 [09-backlog.md](09-backlog.md)에 후보로 넣고(적는 법은 그 문서 맨 위), 다음 월요일에 넣을지 정한다. → [10-roadmap.md](10-roadmap.md) 5·6장

## 7. 꼭 지킬 것

어기면 다른 두 사람이 멈추거나, 되돌리기 어려운 것들이다.

1. **API 명세가 먼저다.** 경로·필드·열거형·WebSocket 이벤트는 `docs/contract/api-contract.md`를 따른다. 필요한 값이 API 명세에 없으면 임의로 만들지 않는다. 바꿀 때는 먼저 공유하고 합의한 뒤, 원본([03-api-contract.md](03-api-contract.md))과 세 레포의 복사본을 **같은 날 같은 내용으로** 고친다. 네 파일이 같아야 한다. → [06-collaboration.md](06-collaboration.md) 4장, 각 레포의 skill `change-api-contract`
2. **블라인드 항목을 저장·응답·AI 입력에 넣지 않는다.** 성별, 생년월일, 가족, 주소, 출신 지역 등이다. agent로 가는 자료에는 면접자 이름과 수험번호도 넣지 않는다(예외: 사전 리포트 · 질문의 새 Agent 경로는 지원자 번호를 조회 키로 보낸다. 2026-12-24. Agent 가 AI 에 넣기 전에 빼던 것은 2026-12-29 에 없앴다: 모델 호출부는 호출만 한다. 글 속의 금지 항목은 Agent 가 지원자 자료를 받을 때 가리고, 지원자 번호는 AI 지시문에 들어가는 그대로 두기로 했다).
3. **실제 사람의 정보, 사내 주소, 비밀키를 코드·테스트·문서에 쓰지 않는다.** 시드와 샘플은 가상의 인물만. 비밀값은 환경변수 이름만 적는다. 현업에게 받은 파일(엑셀 샘플, 매칭 파일, 양식)은 레포에 넣지 않는다.
4. **개인정보 암호화가 붙기 전에는 개발 DB에 실제 개인정보를 넣지 않는다.** 가린 샘플이나 가상 데이터만 넣는다. 보안에서 할 일 전체는 [10-roadmap.md](10-roadmap.md) 3장의 "보안에서 할 일"에 있다
5. **녹음을 임의로 저장하지 않는다.** 기본은 메모리에만 두고 사후 정리 뒤 버린다. 디버깅용으로도 디스크에 쓰지 않는다.
6. **AI가 합격·불합격을 정하게 하지 않는다.** AI 점수와 면접관 점수를 합산하지 않는다. AI 참고 평가는 관리자만 본다.
7. **스택을 바꾸지 않는다.** frontend는 JavaScript(타입스크립트 아님), backend는 Java 8 문법과 `javax.*`. backend의 DB 접근은 **쓰기는 JPA, 여러 표를 묶는 조회만 MyBatis XML 매퍼**이고, 그 밖의 SQL(`nativeQuery`, `JdbcTemplate`)은 쓰지 않는다(2026-12-04 결정. 새 DB 설계가 정규화되어 조인이 많은 조회를 JPQL만으로 쓰기 어렵다. MyBatis는 사내 다른 프로젝트가 쓰고 있어 사내 미러에 있다. 규칙은 backend `AGENTS.md` 2.1절). 사내는 내부망이라 외부 접속에 제한이 있어, 새 의존성은 사내 미러에 있는지부터 확인한다.
8. **여러 사람이 같이 건드리는 파일은 한 줄 추가만 한다.** frontend의 `router/index.js`, `api/index.js`, `mocks/server.js`, `lib/labels.js`, `AppShell.vue`, backend의 `application.yml`·`build.gradle`·`SecurityConfig`·`LocalSeedRunner`·`schema.sql`·`AGENTS.md`, agent의 `container.py`·`providers/registry.py`·`providers/fake_responses.py`·`settings/sections.py`·README의 환경변수 표다. 기존 줄의 순서나 포맷을 바꾸지 않는다. backend의 파일들은 다른 변경과 섞지 않고 작은 PR로 먼저 합치고, `schema.sql`은 손으로 고치지 않고 다시 만든다. → [06-collaboration.md](06-collaboration.md) 3장

레포별 금지 사항 전체는 각 레포 `AGENTS.md`에 있다.

## 8. OpenCode로 일하는 법

사내에서는 OpenCode로만 AI 도움을 받는다.

- **레포 루트에서 연다.** 그래야 그 레포의 `AGENTS.md`와 skill이 잡힌다. 두 레포에 걸친 일은 레포마다 따로 시킨다.
- 요청에 **무엇을, 어디에, 끝난 모습**을 적는다. API 명세가 바뀌는 일이면 "API 변경 포함"이라고 적는다.
- 끝나면 **확인 명령을 돌린 결과**를 보여 달라고 한다. 통과하지 않은 변경은 합치지 않는다.
- 자주 하는 일은 skill이 절차를 안다.

  | 하려는 일 | 레포 | skill |
  | --- | --- | --- |
  | 화면 추가 | frontend | `add-screen` |
  | 백엔드 호출 추가 | frontend | `add-api-call` |
  | 면접 방(실시간) 수정 | frontend | `work-on-live-room` |
  | 엔드포인트 추가 | backend | `add-api-endpoint` |
  | 테이블·컬럼 추가 | backend | `add-entity-and-migration` |
  | DB 표·칸을 쓰기 전에 뜻 찾기(약어 이름을 추측하지 않는다. `python db/naming/find.py 낱말`) | backend | `find-db-column` |
  | 여러 표를 묶는 목록·검색·집계 조회(MyBatis) | backend | `add-query-mapper` |
  | 엑셀 양식 변경, 다른 입력 통로 추가(매칭 파일, 채용 시스템 DB) | backend | `add-candidate-source` |
  | LLM·STT 교체 | agent | `add-provider` |
  | 새 AI 작업 | agent | `add-graph` |
  | 전사 지연·잘림 조정 | agent | `tune-audio-pipeline` |
  | 블라인드 기준 반영 | agent | `update-blind-rules` |
  | 이미 있는 화면을 다듬기 · 검토하기 | frontend | `dsinterview-ui` |
  | API 변경 | 세 레포 | `change-api-contract` |
  | 기존 사내 코드의 기능 가져오기 | 세 레포 | `port-legacy-feature` |
  | 하려는 일에 맞는 skill 을 모르겠을 때 | 세 레포 | `dsinterview-skills` |

- 코드 구조를 바꾸면 같은 PR에서 `AGENTS.md`·skill·`docs/`를 같이 고친다. 문서가 틀리면 OpenCode가 틀린 곳을 고친다. → [06-collaboration.md](06-collaboration.md) 5장
- 문서가 가리키는 파일이 실제로 있는지는 확인 명령이 본다(frontend `npm run check` 의 `check:docs`, backend `DocsReferenceTest`, agent `tests/test_docs.py`). 파일을 옮기거나 지웠는데 문서를 고치지 않으면 확인 명령이 실패한다.
- 작업하다가 범위 밖의 아이디어가 나오면 그 자리에서 만들지 않고 [09-backlog.md](09-backlog.md)에 적는다.

## 9. 목업

- 현업 시연은 서버 없이 여는 목업(HTML 한 파일, `dsinterview-mockup-v2.html`)으로 한다. frontend 의 화면 코드에 가짜 서버(`src/mocks/`)를 붙여 한 파일로 만든 것이다.
- 코드는 한 벌이다. 목업, 개발 서버(`npm run dev`), 실제 배포가 같은 화면 코드를 쓴다. 다른 것은 뒤의 데이터뿐이다.
- **프런트에 API 를 더하면 가짜 서버(`src/mocks/server.js`)에도 같은 경로 · 같은 모양으로 더한다.** 빠뜨리면 목업과 개발 서버에서 그 화면이 깨진다.
- 예전의 주차별 목업(주마다 한 파일, 주차에 따라 화면을 켜고 끄기)은 v2 에서 없앴다.
- 다시 만들기: frontend 에서 `npm run build:mockup`(`npm run check` 에도 들어 있다). → frontend `docs/setup.md`

## 10. 막혔을 때

| 궁금한 것 | 볼 곳 |
| --- | --- |
| 이 값·이 경로가 맞나 | 그 레포의 `docs/contract/api-contract.md` |
| 왜 이렇게 만들었나, 가정이 뭔가 | [05-open-questions.md](05-open-questions.md), 그 레포의 `docs/open-questions.md` |
| 현업이 뭐라고 했나 | [minutes/08-minutes-2026-12-21.md](minutes/08-minutes-2026-12-21.md)(지금 기준), [minutes/07-minutes-2026-12-16.md](minutes/07-minutes-2026-12-16.md), [minutes/06-minutes-2026-12-10.md](minutes/06-minutes-2026-12-10.md), [minutes/05-minutes-2026-12-02.md](minutes/05-minutes-2026-12-02.md), [minutes/03-minutes-2026-11-25.md](minutes/03-minutes-2026-11-25.md), [minutes/02-minutes-2026-11-18.md](minutes/02-minutes-2026-11-18.md), [minutes/01-minutes-2026-11-11.md](minutes/01-minutes-2026-11-11.md) |
| 이 기능은 할 예정인가 | [09-backlog.md](09-backlog.md), [10-roadmap.md](10-roadmap.md) |
| 현업이 요구했는데 할 수 있나 | [12-feasibility.md](12-feasibility.md) |
| 화자 구분이 왜 틀리나, 어떻게 나아지나 | [04-speaker-separation.md](04-speaker-separation.md) |
| 사내 자원(DB, LLM, Whisper, SSO)에 어떻게 붙이나 | [08-import-checklist.md](08-import-checklist.md) 3장, 각 레포 `docs/` |
| 기존 사내 코드의 기능을 옮기려면 | [07-legacy-porting-guide.md](07-legacy-porting-guide.md) |
| 화면을 어떻게 그리나 | frontend `docs/ui-guide.md` |

## 11. 아직 정하지 않은 것

합류한 사람이 "규칙이 없네"라고 느낄 수 있는 곳이다. 정해지면 이 절에서 지우고 해당 문서에 적는다.

- A·B·C 자리에 누가 앉는지
- 1단계의 범위(11/25 회의에서 현업과 정한다)
- 합치기 전 확인을 사내에서 자동으로 돌릴지
- 세 레포 공통 문서(이 폴더)를 사내에서 어디에 둘지. API 명세 원본의 위치가 여기에 달려 있다([06-collaboration.md](06-collaboration.md) 6장)
- 공식 레포로 올리는 시점과 방식

→ [10-roadmap.md](10-roadmap.md) 7장
