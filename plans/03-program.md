# Cycle 2: 프로그램 관리 (Program)

## 목표

관리자가 프로그램을 생성/수정/삭제하고, 프로그램 참가자를 평가할 수 있다.

## DB 엔티티

### Program

```typescript
@Entity()
export class Program {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column()
  host: string; // 주최

  @Column()
  organizer: string; // 주관

  @Column({ type: 'date' })
  activityStartDate: Date;

  @Column({ type: 'date' })
  activityEndDate: Date;

  @Column()
  regionSido: string; // 시/도

  @Column({ nullable: true })
  regionSigungu: string; // 시/군/구

  @Column({ type: 'simple-json', nullable: true })
  benefits: string[]; // 혜택 정보 배열

  @ManyToOne(() => Admin)
  createdBy: Admin;

  @OneToMany(() => Announcement, (a) => a.program)
  announcements: Announcement[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
```

### 프로그램 상태 (computed, not stored)

```typescript
// 활동 기간 기준 자동 산정 (KST)
// 현재 < 시작일 00:00:00 → 예정
// 시작일 00:00:00 ≤ 현재 ≤ 종료일 23:59:59 → 진행중
// 현재 > 종료일 23:59:59 → 종료
```

## API 엔드포인트

| Method | Path                                                         | 설명                         | 권한  |
| ------ | ------------------------------------------------------------ | ---------------------------- | ----- |
| POST   | `/admin/programs`                                            | 프로그램 생성                | Admin |
| GET    | `/admin/programs`                                            | 프로그램 목록 조회           | Admin |
| GET    | `/admin/programs/:id`                                        | 프로그램 상세 (수정용)       | Admin |
| PATCH  | `/admin/programs/:id`                                        | 프로그램 수정                | Admin |
| DELETE | `/admin/programs/:id`                                        | 프로그램 삭제 (공고 cascade) | Admin |
| GET    | `/admin/programs/:id/participants`                           | 참가자 목록                  | Admin |
| POST   | `/admin/programs/:id/participants/:participationId/evaluate` | 참가자 평가                  | Admin |

## Frontend 페이지 (apps/admin)

| 경로                     | 페이지              | 설명                             |
| ------------------------ | ------------------- | -------------------------------- |
| `/programs`              | 프로그램 목록       | 목록 + 삭제 + 총 개수 표시       |
| `/programs/new`          | 프로그램 생성       | 입력 폼                          |
| `/programs/:id`          | 프로그램 관리(수정) | 정보수정 + 공고목록 + 참가자목록 |
| `/programs/:id/evaluate` | 참가자 평가         | 참가자 선택 → 평가 입력          |

## 구현 세부사항

### 프로그램 생성 입력 필드

- 프로그램명 (필수, 텍스트)
- 주최 (필수, 텍스트)
- 주관 (필수, 텍스트)
- 활동 기간 (필수, 시작일/종료일 데이트 피커, KST)
- 활동 지역 (필수)
  - 시/도: 드롭다운, 전국 17개 광역자치단체
  - 시/군/구: 시/도 선택에 따라 동적 활성화 (전국/광역시/특별시인 경우 비활성화)
- 혜택 정보 (선택, 체크박스 복수 선택)
  - 숙소 제공, 활동비 지급, 지역/직무 교육, 전문가/임직원 멘토링, 수료증 및 인증서, 인턴십 기회, 왕복 교통비

### 프로그램 관리(수정) 화면 구성

1. **프로그램 내용** - 생성 화면과 동일 입력 필드 + 저장 버튼
2. **공고 목록** - 해당 프로그램 하위 공고 (공고명, 직무, 모집상태, 지원자수, 최종합격자수)
3. **참가자 목록** - 최종합격자 (이름, 공고명, 직무, 참여상태, 평가점수)
   - 평가하기 버튼: 프로그램 상태가 '종료'일 때만 활성화

### 참가자 평가 화면

- 좌측: 참가자 목록 (선택 가능)
- 우측: 선택된 참가자 평가 폼
  - 평가 상태 (미완료/완료)
  - 평가 기준별 점수 (슬라이더, 0~만점) [비커넥트랩 - placeholder]
  - 평가 총점 (자동 합산)
  - 역할 (선택, 텍스트)
  - 평가 코멘트 (선택, 텍스트)
  - 참여 상태 변경 (드롭다운, 기본값: 수료)
  - 저장하기 버튼
- 평가 데이터는 덮어쓰기 (마지막 저장이 최종)

### 삭제 정책

- 프로그램 삭제 시 하위 공고도 cascade 삭제
- 확인 다이얼로그: "{프로그램명}을(를) 삭제하시겠습니까? 해당 프로그램에 연결된 공고가 모두 함께 사라집니다."

### 지역 데이터

- 시/도: 전국 17개 광역자치단체 (서울, 부산, 대구, 인천, 광주, 대전, 울산, 세종, 경기, 강원, 충북, 충남, 전북, 전남, 경북, 경남, 제주)
- 시/군/구: 시/도별 기초자치단체 목록 (정적 JSON 데이터)

## 완료 기준

- 프로그램 CRUD 전체 동작
- 프로그램 상태가 활동 기간 기준으로 자동 산정
- 프로그램 관리 화면에서 하위 공고 목록 확인 가능
- 참가자 평가 입력/저장 동작
- 프로그램 삭제 시 하위 공고 cascade 삭제 확인
