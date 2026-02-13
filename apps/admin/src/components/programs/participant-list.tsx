'use client';

import Link from 'next/link';
import { Button, Badge } from '@beeoutbounder/ui';
import { type ColumnDef, DataTable } from '@/components/shared/data-table';
import { trpc } from '@/lib/trpc';

const PARTICIPATION_STATUS_BADGE: Record<string, { label: string; className: string }> = {
  UPCOMING: { label: '활동예정', className: 'bg-blue-100 text-blue-800' },
  ACTIVE: { label: '활동중', className: 'bg-green-100 text-green-800' },
  ENDED: { label: '활동기간종료', className: 'bg-yellow-100 text-yellow-800' },
  COMPLETED: { label: '수료', className: 'bg-purple-100 text-purple-800' },
  DROPPED: { label: '중도이탈', className: 'bg-red-100 text-red-800' },
};

interface Participant {
  id: string;
  userId: string;
  userName: string;
  announcementName: string;
  jobType?: string;
  status: string;
  evaluation: {
    totalScore: number;
    role: string | null;
    comment: string | null;
    evaluatedBy: { id: string; name: string } | null;
  } | null;
}

interface ParticipantListProps {
  programId: string;
  programStatus: string;
}

export function ParticipantList({ programId, programStatus }: ParticipantListProps) {
  const { data, isLoading } = trpc.program.listParticipants.useQuery({
    programId,
  });

  const columns: ColumnDef<Participant>[] = [
    {
      header: '이름',
      id: 'userName',
      cell: ({ row }) => row.original.userName,
    },
    {
      header: '공고명',
      id: 'announcementName',
      cell: ({ row }) => row.original.announcementName,
    },
    {
      header: '직무',
      id: 'jobType',
      cell: ({ row }) => row.original.jobType,
    },
    {
      header: '참여상태',
      id: 'status',
      cell: ({ row }) => {
        const badge = PARTICIPATION_STATUS_BADGE[row.original.status];
        return badge ? (
          <Badge className={badge.className}>{badge.label}</Badge>
        ) : (
          row.original.status
        );
      },
    },
    {
      header: '평가점수',
      id: 'score',
      cell: ({ row }) => (row.original.evaluation ? row.original.evaluation.totalScore : '미완료'),
    },
  ];

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold">참가자 목록</h2>
        {programStatus === 'ENDED' && (
          <Link href={`/programs/${programId}/evaluate`}>
            <Button size="sm">평가하기</Button>
          </Link>
        )}
      </div>
      <DataTable columns={columns} data={data} isLoading={isLoading} />
      {(!data || data.length === 0) && !isLoading && (
        <p className="mt-2 text-sm text-gray-500">최종합격된 참가자가 없습니다.</p>
      )}
    </div>
  );
}
