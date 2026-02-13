'use client';

import Link from 'next/link';
import { Button } from '@beeoutbounder/ui';
import { PageTitle } from '@/components/shared/page-title';
import { ProgramTable } from '@/components/programs/program-table';
import { trpc } from '@/lib/trpc';

export default function ProgramListPage() {
  const { data, isLoading } = trpc.program.list.useQuery({
    page: 1,
    limit: 20,
  });

  return (
    <>
      <PageTitle
        count={data?.total}
        actions={
          <Link href="/programs/new">
            <Button>프로그램 등록</Button>
          </Link>
        }
      >
        프로그램 관리
      </PageTitle>
      <ProgramTable data={data?.items} isLoading={isLoading} />
    </>
  );
}
