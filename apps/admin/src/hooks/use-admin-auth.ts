'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { trpc } from '@/lib/trpc';

export function useAdminAuth() {
  const { data: admin, isLoading } = trpc.adminAuth.me.useQuery(undefined, {
    retry: false,
    staleTime: 1000 * 60 * 5,
  });
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoading && !admin && pathname !== '/login') {
      router.replace('/login');
    }
  }, [admin, isLoading, router, pathname]);

  return { admin, isLoading };
}
