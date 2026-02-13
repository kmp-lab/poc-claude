'use client';

import { usePathname } from 'next/navigation';
import { Sidebar } from './sidebar';
import { AdminHeader } from './admin-header';
import { useAdminAuth } from '@/hooks/use-admin-auth';
import { Skeleton } from '@beeoutbounder/ui';

const PUBLIC_PATHS = ['/login'];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isPublicPath = PUBLIC_PATHS.some((path) => pathname.startsWith(path));

  if (isPublicPath) {
    return <>{children}</>;
  }

  return <AuthenticatedShell>{children}</AuthenticatedShell>;
}

function AuthenticatedShell({ children }: { children: React.ReactNode }) {
  const { admin, isLoading } = useAdminAuth();

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="w-64 space-y-4">
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      </div>
    );
  }

  if (!admin) {
    return null;
  }

  return (
    <div className="flex h-screen min-w-[1280px]">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <AdminHeader />
        <div className="p-6">{children}</div>
      </main>
    </div>
  );
}
