// 페이지별 상세기획서(현업용)를 만든다. 글은 pages.data.js, 그림은 build/(prep.py 가 만든다).
//   실행: NODE_PATH="$(npm root -g)" node pages.js [저장할 폴더]
const path = require('path'), fs = require('fs');
const { createDeck, C } = require('./lib.js');
const { items } = require('./pages.data.js');
const { STEPS } = require('./flows.js');
const SC = JSON.parse(fs.readFileSync(path.join(__dirname, 'build/screens.json'), 'utf8'));
const DAY = '2026-12-24', OUT = process.argv[2] || __dirname;

const d = createDeck({ footer: `DSInterview 페이지별 상세기획서 · 2026-12-30` }), { X0, XW, TOP, BOTTOM } = d;
const FLOW = { ng: '신입 흐름', ex: '경력 흐름', cfg: '기준 정하기' };
const png = (id) => { const f = path.join(__dirname, 'build', `${id}.png`), b = fs.readFileSync(f); return { f, r: b.readUInt32BE(20) / b.readUInt32BE(16) }; };
// 글이 몇 줄이 될지 어림한다(맑은 고딕, 여유를 조금 둔다)
const lines = (t, w, fs2) => Math.max(1, Math.ceil([...t].reduce((a, ch) => a + (ch.charCodeAt(0) > 0x2000 ? 0.139 : ch === ' ' ? 0.05 : 0.08), 0) * (fs2 / 10) * 0.98 / w));
const warn = [];
let page = 0;
const at = {}; // 화면 번호 → 쪽(목차용)

function head(it, title, right) {
  const s = d.slide(title); page++;
  if (right) d.text(s, right, X0 + XW - 4, 0.66, 4, 0.3, { fs: 10.5, color: C.sub, align: 'right' });
  if (it.flow) d.strip(s, FLOW[it.flow], STEPS[it.flow], it.cur);
  return s;
}

function pageSlide(it, role) {
  const sc = SC[it.id]; at[it.id] = page + 1;
  const s = head(it, `${it.id}  ${it.title ?? sc.name.replace(/ 창$/, '')}`, role);
  const iy = it.flow ? TOP + 0.42 : TOP + 0.05, IW = 6.35;
  // 왼쪽: 화면 그림과 번호, 아래에 목적 · 들어오는 길 · 다음
  const kv = [['무엇을 하나', it.what], ['들어오는 길', it.from], ['다음 화면', it.next]].map(([k, v]) => [k, v, lines(v, IW - 1.15, 10.5) * 0.19 + 0.09]);
  const kh = kv.reduce((a, r) => a + r[2], 0), IHM = Math.min(IW * 0.625, BOTTOM - iy - kh - 0.14);
  const { f, r } = png(it.id); let w = IW, h = w * r; if (h > IHM) { h = IHM; w = h / r; }
  const ix = X0 + (IW - w) / 2;
  if (w < IW - 0.01) s.addShape(d.S.RECTANGLE, { x: X0, y: iy, w: IW, h, fill: { color: C.soft }, line: { color: C.soft, width: 0 } });
  d.box(s, ix - 0.02, iy - 0.02, w + 0.04, h + 0.04, null); s.addImage({ path: f, x: ix, y: iy, w, h });
  const BD = 0.25, put = [];
  it.f.forEach(([m], n) => {
    const p = Array.isArray(m) ? { fx: m[0], fy: m[1] } : sc.marks[m - 1]; if (!p) { warn.push(`${it.id}: 번호 자리 ${m} 없음`); return; }
    let bx = Math.min(Math.max(ix + p.fx * w - BD * 0.9, ix + 0.02), ix + w - BD - 0.02); const by = Math.min(Math.max(iy + p.fy * h - BD * 0.75, iy + 0.02), iy + h - BD - 0.02);
    while (put.some((q) => Math.abs(q.x - bx) < BD && Math.abs(q.y - by) < BD)) bx += BD + 0.02;
    put.push({ x: bx, y: by }); d.badge(s, n + 1, bx, by, BD);
  });
  let y = iy + h + 0.12;
  kv.forEach(([k, v, kh2]) => { d.text(s, k, X0, y, 1.05, kh2, { fs: 10.5, bold: true, valign: 'top' }); d.text(s, v, X0 + 1.1, y, IW - 1.1, kh2, { fs: 10.5, valign: 'top' }); y += kh2; });
  // 오른쪽: 기능과 알아 둘 것
  const rx = X0 + IW + 0.35, rw = X0 + XW - rx, nw = 1.72, dw = rw - 0.3 - nw;
  d.label(s, '할 수 있는 일(기능)', rx, iy - 0.06, 4); y = iy + 0.28;
  it.f.forEach(([, t, v], i) => {
    const rh = Math.max(lines(t, nw - 0.1, 10.5), lines(v, dw, 10)) * 0.185 + 0.13;
    if (i) d.line(s, rx, y, rx + rw, y);
    d.text(s, String(i + 1), rx, y, 0.28, rh, { fs: 11.5, bold: true, color: C.blue });
    d.text(s, t, rx + 0.3, y, nw - 0.06, rh, { fs: 10.5, bold: true }); d.text(s, v, rx + 0.3 + nw, y, dw, rh, { fs: 10 }); y += rh;
  });
  y += 0.12; d.rule(s, y, rx, rw); d.label(s, '알아 둘 것', rx, y + 0.07, 3); y += 0.4;
  const need = it.r.reduce((a, t) => a + lines(t, rw - 0.2, 10.5) * 0.19 + 0.05, 0);
  d.text(s, d.bullets(it.r), rx, y, rw, BOTTOM - y, { valign: 'top', after: 3, fs: 10.5 });
  if (y + need > BOTTOM + 0.05) warn.push(`${it.id}: 오른쪽 글이 넘침 ${(y + need - BOTTOM).toFixed(2)}`);
}

function winSlide(it, role) {
  it.wins.forEach((v) => { at[v.id] = page + 1; });
  const s = head(it, it.title, role), iy = it.flow ? TOP + 0.36 : TOP - 0.02, n = it.wins.length, g = 0.35, cw = (XW - (n - 1) * g) / n;
  it.wins.forEach((v, k) => {
    const x = X0 + k * (cw + g), { f, r } = png(v.img ?? v.id), tall = r > 1.2;
    d.text(s, [{ text: v.id.replace(/p$/, ''), options: { color: C.blue, bold: true } }, { text: '  ' + v.name, options: { bold: true } }], x, iy, cw, 0.3, { fs: 12.5 });
    if (k) d.line(s, x - g / 2, iy + 0.05, x - g / 2, BOTTOM);
    const y0 = iy + 0.36, maxH = tall ? BOTTOM - y0 - 0.05 : n === 3 ? 2.35 : 2.85, maxW = tall ? 2.95 : cw;
    let w = maxW, h = w * r; if (h > maxH) { h = maxH; w = h / r; }
    const boxH = tall ? h : maxH, ix = tall ? x : x + (cw - w) / 2, py = y0 + (boxH - h) / 2;
    if (!tall) s.addShape(d.S.RECTANGLE, { x, y: y0, w: cw, h: boxH, fill: { color: C.soft }, line: { color: C.soft, width: 0 } });
    d.box(s, ix - 0.015, py - 0.015, w + 0.03, h + 0.03, null); s.addImage({ path: f, x: ix, y: py, w, h });
    // 기능: 넓으면 이름 | 설명 두 칸, 좁으면(세 칸 · 세로 창 옆) 이름 아래에 설명
    const fx = tall ? x + w + 0.22 : x, fw = tall ? cw - w - 0.22 : cw, two = !tall && n === 2, nw = 1.75; let y = tall ? y0 : y0 + boxH + 0.12;
    v.f.forEach(([t, desc], i) => {
      if (i) d.line(s, fx, y, fx + fw, y);
      if (two) {
        const rh = Math.max(lines(t, nw - 0.1, 10.5), lines(desc, fw - nw, 10)) * 0.185 + 0.13;
        d.text(s, t, fx, y, nw - 0.1, rh, { fs: 10.5, bold: true }); d.text(s, desc, fx + nw, y, fw - nw, rh, { fs: 10 }); y += rh;
      } else {
        const a = lines(t, fw, 10.5) * 0.2, b = lines(desc, fw, 10) * 0.185;
        d.text(s, t, fx, y + 0.05, fw, a, { fs: 10.5, bold: true, valign: 'top' }); d.text(s, desc, fx, y + 0.05 + a, fw, b, { fs: 10, valign: 'top' }); y += a + b + 0.13;
      }
    });
    if (y > BOTTOM + 0.05) warn.push(`${v.id}: 글이 넘침 ${(y - BOTTOM).toFixed(2)}`);
  });
}

// ── 앞 장: 표지, 읽는 법, 목차, 하고 싶은 일로 찾기 ──
d.cover('DSInterview\n페이지별 상세기획서', `채용 담당자 · 면접위원 확인용 · 2026-12-30 기준`); page++;
const PAGES = items.filter((i) => i.type === 'page').length;
const tocS = d.slide('목차: 페이지 27개와 함께 설명하는 창'); page++;
const findS = d.slide('하고 싶은 일로 찾기'); page++;

let role = '';
items.forEach((it) => {
  if (it.type === 'divider') { d.divider(it.no, it.title, it.sub); page++; role = it.title; } else if (it.type === 'page') pageSlide(it, role); else winSlide(it, role);
});

// ── 뒤 장: 화면에 나오는 상태 ──
{
  const s = d.slide('부록. 화면에 나오는 상태와 표시의 뜻'); page++;
  d.table(s, X0, TOP - 0.05, [{ t: '어디', w: 1.7, bold: true, color: C.blue }, { t: '표시', w: 2.5, bold: true }, { t: '뜻', w: XW - 4.2 }], [
    ['채용 시즌', '면접 준비', '첫 면접일 전이거나 아직 면접 일정이 없다'],
    ['', '면접 진행', '첫 면접일부터 마지막 면접일까지'],
    ['', '마감', '마지막 면접일이 지났거나 직접 마감했다. 보기만 한다'],
    ['질문', '정상', '조건에 맞는 질문 유형만큼 만들었다. 정한 수보다 적어도 정상일 수 있다'],
    ['', '개수 부족 · 대체 질문 · 실패', 'AI 가 다 만들지 못했다. "확인할 내용"에 까닭이 적힌다. 다시 만들기로 고친다'],
    ['', '만들기 전 · 만드는 중', '아직 차례가 오지 않았거나 지금 만들고 있다'],
    ['', '기술면접 뒤(경력)', 'HR면접 질문이 기술면접이 끝나기를 기다린다'],
    ['', '잠김', '면접일이 지났거나(경력은 면접을 시작했거나) 마감해 바꿀 수 없다'],
    ['경력 면접', '예정 · 진행 중 · 완료', '면접 방에서 "면접 시작"과 "면접 종료"를 누른 대로 바뀐다'],
    ['', '시작하지 않음', '면접일이 지나도록 면접을 시작하지 않았다'],
    ['AI 리포트', '확인 필요', '만들기나 메일 보내기에 세 번 모두 실패했다'],
    ['면접위원', '초록 점 · 체크 · 흐린 이름', '지금 접속 중 · 참석했지만 자리를 비움 · 아직 들어오지 않음'],
  ], { rh: 0.4, fs: 11 });
}

// ── 목차와 찾기는 쪽 번호를 안 뒤에 채운다 ──
{
  const cols = [0.75, 2.2, 2.5, 0.42], W0 = 5.87, rh = 0.272;
  const wins = { 'COM-02': '빠른 이동 · 시스템 상태 · 저장 확인', 'NG-01': '시즌 등록 · 마감 · 지우기', 'NG-03': '파일 올리기 · 만들기 · 상세', 'NG-07': '상세 · 다시 만들기 · 엑셀', 'NG-11': '카드 · 현황판 · 달력 · 올리기', 'EX-01': '상세 · 첨부파일 · 다시 추출', 'EX-04': '질문 상세', 'EX-07': 'AI 리포트 창', 'AG-01': '규칙 · 유형 추가 · 면접 종류', 'PS-01': '고치기 · 테스트', 'SY-01': '관리자 추가 · 역할 바꾸기', 'IV-04': '질문 상세 팝업 · 질문 창', 'IV-07': '준비 창 · 질문 창', 'IV-08': '대화 펼치기 · 면접 종료' };
  const winOnly = ['NG-04', 'NG-06', 'NG-08', 'NG-12', 'EX-02', 'EX-05', 'EX-08', 'PS-02', 'PS-03'];
  let x = X0, y = TOP - 0.04; d.rule(tocS, y - 0.04, x, W0);
  let count = 0;
  items.forEach((it) => {
    if (it.type === 'divider') {
      if (it.no === '4') { x = X0 + XW - W0; y = TOP - 0.04; d.rule(tocS, y - 0.04, x, W0); }
      tocS.addShape(d.S.RECTANGLE, { x, y, w: W0, h: rh, fill: { color: C.soft }, line: { color: C.soft, width: 0 } });
      d.text(tocS, `${it.no}  ${it.title}`, x + 0.06, y, W0, rh, { fs: 10.5, bold: true, color: C.blue }); y += rh; return;
    }
    if (it.type !== 'page' || winOnly.includes(it.id)) return;
    count++;
    let cx = x + 0.06; const nm = (it.title ?? SC[it.id].name).replace(/^(에이전트|시스템) 관리: /, '').replace('(모든 화면 공통)', '').replace('(면접위원 첫 화면)', '');
    [it.id, nm, wins[it.id] ?? '', String(at[it.id])].forEach((v, i) => { d.text(tocS, v, cx, y, cols[i] - 0.06, rh, { fs: 9.5, bold: i === 1, color: i === 1 ? C.ink : C.sub, align: i === 3 ? 'right' : 'left' }); cx += cols[i]; });
    d.line(tocS, x, y + rh, x + W0, y + rh); y += rh;
  });
  if (count !== 27) warn.push(`목차의 페이지가 ${count}개`);

  const F1 = [
    ['채용 담당자: 신입'], ['지원자 엑셀을 올리고 싶다', 'NG-04'], ['질문을 급히 만들고 싶다', 'NG-05'], ['질문이 다 됐는지 확인하고 싶다', 'NG-07'], ['마음에 안 드는 질문만 바꾸고 싶다', 'NG-08'], ['질문을 엑셀로 받고 싶다', 'NG-10'], ['면접 일정 파일을 올리고 싶다', 'NG-12'], ['면접위원을 바꾸고 싶다', 'NG-11'], ['하루의 조를 한눈에 보고 싶다', 'NG-13'],
    ['채용 담당자: 경력'], ['지원자와 일정을 지금 받고 싶다', 'EX-01'], ['첨부파일이 제대로 읽혔는지 보고 싶다', 'EX-02b'], ['질문을 다시 만들고 싶다', 'EX-04'], ['리포트와 메일이 갔는지 보고 싶다', 'EX-07'],
  ], F2 = [
    ['채용 담당자: 기준과 관리'], ['질문 유형과 순서를 바꾸고 싶다', 'AG-01'], ['질문 수를 바꾸고 싶다', 'AG-05'], ['리포트 항목을 바꾸고 싶다', 'AG-07'], ['질문 말투를 새로 만들고 싶다', 'PS-02'], ['다른 사람에게 관리자 권한을 주고 싶다', 'SY-02'], ['느린 까닭을 알고 싶다', 'SY-04'],
    ['면접위원'], ['다음 면접에 바로 들어가고 싶다', 'IV-01'], ['지원자를 미리 읽고 싶다(신입)', 'IV-03'], ['지원자를 미리 읽고 싶다(경력)', 'IV-06'], ['질문 말투를 바꿔 보고 싶다', 'IV-04'], ['꼬리 질문을 추천받고 싶다(경력)', 'IV-08'], ['끝난 면접의 리포트를 보고 싶다', 'IV-09'],
  ];
  [[X0, F1], [X0 + XW - W0, F2]].forEach(([fx, rows]) => {
    let fy = TOP - 0.04; const fh = 0.37; d.rule(findS, fy - 0.04, fx, W0);
    rows.forEach((r) => {
      if (r.length === 1) { findS.addShape(d.S.RECTANGLE, { x: fx, y: fy, w: W0, h: fh, fill: { color: C.soft }, line: { color: C.soft, width: 0 } }); d.text(findS, r[0], fx + 0.06, fy, W0, fh, { fs: 11, bold: true, color: C.blue }); } else {
        if (!at[r[1]]) warn.push(`찾기: ${r[1]} 없음`);
        d.text(findS, r[0], fx + 0.06, fy, 4.2, fh, { fs: 11 }); d.text(findS, r[1], fx + 4.3, fy, 0.9, fh, { fs: 10.5, color: C.blue, bold: true }); d.text(findS, `${at[r[1]]}쪽`, fx + 5.2, fy, 0.62, fh, { fs: 10.5, color: C.sub, align: 'right' }); d.line(findS, fx, fy + fh, fx + W0, fy + fh);
      } fy += fh;
    });
  });
}
d.save(path.join(OUT, `DSInterview_페이지별_상세기획서_${DAY.replace(/-/g, '')}.pptx`)).then(() => console.log(page, '장 · 화면 글', PAGES, warn.join('\n') || '경고 없음'));
