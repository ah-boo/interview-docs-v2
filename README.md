# DSInterview — 프로젝트 문서

서비스 이름은 **DSInterview**다(면접 지원 서비스). 화면 이름과 디자인 방향은 frontend `docs/ui-guide.md`에 있다.

세 레포(frontend, backend, agent)에 걸친 문서다. 한 레포 안의 구조·설정·실행은 그 레포의 `docs/`에 있다.

```
DsInterview/
  interview-docs-v2/       ← 여기 (세 레포 공통)
  interview-frontend-v2/   Vue 3 · JavaScript · Vite 4            화면
  interview-backend-v2/    Java 8 · Spring Boot 2.7.5 · JPA       기록의 주인, 인증, 엑셀
                           (여러 표를 묶는 조회만 MyBatis)
  interview-agent-v2/      Python · FastAPI · LangChain/LangGraph  AI, 음성
```

## 읽는 순서

| 순서 | 문서 | 내용 |
| --- | --- | --- |
| 맨 먼저 | [11-team-guide.md](11-team-guide.md) | 팀원 가이드: 새로 합류한 사람이 첫 주에 알아야 할 것 한 장. 첫날 할 일, 매일·매주의 흐름, 꼭 지킬 것, 막혔을 때 볼 곳 |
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
| 맨 먼저 | [mockup/dsinterview-mockup-v2.html](mockup/dsinterview-mockup-v2.html) | 목업(서버 없이 여는 HTML 한 파일. 가짜 데이터로 돈다). 2026-12-16에 frontend `51f76ce`로 만든 것이다. 화면 코드를 고치면 frontend 에서 `npm run build:mockup` 으로 새로 만들어 이 파일을 바꾼다 |
| 맨 먼저 | [28-db-screen-port-plan-2026-12-14.md](28-db-screen-port-plan-2026-12-14.md) | 12/14 DB 설계 · 목업과 개발의 차이(파트 ①~⑧ × DB · 명세 · backend · agent · 화면)와 **파트별 진행 상태(맨 앞)**, 정할 것 11개. P 번호는 옛 이식 단위의 기록이다 |
| 다음 | [29-question-detail-v9-plan-2026-12-15.md](29-question-detail-v9-plan-2026-12-15.md) | 신입 "질문 상세" 창 2단계 설계: v9 의 선정 근거(확인할 점) · 첫 질문 지수 · 예상 답변 유형 · 평가 가이드 · 페르소나 칩 · 정렬, 단계 2-A ~ 2-C, 정할 것 5개 |
| 점검 | [30-db-erd-2026-12-16.html](30-db-erd-2026-12-16.html) | 전체 ERD(서버 없이 여는 HTML 한 파일). 표 51개와 FK 65개를 backend `f6163e7` 의 `db/oracle/` 두 파일에서 뽑아 그렸다. DB 가 바뀌면 다시 만든다 |
| 지난 계획 | [27-mockup-design-gap-plan-2026-12-09.md](27-mockup-design-gap-plan-2026-12-09.md) | 목업(2026-12-09) · DB 설계와 개발 코드의 차이를 묶음으로 나눈 수정 계획과 **묶음별 진행 상태(맨 앞)**. 한 것, 남은 것, 계획과 다르게 한 것, 정해야 하는 것 |
| 사내 반영 | - | 2026-12-15 부터 단계별 이식 설명서(porting/Pnnn)를 쓰지 않는다. 사내에는 전체를 한 번에 옮기고, 사내 DB 는 지운 뒤 통째로 다시 만든다(backend `docs/database.md`). 옛 설명서 P012 ~ P039 와 `porting/DB-CHANGES.md` 는 지웠다(git 기록에 남아 있다). 사내 레포에 외부 레포를 원격으로 잇지 않는다 |
| 4 | [24-voice-capture-2026-12-01.md](24-voice-capture-2026-12-01.md) | 경력 화상 면접에서 음성을 받는 방법(안, 2026-12-01): 사내 음성 인식의 상황, 지원자 목소리를 면접위원 노트북의 브라우저 소리 공유로 받는 흐름 그림, 화자 구분, Whisper가 지어내는 글을 막는 방법과 따로 떼어 둔 파일, v2에서 고칠 곳, 확인할 것. 문서를 쓸 때는 만들지 않았고, 2026-12-07 에 노트북 소리를 마이크와 한 갈래로 섞어 보내는 것을 frontend 에 만들었다(frontend `docs/realtime-room.md`. 실제 화상 회의에서는 확인하지 못했다) |
| 10 | [20-wbs-2026-11-30.xlsx](20-wbs-2026-11-30.xlsx) | WBS(엑셀, 2026-11-30): 1단계의 일 117건(이미 만든 것 43건, 남은 일 74건)을 대 · 중 · 소 3단계로 나눈 표. 주별 간트 막대, 담당자 · 진척률 · 실제 일자 · 공수 칸(비어 있다)이 있다. 남은 일의 주와 자리는 제안이다 |
| 10 | [20-wbs-2026-11-30.html](20-wbs-2026-11-30.html) | WBS 를 웹 화면으로 보는 파일(보기 전용, 서버 없이 연다). 주별로 남은 일의 양, 진척, 작업마다의 일정 막대. 고치는 것은 엑셀 파일에서 한다 |
| 08 | [22-packages-2026-11-30.csv](22-packages-2026-11-30.csv) | 세 레포가 받는 패키지와 버전 431건(엑셀로 연다). 사내 미러에 있는지 대조하는 용도 |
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
| backend | `README.md`, `AGENTS.md` | `docs/architecture.md`, `setup.md`, `database.md`, `db-spec-oracle.md`, `erd.md`, `db-v2/20261204/`, `experienced-view.md`, `auth.md`, `mail.md`, `open-questions.md`, `licenses.md` |
| agent | `README.md`, `AGENTS.md` | `docs/architecture.md`, `setup.md`, `providers.md`, `audio-pipeline.md`, `speaker-separation.md`, `concurrency.md`, `blind-rules.md`, `prompts.md`, `open-questions.md`, `licenses.md` |

세 레포 모두 `docs/contract/api-contract.md`(API 명세 복사본)와 `.opencode/skills/`(OpenCode용 작업 절차)가 있다.

## 지금 상태

- 반입은 1주 차에 끝났다. 그 뒤에 바뀐 것은 주차별로 사내 레포에 올린다.
- 11/18 · 11/25 · 12/2 현업 회의의 결정은 API 명세와 세 레포에 반영했다. 지금 기준 회의록은 26번이다. 1단계 개발은 2027-01-15에 끝내는 것이 목표다(10).
- **fake AI**(가짜 LLM·STT)로 전체 흐름이 돈다. 실제 사내 LLM·Whisper·Oracle·Redis Sentinel·AD SSO는 사내에서 설정을 바꿔 붙인다(08). 첨부 글자 추출 · 사내 사람 정보는 견본 구현이다(prod 에서는 견본이면 서버가 뜨지 않는다). 경력 지원자 가져오기는 채용 시스템의 뷰를 읽는 구현은 만들었다(2026-12-09. backend `docs/experienced-view.md`). 뷰 · 칸 이름과 파일 API 의 모양은 지어낸 것이고, 기본 설정은 견본(`fake`)이다.
- 2026-12-09 · 12-10 에 목업(2026-12-09)과의 차이를 줄였다: 관리자의 화면 전환 버튼, 사전 리포트만 다시 만들기, 고른 질문 · 예상 꼬리 질문만 다시 만들기, 면접위원의 질문별 페르소나, 경력 면접 후 화면의 메일 칸 삭제와 글로벌인재포털 바로가기. 남은 것은 27번 맨 앞의 "진행 상태"에 있다. 사내 이식(P001 ~ P011)은 마쳤다.
- 2026-12-14 ~ 15 에 12/14 DB 재설계 · v9 목업과의 차이를 줄였다(진행은 28번 맨 앞): 채용 시즌 유형 · 시즌 화면 세 탭 · 지원자 상세, 에이전트 관리 한 화면, 면접 종류별 리포트(요약 + 확인할 점)에서 질문 만들기(신입 · 경력), 질문 상세(선정 근거 · 첫 질문 지수 · 예상 답변 유형 · 평가 가이드), 페르소나 묶음 미리 만들기와 페르소나 칩. 면접위원이 질문을 다시 만드는 기능과 그 묶음 · 칸은 없앴다(페르소나 칩으로 대신).
- 2026-12-15 협의로 시스템 관리의 코드 관리 메뉴와 코드 그룹 · 코드 표(`common_code_group` · `common_code`)를 없앴다(API 명세 16장). 표는 56개가 됐다. 지원자 유형 · 페르소나 배지 색은 백엔드 enum(`ApplicantType` · `BadgeColor`)으로 바꿨고, 화면의 이름 · 색은 frontend `lib/labels.js` 가 정본이다.
- 같은 날 질문 은행(화면 · API 명세 9.5 · 표 `question_bank` · 경력 면접 방 context 의 `questionBank`)과 칸 둘(`agent.has_been_enabled` → 응답의 `everUsed`, `follow_up_setting.use_persona_tone` → `usePersonaTone`)도 없앴다. 표는 55개다. 질문을 보여 주는 면접 종류는 "사용 중이거나 만든 질문이 있는 것"이고, 면접 중 꼬리 질문 추천은 질문 묶음의 페르소나를 늘 따른다. Agent 의 화자 판정은 준비된 질문 · 제안한 꼬리 질문만 견준다.
- 같은 날 사용자 지시로 에이전트 관리의 "실제 지원자로 테스트"를 없앴다: API 명세 7장의 테스트 경로, 질문 유형의 `testedRule`(칸 `question_type.tested_target_rule`), Agent 의 `rule-test`. 대상 조건에서 고를 항목 목록(`applicant-sources`)은 남겼다. 표는 그대로 55개다.
- 같은 날 지원자 파일 저장 점검: 병역을 블라인드에서 뺐다(신입 8칸 저장, 경력은 `experienced_applicant` 에 병역 칸 둘 더함. 저장만 하고 화면 · AI 에는 주지 않는다). 20자 넘는 접수번호와 에세이의 중복 접수번호는 파일을 받지 않는다(`APPLICANT_NO_TOO_LONG` · `DUPLICATE_IN_FILE`). 지원자 표의 등록 칸 · 삭제 유무 설명을 실제(다시 올리면 새로 넣는다)에 맞췄다.
- 같은 날 신입 채용 시즌 목록: "조 · 면접위원" 칸을 뺐고, 서버가 바꾼 시즌의 수정한 사람은 "자동"으로 보인다.
- 같은 날 신입 채용 시즌 상태를 면접 날짜로: 마감일 `closed_at` 을 면접 시작일 · 종료일(`interview_start_date` · `interview_end_date`) 두 칸으로 바꾸고, 상태는 면접 준비(시작일 전) · 면접 진행(면접 기간) · 마감(종료일 다음 날)으로 날짜로만 바뀐다(코드 READY · OPEN · CLOSED 는 그대로). 직접 마감하면 상태만 마감(날짜는 그대로, 마감한 시즌은 자동 작업이 건드리지 않음), 종료일 + 30일 뒤 자동 삭제. 면접위원은 면접 준비인 시즌의 조도 본다.
- 같은 날(앞서) 신입 채용 시즌 마감 · 삭제: 마감일은 마지막 면접일(+3일 없앰, 직접 마감하면 그날), 마감일 다음 날 자동 마감(서버 작업은 하루 한 번 00:10, 서버가 뜰 때도 한 번), 마감일 + 30일이 지나면 서버가 시즌 줄의 `is_deleted` 를 Y 로 바꿔 지운다(그 아래 줄은 그대로). DB 는 칸 설명만.
- 같은 날 신입 채용 시즌 등록 팝업: 연도 · 반기 칸과 이름 미리 채우기를 없앴다(이름 · 유형만 받는다). DB 칸 `new_grad_recruitment.recruitment_year` · `recruitment_half` 와 그 CHECK 둘, API 의 `year` · `half` · `halfName` 과 오류 `SEASON_YEAR_INVALID` · `SEASON_HALF_INVALID` 도 없앴다. 목록의 이름 아래에는 유형만 보인다.
- 같은 날 에이전트 관리(화면 기준 점검 1~4): 신입은 면접 AI 를 쓰지 않는다(스위치를 숨기고 서버도 막는다). 면접 종류 이름 · 코드는 연필 → "면접 종류 고치기" 창에서 고친다. 질문 유형 탭과 생성 설정 탭은 저장을 따로 한다(옮기기 전에 묻는다). 다른 면접 종류에서 가져오기는 "새로 추가"로 붙였다가 저장할 때 만든다(`POST question-types/import` 를 없앴다). DB 는 `agent.is_ai_enabled` 칸 설명만 바뀌었다.
- 같은 날 페르소나: 사용 중인 페르소나는 다섯 개까지다(API 명세 2.12). 추가하거나 수정 창에서 켜고 저장할 때 이미 다섯이면 사용 안 함으로 저장하고 안내하며, 목록 스위치로 켤 때는 409 `PERSONA_LIMIT` 으로 막는다. 수정 창은 읽은 때의 `updatedAt` 을 보내 다른 사람이 먼저 고쳤으면 409 `PERSONA_CHANGED`. DB 는 바뀌지 않았다(`is_enabled` 칸 설명만).
- 같은 날 지난 문서를 지웠다: 19(11/30 인수인계) · 21(12/2 회의에서 물을 것) · 23(11/30 목업 차이) · 25(12/2 DB 점검), backend `docs/db-v2/` 맨 위의 12/05 설계 문서와 `20261204/iv-retirement.md`. 이어서 backend 의 단계별 변경 SQL(`db/oracle/changes/` 21개)과 `20261204/` 의 `tables.md` · `codes.md` · `upload-items-vs-db.md` 도 지웠다(사내 DB 는 통째로 다시 만든다. 남은 `20261204/*.md` 는 지난 설계 기록이다). git 기록에 남아 있다.
- 2026-12-16 에 경력 면접 후 화면에서 내 평가 · 내 메모를 없애고 대화 기록 탭을 더했다. AI 리포트에는 면접 전에 만든 핵심 검증사항이 면접에서 확인됐는지(확인됨 · 일부 확인 · 확인 안 됨)와 근거 발언을 더했다(API 명세 4.3 `checkResults` · 11.2 `checks`. 리포트 메일에도 들어간다). DB 재점검으로 안 쓰는 칸 · 인덱스를 정리했고 표는 51개다.
- 2026-12-16 에 Agent 로 가는 지원자 프로필을 대상 조건의 「지원자 정보.항목」과 같은 이름으로 바꿨다(API 명세 4.1 `candidate.profile`). 전에는 조건으로 고를 수 있는 항목 116개 가운데 55개가 AI 에 가지 않았다. 시스템 계산(총 경력 · 최대 공백 기간 · 졸업 후 경과)도 이때부터 서버가 계산한다. 지역이 드러나는 항목과 자격 취득번호는 조건 목록에서 뺐다. 경력 첨부파일은 아직 가지 않아 화면에 그렇게 보인다. DB 는 그대로다.
- 개인정보 암호화(KMS)는 아직 없다. 적용 방식이 나오면 8주 차에 붙인다(10).
- AI 결과의 **품질**은 실제 모델을 붙인 뒤에 검증한다. fake는 모양과 흐름만 맞춘다.
- 현업 시연은 서버 없이 여는 목업 한 파일([mockup/dsinterview-mockup-v2.html](mockup/dsinterview-mockup-v2.html))로 한다. 이 파일은 2026-12-16 것이다(frontend `51f76ce`). 화면이 바뀌면 시연 전에 새로 만든다. 주차별 목업은 v2에서 없앴다.
