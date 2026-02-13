# Cycle 7: 공통/마무리 (Common)

## 목표

소개 페이지, 파일 업로드 통합, 엑셀 다운로드 통합, 전체 네비게이션, 토스트 시스템 등
공통 기능을 마무리한다.

## 작업 목록

### 7-1. 소개 페이지 (apps/web)

- [ ] `/about` 경로
- [ ] 로그인 무관 접근 가능
- [ ] 기존 서비스 소개 화면과 유사한 레이아웃
- [ ] 정적 컨텐츠 (텍스트, 이미지)

### 7-2. 파일 업로드 시스템

- [ ] 백엔드: `/files/upload` 엔드포인트
  - multipart/form-data 처리
  - 파일 유형 검증 (이미지: jpg/png/gif/webp, 문서: pdf/doc/docx/hwp)
  - 파일 크기 제한 (이미지: 5MB, 문서: 20MB)
  - 로컬 저장 (추후 S3 전환 가능하도록 추상화)
    ```typescript
    // FileStorageService 인터페이스
    interface FileStorageService {
      upload(file: Buffer, filename: string, mimetype: string): Promise<string>;
      getUrl(key: string): string;
      delete(key: string): Promise<void>;
    }
    ```
- [ ] 프론트엔드: 공유 FileUpload 컴포넌트 (packages/ui)
  - 드래그앤드롭 지원
  - 미리보기 (이미지)
  - 업로드 진행률 표시

### 7-3. 파일 다운로드

- [ ] 백엔드: `/files/:key` GET 엔드포인트
- [ ] 첨부파일 뷰어 컴포넌트 (PDF 미리보기 등)
- [ ] 다운로드 버튼

### 7-4. 엑셀 다운로드 통합

- [ ] 라이브러리: `exceljs`
- [ ] 지원서 목록 엑셀 다운로드
- [ ] 청년 인재 목록 엑셀 다운로드
- [ ] 현재 필터 조건 적용

### 7-5. 전체 네비게이션

**청년 서비스 (apps/web) 헤더**

- 로고 (홈으로 이동)
- 메뉴: 공고, 소개, 인터뷰
- 로그인/회원가입 버튼 (비로그인 시)
- 마이페이지/로그아웃 (로그인 시)

**관리자 서비스 (apps/admin) 사이드바**

- 로고
- 메뉴:
  - 프로그램 관리
  - 공고 관리
  - 지원서 관리
  - 청년 인재 관리
  - 인터뷰 관리
  - 관리자 계정 관리
- 현재 로그인 관리자 정보
- 로그아웃 버튼

### 7-6. 공유 UI 컴포넌트 최종 정리

#### 필수 컴포넌트 (packages/ui)

| 컴포넌트        | 사용처               |
| --------------- | -------------------- |
| Button          | 전체                 |
| Input           | 폼 입력              |
| Select/Dropdown | 필터, 상태 변경      |
| MultiSelect     | 복수 선택 필터       |
| DatePicker      | 기간 선택            |
| Modal/Dialog    | 확인 다이얼로그      |
| Toast           | 성공/에러 메시지     |
| Table           | 목록 화면            |
| Pagination      | 목록 페이지네이션    |
| Badge/Chip      | 상태 표시, 혜택 정보 |
| Card            | 공고/인터뷰 카드     |
| FileUpload      | 파일 업로드          |
| RichTextEditor  | 공고 상세 편집       |
| Slider          | 평가 점수 입력       |
| Toggle          | 마케팅 동의          |
| Tabs            | 정보 영역 구분       |

### 7-7. 에러 처리 및 로딩 상태

- [ ] 전역 에러 바운더리
- [ ] API 에러 핸들링 (401 → 로그인 리다이렉트)
- [ ] 로딩 스켈레톤 UI
- [ ] 빈 상태 UI (목록 데이터 없음)

### 7-8. 반응형 대응

- [ ] 청년 서비스: 모바일 우선 반응형
- [ ] 관리자 서비스: 데스크톱 기준 (최소 1280px)

### 7-9. 시드 데이터

- [ ] 최초 관리자 계정 (DB seed)
- [ ] 지역 데이터 (시/도, 시/군/구 정적 JSON)
- [ ] 혜택 정보 옵션
- [ ] [비커넥트랩] placeholder 데이터

### 7-10. 환경변수 정리

```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=beeoutbounder
DB_USER=postgres
DB_PASSWORD=postgres

# JWT
JWT_ACCESS_SECRET=
JWT_REFRESH_SECRET=
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# OAuth
KAKAO_CLIENT_ID=
KAKAO_CLIENT_SECRET=
KAKAO_REDIRECT_URI=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REDIRECT_URI=

# Email (개발환경: console)
MAIL_HOST=
MAIL_PORT=
MAIL_USER=
MAIL_PASSWORD=

# File Storage
FILE_STORAGE_TYPE=local
FILE_STORAGE_PATH=./uploads

# App
API_PORT=8080
WEB_URL=http://localhost:3000
ADMIN_URL=http://localhost:3001
API_URL=http://localhost:8080
```

## 완료 기준

- 소개 페이지 표시
- 파일 업로드/다운로드 전체 플로우 동작
- 엑셀 다운로드 동작
- 전체 네비게이션 동작 (청년 헤더, 관리자 사이드바)
- 토스트/다이얼로그 통합
- 에러 처리 및 로딩 상태 적용
- seed 데이터로 최초 관리자 계정 생성
