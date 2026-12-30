// 경력: 가져오기 · 첨부파일 · 사전 리포트와 질문 · 일정 · AI 리포트
const E = '/experienced', A = `${E}/applicants/{applicantId}`;
const DETAIL = `GET ${A}`;
module.exports = [
  { divider: '채용 담당자: 경력', no: '3', sub: '가져오기 → 첨부파일 → 질문 → 일정 → AI 리포트' },

  // ───────── EX-01 가져오기 ─────────
  { id: 'EX-01', flow: 'ex', cur: 0, base: E, files: ['features/experienced/ExperiencedPage.vue', 'features/experienced/ApplicantsTab.vue', 'lib/question-check.js'],
    f: [
      [null, '화면 열기', '가져온 상태와 목록을 함께 읽는다. 탭은 주소의 tab 값으로 가른다', `GET ${E}/applicant-sync\nGET ${E}/applicants`],
      [2, '지원자 정보 가져오기', '지원자와 면접 일정을 받는다. 가져오는 중이면 단추를 잠그고 3초마다 상태를 다시 읽는다', `POST ${E}/applicant-sync`],
      [3, '요약 줄', '거르기 전 전체의 수다(questionSummary · briefSummary · attachmentSummary · interviewKinds)'],
      [4, 'n명 다시 추출', '확인이 필요한 첨부파일이 있을 때만 보인다. EX-03 창을 연다'],
      [5, '마지막 결과', '받은 수 · 새로 받음 · 수정됨 · 건너뜀 · 일정 수 · 숨긴 지원자 수를 적는다. 실패했으면 까닭을 적는다'],
      [6, '고르기 · 검색', '유형(유형 없음은 NONE) · 지원부서 · 리포트 상태, 이름 · 지원자ID. 한 쪽은 50명이다', `GET ${E}/applicants`],
      [7, '지원자 줄', '누르면 상세(EX-02)를 연다. "상세 보기"는 질문 · 일정 탭으로 간다', DETAIL],
    ],
    ui: ['만드는 중 · 추출 중인 지원자가 있으면 15초마다 목록을 다시 읽는다. 브라우저 탭이 가려지면 쉰다.', '늦게 온 앞 요청의 답은 버린다(listSeq).', '글로벌인재채용이 여는 주소는 applicant · kind 값으로 상세를 바로 연다. 주소에 이름은 싣지 않는다.', 'NEW 는 처음 받은 날과 그다음 날까지, 자물쇠는 마지막 면접일이 지난 지원자(closed)에 붙는다.'],
    apis: [
      { api: `POST ${E}/applicant-sync`, what: '지금 가져오기. 보내는 값은 없고, 끝난 뒤 GET 과 같은 모양을 준다', res: [
        ['lastSync', '지원자를 마지막으로 성공해 받은 기록: at · by · applicants · added · updated · skipped · untyped · attachments · kept'],
        ['lastScheduleSync', '일정을 마지막으로 성공해 받은 기록: at · by · interviews · scheduleAlerts(맞추지 못한 일정 수)'],
        ['lastFailure', '마지막 받기가 실패했을 때: kind · at · by · reason'], ['running', '지금 가져오는 중인가'], ['untypedCount · hiddenCount', '유형 없음 · 숨긴 지원자 수'],
      ] },
      { api: `GET ${E}/applicants`, what: '지원자 · 질문 목록(EX-04 와 같이 쓴다)', req: [
        ['q', '', '이름 · 지원자ID 에 든 글'], ['applicantType', '', 'PHD · CAREER · CAREER_PHD · CAREER_MASTER · NONE'], ['applyDeptName', '', '지원부서 이름이 정확히 같은 것'],
        ['briefState', '', 'READY · RUNNING · FAILED · NONE · NOT_READY(READY 가 아닌 모두)'], ['questionState', '', 'OK · CHECK. interviewType 을 주면 그 면접 종류의 것'], ['page · size', '', '쪽'],
      ], res: [
        ['items[]', '지원자 한 줄. closed · isNew · briefState · scheduleState(ALL · PARTIAL · NONE) · attachments · questions[] · questionState'],
        ['interviewKinds[]', '면접 종류마다의 수: ok · check · running · scheduled · regenTargets'], ['briefSummary · questionSummary · attachmentSummary', '요약 줄의 수'], ['applyDepts[]', '고를 지원부서 이름'],
      ] },
    ],
    steps: [
      { t: '가져오기(지원자와 일정은 기록 · 트랜잭션이 따로)', rows: [
        ['HR면접 만들기를 일정 받기가 끝날 때까지 미룬다', 'ExpAutoGeneration.holdForSchedules'],
        ['기록 줄을 넣는다. 이미 가져오는 중이면 멈춘다. 30분 넘게 끝나지 않은 줄은 실패로 돌린다', 'ExpImports.begin'],
        ['지원자를 읽는다. 처음에는 1년 전부터, 그 뒤에는 7일 전부터다. 마지막 성공이 더 오래됐으면 그때부터 읽는다', 'ExperiencedSyncService.since\nExperiencedSource.fetchApplicants'],
        ['비교하고 저장한다(아래 표)', 'ExpImporter.runApplicants'],
        ['지원자 받기가 실패해도 오늘부터의 일정을 받는다', 'ExperiencedSource.fetchInterviews\nExpImporter.runSchedules'],
        ['미뤄 둔 것을 다시 보고 만들기를 시작한다', 'ExpAutoGeneration.schedulesSettled'],
      ], note: ['매일 19시 30분에도 같은 일을 한다(ExpAutoSync.run). 서버를 켤 때 놓친 차례가 있으면 바로 돈다.'] },
      { t: '지원자 저장(한 트랜잭션)', rows: [
        ['채용담당자를 USERS 의 녹스아이디로 바꾼다. 없으면 멈춘다', 'ExpStore.resolveRecruiters'],
        ['바꾸지 않을 지원자를 가린다: 면접일이 지났거나 면접을 시작했다', 'ExpInterviewSchedules.frozenApplicants'],
        ['지원자 정보와 첨부파일 목록을 칸마다 비교한다. 기준일이 아니라 내용으로 가른다', 'ExpStore.same\nExpAttachments.sameFiles'],
        ['유형을 학력 · 근무경력으로 정한다. 채용 시스템의 유형은 받지 않는다', 'ExpTypes.decide'],
        ['없던 지원자는 넣는다. 달라진 지원자는 첨부파일 · 리포트 · 질문에 지움 표시를 하고 정보를 바꾼다', 'ExpStore.add\nExpStore.update'],
        ['첨부파일 목록을 받기 전(WAITING)으로 넣는다', 'ExpAttachments.add'],
        ['지원자마다의 결과와 건수를 적는다', 'ExpImportResult'],
        ['만들 수 있는 지원자의 리포트 · 질문을 시작한다', 'ExpAutoGeneration.ensure'],
      ], note: ['유형: 박사 졸업 + 근무경력은 CAREER_PHD, 석사 졸업 + 근무경력은 CAREER_MASTER, 근무경력만 있으면 CAREER, 박사 졸업만 있으면 PHD 다. 그 밖은 비워 둔다. 에이전트는 PHD · 빈 값이 신입박사(석사), 나머지 셋이 기업체를 쓴다(ExpTypes.agentType).'] },
    ],
    tables: [
      ['ITV_EXP_APLCNT_IMP', '받을 때마다', '지원자 · 일정 받기마다 한 줄. 상태와 건수, 실패 까닭'],
      ['ITV_EXP_APLCNT_IMP_RSLT', '지원자 받기', '지원자마다 NEW · UPDATED · EXISTS'],
      ['ITV_EXP_APLCNT_MST', '새로 · 수정', '넣기 · 고치기. 처음 받은 때(등록일)는 그대로 둔다'],
      ['ITV_EXP_APLCNT_EDU\nITV_EXP_APLCNT_WORK_CARR\nITV_EXP_APLCNT_RSCH_CARR\nITV_EXP_APLCNT_LANG_CERT\nITV_EXP_APLCNT_ACT\nITV_EXP_APLCNT_MOTV', '새로 · 수정', '그 지원자의 줄을 지우고 새로 넣는다'],
      ['ITV_EXP_APLCNT_ATCH\nITV_EXP_PRE_RPT\nITV_EXP_TYPE_RPT\nITV_EXP_QST_MST', '수정', '지움 표시. 만드는 중이던 줄은 실패로 닫아 늦은 결과를 버린다'],
    ],
    save: ['받은 값은 자르지 않는다. 우리 칸보다 길면 저장하지 않고 멈춘다(ExpRows.fit).', '이번에 오지 않은 지원자는 지우지 않는다.', '성별 · 국적은 저장하지 않는다(blind-columns). 병역은 저장만 하고 화면 · AI 에 주지 않는다.', '마지막 면접일에서 30일이 지난 지원자는 읽을 때 숨긴다(hide-days). 지우지 않는다.'],
    errors: [
      ['409', 'IMPORT_RUNNING', '이미 가져오는 중이다'], ['409', 'EXP_VALUE_TOO_LONG', '받은 값이 우리 칸보다 길다'], ['409', 'EXP_RECRUITER_NOT_FOUND', '채용담당자가 USERS(재직 · 휴직)에 없다'],
      ['409', 'EXP_VALUE_MISSING', '면접위원의 Knox ID 가 비었다'], ['409', 'EXP_INTERVIEWER_NOT_FOUND', '면접위원이 USERS(재직 · 휴직)에 없다'], ['502', 'EXP_SOURCE_FAILED', '채용 시스템에서 읽지 못했다'],
    ],
    check: ['테스트: ExperiencedImportTest · ExperiencedApiTest · ExpTypesTest · ExpAutoSyncLockTest · ExpApplicantListMixedDataTest', '사내에서 할 것: 채용 시스템을 연결한다. 뷰와 칸 이름을 맞추고 칸 크기를 비교한다(백엔드 docs/experienced-view.md). 운영에서 견본(fake)이면 서버가 뜨지 않는다.'] },

  // ───────── EX-02 상세 · 사전 리포트 ─────────
  { id: 'EX-02', flow: 'ex', cur: 2, base: E, files: ['components/ApplicantDetailDialog.vue', 'features/experienced/ApplicantsTab.vue(API 를 부르는 쪽)'],
    f: [
      [null, '창 열기', '목록 화면이 읽어 넘긴다. 창은 서버를 부르지 않는다', DETAIL],
      [7, '사전 리포트', '최종학력 · 총경력, 학력 · 경력 요약, 핵심 검증 사항, 면접 종류별 요약'],
      [[0.49, 0.29], '질문', '메인 질문과 예상 꼬리 질문을 읽기만 한다'],
      [4, '면접 종류 탭', '요약과 질문을 함께 바꾼다. 기술면접이 먼저다'],
      [3, '첨부파일 n', 'EX-02b 창을 연다'],
      [5, '다시 만들기', '확인을 받고 사전 리포트만 만든다. 질문은 그대로 둔다', `POST ${A}/pre-interview-report/regenerate`],
      [6, '질문 탭에서 보기', '질문 상세(EX-05)를 연다'],
      [1, '이전 · 다음', '목록의 차례대로 옮긴다', DETAIL],
    ],
    ui: ['briefInfo.status 가 RUNNING · PENDING · RETRY 면 단추 대신 "다시 만드는 중"을 보인다.', '지원자가 closed 이거나 briefInfo.locked 면 "잠김"을 보인다.', 'waitingFor 가 TECH 이면 "기술면접이 끝나면 만들어집니다"를 보인다.', '학력 · 경력 요약은 맨 위에 건수 한 줄(근무경력 · 연구경력. brief.history 의 이름표로 센다), 그 아래 받은 근무경력 · 연구경력 줄(brief.history)을 그대로 "이름(기간) : 한 일"로 보인다. AI 가 줄이지 않는다(2026-12-30). 학력 줄 · 이름표는 보이지 않고 기간은 2024.03~2025.12 꼴로 화면에서 바꾼다.', '면접 종류별 요약 자리에는 kindSummary.keyCareers[](핵심 이력)를, 핵심 검증 사항 자리에는 verificationItems[](검증해야 할 내용)를 그린다. 근거는 줄에 마우스를 올리면 뜬다. 둘 다 없는 리포트(다시 만들기 전의 것)는 전처럼 kindSummary.items[] 를 그린다.'],
    apis: [
      { api: DETAIL, what: '지원자 한 명. EX-02 · EX-02b · EX-05 가 같이 쓴다', req: [['personaId', '', '질문을 볼 질문 스타일. 없으면 기본 질문']], res: [
        ['applicant · brief', '지원자 줄, 최종학력 · 총경력 · 학력 · 경력'],
        ['briefInfo', 'status · generatedAt · regeneratedBy · attempts · nextRetryAt · showingPrevious · reason · changedAttachments · locked'],
        ['interviews[]', '면접 종류마다 하나: status · locked · reason · partialRunning · waitingFor · briefChanged'],
        ['interviews[].kindSummary', 'status · keyCareers[](핵심 이력: title · summary · evidence) · verificationItems[](검증해야 할 내용: issue · reason · priority · evidence) · items[](검증해야 할 내용을 옮겨 둔 것)'],
        ['… previousInterview', '끝난 기술면접 리포트의 요약: headline · strengths · concerns · nextRoundChecks'],
        ['interviews[].questions[]', '질문과 꼬리 질문(EX-05)'], ['attachments[]', '첨부파일(EX-02b)'],
      ] },
      { api: `POST ${A}/pre-interview-report/regenerate`, what: '사전 리포트만 다시 만들기를 접수한다. 응답은 위와 같다' },
    ],
    steps: [
      { t: '저절로 만들기(가져온 뒤 · 첨부파일이 끝난 뒤)', rows: [
        ['만들 수 있는지 본다: 마지막 면접일이 안 지났고, 첨부파일이 모두 끝났다(유형이 없어도 만든다)', 'ExpAutoGeneration.ensure'],
        ['공통 줄: 리포트가 쓴 첨부파일과 글의 회차만 적고 끝낸다. AI 를 부르지 않는다', 'ExpGeneration.executeReport\nExpGeneration.recordFiles'],
        ['공통이 끝나면 면접 종류마다 Agent 를 한 번 부른다(POST /experienced/pre_report). 지원자 번호 · 유형 · 면접 유형만 보내고, Agent 가 만드는 동안 지원자 자료 · JD · 질문 유형을 읽어 간다', 'ExpGeneration.executeKind\nExpGeneration.kindTarget\nExpAgentLookup.applicant'],
        ['받은 핵심 이력과 검증해야 할 내용을 그 면접 종류의 줄에 넣는다', 'ExpGeneration.saveKindItems'],
        ['둘이 끝나면 질문을 만든다(POST /experienced/pre_questions, 면접 종류마다 한 번). 앞의 것이 실패해도 만든다', 'ExpGeneration.executeSet\nExpGeneration.saveNewQuestions'],
        ['질문과 함께 온 질문 스타일별 글로 스타일 묶음도 바로 넣는다. 글이 다 오지 않은 스타일만 따로 만든다', 'ExpGeneration.startPersonaSets'],
        ['실패하면 5분 뒤 다시 한다. 3번까지 한다. 30분 넘게 멈춘 줄도 실패로 돌린다', 'ExpGeneration.sweep'],
      ], note: ['면접 일정이 없어도 만든다. Agent 는 트랜잭션 밖에서 부르고, 저장할 때 줄을 잠그고 읽어 지워졌으면 결과를 버린다.'] },
      { t: 'HR면접은 기술면접 뒤에', rows: [
        ['기술면접 일정이 맞춰져 있고, HR면접 일정이 아직 없거나 그보다 뒤면 기다린다. 기술면접을 시작하지 않은 채 끝 시각이 지나면 기다리지 않는다', 'ExpQuestions.waitingFor'],
        ['기술면접의 AI 리포트가 끝나면(실패 · 만들지 않음 포함) 시작한다', 'ExpReportWork.runOne →\nExpAutoGeneration.previousInterviewSettled'],
        ['질문이 없으면 새로 만든다. 이미 있으면 리포트가 있을 때만 면접 종류별 리포트부터 다시 만든다', 'ExpQuestions.submit'],
        ['기술면접 리포트의 요약만 싣는다. 대화와 사람 이름은 싣지 않는다. 사전 리포트도 질문도 Agent 가 읽어 가는 지원자 자료의 「앞선 기술면접 결과」 항목으로 간다(요청에는 싣지 않는다)', 'ExpAgentLookup.applicant\nExpPreviousInterviews.partsFor'],
      ], note: ['기다리는 것은 확인 필요로 세지 않는다. hr-after-job 을 끄면 한꺼번에 만든다.'] },
      { t: 'AI 에 보내는 지원자 정보', rows: [
        ['목록에 있는 항목만 싣는다. 이름 · 지원자ID · 학교명 · 병역 · 블라인드 항목은 목록에 없다', 'ApplicantSources.profile'],
        ['총 경력 · 최대 공백 · 졸업 후 경과는 서버가 계산해 넣는다. 12개월 이상은 "11년 8개월"로, 0 은 "없음"으로 넣는다', 'ExpCandidates.profile\nExpBrief.careerMonths\nApplicantSources.profile'],
        ['상태가 OK 인 첨부파일의 글만 「첨부파일.내용」에 싣는다', 'ExpStore.snapshot'],
        ['Y · N 값은 예 · 아니오(재직여부는 재직 중 · 퇴사)로 바꿔 넣는다', 'ApplicantSources.words'],
        ['모든 글에서 이름 · 학교명 · 연락처를 지원자 · 학교 · 연락처라는 말로 바꾼다(괄호 없음). 그 말만 남은 항목과 그래서 비게 된 줄은 넣지 않는다', 'ProfileMask.mask'],
        ['지원자와 사업부 · 대 · 중 · 소직무 코드가 모두 같은 JD 를 쓴다. 여럿이면 가장 늦게 고친 것이다. 사전 리포트도 질문도 Agent 가 읽어 간다', 'ExpAgentLookup.jobDescription\nExpJobDescriptions.find'],
      ], note: ['JD 는 면접 종류별 리포트(Agent 가 기술면접에만 쓴다)와 질문에 쓴다. JD 가 바뀌어도 이미 만든 것은 그대로다.', '성별 · 나이 · 가족 같은 말이 든 문장은 백엔드가 지원자 자료를 줄 때 가린다(BlindFilter.filter. 규칙은 resources/blind_rules.yml). AI 가 쓴 글은 따로 검사하지 않는다.'] },
    ],
    tables: [
      ['ITV_EXP_PRE_RPT', '만들 때마다', '공통 줄 한 줄 넣기(상태만 적는다). 끝나면 지금 쓰는 줄이 된다'],
      ['ITV_EXP_PRE_RPT_ATCH', '공통 리포트', '리포트가 쓴 첨부파일과 글의 회차'],
      ['ITV_EXP_TYPE_RPT', '면접 종류마다', 'CARR_SUMM(핵심 이력) · CHK_PNT(검증해야 할 내용) 채우기. SUMM_ITM 은 비운다'], ['ITV_EXP_JD_MST', '만들 때', '읽기'],
    ],
    errors: [['404', 'APPLICANT_NOT_FOUND', '지원자가 없거나 숨긴 지원자다'], ['409', 'BRIEF_LOCKED', '면접일이 지났거나 면접을 시작한 면접 종류가 있다'], ['409', 'BRIEF_RUNNING', '이미 만드는 중이다'], ['400', 'PERSONA_NOT_AVAILABLE', '쓰지 않는 질문 스타일이다']],
    check: ['테스트: ExpGenerationTest · ExpHrAfterJobTest · ExpBriefTest · ExpJobDescriptionsTest · ProfileMaskTest · BlindFilterTest · ApplicantSourcesTest', '남은 문제: 학교의 별칭 · 영문 줄임말, 집 주소, 다른 글자에 바로 붙은 두 글자 이름은 가리지 못한다(ProfileMask).', '사내에서 할 것: 먼저 만든 개인정보 정규식을 ProfileMask 에 더하기'] },

  // ───────── EX-02b · EX-03 첨부파일 ─────────
  { title: '첨부파일 확인하기', flow: 'ex', cur: 1, base: E,
    wins: [
      { id: 'EX-02b', name: '지원자 첨부파일', f: [
        ['파일 목록', '상태 · 글자 수 · 까닭을 보이고 글을 펴서 본다. 원본은 열 수 없다', DETAIL],
        ['다시 추출', '확인을 받고 그 파일만 다시 읽는다. 정상인 파일도 된다', `POST ${A}/attachments/re-extract`],
        ['잠김', '마지막 면접일이 지난 지원자면 단추 대신 보인다'],
        ['추출 중', '단추를 끈다. 목록의 15초 읽기로 끝난 것을 안다'],
      ] },
      { id: 'EX-03', name: '첨부파일 한꺼번에 다시 추출', f: [
        ['대상 수', '목록의 attachmentSummary.check 를 보인다'],
        ['다시 추출', '확인이 필요한 파일을 모두 접수한다', `POST ${E}/attachments/re-extract-check`],
        ['끝나면 알림', '추출이 끝나면 남은 확인 필요 수를 알린다', `GET ${E}/applicants`],
      ] },
    ],
    apis: [
      { api: `POST ${A}/attachments/re-extract`, what: '한 지원자의 첨부파일 다시 추출. 응답은 지원자 상세와 같다', req: [['seq', '', '파일 순번. 없으면 확인이 필요한 파일 모두']], res: [
        ['attachments[].status', '화면의 상태: OK · LOW · FAILED · RUNNING'], ['… extractionStatus', '저장한 상태. WAITING · DOWNLOAD_FAILED 까지 가른다'],
        ['kind · method', 'WORD · PPT · PDF · IMAGE · OTHER, TEXT · OCR'], ['text · chars · reason', '뽑은 글, 글자 수, 까닭'], ['round · reextractedBy', '회차, 다시 추출한 사람'], ['check · locked', '확인 필요, 잠김'],
      ] },
      { api: `POST ${E}/attachments/re-extract-check`, what: '확인이 필요한 파일 모두 다시 추출', res: [['applicants · files', '접수한 지원자 수 · 파일 수']] },
    ],
    steps: [
      { t: '파일 하나 받기 · 추출', rows: [
        ['가져가기: 조건부 UPDATE 로 한 서버만 돌린다', 'ExpAttachments.claim'],
        ['원본이 없으면 채용 시스템에서 파일 키로 받는다', 'ExperiencedSource.openAttachment'],
        ['파일 저장소에 둔다. DB 에는 저장 위치만 적는다', 'AttachmentStore.put'],
        ['글을 뽑는다. 문서는 TEXT, 그림은 OCR 이다', 'AttachmentExtractor.extract'],
        ['50자(low-chars)보다 적으면 LOW, 못 뽑으면 FAILED 로 적는다', 'ExpAttachments.apply'],
        ['그 지원자의 파일이 모두 끝났으면 리포트 · 질문을 본다', 'ExpAutoGeneration.attachmentsSettled'],
      ], note: ['워드(doc · docx) · PPT · PDF · 그림(jpg · jpeg · png)만 읽는다. HWP 등은 FAILED 다.', '서버가 멈춰 30분 넘게 남은 파일은 5분마다 정리한다(ExpExtractRecovery.sweep).'] },
      { t: '다시 추출', rows: [
        ['회차를 1 올리고 다시 읽는다. 원본이 없으면 받기부터 한다', 'ExpAttachments.start'],
        ['실패했거나, 정상이던 글이 LOW 가 되면 앞의 글을 그대로 둔다', 'ExpAttachments.keepText'],
        ['글이 달라졌을 때만 글의 회차(textRound)를 바꾼다', 'ExpAttachments.apply'],
        ['리포트가 쓴 첨부파일과 지금 것이 다르면 리포트와 질문을 다시 만든다', 'ExpGeneration.signature\nExpAutoGeneration.remakeChanged'],
      ], note: ['면접 종류 하나라도 잠겼으면 리포트와 질문은 그대로 둔다. 만드는 중이면 끝난 뒤 다시 견준다(ExpAutoGeneration.generationSettled).'] },
    ],
    tables: [['ITV_EXP_APLCNT_ATCH', '가져올 때 · 추출할 때', '목록 넣기, 상태 · 글 · 회차 · 저장 위치 고치기'], ['ITV_EXP_PRE_RPT_ATCH', '다시 추출한 뒤', '읽기. 리포트가 쓴 글과 견준다']],
    errors: [['404', 'ATTACHMENT_NOT_FOUND', '그 순번의 파일이 없다'], ['409', 'APPLICANT_CLOSED', '마지막 면접일이 지났다'], ['409', 'EXTRACT_RUNNING', '이미 추출 중이다'], ['409', 'EXTRACT_NOTHING', '다시 추출할 파일이 없다']],
    check: ['테스트: ExperiencedApiTest · ExpExtractStuckTest · ExpGenerationTest', '사내에서 할 것: 실제 추출기(AttachmentExtractor)를 옮겨 온다. 레포에는 견본(FakeAttachmentExtractor)만 있다. 서버가 둘이면 attachment-dir 을 공유 폴더로 둔다.'] },

  // ───────── EX-04 질문 목록 ─────────
  { id: 'EX-04', flow: 'ex', cur: 3, base: E, files: ['features/experienced/ApplicantsTab.vue', 'lib/question-check.js'],
    f: [
      [2, '면접 종류 탭', '주소의 kind 값으로 둔다. 확인할 것이 있으면 빨간 점을 붙인다'],
      [3, '요약 카드', '고른 면접 종류의 interviewKinds 값이다'],
      [1, 'n명 다시 만들기', 'regenTargets 가 0보다 클 때만 보인다. 만든 적이 없는 것뿐이면 "만들기"라고 쓴다', `POST ${E}/questions/regenerate-check`],
      [4, '고르기 · 검색', '유형 · 지원부서 · 질문 상태(OK · CHECK), 이름 · 지원자ID', `GET ${E}/applicants`],
      [5, '질문 상태 · 질문 수', '질문 수는 count / target 이다. 기다리는 HR면접은 "기술면접 뒤"로 보인다'],
      [6, '확인할 내용', 'questions[].reason 을 그대로 보인다. 확인 필요 줄은 왼쪽에 빨간 선을 긋는다'],
      [7, '지원자 줄', '질문 상세(EX-05)를 연다', DETAIL],
    ],
    ui: ['그 유형에 없는 면접 종류는 "해당 없음"으로 보인다.', '만드는 중이면 15초마다 다시 읽고, 끝나면 남은 확인 필요 수를 알린다.', '신입과 달리 예약은 없다. 누르면 바로 접수한다.'],
    apis: [
      { api: `POST ${E}/questions/regenerate-check`, what: '확인이 필요한 질문 모두 다시 만들기', req: [['interviewType', '', 'TECH · HR. 화면은 늘 보낸다. 없으면 모든 면접 종류']], res: [['applicants · sets', '접수한 지원자 수 · 묶음 수'], ['interviewType', '받은 면접 종류']] },
      { api: `GET ${E}/applicants`, what: '목록 응답 가운데 질문에 쓰는 값(나머지는 EX-01)', res: [
        ['questions[].status', 'OK · SHORT(개수 부족) · FALLBACK(대체 질문) · FAILED · NONE(만들기 전) · RUNNING · RETRY · SKIPPED(쓰지 않는 면접 종류)'],
        ['questions[].check', '확인 필요. SHORT · FALLBACK · FAILED · NONE 이고, 잠기지 않았고, 쓰는 면접 종류이고, 기다리지 않는다'],
        ['questions[].waitingFor', 'TECH 이면 기술면접을 기다린다'], ['questions[].locked', '면접일 다음 날부터, 또는 면접을 시작했다'],
      ] },
    ],
    steps: [{ t: '확인 필요 다시 만들기(접수는 한 트랜잭션)', rows: [
      ['대상을 고른다: 확인 필요이고, 만들 수 있고, 만드는 중이 아니다. 목록의 regenTargets 와 같은 규칙이다', 'ExperiencedApplicantService.regenTarget'],
      ['질문 묶음을 만드는 중(RUNNING)으로 넣는다', 'ExpGeneration.startDefault'],
      ['그 면접 종류의 리포트를 새로 만든다. 공통 리포트는 쓸 것이 없을 때만 만든다', 'ExpGeneration.ensureKind'],
      ['커밋한 뒤 리포트, 질문 차례로 돈다(EX-02 의 처리 순서)', 'ExpGenerationRunner.runKind\nExpGenerationRunner.runSet'],
      ['결과를 정한다: 대체 질문이 섞이면 FALLBACK, 모자라면 SHORT 다', 'ExpGeneration.finish'],
    ] }],
    tables: [['ITV_EXP_QST_MST', '접수 · 끝', '새 묶음 넣기. 다 만들면 앞 묶음 대신 지금 쓰는 묶음이 된다'], ['ITV_EXP_QST_DTL', '저장', '질문 · 예상 꼬리 질문 넣기'], ['ITV_EXP_TYPE_RPT', '접수', '면접 종류별 리포트 한 줄 넣기']],
    errors: [['400', 'VALIDATION', '경력에 없는 면접 종류다'], ['409', 'QUESTION_NOTHING', '다시 만들 질문이 없다']],
    check: ['테스트: ExpGenerationTest · ExpQuestionCountParityTest · ExpApplicantListMixedDataTest', '실패해도 앞에 만든 질문이 있으면 그 질문을 보인다(showingPrevious).'] },

  // ───────── EX-05 질문 상세 ─────────
  { id: 'EX-05', flow: 'ex', cur: 3, base: E, files: ['components/ApplicantQuestionDialog.vue', 'features/experienced/ApplicantsTab.vue(API 를 부르는 쪽)'],
    f: [
      [6, '질문 고르기', '질문을 고르면 그 꼬리 질문도 함께 고른다. 꼬리 질문만 고를 수도 있다'],
      [[0.952, 0.36], '선정 근거', '펼치면 선정 근거(없는 질문은 확인할 점) · 우선순위 · 첫 질문 지수 · 평가 가이드를 보인다. 예상 답변 유형은 값이 있을 때만'],
      [7, '다시 만들기', '왼쪽은 사전 리포트, 오른쪽은 질문이다. 고른 것이 있으면 "고른 질문 n개 다시 만들기"가 된다', `POST ${A}/pre-interview-report/regenerate\nPOST ${A}/questions/regenerate`],
      [4, '질문 스타일', '그 스타일의 묶음을 읽어 보인다. 만드는 중 · 실패도 표시한다', DETAIL],
      [5, '정렬', '우선순위 · 첫 질문 지수(firstScore). 화면에서만 바꾼다'],
      [1, '면접 종류 탭', '기술면접 · HR면접. 잠김은 면접 종류마다 다르다'],
      [2, '이전 · 다음', '목록의 차례대로 옮긴다', DETAIL],
    ],
    ui: ['아무것도 고르지 않았을 때: 확인 필요이거나 질문이 없으면 통째로 다시 만들고, 정상이면 모든 질문을 고른 것으로 보낸다.', '질문이 없으면 "질문 만들기"다. 비어 있는 다른 면접 종류도 이어서 만든다. 기술면접을 기다리는 것은 뺀다.', '409 QUESTION_CHANGED 를 받으면 상세를 새로 읽는다.', 'briefChanged 면 사전 리포트가 바뀌었다고 알린다.'],
    apis: [
      { api: `POST ${A}/questions/regenerate`, what: '질문 다시 만들기를 접수한다. 응답은 지원자 상세(EX-02)와 같다', req: [
        ['interviewType', '', '면접 종류. 없으면 확인이 필요한 면접 종류 모두'], ['questionIds[]', '', '고른 것. 질문은 질문 id, 꼬리 질문은 "질문 id#f순번"(0부터). 있으면 interviewType 도 꼭 보낸다'],
      ], res: [
        ['questions[]', 'id · text · typeName · priority · firstScore · fallback · rationale(선정 근거)'], ['questions[].followUps[]', '예상 꼬리 질문'], ['questions[].checkPoint', '같은 질문 유형의 검증해야 할 내용(title · detail)'],
        ['answerTypes[] · guide[]', '예상 답변 유형(새 Agent 가 만든 질문은 빈 목록) · 평가 가이드'], ['regenerated · followRegenerated[]', '고른 것만 다시 만든 묶음에서 새로 만든 것'], ['personas[] · note', '질문 스타일의 state(READY · RUNNING · FAILED · NONE), 질문이 없는 까닭'],
      ] },
    ],
    steps: [
      { t: '고른 질문만 다시 만들기', rows: [
        ['지금 쓰는 묶음에 고른 질문이 모두 있는지 본다', 'ExperiencedApplicantService.regeneratePicked\nExpQuestions.validPicks'],
        ['범위가 SELECTED 인 새 묶음을 만드는 중으로 넣고 바로 답한다. 앞 질문은 그대로 보인다(partialRunning)', 'ExpGeneration.regenerateSelectedDefault'],
        ['고른 것마다 새 Agent 를 하나씩 부른다(질문 · 예상 꼬리 질문). 지금 질문 전체를 함께 보내 겹치지 않게 한다', 'ExpGeneration.executeSelected\nExpGeneration.redo'],
        ['새 묶음에 넣는다. 고르지 않은 질문 · 만들지 못한 것은 앞 묶음에서 옮겨 적는다. 질문 유형 · 순서는 그대로다', 'ExpGeneration.saveSelected'],
        ['하나도 만들지 못하면 실패로 적고 앞 질문을 그대로 쓴다. 다시 시도하지 않는다', 'ExpGeneration.failSelected'],
      ], note: ['고른 질문 id 는 메모리에만 있다. 서버가 멈추면 12분 뒤 실패로 돌린다(selected-stale-minutes).'] },
      { t: '질문 만들기의 내용', rows: [
        ['질문 전체: 새 Agent 가 지원자 정보 · 질문 유형 · JD 를 읽어 만든다. 선정 근거 · 평가 가이드 · 첫 질문 지수(점수만 저장)가 함께 온다', 'ExpGeneration.prepare\nExpGeneration.addNew'],
        ['고른 질문만: 새 Agent 가 그 질문 하나를 다시 만든다. 선정 근거 · 예상 꼬리 질문 · 평가 가이드 · 첫 질문 지수가 새로 온다', 'ExpGeneration.redo\nExpGeneration.addNew'],
        ['예상 꼬리 질문은 면접 AI 사용 여부와 상관없이 함께 만든다(에이전트의 예상 꼬리 질문 수까지)', 'ExpGeneration.addNew'],
        ['기본 질문을 저장하며 함께 온 글로 질문 스타일 묶음을 넣는다. 글이 오지 않은 질문 스타일과 나중에 켠 것은 스타일별 글만 만드는 호출 한 번으로 채운다', 'ExpGeneration.startPersonaSets\nExpGeneration.runPersona'],
      ] },
    ],
    tables: [['ITV_EXP_QST_MST', '접수 · 끝', '새 묶음 넣기. 까닭 MANUAL, 고른 것이면 범위 SELECTED'], ['ITV_EXP_QST_DTL', '저장', '새 질문과 옮겨 적은 질문 넣기']],
    save: ['잠김은 면접일 다음 날부터다. 면접을 시작했으면 당일에도 잠긴다.', '다시 만들어도 앞 묶음은 지우지 않는다.', '사람이 누른 만들기는 HR면접이라도 기술면접을 기다리지 않는다.'],
    errors: [['400', 'VALIDATION', '면접 종류가 없거나 틀렸다'], ['409', 'QUESTION_LOCKED', '면접일이 지났거나 면접을 시작했다'], ['409', 'QUESTION_NO_AGENT', '쓰지 않는 면접 종류다'], ['409', 'QUESTION_RUNNING', '이미 만드는 중이다'], ['409', 'QUESTION_CHANGED', '고른 질문이 지금 질문에 없다'], ['409', 'QUESTION_NOTHING', '면접 종류를 안 줬고 다시 만들 것이 없다']],
    check: ['테스트: ExpGenerationTest · ExpRetryClaimTest · ExpLateResultTest', '"모두 다시 만들기"와 EX-04 의 단추는 다르다. 여기서는 쓸 수 있는 면접 종류별 리포트가 있으면 그대로 쓴다.'] },

  // ───────── EX-06 일정 ─────────
  { id: 'EX-06', flow: 'ex', cur: 4, base: E, files: ['features/experienced/ScheduleTab.vue'],
    f: [
      [null, '화면 열기', '오늘을 고른다. 오늘 면접이 없으면 다음 면접일, 그것도 없으면 마지막 면접일이다', `GET ${E}/schedule`],
      [4, '검색 · 면접일 탭', '탭은 days 다. 검색어는 탭에도 걸린다', `GET ${E}/schedule`],
      [5, '일정 줄', '시각 순. 참석한 면접위원에는 체크를 붙인다(attended)'],
      [6, '상태', '예정 · 진행 중 · 완료. 끝 시각이 지났는데 열리지 않았으면 "지남 · 열리지 않음"이다'],
      [1, '손볼 것', '일정이 없는 지원자, 맞추지 못한 일정의 수'],
      [7, '일정이 없는 지원자', '8명까지 보이고, 넘으면 "모두 보기"로 편다'],
      [3, '가져온 일정', '마지막 받기의 건수와 면접 종류마다의 수, 면접위원 수'],
    ],
    ui: ['보기만 한다. 고치려면 채용 시스템에서 고친 뒤 다시 가져온다.', 'matchStatus 가 MATCHED 가 아니면 까닭 배지를 붙인다. 이런 일정은 면접위원에게 보이지 않는다.'],
    apis: [{ api: `GET ${E}/schedule`, what: '면접 일정', req: [['q', '', '이름 · 지원자ID'], ['date', '', '하루. from · to 로 기간을 줄 수도 있다'], ['page · size', '', '화면은 100줄씩 읽는다']], res: [
      ['items[]', 'interviewId · applicant · interviewTypeName · date · startTime · endTime · room · interviewers[]'], ['items[].status', 'SCHEDULED · IN_PROGRESS · DONE. 면접 방의 상태다'],
      ['items[].matchStatus', 'MATCHED · NO_APPLICANT · NO_TYPE · UNKNOWN_KIND · DUPLICATE'], ['items[].kindMissing', '맞는 면접 종류가 없거나 쓰지 않는다'],
      ['days[]', '날짜마다의 건수. 검색어만 건다'], ['byType · interviewerCount', '면접 종류마다의 수, 면접위원 수(전체)'], ['unscheduled[]', '일정이 하나도 없는 지원자'], ['lastScheduleSync', '마지막 일정 받기'],
    ] }],
    steps: [{ t: '일정 받기(한 트랜잭션. EX-01 의 가져오기 안)', rows: [
      ['바꾸지 않을 일정을 가린다: 면접일이 지났거나 면접을 시작했다', 'ExpInterviewSchedules.refresh'],
      ['꼭 있어야 할 값이 빈 줄과 겹친 면접ID 는 건너뛴다', 'ExpInterviewSchedules.refresh'],
      ['다시 등록된 면접을 가린다(아래 글)', 'ExpInterviewSchedules.refresh'],
      ['새 줄은 넣고 바뀐 줄은 고친다. 오지 않은 줄은 지움 표시를 한다', 'ExpInterviewSchedules.refresh'],
      ['지원자 유형과 면접 종류 코드로 에이전트를 맞춘다. 같은 지원자 · 같은 종류가 둘이면 빠른 것만 쓴다', 'ExpInterviewSchedules.match'],
      ['면접위원을 USERS(재직 · 휴직)에서 찾는다. 한 명이라도 없으면 모두 저장하지 않는다', 'PersonDirectory.resolveAll'],
      ['빠진 면접위원은 지우고 새 사람만 넣는다. 남은 사람의 참석은 그대로다', 'ExpInterviewSchedules.refresh'],
      ['면접 날짜가 바뀐 일정은 참석을 비운다', 'clearAttendance'],
    ], note: ['진행한 면접(방을 시작했거나 참석한 사람이 있다)이 있으면 같은 지원자 · 같은 종류의 새 일정은 받지 않는다.', '진행하지 않고 시각이 지난 일정은 뒤에 잡힌 일정이 오면 지움 표시를 한다. 같은 면접ID 로 날짜만 바뀌어 오면 그 날짜로 고친다.'] }],
    tables: [['ITV_EXP_INTV_SCHD', '일정 받기', '넣기 · 고치기 · 지움 표시. INTV_ID 는 우리 면접 키, SCHD_NO 는 채용 시스템의 면접ID'], ['ITV_EXP_INTV_SCHD_INTVR', '일정 받기', '넣기 · 지우기. USR_ID 는 USERS 의 녹스아이디'], ['ITV_EXP_INTV_SESS', '화면', '읽기. 상태를 정한다']],
    save: ['면접위원의 이름 · 부서는 저장하지 않고 USERS 에서 읽는다.', '지원자가 아직 없는 일정도 저장한다(NO_APPLICANT). 지원자가 들어온 뒤의 일정 받기에서 잇는다.'],
    check: ['테스트: ExpInterviewSchedulesTest · ExpScheduleListMixedDataTest · ExpScheduleKindNameTest · ExpInterviewKeyTest', '오류 코드는 EX-01 에 모았다.', '사내에서 할 것: 처음 들여올 때 지난 일정도 받으려면 schedule-past-days 를 늘린다.'] },

  // ───────── EX-07 AI 리포트 목록 ─────────
  { id: 'EX-07', flow: 'ex', cur: 8, base: E, files: ['features/experienced/ReportTab.vue'],
    f: [
      [null, '화면 열기', '끝난 면접을 늦게 끝난 것부터 50줄씩 읽는다. 진행 중이 있으면 5초마다 다시 읽는다', `GET ${E}/reports`],
      [1, '확인 필요', 'counts.check. 누르면 그것만 거른다'],
      [2, '숫자 줄', 'counts 의 ended · reportDone · mailDone · running. 거르기 전 전체다'],
      [3, '검색 · 상태', '이름 · 지원자ID, CHECK · RUNNING · DONE', `GET ${E}/reports`],
      [5, 'AI 리포트', '기다림 · 만드는 중 · 다시 시도(다음 때) · 완료 · 실패 · 만들지 않음'],
      [6, '메일 발송', '보낸 수 / 면접위원 수. 실패 · 다시 시도 수를 함께 보인다'],
      [7, '면접 줄', 'AI 리포트 창(EX-08)을 연다'],
    ],
    ui: ['다시 만들기 · 다시 보내기 단추는 없다.', '면접위원이 "면접 종료"를 누른 면접만 나온다.'],
    apis: [{ api: `GET ${E}/reports`, what: '끝난 면접의 리포트 · 메일 상태', req: [['q · state', '', '검색어, CHECK · RUNNING · DONE · SKIPPED'], ['page · size', '', '쪽']], res: [
      ['items[].state', 'SKIPPED: 리포트를 만들지 않는다. CHECK: 리포트가 끝내 실패했거나 실패한 메일이 있다. DONE: 만들었고, 메일을 보내는 설정이면 모두 보냈다. RUNNING: 그 밖'],
      ['items[].report', 'status · attempts · maxAttempts · nextRetryAt · doneAt · error · skipReason'], ['items[].mail', 'total · sent · failed · retrying'], ['counts', 'ended · reportDone · mailDone · running · check · skipped'],
    ] }],
    steps: [
      { t: '면접이 끝난 뒤 AI 리포트', rows: [
        ['면접 종료와 같은 트랜잭션에서 기다림(PENDING) 줄을 넣는다. 만들지 않는 면접이면 SKIPPED 와 까닭을 적는다', 'ExpReportWork.ended'],
        ['커밋한 뒤 바로 가져간다. 놓치면 30초마다 찾는다', 'ExpReportWork.runOne\nExpReportWork.poll'],
        ['Agent 에 면접 키만 보내 리포트를 맡기고(POST /experienced/evaluation_report), 끝날 때까지 5초마다 묻는다', 'HttpAgentClient.createReport'],
        ['Agent: 녹음 전체를 다시 받아 적고, 화자를 나눈 뒤 리포트를 쓴다', 'app/graphs/experienced/evaluation_report.py'],
        ['받은 것을 저장할 모양으로 옮긴다: 항목별 정리와 핵심 검증 사항 결과', 'ExpReportWork.contentOf'],
        ['다시 받아 적은 대화 · 리포트 · 면접위원마다의 메일 줄을 한 트랜잭션으로 넣는다', 'ExpReportWork.saveDialogue\nExpMailWork.request'],
        ['기술면접이면 기다리던 HR면접의 리포트 · 질문을 시작한다', 'ExpAutoGeneration.previousInterviewSettled'],
      ], note: ['실패하면 5분 뒤 다시 한다. 3번 실패하면 FAILED 다. 30분 넘게 멈춘 줄도 실패로 돌린다.', '녹음이 없거나(AUDIO_NOT_FOUND) 말소리가 없으면(EMPTY_TRANSCRIPT) 다시 시도하지 않고 바로 FAILED 다.', '늦게 끝난 앞 시도의 결과는 가져간 때가 달라 버린다.', '만들지 않는 까닭: NO_AGENT(맞는 면접 종류 없음) · AGENT_OFF(쓰지 않음) · LIVE_OFF(면접 AI 를 쓰지 않음)'] },
      { t: '메일 보내기(30초마다)', rows: [
        ['보낼 줄을 하나씩 가져간다', 'ExpMailWork.runOnce'], ['받는 사람의 주소를 그때 USERS 에서 읽는다', 'PersonDirectory.findStored'],
        ['본문에 핵심 검증 사항 결과(근거가 된 말 포함) · 항목별 정리 · 어느 말로 만들었는지를 넣는다', 'ExpMailWork.body'], ['보내고 결과를 적는다. 실패하면 5분 뒤 다시 하고 3번까지 한다', 'ExpMailWork.finish'],
      ] },
    ],
    tables: [['ITV_EXP_INTV_RPT', '면접 종료 · 만들기', '면접마다 한 줄. 상태 · 시도 수 · 내용'], ['ITV_EXP_MAIL_SEND', '리포트 저장 · 보내기', '면접 × 면접위원마다 한 줄']],
    save: ['리포트는 한 번만 만든다. 녹음 전체를 다시 받아 적은 말로 쓰고, 저장되면 바로 메일을 보낸다(2026-12-30).', 'app.mail.mode 가 off(기본)면 메일 줄을 넣지 않는다.'],
    check: ['테스트: ExpWorkRetryTest · ExpReportListMixedDataTest · ExperiencedRoomFlowTest', '남은 문제: 메일 설정이 꺼져 있으면 state 는 DONE 이어도 mailDone 에 세지 않아 "메일 발송 완료"가 0이다. 면접위원이 없는 면접은 반대로 완료로 센다(ExperiencedScheduleService.reportsFrom).', '사내에서 할 것: 사내 메일을 연결하고(KnoxMailSender) MAIL_MODE 를 켠다.'] },

  // ───────── EX-08 AI 리포트 창 ─────────
  { id: 'EX-08', flow: 'ex', cur: 8, base: E, files: ['features/experienced/ReportDialog.vue', 'components/AiReportView.vue'],
    f: [
      [null, '창 열기', '상태가 RUNNING 이면 3초마다 다시 읽는다. 처음 읽기에 실패하면 알리고 닫는다', `GET ${E}/reports/{interviewId}`],
      [5, 'AI 리포트', '핵심 검증 사항 결과 · 항목별 정리와 근거가 된 말. 한 줄 요약 · 전체 의견은 2026-12-30 앞에 만든 리포트에만 있다'],
      [2, '면접 종료', '끝난 때와 예정 시각'],
      [3, 'AI 리포트 단계', '상태 · 만든 때 · 시도 수'],
      [4, '메일 발송 단계', '보낸 수 / 면접위원 수, 실패 · 다시 시도 수'],
      [6, '메일 발송 목록', '면접위원마다 상태 · 보낸 때 · 실패 까닭 · 다음 시도 때'],
    ],
    apis: [{ api: `GET ${E}/reports/{interviewId}`, what: '끝난 면접 한 건. interviewId 는 우리 면접 키다', res: [
      ['report.content', 'items[](name · description · good · weak · quote · unknown) · checks[] · basis. headline · overall 은 앞에 만든 리포트에만 있고 새 리포트는 비어 있다'], ['content.checks[]', 'title · typeName · status(CONFIRMED · PARTIAL · 그 밖은 확인 안 됨) · quote. finding 은 앞에 만든 리포트에만 있다'],
      ['content.basis', 'interviewers · questions · asked. 리포트의 바탕이 된 수'], ['mails[]', 'name · department · knoxId · status · attempts · doneAt · error · nextRetryAt · skipReason'], ['state · report · mail', 'EX-07 과 같다'],
    ] }],
    steps: [{ t: '한 건 읽기', rows: [
      ['그 면접의 지원자만 읽는다', 'ExpStore.forInterview'], ['리포트 · 메일 줄로 상태를 정한다. 목록과 같은 코드다', 'ExperiencedScheduleService.workOf'], ['다 만든 리포트만 내용을 싣는다', 'ExperiencedScheduleService.reportOf'],
    ] }],
    tables: [['ITV_EXP_INTV_RPT\nITV_EXP_MAIL_SEND\nITV_EXP_INTV_SCHD_INTVR', '창 열기', '읽기']],
    save: ['점수 · 등급 · 합격 여부는 만들지도 보이지도 않는다.', '면접 대화 전문은 싣지 않는다. 근거가 된 말만 보인다.'],
    errors: [['404', 'EXP_REPORT_NOT_FOUND', '끝난 면접이 아니거나 없다']],
    check: ['테스트: ExperiencedOneInterviewReadTest · ExperiencedApiTest', '리포트를 만드는 차례는 EX-07 참고.', '남은 문제: 메일 설정이 꺼져 있어도(skipReason MAIL_OFF) "리포트를 만들지 않는 면접이라 보내지 않습니다"로 보인다(features/experienced/ReportDialog.vue).'] },
];
