# 백엔드 룰 (apps/api)

## 1. tRPC Router (Controller 역할)

### 책임

- 입력 검증 (Zod 스키마, `.input()`)
- 데이터 조회 후 도메인 메서드 호출
- 여러 서비스 오케스트레이션
- 도메인 모델 → 응답 변환

### 구조

```typescript
// routers/application.router.ts
export const applicationRouter = router({
  changeStatus: adminProcedure.input(changeStatusSchema).mutation(async ({ ctx, input }) => {
    // 1. 조회
    const application = await ctx.applicationService.findById(input.id);
    if (!application) throw new TRPCError({ code: 'NOT_FOUND' });

    // 2. 도메인 로직 (검증/판단)
    ApplicationDomain.validateStatusTransition(application.status, input.newStatus);

    // 3. 서비스 호출 (트랜잭션 단위)
    const updated = await ctx.applicationService.updateStatus(input.id, input.newStatus);

    // 4. 오케스트레이션 (다른 서비스 호출)
    if (input.newStatus === ApplicationStatus.FINAL_PASS) {
      const participation = ParticipationDomain.createFromApplication(updated, program);
      await ctx.participationService.create(participation);
    }

    return updated;
  }),
});
```

### 네이밍

- 파일: `{도메인}.router.ts`
- 프로시저: 동사 또는 동사+명사 (`list`, `findById`, `create`, `changeStatus`)

---

## 2. Service

### 책임

- 트랜잭션 경계 관리
- 한 트랜잭션에 묶여야 하는 원자적 작업

### 규칙

- 다른 Service 주입/호출 금지
- 여러 Repository가 한 트랜잭션에 필요하면 `transaction manager` 사용
- 단순 CRUD도 Service를 거침 (Repository 직접 노출하지 않음)

```typescript
// services/application.service.ts
@Injectable()
export class ApplicationService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly applicationRepository: ApplicationRepository,
  ) {}

  async findById(id: string) {
    return this.applicationRepository.findById(id);
  }

  // 트랜잭션이 필요한 경우
  async updateStatus(id: string, status: ApplicationStatus) {
    return this.dataSource.transaction(async (manager) => {
      await manager.getRepository(ApplicationEntity).update(id, { status });
      await manager.getRepository(StatusHistoryEntity).save({
        applicationId: id,
        status,
        changedAt: new Date(),
      });
      return manager.getRepository(ApplicationEntity).findOneBy({ id });
    });
  }

  // 트랜잭션 불필요한 단순 작업
  async create(data: CreateApplicationInput) {
    return this.applicationRepository.create(data);
  }
}
```

### 네이밍

- 파일: `{도메인}.service.ts`
- 메서드: `findById`, `findByFilter`, `create`, `update`, `delete`, `updateStatus`

---

## 3. Repository

### 책임

- 순수 데이터 접근
- 쿼리 빌딩
- 다른 Repository 참조 금지

```typescript
// repositories/application.repository.ts
@Injectable()
export class ApplicationRepository {
  constructor(
    @InjectRepository(ApplicationEntity)
    private readonly repo: Repository<ApplicationEntity>,
  ) {}

  async findById(id: string) {
    return this.repo.findOne({ where: { id }, relations: ['announcement', 'user'] });
  }

  async findByFilter(filter: ApplicationFilter) {
    const qb = this.repo.createQueryBuilder('app');

    if (filter.statuses?.length) {
      qb.andWhere('app.status IN (:...statuses)', { statuses: filter.statuses });
    }
    if (filter.announcementIds?.length) {
      qb.andWhere('app.announcementId IN (:...ids)', { ids: filter.announcementIds });
    }

    return qb
      .orderBy('app.createdAt', 'DESC')
      .skip(filter.offset)
      .take(filter.limit)
      .getManyAndCount();
  }
}
```

### 네이밍

- 파일: `{도메인}.repository.ts`
- 메서드: `findById`, `findByFilter`, `create`, `update`, `delete`, `count`

---

## 4. REST Controller (tRPC로 처리 못하는 영역)

파일 업로드/다운로드, OAuth 콜백, 엑셀 다운로드 등.

```typescript
// controllers/file.controller.ts
@Controller('files')
export class FileController {
  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  async upload(@UploadedFile() file: Express.Multer.File) { ... }

  @Get(':key')
  async download(@Param('key') key: string, @Res() res: Response) { ... }
}

// controllers/oauth.controller.ts
@Controller('auth/oauth')
export class OAuthController {
  @Get('kakao/callback')
  async kakaoCallback(@Query('code') code: string) { ... }
}
```

---

## 5. TypeORM 엔티티 (packages/db)

### 엔티티는 DB 스키마 매핑만

```typescript
// entities/application.entity.ts
@Entity('applications')
export class ApplicationEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar' })
  status: string; // enum 값은 string으로 저장, 타입은 shared에서 관리

  @ManyToOne(() => AnnouncementEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'announcement_id' })
  announcement: AnnouncementEntity;

  @Column({ name: 'announcement_id' })
  announcementId: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
```

### 네이밍

- 엔티티 클래스: `{도메인}Entity` (`ApplicationEntity`, `ProgramEntity`)
- 테이블명: 복수형 스네이크 (`applications`, `program_evaluations`)
- 컬럼명: 스네이크 케이스 (`announcement_id`, `created_at`)
- 프로퍼티명: 카멜 케이스 (`announcementId`, `createdAt`)

---

## 6. 디렉토리 구조

```
apps/api/src/
  trpc/
    routers/
      auth.router.ts
      program.router.ts
      announcement.router.ts
      application.router.ts
      user.router.ts
      interview.router.ts
    context.ts
    router.ts              # 루트 라우터 (merge)
  controllers/             # REST (파일, OAuth, 엑셀)
    file.controller.ts
    oauth.controller.ts
    export.controller.ts
  services/
    auth.service.ts
    program.service.ts
    announcement.service.ts
    application.service.ts
    user.service.ts
    interview.service.ts
    file-storage.service.ts
  repositories/
    program.repository.ts
    announcement.repository.ts
    application.repository.ts
    user.repository.ts
    interview.repository.ts
  modules/                 # NestJS 모듈
    auth.module.ts
    program.module.ts
    ...
  app.module.ts
  main.ts
```

---

## 7. 에러 처리

```typescript
// tRPC에서는 TRPCError 사용
throw new TRPCError({
  code: 'NOT_FOUND',
  message: '공고를 찾을 수 없습니다.',
});

throw new TRPCError({
  code: 'BAD_REQUEST',
  message: '모집 종료일은 현재 시점 이후여야 합니다.',
});

throw new TRPCError({
  code: 'FORBIDDEN',
  message: '자기 자신은 삭제할 수 없습니다.',
});
```

도메인 메서드에서는 일반 Error → Router에서 TRPCError로 변환하거나,
도메인 전용 에러 클래스 정의 후 Router에서 catch.
