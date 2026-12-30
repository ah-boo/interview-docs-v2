# understand-anything 산출물

understand-anything 스킬로 코드 세 레포(백엔드 · 프론트엔드 · AI 에이전트)를 분석한 결과다. 분석 기준일은 2026-12-21 이다. 2026-12-24 에 지운 것(agent 의 `briefing` · `restyle` 그래프와 `/internal/v1/briefings` 경로)과 새로 생긴 agent `app/dsagent/` · 백엔드 조회(`internal/AgentLookupController`)는 반영되지 않았다. 2026-12-23 에 신입 JD 표(`ITV_NEW_JD_MST`) · 프롬프트 표(`ITV_PROMPT_MST`)와 그 엔티티를 손으로 더하고 표마다의 칸 수를 맞췄다. 같은 날 백엔드 폴더 나누기(업무 → 계층)에 맞춰 파일 경로를 옮기고, 셋으로 나뉜 컨트롤러 두 개(`ExperiencedController` · `NewGradController`)를 새 컨트롤러로 바꿨다. 12-21 뒤의 다른 코드 변경은 들어 있지 않다.

> **2026-12-30**: agent 를 우리 팀이 따로 만든 것으로 합쳤다. 두 JSON 의 agent 노드 · 연결 · 요약 · 투어와 agent 를 거치는 업무 흐름은 바뀌기 앞의 코드에서 뽑은 것이라 **지금과 다르다**(폴더, 경로, Redis, 블라인드 필터가 모두 옛것이다). 코드로 뽑는 파일이라 손으로 고치지 않았고, `onboarding.md` 만 지금 것으로 고쳤다. 옆 폴더의 코드 지도 `../floorplan/index.html` 도 같다(2026-12-20 의 코드로 뽑았다). 맞추려면 스킬로 다시 뽑는다.

## 파일

| 파일 | 내용 |
|---|---|
| `knowledge-graph.json` | 코드 지식 그래프. 노드 692개(파일 524, API 엔드포인트 113, DB 테이블 55), 연결 1,993개, 레이어 9개, 읽는 순서(투어) 13단계 |
| `domain-graph.json` | 업무 흐름 그래프. 업무 영역 6개, 흐름 28개, 단계 175개, 영역 사이 연결 11개 |
| `onboarding.md` | 새 개발자용 온보딩 안내. 구조, 규칙, 읽는 순서, 업무 흐름, 조심할 파일 |
| `README.md` | 이 파일 |

그래프 안의 파일 경로는 `backend/` · `frontend/` · `agent/` 로 시작한다. 각각 `interview-backend-v2` · `interview-frontend-v2` · `interview-agent-v2` 레포다.

## 보는 법

`onboarding.md` 는 그대로 읽으면 된다. 서비스 연결 그림은 Mermaid 코드 블록이다.

두 JSON 은 understand-anything 대시보드로 연다. 대시보드는 정적 파일로 내보낼 수 없어 여기에 넣지 않았다.

1. 빈 폴더를 하나 만들고 그 안에 `.ua` 폴더를 만든다.
2. `knowledge-graph.json` 과 `domain-graph.json` 을 `.ua` 폴더에 복사한다.
3. Claude Code 에서 `/understand-dashboard <그 폴더 경로>` 를 실행한다.

`domain-graph.json` 이 있으면 대시보드는 업무 흐름 보기를 먼저 연다. 구조 보기에서는 레이어별 묶음과 투어를 볼 수 있다. 대시보드의 코드 보기는 그 폴더에 소스가 없으면 비어 있다.

JSON 을 직접 볼 때의 구조:

- `nodes[]` — `id`, `type`, `name`, `filePath`, `summary`, `tags`
- `edges[]` — `source`, `target`, `type`
- `layers[]` — 레이어 이름과 속한 노드, `containerLabels` 는 레이어 안의 묶음(패키지 · 기능 폴더)
- `tour[]` — 읽는 순서

연결 종류: `imports`(가져다 씀), `depends_on`(같은 기능 패키지의 클래스를 씀. 계층 폴더가 달라도 같은 기능이면 이것이다, 매퍼 인터페이스 → XML), `contains`(파일 → 엔드포인트, 스키마 → 테이블), `defines_schema`(JPA 엔티티 → 테이블), `reads_from`(MyBatis XML → 테이블), `calls`(서비스 사이 REST 호출), `subscribes`(면접 방 화면 → 에이전트 WebSocket).

## 분석 범위와 만든 방식

- 넣은 것: 백엔드 `src/main/java` · 매퍼 XML · 설정 yml · `db/oracle/schema.sql`, 프론트엔드 `src/`, 에이전트 `app/` · `config/`, 레포별 README 와 빌드 파일.
- 뺀 것: 테스트, 목(mock), 레포의 `docs/`, 시드 · 견본 데이터, 빌드 산출물, Spring Data 저장소 인터페이스(`*Repository.java`)와 조회 결과 행 클래스(`*Row.java`) 76개.
- 비용을 줄이려고 스킬의 기본 절차를 줄였다. 파일 단위 노드만 만들고 함수 · 클래스 노드는 만들지 않았다. 파일 요약은 각 파일의 머리말 주석과 구조에서 만들었다. 연결, 엔드포인트, 테이블, 레이어는 코드에서 규칙으로 뽑았다. 조립 검토, 묶음 이름 짓기, 코드 강의(code lessons) 단계는 돌리지 않았다.
- 원본 레포는 건드리지 않았다. 복사본에서 분석했다.

## 알아 둘 점

- `calls` 연결은 경로 문자열을 맞춰 찾았다. 화면 → 백엔드는 컨트롤러 단위까지만 잇는다.
- 테이블 노드의 요약은 이름 · 컬럼 수 · 대응 엔티티만 담는다. 컬럼 설명은 `20-db-erd.html` 을 본다.
- 업무 흐름 중 일부 단계 순서는 코드 호출 순서가 아니라 요약에서 추정했다. `onboarding.md` 6장에 표시했다.
- 2026-12-30 에 질문 탭을 지원자 탭으로 합친 것도 이 그래프에는 반영되지 않았다.
- API 계약과 DB 정의의 정본은 `03-api-contract.md` 와 `20-db-erd.html` 이다.
