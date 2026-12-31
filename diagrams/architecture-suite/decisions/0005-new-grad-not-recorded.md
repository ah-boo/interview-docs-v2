# 0005. 신입 면접은 녹음하지 않고 실시간 기능을 쓰지 않는다

| 항목 | 값 |
| --- | --- |
| 상태 | 적용됨(이미 내려진 결정의 소급 기록. 2026-12-21 에 적음) |
| 결정한 날 | 2026-11-18 |
| 결정한 사람 | 현업 회의(참석자 이름은 적지 않는다) |
| 범위 | 신입 흐름 전체: 화면의 조 화면, 백엔드의 에이전트 설정, Agent 의 면접 방 |

## 배경

- 신입 면접은 오프라인 대면 면접이다.
- 까닭으로 적힌 것: 마이크 설치, 동의서, 지원자 커뮤니티와 언론에서 문제가 될 위험(`minutes/02-minutes-2026-11-18.md` 1장).
- 경력은 화상 면접이라 서약서로 동의를 받을 수 있다(같은 곳).

## 결정

- 신입은 실시간 녹음과 꼬리 질문을 하지 않는다.
- 대신 질문과 예상 꼬리 질문을 미리 만들어 준다.
- 실시간 기능은 만들어 두되 숨기거나 잠가 두고, 문제가 풀리면 연다.

## 견주어 본 다른 길

- 신입 면접 중에도 꼬리 질문을 만든다(2026-11-11 회의 때의 방향). 2026-11-18 회의에서 바뀌었다(`minutes/01-minutes-2026-11-11.md` 7장 "11/18 회의에서 바뀐 것", 112줄).
- 그 밖의 선택지는 문서에 근거 없음.

## 따라오는 것

- 실시간 기능을 쓰는지는 신입 · 경력이 아니라 그 면접의 에이전트 설정 `liveEnabled` 가 정한다. 신입은 켤 수 없다: 백엔드 `agentconfig/service/AgentConfigService` 가 경력이 아니면 막고, 기본값도 경력만 켜져 있다(`AgentConfigDefaults`).
- 신입은 면접 방이 없다. 방 정보 조회 · WebSocket · 방 마무리 호출이 오지 않고 사전 리포트 요청만 Agent 에 간다(agent `AGENTS.md` 9장).
- 신입은 면접 뒤 AI 리포트가 없다(받아 적은 말이 없다). 조 화면에서 사전 리포트와 질문을 보고 물은 질문만 표시한다(frontend `docs/architecture.md`).
- 신입 질문은 양이 많아 저녁에 미리 만든다(`briefing/BriefingNightBatch`. `minutes/03-minutes-2026-11-25.md` D12).
- 관련(경력 쪽): 녹음 파일은 저장하지 않는다. 까닭은 법적 문제와 저장 용량(`minutes/01-minutes-2026-11-11.md` 95줄). Agent 의 기본 설정은 음성을 메모리에만 둔다(`retention = MEMORY_ONLY`).
- 관련: 녹음 · AI 활용 사전 동의는 채용 시스템의 개인정보 동의서로 일원화하고 이 서비스 안에 따로 저장하지 않는다(`minutes/07-minutes-2026-12-16.md` D13).

## 근거

- `minutes/01-minutes-2026-11-11.md` 95 · 112 · 119줄
- `minutes/02-minutes-2026-11-18.md` 1장(10 ~ 14줄), 96줄
- `minutes/03-minutes-2026-11-25.md` 1장 D12
- `minutes/07-minutes-2026-12-16.md` 1장 D13
- docs `02-architecture.md` 머리말과 4장 제목, `03-api-contract.md` 7장
- 코드: backend `agentconfig/service/AgentConfigService` · `AgentConfigDefaults` · `agentconfig/entity/Agent.liveEnabled`, agent `app/settings/sections.py`(`retention`)

## 덧붙임 (2026-12-30)

Agent 를 우리 팀이 따로 만든 것으로 합치면서 사실이 바뀐 곳이다. 결정(신입은 녹음 · 실시간 기능을 쓰지 않는다)은 그대로다.

- **경력 면접 방의 녹음이 이제 Agent 서버의 디스크에 남는다**(`AUDIO_DIR/<면접 키>.pcm`. agent `app/live/audio.py`). 위에 적은 "녹음 파일은 저장하지 않는다" · "메모리에만 둔다"와 다르다. 면접 뒤 리포트가 이 파일을 다시 받아 적고, 지우는 코드가 없다. 얼마 동안 두고 누가 지울지는 정해지지 않았다(확인 필요).
- 방 마무리 호출은 없어졌다. 신입에는 지금도 면접 방 경로가 없다(`WS /experienced/live/…` 는 경력에만 있다).
