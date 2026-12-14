# 이식 설명서 P015 — 채용 시즌 목록의 유형을 시즌에 등록한 유형으로

> 이 문서는 외부(GitHub)에서 고친 것을 사내 레포로 옮기는 설명서다. 사내에서 OpenCode 에게 이 문서를 주고 "이 설명서대로 옮겨 줘"라고 시키면 된다.
> **사내 레포에는 외부 레포를 연결하지 않는다**(원격을 더하지 않고, 외부 레포를 받아 합치지 않는다). 변경분을 패치 파일로 내려받아 사내 레포 밖에 두고, 그 파일만 얹는다.
> 규칙: [README.md](README.md). 사람이 읽을 곳: 1장, 6장, 8장. OpenCode 가 따를 곳: 2 ~ 7장.

## 1. 무엇이 바뀌나

관리자 › 신입 › 채용 시즌 목록의 시즌 이름 아래 줄. P012(시즌을 만들 때 유형을 하나 고른다)의 뒤처리다. 근거: 2026-12-14 사용자 지시 "지원자 유형에 있는걸 찾아서 보여주는거 같은데 / 채용 시즌 등록할때 유형을 등록하니깐 그정보를 가져오면 될꺼 같은데".

| | 전 | 후 |
|---|---|---|
| 시즌 이름 아래 줄 | "2026년 하반기 · 공채 · 인턴 · 장학생" (그 시즌의 **지원자**에게 든 유형을 모두) | "2026년 하반기 · 공채" (시즌을 **등록할 때 고른** 유형 하나) |
| 지원자가 없는 시즌 | "2026년 하반기" (유형 없음) | "2026년 하반기 · 인턴" |

![전](img/P015-before-seasons.png)
![후](img/P015-after-seasons.png)

- 바뀌는 레포: **frontend 하나**. 시즌 목록 응답의 `applicantType`(P012 에서 더함)을 쓴다. API 명세 · backend · agent 는 바뀌지 않는다.
- **DB 변경 없음**(돌릴 SQL 이 없다).
- 응답의 `applicantTypes`(지원자에게 든 유형)는 그대로 온다. 화면이 쓰지 않을 뿐이다.

## 2. 가져올 패치

| 순서 | 얹을 사내 레포 | 저장할 파일 이름 | 내려받을 주소 |
|---|---|---|---|
| 1 | frontend | `P015-frontend-1.patch` | `https://github.com/ah-boo/interview-frontend-v2/commit/b68d6b2d672dcc2748da2dc1f2758ab220a54546.patch` |

- 제목: `newgrad: 채용 시즌 목록에 시즌에 등록한 유형을 보인다`
- 외부 커밋: frontend `b68d6b2`(외부 main).
- 앞서 옮겨야 하는 설명서: **P012**(응답에 `applicantType` 이 있어야 한다).

## 3. 옮기는 순서

```text
curl -L -o C:\porting\P015-frontend-1.patch https://github.com/ah-boo/interview-frontend-v2/commit/b68d6b2d672dcc2748da2dc1f2758ab220a54546.patch
```

첫 줄이 `From b68d6b2d672dcc2748da2dc1f2758ab220a54546` 로 시작하는지 본다. 사내 frontend 레포에서:

```text
git switch dev
git pull
git switch -c feat/season-list-type
git am -3 C:\porting\P015-frontend-1.patch
```

**DB 변경**: 없음.

**안 맞을 때**: 충돌 표시가 생기면 4장의 기준으로 고친 뒤 `git add <파일>` → `git am --continue`. 아예 안 맞으면 `git am --abort` 하고 4장을 보고 손으로 옮긴다(커밋 제목 끝에 `(외부 <해시> 를 손으로 옮김)`).

## 4. 파일별 내용과 충돌 났을 때의 기준

| 파일 | 사내에서 고쳤을 가능성 | 충돌 나면 |
|---|---|---|
| `src/features/newgrad/SeasonListPage.vue` | 낮음 | 시즌 이름 아래 줄: `s.applicantTypes.map(typeName).join(' · ')` 대신 `s.applicantType` 이 있으면 ` · {{ typeName(s.applicantType) }}` |

## 5. 확인

### 5.1 명령

`npm run check`

### 5.2 화면에서 눌러 볼 것

1. 관리자 › 신입. 시즌마다 이름 아래 줄이 "연도 반기 · 유형" 하나다(등록할 때 고른 유형).
2. 지원자가 없는 시즌도 유형이 보인다.
3. 유형을 인턴으로 등록한 시즌에 공채 지원자가 섞여 있어도 "인턴"만 보인다.

## 6. 되돌리기

`git revert` 한다. DB · API 는 바뀌지 않았다.

## 7. 옮긴 뒤 알려 줄 것

- 사내의 이미 있던 시즌이 P012 의 변경 SQL 로 채운 유형(지원자 유형이 하나면 그 값, 아니면 `OPEN`)대로 보이는지. 맞지 않는 시즌은 P012 3.5 의 UPDATE 로 고친다.

## 8. 외부에서 확인한 범위

- `npm run check` 통과.
- 로컬 backend(H2) + frontend 로 5.2 의 1 · 2 를 확인했다(인턴으로 등록한 빈 시즌은 "인턴", 기본 시즌은 "공채").
