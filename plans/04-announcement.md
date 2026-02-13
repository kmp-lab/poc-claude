# Cycle 3: 공고 관리 (Announcement)

## 목표

관리자가 공고를 생성/수정/복제/삭제하고, 청년 사용자가 공고 목록과 상세를 열람할 수 있다.

## DB 엔티티

### Announcement

```typescript
@Entity()
export class Announcement {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Program, { onDelete: 'CASCADE' })
  program: Program;

  @Column()
  programId: string;

  @Column()
  name: string;

  @Column()
  jobType: string;

  @Column({ type: 'int' })
  recruitCount: number;

  @Column({ type: 'enum', enum: PublishStatus, default: PublishStatus.UNPUBLISHED })
  publishStatus: PublishStatus; // PUBLISHED, UNPUBLISHED

  @Column({ type: 'enum', enum: RecruitStatus, default: RecruitStatus.UPCOMING })
  recruitStatus: RecruitStatus; // UPCOMING, RECRUITING, CLOSED

  @Column({ type: 'date' })
  recruitStartDate: Date;

  @Column({ type: 'date' })
  recruitEndDate: Date;

  @Column({ nullable: true })
  thumbnailUrl: string;

  @Column({ type: 'text', nullable: true })
  detailContent: string; // rich text (HTML)

  @Column({ nullable: true })
  scheduleResult: string; // 결과발표 일정

  @Column({ nullable: true })
  scheduleTraining: string; // 사전교육 일정

  @Column({ nullable: true })
  scheduleOnsite: string; // 현장체류 일정

  @Column({ type: 'int', default: 0 })
  viewCount: number;

  @ManyToOne(() => Admin)
  createdBy: Admin;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
```

## API 엔드포인트

### 관리자 API

| Method | Path                                 | 설명                       |
| ------ | ------------------------------------ | -------------------------- |
| POST   | `/admin/announcements`               | 공고 생성                  |
| GET    | `/admin/announcements`               | 공고 목록 (필터: 모집상태) |
| GET    | `/admin/announcements/:id`           | 공고 상세 (수정용)         |
| PATCH  | `/admin/announcements/:id`           | 공고 수정                  |
| POST   | `/admin/announcements/:id/duplicate` | 공고 복제                  |
| DELETE | `/admin/announcements/:id`           | 공고 삭제 (지원서 cascade) |

### 청년 사용자 API

| Method | Path                 | 설명                    |
| ------ | -------------------- | ----------------------- |
| GET    | `/announcements`     | 공고 목록 (게시 상태만) |
| GET    | `/announcements/:id` | 공고 상세 (조회수 +1)   |

## Frontend 페이지

### 관리자 서비스 (apps/admin)

| 경로                      | 페이지    | 설명                           |
| ------------------------- | --------- | ------------------------------ |
| `/announcements`          | 공고 목록 | 필터 + 목록 + 복제/삭제        |
| `/announcements/new`      | 공고 생성 | 3개 영역 입력 폼               |
| `/announcements/:id/edit` | 공고 수정 | 생성과 동일 (기존 데이터 채움) |

### 청년 서비스 (apps/web)

| 경로                 | 페이지    | 설명                                     |
| -------------------- | --------- | ---------------------------------------- |
| `/announcements`     | 공고 목록 | 카드형 목록 (썸네일, 모집상태, D-day 등) |
| `/announcements/:id` | 공고 상세 | 기본정보 + 상세내용 + 지원하기 버튼      |

## 구현 세부사항

### 공고 상태 정책

**게시 상태** (운영자 수동 설정)

- `게시`: 사용자에게 노출
- `게시하지 않음`: 목록에 미표시, URL 직접접근도 차단

**모집 상태** (시스템 자동 산정 + 운영자 수동 변경 가능)

```
현재 < 모집시작일 00:00:00 → 모집 예정
모집시작일 00:00:00 ≤ 현재 ≤ 모집종료일 23:59:59 → 모집 중
현재 > 모집종료일 23:59:59 → 모집 종료
```

- 운영자가 모집 기간과 무관하게 수동 변경 가능
- 모집 중으로 설정 시 종료일은 현재 이후여야 함

**지원 가능 조건**: 게시 = 게시 AND 모집 = 모집 중

### 공고 생성 화면 구성

**[1] 공고 모집 관리 영역** (필수)

- 게시 상태: 드롭다운 (기본: 게시하지 않음)
- 모집 상태: 드롭다운 (기본: 모집 예정)
- 모집 기간: 시작일/종료일 데이트피커

**[2] 공고 내용 영역** (필수)

- 프로그램: 드롭다운 (기존 프로그램 중 선택)
- 공고명: 텍스트
- 직무 유형: 드롭다운 + 직접 입력
- 모집 인원: 자연수
- 썸네일 이미지: 파일 업로드
- 공고 상세: 리치 텍스트 편집기 (이미지 첨부 가능)

**[3] 이후 일정 정보** (선택)

- 결과 발표: 텍스트
- 사전 교육: 텍스트
- 현장 체류: 텍스트

### 공고 목록 (관리자)

- 표시 항목: 썸네일, D-day, 공고명, 직무, 지역, 모집상태, 게시상태, 모집기간, 등록일시, 작성자, 조회수, 지원자수, 전환율
- 필터: 모집 상태 (전체/모집예정/모집중/모집종료)
- 정렬: 등록일시 내림차순
- 총 {count} 표시
- 복제/삭제 버튼

### 공고 목록 (청년)

- 게시 상태 = 게시인 공고만 노출
- 카드형 레이아웃: 썸네일, 모집상태 배지, D-day 배지, 공고명, 지역, 혜택 정보 칩
- 정렬: 등록일시 내림차순

### 공고 상세 (청년)

- 로그인 없이 열람 가능
- 기본 정보: 공고명, D-day, 주최, 주관, 활동지역, 활동기간, 모집기간, 혜택정보
- 상세 내용: 리치 텍스트 렌더링
- 이후 일정: 작성된 항목만 표시 (미작성 항목은 라벨도 미표시)
- 지원하기 버튼: 게시=게시 AND 모집=모집중 일 때만 활성화

### 복제 기능

- 기존 공고 내용으로 입력 필드 채워진 생성 화면
- 공고명: "{기존 공고명}의 사본"

### 삭제 정책

- 공고 삭제 시 지원서도 cascade 삭제
- 확인 다이얼로그 필수

### 리치 텍스트 편집기

- 추천: TipTap (headless, React 지원) 또는 Toast UI Editor
- 이미지 첨부 지원 필요

### D-day 계산

```typescript
// 모집 종료일 기준
const dDay = differenceInDays(recruitEndDate, today);
// D-3, D-day, 마감 등 표시
```

## 완료 기준

- 관리자: 공고 CRUD + 복제 동작
- 관리자: 모집 상태 필터링 동작
- 관리자: 조회수, 지원자수, 전환율 표시
- 청년: 공고 목록 (게시 상태만) 카드형 표시
- 청년: 공고 상세 열람 + 조회수 증가
- 게시하지 않음 공고 URL 직접접근 차단 확인
