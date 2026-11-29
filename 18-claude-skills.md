# Claude Code 스킬 안내

> 다루는 것: 이 프로젝트에서 Claude Code로 작업할 때 쓸 만한 스킬을 일의 종류별로 모았다. 어떤 일에 어떤 스킬을 부르는지, 이 프로젝트에는 맞지 않는 스킬이 무엇인지.
>
> 2026-11-29에 썼다. 그날 이 PC의 Claude Code에 설치되어 있던 스킬을 기준으로 한다. 스킬은 PC마다 설치 상태가 다를 수 있으니, 목록에 있는데 부를 수 없으면 설치되지 않은 것이다.
>
> OpenCode용 작업 절차(각 레포의 `.opencode/skills/`)는 여기서 다루지 않는다. 그것은 [06-collaboration.md](06-collaboration.md)에 있다.

## 1. 스킬을 부르는 방법

- 채팅 입력란에 `/스킬이름`을 입력한다. 예: `/dsinterview-ui`, `/code-review`.
- 이름을 부르지 않아도 요청이 스킬의 설명과 맞으면 Claude가 알아서 쓴다. 예: "화면 다듬어 줘"라고 하면 `dsinterview-ui`를 쓴다.
- 어떤 스킬을 쓸지 모르겠으면 `/dsinterview-skills`를 부른다. 하려는 일을 듣고 이 문서의 표에서 맞는 스킬을 골라 준다(프로젝트 안의 `.claude/skills/dsinterview-skills/`).

## 2. 화면 작업 (interview-frontend, interview-frontend-v2)

| 스킬 | 언제 쓰나 |
| --- | --- |
| `/dsinterview-ui` | **기본으로 쓴다.** 이 프로젝트 전용 스킬이다. 프로젝트의 디자인 규칙(frontend `docs/ui-guide.md`)을 먼저 지키고, 아래 디자인 스킬에서 이 프로젝트에 맞는 것만 골라 쓴다. 화면을 새로 만들거나, 고치거나, 검토할 때 쓴다 |
| `/design-review` | 화면 하나를 한 번에 검토하고 다듬을 때. 문제를 먼저 찾고, 확인을 받은 뒤 고친다. 프로젝트 규칙은 담겨 있지 않다 |
| `web-design-guidelines` | 접근성과 UX 지침을 지켰는지만 점검할 때 |
| `impeccable` | 위계, 배치, 문구, 반응형, 빈 화면 같은 세부를 다듬을 때 |
| `emil-design-eng` | 누름·올림 상태, 전환, 툴팁이 뜨는 시간 같은 상호작용을 마감할 때 |
| `frontend-design`, `ui-ux-pro-max` | 새 화면의 시각 방향, 차트 종류, 배치를 정할 때 |
| `hallmark` | 새 페이지를 처음부터 디자인할 때. 이미 있는 화면에는 이름을 직접 불러야 동작한다(`/hallmark audit <대상>`) |
| `dataviz` | 운영 현황, AI 품질 같은 차트나 대시보드를 그릴 때 |

아래 여섯 개(`web-design-guidelines` ~ `hallmark`)는 일반 디자인 스킬이라 프로젝트 규칙과 부딪히는 제안을 할 수 있다. 무엇을 받아들이고 버릴지는 `dsinterview-ui`에 정해 두었으니, 화면 작업은 `/dsinterview-ui`로 시작하는 것이 안전하다.

## 3. 코드 품질 (세 레포 공통)

| 스킬 | 언제 쓰나 |
| --- | --- |
| `/code-review` | 바꾼 코드에 버그가 있는지 검토할 때. `--fix`를 붙이면 찾은 것을 바로 고친다 |
| `/simplify` | 버그가 아닌 중복과 복잡한 부분을 정리할 때 |
| `/security-review` | 지금 브랜치에서 바꾼 것의 보안을 점검할 때 |
| `/run` | 앱을 실제로 띄워 바꾼 것이 동작하는지 볼 때 |
| `/ship` | 커밋하고 올린 뒤 PR을 만들고, CI와 리뷰 댓글까지 지켜보게 할 때. 사람이 직접 입력해야만 시작한다. 합치기(merge)는 하지 않는다 |
| `/steward` | 이미 열린 PR의 CI 실패, 충돌, 리뷰 댓글을 지켜보게 할 때. 사람이 직접 입력해야만 시작한다 |

`/ship`과 `/steward`는 Claude Code에 GitHub가 연결되어 있어야 쓸 수 있다.

## 4. 문서와 산출물 (docs/, 현업 공유용)

| 스킬 | 언제 쓰나 |
| --- | --- |
| `anthropic-skills:docx` | 회의록, 보고서를 Word 파일로 낼 때 |
| `anthropic-skills:pptx` | 발표 자료를 PowerPoint 파일로 낼 때 |
| `anthropic-skills:xlsx` | 표나 엑셀 파일을 만들거나 고칠 때(엑셀 올리기 기능의 시험용 파일 포함) |
| `anthropic-skills:pdf` | PDF를 읽거나, 합치거나, 만들 때 |
| `anthropic-skills:docs` | 팀이 댓글을 달며 같이 고치는 공유 문서로 만들 때 |
| `slideshow` | 파일이 아니라 화면에 띄워 발표하는 자료가 필요할 때 |

`docs/` 안의 문서(마크다운)를 쓰거나 고치는 데는 스킬이 필요 없다. 그냥 요청하면 된다.

## 5. 작업 환경 설정

| 스킬 | 언제 쓰나 |
| --- | --- |
| `/init` | Claude Code가 읽는 프로젝트 안내 파일(`CLAUDE.md`)을 만들 때 |
| `/fewer-permission-prompts` | 되풀이되는 권한 확인 창을 줄일 때 |
| `update-config` | 자동 실행(훅), 권한, 환경 변수를 설정할 때 |
| `anthropic-skills:skill-creator` | `dsinterview-ui` 같은 프로젝트 전용 스킬을 더 만들거나 고칠 때 |
| `find-skills` | 필요한 기능의 스킬이 있는지 찾아 설치할 때 |

## 6. 이 프로젝트에는 맞지 않는 것

| 스킬 | 이유 |
| --- | --- |
| `claude-api` | Claude API를 쓰는 코드를 위한 스킬이다. `interview-agent`는 `langchain-openai`를 쓴다 |
| `hyperframes`, `hyperframes-cli`, `hyperframes-registry`, `media-use`, `reverse-any-video`, `style-sampling`, `remotion-to-hyperframes`, `figma` | 영상을 만드는 스킬이다 |

## 7. 이 문서를 고칠 때

- 스킬을 새로 설치하거나 프로젝트 전용 스킬을 만들면 이 문서의 표에 한 줄을 더한다.
- `.claude/skills/dsinterview-skills/SKILL.md`에 같은 내용의 요약이 있다. 이 문서가 원본이고, 둘이 다르면 이 문서가 맞다. 이 문서를 고치면 그 파일도 같이 고친다.
