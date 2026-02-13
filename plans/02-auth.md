# Cycle 1: 인증 (Auth)

## 목표

청년 사용자와 관리자의 회원가입/로그인 전체 플로우를 구현한다.

## DB 엔티티

### User (청년 사용자)

```typescript
@Entity()
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column({ nullable: true })
  passwordHash: string; // 소셜 로그인 시 null

  @Column()
  name: string;

  @Column()
  phone: string;

  @Column({ type: 'date' })
  birthDate: Date;

  @Column({ type: 'enum', enum: Gender })
  gender: Gender; // MALE, FEMALE

  @Column({ nullable: true })
  residence: string;

  @Column({ nullable: true })
  profileImage: string;

  @Column({ type: 'enum', enum: ActivityStatus, default: ActivityStatus.DEFAULT })
  activityStatus: ActivityStatus; // placeholder - [비커넥트랩] 정의 필요

  @Column({ type: 'simple-array', nullable: true })
  interestedRegions: string[];

  @Column({ nullable: true })
  desiredJob: string;

  @Column({ nullable: true })
  skills: string;

  @Column({ type: 'enum', enum: AuthProvider, default: AuthProvider.EMAIL })
  authProvider: AuthProvider; // EMAIL, KAKAO, GOOGLE

  @Column({ nullable: true })
  providerId: string; // 소셜 로그인 provider user id

  @Column({ type: 'enum', enum: AccountStatus, default: AccountStatus.ACTIVE })
  accountStatus: AccountStatus; // ACTIVE, INACTIVE, WITHDRAWN

  @Column({ default: false })
  marketingConsent: boolean;

  @Column({ type: 'timestamptz', nullable: true })
  lastLoginAt: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
```

### Admin (관리자)

```typescript
@Entity()
export class Admin {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column()
  passwordHash: string;

  @Column()
  name: string;

  @Column()
  phone: string;

  @Column({ default: '비커넥트랩' })
  organization: string;

  @Column({ type: 'enum', enum: AdminStatus, default: AdminStatus.PENDING })
  status: AdminStatus; // PENDING, APPROVED

  @Column({ nullable: true })
  approvedBy: string; // Admin ID

  @Column({ type: 'timestamptz', nullable: true })
  approvedAt: Date;

  @CreateDateColumn()
  createdAt: Date;
}
```

## API 엔드포인트

### 청년 사용자 인증

| Method | Path                           | 설명                      |
| ------ | ------------------------------ | ------------------------- |
| POST   | `/auth/signup`                 | 이메일 회원가입           |
| POST   | `/auth/login`                  | 이메일 로그인             |
| POST   | `/auth/oauth/kakao`            | 카카오 OAuth 로그인/가입  |
| POST   | `/auth/oauth/google`           | 구글 OAuth 로그인/가입    |
| POST   | `/auth/password-reset/request` | 비밀번호 재설정 링크 발송 |
| POST   | `/auth/password-reset/confirm` | 비밀번호 재설정 완료      |
| POST   | `/auth/refresh`                | 토큰 갱신                 |
| GET    | `/auth/me`                     | 현재 로그인 사용자 정보   |

### 관리자 인증

| Method | Path                          | 설명             |
| ------ | ----------------------------- | ---------------- |
| POST   | `/admin/auth/signup`          | 관리자 가입 신청 |
| POST   | `/admin/auth/login`           | 관리자 로그인    |
| GET    | `/admin/accounts`             | 관리자 계정 목록 |
| PATCH  | `/admin/accounts/:id/approve` | 가입 승인        |
| DELETE | `/admin/accounts/:id`         | 관리자 계정 삭제 |

## Frontend 페이지

### 청년 서비스 (apps/web)

| 경로                      | 페이지               | 설명                           |
| ------------------------- | -------------------- | ------------------------------ |
| `/login`                  | 로그인               | 카카오/구글/이메일 로그인 버튼 |
| `/login/email`            | 이메일 로그인        | 이메일+비밀번호 입력           |
| `/signup`                 | 회원가입             | 계정정보 + 부가정보 + 약관동의 |
| `/password-reset`         | 비밀번호 재설정 요청 | 이메일 입력                    |
| `/password-reset/confirm` | 비밀번호 재설정      | 새 비밀번호 입력               |

### 관리자 서비스 (apps/admin)

| 경로        | 페이지           | 설명                 |
| ----------- | ---------------- | -------------------- |
| `/login`    | 관리자 로그인    | 이메일+비밀번호      |
| `/signup`   | 관리자 가입 신청 | 이메일+이름+전화번호 |
| `/accounts` | 관리자 계정 관리 | 목록, 승인, 삭제     |

## 구현 세부사항

### 비밀번호 정책

- 8~16자, 영문 + 숫자 + 특수기호 포함
- bcrypt 해싱

### JWT 전략

- Access Token: 15분 만료
- Refresh Token: 7일 만료 (httpOnly cookie)
- Guard: `JwtAuthGuard`, `AdminAuthGuard`

### OAuth 플로우

1. 프론트에서 카카오/구글 OAuth 팝업 or 리다이렉트
2. authorization code를 백엔드로 전달
3. 백엔드에서 code → token 교환 → 사용자 정보 조회
4. 기존 계정이면 로그인, 신규면 부가정보 입력 페이지로 이동

### 회원가입 필수 입력

- 계정 정보: 이메일, 비밀번호
- 부가 정보 (필수): 이름, 휴대폰번호, 생년월일, 성별
- 부가 정보 (선택): 관심지역, 희망직무, 보유역량
- 약관 동의 (필수): 만 14세 이상, 서비스 이용약관, 개인정보 수집 이용
- 약관 동의 (선택): 마케팅 이용 동의

### 관리자 인증 특이사항

- 이메일 방식만 지원 (소셜 로그인 없음)
- 가입 후 '대기' 상태 → 기존 관리자 승인 필요
- 최초 관리자 계정은 DB seed로 생성
- 대기 상태에서 로그인 시도 시: "가입되지 않은 이메일 주소입니다."
- 자기 자신 삭제 불가, 최소 1명 관리자 유지

## 완료 기준

- 청년: 이메일 가입 → 로그인 → 토큰 발급 플로우 동작
- 청년: 카카오/구글 OAuth 로그인 플로우 동작
- 청년: 비밀번호 재설정 이메일 발송 (개발환경: 콘솔 출력)
- 관리자: 가입 신청 → 승인 → 로그인 플로우 동작
- 관리자: 계정 관리 (목록, 승인, 삭제) 동작
