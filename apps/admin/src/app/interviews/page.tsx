'use client';

import Link from 'next/link';
import { Button } from '@beeoutbounder/ui';
import { PageTitle } from '@/components/shared/page-title';
import { InterviewTable } from '@/components/interviews/interview-table';
import { trpc } from '@/lib/trpc';

export default function InterviewsPage() {
  const { data, isLoading } = trpc.interview.adminList.useQuery({
    page: 1,
    limit: 50,
  });

  return (
    <>
      <PageTitle
        count={data?.total}
        actions={
          <Link href="/interviews/new">
            <Button>인터뷰 등록</Button>
          </Link>
        }
      >
        인터뷰 관리
      </PageTitle>
      <InterviewTable data={data?.items} isLoading={isLoading} />
    </>
  );
}
