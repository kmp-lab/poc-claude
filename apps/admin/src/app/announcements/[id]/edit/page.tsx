'use client';

import { use } from 'react';
import { PageTitle } from '@/components/shared/page-title';
import { AnnouncementForm } from '@/components/announcements/announcement-form';

interface EditAnnouncementPageProps {
  params: Promise<{ id: string }>;
}

export default function EditAnnouncementPage({ params }: EditAnnouncementPageProps) {
  const { id } = use(params);

  return (
    <div>
      <PageTitle>공고 수정</PageTitle>
      <AnnouncementForm mode="edit" announcementId={id} />
    </div>
  );
}
