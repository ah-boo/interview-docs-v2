# 이식 설명서 P029 — 신입 사전 리포트 · 질문 묶음에 prompt_version 더함, needs_regeneration_cause 뺌

> 이 문서는 외부(GitHub)에서 고친 것을 사내 레포로 옮기는 설명서다. 사내에서 OpenCode 에게 이 문서를 주고 "이 설명서대로 옮겨 줘"라고 시키면 된다.
> **사내 레포에는 외부 레포를 연결하지 않는다**(원격을 더하지 않고, 외부 레포를 받아 합치지 않는다). 변경분을 패치 파일로 내려받아 사내 레포 밖에 두고, 그 파일만 얹는다.
> 규칙: [README.md](README.md). 사람이 읽을 곳: 1장, 6장, 8장. OpenCode 가 따를 곳: 2 ~ 7장.

## 1. 무엇이 바뀌나

신입 생성 표 셋을 12/14 DB 설계(목업 레포 `docs/20261214`)에 맞춘다. 칸만 바뀌고 API · 화면은 그대로다.
- 근거: 2026-12-15 사용자가 신입 DB 를 12/14 설계와 대조한 뒤 "2 · 3 바로 맞추기"(2 = `prompt_version` 더함, 3 = `needs_regeneration_cause` 뺌)를 골랐다.

| 표 | 전(P028) | 후 |
|---|---|---|
| `new_grad_pre_interview_report`(공통 사전 리포트) | `prompt_version` 없음, `needs_regeneration_cause` 있음(CHECK `check_8` · `check_11`) | `prompt_version` 있음(`common-report-v1`), `needs_regeneration_cause` 와 두 CHECK 없음 |
| `new_grad_interview_kind_report`(면접 종류별 리포트) | `prompt_version` 있음, `needs_regeneration_cause` 있음(CHECK `check_8` · `check_11`) | `needs_regeneration_cause` 와 두 CHECK 없음 |
| `new_grad_question_set`(질문 묶음) | `prompt_version` 없음, `needs_regeneration_cause` 있음(CHECK `check_13`), CHECK `check_16` 에 까닭 칸 조건 | `prompt_version` 있음(기본 묶음 `questions-v1`, 페르소나 묶음 `restyle-v1`), `needs_regeneration_cause` · `check_13` 없음, `check_16` = `needs_regeneration = 'N' OR default_question_set_id IS NULL` |

- **`prompt_version`**: 만들 때 쓴 지시문 판. agent 가 돌려주지 않으므로 서버가 정한 글자를 결과를 적을 때 함께 적는다. 지금 있는 줄은 NULL 이다(그때의 판을 모른다). 나중에 지시문을 바꾸면 서버의 글자(`NewGradGeneration.PROMPT_*`)도 올린다.
- **`needs_regeneration_cause`**: "다시 만들 것"이 켜지는 곳은 지원자 파일을 다시 올려 정보가 바뀐 때(`markChanged`) 하나뿐이라 값이 늘 `APPLICANT_INFO_CHANGED` 였다. 칸 대신 "다시 만들 것이 켜져 있으면 `APPLICANT_INFO_CHANGED`"로 정한다.
  - API 의 `regenerationCause`(신입 지원자 상세의 `briefInfo` · 면접 종류별 질문)는 그대로 나간다: 다시 만들 것이 켜져 있으면 `APPLICANT_INFO_CHANGED`, 아니면 `null`.
  - 다시 만들 때 새 리포트의 `creation_cause` 도 그대로다: 앞 줄이 다시 만들 것이면 `APPLICANT_INFO_CHANGED`, 아니면 `MANUAL`.
- **경력은 그대로다.**
- 바뀌는 레포: **backend** + 문서 + **DB 변경 있음**. API 명세 변경 없음.
  - backend: 엔티티 `NewGradPreInterviewReport` · `NewGradKindReport` · `NewGradQuestionSet`, `NewGradGeneration` · `NewGradQuestions` · `NewGradApplicantService`, `code/code-defaults.tsv`(설명 한 줄), 설계 SQL · md, `schema.sql` · `design-constraints.sql`, 변경 SQL, 테스트 하나.

## 2. 가져올 패치

| 순서 | 얹을 사내 레포 | 저장할 파일 이름 | 내려받을 주소 |
|---|---|---|---|
| 1 | backend | `P029-backend-1.patch` | `https://github.com/ah-boo/interview-backend-v2/commit/27da402b558ee1efb2cd0fb445c8f7d47e8b0254.patch` |

- 외부 커밋(외부 main): backend `27da402`.
- API 명세 변경이 없어 코드 커밋 하나다.
- 앞서 옮겨야 하는 설명서: **P028**(질문 묶음 `check_16` 을 P028 에서 바꿨다).

## 3. 옮기는 순서

1. 패치를 `C:\porting\` 에 내려받는다(2장의 주소. `curl -L -o C:\porting\<파일 이름> <주소>`). 첫 줄이 `From <해시>` 인지 본다.
2. backend 레포에서 `git switch dev` → `git pull` → `git switch -c chore/new-grad-prompt-version` → `git am -3 C:\porting\P029-backend-1.patch`.
3. **DB 변경(개발 DB → 운영 DB 순서, backend 를 올리기 전에)**:
   - 파일: backend 레포 `db/oracle/changes/20261215_new_grad_prompt_version_drop_cause.sql`
   - 개발 DB 는 파일 안의 `prefix := ''` 를 `'DEV_'` 로 바꿔 돌린다. 운영 DB 는 빈 값 그대로.
   - 돌린 뒤 "칸 더함: …PROMPT_VERSION"(둘), "제약 지움: …CHECK_8" · "…CHECK_11" · "…CHECK_13", "제약 바꿈: …QUESTION_SET_CHECK_16", "칸 지움: …NEEDS_REGENERATION_CAUSE"(셋)이 보이는지 본다.
   - 다시 돌리면 더함 · 지움은 "건너뜀", `check_16` 은 다시 "바꿈"이다.
   - [DB-CHANGES.md](DB-CHANGES.md) 의 P029 줄 "사내 적용" 칸을 채운다.
4. backend 를 올린다. **SQL 을 먼저 돌려야 한다**: `prompt_version` 칸이 없으면 새 backend 가 뜨지 않는다(ddl-auto=validate).

**안 맞을 때**: 충돌 표시가 생기면 4장의 기준으로 고친 뒤 `git add <파일>` → `git am --continue`. 아예 안 맞으면 `git am --abort` 하고 4장을 보고 손으로 옮긴다(커밋 제목 끝에 `(외부 <해시> 를 손으로 옮김)`).

## 4. 파일별 내용과 충돌 났을 때의 기준

| 파일 | 충돌 나면 |
|---|---|
| `newgrad/NewGradPreInterviewReport.java` · `NewGradQuestionSet.java` | `needsRegenerationCause` 칸 지움, `ai_model_name` 다음에 `promptVersion`(`prompt_version`, 30자) 더함 |
| `newgrad/NewGradKindReport.java` | `needsRegenerationCause` 칸 지움 |
| `newgrad/NewGradGeneration.java` | 상수 `PROMPT_COMMON`(`common-report-v1`) · `PROMPT_QUESTIONS`(`questions-v1`) · `PROMPT_RESTYLE`(`restyle-v1`). 결과를 적을 때 `setAiModelName` 다음에 `setPromptVersion`(공통 리포트 · 기본 묶음 · 페르소나 묶음). 새 리포트의 만든 까닭은 `current.isNeedsRegeneration() ? CAUSE_INFO_CHANGED : CAUSE_MANUAL`. `markChanged` 의 `setNeedsRegenerationCause` 세 줄 지움 |
| `newgrad/NewGradApplicantService.java` · `NewGradQuestions.java` | `regenerationCause` 는 다시 만들 것이 켜져 있으면 `CAUSE_INFO_CHANGED` |
| `resources/code/code-defaults.tsv` | `GENERATION_CAUSE` 설명의 "쓰는 칸"에서 `needs_regeneration_cause` 를 뺀다 |
| `docs/db-v2/20261204/new-grad-generation-db.sql` · `.md`, `db/oracle/schema.sql` · `design-constraints.sql`, 변경 SQL | 충돌 나면 외부 것을 쓴 뒤 `./gradlew generateOracleSchema generateDesignConstraints` |
| 테스트 `NewGradApplicantListMixedDataTest` | SQL 의 `NEEDS_REGENERATION_CAUSE = 'APPLICANT_INFO_CHANGED'` 를 뺀다 |

## 5. 확인

- backend: `./gradlew cleanTest build`. `grep -rn -i "needs_regeneration_cause\|NeedsRegenerationCause" src` 에 신입 쪽 코드가 남지 않았는지 본다(주석 하나는 남는다).
- 화면: 신입 지원자를 만든 뒤 그 지원자의 정보 파일을 바꿔 다시 올리면 질문 상세에 "정보가 바뀜(다시 만들 것)" 표시가 전처럼 뜨는지. 다시 만들면 표시가 사라지는지.
- DB: 새로 만든 공통 리포트 · 질문 묶음의 `prompt_version` 이 채워졌는지(`common-report-v1`, `questions-v1`, `restyle-v1`).

## 6. 사람이 확인할 것

- 외부 PC 에 Oracle 이 없어 변경 SQL 을 실제 Oracle 에서 돌려 보지 못했다. 개발 DB 에서 먼저 돌린다.
- 외부에서는 로컬(H2)에서 칸을 지운 뒤 실제 backend + agent 로 확인했다: 공통 리포트 `common-report-v1`, 면접 종류별 리포트 `kind-report-v1`, 기본 묶음 `questions-v1`, 페르소나 묶음 30개 `restyle-v1` 이 채워졌다. 정보 파일을 다시 올리면 `regenerationCause` = `APPLICANT_INFO_CHANGED` 가 나오고, 다시 만든 공통 리포트의 만든 까닭이 `APPLICANT_INFO_CHANGED` 였다.

## 7. OpenCode 에게

- 이 설명서에 없는 파일은 고치지 않는다. 사내에서 더한 코드는 지우지 않는다.
- 끝나면 5장의 확인을 돌리고 결과를 적는다.

## 8. 남은 일

- 12/14 설계와 남은 차이: 질문의 `generated_question_set_id`(고른 질문만 다시 만들기와 함께 따로), 시즌의 `regeneration_agent_id`(v9 "질문 생성" 창과 함께), 지원자 파일의 뜻 모르는 항목(`SEASONID` 등. 사내에 물어봄).
