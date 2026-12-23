// 1장 공통: 로그인 · 공통 틀 · 어디서나 뜨는 창, 그리고 모든 화면이 함께 따르는 규칙(권한 · 오류 · 코드 값 · DB · 주기 작업 · AI)
module.exports = [
  { divider: '공통', no: '1', sub: '로그인 · 공통 틀 · 권한 · 오류 · 코드 값 · DB · 주기 작업 · AI 서버' },

  { title: '구성과 요청이 가는 길', blocks: [
    { h: '서버와 연결', cols: [{ t: '구간', w: 1.55, b: 1 }, { t: '방식', w: 1.7 }, { t: '인증', w: 2.3 }], rows: [
      ['화면 → 백엔드', 'REST JSON, /api/v1', 'Authorization: Bearer 에 접근 토큰'],
      ['화면 → Agent', 'WebSocket, 경력 면접 방만', '백엔드가 준 방 입장권(IV-08)'],
      ['백엔드 → Agent', 'REST JSON, /internal/v1', 'X-Internal-Key'],
      ['Agent → 백엔드', 'REST JSON, /internal/v1', 'X-Internal-Key (InternalKeyFilter)'],
    ] },
    { h: '나눈 일', list: [
      '백엔드가 기록의 주인이다. DB 에 쓰는 것은 백엔드뿐이고 Agent 는 DB 에 닿지 않는다.',
      'Agent 는 AI 만 한다. 질문 · 리포트 API 는 받은 것으로 결과를 만들어 돌려주고 아무것도 기억하지 않는다. 실시간 면접 방만 상태를 갖는다.',
      '오래 걸리는 AI 작업은 백엔드가 표에 상태를 두고 뒤에서 돌린다. 화면은 응답의 상태를 읽어 다 될 때까지 다시 묻는다.',
      '화면은 api/index.js 의 함수로만 서버를 부른다. 실제 요청은 api/http.js 한 곳에서 나간다.',
    ] },
    { h: '백엔드 폴더', sub: '업무로 먼저 나누고 그 아래를 계층으로 나눈다. 파일이 없는 폴더는 만들지 않는다(PackageStructureTest 가 막는다).', cols: [{ t: '폴더', w: 1.3, b: 1 }, { t: '넣는 것', w: 4 }], rows: [
      ['controller', 'API 주소를 받는 곳. 값을 받고 서비스를 부르기만 한다'],
      ['service', '업무 규칙, 주기 작업의 본문, 바꿔 끼우는 구현'],
      ['repository', '저장 · 고치기 · 지우기와 한 표 읽기(JPA)'],
      ['mapper', '여러 표를 묶는 조회(MyBatis). SQL 은 resources/mapper 의 XML 에만 쓴다'],
      ['entity · dto', 'DB 표 · 요청과 응답, 조회 결과(이름이 Row 로 끝난다)'],
    ] },
    { h: '새 기능을 넣는 차례', cols: [{ t: '', w: 0.28, b: 1 }, { t: '하는 일', w: 5.4 }], rows: [
      ['1', 'API 명세(docs/contract/api-contract.md)를 먼저 고치고 네 레포에 같은 파일로 둔다'],
      ['2', '표나 칸이 바뀌면 엔티티 · 설계 SQL · CHECK · DB 명세서 · 초기화 목록을 함께 고친다'],
      ['3', '서버: 주인 업무의 controller → service → repository 또는 mapper 순서로 만들고 API 테스트를 넣는다'],
      ['4', '화면: api/index.js 와 모의 서버(mocks/server.js)를 함께 고친 뒤 화면을 만든다'],
      ['5', '메뉴가 늘면 router/index.js 와 components/AppShell.vue 에 한 줄씩 더한다'],
    ] },
    { h: '함께 보는 문서', cols: [{ t: '문서', w: 2.6, b: 1 }, { t: '담긴 것', w: 3 }], rows: [
      ['API 명세 (03-api-contract.md)', '모든 API 의 값 하나하나와 WebSocket 이벤트'],
      ['DB 명세서 (docs/db-spec-oracle.md)', '표마다의 칸 · 타입 · CHECK · 인덱스 · 참조'],
      ['명명 규칙 (docs/db-naming-rule.md)', '표 · 칸 이름을 짓는 법과 쓰는 약어'],
      ['페이지별 상세기획서', '같은 화면 번호로 사용자가 할 수 있는 일'],
    ] },
  ] },

  { id: 'COM-01', files: ['features/auth/LoginPage.vue', 'stores/auth.js', 'api/http.js'],
    f: [
      [2, '개발용 계정', '견본 계정을 고르면 Knox ID 칸에 들어간다. 개발할 때만 쓴다', ''],
      [3, 'Knox ID 입력', '비었거나 보내는 중이면 로그인하지 않는다', ''],
      [4, '로그인', '토큰과 사용자 정보를 브라우저 탭에 저장하고, 보던 주소(next)나 역할의 첫 화면으로 간다', 'POST /auth/dev-login'],
      [null, '로그인 유지', '접근 토큰이 끝나 401 이 오면 새로 받아 같은 요청을 한 번 더 보낸다', 'POST /auth/refresh'],
      [5, '사내 로그인 안내', '실제 환경은 SSO 로 들어온다(서버는 자리만 있다)', 'GET /auth/sso/login'],
    ],
    ui: [
      '첫 화면: 관리자는 신입 채용 시즌 목록, 면접위원은 면접 일정.',
      '로그인하지 않고 다른 주소를 열면 로그인 화면으로 보내고 가려던 주소를 next 에 남긴다.',
      '토큰은 sessionStorage 에 둔다. 브라우저 탭을 닫으면 다시 로그인한다.',
      '토큰을 새로 받다가 통신이 끊긴 것이면 로그아웃하지 않는다. 면접 도중에 로그인 화면으로 보내지 않기 위해서다.',
      '새로 받는 요청은 여러 요청이 동시에 401 을 받아도 한 번만 보낸다.',
    ],
    apis: [
      { api: 'POST /auth/dev-login', what: 'local 프로파일에서만 있다. 다른 환경에서는 404 다.', req: [['employeeNo', 'Y', '녹스아이디. 대소문자를 가리지 않는다']],
        res: [['accessToken', '접근 토큰(JWT, HS256). 30분. 안에 사람 ID · 이름 · 역할이 있다'], ['refreshToken', '갱신 토큰. 14일. 한 번 쓰면 버리고 새로 준다'], ['expiresIn', '접근 토큰이 끝나기까지의 초'], ['user', '사용자 정보. GET /me 와 같은 모양이다']] },
      { api: 'GET /me', what: '로그인한 사람의 정보. 지금 화면은 로그인 응답의 user 를 쓰고 이 API 는 부르지 않는다.', res: [['employeeNo, name, department', '녹스아이디 · 이름 · 부서. 사내 USERS 에서 읽는다'], ['role', 'ADMIN 또는 INTERVIEWER'], ['adminVia', 'PERSON(개인) 또는 DEPARTMENT(부서로만). 관리자가 아니면 비어 있다'], ['grant', '면접위원 권한의 상태와 만료일. 관리자는 비어 있다']] },
      { api: 'POST /auth/refresh', what: '갱신 토큰으로 토큰 둘을 새로 받는다. 권한도 다시 본다.', req: [['refreshToken', 'Y', '갱신 토큰']], res: [['(로그인과 같다)', '']] },
      { api: 'POST /auth/logout', what: '갱신 토큰을 버린다.', req: [['refreshToken', '', '있으면 서버에서도 지운다']], res: [['ok', '늘 true']] },
    ],
    steps: [{ t: '로그인과 토큰 갱신(둘 다 같은 길)', rows: [
      ['사내 USERS 에서 녹스아이디로 사람을 찾는다. 재직 · 휴직자만, 같은 아이디가 둘이면 찾지 못한 것으로 본다', 'DbPersonDirectory.find'],
      ['면접 일정을 읽어 면접위원 권한 줄을 다시 맞춘다', 'GrantService.sync'],
      ['쓸 수 있는 권한이 하나도 없으면 막는다', 'GrantService.requireUsable'],
      ['갱신 토큰을 저장한다(메모리 또는 Redis)', 'TokenStore.save'],
      ['역할을 넣은 접근 토큰을 만들어 돌려준다', 'JwtTokenService.createAccessToken'],
    ] }],
    tables: [['ITV_PERM_ASGN', '로그인 · 갱신마다', '권한을 읽는다. 면접위원 줄을 넣기 · 고치기 · 지움'], ['ITV_PERM_MST', '서버가 뜰 때', '권한 두 줄(ADMIN · INTERVIEWER)이 없으면 넣는다']],
    errors: [['401', 'UNAUTHORIZED', '사내 USERS 에 없는 계정이거나 갱신 토큰이 틀렸다'], ['401', 'TOKEN_EXPIRED', '접근 토큰이 끝났다. 화면이 새로 받는다'], ['403', 'GRANT_NONE', '맡은 면접이 없어 면접위원 권한이 없다'], ['501', 'SSO_NOT_IMPLEMENTED', 'ad 프로파일의 사내 로그인을 아직 만들지 않았다']],
    check: [
      '테스트: 없는 계정, 권한 없는 계정, 관리자 · 면접위원의 첫 화면, 30분 뒤 요청 하나가 다시 로그인 없이 되는지.',
      '사내에서 할 것: AdSsoAuthProvider 와 SsoLoginController 에 사내 로그인을 연결한다. 로그인 뒤는 AuthService.issue 를 그대로 쓴다.',
      '사내에서 할 것: 서버가 두 대면 갱신 토큰 저장소(app.token-store.type)를 redis 로 둔다.',
      '남은 문제: 화면의 로그아웃이 갱신 토큰을 보내지 않는다(api/index.js). 서버에는 그 토큰이 끝날 때까지 남는다.',
    ] },

  { id: 'COM-02', title: '메뉴와 머리줄(모든 화면 공통)', files: ['components/AppShell.vue', 'router/index.js', 'components/QuickNavButtons.vue'],
    f: [
      [6, '메뉴로 옮기기', '관리자 화면은 메뉴 다섯, 면접위원 화면은 셋. 목록은 allNav 한 곳에 있다', ''],
      [1, '빠른 이동', '창을 연다(COM-03). Ctrl + K 와 같다', ''],
      [2, '설명 보기', '화면의 긴 안내문을 모두 펴고 접는다. ? 키와 같다', ''],
      [3, '시스템 상태 칩', '30초마다 다시 읽고 가장 나쁜 상태 하나를 보인다', 'GET /system/status'],
      [4, '내 정보', '이름 · 부서 · 역할. 면접위원은 권한이 끝나는 날도 보인다', ''],
      [5, '관리자 · 면접위원 바꾸기', '관리자에게만 있다. 저장하지 않고 지금 주소로 정한다', ''],
      [7, '로그아웃', '토큰을 지우고 로그인 화면으로 간다. 서버가 답하지 않아도 된다', 'POST /auth/logout'],
    ],
    ui: [
      '화면을 막는 것은 router/index.js 의 beforeEach 다: 로그인 안 함 → 로그인 화면, 면접위원이 관리자 주소로 옴 → 자기 첫 화면.',
      '화면을 막는 것은 편의다. 실제 권한은 서버가 API 마다 본다.',
      '관리자가 면접위원 화면을 봐도 자기가 맡은 면접만 나온다. 서버가 로그인한 사람으로 거른다.',
      '경력 면접 방(bare)과 로그인 화면에는 이 틀이 없다. 빠른 이동의 단축키는 면접 방에서도 된다.',
      '면접위원에게는 서비스 이름(LLM · DB)을 보이지 않고 "AI" 라고만 적는다.',
      '없는 주소는 첫 화면으로 보내고 주소창도 바로잡는다.',
    ] },

  { title: '어느 화면에서나 뜨는 창', files: ['components/QuickNav.vue', 'components/SystemStatusPanel.vue', 'components/UnsavedDialog.vue', 'lib/unsaved.js'],
    wins: [
      { id: 'COM-03', name: '빠른 이동', f: [
        ['목록 만들기', '열 때 화면에 그려진 메뉴와 탭을 읽는다. 메뉴를 더해도 고칠 것이 없다', ''],
        ['고르기', '↑ ↓ 와 Enter. 고르면 그 메뉴 · 탭을 누른 것과 같다', ''],
        ['열리지 않을 때', '로그인 전이거나 다른 팝업이 떠 있을 때', '']] },
      { id: 'COM-05', name: '시스템 상태', f: [
        ['연결 상태', '서비스마다 정상 · 지연 · 멈춤', 'GET /system/status'],
        ['기다리는 시간', '평소의 1.5배를 넘으면 색이 바뀐다', ''],
        ['자세한 것', '값을 정하는 방법은 SY-04 에 있다', '']] },
      { id: 'COM-06', name: '저장하지 않은 변경 확인', f: [
        ['뜨는 때', '고친 값이 있는데 다른 화면 · 탭으로 가거나 창을 닫을 때', ''],
        ['버리기', '고치던 값을 버리고 하려던 일을 이어서 한다', ''],
        ['막지 않는 때', '로그인이 풀려 로그인 화면으로 갈 때', '']] },
    ],
    ui: ['새 화면에 저장이 있으면 lib/unsaved.js 의 useUnsavedGuard 를 쓰고 components/UnsavedDialog.vue 에 돌려받은 값을 넘긴다.', '브라우저 탭을 닫거나 새로 고칠 때는 브라우저가 묻는다.', '화면을 다시 읽는 일은 lib/poll.js 의 usePolling 을 쓴다. 화면이 사라지면 저절로 멈춘다.'] },

  { title: '권한', blocks: [
    { h: '역할 둘', cols: [{ t: '역할', w: 1.25, b: 1 }, { t: '생기는 길', w: 2.5 }, { t: '끝나는 때', w: 2 }], rows: [
      ['관리자 (ADMIN)', '시스템 관리에서 사람을 추가하거나(개인), 부서를 추가한다(그 부서 사람 모두)', '기한 없음. 관리자가 거둘 때'],
      ['면접위원 (INTERVIEWER)', '면접 일정에 들어가면 저절로 생긴다. 신입과 경력이 따로다', '마지막 면접일 + 3일의 다음 날 0시'],
    ] },
    { h: '처리 순서: 면접위원 권한 맞추기', cols: [{ t: '', w: 0.28, b: 1 }, { t: '하는 일', w: 3.05 }, { t: '코드', w: 2.55 }], rows: [
      ['1', '사람마다 맡은 면접 가운데 가장 늦은 날을 신입 · 경력 따로 읽는다. 마감한 시즌도 넣고, 지운 시즌 · 조는 뺀다', 'NewGradGrantSource.lastInterviews\nExperiencedGrantSource.lastInterviews'],
      ['2', '사람마다 줄이 없으면 넣고, 끝나는 때가 달라졌으면 고친다', 'PermissionService.syncInterviewers'],
      ['3', '면접일이 앞당겨져 이미 끝난 줄이 되면 지운다', 'PermissionService.sync'],
      ['4', '끝난 줄은 10분마다 지운다', 'PermissionService.deleteExpired'],
    ] },
    { list: ['도는 때: 로그인, 토큰 갱신, 사용자 목록을 읽을 때.', '근거가 없어진 사람(면접에서 모두 빠진 사람)의 줄은 그대로 두고 끝나는 때를 기다린다.', '날 수는 app.grant.days, 관리자 처음 값은 app.permission.initial-admins 다.'] },
    { h: 'API 를 막는 규칙(SecurityConfig)', cols: [{ t: '주소', w: 2, b: 1 }, { t: '누가', w: 3.6 }], rows: [
      ['/api/v1/health\n/api/v1/auth/**', '누구나'],
      ['/api/v1/**', '로그인한 사람. 관리자만 쓰는 것은 컨트롤러에 @PreAuthorize("hasRole(\'ADMIN\')") 를 붙인다'],
      ['/internal/v1/**', 'X-Internal-Key 가 맞는 Agent 만'],
      ['그 밖', '모두 막는다'],
    ] },
    { h: '지킬 것', list: [
      '새 관리자 API 에는 꼭 @PreAuthorize 를 붙인다. 화면에서 메뉴를 숨기는 것만으로는 막히지 않는다.',
      '면접위원 API 는 로그인한 사람의 ID 로 자기 면접만 거른다. 맡지 않은 면접은 없는 것처럼 404 로 답한다.',
      '계정을 넣을 때는 사내 USERS 에서 찾은 녹스아이디만 넣는다. 이름 · 부서는 저장하지 않고 읽을 때 USERS 에서 가져온다(PersonDirectory).',
      '역할은 접근 토큰에 들어 있다. 권한을 거둬도 이미 받은 토큰은 끝날 때까지(최대 30분) 쓸 수 있다.',
    ] },
    { h: 'DB', cols: [{ t: '표', w: 1.9, b: 1 }, { t: '담는 것', w: 3.7 }], rows: [['ITV_PERM_MST', '권한 두 줄'], ['ITV_PERM_ASGN', '사람이나 부서에 준 권한. 받은 곳 · 시작 · 끝']] },
  ] },

  { title: '오류와 응답의 모양', blocks: [
    { h: '오류 응답', sub: '모든 API 가 같다: { "code": "…", "message": "…", "details": {} }. 화면은 message 를 그대로 보인다.', cols: [{ t: '상태', w: 0.5, b: 1 }, { t: 'code', w: 2, b: 1 }, { t: '언제', w: 3.1 }], rows: [
      ['400', 'VALIDATION_FAILED', '보낸 값이 틀렸다. 칸마다의 까닭은 details 에 있다'],
      ['400', 'FILE_TOO_LARGE', '올린 파일이 20MB 를 넘는다'],
      ['401', 'UNAUTHORIZED', '토큰이 없거나 틀렸다'],
      ['401', 'TOKEN_EXPIRED', '접근 토큰이 끝났다'],
      ['403', 'FORBIDDEN', '역할이 맞지 않는다'],
      ['404', '…_NOT_FOUND', '대상이 없거나 볼 수 없는 것이다'],
      ['405', 'METHOD_NOT_ALLOWED', '그 주소에 없는 메서드'],
      ['409', '업무마다 다름', '지금 상태에서 할 수 없다. 화면마다의 표에 적었다'],
      ['409', 'CONFLICT', 'DB 제약에 걸렸다. 동시에 저장한 경우다'],
      ['500', 'INTERNAL_ERROR', '처리하지 못한 오류. 자세한 것은 서버 로그에만 남긴다'],
      ['502', 'AGENT_UNAVAILABLE\nMODEL_FAILED', 'Agent 에 닿지 못했다\nAgent 나 모델이 실패했다'],
    ] },
    { list: ['업무 오류는 ApiException 을 던진다. 모양을 만드는 곳은 GlobalExceptionHandler 하나다.', '보안 필터에서 난 401 · 403 도 SecurityErrorWriter 가 같은 모양으로 쓴다.'] },
    { h: '값의 모양', list: [
      'JSON 이름은 camelCase, 시각은 ISO-8601 에 시차를 붙인다(예: 2026-11-13T14:00:00+09:00). 업무 시간대는 Asia/Seoul 이다.',
      '목록은 items 안에 담는다. 쪽이 있으면 page(0부터) · size · total 이 함께 온다.',
      '지금 시각은 Times.now, 오늘은 Times.today 로만 얻는다. 서버의 시간대에 기대지 않는다.',
      '받아 온 값이 칸보다 길다고 서버가 말없이 자르지 않는다. 오류로 알리거나 칸을 늘린다.',
    ] },
    { h: '화면에서 오류를 다루는 법', cols: [{ t: '경우', w: 1.6, b: 1 }, { t: '하는 일', w: 4 }], rows: [
      ['서버에 닿지 못함', 'ApiError 의 code 가 NETWORK. "서버에 연결할 수 없습니다" 를 보인다'],
      ['401', '토큰을 새로 받아 한 번 더 보낸다. 안 되면 로그인 화면으로 간다'],
      ['목록을 읽지 못함', 'components/LoadFailed.vue 로 까닭과 다시 읽기 단추를 보인다'],
      ['저장이 안 됨', '창을 닫지 않고 고친 값을 그대로 둔다. 까닭을 알림으로 보인다'],
    ] },
    { h: '서버가 살아 있는지', cols: [{ t: 'API', w: 1.9, b: 1 }, { t: '쓰는 곳', w: 3.7 }], rows: [['GET /health', '로그인 없이 부른다. Agent 가 멈춰도 status 는 UP 이고 agent 만 DOWN 이다. 부하 분산 장치의 확인용이다']] },
  ] },

  { title: '상태와 코드 값', blocks: [
    { h: '면접', cols: [{ t: '이름', w: 1.5, b: 1 }, { t: '값', w: 4.1 }], rows: [
      ['구분(track)', 'NEW_GRAD 신입 · EXPERIENCED 경력'],
      ['면접 종류', 'JOB: 신입 기술면접 · 경력 기술면접\nPERSONALITY: 신입 임원면접 · 경력 HR면접'],
      ['지원자 유형', '신입: OPEN 공채 · INTERN 인턴 · SCHOLARSHIP 장학생\n경력: CAREER 일반 경력 · PHD 박사 · CAREER_MASTER 경력 석사 · CAREER_PHD 기업경력+박사'],
      ['채용 시즌', 'READY 면접 준비 · OPEN 면접 진행 · CLOSED 마감'],
      ['면접 방(경력)', 'CREATED 만듦 · LIVE 진행 중 · ENDED 끝남'],
    ] },
    { h: 'AI 작업', cols: [{ t: '대상', w: 1.5, b: 1 }, { t: '값', w: 4.1 }], rows: [
      ['사전 리포트', 'RUNNING 만드는 중 · RETRY 다시 시도를 기다림 · SUCCEEDED 됨 · FAILED 실패'],
      ['질문 묶음', 'RUNNING · RETRY · OK 정상 · SHORT 개수 부족 · FALLBACK 대체 질문 · FAILED 실패'],
      ['질문 묶음의 범위', 'ALL 모두 만들기 · SELECTED 고른 질문만'],
      ['질문을 만든 까닭', 'FIRST 처음 · MANUAL 사람이 누름 · APPLICANT_INFO_CHANGED 지원자 정보가 바뀜(신입) · ATTACHMENT_CHANGED 첨부파일이 바뀜(경력) · PREVIOUS_INTERVIEW 기술면접이 끝남(경력)'],
      ['AI 리포트(경력)', 'PENDING 기다림 · RUNNING · RETRY · SUCCEEDED · FAILED · SKIPPED 만들지 않음'],
      ['첨부파일(경력)', 'WAITING 기다림 · RUNNING · OK · LOW 글자 적음 · FAILED 추출 실패 · DOWNLOAD_FAILED 받기 실패'],
    ] },
    { h: 'AI 작업이 함께 따르는 규칙', list: [
      '실패하면 5분 뒤에 같은 줄로 다시 한다. 모두 세 번 하고 그래도 안 되면 실패로 둔다.',
      '만드는 중인 채 30분이 지난 줄은 서버가 멈춘 것으로 보고 오류로 친다.',
      '고른 질문만 다시 만들기는 이어서 만들 수 없어 12분이 지나면 멈춘 것으로 본다.',
      '동시에 도는 수는 app.jobs.max-pool-size(지금 24)다. 넘으면 줄을 선다.',
      '횟수와 시간은 application.yml 의 app.new-grad.generation, app.experienced.generation, app.experienced.report 에 있다.',
    ] },
    { h: '코드 값을 고칠 때', list: ['화면의 이름과 색은 lib/labels.js 한 곳에 있다.', '값을 더하면 표의 CHECK 제약도 함께 고친다. 빠뜨리면 저장할 때 409 CONFLICT 가 난다.'] },
  ] },

  { title: 'DB 를 다룰 때', blocks: [
    { h: '공통 규칙', list: [
      '표는 55개이고 이름은 ITV_ 로 시작한다. 개발 환경은 앞에 DEV_ 가 붙는다(app.db.table-prefix).',
      '거의 모든 표에 공통 칸이 있다: REG_ID · REG_DT(등록), UPD_ID · UPD_DT(수정), DEL_YN(삭제). 서버가 넣은 줄의 ID 는 SYSTEM 이다.',
      '글자 ID 는 머리글자 3자 + 날짜 8자 + 번호 8자다. DatedIdGenerator 가 만든다.',
      '참 · 거짓은 Y · N, 시각은 업무 시간대의 값으로 넣는다.',
      '개인정보 칸은 이름 끝이 _ENC · _HASH 인 칸을 짝으로 둔다. 지금은 비어 있고 암호화는 사내에서 한다.',
    ] },
    { h: '외래 키와 유니크가 없다', sub: 'DB 가 막아 주지 않으므로 서버가 지킨다. CHECK 제약은 건다.', list: [
      '윗줄을 지울 때 딸린 줄도 같은 트랜잭션에서 지운다. 지우는 차례는 딸린 것이 먼저다.',
      '넣기 전에 윗줄이 있는지 확인한다.',
      '겹치면 안 되는 것은 넣기 전에 찾아본다. 두 사람이 동시에 할 수 있으면 윗줄을 잠근다.',
      '조회에서 짝이 없는 줄이 나올 수 있다고 보고 만든다.',
      '어긋난 줄은 db/oracle/check-references.sql 로 찾는다. 테스트 DB 에는 외래 키를 걸어 빠뜨린 곳을 잡는다.',
    ] },
    { h: 'JPA 와 MyBatis', cols: [{ t: '일', w: 3, b: 1 }, { t: '쓰는 것', w: 2.6 }], rows: [
      ['저장 · 고치기 · 지우기', 'JPA'], ['한 표 읽기', 'JPA repository'], ['두 표 이상을 묶는 목록 · 검색 · 집계', 'MyBatis 조회 매퍼(XML)'],
    ] },
    { list: ['SQL 은 Oracle 19c 와 테스트용 H2 양쪽에서 돌아야 한다. ROWNUM · CONNECT BY · SYSDATE 를 쓰지 않는다.', 'IN 목록은 1,000개까지다. Chunks.of 로 나눠 부른다.', '값은 #{} 로만 넘긴다.'] },
    { h: '표를 새로 만드는 차례', cols: [{ t: '', w: 0.28, b: 1 }, { t: '파일(db/oracle)', w: 2.2 }, { t: '하는 일', w: 3.2 }], rows: [
      ['1', 'reset-app-tables.sql', '우리 표를 모두 지운다'], ['2', 'schema.sql', '표 · 기본 키 · 인덱스 · 시퀀스를 만든다'], ['3', 'design-constraints.sql', 'CHECK · 기본값 · 칸 설명을 건다'],
    ] },
    { h: '사내에 있는 표', cols: [{ t: '표', w: 1.6, b: 1 }, { t: '쓰는 법', w: 4 }], rows: [['USERS · DEPARTMENT', '사람과 부서. 읽기만 한다. 만들거나 고치지 않는다'], ['SHEDLOCK', '주기 작업의 잠금. 사내 기본 레포의 것을 쓴다']] },
  ] },

  { title: '주기 작업', blocks: [
    { h: '서버가 스스로 도는 일', sub: '도는 때는 scheduler 폴더의 Schedules 한 곳에 있고 하는 일은 업무 쪽 서비스에 있다.', cols: [{ t: '언제', w: 1.05, b: 1 }, { t: '하는 일', w: 2.75 }, { t: '코드', w: 2.1 }], rows: [
      ['15초마다', '신입 접수 셋을 차례로: 예약한 다시 만들기 → 사전 리포트가 없는 지원자 → 저녁 자동 생성(21:00 ~ 06:00)', 'Schedules.newGradSubmit'],
      ['30초마다', '신입 사전 리포트 · 질문 만들기의 다시 시도와 멈춘 줄 정리', 'Schedules.newGradGeneration'],
      ['매일 00:10', '채용 시즌의 시작 · 마감과 오래된 시즌 지움 표시', 'Schedules.newGradSeasonClose'],
      ['매일 19:30', '경력 지원자 정보와 면접 일정 가져오기', 'Schedules.expAutoSync'],
      ['30초마다', '경력 사전 리포트 · 질문 만들기의 다시 시도와 멈춘 줄 정리', 'Schedules.expGeneration'],
      ['30초마다', '경력 면접 뒤 AI 리포트 만들기', 'Schedules.expReport'],
      ['30초마다', 'AI 리포트 메일 보내기', 'Schedules.expMail'],
      ['5분마다', '멈춘 첨부파일 받기 · 추출 정리', 'Schedules.expExtractRecovery'],
      ['10분마다', '끝난 권한 줄 지우기', 'Schedules.expirePermissions'],
    ] },
    { h: '서버가 여러 대일 때', list: [
      '한 대만 돌아야 하는 것에는 @SchedulerLock 을 붙인다: 신입 접수(newgrad-submit), 시즌 마감, 경력 가져오기.',
      '잠금은 SHEDLOCK 표에 적는다. 다른 서버가 잡고 있으면 기다리지 않고 그 차례를 건너뛴다.',
      '나머지는 서버마다 돈다. 한 줄을 한 서버만 가져가게 되어 있거나 겹쳐도 결과가 같다.',
      '도는 중에 서버가 죽으면 잠금이 풀리는 데 신입 접수는 5분, 나머지 둘은 30분이 걸린다.',
    ] },
    { h: '새 주기 작업을 넣을 때', list: [
      'Schedules 에 메서드 하나를 더하고 본문은 업무 서비스에 둔다. 다른 곳에 @Scheduled 를 쓰면 SchedulesTest 가 실패한다.',
      '스케줄러 스레드는 하나다. 오래 걸리는 일은 접수만 하고 실제 일은 aiJobExecutor 에 맡긴다.',
      '겹쳐 돌면 안 되는 일이면 잠금을 붙인다. 메서드는 public 이어야 한다.',
      '오류는 업무 서비스가 잡아 로그에 남긴다.',
    ] },
    { h: '처리 순서: 뒤에서 도는 AI 작업', cols: [{ t: '', w: 0.28, b: 1 }, { t: '하는 일', w: 5.6 }], rows: [
      ['1', '접수: 표에 만드는 중인 줄을 넣고 트랜잭션을 끝낸다. 화면에는 바로 답한다'],
      ['2', '실행: 작업 스레드가 자료를 모아 Agent 를 부른다. 부르는 동안 트랜잭션을 열어 두지 않는다'],
      ['3', '저장: 새 트랜잭션에서 줄이 아직 그대로인지 보고 결과를 넣는다'],
      ['4', '실패: 다시 시도할 때를 적는다. 주기 작업이 때가 되면 다시 돌린다'],
    ] },
  ] },

  { title: 'AI 서버와 주고받는 것', blocks: [
    { h: '백엔드가 Agent 를 부르는 것(AgentClient)', cols: [{ t: 'Agent API', w: 2.75, b: 1 }, { t: '하는 일', w: 2.25 }, { t: '쓰는 화면', w: 0.9 }], rows: [
      ['POST /internal/v1/briefings', '사전 리포트, 면접 종류별 요약, 확인할 점, 질문을 만든다. 무엇을 만들지는 parts 로 고른다', 'NG-05 EX-02'],
      ['POST /internal/v1/briefings/follow-ups', '고른 예상 꼬리 질문만 다시 만든다', 'NG-08 EX-05'],
      ['POST /internal/v1/briefings/restyle', '만든 질문의 말투만 질문 스타일에 맞게 바꾼다', 'PS-02'],
      ['POST /internal/v1/follow-ups/test', '저장하기 전의 지침으로 꼬리 질문을 만들어 본다', 'AG-06'],
      ['POST /internal/v1/rooms/{room_id}/finalize', '면접이 끝난 방의 남은 음성을 처리하고 다시 받아 적기를 시작한다', 'IV-08c'],
      ['POST /internal/v1/reports', '면접 뒤 AI 리포트를 만든다', 'EX-07'],
    ] },
    { h: 'Agent 가 백엔드를 부르는 것', cols: [{ t: '백엔드 API', w: 3.35, b: 1 }, { t: '하는 일', w: 2.5 }], rows: [
      ['GET /internal/v1/rooms/{roomId}/context', '방에 필요한 질문 · 지원자 요약을 읽는다'],
      ['POST /internal/v1/rooms/{roomId}/utterances', '받아 적은 말을 저장한다'],
      ['POST /internal/v1/rooms/{roomId}/follow-ups', '만든 꼬리 질문을 저장한다'],
      ['PUT /internal/v1/rooms/{roomId}/refined-transcript', '다시 받아 적은 전사로 바꾼다'],
      ['POST /internal/v1/rooms/{roomId}/events', '방의 상태를 알린다'],
    ] },
    { list: ['Agent 가 저장에 실패하면 줄을 세워 다시 보낸다(app/backend/outbox.py). 그래서 백엔드는 같은 것이 두 번 와도 한 번만 저장한다. 자세한 것은 IV-08c 에 있다.'] },
    { h: 'AI 에 보내는 자료의 규칙', list: [
      '백엔드가 자료를 모아 보낸다. Agent 가 스스로 찾아 읽지 않는다.',
      '이름 · 연락처 · 학교명과 블라인드 칸은 보내지 않는다. 글 속에 든 것은 가린다(ProfileMask). 자세한 것은 EX-02 에 있다.',
      '지원자가 쓴 글은 프롬프트에서 태그로 감싸 지시로 읽히지 않게 한다.',
      '만든 질문은 Agent 가 블라인드 규칙(config/blind_rules.yaml)으로 한 번 더 거른다.',
    ] },
    { h: '제한 시간(초)', cols: [{ t: '일', w: 2.6, b: 1 }, { t: '신입', w: 1.5 }, { t: '경력', w: 1.5 }], rows: [['사전 리포트 · 질문 만들기', '120', '300'], ['AI 리포트', '120', '3,600'], ['꼬리 질문 시험', '30', '30'], ['면접 방 마무리', '-', '30']] },
    { h: '프롬프트와 모델의 자리(interview-agent-v2)', cols: [{ t: '폴더', w: 1.6, b: 1 }, { t: '담긴 것', w: 4 }], rows: [
      ['app/prompts', 'AI 에 보내는 글. 화면에서 고친 지침이 여기에 끼워진다. DB 의 프롬프트 표(ITV_PROMPT_MST)는 만들기만 했고 아직 읽는 곳이 없다'],
      ['app/graphs', '일마다의 차례. 만들기 → 모양 검사 → 규칙 검사'],
      ['app/schemas', '백엔드와 주고받는 값의 모양'],
      ['app/providers', '모델을 부르는 구현. 고르는 것은 config/providers.yaml 이다'],
    ] },
    { h: '다른 것으로 바꿔 끼우는 자리', cols: [{ t: '설정', w: 2.45, b: 1 }, { t: '값', w: 3.2 }], rows: [
      ['app.agent.mode', 'http 실제 Agent · fake 가짜 답(시험용)'],
      ['app.hr.mode', 'db 사내 USERS · fake 견본'],
      ['app.experienced.source', 'view 채용 시스템 · fake 견본'],
      ['app.experienced.extractor', 'fake 만 있다. 실제 추출기는 사내에서 만든다(AttachmentExtractor)'],
      ['app.mail.mode', 'off 보내지 않음 · log 로그에만 · knox 사내 메일(KnoxMailSender 를 사내에서 채운다)'],
      ['app.token-store.type', 'memory · redis'],
    ] },
    { h: '화면에서 쓰지 않는 Agent API', list: ['POST /internal/v1/evaluations(점수 매기기), POST /internal/v1/blind/check(블라인드 검사), GET /internal/v1/stats(운영 통계)는 Agent 에 있지만 지금 백엔드가 부르지 않는다.'] },
  ] },
];
