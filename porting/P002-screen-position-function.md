# 이식 설명서 P002 — 화면의 자리 · 기능 손질 다섯 가지 (가 묶음)

> 이 문서는 외부(GitHub)에서 고친 것을 사내 레포로 옮기는 설명서다. 사내에서 OpenCode 에게 이 문서를 주고 "이 설명서대로 옮겨 줘"라고 시키면 된다.
> **사내 레포에는 외부 레포를 연결하지 않는다**(원격을 더하지 않고, 외부 레포를 받아 합치지 않는다). 변경분을 패치 파일로 내려받아 사내 레포 밖에 두고, 그 파일만 얹는다.
> 사람이 읽을 곳: 1장, 6장, 8장. OpenCode 가 따를 곳: 2 ~ 7장.

## 1. 무엇이 바뀌나

목업과 견줘 자리나 기능이 다른 것 가운데, 화면만 고치면 되는 다섯 가지다. 겉모양(색 · 선 · 너비)은 바꾸지 않는다.

| # | 화면 | 전 | 후 |
|---|---|---|---|
| 1 | 관리자 › 신입 › 시즌 하나의 머리 | 제목 옆에 글자 단추 "마감" · "지우기" | 맨 윗줄("← 채용 시즌 목록" 줄) 오른쪽 끝에 테두리 있는 작은 단추 "시즌 마감" · "시즌 지우기". 마감한 시즌에는 "시즌 지우기"만. 제목 옆에는 상태 배지만 |
| 2 | 관리자 › 경력 › 지원자 · 질문의 목록 위 | 찾기 칸 뒤에 유형 탭(전체 · 신입박사 · …) | 찾기 칸 앞에 셀렉트 박스("유형 전체" · 신입박사 · … · 유형 없음) |
| 3 | 관리자 › 신입 › 지원자 · 질문 | 준비 중 시즌에 지원자 파일을 올려도 머리의 상태가 "준비 중"으로 남음(새로 고쳐야 바뀜) | 올리자마자 머리의 상태를 새로 읽어 "진행 중"으로 보임 |
| 4 | 면접위원 › 경력 › 면접 하나의 단계 표시 | 3단계 "면접 후 · AI 리포트" | "면접 후 · AI 리포트 · 평가" |
| 5 | 관리자 › 에이전트 관리 | (화면 변화 없음) 브라우저 콘솔에 Vue 경고가 남음 | 경고가 없어짐 |

- 근거: 목업 커밋 `d3303f4`(1, 2026-12-09), `36bbba5`(2, 12-03), `cdb1274`(3, 12-05), `3253ee3`(4, 12-03), `a96b966`(5, 12-05).
- 바뀌는 레포: **frontend 하나**. backend · agent · API 명세 · DB 는 바뀌지 않는다.

## 2. 가져올 패치

| 순서 | 얹을 사내 레포 | 저장할 파일 이름 | 내려받을 주소 |
|---|---|---|---|
| 1 | frontend | `P002-frontend-1.patch` | `https://github.com/ah-boo/interview-frontend-v2/commit/9698c5a619cf1a35be916960b03948d05595363e.patch` |

- 패치 1 의 제목: `screens: 목업의 자리 · 기능 차이 다섯 가지를 옮긴다(가 묶음)`
- 외부 커밋: `9698c5a` (외부 레포 `interview-frontend-v2`, 브랜치 `목업설계-비교계획`). 그 바로 앞은 P001 의 `89b0b1d`
- 앞서 옮겨야 하는 설명서: 없음. P001 과 고치는 파일이 겹치지 않아 P001 없이도 얹힌다. 둘 다 옮길 거면 P001 → P002 순서를 권한다

## 3. 옮기는 순서

### 3.1 패치 내려받기 (사내 레포 밖에)

2장의 주소에서 파일을 받아 **사내 레포 밖의 폴더**에 2장의 이름으로 둔다. 예: `C:\porting\P002-frontend-1.patch`.

```text
curl -L -o C:\porting\P002-frontend-1.patch https://github.com/ah-boo/interview-frontend-v2/commit/9698c5a619cf1a35be916960b03948d05595363e.patch
```

- 브라우저로 주소를 열어 "다른 이름으로 저장"해도 된다.
- 첫 줄이 `From 9698c5a…` 로 시작하는지 본다.
- 사내 레포 안에 두지 않는다.

### 3.2 사내 frontend 레포에 얹기

```text
git switch dev
git pull
git switch -c feat/screen-position-function
git am -3 C:\porting\P002-frontend-1.patch
```

끝나면 5장(확인)으로 간다.

### 3.3 안 맞을 때

1. **충돌 표시가 생긴 경우**: 4장의 기준으로 그 파일을 고친 뒤 `git add <고친 파일>` → `git am --continue`.
2. **패치가 아예 안 맞는 경우**(`patch does not apply` 등): `git am --abort` 로 되돌린 뒤 **4장을 보고 손으로 옮긴다**. 다 옮기면 커밋한다. 커밋 메시지는 패치 1 의 제목에 `(외부 9698c5a 를 손으로 옮김)` 을 붙인다.

어느 쪽이든 그만두려면 `git am --abort`.

## 4. 파일별 내용과 충돌 났을 때의 기준

다섯 가지는 서로 다른 파일이다. 하나가 안 맞아도 나머지는 그대로 옮길 수 있다.

| 파일 | 항목 | 사내에서 고쳤을 가능성 | 충돌 나면 |
|---|---|---|---|
| `src/features/newgrad/NewGradHead.vue` | 1 | 낮음 | 4.1 |
| `src/features/experienced/ApplicantsTab.vue` | 2 | **중간** (경력 불러오기를 사내 채용 시스템에 붙이며 이 화면을 고쳤을 수 있다) | 4.2 |
| `src/features/newgrad/ApplicantsTab.vue` | 3 | 낮음 ~ 중간 (신입 엑셀 양식을 실제 것으로 맞추며 고쳤을 수 있다) | 4.3 |
| `src/features/interviewer/InterviewHead.vue` | 4 | 낮음 | 4.4 |
| `src/features/agent/CopySettingsCard.vue`, `src/features/agent/QuestionTypeDialog.vue` | 5 | 낮음 | 4.5 |

여럿이 같이 건드리는 등록 파일(`router/index.js`, `api/index.js`, `mocks/server.js`, `lib/labels.js`, `AppShell.vue`)은 고치지 않는다.

### 4.1 `NewGradHead.vue` (시즌 단추 자리)

- template 맨 위의 "← 채용 시즌 목록" 단추를 `<div class="flex flex-wrap items-center justify-between gap-3">` 로 감싸고, 같은 div 안 오른쪽에 아래 두 단추를 둔다.
  ```html
  <span class="flex items-center gap-1.5">
    <button v-if="!closed" type="button" class="btn btn-sm" title="이 채용 시즌을 마감합니다. 마감하면 보기만 할 수 있습니다" @click="ask('close')"><Lock :size="14" />시즌 마감</button>
    <button type="button" class="btn btn-sm" title="이 채용 시즌과 그 아래의 지원자 · 면접 일정 · 질문을 지웁니다" @click="ask('remove')"><Trash2 :size="14" />시즌 지우기</button>
  </span>
  ```
- 제목(시즌 이름) 옆, 상태 배지 뒤에 있던 `btn btn-ghost btn-sm text-sub` 의 "마감" · "지우기" 단추 묶음(`<span class="flex items-center gap-1">…</span>`)을 지운다.
- `ask` · `closed` · `Lock` · `Trash2` 는 이미 있다. 사내에서 단추에 다른 동작(권한 검사 등)을 붙였으면 그 동작을 새 단추에 그대로 옮긴다.

### 4.2 경력 `ApplicantsTab.vue` (유형 셀렉트 박스)

- 목록 위 줄(`border-b border-line px-3 py-2.5` 의 div)에서
  ```html
  <SearchBox … />
  <FilterTabs v-model="type" :options="TYPE_TABS" label="유형" />
  ```
  를 아래로 바꾼다(셀렉트 박스가 찾기 칸 **앞**).
  ```html
  <select v-model="type" class="input h-9 w-[150px] shrink-0" aria-label="유형">
    <option v-for="t in TYPE_TABS" :key="t.value || 'all'" :value="t.value">{{ t.value ? t.label : '유형 전체' }}</option>
  </select>
  <SearchBox … />
  ```
- 이 파일에서 `FilterTabs` 를 더 쓰지 않으면 `import FilterTabs from '@/components/FilterTabs.vue'` 를 지운다(남겨 두면 `npm run check` 의 lint 가 막는다). 사내에서 다른 곳에 `FilterTabs` 를 더 썼으면 import 는 남긴다.
- `TYPE_TABS` · `type` 은 그대로 쓴다. 사내에서 유형 목록을 바꿨어도 손대지 않는다.

### 4.3 신입 `ApplicantsTab.vue` (준비 중 → 진행 중)

두 군데다.

1. `inject('ngSeason')` 줄:
   ```js
   // 전
   const { closed } = inject('ngSeason')
   // 후
   const { closed, season, reload: reloadSeason } = inject('ngSeason')
   ```
   이 파일에 이미 `season` 이라는 이름이 있으면 `season: ngSeasonInfo` 처럼 다른 이름으로 받고 아래 줄도 같이 바꾼다.
2. `function uploaded(...)` 안, `reload()` 바로 다음 줄에:
   ```js
   if (season.value?.status === 'READY' && ok) reloadSeason()
   ```

`ngSeason` 은 `features/newgrad/NewGradPage.vue` 가 `provide('ngSeason', { season, closed, ask, reload })` 로 준다. 사내에서 이 provide 를 바꿨으면 `season`(시즌 ref)과 `reload`(머리를 다시 읽는 함수)가 들어 있는지 본다.

### 4.4 `InterviewHead.vue`

단계 목록의 3단계 줄에서 `note: 'AI 리포트'` 를 `note: 'AI 리포트 · 평가'` 로.

### 4.5 에이전트 파일 둘

- `CopySettingsCard.vue`: `defineProps` 의 `agentId: { type: Number, … }` → `type: String`
- `QuestionTypeDialog.vue`: `defineProps` 의 `editId: { type: Number, … }` → `type: String`

사내 에이전트 ID 가 정말 숫자라면 이 둘은 옮기지 않는다(사람에게 묻는다). 외부는 ID 가 `AGT…` · `QTP…` 글자다.

## 5. 확인

### 5.1 명령

```text
npm run check
```

### 5.2 화면에서 눌러 볼 것

모의 데이터(`npm run dev`)로 먼저 보고, 사내 backend 에 붙여(`npm run dev:api`) 다시 본다. 관리자로 로그인한다.

| # | 할 것 | 기대 결과 |
|---|---|---|
| 1 | 신입 › 진행 중인 시즌을 연다 | 맨 윗줄 왼쪽 "← 채용 시즌 목록", 오른쪽 끝 "시즌 마감" · "시즌 지우기". 제목 옆에는 상태 배지("진행 중")만 |
| 2 | 신입 › 마감한 시즌을 연다 | 맨 윗줄 오른쪽 끝에 "시즌 지우기"만 |
| 3 | 1 에서 "시즌 마감"을 누른다 | 전처럼 마감을 묻는 창이 뜬다(취소해도 된다) |
| 4 | 경력 › 지원자 · 질문 | 목록 위 줄 맨 앞에 셀렉트 박스 "유형 전체", 그 뒤에 찾기 칸. 유형 탭은 없다 |
| 5 | 4 에서 "기업경력"을 고른다 | 기업경력 지원자만 나온다. "유형 없음"을 고르면 유형 없는 지원자만 |
| 6 | 신입 › "채용 시즌 등록"으로 새 시즌을 만들고 연다 | 상태 "준비 중" |
| 7 | 6 에서 지원자 파일(기본사항)을 올린다 | 새로 고치지 않아도 머리의 상태가 "진행 중"으로 바뀐다 |
| 8 | 머리줄의 "면접위원"(P001 을 옮겼으면) 또는 면접위원 계정 › 경력 › 면접 하나 | 단계 표시 3단계가 "면접 후 · AI 리포트 · 평가" |
| 9 | 에이전트 관리 › 에이전트 하나를 열고 브라우저 개발자 도구의 콘솔을 본다 | `Invalid prop: type check failed for prop "agentId"` · `"editId"` 경고가 없다 |

## 6. 되돌리기

- 아직 `dev` 에 합치기 전: 작업 브랜치를 지운다.
- `dev` 에 합친 뒤: `git revert <합친 커밋>`.
- DB · 설정 변경이 없어 코드만 되돌리면 된다.
- 다섯 가지 가운데 하나만 빼고 싶으면 4장의 그 항목만 손으로 되돌린다.

## 7. 옮긴 뒤 알려 줄 것

외부 작업자에게 아래를 알려 준다(파일 이름과 말로만. 사내 코드는 붙이지 않는다).

- 충돌 난 파일과, 사내 쪽에 무엇이 있어서 부딪쳤는지 한 줄씩
- 5.2 에서 기대와 다른 번호
- 4.5 를 옮겼는지(사내 에이전트 ID 가 글자인지)
- 이 설명서에서 틀렸거나 모자랐던 것

## 8. 외부에서 확인한 범위

- 외부 PC 에서 `npm run check` 통과.
- 모의 데이터로 5.2 의 1 · 2 · 4 · 5 · 8 을 봤다. 9 는 에이전트 화면을 열어 경고가 없는 것까지 봤다(고치기 전의 경고는 다시 띄워 보지 않았다).
- **7 은 보지 못했다**(파일 올리기를 눌러 보지 않았다). 코드로는 준비 중 시즌에서 파일을 하나라도 올리면 머리를 다시 읽는다. backend 는 "기본사항"을 처음 올릴 때 진행 중으로 바꾸므로, 다른 파일만 올린 때는 한 번 더 읽을 뿐 상태는 그대로다.
- 사내 backend · 사내 데이터에서는 보지 못했다.
- 3장 그대로 시험했다: GitHub 에서 외부 main 을 새로 받아 원격 연결을 끊은 레포를 "사내 레포"로 삼고(P001 을 얹지 않은 상태), 패치를 레포 밖에 내려받아 `git am -3` 로 얹었다(Windows). 충돌 없이 얹혔다. 사내 레포에서 충돌이 날지는 사내 코드에 달려 있다.
