'use client';

import { Badge, Skeleton } from '@beeoutbounder/ui';
import { ApplicationStatus, formatDate } from '@beeoutbounder/shared';
import { trpc } from '@/lib/trpc';

function statusLabel(status: string) {
  switch (status) {
    case ApplicationStatus.SUBMITTED:
      return '지원완료';
    case ApplicationStatus.FIRST_PASS:
      return '1차합격';
    case ApplicationStatus.FINAL_PASS:
      return '최종합격';
    case ApplicationStatus.REJECTED:
      return '불합격';
    default:
      return status;
  }
}

function statusVariant(status: string): 'default' | 'success' | 'destructive' | 'secondary' {
  switch (status) {
    case ApplicationStatus.FINAL_PASS:
      return 'success';
    case ApplicationStatus.REJECTED:
      return 'destructive';
    case ApplicationStatus.FIRST_PASS:
      return 'default';
    default:
      return 'secondary';
  }
}

export function ApplicationHistory() {
  const { data, isLoading } = trpc.user.myApplications.useQuery();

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
    return <p className="py-4 text-sm text-gray-500">지원 이력이 없습니다.</p>;
  }

  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full min-w-[600px]">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">공고명</th>
            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">직무</th>
            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">활동지역</th>
            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">지원일자</th>
            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">첨부1</th>
            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">첨부2</th>
            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">지원상태</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {data.map((app: any) => (
            <tr key={app.id} className="hover:bg-gray-50">
              <td className="px-4 py-2 text-sm font-medium">{app.announcementName}</td>
              <td className="px-4 py-2 text-sm">{app.jobType}</td>
              <td className="px-4 py-2 text-sm">{app.regionSido}</td>
              <td className="px-4 py-2 text-sm text-xs">{formatDate(app.createdAt)}</td>
              <td className="px-4 py-2 text-sm">
                {app.attachment1Url ? (
                  <a
                    href={app.attachment1Url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary-600 text-xs hover:underline"
                  >
                    다운로드
                  </a>
                ) : (
                  '-'
                )}
              </td>
              <td className="px-4 py-2 text-sm">
                {app.attachment2Url ? (
                  <a
                    href={app.attachment2Url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary-600 text-xs hover:underline"
                  >
                    다운로드
                  </a>
                ) : (
                  '-'
                )}
              </td>
              <td className="px-4 py-2 text-sm">
                <Badge variant={statusVariant(app.status)}>{statusLabel(app.status)}</Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
