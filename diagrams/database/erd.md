# DB 구조 그림 (ERD) — 영역별

> 만든 날: 2026-12-21. 지금 있는 스키마를 그대로 그린 문서다(새 설계 제안이 아니다).
> 근거: backend `db/oracle/schema.sql`(표 55개 · 기본 키 · 인덱스), `db/oracle/design-constraints.sql`(참조 주석 66개 · CHECK 212개 · 표 설명), `docs/erd.md`, `docs/database.md`, `docs/db-naming-rule.md`.
> 만든 방법: skill `database-schema-designer` 의 순서(엔티티 → 관계 → 공통 관심사 → Mermaid `erDiagram`)를 지금 스키마에 거꾸로 적용했다.

> **2026-12-29: 생성 요청 표 `ITV_GEN_REQ` 를 더하고 신입의 다시 만들기 예약 표 `ITV_NEW_REGEN_SCHD` 를 없앴다**(표 55개 그대로. 1장 · 5장). 사전 리포트 · 질문 만들기의 요청이 모두 이 표에 줄을 서고, 예약은 그 표의 기다리는 줄이다.

> **2026-12-23: 신입 JD 표 `ITV_NEW_JD_MST` 를 더했다**(표 54개. 3.1절 · 5장). **같은 날 프롬프트 표 `ITV_PROMPT_MST` 도 더했다**(표 55개. 2장 · 5장). 머리말의 수도 이 날 기준으로 고쳤다(만든 날에는 표 53개 · CHECK 209개).

> **2026-12-22: 외래 키 제약은 걸지 않기로 했다.** 관계는 그대로이고, 어느 칸이 어느 표를 가리키는지는 `design-constraints.sql` 의 `-- 참조(제약 없음)` 주석에 있다. 맞추는 것은 서버가 하고, 부모 없는 줄은 `check-references.sql` 로 찾는다(backend `docs/database.md` 3장).

## 읽는 법

| 표시 | 뜻 |
| --- | --- |
| 실선(`--`) | `design-constraints.sql` 에 **참조로 적힌** 관계(제약은 없다) |
| 점선(`..`) | 참조로 적지 않고 **같은 값(번호 · ID)으로만 이어진** 논리 관계. 서버 코드가 지킨다 |
| `PK` · `FK` | 기본 키 · 다른 표를 가리키는 칸(참조. 제약은 없다). 점선 관계의 칸에는 `FK` 를 적지 않았다 |
| 칸 | 키와 업무에서 중요한 칸만 적었다. 전체 칸은 `schema.sql` 에 있다 |

모든 표에 공통으로 있는 다섯 칸은 그림에서 뺐다: `REG_ID`(등록자) · `REG_DT`(등록일) · `UPD_ID`(수정자) · `UPD_DT`(수정일) · `DEL_YN`(삭제 여부. 지우기는 대부분 줄을 지우지 않고 `Y` 로 바꾼다).

알아 둘 것 세 가지:

1. `schema.sql` 만 돌리면 CHECK · 기본값이 없다. `design-constraints.sql` 을 이어서 돌려야 걸린다.
2. 유니크(UK) 제약 · 유니크 인덱스는 0개다(2026-12-17 결정). 그림의 "하나만" 관계 가운데 기본 키로 보장되지 않는 것은 서버가 지킨다. 자세한 것은 [schema-review.md](schema-review.md) 3장.
3. 사람(`USR_ID` 등)은 사내 표 `USERS` 의 녹스아이디 값이고, 우리 표의 참조에는 없다.

## 1. 공통 · 계정

권한 두 가지(관리자 · 면접위원)와, 누구에게 주었는지를 담는다. 사람 · 부서 정보는 저장하지 않고 사내 표에서 읽는다.

```mermaid
erDiagram
    ITV_PERM_MST ||--o{ ITV_PERM_ASGN : "권한을 준 기록"
    USERS ||..o{ ITV_PERM_ASGN : "개인에게 줄 때(외래 키 없음)"
    DEPARTMENT ||..o{ ITV_PERM_ASGN : "부서에 줄 때(외래 키 없음)"

    ITV_PERM_MST {
        string PERM_CD PK "권한 코드(ADMIN, INTERVIEWER)"
        string PERM_NM "권한 이름"
        string USE_YN "사용 여부"
        number SORT_SEQ "보이는 순서"
    }
    ITV_PERM_ASGN {
        string PERM_ASGN_ID PK "권한 연결 ID(PMA...)"
        string PERM_CD FK "준 권한"
        string USR_ID "받은 사람(녹스아이디). 부서와 둘 중 하나만"
        string DEPT_CD "받은 부서 코드"
        string GRANT_SRC "받은 곳(MANUAL, NEW_GRAD_SCHEDULE, EXPERIENCED_SCHEDULE)"
        timestamp STRT_DT "시작 일시"
        timestamp END_DT "종료 일시(없으면 기한 없음)"
    }
    USERS {
        string KNOX_ID "사내 표. schema.sql 밖. 읽기만 한다"
    }
    DEPARTMENT {
        string DEPT_CODE "사내 표. schema.sql 밖. 읽기만 한다"
    }
```

- `USERS` · `DEPARTMENT` 는 사내에 이미 있는 표라 `schema.sql` 에 없다(backend `docs/inhouse-hr-tables.md`). 그림에는 가리키는 칸만 적었다.
- ID 를 만드는 시퀀스는 네 개다: `ITV_CMN_SEQ`(공통) · `ITV_NEW_SEQ`(신입) · `ITV_EXP_SEQ`(경력) · `ITV_QST_SEQ`(질문). ID 는 `머리글자 3 + 날짜 8 + 번호 8` 꼴의 글자다(예 `PMA2026120500000001`).

### 생성 요청 (2026-12-29)

```mermaid
erDiagram
    ITV_NEW_RECRT_MST ||..o{ ITV_GEN_REQ : "신입 요청의 채용 시즌"
    ITV_GEN_REQ {
        string GEN_REQ_ID PK "생성 요청 ID(GRQ...)"
        string RECRT_ID FK "채용 시즌 ID(신입만)"
        string APLCNT_NO "지원자 번호"
        string TRACK "구분(NEW_GRAD, EXPERIENCED)"
        string REQ_TYPE "요청 구분(APPLICANT, REPORT, KIND, SET, SELECTED)"
        string INTV_TYPE_CD "면접 종류 코드"
        string TRGT_ID "대상 ID(만들 결과 줄)"
        number PRIO "우선순위(1 한 명, 2 여러 명 · 예약, 3 자동)"
        string REQ_CAUSE "요청 원인"
        string REQ_GRP_ID "요청 그룹 ID"
        timestamp STRT_DT "시작 일시"
        string REQ_STAT "요청 상태"
        number ATMPT_CNT "시도 횟수"
        timestamp LAST_ATMPT_DT "마지막 시도 일시"
        string FAIL_RSN "실패 사유"
        timestamp END_DT "종료 일시"
    }
```

- `ITV_GEN_REQ` 는 신입 · 경력이 같이 쓴다. `APLCNT_NO` 는 구분에 따라 신입 지원자 또는 경력 지원자를, `TRGT_ID` 는 요청 구분에 따라 사전 리포트 · 면접 종류별 리포트 · 질문 묶음 표의 줄을 가리킨다(참조 주석은 채용 시즌 하나뿐이다).
- 전체 ERD(`20-db-erd.html`)에서는 채용 시즌을 가리키는 선 때문에 신입 구역(옛 예약 표의 자리)에 그렸다.

## 2. 에이전트 · 질문 설정

"에이전트"는 구분(신입 · 경력) × 지원자 유형 × 면접 종류 하나다. 에이전트마다 질문 준비 · 꼬리 질문 추천 · 리포트 작성 설정이 한 줄씩 붙는다. 페르소나는 질문의 말투 묶음을 만들 때 쓴다.

```mermaid
erDiagram
    ITV_AGENT_MST ||--o| ITV_QST_GEN_SET : "질문 준비 설정(1:1)"
    ITV_AGENT_MST ||--o| ITV_FLW_SET : "꼬리 질문 추천 설정(1:1)"
    ITV_AGENT_MST ||--o| ITV_RPT_SET : "리포트 작성 설정(1:1)"
    ITV_QST_GEN_SET ||--o{ ITV_QST_TYPE : "질문 유형"
    ITV_RPT_SET ||--o{ ITV_RPT_ITM : "리포트 항목"

    ITV_AGENT_MST {
        string AGENT_ID PK "에이전트 ID(AGT...)"
        string TRACK "구분(NEW_GRAD, EXPERIENCED)"
        string APLCNT_TYPE "지원자 유형 코드"
        string INTV_TYPE_CD "면접 종류 코드"
        string INTV_TYPE_NM "면접 종류 이름"
        string USE_YN "사용 여부"
        string AI_USE_YN "면접 AI 사용 여부"
    }
    ITV_QST_GEN_SET {
        string AGENT_ID PK, FK "에이전트 ID"
        number MAX_QST_CNT "최대 질문 수(1~10)"
        number EXPT_FLW_CNT "예상 꼬리 질문 수(0~4)"
        string BAN_QST "공통 금지 질문"
    }
    ITV_QST_TYPE {
        string QST_TYPE_ID PK "질문 유형 ID(QTP...)"
        string AGENT_ID FK "어느 질문 준비 설정의 유형인가"
        string QST_TYPE_NM "질문 유형 이름"
        string USE_YN "사용 여부"
        number SORT_SEQ "보이는 순서"
        number PRIO_RANK "순위"
        string TRGT_TYPE "질문 대상(RULE, ALL)"
        clob GEN_CRIT "질문 생성 기준"
    }
    ITV_FLW_SET {
        string AGENT_ID PK, FK "에이전트 ID"
        number RCMD_CNT "추천 꼬리 질문 수(1~3)"
        clob GEN_GUIDE "꼬리 질문 생성 지침"
    }
    ITV_RPT_SET {
        string AGENT_ID PK, FK "에이전트 ID"
        string GOOD_INCL_YN "우수 포함"
        string WEAK_INCL_YN "미흡 포함"
        string UNKN_INCL_YN "미확인 포함"
        string QUOTE_INCL_YN "인용 포함"
        clob WRT_GUIDE "리포트 작성 지침"
    }
    ITV_RPT_ITM {
        string RPT_ITM_ID PK "리포트 항목 ID(RPI...)"
        string AGENT_ID FK "어느 리포트 작성 설정의 항목인가"
        string ITM_NM "항목 이름"
        number SORT_SEQ "보이는 순서"
    }
    ITV_PERSONA_MST {
        string PERSONA_ID PK "페르소나 ID(PSN...)"
        string PERSONA_NM "페르소나 이름"
        string USE_YN "사용 여부"
        string QST_LEN "질문 길이(SHORT, MEDIUM, LONG)"
        string INTV_STYLE "면접 스타일(AI 지시문)"
    }
    ITV_PROMPT_MST {
        string PROMPT_ID PK "프롬프트 ID(PMT...)"
        string TASK_ID "작업 ID"
        string APLCNT_TYPE "지원자 유형"
        string DTL_TYPE "상세 구분"
        string INTV_TYPE "면접 종류"
        clob SYSTEM_PROMPT "시스템 프롬프트"
        clob USR_PROMPT "사용자 프롬프트"
    }
```

- `ITV_QST_TYPE.AGENT_ID` 는 `ITV_AGENT_MST` 가 아니라 `ITV_QST_GEN_SET` 을, `ITV_RPT_ITM.AGENT_ID` 는 `ITV_RPT_SET` 을 가리킨다.
- `ITV_AGENT_MST` · `ITV_PERSONA_MST` · `ITV_QST_TYPE` 은 3 · 4장의 리포트 · 질문 표가 가리킨다(각 장의 그림에 다시 나온다).
- `ITV_RPT_SET` · `ITV_RPT_ITM` 은 지금 관리자 화면에서 저장 · 조회만 한다(표 설명 기준).
- `ITV_PROMPT_MST`(2026-12-23)는 다른 표를 가리키지 않는다. 에이전트 표의 면접 종류 칸은 `INTV_TYPE_CD`, 이 표는 `INTV_TYPE` 이다.

## 3. 신입

채용 시즌 아래에 지원자 · 면접 일정(조) · 리포트 · 질문이 모두 있다. 그림 둘로 나눴다.

### 3.1 채용 시즌 · 지원자 · 면접 일정

```mermaid
erDiagram
    ITV_NEW_RECRT_MST ||--o{ ITV_NEW_APLCNT_MST : "시즌의 지원자"
    ITV_NEW_RECRT_MST ||--o{ ITV_NEW_INTVR_GRP : "평가위원조"
    ITV_NEW_APLCNT_MST ||..o| ITV_NEW_APLCNT_INFO : "기본사항(지원자당 한 줄)"
    ITV_NEW_JD_MST |o..o{ ITV_NEW_APLCNT_MST : "지원부문 · 지원직군이 같은 JD"
    ITV_NEW_APLCNT_MST ||..o| ITV_NEW_APLCNT_ESSAY : "에세이(지원자당 한 줄)"
    ITV_NEW_APLCNT_MST ||..o{ ITV_NEW_APLCNT_EDU : "학력"
    ITV_NEW_APLCNT_MST ||..o{ ITV_NEW_APLCNT_CRS : "수강 과목"
    ITV_NEW_APLCNT_MST ||..o{ ITV_NEW_APLCNT_CERT : "어학 · 자격"
    ITV_NEW_APLCNT_MST ||..o{ ITV_NEW_APLCNT_AWD : "수상"
    ITV_NEW_APLCNT_MST ||..o{ ITV_NEW_APLCNT_ACT : "대내외활동"
    ITV_NEW_APLCNT_MST ||..o{ ITV_NEW_APLCNT_CARR : "경력(인턴 등)"
    ITV_NEW_APLCNT_MST ||..o{ ITV_NEW_APLCNT_SCHD : "면접 종류마다 일정"
    ITV_NEW_INTVR_GRP ||..o{ ITV_NEW_APLCNT_SCHD : "조에 배정된 지원자"
    ITV_NEW_INTVR_GRP ||..o{ ITV_NEW_INTVR_SCHD : "조의 면접위원"

    ITV_NEW_RECRT_MST {
        string RECRT_ID PK "채용 시즌 ID(NGR...)"
        string RECRT_NM "시즌 이름"
        string STAT "상태(READY, OPEN, CLOSED)"
        date INTV_STRT_DT "면접 시작일"
        date INTV_END_DT "면접 종료일"
    }
    ITV_NEW_JD_MST {
        string JD_ID PK "JD ID"
        string APLY_DIV "지원부문(사업부)"
        string JOB_CTGR "지원직군(직무)"
        string JOB_DSCR_TXT "직무 소개"
        clob RESP_TXT "담당업무"
        clob RCMD_CRS_TXT "추천 과목"
        clob NEED_CMPTNC_TXT "필요역량"
        clob PREF_CMPTNC_TXT "우대역량"
    }
    ITV_NEW_APLCNT_MST {
        string RECRT_ID PK, FK "채용 시즌 ID"
        string APLCNT_NO PK "지원자 번호(접수번호)"
        string APLCNT_TYPE "지원자 유형(채용차수로 정한다)"
        string NM "이름"
        string APLY_DIV "지원부문"
        string JOB_GRP "그룹직군"
    }
    ITV_NEW_APLCNT_INFO {
        string RECRT_ID PK, FK "채용 시즌 ID"
        string APLCNT_NO PK "지원자 번호"
        string PROG_STAGE "진행단계"
        string FINAL_EDU "최종학력"
    }
    ITV_NEW_APLCNT_ESSAY {
        string RECRT_ID PK, FK "채용 시즌 ID"
        string APLCNT_NO PK "지원자 번호"
        string ESSAY_TOPIC_1 "에세이 주제 1(4까지 있다)"
        clob ESSAY_1 "에세이 1(4까지 있다)"
    }
    ITV_NEW_APLCNT_EDU {
        string RECRT_ID PK, FK "채용 시즌 ID"
        string APLCNT_NO PK "지원자 번호"
        number SEQ PK "순번"
        string SCHL_NM "학교명"
        string MAJOR_NM "전공"
    }
    ITV_NEW_APLCNT_CRS {
        string RECRT_ID PK, FK "채용 시즌 ID"
        string APLCNT_NO PK "지원자 번호"
        number SEQ PK "순번"
        string CRS_NM "과목명"
        string GRD "성적"
    }
    ITV_NEW_APLCNT_CERT {
        string RECRT_ID PK, FK "채용 시즌 ID"
        string APLCNT_NO PK "지원자 번호"
        number SEQ PK "순번"
        string CERT_NM "자격명"
    }
    ITV_NEW_APLCNT_AWD {
        string RECRT_ID PK, FK "채용 시즌 ID"
        string APLCNT_NO PK "지원자 번호"
        number SEQ PK "순번"
        string AWD_NM "수상명"
    }
    ITV_NEW_APLCNT_ACT {
        string RECRT_ID PK, FK "채용 시즌 ID"
        string APLCNT_NO PK "지원자 번호"
        number SEQ PK "순번"
        string ACT_NM "활동명"
    }
    ITV_NEW_APLCNT_CARR {
        string RECRT_ID PK, FK "채용 시즌 ID"
        string APLCNT_NO PK "지원자 번호"
        number SEQ PK "순번"
        string CMPNY_NM "기업명"
        string INTERN_YN "인턴 여부"
    }
    ITV_NEW_INTVR_GRP {
        string RECRT_ID PK, FK "채용 시즌 ID"
        string INTV_TYPE_CD PK "면접 종류(PERSONALITY, JOB)"
        string GRP_CD PK "평가위원조 코드"
        timestamp INTV_DT "면접일"
    }
    ITV_NEW_APLCNT_SCHD {
        string RECRT_ID PK, FK "채용 시즌 ID"
        string INTV_TYPE_CD PK "면접 종류"
        string APLCNT_NO PK "지원자 번호"
        string GRP_CD "어느 조인가"
        number INTV_SEQ "조 안의 순번"
        string TIME_SLOT "오전 · 오후"
    }
    ITV_NEW_INTVR_SCHD {
        string RECRT_ID PK, FK "채용 시즌 ID"
        string INTV_TYPE_CD PK "면접 종류"
        string GRP_CD PK "평가위원조 코드"
        string USR_ID PK "면접위원(녹스아이디)"
        string ATND_YN "참석 여부"
    }
```

- 시즌 아래의 표는 모두 `RECRT_ID` 로만 참조한다(→ `ITV_NEW_RECRT_MST`). 지원자 표끼리, 일정 표와 조 · 지원자 사이는 번호로 잇는다(점선).
- 그림이 복잡해지지 않게, 지원자 하위 표 여덟과 일정 표 둘에서 시즌으로 가는 실선 10개는 그리지 않았다. 그 표의 `RECRT_ID` 칸에 `FK` 로 표시했다.
- 지원자 정보 파일을 다시 올리면 지원자 표의 줄을 실제로 지우고 새로 넣는다(backend `docs/erd.md`).
- `ITV_NEW_JD_MST`(신입 JD. 2026-12-23)는 키로 이어지지 않고 채용 시즌에도 매이지 않는다. 지원자의 지원부문(`APLY_DIV`) · 지원직군(`JOB_CTGR`)과 글자가 모두 같은 JD 를 찾아 쓴다(점선). 사업부 × 직무마다 최신 한 줄만 둔다. 데이터는 backend `db/newgrad-jd/` 의 INSERT 문으로 넣는다. 리포트 · 질문에 싣는 것은 아직 없다.

### 3.2 사전 리포트 · 면접 종류별 리포트 · 질문

```mermaid
erDiagram
    ITV_NEW_RECRT_MST ||--o{ ITV_NEW_PRE_RPT : "시즌의 사전 리포트"
    ITV_NEW_RECRT_MST ||--o{ ITV_NEW_TYPE_RPT : "시즌의 종류별 리포트"
    ITV_NEW_RECRT_MST ||--o{ ITV_NEW_QST_MST : "시즌의 질문 묶음"
    ITV_NEW_APLCNT_MST ||..o{ ITV_NEW_PRE_RPT : "지원자의 사전 리포트(만든 횟수만큼)"
    ITV_NEW_APLCNT_MST ||..o{ ITV_NEW_TYPE_RPT : "지원자 × 면접 종류"
    ITV_NEW_APLCNT_MST ||..o{ ITV_NEW_QST_MST : "지원자 × 면접 종류"
    ITV_NEW_PRE_RPT ||--o{ ITV_NEW_TYPE_RPT : "바탕이 된 사전 리포트"
    ITV_NEW_PRE_RPT ||--o{ ITV_NEW_QST_MST : "바탕이 된 사전 리포트"
    ITV_NEW_TYPE_RPT ||--o{ ITV_NEW_QST_MST : "바탕이 된 종류별 리포트"
    ITV_AGENT_MST ||--o{ ITV_NEW_TYPE_RPT : "면접 종류(에이전트)"
    ITV_AGENT_MST ||--o{ ITV_NEW_QST_MST : "면접 종류(에이전트)"
    ITV_PERSONA_MST ||--o{ ITV_NEW_QST_MST : "페르소나 묶음일 때"
    ITV_NEW_QST_MST ||--o{ ITV_NEW_QST_MST : "기준 묶음 · 기본 묶음"
    ITV_NEW_QST_MST ||--o{ ITV_NEW_QST_DTL : "묶음의 질문"
    ITV_NEW_QST_DTL ||--o{ ITV_NEW_QST_DTL : "위 질문 · 복사 출처 · 기본 질문"
    ITV_QST_TYPE ||--o{ ITV_NEW_QST_DTL : "질문 유형"
    ITV_NEW_QST_DTL ||--o{ ITV_NEW_QST_ASK : "물었음 표시"

    ITV_NEW_RECRT_MST {
        string RECRT_ID PK "채용 시즌 ID"
    }
    ITV_NEW_APLCNT_MST {
        string RECRT_ID PK, FK "채용 시즌 ID"
        string APLCNT_NO PK "지원자 번호"
    }
    ITV_AGENT_MST {
        string AGENT_ID PK "에이전트 ID"
    }
    ITV_PERSONA_MST {
        string PERSONA_ID PK "페르소나 ID"
    }
    ITV_QST_TYPE {
        string QST_TYPE_ID PK "질문 유형 ID"
    }
    ITV_NEW_PRE_RPT {
        string PRE_RPT_ID PK "사전 리포트 ID(NGP...)"
        string RECRT_ID FK "채용 시즌 ID"
        string APLCNT_NO "지원자 번호"
        string CUR_YN "지금 쓰는 줄인가"
        string GEN_STAT "생성 상태(RUNNING, RETRY, SUCCEEDED, FAILED)"
        string REGEN_NEED_YN "다시 만들기 필요"
        clob CONT "리포트 내용"
    }
    ITV_NEW_TYPE_RPT {
        string TYPE_RPT_ID PK "종류별 리포트 ID(NGK...)"
        string RECRT_ID FK "채용 시즌 ID"
        string APLCNT_NO "지원자 번호"
        string AGENT_ID FK "에이전트 ID"
        string PRE_RPT_ID FK "사전 리포트 ID"
        string CUR_YN "지금 쓰는 줄인가"
        string GEN_STAT "생성 상태"
        clob CHK_PNT "확인할 점(새 Agent: 검증해야 할 내용)"
    }
    ITV_NEW_QST_MST {
        string QST_SET_ID PK "질문 묶음 ID(NGQ...)"
        string RECRT_ID FK "채용 시즌 ID"
        string APLCNT_NO "지원자 번호"
        string AGENT_ID FK "에이전트 ID"
        string PERSONA_ID FK "페르소나 ID(기본 묶음이면 비어 있다)"
        string DFLT_QST_SET_ID FK "기본 묶음 ID"
        string BASE_QST_SET_ID FK "기준 묶음 ID(일부만 다시 만들 때)"
        string PRE_RPT_ID FK "사전 리포트 ID"
        string TYPE_RPT_ID FK "종류별 리포트 ID"
        string CUR_YN "지금 쓰는 줄인가"
        string GEN_RSLT "생성 결과(RUNNING, RETRY, OK, SHORT, FALLBACK, FAILED)"
    }
    ITV_NEW_QST_DTL {
        string QST_ID PK "질문 ID(NGI...)"
        string QST_SET_ID FK "질문 묶음 ID"
        string PRNT_QST_ID FK "위 질문 ID(예상 꼬리 질문일 때)"
        string QST_TYPE_ID FK "질문 유형 ID"
        string DFLT_QST_ID FK "기본 질문 ID"
        string COPY_FROM_QST_ID FK "복사 출처 질문 ID"
        number SEQ "순번"
        string QST_TXT "질문 내용"
    }
    ITV_NEW_QST_ASK {
        string QST_ID PK, FK "질문 ID"
        string USR_ID PK "면접위원(녹스아이디)"
    }
```

- 리포트와 질문은 다시 만들 때마다 줄이 늘고, 지금 쓰는 줄만 `CUR_YN = 'Y'` 다. "지금 쓰는 줄은 하나"는 DB 가 아니라 서버가 지킨다([schema-review.md](schema-review.md) 3장).
- 만드는 차례: 사전 리포트 → 면접 종류별 리포트(요약 · 확인할 점) → 질문 묶음.

## 4. 경력

채용 시스템에서 지원자 · 면접 일정을 불러오고, 면접 전에 리포트와 질문을 만들고, 면접 방에서 받아 적기 · 꼬리 질문 추천을 하고, 면접 뒤 AI 리포트와 메일을 만든다. 그림 셋으로 나눴다.

### 4.1 지원자 · 불러오기 · 첨부파일 · JD

```mermaid
erDiagram
    ITV_EXP_APLCNT_IMP ||--o{ ITV_EXP_APLCNT_IMP_RSLT : "불러오기 한 번의 지원자별 결과"
    ITV_EXP_APLCNT_MST ||..o{ ITV_EXP_APLCNT_IMP_RSLT : "지원자(외래 키 없음)"
    ITV_EXP_APLCNT_MST ||..o{ ITV_EXP_APLCNT_EDU : "학력"
    ITV_EXP_APLCNT_MST ||..o{ ITV_EXP_APLCNT_WORK_CARR : "근무경력"
    ITV_EXP_APLCNT_MST ||..o{ ITV_EXP_APLCNT_RSCH_CARR : "연구경력"
    ITV_EXP_APLCNT_MST ||..o{ ITV_EXP_APLCNT_LANG_CERT : "어학 · 자격"
    ITV_EXP_APLCNT_MST ||..o{ ITV_EXP_APLCNT_ACT : "면담 · 지원 활동"
    ITV_EXP_APLCNT_MST ||..o{ ITV_EXP_APLCNT_MOTV : "지원동기"
    ITV_EXP_APLCNT_MST ||..o{ ITV_EXP_APLCNT_ATCH : "첨부파일"

    ITV_EXP_APLCNT_IMP {
        string IMP_ID PK "불러오기 ID(EXI...)"
        string IMP_TYPE "종류(APPLICANT, SCHEDULE)"
        string IMP_STAT "상태(RUNNING, SUCCEEDED, FAILED)"
        number RCV_APLCNT_CNT "받은 지원자 수"
        timestamp FIN_DT "끝난 일시"
    }
    ITV_EXP_APLCNT_IMP_RSLT {
        string IMP_ID PK, FK "불러오기 ID"
        string APLCNT_NO PK "지원자 번호"
        string RSLT_CD "결과(NEW, UPDATED, EXISTS)"
    }
    ITV_EXP_APLCNT_MST {
        string APLCNT_NO PK "지원자 번호"
        string APLCNT_TYPE "지원자 유형"
        string NM "이름"
        string DEPT_CD "사업부 코드"
        string LRG_JOB_CD "대직무 코드"
        string MID_JOB_CD "중직무 코드"
        string SML_JOB_CD "소직무 코드"
        timestamp SRC_UPD_DT "원본 기준일"
    }
    ITV_EXP_APLCNT_EDU {
        string APLCNT_NO PK "지원자 번호"
        number SEQ PK "순번"
        string SCHL_NM "학교명"
        string EDU_LVL "학력 구분"
    }
    ITV_EXP_APLCNT_WORK_CARR {
        string APLCNT_NO PK "지원자 번호"
        number SEQ PK "순번"
        string CMPNY_NM "기업명"
        clob RESP "담당업무"
    }
    ITV_EXP_APLCNT_RSCH_CARR {
        string APLCNT_NO PK "지원자 번호"
        number SEQ PK "순번"
        string RSCH_TITLE "연구제목"
    }
    ITV_EXP_APLCNT_LANG_CERT {
        string APLCNT_NO PK "지원자 번호"
        number SEQ PK "순번"
        string CERT_NM "자격명"
    }
    ITV_EXP_APLCNT_ACT {
        string APLCNT_NO PK "지원자 번호"
        number SEQ PK "순번"
        string ACT_NM "활동명"
    }
    ITV_EXP_APLCNT_MOTV {
        string APLCNT_NO PK "지원자 번호"
        number SEQ PK "순번"
        string ITM_NM "문항 이름"
        clob CONT "내용"
    }
    ITV_EXP_APLCNT_ATCH {
        string ATCH_ID PK "첨부파일 ID(EXA...)"
        string APLCNT_NO "지원자 번호"
        number SEQ "첨부 순번"
        string FILE_NM "파일명"
        string EXTR_STAT "글 추출 상태(WAITING, RUNNING, OK, LOW, FAILED 등)"
        clob EXTR_TXT "추출한 글"
    }
    ITV_EXP_JD_MST {
        string JD_ID PK "JD ID"
        string JOB_NO "JD 고유코드"
        string DEPT_CD "사업부 코드"
        string LRG_JOB_CD "대직무 코드"
        string MID_JOB_CD "중직무 코드"
        string SML_JOB_CD "소직무 코드"
        string RESP_TXT "담당업무"
    }
```

- 경력 지원자의 하위 표는 `ITV_EXP_APLCNT_MST` 와 외래 키 없이 지원자 번호로 잇는다(backend `docs/database.md`).
- `ITV_EXP_JD_MST`(직무기술서)는 키로 이어지지 않는다. 지원자의 코드 넷(`DEPT_CD` · `LRG_JOB_CD` · `MID_JOB_CD` · `SML_JOB_CD`)이 모두 같은 JD 를 찾아 쓴다. 그래서 그림에 선이 없다.

### 4.2 면접 일정 · 사전 리포트 · 질문 (면접 전)

```mermaid
erDiagram
    ITV_EXP_APLCNT_MST ||..o{ ITV_EXP_INTV_SCHD : "지원자의 면접(외래 키 없음)"
    ITV_AGENT_MST ||--o{ ITV_EXP_INTV_SCHD : "짝이 맞은 에이전트"
    ITV_EXP_INTV_SCHD ||--o{ ITV_EXP_INTV_SCHD_INTVR : "면접위원"
    ITV_EXP_APLCNT_MST ||..o{ ITV_EXP_PRE_RPT : "지원자의 사전 리포트(만든 횟수만큼)"
    ITV_EXP_PRE_RPT ||--o{ ITV_EXP_PRE_RPT_ATCH : "그때 쓴 첨부파일"
    ITV_EXP_APLCNT_ATCH ||--o{ ITV_EXP_PRE_RPT_ATCH : "쓰인 첨부파일"
    ITV_EXP_APLCNT_MST ||..o{ ITV_EXP_TYPE_RPT : "지원자 × 면접 종류"
    ITV_AGENT_MST ||--o{ ITV_EXP_TYPE_RPT : "면접 종류(에이전트)"
    ITV_EXP_PRE_RPT ||--o{ ITV_EXP_TYPE_RPT : "바탕이 된 사전 리포트"
    ITV_EXP_APLCNT_MST ||..o{ ITV_EXP_QST_MST : "지원자 × 면접 종류"
    ITV_AGENT_MST ||--o{ ITV_EXP_QST_MST : "면접 종류(에이전트)"
    ITV_PERSONA_MST ||--o{ ITV_EXP_QST_MST : "페르소나 묶음일 때"
    ITV_EXP_PRE_RPT ||--o{ ITV_EXP_QST_MST : "바탕이 된 사전 리포트"
    ITV_EXP_TYPE_RPT ||--o{ ITV_EXP_QST_MST : "바탕이 된 종류별 리포트"
    ITV_EXP_QST_MST ||--o{ ITV_EXP_QST_MST : "기준 묶음 · 기본 묶음"
    ITV_EXP_QST_MST ||--o{ ITV_EXP_QST_DTL : "묶음의 질문"
    ITV_EXP_QST_DTL ||--o{ ITV_EXP_QST_DTL : "위 질문 · 복사 출처 · 기본 질문"
    ITV_QST_TYPE ||--o{ ITV_EXP_QST_DTL : "질문 유형"

    ITV_EXP_APLCNT_MST {
        string APLCNT_NO PK "지원자 번호"
    }
    ITV_EXP_APLCNT_ATCH {
        string ATCH_ID PK "첨부파일 ID"
    }
    ITV_AGENT_MST {
        string AGENT_ID PK "에이전트 ID"
    }
    ITV_PERSONA_MST {
        string PERSONA_ID PK "페르소나 ID"
    }
    ITV_QST_TYPE {
        string QST_TYPE_ID PK "질문 유형 ID"
    }
    ITV_EXP_INTV_SCHD {
        string INTV_ID PK "면접 ID(EIV...)"
        string AGENT_ID FK "에이전트 ID(짝이 맞았을 때만)"
        string APLCNT_NO "지원자 번호"
        string INTV_TYPE_CD "면접 종류 코드"
        string MATCH_STAT "매칭 상태(MATCHED, DUPLICATE, NO_APPLICANT 등)"
        string SCHD_NO "채용 시스템의 일정 번호"
        timestamp STRT_DT "시작 일시"
    }
    ITV_EXP_INTV_SCHD_INTVR {
        string INTV_ID PK, FK "면접 ID"
        string USR_ID PK "면접위원(녹스아이디)"
        string ATND_YN "참석 여부"
    }
    ITV_EXP_PRE_RPT {
        string PRE_RPT_ID PK "사전 리포트 ID(EPR...)"
        string APLCNT_NO "지원자 번호"
        string CUR_YN "지금 쓰는 줄인가"
        string GEN_STAT "생성 상태(RUNNING, RETRY, SUCCEEDED, FAILED)"
        clob CONT "리포트 내용"
    }
    ITV_EXP_PRE_RPT_ATCH {
        string PRE_RPT_ID PK, FK "사전 리포트 ID"
        string ATCH_ID PK, FK "첨부파일 ID"
        string USE_STAT "사용 상태(USED, FAILED, LOW, DOWNLOAD_FAILED)"
    }
    ITV_EXP_TYPE_RPT {
        string TYPE_RPT_ID PK "종류별 리포트 ID(EKR...)"
        string APLCNT_NO "지원자 번호"
        string AGENT_ID FK "에이전트 ID"
        string PRE_RPT_ID FK "사전 리포트 ID"
        string CUR_YN "지금 쓰는 줄인가"
        string GEN_STAT "생성 상태"
        clob CHK_PNT "확인할 점(새 Agent: 검증해야 할 내용)"
    }
    ITV_EXP_QST_MST {
        string QST_SET_ID PK "질문 묶음 ID(EQS...)"
        string APLCNT_NO "지원자 번호"
        string AGENT_ID FK "에이전트 ID"
        string PERSONA_ID FK "페르소나 ID(기본 묶음이면 비어 있다)"
        string DFLT_QST_SET_ID FK "기본 묶음 ID"
        string BASE_QST_SET_ID FK "기준 묶음 ID"
        string PRE_RPT_ID FK "사전 리포트 ID"
        string TYPE_RPT_ID FK "종류별 리포트 ID"
        string CUR_YN "지금 쓰는 줄인가"
        string GEN_RSLT "생성 결과(RUNNING, RETRY, OK, SHORT, FALLBACK, FAILED)"
    }
    ITV_EXP_QST_DTL {
        string QST_ID PK "질문 ID(EQI...)"
        string QST_SET_ID FK "질문 묶음 ID"
        string PRNT_QST_ID FK "위 질문 ID(예상 꼬리 질문일 때)"
        string QST_TYPE_ID FK "질문 유형 ID"
        string DFLT_QST_ID FK "기본 질문 ID"
        string COPY_FROM_QST_ID FK "복사 출처 질문 ID"
        number SEQ "순번"
        string QST_TXT "질문 내용"
    }
```

- 면접 일정은 불러올 때 "지원자 유형 + 면접 종류 코드"로 에이전트를 맞춘다. 맞았을 때만(`MATCH_STAT = 'MATCHED'`) `AGENT_ID` 가 들어간다(CHECK 로 건다).

### 4.3 면접 방 · 받아 적기 · 꼬리 질문 · AI 리포트 · 메일 (면접 중 · 뒤)

```mermaid
erDiagram
    ITV_EXP_INTV_SCHD ||--o| ITV_EXP_INTV_SESS : "면접 방(면접 하나에 방 하나)"
    ITV_EXP_INTV_SCHD ||--o| ITV_EXP_INTV_RPT : "면접 뒤 AI 리포트(1:1)"
    ITV_EXP_INTV_RPT ||--o{ ITV_EXP_MAIL_SEND : "리포트 메일(받는 사람마다)"
    ITV_EXP_INTV_SESS ||--o{ ITV_EXP_INTV_UTTR : "받아 적은 말"
    ITV_EXP_INTV_SESS ||--o{ ITV_EXP_FLW_RCMD : "꼬리 질문 추천"
    ITV_EXP_INTV_UTTR ||--o{ ITV_EXP_FLW_RCMD : "추천의 바탕이 된 말"
    ITV_EXP_QST_DTL ||--o{ ITV_EXP_INTV_UTTR : "말과 맞은 준비 질문"
    ITV_EXP_QST_DTL ||--o{ ITV_EXP_FLW_RCMD : "관련 질문 · 준비한 꼬리 질문"
    ITV_EXP_FLW_RCMD ||--o{ ITV_EXP_FLW_ADPT : "면접위원의 채택"
    ITV_EXP_QST_DTL ||--o{ ITV_EXP_QST_ASK : "준비 질문에 물었음 표시"
    ITV_EXP_FLW_RCMD ||--o{ ITV_EXP_QST_ASK : "추천에 물었음 표시"

    ITV_EXP_INTV_SCHD {
        string INTV_ID PK "면접 ID"
    }
    ITV_EXP_QST_DTL {
        string QST_ID PK "질문 ID"
    }
    ITV_EXP_INTV_SESS {
        string INTV_SESS_ID PK "면접 방 ID(ERM...)"
        string INTV_ID FK "면접 ID"
        string SESS_STAT "방 상태(CREATED, LIVE, ENDED)"
        string MAIN_INTVR_ID "메인 면접위원 ID"
        timestamp STRT_DT "시작 일시"
        timestamp END_DT "종료 일시"
    }
    ITV_EXP_INTV_UTTR {
        string UTTR_ID PK "발화 ID(EUT...)"
        string INTV_SESS_ID FK "면접 방 ID"
        string QST_ID FK "질문 ID"
        string TRNSCR_SRC "출처(LIVE 실시간, POST 면접 뒤)"
        number SEQ "발화 번호"
        string SPKR "화자(INTERVIEWER, CANDIDATE, UNKNOWN)"
        string RAW_TXT "받아 적은 글"
    }
    ITV_EXP_FLW_RCMD {
        string RCMD_ID PK "추천 ID(EFR...)"
        string INTV_SESS_ID FK "면접 방 ID"
        string UTTR_ID FK "발화 ID"
        string QST_ID FK "질문 ID"
        string PREP_QST_ID FK "준비한 꼬리 질문 ID"
        string ORGN_TYPE "출처(PREPARED, ANSWER)"
        string AGENT_RCMD_KEY "Agent 의 추천 키"
        string RCMD_TXT "추천 질문 내용"
    }
    ITV_EXP_FLW_ADPT {
        string RCMD_ID PK, FK "추천 ID"
        string USR_ID PK "면접위원(녹스아이디)"
        string ADPT_MTHD "채택 방식(CLICK, SPOKEN)"
    }
    ITV_EXP_QST_ASK {
        string ASK_MARK_ID PK "물었음 표시 ID(EAM...)"
        string USR_ID "면접위원(녹스아이디)"
        string QST_ID FK "질문 ID(추천과 둘 중 하나만)"
        string RCMD_ID FK "추천 ID"
        number ASK_SEQ "물은 때의 발화 순번"
    }
    ITV_EXP_INTV_RPT {
        string INTV_ID PK, FK "면접 ID"
        string RPT_STAT "리포트 상태(PENDING, RUNNING, RETRY, SUCCEEDED, FAILED, SKIPPED)"
        clob CONT "리포트 내용"
        number ATMPT_CNT "시도 횟수"
    }
    ITV_EXP_MAIL_SEND {
        string INTV_ID PK, FK "면접 ID"
        string USR_ID PK "받는 면접위원(녹스아이디)"
        string SEND_STAT "발송 상태"
        timestamp SEND_DT "발송 일시"
    }
```

- `ITV_EXP_MAIL_SEND.INTV_ID` 는 면접 일정이 아니라 `ITV_EXP_INTV_RPT`(AI 리포트)를 가리킨다.
- "면접 하나에 방 하나"는 DB 제약이 아니라 서버가 면접 일정 줄을 잠가 지킨다(docs `21-unique-duplicate-review-2026-12-18.md` 4장).
- 신입에는 면접 방이 없다. 신입의 면접 중 기록은 물었음 표시(`ITV_NEW_QST_ASK`)뿐이다.

## 5. 표 목록 (55개)

### 공통 · 계정 (3)

| 표 | 무엇을 담는가 |
| --- | --- |
| `ITV_PERM_MST` | 권한. 관리자 · 면접위원 두 줄 |
| `ITV_PERM_ASGN` | 사람 또는 부서에 권한을 준 기록. 거두거나 만료되면 줄을 지운다 |
| `ITV_GEN_REQ` | 생성 요청(2026-12-29). 사전 리포트 · 질문 만들기의 요청 하나가 한 줄. 신입 · 경력이 같이 쓴다. 우선순위 · 시작 일시 · 상태 · 실패 사유를 담고, 서버가 차례대로 꺼내 Agent 를 부른다. 신입의 예약한 다시 만들기도 이 표의 기다리는 줄이다 |

### 에이전트 · 질문 설정 (8)

| 표 | 무엇을 담는가 |
| --- | --- |
| `ITV_AGENT_MST` | 에이전트. 구분(신입 · 경력) × 지원자 유형 × 면접 종류 하나 |
| `ITV_QST_GEN_SET` | 질문 준비 설정. 에이전트마다 한 줄(최대 질문 수 · 예상 꼬리 질문 수 · 금지 질문) |
| `ITV_QST_TYPE` | 질문 유형. 대상 조건 · 생성 기준 · 우선순위 |
| `ITV_FLW_SET` | 꼬리 질문 추천 설정. 면접 중 실시간 추천의 개수 · 지침 |
| `ITV_RPT_SET` | 리포트 작성 설정. 지금은 저장 · 조회만 한다 |
| `ITV_RPT_ITM` | 리포트 항목. 지금은 저장 · 조회만 한다 |
| `ITV_PERSONA_MST` | 면접 페르소나(말투 · 질문 길이 · 지침) |
| `ITV_PROMPT_MST` | 프롬프트. AI 작업에 보내는 시스템 · 사용자 프롬프트 한 벌. Agent 가 작업 이름으로 읽어 간다(없으면 Agent 의 파일 프롬프트). 쓰는 화면은 없다 |

### 신입 (19)

| 표 | 무엇을 담는가 |
| --- | --- |
| `ITV_NEW_RECRT_MST` | 채용 시즌. 신입 채용 한 번 |
| `ITV_NEW_JD_MST` | 신입 JD. 사업부 × 직무마다 최신 한 줄(직무 소개 · 담당업무 · 추천 과목 · 필요역량 · 우대역량). 시즌에 매이지 않는다 |
| `ITV_NEW_APLCNT_MST` | 신입 지원자. 시즌마다 지원자 한 명 |
| `ITV_NEW_APLCNT_INFO` | 기본사항(지원자당 한 줄) |
| `ITV_NEW_APLCNT_EDU` | 학력사항 |
| `ITV_NEW_APLCNT_CRS` | 수강 과목과 학점 · 성적 |
| `ITV_NEW_APLCNT_CERT` | 어학 및 자격 |
| `ITV_NEW_APLCNT_AWD` | 수상경력 |
| `ITV_NEW_APLCNT_ACT` | 대내외활동 |
| `ITV_NEW_APLCNT_CARR` | 경력사항(인턴 · 재직) |
| `ITV_NEW_APLCNT_ESSAY` | 에세이(주제 넷과 글 넷. 지원자당 한 줄) |
| `ITV_NEW_INTVR_GRP` | 평가위원조. 시즌 · 면접 종류마다 조 하나와 면접일 |
| `ITV_NEW_APLCNT_SCHD` | 지원자 일정. 어느 조의 몇 번째인가 |
| `ITV_NEW_INTVR_SCHD` | 면접위원 일정. 조마다 면접위원 한 명. 면접위원 권한의 근거 |
| `ITV_NEW_PRE_RPT` | 사전 리포트. 한 번 만든 것이 한 줄 |
| `ITV_NEW_TYPE_RPT` | 면접 종류별 리포트(요약 · 확인할 점) |
| `ITV_NEW_QST_MST` | 질문 묶음(기본 묶음 또는 페르소나 묶음) |
| `ITV_NEW_QST_DTL` | 면접 질문과 예상 꼬리 질문 |
| `ITV_NEW_QST_ASK` | 면접위원의 "물었음" 표시 |

### 경력 (25)

| 표 | 무엇을 담는가 |
| --- | --- |
| `ITV_EXP_APLCNT_IMP` | 불러오기 기록. 채용 시스템에서 한 번 받은 것(받은 수 · 성공 · 실패) |
| `ITV_EXP_APLCNT_IMP_RSLT` | 불러오기 결과. 불러오기 한 번 × 지원자 한 명 |
| `ITV_EXP_APLCNT_MST` | 경력 지원자. 지원 한 건 |
| `ITV_EXP_APLCNT_EDU` | 학력 |
| `ITV_EXP_APLCNT_WORK_CARR` | 근무경력 |
| `ITV_EXP_APLCNT_RSCH_CARR` | 연구경력 |
| `ITV_EXP_APLCNT_LANG_CERT` | 어학 · 자격 |
| `ITV_EXP_APLCNT_ACT` | 면담 · 지원 활동 기록 |
| `ITV_EXP_APLCNT_MOTV` | 지원동기(문항마다 한 줄). 지금은 저장하고 건수만 센다 |
| `ITV_EXP_APLCNT_ATCH` | 첨부파일 정보와 글 추출 결과 |
| `ITV_EXP_JD_MST` | 직무기술서(JD). 넣는 길은 아직 정하지 않았다 |
| `ITV_EXP_INTV_SCHD` | 면접 일정. 면접 한 번. 방 · 리포트 · 메일이 이 표의 면접 ID 로 이어진다 |
| `ITV_EXP_INTV_SCHD_INTVR` | 면접 한 번 × 면접위원 한 명. 면접위원 권한의 근거 |
| `ITV_EXP_PRE_RPT` | 사전 리포트. 한 번 만든 것이 한 줄 |
| `ITV_EXP_PRE_RPT_ATCH` | 사전 리포트를 만들 때 쓴 첨부파일 |
| `ITV_EXP_TYPE_RPT` | 면접 종류별 리포트(요약 · 확인할 점). 면접 전에 만든다 |
| `ITV_EXP_QST_MST` | 질문 묶음(기본 묶음 또는 페르소나 묶음) |
| `ITV_EXP_QST_DTL` | 면접 질문과 예상 꼬리 질문(면접 전에 만든 것) |
| `ITV_EXP_INTV_SESS` | 면접 방. 면접위원이 방을 열 때 생긴다 |
| `ITV_EXP_INTV_UTTR` | 받아 적은 말. 실시간(LIVE)과 면접 뒤(POST) |
| `ITV_EXP_FLW_RCMD` | 면접 중 AI 가 추천한 꼬리 질문 |
| `ITV_EXP_FLW_ADPT` | 면접위원이 추천을 채택한 기록 |
| `ITV_EXP_QST_ASK` | 준비 질문 또는 추천에 "물었음"을 표시한 기록 |
| `ITV_EXP_INTV_RPT` | 면접 뒤 AI 리포트. 면접 하나에 하나 |
| `ITV_EXP_MAIL_SEND` | AI 리포트 메일 발송 기록. 면접 × 받는 면접위원 |

## 6. 확인 필요

- 참조는 `design-constraints.sql` 의 주석 66줄을 따랐다. backend `docs/erd.md` 머리말의 "65개"는 2026-12-22 에 고쳤다.
- 점선 관계 가운데 `ITV_NEW_INTVR_GRP` ↔ `ITV_NEW_APLCNT_SCHD` · `ITV_NEW_INTVR_SCHD` 는 칸 이름(`RECRT_ID` · `INTV_TYPE_CD` · `GRP_CD`)과 표 설명으로 읽은 것이다. 조 줄이 없는 일정 줄이 생길 수 있는지는 코드로 확인하지 않았다.
- 실제 Oracle 에 만들어진 스키마와는 대조하지 않았다(파일만 읽었다).
