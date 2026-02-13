'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button, cn } from '@beeoutbounder/ui';
import { useAdminAuth } from '@/hooks/use-admin-auth';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';

const MENU_ITEMS = [
  { label: '프로그램 관리', href: '/programs' },
  { label: '공고 관리', href: '/announcements' },
  { label: '지원서 관리', href: '/applications' },
  { label: '청년 인재 관리', href: '/users' },
  { label: '인터뷰 관리', href: '/interviews' },
  { label: '관리자 계정', href: '/accounts' },
] as const;

export function Sidebar() {
  const pathname = usePathname();
  const { admin } = useAdminAuth();
  const utils = trpc.useUtils();

  const handleLogout = () => {
    // Clear tokens from local storage and redirect
    if (typeof window !== 'undefined') {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
    }
    utils.adminAuth.me.invalidate();
    toast.success('로그아웃되었습니다.');
    window.location.href = '/login';
  };

  return (
    <aside className="flex w-64 flex-shrink-0 flex-col bg-gray-900 text-white">
      <div className="border-b border-gray-700 p-4">
        <Link href="/programs" className="text-lg font-bold">
          비커넥트랩 관리자
        </Link>
      </div>

      <nav className="flex-1 py-4">
        {MENU_ITEMS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'flex items-center px-4 py-2.5 text-sm font-medium transition-colors',
              pathname.startsWith(item.href)
                ? 'bg-gray-800 text-white'
                : 'text-gray-400 hover:bg-gray-800 hover:text-white',
            )}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="border-t border-gray-700 p-4">
        <p className="truncate text-sm text-gray-400">{admin?.name}</p>
        <Button
          variant="ghost"
          size="sm"
          className="mt-1 h-auto p-0 text-gray-400 hover:text-white"
          onClick={handleLogout}
        >
          로그아웃
        </Button>
      </div>
    </aside>
  );
}
