'use client';

import { use } from 'react';
import Link from 'next/link';
import { Button } from '@beeoutbounder/ui';
import { ApplicationDetail } from '@/components/applications/application-detail';
import { trpc } from '@/lib/trpc';

interface ApplicationDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function ApplicationDetailPage({ params }: ApplicationDetailPageProps) {
  const { id } = use(params);

  const { data, isLoading } = trpc.application.findById.useQuery({ id });

  return (
    <div>
      <div className="mb-6">
        <Link href="/applications">
          <Button variant="ghost" size="sm">
            &larr; 지원 목록으로
          </Button>
        </Link>
      </div>
      <ApplicationDetail data={data} isLoading={isLoading} />
    </div>
  );
}
