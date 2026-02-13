# Cycle 4: 지원 관리 (Application)

## 목표

청년 사용자가 공고에 지원서를 작성/제출하고, 관리자가 지원서를 관리(조회, 상태 변경, 평가)할 수 있다.

## DB 엔티티

### Application (지원서)

```typescript
@Entity()
export class Application {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Announcement, { onDelete: 'CASCADE' })
  announcement: Announcement;

  @Column()
  announcementId: string;

  @ManyToOne(() => User)
  user: User;

  @Column()
  userId: string;

  @Column({ type: 'enum', enum: ApplicationStatus, default: ApplicationStatus.SUBMITTED })
  status: ApplicationStatus; // SUBMITTED, FIRST_PASS, FINAL_PASS, REJECTED

  @Column({ nullable: true })
  attachment1Url: string;

  @Column({ nullable: true })
  attachment2Url: string;

  @Column({ nullable: true })
  referralSource: string; // 아웃바운더 인지 경로

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
```

### ApplicationEvaluation (지원서 평가)

```typescript
@Entity()
export class ApplicationEvaluation {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Application, { onDelete: 'CASCADE' })
  application: Application;

  @Column()
  applicationId: string;

  @Column({ type: 'int', default: 0 })
  score1: number; // 평가 항목 1 [비커넥트랩]

  @Column({ type: 'int', default: 0 })
  score2: number; // 평가 항목 2 [비커넥트랩]

  @Column({ type: 'int', default: 0 })
  score3: number; // 평가 항목 3 [비커넥트랩]

  @Column({ type: 'int', default: 0 })
  totalScore: number;

  @Column({ type: 'varchar', length: 200, nullable: true })
  memo: string;

  @ManyToOne(() => Admin)
  evaluatedBy: Admin;

  @CreateDateColumn()
  createdAt: Date;
}
```

### Participation (참여 활동)

```typescript
@Entity()
export class Participation {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User)
  user: User;

  @Column()
  userId: string;

  @ManyToOne(() => Program)
  program: Program;

  @Column()
  programId: string;

  @ManyToOne(() => Announcement)
  announcement: Announcement;

  @Column()
  announcementId: string;

  @Column({ type: 'enum', enum: ParticipationStatus })
  status: ParticipationStatus;
  // UPCOMING, ACTIVE, PERIOD_ENDED, COMPLETED, DROPPED

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
```

## API 엔드포인트

### 청년 사용자 API

| Method | Path                     | 설명         |
| ------ | ------------------------ | ------------ |
| POST   | `/applications`          | 지원서 제출  |
| GET    | `/users/me/applications` | 내 지원 이력 |

### 관리자 API

| Method | Path                                          | 설명                               |
| ------ | --------------------------------------------- | ---------------------------------- |
| GET    | `/admin/applications`                         | 지원서 목록 (필터: 지원상태, 공고) |
| GET    | `/admin/applications/:id`                     | 지원서 상세                        |
| PATCH  | `/admin/applications/:id/status`              | 지원 상태 변경                     |
| POST   | `/admin/applications/:id/evaluate`            | 지원서 평가 저장                   |
| GET    | `/admin/applications/:id/evaluations`         | 평가 이력                          |
| DELETE | `/admin/applications/:id/evaluations/:evalId` | 평가 삭제                          |
| GET    | `/admin/applications/export`                  | 엑셀 다운로드                      |

## Frontend 페이지

### 청년 서비스 (apps/web)

| 경로                                | 페이지      | 설명                                    |
| ----------------------------------- | ----------- | --------------------------------------- |
| `/announcements/:id/apply`          | 지원서 작성 | 기본정보 자동입력 + 첨부파일 + 인지경로 |
| `/announcements/:id/apply/complete` | 지원 완료   | 완료 안내 + 이동 버튼                   |

### 관리자 서비스 (apps/admin)

| 경로                | 페이지      | 설명                                |
| ------------------- | ----------- | ----------------------------------- |
| `/applications`     | 지원서 목록 | 필터 + 목록 + 엑셀 다운로드         |
| `/applications/:id` | 지원서 상세 | 프로필 + 첨부파일 + 상태변경 + 평가 |

## 구현 세부사항

### 지원서 작성 (청년)

- **전제조건**: 로그인 상태 + 게시=게시 + 모집=모집중
- 비로그인 시 지원하기 클릭 → 로그인 페이지 이동 → 로그인 후 해당 공고 지원서 작성 화면으로 복귀
- 기본 정보 자동입력 (수정 불가): 이름, 이메일, 연락처
- 첨부파일 1 (필수): 지원서 파일
- 첨부파일 2 (선택): 기타 파일
- 인지 경로 (선택): 단일 선택
- 동일 공고에 중복 지원 가능 (제한 없음)
- 제출 후 수정 불가

### 지원 완료 처리

- 지원 상태: `지원 완료`로 저장
- 안내 메시지에 공고명 포함
- 버튼: "접수 확인하기" (→ 마이페이지), "다른 프로그램 둘러보기" (→ 공고 목록)

### 지원 상태 변경 정책

```
지원 완료 → 1차 합격
지원 완료 → 최종 합격
지원 완료 → 불합격
1차 합격 → 최종 합격
1차 합격 ↔ 불합격
최종 합격 ↔ 불합격
```

- 상태 변경 시 즉시 저장, 승인 절차 없음
- 확인 다이얼로그 필수

### 최종 합격 시 참여 활동 자동 생성

- 지원 상태가 `최종 합격`으로 변경될 때:
  - `Participation` 레코드 생성
  - 초기 참여 상태:
    - 활동 시작일 이전 → `활동 예정`
    - 활동 시작일 이후 → `활동 중`

### 지원서 목록 (관리자)

- 필터: 지원 상태 (복수 선택, OR) AND 공고 (복수 선택, OR)
- 컬럼: 공고명, 지원일자, 이름, 성별, 나이, 연락처, 이메일, 지원상태, 유입경로, 평가점수
- 정렬: 지원일시 내림차순
- 페이지네이션: 10건/페이지
- 엑셀 다운로드: 현재 필터 조건 적용

### 지원서 상세 (관리자)

- **상단**: 공고명, 이전/다음 이동 버튼, 닫기 버튼
- **프로필 영역**: 지원자 정보 + 종합 평가 점수 → 클릭 시 인재 상세 새탭
- **지원 내용**: 첨부파일 뷰어/다운로드
- **상태 변경**: 드롭다운으로 상태 변경 + 확인 다이얼로그
- **평가**: 3개 항목 슬라이더 점수 + 메모(200자) + 저장
- **평가 이력**: 기존 평가 목록 (총점, 메모, 일자, 평가자) + 삭제

### 엑셀 다운로드

- 라이브러리: `exceljs` 또는 `xlsx`
- 현재 필터 조건 적용된 전체 목록 다운로드
- 파일명: `지원서목록_{날짜}.xlsx`

## 완료 기준

- 청년: 공고 지원서 작성 → 제출 → 완료 화면 동작
- 청년: 비로그인 시 지원하기 → 로그인 → 지원서 작성으로 복귀
- 관리자: 지원서 목록 (필터, 페이지네이션) 동작
- 관리자: 지원 상태 변경 (정책에 따른 허용 전환만) 동작
- 관리자: 최종 합격 시 참여 활동 자동 생성 확인
- 관리자: 지원서 평가 CRUD 동작
- 관리자: 엑셀 다운로드 동작
