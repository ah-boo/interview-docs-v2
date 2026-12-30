// 화면 시나리오용 화면 캡처. 모의 서버(frontend 의 npm run dev, 5174)에 붙어 화면마다 PNG 와 요소 자리(JSON)를 shots/ 에 남긴다.
//   node capture/cap.mjs [adm | ext | iv]   (없으면 모두. adm 관리자 화면, ext 관리자 보충, iv 면접위원)
import { open, shot, shotFloat, nav, BASE, chromium, CHROME, VW, VH } from './lib.mjs'
const only = process.argv[2] // 'adm' | 'ext' | 'iv' | 없음(모두)
const log = []
const mk = (page) => {
  page.setDefaultTimeout(5000)
  const step = async (name, fn) => { try { if (fn) await fn(); await shot(page, name); log.push(name) } catch (e) { console.log(`!! ${name}: ${String(e.message).split('\n')[0]}`) } }
  const btn = (n, o = {}) => page.getByRole('button', { name: n, ...o })
  const tbtn = (t) => page.locator('button', { hasText: t })
  const quiet = () => page.waitForTimeout(4500) // 알림 글이 사라질 때까지
  const esc = async () => { await page.keyboard.press('Escape'); await page.waitForTimeout(300) }
  return { step, btn, esc, tbtn, quiet }
}

if (!only || only === 'adm') {
  // 로그인 화면(로그인 전)
  {
    const browser = await chromium.launch({ executablePath: CHROME })
    const ctx = await browser.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: 1.5, locale: 'ko-KR' })
    const page = await ctx.newPage(); await page.goto(BASE + '/login'); await shot(page, 'COM-01'); await browser.close()
  }
  const { browser, page } = await open('E1001')
  const { step, btn, esc, tbtn, quiet } = mk(page)
  const S = '/new-grad/seasons/NGR2026090100000002'
  await step('NG-01')
  await step('COM-03', () => btn(/빠른 이동/).click()); await esc()
  await step('COM-04', () => btn(/설명 보기/).click()); await btn(/설명 숨기기/).click(); await esc()
  await step('COM-05', () => btn(/LLM 지연/).click()); await esc()
  await step('NG-02', async () => { await btn(/채용 시즌 등록/).click(); await page.getByPlaceholder(/2027년 상반기/).fill('2027년 상반기 신입 공채') }); await esc()
  await page.getByText('2026년 하반기 신입 채용', { exact: true }).click()
  await page.waitForTimeout(1500); await step('NG-03a') // 빈 시즌
  await btn(/지원자 파일 올리기/).first().click(); await btn(/견본 파일 넣기/).click()
  await step('NG-04')
  await btn(/8개 파일 올리기/).click(); await page.waitForTimeout(2500)
  await step('NG-04b') // 올린 결과
  await btn('닫기').last().click(); await quiet()
  await step('NG-03')
  await step('NG-05', () => btn(/리포트 · 질문 .*만들기/).first().click())
  await esc(); await nav(page, S)
  await step('NG-06', () => page.locator('tbody tr td').first().click()) // 지원자 상세
  await esc(); await nav(page, S + '?tab=questions')
  await step('NG-07')
  await step('NG-08', () => page.locator('tbody tr').first().click()) // 질문 상세
  await esc(); await nav(page, S + '?tab=questions')
  await step('NG-09', () => btn(/다시 만들기/).first().click()); await esc()
  await step('NG-10', () => btn(/질문 엑셀 내려받기/).click()); await esc()
  await nav(page, S + '?tab=schedule')
  await step('NG-11a')
  await step('NG-12', async () => { await btn(/일정 파일 올리기/).first().click(); await btn(/견본 파일 넣기/).click() })
  await btn(/4개 파일 올리기/).click(); await page.waitForTimeout(2500)
  await step('NG-12b')
  await btn('닫기').last().click(); await quiet()
  await step('NG-11')
  await step('NG-13', () => tbtn(/^\s*카드\s*$/).click())
  await step('NG-14', () => tbtn(/^\s*현황판\s*$/).click())
  await step('NG-15', () => tbtn(/^\s*달력\s*$/).click())
  await step('NG-16', async () => { await tbtn(/^\s*목록\s*$/).click(); await tbtn(/^\s*엑셀 내려받기\s*$/).click() }); await esc()
  // 경력
  await nav(page, '/experienced')
  await step('EX-01a')
  await btn(/지원자 정보 가져오기/).first().click(); await page.waitForTimeout(3500); await quiet()
  await step('EX-01')
  await step('EX-02', () => page.locator('tbody tr').nth(2).locator('td').first().click()); await esc()
  await nav(page, '/experienced')
  await step('EX-03', () => btn(/다시 추출/).first().click()); await esc()
  await step('EX-04', () => nav(page, '/experienced?tab=questions'))
  await step('EX-05', () => page.locator('tbody tr').nth(2).click()); await esc()
  await step('EX-06', () => nav(page, '/experienced?tab=schedule'))
  await step('EX-07', () => nav(page, '/experienced?tab=report'))
  await step('EX-08', () => page.locator('tbody tr').first().click()); await esc()
  // 에이전트 관리
  await step('AG-01', () => nav(page, '/agent'))
  await step('AG-02', () => btn('질문을 만드는 규칙 보기').click()); await esc()
  await step('AG-03', () => btn(/질문 유형 추가/).click()); await esc()
  await step('AG-04', () => btn(/면접 종류 추가/).click()); await esc()
  await step('AG-05', () => btn('생성 설정').click())
  await step('AG-06', async () => { await nav(page, '/agent?track=EXPERIENCED'); await btn('꼬리 질문 추천').click() })
  await step('AG-07', () => btn('리포트 작성').click())
  // 페르소나
  await step('PS-01', () => nav(page, '/personas'))
  await step('PS-02', () => btn('전통형 고치기').click()); await esc()
  await step('PS-03', () => btn('테스트').click()); await esc()
  // 시스템 관리
  await step('SY-01', () => nav(page, '/admin'))
  await step('SY-02', () => btn(/관리자 추가/).click()); await esc()
  await step('SY-04', () => nav(page, '/admin?tab=system'))
  await browser.close()
}

if (!only || only === 'ext') {
  // 관리자 보충: 확인 창, 첨부파일 창, 면접 종류 고치기 · 지우기, 저장 안 한 변경, 역할 바꾸기
  const { browser, page } = await open('E1001')
  const { step, btn, esc, tbtn } = mk(page)
  await page.getByText('2026년 하반기 신입 채용', { exact: true }).click(); await page.waitForTimeout(1500)
  // 모의 데이터는 브라우저를 열 때마다 처음 상태라, 지원자 파일부터 올린다
  await btn(/지원자 파일 올리기/).first().click(); await btn(/견본 파일 넣기/).click(); await btn(/8개 파일 올리기/).click(); await page.waitForTimeout(2500); await btn('닫기').last().click(); await page.waitForTimeout(6000)
  await step('NG-17', () => tbtn('시즌 마감').first().click()); await esc()
  await step('NG-18', () => tbtn('시즌 지우기').first().click()); await esc()
  await nav(page, '/experienced')
  await btn(/지원자 정보 가져오기/).first().click(); await page.waitForTimeout(8000)
  await page.locator('tbody tr').nth(2).locator('td').first().click(); await page.waitForTimeout(800)
  await step('EX-02')
  await step('EX-02b', () => page.locator('button', { hasText: /첨부파일 \d/ }).first().click()); await esc(); await esc()
  await nav(page, '/agent')
  await step('AG-08', () => page.locator('button[aria-label*="고치기"]').first().click()); await esc()
  await step('COM-06', async () => { await page.locator('textarea').first().fill('고친 내용'); await page.locator('a', { hasText: '질문 스타일' }).first().click() })
  await btn('버리기').click(); await page.waitForTimeout(600)
  await nav(page, '/admin'); await page.waitForTimeout(800)
  await step('SY-05', () => page.locator('tbody tr').nth(1).click()); await esc()
  await browser.close()
  // 면접 종류 지우기: 지원자를 올린 뒤에는 그 면접 종류로 만든 질문이 있어 단추가 꺼진다. 처음 상태의 새 브라우저에서 찍는다
  {
    const { browser, page } = await open('E1001')
    const { step, esc, tbtn } = mk(page)
    await nav(page, '/agent')
    await step('AG-09', () => tbtn('면접 종류 지우기').first().click({ timeout: 2000 })); await esc()
    await browser.close()
  }
}

if (!only || only === 'iv') {
  const { browser, page } = await open('E1002')
  const { step, btn, esc, tbtn, quiet } = mk(page)
  const link = (t) => page.locator('a,button', { hasText: t }).first()
  const back = async () => { await tbtn('이 화면으로 되돌리기').first().click(); await page.waitForTimeout(800) }
  const fstep = async (name) => { try { await shotFloat(page, name); log.push(name) } catch (e) { console.log(`!! ${name}: ${String(e.message).split('\n')[0]}`) } }
  await step('IV-01')
  await step('IV-02', () => nav(page, '/interviewer/new-grad'))
  // 조 준비: 내일 면접일의 조
  await step('IV-03', async () => { await tbtn('내일').first().click(); await page.waitForTimeout(500); await tbtn(/조 준비/).first().click() })
  // 조 면접: 오늘의 조에 입장하면 질문 창이 따로 뜬다. 창을 먼저 찍고, 되돌려서 화면을 찍는다
  await nav(page, '/interviewer/new-grad'); await tbtn('조 면접 입장').first().click(); await page.waitForTimeout(2000)
  await fstep('IV-04f')
  await page.context().pages().find((p) => p !== page).getByRole('tab', { name: '질문' }).click(); await fstep('IV-04q')
  await step('IV-04', async () => { await back(); await page.mouse.move(3, 3) })
  await step('IV-04p', async () => { await page.locator('li.row-line label.gap-3').nth(1).hover({ position: { x: 90, y: 12 } }); await page.waitForTimeout(700) })
  await page.mouse.move(3, 3)
  await step('IV-05', () => nav(page, '/interviewer/experienced'))
  await step('IV-06', () => link('사전 리포트 보기').click())
  // 면접 방: 들어가면 면접 준비 창이 따로 뜬다
  await nav(page, '/interviewer/experienced'); await link('면접 방 입장').click(); await page.waitForTimeout(2500)
  await fstep('IV-07f')
  await step('IV-07', back)
  await tbtn(/면접 시작/).first().click(); await page.waitForTimeout(45000)
  await fstep('IV-08f')
  await step('IV-08', back)
  await step('IV-08b', async () => { await tbtn(/대화 펼치기/).first().click(); await page.waitForTimeout(1500) })
  await step('IV-08c', async () => { await tbtn(/면접 종료/).click() }); await esc()
  await step('IV-09', async () => { await nav(page, '/interviewer/experienced'); await btn(/임은정/).click() })
  await step('IV-10', () => tbtn(/대화 기록/).click())
  await browser.close()
}
console.log('DONE', log.length, log.join(' '))
