# 이식 설명서 P001 — 관리자의 화면 전환 버튼

> 이 문서는 외부(GitHub)에서 고친 것을 사내 레포로 옮기는 설명서다. 사내에서 OpenCode 에게 이 문서를 주고 "이 설명서대로 옮겨 줘"라고 시키면 된다.
> **사내 레포에는 외부 레포를 연결하지 않는다**(원격을 더하지 않고, 외부 레포를 받아 합치지 않는다). 변경분을 패치 파일로 내려받아 사내 레포 밖에 두고, 그 파일만 얹는다.
> 사람이 읽을 곳: 1장, 6장, 8장. OpenCode 가 따를 곳: 2 ~ 7장.

## 1. 무엇이 바뀌나

관리자가 면접위원 화면을 여는 방법이 바뀐다.

| | 전 | 후 |
|---|---|---|
| 관리자의 왼쪽 메뉴 | 면접위원 권한이 있는 관리자에게는 관리자 메뉴 다섯 개 아래에 "내 신입" · "내 경력"이 함께 보인다 | 관리자 메뉴 다섯 개만 보인다 |
| 면접위원 화면으로 가는 법 | "내 신입" · "내 경력" 메뉴 | 머리줄 오른쪽 끝, 이름 옆의 두 칸 버튼 **"관리자 \| 면접위원"** |
| 버튼을 누르면 | - | 그쪽 화면의 "신입"으로 간다. 왼쪽 메뉴와 DS 로고의 홈이 그쪽 것으로 바뀐다 |
| 누가 면접위원 화면을 여나 | 면접위원, 그리고 면접위원 권한이 있는 관리자 | 면접위원, 그리고 **모든 관리자** (맡은 면접이 없으면 빈 목록) |
| 면접위원 계정 | - | 바뀌지 않는다. 버튼도 없다 |

- 근거: 목업 2026-12-09 사용자 결정(목업 커밋 `f2628e0`).
- 바뀌는 레포: **frontend 하나**. backend · agent · API 명세 · DB 는 바뀌지 않는다.

## 2. 가져올 패치

| 순서 | 얹을 사내 레포 | 저장할 파일 이름 | 내려받을 주소 |
|---|---|---|---|
| 1 | frontend | `P001-frontend-1.patch` | `https://github.com/ah-boo/interview-frontend-v2/commit/89b0b1d10ff6638b6467cf644d9e3459a5b757ce.patch` |

- 패치 1 의 제목: `shell: 관리자의 화면 전환 버튼(관리자 | 면접위원)을 더한다`
- 외부 커밋: `89b0b1d` (외부 레포 `interview-frontend-v2`, 브랜치 `목업설계-비교계획`). 그 바로 앞은 외부 main `9882ce6`
- 앞서 옮겨야 하는 설명서: 없음

## 3. 옮기는 순서

### 3.1 패치 내려받기 (사내 레포 밖에)

2장의 주소에서 파일을 받아 **사내 레포 밖의 폴더**에 2장의 이름으로 둔다. 예: `C:\porting\P001-frontend-1.patch`.

- 브라우저로 주소를 열어 "다른 이름으로 저장"해도 되고, 명령으로 받아도 된다.
  ```text
  curl -L -o C:\porting\P001-frontend-1.patch https://github.com/ah-boo/interview-frontend-v2/commit/89b0b1d10ff6638b6467cf644d9e3459a5b757ce.patch
  ```
- 받은 파일은 글자 파일이다. 첫 줄이 `From 89b0b1d…` 로 시작하는지 본다. 로그인 화면 같은 웹 페이지가 받아졌으면 주소를 다시 확인한다.
- 사내 레포 안에 두지 않는다(실수로 커밋되지 않게).

### 3.2 사내 frontend 레포에 얹기

```text
# 사내 dev 에서 작업 브랜치를 딴다
git switch dev
git pull
git switch -c feat/admin-view-switch

# 패치 얹기(-3: 맞지 않는 곳은 세 갈래로 합쳐 본다)
git am -3 C:\porting\P001-frontend-1.patch
```

- 사내 레포에는 이 커밋 하나만 생긴다. 외부 주소 · 외부 기록은 남지 않는다.
- 끝나면 5장(확인)으로 간다.

### 3.3 안 맞을 때

`git am` 이 멈추는 경우는 둘이다.

1. **충돌 표시가 생긴 경우**(`CONFLICT` 가 보이고 파일에 `<<<<<<<` 가 생김): 4장의 기준으로 그 파일을 고친 뒤
   ```text
   git add <고친 파일>
   git am --continue
   ```
2. **패치가 아예 안 맞는 경우**(`patch does not apply`, `could not build fake ancestor` 등. 사내 레포와 외부 레포의 기록이 이어져 있지 않으면 이렇게 될 수 있다):
   ```text
   git am --abort
   ```
   로 얹기 전으로 되돌린 뒤, **4장을 보고 손으로 옮긴다**. 새 파일(`SegmentedButtons.vue`)은 패치 파일 안의 내용을 그대로 만든다. 다 옮기면 커밋한다. 커밋 메시지는 패치 1 의 제목을 쓰고 끝에 `(외부 89b0b1d 를 손으로 옮김)` 을 붙인다.

어느 쪽이든 그만두려면 `git am --abort`.

## 4. 파일별 내용과 충돌 났을 때의 기준

| 파일 | 무엇 | 사내에서 고쳤을 가능성 | 충돌 나면 |
|---|---|---|---|
| `src/components/SegmentedButtons.vue` | **새 파일**. 두 칸 버튼 부품 | 없음(새 파일) | 그대로 둔다 |
| `src/components/AppShell.vue` | 메뉴 고르기, DS 로고 홈, 버튼 넣기 | **높음** (여럿이 건드리는 등록 파일. 사내 SSO · 로그아웃 · 머리줄을 고쳤을 수 있다) | 아래 4.1 |
| `src/router/index.js` | 면접위원 주소의 들어오기 규칙 | **중간** (등록 파일. 사내 화면 주소를 더했을 수 있다) | 아래 4.2 |
| `src/stores/auth.js` | `canInterview` 삭제 | **높음** (사내 SSO 가 로그인 저장소를 고쳤을 수 있다) | 아래 4.3 |
| `src/mocks/experienced.js`, `src/mocks/newgrad.js` | 견본 관리자(E1001)를 견본 일정에 넣음. 모의 데이터일 때만 쓴다 | 낮음 | 외부 쪽을 받는다. 사내가 견본을 바꿨으면 사내 것을 남기고 이 줄만 빼도 된다(실제 서비스에 영향 없음) |
| `docs/architecture.md`, `docs/auth.md` | 설명 한 줄씩 | 중간 | 사내 문장을 남기고 "관리자는 머리줄의 두 칸 버튼으로 두 화면을 오간다"는 뜻만 보탠다 |

### 4.1 `AppShell.vue`

이번 변경의 핵심은 다섯 군데다. **사내에서 더한 코드(SSO 로그아웃, 사내 메뉴, 머리줄의 다른 것)는 모두 남기고** 이 다섯 군데만 맞춘다.

1. import 에 `import SegmentedButtons from './SegmentedButtons.vue'` 한 줄.
2. `allNav` 의 면접위원 메뉴 두 줄에서 `adminLabel: '내 신입'`, `adminLabel: '내 경력'` 을 뺀다.
3. `const nav = computed(...)` 를 아래로 바꾼다(그 위에 `VIEWS` · `view` · `viewHome` · `switchView`).
   ```js
   const VIEWS = [
     { value: 'ADMIN', label: '관리자', title: '관리자 화면을 봅니다', home: 'newgrad' },
     { value: 'INTERVIEWER', label: '면접위원', title: '내가 면접위원으로 들어가는 면접을 봅니다', home: 'iv-newgrad' },
   ]
   const view = computed(() => (auth.isAdmin && !route.meta.interviewer ? 'ADMIN' : 'INTERVIEWER'))
   const viewHome = computed(() => VIEWS.find((v) => v.value === view.value).home)
   const switchView = (value) => router.push({ name: VIEWS.find((v) => v.value === value).home })
   const nav = computed(() => allNav.filter((item) => (view.value === 'ADMIN' ? item.admin : item.interviewer)))
   ```
   - 사내 `allNav` 에 `admin` · `interviewer` 표시가 없는 메뉴를 더했다면, 그 메뉴가 어느 화면에 보여야 하는지 보고 둘 중 하나를 붙인다. 안 붙이면 그 메뉴가 사라진다.
4. DS 로고의 `<RouterLink :to="{ name: auth.home }"` 를 `{ name: viewHome }` 으로.
5. 머리줄 오른쪽 끝(이름 블록 바로 뒤, `</header>` 앞의 `div` 안)에
   ```html
   <SegmentedButtons v-if="auth.isAdmin" :model-value="view" :options="VIEWS" label="화면 전환" @update:model-value="switchView" />
   ```

`route` · `router` · `computed` 가 이미 import 돼 있어야 한다(외부 원본에는 있다).

### 4.2 `router/index.js`

`router.beforeEach` 안의 한 줄만 바뀐다.

```js
// 전
if ((to.meta.admin && !auth.isAdmin) || (to.meta.interviewer && !auth.canInterview)) return { name: auth.home }
// 후
if (to.meta.admin && !auth.isAdmin) return { name: auth.home }
```

사내에서 이 함수에 다른 검사(SSO 로그인 확인 등)를 더했으면 그 검사는 그대로 두고 이 한 줄만 바꾼다.

### 4.3 `stores/auth.js`

`getters` 의 `canInterview` 와 그 위 주석을 지운다. 그 밖(사내 SSO 의 state · actions)은 손대지 않는다.

**지우기 전에 꼭 찾아본다**: `canInterview` 를 쓰는 곳이 사내 코드에 더 있는지.

```text
git grep -n "canInterview\|adminLabel"
```

이 커밋을 얹은 뒤에 결과가 나오면 안 된다. 나오면 그 자리를 아래처럼 바꾼다.
- 메뉴 · 주소를 가르는 데 썼으면: 관리자는 늘 면접위원 화면을 열 수 있으므로 `auth.isAdmin || 역할이 면접위원` 으로.
- 그 밖의 뜻으로 썼으면: 지우지 말고 사람에게 묻는다.

## 5. 확인

### 5.1 명령

```text
npm run check
```

통과해야 한다.

### 5.2 화면에서 눌러 볼 것

모의 데이터(`npm run dev`)로 먼저 보고, 그다음 사내 backend 에 붙여(`npm run dev:api`) 다시 본다.

| # | 할 것 | 기대 결과 |
|---|---|---|
| 1 | 관리자로 로그인 | 왼쪽 메뉴가 신입 · 경력 · 에이전트 관리 · 페르소나 · 시스템 관리 다섯 개. "내 신입" · "내 경력"이 없다. 머리줄 오른쪽 끝에 "관리자 \| 면접위원" 버튼, "관리자"가 눌린 모양 |
| 2 | "면접위원"을 누른다 | 주소가 `/interviewer/new-grad`. 왼쪽 메뉴가 신입 · 경력 둘. 제목 "○○○님의 신입 면접". "면접위원"이 눌린 모양 |
| 3 | 2 에서 DS 로고를 누른다 | `/interviewer/new-grad` 에 머문다 |
| 4 | 2 에서 새로 고침 | 면접위원 화면 그대로다 |
| 5 | "관리자"를 누른다 | `/new-grad` 로 돌아가고 메뉴 다섯 개 |
| 6 | 면접위원으로 로그인 | 버튼이 없다. 메뉴 신입 · 경력 둘 |
| 7 | 6 에서 주소창에 `/admin` | 면접위원의 신입 화면으로 돌려보낸다 |
| 8 | (모의 데이터) 관리자로 2 | 인성 B3 조가 보인다. 경력 메뉴에 직무 면접이 보인다 |
| 9 | (사내 backend) 맡은 면접이 없는 관리자로 2 | "맡은 신입 면접이 없습니다". 오류가 아니다 |

### 5.3 backend 쪽에서 볼 것 (코드 변경은 없음)

관리자가 면접위원 화면을 열면 화면이 `/me/...` API 를 부른다. 외부 backend 는 이 API 를 역할로 막지 않고 로그인한 사람의 사번으로 거른다. **사내 backend 에서 `/me/...` 를 면접위원 역할만 부를 수 있게 막아 두었다면** 위 2 에서 403 이 난다. 그러면 사내 backend 의 그 막는 곳을 사람에게 알린다(이 설명서에서 고치지 않는다).

## 6. 되돌리기

- 아직 `dev` 에 합치기 전: 작업 브랜치를 지운다. 내려받은 패치 파일도 지워도 된다(사내 레포 밖에 있다).
- `dev` 에 합친 뒤: `git revert <합친 커밋>`.
- DB · 설정 변경이 없어 코드만 되돌리면 된다.

## 7. 옮긴 뒤 알려 줄 것

외부 작업자에게 아래를 알려 준다(파일 이름과 말로만. 사내 코드는 붙이지 않는다).

- 충돌 난 파일과, 사내 쪽에 무엇이 있어서 부딪쳤는지 한 줄씩
- 5.2 에서 기대와 다른 번호
- 4.3 의 `git grep` 에서 사내에만 있던 곳이 나왔는지
- 이 설명서에서 틀렸거나 모자랐던 것

## 8. 외부에서 확인한 범위

- 외부 PC 에서 `npm run check` 통과.
- 외부 backend(로컬 H2) + agent(가짜 모델)에 붙여 5.2 의 1 · 2 · 4 · 5 · 9 를, 모의 데이터로 1 · 2 · 6 · 7 · 8 을 봤다.
- 사내 SSO · 사내 backend 에서는 보지 못했다.
- 3장 그대로 시험했다: GitHub 에서 외부 main 을 새로 받아 원격 연결을 끊은 레포를 "사내 레포"로 삼고, 패치를 그 레포 밖에 내려받아 `git am -3` 로 얹었다(Windows). 충돌 없이 얹혔고 레포에 외부 원격이 남지 않았다. 사내 레포에서 충돌이 날지는 사내 코드에 달려 있다.
