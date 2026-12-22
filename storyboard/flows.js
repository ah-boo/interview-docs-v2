// 화면 시나리오의 흐름 장: 장마다 업무 흐름(누가 언제 무엇을)과 화면 이동(어느 화면에서 어느 화면으로, 갈림 조건)을 그린다.
// 화면 이동과 조건은 프런트 코드(router, 각 화면 파일, 모의 서버)에서 확인한 것이다(2026-12-22, main 과 같은 코드).
// 단계 목록(STEPS)은 흐름도와 화면 장의 흐름 띠가 함께 쓴다. lane: 0 관리자 · 1 시스템(AI) · 2 면접위원

const STEPS = {
  cfg: [
    { k: '면접 종류', t: '면접 종류', sub: '유형마다 두고\n사용 여부를 켠다', ids: 'AG-04 · 08 · 09' },
    { k: '질문 유형', t: '질문 유형', sub: '우선순위 · 대상 조건\n· 질문 생성 기준', ids: 'AG-01 ~ 03' },
    { k: '생성 설정', t: '생성 설정', sub: '질문 수 · 예상 꼬리\n질문 수 · 금지 질문', ids: 'AG-05' },
    { k: '꼬리 질문 추천', t: '꼬리 질문 추천', sub: '면접 중 추천 지침\n(면접 AI 를 켠 종류)', ids: 'AG-06' },
    { k: '리포트 작성', t: '리포트 작성', sub: '리포트 항목과\n작성 기준', ids: 'AG-07' },
    { k: '질문 스타일', t: '질문 스타일', sub: '묻는 방식을 바꾸는\n규칙(다섯 개까지)', ids: 'PS-01 ~ 03' },
  ],
  ng: [
    { lane: 0, k: '시즌 등록', t: '채용 시즌\n등록', sub: '이름만 정한다', ids: 'NG-01 · 02' },
    { lane: 0, k: '지원자 파일', t: '지원자 파일\n올리기', sub: '엑셀 8종', ids: 'NG-03 · 04' },
    { lane: 1, k: '리포트 · 질문', t: '리포트 · 질문\n만들기', sub: '밤에 차례로', ids: 'NG-05 · 06', uses: true },
    { lane: 0, k: '질문 확인', t: '질문 확인', sub: '다시 만들기', ids: 'NG-07 ~ 10' },
    { lane: 0, k: '일정 파일', t: '일정 파일\n올리기', sub: '조 고치기', ids: 'NG-11 ~ 16' },
    { lane: 1, k: '권한 주기', t: '면접위원\n권한 주기', sub: '일정에서 계산', ids: 'SY-01' },
    { lane: 2, k: '조 준비', t: '조 준비', sub: '미리 읽기', ids: 'IV-01 ~ 03' },
    { lane: 2, k: '조 면접', t: '조 면접', sub: '물은 질문 표시', ids: 'IV-04 · 04f' },
    { lane: 0, k: '시즌 마감', t: '시즌 마감', sub: '종료일 다음 날\n자동', ids: 'NG-17 · 18' },
  ],
  ex: [
    { lane: 0, k: '가져오기', t: '지원자 · 일정\n가져오기', sub: '채용 시스템에서', ids: 'EX-01' },
    { lane: 1, k: '첨부파일 추출', t: '첨부파일\n글 추출', sub: '달라진 것만', ids: 'EX-02b · 03' },
    { lane: 1, k: '리포트 · 질문', t: '리포트 · 질문\n만들기', sub: 'HR면접은\n기술면접 뒤', ids: 'EX-02', uses: true },
    { lane: 0, k: '질문 확인', t: '질문 확인', sub: '다시 만들기', ids: 'EX-04 · 05' },
    { lane: 0, k: '일정 확인', t: '일정 확인', sub: '보기만 한다', ids: 'EX-06' },
    { lane: 2, k: '면접 전', t: '면접 전', sub: '미리 읽기', ids: 'IV-05 · 06' },
    { lane: 2, k: '면접 방', t: '면접 방', sub: '실시간 기록 ·\n꼬리 질문 추천', ids: 'IV-07 · 08', uses: true },
    { lane: 2, k: '면접 후', t: '면접 후', sub: 'AI 리포트 ·\n대화 기록', ids: 'IV-09 · 10' },
    { lane: 1, k: 'AI 리포트 · 메일', t: 'AI 리포트 ·\n메일 발송', sub: '관리자가 확인', ids: 'EX-07 · 08', uses: true },
  ],
  ops: [
    { k: '로그인', t: '로그인', ids: 'COM-01' },
    { k: '공통 틀', t: '공통 틀', ids: 'COM-02 · 03 · 05 · 06' },
    { k: '사용자와 권한', t: '사용자와 권한', ids: 'SY-01 · 02 · 05' },
    { k: '시스템 상태', t: '시스템 상태', ids: 'SY-04' },
  ],
};

// ── 전체 흐름 지도 ──────────────────────────────────────
function overall(d) {
  const { C, X0, XW, TOP } = d;
  const s = d.slide('전체 흐름 지도: 이 문서의 장은 흐름을 따른다');
  const rows = [
    { name: '기준 설정', ch: '2장', who: '관리자', steps: STEPS.cfg },
    { name: '신입', ch: '3장', who: '관리자 → 면접위원', steps: STEPS.ng },
    { name: '경력', ch: '4장', who: '관리자 → 면접위원', steps: STEPS.ex },
    { name: '운영', ch: '5장', who: '모두 · 관리자', steps: STEPS.ops },
  ];
  const lx = X0 + 1.7, lw = XW - 1.7, gap = 0.14, bw = (lw - 8 * gap) / 9, bh = 0.66, y0 = TOP + 0.2, dy = 1.08;
  rows.forEach((r, i) => {
    const y = y0 + i * dy;
    d.text(s, r.name, X0, y + 0.02, 1.0, 0.34, { fs: 14, bold: true });
    d.text(s, r.ch, X0 + 1.02, y + 0.04, 0.6, 0.3, { fs: 10.5, bold: true, color: C.blue });
    d.text(s, r.who, X0, y + 0.38, 1.65, 0.26, { fs: 9, color: C.sub });
    r.steps.forEach((st, k) => {
      const x = lx + k * (bw + gap);
      d.box(s, x, y, bw, bh, st.t, k === 0 ? { fill: C.blue, line: C.blue, color: C.white, bold: true, fs: 9.5, m: 2 }
        : st.uses ? { fill: C.soft, line: C.blue, lw: 1, fs: 9.5, m: 2 } : { fs: 9.5, m: 2 });
      if (k < r.steps.length - 1) d.arrow(s, x + bw + 0.02, y + bh / 2, x + bw + gap - 0.02, y + bh / 2);
    });
  });
  const yb = y0 + 4 * dy - 0.14;
  d.rule(s, yb);
  d.label(s, '읽는 법', X0, yb + 0.1);
  d.text(s, d.bullets([
    '장마다 흐름도가 먼저 나온다: 누가 언제 무엇을 하는지(업무 흐름), 어느 화면에서 어느 화면으로 가는지(화면 이동).',
    '이어서 흐름의 단계 순서대로 화면 장이 나온다. 화면 장의 맨 위 띠가 지금 단계를 알려 준다.',
    '파란 선 상자는 기준 설정(2장)에서 정한 값을 쓰는 단계다. 화면 번호로 찾으려면 부록의 화면 목록을 본다.',
  ]), X0, yb + 0.42, XW, 0.85, { valign: 'top', after: 2 });
}

// ── 2장 기준 설정 ───────────────────────────────────────
function cfgFlow(d) {
  const { C, X0, XW, TOP } = d;
  const s = d.slide('기준 설정 ① 무엇을 정하고 어디에 쓰이는가');
  const st = STEPS.cfg, n = st.length, gx = 0.18, lw = 1.35, bw = (XW - lw - (n - 1) * gx) / n, y1 = TOP + 0.3, bh = 1.05, y2 = y1 + bh + 0.95, bh2 = 1.25;
  const uses = [
    '지원자 · 질문 · 일정\n화면의 면접 종류 탭.\n꺼 두면 만들지 않는다',
    '사전 리포트의 핵심 검증\n사항과 질문 만들기.\n조건에 맞는 지원자에게만',
    '지원자 한 명의 질문 수와\n질문마다 붙는\n예상 꼬리 질문 수',
    '경력 면접 방에서\n답변이 끝날 때마다\n추천하는 꼬리 질문',
    '경력 면접이 끝난 뒤\n만드는 AI 리포트의\n항목과 내용',
    '질문마다 스타일별 문장을\n미리 만든다. 면접위원이\n칩으로 골라 본다',
  ];
  d.text(s, '관리자가\n정하는 것', X0, y1, lw, bh, { fs: 12, bold: true });
  d.text(s, '쓰이는 곳', X0, y2, lw, bh2, { fs: 12, bold: true });
  d.rule(s, y1 - 0.2);
  d.line(s, X0, y2 - 0.2, X0 + XW, y2 - 0.2);
  d.line(s, X0, y2 + bh2 + 0.2, X0 + XW, y2 + bh2 + 0.2);
  st.forEach((x, i) => {
    const bx = X0 + lw + i * (bw + gx);
    d.box(s, bx, y1, bw, bh, [
      { text: x.t, options: { bold: true, fontSize: 10.5, breakLine: true } },
      { text: x.sub, options: { fontSize: 9, breakLine: true } },
      { text: x.ids, options: { fontSize: 8.5, color: C.sub } }], { m: 2 });
    d.badge(s, i + 1, bx - 0.1, y1 - 0.11);
    d.arrow(s, bx + bw / 2, y1 + bh + 0.03, bx + bw / 2, y2 - 0.03);
    d.box(s, bx, y2, bw, bh2, uses[i], { fill: C.soft, line: C.blue, lw: 1, fs: 9, m: 2 });
  });
  const yn = y2 + bh2 + 0.36;
  d.text(s, d.bullets([
    '에이전트 관리는 구분(신입 · 경력) → 유형 → 면접 종류 순서로 고르고, 그 면접 종류의 설정 네 가지(2 ~ 5)를 탭으로 고친다.',
    '꼬리 질문 추천과 리포트 작성 탭은 "면접 AI 사용 여부"를 켠 면접 종류에서만 보인다. 그 스위치는 경력에만 있다.',
    '고친 값은 "저장"을 눌러야 반영된다. 저장하지 않고 다른 곳으로 가려 하면 확인 창(COM-06)이 뜬다.',
  ]), X0, yn, XW, d.BOTTOM - yn, { color: C.sub, valign: 'top', after: 2 });
}

function cfgNav(d) {
  const s = d.slide('기준 설정 ② 화면 이동');
  const m = d.navmap(s, { y: d.TOP + 0.45, cols: 6, rowH: 1.15, bh: 0.66 });
  // 첫 줄: 하위 탭
  m.node('AG-01', 0, 0, { name: '질문 유형' });
  m.node('AG-05', 1, 0, { name: '생성 설정' });
  m.node('ai', 2, 0, { type: 'cond', name: '면접 AI 를\n켰는가' });
  m.node('AG-06', 3, 0, { name: '꼬리 질문 추천' });
  m.node('AG-07', 4, 0, { name: '리포트 작성' });
  m.node('COM-06', 5, 0, { type: 'dialog', name: '저장 안 한 변경 확인' });
  m.edge('AG-01', 'AG-05', '하위 탭');
  m.edge('AG-05', 'ai');
  m.edge('ai', 'AG-06', '켰을\n때만');
  m.edge('AG-06', 'AG-07', '하위 탭');
  m.edge('AG-07', 'COM-06', '저장 안 한\n값이 있음', { dash: true });
  m.note('"면접 AI 사용 여부"를 켠 면접 종류에서만 두 탭이 보인다. 스위치는 경력에만 있다.', m.N['AG-06'].l, m.N['AG-06'].b + 0.06, 3.4);
  m.note('탭 · 메뉴를 옮기거나 창을 닫을 때 뜬다.', m.N['COM-06'].l - 0.3, m.N['COM-06'].b + 0.06, 1.9, 0.4);
  // 둘째 줄: 질문 유형 탭의 창
  m.node('AG-02', 1, 1, { type: 'dialog', name: '질문을 만드는 규칙' });
  m.node('AG-03', 2, 1, { type: 'dialog', name: '질문 유형 추가' });
  m.edge('AG-01', 'AG-02', '규칙 보기', { route: 'drop', d: 0.22, left: true });
  m.edge('AG-01', 'AG-03', '질문 유형 추가', { route: 'drop', d: 0.22, left: true });
  // 셋째 줄: 면접 종류 줄(네 탭 공통)
  m.node('kind', 0, 2, { type: 'other', id: '네 탭 공통', name: '면접 종류 줄' });
  m.node('AG-04', 1, 2, { type: 'dialog', name: '면접 종류 추가' });
  m.node('AG-08', 2, 2, { type: 'dialog', name: '면접 종류 고치기' });
  m.node('AG-09', 3, 2, { type: 'dialog', name: '면접 종류 지우기' });
  m.edge('kind', 'AG-04', '면접 종류\n추가');
  m.edge('kind', 'AG-08', '연필', { route: 'over', d: 0.22, da: 0.3, left: true });
  m.edge('kind', 'AG-09', '면접 종류 지우기', { route: 'over', d: 0.22, da: 0.3, left: true });
  m.note('마지막 면접 종류이거나 만든 질문 · 면접 일정이 있으면 지우기가 꺼진다. 대신 사용 여부를 끈다.', m.N['AG-09'].r + 0.15, m.N['AG-09'].t + 0.12, 3.6);
  // 넷째 줄: 질문 스타일
  m.node('PS-01', 0, 3, { name: '질문 스타일 목록' });
  m.node('PS-02', 1, 3, { type: 'dialog', name: '질문 스타일 고치기' });
  m.node('PS-03', 2, 3, { type: 'dialog', name: '질문 스타일 테스트' });
  m.edge('PS-01', 'PS-02', '추가 ·\n연필');
  m.edge('PS-01', 'PS-03', '테스트', { route: 'over', d: 0.22, da: 0.3, left: true });
  m.note('사용 중인 질문 스타일이 없으면 테스트가 꺼진다. 사용 중은 다섯 개까지다.', m.N['PS-03'].r + 0.15, m.N['PS-03'].t + 0.12, 3.6);
  m.legend(6.25);
}

// ── 3장 신입 ────────────────────────────────────────────
function ngFlow(d) {
  d.swimlane('신입 흐름 ① 누가 언제 무엇을 하는가', ['관리자', '시스템(AI)', '면접위원'], STEPS.ng, [
    '채용 시즌의 상태는 면접 날짜로 바뀐다: 면접 시작일 전 면접 준비 → 면접 기간 면접 진행 → 종료일 다음 날 마감. 마감한 시즌은 보기만 하고, 종료일 + 30일이 지나면 저절로 지워진다.',
    '유형(공채 · 인턴 · 장학생)은 지원자마다 채용차수로 정한다. 시즌을 등록할 때 고르지 않는다.',
    '사전 리포트와 질문은 저녁 자동 생성이 만든다. 급하면 지원자 화면의 "리포트 · 질문 n명 만들기"로 바로 만든다. 면접 종류(기술면접 · 임원면접)마다 따로다.',
    '일정 파일은 지원자 일정과 면접위원으로 나눠 올리고, 파일마다 면접 종류를 고른다. 다시 올리면 파일에 든 조만 바뀐다.',
    '면접위원은 일정 파일에 들어 있으면 저절로 권한을 받는다. 권한은 마지막 면접일 + 3일까지다.',
  ]);
}

function ngNavA(d) {
  const s = d.slide('신입 흐름 ② 화면 이동: 시즌 · 지원자 · 질문 (관리자)');
  const m = d.navmap(s, { y: d.TOP + 0.55, cols: 6, rowH: 1.45 });
  m.node('NG-01', 0, 0, { name: '채용 시즌 목록' });
  m.node('NG-02', 1, 0, { type: 'dialog', name: '채용 시즌 등록' });
  m.node('NG-03', 2, 0, { name: '신입 지원자 목록' });
  m.node('NG-04', 3, 0, { type: 'dialog', name: '지원자 파일 올리기' });
  m.node('NG-04b', 4, 0, { type: 'dialog', name: '지원자 파일 올린 결과' });
  m.edge('NG-01', 'NG-02', '채용 시즌\n등록');
  m.edge('NG-02', 'NG-03', '등록');
  m.edge('NG-01', 'NG-03', '시즌 줄', { route: 'over', d: 0.28, da: 0.3, db: -0.3, left: true });
  m.edge('NG-03', 'NG-04', '파일\n올리기');
  m.edge('NG-04', 'NG-04b', 'n개 파일\n올리기');
  m.edge('NG-04b', 'NG-04', '다른 파일 올리기', { route: 'over', d: 0.28, dash: true });
  m.note('"닫기"를 누르면 지원자 목록으로 돌아간다. 목록은 올리기가 끝난 때 이미 새로 읽었다.', m.N['NG-04b'].r + 0.15, m.N['NG-04b'].t + 0.1, 1.75, 0.6);
  // 둘째 줄
  m.node('NG-06', 1, 1, { type: 'dialog', name: '지원자 상세' });
  m.node('has', 3, 1, { type: 'cond', name: '만들 대상이\n있는가' });
  m.node('NG-05', 4, 1, { type: 'dialog', name: '리포트 · 질문 만들기' });
  m.node('make', 5, 1, { type: 'sys', id: '시스템', name: '한 명씩 차례로 만든다' });
  m.edge('NG-03', 'NG-06', '지원자 줄', { route: 'drop', da: -0.3, left: true });
  m.edge('NG-03', 'has', '요약 줄의 단추', { route: 'drop', da: 0.3 });
  m.edge('has', 'NG-05', '있음');
  m.edge('NG-05', 'make', '만들기');
  m.note('없음: 단추가 보이지 않는다', m.N.has.l - 0.2, m.N.has.b + 0.04, 2.0, 0.2);
  // 셋째 줄
  m.node('NG-08', 1, 2, { type: 'dialog', name: '질문 상세' });
  m.node('NG-07', 2, 2, { name: '신입 질문 목록' });
  m.node('NG-09', 3, 2, { type: 'dialog', name: '질문 다시 만들기' });
  m.node('NG-10', 4, 2, { type: 'dialog', name: '질문 엑셀 내려받기' });
  m.edge('NG-03', 'NG-07', '탭: 질문');
  m.edge('NG-07', 'NG-08', '지원자 줄');
  m.edge('NG-06', 'NG-08', '질문 탭에서 보기', { left: true });
  m.edge('NG-07', 'NG-09', '질문 n명\n만들기');
  m.edge('NG-07', 'NG-10', '질문 엑셀 내려받기', { route: 'under', d: 0.22, da: 0.3 });
  m.legend(6.0, [
    '"리포트 · 질문 n명 만들기"는 면접 종류마다 하나씩 있고, 그 면접 종류에 미생성 · 실패가 있을 때만 보인다. 마감한 시즌에는 보이지 않는다.',
    '질문 다시 만들기(NG-09)는 지금 바로 만들거나 시각을 정해 예약한다. 예약도 면접 종류마다 따로다.',
  ]);
}

function ngNavB(d) {
  const s = d.slide('신입 흐름 ③ 화면 이동: 면접 일정 · 시즌 마감 (관리자)');
  const m = d.navmap(s, { y: d.TOP + 0.55, cols: 6, rowH: 1.45 });
  m.node('NG-11', 0, 0, { name: '면접 일정 · 목록 보기' });
  m.node('NG-12', 1, 0, { type: 'dialog', name: '일정 파일 올리기' });
  m.node('NG-12b', 2, 0, { type: 'dialog', name: '일정 파일 올린 결과' });
  m.node('sel', 3, 0, { type: 'other', id: 'NG-11 목록 보기', name: '조 고르기' });
  m.node('lock', 4, 0, { type: 'cond', name: '잠긴\n조인가' });
  m.node('edit', 5, 0, { type: 'sys', id: '목록 보기 오른쪽', name: '조 고치기(바로 저장)' });
  m.edge('NG-11', 'NG-12', '일정 파일\n올리기');
  m.edge('NG-12', 'NG-12b', 'n개 파일\n올리기');
  m.edge('NG-12b', 'NG-11', '닫기: 목록을 새로 읽는다', { route: 'over', d: 0.28, dash: true });
  m.edge('sel', 'lock');
  m.edge('lock', 'edit', '아님');
  m.note('잠김: 면접일이 지났거나 마감한 시즌. 보기만 한다.', m.N.lock.l - 0.3, m.N.lock.b + 0.04, 2.6, 0.2);
  // 둘째 줄: 보기 넷과 내려받기
  m.node('NG-16', 0, 1, { type: 'dialog', name: '일정 엑셀 내려받기' });
  m.node('NG-13', 1, 1, { name: '카드 보기' });
  m.node('NG-14', 2, 1, { name: '현황판' });
  m.node('NG-15', 3, 1, { name: '달력 보기' });
  m.edge('NG-11', 'NG-16', '엑셀 내려받기', { da: -0.3, left: true });
  m.edge('NG-11', 'NG-13', '카드', { route: 'drop', da: 0.3, left: true });
  m.edge('NG-11', 'NG-14', '현황판', { route: 'drop', da: 0.3, left: true });
  m.edge('NG-11', 'NG-15', '달력', { route: 'drop', da: 0.3, left: true });
  m.note('보기 단추(목록 · 카드 · 현황판 · 달력)로 오간다. 어느 보기에서든 "목록에서 열기"를 누르면 그 날 · 그 조가 골라진 목록 보기로 돌아온다.', m.N['NG-15'].r + 0.15, m.N['NG-15'].t + 0.05, 3.6, 0.6);
  // 셋째 줄: 시즌 마감 · 지우기
  m.node('head', 0, 2, { type: 'other', id: 'NG-03 · 07 · 11', name: '시즌 화면의 머리' });
  m.node('NG-17', 1, 2, { type: 'dialog', name: '채용 시즌 마감 확인' });
  m.node('ro', 2, 2, { type: 'sys', id: '시스템', name: '보기 전용이 된다' });
  m.node('NG-18', 3, 2, { type: 'dialog', name: '채용 시즌 지우기 확인' });
  m.node('NG-01', 4, 2, { name: '채용 시즌 목록' });
  m.edge('head', 'NG-17', '시즌 마감');
  m.edge('NG-17', 'ro', '마감');
  m.edge('head', 'NG-18', '시즌 지우기', { route: 'under', d: 0.22, da: 0.3, left: true });
  m.edge('NG-18', 'NG-01', '지우기');
  m.legend(6.0, [
    '일정 파일은 (지원자 일정 · 면접위원) × 면접 종류 묶음마다 차례로 올린다. 한 묶음이 실패해도 나머지는 계속 올리고, 결과 창에 묶음마다 적는다.',
    '"시즌 마감"은 마감하지 않은 시즌에서만 보인다. 마감한 시즌은 다시 열 수 없다. "시즌 지우기"는 늘 보인다.',
  ]);
}

function ngNavC(d) {
  const s = d.slide('신입 흐름 ④ 화면 이동: 조 준비 · 조 면접 (면접위원)');
  const m = d.navmap(s, { y: d.TOP + 0.65, cols: 6, rowH: 1.4 });
  m.node('COM-01', 0, 0, { name: '로그인' });
  m.node('IV-01', 1, 0, { name: '면접 일정' });
  m.node('IV-02', 2, 0, { name: '신입 면접' });
  m.node('day', 3, 0, { type: 'cond', name: '고른 조의\n면접일은' });
  m.node('IV-04', 4, 0, { name: '신입 조 면접' });
  m.node('IV-04f', 5, 0, { type: 'float', name: '조 면접 질문 창' });
  m.node('IV-03', 4, 1, { name: '신입 조 준비' });
  m.node('past', 4, 2, { type: 'other', id: 'IV-04 지난 조', name: '조 면접 보기' });
  m.edge('COM-01', 'IV-01', '면접위원\n로그인');
  m.edge('IV-01', 'IV-02', '신입 카드\n· 메뉴');
  m.edge('IV-02', 'day', '조 고르기');
  m.edge('day', 'IV-04', '오늘');
  m.edge('IV-04', 'IV-04f', '질문 창이\n뜬다');
  m.edge('day', 'IV-03', '오늘 전: "조 준비"', { route: 'vh', da: 0.2 });
  m.edge('day', 'past', '지남: "조 면접 보기"', { route: 'vh', da: -0.2 });
  m.edge('IV-01', 'IV-04', '다음 면접 칸의 "조 면접 입장"(다음 면접이 오늘일 때)', { route: 'over', d: 0.3, da: 0.3, db: -0.3, left: true });
  m.note('입장을 누른 자리에서 창을 띄운다. 막히면 알림 뒤 화면으로만 간다.', m.N['IV-04f'].l - 0.25, m.N['IV-04f'].b + 0.06, 1.9, 0.5);
  m.note('질문 창 없이 들어간다. 물었음 체크가 없다.', m.N['IV-03'].r + 0.15, m.N['IV-03'].t + 0.12, 1.8, 0.4);
  m.note('보기만 한다. 질문 창 단추가 없다.', m.N.past.r + 0.15, m.N.past.t + 0.12, 1.8, 0.4);
  m.legend(6.0, [
    '조 준비(IV-03)와 조 면접(IV-04)은 같은 화면의 두 모습이다. 면접일 전에는 "조 준비", 당일에는 "조 면접"으로 열린다. 지원자가 없는 조는 단추가 꺼진다.',
    '"조 면접 마치기"를 누르면 질문 창을 닫고 신입 면접(IV-02)으로 돌아간다. 맡은 조가 아니거나 조를 읽지 못해도 알림 뒤 그리로 돌아간다.',
  ]);
}

// ── 4장 경력 ────────────────────────────────────────────
function exFlow(d) {
  d.swimlane('경력 흐름 ① 누가 언제 무엇을 하는가', ['관리자', '시스템(AI)', '면접위원'], STEPS.ex, [
    '경력에는 채용 시즌이 없다. 지원자와 면접 일정을 채용 시스템에서 가져오고, 수정된 지원자는 지우고 새로 만든다.',
    '첨부파일(이력서 등)의 글을 뽑아 사전 리포트와 질문의 재료로 쓴다. 다시 뽑았을 때 글이 달라진 지원자만 새로 만든다.',
    'HR면접의 요약과 질문은 그 지원자의 기술면접이 끝나면 그 결과를 반영해 만든다. 기다리지 않고 관리자가 바로 만들 수도 있다.',
    '면접 방은 면접일에만 시작할 수 있다. 마이크는 한 사람이 맡고, 늦게 들어온 면접위원은 듣기만 한다.',
    '면접이 끝나면 AI 리포트를 만들어 면접위원에게 메일로 보낸다. 면접 AI 를 쓰지 않는 면접 종류는 리포트를 만들지 않는다.',
  ]);
}

function exNavA(d) {
  const s = d.slide('경력 흐름 ② 화면 이동: 지원자 · 질문 · 일정 · AI 리포트 (관리자)');
  const m = d.navmap(s, { y: d.TOP + 0.6, cols: 6, rowH: 1.15, bh: 0.66 });
  m.node('EX-01', 0, 0, { name: '경력 지원자 목록' });
  m.node('EX-02', 1, 0, { type: 'dialog', name: '경력 지원자 상세' });
  m.node('EX-02b', 2, 0, { type: 'dialog', name: '지원자 첨부파일 창' });
  m.node('re1', 3, 0, { type: 'dialog', id: '확인', name: '첨부파일을 다시 추출할까요?' });
  m.node('EX-03', 4, 0, { type: 'dialog', name: '첨부파일 다시 추출 창' });
  m.edge('EX-01', 'EX-02', '지원자 줄');
  m.edge('EX-02', 'EX-02b', '첨부파일 n');
  m.edge('EX-02b', 're1', '다시 추출');
  m.edge('EX-01', 'EX-03', '요약 줄의 "n명 다시 추출": 확인이 필요한 첨부파일이 있을 때', { route: 'over', d: 0.26, da: 0.3, left: true });
  m.node('EX-04', 0, 1, { name: '경력 질문 목록' });
  m.node('EX-05', 1, 1, { type: 'dialog', name: '경력 질문 상세' });
  m.node('re2', 2, 1, { type: 'dialog', id: '확인', name: '질문 n명 (다시) 만들기' });
  m.edge('EX-01', 'EX-04', '탭', { left: true });
  m.edge('EX-04', 'EX-05', '지원자 줄');
  m.edge('EX-02', 'EX-05', '질문 탭에서 보기');
  m.edge('EX-04', 're2', '질문 n명 만들기', { route: 'under', d: 0.2, da: 0.3, left: true });
  m.note('신입과 달리 시각 예약 없이 확인 창 하나다. 만들 대상이 있을 때만 단추가 보인다.', m.N.re2.r + 0.15, m.N.re2.t + 0.12, 4.2);
  m.node('EX-06', 0, 2, { name: '경력 면접 일정' });
  m.edge('EX-04', 'EX-06', '탭', { left: true });
  m.note('보기만 한다. 줄을 눌러도 열리는 것이 없다.', m.N['EX-06'].r + 0.15, m.N['EX-06'].cy + 0.1, 3.4, 0.2);
  m.node('EX-07', 0, 3, { name: '경력 AI 리포트 목록' });
  m.node('EX-08', 1, 3, { type: 'dialog', name: 'AI 리포트 창' });
  m.edge('EX-06', 'EX-07', '탭', { left: true });
  m.edge('EX-07', 'EX-08', '끝난\n면접 줄');
  m.note('보기만 한다(다시 만들기 · 다시 보내기 없음).', m.N['EX-08'].r + 0.15, m.N['EX-08'].cy - 0.1, 3.4, 0.2);
  m.legend(6.25, [
    '"지원자 정보 가져오기"는 가져오는 동안 꺼진다. 다른 사람이나 정해진 작업이 가져오는 중이어도 꺼지고, 끝나면 무엇을 받았는지 알림으로 적는다.',
  ]);
}

function exNavB(d) {
  const s = d.slide('경력 흐름 ③ 화면 이동: 면접 전 · 면접 방 · 면접 후 (면접위원)');
  const m = d.navmap(s, { y: d.TOP + 0.65, cols: 6, rowH: 1.4 });
  m.node('IV-01', 0, 0, { name: '면접 일정' });
  m.node('IV-05', 1, 0, { name: '경력 면접' });
  m.node('st', 2, 0, { type: 'cond', name: '면접 줄의\n상태는' });
  m.node('IV-06', 3, 0, { name: '경력 면접 전' });
  m.node('IV-07', 4, 0, { name: '면접 방 시작 전' });
  m.node('IV-07f', 5, 0, { type: 'float', name: '면접 준비 창' });
  m.edge('IV-01', 'IV-05', '경력 카드\n· 메뉴');
  m.edge('IV-05', 'st', '면접 줄');
  m.edge('st', 'IV-06', '예정');
  m.edge('IV-06', 'IV-07', '면접 방\n입장');
  m.edge('IV-07', 'IV-07f', '창이\n뜬다');
  m.edge('IV-01', 'IV-07', '다음 면접 칸의 "면접 방 입장"(오늘이거나 진행 중일 때)', { route: 'over', d: 0.3, da: 0.3, db: -0.3, left: true });
  m.node('IV-08', 4, 1, { name: '면접 방 진행 중' });
  m.node('IV-08f', 5, 1, { type: 'float', name: '면접 질문 창' });
  m.edge('IV-07', 'IV-08', '면접 시작(면접일에만)', { da: 0.2 });
  m.edge('IV-08', 'IV-08f', '같은 창');
  m.edge('st', 'IV-08', '진행 중', { route: 'vh', da: 0.2 });
  m.node('IV-10', 1, 2, { name: '면접 후 대화 기록' });
  m.node('IV-09', 2, 2, { name: '면접 후 AI 리포트' });
  m.node('IV-08c', 3, 2, { type: 'dialog', name: '면접 종료 확인' });
  m.node('IV-08b', 5, 2, { name: '면접 방 대화 펼치기' });
  m.edge('st', 'IV-09', '완료', { da: -0.2, left: true });
  m.edge('IV-08', 'IV-08c', '면접 종료', { route: 'drop', da: -0.3, left: true });
  m.edge('IV-08c', 'IV-09', '면접 종료');
  m.edge('IV-09', 'IV-10', '탭');
  m.edge('IV-08', 'IV-08b', '대화 펼치기', { route: 'drop', da: 0.3 });
  m.legend(6.0, [
    '"겹친 일정" 줄은 열리지 않고 알림만 뜬다. 방이 이미 끝났으면 면접 후(IV-09)로, 진행 중이면 듣기 전용으로 진행 중 화면(IV-08)에 들어간다.',
    '다른 면접위원이 종료하거나 면접 시간이 끝나면 알림 뒤 면접 후 화면으로 넘어간다. 진행 중에 마이크를 맡은 사람이 나가려 하면 확인 창이 뜬다.',
  ]);
}

// ── 5장 운영 ────────────────────────────────────────────
function opsNav(d) {
  const s = d.slide('운영: 로그인과 화면 이동');
  const m = d.navmap(s, { y: d.TOP + 0.45, cols: 6, rowH: 1.15, bh: 0.66 });
  m.node('url', 0, 0, { type: 'other', id: '들어옴', name: '아무 주소' });
  m.node('in', 1, 0, { type: 'cond', name: '로그인\n됐는가' });
  m.node('COM-01', 2, 0, { name: '로그인' });
  m.node('who', 3, 0, { type: 'cond', name: '어떤\n계정인가' });
  m.node('NG-01', 4, 0, { name: '채용 시즌 목록' });
  m.node('IV-01', 4, 1, { name: '면접 일정' });
  m.node('go', 1, 1, { type: 'other', id: '그대로', name: '가려던 화면' });
  m.edge('url', 'in');
  m.edge('in', 'COM-01', '안 됨');
  m.edge('in', 'go', '됨');
  m.edge('COM-01', 'who', 'Knox ID\n· 로그인');
  m.edge('who', 'NG-01', '관리자');
  m.edge('who', 'IV-01', '면접위원', { route: 'vh' });
  m.note('맡은 면접이 없는 면접위원과 등록되지 않은 계정은 로그인 화면에 남고, 칸 아래에 까닭이 보인다.', m.N['COM-01'].l - 0.2, m.N['COM-01'].b + 0.08, 2.3, 0.6);
  m.note('면접위원이 관리자 화면 주소로 가면 면접 일정으로 돌린다.', m.N['IV-01'].r + 0.15, m.N['IV-01'].t + 0.1, 1.75, 0.5);
  m.node('COM-02', 0, 2, { name: '공통 틀' });
  m.node('COM-03', 1, 2, { type: 'dialog', name: '빠른 이동 창' });
  m.node('COM-05', 2, 2, { type: 'dialog', name: '시스템 상태 창' });
  m.node('COM-06', 3, 2, { type: 'dialog', name: '저장 안 한 변경 확인' });
  m.edge('COM-02', 'COM-03', 'Ctrl K');
  m.edge('COM-02', 'COM-05', '상태 칩', { route: 'over', d: 0.22, da: 0.3, left: true });
  m.edge('COM-02', 'COM-06', '저장 안 한 값', { route: 'over', d: 0.22, da: 0.3, left: true });
  m.note('저장하지 않은 값이 있을 때 다른 화면 · 탭으로 가거나 창을 닫으면 뜬다.', m.N['COM-06'].r + 0.15, m.N['COM-06'].t + 0.12, 3.6);
  m.node('SY-01', 0, 3, { name: '사용자와 권한' });
  m.node('SY-02', 1, 3, { type: 'dialog', name: '관리자 추가' });
  m.node('SY-05', 2, 3, { type: 'dialog', name: '역할 바꾸기' });
  m.node('SY-04', 3, 3, { name: '시스템 상태' });
  m.edge('SY-01', 'SY-02', '관리자\n추가');
  m.edge('SY-01', 'SY-05', '사용자 줄', { route: 'over', d: 0.22, da: 0.3, left: true });
  m.edge('SY-01', 'SY-04', '탭: 시스템 상태', { route: 'over', d: 0.22, da: 0.3, left: true });
  m.note('시스템 상태는 보기만 하는 화면이다. 누를 것이 없다.', m.N['SY-04'].r + 0.15, m.N['SY-04'].t + 0.12, 3.6);
  m.legend(6.25);
}

module.exports = { STEPS, overall, cfgFlow, cfgNav, ngFlow, ngNavA, ngNavB, ngNavC, exFlow, exNavA, exNavB, opsNav };
