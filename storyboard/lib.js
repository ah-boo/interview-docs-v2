// 화면 시나리오 덱의 그리기 도구.
// 디자인 기준은 reports/ 의 덱(상세기획서 · 현업설명)이다: 16:9, 맑은 고딕, 파란 표지, 흰 본문, 얇은 회색 선 상자, 검은 화살표, 파란 번호 원.
// 값은 reports 덱의 테마와 장 틀(COVER · DIVIDER · CONTENT)에서 그대로 가져왔다.
//   실행: NODE_PATH=$(npm root -g) node <장 스크립트>.js
const pptxgen = require('pptxgenjs');

const C = { ink: '16181D', blue: '1428A0', sub: '565D6B', line: 'CDD1D9', pale: 'D5DCEF', soft: 'F2F4F9', white: 'FFFFFF' };
const F = 'Malgun Gothic';
const X0 = 0.6, XW = 12.13, TOP = 1.3, BOTTOM = 6.88;

function createDeck({ footer }) {
  const pres = new pptxgen();
  pres.layout = 'LAYOUT_WIDE';
  pres.author = 'DSInterview';
  pres.company = 'DSInterview';
  pres.theme = { headFontFace: F, bodyFontFace: F };
  pres.defineSlideMaster({ title: 'COVER', background: { color: C.blue } });
  pres.defineSlideMaster({ title: 'DIVIDER', background: { color: C.blue } });
  pres.defineSlideMaster({
    title: 'CONTENT', background: { color: C.white },
    objects: [{ text: { text: footer, options: { x: X0, y: 7.0, w: 9, h: 0.3, fontFace: F, fontSize: 10, color: C.sub, margin: 0 } } }],
    slideNumber: { x: 12.03, y: 7.0, w: 0.7, h: 0.3, fontFace: F, fontSize: 10, color: C.sub, align: 'right' },
  });
  const S = pres.shapes;

  function text(s, t, x, y, w, h, o = {}) {
    s.addText(t, { x, y, w, h, fontFace: F, fontSize: o.fs ?? 10.5, color: o.color ?? C.ink, bold: !!o.bold, align: o.align ?? 'left',
      valign: o.valign ?? 'middle', margin: o.m ?? 0, paraSpaceAfter: o.after ?? 0, lineSpacingMultiple: o.ls, ...(o.raw || {}) });
  }
  // 상자: 흰 바탕 + 얇은 회색 선(기본). fill 을 주면 채운다
  function box(s, x, y, w, h, t, o = {}) {
    const so = { x, y, w, h, fill: { color: o.fill ?? C.white }, line: { color: o.line ?? C.line, width: o.lw ?? 0.75 } };
    if (t === undefined || t === null) { s.addShape(S.RECTANGLE, so); return; }
    s.addText(t, { ...so, shape: S.RECTANGLE, fontFace: F, fontSize: o.fs ?? 10.5, color: o.color ?? C.ink, bold: !!o.bold,
      align: o.align ?? 'center', valign: o.valign ?? 'middle', margin: o.m ?? 4 });
  }
  function line(s, x1, y1, x2, y2, o = {}) {
    s.addShape(S.LINE, { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1),
      line: { color: o.color ?? C.line, width: o.w ?? 0.75, dashType: o.dash ? 'dash' : undefined } });
  }
  // 굵은 검은 가로줄: 구역을 나눈다(reports 덱의 표 머리 · 구역 선)
  const rule = (s, y, x = X0, w = XW) => line(s, x, y, x + w, y, { color: C.ink, w: 1.5 });
  function arrow(s, x1, y1, x2, y2, o = {}) {
    const so = { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1),
      line: { color: o.color ?? C.ink, width: o.w ?? 1.25, endArrowType: 'triangle', dashType: o.dash ? 'dash' : undefined } };
    if (x2 < x1) so.flipH = true;
    if (y2 < y1) so.flipV = true;
    s.addShape(S.LINE, so);
  }
  // 꺾인 길: 점들을 잇고 마지막 토막에만 화살촉
  function path(s, pts, o = {}) {
    for (let i = 0; i < pts.length - 2; i++) line(s, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], { color: o.color ?? C.ink, w: o.w ?? 1.25, dash: o.dash });
    const a = pts[pts.length - 2], b = pts[pts.length - 1];
    arrow(s, a[0], a[1], b[0], b[1], o);
  }
  function badge(s, n, x, y, d = 0.26, o = {}) {
    s.addText(String(n), { shape: S.OVAL, x, y, w: d, h: d, fill: { color: o.fill ?? C.blue }, line: { color: C.white, width: 0.75 },
      fontFace: F, fontSize: o.fs ?? 9.5, bold: true, color: o.color ?? C.white, align: 'center', valign: 'middle', margin: 0 });
  }
  // 갈림(조건): 마름모
  function diamond(s, x, y, w, h, t, o = {}) {
    s.addText(t, { shape: S.DIAMOND, x, y, w, h, fill: { color: C.white }, line: { color: o.line ?? C.sub, width: 0.75 },
      fontFace: F, fontSize: o.fs ?? 9.5, color: C.ink, align: 'center', valign: 'middle', margin: 0 });
  }

  function cover(title, sub) {
    const s = pres.addSlide({ masterName: 'COVER' });
    text(s, title, 0.9, 2.45, 11.5, 1.7, { fs: 44, bold: true, color: C.white, valign: 'bottom' });
    text(s, sub, 0.9, 4.2, 11.5, 0.45, { fs: 18, color: C.pale });
    return s;
  }
  function divider(no, title, sub) {
    const s = pres.addSlide({ masterName: 'DIVIDER' });
    text(s, no, 0.9, 2.5, 3, 0.5, { fs: 16, color: C.pale });
    text(s, title, 0.9, 3.0, 11.5, 0.9, { fs: 36, bold: true, color: C.white });
    if (sub) text(s, sub, 0.9, 3.95, 11.5, 0.45, { fs: 16, color: C.pale });
    return s;
  }
  function slide(title) {
    const s = pres.addSlide({ masterName: 'CONTENT' });
    text(s, title, X0, 0.4, XW, 0.8, { fs: 24, bold: true });
    return s;
  }
  // 작은 제목(12pt 굵게)과 회색 덧말(10.5pt)
  const label = (s, t, x, y, w = 6) => text(s, t, x, y, w, 0.3, { fs: 12, bold: true });
  const note = (s, t, y, o = {}) => text(s, t, o.x ?? X0, y, o.w ?? XW, o.h ?? 0.3, { fs: o.fs ?? 10.5, color: C.sub, valign: 'top' });

  const bullets = (arr) => arr.map((t, i) => ({ text: t, options: { bullet: { indent: 13 }, breakLine: i < arr.length - 1 } }));

  // 흐름 띠: 장의 단계를 한 줄로 늘어놓고 지금 단계만 파랗게 칠한다. cur 는 번호(0부터), 번호 배열, 또는 null
  function strip(s, name, steps, cur) {
    const sy = TOP - 0.06, sh = 0.3, lab0 = 0.95, sg = 0.1, n = steps.length, sw = (XW - lab0 - (n - 1) * sg) / n;
    text(s, name, X0, sy, lab0, sh, { fs: 9.5, bold: true, color: C.sub });
    steps.forEach((st, i) => {
      const x = X0 + lab0 + i * (sw + sg), on = Array.isArray(cur) ? cur.includes(i) : i === cur;
      box(s, x, sy, sw, sh, `${i + 1}  ${st.k}`, on ? { fill: C.blue, line: C.blue, color: C.white, bold: true, fs: 8.5, m: 0 } : { color: C.sub, fs: 8.5, m: 0 });
      if (i < n - 1) line(s, x + sw, sy + sh / 2, x + sw + sg, sy + sh / 2);
    });
  }

  // 업무 흐름(수영 레인): 누가 언제 무엇을 하는지. steps: [{ lane, t, sub, ids, uses }]
  function swimlane(title, lanes, steps, notes, o = {}) {
    const s = slide(title);
    const lw = 1.35, y0 = TOP + 0.1, lh = o.lh ?? (lanes.length > 3 ? 1.02 : 1.3), n = steps.length, gx = 0.15;
    const bw = (XW - lw - (n - 1) * gx) / n, bx = (i) => X0 + lw + i * (bw + gx), ly = (l) => y0 + l * lh;
    lanes.forEach((name, l) => { text(s, name, X0, ly(l), lw, lh, { fs: 12, bold: true }); line(s, X0, ly(l) + lh, X0 + XW, ly(l) + lh); });
    rule(s, y0);
    const pos = steps.map((st, i) => ({ x: bx(i), y: ly(st.lane) + 0.14, h: lh - 0.28 }));
    steps.forEach((st, i) => {
      const p = pos[i];
      box(s, p.x, p.y, bw, p.h, [
        { text: st.t, options: { bold: true, fontSize: 10, breakLine: true } },
        { text: st.sub, options: { fontSize: 9, breakLine: true } },
        { text: st.ids, options: { fontSize: 8.5, color: C.sub } }], st.uses ? { m: 2, fill: C.soft, line: C.blue, lw: 1 } : { m: 2 });
      badge(s, i + 1, p.x - 0.1, p.y - 0.11);
      if (i < n - 1) {
        const q = pos[i + 1];
        if (q.y === p.y) arrow(s, p.x + bw + 0.02, p.y + p.h / 2, q.x - 0.03, q.y + q.h / 2);
        else { const mx = p.x + bw + gx / 2; path(s, [[p.x + bw + 0.02, p.y + p.h / 2], [mx, p.y + p.h / 2], [mx, q.y + q.h / 2], [q.x - 0.03, q.y + q.h / 2]]); }
      }
    });
    const yn = y0 + lanes.length * lh + 0.16;
    if (notes) text(s, bullets(notes), X0, yn, XW, BOTTOM - yn, { color: C.sub, valign: 'top', after: 2 });
    return s;
  }

  // 표: cols [{ t, w, bold, color }], rows [[글, …]]. 줄 높이는 o.rh(두 줄 글이면 0.44쯤). 표가 끝난 y 를 돌려준다
  function table(s, x, y, cols, rows, o = {}) {
    const rh = o.rh ?? 0.3, fs = o.fs ?? 9.5, xs = []; let cx = x;
    cols.forEach((c) => { xs.push(cx); cx += c.w; });
    const W = cx - x;
    cols.forEach((c, i) => text(s, c.t, xs[i], y, c.w - 0.12, 0.3, { fs, bold: true, color: C.sub }));
    rule(s, y + 0.3, x, W);
    rows.forEach((r, k) => {
      const ry = y + 0.34 + k * rh;
      r.forEach((v, i) => text(s, v, xs[i], ry, cols[i].w - 0.12, rh, { fs, bold: !!cols[i].bold, color: cols[i].color ?? C.ink }));
      line(s, x, ry + rh, x + W, ry + rh);
    });
    return y + 0.34 + rows.length * rh;
  }

  // 화면 번호 → 이름. deck.js 가 screens.json 에서 채운다. 화면 이동 그림의 상자 이름은 여기 것을 먼저 쓴다(설명 파일과 이름이 어긋나지 않게)
  const names = {};

  // 화면 이동 그림: 칸(열 · 행)에 화면 상자를 놓고 선으로 잇는다.
  //   node(key, 열, 행, { id, name, type })  type: screen(기본) · dialog(창) · float(따로 뜨는 창) · sys(시스템이 하는 일) · cond(갈림) · other(화면 밖 · 화면의 한 부분)
  //   edge(a, b, 글, { route, da, db, d, dash, left })
  //     h    같은 줄 옆 상자로(글은 사이 틈에 두 줄까지)
  //     v    같은 열 아래 · 위 상자로
  //     drop 아래로 조금 내려가 옆으로 간 뒤 다음 줄 상자의 위로 들어간다(여러 갈래가 한 줄기를 같이 쓴다)
  //     over · under 같은 줄의 떨어진 상자로 위 · 아래로 돌아간다
  //     vh   아래로 내려간 뒤 옆으로 가 상자의 옆으로 들어간다
  //     da · db 는 나가는 · 들어가는 자리를 옮기는 값(인치), d 는 돌아가는 높이. 글은 들어가는 쪽 가까이에 둔다(left: 선의 왼쪽)
  function navmap(s, g) {
    const x0 = g.x ?? X0, w = g.w ?? XW, cols = g.cols, bw = g.bw ?? 1.3, bh = g.bh ?? 0.7, rowH = g.rowH ?? 1.5, y0 = g.y;
    const cw = w / cols, N = {}, FS = 8.5;
    const tag = { dialog: '  창', float: '  따로 뜨는 창' };
    function node(key, c, r, o = {}) {
      const type = o.type ?? 'screen', cx = x0 + (c + 0.5) * cw, cy = y0 + r * rowH + bh / 2;
      const nw = o.w ?? (type === 'cond' ? bw + 0.16 : bw), nh = type === 'cond' ? bh + 0.2 : bh;
      const n = N[key] = { cx, cy, l: cx - nw / 2, r: cx + nw / 2, t: cy - nh / 2, b: cy + nh / 2, c, row: r };
      if (type === 'cond') { diamond(s, n.l, n.t, nw, nh, o.name, { fs: 9 }); return n; }
      // 이름이 상자보다 길면 가운데에 가까운 띄어쓰기에서 두 줄로 나눈다(낱말 가운데서 꺾이지 않게)
      const wide = (t) => [...t].reduce((a, ch) => a + (ch.charCodeAt(0) > 0x2000 ? 0.138 : 0.075), 0);
      let name = type !== 'sys' && type !== 'other' && !o.id && names[key] ? names[key].replace(/ 창$/, '') : o.name;
      if (!name.includes('\n') && wide(name) > nw - 0.1) {
        const sp = [...name].map((ch, i) => (ch === ' ' ? i : -1)).filter((i) => i > 0);
        const mid = sp.sort((a, b) => Math.abs(a - name.length / 2) - Math.abs(b - name.length / 2))[0];
        if (mid) name = name.slice(0, mid) + '\n' + name.slice(mid + 1);
      }
      const head = (o.id ?? key) + (tag[type] ?? '');
      const gray = type === 'sys' || type === 'other';
      box(s, n.l, n.t, nw, nh, [
        { text: head, options: { bold: true, fontSize: type === 'float' ? 8.5 : 9, color: gray ? C.sub : C.blue, breakLine: true } },
        { text: name, options: { fontSize: 9.5, bold: !gray } }],
        { fill: type === 'sys' ? C.soft : C.white, m: 2, line: type === 'other' ? C.sub : C.line });
      return n;
    }
    const note = (t, x, y, w2 = 2.4, h = 0.4, al = 'left') => text(s, t, x, y, w2, h, { fs: FS, color: C.sub, align: al, valign: 'top' });
    const side = (t, x, y, left, w2 = 2.6) => text(s, t, left ? x - 0.07 - w2 : x + 0.07, y, w2, 0.2, { fs: FS, color: C.sub, align: left ? 'right' : 'left' });
    function edge(a, b, label, o = {}) {
      const A = N[a], B = N[b], da = o.da ?? 0, db = o.db ?? 0, st = { dash: o.dash, color: o.dash ? C.sub : C.ink, w: o.dash ? 1 : 1.25 };
      const route = o.route ?? (A.row === B.row ? 'h' : A.c === B.c ? 'v' : 'drop');
      const g2 = 0.03;
      if (route === 'h') {
        const right = B.cx > A.cx, xa = right ? A.r + g2 : A.l - g2, xb = right ? B.l - g2 : B.r + g2, y = A.cy + da;
        arrow(s, xa, y, xb, y, st);
        if (label) text(s, label, Math.min(xa, xb) + 0.02, y - 0.4, Math.abs(xb - xa) - 0.04, 0.37, { fs: FS, color: C.sub, align: 'center', valign: 'bottom' });
      } else if (route === 'v') {
        const down = B.cy > A.cy, ya = down ? A.b + g2 : A.t - g2, yb = down ? B.t - g2 : B.b + g2, x = A.cx + da;
        arrow(s, x, ya, x, yb, st);
        if (label) side(label, x, (ya + yb) / 2 - 0.1, o.left);
      } else if (route === 'vh') {
        const down = B.cy > A.cy, right = B.cx > A.cx, xa = A.cx + da, ya = down ? A.b + g2 : A.t - g2, yb = B.cy + db, xb = right ? B.l - g2 : B.r + g2;
        path(s, [[xa, ya], [xa, yb], [xb, yb]], st);
        if (label) side(label, xa, yb - 0.24, !right);
      } else {
        // drop: 다음 줄로. over · under: 같은 줄에서 위 · 아래로 돌아서
        const up = route === 'over', d = o.d ?? 0.25, xa = A.cx + da, xb = B.cx + db;
        const ya = up ? A.t - g2 : A.b + g2, ym = up ? A.t - d : A.b + d;
        const yb = route === 'drop' ? B.t - g2 : up ? B.t - g2 : B.b + g2;
        path(s, [[xa, ya], [xa, ym], [xb, ym], [xb, yb]], st);
        // 긴 글은 가로 줄을 따라(위로 도는 길은 줄 위, 아래로 도는 길은 줄 아래), 짧은 글은 들어가는 쪽 옆에 둔다
        if (label && label.length > 12) {
          const xl = Math.min(xa, xb) + 0.08;
          text(s, label, xl, up ? ym - 0.22 : route === 'under' ? ym + 0.02 : ym - 0.22, Math.abs(xb - xa) + 1.5, 0.2, { fs: FS, color: C.sub });
        } else if (label) side(label, xb, (ym + yb) / 2 - 0.1, o.left);
      }
    }
    // 범례
    function legend(y, extra) {
      rule(s, y);
      text(s, [
        { text: '상자 ', options: { bold: true } }, { text: '화면(번호 옆에 "창"이 붙으면 대화창)    ' },
        { text: '마름모 ', options: { bold: true } }, { text: '갈림 조건    ' },
        { text: '회색 글 상자 ', options: { bold: true } }, { text: '시스템이 하는 일 · 화면의 한 부분    ' },
        { text: '점선 ', options: { bold: true } }, { text: '되돌아가는 길' }], X0, y + 0.08, XW, 0.28, { fs: 9.5 });
      if (extra) text(s, bullets(extra), X0, y + 0.4, XW, BOTTOM - y - 0.4, { color: C.sub, valign: 'top', fs: 10, after: 2 });
    }
    return { node, edge, note, legend, N };
  }

  // 화면 장: 위에 흐름 띠, 왼쪽에 화면 그림과 번호, 그 아래 경로 · 목적 · 앞뒤 화면, 오른쪽에 구성 요소와 정책 · 예외
  function screenPage(sc, dir, st) {
    const s = slide(`${sc.id}  ${sc.name}`);
    text(s, `${sc.role} · ${sc.kind}`, X0 + XW - 3, 0.66, 3, 0.3, { fs: 10.5, color: C.sub, align: 'right' });
    if (st) strip(s, st.name, st.steps, st.cur);
    // 그림 아래 글(경로 · 목적 · 앞 화면 · 다음 화면)이 몇 줄인지 어림해, 글이 길면 그림을 그만큼 낮춘다(글이 바닥 글을 덮지 않게)
    const iy = TOP + 0.42, IW = 6.0;
    const wide = (t) => [...String(t || '')].reduce((a, ch) => a + (ch.charCodeAt(0) > 0x2000 ? 0.139 : ch === ' ' ? 0.045 : 0.078), 0);
    const rows = [['경로', sc.path || '주소 없음(창)'], ['목적', sc.purpose], ['앞 화면', sc.prev], ['다음 화면', sc.next]];
    const nl = rows.reduce((a, [k, v]) => a + Math.max(1, Math.ceil((wide(k) * 1.1 + 0.12 + wide(v)) / (IW - 0.05))), 0);
    const IHM = Math.min(3.75, BOTTOM - iy - 0.12 - (nl * 0.19 + 0.06));
    let w = Math.min(IW, (sc.pw / 293.3) * 1.5), h = w * sc.ph / sc.pw;
    if (h > IHM) { h = IHM; w = h * sc.pw / sc.ph; }
    const ix = X0 + (IW - w) / 2;
    if (w < IW - 0.01) s.addShape(S.RECTANGLE, { x: X0, y: iy, w: IW, h, fill: { color: C.soft }, line: { color: C.soft, width: 0 } });
    box(s, ix - 0.02, iy - 0.02, w + 0.04, h + 0.04, null);
    s.addImage({ path: require('path').join(dir, sc.img), x: ix, y: iy, w, h });
    const BD = 0.26, put = [];
    sc.marks.forEach((m, n) => {
      let bx = Math.min(Math.max(ix + m.fx * w - BD * 0.85, ix + 0.02), ix + w - BD - 0.02);
      const by = Math.min(Math.max(iy + m.fy * h - BD * 0.78, iy + 0.02), iy + h - BD - 0.02);
      while (put.some((p) => Math.abs(p.x - bx) < BD && Math.abs(p.y - by) < BD)) bx += BD + 0.02;
      put.push({ x: bx, y: by });
      badge(s, n + 1, bx, by, BD);
    });
    const kv = (k, v) => [{ text: k + '  ', options: { bold: true, fontSize: 10.5 } }, { text: v, options: { fontSize: 10, breakLine: true } }];
    const ty = iy + h + 0.12;
    text(s, rows.flatMap(([k, v]) => kv(k, v)), X0, ty, IW, BOTTOM - ty, { valign: 'top', after: 2 });
    const rx = 6.9, rw = XW + X0 - rx, rh = sc.marks.length >= 7 ? 0.41 : 0.43; // 번호가 일곱이면 줄을 조금 좁혀 아래 정책 글이 쪽 번호에 닿지 않게 한다
    label(s, '구성 요소', rx, iy - 0.06, 3);
    sc.marks.forEach((m, i) => {
      const y = iy + 0.3 + i * rh;
      text(s, String(i + 1), rx, y, 0.32, rh, { fs: 12, bold: true, color: C.blue });
      text(s, m.title, rx + 0.4, y, 1.8, rh, { fs: 10.5, bold: true });
      text(s, m.desc, rx + 2.25, y, rw - 2.25, rh, { fs: 10 });
      if (i > 0) line(s, rx, y, rx + rw, y);
    });
    const yr = iy + 0.3 + sc.marks.length * rh + 0.1;
    rule(s, yr, rx, rw);
    label(s, '정책 · 예외', rx, yr + 0.08, 3);
    text(s, bullets(sc.rules), rx, yr + 0.42, rw, BOTTOM - (yr + 0.42), { valign: 'top', after: 2, fs: 10 });
    return s;
  }

  return { pres, S, C, F, X0, XW, TOP, BOTTOM, text, box, line, rule, arrow, path, badge, diamond, cover, divider, slide, label, note, bullets, strip, swimlane, navmap, screenPage, table, names,
    save: (file) => pres.writeFile({ fileName: file }).then((f) => console.log('saved', f)) };
}

module.exports = { createDeck, C };
