# 이식 설명서 P037 — 질문 줄에 "AI가 실제로 만든 묶음" 칸(generated_question_set_id)

> 이 문서는 외부(GitHub)에서 고친 것을 사내 레포로 옮기는 설명서다. 사내에서 OpenCode 에게 이 문서를 주고 "이 설명서대로 옮겨 줘"라고 시키면 된다.
> **사내 레포에는 외부 레포를 연결하지 않는다**(원격을 더하지 않고, 외부 레포를 받아 합치지 않는다). 변경분을 패치 파일로 내려받아 사내 레포 밖에 두고, 그 파일만 얹는다.
> 규칙: [README.md](README.md). 사람이 읽을 곳: 1장, 6장, 8장. OpenCode 가 따를 곳: 2 ~ 7장.

## 1. 무엇이 바뀌나

12/14 설계와 남은 칸 차이 가운데 경력 셋을 살폈다(2026-12-15 사용자 "1번").

| 설계의 칸 | 결정 | 까닭 |
|---|---|---|
| 신입 · 경력 질문 `generated_question_set_id` | **더한다** | 고른 질문만 다시 만들면 나머지 줄은 옮겨 적는다. 그 줄을 실제로 만든 묶음(그 묶음의 모델 · 지시문 판)을 남긴다 |
| 경력 사전 리포트 `agent_id` | 더하지 않는다 | 설계는 사전 리포트 표 한 곳에 공통 줄 · 면접 종류 줄을 함께 두지만, 2026-12-15 E1 결정(신입 12/14 "1번으로")으로 면접 종류 줄은 따로 표 `experienced_interview_kind_report` 에 둔다 |
| 경력 질문 `persona_id` | 더하지 않는다 | 면접위원이 질문마다 페르소나를 골라 다시 만들 때 쓰던 칸이다. 2026-12-15 면접위원 묶음을 없애고(P034) 페르소나는 페르소나 묶음(`persona_id` · `default_question_set_id`)으로 남긴다. 신입도 같다 |

- `generated_question_set_id`(신입 `new_grad_question`, 경력 `experienced_question`):
  - 옮겨 적지 않은 줄(`copied_from_question_id` NULL)은 자기 묶음. 옮겨 적은 줄은 바탕 줄의 값. 페르소나 묶음의 줄은 그 페르소나 묶음.
  - 비울 수 없다. 외래 키(→ 질문 묶음), 인덱스, `check_9`(옮겨 적지 않은 줄 = 자기 묶음, 옮겨 적은 줄 ≠ 자기 묶음).
  - 지금 있는 줄은 변경 SQL 이 `copied_from_question_id` 를 거슬러 올라가 채운다.
- 화면 · API 는 바뀌지 않는다(지금은 저장만 한다).
- 바뀌는 레포: **backend** + 문서 + **DB 변경 있음**. API 명세 · frontend · agent 는 바뀌지 않는다.

## 2. 가져올 패치

| 순서 | 얹을 사내 레포 | 저장할 파일 이름 | 내려받을 주소 |
|---|---|---|---|
| 1 | backend | `P037-backend-1.patch` | https://github.com/ah-boo/interview-backend-v2/commit/9305fd5a18fb79ab3a1048edc3f11a2a4b5b6fec.patch |

- 외부 커밋(외부 main): backend `9305fd5`, docs `c11118d`
- `-1` 은 코드 커밋이다(API 명세는 바뀌지 않아 명세 커밋이 없다).
- 앞서 옮겨야 하는 설명서: **P036**.

## 3. 옮기는 순서

1. 패치를 `C:\porting\` 에 내려받는다(2장의 주소. `curl -L -o C:\porting\<파일 이름> <주소>`). 첫 줄이 `From <해시>` 인지 본다.
2. backend 레포에서 `git switch dev` → `git pull` → `git switch -c feat/question-generated-set` → `git am -3 C:\porting\P037-backend-1.patch`.
3. **DB 변경(개발 DB → 운영 DB 순서, backend 를 내려 둔 채로)**:
   - 파일: backend 레포 `db/oracle/changes/20261215_question_generated_set.sql`. 개발 DB 는 파일 안의 `prefix := ''` 를 `'DEV_'` 로 바꿔 돌린다. 운영 DB 는 빈 값 그대로.
   - 돌린 뒤 표마다 "채움(자기 묶음): n줄", "채움(옮겨 적은 줄): n줄", "FK 만듦", "INDEX 만듦", "CHECK 만듦" 이 보이는지 본다. 채운 줄 수를 [DB-CHANGES.md](DB-CHANGES.md) 의 P037 줄 "사내 적용" 칸에 적는다.
   - "채우지 못한 줄이 n개" 로 멈추면 바탕 줄(`copied_from_question_id`)이 없는 줄이다. 그 줄을 보고 알린다(외부에서는 그런 줄이 없었다).
   - 다시 돌리면 채울 줄이 0줄이고 제약 · 인덱스는 "(건너뜀)" 이다.
4. backend 를 올린다. **새 backend 는 이 칸을 채워 넣으므로 칸이 없으면 질문을 만들 때 실패한다**: 3을 먼저 한다.

**안 맞을 때**: 충돌 표시가 생기면 4장의 기준으로 고친 뒤 `git add <파일>` → `git am --continue`. 아예 안 맞으면 `git am --abort` 하고 4장을 보고 손으로 옮긴다(커밋 제목 끝에 `(외부 <해시> 를 손으로 옮김)`).

## 4. 파일별 내용과 충돌 났을 때의 기준

| 파일 | 충돌 나면 |
|---|---|
| `experienced/ExpQuestion.java` · `newgrad/NewGradQuestion.java` | 칸 `generatedQuestionSetId`(NOT NULL), 인덱스, `@PrePersist` 로 비어 있으면 자기 묶음 |
| `experienced/ExpGeneration.java` · `newgrad/NewGradGeneration.java` | `copyOf` 에서 바탕 줄의 값을 옮긴다(한 줄) |
| `docs/db-v2/20261204/experienced-db.sql` · `new-grad-generation-db.sql` · `README.md`, `db/oracle/schema.sql` · `design-constraints.sql`, 변경 SQL | 충돌 나면 외부 것을 쓴 뒤 `./gradlew generateOracleSchema generateDesignConstraints` |
| 테스트 `ExpGenerationTest` | 고른 질문만 다시 만든 뒤 새 줄 = 자기 묶음, 옮겨 적은 줄 = 바탕 줄의 묶음 |

## 5. 확인

- backend: `./gradlew cleanTest build`(테스트가 `check_9` 를 H2 에 걸고 돈다).
- DB: 두 질문 표에 `generated_question_set_id` 가 있고 비어 있는 줄이 없다.
- 관리자 화면에서 고른 질문만 다시 만들기, 페르소나 칩이 전과 같은지 본다.

## 6. 사람이 확인할 것

- 외부에서는 로컬 H2 를 손으로 채웠다(신입 2385줄 · 경력 2190줄, 빈 줄 0, `check_9` 어긋남 0). 변경 SQL 은 외부 PC 에 Oracle 이 없어 실제로 돌려 보지 못했다. 개발 DB 에서 먼저 돌린다.
- 앞 페르소나 묶음에서 글을 옮겨 온 페르소나 줄도 `generated_question_set_id` 는 새 페르소나 묶음이다(그 줄은 `copied_from_question_id` 를 두지 않아 화면의 "다시 만듦" 표시가 바뀌지 않게 했다).

## 7. OpenCode 에게

- 이 설명서에 없는 파일은 고치지 않는다. 사내에서 더한 코드는 지우지 않는다.
- 변경 SQL 은 사람이 돌린다(OpenCode 는 돌리지 않는다).
- 끝나면 5장의 확인을 돌리고 결과를 적는다.

## 8. 남은 일(12/14 설계와 남은 차이)

- 신입 질문의 다시 만들기 예약 칸(`regeneration_agent_id` 등): v9 "질문 생성" 창과 함께.
- 뜻을 모르는 신입 파일 항목 6개(사내에 물음).
- 제약 · 인덱스는 아직 설계와 견주지 않았다.
