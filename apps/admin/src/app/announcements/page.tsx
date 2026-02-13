'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button, Select } from '@beeoutbounder/ui';
import { RecruitStatus } from '@beeoutbounder/shared';
import { PageTitle } from '@/components/shared/page-title';
import { AnnouncementTable } from '@/components/announcements/announcement-table';
import { trpc } from '@/lib/trpc';

const RECRUIT_STATUS_FILTER_OPTIONS = [
  { value: '', label: '전체' },
  { value: RecruitStatus.UPCOMING, label: '모집예정' },
  { value: RecruitStatus.RECRUITING, label: '모집중' },
  { value: RecruitStatus.CLOSED, label: '모집종료' },
];

export default function AnnouncementsPage() {
  const [recruitStatusFilter, setRecruitStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const limit = 20;

  const { data, isLoading } = trpc.announcement.adminList.useQuery({
    page,
    limit,
    recruitStatus: (recruitStatusFilter || undefined) as any,
  });

  return (
    <div>
      <PageTitle
        count={data?.total}
        actions={
          <Link href="/announcements/new">
            <Button>공고 등록</Button>
          </Link>
        }
      >
        공고 관리
      </PageTitle>

      <div className="mb-4 flex items-center gap-4">
        <Select
          options={RECRUIT_STATUS_FILTER_OPTIONS}
          value={recruitStatusFilter}
          onChange={(e) => {
            setRecruitStatusFilter(e.target.value);
            setPage(1);
          }}
          className="w-40"
        />
      </div>

      <AnnouncementTable data={data?.items} isLoading={isLoading} />

      {data && data.total > limit && (
        <div className="mt-4 flex justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            이전
          </Button>
          <span className="flex items-center px-3 text-sm text-gray-600">
            {page} / {Math.ceil(data.total / limit)}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= Math.ceil(data.total / limit)}
            onClick={() => setPage((p) => p + 1)}
          >
            다음
          </Button>
        </div>
      )}
    </div>
  );
}
