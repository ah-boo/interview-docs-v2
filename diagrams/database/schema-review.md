# 스키마 검토 — 관계 · 정규화 · 제약 · 이름 규칙

> 만든 날: 2026-12-21. **지금 있는 스키마를 읽고 적은 검토 문서다. 다시 설계하자는 제안이 아니고, 마이그레이션 파일도 만들지 않았다.**
> 대상: backend `db/oracle/schema.sql` + `db/oracle/design-constraints.sql`. 배경: `docs/erd.md`, `docs/database.md`, `docs/db-naming-rule.md`, docs `21-unique-duplicate-review-2026-12-18.md`.
> 그림은 [erd.md](erd.md), 인덱스는 [index-review.md](index-review.md).

> **2026-12-23 뒤로 달라진 것:** 신입 JD 표 `ITV_NEW_JD_MST` 와 프롬프트 표 `ITV_PROMPT_MST` 를 더했다. 지금은 표 55개(공통 10 · 신입 20 · 경력 25) · 칸 880개(이름 332가지. 2026-12-24: 질문 표 둘에 선정 근거 `RATNL`) · 기본 키 55개 · CHECK 212개 · 기본값 82개 · 인덱스 84개이고, 참조 66개는 그대로다. 외래 키(참조)가 하나도 없는 표는 이 두 표가 더해져 17개다. 지원자 유형 `APLCNT_TYPE` 은 시즌 표(`ITV_NEW_RECRT_MST`)에서 지원자 표(`ITV_NEW_APLCNT_MST`)로 옮겨 갔다(12/21 결정). 아래 본문의 수는 검토한 때(12/21)의 것이다.

> **2026-12-22 뒤로 달라진 것:** 외래 키 66개를 걸지 않기로 했다. 아래의 "외래 키"는 이 검토를 한 때(12/21)의 모습이고, 지금은 같은 관계가 제약 없는 "참조" 주석으로만 남아 있다. 칸과 인덱스는 그대로다(backend `docs/database.md` 3장 "참조 점검").

## 0. 어떻게 검토했나

- skill `database-designer` 의 순서대로 `schema_analyzer.py` 를 돌렸다.
- **도구의 한계:** 이 분석기는 Oracle DDL(`varchar2(20 char)`, 이름 붙은 기본 키, `ALTER TABLE … ADD CONSTRAINT` 외래 키)을 읽지 못했다. SQL 을 그대로 넣으면 "칸 53개 · 기본 키 0개 · 외래 키 0개"로 잘못 읽는다. 그래서 두 SQL 파일을 분석기의 JSON 입력 모양으로 옮긴 뒤(레포 밖 임시 폴더에서) 다시 돌렸다. 옮긴 결과는 표 53 · 칸 853 · 기본 키 53 · 외래 키 66 · CHECK 209 · 기본값 80 · 인덱스 83 으로 두 SQL 파일의 수와 맞는다.
- 분석기의 판정은 칸 이름의 앞머리가 같은지로 추측하는 규칙이라 잘못 짚은 것이 많다. 아래에서 도구가 낸 것과 사람이 다시 본 것을 나눠 적었다.
- 이름 규칙 · 제약 범위의 수는 같은 JSON 을 짧은 스크립트로 세었다.
- 하지 못한 것: 실제 Oracle 에 만들어진 스키마와의 대조, `OracleSchemaTest` 등 backend 테스트 실행, 서버 코드의 잠금 확인(문서 21 의 판정을 그대로 옮겼다).

## 1. 한눈에

| 항목 | 값 | 근거 |
| --- | --- | --- |
| 표 | 53 (공통 9 · 신입 19 · 경력 25) | `schema.sql` |
| 칸 | 853 (이름으로는 322가지) | `schema.sql` |
| 기본 키 | 53 / 53. 모두 `PK_표` 이름 | `schema.sql` |
| 외래 키 | 66 (표 38개에 있다) | `design-constraints.sql` |
| CHECK | 209 | `design-constraints.sql` |
| 기본값(DEFAULT) | 80 | `design-constraints.sql` |
| 유니크 제약 · 유니크 인덱스 | **0** (일부러 뺐다. 3장) | 두 파일 모두 |
| 인덱스(기본 키 밖) | 83 (`schema.sql` 79 + `design-constraints.sql` 4) | 두 파일 |
| 시퀀스 | 4 | `schema.sql` |

읽을 때 가장 먼저 알아야 할 것: **`schema.sql` 에는 기본 키와 인덱스만 있다.** 외래 키 · CHECK · 기본값 · 설명은 `design-constraints.sql` 을 이어서 돌려야 걸린다. 그 파일의 머리말은 "실제 Oracle 에서는 돌려 보지 못했다(H2 로 옮길 수 있는 것만 테스트가 걸어 본다)"고 적고 있다. 운영 DB 에 두 번째 파일이 실제로 적용됐는지는 **확인 필요**다.

## 2. 관계

### 2.1 외래 키로 걸린 관계 (66개)

| 묶음 | 수 | 내용 |
| --- | --- | --- |
| 공통 · 설정 | 6 | 권한 연결 → 권한, 설정 셋 → 에이전트(1:1), 질문 유형 → 질문 준비 설정, 리포트 항목 → 리포트 작성 설정 |
| 신입: 시즌 아래 | 16 | 신입 표 16개의 `RECRT_ID` → `ITV_NEW_RECRT_MST` |
| 신입: 리포트 · 질문 | 14 | 종류별 리포트 → 에이전트 · 사전 리포트, 질문 묶음 → 사전 리포트 · 종류별 리포트 · 에이전트 · 페르소나 · 자기 자신(기준 · 기본 묶음), 질문 → 묶음 · 질문 유형 · 자기 자신(위 질문 · 복사 출처 · 기본 질문), 물었음 → 질문 |
| 경력: 면접 전 | 18 | 불러오기 결과 → 불러오기, 일정 → 에이전트, 일정 면접위원 → 일정, 사전 리포트 첨부 → 사전 리포트 · 첨부파일, 종류별 리포트 · 질문 묶음 · 질문은 신입과 같은 모양 |
| 경력: 면접 중 · 뒤 | 12 | 방 → 일정, 받아 적은 말 → 방 · 질문, 추천 → 방 · 말 · 질문(둘), 채택 → 추천, 물었음 → 질문 · 추천, AI 리포트 → 일정, 메일 → AI 리포트 |

특징:

- **1:1 은 기본 키를 함께 쓰는 꼴이다.** `ITV_QST_GEN_SET` · `ITV_FLW_SET` · `ITV_RPT_SET`(기본 키 = `AGENT_ID`), `ITV_EXP_INTV_RPT`(기본 키 = `INTV_ID`). DB 가 "하나만"을 보장한다.
- **자기 참조가 많다.** 질문 묶음에 둘(`BASE_QST_SET_ID` · `DFLT_QST_SET_ID`), 질문에 셋(`PRNT_QST_ID` · `COPY_FROM_QST_ID` · `DFLT_QST_ID`). 신입 · 경력에 같은 모양으로 있다.
- 외래 키 칸 66개 가운데 39개는 NOT NULL, 27개는 NULL 허용이다(선택 관계).
- 외래 키는 모두 한 칸짜리다. `ON DELETE` 동작은 적혀 있지 않다(기본값: 자식이 있으면 부모를 지울 수 없다). 지우기는 대부분 `DEL_YN = 'Y'` 로 하므로 걸릴 일이 적지만, 줄을 실제로 지우는 표(신입 지원자 표 다시 올리기, 물었음 표시, 권한 연결 등)에서는 지우는 순서가 중요하다 — 코드 쪽 확인은 하지 않았다.

### 2.2 외래 키 없이 값으로만 이어진 관계

프로젝트 규칙(엔티티 사이 연관 금지 · 번호만 저장)에 따른 것이고, DB 는 지켜 주지 않는다.

| 가리키는 쪽 | 가리키는 대상 | 잇는 값 | 근거 |
| --- | --- | --- | --- |
| 경력 지원자의 하위 표 일곱(`…_EDU` · `…_WORK_CARR` · `…_RSCH_CARR` · `…_LANG_CERT` · `…_ACT` · `…_MOTV` · `…_ATCH`) | `ITV_EXP_APLCNT_MST` | `APLCNT_NO` | backend `docs/database.md` |
| `ITV_EXP_INTV_SCHD` · `ITV_EXP_PRE_RPT` · `ITV_EXP_TYPE_RPT` · `ITV_EXP_QST_MST` · `ITV_EXP_APLCNT_IMP_RSLT` | `ITV_EXP_APLCNT_MST` | `APLCNT_NO` | 칸 이름 · 매퍼의 조인 |
| 신입 지원자의 하위 표 여덟, 신입 리포트 · 질문 묶음, 신입 지원자 일정 | `ITV_NEW_APLCNT_MST` | `RECRT_ID` + `APLCNT_NO` | backend `docs/erd.md` |
| `ITV_NEW_APLCNT_SCHD` · `ITV_NEW_INTVR_SCHD` | `ITV_NEW_INTVR_GRP` | `RECRT_ID` + `INTV_TYPE_CD` + `GRP_CD` | 매퍼의 조인. 조 줄이 꼭 있는지는 확인 필요 |
| `ITV_EXP_APLCNT_MST` | `ITV_EXP_JD_MST` | 코드 넷(`DEPT_CD` · `LRG_JOB_CD` · `MID_JOB_CD` · `SML_JOB_CD`)이 모두 같은 줄 | 문서 21 8장 |
| `ITV_NEW_APLCNT_MST` (12/23) | `ITV_NEW_JD_MST` | 지원부문 `APLY_DIV` · 지원직군 `JOB_CTGR` 의 글자가 모두 같은 줄. 실제 지원자 파일의 글자와 같은지는 **확인 필요** | backend `docs/erd.md` 5장 |
| 모든 사람 칸(`USR_ID` · `REG_ID` · `UPD_ID` · `MAIN_INTVR_ID` · `STRT_ID` · `END_ID` · `RECRTR_ID` · `REGEN_REQ_ID`) | 사내 `USERS.KNOX_ID` | 녹스아이디 | 칸 설명 |
| `ITV_PERM_ASGN.DEPT_CD` | 사내 `DEPARTMENT.DEPT_CODE` | 부서 코드 | 칸 설명 |
| `ITV_AGENT_MST.APLCNT_TYPE`, `ITV_NEW_RECRT_MST.APLCNT_TYPE` | 서버 enum `ApplicantType` | 코드 글자 | 칸 설명("DB 의 CHECK · 외래 키는 두지 않고 서버가 확인한다") |

외래 키가 하나도 없는 표는 15개다. 그 가운데 7개는 맨 위 표라 당연하고(`ITV_AGENT_MST` · `ITV_PERM_MST` · `ITV_PERSONA_MST` · `ITV_NEW_RECRT_MST` · `ITV_EXP_APLCNT_MST` · `ITV_EXP_APLCNT_IMP` · `ITV_EXP_JD_MST`), 나머지 8개(경력 지원자의 하위 표 일곱과 `ITV_EXP_PRE_RPT`)는 지원자 번호로만 이어진다.

신입과 경력의 차이: 신입 표는 적어도 시즌(`RECRT_ID`)에는 외래 키가 걸려 있어 시즌이 없는 줄은 생기지 않는다. 경력의 지원자 쪽 표는 그런 닻이 없다.

## 3. 유니크를 일부러 뺀 것 (고치지 않고 알린다)

2026-12-17 에 유니크 제약 4개와 함수 유니크 인덱스 21개, 모두 25개의 규칙을 DB 에서 뺐다. 지금 두 SQL 파일에 `UNIQUE` 는 한 군데도 없다(스크립트로 확인). 이것은 빠뜨린 것이 아니라 **정한 것**이다(backend `docs/db-naming-rule.md` 2.5절 · `AGENTS.md`). 겹치면 안 되는 값은 서버가 지킨다.

문서 21 이 2026-12-18 에 나누고 2026-12-20 에 다시 확인한 판정을 그대로 옮긴다.

| 등급 | 수 | 뜻 | 해당하는 것 |
| --- | --- | --- | --- |
| A | 5 | 서버가 한 대여도 겹칠 수 있다(조회로 확인만 한다) | 페르소나 이름, 에이전트의 유형 + 면접 종류 코드, 에이전트의 유형 + 면접 종류 이름, 에이전트 + 질문 유형 이름, 채용 시즌 이름 |
| B | 8 | 서버가 두 대 이상이면 겹칠 수 있다(서버 안의 잠금) | 불러오는 중인 줄 하나, 경력 일정 번호, 지원자 + 에이전트에 맞은 일정 하나, 지원자 + 첨부 순번, 권한 줄, "지금 쓰는" 사전 리포트 · 종류별 리포트 · 질문 묶음(신입 · 경력 각각) |
| C | 12 | 서버가 여러 대여도 막힌다(DB 줄 잠금 · 조건부 UPDATE · 기본 키) | 면접에 방 하나, 방 + 출처 + 발화 번호, 방 + 추천 키, 사용자 + 질문 · 추천의 물었음, 신입 조 안의 순서, 리포트 항목 이름, 묶음 안의 질문 순번, 기본 키가 막는 셋(채택 · 신입 물었음 · 면접위원 일정) |

검토하는 쪽에서 덧붙이는 사실:

- A 5개는 문서 21 이 같은 요청 6개를 함께 보내 **실제로 겹치는 것을 재현했다**(8장). B · C 는 코드를 읽은 판정이다.
- 영향이 가장 큰 것은 **경력의 면접 종류 코드**다. 면접 일정이 "지원자 유형 + 면접 종류 코드"로 에이전트를 찾으므로, 겹치면 어느 설정으로 질문을 만들지 정해지지 않는다.
- B 는 운영에서 backend 를 한 대만 띄우면 생기지 않는다. 몇 대를 띄울지는 문서 21 6장의 "정할 것"에 남아 있다.
- 유니크를 뺀 자리에는 대부분 **같은 칸의 일반 인덱스**가 남아 있어 서버의 확인 조회는 느리지 않다(예: `IX_ITV_EXP_INTV_SCHD_01 (SCHD_NO)`, `IX_ITV_EXP_INTV_UTTR_01 (INTV_SESS_ID, TRNSCR_SRC, SEQ)`, `IX_ITV_EXP_FLW_RCMD_01 (INTV_SESS_ID, AGENT_RCMD_KEY)`, `IX_ITV_NEW_APLCNT_SCHD_01`). 이름 다섯 가지(A) 쪽은 그런 인덱스가 없거나 앞 칸만 있다 — 표가 작아 문제 될 크기는 아닐 것으로 보이지만 줄 수는 확인하지 않았다.
- "지금 쓰는 줄"(`CUR_YN = 'Y'`)은 CHECK 가 "성공한 줄만 Y 가 될 수 있다"까지는 건다(`CK_…_PRE_RPT_05` 등). "지원자마다 하나"는 걸지 않는다.
- 문서 21 5장이 고칠 방법(줄 잠금으로 바꾸기, 조건부 유니크 인덱스 되살리기)을 적어 두었다. 이 문서는 어느 쪽도 권하지 않는다. 결정은 문서 21 6장의 세 물음(서버 대수, 사내 규칙인지 우리 결정인지, 무엇부터)에 달려 있다.
- 겹친 줄을 찾는 쿼리는 문서 21 7장에 예시 하나만 있고 13개 모두는 아직 없다.

## 4. 정규화 수준

**판정: 대체로 3정규형이다.** 다만 올린 파일 · 채용 시스템 뷰의 모양을 그대로 옮긴 지원자 표와, 만든 때의 값을 남기는 표에는 일부러 어긴 곳이 있다. 아래는 사실을 적은 것이고 나누자는 제안이 아니다.

### 4.1 분석기가 낸 것과 다시 본 결과

| 분석기 판정 | 수 | 다시 본 결과 |
| --- | --- | --- |
| 3정규형 위반(이행 종속 의심) | 112 | 105개는 `REG_ID`/`REG_DT`, `UPD_ID`/`UPD_DT` 의 앞머리가 같다는 이유뿐이다 → **오탐**. 나머지 7개는 아래 표 |
| 2정규형 위반(부분 종속 의심) | 9 | 아래 표 |
| BCNF 경고 | 9 | "기본 키가 세 칸 이상"이라는 사실만 알린다. 신입 표의 복합 키(`RECRT_ID` + `APLCNT_NO` + `SEQ` 등)이고 문제로 볼 근거는 없다 |
| "숫자 ID 를 글자로 저장" | 205 | **오탐.** ID 는 설계상 글자다(머리글자 3 + 날짜 8 + 번호 8) |
| `VARCHAR(255)` | 2 | `ITV_EXP_APLCNT_ATCH.FILE_NM`, `ITV_EXP_PRE_RPT_ATCH.FILE_NM`. 파일 이름 칸이다. 실제 가장 긴 값은 재 보지 않았다 |
| "표 이름은 복수형" | 51 | **해당 없음.** 사내 명명 규칙(대문자 약어 + 끝말)과 반대되는 일반 규칙이다 |

### 4.2 사람이 확인한, 정규형에서 벗어난 곳

| 곳 | 무엇이 | 왜 그런가(문서에 있는 것만) |
| --- | --- | --- |
| `ITV_NEW_APLCNT_ESSAY` 의 `ESSAY_TOPIC_1~4` · `ESSAY_1~4`, `ITV_NEW_APLCNT_INFO` 의 `DSRD_JOB_1~3` · `DSRD_RGN_1~3` | 같은 뜻의 칸이 번호로 되풀이된다(1정규형의 "되풀이 묶음") | 올린 파일의 열을 그대로 옮긴 표다(표 설명: "기본사항 파일의 나머지 칸", "주제 넷과 에세이 넷") |
| `ITV_NEW_APLCNT_INFO` 의 학력 칸(`ADMS_YYYYMM` · `SCHL_NM` · `GPA_*` · `ADVSR` 등) | `ITV_NEW_APLCNT_EDU` 에도 같은 이름의 칸이 있다 | 파일 두 가지가 각각 가진 열로 보인다. 어느 쪽을 쓰는지는 **확인 필요** |
| `ITV_NEW_APLCNT_MST` 의 `RECRT_YYYY` · `RECRT_CTGR` · `RECRT_RND` | 분석기가 "시즌에만 달린 값일 수 있다"고 짚었다(2정규형) | 파일의 열을 지원자 줄에 그대로 둔 것으로 보인다. 시즌 안에서 값이 늘 같은지는 **확인 필요** |
| `ITV_EXP_APLCNT_IMP_RSLT` 의 `APLCNT_TYPE` · `APLCNT_NM` | 지원자 표에도 있는 값(2정규형) | 불러온 그때의 값을 남기는 기록 표다(표 설명: "그때 뷰에 있던 지원자") |
| `ITV_NEW_QST_DTL` · `ITV_EXP_QST_DTL` 의 `QST_TYPE_NM` · `QST_TYPE_PRIO` | `QST_TYPE_ID` 로 질문 유형 표에서 얻을 수 있는 값(3정규형) | 질문을 만든 때의 유형 이름 · 순위를 남긴 것으로 보인다(유형은 나중에 고치거나 지울 수 있다). 의도는 **확인 필요** |
| `ITV_EXP_PRE_RPT_ATCH.FILE_NM` | 첨부파일 표에도 있는 값 | 표 설명: "첨부가 달라졌는지 비교하는 데 쓴다" |
| `ITV_AGENT_MST.TRACK` | `APLCNT_TYPE` 이 정해지면 구분도 정해진다(3정규형) | 칸 설명: "구분은 그 유형의 구분과 같아야 한다" — 서버가 맞춘다. CHECK 는 `TRACK` 의 값 둘만 본다 |
| 리포트의 `CONT` · `SUMM_ITM` · `CHK_PNT` · `CARR_SUMM` (CLOB) | JSON 모양의 값을 한 칸에 담는다 | 프로젝트 규칙(`AGENTS.md`: JSON 모양 데이터는 CLOB 에 저장) |
| `ITV_EXP_INTV_SESS` 의 `STRT_DT`/`STRT_ID`, `END_DT`/`END_ID` | 분석기가 짚었다 | **오탐.** "언제 · 누가"의 짝이다 |

신입과 경력이 같은 모양의 표를 따로 가진 것(리포트 · 질문 묶음 · 질문 · 물었음)은 정규화 문제가 아니라 영역을 나눈 설계다(표 이름의 `NEW` · `EXP`).

## 5. 제약 범위

### 5.1 걸려 있는 것

| 종류 | 범위 | 비고 |
| --- | --- | --- |
| 기본 키 | 53 / 53 | 한 칸 키 28개, 복합 키 25개 |
| NOT NULL | 공통 다섯 칸은 53개 표 모두 NOT NULL. 업무 칸은 표마다 다르다 | 올린 파일 · 뷰에서 온 지원자 칸은 대부분 NULL 허용이다 |
| 여부 칸(`_YN`) | **모두** CHECK 가 있다(빠진 것 0. 스크립트로 확인) | 대부분 `IN ('Y','N')`. `ATND_YN` 은 `= 'Y'` (NULL 또는 Y) |
| 상태 · 종류 값 | 우리가 정한 값은 CHECK 로 목록을 건다 | `GEN_STAT` · `GEN_RSLT` · `RPT_STAT` · `SEND_STAT` · `SESS_STAT` · `MATCH_STAT` · `EXTR_STAT` · `IMP_STAT` · `TRACK` · `GRANT_SRC` 등 |
| ID 모양 | 21개 표의 ID 에 `REGEXP_LIKE(…, '^머리글자[0-9]{16}$')` | 머리글자가 표마다 다르다(`AGT` · `NGQ` · `EIV` 등). 면접 종류 코드의 글자 모양 CHECK 하나를 더해 정규식 CHECK 는 22개다 |
| 칸 사이 규칙 | 상태와 다른 칸의 짝을 CHECK 로 건다 | 예: `RETRY` 면 `NEXT_ATMPT_DT` 가 있어야 한다, `MATCHED` 면 `AGENT_ID` 가 있어야 한다, 물었음은 질문 · 추천 가운데 하나만, 권한은 사람 · 부서 가운데 하나만, 꼬리 질문 줄은 유형 칸이 비어야 한다 |
| 범위 | 수 · 날짜 범위 | `MAX_QST_CNT` 1~20(2026-12-30 부터 서버는 신입 · 경력 모두 10까지만 받는다), `RCMD_CNT` 1~3, `FIRST_QST_SCORE` 0~100, `END_DT > STRT_DT` |
| 기본값 | 80개 | `DEL_YN 'N'`(53개 표 모두), `USE_YN`, `CUR_YN 'N'`, `ATMPT_CNT 1`, `EXTR_STAT 'WAITING'` 등 |

상태 흐름까지 CHECK 로 적어 둔 것이 이 스키마의 강점이다. 서버 코드가 틀려도 "다시 시도인데 다음 시각이 없는 줄" 같은 것은 DB 에 들어가지 않는다(두 번째 SQL 파일이 적용돼 있을 때).

### 5.2 걸려 있지 않은 것 (사실만)

| 무엇 | 지금 | 메모 |
| --- | --- | --- |
| 유니크 | 0개 | 3장. 일부러 뺐다 |
| 2.2절의 값으로만 이어진 관계 | 외래 키 없음 | 프로젝트 규칙 |
| 값 목록이 서버에만 있는 칸 | `ITV_AGENT_MST.APLCNT_TYPE`, `ITV_NEW_RECRT_MST.APLCNT_TYPE`, `ITV_EXP_APLCNT_MST.APLCNT_TYPE` | 첫 번째는 칸 설명이 "일부러 두지 않았다"고 적었다. 나머지 둘은 **확인 필요** |
| 밖에서 온 코드 · 구분 칸 | CHECK 없음: 지원자 표의 `GRDT_STAT` · `MIL_SVC_STAT` · `ACT_TYPE` · `DOC_TYPE` · `PASS_STAT` 등, `ITV_EXP_INTV_SCHD.INTV_TYPE_CD` | 올린 파일 · 채용 시스템의 값을 그대로 받는 칸이라 목록을 걸 수 없다 |
| ID 모양 CHECK 가 없는 한 칸 기본 키 | `ITV_EXP_APLCNT_MST.APLCNT_NO`(밖에서 온 번호), `ITV_EXP_JD_MST.JD_ID`, `ITV_PERM_MST.PERM_CD`(코드), 설정 셋과 `ITV_EXP_INTV_RPT`(다른 표의 ID 를 그대로 쓴다) | `ITV_EXP_JD_MST.JD_ID` 만 까닭이 문서에 없다 → **확인 필요**(이 표의 CHECK 는 `DEL_YN` 하나뿐이다) |
| "면접 하나에 방 하나" | DB 제약 없음. 인덱스 `IX_ITV_EXP_INTV_SESS_01 (INTV_ID)` 만 | 서버가 일정 줄을 잠가 지킨다(문서 21, C 등급) |
| 시퀀스 | `MAXVALUE 99999999 CYCLE` | ID 가 날짜 + 번호 8자리라 하루에 1억 개를 넘지 않으면 돌아도 겹치지 않는다 |

### 5.3 확인하지 못한 것

- `design-constraints.sql` 이 실제 Oracle 에서 오류 없이 도는지(파일 머리말이 스스로 "돌려 보지 못했다"고 적었다).
- 개인정보 칸 여덟 곳의 `_ENC` · `_HASH` 칸은 "지금은 비어 있다"고 문서에 있다. 평문 칸(`NM` 등)이 그대로 쓰이는 상태다.

## 6. 이름 규칙 적합성

backend `docs/db-naming-rule.md`(2026-12-17 확정)의 규칙을 두 SQL 파일에 스크립트로 대 봤다.

| 규칙 | 결과 | 값 |
| --- | --- | --- |
| 표 이름은 `ITV_` 로 시작 | 53 / 53 | |
| 표 이름 26자 이내 | 통과 | 가장 긴 이름 24자 |
| 칸 이름 30자 이내 | 통과 | 가장 긴 이름 19자 |
| 대문자 · 숫자 · `_` 만 | 통과 | 어긋난 것 0 |
| 공통 다섯 칸이 표의 맨 끝에 정해진 순서로 | 53 / 53 | `REG_ID` · `REG_DT` · `UPD_ID` · `UPD_DT` · `DEL_YN` |
| 기본 키 이름 `PK_표` | 53 / 53 | |
| 외래 키 `FK_표_번호`, CHECK `CK_표_번호` | 275 / 275 | |
| 인덱스 `IX_표_번호` | 83 / 83 | 표마다 번호에 빈 곳 없음 |
| 시퀀스 `ITV_영역_SEQ` | 4 / 4 | |
| 유니크를 쓰지 않는다 | 통과 | `UNIQUE` 0곳 |
| 개인정보 칸은 `_ENC` · `_HASH` 와 함께 | 8곳 모두 세 칸이 갖춰졌다 | `NM`(신입 · 경력 지원자), `ADVSR`(세 표), `APLCNT_NM`, `FILE_APLCNT_NM`, `RCPT_EMAIL` |
| `VARCHAR` 1000 이하 | 예외 3칸 | `ITV_EXP_JD_MST` 의 `RESP_TXT` · `NEED_CMPTNC_TXT` · `PREF_CMPTNC_TXT` 가 `VARCHAR2(4000 BYTE)`. `AGENTS.md` 에 사용자 결정으로 적힌 예외다 |

**어긋난 것은 찾지 못했다.** 규칙 위반은 아니지만 읽는 사람이 헷갈릴 수 있는 것:

1. **끝말 표에 없는 끝말로 끝나는 칸이 322가지 가운데 115가지다**(예: `…_MTHD` · `…_RSN` · `…_SRC` · `…_RND` · `…_DTL` · `…_GUIDE`, 한 낱말 칸 `TRACK` · `LOC` · `POS` · `RESP`). 규칙 4장 6번이 "낱말 하나짜리 칸은 그대로 둔다"고 정했고 낱말은 약어 사전에 있으므로 위반이 아니다. 다만 2.3절의 끝말 표만 보면 이 칸들의 종류를 알 수 없어 칸 설명(COMMENT)을 함께 봐야 한다.
2. **신입과 경력의 쌍둥이 표에서 번호가 가리키는 칸이 다르다.** `FK_ITV_NEW_QST_DTL_04` 는 `DFLT_QST_ID`, `FK_ITV_EXP_QST_DTL_04` 는 `QST_TYPE_ID` 다(05 는 반대). 인덱스 `IX_…_QST_DTL_04` · `_05` 도 같다. 번호로 짝을 짐작하면 틀린다.
3. **인덱스 4개가 `design-constraints.sql` 에만 있다**(`IX_ITV_EXP_APLCNT_ATCH_01` · `_02`, `IX_ITV_EXP_FLW_ADPT_01`, `IX_ITV_EXP_MAIL_SEND_02`). 규칙 2.5절은 "엔티티로 적을 수 없는 인덱스만 설계 SQL 에만 둔다"고 한다. 넷 다 평범한 칸 인덱스라 엔티티로 적지 못할 까닭은 보이지 않는다 → **확인 필요**. 그 결과 `ITV_EXP_APLCNT_ATCH` 는 `schema.sql` 에 `_03` 만 보인다.
4. **문서 사이의 수가 다르다.** `db-naming-rule.md` 부록 A 의 제목은 "표 이름 (52개)"인데 줄은 53개다. backend `docs/erd.md` 머리말은 외래 키를 65개라고 적었고 SQL 파일은 66개다. 칸 이름은 문서가 324가지, `schema.sql` 을 세면 322가지다(옛 이름 둘이 같은 새 이름이 된 것으로 보인다: `end_at`/`ended_at` → `END_DT`, `start_at`/`started_at` → `STRT_DT`).
5. `OracleSchemaTest` · `PersonalColumnTest` 가 같은 것을 빌드 때 검사한다고 문서에 있다. 이 검토에서는 그 테스트를 돌리지 않았다.

## 7. 정리

| 본 것 | 결론 |
| --- | --- |
| 관계 | 외래 키 66개로 주요 흐름은 DB 가 지킨다. 지원자 번호 · 조 · 사람으로 잇는 관계는 값으로만 이어진다(경력 지원자 쪽이 가장 넓다) |
| 정규화 | 대체로 3정규형. 벗어난 곳은 파일 · 뷰를 그대로 옮긴 표와 "만든 때의 값"을 남기는 칸이다 |
| 제약 | 상태 흐름 · 여부 · ID 모양까지 CHECK 로 촘촘하다. 유니크는 0개이고 문서 21 기준 13개 규칙이 겹칠 수 있다(A 5 · B 8) |
| 이름 | 규칙 위반 없음. 번호 이름의 짝 · 문서의 수 차이 정도만 눈에 띈다 |

확인이 필요한 것(누구에게 물을지):

1. 운영 DB 에 `design-constraints.sql` 이 적용돼 있는가 — DB 를 만든 사람.
2. backend 를 몇 대 띄우는가(문서 21 6장) — 운영 담당.
3. `QST_TYPE_NM` · `QST_TYPE_PRIO` 를 질문 줄에 남기는 것이 의도인가 — backend 담당.
4. `ITV_EXP_JD_MST` 의 ID 모양과 넣는 길 — 표 설명이 "아직 정하지 않았다"고 적었다.
