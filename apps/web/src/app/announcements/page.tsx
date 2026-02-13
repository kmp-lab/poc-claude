'use client';

import { useState } from 'react';
import { Pagination } from '@beeoutbounder/ui';
import { AnnouncementList } from '@/components/announcements/announcement-list';
import { trpc } from '@/lib/trpc';

export default function AnnouncementsPage() {
  const [page, setPage] = useState(1);
  const limit = 12;

  const { data, isLoading } = trpc.announcement.list.useQuery({
    page,
    limit,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">공고</h1>

      <AnnouncementList items={data?.items} isLoading={isLoading} />

      {data && <Pagination total={data.total} page={page} limit={limit} onChange={setPage} />}
    </div>
  );
}
