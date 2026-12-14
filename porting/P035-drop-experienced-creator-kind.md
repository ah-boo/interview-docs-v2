# 이식 설명서 P035 — 경력 질문 묶음의 만든 쪽 칸(creator_kind) 없애기(E4-3)

> 이 문서는 외부(GitHub)에서 고친 것을 사내 레포로 옮기는 설명서다. 사내에서 OpenCode 에게 이 문서를 주고 "이 설명서대로 옮겨 줘"라고 시키면 된다.
> **사내 레포에는 외부 레포를 연결하지 않는다**(원격을 더하지 않고, 외부 레포를 받아 합치지 않는다). 변경분을 패치 파일로 내려받아 사내 레포 밖에 두고, 그 파일만 얹는다.
> 규칙: [README.md](README.md). 사람이 읽을 곳: 1장, 6장, 8장. OpenCode 가 따를 곳: 2 ~ 7장.

## 1. 무엇이 바뀌나

P034 에서 경력 면접위원 묶음을 없애 경력 질문 묶음은 기본 묶음과 페르소나 묶음만 남았다. 둘은 `default_question_set_id`(페르소나 묶음이 말투를 바꾼 기본 묶음)로 가를 수 있으므로 **만든 쪽 칸 `creator_kind` 를 없앤다**. 신입 P028 과 같다.
- 근거: 2026-12-15 사용자 답 "E4-3 진행".
- 화면 · API 는 바뀌지 않는다. 지우는 줄도 없다(칸 하나와 그 제약만).

| | 전(P034) | 후 |
|---|---|---|
| 기본 · 페르소나 묶음 가르기 | `creator_kind` DEFAULT · PERSONA | `default_question_set_id` NULL = 기본 묶음, 값이 있으면 페르소나 묶음 |
| check_3 | `creator_kind IN ('DEFAULT', 'PERSONA')` | 지움 |
| check_14 | PERSONA ⇔ `persona_id` · `default_question_set_id` 있음 | `default_question_set_id IS NULL OR persona_id IS NOT NULL` |
| `exp_question_set_current_unique` 의 끝 | `creator_kind = 'PERSONA'` 이면 `persona_id`, 아니면 `-` | `default_question_set_id` 가 있으면 `persona_id`, 아니면 `-` |

- 바뀌는 레포: **backend** + 문서 + **DB 변경 있음**. API 명세 · frontend · agent 는 바뀌지 않는다.

## 2. 가져올 패치

| 순서 | 얹을 사내 레포 | 저장할 파일 이름 | 내려받을 주소 |
|---|---|---|---|
| 1 | backend | `P035-backend-1.patch` | https://github.com/ah-boo/interview-backend-v2/commit/e281b24520953b40b230ab381f2b4c975b678f91.patch |

- 외부 커밋(외부 main): backend `e281b24`, docs `16eec7a`
- `-1` 은 코드 커밋이다(API 명세는 바뀌지 않아 명세 커밋이 없다).
- 앞서 옮겨야 하는 설명서: **P034**(경력 면접위원 묶음 정리). 그 변경 SQL 을 먼저 돌려야 한다(면접위원 묶음이 남아 있으면 이 변경 SQL 이 멈춘다).

## 3. 옮기는 순서

1. 패치를 `C:\porting\` 에 내려받는다(2장의 주소. `curl -L -o C:\porting\<파일 이름> <주소>`). 첫 줄이 `From <해시>` 인지 본다.
2. backend 레포에서 `git switch dev` → `git pull` → `git switch -c feat/drop-experienced-creator-kind` → `git am -3 C:\porting\P035-backend-1.patch`.
3. **DB 변경(개발 DB → 운영 DB 순서, backend 를 내려 둔 채로. P034 의 변경 SQL 다음에)**:
   - 파일: backend 레포 `db/oracle/changes/20261215_drop_experienced_creator_kind.sql`. 개발 DB 는 파일 안의 `prefix := ''` 를 `'DEV_'` 로 바꿔 돌린다. 운영 DB 는 빈 값 그대로.
   - 돌린 뒤 "확인: 만든 쪽과 default_question_set_id 가 맞다", "제약 바꿈: …EXP_QUESTION_SET_CHECK_14", "인덱스 바꿈: …EXP_QUESTION_SET_CURRENT_UNIQUE", "제약 지움: …EXP_QUESTION_SET_CHECK_3", "칸 지움: …CREATOR_KIND" 가 보이는지 본다. [DB-CHANGES.md](DB-CHANGES.md) 의 P035 줄 "사내 적용" 칸에 적는다.
   - "면접위원 묶음이 남았거나 … 어긋난 줄이 n개" 로 멈추면 P034 의 변경 SQL 을 먼저 돌린다.
   - 다시 돌리면 칸은 "(건너뜀)" 이다.
4. backend 를 올린다. **새 backend 는 이 칸에 값을 넣지 않으므로, 칸이 남아 있으면(NOT NULL) 질문을 만들 때 실패한다**: 3을 먼저 한다.

**안 맞을 때**: 충돌 표시가 생기면 4장의 기준으로 고친 뒤 `git add <파일>` → `git am --continue`. 아예 안 맞으면 `git am --abort` 하고 4장을 보고 손으로 옮긴다(커밋 제목 끝에 `(외부 <해시> 를 손으로 옮김)`).

## 4. 파일별 내용과 충돌 났을 때의 기준

| 파일 | 충돌 나면 |
|---|---|
| `experienced/ExpQuestionSet.java` | `CREATOR_DEFAULT` · `CREATOR_PERSONA` · `creatorKind` 칸 지움. `isDefaultSet()` 은 `defaultQuestionSetId == null`, `isPersonaSet()` 은 `!= null` |
| `experienced/ExpQuestionSetRepository.java` | `findByCreatorKindAndDeletedFalse` → `findByDefaultQuestionSetIdIsNullAndDeletedFalse()` |
| `experienced/ExpQuestions.java` | 위 찾기를 쓰는 두 곳 |
| `experienced/ExpGeneration.java` | `finish` 의 같은 쪽 비교는 `isDefaultSet()` 끼리, 페르소나 묶음을 만들 때 `setCreatorKind` 지움 |
| `mapper/experienced/ExperiencedApplicantQueryMapper.xml` | `s.creator_kind = 'DEFAULT'` → `s.default_question_set_id IS NULL` |
| `docs/db-v2/20261204/experienced-db.sql` · `.md`, `db/oracle/schema.sql` · `design-constraints.sql`, `docs/database.md`, 변경 SQL | 충돌 나면 외부 것을 쓴 뒤 `./gradlew generateOracleSchema generateDesignConstraints` |
| 테스트 `AgentUsageTest` · `ExpRetryClaimTest` · `PersonaDeleteGuardTest` · `ExpApplicantListMixedDataTest` | `setCreatorKind` 와 SQL 의 `CREATOR_KIND` 를 지우고, 기본 묶음 조건은 `DEFAULT_QUESTION_SET_ID IS NULL` |

## 5. 확인

- backend: `./gradlew cleanTest build`.
- DB: `experienced_question_set` 에 `creator_kind` 칸이 없다.
- 경력 지원자 목록 · 요약(기본 묶음만 센다)과 면접위원 화면의 페르소나 칩이 전과 같은지 본다.

## 6. 사람이 확인할 것

- 줄을 지우지 않으므로 되돌릴 때는 칸을 다시 더하고 `default_question_set_id` 로 값을 채우면 된다(DEFAULT / PERSONA).
- 외부에서는 로컬 H2 의 칸을 손으로 지웠다. 변경 SQL 은 외부 PC 에 Oracle 이 없어 실제로 돌려 보지 못했다. 개발 DB 에서 먼저 돌린다.

## 7. OpenCode 에게

- 이 설명서에 없는 파일은 고치지 않는다. 사내에서 더한 코드는 지우지 않는다.
- 변경 SQL 은 사람이 돌린다(OpenCode 는 돌리지 않는다).
- 끝나면 5장의 확인을 돌리고 결과를 적는다.

## 8. 남은 일

- 경력 E4(면접위원 다시 만들기 없앰 · 페르소나 칩)는 이것으로 끝이다.
