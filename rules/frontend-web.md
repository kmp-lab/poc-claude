# 청년 서비스 룰 (apps/web)

## 1. 디렉토리 구조

```
apps/web/src/
  app/
    layout.tsx              # 루트 레이아웃 (헤더, 푸터)
    page.tsx                # 홈 (공고 목록으로 리다이렉트 등)
    login/
      page.tsx
      email/page.tsx
    signup/page.tsx
    announcements/
      page.tsx              # 공고 목록
      [id]/
        page.tsx            # 공고 상세
        apply/
          page.tsx          # 지원서 작성
          complete/page.tsx # 지원 완료
    mypage/
      page.tsx
      edit/page.tsx
    about/page.tsx
    interviews/page.tsx
  components/
    announcements/          # 공고 관련 컴포넌트
      announcement-card.tsx
      announcement-list.tsx
    applications/
      application-form.tsx
    mypage/
      profile-section.tsx
      application-history.tsx
    layout/
      header.tsx
      footer.tsx
  hooks/
    use-auth.ts
    use-auth-guard.ts
  lib/
    trpc.ts                 # tRPC 클라이언트 설정
    providers.tsx            # QueryClient + tRPC Provider
```

---

## 2. 라우팅 및 접근 제어

### 공개/비공개 페이지 구분

| 경로                        | 접근            | 설명                             |
| --------------------------- | --------------- | -------------------------------- |
| `/announcements`            | 공개            | 공고 목록 (비로그인도 조회 가능) |
| `/announcements/[id]`       | 공개            | 공고 상세 (비로그인도 조회 가능) |
| `/interviews`               | 공개            | 인터뷰 목록                      |
| `/about`                    | 공개            | 소개 페이지                      |
| `/login`, `/signup`         | 공개            | 인증 페이지                      |
| `/announcements/[id]/apply` | **로그인 필수** | 지원서 작성                      |
| `/mypage`                   | **로그인 필수** | 마이페이지                       |

### 로그인 리다이렉트 패턴

```typescript
// ✅ 지원하기 클릭 시 비로그인이면 로그인 페이지로 → 로그인 후 원래 페이지 복귀
function ApplyButton({ announcementId }: { announcementId: string }) {
  const { isLoggedIn } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const handleClick = () => {
    if (!isLoggedIn) {
      // 로그인 후 돌아올 경로를 쿼리에 포함
      router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }
    router.push(`/announcements/${announcementId}/apply`);
  };

  return <Button onClick={handleClick}>지원하기</Button>;
}

// 로그인 페이지에서 redirect 처리
function LoginPage() {
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') || '/';

  const handleLoginSuccess = () => {
    router.push(redirect);
  };
}
```

### 인증 가드 훅

```typescript
// hooks/use-auth-guard.ts
export function useAuthGuard() {
  const { isLoggedIn, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoading && !isLoggedIn) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [isLoggedIn, isLoading, router, pathname]);

  return { isLoading };
}

// 보호 페이지에서 사용
export default function MyPage() {
  const { isLoading } = useAuthGuard();
  if (isLoading) return <PageSkeleton />;

  return <MyPageContent />;
}
```

---

## 3. 모바일 우선 반응형

### 브레이크포인트 전략

```
모바일 (기본)    → < 768px   : 1열, 풀 너비
태블릿 (md)     → 768px~    : 2열
데스크톱 (lg)   → 1024px~   : 3열 또는 고정 너비 레이아웃
```

### 레이아웃 패턴

```typescript
// ✅ 모바일 우선으로 작성
<div className="px-4 md:px-6 lg:px-8 max-w-7xl mx-auto">
  {/* 공고 카드 그리드 */}
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
    {announcements.map((item) => (
      <AnnouncementCard key={item.id} announcement={item} />
    ))}
  </div>
</div>

// ✅ 헤더: 모바일에서 햄버거 메뉴
<header className="flex items-center justify-between h-14 px-4">
  <Logo />
  <nav className="hidden md:flex gap-6">
    <NavLink href="/announcements">공고</NavLink>
    <NavLink href="/about">소개</NavLink>
    <NavLink href="/interviews">인터뷰</NavLink>
  </nav>
  <MobileMenuButton className="md:hidden" />
</header>
```

### 터치 최적화

```typescript
// ✅ 모바일에서 터치 영역 확보 (최소 44x44px)
<Button className="min-h-[44px] min-w-[44px]">지원하기</Button>

// ✅ 카드 전체가 클릭 가능
<Link href={`/announcements/${id}`} className="block">
  <AnnouncementCard announcement={item} />
</Link>
```

---

## 4. 청년 서비스 헤더

```typescript
// components/layout/header.tsx
function Header() {
  const { user, isLoggedIn } = useAuth();

  return (
    <header className="sticky top-0 z-50 bg-white border-b">
      <div className="max-w-7xl mx-auto flex items-center justify-between h-14 px-4">
        <Link href="/">
          <Logo />
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          <NavLink href="/announcements">공고</NavLink>
          <NavLink href="/about">소개</NavLink>
          <NavLink href="/interviews">인터뷰</NavLink>
        </nav>

        <div className="flex items-center gap-2">
          {isLoggedIn ? (
            <>
              <Link href="/mypage">
                <Button variant="ghost">마이페이지</Button>
              </Link>
              <LogoutButton />
            </>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost">로그인</Button>
              </Link>
              <Link href="/signup">
                <Button>회원가입</Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
```

---

## 5. 공고 카드 패턴

```typescript
// components/announcements/announcement-card.tsx
function AnnouncementCard({ announcement }: { announcement: Announcement }) {
  const dday = AnnouncementDomain.calculateDday(announcement);
  const canApply = ApplicationDomain.canApply(announcement);

  return (
    <div className="rounded-lg border p-4 hover:shadow-md transition-shadow">
      {/* 상태 뱃지 */}
      <div className="flex items-center gap-2 mb-2">
        <RecruitStatusBadge status={announcement.recruitStatus} />
        {dday !== null && (
          <span className="text-sm text-gray-500">D-{dday}</span>
        )}
      </div>

      {/* 제목 */}
      <h3 className="font-semibold text-lg line-clamp-2">{announcement.title}</h3>

      {/* 프로그램 정보 */}
      <p className="text-sm text-gray-600 mt-1">{announcement.program.name}</p>

      {/* 혜택 태그 */}
      <div className="flex flex-wrap gap-1 mt-3">
        {announcement.benefits.map((benefit) => (
          <Badge key={benefit} variant="secondary" className="text-xs">
            {benefit}
          </Badge>
        ))}
      </div>

      {/* 모집 기간 */}
      <p className="text-xs text-gray-400 mt-3">
        {formatDate(announcement.recruitStartDate)} ~ {formatDate(announcement.recruitEndDate)}
      </p>
    </div>
  );
}
```

---

## 6. 지원서 작성 패턴

```typescript
// ✅ 멀티 스텝 폼이 아닌 단일 페이지 긴 폼
// 상단에 공고 정보 요약 표시
export default function ApplyPage({ params }: { params: { id: string } }) {
  useAuthGuard();

  const { data: announcement } = trpc.announcement.findById.useQuery({ id: params.id });
  const { data: user } = trpc.auth.me.useQuery();

  const form = useForm<ApplicationInput>({
    resolver: zodResolver(applicationSchema),
    defaultValues: {
      // 유저 정보 자동 채움
      name: user?.name,
      phone: user?.phone,
      email: user?.email,
    },
  });

  const submitMutation = trpc.application.create.useMutation({
    onSuccess: () => {
      router.push(`/announcements/${params.id}/apply/complete`);
    },
  });

  return (
    <>
      {/* 공고 요약 (읽기 전용) */}
      <AnnouncementSummary announcement={announcement} />

      {/* 지원서 폼 */}
      <form onSubmit={form.handleSubmit((data) => submitMutation.mutate(data))}>
        <Section title="기본 정보">
          <Input label="이름" {...form.register('name')} error={form.formState.errors.name} />
          {/* ... */}
        </Section>

        <Section title="지원 동기">
          <Textarea {...form.register('motivation')} maxLength={500} />
        </Section>

        <Button type="submit" disabled={submitMutation.isPending} className="w-full">
          지원하기
        </Button>
      </form>
    </>
  );
}
```

---

## 7. 마이페이지 패턴

```typescript
// ✅ 마이페이지: 프로필 요약 + 지원 내역 탭
export default function MyPage() {
  useAuthGuard();
  const { data: user } = trpc.auth.me.useQuery();
  const { data: applications } = trpc.application.myList.useQuery();

  return (
    <>
      {/* 프로필 카드 */}
      <ProfileCard user={user}>
        <Link href="/mypage/edit">
          <Button variant="outline" size="sm">수정</Button>
        </Link>
      </ProfileCard>

      {/* 지원 내역 */}
      <section className="mt-8">
        <h2 className="text-lg font-semibold mb-4">
          지원 내역 <span className="text-gray-400">({applications?.length})</span>
        </h2>

        {applications?.length === 0 ? (
          <EmptyState message="아직 지원한 공고가 없습니다." />
        ) : (
          <div className="space-y-3">
            {applications?.map((app) => (
              <ApplicationHistoryCard key={app.id} application={app} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
```

---

## 8. 인터뷰 목록 (외부 링크)

```typescript
// ✅ 카드 클릭 시 새 탭으로 외부 링크 열기
function InterviewCard({ interview }: { interview: Interview }) {
  return (
    <a
      href={interview.linkUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="block rounded-lg overflow-hidden border hover:shadow-md transition-shadow"
    >
      {interview.thumbnailUrl && (
        <img
          src={interview.thumbnailUrl}
          alt={interview.title}
          className="w-full h-48 object-cover"
        />
      )}
      <div className="p-4">
        <h3 className="font-semibold line-clamp-2">{interview.title}</h3>
        <p className="text-sm text-gray-600 mt-1 line-clamp-3">{interview.description}</p>
      </div>
    </a>
  );
}
```

---

## 9. SEO 기본 설정

```typescript
// app/layout.tsx
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: {
    default: '비커넥트랩 아웃바운더',
    template: '%s | 비커넥트랩 아웃바운더',
  },
  description: '청년 해외 진출 프로그램',
};

// 개별 페이지 메타데이터
// app/announcements/[id]/page.tsx
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  // 서버에서 데이터 fetch 후 메타데이터 설정
  // tRPC는 서버 컴포넌트에서 직접 호출 불가 → 서버 사이드 caller 사용
  return {
    title: announcement.title,
    description: `${announcement.program.name} - ${announcement.title}`,
  };
}
```

---

## 10. 주의사항

- 비로그인 사용자도 공고/인터뷰/소개를 탐색할 수 있어야 함
- 지원 등 인증 필요 액션에서만 로그인 유도
- 모바일 사용 비율이 높으므로 터치 UX 우선 고려
- 이미지 최적화: Next.js `<Image>` 컴포넌트 사용
- 외부 링크(인터뷰)는 반드시 `target="_blank"` + `rel="noopener noreferrer"`
