'use client';

import { Badge, Skeleton } from '@beeoutbounder/ui';
import { ParticipationStatus, formatDate } from '@beeoutbounder/shared';
import { trpc } from '@/lib/trpc';

function statusLabel(status: string) {
  switch (status) {
    case ParticipationStatus.UPCOMING:
      return '활동예정';
    case ParticipationStatus.ACTIVE:
      return '활동중';
    case ParticipationStatus.ENDED:
      return '활동기간종료';
    case ParticipationStatus.COMPLETED:
      return '수료';
    case ParticipationStatus.DROPPED:
      return '중도이탈';
    default:
      return status;
  }
}

function statusVariant(
  status: string,
): 'default' | 'success' | 'destructive' | 'secondary' | 'warning' {
  switch (status) {
    case ParticipationStatus.COMPLETED:
      return 'success';
    case ParticipationStatus.DROPPED:
      return 'destructive';
    case ParticipationStatus.ACTIVE:
      return 'default';
    default:
      return 'secondary';
  }
}

export function ParticipationHistory() {
  const { data, isLoading } = trpc.user.myParticipations.useQuery();

  if (isLoading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-10 w-full" />
        ))}
      </div>
    );
  }

  if (!data || data.length === 0) {
    return <p className="py-4 text-sm text-gray-500">참여 활동이 없습니다.</p>;
  }

  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full min-w-[500px]">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">프로그램명</th>
            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">활동지역</th>
            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">활동기간</th>
            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">참여상태</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {data.map((p: any) => (
            <tr key={p.id} className="hover:bg-gray-50">
              <td className="px-4 py-2 text-sm font-medium">{p.programName}</td>
              <td className="px-4 py-2 text-sm">{p.regionSido}</td>
              <td className="px-4 py-2 text-sm text-xs">
                {p.activityStartDate && p.activityEndDate
                  ? `${formatDate(p.activityStartDate)} ~ ${formatDate(p.activityEndDate)}`
                  : '-'}
              </td>
              <td className="px-4 py-2 text-sm">
                <Badge variant={statusVariant(p.status)}>{statusLabel(p.status)}</Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
