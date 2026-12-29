# 인덱스 검토 — 있는 것 · 없어 보이는 것 · 겹치는 것

> 만든 날: 2026-12-21. **지금 있는 인덱스를 읽고 적은 검토 문서다. 아래의 권고는 모두 "제안"이고, 인덱스를 만들거나 지우는 SQL · 마이그레이션 파일은 만들지 않았다.**
> 대상: backend `db/oracle/schema.sql` · `db/oracle/design-constraints.sql` 의 인덱스 83개와 기본 키 53개, 조회 쿼리는 `src/main/resources/mapper/` 의 MyBatis XML 8개.
> 그림은 [erd.md](erd.md), 제약은 [schema-review.md](schema-review.md).

> **2026-12-23 뒤로 달라진 것:** 신입 JD 표 `ITV_NEW_JD_MST` 와 프롬프트 표 `ITV_PROMPT_MST`(인덱스 없음)를 더했다. 지금은 표 55개 · 기본 키 55개 · 인덱스 84개(`schema.sql` 80 + `design-constraints.sql` 에만 있는 4)다. 더한 인덱스는 2장 표에 "12/23" 으로 적었다. 아래 본문의 수는 검토한 때(12/21)의 것이다.

> **2026-12-22 뒤로 달라진 것:** 외래 키 66개를 걸지 않기로 했다. 아래의 "외래 키"는 이 검토를 한 때(12/21)의 모습이고, 지금은 같은 관계가 제약 없는 "참조" 주석으로만 남아 있다. 칸과 인덱스는 그대로다(backend `docs/database.md` 3장 "참조 점검").

## 0. 먼저 알아 둘 한계

1. **운영 쿼리 통계가 없다.** 실행 횟수 · 걸린 시간 · 실행 계획(EXPLAIN) · 표의 줄 수를 하나도 받지 못했다. 그래서 "자주 도는가 · 느린가"는 판단하지 못했고, 모든 권고는 SQL 의 모양만 보고 낸 **제안**이다. 만들기 전에 실제 Oracle 에서 실행 계획으로 확인해야 한다.
2. **본 쿼리는 MyBatis 매퍼의 조회뿐이다.** 이 프로젝트는 쓰기와 한 표 조회를 JPA 로 한다. JPA 쪽 쿼리는 repository 메서드 네 가지만 이름으로 찾아봤다(아래에 "JPA"라고 적은 것). 그래서 "매퍼에서 쓰이지 않는다"는 "쓰이지 않는다"가 아니다.
3. **도구:** skill `database-designer-borghei` 의 `schema_analyzer.py` · `index_optimizer.py --analyze-existing` 을 돌렸다. 이 도구는 PostgreSQL · MySQL 용이라 Oracle DDL 을 그대로 읽지 못해, 두 SQL 파일을 도구의 JSON 모양으로 옮기고(표 53 · 칸 853 · 외래 키 66 · 인덱스 83 으로 원본과 수가 맞는다) 매퍼의 쿼리 34개 모양을 손으로 옮겨 넣었다(레포 밖 임시 폴더). 실행 횟수는 모르므로 모두 같은 값으로 넣었다.
4. 도구의 선택도(얼마나 잘 걸러 내는가) 판단은 칸 이름과 형으로 하는 어림이다. 도구가 낸 것과 사람이 다시 본 것을 나눠 적었다.
5. 채용 시스템 뷰를 읽는 매퍼(`recruit-view/ExperiencedViewQueryMapper.xml`)는 우리 DB 가 아니라서 보지 않았다.

## 1. 요약

| 항목 | 결과 |
| --- | --- |
| 지금 있는 인덱스 | 83개(기본 키 밖). 유니크 인덱스 0개 |
| 외래 키 66개 가운데 인덱스가 받쳐 주지 않는 것 | 1개: `ITV_PERM_ASGN.PERM_CD` |
| 매퍼 쿼리가 필요로 하는데 없는 인덱스 | 뚜렷한 것은 없다. 살펴볼 후보 3개(3장) |
| 겹치는 인덱스 | 1개: `IX_ITV_EXP_APLCNT_ATCH_01` 이 `_03` 의 앞부분과 같다 |
| 도구가 낸 "새 인덱스 73개" | 대부분 `DEL_YN` 한 칸 인덱스다. 걸러 내는 힘이 없어 받아들이지 않았다(3.3절) |
| 도구가 낸 "안 쓰는 인덱스 27개" | 매퍼만 넣어서 생긴 결과다. 지우자는 뜻으로 읽으면 안 된다(4.2절) |

전체 인상: 인덱스는 **외래 키 칸, 다시 시도할 줄을 찾는 (상태, 다음 시도 시각), 유니크를 뺀 자리의 확인용 칸**에 규칙 있게 걸려 있고, 매퍼의 조인 · 정렬과도 맞는다. 인덱스로 풀리지 않는 것은 쿼리의 모양 쪽이다(3.4절).

## 2. 지금 있는 인덱스 (83개)

"쓰임"은 이 검토에서 근거를 찾은 것만 적었다. `매퍼` = MyBatis XML 에서 확인, `JPA` = repository 메서드 이름으로 확인, `외래 키` = 그 칸에 외래 키가 걸려 있다, `옛 유니크 자리` = docs `21-unique-duplicate-review-2026-12-18.md` 가 "겹치면 안 된다"고 적은 칸 조합과 같다, `다시 시도` = (상태, 다음 시도 시각) 꼴이라 다시 시도할 줄을 찾는 용도로 보인다(매퍼에는 없다. 칸 이름으로 본 것이다).

| 표 | 인덱스 | 칸 | 있는 곳 | 쓰임(근거) |
| --- | --- | --- | --- | --- |
| `ITV_AGENT_MST` | `IX_ITV_AGENT_MST_01` | `APLCNT_TYPE` | schema | 옛 유니크 자리의 앞 칸(유형 + 면접 종류 코드 · 이름의 확인용으로 보인다) |
| `ITV_EXP_APLCNT_ATCH` | `IX_ITV_EXP_APLCNT_ATCH_01` | `APLCNT_NO` | **설계 제약만** | `_03` 의 앞 칸과 같다(4장) |
| `ITV_EXP_APLCNT_ATCH` | `IX_ITV_EXP_APLCNT_ATCH_02` | `EXTR_STAT, LAST_ATMPT_DT` | **설계 제약만** | 다시 시도 |
| `ITV_EXP_APLCNT_ATCH` | `IX_ITV_EXP_APLCNT_ATCH_03` | `APLCNT_NO, SEQ` | schema | 매퍼 `findAttachments`(조인 + 정렬). 옛 유니크 자리(지원자 + 첨부 순번) |
| `ITV_EXP_APLCNT_IMP` | `IX_ITV_EXP_APLCNT_IMP_01` | `REG_DT` | schema | JPA `ExpImportRepository.findFirst…OrderByCreatedAtDesc…`(가장 최근 불러오기) |
| `ITV_EXP_APLCNT_IMP_RSLT` | `IX_ITV_EXP_APLCNT_IMP_RSLT_01` | `APLCNT_NO` | schema | 지원자 번호로 찾기(근거 쿼리는 찾지 않았다) |
| `ITV_EXP_FLW_ADPT` | `IX_ITV_EXP_FLW_ADPT_01` | `USR_ID` | **설계 제약만** | 사용자로 찾기(근거 쿼리는 찾지 않았다) |
| `ITV_EXP_FLW_RCMD` | `IX_ITV_EXP_FLW_RCMD_01` | `INTV_SESS_ID, AGENT_RCMD_KEY` | schema | 외래 키(방). 옛 유니크 자리(방 + Agent 추천 키) |
| `ITV_EXP_FLW_RCMD` | `IX_ITV_EXP_FLW_RCMD_02` | `UTTR_ID` | schema | 외래 키 → `ITV_EXP_INTV_UTTR` |
| `ITV_EXP_FLW_RCMD` | `IX_ITV_EXP_FLW_RCMD_03` | `QST_ID` | schema | 외래 키 → `ITV_EXP_QST_DTL` |
| `ITV_EXP_FLW_RCMD` | `IX_ITV_EXP_FLW_RCMD_04` | `PREP_QST_ID` | schema | 외래 키 → `ITV_EXP_QST_DTL` |
| `ITV_EXP_INTV_RPT` | `IX_ITV_EXP_INTV_RPT_01` | `RPT_STAT, NEXT_ATMPT_DT` | schema | 다시 시도 |
| `ITV_EXP_INTV_SCHD` | `IX_ITV_EXP_INTV_SCHD_01` | `SCHD_NO` | schema | 매퍼의 `ORDER BY s.SCHD_NO`. 옛 유니크 자리(일정 번호) |
| `ITV_EXP_INTV_SCHD` | `IX_ITV_EXP_INTV_SCHD_02` | `APLCNT_NO, MATCH_STAT, STRT_DT` | schema | 매퍼: "숨기는 지원자" 부분 쿼리(`MAX(STRT_DT)`), `findUnscheduled` |
| `ITV_EXP_INTV_SCHD` | `IX_ITV_EXP_INTV_SCHD_03` | `STRT_DT` | schema | 매퍼 `findSchedule` 의 날짜 범위 |
| `ITV_EXP_INTV_SCHD` | `IX_ITV_EXP_INTV_SCHD_04` | `AGENT_ID` | schema | 외래 키 → `ITV_AGENT_MST` |
| `ITV_EXP_INTV_SCHD_INTVR` | `IX_ITV_EXP_INTV_SCHD_INTVR_01` | `USR_ID` | schema | 매퍼 `findMyInterviews`(`m.USR_ID = ?`) |
| `ITV_EXP_INTV_SESS` | `IX_ITV_EXP_INTV_SESS_01` | `INTV_ID` | schema | 외래 키. 매퍼의 방 조인. 옛 유니크 자리(면접에 방 하나) |
| `ITV_EXP_INTV_UTTR` | `IX_ITV_EXP_INTV_UTTR_01` | `INTV_SESS_ID, TRNSCR_SRC, SEQ` | schema | 외래 키(방). 옛 유니크 자리(방 + 출처 + 발화 번호) |
| `ITV_EXP_INTV_UTTR` | `IX_ITV_EXP_INTV_UTTR_02` | `QST_ID` | schema | 외래 키 → `ITV_EXP_QST_DTL` |
| `ITV_EXP_JD_MST` | `IX_ITV_EXP_JD_MST_01` | `JOB_NO` | schema | JD 고유코드로 찾기(근거 쿼리는 찾지 않았다) |
| `ITV_EXP_MAIL_SEND` | `IX_ITV_EXP_MAIL_SEND_01` | `SEND_STAT, NEXT_ATMPT_DT` | schema | 다시 시도 |
| `ITV_EXP_MAIL_SEND` | `IX_ITV_EXP_MAIL_SEND_02` | `USR_ID` | **설계 제약만** | 사용자로 찾기(근거 쿼리는 찾지 않았다) |
| `ITV_EXP_PRE_RPT` | `IX_ITV_EXP_PRE_RPT_01` | `APLCNT_NO` | schema | 지원자 번호로 찾기(매퍼에는 없다) |
| `ITV_EXP_PRE_RPT` | `IX_ITV_EXP_PRE_RPT_02` | `GEN_STAT, NEXT_ATMPT_DT` | schema | 다시 시도 |
| `ITV_EXP_PRE_RPT_ATCH` | `IX_ITV_EXP_PRE_RPT_ATCH_01` | `ATCH_ID` | schema | 외래 키 → `ITV_EXP_APLCNT_ATCH` |
| `ITV_EXP_QST_ASK` | `IX_ITV_EXP_QST_ASK_01` | `QST_ID` | schema | 외래 키 → `ITV_EXP_QST_DTL` |
| `ITV_EXP_QST_ASK` | `IX_ITV_EXP_QST_ASK_02` | `RCMD_ID` | schema | 외래 키 → `ITV_EXP_FLW_RCMD` |
| `ITV_EXP_QST_ASK` | `IX_ITV_EXP_QST_ASK_03` | `USR_ID, QST_ID` | schema | 옛 유니크 자리(사용자 + 질문) |
| `ITV_EXP_QST_ASK` | `IX_ITV_EXP_QST_ASK_04` | `USR_ID, RCMD_ID` | schema | 옛 유니크 자리(사용자 + 추천) |
| `ITV_EXP_QST_DTL` | `IX_ITV_EXP_QST_DTL_01` | `QST_SET_ID, PRNT_QST_ID, SEQ` | schema | 외래 키(묶음). 매퍼 `countMainsOfCurrentSets`. 옛 유니크 자리(묶음 + 위 질문 + 순번) |
| `ITV_EXP_QST_DTL` | `IX_ITV_EXP_QST_DTL_02` | `PRNT_QST_ID` | schema | 외래 키 → `ITV_EXP_QST_DTL` |
| `ITV_EXP_QST_DTL` | `IX_ITV_EXP_QST_DTL_03` | `COPY_FROM_QST_ID` | schema | 외래 키 → `ITV_EXP_QST_DTL` |
| `ITV_EXP_QST_DTL` | `IX_ITV_EXP_QST_DTL_04` | `QST_TYPE_ID` | schema | 외래 키 → `ITV_QST_TYPE` |
| `ITV_EXP_QST_DTL` | `IX_ITV_EXP_QST_DTL_05` | `DFLT_QST_ID` | schema | 외래 키 → `ITV_EXP_QST_DTL` |
| `ITV_EXP_QST_MST` | `IX_ITV_EXP_QST_MST_01` | `APLCNT_NO, AGENT_ID` | schema | 지원자 + 에이전트로 찾기(매퍼에는 없다) |
| `ITV_EXP_QST_MST` | `IX_ITV_EXP_QST_MST_02` | `AGENT_ID` | schema | 외래 키 → `ITV_AGENT_MST` |
| `ITV_EXP_QST_MST` | `IX_ITV_EXP_QST_MST_03` | `GEN_RSLT, NEXT_ATMPT_DT` | schema | 다시 시도 |
| `ITV_EXP_QST_MST` | `IX_ITV_EXP_QST_MST_04` | `PRE_RPT_ID` | schema | 외래 키 → `ITV_EXP_PRE_RPT` |
| `ITV_EXP_QST_MST` | `IX_ITV_EXP_QST_MST_05` | `TYPE_RPT_ID` | schema | 외래 키 → `ITV_EXP_TYPE_RPT` |
| `ITV_EXP_QST_MST` | `IX_ITV_EXP_QST_MST_06` | `BASE_QST_SET_ID` | schema | 외래 키 → `ITV_EXP_QST_MST` |
| `ITV_EXP_QST_MST` | `IX_ITV_EXP_QST_MST_07` | `PERSONA_ID` | schema | 외래 키 → `ITV_PERSONA_MST` |
| `ITV_EXP_QST_MST` | `IX_ITV_EXP_QST_MST_08` | `DFLT_QST_SET_ID` | schema | 외래 키 → `ITV_EXP_QST_MST` |
| `ITV_EXP_TYPE_RPT` | `IX_ITV_EXP_TYPE_RPT_01` | `APLCNT_NO` | schema | 지원자 번호로 찾기(매퍼에는 없다) |
| `ITV_EXP_TYPE_RPT` | `IX_ITV_EXP_TYPE_RPT_02` | `AGENT_ID` | schema | 외래 키 → `ITV_AGENT_MST` |
| `ITV_EXP_TYPE_RPT` | `IX_ITV_EXP_TYPE_RPT_03` | `PRE_RPT_ID` | schema | 외래 키 → `ITV_EXP_PRE_RPT` |
| `ITV_EXP_TYPE_RPT` | `IX_ITV_EXP_TYPE_RPT_04` | `GEN_STAT, NEXT_ATMPT_DT` | schema | 다시 시도 |
| `ITV_NEW_APLCNT_ACT` | `IX_ITV_NEW_APLCNT_ACT_01` | `RECRT_ID, REG_DT` | schema | JPA `NewGradRowRepository.findFirstByRecruitmentId…OrderByCreatedAtDesc`(시즌에서 가장 늦게 넣은 줄) |
| `ITV_NEW_APLCNT_AWD` | `IX_ITV_NEW_APLCNT_AWD_01` | `RECRT_ID, REG_DT` | schema | JPA `NewGradRowRepository.findFirstByRecruitmentId…OrderByCreatedAtDesc`(시즌에서 가장 늦게 넣은 줄) |
| `ITV_NEW_APLCNT_CARR` | `IX_ITV_NEW_APLCNT_CARR_01` | `RECRT_ID, REG_DT` | schema | JPA `NewGradRowRepository.findFirstByRecruitmentId…OrderByCreatedAtDesc`(시즌에서 가장 늦게 넣은 줄) |
| `ITV_NEW_APLCNT_CERT` | `IX_ITV_NEW_APLCNT_CERT_01` | `RECRT_ID, REG_DT` | schema | JPA `NewGradRowRepository.findFirstByRecruitmentId…OrderByCreatedAtDesc`(시즌에서 가장 늦게 넣은 줄) |
| `ITV_NEW_APLCNT_CRS` | `IX_ITV_NEW_APLCNT_CRS_01` | `RECRT_ID, REG_DT` | schema | JPA `NewGradRowRepository.findFirstByRecruitmentId…OrderByCreatedAtDesc`(시즌에서 가장 늦게 넣은 줄) |
| `ITV_NEW_APLCNT_EDU` | `IX_ITV_NEW_APLCNT_EDU_01` | `RECRT_ID, REG_DT` | schema | JPA `NewGradRowRepository.findFirstByRecruitmentId…OrderByCreatedAtDesc`(시즌에서 가장 늦게 넣은 줄) |
| `ITV_NEW_APLCNT_ESSAY` | `IX_ITV_NEW_APLCNT_ESSAY_01` | `RECRT_ID, REG_DT` | schema | JPA `NewGradRowRepository.findFirstByRecruitmentId…OrderByCreatedAtDesc`(시즌에서 가장 늦게 넣은 줄) |
| `ITV_NEW_APLCNT_INFO` | `IX_ITV_NEW_APLCNT_INFO_01` | `RECRT_ID, REG_DT` | schema | JPA `NewGradRowRepository.findFirstByRecruitmentId…OrderByCreatedAtDesc`(시즌에서 가장 늦게 넣은 줄) |
| `ITV_NEW_APLCNT_MST` | `IX_ITV_NEW_APLCNT_MST_01` | `RECRT_ID, REG_DT` | schema | JPA `NewGradRowRepository.findFirstByRecruitmentId…OrderByCreatedAtDesc`(시즌에서 가장 늦게 넣은 줄) |
| `ITV_NEW_APLCNT_SCHD` | `IX_ITV_NEW_APLCNT_SCHD_01` | `RECRT_ID, INTV_TYPE_CD, GRP_CD, INTV_SEQ` | schema | 매퍼 `findSeats`(조 + 순서 정렬). 옛 유니크 자리(시즌 + 종류 + 조 + 순서) |
| `ITV_NEW_INTVR_SCHD` | `IX_ITV_NEW_INTVR_SCHD_01` | `USR_ID` | schema | 매퍼 "내 조"(`mine.USR_ID = ?`) |
| `ITV_NEW_JD_MST` (12/23) | `IX_ITV_NEW_JD_MST_01` | `APLY_DIV, JOB_CTGR` | schema | JPA `NewGradJobDescriptionRepository.findByApplyDivisionAndJobCategoryAndDeletedFalseOrderByUpdatedAtDescIdDesc`(지원자의 지원부문 · 지원직군으로 JD 찾기. `NewGradAgentLookup` 이 부른다) |
| `ITV_NEW_PRE_RPT` | `IX_ITV_NEW_PRE_RPT_01` | `RECRT_ID, APLCNT_NO` | schema | 매퍼 `findReportStatesOfSeason`(앞 칸 `RECRT_ID`) |
| `ITV_NEW_PRE_RPT` | `IX_ITV_NEW_PRE_RPT_02` | `GEN_STAT, NEXT_ATMPT_DT` | schema | 다시 시도 |
| `ITV_NEW_QST_ASK` | `IX_ITV_NEW_QST_ASK_01` | `USR_ID` | schema | 사용자로 찾기(근거 쿼리는 찾지 않았다) |
| `ITV_NEW_QST_DTL` | `IX_ITV_NEW_QST_DTL_01` | `QST_SET_ID, PRNT_QST_ID, SEQ` | schema | 외래 키(묶음). 매퍼 `countMainsOfSeason`. 옛 유니크 자리(묶음 + 위 질문 + 순번) |
| `ITV_NEW_QST_DTL` | `IX_ITV_NEW_QST_DTL_02` | `PRNT_QST_ID` | schema | 외래 키 → `ITV_NEW_QST_DTL` |
| `ITV_NEW_QST_DTL` | `IX_ITV_NEW_QST_DTL_03` | `COPY_FROM_QST_ID` | schema | 외래 키 → `ITV_NEW_QST_DTL` |
| `ITV_NEW_QST_DTL` | `IX_ITV_NEW_QST_DTL_04` | `DFLT_QST_ID` | schema | 외래 키 → `ITV_NEW_QST_DTL` |
| `ITV_NEW_QST_DTL` | `IX_ITV_NEW_QST_DTL_05` | `QST_TYPE_ID` | schema | 외래 키 → `ITV_QST_TYPE` |
| `ITV_NEW_QST_MST` | `IX_ITV_NEW_QST_MST_01` | `RECRT_ID, AGENT_ID, APLCNT_NO` | schema | 매퍼 `countMainsOfSeason`(앞 칸 `RECRT_ID`) |
| `ITV_NEW_QST_MST` | `IX_ITV_NEW_QST_MST_02` | `AGENT_ID` | schema | 외래 키 → `ITV_AGENT_MST` |
| `ITV_NEW_QST_MST` | `IX_ITV_NEW_QST_MST_03` | `GEN_RSLT, NEXT_ATMPT_DT` | schema | 다시 시도 |
| `ITV_NEW_QST_MST` | `IX_ITV_NEW_QST_MST_04` | `PRE_RPT_ID` | schema | 외래 키 → `ITV_NEW_PRE_RPT` |
| `ITV_NEW_QST_MST` | `IX_ITV_NEW_QST_MST_05` | `TYPE_RPT_ID` | schema | 외래 키 → `ITV_NEW_TYPE_RPT` |
| `ITV_NEW_QST_MST` | `IX_ITV_NEW_QST_MST_06` | `BASE_QST_SET_ID` | schema | 외래 키 → `ITV_NEW_QST_MST` |
| `ITV_NEW_QST_MST` | `IX_ITV_NEW_QST_MST_07` | `PERSONA_ID` | schema | 외래 키 → `ITV_PERSONA_MST` |
| `ITV_NEW_QST_MST` | `IX_ITV_NEW_QST_MST_08` | `DFLT_QST_SET_ID` | schema | 외래 키 → `ITV_NEW_QST_MST` |
| `ITV_NEW_RECRT_MST` | `IX_ITV_NEW_RECRT_MST_01` | `STAT, INTV_END_DT` | schema | 상태 + 면접 종료일(시즌 자동 마감용으로 보인다. 근거 쿼리는 찾지 않았다) |
| `ITV_NEW_TYPE_RPT` | `IX_ITV_NEW_TYPE_RPT_01` | `RECRT_ID, APLCNT_NO` | schema | 매퍼 `findKindReportStatesOfSeason`(앞 칸 `RECRT_ID`) |
| `ITV_NEW_TYPE_RPT` | `IX_ITV_NEW_TYPE_RPT_02` | `AGENT_ID` | schema | 외래 키 → `ITV_AGENT_MST` |
| `ITV_NEW_TYPE_RPT` | `IX_ITV_NEW_TYPE_RPT_03` | `PRE_RPT_ID` | schema | 외래 키 → `ITV_NEW_PRE_RPT` |
| `ITV_NEW_TYPE_RPT` | `IX_ITV_NEW_TYPE_RPT_04` | `GEN_STAT, NEXT_ATMPT_DT` | schema | 다시 시도 |
| `ITV_PERM_ASGN` | `IX_ITV_PERM_ASGN_01` | `USR_ID` | schema | 사용자의 권한 찾기(근거 쿼리는 찾지 않았다) |
| `ITV_PERM_ASGN` | `IX_ITV_PERM_ASGN_02` | `DEPT_CD` | schema | 부서의 권한 찾기(근거 쿼리는 찾지 않았다) |
| `ITV_QST_TYPE` | `IX_ITV_QST_TYPE_01` | `AGENT_ID, SORT_SEQ` | schema | 외래 키. 에이전트의 질문 유형을 순서대로 |
| `ITV_RPT_ITM` | `IX_ITV_RPT_ITM_01` | `AGENT_ID, SORT_SEQ` | schema | 외래 키. 에이전트의 리포트 항목을 순서대로 |

"있는 곳"의 `schema` 는 `schema.sql`(엔티티의 `@Index`), **설계 제약만**은 `design-constraints.sql` 에만 있는 4개다.

기본 키 53개도 인덱스다. 복합 기본 키의 앞 칸이 조인 · 조회에 그대로 쓰인다(예: 신입 표의 `RECRT_ID` + `APLCNT_NO`, 경력 지원자 하위 표의 `APLCNT_NO` + `SEQ`, `ITV_EXP_INTV_SCHD_INTVR` 의 `INTV_ID` + `USR_ID`).

기본 키 말고 인덱스가 없는 표는 13개다(2026-12-29: 없앤 `ITV_NEW_REGEN_SCHD` 를 뺐다. 새 표 `ITV_GEN_REQ` 는 인덱스 셋: 상태 + 시작 일시, 대상 ID, 구분 + 지원자 번호): 경력 지원자와 그 하위 표 여섯(`ITV_EXP_APLCNT_MST` · `…_EDU` · `…_WORK_CARR` · `…_RSCH_CARR` · `…_LANG_CERT` · `…_ACT` · `…_MOTV`), `ITV_NEW_INTVR_GRP`, `ITV_PERM_MST`, `ITV_PERSONA_MST`, 설정 셋(`ITV_QST_GEN_SET` · `ITV_FLW_SET` · `ITV_RPT_SET`). 모두 기본 키로 찾는 표라 매퍼에서 모자란 곳은 보이지 않았다.

## 3. 없어 보이는 인덱스 (제안)

### 3.1 후보

| # | 제안 | 필요로 하는 쿼리(근거) | 지금 | 우선순위 · 남은 확인 |
| --- | --- | --- | --- | --- |
| 1 | `ITV_EXP_JD_MST (DEPT_CD, LRG_JOB_CD, MID_JOB_CD, SML_JOB_CD)` | **JPA** `ExpJobDescriptionRepository.findByDepartmentCodeAndLargeJobCodeAndMiddleJobCodeAndSmallJobCodeAndDeletedFalseOrderByUpdatedAtDescIdDesc` — 지원자의 코드 넷이 모두 같은 JD 를 찾는다(`ExpJobDescriptions`). 사전 리포트 · 질문을 만들 때마다 부른다고 `AGENTS.md` 에 있다 | 이 표의 인덱스는 `IX_ITV_EXP_JD_MST_01 (JOB_NO)` 뿐이라 네 칸 조건은 표 전체를 읽는다 | 낮음~중간. JD 가 몇 줄인지 모른다(넣는 길도 "아직 정하지 않았다"). 줄이 수백 개 이하면 필요 없다. 도구도 같은 칸 조합을 냈다(도구 권고 72번) |
| 2 | `ITV_PERM_ASGN (PERM_CD)` | 외래 키 `FK_ITV_PERM_ASGN_01` 의 칸에 인덱스가 없다(도구 `schema_analyzer` 가 찾은 유일한 것). **JPA** `PermissionAssignmentRepository.findByPermissionCodeAndDepartmentCodeIsNotNull` 도 이 칸으로 찾는다 | `IX_ITV_PERM_ASGN_01 (USR_ID)` · `_02 (DEPT_CD)` 만 있다 | 낮음. 권한 코드는 두 가지(ADMIN · INTERVIEWER)라 걸러 내는 힘이 약하다. Oracle 에서는 인덱스 없는 외래 키가 부모 줄을 지우거나 키를 바꿀 때 자식 표를 잠그는데, 부모(`ITV_PERM_MST`)는 서버가 뜰 때 넣는 두 줄이라 그럴 일이 드물다 |
| 3 | `ITV_EXP_QST_MST` 에서 "지금 쓰는 기본 묶음"을 찾는 칸(예: `CUR_YN` 을 앞에 둔 조합) | **매퍼** `ExperiencedApplicantQueryMapper.countMainsOfCurrentSets`: `WHERE s.DFLT_QST_SET_ID IS NULL AND s.CUR_YN = 'Y' AND s.DEL_YN = 'N'` (다른 조건 없음) | `IX_ITV_EXP_QST_MST_08 (DFLT_QST_SET_ID)` 가 있지만 Oracle 의 B-tree 인덱스는 모든 칸이 NULL 인 줄을 담지 않아 `IS NULL` 조건에는 쓰이지 않는다. 그래서 표 전체를 읽을 것으로 보인다 | 낮음. 다시 만들 때마다 지난 줄(`CUR_YN = 'N'`)이 쌓이므로 표가 커지면 차이가 난다. 지난 줄의 비율을 모른다. 신입 쪽 같은 쿼리(`countMainsOfSeason`)는 `RECRT_ID` 조건이 있어 `IX_ITV_NEW_QST_MST_01` 로 좁혀진다 |

### 3.2 이미 맞는 것 (새로 만들 필요가 없어 보이는 쿼리)

| 쿼리(매퍼) | 조건 · 정렬 | 받쳐 주는 인덱스 |
| --- | --- | --- |
| 경력 매퍼 네 곳에 되풀이되는 "숨기는 지원자" 부분 쿼리: `SELECT MAX(STRT_DT) … WHERE APLCNT_NO = ? AND DEL_YN = 'N' AND MATCH_STAT = 'MATCHED'` | 지원자 + 매칭 상태 + 시작 시각 | `IX_ITV_EXP_INTV_SCHD_02 (APLCNT_NO, MATCH_STAT, STRT_DT)` — 조건과 `MAX` 가 인덱스의 칸 순서와 같다. `DEL_YN` 만 표에서 읽는다 |
| `ExperiencedScheduleQueryMapper.findUnscheduled` 의 `NOT EXISTS (… WHERE s.APLCNT_NO = a.APLCNT_NO …)` | 지원자 | 위 인덱스의 앞 칸 |
| `ExperiencedScheduleQueryMapper.findSchedule` 의 날짜 조건 `s.STRT_DT >= ? AND s.STRT_DT < ?` | 시작 시각 범위 | `IX_ITV_EXP_INTV_SCHD_03 (STRT_DT)` |
| `ExperiencedMyQueryMapper.findMyInterviews` 의 `m.USR_ID = ?` | 면접위원 | `IX_ITV_EXP_INTV_SCHD_INTVR_01 (USR_ID)` → 일정은 기본 키로 |
| 방 조인 `r.INTV_ID = s.INTV_ID` (`findSchedule` · `findEnded` · `findMyInterviews`) | 면접 ID | `IX_ITV_EXP_INTV_SESS_01 (INTV_ID)` |
| `ExperiencedScheduleQueryMapper.findInterviewers` 의 `m.INTV_ID IN (…)` | 면접 ID | 기본 키 `(INTV_ID, USR_ID)` |
| `ExperiencedApplicantQueryMapper.findAttachments` 의 조인과 `ORDER BY f.APLCNT_NO, f.SEQ` | 지원자 + 순번 | `IX_ITV_EXP_APLCNT_ATCH_03 (APLCNT_NO, SEQ)` |
| 질문 수 세기(`countMainsOfCurrentSets` · `countMainsOfSeason`)의 `q.QST_SET_ID = s.QST_SET_ID AND q.PRNT_QST_ID IS NULL` | 묶음 + 위 질문 | `IX_ITV_…_QST_DTL_01 (QST_SET_ID, PRNT_QST_ID, SEQ)` |
| `NewGradMyQueryMapper.findSeats` 의 조 조건과 `ORDER BY … INTV_SEQ` | 시즌 + 면접 종류 + 조 + 순서 | `IX_ITV_NEW_APLCNT_SCHD_01` — 칸 순서가 그대로다 |
| `NewGradMyQueryMapper` 의 "내 조" `EXISTS (… mine.USR_ID = ? …)` | 시즌 + 종류 + 조 + 사용자 | 기본 키 네 칸, 또는 `IX_ITV_NEW_INTVR_SCHD_01 (USR_ID)` |
| `NewGradQuestionQueryMapper` 의 시즌 단위 조회 셋(`RECRT_ID = ?`) | 시즌 | `IX_ITV_NEW_QST_MST_01` · `IX_ITV_NEW_PRE_RPT_01` · `IX_ITV_NEW_TYPE_RPT_01` 의 앞 칸 |
| `NewGradScheduleQueryMapper.findApplicants` (`RECRT_ID = ?`, `ORDER BY APLCNT_NO`) | 시즌 + 지원자 | 기본 키 `(RECRT_ID, APLCNT_NO)` |

### 3.3 도구가 냈지만 받아들이지 않은 것

`index_optimizer.py` 는 새 인덱스 73개를 냈다. 다시 보고 위 표의 1번만 남겼다. 나머지를 받아들이지 않은 까닭:

| 도구의 권고 | 수(대략) | 받아들이지 않은 까닭 |
| --- | --- | --- |
| `DEL_YN` 한 칸 인덱스(표마다) | 30여 개 | 거의 모든 줄이 `'N'` 이다. 걸러 내지 못하는 칸의 인덱스는 읽기에 도움이 없고 쓰기만 느려진다 |
| 있는 인덱스 뒤에 `DEL_YN` 을 붙인 조합(예: `(USR_ID, DEL_YN)`, `(INTV_ID, DEL_YN)`) | 20여 개 | 앞 칸으로 이미 좁혀진다. 같은 까닭으로 얻는 것이 작다 |
| `CUR_YN` · `MATCH_STAT` · `SESS_STAT` · `INTV_TYPE_CD` · `GRP_CD` 한 칸 인덱스 | 10개쯤 | 값의 가짓수가 적거나(상태), 복합 기본 키 · 있는 인덱스에 이미 들어 있는 칸이다 |
| "covering" 조합(조건 + 정렬 + 읽는 칸을 모두 넣은 것) | 10개쯤 | 표를 읽지 않게 해 주지만 그만큼 필요한 쿼리인지 통계 없이는 말할 수 없다 |
| JD 의 코드 칸 한 칸짜리 넷 | 4 | 네 칸을 함께 묶은 1번 제안 하나면 된다 |

### 3.4 인덱스로 풀리지 않는 쿼리 모양 (참고)

인덱스 제안은 아니다. 느려질 때 먼저 볼 곳으로 적는다.

| 쿼리(매퍼) | 모양 | 메모 |
| --- | --- | --- |
| `ExperiencedGrantQueryMapper.findLastInterviews`, `NewGradGrantQueryMapper.findLastInterviews` | 사용자 조건 없이 면접위원 줄 **전체**를 읽어 `GROUP BY USR_ID` | XML 주석: "로그인할 때와 사용자 목록을 읽을 때마다 돈다". 면접위원 줄이 쌓이면 로그인마다 읽는 양이 는다. 신입은 마감한 시즌을 빼지만 경력은 기간 조건이 없다 |
| `ExperiencedApplicantQueryMapper.findReportStates` | `WHERE r.DEL_YN = 'N'` 뿐 — 사전 리포트 줄 전체 | 내용(CLOB)은 읽지 않고 상태 칸만 읽는다. 다시 만든 지난 줄도 함께 읽는다 |
| `ExperiencedApplicantQueryMapper.countImportView` | 한 번에 표 11개를 세고, `NOT IN (숨기는 지원자)` 부분 쿼리를 8번 되풀이 | 부분 쿼리마다 지원자 표 전체 + 일정 인덱스를 읽는다 |
| `ExperiencedScheduleQueryMapper` 의 이름 검색 | `LOWER(a.NM) LIKE ? OR LOWER(s.APLCNT_NO) LIKE ?` | 함수를 씌운 칸 + `OR` 라 일반 인덱스가 쓰이지 않는다. 주석은 "들어 있다"로 찾는다고 적었다(앞에도 `%` 가 붙는지는 서비스 코드 확인 필요). 이름 칸을 암호문으로 바꾸면(`NM_ENC` · `NM_HASH`) 이 검색 방식도 바뀌어야 한다 |
| `ExperiencedScheduleQueryMapper.countByDay` · `countAll` | `TRUNC(s.STRT_DT)` 로 묶는다 | 조건이 아니라 묶음이라 `IX_…_SCHD_03` 과 무관하다. 일정 전체를 읽는다 |
| `ExperiencedScheduleQueryMapper.findEnded` | `r.SESS_STAT = 'ENDED'` | 상태 칸에 인덱스가 없다. 시간이 지나면 대부분의 방이 ENDED 라 인덱스를 둬도 얻는 것이 작다 |
| 경력 목록 쿼리 대부분 | `ORDER BY s.SCHD_NO` | `IX_ITV_EXP_INTV_SCHD_01 (SCHD_NO)` 가 있지만 조건이 다른 칸이라 정렬에 쓰일지는 실행 계획을 봐야 안다 |

## 4. 겹치는 인덱스

### 4.1 앞부분이 같은 것 (제안: 살펴보기)

| 인덱스 | 칸 | 겹치는 상대 | 메모 |
| --- | --- | --- | --- |
| `IX_ITV_EXP_APLCNT_ATCH_01` | `(APLCNT_NO)` | `IX_ITV_EXP_APLCNT_ATCH_03 (APLCNT_NO, SEQ)` | `_03` 이 `_01` 이 하는 일을 모두 한다. 기본 키 · 인덱스 136개를 스크립트로 견줘 나온 유일한 완전한 겹침이다. `_01` 은 `design-constraints.sql` 에만, `_03` 은 `schema.sql`(엔티티)에 있다 — 유니크를 뺄 때 `_03` 이 일반 인덱스로 남으면서 생긴 것으로 보인다(**확인 필요**). 지워도 되는지는 운영에서 인덱스 사용 여부를 본 뒤 정한다 |

완전한 겹침은 아니지만 함께 볼 것:

- `ITV_NEW_QST_MST` · `ITV_EXP_QST_MST` 는 기본 키 밖 인덱스가 8개씩이다(외래 키 칸 여섯 + 지원자 조합 + 다시 시도). 질문을 만들 때마다 줄이 생기는 표라 넣을 때의 비용이 가장 큰 곳이다. 겹치는 것은 없다 — `_02 (AGENT_ID)` 는 `_01` 의 앞 칸이 아니다.
- 신입 지원자 표 아홉의 `(RECRT_ID, REG_DT)` 는 기본 키 `(RECRT_ID, APLCNT_NO, …)` 와 앞 칸이 같지만 둘째 칸이 달라 겹침이 아니다. **JPA** `NewGradRowRepository.findFirstByRecruitmentIdAndDeletedFalseOrderByCreatedAtDesc`(시즌에서 가장 늦게 넣은 줄)가 이 모양이다. 아홉 표 모두가 그 조회를 쓰는지는 확인하지 않았다.
- `ITV_EXP_QST_ASK` 의 `_01 (QST_ID)` 과 `_03 (USR_ID, QST_ID)`, `_02 (RCMD_ID)` 와 `_04 (USR_ID, RCMD_ID)` 는 앞 칸이 달라 겹침이 아니다(앞의 둘은 외래 키 칸, 뒤의 둘은 "사용자 + 질문"을 찾는 옛 유니크 자리).

### 4.2 도구가 "안 쓴다"고 한 27개 — 지우면 안 된다

`index_optimizer.py` 는 인덱스 27개를 `UNUSED`, 그 밖의 다수를 `NO DATA` 로 냈다. 넣어 준 쿼리가 매퍼 34개뿐이라 생긴 결과다. 27개는 모두 아래 셋 가운데 하나다.

| 무리 | 예 | 왜 필요한가 |
| --- | --- | --- |
| 외래 키 칸의 인덱스 | `IX_ITV_…_QST_MST_02~07`, `IX_ITV_…_QST_DTL_03~05`, `IX_ITV_…_TYPE_RPT_02 · _03`, `IX_ITV_EXP_INTV_SCHD_04` | Oracle 에서 외래 키 칸에 인덱스가 없으면 부모 줄을 지우거나 키를 바꿀 때 자식 표 전체가 잠긴다. 조회에 안 보여도 둔다 |
| (상태, 다음 시도 시각) | `IX_ITV_…_PRE_RPT_02`, `IX_ITV_…_QST_MST_03`, `IX_ITV_NEW_TYPE_RPT_04`, `IX_ITV_EXP_APLCNT_ATCH_02` | 다시 시도할 줄을 찾는 주기 작업용으로 보인다. 그 쿼리는 JPA 쪽이라 매퍼에 없다(코드 확인은 하지 않았다) |
| 지원자 번호로 찾는 인덱스 | `IX_ITV_EXP_PRE_RPT_01 (APLCNT_NO)`, `IX_ITV_EXP_QST_MST_01 (APLCNT_NO, AGENT_ID)` | 지원자 한 명의 리포트 · 질문 묶음을 읽는 길로 보인다. 한 표 조회라 JPA 쪽이다(코드 확인은 하지 않았다) |

실제로 안 쓰이는 인덱스를 찾으려면 운영 DB 의 인덱스 사용 기록이 있어야 한다. 이 검토로는 말할 수 없다.

## 5. 다음에 확인하면 좋은 것

1. 운영 또는 개발 Oracle 에서 3.1절 세 후보와 3.4절 쿼리의 실행 계획 · 표의 줄 수.
2. `IX_ITV_EXP_APLCNT_ATCH_01` 이 따로 있어야 하는 까닭이 있는지(backend 담당).
3. JPA repository 의 조회 쿼리 전체를 같은 방법으로 넣어 다시 돌리기 — 이번에는 매퍼만 넣었다.
4. `design-constraints.sql` 에만 있는 인덱스 4개가 운영 DB 에 실제로 만들어져 있는지([schema-review.md](schema-review.md) 6장 3번).
