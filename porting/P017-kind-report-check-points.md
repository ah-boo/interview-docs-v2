# 이식 설명서 P017 — 신입 면접 종류별 리포트: 요약과 면접 중 핵심 검증사항

> 이 문서는 외부(GitHub)에서 고친 것을 사내 레포로 옮기는 설명서다. 사내에서 OpenCode 에게 이 문서를 주고 "이 설명서대로 옮겨 줘"라고 시키면 된다.
> **사내 레포에는 외부 레포를 연결하지 않는다**(원격을 더하지 않고, 외부 레포를 받아 합치지 않는다). 변경분을 패치 파일로 내려받아 사내 레포 밖에 두고, 그 파일만 얹는다.
> 규칙: [README.md](README.md). 사람이 읽을 곳: 1장, 6장, 8장. OpenCode 가 따를 곳: 2 ~ 7장.

## 1. 무엇이 바뀌나

P016 에서 비워 둔 지원자 상세의 사전 리포트 ② · ③ 을 채운다. 근거: 2026-12-14 사용자 결정.

- "사전 리포트 ②③ 데이터 작업 진행하자" → "한번에 하자".
- 만드는 순서: ① 사전 리포트 공통 부분 + 면접별 요약 → ② 면접 중 핵심 검증사항(에이전트 관리의 질문 유형 기준) → ③ 질문 · 꼬리 질문 → ④ 페르소나별 질문. 이번 단계는 ③ 까지이고, ④ 페르소나별 질문은 다음 단계다.
- "면접별 요약을 확인할 점 묶음에 넣자" → 권장안 1번: 요약과 확인할 점을 질문 유형마다 한 줄에 두고, 표 이름은 `new_grad_interview_kind_report` 로 한다.

**만드는 순서(지원자 한 명)**

```
사전 리포트(공통 부분, 지원자마다 하나)  new_grad_pre_interview_report   ← 바뀌지 않음
   └→ 면접 종류별 리포트(인성 · 직무 각각)  new_grad_interview_kind_report  ← 새 표
         └ 질문 유형마다 한 줄: 요약 + 근거 + 확인할 점  new_grad_check_point   ← 새 표
               └→ 질문 묶음 · 질문(확인할 점 하나에서 질문 하나)  new_grad_question_set.kind_report_id · new_grad_question.check_point_id
```

| | 전 | 후 |
|---|---|---|
| ② 경험기반 행동 · 역량 요약 / 전문지식 · 실무역량 요약 | "아직 만들지 않았습니다" | 질문 유형 배지 + 지원자 정보에 적힌 사실 1 ~ 2문장(마우스를 올리면 근거 항목) |
| ③ 면접 중 핵심 검증사항 | "아직 만들지 않았습니다" | 질문 유형마다 "유형 · 확인할 점 제목"(마우스를 올리면 설명). 질문으로 쓰지 않은 확인할 점도 보인다 |
| 오른쪽 "확인할 점과 질문" | 질문 유형 배지 + 질문 | 질문마다 그 질문을 만든 확인할 점(제목 · 설명) 아래에 질문 |
| 질문 만들기 | JD · 이력서 질문을 나눠 만들고, 모자라면 한 번 더 만들거나 예시로 채움 | **확인할 점 하나에서 질문 하나**. 확인할 점 수가 질문 수보다 적으면 모자란 채로(SHORT) 둔다. 면접 종류별 리포트가 끝내 실패하면 전처럼 만든다 |
| "사전 리포트만 다시 만들기" | 공통 부분만 | 잠기지 않은 공통 부분 + 면접 종류별 리포트 모두 |

![후 - 인성 면접(실제 backend + agent, 가짜 LLM)](img/P017-api-dialog.png)
![후 - 직무 면접(실제 backend + agent, 가짜 LLM)](img/P017-api-dialog-job.png)
![후 - 가짜 서버 인성 면접](img/P017-dialog-personality.png)
![후 - 가짜 서버 직무 면접](img/P017-dialog-job.png)

- 바뀌는 레포: **넷 모두**.
  - API 명세(4.1 Agent 브리핑, 10.2 지원자 한 명, 12.1 면접위원 화면)
  - agent: 새 parts `KIND_SUMMARY` · `CHECK_POINTS`, 요청의 `checkPoints`
  - backend: 새 표 둘, 생성 흐름
  - frontend: 지원자 상세, 가짜 서버
- **DB 변경 있음**: `db/oracle/changes/20261214_new_grad_kind_report_check_point.sql`(표 둘 더함, 칸 둘 더함. 지우는 것 없음). 아래 3장 순서대로 backend 보다 먼저 돌린다.
- 질문 유형이 없는 에이전트는 요약 · 확인할 점이 비어 있고, 질문은 전처럼 만든다. 에이전트 관리에서 질문 유형을 넣어야 ② · ③ 이 생긴다.
- 그대로 두는 것:
  - `brief.points` · `checks`(공통 부분의 AI 핵심 · 확인할 점)는 질문 탭의 지원자 팝업과 면접위원 화면이 계속 쓴다.
  - 지원자 목록의 사전 리포트 상태는 공통 부분만 본다.
- 12/14 DB 설계(목업 `docs/20261214`)와 다른 점:
  - 설계는 사전 리포트 표에 면접 종류 줄을 두고, 확인할 점을 질문 묶음에 딸리게 했다. 사용자 결정으로 **면접 종류별 리포트 표를 따로** 두고, 요약과 확인할 점을 그 아래 한 줄에 둔다.
  - 질문 묶음의 `pre_interview_report_id` 는 이름을 바꾸지 않았다(설계의 `common_report_id`).
  - 설계의 "순위 묶음 · 모자랄 때만 더 만들기"는 하지 않았다.

## 2. 가져올 패치

순서대로 얹는다. 각 레포에서 **API 명세 커밋이 먼저**, 코드 커밋이 다음이다.

| 순서 | 얹을 사내 레포 | 저장할 파일 이름 | 내려받을 주소 |
|---|---|---|---|
| 1 | backend | `P017-backend-1.patch` | `https://github.com/ah-boo/interview-backend-v2/commit/a5b201ed1b195e012264b6e2c3855295b18b198b.patch` |
| 2 | backend | `P017-backend-2.patch` | `https://github.com/ah-boo/interview-backend-v2/commit/67be28e639ff9743303991a7d67da98c203ad7e1.patch` |
| 3 | agent | `P017-agent-1.patch` | `https://github.com/ah-boo/interview-agent-v2/commit/d4a676485b41824f947394b1841d77f2e2a33b70.patch` |
| 4 | agent | `P017-agent-2.patch` | `https://github.com/ah-boo/interview-agent-v2/commit/43bc41f98a549e9fb52bd80acd07f30e71ad244c.patch` |
| 5 | frontend | `P017-frontend-1.patch` | `https://github.com/ah-boo/interview-frontend-v2/commit/4699f2b38b758addaf88e3e4195286cb3a3d4660.patch` |
| 6 | frontend | `P017-frontend-2.patch` | `https://github.com/ah-boo/interview-frontend-v2/commit/59bb80bf5f5419f97536dbab035c4c05e28e21a4.patch` |

- 외부 커밋(외부 main): backend `a5b201e` · `67be28e`, agent `d4a6764` · `43bc41f`, frontend `4699f2b` · `59bb80b`.
- `-1` 은 `[API 변경] contract:` 커밋(API 명세 파일 하나), `-2` 는 코드 커밋이다. 문서 레포의 `03-api-contract.md` 도 같은 내용으로 바뀐다(사내 문서 레포가 있으면 같이 옮긴다).
- 앞서 옮겨야 하는 설명서: **P016**(같은 `ApplicantDetailDialog.vue`).

## 3. 옮기는 순서

1. 패치 여섯 개를 `C:\porting\` 에 내려받는다(2장의 주소. `curl -L -o C:\porting\<파일 이름> <주소>`). 첫 줄이 `From <해시>` 인지 본다.
2. 레포마다 `git switch dev` → `git pull` → `git switch -c feat/kind-report` → `git am -3 C:\porting\P017-<레포>-1.patch C:\porting\P017-<레포>-2.patch`.
3. **DB 변경(개발 DB → 운영 DB 순서, backend 를 올리기 전에)**:
   - 파일: backend 레포 `db/oracle/changes/20261214_new_grad_kind_report_check_point.sql`
   - 개발 DB 는 파일 안의 `prefix := ''` 를 `'DEV_'` 로 바꿔 돌린다. 운영 DB 는 빈 값 그대로.
   - 돌린 뒤 출력에 "표 만듦"(둘) · "칸 더함"(둘)이 보이는지 본다. 다시 돌리면 "있음(건너뜀)"이 나온다.
   - [DB-CHANGES.md](DB-CHANGES.md) 의 P017 줄 "사내 적용" 칸을 채운다.
4. agent → backend → frontend 순서로 올린다. agent 가 옛 판이면 backend 의 새 요청(`parts: KIND_SUMMARY, CHECK_POINTS`)에 요약을 주지 않는다. 그러면 면접 종류별 리포트가 실패하고, 질문은 전처럼 만들어진다.

**안 맞을 때**: 충돌 표시가 생기면 4장의 기준으로 고친 뒤 `git add <파일>` → `git am --continue`. 아예 안 맞으면 `git am --abort` 하고 4장을 보고 손으로 옮긴다(커밋 제목 끝에 `(외부 <해시> 를 손으로 옮김)`).

## 4. 파일별 내용과 충돌 났을 때의 기준

### backend

| 파일 | 사내에서 고쳤을 가능성 | 충돌 나면 |
|---|---|---|
| `newgrad/NewGradKindReport.java` · `NewGradKindReportRepository.java` · `NewGradCheckPoint.java` · `NewGradCheckPointRepository.java` | 새 파일 | 그대로 둔다 |
| `newgrad/NewGradGeneration.java` | 중간 | 새로 더한 것: `executeKind`(공통 부분을 기다렸다가 요약 + 확인할 점을 만들고 끝나면 기다리던 질문 묶음을 돌림), `ensureKind`, `startReport(..., common, agentIds)`, `prepare` 의 확인할 점 싣기(`checkPoints`, `questionCount {jd:0, resume:목표}`), 질문의 `checkPointId`, `sweep` · `markChanged` · `removeApplicants` 의 면접 종류별 리포트 처리. 사내 쪽 바뀐 줄은 남기고 이것들을 더한다 |
| `newgrad/NewGradGenerationRunner.java` | 낮음 | `runKind` 하나 더함 |
| `newgrad/NewGradQuestions.java` | 중간 | `Kinds` · `QSet.kindCurrent/kindLatest/kindLastManual`, `kindSummary(QSet)`, `questions()` 의 `checkPoint`, `questionsKindReportId` |
| `newgrad/NewGradApplicantService.java` | 중간 | 상세의 `briefInfo` 가 면접 종류별 리포트를 함께 본다(상태 · 잠김 · `briefChanged` · 다시 만든 기록). `regenerateBrief` 는 잠기지 않은 것만 다시 만든다 |
| `newgrad/NewGradMyService.java` | 낮음 | 면접위원 화면에 `kindSummary` 한 줄 |
| `newgrad/NewGradQuestionSet.java` · `NewGradQuestion.java` | 낮음 | 칸 `kind_report_id` · `check_point_id` 와 인덱스 |
| `agent/dto/AgentDtos.java` · `agent/FakeAgentClient.java` | 낮음 | 요청 `checkPoints`, 응답 `kindSummary` · `checkPoints`, 가짜 응답 |
| `db/oracle/schema.sql` · `design-constraints.sql` | 낮음 | 사내에서 손대지 않았으면 그대로. 충돌하면 `./gradlew generateOracleSchema generateDesignConstraints` 로 다시 만든다 |
| `db/oracle/reset-app-tables.sql` · `docs/database.md` · `docs/db-v2/20261204/new-grad-generation-db.sql` | 낮음 | 새 표 두 개를 목록 · 설명에 더함(표 54 → 56) |
| `db/oracle/changes/20261214_new_grad_kind_report_check_point.sql` | 새 파일 | 그대로 둔다 |
| 테스트(`NewGradGenerationTest`, `TablePrefixContextTest`, `DataMultiplier`) | 낮음 | 새 흐름 테스트 하나, 표 수 56 |

### agent

| 파일 | 사내에서 고쳤을 가능성 | 충돌 나면 |
|---|---|---|
| `app/prompts/briefing_kind.py` · `app/graphs/briefing_kind.py` | 새 파일 | 그대로 둔다. 사내 LLM 에 맞춰 지시문을 다듬었다면 그 문구를 남긴다 |
| `app/graphs/briefing.py` | 중간 | 새 노드 `kind_summary` · `check_questions`. 요청에 `checkPoints` 가 있으면 JD · 이력서 질문을 건너뛴다(`from_check_points`) |
| `app/schemas/internal.py` | 낮음 | `KindSummary` · `CheckPoint`, 요청의 `kind_summary` · `check_points`, 응답의 `kind_summary` · `check_points` |
| `app/providers/fake_responses_more.py` | 낮음 | 가짜 응답 셋 |
| `tests/test_briefing_kind.py` · `tests/test_api_backend.py` | 낮음 | 새 테스트, 응답 모양에 키 둘 |

### frontend

| 파일 | 사내에서 고쳤을 가능성 | 충돌 나면 |
|---|---|---|
| `src/features/newgrad/ApplicantDetailDialog.vue` | P016 에서 고쳤다면 중간 | ② 는 `interviews[].kindSummary.items[].summary`, ③ 은 같은 칸의 `checkPoint.title`, 오른쪽 질문 위는 `questions[].checkPoint` |
| `src/features/newgrad/ApplicantsTab.vue` | 낮음 | 안내 글 한 줄 |
| `src/mocks/server.js` | 낮음 | `withKindSummary` 견본 |

## 5. 확인

### 5.1 명령

- backend: `./gradlew cleanTest build`
- agent: `python -m pytest`
- frontend: `npm run check`

### 5.2 화면에서 눌러 볼 것

1. 에이전트 관리 › 신입 공채 인성 면접 · 직무 면접에 질문 유형을 2 ~ 3개씩 넣는다(대상: 모두).
2. 관리자 › 신입 › 시즌 › 질문 탭에서 면접일 전인 지원자 한 명의 질문을 다시 만든다. 다 만들어질 때까지 기다린다(가짜 LLM 이면 몇 초).
3. 지원자 탭에서 그 지원자를 누른다. 인성 면접이 골라져 있다.
   - ② "경험기반 행동 · 역량 요약"에 질문 유형마다 배지와 요약이 보인다.
   - ③ "면접 중 핵심 검증사항"에 "유형 · 제목"이 보인다.
   - 오른쪽 질문마다 위에 확인할 점 제목 · 설명이 보인다.
4. 직무 면접 버튼을 누른다. ② 제목이 "전문지식 · 실무역량 요약"으로 바뀌고 직무의 질문 유형이 보인다.
5. 질문 유형 수가 질문 수보다 적으면 결과가 "개수 부족"이다(확인할 점 하나에 질문 하나).
6. 질문 탭 팝업에서 "사전 리포트만 다시 만들기"를 누른다. 끝나면 지원자 상세의 ② · ③ 이 새로 만들어지고, 질문은 그대로다("다시 만들기 전에 만든 질문"이 보인다).

## 6. 되돌리기

- 코드: 레포마다 `git revert`(코드 커밋 → API 명세 커밋 순서).
- DB: 새 표 · 칸은 남겨 두어도 옛 backend 가 돈다(옛 엔티티에 없는 칸은 `validate` 가 보지 않는다). 지워야 하면 외래 키부터 `new_grad_question.check_point_id` → `new_grad_question_set.kind_report_id` → `new_grad_check_point` → `new_grad_interview_kind_report` 순서로 지운다.

## 7. 옮긴 뒤 알려 줄 것

- 손으로 옮긴 파일이 있었는지
- DB 변경 SQL 을 실제 Oracle 에서 돌린 결과(외부에서는 Oracle 로 돌려 보지 못했다)
- 사내 LLM 으로 만든 요약 · 확인할 점이 질문 유형 이름을 그대로 돌려주는지(이름이 다르면 그 칸이 빠진다)

## 8. 외부에서 확인한 범위

- backend `./gradlew cleanTest build` 통과(새 흐름 테스트 포함). agent `pytest` 통과. frontend `npm run check` 통과.
- 로컬 backend(H2) + agent(가짜 LLM) + frontend 로 5.2 의 1 ~ 5 를 확인했다(위 그림).
- 가짜 서버(frontend-mock)로 지원자 상세 ② · ③ 을 확인했다.
- DB 변경 SQL 은 실제 Oracle 에서 돌려 보지 못했다(H2 에서는 schema.sql 이 같은 표를 만든다).
