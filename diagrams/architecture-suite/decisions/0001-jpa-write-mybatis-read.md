# 0001. 백엔드의 쓰기는 JPA, 여러 표를 묶는 조회는 MyBatis XML

| 항목 | 값 |
| --- | --- |
| 상태 | 적용됨(이미 내려진 결정의 소급 기록. 2026-12-21 에 적음) |
| 결정한 날 | 2026-12-04. 의존성과 첫 매퍼는 2026-12-06 |
| 결정한 사람 | 문서에 근거 없음 |
| 범위 | `interview-backend-v2` 의 DB 접근 |

> 줄 번호는 이 기록을 적은 날(2026-12-21)의 것이라 지금과 다를 수 있다. 장 제목으로 찾는다.

## 배경

- 새 DB 설계가 표 51개(2026-12-18 에 53개, 2026-12-23 에 55개) · 표 사이 참조 66개(외래 키 제약은 2026-12-22 부터 걸지 않는다)로 정규화되어 조인이 많다.
- 조인이 많은 목록 · 검색 · 집계를 JPQL 만으로 쓰기 어렵다.
- MyBatis 는 사내 다른 프로젝트가 이미 쓰고 있어 사내 미러에 있다.

(모두 backend `AGENTS.md` 1장에 적힌 내용이다.)

## 결정

- 저장 · 고치기 · 지우기와 한 표 조회는 JPA 로 한다(파생 쿼리 · JPQL · `Specification`).
- 두 표 이상을 묶는 목록 · 검색 · 페이지 · 집계는 MyBatis 조회 매퍼로 한다.
- SQL 은 MyBatis **XML** 매퍼의 **조회**에만 쓴다. `nativeQuery`, `JdbcTemplate`, 애너테이션 SQL, MyBatis 로 하는 쓰기는 쓰지 않는다.
- SQL 은 Oracle 19c 와 H2(Oracle 호환 모드) 양쪽에서 도는 것만 쓴다.

## 견주어 본 다른 길

- 그 전의 규칙은 "JPQL 만(네이티브 SQL 금지)"이었다(`../../../minutes/04-notes-2026-11-26.md` 10번). 이 결정이 그 규칙을 바꿨다.
- 그 밖에 견준 선택지는 문서에 근거 없음.

## 따라오는 것

- 매퍼 인터페이스는 주인 업무 폴더의 `mapper` 에 `…QueryMapper` 로(결과 클래스 `…Row` 는 `dto` 에), XML 은 `src/main/resources/mapper/<기능>/` 에 둔다. 지금 `experienced` 4개, `newgrad` 4개가 있다.
- 결과는 엔티티가 아니라 조회 전용 DTO(`…Row`)로 받는다. 칸마다 별칭을 달아야 하고, 빠지면 그 값은 오류 없이 null 이 된다.
- 같은 트랜잭션에서 JPA 로 저장한 뒤 MyBatis 로 읽으면 아직 DB 에 가지 않은 변경은 보이지 않는다. 읽기 전에 flush 하거나 저장과 조회를 나눈다.
- 표 · 칸 이름이 바뀌면 매퍼 XML 도 함께 고쳐야 한다. `TablePrefixTest` · `MapperColumnTest` 가 표 · 칸 이름을 검사하지만 별칭의 뜻이 맞는지는 검사되지 않는다.
- 예외가 하나 있다: 채용 시스템 뷰를 읽는 매퍼(`experienced.sync.mapper.ExperiencedViewQueryMapper`, `recruit-view/`)는 따로 연결하고 Oracle 에서만 돈다.

## 근거

- backend `AGENTS.md` 1장(결정과 까닭), 2장(금지 사항), 2.1절(나누는 기준 · 규칙 · 예외)
- backend `build.gradle`(`mybatis-spring-boot-starter:2.3.2`), `src/main/resources/mapper/`, `src/main/resources/recruit-view/`
- docs `02-architecture.md` 1장, `01-scope.md` 79줄, `11-team-guide.md` 141줄
- 회의록(minutes/01 · 02 · 03 · 05 · 06 · 07): 이 결정에 대한 내용 없음
