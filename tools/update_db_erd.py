# -*- coding: utf-8 -*-
"""전체 ERD(20-db-erd.html)를 backend 의 지금 DB 설계로 고친다(2026-12-17. 표준 라이브러리만 쓴다).

  python tools/update_db_erd.py [backend 폴더]      기본은 옆 폴더 ../interview-backend-v2

읽는 것: backend 의 db/oracle/schema.sql(표 · 칸 · 타입 · 기본 키), design-constraints.sql(참조 주석 · 표와 칸 설명),
db/naming/names.tsv(옛 이름 → 새 이름).
하는 일: 그림의 배치(표의 자리 · 구역 · 관계선의 길)는 그대로 두고 표 이름 · 한글 이름 · 칸 · 타입 · 키 표시 · 관계 표시를 다시 쓴다.
외래 키는 걸지 않는다(2026-12-22). 관계선과 FK 표시는 "-- 참조(제약 없음): 표(칸) -> 표(칸)" 주석에서 읽는다.
할 수 없는 일: 표나 참조가 새로 생기거나 없어지면 자리를 정할 수 없어 멈추고 무엇이 다른지 알려 준다.
칸만 늘어도 표가 커져 관계선이 표에 닿지 않거나, 구역을 벗어나거나, 다른 표와 겹치면 멈춘다. 멈출 때는 파일을 바꾸지 않는다.
"""
import html
import io
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BACKEND = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', 'interview-backend-v2'))
ERD = os.path.join(HERE, '20-db-erd.html')
COMMON = ['REG_ID', 'REG_DT', 'UPD_ID', 'UPD_DT', 'DEL_YN']
ROW, HEAD = 20, 30


def read(*path):
    return io.open(os.path.join(*path), encoding='utf-8').read()


def num(v):
    return '%g' % round(v, 3)


def esc(s):
    return html.escape(s, quote=True)


def logical(text):
    """'논리명. 설명' 을 나눈다(괄호 밖 첫 마침표. backend db/naming/find.py 와 같다)."""
    depth = 0
    for i, ch in enumerate(text):
        if ch in '([':
            depth += 1
        elif ch in ')]':
            depth = max(0, depth - 1)
        elif ch == '.' and depth == 0 and (i + 1 == len(text) or text[i + 1] == ' '):
            return text[:i].strip(), text[i + 1:].strip()
    return text.strip(), ''


# ---------- 지금 DB 설계 ----------
schema = read(BACKEND, 'db/oracle/schema.sql')
tables = {}
for m in re.finditer(r'create table (\w+) \((.*?)\n    \);', schema, re.S):
    cols, pk = [], []
    for line in m.group(2).strip().split('\n'):
        line = line.strip().rstrip(',')
        key = re.search(r'primary key \(([^)]*)\)', line)
        if key:
            pk = [c.strip() for c in key.group(1).split(',')]
        elif line:
            parts = line.split()
            kind = parts[1] + (' ' + parts[2] if '(' in parts[1] and ')' not in parts[1] else '')
            cols.append((parts[0], kind, 'not null' in line))
    tables[m.group(1)] = {'cols': cols, 'pk': pk, 'fk': [], 'line': schema[:m.start()].count('\n') + 1,
                          'end': schema[:m.end()].count('\n') + 1}
    assert pk, m.group(1)
design = read(BACKEND, 'db/oracle/design-constraints.sql')
for m in re.finditer(r'^-- 참조\(제약 없음\): (\w+)\((\w+)\) -> (\w+)\(\w+\)', design, re.M):
    tables[m.group(1)]['fk'].append((tuple(c.strip() for c in m.group(2).split(',')), m.group(3)))
doc = {}
for m in re.finditer(r"COMMENT ON (?:TABLE|COLUMN) ([\w.]+) IS '((?:[^']|'')*)'", design):
    doc[m.group(1)] = logical(m.group(2).replace("''", "'"))
new_name = {'table': {}, 'column': {}}
for line in read(BACKEND, 'db/naming/names.tsv').split('\n')[1:]:
    f = line.split('\t')
    if len(f) >= 3:
        new_name[f[0]][f[1]] = f[2]
all_fk = [(t, cols, parent) for t in tables for cols, parent in tables[t]['fk']]
if not all_fk:
    raise SystemExit('design-constraints.sql 에서 참조 주석을 읽지 못했다')
self_fk = [x for x in all_fk if x[0] == x[2]]


def table_of(name):
    return name if name in tables else new_name['table'].get(name, name)


page = read(ERD)

# ---------- 표 ----------
nodes = list(re.finditer(r'        <g id="node-(\w+)".*?\n        </g>\n', page, re.S))
drawn = [table_of(m.group(1)) for m in nodes]
if sorted(drawn) != sorted(tables):
    raise SystemExit('표가 달라 멈춘다. 그림에만 있는 표 %s, DB 에만 있는 표 %s' % (sorted(set(drawn) - set(tables)), sorted(set(tables) - set(drawn))))
boxes = {}
for m, t in zip(nodes, drawn):
    boxes[t] = [float(v) for v in re.search(r'<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"', m.group(0)).groups()]
bands = [[float(v) for v in m] for m in re.findall(r'<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)" rx="12" class="c-lane er-band"', page)]
resized = []


def on_border(px, py, box):
    """선의 끝이 표의 테두리에 있는지."""
    x, y, w, h = box
    return (px in (x, x + w) and y <= py <= y + h) or (py in (y, y + h) and x <= px <= x + w)


ends = {}
for m in re.finditer(r'<path data-edge-from="(\w+)" data-edge-to="(\w+)"[^>]*data-composition-points="([^"]+)"', page):
    points = m.group(3).split(';')
    for t, point in ((table_of(m.group(1)), points[0]), (table_of(m.group(2)), points[-1])):
        ends.setdefault(t, []).append(tuple(map(float, point.split(','))))


def fits(t, box):
    """표 t 를 이 자리에 그려도 되는지: 구역 안, 다른 표와 12 넘게 떨어짐, 관계선의 끝이 모두 테두리에 있음."""
    x, y, w, h = box
    inside = any(bx <= x and x + w <= bx + bw and by + 12 <= y and y + h <= by + bh for bx, by, bw, bh in bands)
    apart = all(x >= q[0] + q[2] or q[0] >= x + w or y >= q[1] + q[3] + 12 or q[1] >= y + h + 12 for u, q in boxes.items() if u != t)
    return inside and apart and all(on_border(px, py, box) for px, py in ends.get(t, []))


def draw(m, t):
    old, info = m.group(0), tables[t]
    x, y, w, h = boxes[t]
    height = (h - len(re.findall('data-er-row=', old)) * ROW) + len(info['cols']) * ROW
    if height > h and not fits(t, [x, y, w, height]) and fits(t, [x, y - (height - h), w, height]):
        y -= height - h  # 아래로 늘릴 자리가 없거나 선의 끝이 떨어지면 위로 늘린다. 둘 다 안 되면 아래로 늘리고, 겹치거나 구역을 벗어나거나 선이 떨어지면 아래 검사가 멈춘다(바짝 붙기만 한 것은 멈추지 않는다)
    if height != h:
        resized.append(t)
    boxes[t] = [x, y, w, height]
    name, text = doc[t]
    tag = re.search(r'data-node-tag="([^"]*)"', old).group(1)
    hue = re.search(r'class="(er-hue-\w+)"', old).group(1)
    step = re.search(r'style="--step:(\d+)"', old).group(1)
    fk = set(c for cols, _ in info['fk'] for c in cols)
    slots = max((c in info['pk']) + (c in fk) for c, _, _ in info['cols'])
    indent = 52 if slots > 1 else 32
    n = num
    out = ['        <g id="node-%s" data-node-id="%s" data-node-label="%s" tabindex="0" role="button" aria-label="%s 포커스, %s, 엔터티" aria-pressed="false" '
           'data-node-kind="database" data-node-sublabel="%s" data-node-tag="%s" data-node-context="엔터티" class="%s">' % (t, t, t, t, esc(name), esc(name), tag, hue),
           '          <title>%s · %s. %s</title>' % (t, esc(name), esc(text)),
           '          <rect x="%s" y="%s" width="%s" height="%s" rx="8" class="c-mask"/>' % (n(x), n(y), n(w), n(height)),
           '          <rect x="%s" y="%s" width="%s" height="%s" rx="8" class="c-database er-table" data-animate="node" style="--step:%s" stroke-width="1.2"/>' % (n(x), n(y), n(w), n(height), step),
           '          <path class="er-table-header" d="M %s %s H %s A 8 8 0 0 1 %s %s V %s H %s V %s A 8 8 0 0 1 %s %s Z"/>' % tuple(map(n, (x + 8, y, x + w - 8, x + w, y + 8, y + HEAD, x, y + 8, x + 8, y))),
           '          <path class="er-table-cap" d="M %s %s H %s" stroke-width="2.6" stroke-linecap="round" fill="none"/>' % (n(x + 12), n(y + 1.4), n(x + w - 12)),
           '          <g aria-hidden="true" data-semantic-sigil="database" class="semantic-sigil s-database" transform="translate(%s %s) scale(0.875)">' % (n(x + 8), n(y + 7)),
           '            <ellipse cx="8" cy="4" rx="5" ry="2"/>', '            <path d="M3 4v8c0 1.1 2.2 2 5 2s5-.9 5-2V4M3 8c0 1.1 2.2 2 5 2s5-.9 5-2"/>', '          </g>',
           '          <text data-node-label="" x="%s" y="%s" class="t-primary er-title" font-size="12" font-weight="700" text-anchor="middle">%s</text>' % (n(x + w / 2), n(y + 14.5), t),
           '          <text x="%s" y="%s" class="t-muted er-korean" font-size="9.5" text-anchor="middle">%s</text>' % (n(x + w / 2), n(y + 25.5), esc(name)),
           '          <line x1="%s" y1="%s" x2="%s" y2="%s" class="c-grid er-header-rule" stroke-width="1"/>' % (n(x), n(y + HEAD), n(x + w), n(y + HEAD))]
    for i, (c, kind, _) in enumerate(info['cols']):
        top = y + HEAD + i * ROW
        cname, ctext = doc[t + '.' + c]
        out += ['          <g data-detail="context" data-er-row="%d">' % i,
                '            <title>%s · %s%s</title>' % (c, esc(cname), '. ' + esc(ctext) if ctext else ''),
                '            <line x1="%s" y1="%s" x2="%s" y2="%s" class="c-grid er-row-rule" stroke-width="0.5"/>' % (n(x), n(top), n(x + w), n(top))]
        if i % 2:
            out.append('            <rect x="%s" y="%s" width="%s" height="18" rx="4" class="er-zebra"/>' % (n(x + 4), n(top + 1), n(w - 8)))
        bx, badges = x + 10, ''
        for key, on, cls in (('pk', c in info['pk'], 't-database'), ('fk', c in fk, 't-messagebus')):
            if on:
                badges += ('<rect x="%s" y="%s" width="22" height="13" rx="3" class="er-key-badge" data-er-badge="%s"/><text data-detail="context" x="%s" y="%s" class="%s" '
                           'font-size="9" font-weight="600">%s</text>') % (n(bx), n(top + 5), key, n(bx + 11), n(top + 15), cls, key.upper())
                bx += 25
        if badges:
            out.append('            ' + badges)
        out += ['            <text data-detail="context" x="%s" y="%s" class="t-primary%s" font-size="11">%s</text>' % (n(x + 10 + indent), n(top + 15), ' er-name-pk' if c in info['pk'] else '', c),
                '            <text data-detail="context" x="%s" y="%s" class="er-type" font-size="10.5" text-anchor="end">%s</text>' % (n(x + w - 12), n(top + 15), kind),
                '          </g>']
    return '\n'.join(out + ['        </g>', ''])


drawn_nodes = [draw(m, t) for m, t in zip(nodes, drawn)]
for i, (t, p) in enumerate(sorted(boxes.items())):
    if not any(bx <= p[0] and by <= p[1] and p[0] + p[2] <= bx + bw and p[1] + p[3] <= by + bh for bx, by, bw, bh in bands):
        raise SystemExit('표가 구역 밖으로 나갔다: %s %s' % (t, p))
    for u, q in sorted(boxes.items())[i + 1:]:
        if p[0] < q[0] + q[2] and q[0] < p[0] + p[2] and p[1] < q[1] + q[3] and q[1] < p[1] + p[3]:
            raise SystemExit('표가 겹쳤다: %s · %s' % (t, u))
for m, text in reversed(list(zip(nodes, drawn_nodes))):
    page = page[:m.start()] + text + page[m.end():]

# ---------- 관계선 ----------
left = [x for x in all_fk if x[0] != x[2]]
changed = []


def edge(m):
    tag = m.group(0)
    child, parent = table_of(m.group(1)), table_of(m.group(2))
    words = re.search(r'data-edge-id="([^"]+)"', tag).group(1)[len(m.group(1)) + 2:]
    same = [x for x in left if x[0] == child and x[2] == parent]
    exact = [x for x in same if words in ('__'.join(x[1]), '_'.join(x[1])) or tuple(new_name['column'].get(c, c) for c in words.split('__')) == x[1]]
    if not exact and len(same) == 1:
        exact = same
    if len(exact) != 1:
        raise SystemExit('이 선의 참조를 찾지 못했다: %s → %s (%s), 남은 것 %s' % (child, parent, words, same))
    left.remove(exact[0])
    cols = exact[0][1]
    info = tables[child]
    notnull = dict((c, nn) for c, _, nn in info['cols'])
    one = sorted(cols) == sorted(info['pk'])
    start = 'er-one-optional-start' if one else 'er-many-optional-start'
    end = 'er-one-end' if all(notnull[c] for c in cols) else 'er-one-optional-end'
    line = 'a-default' if all(c in info['pk'] for c in cols) else 'a-dashed'
    new = tag
    for a, b in (('data-edge-from', child), ('data-edge-to', parent), ('data-edge-id', child + '__' + '__'.join(cols)), ('data-er-ends', 'one optional' if one else 'many one optional')):
        new = re.sub(a + '="[^"]*"', '%s="%s"' % (a, b), new, 1)
    new = re.sub(r'class="a-\w+"', 'class="%s"' % line, new, 1)
    new = re.sub(r'marker-start="[^"]*"', 'marker-start="url(#%s)"' % start, new, 1)
    new = re.sub(r'marker-end="[^"]*"', 'marker-end="url(#%s)"' % end, new, 1)
    for a in ('class', 'marker-start', 'marker-end'):
        if re.search(' ' + a + '="[^"]*"', tag).group(0) != re.search(' ' + a + '="[^"]*"', new).group(0):
            changed.append('%s.%s %s' % (child, '+'.join(cols), a))
    for p, t in ((0, child), (-1, parent)):  # 선의 끝이 표의 테두리에 있는지
        px, py = map(float, re.search(r'data-composition-points="([^"]+)"', tag).group(1).split(';')[p].split(','))
        if not on_border(px, py, boxes[t]):
            raise SystemExit('선의 끝이 표에서 떨어졌다: %s (%s, %s) %s' % (t, px, py, boxes[t]))
    return new


page = re.sub(r'<path data-edge-from="(\w+)" data-edge-to="(\w+)"[^>]*/>', edge, page)
if left:
    raise SystemExit('그림에 선이 없는 참조가 있다: %s' % left)
for a in ('er-many-optional-start', 'er-one-optional-start', 'er-one-end', 'er-one-optional-end'):
    if 'url(#%s)' % a in page and 'id="%s"' % a not in page:
        raise SystemExit('화살표 모양이 없다: ' + a)

# ---------- 출처 · 옆 글 ----------
revision = subprocess.check_output(['git', '-C', BACKEND, 'log', '-1', '--format=%H', '--', 'db/oracle/schema.sql', 'db/oracle/design-constraints.sql']).decode().strip()
m = re.search(r'(<script id="archify-source-evidence-data" type="application/json">)(.*?)(</script>)', page, re.S)
data = json.loads(m.group(2))
repo = data['repository']
repo.update(revision=revision, shortRevision=revision[:7], href='%s/tree/%s' % (repo['url'], revision))
data['nodes'] = dict((t, [{'path': 'db/oracle/schema.sql', 'line': v['line'], 'endLine': v['end'], 'label': 'create table',
                           'href': '%s/blob/%s/db/oracle/schema.sql#L%d-L%d' % (repo['url'], revision, v['line'], v['end'])}]) for t, v in tables.items())
data['referenceCount'] = len(tables)
page = page[:m.start(2)] + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + page[m.end(2):]

for t, v in tables.items():
    assert [c for c, _, _ in v['cols']][-5:] == COMMON, t
detail = [t for t in tables if t.startswith('ITV_EXP_APLCNT_') and t != 'ITV_EXP_APLCNT_MST' and 'IMP' not in t]
assert not any(p == 'ITV_EXP_APLCNT_MST' for t in detail for _, p in tables[t]['fk']), '경력 상세 표에 참조가 생겼다: 옆 글을 고친다'
assert not any(p == 'ITV_NEW_APLCNT_MST' for _, _, p in all_fk), '신입 지원자 표로 가는 참조가 생겼다: 옆 글을 고친다'
cards = [
    ('cyan', '무엇을 그렸나', [
        '표 %d개와 칸 %d개는 backend 의 db/oracle/schema.sql, 참조 %d개와 한글 이름 · 설명은 db/oracle/design-constraints.sql 에서 가져왔다(%s).' % (len(tables), sum(len(v['cols']) for v in tables.values()), len(all_fk), revision[:7]),
        '표 이름 아래가 한글 이름이다. 표 머리나 칸에 마우스를 올리면 설명이 보인다.',
        '관계선은 %d개다. 같은 표를 가리키는 자기 참조 %d개(%s)는 선 없이 FK 표시만 했다.' % (len(all_fk) - len(self_fk), len(self_fk), ' · '.join(sorted(set(c for _, cols, _ in self_fk for c in cols)))),
        '외래 키 제약은 걸지 않는다(2026-12-22). 선은 어느 칸이 어느 표를 가리키는지만 보여 준다. 맞추는 것은 서버가 한다.',
        '실선은 FK 칸이 기본 키에 들어가는 관계, 점선은 그렇지 않은 관계다.']),
    ('amber', '선을 그리지 않은 연결', [
        '경력 지원자 상세 표와 첨부파일(%d개)은 APLCNT_NO 로 ITV_EXP_APLCNT_MST 와 이어지지만 설계의 참조에 없어 선을 그리지 않았다.' % len(detail),
        '신입 지원자 상세 표의 선은 채용 시즌(RECRT_ID)으로만 있고 ITV_NEW_APLCNT_MST 로는 없다.',
        'JD 표 둘은 선이 없다. 신입 JD(ITV_NEW_JD_MST)는 지원부문 · 지원직군의 글자가 같은 신입 지원자와, 경력 JD(ITV_EXP_JD_MST)는 사업부 · 대 · 중 · 소직무 코드 넷이 같은 경력 지원자와 이어진다.',
        '면접위원 사용자 ID(USR_ID. 녹스아이디) · 부서 코드는 사내 사람 정보를 가리키며 이 DB 에 부모 표가 없다.']),
    ('emerald', '키 표시 읽는 법', [
        'PK 는 기본 키, FK 는 다른 표를 가리키는 칸이다(제약은 없다). 유니크(UK)는 쓰지 않는다(2026-12-17). 겹치면 안 되는 것은 서버가 저장 전에 막는다.',
        '그래서 "하나에 하나"인 관계도 DB 에서는 여럿으로 그려질 수 있다(예: 면접 하나에 방 하나).',
        '모든 표의 끝 다섯 칸(%s)은 공통이다.' % ' · '.join(COMMON)]),
]
body = '<div class="cards">\n' + '\n'.join(
    '      <div class="card">\n        <div class="card-header">\n          <div class="card-dot %s"></div>\n          <h3>%s</h3>\n        </div>\n        <ul>\n%s\n        </ul>\n      </div>\n'
    % (dot, title, '\n'.join('          <li>%s</li>' % esc(li) for li in items)) for dot, title, items in cards) + '    </div>\n    <nav class="node-outline'
page, count = re.subn(r'<div class="cards">.*?</div>\s*<nav class="node-outline', lambda _: body, page, 1, re.S)
assert count == 1
# 유니크를 쓰지 않으므로 범례의 "고유 키"를 빼고 뒤의 셋을 당긴다
page, gone = re.subn(r'          <g data-legend-semantic-kind="uk".*?\n          </g>\n', '', page, 1, re.S)
if gone:
    page = re.sub(r'(<g data-legend-semantic-kind="(?:one|many|optional)")', r'\1 transform="translate(-114 0)"', page)
# 외래 키를 걸지 않으므로 범례의 이름은 "참조"다
page = page.replace('aria-label="외래 키"', 'aria-label="참조(제약 없음)"').replace('font-weight="600">외래 키</text>', 'font-weight="600">참조</text>')
page = re.sub(r'(ERD \(Oracle · 표 )\d+개', r'\g<1>%d개' % len(tables), page)

# 설명 글에는 엑셀 · 뷰의 열 이름이 그대로 나올 수 있어 보지 않는다
shown = re.findall(r'<text[^>]*>(\w+)</text>', page) + re.findall(r'data-(?:node-id|edge-from|edge-to)="(\w+)"', page)
old = sorted(set(w for w in shown if w in new_name['table'] or w in new_name['column']) | set(t for t in new_name['table'] if '_' in t and re.search(r'\b%s\b' % t, page)))
if old:
    raise SystemExit('옛 이름이 남았다: %s' % old)
io.open(ERD, 'w', encoding='utf-8', newline='\n').write(page)
print('표 %d, 칸 %d, 참조 %d(선 %d · 자기 참조 %d), backend %s' % (len(tables), sum(len(v['cols']) for v in tables.values()), len(all_fk), len(all_fk) - len(self_fk), len(self_fk), revision[:7]))
print('크기가 바뀐 표:', resized)
print('관계 표시가 바뀐 선:', changed)
