// 화면 캡처 공용: 로그인, 캡처, 보이는 요소 목록 뽑기
import { createRequire } from 'module'
// playwright 는 전역으로 설치한 것을 쓴다(npm i -g playwright). 크롬 자리가 다르면 환경 변수 CHROME 으로 준다
const require = createRequire(`${process.env.APPDATA}/npm/node_modules/`)
export const { chromium } = require('playwright')
export const CHROME = process.env.CHROME || `${process.env.LOCALAPPDATA}/ms-playwright/chromium-1248/chrome-win64/chrome.exe`
import fs from 'fs'
export const BASE = process.env.BASE || 'http://localhost:5174'
export const OUT = new URL('../shots', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')
export const VW = 1440, VH = 900

export async function open(employeeNo) {
  const browser = await chromium.launch({ executablePath: CHROME })
  const ctx = await browser.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: 1.5, locale: 'ko-KR' })
  const page = await ctx.newPage()
  await page.goto(BASE + '/login')
  await page.getByText(employeeNo, { exact: true }).click()
  await page.getByRole('button', { name: '로그인', exact: true }).click()
  await page.waitForURL((u) => !u.pathname.startsWith('/login'))
  await page.waitForTimeout(600)
  return { browser, page }
}

// 보이는 단추 · 탭 · 제목 · 입력의 글과 자리(화면 비율)를 뽑는다
export async function dump(page, W = VW, H = VH) {
  return page.evaluate(([VW, VH]) => {
    const out = []
    const sel = 'button, a, [role=tab], [role=radio], h1, h2, h3, input, select, textarea, th, label'
    for (const el of document.querySelectorAll(sel)) {
      const r = el.getBoundingClientRect()
      if (r.width < 4 || r.height < 4 || r.bottom < 0 || r.top > VH || r.right < 0 || r.left > VW) continue
      const cs = getComputedStyle(el)
      if (cs.visibility === 'hidden' || cs.display === 'none') continue
      const t = (el.innerText || el.getAttribute('aria-label') || el.getAttribute('placeholder') || el.title || '').replace(/\s+/g, ' ').trim().slice(0, 40)
      out.push({ tag: el.tagName.toLowerCase(), t, x: +(r.left / VW).toFixed(3), y: +(r.top / VH).toFixed(3), w: +(r.width / VW).toFixed(3), h: +(r.height / VH).toFixed(3) })
    }
    const dlg = [...document.querySelectorAll('[role=dialog]')].pop()
    let box = null
    if (dlg) { const r = dlg.getBoundingClientRect(); box = { x: r.left / VW, y: r.top / VH, w: r.width / VW, h: r.height / VH } }
    return { out, box }
  }, [W, H])
}

// 현업에게 보일 그림이라, 모의 서버에서만 보이는 표시를 찍는 동안만 가리고 안내문으로 남은 견본 질문 글을 실제 질문처럼 바꾼다
const HIDE = '[title*="모의 데이터로 동작"], [aria-label="질문 창 방식(시안)"], [title^="목업 전용"] { display: none !important } .flex:has(> [aria-label="카드 시안"]) { visibility: hidden !important }'
const swapText = () => {
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n
  while ((n = w.nextNode())) if (n.data.includes('직무별 필수 지식 목록에서')) n.data = '반도체 8대 공정 가운데 가장 자신 있는 공정 하나를 골라 원리를 설명해 주세요.'
}

export async function shot(page, name, { full = false, w = VW, h = VH } = {}) {
  await page.waitForTimeout(500)
  const style = await page.addStyleTag({ content: HIDE }); await page.evaluate(swapText)
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: full })
  const { out: els, box } = await dump(page, w, h)
  fs.writeFileSync(`${OUT}/${name}.json`, JSON.stringify({ url: page.url().replace(BASE, ''), box, els }, null, 0))
  await style.evaluate((e) => e.remove())
  const docH = await page.evaluate(() => document.documentElement.scrollHeight)
  console.log(`== ${name}  ${page.url().replace(BASE, '')}  docH=${docH}`)
  console.log(els.filter((e) => e.t).map((e) => `${e.tag}:${e.t}`).join(' | ').slice(0, 1500))
}

// 새로 고침 없이 주소만 바꾼다(가짜 서버의 상태를 지킨다)
export async function nav(page, url) {
  await page.evaluate((u) => { history.pushState(history.state, '', u); dispatchEvent(new PopStateEvent('popstate', { state: history.state })) }, url)
  await page.waitForTimeout(700)
}
export const strip = (s) => s

// 따로 뜨는 작은 창(질문 창 · 면접 준비 창)을 찍는다. 창은 같은 브라우저의 다른 쪽(page)으로 잡힌다
export const FW = 440, FH = 720
export async function shotFloat(page, name) {
  const fp = page.context().pages().find((p) => p !== page)
  if (!fp) throw new Error('따로 뜬 창이 없음')
  await fp.setViewportSize({ width: FW, height: FH })
  await shot(fp, name, { w: FW, h: FH })
}
