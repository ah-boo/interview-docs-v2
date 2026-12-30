// 개발 명세서를 만든다. 글은 dev/*.js, 그림은 build/(prep.py 가 만든다). 장은 글 길이에 맞춰 저절로 나뉜다.
//   실행: NODE_PATH="$(npm root -g)" node dev.js [저장할 폴더] [자료 파일 이름 …](일부만 볼 때)
const path = require('path'), fs = require('fs'), { execSync } = require('child_process');
const { createDeck, C } = require('./lib.js'), { STEPS } = require('./flows.js'), src = require('./dev/source.js');
const SC = JSON.parse(fs.readFileSync(path.join(__dirname, 'build/screens.json'), 'utf8'));
const DAY = '2026-12-24', OUT = process.argv[2] || __dirname, only = process.argv.slice(3), rev = (r) => execSync(`git -C "${path.join(__dirname, '../..', `interview-${r}-v2`)}" rev-parse --short HEAD`).toString().trim();
const REV = `backend ${rev('backend')} · frontend ${rev('frontend')} · agent ${rev('agent')}`;
const d = createDeck({ footer: `DSInterview 개발 명세서 · 2026-12-30 · ${REV}` }), { X0, XW, TOP, BOTTOM } = d;
const FLOW = { ng: '신입 흐름', ex: '경력 흐름', cfg: '기준 정하기' }, FS = 9.5, GAP = 0.35, CW = (XW - GAP) / 2, B0 = BOTTOM - 0.02;
const png = (id) => { const f = path.join(__dirname, 'build', `${id}.png`), b = fs.readFileSync(f); return { f, r: b.readUInt32BE(20) / b.readUInt32BE(16) }; };
const chW = (ch) => (ch.charCodeAt(0) > 0x2000 && ch !== '…' ? 0.137 : ch === ' ' ? 0.05 : /[A-Z_]/.test(ch) ? 0.092 : 0.073);
// 줄 수: 한글은 글자마다, 영문은 띄어쓰기와 - 에서만 줄이 바뀐다(칸보다 긴 이름만 글자에서 끊긴다)
const lines = (t, w, fs2) => String(t).split('\n').reduce((n, p) => {
  let k = 1, x = 0;
  for (const tok of p.match(/ |[^ \u2000-\uffff-]*-|[^ \u2000-\uffff-]+|[\u2000-\uffff]/g) || []) {
    const tw = [...tok].reduce((a, ch) => a + chW(ch), 0) * (fs2 / 10) * 1.02;
    if (x + tw > w && tok !== ' ') { if (x) k++; if (tw > w) { k += Math.ceil(tw / w) - 1; x = tw % w; } else x = tw; } else x += tw;
  }
  return n + k;
}, 0);
const at = {}, warn = [], apiAt = {}, tblAt = {}; let page = 0;
const slide = (t) => { page++; return d.slide(t); };

// 표 한 덩어리: { h, sub, cols: [{ t, w(비율), b, c }], rows } 또는 글머리 { h, list }
const FACT = 0.0178 * FS;
const rowH = (r, ws) => Math.max(...r.map((v, i) => lines(v ?? '', ws[i] - 0.1, FS))) * FACT + 0.09;
const widths = (b, w) => { const s = b.cols.reduce((a, c) => a + c.w, 0); return b.cols.map((c) => c.w * w / s); };
const listH = (t, w) => lines(t, w - 0.22, 10) * 0.183 + 0.04;
// 자리 (x, y, w) 부터 바닥까지 그릴 수 있는 만큼 그리고, 남은 것을 돌려준다. 자리가 모자라 하나도 못 그리면 null
function put(s, b, x, y, w) {
  const headH = (b.h ? 0.3 : 0) + (b.sub ? lines(b.sub, w, 9.5) * 0.18 + 0.03 : 0) + (b.cols ? 0.29 : 0.04), ws = b.cols && widths(b, w), items = b.cols ? b.rows : b.list, hs = items.map((r) => (b.cols ? rowH(r, ws) : listH(r, w)));
  let n = 0, h = headH; while (n < items.length && y + h + hs[n] <= B0) h += hs[n++];
  if (!n || (n < items.length && n < Math.min(2, items.length))) return null;
  let cy = y;
  if (b.h) { d.text(s, b.h, x, cy, w, 0.28, { fs: 11.5, bold: true }); cy += 0.3; }
  if (b.sub) { const sh = lines(b.sub, w, 9.5) * 0.18; d.text(s, b.sub, x, cy, w, sh, { fs: 9.5, color: C.sub, valign: 'top' }); cy += sh + 0.03; }
  if (b.cols) {
    let cx = x; const xs = ws.map((v) => { const k = cx; cx += v; return k; });
    b.cols.forEach((c, i) => d.text(s, c.t, xs[i], cy, ws[i] - 0.08, 0.25, { fs: 9, bold: true, color: C.sub })); d.rule(s, cy + 0.26, x, w); cy += 0.29;
    items.slice(0, n).forEach((r, k) => { r.forEach((v, i) => v && d.text(s, String(v), xs[i], cy, ws[i] - 0.08, hs[k], { fs: FS, bold: !!b.cols[i].b, color: b.cols[i].c ?? C.ink })); cy += hs[k]; d.line(s, x, cy, x + w, cy); });
  } else { cy += 0.04; d.text(s, d.bullets(items.slice(0, n)), x, cy, w, h - headH, { fs: 10, valign: 'top', after: 2 }); cy += h - headH; }
  return { y: cy + 0.14, rest: n < items.length ? { ...b, h: b.h && `${b.h.replace(/ \(이어짐\)$/, '')} (이어짐)`, sub: null, [b.cols ? 'rows' : 'list']: items.slice(n) } : null };
}
// 덩어리들을 두 칸에 차례로 흘려 넣는다. first: 이미 있는 장의 빈자리 { s, x, y, w }(여럿이면 배열)
const two = (s, y) => [0, 1].map((i) => ({ s, x: X0 + i * (CW + GAP), y, w: CW }));
function flow(blocks, first, newSlide) {
  let q = [...blocks], cols = first ? [].concat(first) : [], c = 0, s = null, k = 1, last = null;
  while (q.length) {
    if (c >= cols.length) { const r = newSlide(++k); cols = two(r.s, r.y); c = 0; s = null; }
    const p = cols[c], b = !q[0].h && last && !p.used ? { ...q[0], h: `${last} (이어짐)` } : q[0], r = put(p.s, b, p.x, p.y, p.w); // 제목 없는 덩어리가 새 칸의 맨 위에 오면 앞 제목을 쓴다
    if (!r) { if (p.fresh !== false && p.tried) { warn.push(`한 칸에 들어가지 않음: ${q[0].h}`); q.shift(); } p.tried = true; c++; if (c > 60) throw new Error('끝나지 않음'); continue; }
    p.used = true; last = b.h ? b.h.replace(/ \(이어짐\)$/, '') : last; if (r.rest) { q[0] = r.rest; c++; } else { q.shift(); p.y = r.y; }
  }
}
const BLUE = { c: C.blue, b: 1 };
function blocksOf(u) {
  const o = [];
  if (u.ui?.length) o.push({ h: '화면 규칙', list: u.ui });
  (u.apis || []).forEach((a) => {
    const name = a.api, req = a.req || [], res = a.res || [];
    if (req.length) o.push({ h: name, sub: a.what, cols: [{ t: '보내는 값', w: 1.6, b: 1 }, { t: '꼭', w: 0.35 }, { t: '설명', w: 3.9 }], rows: req });
    if (res.length) o.push({ h: req.length ? null : name, sub: req.length ? null : a.what, cols: [{ t: '받는 값', w: 1.95, b: 1 }, { t: '설명', w: 3.9 }], rows: res });
    if (!req.length && !res.length) o.push({ h: name, list: [a.what || '보내고 받는 값 없음'] });
    if (a.note) o.push({ list: [].concat(a.note) });
  });
  (u.steps || []).forEach((t) => { o.push({ h: `처리 순서: ${t.t}`, cols: [{ t: '', w: 0.28, ...BLUE }, { t: '하는 일', w: 3.05 }, { t: '코드', w: 2.55, c: C.sub }], rows: t.rows.map((r, i) => [String(i + 1), ...r]) }); if (t.note) o.push({ list: [].concat(t.note) }); });
  if (u.tables?.length) o.push({ h: 'DB', cols: [{ t: '표', w: 2.2, b: 1 }, { t: '언제', w: 1.35 }, { t: '하는 일', w: 2.35 }], rows: u.tables });
  if (u.save?.length) o.push({ h: '지킬 것', list: u.save });
  if (u.errors?.length) o.push({ h: '오류', cols: [{ t: '상태', w: 0.45 }, { t: 'code', w: 2.4, b: 1 }, { t: '언제', w: 3 }], rows: u.errors });
  if (u.check?.length) o.push({ h: '확인할 것', list: u.check });
  (u.blocks || []).forEach((b) => o.push(b));
  return o;
}
const head = (u, k) => { const s = slide(u.title); if (u.role) d.text(s, `${u.role} · ${['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧'][k - 1] ?? k}`, X0 + XW - 5, 0.66, 5, 0.3, { fs: 11, color: C.sub, align: 'right' }); if (u.flow) d.strip(s, FLOW[u.flow], STEPS[u.flow], u.cur); return { s, y: u.flow ? TOP + 0.38 : TOP }; };
const FCOLS = [{ t: '', w: 0.26, ...BLUE }, { t: '기능', w: 1.2, b: 1 }, { t: '화면이 하는 일', w: 2.5 }, { t: '부르는 API', w: 2.2 }];

function unit(u, role) {
  u.role = role; const ids = u.wins ? u.wins.map((w) => w.id) : [u.id];
  if (u.id) u.title = `${u.id}  ${u.title ?? SC[u.id].name.replace(/ 창$/, '')}`;
  ids.forEach((i) => { if (i) at[i] = page + 1; });
  const key = ids.filter(Boolean).join(' · '), js = JSON.stringify(u);
  for (const m of js.matchAll(/\b(GET|POST|PUT|PATCH|DELETE) (\/[^\s,·()"\\]*)/g)) (apiAt[`${m[1]} ${src.norm(m[2])}`] ??= new Set()).add(ids[0] ?? u.title);
  for (const m of js.matchAll(/\bITV_[A-Z_]+/g)) (tblAt[m[0]] ??= new Set()).add(ids[0] ?? u.title);
  // 기능의 API 칸은 장 안에서 짧게: base 를 … 로 줄인다
  const base = u.base, cut = (t) => (base ? String(t).split(base + '/').join('…/') : String(t));
  const rows = (f, n0 = 0) => { let n = n0; return f.map(([m, t, v, a]) => [m ? String(++n) : '', t, v, cut(a || '')]); };
  const blocks = blocksOf(u); if (base) blocks.forEach((b) => { if (b.h) b.h = cut(b.h); });
  const { s, y } = head(u, 1), baseNote = base ? `… = /api/v1${base}` : '주소 앞에 /api/v1 이 붙는다';
  if (u.wins) {
    // 창 여러 개: 위에 그림, 아래에 기능
    const n = u.wins.length, cw = (XW - (n - 1) * GAP) / n; let low = 0;
    u.wins.forEach((w, k) => {
      const x = X0 + k * (cw + GAP), { f, r } = png(w.img ?? w.id), tall = r > 1.2, name = w.name ?? SC[w.id]?.name;
      d.text(s, [{ text: w.id.replace(/p$/, ''), options: { color: C.blue, bold: true } }, { text: '  ' + name, options: { bold: true } }], x, y, cw, 0.28, { fs: 12 });
      const y0 = y + 0.33, maxH = tall ? 3.1 : n === 3 ? 2.05 : 2.45, maxW = tall ? 2.2 : cw; let iw = maxW, ih = iw * r; if (ih > maxH) { ih = maxH; iw = ih / r; }
      s.addShape(d.S.RECTANGLE, { x, y: y0, w: cw, h: maxH, fill: { color: C.soft }, line: { color: C.soft, width: 0 } }); s.addImage({ path: f, x: x + (cw - iw) / 2, y: y0 + (maxH - ih) / 2, w: iw, h: ih });
      const b = n === 3 ? { cols: [{ t: '기능', w: 1.05, b: 1 }, { t: '화면이 하는 일 → API', w: 2.75 }], rows: w.f.map(([t, v, a]) => [t, a ? `${v}\n→ ${cut(a)}` : v]) } : { cols: FCOLS.slice(1), rows: w.f.map(([t, v, a]) => [t, v, cut(a || '')]) };
      const r2 = put(s, b, x, y0 + maxH + 0.06, cw); if (!r2 || r2.rest) warn.push(`${w.id}: 기능이 첫 장에 다 들어가지 않음`); else low = Math.max(low, r2.y);
    });
    for (let k = 1; k < n; k++) d.line(s, X0 + k * (cw + GAP) - GAP / 2, y + 0.05, X0 + k * (cw + GAP) - GAP / 2, low);
    d.text(s, baseNote, X0, Math.min(low, B0 - 0.12), XW, 0.18, { fs: 8.5, color: C.sub }); low += 0.25;
    flow(blocks, low < BOTTOM - 0.9 ? two(s, low) : null, (k) => head(u, k)); return;
  }
  if (!u.f) { flow(blocks, two(s, y), (k) => head(u, k)); return; }
  const sc = SC[u.id], { f, r } = png(u.id); let IW = r > 1 ? 4.7 : 5.5, w = IW, h = w * r; const kv = [['주소', u.path ?? sc.path ?? '주소 없음(창)'], ['화면 파일', (u.files ?? sc.src.split(', ')).join('\n')], ['API 주소', baseNote]], MH = Math.min(r > 1 ? 4.3 : 3.6, BOTTOM - y - 0.15 - kv.reduce((a, [, v]) => a + lines(v, 3.4, 9.5) * 0.18 + 0.05, 0)); if (h > MH) { h = MH; w = h / r; } IW = Math.max(w, 4.2);
  const ix = X0 + (IW - w) / 2; if (w < IW) s.addShape(d.S.RECTANGLE, { x: X0, y, w: IW, h, fill: { color: C.soft }, line: { color: C.soft, width: 0 } });
  d.box(s, ix - 0.015, y - 0.015, w + 0.03, h + 0.03, null); s.addImage({ path: f, x: ix, y, w, h });
  const BD = 0.24, done = []; let n = 0;
  u.f.forEach(([m]) => { if (!m) return; const p = Array.isArray(m) ? { fx: m[0], fy: m[1] } : sc.marks[m - 1]; n++; if (!p) { warn.push(`${u.id}: 번호 자리 ${m} 없음`); return; }
    let bx = Math.min(Math.max(ix + p.fx * w - BD * 0.9, ix + 0.02), ix + w - BD - 0.02); const by = Math.min(Math.max(y + p.fy * h - BD * 0.75, y + 0.02), y + h - BD - 0.02);
    while (done.some((q) => Math.abs(q.x - bx) < BD && Math.abs(q.y - by) < BD)) bx += BD + 0.02; done.push({ x: bx, y: by }); d.badge(s, n, bx, by, BD); });
  let ky = y + h + 0.1;
  kv.forEach(([k, v]) => { const kh = lines(v, IW - 0.8, 9.5) * 0.18 + 0.05; d.text(s, k, X0, ky, 0.75, kh, { fs: 9.5, bold: true, valign: 'top' }); d.text(s, v, X0 + 0.8, ky, IW - 0.8, kh, { fs: 9.5, valign: 'top' }); ky += kh; });
  if (ky > BOTTOM + 0.05) warn.push(`${u.id}: 그림 아래 글이 넘침`);
  const x = X0 + IW + GAP, fb = { cols: FCOLS, rows: rows(u.f) };
  flow([fb, ...blocks], { s, x, y: y - 0.05, w: X0 + XW - x }, (k) => head(u, k));
}

// ── 조립 ──
const units = (only.length ? only : src.DATA).flatMap((n) => src.check(n).units);
let role = '', tocS = [], toc = [];
if (!only.length) { d.cover('DSInterview\n개발 명세서', `화면 · API · 처리 순서 · DB · 오류 | 2026-12-30 원본 Agent 에 맞춘 뒤 기준`); page++; tocS = [slide('목차'), slide('목차 (이어짐)')]; }
units.forEach((u) => { if (u.divider) { d.divider(u.no, u.divider, u.sub); page++; role = u.divider; toc.push([null, `${u.no}  ${role}`, page]); return; } const p = page + 1; unit(u, role); toc.push(u.wins ? [u.wins[0].id, u.title, p] : [u.id ?? '', u.title.replace(/^\S+-\d+\w*\s\s/, ''), p]); });
if (!only.length) {
  // 부록: API · 표 → 화면. 소스와 글에서 저절로 뽑는다
  d.divider('부록', '찾아보기', 'API · DB 표가 어느 화면에서 쓰이는지'); page++; toc.push([null, '부록  찾아보기', page]);
  const list2 = (title, cols, rows) => { toc.push(['', title, page + 1]); flow([{ cols, rows }], null, (k) => ({ s: slide(k > 2 ? `${title} (이어짐)` : title), y: TOP - 0.05 })); };
  const ref = (set) => [...(set || [])].map((k) => (at[k] ? `${k} ${at[k]}쪽` : k)).join(', ');
  list2('부록 1. API 에서 화면 찾기', [{ t: 'API(/api/v1 뒤)', w: 2.6, b: 1 }, { t: '받는 코드', w: 2.15, c: C.sub }, { t: '화면', w: 1.15 }], src.endpoints.map((e) => [`${e.m} ${e.p.replace('/new-grad/seasons/{seasonId}/', '/new-grad/seasons/{id}/')}`, `${e.cls}\n.${e.fn}`, ref(apiAt[`${e.m} ${src.norm(e.p)}`])]));
  const spec = fs.readFileSync(path.join(src.BE, 'docs/db-spec-oracle.md'), 'utf8'), names = [...spec.matchAll(/^\| [^|]+\| \[`(ITV_[A-Z_]+)`\]\([^)]*\) \| ([^|]+) \|/gm)];
  list2('부록 2. DB 표에서 화면 찾기', [{ t: '표', w: 2.1, b: 1 }, { t: '이름', w: 1.6 }, { t: '화면', w: 2.2 }], names.map((m) => [m[1], m[2].trim(), ref(tblAt[m[1]]) || '화면에서 직접 쓰지 않음']));
  // 목차
  const per = 24, rh = 0.228; let col = 0, y = TOP - 0.05, k = 0;
  toc.forEach(([id, t, p], i) => { if (k >= per || (k === per - 1 && id === null)) { col++; k = 0; y = TOP - 0.05; } const s = tocS[Math.floor(col / 2)], x = X0 + (col % 2) * (CW + GAP); if (!s) { warn.push('목차가 넘침'); return; }
    if (id === null) { s.addShape(d.S.RECTANGLE, { x, y, w: CW, h: rh, fill: { color: C.soft }, line: { color: C.soft, width: 0 } }); d.text(s, t, x + 0.06, y, CW - 0.6, rh, { fs: 10, bold: true, color: C.blue }); } else { d.text(s, id, x + 0.06, y, 0.75, rh, { fs: 9.5, color: C.sub }); d.text(s, t, x + 0.85, y, CW - 1.4, rh, { fs: 9.5 }); }
    d.text(s, String(p), x + CW - 0.5, y, 0.45, rh, { fs: 9.5, color: C.sub, align: 'right' }); d.line(s, x, y + rh, x + CW, y + rh); y += rh; k++; });
}
const file = only.length ? `dev_${only.join('_')}.pptx` : `DSInterview_개발명세서_${DAY.replace(/-/g, '')}.pptx`;
d.save(path.join(OUT, file)).then(() => console.log(page, '장', warn.join('\n') || '경고 없음'));
