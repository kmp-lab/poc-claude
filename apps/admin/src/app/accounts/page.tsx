'use client';

import { PageTitle } from '@/components/shared/page-title';
import { AccountTable } from '@/components/accounts/account-table';
import { trpc } from '@/lib/trpc';
import { useAdminAuth } from '@/hooks/use-admin-auth';

export default function AccountsPage() {
  const { admin } = useAdminAuth();
  const { data, isLoading } = trpc.adminAuth.listAccounts.useQuery();

  return (
    <>
      <PageTitle count={data?.length}>관리자 계정 관리</PageTitle>
      <AccountTable data={data} isLoading={isLoading} currentAdminId={admin?.id} />
    </>
  );
}
