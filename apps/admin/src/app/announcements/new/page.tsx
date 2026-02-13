'use client';

import { PageTitle } from '@/components/shared/page-title';
import { AnnouncementForm } from '@/components/announcements/announcement-form';

export default function NewAnnouncementPage() {
  return (
    <div>
      <PageTitle>공고 등록</PageTitle>
      <AnnouncementForm mode="create" />
    </div>
  );
}
