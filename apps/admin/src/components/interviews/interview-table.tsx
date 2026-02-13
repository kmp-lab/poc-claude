'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@beeoutbounder/ui';
import { type ColumnDef, DataTable } from '@/components/shared/data-table';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';

interface InterviewItem {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string | null;
  linkUrl: string;
  createdBy: { id: string; name: string } | null;
  createdAt: string;
  updatedAt: string;
}

function formatDate(date: Date | string) {
  return new Date(date).toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
}

interface InterviewTableProps {
  data?: InterviewItem[];
  isLoading?: boolean;
}

export function InterviewTable({ data, isLoading }: InterviewTableProps) {
  const utils = trpc.useUtils();
  const [deleteTarget, setDeleteTarget] = useState<InterviewItem | null>(null);

  const deleteMutation = trpc.interview.delete.useMutation({
    onSuccess: () => {
      toast.success('삭제가 완료되었습니다.');
      utils.interview.adminList.invalidate();
      setDeleteTarget(null);
    },
    onError: (error: unknown) => {
      toast.error((error as any).message);
    },
  });

  const columns: ColumnDef<InterviewItem>[] = [
    {
      header: '썸네일',
      id: 'thumbnail',
      cell: ({ row }) =>
        row.original.thumbnailUrl ? (
          <img
            src={row.original.thumbnailUrl}
            alt={row.original.title}
            className="h-12 w-16 rounded object-cover"
          />
        ) : (
          <div className="flex h-12 w-16 items-center justify-center rounded bg-gray-100 text-xs text-gray-400">
            없음
          </div>
        ),
    },
    {
      header: '제목',
      id: 'title',
      cell: ({ row }) => <span className="line-clamp-1 font-medium">{row.original.title}</span>,
    },
    {
      header: '설명',
      id: 'description',
      cell: ({ row }) => (
        <span className="line-clamp-1 max-w-xs text-gray-500">{row.original.description}</span>
      ),
    },
    {
      header: '등록일',
      id: 'createdAt',
      cell: ({ row }) => formatDate(row.original.createdAt),
    },
    {
      header: '작성자',
      id: 'createdBy',
      cell: ({ row }) => row.original.createdBy?.name || '-',
    },
    {
      header: '액션',
      id: 'actions',
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Link href={`/interviews/${row.original.id}/edit`}>
            <Button variant="outline" size="sm">
              수정
            </Button>
          </Link>
          <Button variant="destructive" size="sm" onClick={() => setDeleteTarget(row.original)}>
            삭제
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <DataTable columns={columns} data={data} isLoading={isLoading} />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="인터뷰 삭제"
        description={`"${deleteTarget?.title}" 인터뷰를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.`}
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
