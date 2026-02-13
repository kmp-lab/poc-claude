# Phase 0: 프로젝트 셋업

## 목표

Turborepo 기반 monorepo 구조를 세팅하고, Docker Compose로 PostgreSQL을 구동하며,
NestJS + Next.js 앱의 기본 골격과 공유 패키지를 구성한다.

## 작업 목록

### 0-1. Monorepo 초기화

- [ ] `pnpm init` + `pnpm-workspace.yaml` 설정
- [ ] `turbo.json` 설정 (build, dev, lint, test 파이프라인)
- [ ] 루트 `package.json` scripts 설정
- [ ] `.gitignore`, `.nvmrc` (Node 20 LTS), `.env.example`

### 0-2. Docker Compose

- [ ] `docker-compose.yml` 작성
  - PostgreSQL 16 (port: 5432)
  - Volume: `pgdata`
- [ ] `.env` 파일 DB 접속 정보

```yaml
# docker-compose.yml
services:
  postgres:
    image: postgres:16-alpine
    ports:
      - '5432:5432'
    environment:
      POSTGRES_DB: beeoutbounder
      POSTGRES_USER: ${DB_USER:-postgres}
      POSTGRES_PASSWORD: ${DB_PASSWORD:-postgres}
    volumes:
      - pgdata:/var/lib/postgresql/data

volumes:
  pgdata:
```

### 0-3. Backend (apps/api) - NestJS

- [ ] `nest new api --strict --skip-git --package-manager pnpm`
- [ ] TypeORM 설정 (`@nestjs/typeorm`, `pg`)
- [ ] 환경변수 관리 (`@nestjs/config`)
- [ ] Global exception filter, validation pipe 설정
- [ ] Swagger 설정 (`@nestjs/swagger`)
- [ ] 헬스체크 엔드포인트 (`GET /health`)
- [ ] CORS 설정 (web: 3000, admin: 3001)

### 0-4. Frontend - 청년 서비스 (apps/web) - Next.js

- [ ] `npx create-next-app@latest web --typescript --tailwind --app --src-dir`
- [ ] 기본 레이아웃 (헤더, 네비게이션, 푸터)
- [ ] Tailwind CSS + 공유 디자인 토큰 설정
- [ ] API 호출 유틸리티 (fetch wrapper)
- [ ] 포트: 3000

### 0-5. Frontend - 관리자 서비스 (apps/admin) - Next.js

- [ ] `npx create-next-app@latest admin --typescript --tailwind --app --src-dir`
- [ ] 관리자 사이드바 레이아웃
- [ ] 포트: 3001

### 0-6. 공유 패키지

- [ ] `packages/types` - 공유 TypeScript 타입
  - API response 타입, enum 정의
- [ ] `packages/ui` - 공유 UI 컴포넌트
  - Button, Input, Modal, Table, Toast, Badge, Chip, Pagination
- [ ] `packages/config` - 공유 설정
  - `tsconfig/base.json`, `eslint-config`, `tailwind-config`
- [ ] `packages/utils` - 공유 유틸리티
  - 날짜 포맷, D-day 계산, 전화번호 포맷 등

### 0-7. 개발 환경 검증

- [ ] `pnpm dev` 로 전체 앱 동시 실행 확인
- [ ] API → PostgreSQL 연결 확인
- [ ] web/admin → API 호출 확인

## 완료 기준

- `docker compose up -d` 로 PostgreSQL 구동
- `pnpm dev` 로 api(8080), web(3000), admin(3001) 동시 구동
- `/health` 엔드포인트 정상 응답
- 공유 패키지에서 타입/컴포넌트 import 가능
