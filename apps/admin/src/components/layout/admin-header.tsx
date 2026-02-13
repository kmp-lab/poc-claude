'use client';

import { usePathname } from 'next/navigation';

const TITLE_MAP: Record<string, string> = {
  '/programs': '프로그램 관리',
  '/announcements': '공고 관리',
  '/applications': '지원서 관리',
  '/users': '청년 인재 관리',
  '/interviews': '인터뷰 관리',
  '/accounts': '관리자 계정 관리',
};

export function AdminHeader() {
  const pathname = usePathname();
  const title = Object.entries(TITLE_MAP).find(([path]) => pathname.startsWith(path))?.[1];

  if (!title) return null;

  return (
    <header className="border-b bg-white px-6 py-4">
      <h1 className="text-lg font-semibold text-gray-900">{title}</h1>
    </header>
  );
}
