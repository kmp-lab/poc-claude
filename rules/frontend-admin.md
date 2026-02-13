# 관리자 서비스 룰 (apps/admin)

## 1. 디렉토리 구조

```
apps/admin/src/
  app/
    layout.tsx              # 사이드바 레이아웃
    login/page.tsx
    programs/
      page.tsx              # 프로그램 목록
      new/page.tsx          # 프로그램 등록
      [id]/
        page.tsx            # 프로그램 관리(수정)
        evaluate/page.tsx   # 참가자 평가
    announcements/
      page.tsx              # 공고 목록
      new/page.tsx          # 공고 등록
      [id]/edit/page.tsx    # 공고 수정
    applications/
      page.tsx              # 지원서 목록
      [id]/page.tsx         # 지원서 상세
    users/
      page.tsx              # 청년 인재 목록
      [id]/page.tsx         # 청년 인재 상세
    interviews/
      page.tsx              # 인터뷰 목록
      new/page.tsx          # 인터뷰 등록
      [id]/edit/page.tsx    # 인터뷰 수정
    accounts/page.tsx       # 관리자 계정 관리
  components/
    programs/
      program-form.tsx
      program-table.tsx
    announcements/
      announcement-form.tsx
      announcement-table.tsx
    applications/
      application-detail.tsx
      application-table.tsx
      status-change-dialog.tsx
    users/
      user-detail.tsx
      user-table.tsx
      user-note-form.tsx
    interviews/
      interview-form.tsx
      interview-table.tsx
    layout/
      sidebar.tsx
      admin-header.tsx
      page-layout.tsx
    shared/
      data-table.tsx
      filters.tsx
      page-title.tsx
      confirm-dialog.tsx
  hooks/
    use-admin-auth.ts
    use-query-params.ts
    use-confirm.ts
  lib/
    trpc.ts
    providers.tsx
```

---

## 2. 인증 및 접근 제어

### 모든 페이지 로그인 필수

```typescript
// app/layout.tsx
// 관리자 서비스는 로그인 페이지를 제외한 모든 경로에 인증 가드 적용
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Providers>
      <AuthGuard>
        <div className="flex h-screen">
          <Sidebar />
          <main className="flex-1 overflow-auto">
            <AdminHeader />
            <div className="p-6">{children}</div>
          </main>
        </div>
      </AuthGuard>
    </Providers>
  );
}

// login/layout.tsx (로그인은 별도 레이아웃)
export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return <Providers>{children}</Providers>;
}
```

### 관리자 권한 체크

```typescript
// hooks/use-admin-auth.ts
function useAdminAuth() {
  const { data: admin, isLoading } = trpc.auth.adminMe.useQuery(undefined, {
    retry: false,
  });
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !admin) {
      router.replace('/login');
    }
  }, [admin, isLoading, router]);

  return { admin, isLoading };
}
```

---

## 3. 사이드바 레이아웃

```typescript
// components/layout/sidebar.tsx
const MENU_ITEMS = [
  { label: '프로그램 관리', href: '/programs', icon: FolderIcon },
  { label: '공고 관리', href: '/announcements', icon: MegaphoneIcon },
  { label: '지원서 관리', href: '/applications', icon: FileTextIcon },
  { label: '청년 인재 관리', href: '/users', icon: UsersIcon },
  { label: '인터뷰 관리', href: '/interviews', icon: MessageSquareIcon },
  { label: '관리자 계정', href: '/accounts', icon: ShieldIcon },
] as const;

function Sidebar() {
  const pathname = usePathname();
  const { admin } = useAdminAuth();

  return (
    <aside className="w-64 bg-gray-900 text-white flex flex-col">
      <div className="p-4 border-b border-gray-700">
        <Logo variant="white" />
      </div>

      <nav className="flex-1 py-4">
        {MENU_ITEMS.map((item) => (
          <SidebarLink
            key={item.href}
            href={item.href}
            icon={item.icon}
            isActive={pathname.startsWith(item.href)}
          >
            {item.label}
          </SidebarLink>
        ))}
      </nav>

      <div className="p-4 border-t border-gray-700">
        <p className="text-sm text-gray-400">{admin?.name}</p>
        <LogoutButton variant="ghost" size="sm" className="mt-1 text-gray-400" />
      </div>
    </aside>
  );
}
```

---

## 4. 목록 페이지 패턴 (CRUD-L)

관리자 서비스의 핵심 패턴. 대부분의 페이지가 이 구조를 따름.

### 목록 페이지 표준 구조

```typescript
// ✅ 관리자 목록 페이지 표준 패턴
export default function ProgramListPage() {
  const { searchParams, setParams } = useQueryParams();

  const { data, isLoading } = trpc.program.list.useQuery({
    search: searchParams.get('search') || undefined,
    status: searchParams.getAll('status'),
    page: Number(searchParams.get('page')) || 1,
    limit: 20,
  });

  return (
    <PageLayout>
      {/* 타이틀 + 액션 버튼 */}
      <PageTitle
        count={data?.total}
        actions={
          <Link href="/programs/new">
            <Button>프로그램 등록</Button>
          </Link>
        }
      >
        프로그램 관리
      </PageTitle>

      {/* 필터 영역 */}
      <Filters>
        <SearchInput
          value={searchParams.get('search') || ''}
          onChange={(v) => setParams({ search: v, page: '1' })}
          placeholder="프로그램명 검색"
        />
        <MultiSelect
          label="상태"
          options={PROGRAM_STATUS_OPTIONS}
          value={searchParams.getAll('status')}
          onChange={(v) => setParams({ status: v, page: '1' })}
        />
        <ExcelDownloadButton
          onClick={() => handleExcelDownload(searchParams)}
        />
      </Filters>

      {/* 데이터 테이블 */}
      <DataTable
        columns={programColumns}
        data={data?.items}
        isLoading={isLoading}
      />

      {/* 페이지네이션 */}
      <Pagination
        total={data?.total}
        page={Number(searchParams.get('page')) || 1}
        limit={20}
        onChange={(page) => setParams({ page: String(page) })}
      />
    </PageLayout>
  );
}
```

### PageTitle 컴포넌트

```typescript
// components/shared/page-title.tsx
interface PageTitleProps {
  children: React.ReactNode;
  count?: number;
  actions?: React.ReactNode;
}

function PageTitle({ children, count, actions }: PageTitleProps) {
  return (
    <div className="flex items-center justify-between mb-6">
      <h1 className="text-2xl font-bold">
        {children}
        {count !== undefined && (
          <span className="text-gray-400 text-lg ml-2">({count.toLocaleString()})</span>
        )}
      </h1>
      {actions && <div className="flex gap-2">{actions}</div>}
    </div>
  );
}
```

### 데이터 테이블 컬럼 정의

```typescript
// ✅ 컬럼 정의는 페이지 파일 내 또는 별도 columns 파일에
const programColumns: ColumnDef<Program>[] = [
  {
    header: '프로그램명',
    accessorKey: 'name',
    cell: ({ row }) => (
      <Link href={`/programs/${row.original.id}`} className="text-blue-600 hover:underline">
        {row.original.name}
      </Link>
    ),
  },
  {
    header: '상태',
    accessorKey: 'status',
    cell: ({ row }) => <StatusBadge status={ProgramDomain.calculateStatus(row.original)} />,
  },
  {
    header: '참여 인원',
    cell: ({ row }) => `${row.original.currentParticipants} / ${row.original.maxParticipants}`,
  },
  {
    header: '등록일',
    accessorKey: 'createdAt',
    cell: ({ row }) => formatDate(row.original.createdAt),
  },
  {
    header: '',
    id: 'actions',
    cell: ({ row }) => <RowActions id={row.original.id} />,
  },
];
```

---

## 5. 상세/수정 페이지 패턴

### 상세 페이지 (읽기 + 액션)

```typescript
// ✅ 지원서 상세: 읽기 전용 정보 + 상태 변경 액션
export default function ApplicationDetailPage({ params }: { params: { id: string } }) {
  const { data, isLoading } = trpc.application.findById.useQuery({ id: params.id });

  if (isLoading) return <PageSkeleton />;
  if (!data) return <NotFound />;

  return (
    <PageLayout>
      <PageTitle
        actions={
          <StatusChangeButton
            currentStatus={data.status}
            applicationId={data.id}
          />
        }
      >
        지원서 상세
      </PageTitle>

      {/* 정보 섹션들 */}
      <InfoSection title="지원자 정보">
        <InfoRow label="이름" value={data.user.name} />
        <InfoRow label="연락처" value={formatPhoneNumber(data.user.phone)} />
        <InfoRow label="이메일" value={data.user.email} />
      </InfoSection>

      <InfoSection title="지원 내용">
        <InfoRow label="지원 동기" value={data.motivation} />
        <InfoRow label="첨부파일" value={<FileLink file={data.attachment} />} />
      </InfoSection>

      <InfoSection title="처리 이력">
        <StatusHistoryTimeline history={data.statusHistory} />
      </InfoSection>
    </PageLayout>
  );
}
```

### InfoSection / InfoRow 패턴

```typescript
// ✅ 상세 페이지에서 반복되는 정보 표시 패턴
function InfoSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-8">
      <h2 className="text-lg font-semibold mb-4 pb-2 border-b">{title}</h2>
      <dl className="space-y-3">{children}</dl>
    </section>
  );
}

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex">
      <dt className="w-32 text-gray-500 flex-shrink-0">{label}</dt>
      <dd className="flex-1">{value || '-'}</dd>
    </div>
  );
}
```

### 생성/수정 폼 페이지

```typescript
// ✅ 등록 페이지
export default function NewProgramPage() {
  const router = useRouter();
  const createMutation = trpc.program.create.useMutation({
    onSuccess: () => {
      toast.success('프로그램이 등록되었습니다.');
      router.push('/programs');
    },
  });

  return (
    <PageLayout>
      <PageTitle>프로그램 등록</PageTitle>
      <ProgramForm
        mode="create"
        onSubmit={(data) => createMutation.mutate(data)}
        isPending={createMutation.isPending}
      />
    </PageLayout>
  );
}

// ✅ 수정 페이지
export default function EditProgramPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const { data, isLoading } = trpc.program.findById.useQuery({ id: params.id });
  const updateMutation = trpc.program.update.useMutation({
    onSuccess: () => {
      toast.success('수정되었습니다.');
      router.push('/programs');
    },
  });

  if (isLoading) return <PageSkeleton />;
  if (!data) return <NotFound />;

  return (
    <PageLayout>
      <PageTitle>프로그램 수정</PageTitle>
      <ProgramForm
        mode="edit"
        defaultValues={data}
        onSubmit={(formData) => updateMutation.mutate({ id: params.id, ...formData })}
        isPending={updateMutation.isPending}
      />
    </PageLayout>
  );
}
```

---

## 6. 상태 변경 패턴

관리자 서비스의 핵심 기능. 지원서 상태 변경, 공고 발행 등.

```typescript
// components/applications/status-change-dialog.tsx
function StatusChangeButton({
  currentStatus,
  applicationId,
}: {
  currentStatus: ApplicationStatus;
  applicationId: string;
}) {
  const [open, setOpen] = useState(false);
  const [nextStatus, setNextStatus] = useState<ApplicationStatus | null>(null);
  const utils = trpc.useUtils();

  // 도메인 로직으로 전환 가능한 상태 계산
  const availableStatuses = ApplicationDomain.getAvailableTransitions(currentStatus);

  const mutation = trpc.application.changeStatus.useMutation({
    onSuccess: () => {
      toast.success('상태가 변경되었습니다.');
      utils.application.findById.invalidate({ id: applicationId });
      setOpen(false);
    },
  });

  if (availableStatuses.length === 0) return null;

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline">상태 변경</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          {availableStatuses.map((status) => (
            <DropdownMenuItem
              key={status}
              onClick={() => {
                setNextStatus(status);
                setOpen(true);
              }}
            >
              <StatusBadge status={status} />
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="상태 변경"
        description={`${STATUS_LABEL[currentStatus]} → ${STATUS_LABEL[nextStatus!]} 로 변경하시겠습니까?`}
        onConfirm={() => {
          if (nextStatus) {
            mutation.mutate({ id: applicationId, status: nextStatus });
          }
        }}
        isPending={mutation.isPending}
      />
    </>
  );
}
```

---

## 7. 필터 패턴

```typescript
// components/shared/filters.tsx

// ✅ 필터 래퍼
function Filters({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-3 mb-4 p-4 bg-gray-50 rounded-lg">
      {children}
    </div>
  );
}

// ✅ 검색 인풋 (디바운스 내장)
function SearchInput({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  const [local, setLocal] = useState(value);
  const debouncedValue = useDebouncedValue(local);

  useEffect(() => {
    if (debouncedValue !== value) {
      onChange(debouncedValue);
    }
  }, [debouncedValue]);

  return (
    <Input
      value={local}
      onChange={(e) => setLocal(e.target.value)}
      placeholder={placeholder}
      className="w-64"
    />
  );
}

// ✅ 멀티셀렉트 필터
function MultiSelectFilter({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: string; label: string }[];
  value: string[];
  onChange: (value: string[]) => void;
}) {
  return (
    <MultiSelect
      label={label}
      options={options}
      value={value}
      onChange={onChange}
    />
  );
}
```

---

## 8. 확인 다이얼로그

```typescript
// components/shared/confirm-dialog.tsx

// ✅ 재사용 가능한 확인 다이얼로그
interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  onConfirm: () => void;
  isPending?: boolean;
  variant?: 'default' | 'destructive';
  confirmLabel?: string;
}

function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  onConfirm,
  isPending,
  variant = 'default',
  confirmLabel = '확인',
}: ConfirmDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            취소
          </Button>
          <Button
            variant={variant === 'destructive' ? 'destructive' : 'default'}
            onClick={onConfirm}
            disabled={isPending}
          >
            {isPending ? '처리 중...' : confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// 사용 예: 삭제
<ConfirmDialog
  open={deleteOpen}
  onOpenChange={setDeleteOpen}
  title="삭제"
  description="정말 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다."
  onConfirm={handleDelete}
  isPending={deleteMutation.isPending}
  variant="destructive"
  confirmLabel="삭제"
/>
```

---

## 9. 엑셀 다운로드 패턴

```typescript
// ✅ 현재 필터 조건을 유지한 채 엑셀 다운로드
function ExcelDownloadButton({ params }: { params: URLSearchParams }) {
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      const res = await fetch(
        `${API_URL}/export/applications?${params.toString()}`,
        { credentials: 'include' },
      );
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `지원서_목록_${formatDate(new Date())}.xlsx`;
      a.click();
      window.URL.revokeObjectURL(url);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <Button variant="outline" onClick={handleDownload} disabled={isDownloading}>
      {isDownloading ? '다운로드 중...' : '엑셀 다운로드'}
    </Button>
  );
}
```

---

## 10. 메모/노트 패턴

```typescript
// ✅ 청년 인재 상세의 관리자 메모
function UserNotes({ userId }: { userId: string }) {
  const { data: notes } = trpc.user.getNotes.useQuery({ userId });
  const utils = trpc.useUtils();

  const addNoteMutation = trpc.user.addNote.useMutation({
    onSuccess: () => {
      utils.user.getNotes.invalidate({ userId });
      setContent('');
    },
  });

  const [content, setContent] = useState('');

  return (
    <div>
      <h3 className="font-semibold mb-3">관리자 메모</h3>

      {/* 메모 입력 */}
      <div className="flex gap-2 mb-4">
        <Textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="메모를 입력하세요..."
          className="flex-1"
        />
        <Button
          onClick={() => addNoteMutation.mutate({ userId, content })}
          disabled={!content.trim() || addNoteMutation.isPending}
        >
          저장
        </Button>
      </div>

      {/* 메모 목록 (최신순) */}
      <div className="space-y-3">
        {notes?.map((note) => (
          <div key={note.id} className="p-3 bg-gray-50 rounded">
            <p className="text-sm">{note.content}</p>
            <p className="text-xs text-gray-400 mt-1">
              {note.createdBy.name} · {formatDateTime(note.createdAt)}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
```

---

## 11. 데스크톱 기준 레이아웃

- 최소 너비: **1280px**
- 사이드바: 고정 **256px (w-64)**
- 메인 콘텐츠: 나머지 영역, `overflow-auto`
- 반응형 불필요 (데스크톱 전용)
- 테이블 기반 UI 최적화

```typescript
// ✅ 관리자 기본 레이아웃
<div className="flex h-screen min-w-[1280px]">
  <Sidebar className="w-64 flex-shrink-0" />
  <main className="flex-1 overflow-auto">
    <AdminHeader />
    <div className="p-6">{children}</div>
  </main>
</div>
```

---

## 12. 주의사항

- 관리자 서비스는 모든 페이지에 인증 필수 (로그인 페이지 제외)
- 데이터 변경 동작(삭제, 상태 변경)에는 반드시 확인 다이얼로그
- 성공/실패 시 반드시 토스트 메시지
- 목록 필터는 URL 기반으로 유지 (새로고침/공유 가능)
- 엑셀 다운로드는 현재 필터 조건을 그대로 적용
- 테이블 행 클릭 또는 상세보기 링크로 상세 페이지 이동
