'use client';

import { useRouter } from 'next/navigation';
import { Button, Badge, Skeleton } from '@beeoutbounder/ui';
import { RecruitStatus, formatDate } from '@beeoutbounder/shared';
import { useAuth } from '@/hooks/use-auth';

interface AnnouncementDetailData {
  id: string;
  name: string;
  jobType: string;
  recruitCount: number;
  publishStatus: string;
  recruitStatus: string;
  recruitStartDate: string;
  recruitEndDate: string;
  thumbnailUrl: string | null;
  detailContent: string | null;
  scheduleResult: string | null;
  scheduleTraining: string | null;
  scheduleOnsite: string | null;
  viewCount: number;
  dday: string;
  canApply: boolean;
  program: {
    name: string;
    host: string;
    organizer: string;
    regionSido: string;
    regionSigungu: string | null;
    activityStartDate: string;
    activityEndDate: string;
    benefits: string[] | null;
  } | null;
}

interface AnnouncementDetailProps {
  data?: AnnouncementDetailData;
  isLoading?: boolean;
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

function InfoRow({ label, value }: { label: string; value: string | React.ReactNode }) {
  return (
    <div className="flex border-b py-3 last:border-b-0">
      <dt className="w-32 shrink-0 text-sm font-medium text-gray-500">{label}</dt>
      <dd className="text-sm text-gray-900">{value}</dd>
    </div>
  );
}

export function AnnouncementDetail({ data, isLoading }: AnnouncementDetailProps) {
  const router = useRouter();
  const { isLoggedIn } = useAuth();

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-6 w-1/3" />
        <Skeleton className="h-[1px] w-full" />
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-5 w-full" />
          ))}
        </div>
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!data) return null;

  const handleApply = () => {
    if (!isLoggedIn) {
      router.push(`/login?redirect=${encodeURIComponent(`/announcements/${data.id}`)}`);
      return;
    }
    // TODO: Navigate to application form
    router.push(`/announcements/${data.id}/apply`);
  };

  const region = data.program
    ? [data.program.regionSido, data.program.regionSigungu].filter(Boolean).join(' ')
    : '';

  return (
    <div className="mx-auto max-w-4xl">
      {/* Header */}
      <div className="mb-6">
        <div className="mb-2 flex items-center gap-2">
          {recruitStatusBadge(data.recruitStatus)}
          <Badge variant="warning">{data.dday}</Badge>
        </div>
        <h1 className="mb-1 text-2xl font-bold">{data.name}</h1>
        {data.program && <p className="text-gray-500">{data.program.name}</p>}
      </div>

      {/* Basic info */}
      <div className="mb-8 rounded-lg bg-gray-50 p-6">
        <dl>
          {data.program && (
            <>
              <InfoRow label="주최" value={data.program.host} />
              <InfoRow label="주관" value={data.program.organizer} />
            </>
          )}
          {region && <InfoRow label="활동 지역" value={region} />}
          {data.program && (
            <InfoRow
              label="활동 기간"
              value={`${formatDate(data.program.activityStartDate)} ~ ${formatDate(data.program.activityEndDate)}`}
            />
          )}
          <InfoRow
            label="모집 기간"
            value={`${formatDate(data.recruitStartDate)} ~ ${formatDate(data.recruitEndDate)}`}
          />
          <InfoRow label="직무 유형" value={data.jobType} />
          <InfoRow label="모집 인원" value={`${data.recruitCount}명`} />
          {data.program?.benefits && data.program.benefits.length > 0 && (
            <InfoRow
              label="혜택 정보"
              value={
                <div className="flex flex-wrap gap-1">
                  {data.program.benefits.map((b) => (
                    <span
                      key={b}
                      className="bg-primary-50 text-primary-700 inline-flex items-center rounded px-2 py-0.5 text-xs"
                    >
                      {b}
                    </span>
                  ))}
                </div>
              }
            />
          )}
        </dl>
      </div>

      {/* Detail content */}
      {data.detailContent && (
        <div className="mb-8">
          <h2 className="mb-4 text-lg font-semibold">상세 내용</h2>
          <div
            className="prose max-w-none"
            dangerouslySetInnerHTML={{ __html: data.detailContent }}
          />
        </div>
      )}

      {/* Schedule info */}
      {(data.scheduleResult || data.scheduleTraining || data.scheduleOnsite) && (
        <div className="mb-8">
          <h2 className="mb-4 text-lg font-semibold">이후 일정</h2>
          <div className="rounded-lg bg-gray-50 p-6">
            <dl>
              {data.scheduleResult && <InfoRow label="결과 발표" value={data.scheduleResult} />}
              {data.scheduleTraining && <InfoRow label="사전 교육" value={data.scheduleTraining} />}
              {data.scheduleOnsite && <InfoRow label="현장 체류" value={data.scheduleOnsite} />}
            </dl>
          </div>
        </div>
      )}

      {/* Apply button */}
      <div className="sticky bottom-0 -mx-4 border-t bg-white px-4 py-4">
        <div className="mx-auto max-w-4xl">
          <Button className="w-full" size="lg" disabled={!data.canApply} onClick={handleApply}>
            {data.canApply ? '지원하기' : '지원 불가'}
          </Button>
          {!data.canApply && (
            <p className="mt-2 text-center text-sm text-gray-500">
              현재 지원할 수 없는 공고입니다.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
