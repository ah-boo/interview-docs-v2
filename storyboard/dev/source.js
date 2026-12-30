// 개발 명세서의 글을 소스와 견준다: API 주소 · 표 · 칸 · 오류 코드 · 클래스.메서드 · 파일 · 필드 이름이 소스에 있는지.
//   실행: node dev/source.js [자료 파일 이름 …](없으면 모두. 이때는 빠진 API 도 본다). 네 레포가 나란히 있어야 한다
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '../../..'), BE = path.join(ROOT, 'interview-backend-v2'), FE = path.join(ROOT, 'interview-frontend-v2'), AG = path.join(ROOT, 'interview-agent-v2');
const walk = (d, re, out = []) => { fs.readdirSync(d, { withFileTypes: true }).forEach((e) => { const p = path.join(d, e.name); if (e.isDirectory()) { if (!/node_modules|__pycache__|^\.|^build$|^dist$/.test(e.name)) walk(p, re, out); } else if (re.test(e.name)) out.push(p); }); return out; };
const read = (f) => fs.readFileSync(f, 'utf8');

const java = walk(path.join(BE, 'src'), /\.java$/).map((f) => ({ f, n: path.basename(f, '.java'), t: read(f) }));
const other = [...walk(path.join(BE, 'src/main/resources'), /\.(yml|xml)$/), ...walk(path.join(BE, 'db/oracle'), /\.sql$/), ...walk(path.join(FE, 'src'), /\.(vue|js)$/), ...walk(path.join(AG, 'app'), /\.(py|yaml)$/), ...walk(path.join(AG, 'tests'), /\.py$/)].map(read).join('\n');
const all = java.map((j) => j.t).join('\n') + other;
const words = new Set(all.match(/[A-Za-z_][A-Za-z0-9_]*/g));
// Agent 의 설정: 코드(app/config.py 의 Settings)에는 소문자로, .env 에는 대문자로 적는다
[...read(path.join(AG, 'app/config.py')).split(/class Settings\b/)[1].matchAll(/^    ([a-z_]+):/gm)].forEach((m) => words.add(m[1].toUpperCase()));
const schema = read(path.join(BE, 'db/oracle/schema.sql')), tables = new Set((schema.match(/\bITV_[A-Z_]+/g) || []));

// 컨트롤러의 API: [{ m, p, cls, fn }]. 주소의 {이름} 은 견줄 때 {} 로 바꾼다
const strs = (s) => (s && s.match(/"([^"]*)"/g) || ['""']).map((x) => x.slice(1, -1));
const endpoints = java.filter((j) => /@RestController|@Controller/.test(j.t) && !j.f.includes(`${path.sep}test${path.sep}`)).flatMap((j) => {
  const at = j.t.search(/\bclass \w+/), headT = j.t.slice(0, at), bases = strs((headT.match(/@RequestMapping\(([\s\S]*?)\)\s*\n/) || [])[1]), out = [];
  const re = /@(?:[\w.]+\.)?(Get|Post|Put|Patch|Delete)Mapping(?:\(([\s\S]*?)\))?\s*\n([\s\S]*?)\b(\w+)\(/g; let m; const body = j.t.slice(at);
  while ((m = re.exec(body))) {
    const fn = (body.slice(m.index).match(/public [\w<>?,.\[\] ]+? (\w+)\(/) || [])[1], a = m[2] || '', v = /value|path/.test(a) ? a.match(/(?:value|path)\s*=\s*(\{[^}]*\}[^,]*|"[^"]*")/)?.[1] : /^\s*[{"]/.test(a) ? a : '';
    bases.forEach((b) => strs(v).forEach((p) => out.push({ m: m[1].toUpperCase(), p: (b + p).replace(/^\/api\/v1/, '') || '/', cls: j.n, fn })));
  }
  return out;
});
const norm = (p) => p.replace(/^\/api\/v1/, '').replace(/\?.*$/, '').replace(/\{[^}]*\}/g, '{}').replace(/\/$/, '');
// Agent 의 API: 파일마다 router 의 prefix 를 앞에 붙인다. 면접 방 WebSocket 의 주소는 WS 로 적는다
const agentApi = ['app/routes/new_grad.py', 'app/routes/experienced.py', 'app/routes/admin.py', 'app/live/websocket.py', 'app/main.py'].flatMap((f) => {
  const t = read(path.join(AG, f)), prefix = (t.match(/APIRouter\([^)]*?prefix="([^"]*)"/) || [])[1] || '';
  return [...t.matchAll(/@(?:router|app)\.(get|post|put|delete|websocket)\(\s*"([^"]+)"/g)].map((m) => ({ m: m[1] === 'websocket' ? 'WS' : m[1].toUpperCase(), p: prefix + m[2] }));
});
const has = (m, p) => endpoints.some((e) => e.m === m && norm(e.p) === norm(p)) || agentApi.some((e) => e.m === m && norm(e.p) === norm(p));

// 시즌 번호 없이 부르는 옛 주소(기본 시즌)는 따로 적지 않는다
const required = endpoints.filter((e) => e.p.includes('{seasonId}') ? !/groups\/\{code\}$/.test(e.p) : !endpoints.some((x) => x !== e && x.fn === e.fn && x.cls === e.cls && x.p.includes('{seasonId}')));

const DATA = ['com', 'ng1', 'ng2', 'ex', 'cfg', 'iv1', 'iv2'];
const API = /\b(GET|POST|PUT|PATCH|DELETE|WS) (\/[^\s,·()]*)/g;
function check(name) {
  const units = require(`./${name}.js`), bad = [], used = [];
  units.forEach((u) => {
    const id = u.id || u.title, texts = []; (function go(v) { if (typeof v === 'string') texts.push(v); else if (v && typeof v === 'object') Object.values(v).forEach(go); })(u);
    const t = texts.join('\n'), say = (k, v) => bad.push(`${name} ${id}: ${k} 없음 → ${v}`);
    for (const m of t.matchAll(API)) { if (has(m[1], m[2])) used.push({ m: m[1], p: norm(m[2]), id }); else say('API', m[0]); }
    const rest = t.replace(API, ' ');
    for (const m of rest.matchAll(/\bITV_[A-Z_]+/g)) if (!tables.has(m[0])) say('표', m[0]);
    for (const m of rest.matchAll(/\b[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)+\b/g)) if (!words.has(m[0])) say('코드 · 칸', m[0]);
    for (const m of rest.matchAll(/\b([A-Z][A-Za-z0-9]+)\.([a-z][A-Za-z0-9]*)\b/g)) {
      if (['vue', 'java', 'js', 'xml', 'yml', 'md'].includes(m[2])) continue;
      const c = java.filter((j) => j.n === m[1] || new RegExp(`(class|interface|enum) ${m[1]}\\b`).test(j.t));
      if (!c.length) say('클래스', m[0]); else if (!c.some((j) => new RegExp(`\\b${m[2]}\\b`).test(j.t))) say('메서드', m[0]);
    }
    for (const m of rest.matchAll(/\b(?:features|components|lib|stores|api|mocks|router)\/[\w./-]+\.(?:vue|js)\b/g)) if (!fs.existsSync(path.join(FE, 'src', m[0]))) say('화면 파일', m[0]);
    for (const m of rest.matchAll(/\bapp\/[\w/]+\.py\b/g)) if (!fs.existsSync(path.join(AG, m[0]))) say('Agent 파일', m[0]);
    for (const m of rest.matchAll(/(?<![\w./-])[a-z]+[A-Z][A-Za-z0-9]*\b/g)) if (!words.has(m[0])) say('이름', m[0]);
    for (const m of rest.matchAll(/\b[A-Z][a-z0-9]+(?:[A-Z][a-z0-9]*)+\b/g)) if (!words.has(m[0])) say('이름', m[0]);
  });
  return { units, bad, used };
}
module.exports = { check, endpoints: required, norm, tables, DATA, BE };
if (require.main === module) {
  const names = process.argv.slice(2), r = (names.length ? names : DATA).map(check), bad = r.flatMap((x) => x.bad), used = r.flatMap((x) => x.used);
  if (!names.length) required.filter((e) => !used.some((u) => u.m === e.m && u.p === norm(e.p))).forEach((e) => bad.push(`문서에 없는 API: ${e.m} ${e.p} (${e.cls}.${e.fn})`));
  console.log(bad.length ? [...new Set(bad)].join('\n') : '어긋난 것 없음'); process.exitCode = bad.length ? 1 : 0;
}
