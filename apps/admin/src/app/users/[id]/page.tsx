'use client';

import { use } from 'react';
import { PageTitle } from '@/components/shared/page-title';
import { UserDetail } from '@/components/users/user-detail';

interface UserDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function UserDetailPage({ params }: UserDetailPageProps) {
  const { id } = use(params);

  return (
    <div>
      <PageTitle>청년 인재 상세</PageTitle>
      <UserDetail userId={id} />
    </div>
  );
}
