# 업무 흐름과 상태 그림 (Mermaid)

> **2026-12-30**: agent 를 다른 팀이 만든 원본으로 바꿨다. 이 문서에서 agent 의 안쪽(폴더 · provider · Redis · `LLM_SERIAL` · 블라인드 규칙)과 agent 와 주고받는 경로는 그 앞의 모습이다. 지금 것은 [구조](../../02-architecture.md)와 [API 명세](../../03-api-contract.md) 18장을 본다.

> 다른 문서에 그대로 붙여 쓸 수 있는 간단한 그림 다섯 개다. 그림마다 두 줄 설명이 붙어 있다.
>
> 근거: [03-api-contract.md](../../03-api-contract.md)(7 · 10 · 11 · 14 · 17장), [02-architecture.md](../../02-architecture.md) 2장, backend `experienced/schedule/service/ExpSchedule.java` · `experienced/room/entity/ExpInterviewSession.java` · `experienced/report/entity/ExpInterviewReport.java`. 2026-12-21 기준.
>
> 화면 이름 "질문 스타일"은 API · DB · 코드에서는 "페르소나"다(2026-12-18 에 화면 글자만 바꿨다).

## 1. 신입 업무 흐름

관리자가 채용 시즌을 만들고 지원자 파일을 올리면, 사전 리포트와 질문은 저녁 자동 생성이나 "다시 만들기"로 만들어진다(파일을 올리는 것만으로는 만들지 않는다).
일정 파일로 평가위원조가 정해지면 면접위원은 조 면접 화면에서 사전 리포트와 질문을 본다. 신입은 면접 방이 없어 받아 적기와 AI 리포트가 없다.

```mermaid
flowchart LR
    season["채용 시즌 만들기<br/>유형은 지원자마다 채용차수로"]
    files["지원자 파일 8종 올리기<br/>블라인드 열은 저장하지 않음"]
    gen["사전 리포트 · 질문 만들기<br/>저녁 자동 생성 또는 다시 만들기"]
    sched["일정 파일 올리기<br/>지원자 일정 · 면접위원"]
    group["평가위원조<br/>조 보기 · 고치기"]
    room["조 면접 화면<br/>사전 리포트 · 질문 · 질문 스타일"]

    season --> files --> gen --> room
    season --> sched --> group --> room
    sched -.->|"면접일이 가까운 지원자부터 만든다"| gen

    classDef admin fill:#e7f5ff,stroke:#1971c2,color:#1c1c1c
    classDef ai fill:#e5dbff,stroke:#5f3dc4,color:#1c1c1c
    classDef viewer fill:#c5f6fa,stroke:#0c8599,color:#1c1c1c
    class season,files,sched,group admin
    class gen ai
    class room viewer
```

## 2. 경력 업무 흐름

지원자 정보와 면접 일정은 채용 시스템에서 따로 받아 온다(관리자가 단추를 누를 때와 매일 19:30). 지원자를 받으면 첨부파일 글자 추출에 이어 사전 리포트와 질문을 바로 만든다.
면접위원이 면접 방을 끝내면 AI 리포트를 만들고, 보정 전사로 다시 만든 리포트가 나오면 면접위원에게 메일을 보낸다(메일이 켜져 있을 때).

```mermaid
flowchart LR
    applicants["지원자 정보 받기<br/>새 지원자 · 수정된 지원자"]
    schedule["면접 일정 받기<br/>지원자 × 면접 종류로 맞추기"]
    extract["첨부파일 글자 추출"]
    prep["준비 상태<br/>사전 리포트 · 질문 · 첨부파일"]
    interview["면접 방<br/>받아 적기 · 꼬리 질문 추천"]
    report["AI 리포트<br/>실시간 전사 → 보정 전사로 다시"]
    mail["면접위원에게 메일"]

    applicants --> extract --> prep
    schedule --> interview
    prep --> interview --> report --> mail

    classDef admin fill:#e7f5ff,stroke:#1971c2,color:#1c1c1c
    classDef ai fill:#e5dbff,stroke:#5f3dc4,color:#1c1c1c
    classDef viewer fill:#c5f6fa,stroke:#0c8599,color:#1c1c1c
    classDef out fill:#fff4e6,stroke:#e67700,color:#1c1c1c
    class applicants,schedule,prep admin
    class extract,report ai
    class interview viewer
    class mail out
```

## 3. 질문이 만들어지는 과정

에이전트 관리에서 면접 종류마다 정한 질문 유형과 질문 생성 설정은 Agent 가 질문을 만들 때 백엔드에서 읽어 간다(2026-12-24). 신입은 저녁 자동 생성이, 경력은 지원자 정보를 받을 때 바로 만든다.
결과가 개수 부족 · 대체 질문 섞임 · 실패 · 만들기 전이면 "확인 필요"이고 관리자가 면접 종류를 골라 다시 만든다. 질문 스타일별 글은 기본 질문과 함께 만들어지고, 글이 다 오지 않은 스타일만 따로 만든다(2026-12-24. 새 Agent 는 대체 질문을 넣지 않아, 대체 질문 섞임은 앞 방식의 질문을 옮겨 적은 묶음에만 나온다).

```mermaid
flowchart TB
    subgraph config["에이전트 관리 (면접 종류마다)"]
        qtype["질문 유형<br/>우선순위 · 대상 조건 · 금지 질문"]
        qset["질문 생성 설정<br/>질문 수 · 예상 꼬리 질문 수"]
    end

    night["저녁 자동 생성 (신입)<br/>만들기 전 · 다시 만들 것을 면접일 가까운 순으로"]
    expImport["지원자 정보 받기 (경력)<br/>받으면 바로 만든다"]
    brief["사전 리포트 만들기<br/>신입은 실패하면 질문도 만들지 않는다"]
    base["기본 질문 묶음"]
    result{"질문 상태"}
    ok["정상 OK"]
    check["확인 필요<br/>SHORT · FALLBACK · FAILED · NONE"]
    regen["다시 만들기 (관리자)<br/>지원자 한 명 또는 면접 종류별 모두"]
    styleSet["질문 스타일 묶음<br/>질문과 함께 온 스타일별 글을 넣는다"]

    qtype --> brief
    qset --> brief
    night --> brief
    expImport --> brief
    brief --> base --> result
    result -->|"정상"| ok
    result -->|"부족 · 대체 · 실패"| check
    check --> regen
    regen -.->|"다시 접수"| brief
    base -->|"결과가 나오면"| styleSet

    classDef setting fill:#e7f5ff,stroke:#1971c2,color:#1c1c1c
    classDef trigger fill:#d3f9d8,stroke:#2f9e44,color:#1c1c1c
    classDef ai fill:#e5dbff,stroke:#5f3dc4,color:#1c1c1c
    classDef warn fill:#ffe3e3,stroke:#c92a2a,color:#1c1c1c
    classDef good fill:#c5f6fa,stroke:#0c8599,color:#1c1c1c
    class qtype,qset setting
    class night,expImport trigger
    class brief,base,styleSet ai
    class check,regen warn
    class ok good
```

## 4. 경력 면접의 상태 변화

경력 면접의 상태는 따로 저장하지 않고 면접 방의 상태에서 온다: 방이 없거나 시작 전(`CREATED`)이면 예정, `LIVE` 면 진행 중, `ENDED` 면 완료다.
시작은 면접일에만 되고, 아무도 시작하지 않은 면접은 면접 시간이 지나도 예정으로 남는다. 완료에서 되돌아가는 길은 없다.

```mermaid
stateDiagram-v2
    direction LR
    state "예정 SCHEDULED" as SCHEDULED
    state "진행 중 IN_PROGRESS" as IN_PROGRESS
    state "완료 DONE" as DONE

    [*] --> SCHEDULED: 면접 일정을 받음
    SCHEDULED --> IN_PROGRESS: 면접위원이 방을 시작 (면접일에만)
    IN_PROGRESS --> DONE: 면접위원이 방을 끝냄
    DONE --> [*]: AI 리포트 작업을 넣음
```

완료 뒤 AI 리포트의 상태(면접마다 한 줄. 메일도 같은 상태 이름을 쓴다):

```mermaid
stateDiagram-v2
    direction LR
    state "대기 PENDING" as PENDING
    state "만드는 중 RUNNING" as RUNNING
    state "다시 시도 RETRY" as RETRY
    state "완성 SUCCEEDED" as SUCCEEDED
    state "실패 FAILED" as FAILED
    state "만들지 않음 SKIPPED" as SKIPPED

    [*] --> PENDING: 방을 끝냄
    [*] --> SKIPPED: 에이전트가 없거나 꺼짐, 실시간 기능 꺼짐
    PENDING --> RUNNING: 백엔드가 가져감
    RUNNING --> SUCCEEDED: 리포트 저장
    RUNNING --> RETRY: 실패 (기본 300초 뒤 다시)
    RETRY --> RUNNING: 다시 시도
    RUNNING --> FAILED: 정해 둔 횟수(기본 3번) 모두 실패
    SUCCEEDED --> PENDING: 보정 전사가 들어옴
    SUCCEEDED --> [*]: 보정 전사 리포트면 메일 발송
```

## 5. 채용 시즌 상태 (신입)

시즌의 상태는 면접 날짜로만 바뀐다. 서버 작업이 하루 한 번(00:10) 날짜를 보고 면접 준비 → 면접 진행 → 마감으로 옮기고, 관리자가 직접 마감할 수도 있다(다시 열기는 없다).
마감한 시즌은 보기만 되고, 면접 종료일 + 30일이 지나면 서버가 지운다. 지우기는 시즌에 지움 표시만 하는 것이고 그 아래 지원자 · 일정 · 질문 줄은 남는다.

```mermaid
stateDiagram-v2
    direction LR
    state "면접 준비 READY" as READY
    state "면접 진행 OPEN" as OPEN
    state "마감 CLOSED" as CLOSED
    state "지움 (지움 표시)" as DELETED

    [*] --> READY: 시즌을 만듦
    READY --> OPEN: 면접 시작일이 됨 (자동)
    OPEN --> READY: 일정을 다시 올려 시작일이 뒤로 감
    OPEN --> CLOSED: 종료일 다음 날 (자동) 또는 관리자가 마감
    READY --> CLOSED: 관리자가 마감
    CLOSED --> DELETED: 종료일 + 30일 다음 날 (자동)
    DELETED --> [*]
```

- 면접 시작일 · 종료일은 그 시즌 조 가운데 가장 이른 · 늦은 면접일이고, 일정 파일을 올리거나 조를 고칠 때마다 서버가 다시 넣는다. 일정이 없으면 면접 준비다.
- 마감하면 올리기 · 조 고치기 · 질문 다시 만들기 · 예약이 막히고(409 `SEASON_CLOSED`) 예약해 둔 "모두 다시 만들기"가 없어진다.
- 관리자는 어느 상태에서든 시즌을 지울 수 있다(그림에서는 뺐다). 일정 없이 마감한 시즌은 마감한 날 + 30일 뒤에 지운다.
- 자동 상태 바꾸기는 `app.new-grad.auto-close=false` 로 끌 수 있고, 끄면 자동 삭제도 꺼진다.
