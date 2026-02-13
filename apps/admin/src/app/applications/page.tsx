'use client';

import { useState } from 'react';
import { Button, Select, Pagination } from '@beeoutbounder/ui';
import { ApplicationStatus } from '@beeoutbounder/shared';
import { PageTitle } from '@/components/shared/page-title';
import { ApplicationTable } from '@/components/applications/application-table';
import { trpc } from '@/lib/trpc';

const STATUS_FILTER_OPTIONS = [
  { value: '', label: '전체 상태' },
  { value: ApplicationStatus.SUBMITTED, label: '지원완료' },
  { value: ApplicationStatus.FIRST_PASS, label: '1차합격' },
  { value: ApplicationStatus.FINAL_PASS, label: '최종합격' },
  { value: ApplicationStatus.REJECTED, label: '불합격' },
];

export default function ApplicationsPage() {
  const [statusFilter, setStatusFilter] = useState('');
  const [announcementFilter, setAnnouncementFilter] = useState('');
  const [page, setPage] = useState(1);
  const limit = 10;

  const { data: announcementsData } = trpc.announcement.adminList.useQuery({
    page: 1,
    limit: 100,
  });

  const announcementOptions = [
    { value: '', label: '전체 공고' },
    ...(announcementsData?.items?.map((a: any) => ({
      value: a.id,
      label: a.name,
    })) ?? []),
  ];

  const { data, isLoading } = trpc.application.list.useQuery({
    page,
    limit,
    statuses: statusFilter ? [statusFilter] : undefined,
    announcementIds: announcementFilter ? [announcementFilter] : undefined,
  });

  const handleExport = () => {
    const params = new URLSearchParams();
    if (statusFilter) params.set('statuses', statusFilter);
    if (announcementFilter) params.set('announcementIds', announcementFilter);

    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
    window.open(`${apiUrl}/export/applications?${params.toString()}`, '_blank');
  };

  return (
    <div>
      <PageTitle
        count={data?.total}
        actions={
          <Button variant="outline" onClick={handleExport}>
            Excel 다운로드
          </Button>
        }
      >
        지원 관리
      </PageTitle>

      <div className="mb-4 flex items-center gap-4">
        <Select
          options={STATUS_FILTER_OPTIONS}
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="w-40"
        />
        <Select
          options={announcementOptions}
          value={announcementFilter}
          onChange={(e) => {
            setAnnouncementFilter(e.target.value);
            setPage(1);
          }}
          className="w-60"
        />
      </div>

      <ApplicationTable data={data?.items} isLoading={isLoading} />

      {data && <Pagination total={data.total} page={page} limit={limit} onChange={setPage} />}
    </div>
  );
}
