# 0002. 백엔드는 Java 8 · Spring Boot 2.7.5 로 고정

| 항목 | 값 |
| --- | --- |
| 상태 | 적용됨(이미 내려진 결정의 소급 기록. 2026-12-21 에 적음) |
| 결정한 날 | 문서에 근거 없음(2026-11-26 의 메모에 이미 규칙으로 적혀 있다) |
| 결정한 사람 | 문서에 근거 없음 |
| 범위 | `interview-backend-v2` 의 언어 · 프레임워크 판 |

## 배경

문서에 근거 없음. 왜 Java 8 인지 적은 곳을 찾지 못했다(backend `AGENTS.md` · `README.md` · `docs/`, 공통 문서, 회의록 여섯 개를 찾아봤다).

참고로 문서에 있는 사실: 새 의존성은 사내 미러에 있는지 먼저 확인해야 한다(backend `docs/auth.md`). 이것이 이 결정의 까닭이라고 적힌 곳은 없다.

## 결정

- 백엔드의 스택은 Java 8 · Spring Boot 2.7.5 · Gradle 7.5.1 · Hibernate 5.6 이고 **바꾸지 않는다**.
- Java 8 문법만 쓴다. `var`, `record`, text block, switch 식, `List.of` / `Map.of`, `String.isBlank()`, `Optional.isEmpty()`, `stream().toList()` 를 쓰지 않는다.
- `javax.*` 를 쓴다(`jakarta.*` 아님).

## 견주어 본 다른 길

문서에 근거 없음.

## 따라오는 것

- 빌드는 `sourceCompatibility` · `targetCompatibility` 가 `1.8` 이고, 개발 PC 의 JDK 도 8 이어야 한다.
- 새 라이브러리는 Java 8 · Spring Boot 2.7 과 맞는 판을 골라야 한다(backend `docs/auth.md`).
- 다른 프로젝트의 코드를 옮겨 올 때 DTO 등을 Java 8 문법으로 다시 써야 한다(`07-legacy-porting-guide.md`).

## 근거

- backend `AGENTS.md` 1장 "스택 (바꾸지 않는다)", 2장 "Java 8 문법만", 7장 "JDK 는 8 이어야 한다"
- backend `build.gradle`(Spring Boot `2.7.5`, `sourceCompatibility = '1.8'`), `README.md`
- docs `11-team-guide.md` 141줄 "스택을 바꾸지 않는다", `../../../minutes/04-notes-2026-11-26.md` 10번, `07-legacy-porting-guide.md` 71줄
- 회의록(minutes/01 · 02 · 03 · 05 · 06 · 07): 이 결정에 대한 내용 없음
