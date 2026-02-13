'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button, Badge } from '@beeoutbounder/ui';
import { RecruitStatus, PublishStatus, formatDate, formatDateTime } from '@beeoutbounder/shared';
import { DataTable, type ColumnDef } from '@/components/shared/data-table';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';

interface AnnouncementRow {
  id: string;
  programName: string;
  name: string;
  jobType: string;
  regionSido: string;
  publishStatus: string;
  recruitStatus: string;
  recruitStartDate: string;
  recruitEndDate: string;
  thumbnailUrl: string | null;
  viewCount: number;
  applicationCount: number;
  conversionRate: number;
  dday: string;
  createdByName: string;
  createdAt: string;
}

function recruitStatusBadge(status: string) {
  switch (status) {
    case RecruitStatus.UPCOMING:
      return <Badge variant="secondary">모집예정</Badge>;
    case RecruitStatus.RECRUITING:
      return <Badge variant="success">모집중</Badge>;
    case RecruitStatus.CLOSED:
      return <Badge variant="destructive">모집종료</Badge>;
    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
}

function publishStatusBadge(status: string) {
  switch (status) {
    case PublishStatus.PUBLISHED:
      return <Badge variant="default">게시</Badge>;
    case PublishStatus.UNPUBLISHED:
      return <Badge variant="secondary">미게시</Badge>;
    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
}

interface AnnouncementTableProps {
  data?: AnnouncementRow[];
  isLoading?: boolean;
}

export function AnnouncementTable({ data, isLoading }: AnnouncementTableProps) {
  const [deleteTarget, setDeleteTarget] = useState<AnnouncementRow | null>(null);
  const utils = trpc.useUtils();

  const duplicateMutation = trpc.announcement.duplicate.useMutation({
    onSuccess: () => {
      utils.announcement.adminList.invalidate();
      toast.success('공고가 복제되었습니다.');
    },
    onError: (error: unknown) => {
      toast.error((error as any).message);
    },
  });

  const deleteMutation = trpc.announcement.delete.useMutation({
    onSuccess: () => {
      utils.announcement.adminList.invalidate();
      setDeleteTarget(null);
      toast.success('공고가 삭제되었습니다.');
    },
    onError: (error: unknown) => {
      toast.error((error as any).message);
    },
  });

  const columns: ColumnDef<AnnouncementRow>[] = [
    {
      header: 'D-day',
      id: 'dday',
      cell: ({ row }) => (
        <span className="whitespace-nowrap text-sm font-medium">{row.original.dday}</span>
      ),
    },
    {
      header: '공고명',
      id: 'name',
      cell: ({ row }) => (
        <Link
          href={`/announcements/${row.original.id}/edit`}
          className="text-primary-600 font-medium hover:underline"
        >
          {row.original.name}
        </Link>
      ),
    },
    {
      header: '직무',
      accessorKey: 'jobType',
    },
    {
      header: '지역',
      accessorKey: 'regionSido',
    },
    {
      header: '모집상태',
      id: 'recruitStatus',
      cell: ({ row }) => recruitStatusBadge(row.original.recruitStatus),
    },
    {
      header: '게시상태',
      id: 'publishStatus',
      cell: ({ row }) => publishStatusBadge(row.original.publishStatus),
    },
    {
      header: '모집기간',
      id: 'recruitPeriod',
      cell: ({ row }) => (
        <span className="whitespace-nowrap text-xs">
          {formatDate(row.original.recruitStartDate)} ~ {formatDate(row.original.recruitEndDate)}
        </span>
      ),
    },
    {
      header: '등록일시',
      id: 'createdAt',
      cell: ({ row }) => (
        <span className="whitespace-nowrap text-xs">{formatDateTime(row.original.createdAt)}</span>
      ),
    },
    {
      header: '작성자',
      accessorKey: 'createdByName',
    },
    {
      header: '조회수',
      id: 'viewCount',
      cell: ({ row }) => row.original.viewCount.toLocaleString(),
    },
    {
      header: '지원자수',
      id: 'applicationCount',
      cell: ({ row }) => row.original.applicationCount.toLocaleString(),
    },
    {
      header: '전환율',
      id: 'conversionRate',
      cell: ({ row }) => `${row.original.conversionRate}%`,
    },
    {
      header: '',
      id: 'actions',
      cell: ({ row }) => (
        <div className="flex gap-1">
          <Button
            variant="outline"
            size="sm"
            onClick={() => duplicateMutation.mutate({ id: row.original.id })}
            disabled={duplicateMutation.isPending}
          >
            복제
          </Button>
          <Button variant="outline" size="sm" onClick={() => setDeleteTarget(row.original)}>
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
        title="공고 삭제"
        description={`"${deleteTarget?.name}" 공고를 삭제하시겠습니까? 연관된 지원서도 함께 삭제됩니다.`}
        onConfirm={() => deleteTarget && deleteMutation.mutate({ id: deleteTarget.id })}
        isPending={deleteMutation.isPending}
        variant="destructive"
        confirmLabel="삭제"
      />
    </>
  );
}
