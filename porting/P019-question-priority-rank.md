# 이식 설명서 P019 — 질문의 "우선순위 n"을 질문 유형의 순위로

> 이 문서는 외부(GitHub)에서 고친 것을 사내 레포로 옮기는 설명서다. 사내에서 OpenCode 에게 이 문서를 주고 "이 설명서대로 옮겨 줘"라고 시키면 된다.
> **사내 레포에는 외부 레포를 연결하지 않는다**(원격을 더하지 않고, 외부 레포를 받아 합치지 않는다). 변경분을 패치 파일로 내려받아 사내 레포 밖에 두고, 그 파일만 얹는다.
> 규칙: [README.md](README.md). 사람이 읽을 곳: 1장, 6장. OpenCode 가 따를 곳: 2 ~ 5장.

## 1. 무엇이 바뀌나

관리자 질문 목록과 면접위원 화면의 질문 옆 "우선순위 n" 을 고친다. 근거: 2026-12-14 신입 DB 확인에서 찾음, 사용자 "우선순위 표시부터".

| | 전 | 후 |
|---|---|---|
| 저장하는 값(`new_grad_question` · `experienced_question` 의 `question_type_priority`) | 질문 유형 목록에서의 위치(1, 2, 3 …) | 그 질문 유형의 **순위**(`question_type.priority_rank`) |
| 예: 경력 인성(v9 견본 18개, 순위 1 · 2 · 3) | "협업 · 갈등 조정"(3번째) → 우선순위 3 | → 우선순위 2(경험 심층형 묶음과 같은 수) |

- P018 에서 순위 묶음(같은 순위에 여러 유형)이 생기며 목록 위치와 순위가 달라졌다. 그 뒤처리다.
- 바뀌는 레포: **backend 하나**. API 명세 · 화면 · Agent · DB 는 바뀌지 않는다(응답의 `priority` 칸 이름 · 모양 그대로).
- **DB 변경 없음.** 이미 만든 질문은 그대로이고, 다시 만들면 새 값이 들어간다. 옛 질문까지 맞추려면 그 지원자의 질문을 다시 만든다(따로 UPDATE 하지 않는다).

## 2. 가져올 패치

| 순서 | 얹을 사내 레포 | 저장할 파일 이름 | 내려받을 주소 |
|---|---|---|---|
| 1 | backend | `P019-backend-1.patch` | `https://github.com/ah-boo/interview-backend-v2/commit/30b337f9cb34f123b12c83d4cf783ba4144e5edb.patch` |

- 외부 커밋(외부 main): backend `30b337f`.
- 앞서 옮겨야 하는 설명서: **P018**(`QuestionPrepService` · 순위 칸 `priority_rank`).

## 3. 옮기는 순서

1. 패치를 `C:\porting\` 에 내려받는다(`curl -L -o C:\porting\P019-backend-1.patch <주소>`). 첫 줄이 `From <해시>` 인지 본다.
2. backend 레포에서 `git switch dev` → `git pull` → `git switch -c fix/question-priority-rank` → `git am -3 C:\porting\P019-backend-1.patch`.
3. backend 를 올린다. DB 에서 할 일은 없다.

**안 맞을 때**: 충돌 표시가 생기면 4장의 기준으로 고친 뒤 `git add <파일>` → `git am --continue`. 아예 안 맞으면 `git am --abort` 하고 4장을 보고 손으로 옮긴다(커밋 제목 끝에 `(외부 30b337f 를 손으로 옮김)`).

## 4. 파일별 내용과 충돌 났을 때의 기준

| 파일 | 사내에서 고쳤을 가능성 | 충돌 나면 |
|---|---|---|
| `agentconfig/QuestionPrepService.java` | 낮음 | `ranksOf(agentId)`(질문 유형 ID → 순위) 메서드 하나만 더한다 |
| `newgrad/NewGradGeneration.java` · `experienced/ExpGeneration.java` | 중간 | 질문을 만들 때 이름으로 질문 유형을 찾는 반복문에서 `setQuestionTypePriority(i + 1)` 을 `ranksOf(...).get(유형 ID)`(없으면 `i + 1`)로 바꾼 두 줄. 사내 쪽 다른 줄은 그대로 둔다 |
| `test/.../NewGradGenerationTest.java` | 낮음 | 두 질문 유형을 같은 순위로 묶는 부분과, 두 질문의 `priority` 가 같은지 보는 한 줄 |

## 5. 확인

- backend: `./gradlew cleanTest build`(213개).
- 화면: 에이전트 관리에서 두 질문 유형을 "위와 묶기"로 같은 순위로 저장 → 그 면접 종류의 지원자 질문을 다시 만들기 → 두 유형의 질문이 같은 "우선순위 n" 으로 보이는지.

## 6. 사람이 확인할 것

- 이미 만든 질문은 옛 값(목록 위치)이다. 순위 묶음을 쓰는 면접 종류는 필요하면 질문을 다시 만든다.
