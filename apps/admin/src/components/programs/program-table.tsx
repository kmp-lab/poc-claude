'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button, Badge } from '@beeoutbounder/ui';
import { type ColumnDef, DataTable } from '@/components/shared/data-table';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';

const PROGRAM_STATUS_BADGE: Record<string, { label: string; className: string }> = {
  UPCOMING: { label: '예정', className: 'bg-blue-100 text-blue-800' },
  ACTIVE: { label: '진행중', className: 'bg-green-100 text-green-800' },
  ENDED: { label: '종료', className: 'bg-gray-100 text-gray-800' },
};

function formatDate(date: Date | string) {
  return new Date(date).toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
}

interface ProgramItem {
  id: string;
  name: string;
  host: string;
  organizer: string;
  activityStartDate: Date | string;
  activityEndDate: Date | string;
  regionSido: string;
  regionSigungu: string | null;
  status: string;
  createdBy: { id: string; name: string } | null;
  createdAt: Date | string;
}

interface ProgramTableProps {
  data?: ProgramItem[];
  isLoading?: boolean;
}

export function ProgramTable({ data, isLoading }: ProgramTableProps) {
  const utils = trpc.useUtils();
  const [deleteTarget, setDeleteTarget] = useState<ProgramItem | null>(null);

  const deleteMutation = trpc.program.delete.useMutation({
    onSuccess: () => {
      toast.success('프로그램이 삭제되었습니다.');
      utils.program.list.invalidate();
      setDeleteTarget(null);
    },
    onError: (error: unknown) => {
      toast.error((error as any).message);
    },
  });

  const columns: ColumnDef<ProgramItem>[] = [
    {
      header: '프로그램명',
      id: 'name',
      cell: ({ row }) => (
        <Link
          href={`/programs/${row.original.id}`}
          className="font-medium text-blue-600 hover:underline"
        >
          {row.original.name}
        </Link>
      ),
    },
    {
      header: '주최/주관',
      id: 'hostOrganizer',
      cell: ({ row }) => (
        <span>
          {row.original.host} / {row.original.organizer}
        </span>
      ),
    },
    {
      header: '활동 지역',
      id: 'region',
      cell: ({ row }) =>
        row.original.regionSigungu
          ? `${row.original.regionSido} ${row.original.regionSigungu}`
          : row.original.regionSido,
    },
    {
      header: '활동 기간',
      id: 'period',
      cell: ({ row }) =>
        `${formatDate(row.original.activityStartDate)} ~ ${formatDate(row.original.activityEndDate)}`,
    },
    {
      header: '상태',
      id: 'status',
      cell: ({ row }) => {
        const badge = PROGRAM_STATUS_BADGE[row.original.status];
        return badge ? <Badge className={badge.className}>{badge.label}</Badge> : null;
      },
    },
    {
      header: '등록일',
      id: 'createdAt',
      cell: ({ row }) => formatDate(row.original.createdAt),
    },
    {
      header: '작성자',
      id: 'createdBy',
      cell: ({ row }) => row.original.createdBy?.name ?? '-',
    },
    {
      header: '',
      id: 'actions',
      cell: ({ row }) => (
        <Button variant="destructive" size="sm" onClick={() => setDeleteTarget(row.original)}>
          삭제
        </Button>
      ),
    },
  ];

  return (
    <>
      <DataTable columns={columns} data={data} isLoading={isLoading} />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="프로그램 삭제"
        description={`${deleteTarget?.name}을(를) 삭제하시겠습니까? 해당 프로그램에 연결된 공고가 모두 함께 사라집니다.`}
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
