import type { Metadata } from 'next';
import { Providers } from '@/lib/providers';
import { AdminShell } from '@/components/layout/admin-shell';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: '비커넥트랩 관리자',
    template: '%s | 비커넥트랩 관리자',
  },
  description: '비커넥트랩 아웃바운더 관리자 서비스',
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <Providers>
          <AdminShell>{children}</AdminShell>
        </Providers>
      </body>
    </html>
  );
}
