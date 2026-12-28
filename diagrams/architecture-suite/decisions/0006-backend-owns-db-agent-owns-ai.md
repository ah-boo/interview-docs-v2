# 0006. DB 는 백엔드만, AI 는 Agent 만, 음성만 브라우저에서 Agent 로 직접

| 항목 | 값 |
| --- | --- |
| 상태 | 적용됨(이미 내려진 결정의 소급 기록. 2026-12-21 에 적음) |
| 결정한 날 | 문서에 근거 없음 |
| 결정한 사람 | 문서에 근거 없음 |
| 범위 | 세 서비스의 경계와 통신 방식 |

## 배경

docs `02-architecture.md` 1장 "경계의 이유"에 적힌 것:

- DB 교체(H2 → Oracle)와 개인정보 통제가 한 레포에서 끝나야 한다.
- 모델 교체가 한 레포에서 끝나야 하고, Python 생태계(LangGraph)를 그대로 쓴다.
- 20개 방의 음성을 Java 를 거쳐 중계하면 지연과 부하만 는다.

## 결정

- **백엔드가 DB 를 독점한다.** DB 의 모든 읽기 · 쓰기는 백엔드가 한다. Agent 는 DB 드라이버 · ORM 을 넣지 않고, 저장할 것은 내부 API 로 백엔드에 맡긴다.
- **Agent 가 AI 를 독점한다.** 지시문, 모델 호출, 유사도 계산, 글 분석은 Agent 몫이다. 백엔드에는 저장 · 권한 · 업무 규칙만 둔다.
- **음성만 예외로 브라우저에서 Agent 로 직접 보낸다.** 대신 백엔드가 발급한 5분짜리 방 입장권으로만 붙을 수 있다.
- 서비스 사이 호출은 `X-Internal-Key` 로 인증한다.

## 견주어 본 다른 길

- 음성을 백엔드(Java)를 거쳐 중계하는 길. 지연과 부하 때문에 택하지 않았다(`02-architecture.md` 1장).
- 그 밖의 선택지는 문서에 근거 없음.

## 따라오는 것

- Agent 가 저장하려는 것(받아 적은 말, 꼬리 질문, 다시 받아 적은 말, 일)은 백엔드의 콜백 경로 `/internal/v1/rooms/{roomId}/…` 로 간다. 실패하면 Agent 의 다시 시도 큐가 맡고 면접은 계속된다.
- 요약 · 질문 · 리포트는 "입력을 주면 결과를 돌려주는" 상태 없는 호출이다. 상태를 갖는 것은 실시간 방뿐이다.
- 오래 걸리는 AI 호출의 상태(만드는 중 · 다시 시도 · 실패)는 백엔드의 그 기능 표에 있고, 백엔드가 스레드풀에서 트랜잭션 밖으로 부른다.
- 화면은 Agent 주소를 설정으로 갖지 않는다. 백엔드가 입장권과 함께 준다.
- Agent 없이 백엔드를 개발할 수 있다(`FakeAgentClient`). 백엔드 없이 화면을 개발할 수 있다(가짜 서버).
- 방의 음성과 대화 문맥은 방을 맡은 Agent 인스턴스의 메모리에만 있다. 그 인스턴스가 죽으면 그 방의 다시 받아 적기는 할 수 없다(agent `docs/architecture.md` 6장).

## 근거

- docs `02-architecture.md` 1장(구성, 표, "경계의 이유"), 5장
- backend `AGENTS.md` 9장, `docs/architecture.md` 1장
- agent `AGENTS.md` 2장 "DB에 직접 닿지 않는다", `docs/architecture.md` 1 · 6장
- frontend `AGENTS.md` "다른 레포와의 관계"
- 코드: backend `agent/HttpAgentClient` · `experienced/room/controller/ExpInternalRoomController` · `internal/InternalKeyFilter`, agent `app/backend/client.py` · `app/live/ws.py`
- 회의록(minutes/01 · 02 · 03 · 05 · 06 · 07): 이 결정에 대한 내용 없음
