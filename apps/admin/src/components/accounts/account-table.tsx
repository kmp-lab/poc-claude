'use client';

import { useState } from 'react';
import { Button, Badge } from '@beeoutbounder/ui';
import { AdminStatus } from '@beeoutbounder/shared/src/enums';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { type ColumnDef, DataTable } from '@/components/shared/data-table';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';

const STATUS_BADGE: Record<string, { label: string; className: string }> = {
  [AdminStatus.PENDING]: { label: '대기', className: 'bg-yellow-100 text-yellow-800' },
  [AdminStatus.APPROVED]: { label: '완료', className: 'bg-green-100 text-green-800' },
};

interface Admin {
  id: string;
  email: string;
  name: string;
  phone: string;
  organization: string;
  status: string;
  approvedBy: string | null;
  approvedAt: string | null;
  createdAt: string;
}

function formatDate(date: Date | string) {
  return new Date(date).toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
}

interface AccountTableProps {
  data?: Admin[];
  isLoading?: boolean;
  currentAdminId?: string;
}

export function AccountTable({ data, isLoading, currentAdminId }: AccountTableProps) {
  const utils = trpc.useUtils();

  const [approveTarget, setApproveTarget] = useState<Admin | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Admin | null>(null);

  const approveMutation = trpc.adminAuth.approveAccount.useMutation({
    onSuccess: () => {
      toast.success('승인되었습니다.');
      utils.adminAuth.listAccounts.invalidate();
      setApproveTarget(null);
    },
    onError: (error: unknown) => {
      toast.error((error as any).message);
    },
  });

  const deleteMutation = trpc.adminAuth.deleteAccount.useMutation({
    onSuccess: () => {
      toast.success('삭제되었습니다.');
      utils.adminAuth.listAccounts.invalidate();
      setDeleteTarget(null);
    },
    onError: (error: unknown) => {
      toast.error((error as any).message);
    },
  });

  const columns: ColumnDef<Admin>[] = [
    {
      header: '이름',
      accessorKey: 'name',
    },
    {
      header: '이메일',
      accessorKey: 'email',
    },
    {
      header: '전화번호',
      accessorKey: 'phone',
    },
    {
      header: '소속',
      accessorKey: 'organization',
    },
    {
      header: '상태',
      id: 'status',
      cell: ({ row }) => {
        const badge = STATUS_BADGE[row.original.status];
        return badge ? <Badge className={badge.className}>{badge.label}</Badge> : null;
      },
    },
    {
      header: '가입일',
      id: 'createdAt',
      cell: ({ row }) => formatDate(row.original.createdAt),
    },
    {
      header: '액션',
      id: 'actions',
      cell: ({ row }) => {
        const admin = row.original;
        const isSelf = admin.id === currentAdminId;

        return (
          <div className="flex gap-2">
            {admin.status === AdminStatus.PENDING && (
              <Button size="sm" onClick={() => setApproveTarget(admin)}>
                승인
              </Button>
            )}
            {!isSelf && (
              <Button variant="destructive" size="sm" onClick={() => setDeleteTarget(admin)}>
                삭제
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <>
      <DataTable columns={columns} data={data} isLoading={isLoading} />

      {/* Approve Dialog */}
      <ConfirmDialog
        open={!!approveTarget}
        onOpenChange={(open) => !open && setApproveTarget(null)}
        title="관리자 승인"
        description={`${approveTarget?.name}(${approveTarget?.email}) 관리자를 승인하시겠습니까?`}
        onConfirm={() => {
          if (approveTarget) {
            approveMutation.mutate({ id: approveTarget.id });
          }
        }}
        isPending={approveMutation.isPending}
        confirmLabel="승인"
      />

      {/* Delete Dialog */}
      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="관리자 삭제"
        description={`${deleteTarget?.name}(${deleteTarget?.email}) 관리자를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.`}
        onConfirm={() => {
          if (deleteTarget) {
            deleteMutation.mutate({ id: deleteTarget.id });
          }
        }}
        isPending={deleteMutation.isPending}
        variant="destructive"
        confirmLabel="삭제"
      />
    </>
  );
}
