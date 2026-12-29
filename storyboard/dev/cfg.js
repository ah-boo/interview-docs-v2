// 관리자: 에이전트 관리 · 질문 스타일 · 시스템 관리
const A = '/agents/{id}', P = '/admin/personas', M = '/admin';
module.exports = [
  { divider: '채용 담당자: 기준과 관리', no: '4', sub: '에이전트 관리 · 질문 스타일 · 시스템 관리' },

  { id: 'AG-01', flow: 'cfg', cur: 1, base: A,
    files: ['features/agent/AgentPage.vue', 'features/agent/AgentKindBar.vue', 'features/agent/AgentQuestionTab.vue', 'features/agent/QuestionTypeForm.vue'],
    f: [
      [null, '화면 열기', '면접 종류를 한 번 읽고, 고른 것의 질문 유형과 지원자 정보 항목을 함께 읽는다', `GET /agents\nGET ${A}/question-types\nGET ${A}/applicant-sources`],
      [2, '설정할 곳 고르기', '구분 → 유형 → 면접 종류. 고른 것은 주소(track · type · id · sub)에 남는다'],
      [5, '우선순위 정하기', '묶음을 옮기고 묶고 뗀다. 저장할 때 전체 순서와 순위를 보낸다', `POST ${A}/question-types/order`],
      [6, '질문 유형 고치기', '고친 줄만 하나씩 보낸다. 지우기는 한 번 묻고 바로 지운다', `PUT ${A}/question-types/{questionTypeId}\nDELETE ${A}/question-types/{questionTypeId}`],
      [[0.265, 0.735], '질문 유형 추가', 'AG-03 을 연다. 새 줄은 저장할 때 만든다', `POST ${A}/question-types`],
      [3, '사용 켜고 끄기', '누르면 바로 저장한다. 연필은 AG-08, 지우기는 한 번 묻는다', `PATCH ${A}`],
      [1, '면접 종류 추가', 'AG-04 를 연다'],
      [7, '저장 · 되돌리기', '고친 것 → 새 것 → 순서 차례로 보낸다. 되돌리기는 읽어 둔 값으로 돌린다'],
    ],
    ui: [
      '저장은 요청 여러 개다. 중간에 실패하면 앞의 것은 저장된 채 남고, 고치던 값은 화면에 그대로 둔다.',
      '이름 · 설명 · 질문 생성 기준이 비었거나 이름이 겹치면 저장이 꺼진다. 대상이 RULE 이면 대상 조건도 꼭 적는다.',
      '대상 조건에 없는 항목이나 모호한 표현이 있으면 저장 전에 묻는다(features/agent/rule-text.js). 서버는 이것을 막지 않는다.',
      '고친 것이 있으면 다른 곳으로 가기 전에 버릴지 묻는다(lib/unsaved.js).',
    ],
    apis: [
      { api: 'GET /agents', what: '지우지 않은 면접 종류. 신입 → 경력, 유형, 유형 안의 순서대로 준다', res: [
        ['id · track · applicantType', 'AGT 로 시작하는 ID · NEW_GRAD 또는 EXPERIENCED · 유형'],
        ['interviewType · name', '면접 종류 코드 · 이름'],
        ['order', '유형 안의 순서. 직무(신입 JOB · 경력 TECH) → 인성(신입 PERSONALITY · 경력 HR) → 더한 순서'],
        ['enabled · liveEnabled', '사용 여부 · 면접 AI 사용 여부(신입은 늘 false)'],
        ['questionTypes[]', 'id · name · enabled'],
        ['maxQuestions · maxFollowUps', '최대 질문 수 · 예상 꼬리 질문 수'],
        ['followUpCount · reportItemCount', '한 번에 추천할 수 · 리포트 항목 수'],
        ['use', 'applicants · interviews · any. 쓰인 곳을 읽을 때 센다'],
        ['last', '그 유형에 하나 남은 면접 종류면 true'],
      ] },
      { api: `PATCH ${A}`, what: '보낸 것만 바꾼다. 바뀐 한 줄을 준다', req: [
        ['enabled', '', '사용 여부'], ['liveEnabled', '', '면접 AI. 경력만 켤 수 있다'], ['name · code', '', 'AG-08 이 쓴다'],
      ] },
      { api: `GET ${A}/question-types`, what: '질문 유형과 생성 설정. AG-05 도 이 응답을 쓴다', res: [
        ['items[]', '질문 유형. 보이는 순서대로'],
        ['ban · banAt · banBy', '공통 금지 질문 · 설정 줄을 고친 때 · 사람'],
        ['setting', 'maxQuestions · maxFollowUps · savedAt · savedBy'],
        ['limits', '두 수의 min · max'],
      ] },
      { api: `PUT ${A}/question-types/{questionTypeId}`, what: '질문 유형 하나를 통째로 고친다. 더하기도 같은 값을 받는다', req: [
        ['name · description', 'Y', '이름 100자 · 설명 500자'],
        ['criteria', 'Y', '질문 생성 기준. 4,000자'],
        ['target', '', 'ALL 이 아니면 RULE(조건에 해당하는 지원자)'],
        ['rule', '', 'RULE 이면 꼭. 「지원자 정보.항목」을 넣은 글 1,000자'],
        ['unsure', '', '애매할 때 SKIP 만들지 않음 · ASK 만들기'],
        ['purpose · group', '', '확인하려는 것 200자 · 묶음 이름 50자'],
        ['onlyFill', '', '위 순위로 모자랄 때만 쓴다'],
        ['examples · fallback · ban', '', '예시 1,000자 · 대체 질문 500자 · 금지 질문 1,000자'],
        ['enabled', '', '이 질문 유형의 사용 여부'],
      ] },
      { api: `POST ${A}/question-types/order`, what: '순서와 순위를 저장한다', req: [
        ['ids[]', 'Y', '그 면접 종류의 질문 유형 전체를 새 순서로'],
        ['ranks', '', '{ id: 순위 }. 첫 줄 1, 다음은 앞과 같거나 하나 크게. 없으면 한 줄에 한 순위'],
      ] },
      { api: `GET ${A}/applicant-sources`, what: '대상 조건에서 고를 수 있는 항목. 표가 아니라 코드가 준다', res: [
        ['items[]', 'key · name · rows(one · many · calc) · toAgent'],
        ['items[].fields[]', 'key · name · type · hint. 이름 · 학교명 · 블라인드 항목은 없다'],
      ] },
    ],
    steps: [
      { t: '질문 유형 더하기 · 고치기(요청 하나가 한 트랜잭션)', rows: [
        ['꼭 채울 칸 · 글 길이 · 같은 이름을 본다', 'QuestionPrepService.check'],
        ['더하기: 맨 아래 순서, 순위는 마지막 + 1 로 넣는다', 'QuestionPrepService.addType'],
        ['고치기: 같은 순위의 다른 줄도 묶음 이름을 맞춘다', 'QuestionPrepService.updateType'],
      ] },
      { t: '지우기 · 순서 저장(저마다 한 트랜잭션)', rows: [
        ['지움 표시를 하고 남은 순서 · 순위를 1부터 다시 매긴다', 'QuestionPrepService.deleteType\nQuestionPrepService.renumber'],
        ['순서 저장: ids 가 전체와 같은지, 순위가 하나씩만 느는지 본다', 'QuestionPrepService.order'],
        ['같은 순위의 묶음 이름을 첫 값으로 맞추고 설정 줄도 고친다', 'QuestionPrepService.order'],
      ] },
      { t: '저장한 설정이 쓰이는 때', rows: [
        ['질문을 만들기 시작하면 목표 질문 수를 질문 묶음에 적어 둔다(신입: 사용 중인 질문 유형 수 × 최대 질문 수, 경력: 최대 질문 수)', 'NewGradGeneration.targetOf\nExpGeneration.startDefault'],
        ['Agent 가 받아 갈 때 사용 중인 질문 유형 · 금지 질문 · 꼬리 질문 수를 준다', 'QuestionPrepService.lookupRules\nQuestionPrepService.lookupSetting'],
        ['만든 질문에 그때의 질문 유형 ID · 이름 · 순위를 남긴다', 'QuestionPrepService.ranksOf'],
      ], note: ['이미 만든 질문은 바뀌지 않는다. 설정을 고쳐도 "다시 만들 것"이 되지 않으니 새 설정으로 바꾸려면 다시 만들기를 누른다.'] },
    ],
    tables: [
      ['ITV_AGENT_MST', '열기 · 사용 여부', '읽기 · 고치기(USE_YN · AI_USE_YN)'],
      ['ITV_QST_TYPE', '질문 유형 · 순서', '읽기 · 넣기 · 고치기 · 지움 표시(SORT_SEQ · PRIO_RANK)'],
      ['ITV_QST_GEN_SET', '열기 · 순서 저장', '읽기 · 수정일 고치기'],
      ['ITV_FLW_SET\nITV_RPT_ITM', '목록', '읽기(추천할 수 · 항목 수)'],
      ['ITV_NEW_QST_MST\nITV_EXP_QST_MST\nITV_EXP_INTV_SCHD', '목록', '읽기(쓰인 곳 세기)'],
    ],
    save: [
      '에이전트 관리의 API 는 모두 관리자만 쓴다(AgentConfigController 의 hasRole ADMIN).',
      '질문 유형의 수에는 제한이 없다. 만드는 질문 수만 최대 질문 수로 막는다. 신입은 질문 유형마다 그 수만큼 만들어, 유형이 많으면 질문도 그만큼 는다(2026-12-28).',
      '사용을 끄면 새 질문을 만들지 않는다. 이미 만든 질문은 남는다.',
    ],
    errors: [
      ['404', 'AGENT_NOT_FOUND', '없거나 지운 면접 종류'],
      ['404', 'QUESTION_TYPE_NOT_FOUND', '없거나 다른 면접 종류의 질문 유형'],
      ['400', 'VALIDATION', '꼭 채울 칸이 비었거나 순서 · 순위가 맞지 않는다. 신입에 면접 AI 를 켠다'],
      ['400', 'TEXT_TOO_LONG', '글이 정한 길이를 넘는다'],
      ['409', 'QUESTION_TYPE_EXISTS', '같은 면접 종류에 같은 이름이 있다'],
    ],
    check: [
      '테스트: AgentConfigApiTest · AgentConfigTextLimitTest · AgentUsageTest',
      `화면에서 부르지 않는 API: GET ${A} (면접 종류 하나 읽기)`,
      '남은 문제: 두 질문 유형의 이름을 서로 바꿔 한 번에 저장하면 첫 요청이 QUESTION_TYPE_EXISTS 로 막힌다. 고친 줄을 하나씩 보내기 때문이다.',
    ] },

  { title: '에이전트 관리: 질문 유형에서 여는 창', flow: 'cfg', cur: 1, base: A,
    wins: [
      { id: 'AG-02', name: '질문을 만드는 규칙', f: [
        ['규칙 읽기', '화면에 적어 둔 글이다. 서버에서 읽지 않는다'],
        ['닫기', '저장하는 것이 없다'],
      ] },
      { id: 'AG-03', name: '질문 유형 추가', f: [
        ['새로 만들기', '빈 줄을 맨 아래 순위에 "새로 추가"로 붙인다'],
        ['다른 곳에서 가져오기', '같은 구분의 다른 면접 종류에서 여러 개를 고른다', `GET ${A}/question-types/importable`],
        ['추가', '고른 것을 맨 아래에 하나씩 붙인다. 서버에는 AG-01 의 저장 때 만든다'],
      ] },
    ],
    ui: [
      '가져온 것은 하나씩 새 순위를 받고 묶음 이름은 비운다. 원래 질문 유형은 그대로다.',
      '이름이 겹치면 " (가져옴)", 또 겹치면 " (가져옴 2)"를 붙인다. 100자를 넘으면 앞의 이름을 줄인다.',
    ],
    apis: [{ api: `GET ${A}/question-types/importable`, what: '같은 구분의 다른 면접 종류에 있는 질문 유형', res: [
      ['groups[]', 'agentId · label(유형 이름 · 면접 종류 이름) · items'],
      ['groups[].items[]', '질문 유형의 모든 칸. 화면이 그대로 옮겨 담는다'],
    ] }],
    steps: [{ t: '가져올 것 읽기', rows: [
      ['같은 구분에서 자기 자신을 뺀 면접 종류를 읽는다. 질문 유형이 없는 곳은 뺀다', 'QuestionPrepService.importable'],
    ] }],
    tables: [['ITV_AGENT_MST\nITV_QST_TYPE', '창 열기', '읽기']],
    save: ['규칙 글(AG-02)은 AgentQuestionTab.vue 에 있다. 만드는 규칙은 프롬프트 표(ITV_PROMPT_MST)의 question 줄과 Agent 의 prompts/question/default.md 에 있으니 바꿀 때 셋을 함께 고친다(표가 먼저 쓰인다).'],
    check: ['테스트: AgentConfigApiTest'] },

  { title: '에이전트 관리: 면접 종류를 더하고 고치기', flow: 'cfg', cur: 0,
    wins: [
      { id: 'AG-04', name: '면접 종류 추가', f: [
        ['이름 · 코드', '이름은 20자까지. 코드 칸은 경력에만 있다'],
        ['설정 고르기', '다른 면접 종류에서 복사하거나 빈 설정으로 시작한다'],
        ['추가', '목록을 다시 읽고 새 면접 종류로 간다', 'POST /agents'],
      ] },
      { id: 'AG-08', name: '면접 종류 고치기 · 지우기', f: [
        ['이름 · 코드', '바뀐 것만 보낸다. 쓰인 곳이 있으면 코드 칸이 잠긴다', 'PATCH /agents/{id}'],
        ['지우기', '한 번 묻고 지운다. 마지막이거나 쓰인 곳이 있으면 단추가 꺼진다', 'DELETE /agents/{id}'],
      ] },
    ],
    apis: [
      { api: 'POST /agents', what: '면접 종류를 더한다. 만든 한 줄을 준다(AG-01 의 GET /agents 와 같은 모양)', req: [
        ['track · applicantType', 'Y', '구분 · 유형. 유형이 그 구분의 것이어야 한다'],
        ['name', 'Y', '20자까지. 같은 유형 안에서 겹치지 않는다'],
        ['code', '', '경력은 꼭. 영문 대문자 · 숫자 · _ · - 30자. 신입은 서버가 붙인다'],
        ['liveEnabled', '', '없으면 복사한 곳의 값, 빈 설정이면 false'],
        ['copyFrom', '', '{ agentId, parts }. parts 는 QUESTION · FOLLOW_UP · REPORT, 없으면 셋 다'],
      ] },
      { api: 'DELETE /agents/{id}', what: '설정까지 함께 지움 표시한다', res: [['ok', '늘 true']] },
    ],
    steps: [
      { t: '더하기(한 트랜잭션)', rows: [
        ['구분 · 유형, 이름, 코드를 차례로 본다', 'AgentConfigService.create\nAgentConfigService.checkName\nAgentConfigService.checkCode'],
        ['복사할 곳이 같은 구분인지 본다', 'AgentConfigService.copySource'],
        ['사용 안 함으로 넣는다. 신입 코드는 KIND_ + ID 뒤 16자리다', 'AgentConfigService.create'],
        ['질문 유형과 생성 설정을 새 ID 로 복사한다. 아니면 비운다', 'QuestionPrepService.createFor'],
        ['꼬리 질문 · 리포트 설정을 복사하거나 기본값으로 채운다', 'FollowUpSettingService.createFor\nReportSettingService.createFor'],
      ] },
      { t: '지우기(한 트랜잭션)', rows: [
        ['유형의 마지막인지, 만든 질문이나 일정이 있는지 본다', 'AgentConfigService.delete\nAgentConfigService.usageOf'],
        ['설정과 면접 종류에 지움 표시를 한다', 'QuestionPrepService.removeAllOf\nFollowUpSettingService.removeOf\nReportSettingService.removeAllOf'],
      ] },
    ],
    tables: [
      ['ITV_AGENT_MST', '더하기 · 고치기 · 지우기', '넣기 · 고치기 · 지움 표시'],
      ['ITV_QST_GEN_SET\nITV_QST_TYPE\nITV_FLW_SET\nITV_RPT_SET\nITV_RPT_ITM', '더하기 · 지우기', '넣기 · 지움 표시'],
      ['ITV_NEW_QST_MST\nITV_EXP_QST_MST\nITV_EXP_INTV_SCHD', '코드 바꾸기 · 지우기', '읽기(쓰인 곳 세기)'],
    ],
    save: ['처음 14개(유형 일곱 × 면접 종류 둘)는 표가 비었을 때 서버가 뜨면서 넣는다(AgentConfigInitializer). 처음에는 서버를 한 대만 먼저 띄운다.'],
    errors: [
      ['400', 'VALIDATION', '구분 · 유형 · 이름 · 코드가 맞지 않거나, 신입의 코드를 바꾸거나 면접 AI 를 켠다'],
      ['409', 'AGENT_NAME_DUPLICATE', '같은 유형에 같은 이름이 있다'],
      ['409', 'AGENT_CODE_DUPLICATE', '같은 유형에 같은 코드가 있다'],
      ['400', 'COPY_TRACK_MISMATCH', '신입과 경력 사이에 복사한다'],
      ['409', 'AGENT_LAST', '유형에 하나 남은 것을 지운다'],
      ['409', 'AGENT_IN_USE', '만든 질문이나 일정이 있는데 지우거나 코드를 바꾼다'],
    ],
    check: [
      '테스트: AgentConfigApiTest · AgentUsageTest',
      '남은 문제: 더한 면접 종류는 사용을 켜도 질문을 만들지 못한다. 코드가 신입 JOB · PERSONALITY, 경력 TECH · HR 인 것만 만든다(NewGradQuestions.interviewType · ExpQuestions.interviewType). 화면은 켜면 만든다고 적는다.',
      '사내에서 할 것: 경력의 코드를 채용 시스템의 면접 종류 코드와 맞춘다.',
    ] },

  { id: 'AG-05', flow: 'cfg', cur: 2, base: A, files: ['features/agent/AgentQuestionTab.vue'],
    f: [
      [3, '최대 질문 수', '1 ~ 10 에서 고른다. 범위는 limits 로 받는다. 신입은 질문 유형마다 만드는 수다'],
      [4, '예상 꼬리 질문 수', '0 ~ 4 에서 고른다. 0이면 만들지 않는다'],
      [5, '공통 금지 질문', '모든 질문 유형에 함께 쓴다. 비워도 된다'],
      [2, '지금 설정 보기', '저장된 값과 저장한 때 · 사람을 보인다', `GET ${A}/question-types`],
      [6, '저장 · 되돌리기', '두 수와 금지 질문을 따로, 바뀐 것만 보낸다', `PUT ${A}/question-setting\nPUT ${A}/question-ban`],
    ],
    apis: [
      { api: `PUT ${A}/question-setting`, what: '두 수를 저장한다. GET question-types 와 같은 응답을 준다(AG-01 참고)', req: [
        ['maxQuestions', 'Y', '1 ~ 10 의 정수. 처음 값 5'], ['maxFollowUps', 'Y', '0 ~ 4 의 정수. 처음 값 2'],
      ] },
      { api: `PUT ${A}/question-ban`, what: '공통 금지 질문을 저장한다. 응답은 위와 같다', req: [['ban', '', '1,000자까지. 비우면 지워진다']] },
    ],
    steps: [{ t: '저장(요청마다 한 트랜잭션)', rows: [
      ['두 수가 모두 범위 안의 정수인지 보고 설정 줄을 고친다', 'QuestionPrepService.saveSetting'],
      ['금지 질문의 길이를 보고 같은 줄을 고친다', 'QuestionPrepService.saveBan'],
    ], note: ['최대 질문 수는 만들기를 시작할 때, 나머지는 Agent 에 보낼 때 읽는다(AG-01 의 "저장한 설정이 쓰이는 때" 참고).'] }],
    tables: [['ITV_QST_GEN_SET', '열기 · 저장', '읽기 · 고치기']],
    save: ['범위와 처음 값은 설정 app.agent-config 에 있다(AgentConfigProperties).', '질문 스타일 묶음은 바탕이 된 기본 묶음의 최대 질문 수를 따른다.'],
    errors: [['400', 'VALIDATION', '두 수가 범위를 벗어나거나 하나가 없다'], ['400', 'TEXT_TOO_LONG', '금지 질문이 1,000자를 넘는다']],
    check: ['테스트: AgentConfigApiTest · AgentConfigTextLimitTest'] },

  { id: 'AG-06', flow: 'cfg', cur: 3, base: A, files: ['features/agent/AgentFollowUpTab.vue', 'features/agent/AgentKindBar.vue', 'features/agent/CopySettingsCard.vue'],
    f: [
      [1, '면접 AI 켜고 끄기', '누르면 바로 저장한다. 꺼지면 이 탭과 리포트 작성 탭이 사라진다', `PATCH ${A}`],
      [2, '지침 적기', '지침과 금지 질문을 적는다. 지침은 꼭 적는다', `GET ${A}/follow-up`],
      [5, '한 번에 추천할 수', '1 ~ 3 에서 고른다'],
      [3, '미리 시험해 보기', '샘플 답변과 지금 화면의 값을 보낸다. 저장하지 않아도 된다', `POST ${A}/follow-up/test`],
      [4, '설정 가져오기', '다른 면접 종류의 값이나 기본값으로 화면만 채운다', `GET /agents\nGET ${A}/follow-up\nGET ${A}/follow-up/default`],
      [6, '저장 · 되돌리기', '화면의 값 전체를 보낸다', `PUT ${A}/follow-up`],
    ],
    ui: ['가져올 곳은 같은 구분에서 면접 AI 를 켠 다른 면접 종류다.', '추천이 적게 오면 온 만큼만 보인다. 금지 항목에 걸리거나 겹친 것은 Agent 가 뺀다.'],
    apis: [
      { api: `GET ${A}/follow-up`, what: '저장된 설정', res: [
        ['prompt · ban', 'AI 에게 주는 지침 · 금지 질문'], ['count', '한 번에 추천할 수'], ['updatedAt · updatedBy', '저장한 적이 없으면 null'],
      ] },
      { api: `GET ${A}/follow-up/default`, what: '기본값(prompt · count · ban). 금지 질문의 기본값은 경력에만 있다' },
      { api: `PUT ${A}/follow-up`, what: '설정을 저장한다. 저장한 값을 준다', req: [
        ['prompt', 'Y', '4,000자까지'], ['count', '', '1 ~ 3. 벗어나면 가까운 값으로 맞춘다'], ['ban', '', '1,000자까지'],
      ] },
      { api: `POST ${A}/follow-up/test`, what: '저장하기 전의 값으로 만들어 본다', req: [
        ['answer', 'Y', '샘플 답변'], ['setting', '', 'prompt · count · ban'],
      ], res: [['items[]', '꼬리 질문 글. count 까지']] },
    ],
    steps: [
      { t: '시험(트랜잭션 없음)', rows: [
        ['면접 AI 가 켜졌는지, 답변이 있는지 본다', 'FollowUpSettingService.test'],
        ['Agent 의 POST /internal/v1/follow-ups/test 를 부른다. 30초까지 기다린다', 'HttpAgentClient.followUpTest'],
        ['만들기 → 금지 항목 검사 → 겹친 것 빼기', 'app/graphs/followup.py'],
      ], note: ['지원자 정보는 보내지 않는다. 답변 · 지침 · 금지 질문 · 수 · 구분 · 면접 종류 이름만 보낸다.'] },
      { t: '저장한 설정이 쓰이는 때(경력 면접 방)', rows: [
        ['마이크가 붙으면 Agent 가 방 정보를 읽는다. 그때 저장된 값을 싣는다', 'ExpRoomCallbacks.context'],
        ['그 값으로 면접 중 꼬리 질문을 만든다', 'app/live/followups.py'],
      ], note: ['면접 중에 질문을 더하면 방 정보를 다시 읽는다. 그때는 새로 저장한 값이 쓰인다.'] },
    ],
    tables: [['ITV_FLW_SET', '열기 · 저장', '읽기 · 고치기'], ['ITV_AGENT_MST', '면접 AI', '고치기(AI_USE_YN)']],
    save: ['면접 AI 를 꺼도 면접 방은 열린다. 녹음 · 받아 적기 · 추천은 입장권에서 막고(ExpRoomService.ticket) AI 리포트는 만들지 않는다(ExpReportWork.skipReason).'],
    errors: [
      ['400', 'VALIDATION', '지침이 비었다. 시험은 답변이 비었다'], ['400', 'TEXT_TOO_LONG', '지침이나 금지 질문이 길다'],
      ['409', 'LIVE_DISABLED', '면접 AI 를 끈 면접 종류로 시험한다'], ['502', 'AGENT_UNAVAILABLE', '시험 때 Agent 에 닿지 못한다'],
      ['502', 'MODEL_FAILED', '시험 때 모델이 답을 만들지 못한다'],
    ],
    check: ['테스트: AgentConfigApiTest · HttpAgentClientTest'] },

  { id: 'AG-07', flow: 'cfg', cur: 4, base: A, files: ['features/agent/AgentReportTab.vue', 'features/agent/CopySettingsCard.vue'],
    f: [
      [1, '리포트 항목 정하기', '이름과 기준을 적는다. 이름은 꼭 적는다', `GET ${A}/report`],
      [4, '항목 더하기', '빈 줄을 맨 아래에 붙인다'],
      [3, '항목 빼기', '화면에서 뺀다. 하나 남으면 꺼진다'],
      [5, '항목마다 정리할 내용', '넷 가운데 하나 이상 고른다'],
      [2, '예시 보기', '첫 항목으로 화면에서 그린다. 서버를 부르지 않는다'],
      [6, '설정 가져오기', '다른 면접 종류의 값이나 기본값으로 화면만 채운다', `GET /agents\nGET ${A}/report\nGET ${A}/report/default`],
      [7, '저장 · 되돌리기', '항목 전체를 순서대로 보낸다', `PUT ${A}/report`],
    ],
    apis: [
      { api: `GET ${A}/report`, what: '저장된 설정', res: [
        ['items[]', 'id · name · description. 순서대로'], ['include', 'good · bad · quote · unknown'],
        ['prompt', '작성 지침'], ['updatedAt · updatedBy', '저장한 적이 없으면 null'],
      ] },
      { api: `GET ${A}/report/default`, what: '구분과 면접 종류에 맞는 기본값(items · include · prompt)' },
      { api: `PUT ${A}/report`, what: '설정을 통째로 바꾼다. 저장한 값을 준다', req: [
        ['items[]', 'Y', '1 ~ 30개. 보낸 순서가 그대로 순서다'],
        ['items[].id', '', '이 면접 종류의 항목이면 고치고, 없거나 모르는 값이면 새로 넣는다'],
        ['items[].name', 'Y', '100자까지. 서로 겹치지 않는다'],
        ['items[].description', '', '500자까지'],
        ['include', 'Y', '넷 가운데 하나 이상 true'],
        ['prompt', 'Y', '4,000자까지'],
      ] },
    ],
    steps: [{ t: '저장(한 트랜잭션)', rows: [
      ['항목 이름 · 길이 · 겹침 · 정리할 내용 · 지침 · 개수를 본다', 'ReportSettingService.save'],
      ['설정 줄을 잠근다. 두 사람이 함께 저장해도 섞이지 않는다', 'ReportSettingRepository.findWithLockByAgentId'],
      ['보내지 않은 항목에 지움 표시를 한다', 'ReportSettingService.save'],
      ['이름이 바뀌는 항목은 잠시 ID 를 이름으로 넣는다', 'ReportSettingService.save'],
      ['순서 · 이름 · 기준을 넣고 새 항목과 설정 줄을 저장한다', 'ReportSettingService.save'],
    ] }],
    tables: [['ITV_RPT_SET', '열기 · 저장', '읽기 · 잠그고 고치기'], ['ITV_RPT_ITM', '열기 · 저장', '읽기 · 넣기 · 고치기 · 지움 표시']],
    errors: [
      ['400', 'VALIDATION', '항목이 없거나 30개를 넘는다. 이름 · 정리할 내용 · 지침이 비었다'],
      ['400', 'TEXT_TOO_LONG', '이름 · 기준 · 지침이 길다'],
      ['409', 'REPORT_ITEM_EXISTS', '항목 이름이 겹친다'],
    ],
    check: [
      '테스트: AgentConfigApiTest',
      '쓰이는 곳: 경력 면접 뒤 AI 리포트. ExpReportWork.request 가 항목 · 정리할 내용 · 지침을 리포트 요청(reportSetting)에 싣고 Agent 가 항목마다 쓴다(2026-12-25).',
    ] },

  { id: 'PS-01', flow: 'cfg', cur: 5, base: P, files: ['features/personas/PersonaPage.vue'],
    f: [
      [null, '화면 열기', '꺼 둔 것까지 만든 순서로 읽는다', 'GET /personas'],
      [2, '질문 스타일 추가', 'PS-02 를 새로 만들기로 연다'],
      [[0.715, 0.275], '고치기 · 지우기', '그 줄의 값으로 PS-02 를 연다'],
      [6, '사용 켜고 끄기', '누르면 바로 저장한다. 다섯을 넘으면 알림만 뜬다', `PATCH ${P}/{id}`],
      [1, '테스트', 'PS-03 을 연다. 사용 중인 것이 없으면 꺼진다'],
      [4, '쓰이는 방법 읽기', '화면에 적어 둔 글이다'],
    ],
    apis: [{ api: 'GET /personas', what: '지우지 않은 질문 스타일. 로그인한 사람은 모두 읽는다', res: [
      ['items[].id · name', 'PSN 으로 시작하는 ID · 이름'],
      ['tone', '배지 색 코드'],
      ['description', '면접위원이 고를 때 보는 글'],
      ['interviewStyle', 'AI 에게 주는 지시문'],
      ['questionLength', 'SHORT 짧게 · MEDIUM 보통 · LONG 자세히'],
      ['followUpGuide · guard', '꼬리 질문 가이드 · 이 스타일만의 지침'],
      ['enabled · updatedAt', '사용 여부 · 마지막으로 고친 때'],
    ] }],
    steps: [
      { t: '질문 스타일이 쓰이는 차례', rows: [
        ['기본 질문을 다 만들면 사용 중인 스타일마다 묶음을 하나씩 더 만든다', 'NewGradGeneration.startPersonaSets\nExpGeneration.startPersonaSets'],
        ['Agent 가 질문을 만들 때 스타일마다 말투를 바꾼 글을 함께 준다(POST /new_grad/pre_questions · /experienced/pre_questions). 함께 오지 않은 스타일은 …/persona_questions 로 따로 만든다', 'app/dsagent/graphs/shared/persona.py'],
        ['받은 글을 저장한다. 글이 모자란 스타일의 묶음은 만드는 중으로 두고 다시 만든다', 'NewGradGeneration.savePersona\nExpGeneration.savePersona'],
      ] },
      { t: '새로 켜거나 더한 스타일의 빠진 묶음 채우기', rows: [
        ['신입: 저녁 자동 생성이 그 지원자에게 만들 기본 질문이 없을 때, 면접일이 가까운 지원자부터', 'NewGradApplicantService.submitNightOf'],
        ['경력: 지원자 정보를 가져올 때', 'ExpAutoGeneration.fillPersonas'],
      ], note: ['잠긴 면접과 기본 질문을 만드는 중인 면접은 건너뛴다. 이미 실패한 묶음도 있는 것으로 보아 다시 만들지 않는다.'] },
    ],
    blocks: [{ h: '바꾸면 이미 만든 질문 묶음은', cols: [{ t: '관리자가 한 일', w: 2, b: 1 }, { t: '질문 묶음', w: 3.9 }], rows: [
      ['글을 고친다', '그대로 둔다. 기본 질문을 다시 만들 때 새 글로 만든다'],
      ['끄거나 지운다', '줄은 남고 면접위원의 칩에서만 빠진다'],
      ['다시 켠다', '있던 묶음이 다시 보인다. 없으면 위의 때에 채운다'],
    ] }],
    tables: [
      ['ITV_PERSONA_MST', '열기 · 스위치', '읽기 · 고치기'],
      ['ITV_NEW_QST_MST\nITV_NEW_QST_DTL\nITV_EXP_QST_MST\nITV_EXP_QST_DTL', '기본 질문을 만든 뒤', '넣기(PERSONA_ID). 이 화면의 API 는 건드리지 않는다'],
    ],
    save: ['사용 중인 것은 다섯 개까지다. 잠그지 않아 두 관리자가 같은 때 켜면 여섯이 될 수 있다.', '화면 이름은 질문 스타일이고 코드 · 표 · API 의 이름은 persona 다.'],
    errors: [['409', 'PERSONA_LIMIT', '이미 다섯인데 스위치로 켠다'], ['404', 'PERSONA_NOT_FOUND', '없거나 지웠다']],
    check: ['테스트: PersonaApiTest · PersonaDeleteGuardTest · NewGradNightBatchTest'] },

  { id: 'PS-02', flow: 'cfg', cur: 5, base: P, files: ['features/personas/PersonaDialog.vue', 'features/personas/persona-examples.js'],
    f: [
      [1, '이름과 설명', '이름 20자 · 설명 120자까지. 꼭 적는다'],
      [3, '배지 색', '고정한 열 가지에서 고른다. 새로 만들 때는 next 를 골라 둔다', `GET ${P}/badge-colors`],
      [4, '면접 스타일', '꼭 적는다. 형용사만 있으면 행동으로 적으라고 알린다'],
      [5, '질문 길이', '짧게 · 보통 · 자세히'],
      [2, '미리보기', '화면에 넣어 둔 견본 글이다. AI 를 부르지 않는다'],
      [6, '지우기', '한 번 묻고 지운다', `DELETE ${P}/{id}`],
      [7, '저장', '새로 만들기는 POST, 고치기는 모든 칸과 updatedAt 을 보낸다', `POST ${P}\nPATCH ${P}/{id}`],
    ],
    ui: ['견본으로 시작하면 빈 칸만 채우고 질문 길이는 견본의 값으로 바꾼다.', '켠 채로 저장했는데 enabled 가 false 로 오면 다섯 개라 꺼 두었다고 알린다.'],
    apis: [
      { api: `GET ${P}/badge-colors`, what: '고를 수 있는 배지 색(BadgeColor 에 고정)', res: [
        ['items[]', 'code · name · light · dark(밝은 · 어두운 화면의 RGB)'], ['next', '새로 만들 때 골라 둘 색'],
      ] },
      { api: `POST ${P}`, what: '새로 만든다. 만든 한 줄을 준다(PS-01 과 같은 모양)', req: [
        ['name · description', 'Y', '20자 · 120자'], ['interviewStyle', 'Y', '1,000자까지'], ['tone', 'Y', '배지 색 코드'],
        ['questionLength', '', '없거나 모르는 값이면 MEDIUM'], ['followUpGuide · guard', '', '저마다 1,000자까지'], ['enabled', '', '보내지 않으면 켠다'],
      ] },
      { api: `PATCH ${P}/{id}`, what: 'name 을 보내면 글 전체를, enabled 만 보내면 사용만 바꾼다', req: [
        ['위의 값', '', 'name 을 보내면 POST 와 같이 검사한다. tone 이 없으면 지금 색을 둔다'], ['updatedAt', '', '읽은 때의 값. 다르면 PERSONA_CHANGED'],
      ] },
      { api: `DELETE ${P}/{id}`, what: '지움 표시를 한다. 응답은 204' },
    ],
    steps: [{ t: '만들기 · 고치기 · 지우기(저마다 한 트랜잭션)', rows: [
      ['고치기는 읽은 뒤 다른 사람이 고쳤는지 먼저 본다', 'PersonaService.patch'],
      ['꼭 채울 칸 · 글 길이 · 같은 이름 · 배지 색을 본다', 'PersonaService.applyText\nPersonaService.requireTone'],
      ['이미 다섯이면 글은 저장하고 사용만 꺼 둔다', 'PersonaService.hasRoomToEnable'],
      ['지우기는 지움 표시만 한다. 같은 이름을 다시 쓸 수 있다', 'PersonaService.delete'],
    ] }],
    tables: [['ITV_PERSONA_MST', '저장 · 지우기', '넣기 · 고치기 · 지움 표시']],
    save: ['만드는 중인 묶음이 있어도 지울 수 있다. 이미 만든 묶음은 PS-01 의 표를 따른다.', '처음 다섯 개는 표가 비었을 때 서버가 뜨면서 넣는다(PersonaInitializer).', '배지 색을 더하면 BadgeColor 와 lib/badge-colors.js 를 함께 고친다.'],
    errors: [
      ['400', 'PERSONA_NAME_REQUIRED', '이름이 비었다'], ['400', 'PERSONA_DESCRIPTION_REQUIRED', '설명이 비었다'], ['400', 'PERSONA_STYLE_REQUIRED', '면접 스타일이 비었다'],
      ['400', 'TEXT_TOO_LONG', '글이 정한 길이를 넘는다'], ['400', 'BADGE_COLOR_INVALID', '목록에 없는 색이다'],
      ['409', 'PERSONA_NAME_TAKEN', '같은 이름이 있다'], ['409', 'PERSONA_CHANGED', '읽은 뒤에 다른 사람이 고쳤다'], ['404', 'PERSONA_NOT_FOUND', '없거나 지웠다'],
    ],
    check: ['테스트: PersonaApiTest · PersonaDesignRulesTest'] },

  { id: 'PS-03', flow: 'cfg', cur: 5, files: ['features/personas/PersonaCompare.vue', 'features/personas/persona-examples.js'],
    f: [
      [1, '질문 유형 고르기', '고르면 아래의 견본이 모두 바뀐다'],
      [2, '원래 질문', '질문 유형마다 넣어 둔 견본 질문이다'],
      [3, '지원자 답변', '모든 질문 스타일에 같은 답변을 쓴다'],
      [5, '바꾼 질문 견주기', '사용 중인 질문 스타일마다 한 칸이다'],
      [6, '꼬리 질문 견주기', '답변 뒤에 이어 묻는 질문을 보인다'],
    ],
    ui: [
      '서버와 AI 를 부르지 않는다. 글은 모두 features/personas/persona-examples.js 의 personaSample 이 만든다.',
      '질문 스타일의 목록은 PS-01 이 읽은 것을 받아 쓴다.',
    ],
    save: [
      '여기서 보이는 글은 실제 AI 의 결과가 아니다. 실제 질문은 Agent 가 기본 질문과 함께 스타일마다 만들어 준다(POST /new_grad/pre_questions · /experienced/pre_questions. PS-01 참고).',
      '실제 AI 로 시험하는 API 는 없다. 꼬리 질문 지침의 시험은 AG-06 에 있다.',
    ] },

  { id: 'SY-01', base: M, files: ['features/admin/AdminPage.vue', 'features/admin/UsersTab.vue'],
    f: [
      [null, '화면 열기', '관리자 부서와 사람을 한 번에 모두 읽는다', `GET ${M}/users`],
      [2, '관리자 추가', 'SY-02 를 연다'],
      [6, '역할 바꾸기', '사람 줄은 SY-05 를 연다. 부서 줄은 관리자에서 빼는 창을 연다', `DELETE ${M}/departments/{code}`],
      [3, '한눈에 보는 숫자', '읽은 목록에서 센다. 곧 만료는 SOON 이다'],
      [4, '거르기와 찾기', '이름 · Knox ID · 부서로 화면에서 거른다. 한 쪽에 20명이다'],
      [5, '권한 기간 보기', '면접위원은 만료일과 마지막 면접일, 관리자는 "기한 없음"'],
    ],
    apis: [
      { api: `GET ${M}/users`, what: '관리자 부서(이름 순) → 관리자 → 면접위원(이름 순)', res: [
        ['kind', 'USER 사람 · DEPARTMENT 부서'],
        ['employeeNo · name · department', 'Knox ID · 이름 · 부서. 이름과 부서는 USERS 에서 읽는다'],
        ['role · adminVia', 'ADMIN · INTERVIEWER. 관리자면 PERSON 개인 · DEPARTMENT 부서'],
        ['hasGrant', '지금 쓸 수 있는 면접위원 권한이 있는가'],
        ['roleAt · roleBy', '권한을 준 때 · 사람. 일정에서 생겼으면 이름이 null'],
        ['grant.state', 'ACTIVE 사용 중 · SOON 3일 안에 만료 · NONE 없음'],
        ['grant.expiresOn · lastDate', '만료일 · 마지막 면접일. 신입 · 경력을 나눈 값도 준다'],
        ['grant.sources[] · daysLeft', '권한이 생긴 일정 · 남은 날'],
        ['me', '나이면 true. 역할을 바꾸지 못한다'],
        ['code · memberCount', '부서 줄에만. 부서 코드 · 든 사람 수'],
      ] },
      { api: `DELETE ${M}/departments/{code}`, what: '그 부서의 관리자 권한을 뺀다. 응답은 204' },
    ],
    steps: [
      { t: '목록 읽기', rows: [
        ['면접위원 권한을 지금 일정에 맞춘다(계산은 공통 장)', 'GrantService.sync'],
        ['관리자 부서 줄을 만든다', 'DepartmentAdmins.rows\nAdminUserService.departmentView'],
        ['개인 관리자와 면접위원을 모아 관리자 먼저, 이름 순으로 놓는다', 'AdminUserService.people\nGrantService.views'],
      ] },
      { t: '관리자 부서 빼기(한 트랜잭션)', rows: [
        ['관리자 바꾸기를 한 번에 하나씩만 하게 잠근다', 'PermissionService.lockAdminChanges'],
        ['나를 빼는지, 관리자가 한 명은 남는지 본다', 'AdminUserService.removeDepartment\nAdminUserService.anotherAdmin'],
        ['그 부서의 권한 줄을 지운다', 'DepartmentAdmins.revoke'],
      ] },
    ],
    tables: [
      ['ITV_PERM_ASGN', '열기 · 빼기', '읽기 · 면접위원 줄 넣기와 고치기 · 부서 줄을 실제로 지운다'],
      ['ITV_PERM_MST', '빼기', 'ADMIN 줄을 잠근다'],
    ],
    save: [
      '부서로만 관리자인 사람은 사람 줄로 나오지 않는다. 면접위원 권한도 있으면 나온다.',
      '사람의 부서 코드가 정확히 같을 때만 그 부서의 관리자다. 아래 부서는 들지 않는다.',
      '이름 · 부서는 사내 표 USERS · DEPARTMENT 에서 읽기만 한다. 찾지 못하면 "-"로 보인다.',
    ],
    errors: [['404', 'DEPARTMENT_NOT_FOUND', '관리자 부서가 아니다'], ['409', 'SELF_ROLE', '내가 그 부서로만 관리자다'], ['409', 'LAST_ADMIN', '빼면 로그인할 수 있는 관리자가 없다']],
    check: ['테스트: UserAdminApiTest · AdminDepartmentApiTest · LastAdminTest · GrantStateTest', '사내에서 할 것: 사내 USERS · DEPARTMENT 를 읽는 권한을 받고 첫 관리자를 app.permission.initial-admins 에 적는다.'] },

  { title: '시스템 관리: 관리자 추가 · 역할 바꾸기', base: M,
    wins: [
      { id: 'SY-02', name: '관리자 추가', f: [
        ['사람 찾기', 'Knox ID 로 한 사람을 찾는다', `GET ${M}/users/lookup`],
        ['부서 찾기', '이름이나 코드로 찾는다. 8개까지 나온다', `GET ${M}/departments`],
        ['추가', '찾은 사람이나 고른 부서를 관리자로 만든다', `POST ${M}/users`],
      ] },
      { id: 'SY-05', name: '역할 바꾸기', f: [
        ['역할 고르기', '맡은 면접이 남았거나 목록에서 빠질 사람이면 미리 알린다'],
        ['저장', '목록을 다시 읽는다. 나와 부서로 관리자인 사람은 바꿀 수 없다', `PATCH ${M}/users/{employeeNo}`],
      ] },
    ],
    apis: [
      { api: `GET ${M}/users/lookup`, what: '추가할 수 있는 한 사람', req: [['employeeNo', 'Y', 'Knox ID']], res: [['employeeNo · name · department', '저장할 Knox ID · 이름 · 부서']] },
      { api: `GET ${M}/departments`, what: '부서 찾기', req: [['q', '', '비면 빈 목록']], res: [['items[]', 'code · name · memberCount · admin(이미 관리자 부서)']] },
      { api: `POST ${M}/users`, what: '관리자로 추가한다. SY-01 의 한 줄을 준다', req: [
        ['employeeNo 또는 departmentCode', 'Y', '사람이나 부서. 둘 다 오면 부서로 본다'], ['role', 'Y', 'ADMIN 만'],
      ] },
      { api: `PATCH ${M}/users/{employeeNo}`, what: '역할을 바꾼다', req: [['role', 'Y', 'ADMIN · INTERVIEWER']], res: [['listed', '바꾼 뒤에도 목록에 나오는가. 나머지는 SY-01 의 한 줄과 같다']] },
    ],
    steps: [
      { t: '추가(한 트랜잭션)', rows: [
        ['관리자 바꾸기를 잠근다', 'PermissionService.lockAdminChanges'],
        ['사람: 이미 목록에 있는지, USERS 에 있는지, 부서로 이미 관리자인지 본다', 'AdminUserService.findNew\nAdminUserService.add'],
        ['부서: DEPARTMENT 에 있는지, 이미 관리자 부서인지 본다', 'AdminUserService.addDepartment'],
        ['기한 없는 관리자 줄을 넣는다', 'PermissionService.grantAdmin\nDepartmentAdmins.grant'],
      ] },
      { t: '역할 바꾸기(한 트랜잭션)', rows: [
        ['잠그고, 목록의 사람인지 · 나인지 · 부서로 받았는지 본다', 'AdminUserService.changeRole'],
        ['면접위원으로 바꾸면 관리자가 한 명은 남는지 본다', 'AdminUserService.anotherAdmin'],
        ['관리자 줄을 넣거나 실제로 지운다', 'PermissionService.grantAdmin\nPermissionService.revokeAdmin'],
      ] },
    ],
    tables: [['ITV_PERM_ASGN', '추가 · 바꾸기', '넣기 · 실제로 지우기(지움 표시를 쓰지 않는다)'], ['ITV_PERM_MST', '추가 · 바꾸기', 'ADMIN 줄을 잠근다']],
    save: ['면접위원은 여기서 추가하지 않는다. 면접 일정에서 저절로 생긴다.', '바뀐 역할은 다음에 토큰을 받을 때(로그인 · 토큰 갱신) 적용된다.'],
    errors: [
      ['409', 'USER_EXISTS', '이미 관리자이거나 목록에 있는 면접위원이다'],
      ['404', 'HR_NOT_FOUND', '재직 · 휴직 중인 사람 가운데 없다'],
      ['404', 'USER_NOT_FOUND', '역할을 바꿀 사람이 목록에 없다'],
      ['404', 'DEPARTMENT_NOT_FOUND', '없는 부서다'],
      ['400', 'ROLE_INVALID', '추가에 ADMIN 이 아닌 값, 바꾸기에 모르는 값이 왔다'],
      ['409', 'ALREADY_ADMIN', '부서로 이미 관리자다'],
      ['409', 'DEPARTMENT_EXISTS', '이미 관리자 부서다'],
      ['409', 'SELF_ROLE', '내 역할을 바꾼다'],
      ['409', 'DEPT_ADMIN', '부서로 받은 관리자를 면접위원으로 바꾼다'],
      ['409', 'LAST_ADMIN', '하나 남은 관리자를 면접위원으로 바꾼다'],
    ],
    check: ['테스트: UserAdminApiTest · AdminDepartmentApiTest · LastAdminTest · PermissionOneRowTest'] },

  { id: 'SY-04', base: M, files: ['features/admin/SystemStatusTab.vue', 'components/SystemStatusPanel.vue'],
    f: [
      [1, '문제가 있는지 보기', '읽은 값으로 화면이 센다. 멈춤 · 지연 · 긴 기다림이 있으면 알린다'],
      [2, '서비스별 상태', '10초마다 다시 읽는다', 'GET /system/status'],
      [3, '밀린 일', '경력 AI 리포트의 대기 · 실행 중 수', 'GET /system/status'],
      [5, '저녁 자동 생성', '상태와 예약한 다시 만들기를 60초마다 읽는다', `GET ${M}/night-batch\nGET /new-grad/seasons\nGET /new-grad/seasons/{seasonId}/questions/regenerate-plan`],
      [4, '기다리는 시간', '평소의 1.5배를 넘으면 주황색이다', 'GET /system/status'],
      [6, 'AI 모델', '보기만 한다. 가짜 모델이면 알린다', `GET ${M}/models`],
    ],
    apis: [
      { api: 'GET /system/status', what: '로그인한 사람은 모두 읽는다. 위쪽 줄의 상태 단추도 쓴다', res: [
        ['checkedAt', '확인한 때'],
        ['services[]', 'key(BACKEND · DB · AGENT · STT · LLM) · name · detail · status · note'],
        ['services[].status', 'OK 정상 · DEGRADED 지연 · DOWN 멈춤'],
        ['waits[]', 'label · seconds(최근 5건 평균) · usual(최근 50건 평균)'],
        ['queue[]', 'label · waiting(PENDING · RETRY) · running'],
        ['dailySessions[]', 'date · count. 최근 7일의 경력 면접 방 수'],
      ] },
      { api: `GET ${M}/models`, what: 'Agent 가 쓰는 모델. 관리자만 읽는다', res: [
        ['agentStatus', 'Agent 의 상태. DOWN 이면 items 가 비어 있다'],
        ['items[].role · kind', 'llm.fast · llm.quality · stt.live · stt.post · 종류(LLM · STT)'],
        ['items[].model · impl', '모델 이름 · 구현 이름'],
        ['items[].fake · status', '가짜 모델인가 · 상태'],
      ] },
      { api: `GET ${M}/night-batch`, what: '저녁 자동 생성의 상태. 관리자만 읽는다', res: [
        ['enabled · start · end · parallel', '켬 여부 · 도는 시간 · 한 번에 만드는 수'],
        ['inWindow · nextStart', '지금 도는 시간인가 · 다음 시작'],
        ['pending · active', '남은 수 · 만드는 중인 수'],
        ['window', 'from · to · succeeded · failed · running · lastSucceededAt'],
        ['pausedAfterFailure', '방금 실패해 쉬고 있는가'],
      ] },
    ],
    steps: [
      { t: '시스템 상태', rows: [
        ['5초 안에 만든 응답이 있으면 그것을 준다', 'SystemStatusService.status'],
        ['DB 에서 걸린 시간 · 밀린 수 · 방 수를 센다', 'SystemStatusService.fillFromDb\nExperiencedStatusService.reportQueue'],
        ['Agent 의 GET /health 로 Agent · 음성 인식 · LLM 의 상태를 정한다', 'HttpAgentClient.health\nSystemStatusService.build'],
      ], note: ['DB 를 읽지 못해도 오류가 아니다. DB 를 DOWN 으로 하고 나머지 목록을 비워 준다.'] },
      { t: '모델 · 저녁 자동 생성', rows: [
        ['Agent 의 GET /health 가 준 모델을 옮긴다. 저장하지 않는다', 'AiModelService.models'],
        ['남은 수와 그 시간의 결과를 센다', 'BriefingNightBatch.status\nNewGradNightBatch'],
      ], note: ['도는 시간은 21:00 ~ 06:00, 한 번에 하나, 실패하면 10분 쉰다(app.briefing.night). 실패한 질문은 밤에 다시 만들지 않는다.', '2026-12-29: 만들 지원자를 생성 요청 표(ITV_GEN_REQ)에 한 명씩 세워 돌린다. 경력의 자동 생성도 같은 줄에서 신입과 번갈아 돈다.'] },
    ],
    tables: [
      ['ITV_EXP_INTV_RPT\nITV_EXP_INTV_SESS', '시스템 상태', '읽기'],
      ['ITV_NEW_QST_MST\nITV_GEN_REQ', '저녁 자동 생성', '읽기'],
    ],
    save: ['모델을 바꾸는 API 는 없다. Agent 의 설정 파일로 바꾼다.', '모델의 주소와 키는 응답에 넣지 않는다.'],
    check: [
      '테스트: SystemStatusTest · AiModelApiTest · NewGradNightBatchTest',
      '남은 문제: 저녁 자동 생성의 수에 경력의 것도 든다고 화면에 적혀 있지만 신입만 센다. NightBatchSource 를 구현한 것이 NewGradNightBatch 뿐이다.',
      '남은 문제: 품질 LLM 을 쓰는 일에 없앤 기능(질문 유형의 대상 조건 테스트)이 남아 있다(lib/labels.js 의 MODEL_SLOT).',
      '사내에서 할 것: Agent 에 사내 LLM 과 음성 인식을 연결하고 가짜 모델 알림이 사라지는지 본다.',
    ] },
];
