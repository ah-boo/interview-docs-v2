# 이식 설명서 P039 — Oracle 기준 DB 명세서(ERD · 테이블 명세서)

> 이 문서는 외부(GitHub)에서 고친 것을 사내 레포로 옮기는 설명서다. 사내에서 OpenCode 에게 이 문서를 주고 "이 설명서대로 옮겨 줘"라고 시키면 된다.
> **사내 레포에는 외부 레포를 연결하지 않는다**(원격을 더하지 않고, 외부 레포를 받아 합치지 않는다). 변경분을 패치 파일로 내려받아 사내 레포 밖에 두고, 그 파일만 얹는다.
> 규칙: [README.md](README.md). 사람이 읽을 곳: 1장, 6장. OpenCode 가 따를 곳: 2 ~ 5장.

## 1. 무엇이 바뀌나

2026-12-15 사용자 "개발된 테이블에 대한 erd랑 테이블 명세서를 최신화 시켜서 문서로 만들어줘", "오라클 기준으로". backend 에 문서 하나와 그 문서를 다시 뽑는 스크립트를 더한다. **코드 · DB · API 명세는 바뀌지 않는다.**

| 파일 | 무엇 |
|---|---|
| `docs/db-spec-oracle.md`(새 파일) | 표 58 · 칸 893. 영역별 ERD 일곱(Mermaid), 테이블 목록, 칸마다 논리명 · 타입 · NULL · 키 · 설명, 표마다 FK · 유니크 · 인덱스 · CHECK(Oracle 에 걸리는 이름 그대로), 시퀀스 |
| `db/oracle/gen_db_spec.py`(새 파일) | 위 문서를 다시 뽑는다. `db/oracle/schema.sql` · `db/oracle/design-constraints.sql` · 칸 주석(`db/oracle/changes/*.sql` > `docs/db-v2/20261204/*.sql` > 엔티티 설명)을 읽는다. 표준 라이브러리만 쓴다(Python 3.6 이상) |
| `docs/database.md` | 맨 앞에 위 문서 링크 한 줄 |

- 바뀌는 레포: **backend 만**. DB 변경 없음. API 명세 변경 없음.

## 2. 가져올 패치

| 순서 | 얹을 사내 레포 | 저장할 파일 이름 | 내려받을 주소 |
|---|---|---|---|
| 1 | backend | `P039-backend-1.patch` | https://github.com/ah-boo/interview-backend-v2/commit/16c1d06f60cfbb6fd018c2d7a17b8f47d60b4195.patch |

- 외부 커밋(외부 main): backend `16c1d06`
- `-1` 은 문서 커밋 하나다(API 명세 커밋이 없다).
- 앞서 옮겨야 하는 설명서: **P037**(문서가 P037 까지의 스키마를 적는다). P038 과는 상관없다.

## 3. 옮기는 순서

1. 패치를 `C:\porting\` 에 내려받는다(`curl -L -o C:\porting\P039-backend-1.patch <주소>`). 첫 줄이 `From <해시>` 인지 본다.
2. backend 에서 `git switch dev` → `git pull` → `git switch -c docs/db-spec-oracle` → `git am -3 C:\porting\P039-backend-1.patch`.
3. **사내 스키마로 다시 뽑는다**(사내에서 따로 더한 표 · 칸이 있으면 문서에 들어가도록): 레포 맨 위에서 `./gradlew generateOracleSchema generateDesignConstraints` → `python db/oracle/gen_db_spec.py`. `docs/db-spec-oracle.md` 가 바뀌었으면 같은 가지에 커밋한다(`docs: 사내 스키마로 DB 명세서 다시 뽑음`).

**안 맞을 때**: `docs/database.md` 의 맨 앞 줄만 부딪힐 수 있다. 새 파일 둘은 부딪히지 않는다.

## 4. 충돌 났을 때의 기준

| 파일 | 충돌 나면 |
|---|---|
| `docs/database.md` | 사내 것을 쓰고, 맨 앞 "표 사이의 관계를 그린 그림은 …" 문장 끝에 `db-spec-oracle.md` 링크 문장만 더한다 |
| `docs/db-spec-oracle.md` | 손으로 고치지 않는다. 3장 3번으로 다시 뽑는다 |

## 5. 확인

- `python db/oracle/gen_db_spec.py` 가 `tables 58 cols 893 …`(사내에서 표 · 칸을 더했으면 그만큼 많다)과 `missing [] 0` 을 찍는지 본다. `missing` 에 칸이 나오면 그 칸에 주석(`COMMENT ON COLUMN`)이나 엔티티 설명이 없는 것이다.
- `docs/db-spec-oracle.md` 의 ERD 가 문서 보기(VS Code 미리 보기 등)에서 그려지는지 본다.

## 6. 사람이 확인할 것

- 외부에서 ERD 일곱 개가 Mermaid 11 에서 오류 없이 그려지는 것을 확인했다. 실제 Oracle DB 와 견주지는 못했다(파일 기준).
- 논리명 22개는 칸 주석이 문장으로 시작해 뽑지 못해 스크립트 안의 표(`LOGICAL`)로 붙였다.
- 개발 DB 처럼 표 이름에 접두사(`DEV_`)가 붙은 곳은 표 · 제약 · 인덱스 이름 앞에 그 접두사가 붙는다(문서에는 접두사 없이 적었다).
- OpenCode 에게: 이 설명서에 없는 파일은 고치지 않는다.
