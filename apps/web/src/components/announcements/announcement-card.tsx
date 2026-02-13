'use client';

import Link from 'next/link';
import { Card, Badge } from '@beeoutbounder/ui';
import { RecruitStatus, formatDate } from '@beeoutbounder/shared';

interface AnnouncementCardProps {
  id: string;
  name: string;
  jobType: string;
  recruitStatus: string;
  recruitEndDate: string;
  thumbnailUrl: string | null;
  regionSido: string;
  benefits: string[];
  dday: string;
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

function ddayBadge(dday: string) {
  if (dday === '마감') {
    return <Badge variant="destructive">마감</Badge>;
  }
  if (dday === 'D-day') {
    return <Badge variant="warning">D-day</Badge>;
  }
  return <Badge variant="warning">{dday}</Badge>;
}

export function AnnouncementCard({
  id,
  name,
  jobType,
  recruitStatus,
  thumbnailUrl,
  regionSido,
  benefits,
  dday,
}: AnnouncementCardProps) {
  return (
    <Link href={`/announcements/${id}`}>
      <Card className="flex h-full cursor-pointer flex-col overflow-hidden transition-shadow hover:shadow-md">
        <div className="relative aspect-[16/9] bg-gray-100">
          {thumbnailUrl ? (
            <img src={thumbnailUrl} alt={name} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-gray-400">
              <svg className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </div>
          )}
          <div className="absolute left-2 top-2 flex gap-1">
            {recruitStatusBadge(recruitStatus)}
            {ddayBadge(dday)}
          </div>
        </div>

        <div className="flex flex-1 flex-col p-4">
          <h3 className="mb-2 line-clamp-2 text-base font-semibold">{name}</h3>
          <div className="mb-3 text-sm text-gray-500">
            <span>{regionSido}</span>
            {jobType && <span className="ml-2">{jobType}</span>}
          </div>

          {benefits.length > 0 && (
            <div className="mt-auto flex flex-wrap gap-1">
              {benefits.slice(0, 3).map((benefit) => (
                <span
                  key={benefit}
                  className="inline-flex items-center rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-600"
                >
                  {benefit}
                </span>
              ))}
              {benefits.length > 3 && (
                <span className="text-xs text-gray-400">+{benefits.length - 3}</span>
              )}
            </div>
          )}
        </div>
      </Card>
    </Link>
  );
}
