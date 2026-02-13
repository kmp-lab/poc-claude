# 프론트엔드 공통 룰 (apps/web, apps/admin)

## 1. tRPC 클라이언트 사용

### API 호출은 tRPC hooks로

```typescript
// ✅ tRPC로 호출
const { data, isLoading } = trpc.program.list.useQuery();
const mutation = trpc.program.create.useMutation();

// ❌ fetch 직접 호출 (tRPC로 처리 가능한 영역)
const res = await fetch('/api/programs');
```

### TanStack Query 옵션 활용

```typescript
// 조건부 쿼리
trpc.user.detail.useQuery(
  { id: userId },
  {
    enabled: !!userId,
  },
);

// 캐시 제어
trpc.announcement.list.useQuery(undefined, {
  staleTime: 1000 * 60 * 5,
});

// 낙관적 업데이트
const utils = trpc.useUtils();
trpc.application.changeStatus.useMutation({
  onSuccess: () => {
    utils.application.list.invalidate();
  },
});
```

### 파일 업로드 등 REST 호출이 필요한 경우만 직접 fetch

```typescript
import { useMutation } from '@tanstack/react-query';

const uploadFile = useMutation({
  mutationFn: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${API_URL}/files/upload`, {
      method: 'POST',
      body: formData,
    });
    return res.json();
  },
});
```

---

## 2. 폼 처리

### Zod + react-hook-form

```typescript
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createProgramSchema, type CreateProgramInput } from '@beeoutbounder/shared';

const form = useForm<CreateProgramInput>({
  resolver: zodResolver(createProgramSchema), // shared와 동일한 검증 스키마
});
```

- 프론트와 백엔드가 **동일한 Zod 스키마**로 검증
- 별도 validation 로직 작성 금지

### 폼 제출 패턴

```typescript
// ✅ mutation + form 통합
export function ProgramForm({ defaultValues }: Props) {
  const router = useRouter();
  const form = useForm<CreateProgramInput>({
    resolver: zodResolver(createProgramSchema),
    defaultValues,
  });

  const createMutation = trpc.program.create.useMutation({
    onSuccess: () => {
      toast.success('저장되었습니다.');
      router.push('/programs');
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleSubmit = form.handleSubmit((data) => {
    createMutation.mutate(data);
  });

  return (
    <form onSubmit={handleSubmit}>
      {/* 필드들 */}
      <Button type="submit" disabled={createMutation.isPending}>
        {createMutation.isPending ? '저장 중...' : '저장'}
      </Button>
    </form>
  );
}
```

### 생성/수정 폼 공유

```typescript
// ✅ 하나의 폼 컴포넌트로 생성/수정 대응
interface ProgramFormProps {
  mode: 'create' | 'edit';
  defaultValues?: Partial<ProgramInput>;
  onSubmit: (data: ProgramInput) => void;
  isPending: boolean;
}

// 페이지에서 모드 결정
// new/page.tsx
<ProgramForm mode="create" onSubmit={...} isPending={...} />

// [id]/page.tsx
<ProgramForm mode="edit" defaultValues={program} onSubmit={...} isPending={...} />
```

---

## 3. 도메인 로직 재사용

프론트엔드에서도 `packages/shared`의 도메인 메서드 사용.

```typescript
import { ApplicationDomain } from '@beeoutbounder/shared';
import { AnnouncementDomain } from '@beeoutbounder/shared';

// 지원 버튼 활성화 여부
const canApply = ApplicationDomain.canApply(announcement);

// D-day 계산
const dday = AnnouncementDomain.calculateDday(announcement);

// 프로그램 상태 표시
const status = ProgramDomain.calculateStatus(program);
```

---

## 4. 페이지/컴포넌트 구조

### Next.js App Router 기준

디렉토리 구조는 각각 `frontend-web.md`, `frontend-admin.md` 참조.

### 컴포넌트 분류

| 종류             | 위치                   | 설명                                    |
| ---------------- | ---------------------- | --------------------------------------- |
| Page             | `app/**/page.tsx`      | 라우팅 단위. 데이터 페칭 + 조합         |
| Feature 컴포넌트 | `components/{도메인}/` | 도메인별 UI 로직                        |
| 공유 UI          | `packages/ui`          | 범용 컴포넌트 (Button, Modal, Table 등) |

### 페이지 컴포넌트 패턴

```typescript
// ✅ page.tsx는 데이터 페칭 + 컴포넌트 조합만
'use client';

export default function AnnouncementDetailPage({ params }: { params: { id: string } }) {
  const { data, isLoading } = trpc.announcement.findById.useQuery({ id: params.id });

  if (isLoading) return <PageSkeleton />;
  if (!data) return <NotFound message="공고를 찾을 수 없습니다." />;

  return (
    <>
      <AnnouncementHeader announcement={data} />
      <AnnouncementContent announcement={data} />
      <AnnouncementApplySection announcement={data} />
    </>
  );
}

// ❌ page.tsx에 비즈니스 로직이나 복잡한 UI 직접 구현
```

---

## 5. 상태 관리

### 서버 상태: tRPC (TanStack Query)

```typescript
// 서버 데이터는 모두 tRPC hooks로 관리
const { data } = trpc.program.list.useQuery();
```

### 클라이언트 상태: 최소화

```typescript
// URL 상태 (필터, 페이지네이션)
// → useSearchParams 사용
const searchParams = useSearchParams();
const statusFilter = searchParams.get('status');

// 폼 상태 → react-hook-form
// 모달 열림/닫힘 등 간단한 UI 상태 → useState
// 전역 상태 관리 도구 (zustand 등) 는 필요 시에만 도입
```

### URL 상태 관리 패턴

```typescript
// ✅ 필터/페이지네이션은 URL로 관리 (공유 가능, 새로고침 유지)
function useQueryParams() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const setParams = useCallback(
    (updates: Record<string, string | string[] | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([key, value]) => {
        params.delete(key);
        if (value === null) return;
        if (Array.isArray(value)) {
          value.forEach((v) => params.append(key, v));
        } else {
          params.set(key, value);
        }
      });
      router.push(`${pathname}?${params.toString()}`);
    },
    [searchParams, router, pathname],
  );

  return { searchParams, setParams };
}
```

---

## 6. 커스텀 훅 패턴

### Mutation 래핑 훅

```typescript
// ✅ 반복되는 mutation + toast + invalidation 패턴을 훅으로
function useDeleteWithConfirm<TInput>(
  mutation: { mutateAsync: (input: TInput) => Promise<unknown>; isPending: boolean },
  options: {
    confirmMessage?: string;
    successMessage?: string;
    onSuccess?: () => void;
  } = {},
) {
  const {
    confirmMessage = '삭제하시겠습니까?',
    successMessage = '삭제가 완료되었습니다.',
    onSuccess,
  } = options;

  const handleDelete = async (input: TInput) => {
    const confirmed = await confirm(confirmMessage);
    if (!confirmed) return;

    await mutation.mutateAsync(input);
    toast.success(successMessage);
    onSuccess?.();
  };

  return { handleDelete, isPending: mutation.isPending };
}

// 사용
const deleteMutation = trpc.interview.delete.useMutation({
  onSuccess: () => utils.interview.list.invalidate(),
});
const { handleDelete, isPending } = useDeleteWithConfirm(deleteMutation);
```

### 인증 상태 훅

```typescript
// lib/hooks/use-auth.ts
function useAuth() {
  const { data: user, isLoading } = trpc.auth.me.useQuery(undefined, {
    retry: false,
    staleTime: 1000 * 60 * 5,
  });

  return {
    user,
    isLoading,
    isLoggedIn: !!user,
  };
}
```

### 디바운스 훅 (검색 입력)

```typescript
function useDebouncedValue<T>(value: T, delay = 300): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}

// 사용
const [search, setSearch] = useState('');
const debouncedSearch = useDebouncedValue(search);

trpc.user.list.useQuery({ search: debouncedSearch });
```

---

## 7. UI 패턴

### 목록 화면 공통 패턴

```typescript
// 필터 + 목록 + 페이지네이션
export default function ApplicationListPage() {
  const searchParams = useSearchParams();

  const { data, isLoading } = trpc.application.list.useQuery({
    status: searchParams.getAll('status'),
    announcementId: searchParams.getAll('announcement'),
    page: Number(searchParams.get('page')) || 1,
    limit: 10,
  });

  return (
    <>
      <PageTitle count={data?.total}>지원서 관리</PageTitle>
      <Filters />
      <DataTable columns={columns} data={data?.items} isLoading={isLoading} />
      <Pagination total={data?.total} limit={10} />
    </>
  );
}
```

### 확인 다이얼로그 + 토스트

```typescript
// 삭제 등 위험 동작
const handleDelete = async () => {
  const confirmed = await confirm('삭제하시겠습니까?');
  if (!confirmed) return;

  await deleteMutation.mutateAsync({ id });
  toast.success('삭제가 완료되었습니다.');
};

// 저장
const handleSave = async (data: FormData) => {
  await saveMutation.mutateAsync(data);
  toast.success('성공적으로 저장되었습니다.');
  router.push('/programs');
};
```

### 로딩/에러/빈 상태 처리

```typescript
// ✅ 3가지 상태를 명시적으로 처리
function AnnouncementList() {
  const { data, isLoading, error } = trpc.announcement.list.useQuery();

  if (isLoading) return <ListSkeleton count={6} />;
  if (error) return <ErrorMessage message="공고 목록을 불러올 수 없습니다." />;
  if (!data?.items.length) return <EmptyState message="등록된 공고가 없습니다." />;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {data.items.map((item) => (
        <AnnouncementCard key={item.id} announcement={item} />
      ))}
    </div>
  );
}
```

### 상태 뱃지 매핑

```typescript
// ✅ 상태별 뱃지 스타일 매핑 객체
const STATUS_BADGE_MAP: Record<ApplicationStatus, { label: string; className: string }> = {
  SUBMITTED: { label: '접수', className: 'bg-blue-100 text-blue-800' },
  FIRST_PASS: { label: '1차 합격', className: 'bg-green-100 text-green-800' },
  FINAL_PASS: { label: '최종 합격', className: 'bg-emerald-100 text-emerald-800' },
  REJECTED: { label: '불합격', className: 'bg-red-100 text-red-800' },
};

function StatusBadge({ status }: { status: ApplicationStatus }) {
  const { label, className } = STATUS_BADGE_MAP[status];
  return <Badge className={className}>{label}</Badge>;
}
```

---

## 8. 네이밍 컨벤션

| 대상          | 규칙                       | 예시                              |
| ------------- | -------------------------- | --------------------------------- |
| 페이지 파일   | `page.tsx` (App Router)    | `app/programs/page.tsx`           |
| 컴포넌트 파일 | 케밥 케이스                | `announcement-card.tsx`           |
| 컴포넌트 이름 | PascalCase                 | `AnnouncementCard`                |
| hooks 파일    | `use-` 접두사, 케밥 케이스 | `use-confirm-dialog.ts`           |
| hooks 함수    | `use` 접두사, 카멜 케이스  | `useConfirmDialog`                |
| 이벤트 핸들러 | `handle` 접두사            | `handleSubmit`, `handleDelete`    |
| boolean props | `is`/`has`/`can` 접두사    | `isLoading`, `canApply`           |
| 유틸 함수     | 카멜 케이스                | `formatDate`, `formatPhoneNumber` |

---

## 9. 스타일링

- Tailwind CSS 사용
- 공유 디자인 토큰은 `packages/ui`의 tailwind preset으로 관리
- 인라인 스타일, CSS Modules 사용 금지
- 복잡한 조건부 클래스는 `clsx` 또는 `cn` 유틸 사용

```typescript
import { cn } from '@beeoutbounder/ui/utils';

<Badge className={cn(
  'text-sm',
  status === 'RECRUITING' && 'bg-green-100 text-green-800',
  status === 'CLOSED' && 'bg-gray-100 text-gray-600',
)} />
```

---

## 10. 에러 핸들링

### 전역 에러 바운더리

```typescript
// components/error-boundary.tsx
'use client';

export default function GlobalError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px]">
      <h2 className="text-xl font-semibold">문제가 발생했습니다</h2>
      <p className="text-gray-500 mt-2">{error.message}</p>
      <Button onClick={reset} className="mt-4">다시 시도</Button>
    </div>
  );
}
```

### 401 자동 리다이렉트

```typescript
// lib/trpc.ts 설정 시
const trpcClient = trpc.createClient({
  links: [
    httpBatchLink({
      url: `${API_URL}/trpc`,
      fetch(url, options) {
        return fetch(url, { ...options, credentials: 'include' });
      },
    }),
  ],
});

// TanStack Query 전역 에러 핸들러
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => {
        if ((error as any).data?.httpStatus === 401) return false;
        return failureCount < 3;
      },
    },
    mutations: {
      onError: (error) => {
        if ((error as any).data?.httpStatus === 401) {
          window.location.href = '/login';
        }
      },
    },
  },
});
```

---

## 11. 날짜/포맷 유틸

```typescript
// packages/shared/src/utils/format.ts
// 프론트엔드 전용이 아닌 공유 포맷 유틸

export function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
}

export function formatDateTime(date: Date | string): string {
  return new Date(date).toLocaleString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatPhoneNumber(phone: string): string {
  return phone.replace(/(\d{3})(\d{4})(\d{4})/, '$1-$2-$3');
}
```

---

## 참고

- 청년 서비스(web) 전용 룰 → `frontend-web.md`
- 관리자 서비스(admin) 전용 룰 → `frontend-admin.md`
