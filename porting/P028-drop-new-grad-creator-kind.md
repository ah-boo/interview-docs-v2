# 이식 설명서 P028 — 신입 질문 묶음의 만든 쪽 칸(creator_kind) 없앰

> 이 문서는 외부(GitHub)에서 고친 것을 사내 레포로 옮기는 설명서다. 사내에서 OpenCode 에게 이 문서를 주고 "이 설명서대로 옮겨 줘"라고 시키면 된다.
> **사내 레포에는 외부 레포를 연결하지 않는다**(원격을 더하지 않고, 외부 레포를 받아 합치지 않는다). 변경분을 패치 파일로 내려받아 사내 레포 밖에 두고, 그 파일만 얹는다.
> 규칙: [README.md](README.md). 사람이 읽을 곳: 1장, 6장, 8장. OpenCode 가 따를 곳: 2 ~ 7장.

## 1. 무엇이 바뀌나

P027 로 신입 면접위원 묶음을 없앤 뒤 `new_grad_question_set.creator_kind` 에는 `DEFAULT`(기본 묶음) · `PERSONA`(페르소나 묶음) 둘만 남았다. 이 둘은 이미 `default_question_set_id`(P025 에서 더한 칸. 페르소나 묶음이 바탕으로 한 기본 묶음)로 가를 수 있으므로 **`creator_kind` 칸을 없앤다**. 새 칸은 없다.
- 근거: 2026-12-15 사용자 "creator_kind 관련해서 신입만 수정하자" → 가르는 칸 `default_question_set_id`(권장). 문서 레포 `29-question-detail-v9-plan-2026-12-15.md` 5-7.
- 12/14 DB 설계(목업 레포 `docs/20261214`) 4.1 의 `new_grad_question_set` 에는 만든 쪽 칸이 없다.
- **경력은 그대로다**(`experienced_question_set.creator_kind` 는 면접위원 다시 만들기에 쓴다).

| | 전(P027) | 후 |
|---|---|---|
| 기본 · 페르소나 묶음 가르기 | `creator_kind` = `DEFAULT` · `PERSONA` | `default_question_set_id` NULL = 기본, 값 있음 = 페르소나 |
| CHECK `check_3` | `creator_kind IN ('DEFAULT', 'PERSONA')` | 없음 |
| CHECK `check_16` | 다시 만들 것은 `creator_kind = 'DEFAULT'` 에만 | `default_question_set_id IS NULL` 에만 |
| CHECK `check_17` | `PERSONA` ⇔ `persona_id` · `default_question_set_id` 있음 | `default_question_set_id IS NULL OR persona_id IS NOT NULL` |
| 지금 쓰는 묶음 유니크 인덱스 끝 | `CASE WHEN creator_kind = 'PERSONA' THEN persona_id ELSE '-' END` | `CASE WHEN default_question_set_id IS NOT NULL THEN persona_id ELSE '-' END` |
| 12/15 전 기본 묶음의 `persona_id` | 그때 쓴 페르소나 | 그대로(지우지 않는다) |

- 바뀌는 레포: **backend** + 문서 + **DB 변경 있음**. API · 화면은 바뀌지 않는다(API 명세 변경 없음).
  - backend: `NewGradQuestionSet`(칸 · 상수 지움, `isDefaultSet()` · `isPersonaSet()` 는 `default_question_set_id` 로), `NewGradQuestionSetRepository`(찾기 메서드 이름), `NewGradGeneration` · `NewGradQuestions`, 매퍼 `NewGradQuestionQueryMapper.xml`, 설계 SQL · md, `schema.sql` · `design-constraints.sql`, 변경 SQL, 테스트 넷.

## 2. 가져올 패치

| 순서 | 얹을 사내 레포 | 저장할 파일 이름 | 내려받을 주소 |
|---|---|---|---|
| 1 | backend | `P028-backend-1.patch` | `https://github.com/ah-boo/interview-backend-v2/commit/76dc6a0ad6832aed1cd65d4a6ecf1706c8e8b1f7.patch` |

- 외부 커밋(외부 main): backend `76dc6a0`.
- API 명세 변경이 없어 코드 커밋 하나다.
- 앞서 옮겨야 하는 설명서: **P027**(면접위원 묶음을 지워야 `creator_kind` 가 둘만 남는다).

## 3. 옮기는 순서

1. 패치를 `C:\porting\` 에 내려받는다(2장의 주소. `curl -L -o C:\porting\<파일 이름> <주소>`). 첫 줄이 `From <해시>` 인지 본다.
2. backend 레포에서 `git switch dev` → `git pull` → `git switch -c chore/drop-new-grad-creator-kind` → `git am -3 C:\porting\P028-backend-1.patch`.
3. **DB 변경(개발 DB → 운영 DB 순서, backend 를 올리기 전에)**:
   - 파일: backend 레포 `db/oracle/changes/20261215_drop_new_grad_creator_kind.sql`
   - 개발 DB 는 파일 안의 `prefix := ''` 를 `'DEV_'` 로 바꿔 돌린다. 운영 DB 는 빈 값 그대로.
   - 돌린 뒤 "확인: 만든 쪽과 default_question_set_id 가 맞다", "제약 바꿈: …CHECK_16" · "…CHECK_17", "인덱스 바꿈: …CURRENT_UNIQUE", "제약 지움: …CHECK_3", "칸 지움: …CREATOR_KIND" 가 보이는지 본다. 어긋난 줄이 있으면 ORA-20001 로 멈추고 아무것도 바꾸지 않는다(그 줄을 본 뒤 고쳐서 다시 돌린다).
   - 다시 돌리면 칸이 없으므로 확인을 건너뛰고, 제약 · 인덱스는 다시 "바꿈"이다.
   - [DB-CHANGES.md](DB-CHANGES.md) 의 P028 줄 "사내 적용" 칸을 채운다.
4. backend 를 올린다. **SQL 을 먼저 돌려야 한다**: 칸이 남아 있으면(NOT NULL) 새 backend 가 질문 묶음을 넣을 때 실패한다.

**안 맞을 때**: 충돌 표시가 생기면 4장의 기준으로 고친 뒤 `git add <파일>` → `git am --continue`. 아예 안 맞으면 `git am --abort` 하고 4장을 보고 손으로 옮긴다(커밋 제목 끝에 `(외부 <해시> 를 손으로 옮김)`).

## 4. 파일별 내용과 충돌 났을 때의 기준

| 파일 | 충돌 나면 |
|---|---|
| `newgrad/NewGradQuestionSet.java` | `creatorKind` 칸, `CREATOR_DEFAULT` · `CREATOR_PERSONA` 지움. `isDefaultSet()` = `defaultQuestionSetId == null`, `isPersonaSet()` = `!= null` |
| `newgrad/NewGradQuestionSetRepository.java` | `…CreatorKind…` 메서드를 `…DefaultQuestionSetIdIsNull…` · `…IsNotNull…` 로. 만드는 중인 수는 `countByGenerationResultAndDeletedFalse`(기본 · 페르소나 모두) |
| `newgrad/NewGradGeneration.java` · `NewGradQuestions.java` | 위 메서드로 바꿈, `setCreatorKind` 지움, `finish` 의 비교는 `isPersonaSet()` 끼리 |
| `resources/mapper/newgrad/NewGradQuestionQueryMapper.xml` | `s.creator_kind = 'DEFAULT'` → `s.default_question_set_id IS NULL` |
| `docs/db-v2/20261204/new-grad-generation-db.sql` · `.md`, `db/oracle/schema.sql` · `design-constraints.sql`, `db/oracle/changes/20261215_drop_new_grad_creator_kind.sql` | 충돌 나면 외부 것을 쓴 뒤 `./gradlew generateOracleSchema generateDesignConstraints` |
| 테스트 `AgentUsageTest` · `NewGradRetryClaimTest` · `PersonaDeleteGuardTest`(`setCreatorKind` 지움), `NewGradApplicantListMixedDataTest`(SQL 의 `CREATOR_KIND = 'DEFAULT'` → `DEFAULT_QUESTION_SET_ID IS NULL`) | 사내 코드 · 테스트 · SQL 에 신입 `creator_kind` 가 남았으면 같은 식으로 바꾼다(경력의 것은 두다) |

## 5. 확인

- backend: `./gradlew cleanTest build`. 사내 코드에서 `grep -rn -i "creator_kind\|creatorKind" src` 로 신입 쪽에 남은 것이 없는지 본다(경력 쪽은 남는다).
- 화면: 신입 지원자의 질문을 다시 만든 뒤 질문 탭 → 질문 상세에서 질문이 보이고, 조금 뒤 페르소나 칩이 모두 "만드는 중" 없이 보이는지. 질문 탭 목록의 질문 수가 그대로인지.
- DB: `new_grad_question_set` 에 `creator_kind` 칸이 없는지.

## 6. 사람이 확인할 것

- 외부 PC 에 Oracle 이 없어 변경 SQL 을 실제 Oracle 에서 돌려 보지 못했다. 개발 DB 에서 먼저 돌린다. 유니크 인덱스를 지우고 다시 만드는 사이에는 backend 를 내려 둔다.
- 외부에서는 로컬(H2)에서 칸을 지운 뒤 실제 backend + agent 로 질문 · 페르소나 질문을 만들어 보았다(모두 만들어짐).

## 7. OpenCode 에게

- 이 설명서에 없는 파일은 고치지 않는다. 사내에서 더한 코드는 지우지 않는다.
- 끝나면 5장의 확인을 돌리고 결과를 적는다.

## 8. 남은 일

- 경력 질문 묶음의 `creator_kind` · 면접위원 묶음은 경력 쪽을 설계대로 바꿀 때 함께 정한다.
- 12/15 전 기본 묶음의 `persona_id` 를 비워 설계의 "함께 비거나 함께 찬다"를 걸지(지금은 기록을 남긴다).
