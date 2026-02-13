'use client';

import { useState } from 'react';
import { Button, Input, Select } from '@beeoutbounder/ui';
import { PageTitle } from '@/components/shared/page-title';
import { UserTable } from '@/components/users/user-table';
import { trpc } from '@/lib/trpc';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

// Placeholder options - [비커넥트랩] 정의 필요
const ACTIVITY_STATUS_OPTIONS = [
  { value: '', label: '전체' },
  { value: 'DEFAULT', label: 'DEFAULT' },
];

const SPECIAL_HISTORY_OPTIONS = [
  { value: '', label: '전체' },
  { value: 'PLACEHOLDER_1', label: '특정이력 1 (placeholder)' },
  { value: 'PLACEHOLDER_2', label: '특정이력 2 (placeholder)' },
];

const MANAGEMENT_RISK_OPTIONS = [
  { value: '', label: '전체' },
  { value: 'PLACEHOLDER_1', label: '관리리스크 1 (placeholder)' },
  { value: 'PLACEHOLDER_2', label: '관리리스크 2 (placeholder)' },
];

export default function UsersPage() {
  const [search, setSearch] = useState('');
  const [activityStatus, setActivityStatus] = useState('');
  const [specialHistory, setSpecialHistory] = useState('');
  const [managementRisk, setManagementRisk] = useState('');
  const [programId, setProgramId] = useState('');
  const [page, setPage] = useState(1);
  const limit = 10;

  const { data: programsData } = trpc.program.list.useQuery(
    { page: 1, limit: 100 },
    { staleTime: 1000 * 60 * 5 },
  );

  const programOptions = [
    { value: '', label: '전체' },
    ...(programsData?.items ?? []).map((p: any) => ({
      value: p.id,
      label: p.name,
    })),
  ];

  const { data, isLoading } = trpc.user.list.useQuery({
    page,
    limit,
    search: search || undefined,
    activityStatus: (activityStatus || undefined) as any,
    tagType: specialHistory
      ? ('SPECIAL_HISTORY' as any)
      : managementRisk
        ? ('MANAGEMENT_RISK' as any)
        : undefined,
    tagValue: specialHistory || managementRisk || undefined,
    programId: programId || undefined,
  });

  const handleExport = () => {
    window.open(`${API_URL}/export/users`, '_blank');
  };

  return (
    <div>
      <PageTitle
        count={data?.total}
        actions={
          <Button variant="outline" onClick={handleExport}>
            엑셀 다운로드
          </Button>
        }
      >
        청년 인재 관리
      </PageTitle>

      {/* Search and Filters */}
      <div className="mb-4 space-y-3">
        <Input
          placeholder="이름 검색"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="max-w-xs"
        />
        <div className="flex flex-wrap gap-3">
          <Select
            options={ACTIVITY_STATUS_OPTIONS}
            value={activityStatus}
            onChange={(e) => {
              setActivityStatus(e.target.value);
              setPage(1);
            }}
            className="w-36"
          />
          <Select
            options={SPECIAL_HISTORY_OPTIONS}
            value={specialHistory}
            onChange={(e) => {
              setSpecialHistory(e.target.value);
              setManagementRisk('');
              setPage(1);
            }}
            className="w-44"
          />
          <Select
            options={MANAGEMENT_RISK_OPTIONS}
            value={managementRisk}
            onChange={(e) => {
              setManagementRisk(e.target.value);
              setSpecialHistory('');
              setPage(1);
            }}
            className="w-44"
          />
          <Select
            options={programOptions}
            value={programId}
            onChange={(e) => {
              setProgramId(e.target.value);
              setPage(1);
            }}
            className="w-52"
          />
        </div>
      </div>

      <UserTable data={data?.items as any} isLoading={isLoading} />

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
