# 프로젝트 공통 룰

## 1. Enum 컨벤션

TypeScript `enum` 사용 금지. `as const` + `typeof` 패턴으로 통일.

```typescript
// ✅ 올바른 방식
export const ApplicationStatus = {
  SUBMITTED: 'SUBMITTED',
  FIRST_PASS: 'FIRST_PASS',
  FINAL_PASS: 'FINAL_PASS',
  REJECTED: 'REJECTED',
} as const;

export type ApplicationStatus = (typeof ApplicationStatus)[keyof typeof ApplicationStatus];

// ❌ 금지
enum ApplicationStatus {
  SUBMITTED = 'SUBMITTED',
}
```

### 네이밍

- 객체명: **PascalCase** (`ApplicationStatus`, `PublishStatus`)
- 값: **SCREAMING_SNAKE_CASE** (`FIRST_PASS`, `FINAL_PASS`)

---

## 2. 도메인 모델

### 도메인 모델 = 인터페이스 (클래스 아님)

```typescript
// ✅ 가벼운 인터페이스
interface Application {
  id: string;
  status: ApplicationStatus;
  announcementId: string;
  userId: string;
  createdAt: Date;
}

// ❌ 금지: 클래스 도메인 모델
class Application {
  constructor(...) {}
  changeStatus() {}
}
```

### 도메인 로직 = `XxxDomain` 객체에 순수 함수 모음

도메인 모델 인터페이스를 받아서 처리하는 순수 함수들. static 메서드 모음 느낌.

```typescript
// application.domain.ts
export const ApplicationDomain = {
  validateStatusTransition(current: ApplicationStatus, next: ApplicationStatus): void {
    const allowed = STATUS_TRANSITIONS[current];
    if (!allowed?.includes(next)) {
      throw new Error(`Cannot transition from ${current} to ${next}`);
    }
  },

  canApply(announcement: Announcement): boolean {
    return (
      announcement.publishStatus === PublishStatus.PUBLISHED &&
      announcement.recruitStatus === RecruitStatus.RECRUITING
    );
  },
} as const;
```

### 도메인 파일 위치

```
packages/shared/src/
  domains/
    application.domain.ts
    program.domain.ts
    announcement.domain.ts
    participation.domain.ts
    admin.domain.ts
    user.domain.ts
  types/
    application.ts
    program.ts
    ...
  schemas/              # Zod validation
  enums.ts
  constants.ts
```

---

## 3. 레이어 아키텍처

### 3-레이어 구조

```
Controller / tRPC Router   ← 오케스트레이션, 검증, 타입 변환, 도메인 메서드 호출
        │
        ▼
     Service               ← 트랜잭션 경계, 원자적 작업 단위
        │
        ▼
    Repository             ← 순수 데이터 접근
```

### 레이어 간 참조 규칙

```
Controller/Router  →  Service  →  Repository
      ↓
  Domain (shared)  ← 모든 레이어에서 참조 가능
```

**동일 레이어 간 참조 금지:**

```typescript
// ❌ Service → Service
class ApplicationService {
  constructor(private participationService: ParticipationService) {} // 금지
}

// ❌ Repository → Repository
class ApplicationRepository {
  constructor(private userRepository: UserRepository) {} // 금지
}

// ❌ Router → Router
// applicationRouter 안에서 programRouter 호출 금지
```

### 오케스트레이션은 Controller/Router에서

```typescript
// ✅ Router에서 여러 서비스 조합
changeStatus: adminProcedure.mutation(async ({ ctx, input }) => {
  const result = await ctx.applicationService.updateStatus(...);
  await ctx.participationService.create(...);
  return result;
});

// ❌ Service에서 다른 Service 호출
class ApplicationService {
  async updateStatusAndCreateParticipation(...) {
    await this.participationService.create(...); // 금지
  }
}
```

### Service에 있어야 하는 것

한 트랜잭션으로 묶여야 하는 작업, 또는 그에 준하는 원자적 작업만.

```typescript
class ApplicationService {
  async updateStatus(id: string, status: ApplicationStatus) {
    return this.dataSource.transaction(async (manager) => {
      await manager.getRepository(ApplicationEntity).update(id, { status });
      await manager.getRepository(StatusHistoryEntity).save({ applicationId: id, status });
      return manager.getRepository(ApplicationEntity).findOneBy({ id });
    });
  }
}
```

---

## 4. 패키지 구조

```
packages/
  shared/     # enum, 타입, Zod 스키마, 도메인 로직, 상수 (전체 공유)
  trpc/       # tRPC 라우터 정의 (전체 공유, Internal Package)
  db/         # TypeORM 엔티티, 마이그레이션 (api만 사용)
  ui/         # 공유 UI 컴포넌트 (프론트엔드만 사용, Internal Package)

apps/
  api/        # NestJS 백엔드
  web/        # Next.js 청년 서비스
  admin/      # Next.js 관리자 서비스
```

### 패키지 참조 규칙

```
apps/web    →  packages/shared, packages/trpc, packages/ui
apps/admin  →  packages/shared, packages/trpc, packages/ui
apps/api    →  packages/shared, packages/trpc, packages/db
```

- 프론트엔드가 `packages/db`를 참조하면 안 됨 (TypeORM 의존성 유입)
- `packages/shared`는 외부 의존성 최소화 (zod 정도만)
