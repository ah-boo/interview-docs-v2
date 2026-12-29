// 신입: 질문 목록 · 질문 상세 · 다시 만들기 · 질문 엑셀 · 면접 일정
const S = '/new-grad/seasons/{seasonId}', G = `${S}/schedule/groups/{interviewType}/{code}`, A = `${S}/applicants/{applicantNo}`, PLAN = `${S}/questions/regenerate-plan`;
module.exports = [
  // 자리: 1 다시 만들기, 2 엑셀, 3 면접 종류, 4 요약 줄, 5 고르기 · 검색, 6 질문 수, 7 지원자 줄
  { id: 'NG-07', flow: 'ng', cur: 3, base: S, files: ['features/newgrad/ApplicantsTab.vue(지원자 탭과 같이 쓴다)', 'components/QuestionKindStats.vue', 'lib/question-check.js'],
    f: [
      [null, '목록 읽기', '지원자 목록과 같은 API 를 쓴다. 50명씩 읽고, 늦게 온 앞의 답은 버린다', `GET ${S}/applicants\nGET ${PLAN}`],
      [3, '면접 종류 바꾸기', '기술면접(JOB)이 먼저다. 주소의 kind 에 남기고 첫 쪽으로 돌아간다'],
      [4, '상태 요약', '고른 면접 종류의 interviewKinds 한 줄로 그린다. 따로 읽지 않는다'],
      [1, '질문 n명 다시 만들기', 'n 은 regenTargets 다. 0이거나 마감한 시즌이면 단추가 없다. 누르면 NG-09 창', `POST ${S}/questions/regenerate-check`],
      [2, '엑셀 내려받기', '지원자가 있으면 보이고, 정상인 질문이 하나도 없으면 꺼진다. 누르면 NG-10 창', `GET ${S}/questions/export`],
      [5, '거르기 · 찾기', '질문 상태는 고른 면접 종류로 거른다', `GET ${S}/applicants`],
      [7, '줄 누르기', '고른 면접 종류로 질문 상세(NG-08)를 연다', `GET ${A}`],
      [null, '예약 줄', '예약마다 한 줄. 시작 전이면 "예약 취소", 시작했으면 "남은 것 취소"', `DELETE ${PLAN}`],
    ],
    ui: [
      '만드는 중이거나 다시 시도를 기다리는 것이 있으면 15초마다 다시 읽는다. 브라우저 탭이 가려지면 쉰다.',
      '왼쪽 빨간 선과 "확인할 내용"은 그 면접 종류의 check 와 reason 이다. 그 유형에 없는 면접 종류는 "해당 없음"이다.',
      '대상이 모두 한 번도 만들지 않은 것이면 단추 글이 "만들기"로 바뀐다.',
      '주소에 applicant(접수번호)가 있으면 그 지원자의 상세를 열고 주소에서 뺀다.',
    ],
    apis: [
      { api: `GET ${S}/applicants`, what: '질문 탭에서 쓰는 값만 적는다. 나머지는 NG-03 참고', req: [
        ['interviewType', '', '질문 상태를 거를 면접 종류'], ['questionState', '', 'OK · CHECK. interviewType 과 함께 보낸다'], ['q · page · size', '', '이름 · 접수번호, 쪽, 한 쪽의 수'],
      ], res: [
        ['interviewKinds[]', '면접 종류마다 total · ok · check · running · generated · byStatus(상태마다 수)'], ['… regenTargets', '모두 다시 만들기를 누르면 접수할 지원자 수'],
        ['items[].questions[]', '면접 종류마다 status · count(만든 수) · target(정한 수) · reason · locked · check'], ['… showingPrevious', '새로 만들기가 실패해 앞의 질문을 보이는 중'], ['… attempts · nextRetryAt', '시도한 횟수, 다음에 다시 시도할 때'], ['… needsRegeneration', '지원자 정보가 바뀌었다. 저녁 자동 생성이 다시 만든다'],
        ['questionSummary', '두 면접 종류를 합친 수. 엑셀 단추가 byStatus.OK 를 본다'],
      ] },
    ],
    steps: [
      { t: '질문 상태 정하기(지원자 × 면접 종류)', rows: [
        ['그 유형의 면접 종류를 모은다. 끈 것은 이미 만든 질문이 있을 때만 보인다', 'NewGradQuestions.Ctx'],
        ['기본 묶음만 본다. 지금 쓰는 줄(CUR_YN = Y)과 가장 최근 줄을 고른다', 'NewGradQuestionSetRepository'],
        ['줄이 없으면 NONE, 최근 줄이 만드는 중이면 RUNNING, 기다리면 RETRY 다', 'NewGradQuestions.QSet'],
        ['최근 줄이 실패면 FAILED 다. 지금 쓰는 줄이 있으면 앞의 질문을 보인다', 'showingPrevious'],
        ['고른 질문만 만드는 중이면 상태는 앞의 것 그대로다', 'partialRunning'],
        ['그 밖에는 저장된 결과(OK · SHORT · FALLBACK)와 까닭을 쓴다. 새 Agent 로 만든 묶음에는 FALLBACK 이 나오지 않는다', 'GEN_RSLT · FAIL_RSN'],
        ['면접일이 어제까지거나 시즌을 마감했으면 잠근다', 'locked'],
      ] },
      { t: '결과를 저장할 때', rows: [
        ['옮겨 적은 앞 방식의 대체 질문이 하나라도 있으면 FALLBACK(새 Agent 는 대체 질문을 넣지 않는다)', 'NewGradGeneration.finish'], ['정한 수보다 적으면 SHORT, 아니면 OK', 'TRGT_QST_CNT 와 견준다'], ['하나도 없으면 다시 시도한다. 끝까지 안 되면 FAILED', 'NewGradGeneration.failSet'],
      ] },
    ],
    save: [
      '확인 필요 = SHORT · FALLBACK · FAILED · NONE 가운데 잠기지 않았고, 쓰는 면접 종류인 것이다.',
      '다시 만들기 대상 = 확인 필요 가운데 만들 수 있고 지금 만드는 중이 아닌 것이다. 화면의 수와 접수하는 수가 같은 메서드(NewGradApplicantService.regenTarget)를 쓴다.',
      '잠금은 그 면접 종류의 면접일로 본다. 그 일정이 없으면 다른 면접 종류의 면접일을 쓰고, 일정이 아예 없으면 잠그지 않는다. 당일은 잠그지 않는다.',
      '목록 · 요약에는 질문 스타일별 묶음을 세지 않는다.',
    ],
    tables: [['ITV_NEW_QST_MST', '목록', '읽기. 질문 수는 ITV_NEW_QST_DTL 과 묶어 한 번에 센다'], ['ITV_GEN_REQ', '예약(기다리는 생성 요청 줄)', '읽기 · 취소하면 건너뜀(SKIPPED)으로 돌린다'], ['ITV_NEW_INTVR_GRP\nITV_NEW_APLCNT_SCHD', '잠금 · 면접일', '읽기']],
    check: ['테스트: NewGradApplicantListMixedDataTest · NewGradApiTest · NewGradGenerationTest', '질문을 만드는 전체 차례는 NG-05, 목록을 거르는 값은 NG-03 참고'] },

  // 자리: 1 면접 종류, 2 이전 · 다음, 3 상태 줄, 4 질문 스타일, 5 질문 고르기, 6 다시 만들기(정렬 칸은 첫 질문 지수가 없는 신입에서는 보이지 않는다)
  { id: 'NG-08', flow: 'ng', cur: 3, base: S, files: ['components/ApplicantQuestionDialog.vue', 'components/PreparedQuestionList.vue'],
    f: [
      [null, '창 열기', '지원자 상세(NG-06)와 같은 API 다', `GET ${A}`],
      [5, '질문 고르기', '질문을 고르면 그 꼬리 질문도 함께 고른 것이 된다. 꼬리 질문만 따로 고를 수도 있다'],
      [[0.925, 0.36], '선정 근거', 'rationale(없으면 checkPoint) · priority · guide 를 펼친다. firstScore · answerTypes 는 값이 있을 때만 보인다(새 Agent 로 만든 질문에는 없다)'],
      [6, '다시 만들기', '사전 리포트만, 고른 질문, 질문 전체. 모두 확인 창을 거친다', `POST ${A}/questions/regenerate\nPOST ${A}/pre-interview-report/regenerate`],
      [4, '질문 스타일', '고른 말투의 질문을 다시 읽는다. 고르기 칸은 꺼진다', `GET ${A}`],
      [1, '면접 종류', '탭을 바꾸면 고른 것을 비운다'],
      [2, '이전 · 다음', '목록에 보이는 순서로 넘긴다', `GET ${A}`],
    ],
    ui: [
      '고를 수 있는 때: 기본 스타일이고, 질문이 있고, 잠기지 않았고, 쓰는 면접 종류이고, 만드는 중이 아닐 때.',
      '고른 것이 있으면 그것만 보낸다. 상태가 정상인데 전체를 누르면 모든 질문을 고른 것과 같게 questionIds 로 보낸다(사전 리포트는 그대로).',
      '확인 필요이거나 질문이 없으면 questionIds 없이 보낸다. 질문이 없는 다른 면접 종류가 있으면 이어서 접수한다.',
      '만드는 중이면 15초마다 다시 읽는다. QUESTION_CHANGED 를 받으면 바로 새로 읽는다.',
      '사전 리포트를 다시 만든 뒤의 질문이 아니면(briefChanged) 안내 한 줄을 보인다.',
    ],
    apis: [
      { api: `POST ${A}/questions/regenerate`, what: '질문 다시 만들기. 접수만 하고 바로 답한다', req: [
        ['interviewType', '', '없으면 확인 필요한 면접 종류 모두. questionIds 를 보내면 꼭 있어야 한다'], ['questionIds[]', '', '질문 ID, 꼬리 질문은 "질문ID#f순번"(0부터)'],
      ], res: [['interviews[]', '접수한 뒤의 상세. 아래와 같다']] },
      { api: `GET ${A}`, what: '질문 부분만 적는다. 지원자 · 사전 리포트는 NG-06 참고', req: [['personaId', '', '볼 질문 스타일. 쓰지 않는 것이면 400 PERSONA_NOT_AVAILABLE']], res: [
        ['interviews[]', 'interviewType · status · reason · locked · kindOff · target · partialRunning · showingPrevious · round(사람이 눌러 만든 횟수)'], ['… personas[]', '질문 스타일마다 state: READY · RUNNING · FAILED · NONE'],
        ['… questions[]', 'id · order · text · followUps[] · typeName · priority · fallback · guide[]'], ['…… rationale', '이 질문을 고른 까닭(새 Agent 가 쓴 글). 앞 방식의 질문은 null'], ['…… checkPoint', '같은 질문 유형의 검증해야 할 내용(title · detail). 없으면 null'], ['…… firstScore', '첫 질문 지수 0 ~ 100. 새 Agent 로 만든 질문은 null'], ['…… regenerated', '고른 질문만 다시 만들 때 새로 만든 질문이다'],
      ] },
    ],
    steps: [
      { t: '면접 종류 전체(한 트랜잭션)', rows: [
        ['시즌 마감 · 지원자 · 잠금 · 쓰는 종류 · 만드는 중을 본다', 'NewGradApplicantService.regenerate'], ['새 묶음을 만드는 중으로 넣는다. 앞 묶음은 다 만들 때까지 그대로 쓴다', 'NewGradGeneration.startDefault'],
        ['사전 리포트가 없거나 다시 만들 것이면 그것도 함께 넣는다', 'NewGradGeneration.ensureReport'], ['커밋한 뒤 다른 스레드가 만든다(차례는 NG-05)', 'NewGradGenerationRunner'],
      ] },
      { t: '고른 질문만(요청에는 트랜잭션을 걸지 않는다)', rows: [
        ['위와 같은 것을 보고, 고른 ID 가 지금 질문인지 본다', 'NewGradApplicantService.regeneratePicked\nNewGradQuestions.validPicks'],
        ['범위 SELECTED, 바탕 묶음 ID 를 적은 새 묶음을 저장한다', 'NewGradGeneration.regenerateSelectedDefault'],
        ['다른 스레드에서 고른 것마다 Agent 를 차례로 한 번씩 부른다. 질문은 POST /new_grad/regenerate_question, 꼬리 질문은 POST /new_grad/regenerate_follow_up 이다. 지금 질문 전체를 함께 보낸다', 'NewGradGeneration.executeSelected\nNewGradGeneration.redo'],
        ['바탕 묶음을 차례로 훑어 고른 자리만 새 글로 바꾼다. 다시 만든 질문의 순서 · 질문 유형은 그대로다. 만들지 못한 것은 앞의 것을 둔다', 'NewGradGeneration.saveSelected'],
        ['나머지는 새 묶음에 옮겨 적고 원래 질문 ID 를 남긴다', 'NewGradGeneration.copyOf'],
        ['앞 묶음을 지난 줄로, 새 묶음을 지금 쓰는 줄로 바꾼다', 'NewGradGeneration.finish'],
        ['질문 스타일 묶음: 새 글의 스타일별 글은 함께 와서 바로 넣고, 고르지 않은 줄은 그 스타일의 앞 묶음에서 옮겨 적는다', 'NewGradGeneration.startPersonaSets\nsavePersona'],
      ], note: ['고른 수만큼 Agent 를 부르고, 한 번마다 AI 를 1 + 질문 스타일 수만큼 부른다. 여러 개를 고르면 그만큼 오래 걸린다.', '고른 질문 ID 는 서버 메모리에만 있다. 서버가 멈추면 12분 뒤 실패로 적고 다시 시도하지 않는다(selected-stale-minutes).', '새로 만든 것이 하나도 없으면 실패다. 이때도 앞의 질문을 그대로 보인다.'] },
    ],
    tables: [['ITV_NEW_QST_MST', '다시 만들기', '새 줄 넣기. 끝나면 CUR_YN 을 옮긴다. 고른 것이면 BASE_QST_SET_ID · REGEN_SCOPE'], ['ITV_NEW_QST_DTL', '다 만든 때', '질문 · 꼬리 질문을 새로 넣는다. 옮겨 적은 줄은 COPY_FROM_QST_ID'], ['ITV_NEW_PRE_RPT\nITV_NEW_TYPE_RPT', '전체를 만들 때', '없거나 다시 만들 것이면 새 줄을 넣는다']],
    errors: [
      ['400', 'VALIDATION', '없는 면접 종류이거나, questionIds 만 있다'], ['404', 'APPLICANT_NOT_FOUND', '지원자가 없다'], ['409', 'SEASON_CLOSED', '마감한 시즌이다'], ['409', 'QUESTION_LOCKED', '면접일이 지났다'], ['409', 'QUESTION_NO_AGENT', '쓰지 않는 면접 종류다'],
      ['409', 'QUESTION_RUNNING', '이미 만드는 중이거나 다시 시도를 기다린다'], ['409', 'QUESTION_CHANGED', '고른 질문이 지금 질문이 아니다'], ['409', 'QUESTION_NOTHING', '면접 종류를 주지 않았는데 확인 필요한 것이 없다'],
    ],
    check: ['테스트: NewGradApiTest · NewGradGenerationTest · NewGradOneApplicantReadTest', '남은 문제: 개수 부족인 묶음에서 고른 질문만 다시 만들면 수가 그대로인데 정상으로 바뀐다(saveSelected 가 바탕의 질문 수를 정한 수로 넘긴다).', '사전 리포트만 다시 만들기의 규칙은 NG-06, 질문 스타일별 묶음은 NG-05 참고'] },

  { title: '질문 다시 만들기 · 엑셀로 내려받기', flow: 'ng', cur: 3, base: S,
    wins: [
      { id: 'NG-09', name: '질문 다시 만들기', f: [
        ['지금 바로', '첫 하나는 요청에서 접수하고 나머지는 차례로 접수한다', `POST ${S}/questions/regenerate-check`],
        ['시각 정하기', '한 시간 단위 24개. 이미 지난 시각이면 "내일"이라고 보인다'],
        ['앞의 예약', '같은 면접 종류의 예약이 있으면 바뀐다고 알린다', `GET ${PLAN}`],
        ['취소', '이 창이 아니라 질문 목록의 예약 줄에서 한다', `DELETE ${PLAN}`],
      ] },
      { id: 'NG-10', name: '질문 엑셀 내려받기', f: [
        ['받을 양 보기', '고를 때마다 수만 다시 읽는다(countOnly=Y). 늦게 온 답은 버린다', `GET ${S}/questions/export`],
        ['범위 · 종류', '전체 또는 하루, 면접 종류 하나 이상'],
        ['꼬리 질문', '끄면 followUps=N. 그 열을 뺀다'],
        ['내려받기', '줄을 받아 브라우저에서 .xlsx 를 만든다(lib/xlsx-lite.js)', `GET ${S}/questions/export`],
      ] },
    ],
    apis: [
      { api: `POST ${S}/questions/regenerate-check`, what: '확인 필요한 지원자 모두 다시 만들기', req: [['startAt', '', '"21:00" 꼴. 없으면 지금부터, 지난 시각이면 내일'], ['interviewType', '', '화면은 늘 보낸다. 없으면 대상이 있는 면접 종류마다 예약한다']], res: [['applicants · sets', '누른 때의 지원자 수, 지원자 × 면접 종류 수'], ['startAt', '예약한 때. 지금이면 null']] },
      { api: `GET ${PLAN}`, what: '예약. 마감한 시즌이면 빈 배열이다', res: [['plans[]', 'interviewType · startAt · requestedAt · requestedBy(이름) · started(시작 시각이 지났다)']] },
      { api: `DELETE ${PLAN}`, what: '예약 취소(204)', req: [['interviewType', '', '없으면 그 시즌의 예약 모두']] },
      { api: `GET ${S}/questions/export`, what: '질문 엑셀에 넣을 줄. 서버는 파일을 만들지 않는다', req: [['date', '', '면접일 하루. 없으면 전체'], ['interviewTypes', '', '쉼표로 이은 코드. 없으면 모두'], ['followUps', '', 'N 이면 꼬리 질문 열을 뺀다'], ['countOnly', '', 'Y 면 수와 파일 이름만']], res: [
        ['applicants · questions', '받을 지원자 수 · 질문 수'], ['excluded', '빠진 지원자 수: check · running · other'], ['days[]', '고를 수 있는 면접일과 지원자 수'], ['fileName · columns · rows', '파일 이름 · 열 이름 · 줄. 시트 이름과 열 너비도 준다'],
      ] },
    ],
    steps: [
      { t: '예약하기(한 트랜잭션)', rows: [
        ['마감 · 시각 꼴을 보고, 시즌 전체에서 대상을 센다. 없으면 409', 'NewGradApplicantService.regenerateCheck'], ['그 면접 종류의 기다리던 줄을 그만두고, 대상마다(지원자 × 면접 종류) 생성 요청 줄을 넣는다. 시작 일시는 지금 또는 정한 시각', 'GenRequests.cancelApplicants\nGenRequests.applicant'],
      ] },
      { t: '차례로 접수하기(줄을 넣으면 바로, 그 뒤 15초마다 본다)', rows: [
        ['시작 일시가 된 줄을 우선순위대로 하나 가져간다. 방금 끝난 것이 실패였으면 다음 지원자는 10분 쉰다', 'Schedules.generationRequests\nGenRequestDispatcher.poll'],
        ['한 번에 generation-parallel(기본 1)개만 돈다. 신입 · 경력과 다른 만들기가 같은 줄에 선다(한 명을 누른 것이 먼저)', 'GenRequestDispatcher.claimNext'],
        ['면접일이 가까운 지원자부터, 차례가 오면 아직 확인이 필요한지 다시 보고 접수한다', 'NewGradApplicantService.nearest\nNewGradApplicantService.submitRegenOf'],
        ['그 면접 종류의 리포트를 먼저 다시 만들고 그것으로 질문을 만든다', 'NewGradGeneration'],
        ['기다리는 줄이 없으면 예약 보기에서 사라진다(줄은 끝난 기록으로 남는다)', 'NewGradApplicantService.regenPlanView'],
      ], note: ['예약한 뒤에 한 번이라도 접수한 것은 실패해도 다시 접수하지 않는다(줄의 REG_DT 와 묶음의 REG_DT 를 견준다).'] },
      { t: '질문 엑셀 줄 만들기(읽기만)', rows: [
        ['상태가 정상(OK)인 묶음만 고른다. 빠진 지원자는 까닭별로 센다', 'NewGradApplicantService.questionExport'], ['질문마다 한 줄. 면접일 → 조 → 순번 → 면접 종류 → 질문 순서이고, 일정이 없으면 맨 뒤다', 'NewGradApplicantService.questionExport'],
      ] },
    ],
    tables: [['ITV_GEN_REQ', '예약 · 취소 · 접수', '지원자 × 면접 종류마다 한 줄. 넣기 · 상태 고치기(줄을 지우지 않는다)'], ['ITV_NEW_TYPE_RPT\nITV_NEW_QST_MST', '하나 접수할 때', '새 줄 넣기. 만든 사람은 예약한 사람이다']],
    errors: [['400', 'VALIDATION', '시각 꼴이 틀렸거나 없는 면접 종류다'], ['404', 'SCHEDULE_DAY_NOT_FOUND', '그날 면접 보는 지원자가 없다(엑셀)'], ['409', 'QUESTION_NOTHING', '다시 만들 것이 없다. 예약도 하지 않는다'], ['409', 'QUESTION_EXPORT_EMPTY', '정상인 질문이 없다'], ['409', 'SEASON_CLOSED', '마감한 시즌이다(다시 만들기 · 취소)']],
    check: [
      '테스트: NewGradKindRegenerateTest · NewGradNightBatchTest · NewGradApiTest',
      '남은 문제: 질문 엑셀은 지원자마다 일정을 하나만 담는다. 기술면접과 임원면접의 날이 다르면 한쪽 날만 남아, 하루를 고를 때 빠지거나 다른 종류의 날 · 조가 적힌다(questionExport 의 where).',
      '"참고한 지원자 정보" 열은 늘 빈칸이다.',
    ] },

  // 자리: 1 올리기 · 내려받기, 2 면접 종류, 3 요약, 4 보기 방식, 5 날짜, 6 조 목록, 7 조 고치기
  { id: 'NG-11', flow: 'ng', cur: 4, base: S, files: ['features/newgrad/ScheduleTab.vue', 'features/newgrad/GroupEditor.vue', 'features/newgrad/schedule-kind.js'],
    f: [
      [null, '일정 읽기', '올린 기록과 조를 함께 읽는다', `GET ${S}/schedule\nGET ${S}/schedule-files`],
      [1, '올리기 · 내려받기', '마감한 시즌이면 올리기가, 면접일이 없으면 내려받기가 꺼진다. NG-12 · NG-16 창'],
      [2, '면접 종류', '전체(ALL) · 기술면접 · 임원면접. 주소의 kind 에 남긴다', `GET ${S}/schedule`],
      [3, '확인할 것', '확인 필요한 조와 조 없는 지원자. 누르면 그것만 모아 본다. 지난 조는 세지 않는다'],
      [5, '날짜 고르기', '처음에는 지나지 않은 첫 면접일을 고른다'],
      [6, '조 고르기', '확인 필요한 조가 위로 온다. 이름 찾기는 읽은 값에서 한다'],
      [7, '조 고치기', '넣기 · 빼기 · 순번 바꾸기를 누를 때마다 저장한다. 빼기만 확인 창을 거친다', `GET ${S}/schedule/members\nGET ${S}/schedule/applicants\nPUT ${G}`],
      [4, '보기 방식', '목록 · 카드 · 현황판 · 달력. 주소의 view 에 남긴다(다음 장)'],
    ],
    ui: [
      '조의 상태는 화면이 정한다: 지원자 없음 → 면접위원 없음 → 목록에 없는 지원자 → 준비됨. 앞의 것을 먼저 본다.',
      '저장하면 일정을 다시 읽을 때까지 단추를 잠근다. SCHEDULE_CHANGED 를 받으면 새로 읽는다.',
      '조 없는 지원자는 50명씩 보인다. 조를 고르면 그 조의 맨 뒤에 넣어 저장한다.',
    ],
    apis: [
      { api: `GET ${S}/schedule`, what: '조와 조 없는 지원자', req: [['interviewType', '', 'JOB · PERSONALITY · ALL. 없으면 PERSONALITY']], res: [
        ['items[]', '조마다 interviewType · groupCode · date · locked · updatedAt · updatedBy'], ['… applicants[]', 'order · applicantNo · name · 지원부문 등. known 이 false 면 지원자 목록에 없다'], ['… interviewers[]', 'employeeNo(녹스아이디) · name · department · attended(당일 들어옴)'],
        ['unassigned[]', '조 없는 지원자. ALL 이면 조가 하나라도 있는 면접 종류만 따진다'], ['summary', '날 · 조 · 지원자 · 면접위원 수. 사람은 한 번씩만 센다'],
      ] },
      { api: `PUT ${G}`, what: '조 하나를 통째로 바꾸기. 빼고 보낸 목록은 빈 것으로 저장된다', req: [
        ['interviewers[]', '', '{ employeeNo }. 넣을 사람 모두'], ['applicants[]', '', '접수번호를 순번 차례로. 다른 조의 지원자면 그 조에서 빠진다'], ['updatedAt', '', '읽은 조의 값 그대로(밀리초까지). 화면은 늘 보낸다'], ['sourceUpdatedAt', '', '지원자를 데려오는 조의 { 조: updatedAt }'],
      ], res: [['고친 조', 'items[] 한 줄과 같다']] },
      { api: `GET ${S}/schedule/members`, what: '넣을 면접위원 찾기(8명까지)', req: [['q', 'Y', '이름 · 녹스아이디'], ['interviewType · groupCode', '', '고치는 조']], res: [['items[]', 'employeeNo · name · department. 일정의 면접위원과 INTERVIEWER 권한자에서 찾는다. 인사 정보는 녹스아이디가 정확히 같을 때만']] },
      { api: `GET ${S}/schedule/applicants`, what: '넣을 지원자 찾기(8명까지)', req: [['q', 'Y', '이름 · 접수번호'], ['interviewType', '', '지금 든 조를 볼 면접 종류']], res: [['items[]', 'applicantNo · name · groupCode · order · locked(지난 조에 있어 못 옮긴다)']] },
    ],
    steps: [{ t: '조 고치기(한 트랜잭션)', rows: [
      ['시즌 마감을 보고, 시즌 줄을 잠근 뒤에 일정을 읽는다', 'NewGradSeasons.writable\nNewGradScheduleStore.lock'],
      ['조가 있는지, 지난 조인지, updatedAt 이 같은지 본다', 'NewGradScheduleService.saveGroup'],
      ['같은 사람이 두 번 들었는지 보고, 면접위원과 지원자를 찾는다', 'NewGradScheduleService.memberPool\nNewGradScheduleService.fromHr'],
      ['데려오는 조가 지난 조인지, sourceUpdatedAt 이 같은지 본다', 'NewGradScheduleService.saveGroup'],
      ['순번을 1부터 매기고, 데려온 조의 남은 순번도 다시 매긴다', 'NewGradScheduleService.saveGroup'],
      ['달라진 줄만 지우고 새로 넣는다. 바뀐 조의 수정일을 고친다', 'NewGradScheduleStore.save'],
      ['시즌의 면접 시작일 · 종료일을 다시 맞춘다', 'NewGradScheduleStore.refreshInterviewDates'],
    ] }],
    tables: [['ITV_NEW_RECRT_MST', '고치기 · 올리기', '줄을 잠근다. 면접 시작일 · 종료일을 고친다'], ['ITV_NEW_INTVR_GRP', '고치기 · 올리기', '조와 면접일. 조의 줄이 바뀌면 UPD_DT 도 고친다'], ['ITV_NEW_APLCNT_SCHD\nITV_NEW_INTVR_SCHD', '고치기 · 올리기', '달라진 줄을 실제로 지우고 넣는다'], ['ITV_NEW_APLCNT_MST\nITV_NEW_APLCNT_INFO', '읽기', '이름 · 지원부문 · 직군 · 전공계열']],
    save: [
      '조의 키는 시즌 + 면접 종류 + 조 이름이다. 기술면접 A1 과 임원면접 A1 은 다른 조다. 한 지원자는 면접 종류마다 한 조에만 든다.',
      '잠금은 면접일이 어제까지인 조다. 당일은 고칠 수 있다.',
      '남는 면접위원의 참석 기록(ATND_YN)은 그대로 둔다. 면접 날짜가 바뀐 조는 비운다.',
      '한 면접위원이 같은 날 여러 조에 들어도 막지 않는다. 응답의 sameDay 는 화면이 쓰지 않는다.',
      '면접위원 권한은 이 일정에서 읽는다(마지막 면접일 + 3일). 면접일이 없는 조는 권한에 세지 않는다.',
    ],
    errors: [
      ['400', 'INTERVIEW_TYPE_INVALID', '면접 종류 값이 틀렸다'], ['400', 'VALIDATION', '같은 사람 · 지원자가 두 번 들었다'], ['400', 'MEMBER_NOT_FOUND', '면접위원을 찾을 수 없다'], ['400', 'APPLICANT_NOT_FOUND', '지원자를 찾을 수 없다'], ['404', 'GROUP_NOT_FOUND', '조가 없다'],
      ['409', 'SEASON_CLOSED', '마감한 시즌이다'], ['409', 'SCHEDULE_LOCKED', '지난 조를 고치거나 지난 조의 지원자를 옮긴다'], ['409', 'SCHEDULE_CHANGED', '그사이 다른 사람이 그 조나 데려오는 조를 고쳤다'],
    ],
    check: ['테스트: NewGradApiTest · NewGradSeasonScheduleTest · NewGradScheduleUploadReplaceTest · NewGradScheduleMixedDataTest', '사내에서 할 것: 녹스아이디를 찾는 USERS 표 연결 확인'] },

  { title: '면접 일정을 보는 다른 방법 셋', flow: 'ng', cur: 4, base: S,
    wins: [
      { id: 'NG-13', name: '카드', f: [
        ['하루의 조', '고른 날의 조를 카드로 놓는다'],
        ['두 가지 모양', '명단을 펼친 것과 접은 것(주소 card=2)'],
        ['목록에서 열기', '목록 보기로 바꾸고 그 조를 고른다'],
      ] },
      { id: 'NG-14', name: '현황판', f: [
        ['표', '줄은 조 번호(이름에서 앞 글자를 뺀 수), 칸은 면접일이다'],
        ['칸 누르기', '목록에서 그 조를 연다'],
        ['확인할 것', '지난 날을 뺀 조와 조 없는 지원자 6명까지'],
      ] },
      { id: 'NG-15', name: '달력', f: [
        ['날짜 칸', '큰 숫자는 지원자 수, 그 아래 조 수. 많을수록 진하다'],
        ['처음 고르는 날', '목록에서 보던 날, 없으면 가장 가까운 면접일'],
        ['고른 날의 조', '오른쪽에 보이고, 누르면 지원자를 펼친다'],
      ] },
    ],
    ui: [
      '화면 파일: 카드는 features/newgrad/ScheduleCards.vue 와 ScheduleCardsFolded.vue, 현황판은 ScheduleBoard.vue, 달력은 ScheduleCalendar.vue 다.',
      '서버를 따로 부르지 않는다. ScheduleTab.vue 가 읽은 일정(NG-11)을 받아 그린다. 셋 모두 보기만 하고 고치지 않는다.',
      '조의 상태(확인 필요)는 목록과 같은 함수를 받아 쓴다. 규칙을 바꾸려면 ScheduleTab.vue 한 곳만 고친다.',
      '전체로 볼 때는 조 이름 앞에 면접 종류를 붙인다. 현황판의 줄도 면접 종류 + 조 번호로 나눈다.',
      '지원자 수는 한 사람을 한 번만 센다. 기술면접과 임원면접이 같은 날이면 1명이다.',
      '면접일이 없는 조는 달력에 나오지 않는다. 목록에서 본다.',
    ],
    check: [
      '남은 문제: 현황판은 같은 날 조 번호가 같은 조가 둘이면(예: A1 · B1) 앞의 것만 보인다(ScheduleBoard.vue 의 lookup).',
      '정할 것: 카드 모양이 둘 남아 있다. 하나로 정하면 다른 파일과 주소의 card 값을 지운다.',
    ] },

  // 자리: 1 지원자 일정, 2 올린 기록, 3 면접 종류 고르기, 4 면접위원, 5 안내, 6 올리기
  { id: 'NG-12', flow: 'ng', cur: 4, base: S, files: ['features/newgrad/ScheduleUploadDialog.vue', 'features/newgrad/ScheduleTab.vue(창을 여는 쪽)'],
    f: [
      [1, '지원자 일정 넣기', '.xlsx · .xls 만, 부분마다 10개까지 넣는다'],
      [4, '면접위원 넣기', '넣은 부분이 파일의 종류(kind)를 정한다'],
      [3, '면접 종류 고르기', '파일 이름의 낱말(기술 · 직무 / 임원 · 인성)로 미리 고른다. 모르거나 둘 다 있으면 비워 둔다'],
      [2, '올린 기록', '면접 종류 × 부분마다 마지막에 올린 때 · 사람', `GET ${S}/schedule-files`],
      [6, '올리기', '면접 종류를 안 고른 파일이 있으면 꺼진다. 같은 종류 · 같은 부분은 한 요청에 묶는다', `POST ${S}/schedule-files`],
    ],
    ui: ['보내는 차례: 기술면접 지원자 일정 → 기술면접 면접위원 → 임원면접 지원자 일정 → 임원면접 면접위원. 하나가 실패해도 다음 것을 보낸다.', '견본 파일 단추는 모의 서버에서만 보인다(isMock).'],
    apis: [
      { api: `POST ${S}/schedule-files`, what: '일정 파일 올리기(multipart)', req: [['file', 'Y', '엑셀. 여러 개면 같은 이름으로 여러 번. 요청 하나에 모두 합쳐 20MB 까지'], ['kind', 'Y', 'APPLICANT(지원자 일정) · INTERVIEWER(면접위원)'], ['interviewType', '', 'JOB · PERSONALITY. 없으면 PERSONALITY 로 본다. 화면은 늘 보낸다']], res: [
        ['rows', '파일들에서 읽은 줄 수'], ['keptGroups', '면접일이 지나 바꾸지 않은 조의 수'], ['fileNames[]', '올린 파일 이름(저장하지 않는다)'], ['uploadedAt · uploadedBy', '올린 때 · 사람 이름'],
      ] },
      { api: `GET ${S}/schedule-files`, what: '올린 기록 네 칸. 따로 저장하지 않고 가장 늦게 넣은 줄에서 읽는다', res: [['items[]', 'interviewType · kind · name · upload(없으면 null)']] },
      { api: '파일의 열(newgrad-columns.yml)', what: '이름이 같은 열을 찾는다. 차례는 상관없다', res: [['지원자 일정', '꼭: 접수번호 · 평가위원조. 읽는 것: 이름 · 평가조(순번) · 면접일자 · 시간(오전 · 오후)'], ['면접위원', '꼭: 평가위원조 · 녹스아이디. 사번 · 이름 · 부서는 양식에만 있고 저장하지 않는다. 생년월일은 읽지 않는다']] },
    ],
    steps: [
      { t: '파일 올리기(요청 하나가 한 트랜잭션)', rows: [
        ['확장자 · kind · 면접 종류를 본다', 'NewGradScheduleService.upload\nNewGradViews.excelName'], ['파일마다 줄을 읽어 하나로 합친다. 다른 부분의 양식이면 알려 준다', 'ExcelNewGradFileReader.read\nNewGradScheduleService.wrongKind'],
        ['시즌 마감을 보고, 시즌 줄을 잠근 뒤 지금 일정을 읽는다', 'NewGradSeasons.writable\nNewGradScheduleStore.lock'], ['종류에 맞게 조를 바꾼다(아래 둘)', 'applySeats 또는 applyMembers'], ['달라진 줄만 지우고 넣는다. 시즌의 면접 날짜를 다시 맞춘다', 'NewGradScheduleStore.save'],
      ] },
      { t: '지원자 일정 넣기', rows: [
        ['파일 사이에 겹친 접수번호, 시간 글자, 한 조에 섞인 면접일을 막는다', 'NewGradScheduleService.applySeats'], ['지난 조와 그 조의 지원자는 그대로 두고, 파일의 그 줄은 버린다', 'NewGradScheduleService.lockedCodes'],
        ['파일에 든 조의 앞 줄과, 파일에 든 지원자의 앞 줄을 뺀다', 'applySeats'], ['새 줄을 넣고 조의 면접일을 파일의 값으로 바꾼다', 'applySeats'], ['순번이 비거나 겹친 조만 1부터 다시 매긴다', 'NewGradScheduleService.renumberIfNeeded'], ['지원자가 없어진 조는 지운다. 면접위원이 남았으면 면접일만 비운다', 'applySeats'],
      ] },
      { t: '면접위원 넣기', rows: [
        ['지난 조의 줄을 빼고, 녹스아이디를 USERS 에서 한 번에 찾는다(재직 · 휴직, 대소문자 무시)', 'PersonDirectory.resolveAll'], ['하나라도 없으면 요청 전체를 받지 않는다', 'NewGradScheduleService.applyMembers'], ['파일에 든 조의 면접위원만 새 사람으로 바꾼다. 같은 조의 같은 사람은 한 번만 넣는다', 'applyMembers'], ['처음 보는 조는 면접일 없이 만든다', 'applyMembers'],
      ] },
    ],
    tables: [['ITV_NEW_APLCNT_SCHD', '지원자 일정', '파일에 든 조의 달라진 줄만 지우고 넣는다'], ['ITV_NEW_INTVR_SCHD', '면접위원', '달라진 조의 줄을 지우고 넣는다. 남는 사람의 참석 기록은 그대로 둔다'], ['ITV_NEW_INTVR_GRP', '두 부분 모두', '조 넣기 · 지우기, 면접일 · 수정일 고치기'], ['ITV_NEW_RECRT_MST', '두 부분 모두', '줄 잠금, 면접 시작일 · 종료일']],
    save: ['파일에 없는 조는 바꾸지 않는다. 올린 때 전체를 지우고 다시 넣으면 안 된다.', '저장하는 녹스아이디는 파일의 글자가 아니라 USERS 의 값이다.', '한 요청에 든 파일은 모두 저장되거나 하나도 저장되지 않는다. 다른 요청(종류 · 부분)은 따로다.'],
    errors: [
      ['400', 'NOT_EXCEL', '확장자가 .xlsx · .xls 가 아니다'], ['400', 'FILE_UNREADABLE\nFILE_EMPTY', '열 수 없다(DRM · 암호 포함) / 줄이 없다'], ['400', 'FILE_TOO_LARGE', '20MB 나 한 파일 20,000줄을 넘었다'], ['400', 'HEADER_MISSING', '꼭 있어야 하는 열이 없다'], ['400', 'SCHEDULE_FILE_WRONG_KIND', '다른 부분의 양식이다'],
      ['400', 'DUPLICATE_IN_FILE', '같은 접수번호가 두 번 이상이다'], ['400', 'TIME_SLOT_INVALID', '시간이 오전 · 오후가 아니다'], ['400', 'INTERVIEW_DATE_INVALID', '면접일자를 날짜로 읽을 수 없다'], ['400', 'SCHEDULE_GROUP_DATE_MIXED', '한 조에 면접일이 둘 이상이다'],
      ['400', 'KNOX_ID_MISSING\nKNOX_ID_NOT_FOUND', '녹스아이디가 비었다 / USERS 에 없다'], ['400', 'VALUE_OUT_OF_RANGE\nAPPLICANT_NO_TOO_LONG', '조 30자 · 녹스아이디 75자 / 접수번호 20자를 넘었다'], ['409', 'SEASON_CLOSED', '마감한 시즌이다'],
    ],
    check: ['테스트: NewGradScheduleUploadReplaceTest · NewGradSeasonScheduleTest · NewGradUploadCheckTest', '남은 문제: 파일의 이름은 50자를 넘으면 알리지 않고 자른다(applySeats).', '사내에서 할 것: 실제 양식의 "평가조" 열이 조 안의 순번이 맞는지 확인'] },

  { title: '일정 파일을 올린 결과 · 일정 내려받기', flow: 'ng', cur: 4, base: S,
    wins: [
      { id: 'NG-12b', name: '일정 파일 올린 결과', f: [
        ['결과 줄', '요청(종류 · 부분)마다 한 줄. rows 는 "n행 올림", keptGroups 는 "면접일이 지난 조 n개는 그대로"', `POST ${S}/schedule-files`],
        ['실패한 줄', '서버의 오류 글을 자르지 않고 보인다. 파일이 여럿이면 파일 이름과 행이 적힌다'],
        ['새로 읽기', '하나라도 올라갔으면 올린 기록과 일정을 다시 읽는다', `GET ${S}/schedule-files\nGET ${S}/schedule`],
      ] },
      { id: 'NG-16', name: '일정 엑셀 내려받기', f: [
        ['범위', '모든 면접일 또는 하루'],
        ['파일 고르기', '보고 있는 면접 종류의 둘, 전체면 넷. 올린 적 없는 파일은 고를 수 없다'],
        ['내려받기', '한 번 읽어 고른 파일만 브라우저에서 .xlsx 로 만든다. 0.4초 사이를 두고 저장한다', `GET ${S}/schedule/export`],
      ] },
    ],
    apis: [{ api: `GET ${S}/schedule/export`, what: '일정 엑셀에 넣을 줄. 서버는 파일을 만들지 않는다', req: [['interviewType', '', 'JOB · PERSONALITY · ALL. 화면은 보고 있는 면접 종류를 보낸다'], ['date', '', '면접일 하루. 없으면 전체']], res: [['files[]', 'interviewType · kind · name · fileName · columns[] · rows[][]'], ['date', '고른 면접일. 전체면 null']] }],
    steps: [{ t: '내려받을 줄 만들기(읽기만)', rows: [
      ['면접 종류 값을 보고, 하루면 그날 조가 있는지 본다', 'NewGradScheduleService.export\nNewGradGroups.of'], ['올리는 양식과 같은 열로 줄을 만든다. 번호는 1부터 다시 매긴다', 'NewGradScheduleService.export'], ['브라우저가 파일을 만들어 저장한다', 'lib/xlsx-lite.js'],
    ] }],
    save: ['내려받은 파일을 그대로 다시 올릴 수 있어야 한다. 올리는 열(newgrad-columns.yml)을 바꾸면 여기의 열도 같이 바꾼다.', '저장하지 않는 열(평가위원아이디 · 구분 · 사번 · 생년월일 · 직급명 · 최종로그아웃 · 마감여부)은 빈칸으로 둔다.', '하루를 고르면 면접일이 없는 조는 빠진다.'],
    errors: [['400', 'INTERVIEW_TYPE_INVALID', '면접 종류 값이 틀렸다'], ['404', 'SCHEDULE_DAY_NOT_FOUND', '그날 조가 없다']],
    check: ['테스트: NewGradApiTest · NewGradSeasonScheduleTest', '올리는 처리와 오류 코드는 NG-12 참고'] },
];
