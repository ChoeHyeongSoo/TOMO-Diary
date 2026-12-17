# 토모다이어리

선택형 질문으로 한 해를 돌아보고, 친구가 본 나와 비교해 보는 연말 다이어리.

Next.js · TypeScript · Tailwind CSS · PostgreSQL (Supabase) · Vercel

## 실행

Node.js 20.9 이상이 필요하다.

```bash
cd web
npm install
npm run dev
```

http://localhost:3000 에서 열린다. DB를 쓰려면 `web/.env.example`을 `web/.env.local`로 복사해 `DATABASE_URL`을 채운다. 연결은 http://localhost:3000/api/health 에서 확인한다. 연결되면 `{"database":"ok"}`, 안 되면 503을 돌려준다.

| 명령 | 하는 일 |
| --- | --- |
| `npm run dev` | 개발 서버 |
| `npm run lint` | 린트 |
| `npm run build` | 배포용 빌드 |
| `npm start` | 빌드 결과 실행 |

## 폴더 구조

```
tomo-diary/
├── web/                   Next.js 앱 (1차의 전부: 화면 + 서버)
│   └── src/
│       ├── app/           화면과 API 주소
│       │   └── api/       요청을 받아 server로 넘기기만 한다
│       ├── components/    화면 부품
│       ├── server/        서버 전용. 클라이언트 코드에서 가져다 쓸 수 없다
│       │   ├── db/        DB 접근
│       │   └── services/  서버 로직
│       └── data/          질문 · 태그 세트
├── api/                   2차에 Spring Boot 서버가 들어올 자리
├── db/migrations/         테이블 변경 기록 (SQL, 순서대로 실행)
└── docs/                  설계 문서 사본, 메모
```

개발 규칙과 커밋·브랜치 컨벤션은 [CLAUDE.md](CLAUDE.md)에 있다.
