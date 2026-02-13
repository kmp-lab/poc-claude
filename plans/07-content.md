# Cycle 6: 콘텐츠 관리 (Content)

## 목표

관리자가 인터뷰 콘텐츠를 CRUD하고, 청년 사용자가 인터뷰 목록을 열람할 수 있다.

## DB 엔티티

### Interview

```typescript
@Entity()
export class Interview {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ nullable: true })
  thumbnailUrl: string;

  @Column()
  linkUrl: string; // 브런치 게시글 링크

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

| Method | Path                    | 설명                 |
| ------ | ----------------------- | -------------------- |
| POST   | `/admin/interviews`     | 인터뷰 등록          |
| GET    | `/admin/interviews`     | 인터뷰 목록 (관리용) |
| GET    | `/admin/interviews/:id` | 인터뷰 상세 (수정용) |
| PATCH  | `/admin/interviews/:id` | 인터뷰 수정          |
| DELETE | `/admin/interviews/:id` | 인터뷰 삭제          |

### 청년 사용자 API

| Method | Path          | 설명                   |
| ------ | ------------- | ---------------------- |
| GET    | `/interviews` | 인터뷰 목록 (사용자용) |

## Frontend 페이지

### 관리자 서비스 (apps/admin)

| 경로                   | 페이지      | 설명                |
| ---------------------- | ----------- | ------------------- |
| `/interviews`          | 인터뷰 목록 | 목록 + 수정/삭제    |
| `/interviews/new`      | 인터뷰 등록 | 입력 폼             |
| `/interviews/:id/edit` | 인터뷰 수정 | 기존 내용 채워진 폼 |

### 청년 서비스 (apps/web)

| 경로          | 페이지      | 설명                           |
| ------------- | ----------- | ------------------------------ |
| `/interviews` | 인터뷰 목록 | 카드형 목록, 클릭 시 새탭 링크 |

## 구현 세부사항

### 인터뷰 등록/수정 (관리자)

- 모든 필드 필수 입력
- 썸네일 이미지: 파일 업로드
- 제목: 텍스트
- 내용: 텍스트 (설명)
- 링크: 텍스트 (브런치 URL)

### 인터뷰 목록 (관리자)

- 컬럼: 썸네일, 제목, 설명, 등록일시, 등록한 사람, 수정/삭제 버튼
- 정렬: 등록일시 내림차순
- 총 {count} 표시

### 인터뷰 목록 (청년)

- 로그인 무관 접근 가능
- 상단 이미지 영역
- 카드형 목록: 썸네일, 제목, 설명
- 정렬: 등록일시 내림차순
- 각 항목 클릭 → 연결 링크 새탭으로 열기 (target="\_blank")

### 삭제

- 확인 다이얼로그: "삭제하시겠습니까?"
- 토스트: "삭제가 완료되었습니다."

## 완료 기준

- 관리자: 인터뷰 CRUD 전체 동작
- 청년: 인터뷰 목록 표시 + 클릭 시 새탭 열림
