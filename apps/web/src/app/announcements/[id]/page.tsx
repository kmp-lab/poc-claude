'use client';

import { use } from 'react';
import { AnnouncementDetail } from '@/components/announcements/announcement-detail';
import { trpc } from '@/lib/trpc';

interface AnnouncementDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function AnnouncementDetailPage({ params }: AnnouncementDetailPageProps) {
  const { id } = use(params);

  const { data, isLoading } = trpc.announcement.detail.useQuery({ id });

  return (
    <div className="px-4 py-8">
      <AnnouncementDetail data={data} isLoading={isLoading} />
    </div>
  );
}
