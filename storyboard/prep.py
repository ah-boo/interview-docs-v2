# 설명 파일(specs/*.json)과 캡처(shots/)로 장에 넣을 그림과 번호 자리를 만든다 → build/<ID>.png, build/screens.json
#   창(kind=창)은 대화창만 잘라 낸다. 번호 자리는 잘라 낸 그림에 대한 비율(0~1)로 바꾼다.
#   글이 장에 넘치지 않게 길이도 여기서 잰다(경고만 낸다).
#   실행: python prep.py   (storyboard 폴더에서)
#   검사만: python prep.py --check NG-01 NG-02   (그 화면만 보고, 파일은 쓰지 않는다)
import json, glob, os, sys, io
from PIL import Image
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
CHECK = '--check' in sys.argv
ONLY = [a for a in sys.argv[1:] if not a.startswith('--')]
if not CHECK: os.makedirs('build', exist_ok=True)
KINDS = ('화면', '창', '따로 뜨는 창')
out, warn = {}, []
for f in sorted(glob.glob('specs/*.json')):
    sp = json.load(open(f, encoding='utf-8'))
    sid = sp['id']; shot = sp.get('shot', sid)
    if ONLY and sid not in ONLY: continue
    if sp.get('kind') not in KINDS: warn.append(f"{sid}: kind 가 {KINDS} 가운데 하나가 아님")
    if not os.path.exists(f'shots/{shot}.json'): warn.append(f'{sid}: 캡처 {shot} 가 없음'); continue
    meta = json.load(open(f'shots/{shot}.json', encoding='utf-8'))
    im = Image.open(f'shots/{shot}.png').convert('RGB')
    W, H = im.size
    box = meta.get('box') if sp.get('kind') == '창' else None
    if sp.get('kind') == '창' and not box: warn.append(f'{sid}: 창인데 대화창 자리가 없음')
    if box:
        pad = 0.012
        cx0, cy0 = max(0, box['x'] - pad), max(0, box['y'] - pad * 1.6)
        cx1, cy1 = min(1, box['x'] + box['w'] + pad), min(1, box['y'] + box['h'] + pad * 1.6)
    else:
        cx0, cy0, cx1, cy1 = 0, 0, 1, 1
    crop = im.crop((int(cx0 * W), int(cy0 * H), int(cx1 * W), int(cy1 * H)))
    if crop.width > 1760: crop = crop.resize((1760, round(crop.height * 1760 / crop.width)), Image.LANCZOS)
    if not CHECK: crop.convert('RGB').quantize(colors=256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).save(f'build/{sid}.png', optimize=True)  # 256색으로 줄인다(문서 크기 20MB → 8MB쯤, 글자는 그대로 읽힌다)
    marks = []
    for i, m in enumerate(sp['markers']):
        at = m['at']
        if 't' in at:
            c = [e for e in meta['els'] if at['t'] in e['t']]
            n = at.get('nth', 0)
            if n >= len(c):
                warn.append(f"{sid} #{i+1}: '{at['t']}' nth={n} 을 찾지 못함 ({len(c)}개)"); x, y = cx0, cy0
            else: x, y = c[n]['x'], c[n]['y']
        else: x, y = at['x'], at['y']
        if not (cx0 - 0.02 <= x <= cx1 and cy0 - 0.02 <= y <= cy1): warn.append(f'{sid} #{i+1}: 자리가 그림 밖 ({x:.2f},{y:.2f})')
        if not isinstance(m['desc'], str): warn.append(f'{sid} #{i+1}: desc 는 글 한 줄이어야 함')
        elif len(m['desc']) > 62: warn.append(f"{sid} #{i+1}: 설명이 김({len(m['desc'])}자) {m['desc']}")
        if len(m['title']) > 16: warn.append(f"{sid} #{i+1}: 이름이 김({len(m['title'])}자) {m['title']}")
        marks.append({'fx': (x - cx0) / (cx1 - cx0), 'fy': (y - cy0) / (cy1 - cy0), 'title': m['title'], 'desc': m['desc']})
    nm, rules = len(marks), sp.get('rules', [])
    if nm > 7: warn.append(f'{sid}: 구성 요소가 {nm}개(7개까지)')
    # 오른쪽 아래 칸: 구성 요소가 7개면 6줄쯤, 하나 줄 때마다 두 줄쯤 더 들어간다. 한 줄은 44자쯤
    room = 8 + (7 - nm) * 2
    need = sum(-(-len(r) // 44) for r in rules)
    if need > room: warn.append(f'{sid}: 정책 · 예외가 {need}줄쯤({room}줄까지)')
    for k in ('purpose', 'prev', 'next'):
        if not sp.get(k): warn.append(f'{sid}: {k} 가 비어 있음')
        elif len(sp[k]) > 80: warn.append(f'{sid}: {k} 가 김({len(sp[k])}자)')
    out[sid] = {**{k: sp.get(k) for k in ('id', 'name', 'kind', 'path', 'role', 'src', 'purpose', 'prev', 'next', 'rules')},
                'img': f'build/{sid}.png', 'pw': crop.width, 'ph': crop.height, 'marks': marks}
if not CHECK: json.dump(out, open('build/screens.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
# 설명 파일이 없는 그림(현업용 상세기획서에서 쓴다): 질문 상세 팝업 · 질문 탭을 연 질문 창
if not CHECK:
    for sid, box in (('IV-04p', (118, 340, 1010, 896)), ('IV-04q', None)):
        im = Image.open(f'shots/{sid}.png').convert('RGB'); k = im.width / 1440
        if box: im = im.crop([int(v * k) for v in box])
        im.quantize(colors=256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).save(f'build/{sid}.png', optimize=True)
print(len(out), 'screens'); print('\n'.join(warn) or 'no warnings')
