# 비커넥트랩 아웃바운더 - 구현 계획 총괄

## 프로젝트 개요

비커넥트랩 아웃바운더 서비스의 웹 플랫폼을 TS Monorepo 구조로 신규 개발한다.

- **청년 사용자 서비스**: 공고 탐색, 지원, 마이페이지
- **관리자 서비스**: 프로그램/공고/지원서/인재/콘텐츠 관리

## 기술 스택

| 구분            | 기술                                   | 비고                                  |
| --------------- | -------------------------------------- | ------------------------------------- |
| Monorepo        | Turborepo                              | pnpm workspace                        |
| Frontend        | Next.js 14 (App Router)                | 청년용 `web`, 관리자용 `admin` 2개 앱 |
| Backend         | NestJS                                 | REST API                              |
| ORM             | TypeORM                                | PostgreSQL 연동                       |
| DB              | PostgreSQL 16                          | Docker Compose                        |
| Package Manager | pnpm                                   | workspace 기반                        |
| Infra (개발)    | Docker Compose                         | PostgreSQL + (추후 Redis 등)          |
| File Storage    | Local (추후 S3 전환 가능하도록 추상화) |                                       |
| Auth            | JWT (access + refresh token)           | 소셜: Kakao, Google OAuth 2.0         |

## Monorepo 구조

```
beeoutbounder/
├── apps/
│   ├── web/                 # Next.js - 청년 사용자 서비스
│   ├── admin/               # Next.js - 관리자 서비스
│   └── api/                 # NestJS - Backend API
├── packages/
│   ├── ui/                  # 공유 UI 컴포넌트 (버튼, 모달, 테이블 등)
│   ├── types/               # 공유 TypeScript 타입/인터페이스
│   ├── config/              # 공유 설정 (ESLint, TSConfig, Tailwind)
│   └── utils/               # 공유 유틸리티 함수
├── docker-compose.yml       # PostgreSQL 등 인프라
├── turbo.json
├── pnpm-workspace.yaml
├── package.json
└── .env.example
```

## 도메인 구분 및 구현 순서

각 도메인은 **DB 스키마 → API → Frontend → 통합 테스트** 순서의 한 싸이클을 돈다.

| 순서    | 도메인                                      | 설명                                    | 의존성  |
| ------- | ------------------------------------------- | --------------------------------------- | ------- |
| Phase 0 | [프로젝트 셋업](./01-project-setup.md)      | Turborepo, Docker, DB, 공유 패키지      | -       |
| Cycle 1 | [인증 (Auth)](./02-auth.md)                 | 회원가입/로그인, OAuth, 관리자 인증     | Phase 0 |
| Cycle 2 | [프로그램 (Program)](./03-program.md)       | 프로그램 CRUD, 상태 관리                | Cycle 1 |
| Cycle 3 | [공고 (Announcement)](./04-announcement.md) | 공고 CRUD, 게시/모집 상태               | Cycle 2 |
| Cycle 4 | [지원 (Application)](./05-application.md)   | 지원서 작성/관리, 상태 변경, 평가       | Cycle 3 |
| Cycle 5 | [사용자/인재 (User)](./06-user-talent.md)   | 마이페이지, 인재 관리                   | Cycle 4 |
| Cycle 6 | [콘텐츠 (Content)](./07-content.md)         | 인터뷰 CRUD                             | Cycle 1 |
| Cycle 7 | [공통/마무리 (Common)](./08-common.md)      | 소개 페이지, 파일 업로드, 엑셀 다운로드 | 전체    |

## DB ERD 요약

```
Admin (관리자)
  ├─ id, email, name, phone, password_hash
  ├─ organization (기본: 비커넥트랩)
  ├─ status (대기/완료)
  ├─ approved_by, approved_at, created_at
  └─ 관계: approver → Admin (self-ref)

User (청년 사용자)
  ├─ id, email, name, phone, password_hash
  ├─ birth_date, gender, residence
  ├─ profile_image, activity_status
  ├─ interested_regions[], desired_job, skills
  ├─ auth_provider (email/kakao/google), provider_id
  ├─ account_status (정상/비활성/탈퇴)
  ├─ marketing_consent, last_login_at
  └─ created_at, updated_at

Program (프로그램)
  ├─ id, name, host, organizer
  ├─ activity_start_date, activity_end_date
  ├─ region_sido, region_sigungu
  ├─ benefits[] (JSON)
  ├─ created_by → Admin
  └─ created_at, updated_at

Announcement (공고)
  ├─ id, program_id → Program
  ├─ name, job_type, recruit_count
  ├─ publish_status (게시/게시하지않음)
  ├─ recruit_status (모집예정/모집중/모집종료)
  ├─ recruit_start_date, recruit_end_date
  ├─ thumbnail_url, detail_content (rich text)
  ├─ schedule_result, schedule_training, schedule_onsite
  ├─ view_count
  ├─ created_by → Admin
  └─ created_at, updated_at

Application (지원서)
  ├─ id, announcement_id → Announcement
  ├─ user_id → User
  ├─ status (지원완료/1차합격/최종합격/불합격)
  ├─ attachment_1_url, attachment_2_url
  ├─ referral_source
  └─ created_at, updated_at

ApplicationEvaluation (지원서 평가)
  ├─ id, application_id → Application
  ├─ score_1, score_2, score_3, total_score
  ├─ memo (최대 200자)
  ├─ evaluated_by → Admin
  └─ created_at

Participation (참여 활동)
  ├─ id, user_id → User
  ├─ program_id → Program
  ├─ announcement_id → Announcement
  ├─ status (활동예정/활동중/활동기간종료/수료/중도이탈)
  └─ created_at, updated_at

ProgramEvaluation (프로그램 참가자 평가)
  ├─ id, participation_id → Participation
  ├─ criteria_scores (JSON), total_score
  ├─ role, comment
  ├─ evaluated_by → Admin
  └─ created_at, updated_at

UserNote (인재 메모)
  ├─ id, user_id → User
  ├─ content, created_by → Admin
  └─ created_at

UserTag (인재 태그 - 특정이력/관리리스크)
  ├─ id, user_id → User
  ├─ tag_type (특정이력/관리리스크)
  ├─ tag_value
  └─ updated_by → Admin, updated_at

Interview (인터뷰)
  ├─ id, title, description
  ├─ thumbnail_url, link_url
  ├─ created_by → Admin
  └─ created_at, updated_at
```

## 제외 항목 (보류)

- 공고 상세 비필수 정보 표시 (결과발표/사전교육/현장체류 일정)
- 사용자 직접 탈퇴 기능
- 공고 미리보기 기능

## [비커넥트랩] 미정 항목 (Placeholder 처리)

- 관심지역 드롭다운 옵션
- 활동 상태 옵션 값 및 기본값
- 특정 이력 옵션 값
- 관리 리스크 옵션 값
- 평가 기준 항목 및 만점 범위
- 종합 평가 등급 기준
- 이용약관/개인정보 동의 문서 링크
