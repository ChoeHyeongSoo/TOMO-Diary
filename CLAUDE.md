# 토모다이어리

선택형 질문으로 한 해를 돌아보고, 친구가 본 나와 비교해 보는 연말 다이어리 웹 서비스. 카카오톡으로 받은 링크를 휴대폰에서 여는 것이 주된 사용 방식이라 모바일 우선으로 만든다. 1차 목표는 친구들끼리 써 보는 베타이고, 혼자 개발한다.

스택: Next.js(App Router) · TypeScript · Tailwind CSS · PostgreSQL(Supabase) · Vercel

1차에서는 Next.js가 화면과 서버를 모두 맡는다. 2차에 서버 로직을 Spring Boot로 분리할 계획이다.

## 폴더 구조

```
web/                   Next.js 앱. npm 명령은 모두 여기서 실행한다
└── src/
    ├── app/           화면과 API 주소
    │   └── api/       요청을 받아 server/services로 넘기기만 한다
    ├── components/    화면 부품
    ├── server/        서버 전용 코드
    │   ├── db/        DB 접근
    │   └── services/  서버 로직
    └── data/          질문·태그 세트
api/                   2차에 Spring Boot가 들어올 자리. 1차에서는 건드리지 않는다
db/migrations/         테이블 변경 SQL
docs/                  설계 문서 사본. 원본은 노션에 있다
```

## 규칙

나중에 서버를 Spring Boot로 옮기고 DB를 이전할 때 고칠 곳을 줄이려는 규칙이다.

1. DB는 `web/src/server` 안에서만 접근한다. 화면 코드나 브라우저에서 Supabase를 직접 부르지 않는다.
2. `app/api`의 핸들러는 얇게 두고 로직은 전부 `server/services`에 둔다.
3. 표준 PostgreSQL 기능만 쓴다. Supabase 전용 기능과 Vercel 전용 저장소는 쓰지 않는다.
4. 테이블 변경은 `db/migrations`에 번호 순서의 SQL 파일(`0002_설명.sql`)로 남긴다. 한번 적용한 파일은 고치지 않는다.
5. 비밀 값은 저장소에 올리지 않는다. 공개 저장소다. 환경 변수를 추가하면 `web/.env.example`에 이름만 적는다.

`src/server`의 모든 파일은 `import "server-only";`로 시작한다. 클라이언트 코드에서 가져다 쓰면 빌드가 실패한다. 이 줄이 빠졌거나 `server/db`를 바깥에서 가져다 쓰면 린트가 실패한다. 빌드는 린트를 돌리지 않으므로 둘 다 확인한다.

## 서버 코드

### DB 접근

- `pg`(node-postgres)로 SQL을 직접 쓴다. ORM과 쿼리 빌더는 쓰지 않는다. 테이블의 기준은 `db/migrations`의 SQL 하나로 두고, 2차에 쿼리를 Spring의 `JdbcClient`로 그대로 옮기기 위해서다.
- 쿼리는 `server/db`의 `query`와 `transaction`으로만 실행한다. 풀을 따로 만들지 않는다.
- 값은 항상 `$1`, `$2` 자리표시자로 넘긴다. SQL 문자열에 값을 이어 붙이지 않는다.
- 쿼리 결과 행의 타입은 직접 적는다. 열 이름은 테이블 그대로(`snake_case`) 받는다.

### services 함수

- 화면(서버 컴포넌트, `page.tsx`)과 `app/api` 핸들러는 둘 다 `server/services`의 함수를 부른다. 화면이 자기 API 주소를 HTTP로 다시 부르지 않는다.
- services 함수는 일반 데이터만 주고받는다. 인자와 반환값은 JSON으로 바꿀 수 있는 값(문자열, 숫자, 불리언, null, 배열, 객체)이다. 시각은 ISO 문자열로 바꿔서 돌려준다.
- DB 행 타입, 쿼리 결과, `PoolClient`를 services 밖으로 내보내지 않는다. 열 이름도 services에서 화면용 이름(`camelCase`)으로 바꾼다.
- 그래서 2차에는 services 함수의 안쪽만 DB 조회에서 Spring API 호출로 바꾸면 되고, 화면 코드는 그대로 둔다.

UI 라이브러리와 상태 관리 라이브러리는 필요해질 때 사용자가 정한다. 먼저 추가하지 않는다.

## 화면

- 휴대폰 폭 기준으로 설계한다. 넓은 화면에서는 같은 폭(`max-w-phone`, `globals.css`에서 정의)으로 가운데에 보인다.
- 문서 언어는 한국어, 서비스 이름은 "토모다이어리"다.

## 확인

커밋하기 전에 `web/`에서 `npm run lint`와 `npm run build`를 통과시킨다.

PR을 열면 GitHub Actions(`.github/workflows/pr-convention.yml`)가 PR 제목과 커밋 메시지를 아래 작업 방식의 형식으로 검사한다. 열 때 제목이 형식에 맞지 않으면 첫 커밋 메시지로 제목을 만든다(`[INFRA-002 | BE] feat: 다이어리 생성 API` → `[INFRA] 다이어리 생성 API`). 작업 번호가 없는 `docs:` 커밋은 `[DOCS]`가 되고, 그 밖의 번호 없는 커밋은 제목을 직접 정한다.

## 작업 방식

작업은 노션 백로그에서 `[키-번호 | 파트] 작업명`으로 관리한다. 파트는 FE, BE, DB, OPS, 공통.

- 커밋: `[INFRA-001 | OPS] chore: 프로젝트 초기 구조`. 종류는 feat, fix, refactor, style, docs, chore, test. 한 커밋은 한 작업만 담는다.
- 브랜치: `feat/INFRA-002-be-create-diary`
- main은 항상 배포 가능한 상태로 둔다. Vercel이 main을 배포한다. main에 직접 커밋하지 않고 브랜치와 PR로 진행한다.
- PR: 제목은 `[에픽 키] 작업 제목` 형식으로 쓴다(`[INFRA] 다이어리 생성 API`). 작업 번호와 종류는 제목에 넣지 않고, 괄호 부연도 붙이지 않는다. 작업에 속하지 않는 문서 변경은 `[DOCS]`를 쓴다. 본문은 `.github/pull_request_template.md`를 따르고, 관련 작업에는 노션 Backlog의 작업 번호(`TOMO-##`)를 적는다.
- 작업에 속하지 않는 변경은 번호 없이 `docs: ...`, `chore: ...`처럼 쓴다.
- 커밋 메시지와 PR 본문에 AI 작성 흔적(`Co-Authored-By`, `Generated with` 같은 서명이나 링크)을 남기지 않는다.

## Next.js

@web/AGENTS.md
